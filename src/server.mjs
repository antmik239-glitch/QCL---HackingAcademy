const te=new TextEncoder(),td=new TextDecoder();
const bytes=s=>te.encode(s);
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");
const b64=a=>btoa(String.fromCharCode(...a)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const unb64=s=>Uint8Array.from(atob(s.replaceAll("-","+").replaceAll("_","/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
const digest=async s=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes(s))));
const same=(a,b)=>{if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;};
const hmac=async(secret,s)=>new Uint8Array(await crypto.subtle.sign("HMAC",await crypto.subtle.importKey("raw",bytes(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]),bytes(s)));
const hashPassword=async(p,s)=>hex(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:unb64(s),iterations:210000},await crypto.subtle.importKey("raw",bytes(p),"PBKDF2",false,["deriveBits"]),256)));
const safe=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const now=()=>Math.floor(Date.now()/1000);
const baseHeaders={"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","x-frame-options":"DENY","permissions-policy":"camera=(), microphone=(), geolocation=()"};
const response=(body,status=200,headers={})=>new Response(body,{status,headers:{...baseHeaders,...headers}});
const html=(body,status=200,headers={})=>response(body,status,{"content-type":"text/html; charset=utf-8",...headers});
const redirect=(path,cookie)=>response("",303,{location:path,...(cookie?{"set-cookie":cookie}:{})});
const csp="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'self' https://checkout.stripe.com; base-uri 'none'; frame-ancestors 'none';";
const cookie=p=>"__Host-qcl="+p+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200";
const clearCookie="__Host-qcl=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0";
const sessionKey=env=>{if(typeof env.SESSION_SECRET!=="string"||env.SESSION_SECRET.length<32)throw new Error("Session service is not configured");return env.SESSION_SECRET;};
async function signSession(env,sub,role){let body=b64(bytes(JSON.stringify({sub,role,exp:now()+43200})));return body+"."+b64(await hmac(sessionKey(env),body))}
async function session(req,env){
  try{
    let t=req.headers.get("cookie")?.match(/(?:^|;\s*)__Host-qcl=([^;]+)/)?.[1]||"";
    let [p,s,...extra]=t.split(".");
    if(!p||!s||extra.length||!same(s,b64(await hmac(sessionKey(env),p))))return null;
    let d=JSON.parse(td.decode(unb64(p)));
    if(typeof d.sub!=="string"||!["owner","member"].includes(d.role)||d.exp<=now())return null;
    return d;
  }catch{return null}
}
const configured=env=>!!(env.STRIPE_SECRET_KEY&&env.STRIPE_PRICE_ID&&env.DB&&env.APP_ORIGIN);
async function limited(req,env,kind,max=10){
  if(!env.DB)return false;
  const ip=req.headers.get("cf-connecting-ip")||"unknown", bucket=Math.floor(now()/600);
  const key=await digest(kind+":"+ip);
  const row=await env.DB.prepare("INSERT INTO throttles(key,bucket,attempts) VALUES(?,?,1) ON CONFLICT(key,bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts").bind(key,bucket).first();
  return row.attempts<=max;
}
async function stripe(env,method,path,params=null,idempotency=null){
  if(!configured(env))throw new Error("Payments have not been activated.");
  let r=await fetch("https://api.stripe.com/v1/"+path,{method,headers:{authorization:"Bearer "+env.STRIPE_SECRET_KEY,...(params?{"content-type":"application/x-www-form-urlencoded"}:{}),...(idempotency?{"idempotency-key":idempotency}:{})},...(params?{body:new URLSearchParams(params)}:{})});
  if(!r.ok)throw new Error("Billing service unavailable");
  return r.json();
}
const member=async(env,id)=>env.DB.prepare("SELECT * FROM members WHERE id=?").bind(id).first();
async function paid(env,account){
  if(!account?.stripe_subscription_id||!account.stripe_customer_id||!configured(env))return false;
  const sub=await stripe(env,"GET","subscriptions/"+encodeURIComponent(account.stripe_subscription_id));
  return sub.status==="active"&&sub.customer===account.stripe_customer_id&&sub.metadata?.qcl_member===account.id&&sub.items?.data?.some(i=>i.price?.id===env.STRIPE_PRICE_ID)===true;
}
async function finish(env,account,sid){
  if(!account||!sid||sid!==account.pending_checkout_id)return false;
  const cs=await stripe(env,"GET","checkout/sessions/"+encodeURIComponent(sid));
  if(cs.id!==sid||cs.client_reference_id!==account.id||cs.payment_status!=="paid"||cs.mode!=="subscription"||!cs.customer||!cs.subscription)return false;
  const sub=await stripe(env,"GET","subscriptions/"+encodeURIComponent(cs.subscription));
  if(sub.status!=="active"||sub.customer!==cs.customer||sub.metadata?.qcl_member!==account.id||!sub.items?.data?.some(i=>i.price?.id===env.STRIPE_PRICE_ID))return false;
  await env.DB.prepare("UPDATE members SET stripe_customer_id=?, stripe_subscription_id=?, pending_checkout_id=NULL WHERE id=? AND pending_checkout_id=?").bind(cs.customer,cs.subscription,account.id,sid).run();
  return true;
}
const styles=`
:root{color-scheme:dark;background:#080c0a;color:#ecf3ee;font:16px/1.6 system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0}main{max-width:1000px;margin:auto;padding:28px 22px 56px}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #27362d;padding-bottom:18px}
.brand{font-weight:900;letter-spacing:.08em}.brand b{color:#41f57c}.badge{color:#a5b8a8;font:12px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em}
.hero{padding:62px 0 34px}.kicker{color:#41f57c;text-transform:uppercase;font-weight:700;font-size:12px;letter-spacing:.18em}
h1{font-size:clamp(2.6rem,6.4vw,5.2rem);line-height:1.04;letter-spacing:-.06em;margin:12px 0 20px;max-width:810px}h2{line-height:1.2;letter-spacing:-.025em}p{color:#b7c7bc}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px}.tile{border:1px solid #2a4533;background:#101812;border-radius:14px;padding:24px}
.tile strong{color:#41f57c}.button,button{display:inline-block;background:#41f57c;color:#082010;padding:12px 20px;font-weight:800;border:0;border-radius:8px;text-decoration:none;font:inherit;font-weight:750;cursor:pointer}
.alt{background:transparent;border:1px solid #45664c;color:#e2f3e6}input{width:100%;background:#080d09;border:1px solid #455e4c;border-radius:7px;padding:12px;color:white;font:inherit}label{display:block;margin:12px 0 4px;font-weight:700}
form{margin:14px 0}a{color:#6cf899}.price{font-size:2.1rem;font-weight:850;letter-spacing:-.05em}.notice{background:#282715;padding:15px;border:1px solid #6f6830;border-radius:8px;color:#f2e9a3}
footer{border-top:1px solid #29392e;margin-top:36px;padding-top:18px;color:#879d8c;font-size:.85rem}.row{display:flex;gap:10px;flex-wrap:wrap}.compact{max-width:480px}.compact h1{font-size:2.5rem}.compact .tile{margin-top:24px}
`;
const page=(inner,title="QCL Hacking Academy",compact=false)=>`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(title)}</title><style>${styles}</style><body><main${compact?' class="compact"':''}><header><a class="brand" href="/" style="text-decoration:none;color:white">QCL <b>ACADEMY</b></a><span class="badge">Quinones Creative Labs</span></header>${inner}<footer>Ethical security education. Practice only on fictional simulations or systems you are explicitly authorized to test. No guarantee of employment, certification or bounty earnings.</footer></main></body></html>`;
const form=(action,fields,button)=>`<form method="POST" action="${action}">${fields}<button type="submit">${button}</button></form>`;
const ownerForm=()=>page('<div class="tile"><h1>Owner access</h1><p>Enter your private owner code. This bypasses billing only after server verification.</p>'+form("/owner",'<label for="code">Owner code</label><input id="code" name="code" type="password" autocomplete="current-password" required maxlength="128">',"Unlock academy")+'</div>',"Owner access | QCL",true);
const authForm=(register)=>page('<div class="tile"><h1>'+(register?"Create a member account":"Member sign in")+'</h1><p>Use an email you control and a unique password. Membership is verified privately by the server.</p>'+form(register?"/register":"/login",'<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254"><label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="'+(register?"new-password":"current-password")+'" required minlength="12" maxlength="128">',register?"Create account":"Sign in")+'<p><a href="'+(register?"/login":"/register")+'">'+(register?"Already a member? Sign in":"Create an account")+'</a></p></div>',"Academy membership | QCL",true);
function home(env,s){
 return page(`<section class="hero"><div class="kicker">Real understanding • Authorized practice</div><h1>Learn ethical hacking.<br>Think like a researcher.</h1><p>A guided QCL learning environment built for beginners moving toward practical web-security and bug bounty work.</p><div class="row"><a class="button" href="${s?"/member":"/register"}">${s?"Open your account":"Become a member"}</a><a class="button alt" href="/owner">Owner access</a></div></section><div class="grid"><article class="tile"><strong>01 / FOUNDATIONS</strong><h2>Learn the why</h2><p>Understand networking, HTTP, browser requests, authorization and security concepts.</p></article><article class="tile"><strong>02 / PRACTICE</strong><h2>Build your skills</h2><p>Practice in simulated environments with progressively challenging exercises.</p></article><article class="tile"><strong>03 / MEMBERSHIP</strong><h2>Full academy access</h2><div class="price">${safe(env.MEMBERSHIP_LABEL||"$4.99/month")}</div><p>Access the interactive academy while your subscription is active.</p>${configured(env)?'<a class="button" href="/register">Get started</a>':'<p class="notice">Purchases are not active yet. No payments are accepted.</p>'}</article></div>`);
}
function memberPage(env,s,isPaid){
 return page(`<div class="tile"><h1>${s.role==="owner"?"Owner dashboard":"Member dashboard"}</h1><p>${s.role==="owner"?"Verified owner — no charge.":isPaid?"Your membership is active.":"Your membership is not active."}</p>${s.role==="owner"||isPaid?'<a class="button" href="/academy">Enter full academy</a>':configured(env)?form("/checkout","", "Subscribe — "+safe(env.MEMBERSHIP_LABEL||"$4.99/month")):'<p class="notice">Checkout has not been activated.</p>'}${s.role==="member"&&isPaid?form("/billing","","Manage membership"):""}${form("/logout","","Sign out")}</div>`,"Your QCL academy",true);
}
const resultPage=(message,status=400)=>html(page('<div class="tile"><h1>Access status</h1><p>'+safe(message)+'</p><a class="button alt" href="/">Return to QCL</a></div>',"QCL access status",true),status,{"content-security-policy":csp});
export function makeWorker({academyHtml}){
 return {async fetch(req,env){
  try{
   const url=new URL(req.url),p=url.pathname,m=req.method;
   // No alternate path or static route serves the private course body.
   if(m==="POST"&&req.headers.get("origin")!==url.origin)return resultPage("Invalid request origin.",403);
   if(m==="POST"&&Number(req.headers.get("content-length")||0)>4096)return resultPage("Request too large.",413);
   const s=await session(req,env);
   if(p==="/"&&m==="GET")return html(home(env,s),200,{"content-security-policy":csp});
   if(p==="/owner"&&m==="GET")return html(ownerForm(),200,{"content-security-policy":csp});
   if(p==="/owner"&&m==="POST"){
    if(!env.OWNER_CODE_HASH||!env.DB)return resultPage("Owner access is not configured.",503);
    if(!await limited(req,env,"owner",8))return resultPage("Try again in ten minutes.",429);
    let f=await req.formData(),code=String(f.get("code")||"");
    if(!code||code.length>128||!same(await digest(code),env.OWNER_CODE_HASH))return resultPage("Incorrect owner code.",403);
    return redirect("/member",cookie(await signSession(env,"owner","owner")));
   }
   if((p==="/register"||p==="/login")&&m==="GET")return html(authForm(p==="/register"),200,{"content-security-policy":csp});
   if((p==="/register"||p==="/login")&&m==="POST"){
    if(!env.DB)return resultPage("Account service is unavailable.",503);
    sessionKey(env);
    if(!await limited(req,env,"account",10))return resultPage("Try again in ten minutes.",429);
    const f=await req.formData(),email=String(f.get("email")||"").trim().toLowerCase(),pw=String(f.get("password")||"");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||pw.length<12||pw.length>128)return resultPage("Enter a valid email and a password of 12–128 characters.");
    let a=await env.DB.prepare("SELECT * FROM members WHERE email=?").bind(email).first();
    if(p==="/register"){
     if(a)return resultPage("Unable to create account. If you already registered, sign in.",409);
     const id=crypto.randomUUID(),salt=b64(random(24)),hash=await hashPassword(pw,salt);
     await env.DB.prepare("INSERT INTO members(id,email,salt,password_hash,created_at) VALUES(?,?,?,?,?)").bind(id,email,salt,hash,now()).run();
     return redirect("/member",cookie(await signSession(env,id,"member")));
    }
    const hash=await hashPassword(pw,a?.salt||b64(random(24)));
    if(!a||!same(hash,a.password_hash))return resultPage("Invalid email or password.",403);
    return redirect("/member",cookie(await signSession(env,a.id,"member")));
   }
   if(p==="/logout"&&m==="POST")return redirect("/",clearCookie);
   if(p==="/member"&&m==="GET"){
    if(!s)return redirect("/login");
    const a=s.role==="member"?await member(env,s.sub):null;
    if(s.role==="member"&&!a)return redirect("/login",clearCookie);
    if(a?.pending_checkout_id&&configured(env))await finish(env,a,a.pending_checkout_id).catch(()=>false);
    return html(memberPage(env,s,s.role==="owner"||await paid(env,s.role==="member"?await member(env,s.sub):null)),200,{"content-security-policy":csp});
   }
   if(p==="/checkout"&&m==="POST"){
    if(!s||s.role!=="member")return resultPage("Sign in as a member first.",401);
    if(!configured(env)||env.APP_ORIGIN!==url.origin)return resultPage("Payments have not been activated.",503);
    const a=await member(env,s.sub);if(!a)return resultPage("Sign in again.",401);
    if(await paid(env,a))return redirect("/member");
    if(a.pending_checkout_id){
     if(await finish(env,a,a.pending_checkout_id))return redirect("/member");
     const old=await stripe(env,"GET","checkout/sessions/"+encodeURIComponent(a.pending_checkout_id));
     if(old.status==="open"&&old.url?.startsWith("https://checkout.stripe.com/"))return redirect(old.url);
     if(old.status==="complete")return resultPage("Your payment is still being verified. Return to your account later.",409);
    }
    const price=await stripe(env,"GET","prices/"+encodeURIComponent(env.STRIPE_PRICE_ID));
    if(!price.active||price.type!=="recurring"||price.recurring?.interval!=="month"||price.currency!=="usd"||price.unit_amount!==499)return resultPage("Membership pricing is not configured correctly.",503);
    const cs=await stripe(env,"POST","checkout/sessions",{mode:"subscription","line_items[0][price]":env.STRIPE_PRICE_ID,"line_items[0][quantity]":"1",client_reference_id:a.id,...(a.stripe_customer_id?{customer:a.stripe_customer_id}:{customer_email:a.email}),"subscription_data[metadata][qcl_member]":a.id,success_url:url.origin+"/complete?sid={CHECKOUT_SESSION_ID}",cancel_url:url.origin+"/member","payment_method_types[0]":"card"},"qcl-checkout-"+a.id+"-"+(a.pending_checkout_id||a.stripe_subscription_id||"first"));
    if(!cs.url?.startsWith("https://checkout.stripe.com/")||!cs.id)return resultPage("Unable to start checkout.",502);
    await env.DB.prepare("UPDATE members SET pending_checkout_id=? WHERE id=?").bind(cs.id,a.id).run();
    return redirect(cs.url);
   }
   if(p==="/complete"&&m==="GET"){
    if(!s||s.role!=="member")return redirect("/login");
    const a=await member(env,s.sub),sid=url.searchParams.get("sid");
    if(!sid||!await finish(env,a,sid))return resultPage("Payment isn't verified yet. Check your account again.",409);
    return redirect("/member");
   }
   if(p==="/billing"&&m==="POST"){
    if(!s||s.role!=="member")return resultPage("Sign in first.",401);
    const a=await member(env,s.sub);if(!a?.stripe_customer_id||!configured(env)||env.APP_ORIGIN!==url.origin)return resultPage("Billing isn't available.",503);
    const portal=await stripe(env,"POST","billing_portal/sessions",{customer:a.stripe_customer_id,return_url:url.origin+"/member"});
    if(!portal.url?.startsWith("https://billing.stripe.com/"))return resultPage("Billing unavailable.",502);
    return redirect(portal.url);
   }
   if(p==="/academy"&&m==="GET"){
    if(!s)return resultPage("Sign in before accessing the academy.",401);
    if(s.role==="member"&&!await paid(env,await member(env,s.sub)))return resultPage("An active paid membership is required.",403);
    if(!academyHtml||!academyHtml.startsWith("<!doctype html>"))return resultPage("Academy content has not been deployed.",503);
    return html(academyHtml,200,{"content-security-policy":"default-src 'self' https: data: blob:; frame-ancestors 'none'; base-uri 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:;","cache-control":"private, no-store"});
   }
   return resultPage("Page not found.",404);
  }catch{ return resultPage("The academy service is temporarily unavailable.",503); }
 }};
}
export const testing={digest,signSession,session,paid,finish};
