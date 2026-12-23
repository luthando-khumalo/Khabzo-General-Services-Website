# Changelog

All notable changes to the Khabzo General Services website are recorded here, newest first.
Entries are grouped by project part. The README links to this file.

> Dates for Part 1 and Part 2 are taken from the project timeline and file dates. Part 3 entries use the dates the work was done.

---

## Glass UI refactor (December 2026)

- Redesigned the home, about, services, enquiry and contact pages with new design tokens and frosted surfaces.
- Added compliance, turnaround, capability and company-profile modules to the home and enquiry pages.
- Split the JavaScript into modules and removed jQuery.
- Added smaller photo sizes with `srcset`.
- Marked unconfirmed details (CIDB grade, Johannesburg office, inspection cadence) on the pages.
- `privacy.html`, `server/`, `services-data.js` and `config.js` are unchanged. See `docs/GLASS-REFACTOR.md`.

---

## Part 1 feedback follow-up (9 November 2026)

This section records how each point from the Part 1 marking sheet (Thulasaie, 2026) was addressed. The sheet awarded **73 out of 100**. Criteria that scored full marks are not listed.

| Criterion (marks awarded) | Feedback received | Change made |
|---|---|---|
| 6 Technical requirements (1/2) | Not suitably justified | The technology table in the README gives a reason for each choice. The full-stack release adds reasons for the API, the database and the test tools. |
| 7 Timeline (1/2) | Could have broken it down into a proper timeline | Still open. The README has a stage-by-stage timeline, but not a week-by-week plan. |
| 8 Budget (1/3) | Justifications for where the cost was derived from could have been provided. Unrealistic budget | Partly addressed. The README separates student-project costs from real business costs and labels the figures as planning estimates. Still open: provider quotes are needed to make the figures realistic. |
| 9 Two proposals (2/5) | Proposals lacked proper justifications. Only 1 proposal was submitted | Still open. Only one proposal is in the repository. The second proposal must be added by the owner. |
| 10 Content research and sourcing (5/10) | Could have done more research and provided better justifications (technologies, timeline, budget) | Partly addressed. The reference list now includes WCAG 2.2, OWASP, Node.js, axe-core, html-validate and Google. The budget and timeline justifications are still open (see 7 and 8). |
| 14 Content tags (9/10) | Contacts page link does not work | Fixed. `contact.html` exists and is linked from the navigation and every footer. A link check of all six pages found 134 local links and anchors, with 0 problems. |
| 15 Sufficient content (4/5) | Fewer than the minimum number of webpages. Contacts page does not exist | Fixed. The site now has Home, About Us, Services, Enquiry, Contact and a Privacy Notice. Each page has full content. |
| 16 Navigation (4/5) | One anchor element does not work | Fixed. The same link check confirms every `#anchor` on the site resolves to an element with that `id`. |
| 17 Comments (0/5) | Code should have been explained more in HTML. No comments were added | Fixed. The HTML and CSS have short explanatory comments, and the server code is commented in the same way. |
| 18 Descriptive commits (4/5) | Commits could have been more descriptive. Could have more commits | Improved. The full-stack work was committed in separate commits, each with a descriptive message. |
| 20 Changelog (0/5) | Change log is missing | Fixed. This changelog is in the project root and is linked from the README. |
| 21 References (4/5) | Using more references could have strengthened your work | Improved. Sources were added for the full-stack work. Some claims still need in-text citations. |

Items 11 (sitemap), 12 (file structure) and 13 (HTML layout) scored full marks and are unchanged. `sitemap.xml` lists all six pages. The `sitemap.png` picture still shows the earlier five-page map and will be redrawn.

---

## Full-stack version (9 November 2026)

