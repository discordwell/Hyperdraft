// persistent browser: POST js to :PORT, runs with {page, shot, problems, context, S}
import { open } from '~/tools/browse.mjs';
import http from 'node:http';
const [size, port] = [process.argv[2], +process.argv[3]];
const o = await open({ size, delay: 60, dir: '~/lab/play-draft-1/shots' });
const S = {};
const A = Object.getPrototypeOf(async function(){}).constructor;
http.createServer((q, r) => { let b=''; q.on('data', d => b+=d); q.on('end', async () => {
  try { const f = new A('page','shot','problems','context','S','sleep', b);
    const v = await f(o.page,o.shot,o.problems,o.context,S,(ms)=>new Promise(k=>setTimeout(k,ms)));
    r.end((typeof v === 'string' ? v : JSON.stringify(v, null, 1) ?? 'ok') + '\n'); }
  catch (e) { r.end('ERR ' + (e.stack||e).toString().slice(0,1500) + '\n'); } }); }).listen(port, '127.0.0.1');
