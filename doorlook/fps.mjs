import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const [port, ...games] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const game of games) {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(); await p.goto(`${base}/draft/${game}`);
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id; }, { game, level: 'regular', seed: 3 });
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000);
  const count = (css) => p.evaluate(async (css) => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); await new Promise((r) => setTimeout(r, 400)); let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 3300)); s.remove(); return Math.round(n / 3 * 10) / 10; }, css);
  const out = { all: await count('') };
  if (game === 'hearthstone') { out.nofire = await count('.hs-mouth{display:none!important}'); out.still = await count('*,*::before,*::after{animation:none!important}'); out.stillnofilter = await count('*,*::before,*::after{animation:none!important;filter:none!important;backdrop-filter:none!important}'); out.fireonly = await count('.t-end{animation:none!important}'); }
  await p.screenshot({ path: `/tmp/doorlook/fps-${game}.png` });
  out.running = await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const k = (a.animationName ?? 'transition') + ' ' + (a.effect.target?.className?.toString().slice(0, 30) ?? ''); m[k] = (m[k] ?? 0) + 1; } return m; });
  console.log(game, JSON.stringify(out)); await c.close();
}
await b.close();