### Added
- `server/`: a Node.js API with three routes (`POST /api/enquiries`, `POST /api/messages`, `GET /api/submissions` for the owner). It validates every field, saves the record to a local SQLite database and returns a reference number such as `KGS-ENQ-20261109-4D28`.
- `server/lib/quote.js`: the quote and lead-time maths now run on the server (urgent surcharge, VAT, working days). Tests check the numbers by hand.
- `server/tests/`: 18 automated tests (`npm test`) for validation, quotes, the API, the honeypot, the rate limit and the admin route.
- `js/config.js`: one place to set the API address when the site and API are hosted apart.
- `docs/IMPROVEMENT-PLAN.md`: the audit, improvement strategy and results.
- `images/og-image.png`: a 1200 × 630 picture for social media sharing, plus `og:url`, `twitter:image` and `summary_large_image` tags.
- Canonical link on every page.
- A `visually-hidden` utility class for screen-reader-only text.
- Four photos of site work in `images/photos/` (resized to 1200 px or less, about 120–250 KB each). They appear in the services gallery and in the "Who We Are" section on the home page, with descriptive alt text and captions.

### Changed
- The enquiry and contact forms send data to the API instead of JSONPlaceholder (a test service that stores nothing). The response window now shows the reference and quote returned by the server.
- Without JavaScript, the forms open the visitor's email app (`mailto:`) instead of sending data to a test service.
- The enquiry response uses the server's calculation. Prices now show cents (e.g. R 73 398,75).
- The services page heading is now "Our Services", to match its title tag.
- Service search is a `div` with `role="search"` (it has no submit button, so a `form` was the wrong element).
- Accordion panels no longer use `role="region"`; the buttons still use `aria-expanded` and `aria-controls`.
- Footer headings are `h2`, so heading order runs h1 → h2 → h3 on every page.
- The map containers are `section` elements with labels.
- `js/services-data.js` can be loaded by the browser and by Node.js, so the price list lives in one file.
- Content-Security-Policy: scripts and connections are limited to the site itself (`'self'`), and the test service was removed.
- Moved jQuery and Leaflet into `js/vendor/` and `css/vendor/`, so the site no longer depends on a CDN.

### Privacy and server fixes (follow-up, same release)
- Added `privacy.html`, a plain-language privacy notice for the enquiry and contact forms (POPIA). It is linked from every footer, from the enquiry consent box and from the contact form, and it is listed in `sitemap.xml`. The wording is a draft and should be checked before publishing.
- The rate limiter now forgets addresses whose submissions have expired, so its memory use does not grow without limit.
- A malformed web address (for example `/%E0%A4%A`) now returns HTTP 400 instead of a server error.
- Tests added: 20 in total (`npm test`).

### Maps and images (follow-up, same release)
- Replaced the Leaflet maps with Google Map embeds, one for each office, with a directions link. The owner's browser showed OpenStreetMap's "App is not following the tile usage policy" error tiles, so the Leaflet map and its library were removed (`js/vendor/leaflet.js` and `css/vendor/`).
- The "Find my nearest office" button still works. It highlights the closest office card and shows the distance.
- Content-Security-Policy: `frame-src https://www.google.com` added; OpenStreetMap tile hosts removed.
- Removed the six illustrations (SVG files). Pages now use only real photos: the concrete slab photo and the gabion wall photo appear on the home page cards, the About page and the gallery. Service cards without a real photo are text-only.

### Fixed
- Text links used a light amber (2.9:1 contrast on white, below the 4.5:1 minimum). They now use a darker amber (about 6.9:1).
- Muted text in the black footer had 2.7:1 contrast. It is now light grey.
- Heading order skipped a level in the footer (h1 to h3). Fixed.
- The lightbox dialog had an image with no `src` attribute and a `aria-label` that was not allowed on `dialog`. Fixed.
- HTML validation found 26 errors across the pages (phone numbers that could break across lines, redundant `for` attributes, a missing image source, a form with no submit button, and misused ARIA roles). All pages now pass.
- Phone numbers are kept on one line with non-breaking spaces.
- Removed a duplicate screenshot (`home-mobile-375-nav.png`, identical to `home-mobile-375.png`). Screenshots were retaken from the current site.
- Moved two unused logo files to `images/source/`.

