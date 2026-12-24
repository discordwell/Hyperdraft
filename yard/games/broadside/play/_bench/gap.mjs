#!/usr/bin/env node
// What the map tells without a word, as thirteen stills in order, for somebody who has been told nothing: from the first map to the third stop, then one captain's end and who goes through after it. The clock of the scene is stepped by hand (film.mjs).
//   node _bench/gap.mjs <built page, index.html> <directory for 01.png to 13.png> [desk|phone] [act, 1 to 3: whose captain falls]
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { road } from '../run/road.mjs'
import * as rules from '../grid/shadow/rules.mjs'
import { answer } from '../grid/players/captain.mjs'
import { REGULAR } from '../grid/players/match.mjs'
import { browserPath } from './hand.mjs'
const here = dirname(fileURLToPath(import.meta.url)), [built, out, how = 'desk', act = '1'] = process.argv.slice(2), phone = how === 'phone', R = road(rules); mkdirSync(out, { recursive: true })
const lot = (n) => () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }

/** A run that is ready to go on at the start and at its first two stops, and how it stands at the third. */
function begun(seed) { const die = lot(seed), at = []; let s = R.start(seed, 'hard'); for (let i = 0; i < 900 && at.length < 4 && !s.end; i++) { if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); continue } const k = R.legal(s).map((q) => q.key); if (k.includes('sail')) { at.push(s); s = R.step(s, 'sail').state } else s = R.step(s, k[Math.floor(die() * k.length)]).state } return at }
/** Before the last turn of a fight with whoever holds the end of an act, all of it played, and she wins. */
function dying(act) {
  for (let seed = 1; seed < 200; seed++) {
    const die = lot(seed); let s = R.start(seed, 'regular'); for (let i = 0; i < 4000 && !s.end && !(s.place === 'fight' && s.act === act && s.at > R.rows(s)); i++) { if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); continue } const k = R.legal(s).map((q) => q.key); s = R.step(s, k.includes('sail') ? 'sail' : k[Math.floor(die() * k.length)]).state } if (s.place !== 'fight') continue
    let f = s.fight, last = f; for (let n = 0; n < 400 && !rules.over(f); n++) { const legal = rules.legal(f).map((k) => k.key); if (!legal.includes('end')) { f = rules.step(f, legal[0]).state; continue } for (const k of answer(rules.veiled(f), undefined, REGULAR)) { if (rules.over(f) || !rules.legal(f).some((q) => q.key === k)) break; f = rules.step(f, k).state } if (rules.over(f)) break; last = f; f = rules.step(f, 'end').state } if (rules.over(f) === 'won' && rules.over(last) !== 'won') return { ...s, fight: last }
  }
}

const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test'), browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const page = await (await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } })).newPage(), errors = []; page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 400)))
  await page.goto(`${pathToFileURL(resolve(built)).href}#fight`); await page.waitForFunction(() => window.table?.scene)
  await page.evaluate(() => {
    const sc = window.table.scene, own = sc.tick; let moved = false; sc.tick = () => { const m = moved; moved = false; return m }; document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true
    const gl = document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4), each = 0.1 // of all that moves a picture is drawn, and it is waited for: a machine without a card would still be drawing them when the still is taken
    window.step = async (s) => { for (let left = s; left > 1e-6; left -= each) { const dt = Math.min(each, left); for (const a of document.getAnimations()) { a.pause(); const end = a.effect.getComputedTiming().endTime, t = (a.currentTime ?? 0) + dt * 1000; if (t >= end) a.finish(); else a.currentTime = t } own(dt, true); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); moved = true; for (let j = 0; j < 12; j++) await null } await new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(go))); for (const a of document.getAnimations()) a.pause() }
  })
  let n = 0; const step = (s) => page.evaluate((s) => window.step(s), s), still = async (s = 0) => { if (s) await step(s); await page.screenshot({ path: join(out, `${String(++n).padStart(2, '0')}.png`), timeout: 120000 }) }
  const stands = (s) => page.evaluate((s) => { window.table.road.state = s; if (s.place === 'stop') window.table.road.act('side:chart') }, s), sails = () => page.evaluate(() => window.table.road.act('sail'))
  const [first, one, two, three] = begun(7)
  for (const [s, under] of [[first, 0.35], [one, 1.3], [two, 1.5]]) { await stands(s); await still(3); await sails(); await still(under); if (s === first) await still(1.1); await step(3) } // the map, what she leaves flies to him, he shuts the gap a little more, and she breaks the ice
  await stands(three); await still(3)
  await stands(dying(act - 1)); await step(4); await page.evaluate(() => document.querySelector('.tb-end').click()); let waits = 0; while (!(await page.evaluate(() => !!document.querySelector('.road.through')))) { await step(0.25); await page.evaluate(() => document.querySelector('.tb-panel:not([hidden]) [data-do=on]')?.click()); if (++waits > 100) throw new Error('he does not fall'); if (waits === 14) await still() } // he breaks
  for (const s of [0.9, 0.7, 0.7]) await still(s); await still(4) // the eye goes up, they go through past her, and what comes after it
  console.log(errors.join('\n') || 'no error', `${n} stills in ${resolve(out)}`)
} finally { await browser.close() }
