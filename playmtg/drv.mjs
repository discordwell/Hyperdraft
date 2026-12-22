import http from 'node:http';
import { open } from '~/tools/browse.mjs';
const S = {};
const AF = Object.getPrototypeOf(async function(){}).constructor;
http.createServer((q, r) => { let b=''; q.on('data',d=>b+=d); q.on('end', async () => {
  const size = q.url.slice(1) || 'desk'; if(q.method==='DELETE'){await S[size]?.close().catch(()=>{});delete S[size];return r.end('closed\n')} const out=[]; const log=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
  try { S[size] ??= await open({ size: size.startsWith('phone')?'phone':'desk', delay: 60, dir: '~/wt/play-mtg-1/shots' });
    const s=S[size]; const v = await Promise.race([new AF('page','shot','problems','log','s', b)(s.page, s.shot, s.problems, log, s), new Promise((_,n)=>setTimeout(()=>n(new Error('driver timeout 90s')),90000))]);
    if (v!==undefined) log(v);
  } catch(e){ out.push('ERR '+(e.stack||e).slice(0,600)); }
  r.end(out.join('\n')+'\n'); }); }).listen(8412,'127.0.0.1');
