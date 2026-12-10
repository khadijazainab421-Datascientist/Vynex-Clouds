"""Package build artifacts and editable source. This script does not deploy."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json
cfg=json.loads(Path('src/site.config.json').read_text())
root=Path('dist');out=Path('deliverables/Vynex-Clouds-Static.zip');out.parent.mkdir(exist_ok=True)
assert (root/'index.html').is_file()
extras={
'_redirects':'# Existing static page files take precedence.\n/* /index.html 200\n',
'_headers':'# Staging/test package: remove indexing restriction only when approved.\n/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n',
'netlify.toml':'[build]\n  publish = "."\n\n# Already built static files. No build command, backend or functions.\n',
'robots.txt':'User-agent: *\nDisallow: /\n',
'READ-ME.txt':'''VYNEX CLOUDS — STATIC WHATSAPP-ONLY WEBSITE

This is an already-built static folder. It requires no Node server, API, database, account service, checkout or payment integration.

No deployment has been performed. If you choose to deploy later, extract this archive and upload the entire vynex-clouds folder to your chosen static host. Netlify manual uploads can use the folder containing index.html directly.

All purchasing/inquiry actions open WhatsApp with a pre-filled message. Selected-plan messages include the exact displayed specifications, location where specified, currency, price and billing. Visitors review and send the message in WhatsApp; the website does not send it automatically or claim successful delivery.

Business details, routes, prices, typography, colors and animations have been retained. Existing unavailable product data is not replaced with invented plans.

TO CHANGE THE WHATSAPP NUMBER
Use the editable project in Vynex-Clouds-Source.zip. Edit only src/site.config.json (whatsappNumber), then rebuild. Do not hand-edit generated URLs individually.

TESTING / INDEXING
This package is noindex through _headers and robots.txt. Remove the indexing restriction and supply your approved production robots policy only when you authorize production release. Canonical URLs preserve the established business domain.
'''
}
with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=9) as z:
 for p in sorted(root.rglob('*')):
  if p.is_file() and p.relative_to(root).as_posix() not in extras:z.write(p,'vynex-clouds/'+p.relative_to(root).as_posix())
 for n,text in extras.items():z.writestr('vynex-clouds/'+n,text)
with ZipFile(out) as z:assert z.testzip() is None
source=Path('deliverables/Vynex-Clouds-Source.zip')
with ZipFile(source,'w',ZIP_DEFLATED,compresslevel=9) as z:
 files=[Path(x) for x in ['package.json','package-lock.json','index.html','vite.config.js','README.md','HANDOFF.md','audit/whatsapp/pricing-baseline.json','audit/whatsapp/test-results.json','audit/whatsapp/production-scan.json','audit/live-pricing/live-plan-baseline.json','audit/live-pricing/REPORT.md','audit/live-pricing/comparison.json','audit/live-pricing/fetch-results.json']]
 for folder in ['src','public','scripts']:files.extend(p for p in Path(folder).rglob('*') if p.is_file())
 for p in files:z.write(p,'vynex-clouds-source/'+p.as_posix())
with ZipFile(source) as z:assert z.testzip() is None
print('Created static package:',out,round(out.stat().st_size/1048576,2),'MB')
print('Created editable source:',source,round(source.stat().st_size/1048576,2),'MB')
