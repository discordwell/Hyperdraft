#!/usr/bin/env node
// Every sign on every page says what it is, to the pointer on a desk and to a finger that is held on it on a phone: node grid/board/icons.check.mjs [page.html] [desk|phone] [only=<part of a page's name>] [say] from yard/games/broadside/play, on the built page. Two browsers, about a minute.
// (The owner, 2026-12-23: "an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki".) A sign is an element with data-icon (icons.js); one with data-on lies on a thing of the board and is told in the box of that thing.
// Asked of each: its box opens, has its name and a sentence, stands whole on the page, in letters one can read, and not over the sign; and holding a finger on it orders nothing. Told at the end, without failing: which signs of the set stood on none of these pages.
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from '../../_bench/hand.mjs'
import { fight, FIGHTS, run, STOPS } from '../../_bench/moments.mjs'
import { DRAWN } from './drawn.js'

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), only = args.find((a) => a.startsWith('only='))?.slice(5), { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
/** Fights in which something stands on the page that is not there in every one: what Fire breaks, what holds her, who comes, how it ends. */
const ODD = [['road.vanguard', 2, 1, 'begins'], ['road.vanguard', 4, 1, 'given'], ['match.boarder', 4, 1, 'begins'], ['match.boarder', 6, 1, 'given'], ['match.ambush', 3, 1, 'given'], ['match.headlong', 6, 1, 'given'], ['match.other', 3, 1, 'begins']]
const pages = [...ODD.map(([lineup, turn, seed, when]) => [`${lineup}, turn ${turn}`, () => fight(lineup, turn, { seed })?.[when], 'fight']), ...FIGHTS.map(([name, lineup, turn]) => [name, () => fight(lineup, turn)?.given, 'fight']), ...STOPS.map(([name, there]) => [name, () => run(there), 'stop'])].filter(([name]) => !only || name.includes(only)).map(([name, make, kind]) => [name, make(), kind]).filter(([, s]) => s)
const met = new Set(), began = Date.now(), say = args.includes('say') ? (...of) => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`, ...of) : () => {}, bad = Object.assign([], { push(...all) { for (const l of all) say('WRONG', l); return Array.prototype.push.apply(this, all) } }) /* with `say` each is told at once */; say(`${pages.length} pages are made`)

/** The signs that stand on the page now, each once: [{ id, on, at: [x, y] }]. */
const signs = (sel) => { const seen = new Set(); return [...document.querySelectorAll(sel ? `${sel} [data-icon]` : '.tb [data-icon]:not(.tip *), .tb-tags [data-on]')].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.icon ?? e.dataset.on, on: e.dataset.on !== undefined && !e.closest('[data-icon]') /* a sign on a sign is told in the box of that one: the ram of the next turn */, at: e.querySelector('[data-icon]') ? [r.x + 6, r.y + r.height / 2] /* beside the signs that stand on it: a button has its corners cut */ : [r.x + r.width / 2, r.y + r.height / 2], says: e.dataset.says ?? '', host: e.parentElement.closest('[class]')?.className.split(' ')[0] ?? '', w: r.width } }).filter((q) => q.w && q.at[0] > 0 && q.at[1] > 0 && q.at[0] < innerWidth && q.at[1] < innerHeight).filter((q) => { const k = `${q.id} ${q.host} ${q.says}`; return !seen.has(k) && seen.add(k) }) }
/** What is told now, and what is wrong with it. */
const told = ({ id, on, at: [x, y], least }) => {
  const e = document.querySelector(on ? '.tb-info:not([hidden])' : '.ic-box:not([hidden])'); if (!e) return 'no box opens'; const r = e.getBoundingClientRect(), small = [...e.querySelectorAll('h3, p')].find((q) => parseFloat(getComputedStyle(q).fontSize) < least)
  return !on && e.dataset.of !== id ? `the box of ${e.dataset.of} opens` : !e.querySelector('h3')?.innerText.trim() ? 'its box has no name' : ![...e.querySelectorAll('p')].some((p) => p.innerText.length > 7) ? 'its box says nothing' : /undefined|NaN|\[object|null/.test(e.innerText) ? `its box says "${e.innerText}"` : r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight ? 'its box is cut off' : small ? `its letters are ${getComputedStyle(small).fontSize}` : !on && x > r.left && x < r.right && y > r.top && y < r.bottom ? 'its box lies over it' : null
}
async function over(phone) {
  const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), name = phone ? 'phone' : 'desk'
  try {
    const page = await (await browser.newContext({ viewport: phone ? { width: 844, height: 390 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' })).newPage(), finger = phone && await page.context().newCDPSession(page); page.setDefaultTimeout(60000); page.on('pageerror', (e) => bad.push(`${name}: ${String(e.stack).slice(0, 300)}`))
    await page.goto(`${pathToFileURL(resolve(args.find((a) => a.endsWith('.html')) ?? join(here, '../shadow/index.html'))).href}#fight`); await page.waitForFunction(() => window.table?.state)
    const acts = new Set()
    for (const [where, state, kind] of pages) {
      await page.evaluate(([s, kind]) => { if (kind === 'stop') window.table.road.state = s; else window.table.begin(s) }, [state, kind]); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters'), null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(kind === 'stop' ? 900 : 300)
      const stands = () => page.evaluate(() => JSON.stringify([window.table.road?.on && window.table.road.state, window.table.state]))
      /** Goes over the signs that are there now, or those of them under `sel`. from: where the pointer comes from each time, for what is told of a stop stays only while it is on its way there. */
      const goes = async (where, sel, from) => {
        const all = (await page.evaluate(signs, sel)), was = await stands()
        for (const q of all) {
          met.add(q.id); const [x, y] = q.at, says = async () => { await page.waitForFunction((on) => document.querySelector(on ? '.tb-info:not([hidden])' : '.ic-box:not([hidden])'), q.on, { timeout: 8000, polling: 30 }).catch(() => {}) /* a slow machine */; const wrong = await page.evaluate(told, { ...q, least: phone ? 12 : 16 }); if (wrong) bad.push(`${name}, ${where}: ${q.id} on .${q.host}: ${wrong}`) }
          if (phone) { await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await says(); await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(30) }
          else { if (from) { await page.mouse.move(...from); await page.waitForFunction((at) => document.elementFromPoint(...at)?.closest('.stop')?.matches('.told'), from, { timeout: 8000 }).catch(() => {}); await page.mouse.move(x, y) /* in one go: a machine with much to do is slower on the way than a hand, and then the stops it comes past are told of (that way is walked in road.check.mjs) */ } else { await page.mouse.move(x - 2, y - 2); await page.mouse.move(x, y) } await says(); if (!from) await page.mouse.move(864, 5) }
        }
        say(name, where, all.map((q) => q.id).join(' ')); if (await stands() !== was) bad.push(`${name}, ${where}: pointing at the signs has changed the game`)
      }
      await goes(where); if (kind !== 'stop' || acts.has(state.act)) continue; acts.add(state.act)
      // and the map of each act once: one stop of each kind, and what is told of it below
      await page.evaluate(() => { const r = window.table.road; if (r.place) r.act('side:chart') }); await page.waitForTimeout(1200)
      const stops = await page.evaluate(() => { const got = new Set(); return [...document.querySelectorAll('.road .stop:not(.here)')].flatMap((e) => { const kind = [...e.classList].find((c) => /^(fight|captain|signal|wreck|quiet|yard|end)$/.test(c)), r = e.querySelector('.mark')?.getBoundingClientRect(); return !r?.width || got.has(kind) ? [] : (got.add(kind), [{ kind, at: [r.x + r.width / 2, r.y + r.height / 2] }]) }) })
      for (const q of stops) {
        if (phone) await page.touchscreen.tap(...q.at); else await page.mouse.move(...q.at); await page.waitForFunction((at) => document.elementFromPoint(...at)?.closest('.stop')?.matches('.told'), q.at, { timeout: 2500 }).catch(() => bad.push(`${name}, ${where}, the map: ${q.kind} is touched, and nothing is told of it below`))
        const lost = await page.evaluate((kind) => [...document.querySelectorAll('.road .stop.told [data-on]')].map((e) => e.dataset.on).filter((id) => !document.querySelector(`.road .tip [data-icon="${id}"]`)).map((id) => `${kind}: ${id} under the stop is not told below`), q.kind); bad.push(...lost.map((l) => `${name}, ${where}, ${l}`))
        await goes(`${where}, the map, ${q.kind}`, '.road .tip', q.at); if (phone) await page.evaluate((s) => { window.table.road.state = s; if (window.table.road.place) window.table.road.act('side:chart') }, state); else await page.mouse.move(864, 5)
      }
    }
  } finally { await browser.close() }
}

await Promise.all([false, true].filter((phone) => !args.includes(phone ? 'desk' : 'phone')).map(over))
const left = Object.keys(DRAWN).filter((id) => !met.has(id)); console.log(`${pages.length} pages, ${met.size} signs${left.length ? `; on none of them: ${left.join(', ')}` : ''}`)
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 }
