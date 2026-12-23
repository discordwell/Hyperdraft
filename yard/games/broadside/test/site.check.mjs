// The built site as a person meets it: node games/broadside/test/site.check.mjs [--phone] [--match | --act N] [--pictures DIR], from yard/ after
// `pnpm client:build --game broadside`. It serves the build under a sub-path as the host does, starts a run by the title's
// button, looks at the lessons and leaves them (before the run, from the drawer on the map and in a fight), goes to a fight,
// lays a card, ends a turn, reloads, goes on, and holds the page's run against the saved one after each. It fails on any
// error of the page. About two minutes.
// --match: instead of all that a fight is won with its last key, then a match, from a run that stands before its first
// captain: he orders, a turn is played, the page is read again before he has ordered and after it, and it is the same match.
// --act N [--from A] [--to B] [--seed S]: instead of all that act N is sailed by the strong player's advice, act.mjs. It ends with "act N done",
// or names the stop where nothing could be pressed. A whole act takes some minutes: two halves run side by side.
// --run [--regular]: instead of all that one whole run, from the first lesson to the last page, act.mjs `whole`. About ten minutes.
// --speed [--slow N] [--net MBIT] [--reads S]: instead of all that how long it is from the link to the first press that does something, speed.mjs.
// --title: takes the picture behind the title, client/title.webp, of the ships as the build has them.
import { createReadStream, existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import * as fight from '../play/grid/shadow/rules.mjs'
import { road } from '../play/run/road.mjs'
import { sail as sailAct, whole } from './act.mjs'
import { speed } from './speed.mjs'

const yard = resolve(import.meta.dirname, '../../..'), dist = join(yard, 'packages/shell/dist/broadside'), AT = '/roguelike/broadside/', arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null), phone = process.argv.includes('--phone'), pictures = arg('--pictures')
const { chromium } = createRequire(join(yard, 'packages/shell/package.json'))('@playwright/test'), cache = join(homedir(), '.cache/ms-playwright')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const server = createServer((q, r) => { if (q.url === `${AT}runlog`) return r.writeHead(204).end() // the host keeps the runs
  const p = decodeURIComponent(q.url.split('?')[0]), f = p.startsWith(AT) && join(dist, p.slice(AT.length) || 'index.html'); if (!f || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream', 'cache-control': p.startsWith(`${AT}assets/`) ? 'public, max-age=31536000, immutable' : 'no-cache' }); createReadStream(f).pipe(r) })
await new Promise((go) => server.listen(0, '127.0.0.1', go))
const address = `http://127.0.0.1:${server.address().port}${AT}`
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errors = []
const shows = process.argv.includes('--title'), act = arg('--act'), run = process.argv.includes('--run'), begins = `new-${process.argv.includes('--regular') ? 'regular' : 'hard'}`, match = shows || !!act || run || process.argv.includes('--match')
const R = road(fight)
/** The first run played by lot in which this is so: how it stood there, and one key before. */
function lot(is) {
  for (let seed = 1; seed < 300; seed++) { let s = R.start(seed, 'hard'), n = seed; for (let i = 0; i < 4000 && !s.end; i++) { const keys = R.legal(s).map((k) => k.key); n = (Math.imul(n, 1103515245) + 12345) >>> 0; const key = keys.includes('sail') ? 'sail' : keys[(n >>> 8) % keys.length], was = s; s = R.step(s, key).state; if (is(s, was)) return { s, was, key } } }
  throw new Error('no run came there')
}
const CELL = 0.03 // of the page's width: what a cell has at least where the board has the eye
const must = (is, why) => { if (!is) throw new Error(why) }
check: try {
  const page = await browser.newPage(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 }, deviceScaleFactor: shows ? 1.5 : 1 })
  page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 700))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 700))); page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  let n = 0; const shot = async (name) => { if (pictures) await page.screenshot({ path: join(pictures, `${phone ? 'phone' : 'desk'}-${++n}-${name.replaceAll(' ', '-')}.png`) }) }
  const press = (l) => (phone ? l.tap() : l.click()), title = (c) => page.locator(`[data-control="${c}"]`)
  const game = () => page.frameLocator('[data-region=play]'), frame = () => page.frames().find((f) => f !== page.mainFrame()), T = (f, a) => frame().evaluate(f, a)
  const there = async () => { await page.waitForSelector('[data-region=play]', { state: 'attached' }); for (let i = 0; i < 200; i++) { if (await T(() => !!window.table?.road).catch(() => false)) return; await page.waitForTimeout(200) } throw new Error('the page never came') }
  /** The run as it is saved, and as the page has it. */
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('yard.broadside.save')).state), mine = () => T(() => JSON.parse(JSON.stringify(window.table.road.state)))
  const agree = async (when) => { const [a, b] = [JSON.stringify(await saved()), JSON.stringify(await mine())]; must(a === b, `the page and the saved run differ ${when}`) }
  const rest = () => frame().waitForFunction(() => !window.table.busy, null, { timeout: 40000 }).catch(async (e) => { await shot('stuck'); throw new Error(`the page never came to rest: ${JSON.stringify(await T(() => ({ guided: window.table?.guided, on: window.table?.road?.on, place: window.table?.road?.state?.place, busy: window.table?.busy, turn: window.table?.state?.turn, waits: window.table?.state?.waits })).catch((e) => String(e)))}, ${e.message}`) })

  if (process.argv.includes('--speed')) { await speed({ page, address, phone, shot }, { slow: +(arg('--slow') ?? 4), net: +(arg('--net') ?? 0), reads: +(arg('--reads') ?? 0) }); if (errors.length) throw new Error(errors.join('\n')); break check }
  await page.goto(address); await title('new-hard').waitFor(); await page.waitForTimeout(800); await shot('title')
  await press(title(begins)); await there(); await page.waitForTimeout(2500); await shot('first')
  const over = async () => { must(!errors.length, errors.join('\n')) }
  if (match) {
    /** The run opened again from what is saved: it stands where it stood. state: this one is put in its place first, from another page of the site, for the shell saves its own run as it goes. */
    const again = async (state) => { if (state) { await page.goto(`${address}wiki/index.html`); await page.evaluate((s) => { localStorage.setItem('broadside.shadow.refresher', '1'); const k = 'yard.broadside.save'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), state: s, rec: null, undo: null })) }, state); await page.goto(address) } else await page.reload(); await title('continue').waitFor(); await press(title('continue')); await there(); if (state) must((await mine()).seed === state.seed && (await mine()).at === state.at, 'the run that was put in did not open') }
    const his = async () => (await saved()).match.keys.filter((k) => k.startsWith('his')), ordered = async (n) => { for (let i = 0; i < 150 && (await his()).length < n; i++) await page.waitForTimeout(200); must((await his()).length === n, `he has not ordered ${n} times`); must((await his()).every((k) => k.startsWith('his:')), 'the plain captain ordered: the real one failed'); await rest(); await agree(`after his orders ${n}`) }
    if (run) { await whole({ page, phone, T, saved, mine, agree, again, rest, shot, errors }); await over(); break check }
    if (act) { await sailAct({ page, phone, T, saved, mine, agree, again, rest, shot, errors }, { seed: +(arg('--seed') ?? 3), act: act - 1, from: +(arg('--from') ?? 0), to: +(arg('--to') ?? 99) }); await over(); break check }
    if (shows) { // the picture behind the title, taken of the look's own ships as a match begins, she whole; whoever takes it anew looks at it
      const { s } = lot((s) => s.place === 'fight' && s.fight.captain); await again({ ...s, hull: s.of, fight: { ...s.fight, lights: s.fight.lightsMax } }); await ordered(1); await page.waitForTimeout(1500)
      await T(() => {
        const t = window.table, him = t.scene.where('him'), style = document.createElement('style'); style.textContent = '.tb > *:not(canvas){visibility:hidden!important}'; document.head.append(style)
        t.scene.lend(({ cam, space, ship, her }) => {
          const stays = new Set([her, space.scene.children.find((o) => o !== her && Math.hypot(o.position.x - him[0], o.position.z - him[1]) < 1), ...(ship.stays?.() ?? [])]); for (const o of space.scene.children) if (!o.isLight && !stays.has(o) && o.name !== 'sky' && o.type !== 'Object3D') o.visible = false
          return { still: false, leave() {}, frame(_, clock) { cam.aspect = innerWidth / innerHeight; cam.fov = 30; cam.near = 20; cam.far = 9000; cam.clearViewOffset(); cam.position.set(her.position.x - 530, 230, her.position.z - 530); cam.lookAt(her.position.x + 200, -60, her.position.z - 50); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); space.aim(cam, her.position.x + 200, her.position.z - 50, 900, { far: 0.3, w: innerWidth, h: innerHeight, px: 1 }); ship.frame(cam, clock); space.render(cam) } }
        })
      }); await page.waitForTimeout(3000)
      const png = (await page.screenshot()).toString('base64'), webp = await page.evaluate(async (d) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.82).split(',')[1] }, png)
      await over(); writeFileSync(join(import.meta.dirname, '../client/title.webp'), Buffer.from(webp, 'base64')); console.log(`client/title.webp is taken, ${Math.round(webp.length * 0.75 / 1024)} KB`); break check
    }
    // a fight that is won with the next key: the page of the stop comes, and the run goes on from it
    const wins = lot((s, was) => was.place === 'fight' && s.place === 'stop'); await again(wins.was); await rest(); await page.waitForTimeout(1500); await T((k) => void window.table.press(k), wins.key); await rest(); await page.waitForTimeout(3500); await shot('won')
    must(await T(() => [...document.querySelectorAll('.road')].some((e) => !e.hidden && e.offsetHeight > 0)), 'nothing came after a fight that was won'); must((await saved()).place === 'stop', 'the run did not go on after a fight that was won'); await agree('after a fight that was won')
    await again(lot((s) => s.place === 'fight' && s.fight.captain).s); await ordered(1); await page.waitForTimeout(2500); await shot('match'); const first = await saved()
    await again(); await rest(); must(JSON.stringify(await mine()) === JSON.stringify(first), 'after his orders the match did not open where it stood')
    await press(game().locator('[data-do=end]')); await rest(); await ordered(2); await page.waitForTimeout(1500); await shot('match-turn'); const second = await saved()
    // the same turn, read again while he still thinks: he comes to the same orders
    const before = R.step(first, 'end').state; await again(before); await ordered(2); must(JSON.stringify(await saved()) === JSON.stringify(second), 'he ordered something else when the page was read again'); await shot('match-again')
    // she breaks while nobody touches anything: where every picture is slow the clock all but stood then (pulse.js), and the page after the match came minutes late (2026-12-23)
    await T(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 300) }); await page.waitForTimeout(5000); const breaks = await T(() => { const t0 = performance.now(), s = () => Math.round((performance.now() - t0) / 100) / 10; return Promise.race([window.table.scene.dies('me').then(s), new Promise((go) => setTimeout(() => go(null), 25000))]) })
    must(breaks !== null, 'she breaks, and 25 s later whoever waits for it still waits'); console.log(`she breaks in ${breaks} s while nobody touches anything`)
    await over(); console.log(`holds: a match ${phone ? 'by touch' : 'on the desk'}, he ordered twice, the page was read again before and after his orders, and it is the same match, no error`); break check
  }
  /** The lessons, wherever they were opened: the board has the eye there, also when whatever the map had begun is long over, and she lies large in it. Then they are left, and what stood there stands there again. */
  const lesson = async (where) => {
    await page.waitForTimeout(3000); must(await T(() => window.table.guided && !window.table.road.on), `no lesson ${where}`); await shot(`lesson ${where}`)
    const wide = await T(() => { const { scene: sc, seen } = window.table, [x, y] = seen.me.at, [a, b] = [[x, y], [x + 1, y]].map((c) => sc.px(sc.flat(c))); return Math.hypot(a[0] - b[0], a[1] - b[1]) / innerWidth }); console.log(`a cell in the lesson ${where}: ${(wide * 100).toFixed(1)} of 100 of the page`)
    must(wide > CELL, `she is small in the lesson ${where}: the map still has the eye`)
    for (let i = 0; i < 20 && !(await T(() => window.table.road.on)); i++) { const skip = game().getByRole('button', { name: 'Skip' }).first(); if (await skip.count()) await press(skip); await page.waitForTimeout(400) }
    must(await T(() => window.table.road.on), `the lesson ${where} could not be left`); await page.waitForTimeout(2500); await agree(`after the lesson ${where}`)
  }
  const drawer = async () => { const over = game().locator('.tb-panel:not([hidden]) [data-do=menu]'); await press((await over.count()) ? over.first() : game().locator('[data-do=menu]:visible').first()); await page.locator('[data-control=to-title]').waitFor(); await page.waitForTimeout(400) }
  await lesson('before the run'); await shot('quay')
  await drawer(); await press(title('lesson')); await lesson('on the map')
  // to the first fight, by the keys the page itself presses: at every stop the shortest way to sail on
  const sail = async () => { for (let i = 0; i < 12 && (await mine()).place === 'stop'; i++) { must(await T(() => { const r = window.table.road, R = r.rules, seen = new Set(); let front = [[r.state, []]]; for (let deep = 0; deep < 8 && front.length; deep++) { const more = []; for (const [q, keys] of front) for (const { key } of R.legal(q)) { if (key === 'sail') { for (const k of [...keys, key]) r.act(k); return true } if (key === 'look') continue; const s = R.step(q, key).state, k = JSON.stringify(s.want); if (!seen.has(k)) { seen.add(k); more.push([s, [...keys, key]]) } } front = more } return false }), 'there is no way on from a stop'); await page.waitForTimeout(4500) } }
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
  await drawer(); await press(title('lesson')); await lesson('in a fight'); await shot('fight-again')
  const stood = JSON.stringify(await saved())
  await page.reload(); await title('continue').waitFor(); await page.waitForTimeout(600); await shot('title-saved'); await press(title('continue')); await there(); await page.waitForTimeout(2500)
  must(JSON.stringify(await mine()) === stood, 'the run did not open where it stood'); await shot('again')
  if ((await mine()).place === 'fight') { await press(game().locator('[data-do=end]')); await rest(); await page.waitForTimeout(800); await agree('after a turn of the opened run') }
  // the fight to its end, however it ends: then the page of the next stop is there, or the last page of the run
  for (let i = 0; i < 40 && (await saved()).place === 'fight'; i++) { await T(() => { const t = window.table; if (t.keys().includes('fire')) t.press('fire'); t.press('end') }); await page.waitForTimeout(150); await T(() => window.table.skip()); await rest(); await page.waitForTimeout(150) }
  const after = await saved(); must(after.place !== 'fight', 'the fight never ended'); // the picture holds on the ship that breaks, and after a match its last page waits for Go on
  for (let i = 0; i < 80 && JSON.stringify(await saved()) !== JSON.stringify(await mine()); i++) { const on = game().locator('[data-do=on]'); if (await on.isVisible().catch(() => false)) await press(on); await page.waitForTimeout(250) }
  await page.waitForTimeout(1000); await shot('after-the-fight'); await agree('after the fight')
  must(await T((end) => (end ? !document.querySelector('.tb-panel').hidden : [...document.querySelectorAll('.road')].some((e) => !e.hidden && e.offsetHeight > 0)), !!after.end), 'nothing came after the fight'); console.log(`after the fight: ${after.end ? 'the run is over' : `stop ${after.at}, ${after.hull} hull`}`)
  await drawer(); await shot('menu'); await press(title('to-title')); await title(after.end ? 'new-hard' : 'continue').waitFor()
  await over(); console.log(`holds: ${phone ? 'by touch at 844 by 390' : 'at 1728 by 934'}, a run began, a card was laid, taken back and laid, a turn ended, the page was read again and the run went on, no error`)
} catch (e) { console.error(e.message, errors.length ? `\nThe page said:\n${errors.join('\n')}` : ''); process.exitCode = 1 } finally { await browser.close(); server.close() }
