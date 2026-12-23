#!/usr/bin/env node
// A run on the built page from the first page to the last, its clock stepped by hand, and every word her voice is asked for written down with its second, for _bench/sound.mjs --says.
//   node _bench/run.mjs <out.json> [won|lost] [acts 3] [seed 5] [stops 99]
// The way is the one run/sailor.mjs takes, and every button is pressed where it stands. The fights are made short: against small ones there is one foe, a captain has two marks of hull left and after three turns a torpedo of hers is on its way into him. `lost`: the first captain of the last act finds her with one mark.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { road } from '../run/road.mjs'
import { sailor } from '../run/sailor.mjs'
import { player } from '../grid/players/who.mjs'
import { cell } from '../grid/shadow/core.mjs'
import * as rules from '../grid/shadow/rules.mjs'
import { browserPath } from './hand.mjs'

const here = dirname(fileURLToPath(import.meta.url)), [out, how = 'won', acts = '3', seed = '5', stops = '99'] = process.argv.slice(2), plain = (s) => JSON.parse(JSON.stringify(s)), began = Date.now(), tells = (s) => console.log(`${((Date.now() - began) / 1000).toFixed(0).padStart(4)} s  ${s}`)
const R = road(rules), sails = sailor(R, rules, 'best'), looks = player('looks', { far: 1, wide: 0.5 })
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test'), browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const easy = (s) => { const f = plain(s); if (f.him) f.him.lights = Math.min(f.him.lights, 2); else f.foes = f.foes.slice(0, 1); return f }, frail = (s) => ({ ...plain(s), lights: 1 })
/** Her torpedo is four spaces from him, and nothing lies between them */
const breaks = (s) => { const f = plain(s), [x, y] = cell(f.him, 0, -4); Object.assign(f, { rubble: [], ships: [], waits: 0 }); Object.assign(f.him, { ships: [], bays: f.him.bays.map(() => null), lights: 1, speed: 0, helm: null, worn: 0 }); f.torps = [{ id: f.next++, kind: 'torpedo', card: 'torpedo', mine: 1, x, y, face: (f.him.face + 1) % 4, n: 4, run: 3, turns: 3, hull: 1 }]; return f }
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 560 } }), errors = []; page.setDefaultTimeout(60000); page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 400)))
  await page.goto(`${pathToFileURL(join(here, '../grid/shadow/index.html')).href}?ship=block#fight`); await page.waitForFunction(() => window.table?.scene)
  await page.evaluate(() => {
    const t = window.table, sc = t.scene, own = sc.tick, w = window.w = { says: [], clock: 0 }, pages = () => !!document.querySelector('.road:not([hidden]), .flies, .leads, .front, .last'), wait = (ms) => new Promise((go) => setTimeout(go, ms)); let was = null, deep = 0
    sc.tick = () => false; w.step = async (s) => { for (let i = 0; i < Math.round(s / 0.05); i++) { w.clock += 0.05; own(0.05, i % 2 === 0 && pages()); for (let j = 0; j < 12; j++) await null } await wait(0) }
    w.mark = (what) => w.says.push([w.clock, 'MARK', what])
    // what a word says of its own accord is not written down: it says it again when it is played
    for (const [name, f] of Object.entries(sc.voice)) sc.voice[name] = (...what) => { if (deep) return f(...what); if (name === 'is') { if (was && Math.abs(was[0] - what[0]) < 0.04 && Math.abs(was[1] - what[1]) < 0.04 && was[2] === what[2]) return; was = what } w.says.push([+(w.clock + sc.voice.later).toFixed(3), name, ...what]); deep++; f(...what); deep-- }
    w.quiet = async (most, n = 10) => { let q = 0; const end = w.clock + most; while (q < n && w.clock < end) { await w.step(0.05); q = t.busy ? 0 : q + 1; await wait(t.busy ? 4 : 0) } }
    w.comes = async (most = 12) => { let q = 0; const end = w.clock + most, r = document.querySelector('.road'); while (q < 6 && w.clock < end) { await w.step(0.05); q = r.matches('.sailing,.coming,.taking,.backs') || document.querySelector('.flies') ? 0 : q + 1; await wait(2) } }
    w.click = (sel) => { const e = [...document.querySelectorAll(sel)].find((b) => !b.disabled && getComputedStyle(b).visibility !== 'hidden'); e?.click(); return !!e }
    w.fight = async (f) => { const r = t.road, was = w.says.length; r.state = { ...r.state, fight: f }; w.says.length = was; for (let i = 0; i < 40; i++) { await w.quiet(20); if (!t.busy && !t.seen.waits) break } }
  })
  const state = () => page.evaluate(() => JSON.parse(JSON.stringify(window.table.road.state))), fight = () => page.evaluate(() => JSON.parse(JSON.stringify(window.table.state)))
  await page.evaluate((s) => { window.w.mark('the first page'); window.table.front(s, () => (window.w.front = 1)) }, plain(rules.start(2, 'match.carrier'))); for (let i = 0; i < 400 && !(await page.evaluate(() => window.w.front)); i++) { await page.evaluate(() => window.w.step(0.05)); await new Promise((go) => setTimeout(go, 30)) }
  await page.evaluate(async (s) => { const { table: t, w } = window; await w.step(12); w.mark('into the run'); t.scene.voice.pressed(); t.goes(); t.road.state = s }, plain(R.start(+seed, 'hard')))
  for (let n = 0; n < 200; n++) {
    const s = await state(); if (s.end || s.act >= +acts || s.act * 10 + s.at >= +stops) break
    if (s.place === 'fight') {
      const him = !!s.fight.him, last = how === 'lost' && s.act >= +acts - 1 && him; await page.evaluate(async ([f, what]) => { const { w } = window; w.mark(what); await w.quiet(6); await w.fight(f); await w.step(2) }, [(last ? frail : easy)(s.fight), him ? `a captain, act ${s.act + 1}, stop ${s.at}: ${s.fight.captain.name}` : `a small fight, act ${s.act + 1}, stop ${s.at}`])
      for (let turn = 0; turn < 9; turn++) {
        const f = await fight(); if (rules.over(f)) break; if (him && !last && turn === 3) await page.evaluate(async (f) => { window.w.mark('his end'); await window.w.fight(f) }, breaks(f))
        for (const k of last || him && turn === 3 ? [] : looks(f)) await page.evaluate(async (k) => { const { table: t, w } = window; if (!t.keys().includes(k)) return; if (/^card/.test(k)) { t.scene.voice.lifted(); await w.step(0.7) } t.press(k); await w.step(1.1) }, k)
        await page.evaluate(async () => { const { table: t, w } = window; if (t.keys().includes('end')) t.press('end'); await w.quiet(40, 20) })
      }
      const over = await page.evaluate(async () => { const { table: t, w } = window, over = t.state.over; w.mark(over ? `the fight is ${over}` : 'the fight is left'); if (over) await w.step(6); else { const r = t.road; r.state = r.rules.stands(r.state, { ...structuredClone(r.state.fight), over: 'won' }, true) } await w.comes(6); return over }); tells(`   ${over ?? 'left'}`)
      if (over && !(await page.evaluate(() => !!document.querySelector('.tb-panel:not([hidden]) [data-road=new]'))) && (await state()).place === 'fight') await page.evaluate(async () => { const { w } = window; if (!w.click('.tb-panel:not([hidden]) .go')) document.querySelector('canvas').click(); await w.comes(6) })
      continue
    }
    await page.evaluate(() => window.w.comes()); const at = `act ${s.act + 1}, stop ${s.at}, ${R.see(s).stop.kind}`, keys = sails.keys(s); tells(`${at}: ${keys.join(' ')}`); await page.evaluate(async (what) => { window.w.mark(what); await window.w.step(2.5) }, at)
    for (const k of keys) await page.evaluate(async (k) => { const { table: t, w } = window; if (k === 'sail') w.mark('she goes on'); if (!w.click(`.road [data-road="${k}"]`)) t.road.act(k); if (k !== 'sail') await w.step(1) }, k)
    await page.evaluate(() => window.w.comes())
  }
  const { end } = await state(), says = await page.evaluate(async (end) => { const { w } = window; w.mark(end ? `the last page: ${end}` : 'it stops here'); await w.step(end ? 8 : 1); w.mark('the end'); return w.says }, end); writeFileSync(out, JSON.stringify(says)); tells(`${says.length} words, ${end ?? 'not at its end'} ${errors.join('\n')}`); if (errors.length) process.exitCode = 1
} finally { await browser.close() }
