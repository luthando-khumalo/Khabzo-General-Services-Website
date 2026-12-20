"use strict";
/* Quote and availability maths. Runs on the server so the
   browser cannot change the price or the lead time. */

const services = require("../../js/services-data.js");

const URGENT_SURCHARGE = 0.15; // 15% extra for urgent jobs
const VAT_RATE = 0.15;         // South African VAT

/* Add Monday-Friday working days to a UTC date */
function addWorkingDays(start, days) {
  const date = new Date(start.getTime());
  let added = 0;
  while (added < days) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return date;
}

/* Turn "2026-11-20" into a UTC date at midnight */
function parseDay(text) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function toDay(date) {
  return date.toISOString().slice(0, 10);
}

function money(value) {
  return Math.round(value * 100) / 100;
}

/* Works out lead time, earliest start and (for quotations) the price */
function estimate({ serviceId, quantity, urgent, enquiryType, startDate, today }) {
  const service = services.find((s) => s.id === serviceId);
  if (!service) return null;

  const leadDays = urgent ? Math.max(1, Math.ceil(service.leadDays / 2)) : service.leadDays;
  const earliest = addWorkingDays(today, leadDays);
  const requested = parseDay(startDate);

  const result = {
    service: service.title,
    unit: service.unit,
    quantity,
    leadDays,
    earliestStart: toDay(earliest),
    requestedStart: startDate,
    canMeetStart: requested >= earliest,
    urgent
  };

  if (enquiryType === "quotation") {
    const subtotal = quantity * service.rate;
    const surcharge = urgent ? subtotal * URGENT_SURCHARGE : 0;
    const vat = (subtotal + surcharge) * VAT_RATE;
    result.rate = service.rate;
    result.rateLabel = service.rateLabel;
    result.subtotal = money(subtotal);
    result.surcharge = money(surcharge);
    result.vat = money(vat);
    result.indicativeTotal = money(subtotal + surcharge + vat);
  }
  return result;
}

module.exports = { estimate, addWorkingDays, parseDay, toDay, services };
