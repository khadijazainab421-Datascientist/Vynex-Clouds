import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {BRAND,WHATSAPP_NUMBER,setWhatsAppCatalog,planMessage,planUrl,productUrl,contactMessage,whatsappUrl} from '../src/whatsapp.js';
const data=JSON.parse(fs.readFileSync('public/data/pages.json'));
const nav=JSON.parse(fs.readFileSync('public/data/navigation.json'));
const baseline=JSON.parse(fs.readFileSync('audit/live-pricing/live-plan-baseline.json'));
setWhatsAppCatalog(data,nav);
const base=process.env.TEST_BASE_URL||'http://localhost:5174';
let records=0;const messages=new Set(),issues=[],results=[];
const fields=['name','location','specs','features','currency','price','period','popular'];
function verifyURL(href){const u=new URL(href);assert.equal(u.origin,'https://wa.me');assert.equal(u.pathname,'/'+WHATSAPP_NUMBER);assert.equal(u.searchParams.size,1);const m=u.searchParams.get('text');assert.ok(m.startsWith('Hello '+BRAND+'!'));return m;}
for(const [path,page] of Object.entries(data)){
 const original=(tab)=>baseline.filter(row=>row.path===path&&row.tab===tab);
 const sets=[['',page.plans||[],original('default')],...(page.groups||[]).map(g=>[g.label,g.plans,original(g.label)])];
 for(const [,plans,source] of sets)assert.equal(plans.length,source.length);
 for(const [label,plans,original] of sets)for(let i=0;i<plans.length;i++){
  const plan=plans[i];for(const key of fields)assert.deepEqual(plan[key],original[i][key],`${path} ${label} ${i}: ${key}`);
  assert.equal(plan.href,undefined);assert.equal(plan.enquiry,undefined);
  const context={path,groupLabel:label};const href=planUrl(plan,context);const message=verifyURL(href);assert.equal(message,planMessage(plan,context));
  assert.ok(message.includes('Plan: '+plan.name));assert.ok(message.includes('Displayed price: '+[plan.currency,plan.price].filter(Boolean).join(' ')));
  assert.ok(message.includes('Billing: '+plan.period));for(const spec of plan.specs)assert.ok(message.includes(spec));
  if(plan.inquiryCountry)assert.ok(message.includes(plan.inquiryCountry));if(plan.location)assert.ok(message.includes(plan.location));
  records++;messages.add(message);
 }
}
for(const n of nav.filter(n=>/^\/(vps|rdp|apps|email|hosting|colocation|ssl|dedicated-servers)/.test(n.href)))assert.ok(verifyURL(productUrl(n.href,{product:n.label})).includes(n.label));
const browser=await chromium.launch();
const queue=Object.keys(data);
const globalInternalLinks=new Set();
async function worker(){const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});let route;while((route=queue.shift())!==undefined){const local=[];const onError=e=>local.push(e.message);page.on('pageerror',onError);try{
 await page.goto(base+route,{waitUntil:'networkidle',timeout:20000});await page.locator('h1').first().waitFor();
 const d=data[route], group=d.groups?.length?d.groups[0]:null;const expected=(group?.plans||d.plans||[]).map(plan=>planUrl(plan,{path:route,groupLabel:group?.label||''})).map(href=>new URL(href).href);const actual=await page.locator('.plan-order').evaluateAll(es=>es.map(a=>a.href));if(JSON.stringify(actual)!==JSON.stringify(expected))local.push('Default displayed plan link mismatch');
 const snapshot=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.content,body:document.body.innerText,anchors:[...document.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),target:a.target,rel:a.rel,text:a.innerText})),brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),pending:document.querySelectorAll('a[data-whatsapp]').length}));
 if(!snapshot.title.includes(BRAND))local.push('Brand missing from title');
 const visible=snapshot.body.replace(/[\w.+-]+@[\w.-]+/g,'').replace(/https?:\/\/[^\s]+/g,'');
 if(/\bVynex\b(?!\s+Clouds|\.pk)/i.test(visible))local.push('Standalone legacy brand in visible text');
 if(/\bSign in\b|Client area|Submit a ticket|customer portal/i.test(visible))local.push('Legacy account/channel UI');
 for(const a of snapshot.anchors){const href=a.href||'';
  if(href.startsWith('https://wa.me/')){try{verifyURL(href)}catch(e){local.push('Incorrect WhatsApp link '+a.text)}if(a.target!=='_blank'||!a.rel.includes('noopener'))local.push('Unsafe WhatsApp target '+a.text);}
  else if(href.startsWith('/')&&!href.startsWith('//'))globalInternalLinks.add(href.split(/[?#]/)[0]||'/');
  else if(href.startsWith('#')){if(href.length>1&&!await page.locator('[id="'+href.slice(1)+'"]').count())local.push('Missing fragment '+href);}
  else local.push('Unexpected external/action link '+href.slice(0,100));
 }
 if(snapshot.pending)local.push('Unresolved WhatsApp markers');
 if(snapshot.brokenImages.length)local.push('Broken images '+snapshot.brokenImages.join(','));
 const widths=data[route].unavailable?[390]:[1440,768,390,320];for(const width of widths){await page.setViewportSize({width,height:900});if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))local.push('Overflow at '+width);}
 results.push({route,checkedWidths:widths,whatsappLinks:snapshot.anchors.filter(a=>a.href.startsWith('https://wa.me/')).length,errors:local});
 }catch(e){local.push(e.message);results.push({route,errors:local});}finally{page.removeListener('pageerror',onError);}if(local.length)issues.push({route,errors:local});}await page.close();}
