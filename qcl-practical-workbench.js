(()=>{"use strict";
const root=document.querySelector("#win-guide .wx-body");if(!root)return;
const e=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
const add=(p,tag,t)=>{const n=e(tag,t);p.append(n);return n};
const button=(p,t,fn)=>{const b=add(p,"button",t);b.type="button";b.addEventListener("click",fn);return b};
const box=add(root,"details");add(box,"summary","Advanced practical workbench — HTTP, authorization, recon and reporting");
const p=add(box,"div");p.style.cssText="padding:12px;border:1px solid var(--line2);background:var(--surface);color:var(--ink)";
add(p,"p","Offline fictional systems only. Requests are parsed locally; no network traffic or real accounts are used.");
const cases=[
{title:"Northstar Billing — object authorization",path:"/api/invoices/",hint:"Compare the owner of each invoice with the identity in the request.",records:{"101":{owner:"alice",total:42},"102":{owner:"bob",total:78},"103":{owner:"alice",total:19}}},
{title:"Harbor Projects — API tenant isolation",path:"/api/projects/",hint:"A valid session does not automatically authorize access to another tenant.",records:{"201":{owner:"alice",tenant:"north",name:"Roadmap"},"202":{owner:"bob",tenant:"south",name:"Budget"},"203":{owner:"alice",tenant:"north",name:"Release"}}}
];
const sel=add(p,"select");cases.forEach((c,i)=>{const o=add(sel,"option",c.title);o.value=i});
const tier=add(p,"select");["Easy","Medium","Professional"].forEach(t=>add(tier,"option",t));
const hint=add(p,"p"), req=add(p,"textarea"), out=add(p,"pre"), history=add(p,"pre");req.rows=6;req.style.width="100%";[out,history].forEach(n=>n.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto");
let weak=true,log=[];
function reset(){const c=cases[+sel.value];weak=tier.value==="Easy"||Math.random()<.5;log=[];history.textContent="";out.textContent="";req.value="GET "+c.path+Object.keys(c.records)[0]+" HTTP/1.1\nHost: training.test\nAuthorization: Bearer alice-demo\nAccept: application/json";hint.textContent=tier.value==="Easy"?"Establish an authorized baseline, compare a second test identity, then examine ownership enforcement. "+c.hint:tier.value==="Medium"?c.hint:"Assess the supplied API. Record your evidence independently."}
sel.onchange=tier.onchange=reset;
button(p,"Run local HTTP request",()=>{const c=cases[+sel.value],lines=req.value.trim().split(/\r?\n/),m=/^GET (\S+) HTTP\/1\.[01]$/.exec(lines[0]),a=/^Authorization:\s*Bearer (alice|bob)-demo\s*$/im.exec(req.value);let code=400,body={error:"Malformed request"};if(m){const id=m[1].startsWith(c.path)?m[1].slice(c.path.length):"",r=c.records[id];if(!a){code=401;body={error:"Authentication required"}}else if(!r){code=404;body={error:"Not found"}}else if(r.owner!==a[1]&&!weak){code=403;body={error:"Forbidden"}}else{code=200;body=r}}const response="HTTP/1.1 "+code+" "+({200:"OK",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found"}[code])+"\nContent-Type: application/json\n\n"+JSON.stringify(body,null,2);out.textContent=response;log.push(req.value+"\n\n"+response);history.textContent=log.join("\n\n---\n\n")});
button(p,"Reset / new case",reset);reset();
const recon=add(p,"details");add(recon,"summary","Subdomain evidence investigation — Summit Air training extension");
add(recon,"p","Fictional passive DNS and HTTP observations. Determine which records warrant further authorized verification; a dangling record alone does not prove takeover.");
add(recon,"pre","www.summit-air.test  A  192.0.2.10  HTTP 200\nportal.summit-air.test  CNAME  portal.vendor.test  HTTP 200\nold.summit-air.test  CNAME  retired.vendor.test  NXDOMAIN\nstatus.summit-air.test  CNAME  status.vendor.test  HTTP 404\nmail.summit-air.test  MX  mail.vendor.test");
const notes=add(recon,"textarea");notes.rows=5;notes.style.width="100%";notes.placeholder="Record hypotheses, evidence gaps, and safe next steps.";
const report=add(p,"details");add(report,"summary","Bug bounty report workshop");
const fields=["Title","Authorized scope and test accounts","Expected behavior","Actual behavior","Reproduction and HTTP evidence","Demonstrated impact and limitations","Remediation"];const inputs=fields.map(f=>{add(report,"label",f);const t=add(report,"textarea");t.rows=3;t.style.cssText="width:100%;display:block";return t});
const key="qcl-workbench-report-v1";try{const s=JSON.parse(localStorage.getItem(key)||"{}");inputs.forEach((t,i)=>t.value=s.fields?.[i]||"");notes.value=s.notes||""}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({fields:inputs.map(t=>t.value),notes:notes.value}))}catch{}}
inputs.forEach(t=>t.addEventListener("input",save));notes.addEventListener("input",save);
const feedback=add(report,"p");button(report,"Check report completeness",()=>{const missing=fields.filter((f,i)=>!inputs[i].value.trim());feedback.textContent=missing.length?"Missing: "+missing.join(", "):"All sections present. Manually verify reproducibility, authorization and impact; completeness does not establish validity."});
button(report,"Export report and HTTP evidence",()=>{const a=e("a");a.href=URL.createObjectURL(new Blob([fields.map((f,i)=>f+"\n"+inputs[i].value).join("\n\n")+"\n\nHTTP transcript\n"+log.join("\n\n")+"\n\nRecon notes\n"+notes.value],{type:"text/plain"}));a.download="qcl-practice-report.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
add(p,"p","Roadmap extension: Days 8–10: object authorization and tenant isolation. Days 11–12: HTTP controls and secure cases. Days 20–21: passive recon and evidence limits. Days 27–30: independent assessment, report revision and authorized program scope review.");
})();

;(()=>{"use strict";
const lessons=[["Recon","Recon means mapping a site before testing it.","Open Lab 00. Find the robots.txt exercise.","Fetch the supplied robots.txt. Read each Disallow line as a path, not a password.","Open the app.js exercise. Compare the listed routes with the visible site buttons.","Use the supplied fuzzing controls one at a time. Record which responses differ."],["VaultChain","Authentication identifies you; authorization decides what you may access.","Open VaultChain in the Academy browser. Sign in with the supplied training account.","View your own wallet. Write down its ID and balance as your baseline.","Use the supplied second test wallet control. Compare its owner with your signed-in identity.","Open Proxy Interceptor if available. Find the wallet request and compare the ID and response."],["NorthCare","A JWT is a login token with a header, payload and signature.","Open NorthCare and locate the token display.","Read the patient role. Check that the staff export is locked.","Use the Easy token demonstration. Compare the original and changed token fields.","Observe whether the simulated verifier rejects the modified token. Record expected versus actual."],["CloudBox","SSRF occurs when a server fetches a URL supplied by a user.","Open CloudBox and locate Import from a web link.","Fetch the prefilled public example. Record the normal response.","Use the supplied blocked-address demonstration. Read the rejection message.","Compare the supplied alternative-address demonstration inside the simulation only. Record the difference."],["ShopNorth reviews","XSS means a browser interprets untrusted text as code.","Open ShopNorth and find product reviews.","Post ordinary practice text. View it as the next visitor.","Use the built-in harmless proof chip and post the review.","View as next visitor again. Compare plain text with the simulated execution indicator."],["SwiftRide","An APK contains files and configuration that can be inspected.","Open SwiftRide and find the unpacked app files.","Read strings.xml and config.json. Notice names and values.","Use the built-in grep search. Grep searches text for matching words.","Use the supplied local key validation control. Distinguish a string from evidence of access."],["Meridian Bank","Business logic is the set of rules a transaction must obey.","Open Send Money and identify the amount field.","Record what a valid positive transfer should do.","Use the supplied negative-amount test in the fictional bank.","Compare the simulated response and balance with the expected rejection."],["HarborStay","A booking reference identifies a record; it should not replace authorization.","Open HarborStay and look up your supplied booking.","Record the reference and owner.","Use the second fictional booking reference in the exercise.","Compare access decisions. Use only the supplied simulated modification test if prompted."],["ShopNorth orders","SQL is a language used to ask databases questions.","Open ShopNorth order search, not product reviews.","Search the supplied normal order reference and record the result.","Use the single-quote practice chip. Read any database error without assuming it proves full access.","Use the built-in Easy comparison and record how the result differs from the baseline."],["Nexus AI","MCP exposes tools to applications; access to tools needs authorization.","Open Nexus AI and read the local-server setup.","Identify the client, server and tool list in the diagram or page.","Use the fictional wallpaper demonstration and observe the simulated connection.","Compare the tool access decision against the expected authorization requirement. Do not use real services."],["MailForge","A template combines fixed text with supplied values.","Open MailForge email preview.","Enter an ordinary name and press Render.","Use the built-in arithmetic probe. Compare the expression with the displayed result.","Explain why evaluating input differs from displaying it as text."],["PulseFit","GraphQL lets a client request named fields from an API.","Open PulseFit and locate the query explorer.","Run the supplied normal profile query. Identify fields and returned values.","Use the schema demonstration to see available query names.","Compare the supplied second fictional profile test with your own profile. Record the authorization result."],["Signet","SSO lets an identity provider attest to a user's identity; SAML uses signed XML.","Open Signet and find the account creation form.","Try the supplied ordinary enforced-domain example and note the rejection.","Use the provided Easy input-normalization demonstration and compare the outcome.","Inspect the fictional assertion display. Identify the role and signature and record the verifier's decision."],["PassNest","JSON strings and objects are different data types; a database must not confuse them.","Open PassNest and locate the login form.","Use the supplied wrong-password example and note the rejection.","Use the built-in operator demonstration in the fictional lab.","Compare the displayed input types and login decisions; explain why validation matters."],["Summit Air","DNS maps names to services. A CNAME points to another name.","Open Summit Air and locate the DNS records.","Compare the active and unavailable fictional services.","Use the supplied provider allocation check. An unavailable service alone is not proof.","Record the simulated harmless proof and distinguish evidence from suspicion."],["Capstone","A report is a reproducible explanation, not just a screenshot.","Open the report workshop and choose a completed fictional lab.","Write the scope, test identity and expected behavior.","Write the exact actions and observed response, using redacted evidence.","Check completeness and repeat the test in the Academy. Only move to a real program after reading its explicit authorization."]];
const make=(tag,t)=>{const x=document.createElement(tag);if(t)x.textContent=t;return x};
function mount(parent,id,group){if(!parent||!lessons[id])return;const l=lessons[id],d=make("details");d.style.cssText="margin:12px 0;padding:12px;border:1px solid #64748b;border-radius:8px;background:#fff;color:#172033";d.append(make("summary","Easy classroom — "+l[0]+" (start here)"));const intro=make("p",l[1]);d.append(intro);const steps=["Before testing: confirm the Academy Rules of Engagement. All actions here are on fictional training systems.",...l.slice(2),"Write a short report: expected behavior, actual behavior, exact steps and evidence. Repeat the exercise without this guide when ready."];let i=0;const title=make("h4"),body=make("p"),note=make("p","If you cannot find a control, reopen the named lab in the Academy browser. Do not run these tests against real websites."),prev=make("button","Back"),next=make("button","Done — next step");prev.type=next.type="button";const render=()=>{title.textContent="Step "+(i+1)+" of "+steps.length;body.textContent=steps[i];prev.disabled=i===0;next.disabled=i===steps.length-1};prev.onclick=()=>{if(i>0)i--;render()};next.onclick=()=>{if(i<steps.length-1)i++;render()};d.append(title,body,note,prev,next);render();if(group){group.after(d);const sync=()=>{const a=group.querySelector("[data-tier].on");d.hidden=!!a&&a.getAttribute("data-tier")!=="Easy";if(d.hidden)d.open=false};group.addEventListener("click",()=>setTimeout(sync,0));sync()}else parent.prepend(d);}
document.querySelectorAll("[data-tier-btns]").forEach(g=>mount(g.parentElement,Number(g.getAttribute("data-tier-btns")),g));
mount(document.querySelector("#labpanel-0 .pane"),0);
const root=document.querySelector("#win-guide .wx-body");if(root){const basics=make("details");basics.append(make("summary","Absolute beginner — terminal and HTTP practice"));const p=make("p","A terminal accepts typed commands. This practice terminal is a local simulation, not your phone shell. Type a command and press Enter or Run.");const input=make("input");input.placeholder="Type help";input.autocomplete="off";const out=make("pre");out.style.whiteSpace="pre-wrap";const run=make("button","Run");run.type="button";const cmds={help:"Available: help, pwd, ls, cat notes.txt, clear",pwd:"/training — your current folder",ls:"notes.txt — a file in this folder","cat notes.txt":"Read-only practice: a request asks a server for data; a response contains a status and body."};function execute(){const v=input.value.trim();out.textContent=v==="clear"?"":(cmds[v]||"Unknown practice command. Type help.");}run.onclick=execute;input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();execute()}});basics.append(p,make("p","1. Type pwd to see your folder. 2. Type ls to list files. 3. Type cat notes.txt to read a file. 4. Type clear to clear the output."),input,run,out,make("p","Inspect when you need to understand what a page sends or receives. Open the Academy Proxy Interceptor after using a normal page feature; find the matching request. GET reads data; POST usually submits data. 200 means success, 401 means authentication required, 403 means forbidden, 404 means not found. Compare a normal request before changing anything."));root.prepend(basics);mount(root,15);}
})();

;(()=>{"use strict";
const tabs=document.querySelector("#win-edge .wx-etabs");
if(!tabs||document.getElementById("qcl-chrome-tabs-toggle"))return;
tabs.id="qcl-chrome-tabs";
const css=document.createElement("style");css.textContent=`
#win-edge .qcl-chrome-tabbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;padding:4px 8px;background:#dee1e6;color:#334155;border-bottom:1px solid #cbd5e1;min-width:0}
#win-edge .qcl-chrome-tabbar button{flex:none;min-height:38px;padding:5px 10px;border:1px solid #a8b5c6;border-radius:6px;background:#fff;color:#164678;font:700 .78rem system-ui;cursor:pointer}
#win-edge .qcl-active-site{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 .76rem system-ui}
#win-edge #qcl-chrome-tabs[hidden]{display:none!important}
@media(max-width:700px){#win-edge #qcl-chrome-tabs:not([hidden]){flex-wrap:wrap;max-height:32vh;overflow-y:auto;overscroll-behavior:contain}}
`;document.head.append(css);
const bar=document.createElement("div");bar.className="qcl-chrome-tabbar";
const active=document.createElement("span");active.className="qcl-active-site";
const toggle=document.createElement("button");toggle.id="qcl-chrome-tabs-toggle";toggle.type="button";toggle.setAttribute("aria-controls",tabs.id);
bar.append(active,toggle);tabs.before(bar);
const key="qcl-chrome-tabs-collapsed-v1";
let collapsed=false;try{const saved=localStorage.getItem(key);collapsed=saved===null?matchMedia("(max-width: 700px)").matches:saved==="1"}catch{collapsed=matchMedia("(max-width: 700px)").matches}
const updateActive=()=>{active.textContent=tabs.querySelector(".wx-etab.on")?.textContent?.trim()||"Current page";active.title=active.textContent};
function render(){tabs.hidden=collapsed;toggle.textContent=collapsed?"▾ Show tabs":"▴ Hide tabs";toggle.setAttribute("aria-expanded",String(!collapsed));updateActive()}
toggle.addEventListener("click",()=>{collapsed=!collapsed;try{localStorage.setItem(key,collapsed?"1":"0")}catch{}render()});
new MutationObserver(updateActive).observe(tabs,{subtree:true,attributes:true,attributeFilter:["class"]});render();
})();

;(()=>{"use strict";
// QCL Commerce Range and teacher extension. All HTTP requests execute only against in-memory fixtures.
const host="academy-commerce.test", key="qcl-commerce-v1";
const $=s=>document.querySelector(s);
const make=(tag,t,attrs={})=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;Object.entries(attrs).forEach(([k,v])=>x.setAttribute(k,v));return x};
const add=(p,tag,t,attrs)=>{const x=make(tag,t,attrs);p.append(x);return x};
const btn=(p,t,fn,attrs={})=>{const x=add(p,"button",t,{type:"button",class:"wx-btn",...attrs});x.addEventListener("click",fn);return x};
const opt=(p,t,v=t)=>add(p,"option",t,{value:v});
const link=(p,t,u)=>add(p,"a",t,{href:u,target:"_blank",rel:"noopener noreferrer"});
const refs={logic:"https://portswigger.net/web-security/logic-flaws",validation:"https://wstg.owasp.org/latest/14-Business_Logic/01-Business_Logic_Data_Validation/",workflow:"https://wstg.owasp.org/latest/14-Business_Logic/06-Circumvention_of_Work_Flows/",vrt:"https://bugcrowd.com/vulnerability-rating-taxonomy"};
const labs=[
{id:16,title:"Price integrity",name:"Copper Trail Supply",policy:"Trail lamp: 4,800 demo credits per unit. The catalog controls pricing; the checkout preview must use the catalog value. No payment is collected.",concept:"Display values are not authoritative. A meaningful observation comes from the server-side quote and the saved preview, not from changed page text.",steps:["Open the storefront and request a normal quote. Read the method, path, and JSON body in the local inspector.","Compare the catalog rule against the quoted total. Try an invalid input as a negative control; note its response.","Change one request value in the inspector and replay only within this simulated store. Observe both the response and the server-saved checkout preview.","Start a fresh cart, repeat your comparison, and classify the result. Document what was and was not demonstrated."],hint:"Which value is authoritative when a quote is calculated? Distinguish the page display from the saved server state.",source:refs.validation},
{id:17,title:"Discount eligibility",name:"Cedar Market",policy:"A cart starts at 10,000 demo credits. One eligible offer per cart. The two advertised training offers provide 10% or 20%; unknown codes are ineligible.",concept:"A discount rule is a business invariant. Valid inputs individually may still violate a rule when used together.",steps:["Open the cart and apply an ordinary advertised offer. Record the response and saved cart.","Use an ineligible code as a control. Confirm whether the cart total changes.","Examine the store policy and repeat ordinary interactions in different allowed sequences. Read the updated cart after each comparison.","Start a fresh cart and reproduce your observation. Report the policy, request evidence, totals and limitations."],hint:"Compare the offer policy with saved checkout state after more than one interaction.",source:refs.validation},
{id:18,title:"Checkout state integrity",name:"Harbor Outfitters",policy:"A demo order starts as a draft. A simulated payment authorization must precede receipt creation. There is no payment processor, shipping, or real order.",concept:"A workflow is a state machine. The server must enforce prerequisites and transitions even when a client sends requests out of order.",steps:["Read the order policy. Follow the normal simulated order flow, recording the state before and after each action.","Compare against a rejected control such as an unrecognized demo order reference.","Start a fresh draft and examine whether the server enforces its declared prerequisites. Inspect the saved order state; a status code alone proves nothing.","Repeat with another fresh draft. Classify and write the report without pretending funds or products changed hands."],hint:"Which prerequisite distinguishes a permissible state transition from an invalid one?",source:refs.workflow}
];
let data={cases:{},tiers:{},done:{},personality:"Direct",selected:16};try{const d=JSON.parse(localStorage.getItem(key)||"null");if(d&&d.cases&&d.tiers&&d.done)data={...data,...d}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
function getCase(id,tier){const k=id+":"+tier;return data.cases[k]||(data.cases[k]={weak:tier==="Easy"||Math.random()<.5,cycle:1,order:{},history:[],report:{},classification:""})}
function newCart(c){c.cycle++;c.order={};}
const codes={ "LAB-ALPHA":10,"LAB-BETA":20};
const sku="QCL-LAMP",amount=4800;
function request(method,path,body){return method+" "+path+" HTTP/1.1\nHost: "+host+"\nAccept: application/json"+(body===undefined?"":"\nContent-Type: application/json\n\n"+JSON.stringify(body,null,2))}
function parse(raw){
const [headers,...rest]=raw.trim().split(/\r?\n\r?\n/),lines=headers.split(/\r?\n/);
const match=/^(GET|POST) (\/sandbox\/[a-z-]+) HTTP\/1\.[01]$/.exec(lines[0]||"");
if(!match||!lines.some(v=>v.trim().toLowerCase()==="host: "+host))return null;
try{const body=rest.length?JSON.parse(rest.join("\n\n")):{};if(!body||typeof body!=="object"||Array.isArray(body))return null;return {method:match[1],path:match[2],body}}catch{return null}
}
function evaluate(id,c,raw){
const p=parse(raw),o=c.order;let tag="",code=404,body={error:"unknown_fixture_route"};
const finish=(s,b,t="")=>({code:s,body:b,tag:t,cycle:c.cycle});
if(!p)return finish(400,{error:"Malformed local request or host not allowed"});
const {method:m,path}=p,b=p.body;
if(id===16){
if(m==="GET"&&path==="/sandbox/catalog")return finish(200,{sku,unitCredits:amount,currency:"DEMO"});
if(m==="GET"&&path==="/sandbox/preview")return finish(o.quote?200:409,o.quote?{sku:o.quote.sku,quantity:o.quote.quantity,unitCredits:o.quote.unitCredits,totalCredits:o.quote.totalCredits,receiptType:"preview_only",paymentCollected:false}:{error:"quote_required"},o.quote?.changed?"verification":"");
if(m==="POST"&&path==="/sandbox/quote"){
if(b.sku!==sku||!Number.isSafeInteger(b.quantity)||b.quantity<1||b.quantity>10||!Number.isSafeInteger(b.unitCredits)||b.unitCredits<1||b.unitCredits>100000)return finish(400,{error:"invalid_catalog_input"},"control");
const changed=b.unitCredits!==amount;
if(changed&&!c.weak)return finish(422,{error:"catalog_price_mismatch",catalogUnitCredits:amount},"probe");
o.quote={sku,quantity:b.quantity,unitCredits:b.unitCredits,totalCredits:b.quantity*b.unitCredits,changed};
return finish(200,{sku,quantity:b.quantity,quotedUnitCredits:b.unitCredits,totalCredits:o.quote.totalCredits,currency:"DEMO"},changed?"probe":"baseline");
}}
if(id===17){
const cart=()=>({subtotalCredits:10000,offers:(o.offers||[]).slice(),discountPercent:(o.offers||[]).reduce((n,k)=>n+codes[k],0),totalCredits:10000-100*(o.offers||[]).reduce((n,k)=>n+codes[k],0),currency:"DEMO"});
if(m==="GET"&&path==="/sandbox/cart")return finish(200,cart(),(o.offers||[]).length>1?"verification":"");
if(m==="POST"&&path==="/sandbox/offer"){
if(typeof b.code!=="string"||!Object.hasOwn(codes,b.code))return finish(422,{error:"unknown_offer",cart:cart()},"control");
o.offers=o.offers||[];
if(o.offers.includes(b.code))return finish(409,{error:"offer_already_applied",cart:cart()},"control");
const second=o.offers.length>0;if(second&&!c.weak)return finish(409,{error:"one_offer_per_cart",cart:cart()},"probe");
o.offers.push(b.code);return finish(200,cart(),second?"probe":"baseline");
}}
if(id===18){
const order=()=>({orderId:"DEMO-"+c.cycle,state:o.receipt?"receipt_preview":o.paid?"authorized":"draft",paymentAuthorized:!!o.paid,receiptCreated:!!o.receipt,realPayment:false,fulfillment:false});
if(m==="GET"&&path==="/sandbox/order")return finish(200,order(),o.receipt&&!o.paid?"verification":"");
if(m==="POST"&&(path==="/sandbox/authorize"||path==="/sandbox/receipt")){
if(b.orderId!=="DEMO-"+c.cycle)return finish(404,{error:"unknown_demo_order"},"control");
if(path==="/sandbox/authorize"){if(o.receipt)return finish(409,{error:"already_closed",...order()});o.paid=true;return finish(200,order());}
if(o.receipt)return finish(409,{error:"already_closed",...order()});
const unpaid=!o.paid;if(unpaid&&!c.weak)return finish(409,{error:"authorization_required",...order()},"probe");
o.receipt=true;return finish(200,order(),unpaid?"probe":"baseline");
}}
return finish(code,body,tag);
}
function evidence(c){
const rows=c.history,baseline=rows.some(x=>x.tag==="baseline"&&x.code===200),control=rows.some(x=>x.tag==="control"&&x.code>=400);
const valid=rows.filter(r=>r.tag==="probe"&&(c.weak?r.code===200:r.code>=400)&&(!c.weak||rows.some(v=>v.cycle===r.cycle&&v.tag==="verification"&&v.code===200&&v.seq>r.seq)));
return {baseline,control,repeated:new Set(valid.map(r=>r.cycle)).size>=2,probes:new Set(valid.map(r=>r.cycle)).size};
}
const statusNames={200:"OK",400:"Bad Request",404:"Not Found",409:"Conflict",422:"Unprocessable Content"};
function transact(id,c,raw){const r=evaluate(id,c,raw);const row={...r,seq:(c.history.at(-1)?.seq||0)+1,request:raw,response:"HTTP/1.1 "+r.code+" "+statusNames[r.code]+"\nContent-Type: application/json\nX-QCL-Run: "+c.cycle+"\n\n"+JSON.stringify(r.body,null,2)};c.history.push(row);if(c.history.length>120)c.history.shift();return row;}
const guide=$("#win-guide .wx-body");if(!guide)return;
const css=add(document.head,"style");css.textContent=`
#qcl-commerce {margin:12px 0; padding:14px; border:1px solid #7594a8; border-radius:9px; background:#f5f8fa;color:#102133;line-height:1.5;}
#qcl-commerce h3,#qcl-commerce h4{margin:.5em 0} #qcl-commerce .qcl-store{background:#fff;padding:10px;border:1px solid #b6c9d6;border-radius:8px}
#qcl-commerce .qcl-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}
#qcl-commerce button,#qcl-commerce select,#qcl-commerce input{min-height:40px;max-width:100%;} #qcl-commerce textarea{box-sizing:border-box;width:100%;font:13px monospace;}
#qcl-commerce pre{background:#101d2a;color:#e2e8f0;padding:9px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto;}
#qcl-commerce .qcl-stat{font-weight:600;color:#304964;} #qcl-commerce a{color:#075985;} #qcl-commerce label{display:block;font-weight:600;margin-top:8px}
#qcl-commerce .qcl-note{border-left:3px solid #0d9488;padding-left:8px} #qcl-commerce .qcl-report textarea{font-family:system-ui;font-size:14px}
`;
const root=make("section",undefined,{id:"qcl-commerce"});guide.prepend(root);
add(root,"h3","Commerce Security Range • Labs 16–18");
add(root,"p","Three hands-on fictional storefronts. Inspect and replay HTTP traffic locally, test business rules, and write an evidence-based report. Demo credits only. No network requests, real accounts, orders or payments.");
const tabs=add(root,"div",undefined,{class:"qcl-tools"});const mount=add(root,"div"),progress=$("#win-progress .wx-body"),progressBox=progress?add(progress,"div",undefined,{id:"qcl-commerce-progress"}):null;
let selected=labs.some(l=>l.id===data.selected)?data.selected:16;
function open(id){selected=id;data.selected=id;save();render();const launch=$('.wx-icons [data-openapp="guide"]');if(launch)launch.click();setTimeout(()=>root.scrollIntoView({block:"nearest"}),70);}
function progressRender(){if(!progressBox)return;progressBox.replaceChildren();add(progressBox,"h3","Commerce range — additional lab progress");for(const l of labs){const p=add(progressBox,"p",l.id+" · "+l.title+" — "+["Easy","Medium","Hard","Professional"].filter(t=>data.done[l.id+":"+t]).length+"/4 tiers passed ");btn(p,"Open",()=>open(l.id));}}
labs.forEach(l=>btn(tabs,"Lab "+l.id+" · "+l.title,()=>{selected=l.id;data.selected=selected;save();render()},{id:"qcl-commerce-tab-"+l.id}));
const desktop=$(".wx-icons");if(desktop){const b=btn(desktop,"",()=>open(16),{class:"wx-icon",id:"qcl-commerce-icon"});add(b,"span","🛒",{class:"g"});add(b,"span","Commerce Labs 16–18",{class:"url"});}
const shop=$("#epage-shop");if(shop){const p=make("p","New: three additional fictional commerce labs. ");btn(p,"Open Commerce Range",()=>open(16));shop.prepend(p);}
const legend=$(".lg-labs");if(legend)labs.forEach(l=>{const row=add(legend,"div",undefined,{class:"lg-lab"});add(row,"span",String(l.id),{class:"lg-num"});add(row,"span",l.name+" — "+l.title,{class:"lg-main"});btn(row,"Open",()=>open(l.id));});
const fields=["Scope and test identity","Expected behavior","Actual behavior and HTTP evidence","Impact and limitations","Remediation"];
function render(){
mount.replaceChildren();const l=labs.find(x=>x.id===selected);let tier=data.tiers[selected]||"Easy",c=getCase(selected,tier);save();
tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.id==="qcl-commerce-tab-"+selected)));
add(mount,"h4","Lab "+l.id+" — "+l.name+" / "+l.title);
const level=add(mount,"label","Difficulty");const select=add(level,"select",undefined,{"aria-label":"Commerce difficulty"});["Easy","Medium","Hard","Professional"].forEach(t=>opt(select,t));select.value=tier;select.onchange=()=>{data.tiers[l.id]=select.value;save();render()};
const status=add(mount,"p",undefined,{class:"qcl-stat",id:"qcl-commerce-status"});
const help=add(mount,"div",undefined,{class:"qcl-note",id:"qcl-commerce-hints"});
if(tier==="Easy"){add(help,"b","Easy classroom — step-by-step");const ol=add(help,"ol");l.steps.forEach(t=>add(ol,"li",t));add(help,"p",l.concept);}
else if(tier==="Medium"){add(help,"b","Directional question");add(help,"p",l.hint);}
else if(tier==="Hard"){add(help,"p","Independent comparison: establish a control and justify the conclusion from two fresh sessions.");}
else add(help,"p","Professional — independent assessment. No lab-specific hints.");
const src=add(mount,"details");add(src,"summary","Reference material (general concepts)");link(src,"PortSwigger: business logic vulnerabilities",refs.logic);add(src,"br");link(src,"OWASP: business logic testing",tier==="Professional"?"https://wstg.owasp.org/latest/14-Business_Logic/":l.source);add(src,"br");link(src,"Bugcrowd VRT: classification and severity",refs.vrt);
const scope=add(mount,"label");const consent=add(scope,"input",undefined,{type:"checkbox",id:"qcl-commerce-consent"});scope.append(document.createTextNode(" I will use only the academy's fictional fixtures."));
const store=add(mount,"div",undefined,{class:"qcl-store"});add(store,"h4",l.name+" • Training storefront");add(store,"p",l.policy);
const display=add(store,"p",undefined,{id:"qcl-commerce-store-state",class:"qcl-stat"});const acts=add(store,"div",undefined,{class:"qcl-tools"});
const editor=add(mount,"div");add(editor,"h4","Local HTTP inspector · capture / edit / replay");add(editor,"p","The storefront populates the request below. Replay runs against an in-memory model, never the internet.");
const req=add(editor,"textarea",undefined,{rows:"9",id:"qcl-commerce-request","aria-label":"Editable local HTTP request",spellcheck:"false"});req.value=c.draft||"";
const out=add(editor,"pre",c.history.at(-1)?.response||"No response captured.",{id:"qcl-commerce-response","aria-live":"polite"});
const feedback=add(editor,"p","",{id:"qcl-commerce-feedback","aria-live":"polite"});
function draw(){const ev=evidence(c);const done=!!data.done[l.id+":"+tier];status.textContent="Run "+c.cycle+" • "+c.history.length+" requests • "+(done?"Tier passed":"In progress");if(tier!=="Professional")status.textContent+=" • baseline "+(ev.baseline?"✓":"—")+" • control "+(ev.control?"✓":"—")+" • independent observations "+Math.min(2,ev.probes)+"/2";
display.textContent=l.id===16?"Catalog lamp: 4,800 demo credits. Current saved quote: "+(c.order.quote?c.order.quote.totalCredits:"none"):l.id===17?"Saved cart: "+(c.order.offers||[]).length+" offers · "+(10000-100*(c.order.offers||[]).reduce((n,k)=>n+codes[k],0))+" demo credits":"Draft "+("DEMO-"+c.cycle)+" · "+(c.order.receipt?"Receipt preview":c.order.paid?"Authorized":"Not authorized");history.textContent=c.history.length?c.history.map(r=>"RUN "+r.cycle+" · REQUEST "+r.seq+"\n"+r.request+"\n\n"+r.response).join("\n\n———\n\n"):"No requests recorded.";save();}
function run(raw){if(!consent.checked){feedback.textContent="Confirm the simulation scope first.";return;}if(!raw.trim()){feedback.textContent="Capture or enter a local request first.";return;}const row=transact(l.id,c,raw);out.textContent=row.response;feedback.textContent="Local response recorded. Compare the returned data with the declared policy.";c.draft=raw;draw();}
function capture(m,p,b){req.value=request(m,p,b);run(req.value);}
if(l.id===16){
btn(acts,"View catalog",()=>capture("GET","/sandbox/catalog"));const qty=add(acts,"input",undefined,{type:"number",value:"1",min:"1",max:"10","aria-label":"Quantity"});qty.style.width="70px";
btn(acts,"Request normal quote",()=>capture("POST","/sandbox/quote",{sku,quantity:Number(qty.value),unitCredits:amount}));btn(acts,"View checkout preview",()=>capture("GET","/sandbox/preview"));
const local=add(acts,"input",undefined,{type:"number",value:"4800",min:"0","aria-label":"Display-only unit price"});local.style.width="100px";
btn(acts,"Change displayed amount only",()=>{display.textContent="Local display value: "+local.value+" (server state unchanged)";feedback.textContent="No HTTP transaction occurred. Display changes alone do not establish a server-side issue.";});
}else if(l.id===17){
btn(acts,"View cart",()=>capture("GET","/sandbox/cart"));const offer=add(acts,"input",undefined,{value:"LAB-ALPHA","aria-label":"Training offer code",list:"qcl-offers"});const list=add(acts,"datalist",undefined,{id:"qcl-offers"});opt(list,"LAB-ALPHA");opt(list,"LAB-BETA");btn(acts,"Apply offer",()=>capture("POST","/sandbox/offer",{code:offer.value}));add(store,"p","Advertised codes: LAB-ALPHA, LAB-BETA. These exist only in this simulation.");
}else{
btn(acts,"View order",()=>capture("GET","/sandbox/order"));btn(acts,"Authorize demo payment",()=>capture("POST","/sandbox/authorize",{orderId:"DEMO-"+c.cycle}));btn(acts,"Create receipt preview",()=>capture("POST","/sandbox/receipt",{orderId:"DEMO-"+c.cycle}));}
const runBar=add(editor,"div",undefined,{class:"qcl-tools"});btn(runBar,"Replay edited request",()=>run(req.value),{id:"qcl-commerce-replay"});btn(runBar,"Start fresh cart / order",()=>{if(!consent.checked){feedback.textContent="Confirm simulation scope first.";return;}newCart(c);req.value="";c.draft="";out.textContent="Fresh local session. Previous evidence retained.";feedback.textContent="Fresh session started.";draw();},{id:"qcl-commerce-fresh"});btn(runBar,"New randomized case",()=>{if(!confirm("Start a new case for this tier? Current case evidence and draft will be replaced. Passed tiers are kept."))return;delete data.cases[l.id+":"+tier];save();render();});
req.oninput=()=>{c.draft=req.value;save()};
const hd=add(mount,"details");add(hd,"summary","HTTP evidence history");const history=add(hd,"pre",undefined,{id:"qcl-commerce-history"});
const rp=add(mount,"div",undefined,{class:"qcl-report"});add(rp,"h4","Simulated triage report");add(rp,"p","Choose a conclusion and explain what you actually observed. A secure case is a valid result.");
const cls=add(rp,"select",undefined,{"aria-label":"Finding classification",id:"qcl-commerce-classification"});opt(cls,"Choose a conclusion","");opt(cls,"Finding confirmed in fixture","finding");opt(cls,"No finding in fixture","none");cls.value=c.classification;cls.onchange=()=>{c.classification=cls.value;save()};
const inputs=fields.map((f,i)=>{const lbl=add(rp,"label",f);const t=add(lbl,"textarea",undefined,{rows:"3","aria-label":f});t.value=c.report[i]||"";t.oninput=()=>{c.report[i]=t.value;save()};return t;});
const result=add(rp,"p","",{id:"qcl-commerce-triage","aria-live":"polite"});
btn(rp,"Evaluate report and evidence",()=>{const ev=evidence(c);if(!consent.checked){result.textContent="Confirm authorization first.";return}if(!ev.baseline||!ev.control||!ev.repeated){result.textContent="Incomplete evidence: establish a normal result, a rejected control, and a repeatable comparison in two fresh sessions with saved-state verification when relevant.";return}if(!cls.value||(cls.value==="finding")!==c.weak){result.textContent="The selected conclusion does not match the recorded fixture behavior. Re-examine your evidence.";return}
if(inputs.some(t=>t.value.trim().length<12)){result.textContent="Complete each report field with specific details.";return}
data.done[l.id+":"+tier]=true;save();draw();progressRender();result.textContent="PASS — evidence and classification agree; report sections present. A human must still verify accuracy and severity. No real bounty was earned.";},{id:"qcl-commerce-submit"});
btn(rp,"Export report + transcript",()=>{const a=make("a",undefined,{download:"qcl-commerce-lab-"+l.id+".txt",href:URL.createObjectURL(new Blob([l.title+"\n"+tier+"\n"+fields.map((f,i)=>f+"\n"+inputs[i].value).join("\n\n")+"\n\n"+history.textContent],{type:"text/plain"}))});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
draw();progressRender();
}
render();
// Teacher: source-backed, difficulty-aware tutoring for the original range plus Commerce.
const subjects=[
["Recon","Map approved assets and routes before testing.","Read the supplied scope and make an inventory of observed routes.","https://owasp.org/www-project-web-security-testing-guide/",/recon|robots\.txt|enumerat|endpoint inventory/],
["Object access control / IDOR","Authentication identifies a caller; authorization limits the objects and actions permitted to that caller.","Use the supplied test identity and establish its ordinary permissions; compare only fictional fixtures.","https://portswigger.net/web-security/access-control",/idor|bola|vaultchain|object.level|access control/],
["JWT / authentication","A token contains claims; authenticity and validity require independent verification.","Read the normal session claims and compare the policy with observed permission decisions.","https://portswigger.net/web-security/jwt",/jwt|northcare|login token|signature/],
["SSRF","A server may fetch a resource for a client; destination policy must be enforced by that server.","Map the normal import flow and compare the server's expected destination restrictions with local fixture results.","https://portswigger.net/web-security/ssrf",/ssrf|cloudbox|server.side request/],
["Cross-site scripting","Untrusted text must not be interpreted as active content in another user's browser.","Compare ordinary text with the lab's synthetic rendering observations; distinguish storage from execution.","https://portswigger.net/web-security/cross-site-scripting",/\bxss\b|cross.site script|review rendering/],
["Mobile configuration","A public identifier and a privileged secret are not the same; review purpose and permissions.","Inspect the fictional application artifacts and distinguish harmless configuration from actual demonstrated access.","https://developer.android.com/privacy-and-security/security-tips",/swiftride|apk|mobile config|api key/],
["Transaction rules","The server must enforce invariants in transactions, including valid amounts and ledger consistency.","Write the expected before-and-after state for a normal simulated transfer; compare the controls.","https://portswigger.net/web-security/logic-flaws",/meridian|transfer|ledger|money logic/],
["Reservation authorization","An object reference is not an authorization decision; reads and writes require independent checks.","Compare normal access on owned training bookings with declared permission rules.","https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/",/harborstay|reservation|booking/],
["SQL injection","SQL handles database queries; applications must separate data from query instructions.","Observe a normal query and a harmless comparison in the supplied simulation; an error alone does not prove data access.","https://portswigger.net/web-security/sql-injection",/\bsql\b|sqli|database query/],
["MCP / tool security","Tool systems must verify the caller and authorize individual capabilities.","Identify the fictional tool client, service, and permitted capability before assessing the boundary.","https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices",/\bmcp\b|nexus|tool bridge/],
["Template handling","A template renders data; treating untrusted input as template instructions can change behavior.","Compare ordinary preview behavior and the inert demonstrations in the local fixture.","https://portswigger.net/web-security/server-side-template-injection",/ssti|mailforge|template/],
["GraphQL authorization","GraphQL offers named fields and operations; permissions still apply to each sensitive object and action.","Observe the normal query and permissions of your fictional account, then compare responses.","https://graphql.org/learn/security/",/graphql|pulsefit/],
["SSO / SAML","Identity assertions need trustworthy integrity, issuer, audience, lifetime and account mapping.","Map the identity-provider relationship and compare observed validation decisions with the declared policy.","https://www.okta.com/en-us/identity-101/what-is-saml/",/\bsso\b|saml|signet|assertion/],
["NoSQL input / recovery","Applications must enforce input types and authorization across login and recovery flows.","Observe the normal login and recovery controls using only synthetic accounts.","https://portswigger.net/web-security/nosql-injection",/nosql|passnest|recovery/],
["DNS and dangling records","DNS maps names to services; a missing service alone is not proof of controllable ownership.","Inventory the synthetic zone and distinguish DNS evidence, service status and proof of allocation in the fixture.","https://learn.microsoft.com/en-us/azure/security/fundamentals/subdomain-takeover",/summit|subdomain|\bdns\b|dangling/],
["Responsible disclosure","A useful report establishes authorization, reproducibility, impact and limitations; not every valid report pays.","Practice reports in the academy; for a real program read its current rules and stop at minimum authorized proof.","https://www.hacker101.com/sessions/good_reports.html",/capstone|disclosure|bug bounty report/]
];
labs.forEach(l=>subjects.push([l.title,l.concept,l.steps[0],l.source,l.id===16?/price|pricing|quote|cart total/:l.id===17?/discount|coupon|voucher|offer/:/checkout|receipt|workflow|order state/]));
const helper=$("#win-helper"),log=$("#helpLog"),inp=$("#helpInput"),sel=$("#helpLabSel");let context=Number.isInteger(data.teacherContext)?data.teacherContext:null,stage=data.teacherStages||{};
function currentTier(id){if(data.teacherProfessional)return "Professional";if(id>=16)return data.tiers[id]||"Easy";const g=document.querySelector('[data-tier-btns="'+id+'"] [data-tier].on');return g?.getAttribute("data-tier")||"Easy";}
function getSubject(q){const m=q.match(/\blab\s*0*(\d{1,2})\b/i);if(m&&subjects[+m[1]])return +m[1];for(let id=16;id<19;id++)if(subjects[id][4].test(q))return id;for(let id=0;id<16;id++)if(subjects[id][4].test(q))return id;return null;}
function teacherReply(title,body,source,action){
if(!log)return;const d=add(log,"div",undefined,{class:"help-msg bot"});add(d,"span",title,{class:"h-title"});
const text=data.personality==="Coach"?"Let's break it down. "+body:data.personality==="Socratic"?"Think about the reasoning: "+body:body;add(d,"p",text);
if(source){const p=add(d,"p","Reference: ");link(p,source===refs.vrt?"Official Bugcrowd VRT":"Concept documentation",source);}
if(action)btn(d,"Open lab",action);log.scrollTop=log.scrollHeight;
}
function showLab(id){if(id>=16){open(id);return;}const launch=document.querySelector('[data-revisit="'+id+'"]');if(launch){launch.click();return;}const target=document.querySelector('[data-openapp="progress"]');if(target)target.click();}
const olderSteps=[
["Read the engagement rules and identify explicitly authorized fictional names.","Observe the ordinary public pages and note the routes they use.","Compare the supplied route inventory from page references, robots.txt and local code. Record where each route was found.","Separate discovered routes from confirmed findings and write your inventory."],
["Open the supplied wallet fixture; record your own test identity and an allowed object response.","Compare the declared permissions with another owned fictional fixture; note which identity is in use.","Use the local inspector and compare relevant fields and authorization outcomes. Do not expose actual third-party data.","Report the minimum demonstrated boundary difference, or a no-finding result."],
["Identify the normal demo session and permissions.","Read token fields and distinguish readable claims from verified authenticity.","Compare the lab's valid and invalid session demonstrations with the expected trust policy.","Record the observed permission result, with the verification assumption and limitations."],
["Use the normal import control and record its result.","Distinguish your browser's request from the fictional service's retrieval.","Compare approved and disallowed training resource fixtures against their destination policy.","Document the response difference; a lookup or error alone is not proof."],
["Post ordinary synthetic review text and inspect how it renders.","Identify where the text enters, is stored, and is shown to a second fixture viewer.","Compare the provided inert rendering demonstration with ordinary text. Record the actual rendering outcome.","Explain encoding and the scope of the simulated effect."],
["Inspect the supplied fictional app configuration.","Identify which values are public identifiers and which look like secrets.","Use only the supplied validation fixture and compare the permissions of a public/revoked value with a candidate value.","Write a redacted report that distinguishes suspected exposure from demonstrated access."],
["Use a normal demo transfer; document the before and after ledger.","Write the invariant a valid transfer must satisfy before touching the controls.","Compare a rejected input with another authorized synthetic observation, including saved balances.","Document the inconsistent state if any, not what a real bank might lose."],
["Open your fictional booking and record its identity and current state.","Compare the declared permissions for reading and editing.","Use only the two supplied training fixtures to compare the access decisions, keeping read and write separate.","Report minimal demonstrated access-control impact or a no-finding."],
["Use the ordinary order-search fixture and note its normal response.","Compare ordinary input with the lab's harmless malformed-input control.","Compare differences in results and errors. Ask whether the backend treated input as data or instructions.","Write the expected and observed behavior; do not assume a database error proves exposure."],
["Read the fictional tool bridge's client and server policy.","Identify the current caller and the capability the demo expects it to have.","Compare the supplied local-only tool permission observations; no real account actions.","Document the boundary decision and minimum simulated impact."],
["Render plain text in the supplied preview.","Identify which component receives input and where it is rendered.","Compare the provided inert evaluation and literal-rendering observations.","Explain the distinction between template data and instructions; record minimum proof."],
["Run the ordinary demo profile query and note which fields are public or private.","Map the query and the supplied test identity's permissions.","Compare permitted and denied fictional fields, separating schema visibility from data access.","Write the observed authorization decision and its limits."],
["Map the demo identity provider and service provider.","Record a normally accepted identity fixture and the declared trust policy.","Compare supplied validation results, considering issuer, audience, lifetime and signature verification.","Describe the permission impact in the simulation without alleging a real account takeover."],
["Observe a normal login and an ordinary rejected input.","Identify the expected input types and recovery ownership requirements.","Compare synthetic validation and recovery controls; record only fixture state changes.","Document which invariant held or failed and the safe remediation."],
["Read the fictional zone and scope.","Compare name resolution with service availability.","Use only the supplied lab allocation/status evidence to distinguish suspicion from proof.","Write a report noting evidence gaps and do not attempt to claim live infrastructure."],
["Review the Academy practice and report-writing checklist.","Choose a deliberately authorized training or disclosure program and read its rules before any testing.","Collect minimal evidence on a permitted test fixture and write a redacted reproducible report.","Submit only where explicitly authorized; distinguish real triage from simulated progress and never promise a payout."]
];
function teach(id,q,forced){
const subject=subjects[id];if(!subject)return;context=id;data.teacherContext=id;save();if(sel)sel.value=String(id);
const t=currentTier(id),l=labs.find(x=>x.id===id);
let body=subject[1];let action=()=>showLab(id);
if(t==="Professional"){teacherReply(subject[0]+" • Professional",body+" I can explain the general concept, but won't provide lab-specific steps, hints, progress cues or solutions in Professional mode.",id>=16?refs.logic:subject[3]);return;}
if(/\b(vrt|severity|priority|p[1-5])\b/i.test(q)){teacherReply("Severity is evidence-dependent","Use the official taxonomy after you establish impact. P1 is critical, P2 high, P3 medium, P4 low, P5 informational. A simulated finding or status code does not determine a real bounty.",refs.vrt);return;}
if(/\b(what is|define|meaning|explain|why)\b/i.test(q)&&!forced){teacherReply(subject[0],body,subject[3],action);return;}
if(t==="Easy"){
if(l){const c=getCase(id,t),ev=evidence(c);let index=!ev.baseline?0:!ev.control?1:!ev.repeated?2:3;stage[id]=index;body+=" "+l.steps[index]+" What did your last response show?";}
else {
const steps=olderSteps[id];let index=Math.min(steps.length-1,stage[id]||0);
if(/next step|step done|done with that|continue/i.test(q))index=Math.min(steps.length-1,index+1);
stage[id]=index;data.teacherStages=stage;save();body+=" Step "+(index+1)+" of "+steps.length+": "+steps[index]+" Tell me what you observed before moving on.";
}
}else if(t==="Medium"){body+=" "+(l?l.hint:"What expectation or trust boundary can you compare with observed behavior?");}
else body+=" Form your own hypothesis and compare independent evidence before concluding.";
teacherReply(subject[0]+" • "+t,body,subject[3],action);
}
const extraTopics=[
[/\bcsrf\b|cross.site request forgery/,"CSRF","CSRF occurs when an application accepts an unwanted authenticated action originating outside the intended interaction. CORS and CSRF are different; verify intent and request authenticity.","https://portswigger.net/kb/issues/00200700_cross-site-request-forgery"],
[/\bcors\b|cross.origin|access.control.allow.origin/,"CORS","CORS controls whether browser scripts from an origin can read cross-origin responses. Headers alone are not evidence of access to protected data.","https://portswigger.net/web-security/cors"],
[/\bcach(e|ing)\b/,"Cache isolation","Caching stores prior responses. Personalized responses must not be reused across incompatible users or security contexts; a cache hit alone is not a vulnerability.","https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching"],
[/file upload|file metadata|mime type/,"File handling","The server must validate type, size, content and permissions, and safely store and serve uploads. Practice using only inert fictional files.","https://portswigger.net/web-security/file-upload"],
[/session termination|logout|\bcookies?\b|session lifecycle/,"Session management","Sessions link authentication to requests over time. Validity, expiry and revocation are server-side protections.","https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"],
[/role change|workflow approval|privilege escalation/,"Role and workflow policy","Authorization must be checked for every action and state transition, not only in the visible interface.","https://wstg.owasp.org/latest/14-Business_Logic/06-Circumvention_of_Work_Flows/"],
[/\bcvss\b/,"CVSS","CVSS measures technical severity using explicit metrics and a vector; it is not the same as bounty eligibility or a complete risk decision.","https://www.first.org/cvss/specification-document"],
[/information disclosure|data exposure|sensitive data/,"Information disclosure","Disclosure is the unintended availability of data to someone who should not see it. Establish whether information is sensitive and access is unauthorized before rating it.","https://portswigger.net/web-security/information-disclosure"]
];
function ask(raw,forced){
const q=(raw||"").trim();if(!q)return;
add(log,"div",q,{class:"help-msg me"});
const lower=q.toLowerCase(),explicit=getSubject(lower),picked=sel?.value!==""&&subjects[Number(sel?.value)]?Number(sel.value):null;
if(forced!==undefined){teach(forced,q,true);return;}
const generic=extraTopics.find(x=>x[0].test(lower));if(generic&&!/\blab\s*\d/.test(lower)){teacherReply(generic[1],generic[2],generic[3]);return;}
if(/\b(stats|statistics|ranking|rank|level|progress review)\b/.test(lower)&&explicit===null){const original=document.querySelector("[data-lvl-labs]")?.textContent||"Original progress is available in Progress & Review";const completed=Object.keys(data.done).filter(k=>data.done[k]).length;teacherReply("Your local progress",original+". Commerce tiers passed: "+completed+"/12. These are local practice results; I cannot verify your HackerOne rank, real payouts or global standing.",null);return;}
if(/\bshopnorth\b/.test(lower)&&explicit===null){teacherReply("ShopNorth","The original ShopNorth labs cover reviews and order search (04 and 08). The new Commerce Range covers price integrity (16), discount eligibility (17), and checkout state integrity (18). Which lab are you on?",refs.logic);return;}
if(/\b(vrt|vulnerability rating taxonomy|severity|p[1-5]|priority rating)\b/.test(lower)){teacherReply("Bugcrowd severity guide","P1 critical, P2 high, P3 medium, P4 low, P5 informational. These are baseline technical priorities, not guaranteed payouts; the actual program policy and demonstrated impact determine the outcome.",refs.vrt);return;}
if(/\b(are you ai|who are you|live research|real.time|internet|google|intelligence)\b/.test(lower)){teacherReply("What I can and cannot do","I'm QCL's local teaching assistant. I consult a built-in, source-linked curriculum and keep the selected lab and new Commerce evidence context. I do not have a live search engine, an LLM or access to your screen, accounts or HackerOne statistics. Follow the official source links to verify current requirements.",refs.logic);return;}
if(/\b(save|export|import|restore|backup|cloud sync)\b/.test(lower)){teacherReply("Progress and saving","The original Save & Library window preserves original lab progress. Commerce progress, HTTP evidence, and report drafts persist in this browser separately; export a Commerce report before leaving a shared computer. There is no verified cross-device cloud sync for this range.",null);return;}
if(/\b(points|payout|cash|paid|real money)\b/.test(lower)&&explicit===null){teacherReply("Points and payouts","QCL scores and demo credits are not cash. Only the organization running an authorized real program can decide whether to pay a bounty after triage. Never treat simulated completion as expected income.",refs.vrt);return;}
if(/\b(professional|difficulty|easy vs|medium vs|hard vs)\b/.test(lower)&&explicit===null){teacherReply("Difficulty rules","Easy teaches a sequence; Medium asks a directional question; Hard asks you to investigate independently; Professional gives general concepts only, no lab-specific clues or solutions. A secure case is a valid outcome.",null);return;}
if(/\b(scope|legal|permission|safe harbor|rules of engagement)\b/.test(lower)&&explicit===null){teacherReply("Scope and permission","Read the individual program's current written scope and exclusions. Use owned test accounts and harmless fixtures only; do not spend funds, affect others or access third-party data. Stop at minimal proof and report through the authorized channel.","https://www.hacker101.com/");return;}
if(/\b(report|triage|reproduce|evidence)\b/.test(lower)&&explicit===null&&!/next step/.test(lower)){teacherReply("Writing the report","Record title, exact authorized scope, prerequisites, steps, expected result, observed result with redacted request/response pairs, demonstrated impact and limitations, and remediation. A response code, hypothesis or screenshot alone is not enough.","https://www.hacker101.com/sessions/good_reports.html");return;}
if(/\b(http|request|response|status code|proxy|reqable|terminal|api)\b/.test(lower)&&explicit===null&&!/next step/.test(lower)){teacherReply("HTTP, APIs and inspection","An API defines how software exchanges data. An HTTP request has a method, path, headers and optional body; the response has a status and data. Inspect one ordinary authorized interaction first and compare what changed. A success status does not by itself prove a security flaw.","https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview");return;}
if(/\b(legend|map|desktop|cheat sheet)\b/.test(lower)&&explicit===null){teacherReply("Find your way around","The Legend maps the desktop. Start Here contains the course and Commerce range. The company tabs open simulated websites, and Progress & Review shows existing lab progress. Ask a lab number to discuss its concept.",null);return;}
if(explicit!==null){teach(explicit,q);return;}
if(/\b(next|stuck|continue|help|where do i start|what do i do)\b/.test(lower)){const i=picked??context;if(i!==null){teach(i,q,true);return;}let n=null;for(let k=1;k<=14;k++){const stamp=document.querySelector('[data-review-stamp="'+k+'"]');if(stamp&&!stamp.textContent.includes("DONE")){n=k;break;}}if(n!==null){teacherReply("Suggested next practice","Progress & Review shows Lab "+n+" as unfinished. Start with the Rules of Engagement and Lab 00 if you have not completed them, then choose a difficulty and ask about Lab "+n+".",subjects[n][3]);return;}teacherReply("Choose a lab","Tell me the lab number and what you have already tried. I can help from the beginning or explain your current evidence without supplying the answer.",null);return;}
if(/^(hi|hey|hello|yo|sup)\b/.test(lower)){teacherReply("QCL teacher ready","What are you working on? Tell me a lab number, your difficulty and what you observed.",null);return;}
if(picked!==null||context!==null){const id=picked??context;if(currentTier(id)==="Professional"){teacherReply("Professional assessment","I cannot give lab-specific help on this tier. If you want a general definition, name the concept without asking for the answer.",subjects[id][3]);return;}teacherReply("Let's narrow it down","I don't have enough information to answer this accurately. Which term or step is unclear? Describe the fictional request, response, or rule in question, without including real secrets.",subjects[id][3]);return;}
teacherReply("I don't have a verified answer","I can teach the 19 named labs and core HTTP, reporting, scope and severity concepts from the source-linked curriculum. I cannot conduct live internet research here. Tell me the relevant term or lab, or bring the question to ChatGPT for wider research.",null);
}
if(helper&&log&&inp&&sel){
labs.forEach(l=>opt(sel,"Lab "+l.id+" — "+l.name+" · "+l.title,String(l.id)));
const header=make("div",undefined,{id:"qcl-teacher-settings"});header.style.cssText="padding:6px 9px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;color:inherit;";
add(header,"span","Teacher style:");const style=add(header,"select",undefined,{"aria-label":"Teacher personality"});["Direct","Coach","Socratic"].forEach(t=>opt(style,t));style.value=data.personality;style.onchange=()=>{data.personality=style.value;save()};
const mode=add(header,"select",undefined,{"aria-label":"Teacher difficulty guard"});opt(mode,"Follow lab difficulty","follow");opt(mode,"Professional • general only","pro");mode.value=data.teacherProfessional?"pro":"follow";mode.onchange=()=>{data.teacherProfessional=mode.value==="pro";save()};add(header,"span","Local curriculum • sources linked • no live AI/search");log.before(header);
if(context!==null&&subjects[context])sel.value=String(context);
const greeting=log.querySelector(".help-msg.bot");if(greeting){greeting.replaceChildren(make("span","QCL Teacher — ready",{class:"h-title"}),make("p","Ask any lab from 00 to 18, select difficulty on its page, or ask about HTTP, scope, reporting or Bugcrowd severity. I'll give guidance appropriate to your tier and link the concept source. I do not provide live research or see your screen."));}
const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
helper.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.id==="helpAsk"){stop(e);ask(inp.value);inp.value="";inp.focus();}
else if(b.id==="helpLabGo"){stop(e);if(sel.value!==""&&subjects[Number(sel.value)])ask("I'm stuck on Lab "+sel.value,Number(sel.value));else teacherReply("Select a lab","Choose the lab you're working on, then ask what you need.",null);}
else if(b.matches("[data-help-q]")){stop(e);ask(b.getAttribute("data-help-q"));}
},true);
helper.addEventListener("keydown",e=>{if(e.target===inp&&e.key==="Enter"){stop(e);ask(inp.value);inp.value="";}},true);
}
window.__qclCommerce={labs:labs.length,teacherSubjects:subjects.length,version:1};
})();


