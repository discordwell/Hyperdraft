// The built page in a browser, for the checks that go in where a player does (../grid/**/*.check.mjs): a desk with a mouse, a phone with a finger, and the same words for both.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { browserPath } from './hand.mjs'

const here = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const DESK = { width: 1280, height: 720 }, PHONE = { width: 844, height: 390 }

/** Without a graphics card a picture takes up to a second, and a hand waits for two of them after every press. Nobody looks at the picture here: everything is reckoned, laid out and asked as ever, and only the card is given nothing to paint. */
const unpainted = () => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'blitFramebuffer', 'generateMipmap', 'readPixels', 'finish']) WebGL2RenderingContext.prototype[f] = () => {} }

const hastens = (by) => { const now = performance.now.bind(performance), next = requestAnimationFrame.bind(window), later = setTimeout.bind(window); performance.now = () => now() * by; window.requestAnimationFrame = (f) => next((t) => f(t * by)); window.setTimeout = (f, ms, ...how) => later(f, ms / by, ...how) }

/** A page of its own, in a browser of its own. finger: a phone. calm: nothing moves by itself. painted: the picture is really drawn. fast: so many times as fast goes the page's clock, for what plays by itself and nobody has a hand in. at: what stands behind the page's name, a grey block in her place unless it says else. */
export async function opened({ finger = false, calm = true, painted = false, fast = 1, at = '?ship=block#fight', size = finger ? PHONE : DESK } = {}) {
  const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--disable-gpu-rasterization', '--num-raster-threads=1' /* without a graphics card that costs half the time */] })
  const page = await (await browser.newContext({ viewport: size, reducedMotion: calm ? 'reduce' : 'no-preference', ...(finger && { hasTouch: true, isMobile: true }) })).newPage(), errors = []
  page.setDefaultTimeout(60000); page.on('pageerror', (e) => errors.push(e.stack.slice(0, 400))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 400)))
  const cdp = await page.context().newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] })
  const down = (p) => (finger ? touch('touchStart', p) : page.mouse.move(...p).then(() => page.mouse.down())), move = (p) => (finger ? touch('touchMove', p) : page.mouse.move(...p)), up = () => (finger ? touch('touchEnd') : page.mouse.up())
  const hand = {
    page, errors, finger, down, move, up,
    /** A press, and what the page answers. A mouse's button is down for longer than a picture takes: by the time it comes up, something else can lie under it. */
    press: async (p) => { if (finger) await page.touchscreen.tap(...p); else { await down(p); await hand.drawn(); await up() } await hand.drawn() },
    /** Taken up at one place and carried to another, and still held there. */
    carry: async (from, to) => { await down(from); const on = (f) => [0, 1].map((i) => from[i] + (to[i] - from[i]) * f); await move(on(0.2)); await move(on(0.5)); await hand.drawn()
      const by = finger ? await page.evaluate(() => { const g = document.querySelector('.tb-ghost.on'), r = g?.getBoundingClientRect(); return r && [r.x + parseFloat(g.style.getPropertyValue('--gx')), r.y + parseFloat(g.style.getPropertyValue('--gy'))] }) : null // a card hangs over the finger, and one looks at the card
      let at = by ? to.map((v, i) => v + on(0.5)[i] - by[i]) : to; await move(at); await hand.drawn() // over her it comes down to the finger, so one looks again where it hangs
      for (let n = 0; by && n < 4; n++) { const is = await page.evaluate(() => window.table.hangs), off = is && to.map((v, i) => v - is[i]); if (!off || Math.hypot(...off) < 1) break; at = at.map((v, i) => v + off[i]); await move(at); await hand.drawn() } },
    /** Two pictures later: what was pressed has been answered. */
    drawn: () => page.evaluate(() => new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(() => go())))),
    /** The fight stands, and it is the player's turn. */
    stands: () => page.waitForFunction(() => { const t = window.table; return t?.state && t.scene.still && !t.busy && !t.begins && !document.querySelector('.tb.enters,.tb-hand .waits') && !document.querySelector('.tb-hand').getAnimations({ subtree: true }).some((a) => a.playState === 'running') }, null, { polling: 30 }),
    /** This fight lies on the board. */
    begin: async (s) => { await page.evaluate((s) => window.table.begin(s), s); await hand.stands() },
    state: () => page.evaluate(() => JSON.stringify(window.table.state)),
    /** An order is given as the page says a hand goes for it (../grid/board/reach.js); what stands there then, or null when it gives none. of: `run` for one of a run. */
    gives: async (key, of) => { hand.asks = key; const read = of === 'run' ? hand.run : hand.state, was = await read(), way = () => page.evaluate((k) => { window.lay = document.querySelector('.tb').innerHTML; return window.table.hand(k) }, key).then(JSON.stringify)
      for (let i = 0; i < 8; i++) { const asked = Date.now(), does = await way(); if (does === 'null') { if (Date.now() - asked < 15000 || i > 3) return null; continue } // so late a no means that the page has not come to rest: the machine has much to do
        const { press, drag } = JSON.parse(does); if (drag) { await hand.carry(...drag); await hand.up() } else await hand.press(press)
        // it is given, or something else stands there now and one asks again; on a slow machine neither is so at once
        for (let n = 0; n < 30; n++) { const is = await read(); if (is !== was) return is; if (await page.evaluate(() => window.lay !== document.querySelector('.tb').innerHTML) && (of === 'run' || await way() !== does)) break; await hand.drawn() } } return null },
    run: () => page.evaluate(() => JSON.stringify(window.table.road.state)),
    /** Where these spaces and things lie on the glass. */
    at: (...cells) => page.evaluate((cells) => { const { scene: sc, seen: V } = window.table; return cells.map((c) => (typeof c === 'string' ? sc.px(sc.flat([...V.ships, ...V.foes].find((q) => q.id === c)?.cell ?? V.foes.find((q) => q.id === c).at)) : sc.px(sc.flat(c), c[2] ? sc.UP : 0))) }, cells),
    close: () => browser.close(),
  }
  if (!painted) await page.addInitScript(unpainted); if (fast > 1) await page.addInitScript(hastens, fast)
  await page.goto(`file://${join(here, '../grid/shadow/index.html')}${at}`); await page.waitForFunction(() => window.table?.road, null, { polling: 30 }); return hand
}

const LATE = 400 // seconds a case may take on a machine that has much to do
/** Every case with a page of its own, four at a time; it says what holds and fails when one does not. cases: { name: [how the page is opened, what is done there] }; a case gives true, or what is wrong. */
export async function holds(cases, only = '') {
  const left = Object.entries(cases).filter(([name]) => name.includes(only)); if (!left.length) throw new Error(`no case is called "${only}"`); let bad = 0
  await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) {
    const [name, [how, does]] = left.shift(), t = Date.now(); let hand, r, late
    try { hand = await opened(how); r = await Promise.race([does(hand), new Promise((go) => { late = setTimeout(() => go(`after ${LATE} s it is not through${hand.asks ? `, and the last order was ${hand.asks}` : ''}`), LATE * 1000) })]); if (r === true && hand.errors.length) r = hand.errors[0] } catch (e) { r = e.stack.split('\n').slice(0, 3).join(' ') } finally { clearTimeout(late); await hand?.close() }
    if (r !== true) bad++; console.log(`${r === true ? 'holds' : 'FAILS'}  ${name}${r === true ? '' : `: ${r}`} (${((Date.now() - t) / 1000).toFixed(1)} s)`)
  } })); process.exitCode = bad ? 1 : 0
}
