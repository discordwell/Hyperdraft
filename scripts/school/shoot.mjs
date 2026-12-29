// Pictures of a page or a board: node scripts/school/shoot.mjs ADDRESS OUT.png [WIDTH HEIGHT] [dark] [full] [wait=MS]
// PLAYWRIGHT_FROM: where `playwright` lies (~/tools).
import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.env.PLAYWRIGHT_FROM ?? `${process.env.HOME}/tools`, 'x.js'))('playwright')
const [address, out, width = '1280', height = '900', ...more] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const page = await browser.newPage({ viewport: { width: +width, height: +height }, colorScheme: more.includes('dark') ? 'dark' : 'light' })
page.on('pageerror', (e) => console.log('page error:', String(e).slice(0, 300)))
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 200)))
await page.goto(address)
await page.waitForTimeout(+(more.find((x) => x.startsWith('wait='))?.slice(5) ?? 600))
await page.evaluate(() => document.activeElement?.blur()); await page.mouse.move(+width / 2, 6); await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (e.children.length === 0 && e.textContent.trim() === 'Pause') (e.closest('[role=tooltip]') ?? e).style.visibility = 'hidden' }); await page.waitForTimeout(400) // no hint stands open in the picture
const wide = await page.evaluate(() => document.documentElement.scrollWidth)
if (wide > +width) console.log(`the page is ${wide} wide in ${width}`)
await page.screenshot({ path: out, fullPage: more.includes('full') })
await browser.close()