### Known limits (to be done by the owner)
- The API stores data in a local file. Free hosts may erase that file on restart; use persistent storage before real clients submit enquiries.
- Phone numbers `011 000 0000` and the Johannesburg address are placeholders. Replace them with real details before launch.
- The canonical, social and sitemap addresses point at the GitHub repository address. Replace them with the GitHub Pages address after deployment.
- The Level 01 B-BBEE "accredited" wording in the hero and introduction should match the registration on the About page ("Level 01 Contributor").
- A privacy notice (POPIA) is not yet written. The forms collect personal information.
- The Google Map embeds need a live internet connection and are shown by Google, which may set cookies. Mention this in the privacy notice.
- Check the live maps show the right addresses. If they do not, copy the embed code from Google Maps (Share, then Embed a map) into `contact.html`.
- Photo `road-asphalt-surfacing-tipper.jpg` shows another company's truck ("Larry's Transport") and a number plate. Confirm that Khabzo took the photo, or remove it.
- Several photos show workers who can be recognised. Get their consent before publishing (POPIA, South Africa, 2013).
- The gallery intro says the photos are "examples of the kinds of work we deliver". Confirm that they show Khabzo's own projects.

---

## Part 3: Enhancing Functionality and SEO (9 November 2026)

### Part 2 feedback corrections

| Feedback received (Thulasaie, 2026) | Change made |
|---|---|
| Budget not justified for a real business website | Rewrote the budget section in the README. It now separates the R0 student-project cost from the realistic set-up and yearly running costs for the business (domain, hosting, business email, photography, maintenance and security). |
| Website is text-heavy with limited supporting imagery | Added six original illustrations in `images/` (general construction, civil construction, aggregates, plant hire and transport, plumbing, site safety). They are used on the home page, About page, service cards and the new project gallery. |
| Images are limited to the logo; images must scale on different devices | New images have `width`/`height`, `loading="lazy"`, `aspect-ratio`, `object-fit` and `max-width: 100%` so they scale without layout shift. |
| Balance headings, content and supporting elements; use space better | Added a two-column text-and-image layout (`.split`) on the home and About pages and card images on the Services page. |
| Final mobile navigation item alignment and spacing | Replaced the full-width last item with a balanced 3 + 2 layout (6-column grid) at 480px and below, and made each link fill its cell. |
| Commits should document individual changes | Part 3 work was committed in small steps, one feature per commit (see the commit history). |
| Separate `changelog.md` with dated, specific entries, including Part 1 feedback fixes | Created this file in the project root, linked it from the README, and rewrote the Part 1 and Part 2 entries in a more specific, dated form. |
| Add in-text citations for claims and technical decisions | Added in-text citations throughout the README and updated the reference list. |

### Added: interactive elements
- **Accordion (jQuery):** Frequently Asked Questions on `services.html`. One panel opens at a time with a slide animation. Buttons use `aria-expanded` and `aria-controls`. If jQuery fails to load, all answers are shown.
- **Interactive maps (Leaflet + OpenStreetMap):** Replaced the two Google Maps iframes on `contact.html` with Leaflet maps, markers and popups for the Durban and Johannesburg offices, plus "Open larger map and get directions" links.
- **Find my nearest office:** Button on `contact.html` that uses the browser geolocation API and the haversine formula to find and show the closest office.
- **Gallery with lightbox:** Six-image gallery on `services.html` that opens in a native `<dialog>` lightbox with previous/next buttons, arrow-key navigation, caption and a counter.
- **Animations and transitions:** CSS fade-in for the home page hero, scroll-reveal for sections (JavaScript `IntersectionObserver` adds a class, CSS animates it), accordion slide, gallery hover zoom, dialog open animation, shake on invalid fields. All are switched off for visitors who prefer reduced motion.
- **DOM manipulation:** Service cards, category dropdown, enquiry service dropdown, response windows and the back-to-top button are all created with JavaScript (`js/main.js`). User text is inserted with `textContent` only.

### Added: dynamic content, search, filter and sort
- Created `js/services-data.js` holding eight services (the original five plus Earthworks & Site Clearance, Material Haulage and Plumbing Maintenance Contracts).
- `services.html` now builds its cards from that data. Added a search box, category filter and sort menu (featured, A–Z, Z–A, fastest to mobilise), a live result count and a "no results" message.
- The original static service articles stay in the HTML for visitors without JavaScript and for search engines.
- Each card links to `enquiry.html?service=...`, which pre-selects the service in the enquiry form.

