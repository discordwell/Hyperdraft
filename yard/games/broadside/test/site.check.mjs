// The built site as a person meets it: node games/broadside/test/site.check.mjs [--phone] [--match | --act N] [--pictures DIR], from yard/ after
// `pnpm client:build --game broadside`. It serves the build under a sub-path as the host does, looks at the tutorial and leaves it
// (from the title, from the drawer on the map and in a fight), starts a run by the title's button, goes to a fight,
// lays a card, ends a turn, reloads, goes on, and holds the page's run against the saved one after each. On the title it reads which
// button is lit, and at the end it asks for another run there, takes that back, and begins it. It fails on any
// error of the page. About a minute; with --match and with --phone side by side it takes no longer.
// --match: instead of all that a fight is won with its last key, then a match, from a run that stands before its first
// captain: he orders, a turn is played, the page is read again before he has ordered and after it, and it is the same match.
// --act N [--from A] [--to B] [--seed S]: instead of all that act N is sailed by the strong player's advice, act.mjs. It ends with "act N done",
// or names the stop where nothing could be pressed. A whole act takes some minutes: two halves run side by side.
// --run [--regular]: instead of all that the tutorial and one whole run, to its last page, act.mjs `whole`. About ten minutes.
// --speed [--slow N] [--net MBIT] [--reads S]: instead of all that how long it is from the link to the first press that does something, speed.mjs.
// --boss NAME [--turns N]: instead of all that a boss is opened by himself, `?trial&start=NAME`, while a run lies saved: some turns are played (End turn, nothing else), and the saved run is the same. With --pictures one of each turn.
// --flat: instead of all that the title in a browser that gives no 3D. It says so and has no way to begin, also for whoever pressed one before the game's page was there. (26 December: Continue and Regular did nothing, and nothing said why.)
// --title: takes the picture behind the title, client/title.webp, of the first page as the build draws it, at its first moment. Whoever takes it anew looks at it, and builds again.
import { createReadStream, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { brotliCompressSync } from 'node:zlib'
import * as fight from '../play/grid/shadow/rules.mjs'
import { road } from '../play/run/road.mjs'
import { sailor } from '../play/run/sailor.mjs'
import { differs, learns, sail as sailAct, whole } from './act.mjs'
import { speed } from './speed.mjs'

const yard = resolve(import.meta.dirname, '../../..'), arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null), dist = arg('--site') ?? join(yard, 'packages/shell/dist/broadside'), AT = '/roguelike/broadside/', phone = process.argv.includes('--phone'), pictures = arg('--pictures')
const { chromium } = createRequire(join(yard, 'packages/shell/package.json'))('@playwright/test'), cache = join(homedir(), '.cache/ms-playwright')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
/** The host sends every script, style sheet and JSON file as the build of the site left it beside itself, pressed with brotli at its hardest (src/server/cache_headers.py). Only --speed asks how long that takes, so only there it is so here, and pressed before anybody waits: what this build's page can reach, not what thirty builds before it left in the folder. */
const pressed = new Map(); if (process.argv.includes('--speed')) { const names = readdirSync(join(dist, 'assets')).filter((f) => !f.endsWith('.map')), press = (f, text = readFileSync(join(dist, f), 'utf8')) => { pressed.set(join(dist, f), /\.(js|css|json)$/.test(f) ? brotliCompressSync(text) : null); if (/\.(js|css|html)$/.test(f)) for (const n of names) if (!pressed.has(join(dist, 'assets', n)) && text.includes(n)) press(`assets/${n}`) }; press('index.html') }
const answers = (q, r) => { if (q.url === `${AT}runlog`) return r.writeHead(204).end() // the host keeps the runs
  const p = decodeURIComponent(q.url.split('?')[0]), f = p.startsWith(AT) && join(dist, p.slice(AT.length) || 'index.html'); if (!f || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end(); const small = /\bbr\b/.test(q.headers['accept-encoding'] ?? '') && pressed.get(f); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream', 'cache-control': p.startsWith(`${AT}assets/`) ? 'public, max-age=31536000, immutable' : 'no-cache', ...(small && { 'content-encoding': 'br', vary: 'accept-encoding' }) }); if (small) r.end(small); else createReadStream(f).pipe(r) }
const server = createServer(answers), beside = createServer(answers) /* the same files at a second address */
for (const s of [server, beside]) await new Promise((go) => s.listen(0, '127.0.0.1', go))
const address = `http://127.0.0.1:${server.address().port}${AT}`
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--autoplay-policy=document-user-activation-required' /* as in a player's browser: nothing is heard before a press */] }), errors = []
const shows = process.argv.includes('--title'), act = arg('--act'), run = process.argv.includes('--run'), begins = `new-${process.argv.includes('--regular') ? 'regular' : 'hard'}`, match = !!act || run || process.argv.includes('--match')
const R = road(fight)
/** The first run played by lot in which this is so: how it stood there, and one key before. */
function lot(is) {
  for (let seed = 1; seed < 300; seed++) { let s = R.start(seed, 'hard'), n = seed; for (let i = 0; i < 4000 && !s.end; i++) { const keys = R.legal(s).map((k) => k.key); n = (Math.imul(n, 1103515245) + 12345) >>> 0; const key = keys.includes('sail') ? 'sail' : keys[(n >>> 8) % keys.length], was = s; s = R.step(s, key).state; if (is(s, was)) return { s, was, key } } }
  throw new Error('no run came there')
}
const CELL = 0.03 // of the page's width: what a cell has at least where the board has the eye
const must = (is, why) => { if (!is) throw new Error(why) }
check: try {
  if (process.argv.includes('--flat')) {
    const bare = await chromium.launch({ executablePath: shell, args: ['--disable-3d-apis'] })
    try {
      const page = await bare.newPage({ viewport: { width: 1728, height: 934 } }), says = page.locator('[data-region=title]').getByText(/3D/).first(), ways = page.locator('[data-region=title] :is([data-control^=new-],[data-control=continue])')
      const told = async (when) => { await says.waitFor({ timeout: 20000 }).catch(() => { throw new Error(`without 3D the title says nothing ${when}`) }); must(!(await ways.count()), `without 3D a way to begin stands there ${when}`) }
      await page.goto(address); await told('as it comes')
      let comes; const held = new Promise((go) => (comes = go)); await page.route(/assets\/page-[^/]*\.js$/, async (r) => { await held; await r.continue() })
      await page.reload(); await ways.first().click(); await page.waitForTimeout(400); comes(); await told('after an early press')
      await page.reload(); await told('with a run that is saved')
    } finally { await bare.close() }
    console.log('holds: without 3D the title says so, and no way to begin stands there'); break check
  }
  const page = await browser.newPage(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } })
  page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 700))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 700))); page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  // Without a graphics card a picture takes up to a second. Behind the title it is looked at; after that all is reckoned, laid out and pressed as ever, and only the card is given nothing to paint (not with --pictures).
  const unpainted = async () => { if (pictures) return; const none = () => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'blitFramebuffer', 'generateMipmap', 'readPixels', 'finish']) WebGL2RenderingContext.prototype[f] = () => {} }; await page.addInitScript(none); await T(none) }
  const until = async (is, why) => { for (let i = 0; i < 300; i++) { if (await is().catch(() => false)) return; await page.waitForTimeout(100) } await shot('stood still'); throw new Error(why) }
  let n = 0; const shot = async (name) => { if (pictures) await page.screenshot({ path: join(pictures, `${phone ? 'phone' : 'desk'}-${++n}-${name.replaceAll(' ', '-')}.png`) }) }
  const press = (l) => (phone ? l.tap() : l.click()), title = (c) => page.locator(`[data-control="${c}"]`)
  const game = () => page.frameLocator('[data-region=play]'), frame = () => page.frames().find((f) => f !== page.mainFrame()), T = (f, a) => frame().evaluate(f, a)
  const there = async () => { await page.waitForSelector('[data-region=play]', { state: 'attached' }); for (let i = 0; i < 200; i++) { if (await T(() => !!window.table?.road).catch(() => false)) return; await page.waitForTimeout(200) } throw new Error('the page never came') }
  /** The run as it is saved, and as the page has it. */
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('yard.broadside.save')).state), mine = () => T(() => JSON.parse(JSON.stringify(window.table.road.state)))
  const agree = async (when) => { let a, b; for (const t = Date.now(); ; await page.waitForTimeout(100)) { [a, b] = [await saved(), await mine()]; if (JSON.stringify(a) === JSON.stringify(b) || Date.now() - t > 6000) break } /* the two are read one after the other, and he may give his orders in between: only what stays different is wrong (24 December) */ must(JSON.stringify(a) === JSON.stringify(b), `the page and the saved run differ ${when}: saved, ${differs(a, b)}`) }
  const rest = () => frame().waitForFunction(() => !window.table.busy && !window.table.scene.flying, null, { polling: 100 /* by its frames the driver asked once and never again, while the page drew on */, timeout: 40000 }).catch(async (e) => { await shot('stuck'); throw new Error(`the page never came to rest: ${JSON.stringify(await T(() => ({ guided: window.table?.guided, on: window.table?.road?.on, place: window.table?.road?.state?.place, busy: window.table?.busy, flies: window.table?.scene?.flying, still: window.table?.scene?.still, turn: window.table?.state?.turn, waits: window.table?.state?.waits })).catch((e) => String(e)))}, ${e.message}`) })

  if (process.argv.includes('--speed')) { await speed({ page, address, phone, shot }, { slow: +(arg('--slow') ?? 4), net: +(arg('--net') ?? 0), reads: +(arg('--reads') ?? 0) }); if (errors.length) throw new Error(errors.join('\n')); break check }
  if (arg('--boss')) {
    const kept = () => page.evaluate(() => { const { state, profile, kept } = JSON.parse(localStorage.getItem('yard.broadside.save')); return JSON.stringify({ state, profile, kept, ...Object.fromEntries(Object.entries(localStorage).filter(([k]) => /\.(met|struck)$/.test(k))) }) })
    await page.goto(address); await title('new-hard').waitFor(); await press(title('new-hard')); await there(); await page.waitForTimeout(3000); const before = await kept(); must((await saved()).place === 'stop', 'no run was saved before')
    await page.goto(`${address}?trial&start=${arg('--boss')}`); await there(); await rest(); await page.waitForTimeout(2500); const s = await mine(); must(s.place === 'fight' && s.fighting === `match.${arg('--boss')}`, `another fight opened: ${s.place} ${s.fighting}`); await shot(`${arg('--boss')} begins`)
    for (let t = 1; t <= +(arg('--turns') ?? 1) && (await mine()).place === 'fight'; t++) { await frame().waitForFunction((n) => { const { place, match } = window.table.road.state; return place !== 'fight' || match?.keys.filter((k) => k.startsWith('his')).length >= n }, t, { polling: 200, timeout: 60000 }); if ((await mine()).place !== 'fight') break /* a ship that gives no orders is soon lost */; await rest(); await page.waitForTimeout(1200); await shot(`${arg('--boss')} turn ${t}`); await press(game().locator('[data-do=end]')); await rest() }
    await page.waitForTimeout(1500); await shot(`${arg('--boss')} after`); must((await kept()) === before, 'the trial wrote into what is kept'); must(!errors.length, errors.join('\n')); console.log(`holds: ${arg('--boss')} opened by himself, ${phone ? 'by touch' : 'on the desk'}, and the saved run is the same`); break check
  }
  await page.goto(address); await title('new-hard').waitFor(); await page.waitForSelector('.sa-gone', { state: 'attached', timeout: 60000 }) // the ships of the game have taken the place of the picture
  // The picture behind the title and what the game draws there are one: at any size of the window nobody sees the one go and the other come.
  if (shows || !match) { await T(() => { window.halted = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.next = f; return 0 } }); await page.waitForTimeout(600); await shot('title')
  const alone = async (which) => { const s = await page.addStyleTag({ content: `[data-region=title],[data-region=page-rules]{visibility:hidden!important}.sa-picture{transition:none!important${which === 'picture' ? ';opacity:1!important;visibility:visible!important' : ''}}` }); await page.waitForTimeout(200); const png = (await page.screenshot()).toString('base64'); await s.evaluate((e) => e.remove()); return png }
  await frame().waitForFunction(() => window.table.scene.still, null, { polling: 100 }) // none of his flights is out
  const live = await alone('live'); if (shows) {
    const webp = await page.evaluate(async (d) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.8).split(',')[1] }, live)
    must(!errors.length, errors.join('\n')); writeFileSync(join(import.meta.dirname, '../client/title.webp'), Buffer.from(webp, 'base64')); console.log(`client/title.webp is taken, ${Math.round(webp.length * 0.75 / 1024)} KB: build again`); break check
  }
  const apart = await page.evaluate(async (two) => { const [a, b] = await Promise.all(two.map(async (d) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), c = Object.assign(document.createElement('canvas'), { width: 432, height: Math.round(432 * i.height / i.width) }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data })); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(...[0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k]))) > 32) n++; return 400 * n / a.length }, [live, await alone('picture')])
  console.log(`the picture behind the title differs from the game's in ${apart.toFixed(2)} of 100 points`); must(apart < 1.5 /* two machines draw the same page 0.7 apart; another ship on it is 17 */, 'the picture behind the title is another one than the game draws: take it anew with --title, and build')
  await T(() => { window.requestAnimationFrame = window.halted; window.requestAnimationFrame(window.next) }) }
  await unpainted()
  // (The owner, 2026-12-24: "every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on".)
  /** The one button that is lit, and all there are, in their order. */
  const lit = async (is, all) => { await page.waitForTimeout(300); const l = await page.locator('.sa-go [data-lit]').evaluateAll((e) => e.map((q) => q.dataset.control)), has = await page.locator('.sa-go button').evaluateAll((e) => e.map((q) => q.dataset.control)); must(l.join() === is && has.join() === all.join(), `lit is ${l}, of ${has}, and not ${is}, of ${all}`) }, WAYS = ['new-regular', 'new-hard', 'lesson'], slot = () => page.evaluate(() => Object.entries(localStorage).filter(([k]) => /\.(save|past|last|player|run\..*|runs|outbox)$/.test(k)).sort().join())
  if (run || !match) {
    await lit('lesson', WAYS); const kept = await slot(); await press(title('lesson')); await there()
    if (run) await learns({ page, phone, T, rest, shot }); else { await until(() => T(() => window.table.guided && !window.table.road.on), 'no lesson from the title'); await shot('lesson from the title'); if (!phone) await page.keyboard.press('Escape'); else for (let i = 0; i < 20 && !(await title(begins).count()); i++) { const skip = game().locator('.tb-guide .skip').first(); if (await skip.count().catch(() => 0)) await press(skip).catch(() => {}); await page.waitForTimeout(400) } /* where a picture takes long the eye is still on its way, and the first press is the end of that */ }
    await title(begins).waitFor(); await page.waitForSelector('.sa-gone', { state: 'attached', timeout: 60000 }); await lit('new-regular', WAYS); must((await slot()) === kept, 'the tutorial left a run behind'); await shot('title after the tutorial')
  }
  await press(title(begins)); await there(); await until(() => T(() => !window.table.guided && window.table.road.on), 'the run did not begin on the map'); await rest(); await shot('first')
  const over = async () => { must(!errors.length, errors.join('\n')) }
  // --keep: a run is lost in earnest, End turn after End turn, kept on its last page, opened there and from the title. (The owner, 2026-12-24: "we should store run histories locally but only on demand".)
  if (process.argv.includes('--keep')) {
    const button = () => game().locator('.tb-panel:not([hidden]) [data-road=keep]'), page_ = page.locator('[data-spread]')
    const sails = sailor(road(fight), fight, 'knows')
    for (const late = Date.now() + 400000; ;) { // an order is given where one can be given, and whatever moves is cut short
      const s = await mine(); if (s.end) break; must(Date.now() < late, `the run came to no end: it stands at act ${s.act + 1}, stop ${s.at}, ${s.place}`)
      await T((keys) => { const t = window.table, r = document.querySelector('.road'), on = document.querySelector('.tb-panel:not([hidden]) [data-do=on]'); if (on) return on.click(); if (t.road.state.place === 'fight') return void (t.skip() || t.busy || t.moves || t.press('end')); for (const k of keys) { if (t.road.state.place !== 'stop') break; t.road.act(k); if (t.road.moves) r.click() } }, s.place === 'stop' ? sails.keys(s) : []); await page.waitForTimeout(80)
    }
    await until(() => button().isVisible(), 'the last page has no button to keep the run'); await page.waitForTimeout(1200); await shot('last page'); await press(button()); await until(async () => (await button().getAttribute('data-is')) === 'open', 'the run was not kept'); await shot('kept')
    await press(button()); await until(() => page_.first().isVisible(), 'the page of the kept run did not open'); await page.waitForTimeout(2500); await shot('page of the kept run'); must(await page_.locator('[data-stop]').count() > 20 && await page_.locator('[data-kept-card]').count() > 2 && await page_.locator('[data-kept-turn]').count(), 'the kept run tells no map, no offer or no turn'); await press(page_.locator('[data-control=drawer-close]').first()); await until(async () => !(await page_.count()), 'the page of the kept run did not close')
    await page.goto(address); await title(begins).waitFor(); await page.waitForTimeout(1500); await shot('title with last runs'); await press(page.locator('.sa-last [data-control^="kept-"]').last()); await until(() => page_.first().isVisible(), 'the mark on the title did not open the kept run')
    await over(); console.log(`holds: a lost run was kept, its page opened from the last page and from the title, ${phone ? 'by touch' : 'on the desk'}`); break check
  }
  if (match) {
    /** The run opened again from what is saved: it stands where it stood. state: this one is put in its place first, from another page of the site, for the shell saves its own run as it goes. */
    const again = async (state) => { if (state) { await page.goto(`${address}wiki/index.html`); await page.evaluate((s) => { const k = 'yard.broadside.save'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), state: s, rec: null, undo: null })) }, state); await page.goto(address) } else await page.reload(); await title('continue').waitFor(); await press(title('continue')); await there(); if (state) must((await mine()).seed === state.seed && (await mine()).at === state.at, 'the run that was put in did not open') }
    const his = async () => (await saved()).match.keys.filter((k) => k.startsWith('his')), ordered = async (n) => { for (let i = 0; i < 150 && (await his()).length < n; i++) await page.waitForTimeout(200); must((await his()).length === n, `he has not ordered ${n} times`); must((await his()).every((k) => k.startsWith('his:')), 'the plain captain ordered: the real one failed'); await rest(); await agree(`after his orders ${n}`) }
    if (run) { await whole({ page, phone, T, saved, mine, agree, again, rest, shot, errors }); await over(); break check }
    if (act) { await sailAct({ page, phone, T, saved, mine, agree, again, rest, shot, errors }, { seed: +(arg('--seed') ?? 3), act: act - 1, from: +(arg('--from') ?? 0), to: +(arg('--to') ?? 99) }); await over(); break check }
    // a fight that is won with the next key: the page of the stop comes, and the run goes on from it
    const wins = lot((s, was) => was.place === 'fight' && s.place === 'stop'); await again(wins.was); await rest(); await T((k) => void window.table.press(k), wins.key); await until(() => T(() => [...document.querySelectorAll('.road')].some((e) => !e.hidden && e.offsetHeight > 0)), 'nothing came after a fight that was won'); await rest(); await shot('won')
    must((await saved()).place === 'stop', 'the run did not go on after a fight that was won'); await agree('after a fight that was won')
    await again(lot((s) => s.place === 'fight' && s.fight.captain).s); await ordered(1); await shot('match'); const first = await saved()
    await again(); await rest(); must(JSON.stringify(await mine()) === JSON.stringify(first), 'after his orders the match did not open where it stood')
    await press(game().locator('[data-do=end]')); await rest(); await ordered(2); await shot('match-turn'); const second = await saved()
    // the same turn, read again while he still thinks: he comes to the same orders
    const before = R.step(first, 'end').state; await again(before); await ordered(2); must(JSON.stringify(await saved()) === JSON.stringify(second), 'he ordered something else when the page was read again'); await shot('match-again')
    // she breaks while nobody touches anything: where every picture is slow the clock all but stood then (pulse.js), and the page after the match came minutes late (2026-12-23)
    await T(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 300) }); await page.waitForTimeout(5000); const breaks = await T(() => { const t0 = performance.now(), s = () => Math.round((performance.now() - t0) / 100) / 10; return Promise.race([window.table.scene.dies('me').then(s), new Promise((go) => setTimeout(() => go(null), 25000))]) })
    must(breaks !== null, 'she breaks, and 25 s later whoever waits for it still waits'); console.log(`she breaks in ${breaks} s while nobody touches anything`)
    await over(); console.log(`holds: a match ${phone ? 'by touch' : 'on the desk'}, he ordered twice, the page was read again before and after his orders, and it is the same match, no error`); break check
  }
  /** The lessons, wherever they were opened: the board has the eye there, also when whatever the map had begun is long over, and she lies large in it. Then they are left, and what stood there stands there again. */
  const lesson = async (where) => {
    await until(() => T(() => window.table.guided && !window.table.road.on), `no lesson ${where}`); await rest(); await page.waitForTimeout(1000); await shot(`lesson ${where}`)
    const wide = await T(() => { const { scene: sc, seen } = window.table, [x, y] = seen.me.at, [a, b] = [[x, y], [x + 1, y]].map((c) => sc.px(sc.flat(c))); return Math.hypot(a[0] - b[0], a[1] - b[1]) / innerWidth }); console.log(`a cell in the lesson ${where}: ${(wide * 100).toFixed(1)} of 100 of the page`)
    must(wide > CELL, `she is small in the lesson ${where}: the map still has the eye`)
    for (let i = 0; i < 20 && !(await T(() => window.table.road.on)); i++) { const skip = game().locator('.tb-guide .skip').first(); if (await skip.count()) await press(skip); await page.waitForTimeout(400) }
    must(await T(() => window.table.road.on), `the lesson ${where} could not be left`); await rest(); await agree(`after the lesson ${where}`)
  }
  /** Menu, where it lies on the page now, pressed once as a hand does. anew: the page is written anew between the press and the letting go. */
  const drawer = async (anew = false) => {
    const at = await T(() => { for (const b of document.querySelectorAll('[data-do=menu]')) { const r = b.getBoundingClientRect(), at = [r.x + r.width / 2, r.y + r.height / 2]; if (r.width && b.contains(document.elementFromPoint(...at))) return at } return null }); must(at, `there is no Menu to press: ${await T(() => JSON.stringify([document.querySelector('.tb').className, ...[...document.querySelectorAll('[data-do=menu]')].map((b) => { const r = b.getBoundingClientRect(), on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [r.x, r.y, r.width, r.height].map(Math.round).join(' ') + (on ? ` under ${on.tagName}.${on.className}` : ' off the page') })]))}`)
    if (anew) { await page.mouse.move(...at); await page.mouse.down(); must(await T(() => { const t = window.table, was = document.querySelector('.tb-top [data-do=menu]'), k = t.keys().find((q) => q.startsWith('card:')); void t.press(k); t.skip(); t.undo(); return !was.isConnected }), 'the page was not written anew'); await page.mouse.up() } else if (phone) await page.touchscreen.tap(...at); else await page.mouse.click(...at)
    await page.locator('[data-control=to-title]').waitFor({ timeout: 8000 }).catch(() => { throw new Error(`Menu was pressed at ${at.map(Math.round)}${anew ? ' while the page was written anew' : ''}, and nothing came`) }); await page.waitForTimeout(anew ? 50 /* quickly: a press there was taken for the second of the last one, made there minutes before (2026-12-24) */ : 400)
  }
  await drawer(); await press(title('lesson')); await lesson('on the map')
  // to the first fight, by the keys the page itself presses: at every stop the shortest way to sail on
  const sail = async () => { for (let i = 0; i < 12 && (await mine()).place === 'stop'; i++) { must(await T(() => { const r = window.table.road, R = r.rules, seen = new Set(); let front = [[r.state, []]]; for (let deep = 0; deep < 8 && front.length; deep++) { const more = []; for (const [q, keys] of front) for (const { key } of R.legal(q)) { if (key === 'sail') { for (const k of [...keys, key]) r.act(k); return true } if (key === 'look') continue; const s = R.step(q, key).state, k = JSON.stringify(s.want); if (!seen.has(k)) { seen.add(k); more.push([s, [...keys, key]]) } } front = more } return false }), 'there is no way on from a stop'); await rest() } }
  await sail(); must((await mine()).place === 'fight', 'no fight came'); await rest(); await agree('as the fight begins'); await shot('fight')
  // a card laid by hand: lifted, then put down where the page lights a place
  await until(() => T(() => window.table.state.seed === window.table.road.state.fight?.seed), 'the table still has the lesson, and the run has its fight') // the run is there a moment before the table
  const before = JSON.stringify((await mine()).fight), place = await T(() => { const t = window.table, k = t.keys().map((key) => key).find((key) => /^card:[^:]+:\d$/.test(key)); return k }) // on a bay
  must(place, 'no card can be laid'); const uid = place.split(':')[1]
  await press(game().locator(`.tb-hand .card[data-uid="${uid}"]`)); await page.waitForTimeout(400); await shot('lifted')
  const at = await T(() => { const s = window.table.spots().find((q) => q.pts?.length); return s?.pts[0] }); if (phone) await page.touchscreen.tap(...at); else await page.mouse.click(...at)
  await until(async () => JSON.stringify((await mine()).fight) !== before, 'the press on the board laid nothing'); await agree('after a card'); await shot('laid')
  await press(game().locator('[data-do=undo]')); await until(async () => JSON.stringify((await mine()).fight) === before, 'Undo did not bring the board back'); await agree('after Undo')
  await T((k) => void window.table.press(k), place); await rest(); await agree('after a card')
  await press(game().locator('[data-do=end]')); await rest(); await agree('after the turn'); await shot('turn')
  await drawer(true); await press(title('lesson')); await lesson('in a fight'); await shot('fight-again')
  const stood = JSON.stringify(await saved())
  await page.reload(); await title('continue').waitFor(); await page.waitForTimeout(600); { const said = await title('continue').innerText(); must(/^Continue\s+Act 1,.* \d+ hull, Hard$/.test(said), `the title says of the saved run: ${said}`) } await lit('continue', ['continue', ...WAYS]); await shot('title-saved')
  // Another run while one is saved: the same button asks once more, nothing moves, and it can be taken back
  const kept = await page.evaluate(() => localStorage.getItem('yard.broadside.save')), way = title('new-regular'), asks = () => page.locator('[data-asking]').count()
  { const places = () => page.locator('.sa-title :is(button,h1)').evaluateAll((e) => e.map((q) => { const r = q.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].join(' ') }).join()), stands = await places()
    await press(way); await page.waitForTimeout(500); const said = await way.innerText(); must((await asks()) === 1 && /You have a run in act \d on Hard\. Press again to give it up/.test(said), `asked for another run, the button says: ${said}`); must((await places()) === stands, 'something moved as it asked'); await shot('title-asks')
    await page.keyboard.press('Escape'); await page.waitForTimeout(200); must(!(await asks()), 'Escape did not take it back')
    await press(way); await page.waitForTimeout(500); if (phone) await page.touchscreen.tap(420, 20); else await page.mouse.click(420, 20); await page.waitForTimeout(200); must(!(await asks()), 'a press beside it did not take it back')
    if (!phone) { await way.dblclick(); await page.waitForTimeout(200); must((await asks()) === 1, 'a double click began a run over the saved one'); await press(title('new-hard')); await page.waitForTimeout(200); must((await asks()) === 1 && (await title('new-hard').getAttribute('data-asking')) !== null, 'a press on another way did not take the question there'); await page.keyboard.press('Escape'); await page.waitForTimeout(200); must(!(await asks()), 'Escape did not take it back the second time') }
    must(JSON.stringify(await saved()) === stood, 'the saved run is another one, and none was begun'); console.log('another run over the saved one is asked for twice, and can be taken back') }
  await press(title('continue')); await there(); await rest()
  must(JSON.stringify(await mine()) === stood, 'the run did not open where it stood'); await shot('again')
  if ((await mine()).place === 'fight') { await press(game().locator('[data-do=end]')); await rest(); await agree('after a turn of the opened run') }
  // the fight to its end, however it ends: then the page of the next stop is there, or the last page of the run
  for (let i = 0; i < 40 && (await saved()).place === 'fight'; i++) { await T(() => { const t = window.table; if (t.keys().includes('fire')) t.press('fire'); t.press('end') }); await page.waitForTimeout(150); await T(() => window.table.skip()); await rest(); await page.waitForTimeout(150) }
  const after = await saved(); must(after.place !== 'fight', 'the fight never ended'); // the picture holds on the ship that breaks, and after a match its last page waits for Go on
  for (let i = 0; i < 80 && JSON.stringify(await saved()) !== JSON.stringify(await mine()); i++) { const on = game().locator('[data-do=on]'); if (await on.isVisible().catch(() => false)) await press(on); await page.waitForTimeout(250) }
  // (23 December: while the eye went from her wreck to the last page, Menu was pressed and nobody answered.)
  if (after.end) { await drawer(); const gone = () => page.locator('[data-control=to-title]').waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false); await press(page.locator('[data-control=drawer-close]')); if (!(await gone())) /* on the phone it lies where Menu lay, and there the shell takes a press soon after for the second of two */ { await press(page.locator('[data-control=drawer-close]')); must(await gone(), 'the drawer cannot be closed') } }
  await agree('after the fight')
  await until(() => T((end) => (end ? !document.querySelector('.tb-panel').hidden : [...document.querySelectorAll('.road')].some((e) => !e.hidden && e.offsetHeight > 0)), !!after.end), 'nothing came after the fight'); await shot('after-the-fight'); console.log(`after the fight: ${after.end ? 'the run is over' : `stop ${after.at}, ${after.hull} hull`}`)
  await page.waitForTimeout(1000) /* a press where the drawer was closed just now is taken for the second of two */; await drawer(); await shot('menu'); await press(title('to-title')); await title(after.end ? 'new-hard' : 'continue').waitFor()
  // The run that was put by is saved again, however that fight ended: the second press gives it up, and a run on Regular begins
  await page.goto(`${address}wiki/index.html`); await page.evaluate((s) => localStorage.setItem('yard.broadside.save', s), kept); await page.goto(address); await title('continue').waitFor(); await page.waitForTimeout(600)
  await press(way); await page.waitForTimeout(500); must((await asks()) === 1, 'it did not ask for another run'); await press(way); await there(); await until(async () => { const now = await saved(); return now.hard === 'regular' && now.at === 0 && !now.log.length }, 'the second press began no run')
  if (!phone) { // A first press that comes before the game's own page is there is not lost: she is heard with no other one. (yardkit, 2026-12-24: whoever pressed as soon as the title stood heard nothing)
    await page.goto('about:blank') // the walk's own page went on drawing the whole game beside this one: on a busy machine without a graphics card she was heard after 24 s and not after 3 (24 December 2026)
    const first = await browser.newPage({ viewport: { width: 1152, height: 648 } }); first.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 700))); let comes; const held = new Promise((go) => (comes = go)); await first.route(/assets\/page-[^/]*\.js$/, async (r) => { await held; await r.continue() })
    await first.addInitScript(() => { const own = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...how) { if (to instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) { const n = this.context.createAnalyser(); n.fftSize = 32768; own.call(this, n); (window.top.heard ??= []).push(n) } return own.call(this, to, ...how) } })
    // Her sound's file lies at another address than the page, as the host will have it: it is made beside the page all the same, and not in the middle of the first pictures
    await first.addInitScript((port) => { const W = window.Worker; window.Worker = class extends W { constructor(...how) { super(...how); this.addEventListener('message', () => (window.top.given = (window.top.given ?? 0) + 1)) } }; let host; Object.defineProperty(window, 'host', { configurable: true, get: () => host, set: (h) => { const at = new URL(h.steel, document.baseURI); at.port = port; host = { ...h, steel: at.href } } }) }, String(beside.address().port))
    await first.goto(address); const go = first.locator('[data-control="new-hard"]'); await go.waitFor(); await go.click(); await first.waitForTimeout(400); must(!(await first.evaluate(() => !!window.heard)), 'the page was there before the press: this proves nothing'); comes()
    const loud = await first.waitForFunction(() => (window.heard ?? []).some((n) => { const x = new Float32Array(n.fftSize); n.getFloatTimeDomainData(x); return n.context.state === 'running' && x.some((v) => Math.abs(v) > 0.003) }), null, { polling: 250, timeout: 25000 }).then(() => true, () => false)
    must(loud, 'whoever presses before the page is there hears nothing'); must(await first.waitForFunction(() => window.given > 20, null, { polling: 250, timeout: 15000 }).then(() => true, () => false), 'her sound was not made beside the page, with its file at another address'); console.log('a press before the page is there is heard'); await first.close()
  }
  await over(); console.log(`holds: ${phone ? 'by touch at 844 by 390' : 'at 1728 by 934'}, a run began, a card was laid, taken back and laid, a turn ended, the page was read again and the run went on, no error`)
} catch (e) { console.error(e.message, errors.length ? `\nThe page said:\n${errors.join('\n')}` : ''); process.exitCode = 1 } finally { await browser.close(); server.close(); beside.close() }
