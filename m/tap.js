const t = await page.evaluate(() => [...document.querySelectorAll('.ty-fig')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.thing, e.dataset.can ?? null, Math.round(r.x + r.width/2), Math.round(r.y + r.height * .6), e.getAttribute('aria-label')] }));
const c = t.find((x) => /Hired/.test(x[4] ?? '')) ?? t.find((x) => x[1] === 'spot');
await page.touchscreen.tap(c[2], c[3]); await wait(1500); await shot('s4-'+size);
const words = await page.evaluate(() => [...document.querySelectorAll('.ty-buttons button')].map((b) => b.innerText));
await page.touchscreen.tap(c[2], c[3]); await wait(2000); await shot('s5-'+size);
return [t, c, words, await page.evaluate(() => document.querySelector('.mx-asked')?.innerText)]
