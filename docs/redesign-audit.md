# Alioth Digital redesign audit

Baseline `1b5d4fe` on `redesign/editorial-minimalism`. The comparison uses the checked-out site before the redesign and the redesigned static pages served locally. The live Alioth homepage and Nearhuman reference were reviewed in a browser. Nearhuman’s image-led opening, typography and changing product panels informed the use of large type, original photography and interactive service disclosures.

## Design and content

- The design keeps the original `images/alioth-logo.png` and centralises the established deep navy `#001B3A`, blue `#003580`, cyan `#00CDFF`, orange `#FF6600` and slate `#5C6B7A`. Manrope, a restrained neutral ground and thin rules carry the editorial hierarchy. Orange action buttons use dark text. The Manrope Latin and Latin Extended variable webfonts are served locally under the included SIL Open Font License.
- The homepage sets out all three capabilities, lets visitors expand their service lists and uses the original APMP and ICO evidence. The portfolio presents Medecon, BKMA and Smart Flow Engineering using published descriptions and original client logos. Four legacy metrics were removed because the page supplied limited attribution and no measurement periods.
- The site uses separate compositions for company and service pages, the portfolio, the publication and its articles, booking and enquiry flows, legal information and status pages. The capability and FAQ disclosures and the expanded navigation work with standard HTML controls. Meeting triggers fall back to the contact page’s calendar.
- The brushed-aluminium artwork is original, made with the built-in ImageGen tool and encoded as `images/alioth-direction-768.webp` and `images/alioth-direction-1536.webp`. Client logos were resized and re-encoded for display while retaining the original files.

## Route and SEO comparison

| Area | Before | After |
| --- | --- | --- |
| Home | `/` with the existing redirect from `/index.html` | Same canonical and redirect rule. The H1 and introduction now explain the three capabilities directly. |
| Company and work | `/about.html`, `/work.html` | Same URLs. Named projects retain `#medecon`, `#bkma` and `#smartflow`. |
| Services | `/services.html` with `#compete`, `#build` and `#grow`; 14 individual service URLs | Existing paths and capability anchors. The homepage, main menu and services page link to them. |
| Contact and tender | `/contact.html`, `/upload-tender.html` | Existing paths and `#book-meeting` and `#upload` anchors. Added `#enquiry` as a direct link to the form. |
| Insights | `/blog.html` and 12 `/blog/*.html` articles | Existing paths, article copy, publication dates, author credits, social metadata and existing article anchors. |
| Legal | `/privacy.html`, `/terms.html`, `/accessibility.html` | Existing paths and policy content. |
| Status and legacy | `/404.html`, `/thank-you.html` and the production retirement rule for `/default.php` | Both status pages retain `noindex`. The custom 404 uses root-relative shared assets in nested directories. The production retirement rule stays in `.htaccess`. |

- The 38 HTML pages retain their titles and descriptions and the same 36 canonical URLs. The `robots.txt` and XML sitemap keep the existing crawl rules and 36 entries. Apache rewrites, web manifest and `llms.txt` remain in place.
- JSON-LD types and service and article data were retained. The homepage FAQ JSON-LD reflects the revised visible FAQ. The checkout contains no analytics, conversion tracking or Search Console verification code. Any configuration managed through Hostinger or Search Console needs a separate release check.
- All three forms retain their POST destination, field names, multipart encoding, forwarding settings and thank-you URL. The Calendly embed retains its existing scheduling URL, with a direct link as a fallback. No live enquiry, upload or appointment was made during verification.

## Changed files

- `index.html` carries the new homepage narrative. The other 37 HTML routes use the shared chrome and the new page layouts. The original static route structure is the deployable output.
- `css/style.css` defines the tokens, responsive layouts, components and reduced-motion styling. `js/main.js` handles menu dismissal, the meeting dialog, contact route selection, upload feedback, submission state, article navigation and cookie acknowledgement.
- `_includes/chrome.inc` and `scripts/sync_chrome.py` maintain the shared markup while retaining plain static HTML on the host. Eight WebPs cover the two hero sizes and six optimised client logos. `fonts/` contains the licensed font files.

## Verification

