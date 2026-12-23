// node look.mjs <out> <match:WxH[:act,act…]> …   act: tap=<css>|click=<css>|shot=<name>|wait=<ms>|down=<css>|up|boxes=<css>
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const [, , out, ...jobs] = process.argv, D = `~/lab/ygo8/shots/${out}`; mkdirSync(D, { recursive: true })
const ids = JSON.parse(readFileSync('~/lab/ygo8/ids.json')), wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = process.env.BASE ?? 'http://127.0.0.1:9682'
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const job of jobs) { const [name, size, ...rest] = job.split('::'), acts = rest.join('::').split(';;').filter(Boolean), [w, h] = size.split('x').map(Number), touch = w < 1000
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), page = await context.newPage(), wrong = []
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 200)))
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]')); if (process.env.INIT) await page.addInitScript(process.env.INIT)
  await page.goto(`${base}/play/${ids[name]}`); await page.waitForSelector('.yg-court', { timeout: 60000 }); await wait(Number(process.env.FIRST ?? 3500))
  const shot = (n) => page.screenshot({ path: `${D}/${name}-${w}${n ? '-' + n : ''}.jpg`, type: 'jpeg', quality: 88 })
  if (!acts.length) await shot('')
  for (const a of acts) { const i = a.indexOf('='), [k, v] = i < 0 ? [a, ''] : [a.slice(0, i), a.slice(i + 1)]
    try {
      if (k === 'shot') await shot(v); else if (k === 'wait') await wait(+v)
      else if (k === 'tap') { const b = await page.locator(v).first().boundingBox({ timeout: 4000 }); const p = [b.x + b.width / 2, b.y + b.height / 2]; await (touch ? page.touchscreen.tap(...p) : page.mouse.click(...p)) }
      else if (k === 'at') { const p = v.split(',').map(Number); await (touch ? page.touchscreen.tap(...p) : page.mouse.click(...p)) }
      else if (k === 'boxes') console.log(name, w, v, await page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return `${String(e.className?.baseVal ?? e.className).slice(0, 30)}|${e.textContent.trim().slice(0, 40)} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` }).join('\n   '), v))
      else if (k === 'eval') console.log(name, w, await page.evaluate(v))
    } catch (e) { console.log(name, w, a, String(e).slice(0, 160)) } }
  if (wrong.length) console.log(name, w, 'WRONG', [...new Set(wrong)].slice(0, 4).join(' | ')); await context.close() }
await browser.close()
