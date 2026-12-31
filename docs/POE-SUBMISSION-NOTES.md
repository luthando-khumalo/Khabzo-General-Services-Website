> **Archived.** This is the original README written for the WEDE5020 portfolio of evidence, kept unchanged below this note for assessment records. Parts of it describe earlier versions of the site (jQuery, Leaflet, the old GitHub Pages address) and are out of date. The current project overview is in the [README](../README.md); the dated history is in [changelog.md](../changelog.md).


# Khabzo General Services Website Project (POE)

A 5 page website built for Khabzo General Services (Pty) Ltd, a private company delivering supply chain, construction, and plant hire solutions to government,
municipal, and private sector clients.

## Project Structure

```
khabzo-website/
├── index.html          Homepage
├── about.html          About Us
├── services.html       Services (search, filter, sort, FAQ, gallery)
├── enquiry.html        Enquiry and quotation form
├── contact.html        Contact details, maps, and contact form
├── privacy.html        Privacy notice (POPIA): what we collect and your rights
├── css/
│   ├── tokens.css      Design tokens
│   ├── site.css        Styles for the five main pages
│   ├── style.css       Styles for privacy.html only
├── js/
│   ├── config.js       Settings to change when deploying (API address)
│   ├── main.js         Shared behaviour
│   ├── services.js     Service cards and gallery
│   ├── forms.js        Form validation and API requests
│   ├── contact.js      Nearest office
│   └── services-data.js  Service list, rates and lead times (shared with the server)
├── server/             Node.js API and small web server (full-stack part)
│   ├── index.js        Routes, security headers, rate limit, static files
│   ├── lib/            Validation (rules.js), quotes (quote.js), database (db.js)
│   └── tests/          Automated tests (npm test)
├── images/
│   ├── photos/         Four photos of site work, resized for the web
│   ├── kgs-logo-240/480/960.png  Logo at three sizes (responsive images)
│   ├── og-image.png    Picture shown when the site is shared on social media
│   └── source/         Original logo files (not used by the pages)
├── screenshots/        Website screenshots (desktop, tablet, mobile)
├── sitemap.png         Visual map of the website
├── sitemap.xml         XML sitemap for search engines
├── robots.txt          Instructions for search engine crawlers
├── changelog.md        Dated record of every change
├── docs/IMPROVEMENT-PLAN.md  Audit, improvement strategy and results (full-stack version)
├── package.json        Scripts: npm start, npm test
└── README.md
```

> December 2026: the five main pages were redesigned and jQuery was removed. See [docs/GLASS-REFACTOR.md](GLASS-REFACTOR.md). Sections below that describe the earlier styling or jQuery are history.

## Sitemap

The home page (`index.html`) links to About Us, Services, Enquiry, and Contact. The Services page
lists construction, aggregate supply, plant hire, and transport services. See `sitemap.png` for
the website map.

## Part 2 Feedback Implementation

This table shows how I used the feedback from Part 2 (Thulasaie, 2026). The full dated record is in [changelog.md](../changelog.md).

| Feedback received | What I changed |
|---|---|
| The budget was not justified for a real business | I rewrote the budget section to separate student-project costs from real business costs. |
| The pages were text-heavy with limited imagery | I added six illustrations and used them on the home page, About page, service cards and gallery. |
| Images were mostly limited to the logo | All new images use `width`, `height`, `loading="lazy"` and CSS scaling so they fit every screen size. |
| Visual balance between headings, content and supporting elements | I added a two-column text-and-image layout and card images. |
| The last mobile navigation item needed better alignment | The mobile menu is now a balanced 3 + 2 grid. |
| Commits should document individual changes | Each Part 3 feature has its own descriptive commit. |
| A separate `changelog.md` was needed | I created [changelog.md](../changelog.md) with dated, specific entries for Parts 1, 2 and 3. |
| Claims needed in-text citations | I added in-text citations in this README and extended the reference list. |

