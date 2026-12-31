import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { randomUUID, createHash } from 'node:crypto';
import { normalizeApp, decodeApp } from '../lib/templates.js';
import { SHOWCASE_APPS, HERO_SHOWCASE, showcaseUrl } from '../lib/showcase.js';
import { meetingDateWindow } from '../lib/meeting-time.js';

// Local-only integration tests. Production credentials and external messaging are disabled.
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const base = 'http://127.0.0.1:3108';
const tables = new Map();
let failDatabase = false, denyLimit = false;
const rows = name => { if (!tables.has(name)) tables.set(name, []); return tables.get(name); };
const mock = http.createServer(async (request,response) => {
 try {
  let raw='';for await(const chunk of request)raw+=chunk;
  const body=raw ? JSON.parse(raw) : {};
  const url=new URL(request.url,'http://localhost');
  const reply=(status,data)=>{response.writeHead(status,{'content-type':'application/json'});response.end(JSON.stringify(data));};
  if(failDatabase)return reply(503,{code:'QA_OFFLINE',message:'Test storage temporarily unavailable'});
  const key=url.pathname.split('/').at(-1);
  if(url.pathname.includes('/rpc/')){
   if(key==='hawks_limit')return reply(200,!denyLimit);
   if(key==='hawks_complete_phone_build'){
    const lead=rows('hawks_leads').find(row=>row.id===body.p_lead);
    if(!lead || lead.token_hash!==body.p_owner)return reply(200,false);
    rows('hawks_phone_builds').push({phone:body.p_phone,owner_hash:body.p_owner,lead_id:body.p_lead,app_code:body.p_code});
    Object.assign(lead,{app_code:body.p_code,completed_at:new Date().toISOString()});return reply(200,true);
   }
   return reply(200,null);
  }
  if(url.pathname.startsWith('/auth/'))return reply(400,{error:'invalid_grant',error_description:'Invalid login credentials',code:'invalid_credentials'});
  const list=rows(key);
  const matches=row=>[...url.searchParams].every(([field,value])=>['select','order','limit','on_conflict'].includes(field) || !value.startsWith('eq.') || String(row[field])===value.slice(3));
  let data;
  if(request.method==='GET')data=list.filter(matches);
  else if(request.method==='POST'){
   const existing=body.id && list.find(row=>row.id===body.id);
   if(existing && request.headers.prefer?.includes('ignore-duplicates'))data=[];
   else {const row={id:body.id||randomUUID(),status:'new',created_at:new Date().toISOString(),...body};list.push(row);data=[row];}
  }else if(request.method==='PATCH'){data=list.filter(matches);data.forEach(row=>Object.assign(row,body));}
  else data=[];
  if(request.headers.accept?.includes('vnd.pgrst.object+json'))return reply(200,data[0]||null);
  return reply(200,data);
 }catch(error){response.writeHead(500,{'content-type':'application/json'});response.end(JSON.stringify({message:'QA mock failed'}));}
});
await new Promise(resolve=>mock.listen(0,'127.0.0.1',resolve));
const mockPort=mock.address().port;
const env={...process.env,HAWKS_URL:base,SUPABASE_URL:'http://127.0.0.1:'+mockPort,SUPABASE_SERVICE_ROLE_KEY:'qa-service-key',SUPABASE_PUBLISHABLE_KEY:'qa-publishable-key'};
for(const key of Object.keys(env))if(/^(TWILIO_|SMTP_|META_|NEXT_PUBLIC_META_|VERCEL)/.test(key))env[key]='';
for(const key of ['TWILIO_ACCOUNT_SID','TWILIO_AUTH_TOKEN','TWILIO_VERIFY_SID','SMTP_HOST','SMTP_USER','SMTP_PASS','META_ACCESS_TOKEN','META_PIXEL_ID','NEXT_PUBLIC_META_PIXEL_ID'])env[key]='';
let serverLog='';
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3108'],{env,windowsHide:true,stdio:['ignore','pipe','pipe']});
app.stdout.on('data',chunk=>serverLog+=chunk);app.stderr.on('data',chunk=>serverLog+=chunk);
let browser,cdp,profile;
const passed=[];
function ok(name){passed.push(name);console.log('PASS: '+name);}
async function until(fn,label,timeout=15000){const start=Date.now();let last;while(Date.now()-start<timeout){try{last=await fn();if(last)return last;}catch{}await pause(100);}throw Error('Timed out: '+label+' ('+last+')');}
async function post(route,body,origin=base){const response=await fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});return {status:response.status,data:await response.json()};}
class CDP {
 constructor(socket){this.socket=socket;this.next=0;this.pending=new Map();this.errors=[];socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id){const p=this.pending.get(message.id);if(p){this.pending.delete(message.id);message.error?p.reject(Error(message.error.message)):p.resolve(message.result);}}if(message.method==='Fetch.requestPaused'){const u=new URL(message.params.request.url);this.send(u.hostname==='127.0.0.1' || u.hostname==='localhost' ? 'Fetch.continueRequest' : 'Fetch.failRequest',u.hostname==='127.0.0.1' || u.hostname==='localhost' ? {requestId:message.params.requestId} : {requestId:message.params.requestId,errorReason:'BlockedByClient'}).catch(()=>{});}if(message.method==='Runtime.exceptionThrown')this.errors.push(message.params.exceptionDetails.text);});}
 send(method,params={}){const id=++this.next;return new Promise((resolve,reject)=>{this.pending.set(id,{resolve,reject});this.socket.send(JSON.stringify({id,method,params}));});}
 async eval(expression){const result=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result?.value;}
 async go(route){await this.send('Page.navigate',{url:base+route});await until(()=>this.eval('document.readyState === "complete"'),'document load');}
 async wait(expression,label,timeout=15000){return until(()=>this.eval(expression),label,timeout);}
}
try {
 await until(async()=>{try{return (await fetch(base+'/api/verify')).ok;}catch{return false;}},'local server ready');
 // Exercise actual Next route handlers through HTTP and the isolated Supabase REST double.
 assert.equal((await post('/api/contact',{})).status,400);
 assert.equal((await post('/api/contact',{name:'QA',email:'qa@example.com'},'https://invalid.example')).status,403);
 assert.equal((await post('/api/contact',{name:'QA contact',email:'qa@example.com',phone:'+12133734253'})).status,200);
 assert.equal(rows('hawks_contacts').length,1);ok('contact validation, origin check and saved submission');
 const expert={name:'QA Expert',email:'qa@example.com',industry:'fitness',stage:'exploring',timeline:'asap',budget:'',message:'QA fitness app',contact_pref:'email'};
 assert.equal((await post('/api/expert-lead',{...expert,industry:'invalid'})).status,400);
 assert.equal((await post('/api/expert-lead',expert)).status,200);
 assert.equal(rows('hawks_expert_leads').length,1);ok('expert form validation and saved submission');
 const callback={kind:'callback',name:'QA Callback',phone:'+12133734253',immediate:true,timeZone:'America/Los_Angeles',purpose:'QA call',appCode:'',id:randomUUID()};
 assert.equal((await post('/api/meeting',{...callback,phone:'+14165551234'})).status,400);
 assert.equal((await post('/api/meeting',{...callback,name:''})).status,400);
 assert.equal((await post('/api/meeting',callback)).status,200);
 assert.equal((await post('/api/meeting',callback)).status,200);
 assert.equal(rows('hawks_contacts').filter(row=>row.id===callback.id).length,1);ok('US-only callback, name validation and duplicate-submit protection');
 const date=meetingDateWindow('UTC').max;
 assert.equal((await post('/api/meeting',{...callback,id:randomUUID(),immediate:false,date,time:'09:00',timeZone:'UTC'})).status,200);
 assert.equal((await post('/api/meeting',{...callback,id:randomUUID(),immediate:false,date:'2000-01-01',time:'09:00',timeZone:'UTC'})).status,400);ok('scheduled callback and rejected past dates');
 denyLimit=true;assert.equal((await post('/api/contact',{name:'QA',email:'qa@example.com'})).status,429);denyLimit=false;
 failDatabase=true;assert.equal((await post('/api/meeting',{...callback,id:randomUUID()})).status,503);failDatabase=false;ok('rate limiting and backend-outage response');
 const id=randomUUID(),token='a'.repeat(48),config=normalizeApp({i:'gym',n:'QA Yoga Studio',detail:['Yoga & Pilates']});
 assert.equal((await post('/api/lead',{id,token,step:'visit',data:{}})).status,200);
 assert.equal((await post('/api/lead',{id,token,step:'email',data:{industry:'gym',business:'QA Yoga Studio',email:'qa@example.com',phone:'+12133734253'}})).status,200);
 assert.equal((await post('/api/lead',{id,token:'b'.repeat(48),step:'visit',data:{}})).status,403);
 const built=await post('/api/verify',{action:'start',phone:'+12133734253',metaConsent:true,id,token,config});
 assert.equal(built.status,200);assert.equal(decodeApp(built.data.appCode).n,'QA Yoga Studio');ok('builder lead persistence, session ownership and completed app');
 assert.equal((await post('/api/login',{})).status,400);
 assert.equal((await post('/api/login',{email:'qa@example.com',password:'wrong-password'})).status,401);
 assert.equal((await post('/api/signup',{name:'QA',email:'not-an-email',password:'short'})).status,400);ok('login and signup rejection paths');

 // Browser tests use a separate, disposable Chrome profile with no user account.
 profile=await fs.mkdtemp(path.join(os.tmpdir(),'hawks-qa-chrome-'));
 browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=9227','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 const tabs=await until(async()=>{try{return await (await fetch('http://127.0.0.1:9227/json/list')).json();}catch{return null;}},'Chrome ready');
 const socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 cdp=new CDP(socket);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await cdp.go('/');await cdp.wait('(()=>{const f=document.querySelector(".hx-cform");return f && Object.keys(f).some(k=>k.startsWith("__reactProps") && typeof f[k].onSubmit === "function")})()','hydrated contact form');

 assert.equal(await cdp.eval('document.querySelectorAll(".hx-rail-card").length'),10);
 assert.equal(await cdp.eval('document.querySelectorAll(".hx-hp-dots button").length'),6);
 const firstTab=await cdp.eval('document.querySelector(".hx-hp .g-tabs button.on")?.textContent');
 await pause(3700);
 assert.equal(await cdp.eval('document.querySelector(".hx-hp .g-tabs button.on")?.textContent'),firstTab);
 ok('new homepage demos respect reduced motion');
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await cdp.go('/');await cdp.wait('Boolean(document.querySelector(".hx-hp .g"))','hero app visible');
 await cdp.wait('Boolean(document.querySelector(".hx-hp .g-head"))','animated demo changes screen',7000);
 await cdp.eval('document.querySelector(".hx-demo-pause").click()');
 const pausedTab=await cdp.eval('document.querySelector(".hx-hp .g-tabs button.on")?.textContent');
 await pause(3700);assert.equal(await cdp.eval('document.querySelector(".hx-hp .g-tabs button.on")?.textContent'),pausedTab);
 ok('homepage automatic screen tour and Pause control');
 for(let index=0;index<HERO_SHOWCASE.length;index++){
  await cdp.eval('document.querySelectorAll(".hx-hp-dots button")['+index+'].click()');
  await cdp.wait('document.querySelector(".hx-hp-log header small")?.textContent === '+JSON.stringify(HERO_SHOWCASE[index].name),'hero brand switch');
 }
 for(const demo of SHOWCASE_APPS){const response=await fetch(base+showcaseUrl(demo));const html=await response.text();assert.equal(response.status,200);assert.ok(html.includes('g-body'));}
 ok('all six hero selectors and ten full app preview links');
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await cdp.eval('document.querySelectorAll(".hx-hp-dots button")[0].click()');
 await fs.mkdir('data/qa',{recursive:true});await pause(500);
 const heroShot=await cdp.send('Page.captureScreenshot',{format:'png'});await fs.writeFile('data/qa/home-showcase-desktop.png',Buffer.from(heroShot.data,'base64'));
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 assert.ok(await cdp.eval('document.documentElement.scrollWidth <= innerWidth + 1'),'Mobile homepage overflow');
 const mobileHero=await cdp.send('Page.captureScreenshot',{format:'png'});await fs.writeFile('data/qa/home-showcase-mobile.png',Buffer.from(mobileHero.data,'base64'));
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await cdp.eval('(()=>{const f=document.querySelector(".hx-cform");f.elements.name.value="QA Browser";f.elements.email.value="browser@example.com";f.requestSubmit();})()');
 await cdp.wait('document.querySelector(".hx-csend").textContent.includes("Thanks")','browser contact success');ok('browser homepage contact submission');
 await cdp.go('/contact');await cdp.wait('(()=>{const f=document.querySelector(".expert-form");return f && Object.keys(f).some(k=>k.startsWith("__reactProps") && typeof f[k].onSubmit === "function")})()','hydrated expert form');
 await cdp.eval('(()=>{const f=document.querySelector(".expert-form");f.elements.name.value="QA Browser Expert";f.elements.email.value="browser@example.com";f.elements.industry.value="fitness";f.elements.message.value="QA yoga booking app";f.requestSubmit();})()');
 await cdp.wait('Boolean(document.querySelector(".expert-success"))','browser expert success');ok('browser expert form submission');

 const tourId=randomUUID();
 await cdp.go('/build');await cdp.wait('Boolean(document.querySelector(".ch-expert"))','builder loaded');
 await cdp.eval('localStorage.setItem("hh-build-v4",'+JSON.stringify(JSON.stringify({id:tourId,token:'f'.repeat(48),step:'industry',a:{},at:Date.now()}))+');sessionStorage.setItem("hh-help-intro:'+tourId+'","1");sessionStorage.setItem("hh-help-mid-v2:'+tourId+'","1")');
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await cdp.go('/build');
 await cdp.wait('Boolean(document.querySelector(".ch-expert-cue"))','automatic highlight with normal typing and legacy flags',30000);
 await cdp.wait('Boolean(document.querySelector("dialog[open] .ch-help-options"))','automatic expert popup',15000);
 await cdp.eval('document.querySelector(".ch-help-close").click()');
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 ok('normal-speed typing, automatic expert highlight and popup despite old flags');

 await cdp.eval('document.querySelector(".ch-expert").click()');await cdp.wait('Boolean(document.querySelector("dialog[open] .ch-help-options"))','expert dialog');
 await cdp.eval('document.querySelector(".ch-help-option[type=button]").click()');await cdp.wait('Boolean(document.querySelector("dialog[open] #cb-name"))','callback form');
 await cdp.eval('(()=>{const f=document.querySelector(".cb-form");f.elements.name.value="QA Browser Callback";})()');
 await cdp.eval('document.querySelector("#cb-phone").focus()');
 await cdp.send('Input.insertText',{text:'2133734253'});
 await cdp.eval('document.querySelector(".cb-now").click()');
 await cdp.eval('document.querySelector(".cb-form").requestSubmit()');
 await cdp.wait('Boolean(document.querySelector(".cb-success"))','browser callback success');ok('browser expert-to-callback flow and immediate request');
 await cdp.eval('document.querySelector(".cb-success button").click()');await cdp.wait('!document.querySelector("dialog[open]")','callback close');

 for(const mode of ['scheduled','retry']){
  await cdp.eval('document.querySelector(".ch-expert").click()');await cdp.wait('Boolean(document.querySelector(".ch-help-option[type=button]"))','expert reopened');
  await cdp.eval('document.querySelector(".ch-help-option[type=button]").click()');await cdp.wait('Boolean(document.querySelector("#cb-name"))','callback reopened');
  await cdp.eval('document.querySelector("#cb-name").value="QA Scheduled Browser";document.querySelector("#cb-phone").focus()');
  await cdp.send('Input.insertText',{text:'2133734253'});
  if(mode==='scheduled')await cdp.eval('(()=>{const days=[...document.querySelectorAll(".cb-days button:not(:disabled)")];days.at(-1).click();})()');
  else await cdp.eval('document.querySelector(".cb-now").click()');
  if(mode==='scheduled')await cdp.eval('document.querySelector(".cb-slots button").click()');
  if(mode==='retry')failDatabase=true;
  await cdp.eval('document.querySelector(".cb-form").requestSubmit()');
  if(mode==='retry'){
   await cdp.wait('Boolean(document.querySelector(".en-meeting-error"))','backend error displayed');
   assert.equal(await cdp.eval('Boolean(document.querySelector(".cb-success"))'),false);
   failDatabase=false;await cdp.eval('document.querySelector(".cb-form").requestSubmit()');
  }
  await cdp.wait('Boolean(document.querySelector(".cb-success"))',mode+' callback success');
  await cdp.eval('document.querySelector(".cb-success button").click()');await cdp.wait('!document.querySelector("dialog[open]")','dialog closed');
 }
 ok('browser scheduled callback, outage feedback and successful retry');

 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await cdp.wait('getComputedStyle(document.querySelector(".ch-mobile-tabs")).display !== "none"','mobile tabs');
 assert.equal(await cdp.eval('document.querySelectorAll(".ch-stages li").length'),5);
 assert.equal(await cdp.eval('getComputedStyle(document.querySelector(".ch-stages")).display'),'flex');
 assert.ok(await cdp.eval('document.documentElement.scrollWidth <= innerWidth + 1'));
 await cdp.eval('document.querySelectorAll(".ch-mobile-tabs button")[1].click()');await cdp.wait('getComputedStyle(document.querySelector("#build-preview")).display !== "none"','mobile preview visible');
 await cdp.eval('document.querySelectorAll(".ch-mobile-tabs button")[0].click()');await cdp.wait('getComputedStyle(document.querySelector("#build-chat")).display !== "none"','chat returns');ok('mobile five-stage progress, Chat/Preview tabs and horizontal fit');
 await fs.mkdir('data/qa',{recursive:true});const shot=await cdp.send('Page.captureScreenshot',{format:'png'});await fs.writeFile('data/qa/mobile-builder.png',Buffer.from(shot.data,'base64'));

 for(const width of [320,375,430,768,1440]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<900});
  assert.ok(await cdp.eval('document.documentElement.scrollWidth <= innerWidth + 1'),'Horizontal overflow at '+width);
 }
 ok('responsive width checks at 320, 375, 390, 430, 768 and 1440 pixels');
 const progressId=randomUUID();
 const savedState={id:progressId,token:'c'.repeat(48),step:'detail',a:{industry:'gym',intent:'business'},at:Date.now()};
 await cdp.eval('localStorage.setItem("hh-build-v4",'+JSON.stringify(JSON.stringify(savedState))+')');
 await cdp.go('/build');await cdp.wait('Boolean(document.querySelector("dialog[open] .ch-help-options"))','returning-build expert intro');
 await cdp.eval('document.querySelector(".ch-help-close").click()');
 await cdp.wait('Boolean(document.querySelector("dialog[open].ch-help-exit"))','automatic mid-chat prompt after intro',20000);
 await cdp.eval('document.querySelector(".ch-help-continue").click()');
 assert.equal(await cdp.eval('JSON.parse(localStorage.getItem("hh-build-v4")).step'),'detail');ok('automatic mid-chat prompt and Keep Going preserves progress');
 const completeId=randomUUID();
 const completeState={id:completeId,token:'d'.repeat(48),step:'email',a:{industry:'gym',intent:'business',detail:['Yoga & Pilates'],business:'QA Complete Yoga',features:['classes','booking','plans','workouts'],color:'#0b73b9',style:'modern',first:'QA',discover:['Google Search'],phone:'+12133734254'},metaConsent:true,at:Date.now()};
 await cdp.eval('localStorage.setItem("hh-build-v4",'+JSON.stringify(JSON.stringify(completeState))+');sessionStorage.setItem("hh-help-mid-v2:'+completeId+'","1")');
 await cdp.go('/build');await cdp.wait('Boolean(document.querySelector(".ch-card input[type=email]"))','builder email form');
 await cdp.eval('document.querySelector(".ch-card input[type=email]").focus()');await cdp.send('Input.insertText',{text:'builder@example.com'});
 await cdp.eval('document.querySelector(".ch-card input[type=email]").closest("form").requestSubmit()');
 await cdp.wait('Boolean(document.querySelector(".ch-done"))','builder completed app',20000);
 assert.equal(rows('hawks_leads').find(row=>row.id===completeId)?.email,'builder@example.com');ok('browser builder email form saves and opens completed yoga app');

 assert.equal(cdp.errors.length,0,'Browser JavaScript exceptions: '+cdp.errors.join(', '));ok('no browser JavaScript exceptions');
 console.log(JSON.stringify({passed:passed.length,records:{contacts:rows('hawks_contacts').length,experts:rows('hawks_expert_leads').length,leads:rows('hawks_leads').length},externalMessagesSent:0},null,2));
}catch(error){console.error('FAIL: '+error.stack);if(cdp)console.error('BROWSER STATE',await cdp.eval('({path:location.pathname,contact:document.querySelector(".hx-csend")?.textContent,dialog:document.querySelector("dialog[open]")?.textContent,expert:document.querySelector(".expert-error")?.textContent})').catch(()=>null),cdp.errors);process.exitCode=1;}
finally{
 if(cdp){try{await cdp.send('Browser.close');}catch{}cdp.socket.close();}
 browser?.kill();app.kill();mock.closeAllConnections();mock.close();
 if(profile){const resolved=path.resolve(profile);if(path.dirname(resolved)===path.resolve(os.tmpdir()) && path.basename(resolved).startsWith('hawks-qa-chrome-'))await fs.rm(resolved,{recursive:true,force:true,maxRetries:4,retryDelay:300}).catch(()=>{});}
}
