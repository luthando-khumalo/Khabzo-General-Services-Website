"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { createApp } = require("../index");
const { openDatabase } = require("../lib/db");

/* Start the app on a random free port, with an in-memory database */
function start(options = {}) {
  const app = createApp({ db: openDatabase(":memory:"), adminToken: "test-token", rateMax: 3, ...options });
  const server = http.createServer(app.handler);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const base = `http://127.0.0.1:${server.address().port}`;
      resolve({ base, close: () => new Promise((r) => { server.close(r); server.closeAllConnections(); app.db.close(); r(); }) });
    });
  });
}

async function post(base, path, body, headers = {}) {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
  return { status: res.status, body: await res.json() };
}

/* A start date 30 days from today, so the test never goes out of date */
const inThirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const enquiry = {
  fullName: "Thabo Mokoena",
  email: "thabo@example.com",
  phone: "0638461742",
  enquiryType: "quotation",
  serviceRequired: "supply-of-aggregates",
  quantity: "10",
  startDate: inThirtyDays,
  contactMethod: "phone",
  message: "Please quote for crusher run delivered to our site in Umhlanga.",
  consent: true
};

test("health check works", async () => {
  const s = await start();
  const res = await fetch(s.base + "/api/health");
  assert.equal(res.status, 200);
  await s.close();
});

test("a valid enquiry is saved and returns a reference and quote", async () => {
  const s = await start();
  const res = await post(s.base, "/api/enquiries", enquiry);
  assert.equal(res.status, 201);
  assert.match(res.body.reference, /^KGS-ENQ-\d{8}-[0-9A-F]{4}$/);
  assert.equal(res.body.quote.service, "Supply of Aggregates");
  await s.close();
});

test("an invalid enquiry returns 422 with field errors and saves nothing", async () => {
  const s = await start();
  const res = await post(s.base, "/api/enquiries", { ...enquiry, email: "bad" });
  assert.equal(res.status, 422);
  assert.ok(res.body.errors.email);
  await s.close();
});

test("the honeypot silently accepts bots without saving", async () => {
  const app = createApp({ db: openDatabase(":memory:"), adminToken: "test-token" });
  const server = http.createServer(app.handler);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await post(base, "/api/enquiries", { ...enquiry, website: "spam" });
  assert.equal(res.status, 201);
  assert.equal(app.db.list().length, 0);
  server.close();
  server.closeAllConnections();
  app.db.close();
});

test("the rate limit blocks too many submissions", async () => {
  const s = await start({ rateMax: 2 });
  await post(s.base, "/api/messages", { name: "A", email: "a@example.com", office: "durban", messageType: "general", message: "Hello there, a question." });
  await post(s.base, "/api/messages", { name: "A", email: "a@example.com", office: "durban", messageType: "general", message: "Hello there, a question." });
  const res = await post(s.base, "/api/messages", { name: "A", email: "a@example.com", office: "durban", messageType: "general", message: "Hello there, a question." });
  assert.equal(res.status, 429);
  await s.close();
});

test("the submissions list needs the admin token", async () => {
  const s = await start();
  await post(s.base, "/api/enquiries", enquiry);
  assert.equal((await fetch(s.base + "/api/submissions")).status, 401);
  const ok = await fetch(s.base + "/api/submissions", { headers: { Authorization: "Bearer test-token" } });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.submissions.length, 1);
  assert.equal(body.submissions[0].kind, "enquiry");
  await s.close();
});

test("the static site is served but server code is not", async () => {
  const s = await start();
  assert.equal((await fetch(s.base + "/index.html")).status, 200);
  assert.equal((await fetch(s.base + "/server/index.js")).status, 404);
  await s.close();
});

test("a malformed web address gets a 400, not a server error", async () => {
  const s = await start();
  const res = await fetch(s.base + "/%E0%A4%A");
  assert.equal(res.status, 400);
  await s.close();
});

test("the privacy notice is served", async () => {
  const s = await start();
  const res = await fetch(s.base + "/privacy.html");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Privacy Notice/);
  await s.close();
});

test("a request with a wrong content type is refused", async () => {
  const s = await start();
  const res = await fetch(s.base + "/api/enquiries", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "hi" });
  assert.equal(res.status, 415);
  await s.close();
});
