#!/usr/bin/env node
// Every word that stands on a page unasked, page by page: nothing is pointed at, and the cards of the hand and the menu are left out. (The owner, 2026-12-23: "an icon with numbers is all you need".)
//   node _bench/words.mjs [index.html] [phone] [shots <folder>] [only <part of a name>]
// Fights of the three acts with her orders given, and every kind of stop, from moments.mjs. shots: a picture of each as well.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from './hand.mjs'
import { fight, FIGHTS, run, STOPS } from './moments.mjs'

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), after = (word) => { const i = args.indexOf(word); return i < 0 ? null : args.splice(i, 2)[1] }, shots = after('shots'), only = after('only'), phone = args.includes('phone'), html = resolve(args.find((a) => a.endsWith('.html')) ?? join(here, '../grid/shadow/index.html'))
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test'), wanted = ([name]) => !only || name.includes(only); if (shots) mkdirSync(shots, { recursive: true })
/** The text on the page, by the box it stands in. */
const read = () => {
  const out = [], all = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (all.nextNode()) {
    const e = all.currentNode.parentElement, text = all.currentNode.textContent.replace(/\s+/g, ' ').trim(); if (!text || e.closest('script,style,.tb-hand,[hidden]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue
    const box = e.closest('button,.tag,p,li,h3,section,div'), last = out.at(-1); if (last?.box === box) last.text += ` ${text}`; else out.push({ box, name: String(box?.className || box?.tagName).split(' ').slice(0, 3).join('.'), text })
  }
  return out.map((q) => `${q.name}: ${q.text}`)
}
const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const page = await (await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { viewport: { width: 1728, height: 934 }, reducedMotion: 'reduce' })).newPage(); page.setDefaultTimeout(60000)
  await page.goto(`${pathToFileURL(html).href}#fight`); await page.waitForFunction(() => window.table?.state)
  const says = async (name) => { console.log(`\n== ${name}\n${(await page.evaluate(read)).join('\n')}`); if (shots) await page.screenshot({ path: join(shots, `${name.replace(/[^a-z0-9]+/g, '-')}.png`) }) }
  for (const [name, lineup, turn] of FIGHTS.filter(wanted)) { const s = fight(lineup, turn); if (!s) { console.log(`\n== ${name}: over before that turn`); continue } await page.evaluate((s) => window.table.begin(s), s.given); await page.waitForTimeout(2200); await says(name) }
  for (const [name, there] of STOPS.filter(wanted)) {
    const s = run(there); if (!s) { console.log(`\n== ${name}: no run comes there`); continue }
    await page.evaluate((s) => { window.table.road.state = s }, s); await page.waitForTimeout(2500); await says(name)
    if (/quiet/.test(name)) { await page.locator('button:has-text("The map")').first().click(); await page.waitForTimeout(1500); await says(name.replace('quiet', 'the map')); await page.keyboard.press('Escape') }
  }
} finally { await browser.close() }
