# Full-stack improvement plan (November 2026)

This document records how the website was reviewed, what was wrong, what was changed, and what the owner still needs to do.

## 1. What was reviewed

| Input | How it was used |
|---|---|
| Website files (5 pages, `style.css`, `main.js`, `services-data.js`, SEO files, images) | Read in full, then tested in a browser |
| README and changelog | Checked against the code. Several statements were out of date (for example, forms "sent to a test API", which stored nothing) |
| Lecturer feedback (Part 2, 87/100) | Checked each remaining deduction. See section 4 |

## 2. Automated checks run before any change

| Check | Tool | Result before |
|---|---|---|
| Accessibility | axe-core 4.10.3 in Chromium, at 1280 px and 375 px | Colour contrast failures on all five pages (muted footer text at 2.71:1; amber text links at 2.92:1); one heading-order failure on the enquiry page |
| HTML validity | html-validate 9.5.4 | 26 errors (phone numbers breaking across lines, redundant `for` attributes, an `img` with no `src`, a `form` with no submit button, misused `aria-label` and `role="region"`) |
| Horizontal scrolling | Browser measurement | None at 1280 px and 375 px |
| Forms | Browser test | Forms posted to JSONPlaceholder, a test service that accepts anything and stores nothing. The "reference number" was made up in the browser |
| Security headers | Reading the code | CSP allowed a test API and an external CDN |

Note on the accessibility results: the About page's "Points of Culture" and "Vision" headings were reported at 1.05:1. That came from the scroll-reveal animation, which starts at opacity 0. The measurement was taken mid-animation, so it is not a real failure. The after-check re-tests the final state.

## 3. Weaknesses found

### Full-stack gaps (most important)
1. **Forms did not really save anything.** Enquiries went to JSONPlaceholder, which returns a fake success. The visitor was told "Thank you" and a reference, but no record existed.
2. **The quote was calculated in the browser.** Anyone could change a price in the developer tools.
3. **No server-side validation.** The browser's checks can be skipped.
4. **No automated tests.**

### Accessibility
5. Text links and muted footer text failed WCAG 2.2 contrast (4.5:1 for normal text) (W3C, 2026a).
6. Heading order skipped from h1 to h3 in the footer.
7. The lightbox dialog had an `img` with no `src` and an `aria-label` on a `dialog` (not a permitted use).
8. The search toolbar was a `form` with no submit button, which is the wrong element.

### SEO and sharing
9. No canonical link, and the social image was the logo rather than a sharing image.
10. The services page heading ("What We Deliver") did not match its title ("Our Services").
11. Sitemap and robots.txt still contain placeholder addresses (owner action, see section 6).

### Code quality and maintainability
12. Two external libraries came from a CDN, so the maps and accordion failed if the CDN was blocked. In testing, the CDN was unreachable, and the maps and accordion were not working.
13. The FAQ panels and map containers used ARIA roles where native elements were better.
14. Duplicate screenshot file; screenshots out of date (taken before Part 3).

### Content accuracy (flagged, not changed)
15. Placeholder phone number `011 000 0000` and a placeholder Johannesburg address are presented as real contact details.
16. The hero says "Level 01 B-BBEE **accredited**", while the About page lists "Level 01 **Contributor**". These should be made consistent with the certificate.
17. The forms collect personal information, but no privacy notice exists (POPIA, South Africa, 2013).
18. The business email and phone are the student's personal details, not a company domain. The README already notes this.

## 4. Remaining lecturer deductions and opportunities

| Part 2 feedback | Status now |
|---|---|
| Budget not justified for a real business (Knowledge) | Still open. The figures are planning estimates. They need provider quotes before they are presented as costs. The API hosting row now explains the real cost of persistence. |
| Images limited, relying on text (Visuals) | Improved (the six placeholder illustrations were removed, so every image is a real photo). Four photos of real site work now appear in the gallery and on the home page, alongside the illustrations. Confirm rights and consent for each photo (see section 7). |
| Commits should document individual changes | Improved. Changes are committed in logical groups with descriptive messages. |
| References: in-text citations | Improved. New sources (Node.js, OWASP, WCAG 2.2, axe-core, html-validate) are cited in the README. |
| Changelog and README | Updated. |

## 5. Strategy used

Priorities, in order:
1. **Correctness.** Forms must tell the truth. Calculations and validation run on the server.
2. **Accessibility.** Fix every automated failure, then check keyboard use and focus order.
3. **Security.** Remove outside scripts; set a strict Content-Security-Policy; limit request size and submission rate; never trust the browser.
4. **SEO and sharing.** Canonical links, a proper sharing image, matching headings.
5. **Maintainability.** One price list shared by the browser and the server; automated tests; a short comment on each file.
6. **Documentation.** Beginner-friendly steps for running, testing and deploying.

Design choices:
- **Node.js with built-in modules only.** No packages to install, so there is less to maintain and less risk. Node's built-in SQLite and test runner were used (Node.js, 2026a; Node.js, 2026b).
- **Static site on GitHub Pages, API on a separate host.** GitHub Pages cannot run server code, so the API is hosted separately.
- **Server recalculates the quote.** The browser shows the result but cannot change it.
- **Honeypot and rate limit** instead of a third-party CAPTCHA. Both are simple, free and do not send visitors' data to a third party.

## 6. Results (measured)

| Measure | Before | After |
|---|---|---|
| axe-core violations, 5 pages × 2 widths | Contrast on all pages; heading order on enquiry | **0** |
| html-validate errors | 26 | **0** |
| Horizontal overflow at 320, 375, 768 and 1280 px | 0 at 375 and 1280 (320 and 768 not measured) | **0** at all four widths |
| Automated unit and API tests | None | **18 passing** (`npm test`) |
| End-to-end browser checks (requests to google.com are ignored in the test, because the sandbox cannot reach it) (services search and filter, accordion, lightbox, both forms through the API, admin list, CSP with no violations) | Not possible (forms did not save) | **21 of 21 passing** |
| Enquiry reference numbers | Made up in the browser | Created and stored by the server |

Not measured in this review: Lighthouse performance scores, real-device testing and a full screen-reader test. These are recommended before submission.

## 7. Owner actions before launch

Note on maps: the owner's browser showed OpenStreetMap refusing the map tiles ("App is not following the tile usage policy"). The site now uses Google Map embeds. The sandbox used for this review cannot reach google.com, so the embedded maps were not seen rendering there. Check them on the live site. The nearest-office button was tested with simulated Durban and Johannesburg locations.

1. Run `npm start` and `npm test` on your computer.
2. Deploy the website to GitHub Pages, host the API, and follow the steps in the README under **Deployment**.
3. Replace the repository address in the canonical, social and sitemap links with your GitHub Pages address (README step 6).
4. Set `apiBase` in `js/config.js` and add the API address to `connect-src` in every HTML page.
5. Replace the placeholder phone numbers and address with real details.
6. Make the B-BBEE wording match the certificate.
7. Write a privacy notice, or ask the lecturer whether one is required for this assignment.
10. Check the four site photos: confirm that Khabzo took them and that the workers agreed to be shown. Remove the photo of another company's truck (`images/photos/road-asphalt-surfacing-tipper.jpg`) unless it is used with permission.
8. Set `ADMIN_TOKEN` on the API host. Use persistent storage, or export enquiries regularly.
9. Take new screenshots of the live site, if the lecturer asks for them.
