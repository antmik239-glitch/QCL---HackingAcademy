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