// still.mjs port scene [size] [css] : a still of a laid scene before its act, and the act half done when ACT ms are given
import { open } from '~/tools/browse.mjs';
import { SCENES } from './scenes.mjs';
const [port, scene, size = 'desk'] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, s = SCENES[scene], { page, close } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const id = await (await fetch(`${at}${s.d ? '/api/layd' : '/api/lay'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(s.d ?? s.lay) })).json();
await page.goto(`${at}/play/${id}`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg', 'draft']))); await page.reload(); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(4500);
await page.screenshot({ path: `./still/${scene}-${size}-${port}.png` });
if (s.move && !s.move.startsWith('^')) { const [name, x, y] = s.move.split('@'), b = await page.locator('.t-hand-card', { hasText: name }).first().boundingBox(); const phone = size === 'phone';
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * .3); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y - 40, { steps: 5 }); await page.mouse.move(phone ? (s.phone?.[0] ?? 200) : +x, phone ? (s.phone?.[1] ?? 430) : +y, { steps: 12 }); await wait(700); await page.screenshot({ path: `./still/${scene}-${size}-${port}-held.png` }); }
await close();
