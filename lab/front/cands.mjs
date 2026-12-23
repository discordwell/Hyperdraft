// cands.mjs <id> [name ...]: without names, lists the game's fighting moments; with, a small picture of each into ./c/<id>-<name>.jpg
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const [, , id, ...names] = process.argv
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] })
const c = await b.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1 })
await c.route(/runlog/, (r) => r.abort())
const p = await c.newPage()
await p.goto(`https://hyperdraft.discordwell.com/roguelike/${id}/?hooks=1&frozen=1&seed=7`, { waitUntil: 'load', timeout: 90000 })
await p.waitForFunction(() => '__yard' in window, null, { timeout: 120000 }); await p.evaluate(() => window.__yard.ready?.())
const fr = await p.evaluate(() => window.__yard.frames().map(({ id, tags }) => ({ id, tags })))
if (!names.length) console.log(id, fr.filter((f) => f.tags.includes('page:fight')).map((f) => f.id + '[' + f.tags.filter((t) => t !== 'page:fight').join(',') + ']').join('  '))
mkdirSync('c', { recursive: true })
for (const n of names) { try {
  await p.evaluate(async (name) => { const y = window.__yard; await y.loadSave(y.frames().find((f) => f.id === name).save); await y.settled(); await document.fonts.ready }, n)
  await p.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 })
  await p.screenshot({ path: `c/${id}-${n}.jpg`, type: 'jpeg', quality: 80, timeout: 60000 }); console.log(id, n) } catch (e) { console.log(id, n, String(e).slice(0, 200)) } }
await b.close()
