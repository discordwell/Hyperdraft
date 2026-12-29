import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM + '/')('playwright');
const [game, size] = process.argv.slice(2), touch = size === 'side';
const b = await chromium.launch(), viewport = touch ? { width: 844, height: 390 } : { width: 1440, height: 900 };
const end = Date.now() + 40000;
for (let i = 0; i < 3 && Date.now() < end; i++) {
  const c = await b.newContext({ viewport, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(8000); const seen = []; p.on('request', (r) => { if (r.method() === 'POST') seen.push(new URL(r.url()).pathname.slice(-40) + ' ' + (r.postData() ?? '').slice(0, 90)); });
  try {
    await p.goto(`http://127.0.0.1:${process.env.PORT ?? 8403}/draft/${game}`); await p.waitForTimeout(1200);
    await p.locator('button', { hasText: /regular/i }).first().click();
    await p.waitForSelector('.t-play'); await p.waitForTimeout(Number(process.env.AT ?? 5000));
    const id = p.url().split('/').pop();
    const look = () => p.evaluate(() => [...document.querySelectorAll('.t-play button')].filter((e) => e.offsetWidth > 70 && !e.disabled && e.offsetHeight > 26).map((e) => (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 24)).filter(Boolean).slice(0, 8));
    const before = await look();
    await p.screenshot({ path: `shots/press-${game}-${size}-${i}.png` });
    const big = p.locator('.dp-first-go, .t-controls .t-end').first(), said = (await big.textContent())?.trim(), box = await big.boundingBox();
    if (touch) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); else await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await p.waitForTimeout(Number(process.env.GAP ?? 180)); if (touch) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); else await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(1500);
    const after = (await p.locator('.t-controls .t-end').first().textContent().catch(() => '?'))?.trim();
    const lies = await p.evaluate(() => document.querySelectorAll('[data-reads-first]').length); await p.screenshot({ path: `shots/pressed-${game}-${size}.png` });
    const told = seen.filter((u) => /move|act|play|step/i.test(u)).slice(0, 4);
    console.log(game, size, id.slice(0, 8), JSON.stringify({ before, pressed: said, after, lies, told, posts: seen.slice(-3) }));
  } catch (e) { console.log(game, size, 'could not:', e.message.split('\n')[0]); }
  await c.close();
}
await b.close();
