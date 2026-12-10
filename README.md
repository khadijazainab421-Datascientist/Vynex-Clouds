> Latest revision: live pricing synchronized on 1 November 2026. 380 plan records / 379 distinct messages; see audit/live-pricing/REPORT.md. Earlier 376-record figures below describe the WhatsApp migration before this refresh. Tests now use audit/live-pricing/live-plan-baseline.json.

# Vynex Clouds — static hosting catalogue

The existing React/Vite website has been updated in place. It keeps the original layout, routes, responsive styling, typography, visual animations, product information and published prices. Customer inquiries and orders now use **WhatsApp only**.

## Change the WhatsApp business number

Edit **`src/site.config.json`**:

```json
{
  "brandName": "Vynex Clouds",
  "whatsappNumber": "923315676118",
  "canonicalOrigin": "https://www.vynex.pk"
}
```

Use the international digits-only business number (no `+`, spaces or punctuation), then rebuild. This is the only editable phone-number source. Displayed numbers and every generated WhatsApp URL are derived from it; do not edit generated HTML or JavaScript separately.

## Development / local review

```bash
npm ci
npm run dev -- --port 5174
```

## Production build

```bash
npx playwright install --with-deps chromium
npm run build
```

Vite generates the browser bundle, and a local build-time prerender step writes the 174 preserved page paths as static HTML. The build's temporary loopback server is closed afterwards. Node and Playwright are **build/QA tools only**; neither is required by the published website.

Generated **`dist/` contains only static files** (HTML, CSS, JavaScript, JSON, fonts and images). There are no API endpoints, server functions, databases, sessions, site login, dashboards, checkout, payment widgets or account integrations.

`npm run preview -- --port 5173` is an optional local static-file server for reviewing `dist/`; it is not a deployed backend. The application fetches only its two local static catalog JSON files. Actual messaging occurs only after the visitor opens WhatsApp and presses Send there.

## Tests

With the local development site on port 5174:

```bash
npm test
```

For another local origin:

```bash
TEST_BASE_URL=http://localhost:5173 npm test
```

Tests cover all 376 original pricing records; full plan-specific messages; all 53 country tab selections; all 174 preserved routes; internal links; old branding/legacy action links; required contact fields; desktop/tablet/mobile widths; and an intercepted contact handoff without sending a message.

## Current files

- `src/main.jsx`: existing shared frontend components, now with WhatsApp purchase and inquiry actions.
- `src/whatsapp.js`: single URL/message builder for plans, products, support and form inquiries.
- `src/site.config.json`: centralized brand, number and unchanged canonical domain.
- `src/Visuals.jsx`, `src/ProductVisuals.jsx`, `src/styles.css`: retained design system and lightweight animations.
- `public/data/pages.json`: existing page content, numeric plans and billing terms; no legacy ordering URLs.
- `public/data/navigation.json`: unchanged browsing destinations.
- `scripts/prerender.mjs`: build-time static HTML/metadata/sitemap generation.
- `scripts/test-whatsapp.mjs`: active automated regression suite.
- `audit/whatsapp/`: current audit, pricing baseline and test evidence.
- `archive/`: historical material excluded from the app and current release packages. Previous delivery ZIPs are also historical, not this release.

## Customer journey

Navigation and the directory still let visitors browse country and product pages. Product inquiry cards, selected-plan Order Now buttons, Get Started/primary inquiry CTAs and support actions open correctly URL-encoded `https://wa.me/...` messages in a new tab. Plan messages contain product, selected country/location where known, plan name, all displayed specifications/features, exact currency/price and billing period.

If a plan does not specify a location, the message asks the team to confirm it rather than inventing one. Existing blank GPU pricing is not filled with fictional values; the selected GPU country can be queried directly on WhatsApp.

The contact form prepares a WhatsApp draft only. No details are stored or sent to a backend; there is no email-send action or simulated delivery confirmation. The business email is retained as non-clickable reference information, not an inquiry channel.

## Scope and release safety

No new business location, price, specification or payment policy was invented. Old account/ticket/email inquiry instructions were updated to the WhatsApp-only flow. Existing service policy terms remain; the privacy page clarifies the static website's behavior.

No repository push, external deployment, DNS modification or production account configuration has been performed. Deployment is a separate owner-controlled step. Review the final report in `HANDOFF.md`.
