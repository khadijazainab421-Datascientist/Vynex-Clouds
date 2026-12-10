# Open the fixed project in VS Code

This archive contains the original React 19 + Vite 6 project. Package files are directly at the ZIP root (no extra enclosing folder).

1. Extract the ZIP into a new folder named Vynex-Clouds-Website-Fixed.
2. In VS Code choose File > Open Folder and select that folder.
3. The Explorer root must show package.json, package-lock.json, src/, public/ and netlify.toml.
4. Open a terminal in that folder and run:

```sh
npm ci
npm run dev
```

Use the URL printed by Vite. Do not open index.html using Live Server or file://: it is a JSX application entry point.

## Production build
Use Node.js 22 (selected by .nvmrc and the Netlify configuration):

```sh
npm ci
npx playwright install --with-deps chromium
npm run build
npm run preview
```

The build generates dist/ and prerenders 174 routes. Browser/system prerequisites are needed for the Playwright build step; no API keys or environment secrets are needed. Local validation succeeded with Node 20.20.2 and the original locked dependencies; Node 22 is the configured deployment target, not a separately tested runtime here.

## Netlify source deployment
The included root netlify.toml sets publish to dist, Node 22, and installs Chromium before npm run build. Routing fallback and security headers are included. No external Netlify deployment has been performed or verified. Do not upload this source archive as an already-built static website.

## Tests
In one terminal run `npm run dev -- --port 5174`; in another run `npm test`.

## Preservation and known issues
The original package.json, package-lock.json, index.html, vite.config.js, src/, public/, scripts/ and uploads/ are unchanged. The lockfile successfully passed a fresh npm ci and was retained instead of replacing the actual dependency graph. Only packaging configuration/instructions and validation reports were added/updated.

Three images were absent before export and remain absent, with their references unchanged on /vps/linux and /vps/cpanel:
- public/assets/wordpress-vps.png
- public/assets/woocommerce-vps.png
- public/assets/social-media-vps.png

These do not prevent npm install or production builds. The regression suite does not reliably catch those lazy-image errors; a passing test is not a claim that those images have been restored. Product fallback notices also remain as in the existing website.

All available source assets and dependencies are included. node_modules, generated dist/, old ZIPs, caches, Git metadata, credentials and unnecessary historic crawl files are excluded. Install dependencies with npm ci and generate dist with npm run build. Audit baselines required by existing scripts are included.

No redesign, functionality removal, push or deployment was performed. FILE-MANIFEST.json records the SHA-256 hash of every included file except itself.
