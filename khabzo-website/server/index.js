"use strict";
/* ==========================================================
   Khabzo General Services - server

   One small Node.js server that does two jobs:
   1. Serves the website files (handy for testing on your computer).
   2. Runs the API that saves enquiries and contact messages.

   Run it with:  npm start   then open http://localhost:3000
   ========================================================== */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { openDatabase } = require("./lib/db");
const { validateEnquiry, validateMessage } = require("./lib/rules");
const { estimate, toDay } = require("./lib/quote");

const ROOT = path.resolve(__dirname, "..");
const MAX_BODY_BYTES = 10 * 1024; // reject anything bigger than 10 KB

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon"
};

/* Make a short reference such as KGS-ENQ-20261109-3F9A */
function makeReference(prefix, now) {
  const stamp = toDay(now).replace(/-/g, "");
  const random = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${stamp}-${random}`;
}

function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
    "Cache-Control": "no-store"
  });
  res.end(text);
}

/* Read the request body and parse it as JSON */
function readJson(req) {
  return new Promise((resolve, reject) => {
    if (!String(req.headers["content-type"] || "").includes("application/json")) {
      return reject({ status: 415, message: "Send the data as JSON." });
    }
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject({ status: 413, message: "The request is too large." });
        req.destroy();
      } else {
        chunks.push(chunk);
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject({ status: 400, message: "The data could not be read." });
      }
    });
    req.on("error", () => reject({ status: 400, message: "The request failed." }));
  });
}

function createApp(options = {}) {
  const config = {
    allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000")
      .split(",").map((s) => s.trim()).filter(Boolean),
    adminToken: process.env.ADMIN_TOKEN || "",
    trustProxy: process.env.TRUST_PROXY === "1",
    rateWindowMs: 10 * 60 * 1000, // 10 minutes
    rateMax: 10,                  // submissions per IP per window
    ...options
  };
  const db = options.db || openDatabase(process.env.DB_PATH || path.join(__dirname, "data", "kgs.db"));
  const hits = new Map();

  /* Simple per-IP limit to slow down spam bots */
  function overLimit(ip, now = Date.now()) {
    const recent = (hits.get(ip) || []).filter((t) => now - t < config.rateWindowMs);
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) {
      /* Too many addresses in memory: remove the ones that have expired */
      for (const [address, times] of hits) {
        if (times.every((t) => now - t >= config.rateWindowMs)) hits.delete(address);
      }
    }
    return recent.length > config.rateMax;
  }

  function clientIp(req) {
    const forwarded = config.trustProxy && req.headers["x-forwarded-for"];
    return forwarded ? String(forwarded).split(",")[0].trim() : req.socket.remoteAddress;
  }

  function setCors(req, res) {
    const origin = req.headers.origin;
    if (origin && config.allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }
  }

  async function handleSubmission(req, res, kind) {
    if (overLimit(clientIp(req))) {
      return sendJson(res, 429, { error: "Too many submissions. Please wait a few minutes and try again." });
    }
    const body = await readJson(req);

    /* Honeypot: real people leave this empty. Bots fill it in,
       so we pretend success and save nothing. */
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return sendJson(res, 201, { reference: makeReference(kind === "enquiry" ? "KGS-ENQ" : "KGS-MSG", new Date()) });
    }

    const now = new Date();
    if (kind === "enquiry") {
      const { errors, value } = validateEnquiry(body, now);
      if (Object.keys(errors).length) return sendJson(res, 422, { error: "Please check the highlighted fields.", errors });

      const reference = makeReference("KGS-ENQ", now);
      const quote = value.enquiryType === "quotation" || value.enquiryType === "availability"
        ? estimate({ serviceId: value.serviceRequired, quantity: Number(value.quantity), urgent: value.urgent,
          enquiryType: value.enquiryType, startDate: value.startDate, today: new Date(toDay(now)) })
        : null;
      db.save({ reference, kind, name: value.fullName, email: value.email, createdAt: now.toISOString(), payload: { ...value, quote } });
      return sendJson(res, 201, { reference, quote });
    }

    const { errors, value } = validateMessage(body);
    if (Object.keys(errors).length) return sendJson(res, 422, { error: "Please check the highlighted fields.", errors });
    const reference = makeReference("KGS-MSG", now);
    db.save({ reference, kind, name: value.name, email: value.email, createdAt: now.toISOString(), payload: value });
    return sendJson(res, 201, { reference });
  }

  function handleAdmin(req, res) {
    if (!config.adminToken) return sendJson(res, 404, { error: "Not found." });
    const given = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const a = Buffer.from(given);
    const b = Buffer.from(config.adminToken);
    const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!ok) return sendJson(res, 401, { error: "Not allowed." });
    return sendJson(res, 200, { submissions: db.list(50) });
  }

  async function handleApi(req, res, pathname) {
    if (pathname === "/api/health" && req.method === "GET") return sendJson(res, 200, { status: "ok" });
    if (pathname === "/api/enquiries" && req.method === "POST") return handleSubmission(req, res, "enquiry");
    if (pathname === "/api/messages" && req.method === "POST") return handleSubmission(req, res, "message");
    if (pathname === "/api/submissions" && req.method === "GET") return handleAdmin(req, res);
    return sendJson(res, 404, { error: "Not found." });
  }

  /* Serve files from the project folder, but never the server code or hidden files */
  function serveStatic(req, res, pathname) {
    let relative;
    try {
      relative = decodeURIComponent(pathname);
    } catch {
      res.writeHead(400);
      return res.end("Bad request");
    }
    if (relative.endsWith("/")) relative += "index.html";
    const file = path.normalize(path.join(ROOT, relative));
    const blocked = relative.split("/").some((part) => part.startsWith(".")) || /^\/(server|node_modules)(\/|$)/.test(relative);
    if (!file.startsWith(ROOT + path.sep) || blocked) {
      res.writeHead(404); return res.end("Not found");
    }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }); return res.end("<h1>Page not found</h1>"); }
      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Content-Length": data.length,
        "Cache-Control": "public, max-age=300"
      });
      res.end(req.method === "HEAD" ? undefined : data);
    });
  }

  async function handler(req, res) {
    /* Basic security headers for every response */
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "DENY");
    setCors(req, res);
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

    const { pathname } = new URL(req.url, "http://localhost");
    try {
      if (pathname.startsWith("/api/")) return await handleApi(req, res, pathname);
      if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
      return serveStatic(req, res, pathname);
    } catch (error) {
      if (error && error.status) return sendJson(res, error.status, { error: error.message });
      console.error(error);
      return sendJson(res, 500, { error: "Something went wrong on our side. Please try again later." });
    }
  }

  return { handler, db, config };
}

/* Start the server only when this file is run directly (not during tests) */
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const { handler, config } = createApp();
  http.createServer(handler).listen(port, () => {
    console.log(`Khabzo website running at http://localhost:${port}`);
    console.log(`Allowed origins for the API: ${config.allowedOrigins.join(", ")}`);
  });
}

module.exports = { createApp, makeReference };
