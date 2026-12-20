/* ==========================================================
   Khabzo General Services - services-data.js

   One source of truth for the services list. It is used by:
   - services.html  -> builds the searchable / filterable cards
   - enquiry.html   -> fills the "Service required" dropdown
   - server/        -> calculates the indicative quote and
                       availability on the server

   NOTE: the rates below are ILLUSTRATIVE PLACEHOLDERS for this
   student project. They are not real Khabzo prices.
   (Amounts in South African rand, excluding VAT.)
   ========================================================== */
const KGS_SERVICES = [
  {
    id: "general-construction",
    title: "General Construction",
    category: "Construction",
    summary: "Full-scope general construction delivered to professional standards, from groundworks through to completion, for commercial and government projects.",
    image: "images/photos/concrete-slab-pour-workers.jpg",
    alt: "Workers pouring a concrete slab on a building",
    tags: ["building", "commercial", "government", "groundworks", "contractor"],
    unit: "m² of floor area", rateLabel: "m²", rate: 7500, leadDays: 15
  },
  {
    id: "civil-construction",
    title: "Civil Construction",
    category: "Construction",
    summary: "Civil works including earthworks, roads and infrastructure, executed with trained personnel and well-maintained plant.",
    image: "images/photos/gabion-retaining-wall-slope.jpg",
    alt: "Gabion stone baskets forming a retaining wall on a slope",
    tags: ["roads", "infrastructure", "earthworks", "municipal", "excavator"],
    unit: "crew-days", rateLabel: "crew-day", rate: 18500, leadDays: 7
  },
  {
    id: "earthworks-site-clearance",
    title: "Earthworks & Site Clearance",
    category: "Construction",
    summary: "Bulk excavation, levelling, compaction and site clearing so your site is ready for foundations, roads or services.",
    tags: ["excavation", "levelling", "compaction", "site preparation"],
    unit: "m² of site", rateLabel: "m²", rate: 95, leadDays: 5
  },
  {
    id: "supply-of-aggregates",
    title: "Supply of Aggregates",
    category: "Materials Supply",
    summary: "Reliable sourcing and supply of construction aggregates, ensuring consistent quality and on-time delivery to site.",
    tags: ["gravel", "sand", "stone", "crusher run", "materials", "delivery"],
    unit: "m³ of material", rateLabel: "m³", rate: 420, leadDays: 2
  },
  {
    id: "plant-hire-transport",
    title: "Plant Hire & Transport",
    category: "Plant & Transport",
    summary: "Dependable yellow plant, transport and logistics support, mobilised quickly across projects and locations, backed by our 24-hour service commitment.",
    tags: ["yellow plant", "hire", "logistics", "low-bed", "24 hour"],
    unit: "days of hire", rateLabel: "day", rate: 6500, leadDays: 1
  },
  {
    id: "material-haulage",
    title: "Material Haulage",
    category: "Plant & Transport",
    summary: "Tipper and truck haulage of aggregates, rubble and building materials between suppliers, depots and your site.",
    tags: ["tipper", "trucks", "rubble", "haulage", "transport"],
    unit: "trips", rateLabel: "trip", rate: 3200, leadDays: 1
  },
  {
    id: "plumbing-services",
    title: "Plumbing Services",
    category: "Plumbing",
    summary: "Professional plumbing installation and maintenance for residential, commercial and municipal facilities.",
    tags: ["pipes", "installation", "repairs", "municipal", "maintenance"],
    unit: "hours of labour", rateLabel: "hour", rate: 650, leadDays: 2
  },
  {
    id: "plumbing-maintenance-contracts",
    title: "Plumbing Maintenance Contracts",
    category: "Plumbing",
    summary: "Planned monthly inspections and call-out cover for buildings and facilities, so leaks and faults are fixed before they become costly.",
    tags: ["contract", "inspection", "call-out", "facilities", "preventative"],
    unit: "months of cover", rateLabel: "month", rate: 4500, leadDays: 5
  }
];

/* Share the list with the browser (window) and with Node.js (server) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = KGS_SERVICES;
} else {
  window.KGS_SERVICES = KGS_SERVICES;
}
