// heavy.mjs port scene [ms] [size] : a laid moment, not filmed but traced: each fifth of a second, how many pictures and what one cost. CSS= adds a style. OFF=sel|rule,... 
import { open } from '~/tools/browse.mjs';
import { SCENES } from './scenes.mjs';
const [port, scene, ms = '2600', size = 'desk'] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, phone = size === 'phone', B = +(process.env.B || 200);
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const post = async (u, b) => (await fetch(`${at}${u}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
const id = await post(s.d ? '/api/layd' : '/api/lay', s.d ?? s.lay);
await page.goto(`${at}/play/${id}`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg', 'draft']))); await page.reload(); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(4000);
if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
const press = (re) => page.evaluate((r) => { const b = [...document.querySelectorAll('button')].find((b) => new RegExp(r).test(b.textContent.trim()) || new RegExp(r).test(b.getAttribute('aria-label') ?? '')); b?.click(); return b ? 'pressed ' + b.textContent : 'NOT THERE'; }, re).then((x) => console.log(x));
for (const p of s.pre ?? []) { await press(p); await wait(1800); }
let act;
if (s.move && !s.move.startsWith('^')) {
  const [name, x, y] = s.move.split('@'), box = await page.locator('.t-hand-card', s.nth !== undefined ? {} : { hasText: name }).nth(s.nth ?? 0).boundingBox();
  const [a, b] = [box.x + box.width / 2, box.y + box.height * 0.3], to = [phone ? (s.phone?.[0] ?? 200) : +x || 900, phone ? (s.phone?.[1] ?? 430) : +y || 560];
  await page.mouse.move(a, b); await wait(400); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(...to, { steps: 14 }); await wait(900); act = () => page.mouse.up();
} else act = () => press(s.move ?? '^Attack|^All attack');
const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('DOM.getDocument', { depth: 0 }); let tree = []; cdp.on('LayerTree.layerTreeDidChange', ({ layers }) => { if (layers) tree = layers; });
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.ty canvas')].map((c) => { const r = c.getBoundingClientRect(); return [c.className, c.width, c.height, r.width.toFixed(1), r.height.toFixed(1)].join(' '); }))));
await cdp.send('LayerTree.enable'); await act();
let was = 0; for (const t of (process.env.AT ?? '300,700').split(',').map(Number)) { await wait(t - was); was = t; const now = tree.slice(); const rows = [];
  for (const l of now) { if (!l.drawsContent && !l.paintCount) continue; let name = '?'; if (l.backendNodeId) try { const { node } = await cdp.send('DOM.describeNode', { backendNodeId: l.backendNodeId }); const c = (node.attributes ?? []); name = `${node.nodeName}.${c[c.indexOf('class') + 1] ?? ''}`; } catch { name = 'gone'; } rows.push([l.width * l.height / 1e3, `${Math.round(l.width)}x${Math.round(l.height)} ${l.transform ? 'T' : ' '} ${name.slice(0, 70)}`]); }
  rows.sort((a, b) => b[0] - a[0]); console.log(`-- at ${t}: ${rows.length} layers, ${(rows.reduce((a, r) => a + r[0], 0) / 1614).toFixed(1)} screens`); for (const [k, r] of rows.slice(0, +(process.env.N ?? 24))) console.log(`${String(Math.round(k)).padStart(6)}k ${r}`); }
await close();
