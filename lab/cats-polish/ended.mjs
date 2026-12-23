// node ended.mjs <port> <id> <out> WxH ...: a match that is over, opened in windows of other sizes
import { open } from '~/tools/browse.mjs'
const [, , port, id, out, ...sizes] = process.argv
const { page, problems, close } = await open({ size: 'desk', delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])) } catch {} })
await page.goto(`http://127.0.0.1:${port}/play/${id}`)
for (const s of sizes) { const [width, height] = s.split('x').map(Number); await page.setViewportSize({ width, height }); await page.waitForSelector('.t-ending', { timeout: 20000 }); await page.waitForTimeout(1800); await page.screenshot({ path: `${out}-${s}.png` })
  console.log(s, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.cats-end button, .cats-end p, .cats-end h2')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || e.scrollWidth > e.clientWidth + 2) }).map((e) => e.textContent.slice(0, 30))))) }
console.log(await problems()); await close()
