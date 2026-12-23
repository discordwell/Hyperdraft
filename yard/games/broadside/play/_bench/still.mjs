#!/usr/bin/env node
// Where a turn stands still. A match is played by its own captain on both sides, the clock of the scene is stepped by hand, and every tenth of a second the picture is compared with the one before.
//   node _bench/still.mjs <toy> [lineup match.headlong, or "js:<what changes s (she) and h (he) before one turn>"] [seed 5] [turns 5] [all]
// One line a turn: how long it plays, every stretch over 0.25 s in which nothing moves, and what was being played then. all: the acts of the turn with their beginnings.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from './hand.mjs'
const here = dirname(fileURLToPath(import.meta.url)), [toy, lineup = 'match.headlong', seed = '5', turns = '5', all] = process.argv.slice(2), STEP = 0.1
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const page = await browser.newPage({ viewport: { width: 760, height: 420 } }), errors = []; page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 300)))
  await page.goto(`${pathToFileURL(join(here, '..', toy, 'index.html')).href}#fight`); await page.waitForFunction(() => window.table?.scene)
  await page.evaluate(({ lineup, seed }) => {
    const t = window.table, sc = t.scene, own = sc.tick, run = sc.run, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), gl = document.querySelector('canvas'); c.width = 190; c.height = 105; let was = null; sc.tick = () => false
    window.acts = []; window.now = 0; sc.run = (list, say, live) => run(list, (k, d) => { if (k === 'act') window.acts.push([+window.now.toFixed(1), d.do, d.id ?? d.piece?.id, d.n ?? d.lines?.length ?? '']); return say(k, d) }, live)
    window.step = async (s) => { for (let i = 0; i < 2; i++) { own(s / 2, i === 1); window.now += s / 2; for (let j = 0; j < 14; j++) await null } g.drawImage(gl, 0, 0, 190, 105); const d = g.getImageData(0, 0, 190, 105).data; let n = 0; if (was) for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - was[i]) + Math.abs(d[i + 1] - was[i + 1]) + Math.abs(d[i + 2] - was[i + 2]) > 24) n++; was = d; return n }
    t.choice.lineup = lineup.startsWith('js:') ? 'match.headlong' : lineup; t.choice.hard = 'hard'; t.choice.seed = seed; t.begin()
    if (lineup.startsWith('js:')) { const s = structuredClone(t.state), h = s.him; Object.assign(s, { helm: null, rubble: [], ships: [], torps: [] }); Object.assign(h, { helm: null, ships: [], bays: Array(6).fill(null) }); new Function('s', 'h', lineup.slice(3))(s, h); t.begin(s) }
  }, { lineup, seed: +seed })
  const ready = () => page.evaluate(async () => { for (let i = 0; i < 900 && (window.table.busy || !window.table.keys().includes('end')); i++) { await window.step(0.1); await new Promise((r) => setTimeout(r, 15)); if (window.table.state.over) return false } return true })
  for (let i = 0; i < (lineup.startsWith('js:') ? 1 : +turns); i++) {
    if (!await ready()) break
    const rest = await page.evaluate(async () => { const l = []; for (let k = 0; k < 12; k++) l.push(await window.step(0.1)); return Math.max(...l.slice(2)) }) // so much moves while nobody does anything: engines, dust
    await page.evaluate(() => { const t = window.table; for (let k = 0; k < 4; k++) { const l = t.keys(), c = (k < 3 && (l.find((q) => /^send:.*:(him|f\d|s\d)/.test(q)) ?? l.find((q) => q === 'fire') ?? l.find((q) => /^card:.*:\d$/.test(q)))); if (c) t.press(c) } }); await page.evaluate(async () => { for (let k = 0; k < 14; k++) await window.step(0.1) })
    const r = await page.evaluate(async (STEP) => { const t = window.table; window.acts = []; window.now = 0; t.press('end', true); const out = []; for (let k = 0; k < 200; k++) { const n = await window.step(STEP); out.push(n); if (!t.busy) break; await new Promise((r) => setTimeout(r, 0)) } return { out, acts: window.acts, turn: t.state.turn } }, STEP)
    const gaps = []; let from = null; r.out.forEach((n, k) => { if (n <= rest + 3) from ??= k; else { if (from !== null && k - from > 2) gaps.push([from, k]); from = null } }); if (from !== null && r.out.length - from > 2) gaps.push([from, r.out.length])
    const at = (k) => r.acts.filter((a) => a[0] <= k * STEP + 0.01).at(-1)?.slice(1).join(' ') ?? 'before the first act'
    console.log(`turn ${i + 1}: ${(r.out.length * STEP).toFixed(1)} s, ${r.acts.length} acts, ${rest} at rest${gaps.length ? `; still ${gaps.map(([a, b]) => `${(a * STEP).toFixed(1)}-${(b * STEP).toFixed(1)} (${at(a)})`).join(', ')}` : ''}`); if (all) console.log('   ', r.acts.map((a) => a.join(' ')).join(' | '), '\n   ', r.out.join(' '))
  }
  console.log(errors.join('\n') || 'no error')
} finally { await browser.close() }