### Added: forms and validation
- **enquiry.html:** Rebuilt the form with name, company, email, phone, enquiry type, service, quantity, preferred start date, urgent option, preferred contact method, message and consent.
  - Fields for service, quantity and start date appear only for quotation and availability enquiries.
  - JavaScript validates every field (formats, lengths, number ranges, dates not in the past) and shows a clear message under each field, with a summary at the bottom and focus moved to the first error.
  - Submission uses AJAX (`fetch`) to the form's `action` URL, with a loading state and an error message if the request fails.
  - After a valid submission a response window shows a reference number, availability based on lead times and working days, and an indicative cost with VAT (rates are placeholders for the project).
- **contact.html:** Added phone number (optional, validated) and message type fields. After validation and AJAX submission the page compiles the details into an email, shows a preview, and lets the visitor open it in their email app (`mailto:` to the address in `main.js`) or copy it.
- Added character counters, labels linked to inputs, `aria-describedby`, `aria-invalid`, `autocomplete` attributes and a hidden honeypot field to reduce spam.

### Added: SEO
- Added meta keywords, `robots`, Open Graph tags and a favicon to all five pages.
- Updated the enquiry page title and description to include the words visitors search for.
- Added descriptive image file names and alt text for all new images.
- Added internal links from the home page cards to the matching services and a link to the gallery.
- Added Schema.org `GeneralContractor` structured data (address, phone, opening hours, location) to the home and contact pages for local SEO.
- Created `robots.txt` and `sitemap.xml`.
- Reviewed heading order on every page (one `h1` per page, then `h2`, then `h3`).

### Added: speed, security and accessibility
- Scripts load with `defer`. Images use `loading="lazy"`, and the new illustrations are small SVG files.
- Added a Content-Security-Policy `<meta>` tag to every page, `rel="noopener noreferrer"` on external links, and no use of `innerHTML` with user input.
- Added a "Skip to main content" link, keyboard-friendly dialogs and `prefers-reduced-motion` support.

### Fixed
- `services.html`: the stylesheet `<link>` tag was missing its closing `>`, which could break the page head. Corrected.
- Form labels were turning orange for every empty required field because of a Part 2 `:has()` rule. Labels now only change colour when a real error is shown.
- Service card headings broke inside words ("CONSTRUCTI-ON") in the four-column grid. Reduced the heading size and widened the cards.
- Map z-index: ensured the Leaflet maps do not overlap the sticky header.

### Changed
- `js/main.js` replaced the Part 2 placeholder file.
- `css/style.css`: added section 12 for Part 3 styles.
- Footers show the current year using JavaScript.
- README updated with Part 3 information, the new budget justification and updated references.

---

## Part 2: Designing the Visuals (5 October 2026)

### Feedback changes (Part 1 feedback)
- Added the missing `contact.html` page with office details, maps and a contact form, and added Contact to the navigation and footers.
- Added the Contact link to the `enquiry.html` footer.
- Added comments to the five HTML pages and a contents guide at the top of `style.css`.
- Added the technology, timeline and budget explanation to the README.

### Styling
- Replaced the placeholder `style.css` with one stylesheet used by all five pages (11 sections).
- Added shared colour, font, spacing and shadow values as CSS custom properties.
- Added the Oswald and Inter Google Fonts, with Arial as a backup.
- Used Flexbox and CSS Grid for the header, navigation, service cards, contact page and footer.
- Added backgrounds, borders, rounded corners, shadows and a gradient behind the home page heading.
- Added styles for links, buttons, tables and the Points of Culture tiles.
- Added `:hover`, `:focus`, `:active`, `::before` and `:has()` selectors.

### Responsive design
- Added tablet (`max-width: 768px`) and mobile (`max-width: 480px`) breakpoints.
- Saved logo images at 240px, 480px and 960px, used with `srcset`, `sizes` and `<picture>`.
- Fixed long headings so they wrap inside service cards on narrow screens.
- Added desktop, tablet and mobile screenshots to `screenshots/`.

---

## Part 1: Building the Foundation (September 2026)

- Created the project folders for CSS, JavaScript and images.
- Completed the website proposal for Khabzo General Services.
- Prepared website content from the company profile and logo.
- Created a sitemap (`sitemap.png`) showing the five pages and the service groups.
- Created the HTML structure for `index.html`, `about.html`, `services.html`, `enquiry.html` and `contact.html`.
- Added company information: vision, mission, culture, registrations and services.
- Created enquiry and contact forms (validation planned for Part 3).
