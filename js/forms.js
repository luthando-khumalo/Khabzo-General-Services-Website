/* ==========================================================
   Enquiry and contact forms: validation and API requests.
   The rules mirror server/lib/rules.js; the server re-checks all.
   Endpoints: POST /api/enquiries, POST /api/messages
   ========================================================== */
"use strict";

(() => {
const { $, $$, el, openModal } = window.KGS;
const CONTACT_EMAIL = "luthandokhumalo44@gmail.com";
const money = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" });
const dateFormat = new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function toISODate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

const patterns = {
  name: /^[\p{L}][\p{L}\s'.-]*$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^(?:\+27|0)[1-8][0-9]{8}$/   /* South African numbers: 0XX XXX XXXX or +27 XX XXX XXXX */
};

const rule = {
  name(value, label = "Full name") {
    const v = value.trim();
    if (!v) return `${label} is required.`;
    if (v.length < 2) return `${label} must be at least 2 characters.`;
    if (v.length > 60) return `${label} must be 60 characters or fewer.`;
    if (!patterns.name.test(v)) return `${label} may only contain letters, spaces, apostrophes, full stops and hyphens.`;
    return "";
  },
  email(value) {
    const v = value.trim();
    if (!v) return "Email address is required.";
    if (!patterns.email.test(v)) return "Enter a valid email address, for example name@example.com.";
    return "";
  },
  phone(value, required = true) {
    const v = value.replace(/[\s()-]/g, "");
    if (!v) return required ? "Phone number is required." : "";
    if (!patterns.phone.test(v)) return "Enter a valid South African number, for example 063 846 1742 or +27 63 846 1742.";
    return "";
  },
  select(value, label) {
    return value ? "" : `Please choose ${label}.`;
  },
  text(value, label, min, max) {
    const v = value.trim();
    if (!v) return `${label} is required.`;
    if (v.length < min) return `${label} must be at least ${min} characters (you have ${v.length}).`;
    if (v.length > max) return `${label} must be ${max} characters or fewer (you have ${v.length}).`;
    return "";
  }
};

/* Wire a form to a set of rules.
   rules = { fieldName: (form) => "error message" or "" }
   Errors appear in the element with data-error-for="fieldName". */
function setupForm(form, rules, onValid) {
  form.noValidate = true; /* we show our own messages instead of the browser's bubbles */
  const status = $(".form-status", form);

  function fieldsFor(name) { return $$(`[name="${name}"]`, form); }

  function show(name, message) {
    const nodes = fieldsFor(name);
    const group = nodes[0] && nodes[0].closest(".form-group, fieldset");
    const errorNode = $(`[data-error-for="${name}"]`, form);
    if (errorNode) errorNode.textContent = message;
    nodes.forEach((node) => node.setAttribute("aria-invalid", message ? "true" : "false"));
    if (group) {
      group.classList.toggle("has-error", Boolean(message));
      const hasValue = nodes.some((n) => (n.type === "checkbox" || n.type === "radio") ? n.checked : n.value.trim() !== "");
      group.classList.toggle("is-valid", !message && hasValue);
    }
  }

  function check(name) {
    const nodes = fieldsFor(name);
    const hidden = nodes[0] && nodes[0].closest("[hidden]");
    const message = hidden ? "" : rules[name](form);
    show(name, message);
    return message;
  }

  Object.keys(rules).forEach((name) => {
    fieldsFor(name).forEach((node) => {
      node.addEventListener("blur", () => check(name));
      node.addEventListener("input", () => { if (node.closest(".has-error")) check(name); else if (node.type !== "checkbox" && node.type !== "radio") check(name); });
      node.addEventListener("change", () => check(name));
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if ($(".hp-field input", form) && $(".hp-field input", form).value) return; /* honeypot: silently ignore bots */

    const failed = Object.keys(rules).filter((name) => check(name));
    if (failed.length) {
      status.className = "form-status is-error";
      status.textContent = `Please fix ${failed.length} ${failed.length === 1 ? "problem" : "problems"} below and try again.`;
      const first = fieldsFor(failed[0])[0];
      if (first) first.focus();
      return;
    }
    status.className = "form-status";
    status.textContent = "";
    onValid();
  });

  form.addEventListener("reset", () => {
    Object.keys(rules).forEach((name) => show(name, ""));
    $$(".is-valid", form).forEach((n) => n.classList.remove("is-valid"));
    status.className = "form-status";
    status.textContent = "";
    updateCounters(form);
  });

  return { check, show };
}

/* Character counters on textareas */
function updateCounters(form) {
  $$("textarea[maxlength]", form).forEach((area) => {
    const counter = $(`[data-count-for="${area.id}"]`, form);
    if (counter) counter.textContent = `${area.value.length} / ${area.maxLength}`;
  });
}
function initCounters(form) {
  $$("textarea[maxlength]", form).forEach((area) => area.addEventListener("input", () => updateCounters(form)));
  updateCounters(form);
}

/* Send data to the API (server/index.js). API_BASE comes from js/config.js.
   It is empty when the website and API run on the same server. */
const API_BASE = (window.KGS_CONFIG && window.KGS_CONFIG.apiBase) || "";

async function postJSON(path, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000); // give up after 10 seconds
  try {
    const response = await fetch(API_BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({})); // a reply that is not JSON becomes {}
    if (!response.ok) {
      const error = new Error(data.error || `Server responded with ${response.status}`);
      error.status = response.status;
      error.errors = data.errors || null; // field errors from the server, if any
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function setSending(form, sending, label) {
  const button = $("button[type='submit']", form);
  button.disabled = sending;
  button.replaceChildren(...(sending ? [el("span", { class: "spinner", "aria-hidden": "true" }), "Sending…"] : [label]));
  form.setAttribute("aria-busy", String(sending));
}

/* Build the object the API expects. `fields` maps API names
   to the form's field names. */
function apiPayload(form, fields) {
  const payload = {};
  Object.entries(fields).forEach(([apiName, fieldName]) => {
    const node = form.elements[fieldName];
    if (!node) return;
    payload[apiName] = node.type === "checkbox" ? node.checked : String(node.value || "").trim();
  });
  return payload;
}

/* Show the server's field errors, or one friendly message if the request failed */
function showServerError(status, formApi, error, fields, fallbackText) {
  status.className = "form-status is-error";
  if (error.errors) {
    Object.entries(error.errors).forEach(([apiName, message]) => formApi.show(fields[apiName], message));
    status.textContent = "Please check the highlighted fields and try again.";
    const firstName = Object.keys(error.errors).map((key) => fields[key]).find(Boolean);
    const first = firstName && document.querySelector(`[name="${firstName}"]`);
    if (first) first.focus();
  } else if (error.status === 429) {
    status.textContent = error.message; // "Too many submissions" message from the server
  } else {
    status.textContent = fallbackText;
  }
}

const ENQUIRY_FIELDS = {
  fullName: "full-name", companyName: "company-name", email: "email", phone: "phone",
  enquiryType: "enquiry-type", serviceRequired: "service-required", quantity: "quantity",
  startDate: "start-date", urgent: "urgent", contactMethod: "contact-method",
  message: "message", consent: "consent", website: "website"
};

function initEnquiryForm() {
  const form = $("#enquiry-form-element");
  if (!form || !window.KGS_SERVICES) return;

  const typeSelect = $("#enquiry-type");
  const serviceSelect = $("#service-required");
  const quoteFields = $("#quote-fields");
  const unitLabel = $("#quantity-unit");
  const startDate = $("#start-date");
  const services = window.KGS_SERVICES;
  const needsQuote = () => ["quotation", "availability"].includes(typeSelect.value);

  /* fill the service dropdown from the shared data */
  services.forEach((s) => serviceSelect.append(el("option", { value: s.id, text: s.title })));

  /* earliest sensible start date is today */
  startDate.min = toISODate(new Date());

  /* show the quantity unit that matches the chosen service */
  function updateUnit() {
    const service = services.find((s) => s.id === serviceSelect.value);
    unitLabel.textContent = service ? `Quantity (${service.unit})` : "Quantity";
  }
  serviceSelect.addEventListener("change", updateUnit);

  /* only ask for service details on quotation / availability enquiries */
  function toggleQuoteFields() {
    quoteFields.hidden = !needsQuote();
  }
  typeSelect.addEventListener("change", toggleQuoteFields);

  /* Turnaround panel beside the form. Mirrors the lead-time rule in
     server/lib/quote.js; the server's answer is the one that counts. */
  const urgentBox = form.elements.urgent;
  function updateTurnaround() {
    const output = $("#turnaround-selection");
    const service = services.find((s) => s.id === serviceSelect.value);
    if (!service || !needsQuote()) {
      output.textContent = "Choose a quotation or availability enquiry and a service to see its indicative lead time.";
      return;
    }
    const days = urgentBox.checked ? Math.max(1, Math.ceil(service.leadDays / 2)) : service.leadDays;
    output.textContent = `${service.title}: about ${days} working ${days === 1 ? "day" : "days"} to mobilise${urgentBox.checked ? " (urgent, 15% surcharge)" : ""}. Priced per ${service.rateLabel}.`;
  }
  [typeSelect, serviceSelect, urgentBox].forEach((node) => node.addEventListener("change", updateTurnaround));
  form.addEventListener("reset", () => setTimeout(() => { toggleQuoteFields(); updateUnit(); updateTurnaround(); }));

  /* pre-select the service when arriving from a card on the services page */
  const params = new URLSearchParams(window.location.search);
  const wanted = params.get("service");
  if (wanted && services.some((s) => s.id === wanted)) {
    typeSelect.value = "quotation";
    serviceSelect.value = wanted;
    updateUnit();
  }
  if (params.get("request") === "profile") {
    typeSelect.value = "other";
    form.elements.message.value = "Please send me the Khabzo General Services company profile and capability sheet.";
  }
  toggleQuoteFields();
  updateTurnaround();

  /* Quick checks in the browser give instant feedback.
     The server checks everything again before saving. */
  const rules = {
    "full-name": (f) => rule.name(f.elements["full-name"].value),
    "company-name": (f) => (f.elements["company-name"].value.trim().length > 80 ? "Company name must be 80 characters or fewer." : ""),
    email: (f) => rule.email(f.elements.email.value),
    phone: (f) => rule.phone(f.elements.phone.value),
    "enquiry-type": (f) => rule.select(f.elements["enquiry-type"].value, "an enquiry type"),
    "service-required": (f) => (needsQuote() ? rule.select(f.elements["service-required"].value, "the service you need") : ""),
    quantity: (f) => {
      if (!needsQuote()) return "";
      const raw = f.elements.quantity.value.trim();
      if (!raw) return "Quantity is required.";
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= 0) return "Enter a quantity greater than zero.";
      if (n > 100000) return "Quantity is too large. For very large projects, choose Tender / subcontracting partnership.";
      return "";
    },
    "start-date": (f) => {
      if (!needsQuote()) return "";
      const raw = f.elements["start-date"].value;
      if (!raw) return "Preferred start date is required.";
      const picked = new Date(raw + "T00:00:00");
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const limit = new Date(today); limit.setFullYear(limit.getFullYear() + 2);
      if (Number.isNaN(picked.getTime())) return "Enter a valid date.";
      if (picked < today) return "The start date cannot be in the past.";
      if (picked > limit) return "Choose a start date within the next two years.";
      return "";
    },
    "contact-method": (f) => (f.elements["contact-method"].value ? "" : "Please choose how we should contact you."),
    message: (f) => rule.text(f.elements.message.value, "Message", 20, 1000),
    consent: (f) => (f.elements.consent.checked ? "" : "Please agree to us contacting you about this enquiry.")
  };

  initCounters(form);
  const status = $(".form-status", form);
  const fallback = `We could not send your enquiry just now. Please try again later, or email us at ${CONTACT_EMAIL}.`;

  const formApi = setupForm(form, rules, async () => {
    const data = apiPayload(form, ENQUIRY_FIELDS);
    setSending(form, true, "Submit Enquiry");
    status.className = "form-status";
    status.textContent = "Sending your enquiry…";
    try {
      const result = await postJSON("/api/enquiries", data);
      showEnquiryResponse(data, result);
      form.reset();
      status.className = "form-status is-success";
      status.textContent = `Enquiry sent. Your reference is ${result.reference}.`;
    } catch (error) {
      showServerError(status, formApi, error, ENQUIRY_FIELDS, fallback);
    } finally {
      setSending(form, false, "Submit Enquiry");
    }
  });

  /* Show the reference and the quote calculated by the server */
  function showEnquiryResponse(data, result) {
    const dialog = $("#response-modal");
    const body = $("#response-body", dialog);
    const quote = result.quote;
    const rows = [["Reference", result.reference]];
    const heading = "Thank you, " + data.fullName.split(" ")[0];
    let intro;
    let note;

    if (quote) {
      const requested = new Date(quote.requestedStart + "T00:00:00");
      const earliest = new Date(quote.earliestStart + "T00:00:00");
      rows.push(["Service", quote.service]);
      rows.push(["Quantity", `${Number(quote.quantity).toLocaleString("en-ZA")} ${quote.unit}`]);
      rows.push(["Preferred start", dateFormat.format(requested)]);
      rows.push(["Availability", quote.canMeetStart
        ? "Available. We can mobilise by your requested date."
        : `Earliest start is ${dateFormat.format(earliest)} (${quote.leadDays} working ${quote.leadDays === 1 ? "day" : "days"} lead time${quote.urgent ? ", urgent" : ""}).`]);

      if (quote.indicativeTotal !== undefined) {
        rows.push(["Rate", `${money.format(quote.rate)} per ${quote.rateLabel}`]);
        rows.push(["Subtotal", money.format(quote.subtotal)]);
        if (quote.urgent) rows.push(["Urgent surcharge (15%)", money.format(quote.surcharge)]);
        rows.push(["VAT (15%)", money.format(quote.vat)]);
        rows.push(["Indicative total", money.format(quote.indicativeTotal)]);
        note = "This is an indicative estimate only, not a formal quotation. The rates behind it are placeholder figures still to be confirmed. Final pricing depends on site conditions, distance and specification.";
      } else {
        note = "Want a price as well? Submit another enquiry and choose “Request a quotation”.";
      }
      intro = `We have received your ${data.enquiryType === "quotation" ? "quotation request" : "availability enquiry"}.`;
    } else if (data.enquiryType === "tender-partnership") {
      intro = "We have received your tender / subcontracting partnership enquiry.";
      rows.push(["Cost", "There is no charge for an initial partnership discussion. Terms are agreed per tender."]);
      rows.push(["Availability", "Our tendering team will respond within 2 working days."]);
      note = "Please have your CIDB grading, B-BBEE certificate and tender closing date ready.";
    } else {
      intro = "We have received your enquiry.";
      rows.push(["Availability", "A team member will respond within 2 working days."]);
      note = "For urgent matters, please call 063 846 1742.";
    }

    rows.push(["Contact preference", data.contactMethod === "phone" ? `Phone: ${data.phone}` : `Email: ${data.email}`]);

    $("#response-title", dialog).textContent = heading;
    body.replaceChildren(
      el("p", { text: intro }),
      el("dl", { class: "response-list" }, rows.flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { text: v })])),
      el("p", { class: "response-note", text: note })
    );
    openModal(dialog);
  }
}

const CONTACT_FIELDS = {
  name: "contact-name", email: "contact-email", phone: "contact-phone", office: "contact-office",
  messageType: "contact-type", message: "contact-message", website: "website"
};

function initContactForm() {
  const form = $("#contact-form-element");
  if (!form) return;

  const rules = {
    "contact-name": (f) => rule.name(f.elements["contact-name"].value),
    "contact-email": (f) => rule.email(f.elements["contact-email"].value),
    "contact-phone": (f) => rule.phone(f.elements["contact-phone"].value, false),
    "contact-office": (f) => rule.select(f.elements["contact-office"].value, "an office"),
    "contact-type": (f) => rule.select(f.elements["contact-type"].value, "the type of message"),
    "contact-message": (f) => rule.text(f.elements["contact-message"].value, "Message", 10, 1000)
  };

  initCounters(form);
  const status = $(".form-status", form);
  const fallback = `We could not send your message just now. Please try again, or email us directly at ${CONTACT_EMAIL}.`;

  const formApi = setupForm(form, rules, async () => {
    const data = apiPayload(form, CONTACT_FIELDS);
    setSending(form, true, "Send Message");
    status.className = "form-status";
    status.textContent = "Sending your message…";
    try {
      const result = await postJSON("/api/messages", data);
      showEmail(data, result);
      form.reset();
      status.className = "form-status is-success";
      status.textContent = `Message saved. Your reference is ${result.reference}.`;
    } catch (error) {
      showServerError(status, formApi, error, CONTACT_FIELDS, fallback);
    } finally {
      setSending(form, false, "Send Message");
    }
  });

  /* Compile the saved details into an email the visitor can send */
  function showEmail(data, result) {
    const officeNames = { durban: "Durban (Head Office)", johannesburg: "Johannesburg (Branch Office)", either: "Either / Not sure" };
    const typeNames = { general: "General question", quotation: "Quotation or pricing", tender: "Tender or partnership", complaint: "Complaint or feedback", careers: "Careers or work opportunities" };
    const subject = `Website message: ${typeNames[data.messageType]} (${data.name})`;
    const lines = [
      "Hello Khabzo General Services,",
      "",
      data.message,
      "",
      "--- Contact details ---",
      `Reference: ${result.reference}`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "Not provided"}`,
      `Office: ${officeNames[data.office]}`,
      `Message type: ${typeNames[data.messageType]}`
    ];
    const body = lines.join("\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;

    const dialog = $("#response-modal");
    $("#response-title", dialog).textContent = "Message received";
    $("#response-body", dialog).replaceChildren(
      el("p", { text: `Thank you, ${data.name.split(" ")[0]}. We saved your message (reference ${result.reference}). To make sure it reaches the right person quickly, you can also send this email to ${CONTACT_EMAIL}.` }),
      el("p", { class: "email-subject" }, el("strong", { text: "Subject: " }), subject),
      el("pre", { class: "email-preview", text: body }),
      el("p", { class: "actions" },
        el("a", { class: "button", href: mailto, text: "Open in my email app" }),
        el("button", { type: "button", class: "button button-quiet", id: "copy-email", text: "Copy email text" })
      ),
      el("p", { class: "response-note", id: "copy-note", role: "status" })
    );
    $("#copy-email", dialog).addEventListener("click", async () => {
      const note = $("#copy-note", dialog);
      try { await navigator.clipboard.writeText(`To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`); note.textContent = "Email text copied."; }
      catch (error) { note.textContent = "Copying is not available in this browser. Select the text above and copy it."; }
    });
    openModal(dialog);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initEnquiryForm();
  initContactForm();
});
})();
