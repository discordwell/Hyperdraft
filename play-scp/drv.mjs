import http from 'node:http';
import { open } from '~/tools/browse.mjs';
const [size, port] = [process.argv[2], +process.argv[3]];
const b = await open({ size, delay: 60, dir: '$LEAD/reports/shots' });
const { page, shot, problems } = b; const S = {};
const AF = Object.getPrototypeOf(async function(){}).constructor;
http.createServer((q, r) => { let d=''; q.on('data', c => d+=c); q.on('end', async () => {
  try { const v = await new AF('page','shot','problems','S','b', d)(page, shot, problems, S, b); r.end(typeof v === 'string' ? v : JSON.stringify(v, null, 1) ?? 'ok'); }
  catch (e) { r.end('ERR ' + String(e).slice(0, 800)); } }); }).listen(port, '127.0.0.1');
