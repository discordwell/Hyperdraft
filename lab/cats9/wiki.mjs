import { open } from '~/tools/browse.mjs'
// node wiki.mjs <desk|phone> <name> [anchor]: the whole page, or one part of it, in slices of 3000 px
const { size = 'desk', name = 'wiki', from = '' } = { size: process.argv[2], name: process.argv[3], from: process.argv[4] }
const { page, problems, close } = await open({ size, delay: 0 })
await page.goto((process.env.BASE ?? 'http://127.0.0.1:9695') + '/draft/cats/wiki'); await page.waitForTimeout(5000)
const w = page.viewportSize().width
const h = await page.evaluate(() => Math.max(...[...document.querySelectorAll('*')].map(e => e.scrollHeight)))
await page.setViewportSize({ width: w, height: Math.min(h + 200, 30000) }); await page.waitForTimeout(12000)
const top = from ? await page.evaluate((a) => ([...document.querySelectorAll('h2, h3')].find((h) => h.textContent.trim() === a) ?? document.getElementById(a)).getBoundingClientRect().top - 20, from) : 0
const step = size === 'desk' ? 1500 : 1400
const n = Number(process.argv[5] ?? 3)
for (let i = 0; i < n; i++) { const y = top + i * step; if (y > h) break; await page.screenshot({ path: `~/lab/cats9/shots/${name}-${i}.png`, clip: { x: 0, y, width: w, height: step } }) }
const raw = await page.evaluate(() => document.body.innerText.match(/\{[a-z][^}]*\}/g))
console.log(h, 'raw tokens:', raw, (await problems()).join('\n')); await close()
