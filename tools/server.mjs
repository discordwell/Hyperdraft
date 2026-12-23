// Browser driver: POST a script body; it runs with (pages, browser, name, log). node server.mjs [port] [distDir] [sitePort]
import { createRequire } from "node:module";
import http from "node:http"; import { readFile } from "node:fs/promises"; import { join, extname } from "node:path";
const YARD=process.env.YARD||"~/Hyperdraft/yard";
const { chromium } = await import(YARD+"/node_modules/.pnpm/playwright@1.65.0/node_modules/playwright/index.mjs");
const port=Number(process.argv[2]||47871), dist=process.argv[3]||YARD+"/packages/shell/dist/mothlight", site=Number(process.argv[4]||47880);
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".mp3":"audio/mpeg",".ogg":"audio/ogg",".wav":"audio/wav",".webmanifest":"application/manifest+json",".woff2":"font/woff2",".glb":"model/gltf-binary"};
http.createServer(async(q,r)=>{ let p=decodeURIComponent(new URL(q.url,"http://x").pathname); if(p.endsWith("/")) p+="index.html"; try{ const b=await readFile(join(dist,p)); r.writeHead(200,{"content-type":types[extname(p)]||"application/octet-stream"}); r.end(b);}catch{ r.writeHead(404); r.end("no"); } }).listen(site,"127.0.0.1");
const b=await chromium.launch({headless:true,executablePath:process.env.HSHELL||"~/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const pages={}; const SHOTS=process.env.SHOTS||"~/moth-tools/shots";
// A page left open is frozen between scripts, so it does not draw the sea on every core.
const cdps=new Map(); const life=async(state)=>{ for(const p of Object.values(pages)){ if(p.isClosed()) continue; try{ let c=cdps.get(p); if(!c){ c=await p.context().newCDPSession(p); cdps.set(p,c);} await c.send("Page.setWebLifecycleState",{state}); }catch{} } }; const wake=()=>life("active"), sleepAll=()=>life("frozen");
 const AF=Object.getPrototypeOf(async function(){}).constructor;
const open=async(name,{w=1728,h=934,q="?hooks=1",touch=false,dpr=1}={})=>{ const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:dpr}); const p=await c.newPage(); p.errs=[]; p.on("console",m=>{ if(m.type()==="error") p.errs.push(m.text()); }); p.on("pageerror",e=>p.errs.push("PAGEERR "+e.message)); await p.goto(`http://127.0.0.1:${site}/${q}`); pages[name]=p; return p; };
http.createServer(async(q,r)=>{ let body=""; for await(const c of q) body+=c; const name=new URL(q.url,"http://x").searchParams.get("p")||"main";
 const out=[]; const log=(...a)=>out.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" "));
 try{ if(process.env.FRESH&&body.includes("open(")) for(const [n,g] of Object.entries(pages)){ await g.context().close().catch(()=>{}); cdps.delete(g); delete pages[n]; } await wake(); await new AF("pages","browser","name","log","open","shots",body)(pages,b,name,log,open,SHOTS); }catch(e){ log("ERR "+(e.stack||e)); }
 await sleepAll(); r.end(out.join("\n")+"\n"); }).listen(port,"127.0.0.1",()=>console.log("up",port,site));
// helpers on every page: labels, click by text, drag a card by name
globalThis.txt=async(p)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g," | ");
globalThis.clickText=async(p,t)=>{ const l=p.getByText(t,{exact:false}).first(); const b=await l.boundingBox(); if(!b) return "none "+t; await p.mouse.move(b.x+b.width/2,b.y+b.height/2); await p.mouse.down(); await p.mouse.up(); return "clicked "+t; };
globalThis.hand=async(p)=>p.evaluate(()=>[...document.querySelectorAll('[data-card-zone="hand"]')].map(e=>{const r=e.getBoundingClientRect();return {uid:e.getAttribute("data-card-uid"),t:e.innerText.replace(/\s+/g," ").slice(0,140),x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}}));
globalThis.dragCard=async(p,name,to)=>{ const h=await hand(p); const c=h.find(c=>c.t.toLowerCase().includes(name.toLowerCase())); if(!c) return "no card "+name; const d=await p.evaluate(s=>{const e=document.querySelector(`[data-drop="${s}"]`); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}},to); if(!d) return "no drop "+to; await p.mouse.move(c.x,c.y); await p.mouse.down(); await p.mouse.move(c.x+10,c.y-20,{steps:4}); await p.mouse.move(d.x,d.y,{steps:10}); await p.waitForTimeout(80); await p.mouse.up(); return "dragged "+c.t.slice(0,24)+" to "+to; };
process.on("SIGTERM",()=>process.exit());
// loadst(p, "a2-board", "out"): puts the page at a saved state (states/) and takes its picture.
globalThis.loadst=async(p,f,out)=>{ const s=JSON.parse(await readFile((process.env.STATES||"~/moth-tools/states")+"/"+f+".json","utf8")); await p.evaluate(async s=>{await window.__yard.loadSave(s); await window.__yard.settled();},s); await p.waitForTimeout(700); if(out) await p.screenshot({path:SHOTS+"/"+out+".png",timeout:90000}); return (await txt(p)).slice(0,400); };
