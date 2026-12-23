#!/usr/bin/env node
// Five faults a reader proved on 23 December, each done again by hand on the built page: node grid/board/held.check.mjs [page.html]. Exits 1 and names those that are back. About half a minute.
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), file = resolve(process.argv[2] ?? join(here, '../shadow/index.html')), cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

/** In the page: a road that sails into a fight with its next key, and that fight one End away from won. */
const helpers = () => {
  window.quay = () => { const R = window.table.road.rules; let n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
    for (let seed = 1; seed < 60; seed++) { let s = R.start(seed, 'hard'); for (let i = 0; i < 400 && !s.end; i++) { const k = R.legal(s); if (k.some((q) => q.key === 'sail')) { const t = R.step(s, 'sail').state; if (t.place === 'fight' && t.fight.over === null) return s } s = R.step(s, k[Math.floor(die() * k.length)].key).state } } throw new Error('no road comes to a fight') }
  window.fought = (over) => { const R = window.table.road.rules, s = R.step(window.quay(), 'sail').state; return { ...s, fight: { ...s.fight, foes: [], late: [], due: [], torps: [], over } } }
}
const lies = (page) => page.evaluate(() => ({ menu: !document.querySelector('.tb-panel').hidden, text: document.querySelector('.tb-panel').innerText.slice(0, 60), road: !!document.querySelector('.road') && !document.querySelector('.road').hidden }))

const CASES = {
  'Enter held on Sail ends no turn': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.quay() }); await page.waitForTimeout(300)
    for (let i = 0; i < 25; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40) } await page.keyboard.up('Enter')
    await page.waitForTimeout(2500); const turn = await page.evaluate(() => window.table.state.turn); return turn === 1 || `turn ${turn}`
  },
  'a window that changes while she sails leaves the fight in its place': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.quay() }); await page.waitForTimeout(300); await page.evaluate(() => window.table.road.act('sail')); await page.waitForTimeout(250)
    await page.setViewportSize({ width: 900, height: 560 }); const rests = async () => { await page.waitForTimeout(600); await page.waitForFunction(() => window.table.scene.still && !window.table.busy) }; await rests(); const at = () => page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.me.cells?.[0] ?? t.seen.foes[0].cells[0])).map(Math.round) })
    const was = await at(); await page.evaluate(() => dispatchEvent(new Event('resize'))); await rests(); const now = await at(); return was.every((v, i) => Math.abs(v - now[i]) < 4) || `she lies at ${was}, and at ${now} after another change`
  },
  'Menu and Back at a stop is the stop again': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.fought(null) }); await page.waitForTimeout(500); await page.evaluate(() => { void window.table.press('end'); window.table.skip() }); await page.waitForFunction(() => window.table.state.over && !document.querySelector('.road').hidden, null, { timeout: 15000 })
    for (const back of [() => page.evaluate(() => document.querySelector('.tb-panel [data-do=close]').click()), () => page.keyboard.press('Escape')]) { await page.evaluate(() => window.table.menu()); await back(); const l = await lies(page); if (l.menu || !l.road) return `there stands "${l.text}"` } return true
  },
  'Escape opens no menu while somebody is led': async (page) => {
    await page.evaluate(() => { const t = window.table; t.begin(t.state, undefined, { only: () => false, pressed() {} }) }); await page.keyboard.press('Escape'); return !(await lies(page)).menu || 'the menu is open'
  },
  'a road whose fight is over goes on at its stop': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.fought('won') }); await page.waitForTimeout(400); return (await lies(page)).road || 'the finished fight lies there'
  },
  'a single fight that is over has its page when the table is opened again': async (page) => {
    await page.evaluate(() => { const t = window.table; sessionStorage.setItem(`broadside.fight.${document.title}`, JSON.stringify({ S: { ...t.state, over: 'won' }, choice: t.choice, trip: null })) }); await page.reload(); await page.waitForFunction(() => window.table?.state); await page.waitForTimeout(400)
    if (!(await page.evaluate(() => window.table.state.over))) return 'the fight was not taken up again'; return (await lies(page)).menu || 'no page'
  },
}
const does = async ([name, go]) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 540 } }), errors = []; page.on('pageerror', (e) => errors.push(e.message)); await page.addInitScript(helpers)
  try { await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 60000 }); const r = await go(page); return [name, r === true && errors.length ? errors[0] : r] } catch (e) { return [name, e.message.split('\n')[0]] } finally { await page.close() }
}
try { const all = [], left = Object.entries(CASES); await Promise.all([0, 1, 2].map(async () => { while (left.length) all.push(await does(left.shift())) })); for (const [name, r] of all) console.log(r === true ? 'holds ' : 'FAILS ', name, r === true ? '' : `: ${r}`); process.exitCode = all.every(([, r]) => r === true) ? 0 : 1 } finally { await browser.close() }