## Part 1 Feedback Implementation

This table shows how I used the feedback from Part 1 (Thulasaie, 2026).

| Feedback received | What I changed |
|---|---|
| Contact page was missing or its link did not work | I added `contact.html` with office details, maps, and a contact form. I also added Contact links to the navigation and footers. |
| Code comments were missing | I added comments to the five HTML pages and a contents guide to `style.css`. |
| Changelog was missing | I added the Part 2 changes to this README. |
| There were not enough pages | The website now has the five pages from the proposal: Home, About Us, Services, Enquiry, and Contact. |
| Technology, timeline, and budget needed an explanation | I added the explanation in the section below. |

Company details, including registration numbers, come from the company profile (Khabzo General
Services, 2026) and records from the CIPC (Companies and Intellectual Property Commission, 2026),
the CSD (National Treasury, 2026), and the CIDB (Construction Industry Development Board, 2026).

## Technology, Timeline & Budget Justification

### Technology

| Layer | Choice | Why |
|---|---|---|
| Markup | HTML5 | HTML gives the pages their structure. Elements such as `header`, `nav`, `main`, and `footer` make the content easier to follow. |
| Styling | CSS3 in one stylesheet | I used one `style.css` file to control the layout and appearance of all five pages. |
| Typography | Google Fonts (Oswald and Inter) | These free fonts give the headings and body text different styles (Google, 2026b). |
| Images | PNG logos at three sizes | The browser can choose a logo size that fits the screen by using `srcset` and `<picture>`. |
| Version control | Git and GitHub | These tools keep a history of project changes and are part of the module requirements. |
| Scripting (Part 3) | JavaScript, plus jQuery for the accordion | JavaScript adds the search, forms and dialogs. jQuery's `slideToggle` gives a simple accordion animation (jQuery, 2026). |
| Maps (Part 3) | Google Map embeds (no API key) and a nearest-office check | Each office has its own map and directions link (Google, 2026c). The nearest-office check uses the Geolocation API and the haversine formula (MDN Web Docs, 2026e). Leaflet with OpenStreetMap was replaced because OpenStreetMap's volunteer tile servers refused requests from the site. |
| Form sending (full-stack) | `fetch` (AJAX) to a Node.js API that validates, saves and replies with a reference number | Forms send data in the background (MDN Web Docs, 2026d). The server checks every field again, because a browser check can be bypassed (OWASP, 2026). Node.js has built-in SQLite and test tools, so the project needs no extra packages (Node.js, 2026a; Node.js, 2026b). |
| Hosting | GitHub Pages or Netlify | Both can host this static website for free. |

I did not use any paid tools or services. See the budget below.

### Timeline

| Stage | Duration | Work covered |
|---|---|---|
| Part 1: Foundation | Weeks 1-2 | Proposal, sitemap, company information, and the HTML structure for all five pages. |
| Part 1 feedback review | Week 3 | Read the marking sheet and noted what needed to change (Thulasaie, 2026). |
| Part 2: Styling and responsive design | Weeks 3-4 | Added the Contact page, comments, styles, page layouts, and layouts for smaller screens. |
| Part 2 screenshots | Week 4 | Saved screenshots of the website at desktop, tablet, and mobile sizes. |
| Part 2 feedback review | Week 5 | Read the Part 2 marking sheet and listed corrections (Thulasaie, 2026). |
| Part 3: Interactivity, SEO and deployment | Weeks 5-6 | Added images, accordion, maps, lightbox, dynamic services with search, form validation, SEO files, changelog and deployment. |

Each stage builds on the one before it. Part 2 uses the HTML pages from Part 1. Part 3 validation
and AJAX features use the forms already made for this project.

### Budget

#### Student project: R0

This student project has no client budget, so I kept the costs at **R0**:

