/* ==========================================================
   Khabzo General Services - main.js (full-stack version)

   CONTENTS
   1.  Helpers
   2.  Shared page features (year, reveal on scroll, back to top)
   3.  Modal dialog helper
   4.  Services page: dynamic cards + search / filter / sort
   5.  Services page: accordion (jQuery)
   6.  Gallery lightbox
   7.  Contact page: nearest office (Google Maps embeds)
   8.  Forms: validation framework
   9.  Enquiry form: validation, AJAX, cost + availability response
   10. Contact form: validation, API request, email compiler
   11. Start-up
   ========================================================== */
"use strict";

/* ----------------------------------------------------------
   1. HELPERS
---------------------------------------------------------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/* Build a DOM element safely. All text goes in through textContent,
   so nothing a user types can ever be run as HTML. */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === false || value === null || value === undefined) return;
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value === true ? "" : value);
  });
  children.flat().forEach((child) => {
    if (child === null || child === undefined) return;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  });
  return node;
}

const money = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }); /* keeps cents, e.g. R 73 398,75 */
const dateFormat = new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function toISODate(date) {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
}

const CONTACT_EMAIL = "luthandokhumalo44@gmail.com"; /* recipient used by the contact form email */

/* ----------------------------------------------------------
   2. SHARED PAGE FEATURES
---------------------------------------------------------- */
function initShared() {
  /* Keep the copyright year current */
  $$("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });

  /* Reveal sections as they scroll into view (CSS does the animation) */
  const targets = $$("main > section, .service-cards article, .culture-tile");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    targets.forEach((target) => { target.classList.add("reveal"); observer.observe(target); });
  }

  /* Back-to-top button, created with the DOM and shown after scrolling */
  const topButton = el("button", { type: "button", class: "back-to-top", "aria-label": "Back to top", hidden: true, text: "↑" });
  document.body.append(topButton);
  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => { topButton.hidden = window.scrollY < 600; }, { passive: true });
}

/* ----------------------------------------------------------
   3. MODAL DIALOG HELPER (uses the native <dialog> element)
---------------------------------------------------------- */
function openModal(dialog) {
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function initDialogs() {
  $$("dialog").forEach((dialog) => {
    /* close buttons */
    $$("[data-close]", dialog).forEach((btn) => btn.addEventListener("click", () => dialog.close()));
    /* click on the dark backdrop closes it */
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  });
}

/* ----------------------------------------------------------
   4. SERVICES PAGE: DYNAMIC CARDS + SEARCH / FILTER / SORT
---------------------------------------------------------- */
function initServices() {
  const list = $("#service-list");
  const search = $("#service-search");
  if (!list || !search || !window.KGS_SERVICES) return;

  $("#service-toolbar").hidden = false; /* controls need JavaScript, so only show them now */
  const category = $("#service-category");
  const sort = $("#service-sort");
  const count = $("#service-count");
  const empty = $("#service-empty");
  const reset = $("#service-reset");
  const services = window.KGS_SERVICES.map((service, index) => ({ ...service, order: index + 1 }));

  /* build the category dropdown from the data */
  [...new Set(services.map((s) => s.category))].sort().forEach((name) => {
    category.append(el("option", { value: name, text: name }));
  });

  const sorters = {
    featured: (a, b) => a.order - b.order,
    "name-asc": (a, b) => a.title.localeCompare(b.title),
    "name-desc": (a, b) => b.title.localeCompare(a.title),
    fastest: (a, b) => a.leadDays - b.leadDays || a.order - b.order
  };

  function matches(service, query) {
    const haystack = [service.title, service.summary, service.category, ...service.tags].join(" ").toLowerCase();
    return query.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
  }

  function buildCard(service) {
    const leadText = service.leadDays === 1 ? "Mobilise within 1 working day" : `Mobilise within ${service.leadDays} working days`;
    return el("article", { class: "service fade-in", id: service.id },
      service.image ? el("img", { src: service.image, alt: service.alt, width: 800, height: 500, loading: "lazy" }) : null,
      el("span", { class: "badge", text: service.category }),
      el("h2", { text: `${String(service.order).padStart(2, "0")} - ${service.title}` }),
      el("p", { text: service.summary }),
      el("p", { class: "service-meta", text: leadText }),
      el("a", { class: "text-link", href: `enquiry.html?service=${encodeURIComponent(service.id)}`, text: "Enquire about this service →" })
    );
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const results = services
      .filter((s) => (category.value === "all" || s.category === category.value) && matches(s, query))
      .sort(sorters[sort.value]);

    list.replaceChildren(...results.map(buildCard));
    count.textContent = results.length === services.length
      ? `Showing all ${results.length} services`
      : `Showing ${results.length} of ${services.length} services`;
    empty.hidden = results.length > 0;
  }

  let timer;
  search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 150); });
  category.addEventListener("change", render);
  sort.addEventListener("change", render);
  reset.addEventListener("click", () => {
    search.value = ""; category.value = "all"; sort.value = "featured"; render(); search.focus();
  });

  render();
}

