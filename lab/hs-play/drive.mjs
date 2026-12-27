import { open } from '~/tools/browse.mjs';
import http from 'node:http';
import { appendFileSync } from 'node:fs';
const b = await open({ size: 'desk', delay: 0, dir: '~/lab/hs-play/shots' });
const { page, shot } = b; const m = page.mouse; let n = 0;
const wait = (t) => new Promise((r) => setTimeout(r, t));
const at = async (x, y, t = 500) => { await m.move(x, y, { steps: 6 }); await wait(t); };
const click = async (x, y, t = 900) => { await at(x, y, 120); await m.down(); await wait(60); await m.up(); await wait(t); };
// press, travel, (optionally stop to look), let go
const drag = async (x, y, X, Y, { look, t = 1500 } = {}) => { await at(x, y, 200); await m.down(); await wait(80); await m.move((x + X) / 2, (y + Y) / 2, { steps: 8 }); await m.move(X, Y, { steps: 8 }); await wait(350); if (look) await shot(look); await m.up(); await wait(t); };
const text = () => page.evaluate(() => document.body.innerText);
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer((q, r) => { let s = ''; q.on('data', (d) => (s += d)); q.on('end', async () => {
  try { const out = await new AF('b', 'page', 'm', 'shot', 'wait', 'at', 'click', 'drag', 'text', s)(b, page, m, shot, wait, at, click, drag, text);
    r.end((typeof out === 'string' ? out : JSON.stringify(out) ?? '') + '\n'); } catch (e) { r.end('ERR ' + e.message.slice(0, 500) + '\n'); } }); }).listen(8977, '127.0.0.1');