- **Domain name:** None is needed for submission. GitHub Pages or Netlify provides a free address.
- **Hosting:** Both platforms are free for static websites.
- **Fonts, maps and libraries:** Google Fonts, Google Maps embeds and jQuery are free to use.
- **Images:** The photos were supplied by the business, so no stock photos were bought.
- **Tools:** A code editor and browser developer tools are free.
- **My time:** Not charged, because it is part of my studies.

#### Real business: what Khabzo would actually pay

A real company website costs more than a student project because it must stay online, secure and up to date, and because it represents the business to government and municipal clients. The figures below are **planning estimates only**. They must be confirmed with provider quotes before the business commits to them.

| Cost | Student project | Real business (estimate) | Why the business needs it |
|---|---|---|---|
| Domain name (`.co.za`) | R0 (free `github.io` address) | About R150 to R250 per year | A branded address such as `khabzo.co.za` builds trust and is easier for clients to remember. |
| Hosting | R0 (GitHub Pages) | R0 for static hosting, or about R600 to R2 400 per year for managed hosting with support | Free hosting has no support agreement if the site goes down. |
| Business email | Personal Gmail | About R50 to R150 per user per month | Tender and client email should come from the company domain. |
| Professional photography | R0 (site photos supplied) | About R3 000 to R8 000 once-off | Real photos of plant, sites and staff make a stronger case to clients than illustrations. |
| Maintenance and updates | My own time | About R500 to R1 500 per month, or hourly | Content changes, new services, plugin and library updates and backups. |
| Security and backups | Basic measures | Included in maintenance, plus monitoring | Protects the company and the personal data collected through forms (South Africa, 2013). |
| Form handling (API and database) | Own API, saved locally (R0) | About R0 to R250 per month for an always-on host with persistent storage (planning estimate, confirm with the host) | Enquiries must not be lost. A free host may restart the service, so paid storage protects client data (South Africa, 2013). |
| SEO and Google Business Profile setup | Done by me | Once-off setup fee, then occasional reviews | Local search visibility brings Durban and Johannesburg clients (Google, 2026a). |

Taken together, the business could expect a small **once-off set-up cost** (domain, photography, setup) and a modest **monthly running cost** (email, maintenance, optional paid hosting). The student project avoids these costs only because it is not a live business.

## Part 2: Designing the Visuals (CSS Styling and Responsive Design)

### Styling approach

- **Design values:** I put shared colours, fonts, and spacing values in one place in `style.css`.
  This makes them easier to update.
- **Colours:** I used black, grey, and yellow from the company branding. Yellow is used for buttons
  and highlights.
- **Fonts:** I used Oswald for headings and Inter for body text. The `clamp()` rule helps heading
  sizes fit different screen sizes.
- **Layout:** Flexbox and CSS Grid arrange the navigation, cards, and page sections (MDN Web Docs, 2026g). These layouts
  adjust when the screen gets smaller.
- **Appearance:** I added shadows, rounded corners, yellow borders, and a gradient behind the home
  page heading.
- **CSS selectors:** I used selectors such as `:hover`, `:focus`, and `:active` to style links and
  buttons in different states. I also used `::before` to number the Points of Culture tiles and
  `:has()` to style a label when its form field is invalid.

### Responsive design

I used two breakpoints to change the layout for smaller screens:

- **Tablet (`max-width: 768px`):** The header stacks vertically and the grids use fewer columns.
- **Mobile (`max-width: 480px`):** The navigation uses two columns, buttons fill the available
  width, and the footer stacks into one column. The About page table changes to stacked rows.

These layout changes use CSS media queries (MDN Web Docs, 2026i) and relative units such as `rem`, `%`, `fr`, and `ch`.
They do not need JavaScript.

### Responsive images

I saved the logo at three widths: 240px, 480px, and 960px. The header uses `srcset` and `sizes` so
the browser can choose a suitable image (MDN Web Docs, 2026h). The footer uses `<picture>` to allow different images for
different screen sizes.

## Part 3: Enhancing Functionality and SEO

### Interactive elements

