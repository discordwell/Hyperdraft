// a held page: evals JS posted to it, keeps state between calls
import { open } from '~/tools/browse.mjs';
import http from 'node:http';
const port = +process.argv[2], size = process.argv[3], dir = process.argv[4];
const S = await open({ size, delay: 60, dir });
const { page, shot, problems, context, browser } = S; const mem = {};
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const AF = Object.getPrototypeOf(async function(){}).constructor;
http.createServer((q, r) => { let b=''; q.on('data', d => b+=d); q.on('end', async () => {
  try { const f = new AF('page','shot','problems','context','sleep','mem', b); const v = await Promise.race([f(page,shot,problems,context,sleep,mem), sleep(100000).then(()=>'TIMEOUT')]);
    r.end((typeof v === 'string' ? v : JSON.stringify(v, null, 1)) ?? 'ok'); } catch (e) { r.end('ERR ' + e.stack.slice(0,600)); } }); }).listen(port, '127.0.0.1');
console.log('held');
