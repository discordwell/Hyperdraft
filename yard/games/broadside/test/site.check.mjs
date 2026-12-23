// The built site as a person meets it: node games/broadside/test/site.check.mjs [--phone] [--pictures DIR], from yard/ after
// `pnpm client:build --game broadside`. It serves the build under a sub-path as the host does, starts a run by the title's
// button, sails to a fight, lays a card, ends a turn, reloads, goes on, and holds the page's run against the saved one
// after each. It fails on any error of the page. About a minute.
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { extname, join, resolve } from 'node:path'

const yard = resolve(import.meta.dirname, '../../..'), dist = join(yard, 'packages/shell/dist/broadside'), AT = '/roguelike/broadside/', arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null), phone = process.argv.includes('--phone'), pictures = arg('--pictures')
const { chromium } = createRequire(join(yard, 'packages/shell/package.json'))('@playwright/test'), cache = join(homedir(), '.cache/ms-playwright')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const server = createServer((q, r) => { if (q.url === `${AT}runlog`) return r.writeHead(204).end() // the host keeps the runs
  const p = decodeURIComponent(q.url.split('?')[0]), f = p.startsWith(AT) && join(dist, p.slice(AT.length) || 'index.html'); if (!f || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream' }); createReadStream(f).pipe(r) })
await new Promise((go) => server.listen(0, '127.0.0.1', go))
const address = `http://127.0.0.1:${server.address().port}${AT}`
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errors = []
const must = (is, why) => { if (!is) throw new Error(why) }
try {
  const page = await browser.newPage(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } })
  page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 700))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 700))); page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  let n = 0; const shot = async (name) => { if (pictures) await page.screenshot({ path: join(pictures, `${phone ? 'phone' : 'desk'}-${++n}-${name}.png`) }) }
  const press = (l) => (phone ? l.tap() : l.click()), title = (c) => page.locator(`[data-control="${c}"]`)
  const game = () => page.frameLocator('[data-region=play]'), frame = () => page.frames().find((f) => f !== page.mainFrame()), T = (f, a) => frame().evaluate(f, a)
  const there = async () => { await page.waitForSelector('[data-region=play]', { state: 'attached' }); for (let i = 0; i < 200; i++) { if (await T(() => !!window.table?.road).catch(() => false)) return; await page.waitForTimeout(200) } throw new Error('the page never came') }
  /** The run as it is saved, and as the page has it. */
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('yard.broadside.save')).state), mine = () => T(() => JSON.parse(JSON.stringify(window.table.road.state)))
  const agree = async (when) => { const [a, b] = [JSON.stringify(await saved()), JSON.stringify(await mine())]; must(a === b, `the page and the saved run differ ${when}`) }
  const rest = () => frame().waitForFunction(() => !window.table.busy, null, { timeout: 60000 })

  await page.goto(address); await title('new-hard').waitFor(); await page.waitForTimeout(800); await shot('title')
  await press(title('new-hard')); await there(); await page.waitForTimeout(2500); await shot('first')
  // whatever is told first can be left: the page's own button for it, then the run stands there
  for (let i = 0; i < 20 && !(await T(() => window.table.road.on)); i++) { const skip = game().getByRole('button', { name: /skip|leave|enough|done|close/i }).first(); if (await skip.count()) await press(skip); await page.waitForTimeout(400) }
  must(await T(() => window.table.road.on), 'the first lesson could not be left'); await page.waitForTimeout(2500); await shot('quay'); await agree('at her quay')
  // to the first fight, by the keys the page itself presses
  const sail = async () => { for (let i = 0; i < 80 && (await mine()).place === 'stop'; i++) { const done = await T(() => { const r = window.table.road, all = r.rules.legal(r.state).map((k) => k.key), key = all.includes('sail') ? 'sail' : ['card:0', 'part:leave', 'answer:', 'keep:', 'next:', 'after:'].map((k) => all.find((q) => q.startsWith(k) && !(k === 'answer:' && r.state.want.answer) && !(k === 'keep:' && r.state.want.keep?.[q.slice(5)] !== undefined))).filter((q, j) => q && (j || r.state.want.card === undefined))[0]; r.act(key); return key }); await page.waitForTimeout(done === 'sail' ? 4500 : 60) } }
  await sail(); must((await mine()).place === 'fight', 'no fight came'); await rest(); await page.waitForTimeout(1500); await agree('as the fight begins'); await shot('fight')
  // a card laid by hand: lifted, then put down where the page lights a place
  const before = JSON.stringify((await mine()).fight), place = await T(() => { const t = window.table, k = t.keys().map((key) => key).find((key) => /^card:/.test(key)); return k })
  must(place, 'no card can be laid'); const uid = await T(() => { const c = [...document.querySelectorAll('.tb-hand .card:not(.off):not(.fixed)')][0]; return c.dataset.uid })
  await press(game().locator(`.tb-hand .card[data-uid="${uid}"]`)); await page.waitForTimeout(400); await shot('lifted')
  const at = await T(() => { const s = window.table.spots().find((q) => q.pts?.length); return s?.pts[0] }); if (phone) await page.touchscreen.tap(...at); else await page.mouse.click(...at)
  await page.waitForTimeout(900); must(JSON.stringify((await mine()).fight) !== before, 'the press on the board laid nothing'); await agree('after a card'); await shot('laid')
  await press(game().locator('[data-do=undo]')); await page.waitForTimeout(500); must(JSON.stringify((await mine()).fight) === before, 'Undo did not bring the board back'); await agree('after Undo')
  await T((k) => void window.table.press(k), place); await page.waitForTimeout(700); await agree('after a card')
  await press(game().locator('[data-do=end]')); await rest(); await page.waitForTimeout(1500); await agree('after the turn'); await shot('turn')
  const stood = JSON.stringify(await saved())
  await page.reload(); await title('continue').waitFor(); await page.waitForTimeout(600); await shot('title-saved'); await press(title('continue')); await there(); await page.waitForTimeout(2500)
  must(JSON.stringify(await mine()) === stood, 'the run did not open where it stood'); await shot('again')
  if ((await mine()).place === 'fight') { await press(game().locator('[data-do=end]')); await rest(); await page.waitForTimeout(800); await agree('after a turn of the opened run') }
  await press(game().locator('[data-do=menu]').first()); await page.locator('[data-control=to-title]').waitFor(); await page.waitForTimeout(400); await shot('menu'); await press(title('to-title')); await title('continue').waitFor()
  must(!errors.length, errors.join('\n')); console.log(`holds: ${phone ? 'by touch at 844 by 390' : 'at 1728 by 934'}, a run began, a card was laid, taken back and laid, a turn ended, the page was read again and the run went on, no error`)
} catch (e) { console.error(e.message, errors.length ? `\nThe page said:\n${errors.join('\n')}` : ''); process.exitCode = 1 } finally { await browser.close(); server.close() }
