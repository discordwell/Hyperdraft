// Paints the machine hall in a browser: each shop's half for a desk and a phone, and the bench. $WORK/hall, see cut.py.
import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
const out = `${process.env.WORK ?? 'work'}/hall`
mkdirSync(out, { recursive: true })
const browser = await chromium.launch(), page = await browser.newPage()
page.on('pageerror', (e) => console.log(String(e)))
await page.goto(new URL('./hall.html', import.meta.url).href)
const save = (name, url) => writeFileSync(`${out}/${name}.webp`, Buffer.from(url.split(',')[1], 'base64'))
for (const phone of [false, true]) for (const shop of ['forge', 'mirth', 'ethos', 'bulwark']) {
  const made = await page.evaluate(([phone, shop]) => window.bake(phone, shop, shop), [phone, shop]), size = phone ? 'phone' : 'desk'
  for (const side of ['left', 'right']) save(`${size}-${shop}-${side}`, made[side])
  if (shop === 'forge') save(`${size}-bench`, made.bench)
}
await browser.close()