- **Accordion (jQuery):** The FAQ section on `services.html` opens one answer at a time. The buttons use `aria-expanded` and `aria-controls`, following the accessibility pattern for accordions (W3C, 2026b).
- **Maps:** `contact.html` shows a Google Map for each office, embedded with no API key, and a directions link. A "Find my nearest office" button uses the Geolocation API (MDN Web Docs, 2026e) and the haversine formula to work out the closest office, then highlights its card.
- **Gallery with lightbox:** Six images on `services.html` open in a native `<dialog>` element (MDN Web Docs, 2026a) with previous and next buttons, arrow keys, a caption and a counter. `<dialog>` handles focus and the Escape key for us.
- **Animations:** CSS keyframes and transitions animate the hero, cards, dialogs and buttons. JavaScript uses the `IntersectionObserver` API (MDN Web Docs, 2026f) to reveal sections as they scroll into view. Animations switch off for visitors who prefer reduced motion.
- **DOM manipulation:** `main.js` builds the service cards, dropdown options, response windows and the back-to-top button with the DOM. Text is always inserted with `textContent`, never as HTML, so visitor input cannot inject code.

### Dynamic content and search

`js/services-data.js` holds eight services. `services.html` builds its cards from that list. Visitors can search by keyword, filter by category and sort by name or fastest mobilisation. The result count updates as they type. The original static articles remain in the HTML as a fallback for visitors without JavaScript and for search engines.

### Forms and validation

| | enquiry.html | contact.html |
|---|---|---|
| Purpose | Ask about cost and availability of a service, or about tender partnerships | Send a general message to the company |
| Fields | Name, company, email, phone, enquiry type, service, quantity, start date, urgent, contact method, message, consent | Name, email, phone (optional), office, message type, message |
| Validation | Name, email and South African phone formats, text length (20 to 1000), quantity range, start date not in the past, required choices | Name, email, optional phone, required choices, message length (10 to 1000) |
| After validation | AJAX request, then a response window with a reference number, availability and an indicative cost | AJAX request, then a compiled email preview with an "Open in my email app" button |

How the forms work:

1. JavaScript sends the data to the API (`POST /api/enquiries` or `POST /api/messages`) with `fetch`, so the page does not reload (MDN Web Docs, 2026d). Without JavaScript, the form opens the visitor's email app (`mailto:`), so it still works.
2. The script turns off the browser's own validation bubbles (`novalidate`) and uses its own messages. Each field has an error message linked with `aria-describedby`. Fields validate when the visitor leaves them and again as they correct them (MDN Web Docs, 2026b).
3. If validation fails, a summary appears and focus moves to the first invalid field.
4. **Enquiry response:** the server finds the chosen service in `services-data.js`, multiplies the quantity by the rate, adds an optional 15% urgent surcharge and 15% VAT, and adds the lead time (in working days) to today's date. The browser only shows the answer. Because the server does the maths, a visitor cannot change the price. **The rates and lead times are placeholders for this project.** They are not real Khabzo prices.
5. **Contact email:** the script builds a `mailto:` link containing a subject and the message body. The recipient is stored in `CONTACT_EMAIL` at the top of `js/main.js` (`luthandokhumalo44@gmail.com`). The visitor reviews the email and sends it from their own email app.
6. A hidden honeypot field catches simple spam bots, and a consent checkbox records permission to contact the visitor, in line with POPIA (South Africa, 2013).

### Search engine optimisation (SEO)

**On-page SEO** (Google, 2026a):