/* ----------------------------------------------------------
   5. SERVICES PAGE: ACCORDION (jQuery)
---------------------------------------------------------- */
function initAccordion() {
  const plain = $(".accordion");
  if (!plain) return;
  if (!window.jQuery) { plain.classList.add("no-jquery"); return; } /* CDN blocked: show every answer instead */
  const $accordion = window.jQuery(".accordion");

  $accordion.on("click", ".accordion-trigger", function () {
    const $button = window.jQuery(this);
    const $panel = window.jQuery("#" + $button.attr("aria-controls"));
    const isOpen = $button.attr("aria-expanded") === "true";

    /* close any other open item first */
    $accordion.find(".accordion-trigger[aria-expanded='true']").not($button).each(function () {
      window.jQuery(this).attr("aria-expanded", "false");
      window.jQuery("#" + window.jQuery(this).attr("aria-controls")).slideUp(250);
    });

    $button.attr("aria-expanded", String(!isOpen));
    $panel.stop(true, true).slideToggle(250);
  });
}

/* ----------------------------------------------------------
   6. GALLERY LIGHTBOX
---------------------------------------------------------- */
function initLightbox() {
  const items = $$(".gallery-item");
  const dialog = $("#lightbox");
  if (!items.length || !dialog) return;

  const image = $("img", dialog);
  const caption = $("figcaption", dialog);
  let index = 0;

  function show(newIndex) {
    index = (newIndex + items.length) % items.length;
    const item = items[index];
    image.src = item.dataset.full;
    image.alt = item.dataset.alt;
    caption.textContent = `${item.dataset.caption} (${index + 1} of ${items.length})`;
  }

  items.forEach((item, i) => item.addEventListener("click", () => { show(i); openModal(dialog); }));
  $("[data-prev]", dialog).addEventListener("click", () => show(index - 1));
  $("[data-next]", dialog).addEventListener("click", () => show(index + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
}

/* ----------------------------------------------------------
   7. CONTACT PAGE: NEAREST OFFICE
   The maps are Google Map embeds written in contact.html.
   This code only works out which office is closest to the visitor.
---------------------------------------------------------- */
function initMaps() {
  const cards = $$(".contact-card[data-lat]");
  const button = $("#find-nearest");
  const output = $("#nearest-result");
  if (!cards.length || !button || !output) return;

  const toRad = (deg) => (deg * Math.PI) / 180;
  function distanceKm(lat1, lng1, lat2, lng2) { /* haversine formula: distance over the Earth's surface */
    const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  button.addEventListener("click", () => {
    if (!navigator.geolocation) { output.textContent = "Your browser does not support location services."; return; }
    output.textContent = "Finding your location…";
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const ranked = cards
        .map((card) => ({ card, name: card.dataset.name, km: distanceKm(latitude, longitude, Number(card.dataset.lat), Number(card.dataset.lng)) }))
        .sort((a, b) => a.km - b.km);
      const nearest = ranked[0];
      cards.forEach((card) => card.classList.remove("is-nearest"));
      nearest.card.classList.add("is-nearest");
      output.textContent = `Your nearest office is ${nearest.name}, about ${Math.round(nearest.km)} km away.`;
      nearest.card.scrollIntoView({ behavior: "smooth", block: "center" });
    }, () => {
      output.textContent = "We could not get your location. You can still look at both maps below.";
    }, { timeout: 8000 });
  });
}

/* ----------------------------------------------------------
   8. FORMS: VALIDATION FRAMEWORK
---------------------------------------------------------- */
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
  button.textContent = sending ? "Sending…" : label;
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

/* ----------------------------------------------------------
   9. ENQUIRY FORM: validation, API request, quote response
---------------------------------------------------------- */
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

  /* pre-select the service when arriving from a card on the services page */
  const wanted = new URLSearchParams(window.location.search).get("service");
  if (wanted && services.some((s) => s.id === wanted)) {
    typeSelect.value = "quotation";
    serviceSelect.value = wanted;
    updateUnit();
  }
  toggleQuoteFields();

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
      toggleQuoteFields();
      updateUnit();
      status.textContent = "";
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
        note = "This is an indicative estimate only, not a formal quotation. Final pricing depends on site conditions, distance and specification.";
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

/* ----------------------------------------------------------
   10. CONTACT FORM: validation, API request, email compiler
---------------------------------------------------------- */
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
      status.textContent = "";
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
      el("p", { class: "response-actions" },
        el("a", { class: "cta-button", href: mailto, text: "Open in my email app" }),
        el("button", { type: "button", class: "secondary-button", id: "copy-email", text: "Copy email text" })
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

/* ----------------------------------------------------------
   11. START-UP
---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initShared();
  initDialogs();
  initServices();
  initAccordion();
  initLightbox();
  initMaps();
  initEnquiryForm();
  initContactForm();
});