await Promise.all(Array.from({length:5},worker));
for(const route of globalInternalLinks)if(!Object.hasOwn(data,route)&&route!=='/sitemap')issues.push({route,errors:['Internal link has no preserved route']});
// Exercise every client-rendered location tab, including GPU and both Windows RDP pages.
const p=await browser.newPage({viewport:{width:1440,height:900}});let tabChecks=0;
for(const [path,page] of Object.entries(data).filter(([,d])=>d.groups?.length)){
 await p.goto(base+path,{waitUntil:'networkidle'});
 for(let i=0;i<page.groups.length;i++){
  await p.getByRole('tab').nth(i).click();const actual=await p.locator('.plan-order').evaluateAll(es=>es.map(a=>a.href));const expected=page.groups[i].plans.map(plan=>planUrl(plan,{path,groupLabel:page.groups[i].label})).map(href=>new URL(href).href);
  if(JSON.stringify(actual)!==JSON.stringify(expected))issues.push({route:path,errors:['Incorrect plan links for '+page.groups[i].label]});tabChecks++;
 }
}
await p.goto(base+'/contact',{waitUntil:'networkidle'});await p.getByRole('button',{name:'Continue on WhatsApp'}).click();assert.equal(await p.locator('.enquiry-form').evaluate(f=>f.checkValidity()),false);
const form={name:'QA Example',email:'qa@example.com',subject:'USA VPS question & configuration',message:'Please confirm 4 GB RAM, 2 vCPU and storage. Draft test only.'};
for(const [name,value] of Object.entries(form))await p.locator(`[name="${name}"]`).fill(value);
await p.evaluate(()=>{window.open=(url,target,features)=>{window.__waDraft={url,target,features};return null}});
await p.getByRole('button',{name:'Continue on WhatsApp'}).click();const draft=await p.evaluate(()=>window.__waDraft);assert.equal(draft.url,whatsappUrl(contactMessage(form)));assert.equal(draft.target,'_blank');assert.equal(await p.getByRole('button',{name:'Open email draft'}).count(),0);
await p.setViewportSize({width:390,height:844});await p.goto(base+'/');await p.getByRole('button',{name:'Open navigation'}).click();await p.getByRole('button',{name:'Location',exact:true}).click();await p.locator('.dropdown.show').getByText('USA VPS',{exact:true}).click();await p.waitForURL('**/vps/usa');assert.ok(await p.locator('.plan-order').first().getAttribute('href'));
await p.setViewportSize({width:1440,height:1000});await p.goto(base+'/');await p.screenshot({path:'audit/whatsapp/home-desktop.png'});await p.goto(base+'/contact');await p.screenshot({path:'audit/whatsapp/contact-desktop.png',fullPage:true});
await browser.close();
const report={planRecordsVerified:records,distinctPlanMessages:messages.size,locationTabsChecked:tabChecks,routesChecked:results.length,internalRoutesChecked:globalInternalLinks.size,contactDraftInterceptedWithoutSending:true,mobileNavigationPassed:true,errors:issues,routes:results};
fs.writeFileSync('audit/whatsapp/test-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,routes:undefined},null,2));if(issues.length)process.exitCode=1;
