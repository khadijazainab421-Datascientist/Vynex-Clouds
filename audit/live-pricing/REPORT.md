# Live pricing refresh — 1 November 2026

Source: https://www.vynex.pk/ and each corresponding public product route. All 174 known paths were fetched: 54 returned HTTP 200; 120 returned HTTP 404. All 53 location-tab selections were captured in a browser.

86 existing plan records changed to match the live source (including default/tab representations). Four published plan cards were added on /vps/singapore, which now returns a live page. All 380 plan records were verified against the independently extracted live-plan-baseline.json. The homepage starting-price product cards and other monetary text outside plan cards had no detected changes against the earlier source capture.

Important source quirks deliberately retained:
- Homepage/tab prices can differ from dedicated country pages. Each page keeps its own published values.
- /vps/singapore labels its offering Singapore Windows RDP Hosting and repeats its Enterprise VPS card. The published labels, prices and duplicate are preserved rather than silently corrected. Consequently 380 plan records produce 379 distinct messages.
- Custom-price colocation cards still display Contact Us.
- Unavailable routes and empty GPU groups do not receive invented pricing.

Only catalog data changed in the application. Design, animations, WhatsApp-only ordering and the centralized number are unchanged. All WhatsApp drafts now use the updated displayed prices and specifications. No account, checkout or backend integration was restored.

Verification: production build passed; 174 routes, 380 plan records, 53 tabs, 59 internal destinations, contact draft validation and mobile navigation passed with zero errors. No deployment or messages sent.
