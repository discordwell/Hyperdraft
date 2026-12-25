import { open, SIZES } from '~/tools/browse.mjs';
SIZES.phone = { width: 844, height: 390 };
const at = 'http://127.0.0.1:5333', wait = (n) => new Promise((ok) => setTimeout(ok, n));
const draft = (hand, colours) => ['/api/layd', { scene: { mine: ['Soul Warden'], theirs: ['Pestermite'], hand, colours, lands: 8, their_lands: 3 }, decks: ['UB', 'WB'] }];
const runs = { draft: draft(['Swamp', 'Island', 'Doom Blade', 'Mulldrifter', 'Tragic Slip', 'Swamp'], 'UB') };
const { page, shot, problems, close } = await open({ size: 'phone', delay: 0 });
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'));
for (const [name, [u, b]] of Object.entries(runs)) {
  const id = await (await fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json(); console.log(name, id);
  await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 90000 }); await wait(5000);
  for (const e of await page.locator('[data-hand] [data-thing]').all()) {
    const label = await e.getAttribute('aria-label'), q = await e.boundingBox(); if (!q || !/Mulldrifter/.test(label ?? '')) continue;
    await page.touchscreen.tap(q.x + 20, Math.min(385, q.y + 60)); await wait(900);
    console.log(label.slice(0, 40), JSON.stringify(q), JSON.stringify(await page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [e.textContent.slice(0, 20), ...[b.left, b.top, b.right, b.bottom].map(Math.round)]; }; return { uses: [...document.querySelectorAll('.mx-uses[data-open] .mx-use:not([data-off])')].map(r), buttons: [...document.querySelectorAll('.t-controls .t-button, .mx-beside .t-button')].map(r) }; })));
    await shot(`side-${name}-${process.argv[2]}`); await page.keyboard.press('Escape'); await wait(500);
  }
}
console.log(await problems()); await close();
