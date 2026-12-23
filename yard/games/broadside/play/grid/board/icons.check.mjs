#!/usr/bin/env node
// Every sign on every page says what it is, to the pointer on a desk and to a finger that is held on it on a phone: node grid/board/icons.check.mjs [desk|phone] [only=<part of a page's name>] [say] from yard/games/broadside/play, on the built page. Two browsers, about a minute.
// (The owner, 2026-12-23: "an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki".) A sign is an element with data-icon (icons.js); one with data-on lies on a thing of the board and is told in the box of that thing.
// Asked of each: its box opens, has its name and a sentence, stands whole on the page, in letters one can read, and not over the sign; and holding a finger on it orders nothing. Told at the end, without failing: which signs of the set stood on none of these pages.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from '../../_bench/hand.mjs'
import { fight, FIGHTS, run, STOPS } from '../../_bench/moments.mjs'
import { DRAWN } from './drawn.js'

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), only = args.find((a) => a.startsWith('only='))?.slice(5), { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
/** Fights in which something stands on the page that is not there in every one: what Fire breaks, what holds her, who comes, how it ends. */
const ODD = [['road.vanguard', 2, 1, 'begins'], ['road.vanguard', 4, 1, 'given'], ['match.boarder', 4, 1, 'begins'], ['match.boarder', 6, 1, 'given'], ['match.ambush', 3, 1, 'given'], ['match.headlong', 6, 1, 'given'], ['match.other', 3, 1, 'begins']]
const pages = [...ODD.map(([lineup, turn, seed, when]) => [`${lineup}, turn ${turn}`, () => fight(lineup, turn, { seed })?.[when], 'fight']), ...FIGHTS.map(([name, lineup, turn]) => [name, () => fight(lineup, turn)?.given, 'fight']), ...STOPS.map(([name, there]) => [name, () => run(there), 'stop'])].filter(([name]) => !only || name.includes(only)).map(([name, make, kind]) => [name, make(), kind]).filter(([, s]) => s)
const met = new Set(), bad = [], began = Date.now(), say = args.includes('say') ? (...of) => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`, ...of) : () => {}; say(`${pages.length} pages are made`)

/** The signs that stand on the page now, each once: [{ id, on, at: [x, y] }]. */
const signs = () => { const seen = new Set(); return [...document.querySelectorAll('.tb [data-icon], .tb-tags [data-on]')].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.icon ?? e.dataset.on, on: e.dataset.on !== undefined, at: [r.x + r.width / 2, r.y + r.height / 2], says: e.dataset.says ?? '', host: e.parentElement.closest('[class]')?.className.split(' ')[0] ?? '', w: r.width } }).filter((q) => q.w && q.at[0] > 0 && q.at[1] > 0 && q.at[0] < innerWidth && q.at[1] < innerHeight).filter((q) => { const k = `${q.id} ${q.host} ${q.says}`; return !seen.has(k) && seen.add(k) }) }
/** What is told now, and what is wrong with it. */
const told = ({ on, at: [x, y], least }) => {
  const e = document.querySelector(on ? '.tb-info:not([hidden])' : '.ic-box:not([hidden])'); if (!e) return 'no box opens'; const r = e.getBoundingClientRect(), small = [...e.querySelectorAll('h3, p')].find((q) => parseFloat(getComputedStyle(q).fontSize) < least)
  return !e.querySelector('h3')?.innerText.trim() ? 'its box has no name' : ![...e.querySelectorAll('p')].some((p) => p.innerText.length > 7) ? 'its box says nothing' : /undefined|NaN|\[object|null/.test(e.innerText) ? `its box says "${e.innerText}"` : r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight ? 'its box is cut off' : small ? `its letters are ${getComputedStyle(small).fontSize}` : !on && x > r.left && x < r.right && y > r.top && y < r.bottom ? 'its box lies over it' : null
}
async function over(phone) {
  const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), name = phone ? 'phone' : 'desk'
  try {
    const page = await (await browser.newContext({ viewport: phone ? { width: 844, height: 390 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' })).newPage(), finger = phone && await page.context().newCDPSession(page); page.setDefaultTimeout(60000); page.on('pageerror', (e) => bad.push(`${name}: ${String(e.stack).slice(0, 300)}`))
    await page.goto(`${pathToFileURL(join(here, '../shadow/index.html')).href}#fight`); await page.waitForFunction(() => window.table?.state)
    for (const [where, state, kind] of pages) {
      await page.evaluate(([s, kind]) => { if (kind === 'stop') window.table.road.state = s; else window.table.begin(s) }, [state, kind]); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters'), null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(kind === 'stop' ? 900 : 300)
      const all = await page.evaluate(signs), was = await page.evaluate(() => JSON.stringify([window.table.road?.on && window.table.road.state, window.table.state]))
      for (const q of all) {
        met.add(q.id); const [x, y] = q.at, says = async () => { const wrong = await page.evaluate(told, { ...q, least: phone ? 12 : 16 }); if (wrong) bad.push(`${name}, ${where}: ${q.id} on .${q.host}: ${wrong}`) }
        if (phone) { await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(420); await says(); await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(30) }
        else { await page.mouse.move(x - 2, y - 2); await page.mouse.move(x, y); await page.waitForTimeout(60); await says(); await page.mouse.move(864, 5) }
      }
      say(name, where, all.map((q) => q.id).join(' '))
      if (await page.evaluate(() => JSON.stringify([window.table.road?.on && window.table.road.state, window.table.state])) !== was) bad.push(`${name}, ${where}: pointing at the signs has changed the game`)
    }
  } finally { await browser.close() }
}

await Promise.all([false, true].filter((phone) => !args.includes(phone ? 'desk' : 'phone')).map(over))
const left = Object.keys(DRAWN).filter((id) => !met.has(id)); console.log(`${pages.length} pages, ${met.size} signs${left.length ? `; on none of them: ${left.join(', ')}` : ''}`)
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 }
