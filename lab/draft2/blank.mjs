import { open } from '~/tools/browse.mjs';
const at = 'http://127.0.0.1:5183', { page, close } = await open({ size: process.argv[2] ?? 'phone', delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const id = await fetch(at + '/api/layd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene: { mine: ['Healer\'s Hawk'], theirs: ['Serendib Efreet', 'Grave Titan'], hand: ['Swamp'], colours: 'WB', their_lands: 5 } }) }).then((r) => r.json());
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 60000 }); await wait(4000);
await page.evaluate(() => {
  window.__log = []; const t0 = performance.now();
  new MutationObserver((all) => { for (const m of all) for (const n of m.addedNodes) for (const i of n.querySelectorAll?.('.mx-unit img') ?? []) {
    const t = performance.now(), row = { who: i.closest('[data-thing]')?.getAttribute('aria-label') ?? '', where: i.closest('.mx-lanes') ? 'lanes' : 'row', at: Math.round(t - t0), complete: i.complete, natural: i.naturalWidth, decoding: i.decoding, src: i.currentSrc.slice(-60) }; window.__log.push(row);
    if (!i.complete) i.addEventListener('load', () => { row.loaded = Math.round(performance.now() - t); });
  } }).observe(document.body, { childList: true, subtree: true });
});
await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /^End turn/.test(b.textContent.trim()))?.click());
await wait(9000); console.log((await page.evaluate(() => window.__log)).map((r) => JSON.stringify(r)).join('\n')); await close();
