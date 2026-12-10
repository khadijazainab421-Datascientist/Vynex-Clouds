import siteConfig from './site.config.json' with { type: 'json' };

// Single source for the business name and destination. Edit site.config.json,
// then rebuild the static site. No API, account, token or backend is involved.
export const BRAND = siteConfig.brandName;
export const CANONICAL_ORIGIN = siteConfig.canonicalOrigin;
export const WHATSAPP_NUMBER = siteConfig.whatsappNumber;
export const WHATSAPP_DISPLAY = WHATSAPP_NUMBER.startsWith('92')
  ? `+92 ${WHATSAPP_NUMBER.slice(2,5)} ${WHATSAPP_NUMBER.slice(5)}`
  : `+${WHATSAPP_NUMBER}`;

if (!/^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER)) {
  throw new Error('Set whatsappNumber to the business number in international digits-only format.');
}

let pages = {}, navigation = [];
export function setWhatsAppCatalog(catalog, nav) { pages = catalog; navigation = nav; }
const countryNames = { pakistan:'Pakistan', usa:'USA', uk:'UK', australia:'Australia', canada:'Canada', dubai:'Dubai / UAE', uae:'Dubai / UAE', germany:'Germany', singapore:'Singapore' };
const names = {nodejs:'Node.js',n8n:'n8n',odoo:'Odoo',crm:'CRM',erp:'ERP',almalinux:'AlmaLinux',bigbluebutton:'BigBlueButton',cpanel:'cPanel',gpu:'GPU',ssl:'SSL certificates',linux:'Linux',windows:'Windows','windows-10':'Windows 10','windows-server':'Windows Server',docker:'Docker',ubuntu:'Ubuntu',debian:'Debian',tiktok:'TikTok','cloud-panel':'Cloud Panel','google-workspace':'Google Workspace','microsoft-365':'Microsoft 365',business:'Business Email'};
const clean = text => String(text ?? '').replace(/\s+/g,' ').trim();
export function countryFrom(text='') {
  const words = String(text).toLowerCase().split(/[^a-z]+/);
  for (const [slug,name] of Object.entries(countryNames)) if(words.includes(slug)) return name;
  return '';
}
export function productContext(path='/', overrides={}) {
  path = String(path).split(/[?#]/)[0].replace(/\/$/,'') || '/';
  const parts=path.split('/').filter(Boolean), group=parts[0], slug=parts[1];
  const nav=navigation.find(n=>n.href===path);
  const country = countryFrom(parts.slice(1).join(' '));
  const word=names[slug] || (slug ? slug.replaceAll('-',' ').replace(/\b\w/g,s=>s.toUpperCase()) : '');
  const fallback=group==='vps'?`${word} VPS Hosting`:group==='rdp'?`${word} RDP Hosting`:group==='apps'?`${word} VPS Hosting`:group==='colocation'?`${word} Colocation`:group==='hosting'?`${word} Hosting`:group==='email'?word:group==='ssl'?'SSL Certificates':group==='dedicated-servers'?'Dedicated Servers':'Hosting services';
  return {path, product:pages[path]?.productName || nav?.label || fallback, country, ...overrides};
}
export function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(String(message))}`;
}
export function productMessage(path='/', options={}) {
  const context=productContext(path,options);
  const lines=[`Hello ${BRAND}!`, '', `I am interested in ${clean(context.product)}.`, `Product: ${clean(context.product)}`];
  if(context.country) lines.push(`Country / location: ${context.country}`);
  if(context.price) lines.push(`Displayed starting price: ${clean(context.price)}`);
  if(context.topic) lines.push(`Inquiry: ${clean(context.topic)}`);
  lines.push('', 'Please share the details and availability and guide me through ordering on WhatsApp.');
  return lines.join('\n');
}
export function productUrl(path='/', options={}) { return whatsappUrl(productMessage(path, options)); }
export function inquiryUrl(topic='hosting plans', path='/') {
  return productUrl(path,{topic});
}
export function planMessage(plan, {path=plan.source || '/', groupLabel='', product, country}={}) {
  const context=productContext(path);
  const selectedCountry = countryFrom(groupLabel) || country || plan.inquiryCountry || context.country;
  const place=[selectedCountry,plan.location].filter(Boolean).join(' — ');
  const lines=[`Hello ${BRAND}!`, '', 'I would like to purchase the following plan:',
    `Product: ${clean(product || (path==='/' && selectedCountry ? selectedCountry+' VPS Hosting' : context.product))}`,
    `Plan: ${clean(plan.name)}`,
    `Country / location: ${place || 'Please confirm available locations (not specified on this plan)'}`];
  if(groupLabel && countryFrom(groupLabel)) lines.push(`Selected location tab: ${clean(groupLabel.replace(/[\u{1F1E6}-\u{1F1FF}]/gu,''))}`);
  if(plan.specs?.length) lines.push('', 'Displayed specifications:', ...plan.specs.map(s=>`- ${clean(s)}`));
  if(plan.features?.length) lines.push('', 'Included features:', ...plan.features.map(s=>`- ${clean(s)}`));
  lines.push('', `Displayed price: ${[plan.currency,plan.price].filter(Boolean).join(' ')}`);
  if(plan.period) lines.push(`Billing: ${clean(plan.period)}`);
  lines.push(`Product page: ${path}`, '', 'Please confirm availability and guide me through the ordering process on WhatsApp.');
  return lines.join('\n');
}
export function planUrl(plan, context={}) { return whatsappUrl(planMessage(plan, context)); }
export function contactMessage({name,email,subject,message}) {
  return [`Hello ${BRAND}!`, '', `Inquiry: ${clean(subject)}`, `Name: ${clean(name)}`, `Email: ${clean(email)}`, '', String(message).trim(), '', 'Please reply to my inquiry on WhatsApp.'].join('\n');
}

// Imported static editorial HTML has semantic inquiry markers, not saved URLs.
// Resolve them with the same central config as every React button before render.
export function resolveContent(html, pagePath='/') {
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('a[data-whatsapp]').forEach(a=>{
    const targetPath=a.dataset.productPath || pagePath;
    a.href=productUrl(targetPath,{
      ...(a.dataset.productLabel?{product:a.dataset.productLabel}:{}),
      ...(a.dataset.price?{price:a.dataset.price}:{}),
      topic:a.dataset.topic || 'Product information and availability'
    });
    a.target='_blank';a.rel='noopener noreferrer';
    a.removeAttribute('data-whatsapp');
  });
  doc.querySelectorAll('[data-whatsapp-number]').forEach(el=>{el.textContent=WHATSAPP_DISPLAY;el.removeAttribute('data-whatsapp-number');});
  return doc.body.innerHTML;
}
