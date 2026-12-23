// mirror.mjs <id> <folder>: a game's build as the live site gives it, as far as a fight needs it.
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
const [, , id, folder] = process.argv, home = `https://hyperdraft.discordwell.com/roguelike/${id}/`
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), page = await b.newPage({ viewport: { width: 1200, height: 750 } })
await page.route(/runlog/, (r) => r.abort())
const saves = []
page.on('response', (r) => { const u = new URL(r.url()); if (!r.url().startsWith(home) || r.status() !== 200) return
  const name = u.pathname.slice(`/roguelike/${id}/`.length) || 'index.html'
  saves.push(r.body().then((body) => { mkdirSync(dirname(join(folder, name)), { recursive: true }); writeFileSync(join(folder, name), body) }).catch(() => {})) })
await page.goto(`${home}?hooks=1&frozen=1&seed=7`, { waitUntil: 'load' }); await page.waitForFunction(() => '__yard' in window, null, { timeout: 60000 }); await page.evaluate(() => window.__yard.ready?.())
const pick = process.argv[4]
if (pick) await page.evaluate(async (name) => { const y = window.__yard; await y.loadSave(y.frames().find((f) => f.id === name).save); await y.settled() }, pick)
await page.waitForTimeout(4000); await Promise.all(saves)
for (const extra of ['entry.json', 'save-format.json', 'wiki/index.html', 'wiki/ask.json']) { const r = await fetch(home + extra); if (r.ok) { mkdirSync(dirname(join(folder, extra)), { recursive: true }); writeFileSync(join(folder, extra), Buffer.from(await r.arrayBuffer())) } }
console.log(id, saves.length, 'files'); await b.close()