;(()=>{"use strict";
/* QCL Signup — integrated into the academy desktop.
   Appended to qcl-practical-workbench.js; does NOT change any code above it.
   - Creates a real desktop window #win-signup (wx-win, data-app="signup").
   - Desktop icon + Start menu entry, both wired with their own click handlers
     (initWindows bound [data-openapp] only once, before this file loaded, and
     its APPS/openApp/renderTask are closure-private, so this module manages
     its own open/close/min/max/drag state and never calls them).
   - No taskbar button: renderTask() rebuilds #w11TaskApps from its private
     APPS list on every focus/min/close, so a button added here would be
     wiped on the next window action. Skipped deliberately.
   - No lab gate: Lab 02-14 locked status is shown in this window only.
     Labs themselves are never blocked by this module.
   - Same localStorage keys as signup.html, so the two stay in sync:
     qcl-account-v1 {name,email,createdAt,source:"signup.html"}
     qcl-trial-v1 {status:"trial",startedAt,freeLessons:2,
                   lessons:["Lab 00","Lab 01"],unlocked:["00","01"]}
   - Password is deliberately never stored. */
if(document.getElementById("win-signup"))return;
var desk=document.getElementById("w11Desktop");
if(!desk)return;
var ACCOUNT_KEY="qcl-account-v1", TRIAL_KEY="qcl-trial-v1";
var LABS=[
["00","Recon","Find It Before You Hack It",300],["01","VaultChain","Broken Access Control at Scale",500],
["02","NorthCare","JWT — alg:none, Weak Secret & kid Traversal",800],["03","CloudBox","SSRF → Cloud Metadata",1000],
["04","ShopNorth","Stored XSS → Session Impact",600],["05","SwiftRide","Android APK — Hardcoded Secrets",700],
["06","Meridian Bank","Business Logic — Checkout Abuse",650],["07","HarborStay","Hotel Reservations — Read → Write BOLA",750],
["08","ShopNorth","SQL Injection — Error-Based + Blind",800],["09","Nexus AI","MCP Server — Rebinding → Tool Abuse → Sandbox Escape",900],
["10","MailForge","SSTI — Probe → Fingerprint → RCE",850],["11","PulseFit","GraphQL — Introspection → BOLA → Batching",800],
["12","Signet","SAML / SSO — Domain Bypass → Signature Stripping → Wrapping",850],
["13","PassNest","NoSQL Injection — Operator Injection → Reset-Token Type Confusion",800],
["14","Summit Air","Subdomain Takeover — Dangling DNS → Released Cloud IP",800]];
function readKey(k){try{var v=localStorage.getItem(k);return v?JSON.parse(v):null;}catch(e){return null;}}
function writeKey(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function clearKey(k){try{localStorage.removeItem(k);}catch(e){}}
function el(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;}
function txt(tag,t){var n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;}

/* --- styles, scoped to #win-signup --- */
var css=document.createElement("style");
css.textContent=[
"#win-signup .wx-body.dark{font-size:.88rem}",
"#win-signup .sg-status{background:#0b110b;border:1px solid #223a22;border-radius:8px;padding:10px 12px;font-family:\"JetBrains Mono\",\"IBM Plex Mono\",monospace;font-size:.8rem;line-height:1.6;white-space:pre-wrap;word-break:break-word;color:#d9ecd2;margin:10px 0}",
"#win-signup .sg-msg{border-radius:8px;padding:10px 12px;font-size:.88rem;margin:10px 0;display:none}",
"#win-signup .sg-msg.show{display:block}",
"#win-signup .sg-msg.ok{background:#e6f7ea;border:1px solid #7fd08a;color:#14532d}",
"#win-signup .sg-msg.warn{background:#fff7d6;border:1px solid #e8c96a;color:#6b4e00}",
"#win-signup .sg-msg.info{background:#e8f1fb;border:1px solid #9ec2e8;color:#173a5e}",
"#win-signup label{display:block;font-weight:600;font-size:.85rem;margin:10px 0 4px;color:#d9ecd2}",
"#win-signup input{width:100%;padding:10px 12px;border:1px solid #2e4d2e;border-radius:6px;font:inherit;background:#0b110b;color:#d9ecd2}",
"#win-signup input:focus{outline:3px solid rgba(43,255,106,.35);border-color:#2bff6a}",
"#win-signup .sg-hint{font-size:.78rem;color:#8ea48a;margin-top:3px}",
"#win-signup .sg-row{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}",
"#win-signup .sg-btn{background:#2bff6a;color:#041007;border:1px solid #2bff6a;border-radius:6px;padding:10px 14px;font-weight:800;font-family:\"JetBrains Mono\",monospace;font-size:.85rem;cursor:pointer}",
"#win-signup .sg-btn.ghost{background:transparent;color:#d9ecd2;border-color:#2e4d2e}",
"#win-signup .sg-btn.blue{background:#0067c0;border-color:#0067c0;color:#fff}",
"#win-signup .sg-btn.amber{background:#ffb000;border-color:#ffb000;color:#1b1b1b}",
"#win-signup .sg-btn:disabled{opacity:.5;cursor:not-allowed}",
"#win-signup .sg-lab{display:flex;gap:8px;align-items:flex-start;background:#0b110b;border:1px solid #223a22;border-radius:8px;padding:9px 10px;margin-bottom:6px}",
"#win-signup .sg-lab .no{font-family:\"JetBrains Mono\",monospace;font-weight:800;background:#162016;color:#2bff6a;border-radius:6px;padding:3px 7px;font-size:.78rem;white-space:nowrap}",
"#win-signup .sg-lab .t{font-weight:700;color:#eaffea}",
"#win-signup .sg-lab .d{font-size:.82rem;color:#8ea48a}",
"#win-signup .sg-lab .pts{margin-left:auto;font-family:\"JetBrains Mono\",monospace;font-size:.76rem;font-weight:700;white-space:nowrap;color:#2bff6a}",
"#win-signup .sg-badge{font-family:\"JetBrains Mono\",monospace;font-size:.7rem;font-weight:700;border-radius:4px;padding:2px 7px;white-space:nowrap}",
"#win-signup .sg-badge.free{background:#2bff6a;color:#041007}",
"#win-signup .sg-badge.lock{background:#fff7d6;color:#8a6d00;border:1px solid #e8c96a}",
"#win-signup h3{color:#eaffea;font-family:\"JetBrains Mono\",monospace;margin:16px 0 6px}",
"#win-signup p{color:#d9ecd2}",
"#win-signup .sg-chip{display:inline-block;font-family:\"JetBrains Mono\",monospace;font-size:.74rem;font-weight:700;background:#0b110b;color:#2bff6a;border:1px solid #2e4d2e;border-radius:999px;padding:4px 10px;margin:0 4px 4px 0}"
].join("\n");
document.head.appendChild(css);

/* --- window --- */
var win=el("div","wx-win");
win.id="win-signup"; win.setAttribute("data-app","signup");
win.style.cssText="left:140px;top:30px;width:680px;height:560px";
win.innerHTML='<div class="wx-title"><span>📝</span><span class="tt">Sign Up — QCL Hacking Academy</span><span class="wx-btns"><button type="button" data-wact="min" aria-label="Minimise Sign Up">—</button><button type="button" data-wact="max" aria-label="Maximise Sign Up">▢</button><button type="button" data-wact="close" class="wx-close" aria-label="Close Sign Up">✕</button></span></div>';
var body=el("div","wx-body dark");
body.id="signupBody";
win.appendChild(body);
desk.appendChild(win);

body.innerHTML=[
'<h2 class="sec" style="margin-top:4px">$ whoami &amp;&amp; cat mission.txt</h2>',
'<p><b>QCL Hacking Academy</b> — learn to hack, for real. Hands-on, college-level labs inside this computer: Lab 00 Recon plus Labs 01–14, <b>11,100 pts</b>, 13 companies, HackerOne-style reports. You don&rsquo;t read about bugs — you recon the attack surface, find the flaw, prove it, and file a report the way a real engagement unfolds.</p>',
'<p><span class="sg-chip">IDOR / BOLA</span><span class="sg-chip">SQL Injection</span><span class="sg-chip">Stored XSS</span><span class="sg-chip">SSRF</span><span class="sg-chip">JWT</span><span class="sg-chip">NoSQL</span><span class="sg-chip">SSTI → RCE</span><span class="sg-chip">GraphQL</span><span class="sg-chip">SAML / SSO</span><span class="sg-chip">Subdomain Takeover</span><span class="sg-chip">MCP / AI</span></p>',
'<p style="color:#8ea48a;font-size:.84rem">Difficulty: Easy (numbered tutorial markers) · Medium / Hard (plain-English protocol guide) · Professional (bare page, no markers, no guide). Points show what a bug might pay elsewhere as a Simulated Bounty Value — QCL does not pay cash for points and there is no cash-out.</p>',
'<div class="sg-status" id="signupStatus">account: not signed in\ntrial: not started</div>',
'<div class="sg-msg" id="signupMsg" role="status"></div>',
'<h3>Create your account</h3>',
'<form id="signup-form" novalidate>',
'<label for="suName">Name</label><input id="suName" type="text" autocomplete="name" placeholder="Your name" required />',
'<label for="suEmail">Email</label><input id="suEmail" type="email" autocomplete="email" placeholder="you@example.com" required /><div class="sg-hint">Used only to identify your account on this device.</div>',
'<label for="suPass">Password</label><input id="suPass" type="password" autocomplete="new-password" placeholder="At least 8 characters" minlength="8" required /><div class="sg-hint">Your password is not stored anywhere. Keep it somewhere safe — this saves only your name and email on this device.</div>',
'<div class="sg-row"><button class="sg-btn blue" type="submit">Create account</button><button class="sg-btn ghost" type="button" id="signupSignOutBtn" hidden>Sign out / clear account</button></div>',
'</form>',
'<h3>Free trial — 2 lessons free</h3>',
'<p>Your trial unlocks <b>Lab 00 — Recon</b> and <b>Lab 01 — VaultChain</b>. That&rsquo;s the real first two lessons, not a demo. The other 13 labs stay locked until you subscribe.</p>',
'<div class="sg-row"><button class="sg-btn amber" type="button" id="signupTrialBtn">Start free trial — 2 lessons free</button><button class="sg-btn ghost" type="button" id="signupResetTrialBtn" hidden>Reset trial</button><button class="sg-btn" type="button" id="signupEnterBtn">Enter Academy →</button></div>',
'<div id="signupLabList"></div>',
'<h3>Subscribe — unlock all lessons</h3>',
'<p>Subscription unlocks Lab 02 – Lab 14, all 15 labs, all difficulties, and the Capstone path.</p>',
'<div class="sg-msg show warn">Subscription is not wired up yet — there is no checkout and no price set. The free trial is the way in for now: Lab 00 + Lab 01, free, no card.</div>',
'<p><b>Price:</b> to be set. When it&rsquo;s set, it will be shown here before you pay anything — no surprise charge.</p>',
'<div class="sg-row"><button class="sg-btn amber" type="button" id="signupSubscribeBtn">Subscribe to unlock all lessons</button></div>',
'<div class="sg-msg" id="signupSubscribeMsg" role="status"></div>',
'<h3>Rules of Engagement — read first</h3>',
'<p style="font-size:.86rem">Authorized &amp; in scope, or don&rsquo;t touch it. Never take or break real data. Report privately first. Follow the program&rsquo;s rules — that&rsquo;s the safe harbor. The full Rules window is on the desktop: sign it to unlock the labs.</p>'
].join("\n");

var zTop=100, manualClosed=false;
function $(id){return document.getElementById(id);}
function showMsg(id,text,kind){var m=$(id);if(!m)return;m.textContent=text;m.className="sg-msg show "+(kind||"info");}
function renderLabs(){
  var trial=readKey(TRIAL_KEY), unlocked=trial?(trial.unlocked||[]):[];
  var list=$("signupLabList"); if(!list)return; list.innerHTML="";
  LABS.forEach(function(l){
    var free=unlocked.indexOf(l[0])!==-1;
    var row=el("div","sg-lab");
    row.innerHTML='<span class="no">LAB '+l[0]+'</span><div><div class="t">'+l[1]+' — '+l[2]+'</div></div><span class="pts">'+l[3]+' pts</span>'+
      (free?'<span class="sg-badge free">FREE TRIAL</span>':'<span class="sg-badge lock">🔒 SUBSCRIBE</span>');
    list.appendChild(row);
  });
}
function renderState(){
  var account=readKey(ACCOUNT_KEY), trial=readKey(TRIAL_KEY);
  var st=$("signupStatus");
  if(st) st.textContent=
    "account: "+(account?("signed in as "+account.name+" ("+account.email+"), created "+account.createdAt):"not signed in")+"\n"+
    "trial: "+(trial?("ACTIVE since "+trial.startedAt+" — 2 free lessons (Lab 00 + Lab 01)"):"not started — 2 free lessons waiting (Lab 00 + Lab 01)")+"\n"+
    "storage: qcl-account-v1"+(account?" ✓":" (empty)")+" · qcl-trial-v1"+(trial?" ✓":" (empty)");
  var tb=$("signupTrialBtn");
  if(tb){tb.textContent=trial?"✓ Free trial active — Lab 00 + Lab 01 unlocked":"Start free trial — 2 lessons free";tb.disabled=!!trial;}
  var so=$("signupSignOutBtn"); if(so)so.hidden=!account;
  var rt=$("signupResetTrialBtn"); if(rt)rt.hidden=!trial;
  renderLabs();
}
function openWin(){
  if(desk.clientWidth<640){
    win.style.left="6px"; win.style.top="6px";
    win.style.width=(desk.clientWidth-12)+"px";
    win.style.height=Math.max(260,Math.round(desk.clientHeight*0.68))+"px";
  }
  win.classList.add("open"); win.classList.remove("max");
  zTop++; win.style.zIndex=zTop;
  var sm=document.getElementById("w11Start"); if(sm)sm.classList.remove("open");
}
function closeWin(){ win.classList.remove("open"); manualClosed=true; }
function minWin(){ win.classList.remove("open"); manualClosed=true; }

/* window chrome: own handlers (built-in ones only bind the academy's APPS list) */
win.querySelectorAll("[data-wact]").forEach(function(btn){
  btn.addEventListener("click",function(ev){
    ev.stopPropagation();
    var a=btn.getAttribute("data-wact");
    if(a==="close")closeWin();
    else if(a==="min")minWin();
    else if(a==="max")win.classList.toggle("max");
  });
});
win.addEventListener("pointerdown",function(){ zTop++; win.style.zIndex=zTop; });
var bar=win.querySelector(".wx-title");
if(bar){
  var drag=null;
  bar.addEventListener("pointerdown",function(e){
    if(e.target.closest("button"))return;
    if(win.classList.contains("max"))return;
    var r=win.getBoundingClientRect(), dr=desk.getBoundingClientRect();
    drag={dx:e.clientX-r.left, dy:e.clientY-r.top};
    win.style.left=(r.left-dr.left)+"px"; win.style.top=(r.top-dr.top)+"px";
    try{bar.setPointerCapture(e.pointerId);}catch(_){}
  });
  bar.addEventListener("pointermove",function(e){
    if(!drag)return;
    var x=Math.max(-40,Math.min(desk.clientWidth-90,e.clientX-drag.dx));
    var y=Math.max(0,Math.min(desk.clientHeight-44,e.clientY-drag.dy));
    win.style.left=x+"px"; win.style.top=y+"px";
  });
  bar.addEventListener("pointerup",function(){drag=null;});
  bar.addEventListener("pointercancel",function(){drag=null;});
}

/* form + trial + subscribe */
$("signup-form").addEventListener("submit",function(ev){
  ev.preventDefault();
  var name=$("suName").value.trim(), email=$("suEmail").value.trim(), pass=$("suPass").value;
  if(name.length<2){showMsg("signupMsg","Enter your name.","warn");return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showMsg("signupMsg","Enter a valid email address.","warn");return;}
  if(pass.length<8){showMsg("signupMsg","Password needs at least 8 characters.","warn");return;}
  /* Password is intentionally NOT stored. Only name + email go to localStorage. */
  writeKey(ACCOUNT_KEY,{name:name,email:email,createdAt:new Date().toISOString(),source:"signup.html"});
  showMsg("signupMsg","Account created — welcome, "+name+". Your account is saved on this device. Now start your free trial (Lab 00 + Lab 01) below.","ok");
  renderState();
});
$("signupSignOutBtn").addEventListener("click",function(){
  clearKey(ACCOUNT_KEY); showMsg("signupMsg","Account cleared from this device.","info"); renderState();
});
function startTrial(){
  if(readKey(TRIAL_KEY)){renderState();return;}
  writeKey(TRIAL_KEY,{status:"trial",startedAt:new Date().toISOString(),freeLessons:2,lessons:["Lab 00","Lab 01"],unlocked:["00","01"]});
  showMsg("signupMsg","Trial started — Lab 00 Recon and Lab 01 VaultChain are unlocked. Tap Enter Academy and start Lab 00. Lab 02 – Lab 14 stay locked until you subscribe.","ok");
  renderState();
}
$("signupTrialBtn").addEventListener("click",startTrial);
$("signupResetTrialBtn").addEventListener("click",function(){
  clearKey(TRIAL_KEY); showMsg("signupMsg","Trial reset. Lab 00 + Lab 01 are locked again — start the trial to unlock them.","info"); renderState();
});
$("signupSubscribeBtn").addEventListener("click",function(){
  showMsg("signupSubscribeMsg","Subscription is not wired up yet — no checkout, no price set. Start the free trial (Lab 00 + Lab 01, free, no card) and the subscribe step will appear here once the price is set.","warn");
});
$("signupEnterBtn").addEventListener("click",function(){
  closeWin();
  var edge=document.querySelector('[data-openapp="edge"]');
  if(edge){edge.click();return;}
  if(typeof window.desktopOpen==="function"){try{window.desktopOpen("edge");}catch(e){}}
});

/* --- desktop icon (appended to .wx-icons, like the Commerce icon) --- */
var icons=desk.querySelector(".wx-icons");
if(icons && !document.getElementById("qcl-signup-icon")){
  var icon=document.createElement("button");
  icon.type="button"; icon.className="wx-icon"; icon.id="qcl-signup-icon";
  icon.setAttribute("data-openapp","signup");
  icon.innerHTML='<span class="g">📝</span>Sign Up<br>Join QCL';
  icon.addEventListener("click",function(){openWin();});
  icons.appendChild(icon);
}

/* --- Start menu entry (appended to #startApps; own handler, see header) --- */
var startApps=document.getElementById("startApps");
if(startApps && !document.getElementById("qcl-signup-start")){
  var entry=document.createElement("button");
  entry.type="button"; entry.className="sapp"; entry.id="qcl-signup-start";
  entry.setAttribute("data-openapp","signup");
  entry.setAttribute("data-name","signup trial subscribe account sign up join qcl free trial");
  entry.innerHTML='<span class="g">📝</span><span><b>Sign Up — Join QCL</b><span>Free trial: 2 lessons free, then subscribe to unlock all 15 labs</span></span>';
  entry.addEventListener("click",function(){openWin();});
  startApps.appendChild(entry);
}

renderState();
window.__qclSignup={version:1,accountKey:ACCOUNT_KEY,trialKey:TRIAL_KEY,open:openWin,close:closeWin};

/* --- first-visit: auto-open once, only if no account and no trial --- */
setTimeout(function(){
  if(manualClosed)return;
  if(readKey(ACCOUNT_KEY)||readKey(TRIAL_KEY))return;
  var lock=document.getElementById("w11Lock");
  if(lock && !lock.classList.contains("gone"))return;
  openWin();
},700);
})();
