<div align="center">

<img src="images/kgs-logo-480.png" alt="Khabzo General Services logo" width="240">

# Khabzo General Services

**Civil, construction and supply work, scoped clearly from the first enquiry.**

A responsive company website with a small Node.js API that validates enquiries, saves them, and returns an instant indicative quote and availability date.

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022.13-339933?logo=nodedotjs&logoColor=white)
![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)
![Tests](https://img.shields.io/badge/tests-20%20passing-brightgreen)
![Accessibility](https://img.shields.io/badge/WCAG-2.2%20targeted-1c252f)
![License](https://img.shields.io/badge/license-MIT-f2b134)

[Overview](#overview) · [Features](#features) · [Quick start](#quick-start) · [API](#api-reference) · [Deployment](#deployment) · [Before going live](#before-going-live)

<img src="screenshots/home-desktop-1280.png" alt="Khabzo General Services home page on desktop" width="760">

</div>

---

## Overview

Khabzo General Services (Pty) Ltd is a KwaZulu-Natal based contractor serving government departments, municipalities and private clients. Its work covers:

- Civil works and roadworks
- General construction
- Earthworks and site clearance
- Supply of aggregates and material haulage
- Plant hire and transport
- Plumbing installation and maintenance contracts

This repository is the company's website. Visitors can browse services, then submit an enquiry and receive a reference number straight away, plus an indicative cost and earliest start date calculated **on the server**, so the numbers cannot be tampered with in the browser.

The project is deliberately lightweight: plain HTML, CSS and JavaScript on the front end, and a Node.js server using only built-in modules (`node:http`, `node:sqlite`, `node:test`). There is nothing to install.

## Features

### For visitors

| | |
|---|---|
| **Searchable services** | Eight services in four disciplines (construction, materials supply, plant and transport, plumbing) with live search, category filter and sort by name or fastest mobilisation. |
| **Instant indicative quote** | Choose a service and quantity and get a reference number, an estimated total including VAT, and the earliest start date in working days. |
| **Enquiry and contact forms** | Field-level validation with clear messages, focus moved to the first error, and a consent checkbox aligned with POPIA. |
| **Works without JavaScript** | The service list, FAQ (native `<details>`) and form fallback (`mailto:`) still work if scripts fail. |
| **Nearest office finder** | Uses the Geolocation API and the haversine formula to highlight the closest office. |
| **Project gallery** | Keyboard-friendly lightbox built on the native `<dialog>` element. |
| **Responsive and fast** | Fluid layout from 320 px up, responsive images with `srcset`, deferred scripts, lazy-loaded photos. |

### For the business

- Every enquiry and message is saved to a local SQLite database with a reference such as `KGS-ENQ-20261231-4F2F`.
- A protected admin endpoint returns the latest submissions.
- Per-IP rate limiting and a hidden honeypot field slow down spam bots.
- Local SEO: unique titles and descriptions, Schema.org `GeneralContractor` data, `sitemap.xml`, `robots.txt`, canonical links and social sharing tags.

### Design and accessibility

- A "glass" interface built on CSS design tokens (`css/tokens.css`) with solid fallbacks where `backdrop-filter`, transparency or forced colours are not supported.
- Colour pairs chosen for contrast (body text about 17:1, links about 7:1), skip link, labelled landmarks, `aria-describedby` errors and reduced-motion support.
- axe-core and html-validate results are recorded in [docs/GLASS-REFACTOR.md](docs/GLASS-REFACTOR.md). Testing on real devices and with a screen reader is still outstanding.

## Screenshots

| Desktop | Tablet | Mobile |
|---|---|---|
| <img src="screenshots/home-desktop-1280.png" alt="Home page at 1280 px" width="360"> | <img src="screenshots/home-tablet-768.png" alt="Home page at 768 px" width="200"> | <img src="screenshots/home-mobile-375.png" alt="Home page at 375 px" width="140"> |

## Architecture

```mermaid
flowchart LR
    V[Visitor browser] -->|HTML, CSS, JS| S[Static pages]
    V -->|POST /api/enquiries<br/>POST /api/messages| A[Node.js server<br/>server/index.js]
    A --> R[rules.js<br/>validation]
    A --> Q[quote.js<br/>price and lead time]
    Q --> D[(js/services-data.js<br/>single source of truth)]
    A --> DB[(SQLite<br/>server/data/kgs.db)]
    S -. reads .-> D
```

`js/services-data.js` is the one place the service list, rates and lead times live. The browser builds its cards and dropdowns from it, and the server uses the same file to calculate quotes.

## Tech stack

| Layer | Choice |
|---|---|
| Markup | Semantic HTML5 |
| Styling | CSS3 with custom properties, Grid and Flexbox |
| Scripting | Vanilla JavaScript modules (no framework, no jQuery) |
| Fonts | Montserrat and Inter via Google Fonts |
| Server | Node.js 22.13+ using `node:http` |
| Database | SQLite via the built-in `node:sqlite` |
| Tests | Built-in `node:test` runner |
| Maps | Google Maps embeds (no API key) |

## Quick start

**Requirements:** [Node.js](https://nodejs.org/) 22.13 or newer. No `npm install` is needed.

```bash
git clone https://github.com/luthando-khumalo/khabzo-general-services-website.git
cd khabzo-general-services-website
npm start
```

Open <http://localhost:3000>. The same server hosts the pages and the API, so the forms work immediately.

Run the automated tests:

```bash
npm test
```

### Configuration

All settings are optional environment variables.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port to listen on. |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated origins allowed to call the API from another site (CORS). |
| `ADMIN_TOKEN` | *(empty)* | Bearer token for `GET /api/submissions`. If empty, that route returns 404. |
| `TRUST_PROXY` | *(off)* | Set to `1` behind a reverse proxy so the real client IP is used for rate limiting. |
| `DB_PATH` | `server/data/kgs.db` | Location of the SQLite file. |

## API reference

Base path: `/api`. Request bodies must be JSON (`Content-Type: application/json`) and no larger than 10 KB.

| Method | Route | Description | Success |
|---|---|---|---|
| `GET` | `/api/health` | Liveness check. | `200 {"status":"ok"}` |
| `POST` | `/api/enquiries` | Validate and save an enquiry. Returns a quote for `quotation` and `availability` types. | `201 {reference, quote}` |
| `POST` | `/api/messages` | Validate and save a contact message. | `201 {reference}` |
| `GET` | `/api/submissions` | Latest 50 submissions. Needs `Authorization: Bearer <ADMIN_TOKEN>`. | `200 {submissions}` |

Errors: `415` not JSON, `413` body too large, `422 {error, errors}` with messages keyed by field name, `429` more than 10 submissions per IP in 10 minutes, `401` bad admin token.

<details>
<summary><strong>Example: request a quotation</strong></summary>

```bash
curl -X POST http://localhost:3000/api/enquiries \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "companyName": "Test Co",
    "email": "test@example.com",
    "phone": "0821234567",
    "enquiryType": "quotation",
    "serviceRequired": "plant-hire-transport",
    "quantity": 3,
    "startDate": "2027-03-01",
    "urgent": true,
    "contactMethod": "email",
    "message": "Need a loader for three days in Pinetown.",
    "consent": true
  }'
```

Response (illustrative; the reference and dates depend on when you call it):

```json
{
  "reference": "KGS-ENQ-20261231-4F2F",
  "quote": {
    "service": "Plant Hire & Transport",
    "quantity": 3,
    "leadDays": 1,
    "earliestStart": "2027-01-01",
    "canMeetStart": true,
    "subtotal": 19500,
    "surcharge": 2925,
    "vat": 3363.75,
    "indicativeTotal": 25788.75
  }
}
```

</details>

### How a quote is calculated

```
subtotal   = quantity × service rate
surcharge  = 15% of subtotal            (only if urgent)
vat        = 15% of (subtotal + surcharge)
total      = subtotal + surcharge + vat
lead time  = service lead days in working days (Mon–Fri); urgent halves it, rounded up, minimum 1
```

> **The rates and lead times in `js/services-data.js` are placeholders.** Replace them with real figures before the site is used with clients.

## Project structure

```
.
├── index.html · about.html · services.html
├── enquiry.html · contact.html · privacy.html
├── css/
│   ├── tokens.css           Design tokens (colour, surface, type, motion)
│   ├── site.css             Layout and components for the five main pages
│   └── style.css            Legacy styles, used only by privacy.html
├── js/
│   ├── config.js            Deployment settings (API address)
│   ├── main.js              Shared behaviour (year, dialogs, back to top)
│   ├── services.js          Service cards, search/filter/sort, gallery
│   ├── forms.js             Validation and API requests
│   ├── contact.js           Nearest-office finder
│   └── services-data.js     Service list, rates and lead times (shared with server)
├── server/
│   ├── index.js             Routes, security headers, CORS, rate limit, static files
│   ├── lib/                 rules.js (validation) · quote.js (pricing) · db.js (SQLite)
│   └── tests/               api, quote and rules tests
├── images/                  Logo sizes, social image, optimised photos
├── screenshots/             Desktop, tablet and mobile captures
├── docs/                    Design notes, improvement plan, archived coursework notes
├── changelog.md             Dated history of every change
├── sitemap.xml · robots.txt
└── package.json
```

## Security

- Every field is validated again on the server; the browser is never trusted.
- Prices and lead times are computed server-side only.
- User text is inserted with `textContent`, never as HTML.
- Content-Security-Policy on every page, plus `X-Content-Type-Options`, `X-Frame-Options: DENY` and a strict referrer policy on every response.
- The static file server refuses dotfiles, `server/` and `node_modules/`.
- Admin token comparison is timing-safe; the database folder is git-ignored so customer data is never committed.

## Deployment

**Simplest option:** run the whole project on any host that supports Node.js 22.13+ with `npm start`. Pages and API are served together and `js/config.js` needs no change. Use a host with **persistent storage** so the SQLite file survives restarts.

**Split option (static site plus separate API):**

1. Host the pages on a static host such as GitHub Pages or Netlify.
2. Host the API on a Node.js service with `npm start` as the start command, and set `ALLOWED_ORIGINS` to the static site's origin (no trailing slash), `ADMIN_TOKEN` to a long random value, and `TRUST_PROXY=1` if it sits behind a proxy.
3. In `js/config.js`, set `apiBase` to the API address.
4. Add that address to `connect-src` in the Content-Security-Policy `<meta>` tag of every HTML page.

Free hosts often use temporary disks, so saved enquiries can disappear on restart. Download them with `GET /api/submissions` or use persistent storage before real clients submit enquiries.

## Before going live

The site is feature-complete but still contains items the company must confirm. These are also marked on the pages themselves.

- [ ] Real rates and lead times in `js/services-data.js`
- [ ] CIDB grade and class
- [ ] Company email and phone (some pages still show a personal address and number)
- [ ] Johannesburg office address and phone
- [ ] Canonical, Open Graph and sitemap URLs (they still point at an earlier GitHub Pages address)
- [ ] Permission for every photo; one shows another company's truck
- [ ] Review of the POPIA privacy notice wording
- [ ] Whether the SARS number should be shown publicly on the About page
- [ ] Company profile PDF (currently offered on request)
- [ ] Persistent storage for the database
- [ ] Real-device, screen-reader and Lighthouse checks

## Documentation

| Document | What it covers |
|---|---|
| [changelog.md](changelog.md) | Dated record of every change |
| [docs/GLASS-REFACTOR.md](docs/GLASS-REFACTOR.md) | December 2026 redesign: architecture, contracts, contrast, verification |
| [docs/IMPROVEMENT-PLAN.md](docs/IMPROVEMENT-PLAN.md) | November 2026 audit and full-stack upgrade |
| [docs/POE-SUBMISSION-NOTES.md](docs/POE-SUBMISSION-NOTES.md) | Archived original README from the WEDE5020 coursework (technology, timeline, budget, references) |

## Roadmap

- Restyle `privacy.html` to match the rest of the site (it still uses the legacy stylesheet)
- Real company profile PDF and a server content type for it
- Notification email to the company when an enquiry arrives
- Admin view for browsing and exporting submissions
- Redraw `sitemap.png` to show all six pages

## About the project

Built by **Luthando Khumalo** for Khabzo General Services (Pty) Ltd, Durban, KwaZulu-Natal. It began as a web development portfolio project and was extended into a full-stack site for the business.

## License

Released under the [MIT License](LICENSE).
