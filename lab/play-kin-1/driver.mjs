// persistent page: POST js body to :9413/<desk|phone>, runs with {page, shot, problems, S}
import http from 'node:http';
import { open } from '~/tools/browse.mjs';
const sess = {};
const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => b += d); q.on('end', async () => {
    const k = q.url.slice(1);
    try {
      if (!sess[k]) { sess[k] = await open({ size: k.startsWith('phone') ? 'phone' : 'desk', delay: 60, dir: '~/lab/play-kin-1/shots' }); sess[k].S = {}; }
      const s = sess[k];
      const out = await new AsyncF('page', 'shot', 'problems', 'S', 'context', b)(s.page, s.shot, s.problems, s.S, s.context);
      r.end((typeof out === 'string' ? out : JSON.stringify(out, null, 1)) ?? 'undefined');
    } catch (e) { r.end('ERR ' + String(e).slice(0, 800)); }
  });
}).listen(9413, '127.0.0.1');
