"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { estimate, addWorkingDays } = require("../lib/quote");

const monday = new Date(Date.UTC(2026, 10, 9)); // Monday 9 November 2026

test("working days skip weekends", () => {
  // Friday 13 Nov + 1 working day = Monday 16 Nov
  const friday = new Date(Date.UTC(2026, 10, 13));
  assert.equal(addWorkingDays(friday, 1).toISOString().slice(0, 10), "2026-11-16");
});

test("quotation totals add urgent surcharge and VAT", () => {
  const q = estimate({ serviceId: "civil-construction", quantity: 3, urgent: true, enquiryType: "quotation", startDate: "2026-11-20", today: monday });
  assert.equal(q.subtotal, 55500);
  assert.equal(q.surcharge, 8325);
  assert.equal(q.vat, 9573.75);
  assert.equal(q.indicativeTotal, 73398.75);
  assert.equal(q.leadDays, 4);
  assert.equal(q.earliestStart, "2026-11-13");
  assert.equal(q.canMeetStart, true);
});

test("availability enquiries get no price", () => {
  const a = estimate({ serviceId: "plant-hire-transport", quantity: 2, urgent: false, enquiryType: "availability", startDate: "2026-11-09", today: monday });
  assert.equal(a.indicativeTotal, undefined);
  assert.equal(a.canMeetStart, false);
  assert.equal(a.earliestStart, "2026-11-10");
  assert.equal(a.leadDays, 1);
});

test("an unknown service returns nothing", () => {
  assert.equal(estimate({ serviceId: "nope", quantity: 1, urgent: false, enquiryType: "quotation", startDate: "2026-11-20", today: monday }), null);
});