- Playwright loaded 38 routes at 320, 375, 390, 768, 1024, 1440 and 1920 pixels. The final 266 route and viewport combinations showed no page-level horizontal overflow, missing local resources or uncaught JavaScript errors. The console reported the intentionally simulated nested 404.
- Axe found zero violations in 48 page checks using the WCAG 2.2 AA ruleset and its earlier WCAG rule tags. This automated result covers the first-party page content. The third-party calendar and a full manual conformance audit were outside the scan.
- Eleven browser interaction checks passed. They covered keyboard focus, disclosure controls, reduced motion, meeting routes, enquiry validation, both upload forms, back-to-top, cookie storage, article navigation, the nested 404 and JavaScript-free fallbacks. FormSubmit requests were intercepted locally to verify the submitted data and thank-you flow. The calendar iframe and direct URL were verified in the HTML. Live access to Calendly was declined, so calendar availability and actual booking were not verified.
- The static comparison checked all route paths, 36 canonicals, 33 JSON-LD blocks, 12 unchanged article bodies, the original form contracts, unchanged crawl and hosting files, and over 2,600 local file and fragment references. `node --check`, `python scripts/sync_chrome.py --check` and `git diff --check` passed. This static project has no separate build, type checker, configured linter or existing automated suite.

| Lighthouse sample | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage, mobile | 99 | 100 | 100 | 100 | 1.98 s | 0.000 | 71 ms |
| Homepage, desktop | 100 | 100 | 100 | 100 | 0.62 s | 0.000 | 0 ms |
| Government tenders article, mobile | 96 | 100 | 100 | 100 | 2.43 s | 0.000 | 158 ms |

Lighthouse sampled a local Chrome session using version 12.8.2. Production Core Web Vitals and field INP still need measurement after release. The screenshots cover 10 representative routes at desktop, tablet and mobile sizes.

## Release checks

No production deployment was made. On an approved staging or production release, verify the Hostinger redirect and 404 responses, confirm any host-managed analytics or Search Console configuration, and check FormSubmit delivery and Calendly with approved test data.

## Art direction prompt

### Compete and Build card artwork

The built-in ImageGen tool produced the two illustrations, saved as `images/alioth-compete.webp` and `images/alioth-build.webp`.

> Portrait 4:5 artwork for the dark left panel of a premium UK bid and tender consultancy website. A restrained sculptural arrangement of precision-cut brushed alloy vanes converges toward a single sharp focal point in the lower right, one narrow electric cyan light trace following a straight leading edge. Photoreal product photography like a luxury architectural material study, tangible layers, dramatic but restrained lighting, deeply inky navy throughout. Concentrate the physical structure in the lower-right half and leave the upper half and left side dark and low-contrast for white website typography. A visual metaphor for competitive focus and direction. No text, no letters, no logos, no screens, no people.

> Portrait 4:5 artwork for the dark left panel of a premium UK recruitment and talent consultancy website. An elegant sculpture of two interlocking architectural blocks, one satin dark-blue alloy and one smoked blue glass, joined precisely like parts of a larger modular structure. A narrow pale-blue light traces the connected seam. Photoreal product photography, subtle reflections and deep inky navy shadows, restrained and international editorial tone. Concentrate the sculpture in the lower-right half, with the left and upper half dark and low-contrast for white website typography. A visual metaphor for complementary people fitting together. No text, no letters, no logos, no screens, no people.

### Grow card artwork

The built-in ImageGen tool produced the original artwork, saved as `images/alioth-grow.webp` for the homepage.

> Portrait 4:5 artwork for the dark left panel of a premium UK digital consultancy website. A sculptural set of precision-cut smoked navy glass fins and brushed alloy layers rises diagonally from the lower right, with one narrow warm orange light trace following an edge. Product photography feel, restrained architectural lighting, clear silhouette, deep inky blue throughout. Place the sculptural detail mainly in the lower-right half. Leave the upper half and left side dark, calm and low-contrast for white interface typography. A sophisticated visual metaphor for digital systems gaining momentum. No text, no letters, no logos, no screens, no people.

### Homepage hero

> Use case: stylized-concept. Website editorial hero photograph for an established British consultancy, landscape 3:2. A single monumental, abstract folded architectural ribbon of brushed aerospace aluminium, two broad structural bands that intersect into an elegant ascending aperture, photographed up close against a true deep midnight navy (#001B3A) studio void. Sculpture concentrated in the right two-thirds, dramatic cropped geometry, refined brushed highlights and sharp geometric shadows. A precise narrow electric cyan (#00CDFF) light runs along one edge, with a tiny warm burnt-orange reflection on the underside, silver is dominant. Editorial industrial design photography, hard directional lighting, understated material grain, photoreal, cinematic restrained dark exposure. Broad simple forms readable at small sizes. No people, no letters, no text, no logos, no planets, no particles, no visual noise, no interface.