- **Keyword research:** I chose phrases that a client would search for, such as "civil construction Durban", "plant hire Durban", "supply of aggregates" and "CIDB registered contractor". These appear in titles, descriptions, headings and body text.
- **Title tags and meta descriptions:** every page has a unique title and a description written for that page. The enquiry page title now includes "Quotation Request".
- **Meta keywords:** every page has a `keywords` meta tag. Google ignores this tag for ranking (Google, 2026a), but other tools still read it and the module brief asks for it.
- **Headings:** each page has one `h1`, followed by `h2` and `h3` in order.
- **Image optimisation:** images have descriptive file names such as `gabion-retaining-wall-slope.jpg` and meaningful alt text.
- **URL structure:** short, lowercase page names (`services.html`, `enquiry.html`). Service cards use readable anchors such as `#plant-hire-transport`.
- **Internal linking:** home page cards link to the matching service, the services page links to the enquiry form with the service pre-selected, and footers link all pages.
- **Mobile friendliness:** responsive layout, viewport meta tag and large tap targets.

**Off-page SEO** (planned, because it happens outside the code):

- **Backlinks:** ask the CIDB, CSD supplier pages, municipal supplier lists and industry directories to link to the website.
- **Social media:** share projects on LinkedIn and Facebook business pages with a link back to the site.
- **Local SEO:** the home and contact pages include Schema.org `GeneralContractor` structured data with the Durban address, phone and opening hours (Schema.org, 2026). The business should also claim a Google Business Profile for each office.

**Additional files:**

- `robots.txt` allows crawlers to index the pages, blocks the screenshots folder and points to the sitemap.
- `sitemap.xml` lists all six pages in the sitemaps.org format (Sitemaps.org, 2026). **Its addresses point at the GitHub repository for now. Replace them with the real GitHub Pages address after deployment.**

**Page speed:** scripts use `defer`, images use `loading="lazy"` with fixed `width` and `height` to avoid layout shift, the new illustrations are tiny SVG files, and the logo uses responsive image sizes.

**Security:** each page has a Content-Security-Policy that only allows scripts, styles, images and requests from the sources the site needs (MDN Web Docs, 2026c). External links use `rel="noopener noreferrer"`, user input is never written as HTML, forms have length limits and a honeypot field, and the site uses HTTPS when hosted on GitHub Pages or Netlify.

### Deployment

The website files go on GitHub Pages (free). The enquiry API is a separate Node.js service, because GitHub Pages can only host static files. Step by step:

1. **Run it on your computer first.** Install Node.js 22.13 or newer, open a terminal in the project folder and run `npm start`. Open http://localhost:3000 and submit a test enquiry.
2. **Run the tests.** Run `npm test`. All tests should pass.
3. **Put the website on GitHub Pages.** In the repository, open **Settings**, choose **Pages**, select the `main` branch and the root folder, then save.
4. **Host the API** on a free Node.js host such as Render. Follow the host's own guide for creating a web service. Use these settings:
   - Start command: `npm start`
   - `ALLOWED_ORIGINS` = `https://emkndw.github.io` (the origin of your GitHub Pages site, no slash at the end)
   - `ADMIN_TOKEN` = a long random password (only you should know it; it protects `GET /api/submissions`)
   - `TRUST_PROXY` = `1` (the host sits in front of the server)
5. **Connect the two.** In `js/config.js`, set `apiBase` to the API address. Then add that address to the `connect-src` part of the Content-Security-Policy line in every HTML page.
6. **Check the live address.** The canonical, social and sitemap addresses point at the GitHub Pages site for this repository (`https://emkndw.github.io/wede5020-g2-2026-summative-1-portfolio-of-evidence-luthandokhumalo/`). The repository is at `https://github.com/EMKNDW/wede5020-g2-2026-summative-1-portfolio-of-evidence-luthandokhumalo.git`. After deploying, open `https://emkndw.github.io/wede5020-g2-2026-summative-1-portfolio-of-evidence-luthandokhumalo/sitemap.xml` to confirm it loads, and change the address in `sitemap.xml`, `robots.txt` and each page's canonical and social links (VS Code: Ctrl+Shift+H) if you deploy somewhere else.
7. **Test the live site.** Open every page on the live address, check the links, images, maps and both forms. Use the test enquiry to confirm the API saves it.

