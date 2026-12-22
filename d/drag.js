const id = 'RUN';
await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(2500);
if (await page.locator('[data-wrap]').count()) { await shot('sealed-' + size); await page.locator('.dr-go').click(); await wait(1600) }
const cards = page.locator('[data-pack-card]');
const a = await cards.nth(size === 'desk' ? 2 : 0).boundingBox();
await page.mouse.move(a.x + a.width / 2, a.y + 120); await page.mouse.down();
const m = await page.locator('.dr-slices').boundingBox();
await page.mouse.move(m.x + m.width * .5, m.y + 60, { steps: 8 }); await wait(700); await shot('held-' + size);
await page.mouse.up(); await wait(700); await shot('one-' + size);
await cards.nth(size === 'desk' ? 4 : 0).click(); await wait(600); await shot('two-' + size);
await page.locator('.dr-go').click(); await wait(230); await shot('pass-' + size); await wait(480); await shot('come-' + size); await wait(1000); await shot('next-' + size);
