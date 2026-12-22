import http from 'node:http';
const { open } = await import('~/tools/browse.mjs');
const S = {}; const base = 'http://127.0.0.1:8415';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
http.createServer(async (q, r) => {
  let b = ''; for await (const c of q) b += c;
  try {
    const f = new (Object.getPrototypeOf(async function(){}).constructor)('S','open','base','sleep', b);
    const out = await Promise.race([f(S, open, base, sleep), sleep(170000).then(()=> 'TIMEOUT')]);
    r.end(typeof out === 'string' ? out : JSON.stringify(out, null, 1) ?? 'ok');
  } catch (e) { r.end('ERR ' + (e.stack||e).slice(0,1500)); }
}).listen(8416, '127.0.0.1');
process.on('unhandledRejection', e => console.log('UR', e));
