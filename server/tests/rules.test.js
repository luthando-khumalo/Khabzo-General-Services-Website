"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { validateEnquiry, validateMessage } = require("../lib/rules");

const today = new Date(Date.UTC(2026, 10, 9)); // 9 November 2026

const goodEnquiry = {
  fullName: "Thabo Mokoena",
  email: "thabo@example.com",
  phone: "063 846 1742",
  enquiryType: "quotation",
  serviceRequired: "civil-construction",
  quantity: "3",
  startDate: "2026-11-20",
  contactMethod: "email",
  message: "We need earthworks for a road project in Durban next month.",
  consent: "yes"
};

test("a complete quotation enquiry is valid", () => {
  const { errors, value } = validateEnquiry(goodEnquiry, today);
  assert.deepEqual(errors, {});
  assert.equal(value.urgent, false);
});

test("missing fields produce readable errors", () => {
  const { errors } = validateEnquiry({ fullName: "", email: "nope", phone: "123" }, today);
  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.phone);
  assert.ok(errors.consent);
  assert.ok(errors.message);
});

test("a start date in the past is rejected", () => {
  const { errors } = validateEnquiry({ ...goodEnquiry, startDate: "2026-11-01" }, today);
  assert.match(errors.startDate, /past/);
});

test("quote fields are not required for a tender enquiry", () => {
  const { errors } = validateEnquiry({ ...goodEnquiry, enquiryType: "tender-partnership", serviceRequired: "", quantity: "", startDate: "" }, today);
  assert.equal(errors.serviceRequired, undefined);
  assert.equal(errors.quantity, undefined);
});

test("an unknown service is rejected", () => {
  const { errors } = validateEnquiry({ ...goodEnquiry, serviceRequired: "rocket-launch" }, today);
  assert.ok(errors.serviceRequired);
});

test("a valid contact message passes; a short one fails", () => {
  const ok = validateMessage({ name: "Naledi", email: "naledi@example.com", office: "durban", messageType: "general", message: "Hello, are you open on Saturday?" });
  assert.deepEqual(ok.errors, {});
  const bad = validateMessage({ name: "Naledi", email: "naledi@example.com", office: "durban", messageType: "general", message: "Hi" });
  assert.ok(bad.errors.message);
});
