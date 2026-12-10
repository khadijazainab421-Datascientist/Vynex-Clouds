> Latest revision: live pricing synchronized on 1 November 2026. 380 plan records / 379 distinct messages; see audit/live-pricing/REPORT.md. Earlier 376-record figures below describe the WhatsApp migration before this refresh. Tests now use audit/live-pricing/live-plan-baseline.json.

# Vynex Clouds — WhatsApp-only update

## Brief audit

The existing project was a React 19 + Vite frontend with 174 preserved paths, 53 populated pages, and 376 pricing records across default/country-tab views. It had no local application database or authenticated backend. Legacy integrations were external account, ordering and support destinations embedded in components and public catalog data. The contact form also offered an email-draft handoff.

## Changes made in place

- Updated visible branding and metadata to **Vynex Clouds**. The supplied emblem, colors, wordmark styling, page layouts, responsive behavior and animations remain. A Clouds label extends the supplied wordmark.
- Removed active account/login, external ordering, checkout and ticket-system actions. No new backend, API, database, messaging service or payment integration was introduced.
- Added centralized configuration in **`src/site.config.json`**, using the existing verified business number. `src/whatsapp.js` generates all plan/product/support/contact URLs.
- Every selected plan action now opens a URL-encoded WhatsApp message containing its exact product, plan, country/location where specified, RAM/CPU/storage and other displayed specifications, included features, displayed price, currency and billing period.
- Product inquiry cards and primary inquiry/order CTAs use WhatsApp; navigation and directory links still open the existing pages so customers can explore the catalogue.
- Contact-form messaging is WhatsApp-only. It reports a draft handoff, never a false successful submission. Business email remains plain reference text with no mailto action.
- Replaced obsolete ordering/support instructions and the portal-discrepancy disclosure with an accurate WhatsApp ordering explanation. Legal contact channels were updated, with no changes to refund periods, prices or product terms.
- Retained empty/unavailable product details without inventing replacements. GPU selections with no recorded plan prices can be queried by location via WhatsApp.

## Exact modification areas

`src/main.jsx`, `src/whatsapp.js` (new), `src/site.config.json` (new), `src/Visuals.jsx`, `src/ProductVisuals.jsx`, `src/styles.css`, `public/data/pages.json`, `public/data/navigation.json`, `index.html`, `scripts/prerender.mjs`, active QA/packaging scripts, package metadata and documentation.

Historical collection/migration tools and original-source evidence are retained outside the active application in `archive/`; they are not bundled or deployed.

## Verification

The active automated suite records detailed results in `audit/whatsapp/test-results.json`. It checks:

- All **376** plan records against the pre-change numeric/specification/features/billing baseline.
- **376 distinct plan messages**, correct URL encoding and the configured business number.
- All **53** country/location tab selections and each corresponding displayed plan action.
- All **174** preserved routes and the internal navigation destinations.
- Visible branding, metadata, WhatsApp targets and absence of legacy external action links.
- Contact-form validation and a draft URL captured locally without sending.
- Mobile navigation and widths 320, 390, 768 and 1440 for populated pages, plus mobile fallback pages.

The production build is fully prerendered static HTML. Additional build scans and final test results are in `audit/whatsapp/production-scan.json` and `audit/whatsapp/test-results.json`.

## Change the number

Edit `whatsappNumber` in `src/site.config.json` and rebuild with `npm run build`. No other source number needs editing. Generated files are build artifacts, not independent configuration.

## Not performed

No GitHub push, external deployment, live-site overwrite, DNS change, actual order, payment or outgoing customer message. Local browser tests use a development/static preview only.
