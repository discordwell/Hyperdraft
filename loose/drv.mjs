// tiny driver: POST js to /, runs as async function with page, etc.
import http from 'node:http';
import { open } from '~/tools/browse.mjs';
const S = {};
async function start(name, size){ if(S[name]) await S[name].close().catch(()=>{}); S[name]=await open({size,delay:60,dir:'~/wt/play-cats-1/shots'}); return S[name]; }
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{
  const name=new URL(q.url,'http://x').searchParams.get('s')||'desk';
  const out=[]; const log=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x,null,0)).join(' '));
  try{ const s=S[name]||{}; const f=new (Object.getPrototypeOf(async function(){}).constructor)('start','S','page','shot','problems','log','sleep','context',b);
    const v=await f(start,S,s.page,s.shot,s.problems,log,sleep,s.context); if(v!==undefined)log(v);}catch(e){log('ERR '+e.stack.slice(0,900));}
  r.end(out.join('\n')+'\n');});}).listen(8407,'127.0.0.1');
