# Glass UI refactor (December 2026)

## Architecture and migration

| File | Role |
|---|---|
| `css/tokens.css` | Colour, surface, blur, border, type and motion variables |
| `css/site.css` | Layout and components for the five refactored pages |
| `css/style.css` | **Unchanged.** Now used only by `privacy.html` |
| `js/main.js` | Shared behaviour (year, dialogs, back to top). Also loaded by `privacy.html` |
| `js/services.js` | Headline figures, service cards, gallery lightbox |
| `js/forms.js` | Validation and API requests for both forms |
| `js/contact.js` | Nearest office |

jQuery was removed. The FAQ uses native `<details>`, which works without JavaScript.
`server/`, `js/services-data.js`, `js/config.js` and `privacy.html` are unchanged.

`privacy.html` keeps the old look because it shares `css/style.css`. Restyling it means editing that file.

## Contracts and assumptions

- `POST /api/enquiries`: `fullName, companyName, email, phone, enquiryType, serviceRequired, quantity, startDate, urgent, contactMethod, message, consent, website`. Returns `201 {reference, quote}`.
- `POST /api/messages`: `name, email, phone, office, messageType, message, website`. Returns `201 {reference}`.
- Errors: `422 {error, errors}` keyed by the names above; `429 {error}`.
- New front-end only query strings on `enquiry.html`: `?service=<id>` (already existed) and `?request=profile`.
- The turnaround panel repeats the lead-time rule in `server/lib/quote.js` (urgent halves, rounded up, at least 1). Change both together.
- The server has no PDF content type. Add one in `server/index.js` if the company profile PDF is served by Node.

## Design tokens and glass system

- Three surface tiers: solid (forms, tables, text), frosted (header, hero card), floating (photo captions, dialog backdrop).
- Blur 10px and 18px, 1px specular and ink hairlines, two soft shadows.
- Solid fallbacks for no `backdrop-filter`, reduced transparency and forced colours.
- Motion only answers an action (press, dialog open) and is off for reduced motion.

## Contrast (on white unless stated)

| Pair | Ratio |
|---|---|
| Body ink `#141a21` | about 17:1 |
| Secondary `#46515d` | about 8:1 |
| Links `#744e00` | about 7:1 |
| Ink on amber button | about 8.6:1 |
| Field border `#75808c` | about 4:1 |

The logo's grey `#828282` is used for the logo and decoration only, never for text.

## Verification

- [x] No sideways scrolling at 320, 375, 768 and 1280 px (six pages)
- [x] axe-core: no violations at 375 and 1280 px
- [x] html-validate: the five refactored pages pass
- [x] Browser flows: validation, quote, server failure, profile request, search, FAQ, lightbox, nearest office, contact message, no-JavaScript service list
- [x] `npm test`: 20 of 20 pass
- [x] `privacy.html` byte-for-byte unchanged
- [ ] Real devices, screen reader, Lighthouse, and Google Maps embeds on the live site

## Still to confirm before real clients see the site

1. CIDB grade and class, and the CIDB number.
2. Company email and phone (the pages still show a personal address).
3. Johannesburg address and phone.
4. Real rates and lead times in `js/services-data.js` (marked there as placeholders).
5. Site inspection booking window and frequency.
6. The "2 working days" response promise and "24-hour" service wording.
7. Permission for each photo. The asphalt photo shows another company's truck.
8. Whether the SARS number should be public on `about.html`.
9. A company profile PDF.