**Important:** on Render's free plan the disk is temporary, so saved enquiries can be lost when the service restarts. Download them regularly with `GET /api/submissions` (send the admin token in the `Authorization: Bearer` header), or use a host with persistent storage before using the site for real clients.

Live address: **ADD YOUR LIVE LINK HERE** (after step 3)

To publish with GitHub Pages: open the repository **Settings**, choose **Pages**, select the `main` branch and the root folder, then save. After deploying, I opened every page on the live address and checked links, images, maps and both forms.

## Changelog

The full, dated changelog is in **[changelog.md](../changelog.md)**. A summary of each part is below.

### Full-stack version (9 November 2026)

- Added a Node.js API (`server/`) that validates, saves and replies to enquiries and contact messages, with a reference number for each one.
- Moved the quote and availability maths to the server, so the browser cannot change a price.
- Added automated tests (`npm test`) for validation, quotes, the API, the honeypot, the rate limit and the admin route.
- Replaced the test API (JSONPlaceholder) and the browser-made reference numbers.
- Fixed accessibility issues: link colour contrast, footer text contrast, heading order, a labelled lightbox and map regions.
- Fixed HTML validation errors on all five pages.
- Moved jQuery and Leaflet into the project and tightened the Content-Security-Policy (no outside scripts).
- Added canonical links, social sharing tags and a social image; set the services heading to match the page title.
- Replaced old screenshots and removed a duplicate file.
- Full analysis, strategy and results: **[docs/IMPROVEMENT-PLAN.md](IMPROVEMENT-PLAN.md)**.

### Part 3: Enhancing Functionality and SEO (current)

- Applied the Part 2 feedback: new budget justification, images across the site, balanced mobile navigation and a separate changelog file.
- Added an accordion, Leaflet maps, a nearest-office finder, a gallery lightbox and animations.
- Added dynamic services with search, filter and sort.
- Rebuilt the enquiry form and extended the contact form with JavaScript validation, AJAX submission, a cost and availability response and a compiled email.
- Added SEO: keywords, descriptions, structured data, `robots.txt` and `sitemap.xml`.
- Fixed a missing `>` on the stylesheet link in `services.html`.

### Part 2: Designing the Visuals

**Feedback changes:**
- Added the missing Contact page with office details, maps, and a contact form.
- Added the Contact link to the `enquiry.html` footer.
- Added comments to the five HTML pages and a contents guide to `style.css`.
- Added the technology, timeline, and budget information above.

**Styling and responsive design:**
- Replaced the earlier placeholder `style.css` with a stylesheet used by all five pages. It has 11 sections.
- Added shared colour, font, spacing, and shadow values to the stylesheet.
- Added Oswald and Inter fonts, with Arial as a backup font.
- Used Flexbox and CSS Grid to arrange the header, navigation, service cards, contact page, and footer.
- Added backgrounds, borders, rounded corners, shadows, and a gradient behind the home page heading.
- Added styles for links, buttons, tables, and the Points of Culture tiles.
- Added layouts for tablet and mobile screen sizes.
- Saved logo images at 240px, 480px, and 960px wide. The pages use `srcset`, `sizes`, and `<picture>` to select images.
- Fixed long headings so they wrap inside service cards on narrow screens.
- Added desktop, tablet, and mobile screenshots to `screenshots/` and included them above.

### Part 1: Building the Foundation

- Created the project folders for CSS, JavaScript, and images.
- Completed the website proposal for Khabzo General Services.
- Used the company profile and logo to prepare the website content.
- Created a sitemap showing the five pages and the service groups.
- Created the HTML structure for `index.html`, `about.html`, `services.html`, `enquiry.html`, and `contact.html`.
- Added company information about its vision, mission, culture, registrations, and services.
- Created enquiry and contact forms. Form validation is planned for Part 3.

## References

Companies and Intellectual Property Commission (CIPC). 2026. *Company registration
2026/471243/07*. [Online]. Available at: https://www.cipc.co.za [Accessed 1 September 2026].

