"use strict";
/* Server-side validation. The browser also checks, but the server
   never trusts the browser: every rule is checked again here. */

const { services } = require("./quote");

const patterns = {
  name: /^[\p{L}][\p{L}\s'.-]*$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^(?:\+27|0)[1-8][0-9]{8}$/, // South African numbers
  day: /^\d{4}-\d{2}-\d{2}$/
};

const ENQUIRY_TYPES = ["quotation", "availability", "tender-partnership", "other"];
const CONTACT_METHODS = ["email", "phone"];
const OFFICES = ["durban", "johannesburg", "either"];
const MESSAGE_TYPES = ["general", "quotation", "tender", "careers", "complaint"];
const NEEDS_SERVICE = ["quotation", "availability"];

/* Make text safe and trimmed. Non-strings become empty text. */
function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function checkName(value, label, errors, field) {
  if (!value) errors[field] = `${label} is required.`;
  else if (value.length < 2) errors[field] = `${label} must be at least 2 characters.`;
  else if (value.length > 60) errors[field] = `${label} must be 60 characters or fewer.`;
  else if (!patterns.name.test(value)) errors[field] = `${label} may only contain letters, spaces, apostrophes, full stops and hyphens.`;
}

function checkEmail(value, errors, field) {
  if (!value) errors[field] = "Email address is required.";
  else if (value.length > 254 || !patterns.email.test(value)) errors[field] = "Enter a valid email address.";
}

function checkPhone(value, errors, field, required) {
  const digits = value.replace(/[\s()-]/g, "");
  if (!digits) { if (required) errors[field] = "Phone number is required."; return; }
  if (!patterns.phone.test(digits)) errors[field] = "Enter a valid South African phone number.";
}

function checkText(value, label, min, max, errors, field) {
  if (!value) errors[field] = `${label} is required.`;
  else if (value.length < min) errors[field] = `${label} must be at least ${min} characters.`;
  else if (value.length > max) errors[field] = `${label} must be ${max} characters or fewer.`;
}

/* Quote enquiries: check the service, quantity and start date */
function checkQuoteFields(body, errors, today) {
  if (!services.some((s) => s.id === body.serviceRequired)) errors.serviceRequired = "Please choose the service you need.";

  const quantity = Number(body.quantity);
  if (body.quantity === "" || !Number.isFinite(quantity) || quantity <= 0) errors.quantity = "Enter a quantity greater than zero.";
  else if (quantity > 100000) errors.quantity = "Quantity is too large. Choose tender / subcontracting partnership instead.";

  if (!patterns.day.test(body.startDate)) {
    errors.startDate = "Preferred start date is required.";
  } else {
    const picked = new Date(`${body.startDate}T00:00:00Z`);
    const limit = new Date(today.getTime());
    limit.setUTCFullYear(limit.getUTCFullYear() + 2);
    if (Number.isNaN(picked.getTime())) errors.startDate = "Enter a valid date.";
    else if (picked < today) errors.startDate = "The start date cannot be in the past.";
    else if (picked > limit) errors.startDate = "Choose a start date within the next two years.";
  }
}

/* Returns { errors, value }. Empty errors means the data is valid. */
function validateEnquiry(body, today = new Date()) {
  const errors = {};
  const value = {
    fullName: clean(body.fullName),
    companyName: clean(body.companyName),
    email: clean(body.email),
    phone: clean(body.phone),
    enquiryType: clean(body.enquiryType),
    serviceRequired: clean(body.serviceRequired),
    quantity: typeof body.quantity === "number" ? String(body.quantity) : clean(body.quantity),
    startDate: clean(body.startDate),
    urgent: body.urgent === true || body.urgent === "yes",
    contactMethod: clean(body.contactMethod),
    message: clean(body.message),
    consent: body.consent === true || body.consent === "yes"
  };

  checkName(value.fullName, "Full name", errors, "fullName");
  if (value.companyName.length > 80) errors.companyName = "Company name must be 80 characters or fewer.";
  checkEmail(value.email, errors, "email");
  checkPhone(value.phone, errors, "phone", true);
  if (!ENQUIRY_TYPES.includes(value.enquiryType)) errors.enquiryType = "Please choose an enquiry type.";
  if (NEEDS_SERVICE.includes(value.enquiryType)) checkQuoteFields({ ...body, quantity: value.quantity, startDate: value.startDate, serviceRequired: value.serviceRequired }, errors, today);
  if (!CONTACT_METHODS.includes(value.contactMethod)) errors.contactMethod = "Please choose how we should contact you.";
  checkText(value.message, "Message", 20, 1000, errors, "message");
  if (!value.consent) errors.consent = "Please agree to us contacting you about this enquiry.";

  return { errors, value };
}

/* Returns { errors, value } for the contact form */
function validateMessage(body) {
  const errors = {};
  const value = {
    name: clean(body.name),
    email: clean(body.email),
    phone: clean(body.phone),
    office: clean(body.office),
    messageType: clean(body.messageType),
    message: clean(body.message)
  };

  checkName(value.name, "Full name", errors, "name");
  checkEmail(value.email, errors, "email");
  checkPhone(value.phone, errors, "phone", false);
  if (!OFFICES.includes(value.office)) errors.office = "Please choose an office.";
  if (!MESSAGE_TYPES.includes(value.messageType)) errors.messageType = "Please choose the type of message.";
  checkText(value.message, "Message", 10, 1000, errors, "message");

  return { errors, value };
}


module.exports = { validateEnquiry, validateMessage, patterns };
