// look.mjs <name> "<size;size>" "<steps>"   size: desk, lap (1280x720), side (844x390), phone, small (360x640), mid (1440x900), or WxH[p]; steps by |: go=/path, wait=ms, shot[=name[,x,y,w,h]], you=<deck>, foe=<deck>, press=Regular, film[=width], cut, move=x,y, tap=x,y, eval=js, errs, seen=json for localStorage
import { createRequire } from 'module'
import { film, listenIn } from '~/tools/film.mjs'
const { chromium } = createRequire('~/tools/')('playwright')
const SIZES = { desk: [1728, 934], lap: [1280, 720], side: [844, 390, 1], phone: [390, 844, 1], small: [360, 640, 1], mid: [1440, 900], big: [2560, 1300], tablet: [820, 1180, 1] }
const [, , name, sizes, todo] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:8798', wait = (ms) => new Promise((r) => setTimeout(r, ms)), dir = '~/lab/cats19/shots'
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const size of sizes.split(';')) {
  const m = /^(\d+)x(\d+)(p?)$/.exec(size), [w, h, touch] = m ? [+m[1], +m[2], m[3] ? 1 : 0] : SIZES[size]
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: +(process.env.DPR ?? 1), reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' }), page = await c.newPage(), wrong = []
  page.setDefaultTimeout(40000)
  if (process.env.SLOW) await (await c.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW })
  if (process.env.LINE) { const [lat, mbit] = process.env.LINE.split(',').map(Number), l = await c.newCDPSession(page); await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 }) }
  page.on('console', (e) => e.type() === 'error' && wrong.push(e.text().slice(0, 400))); page.on('pageerror', (e) => wrong.push(String(e).slice(0, 400)))
  await page.addInitScript((kept) => { try { for (const [k, v] of Object.entries(kept)) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)) } catch { /* */ } }, { 'hyperdraft:table:intro': ['cats'], ...JSON.parse(process.env.KEPT ?? '{}') })
  await listenIn(page); let f = null, n = 0
  const press = async (loc) => { f?.mark('press'); await (touch ? loc.first().tap({ force: true }) : loc.first().click({ force: true })) }
  for (const s of todo.split('|').filter(Boolean)) {
    const [what, ...r] = s.split('='), arg = r.join('=')
    if (what === 'go') { await page.goto(base + (arg || '/draft/cats')); await page.waitForSelector('.t-start, .t-play, .shelf-box') }
    if (what === 'goes') await page.goto(base + arg, { waitUntil: 'commit' })
    if (what === 'wait') await wait(+arg)
    if (what === 'shot') { const [k, x, y, sw, sh] = arg.split(','); await page.screenshot({ path: `${dir}/${name}-${size}${k ? `-${k}` : n ? `-${n}` : ''}.jpg`, type: 'jpeg', quality: 86, ...(x ? { clip: { x: +x, y: +y, width: +sw, height: +sh } } : {}) }); n++ }
    if (what === 'you' || what === 'foe') await press(page.locator('.t-seat').nth(what === 'you' ? 0 : 1).getByRole('radio', { name: arg }))
    if (what === 'press') await press(page.getByRole('button', { name: arg, exact: true }))
    if (what === 'click') await press(page.locator(arg))
    if (what === 'move') { const [x, y] = arg.split(',').map(Number); await page.mouse.move(x, y, { steps: 6 }) }
    if (what === 'tap') { const [x, y] = arg.split(',').map(Number); f?.mark(`tap ${arg}`); await (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)) }
    if (what === 'film') f = await film(page, `${dir}/${name}-${size}-film`, { width: +(arg || (w < 700 ? w : 864)) })
    if (what === 'mark') f?.mark(arg)
    if (what === 'cut') { console.log(size, JSON.stringify(await f.end())); f = null }
    if (what === 'eval') console.log(size, JSON.stringify(await page.evaluate(arg)))
    if (what === 'for') await page.waitForSelector(arg)
    if (what === 'errs') console.log(size, wrong.splice(0).join('\n'))
  }
  if (f) console.log(size, JSON.stringify(await f.end()))
  if (wrong.length) console.log(size, 'WRONG', [...new Set(wrong)].join('\n'))
  await c.close()
}
await b.close()