Construction Industry Development Board (CIDB). 2026. *Contractor registration 10466159*.
[Online]. Available at: https://www.cidb.org.za [Accessed 1 September 2026].

Deque Systems. 2026. *axe-core: accessibility testing engine*. [Online]. Available at: https://github.com/dequelabs/axe-core [Accessed 9 November 2026].

Google. 2026a. *SEO starter guide*. Google Search Central. [Online]. Available at:
https://developers.google.com/search/docs/fundamentals/seo-starter-guide [Accessed 9 November 2026].

Google. 2026b. *Google Fonts*. [Online]. Available at: https://fonts.google.com [Accessed 1
October 2026].

Google. 2026d. *Privacy Policy*. [Online]. Available at: https://policies.google.com/privacy [Accessed 9 November 2026].

Google. 2026c. *Google Maps*. [Online]. Available at: https://www.google.com/maps [Accessed 9 November 2026].

jQuery. 2026. *jQuery: slideToggle()*. [Online]. Available at: https://api.jquery.com/slidetoggle/
[Accessed 9 November 2026].

Khabzo General Services. 2026. *Company profile*. [Internal company document]. Supplied by the
client. Durban: Khabzo General Services (Pty) Ltd.

Node.js. 2026a. *SQLite (node:sqlite) module*. [Online]. Available at: https://nodejs.org/api/sqlite.html [Accessed 9 November 2026].

Node.js. 2026b. *Test runner*. [Online]. Available at: https://nodejs.org/api/test.html [Accessed 9 November 2026].

MDN Web Docs. 2026a. *The dialog element*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog [Accessed 9 November 2026].

MDN Web Docs. 2026b. *Client-side form validation*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation
[Accessed 9 November 2026].

MDN Web Docs. 2026c. *Content Security Policy (CSP)*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP [Accessed 9 November 2026].

MDN Web Docs. 2026d. *Fetch API*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API [Accessed 9 November 2026].

MDN Web Docs. 2026e. *Geolocation API*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API [Accessed 9 November 2026].

MDN Web Docs. 2026f. *Intersection Observer API*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API [Accessed 9 November 2026].

MDN Web Docs. 2026g. *CSS grid layout*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout [Accessed 1 October 2026].

MDN Web Docs. 2026h. *Responsive images*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images
[Accessed 1 October 2026].

MDN Web Docs. 2026i. *Using media queries*. [Online]. Available at:
https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries
[Accessed 1 October 2026].

National Treasury. 2026. *Central Supplier Database registration MAAA1745342*. [Online].
Available at: https://www.csd.gov.za [Accessed 1 September 2026].

OWASP Foundation. 2026. *Cross Site Scripting Prevention Cheat Sheet*. [Online]. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html [Accessed 9 November 2026].

Schema.org. 2026. *GeneralContractor*. [Online]. Available at: https://schema.org/GeneralContractor
[Accessed 9 November 2026].

Sitemaps.org. 2026. *Sitemaps XML format*. [Online]. Available at: https://www.sitemaps.org/protocol.html
[Accessed 9 November 2026].

South Africa. 2013. *Protection of Personal Information Act 4 of 2013*. Pretoria: Government
Printer.

Thulasaie, H. 2026. *WEDE5020 Part 2 marking feedback*. [Assessment feedback]. Supplied via the
Learning Management System.

html-validate. 2026. *Rules and checks for HTML validation*. [Online]. Available at: https://html-validate.org [Accessed 9 November 2026].

W3C. 2026a. *Web Content Accessibility Guidelines (WCAG) 2.2*. [Online]. Available at: https://www.w3.org/TR/WCAG22/ [Accessed 9 November 2026].

W3C. 2026b. *Accordion pattern*. ARIA Authoring Practices Guide. [Online]. Available at:
https://www.w3.org/WAI/ARIA/apg/patterns/accordion/ [Accessed 9 November 2026].
