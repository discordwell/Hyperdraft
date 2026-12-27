import { createRequire } from 'module'
import { readFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const id = readFileSync(`${process.env.TABLES}/kept-pokemon-7-m1.txt`, 'utf8'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1728, height: 934 } })
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["pokemon"]'))
await p.goto(`http://127.0.0.1:8702/play/${id}`); await p.waitForSelector('.pk-m-birds'); await new Promise((r) => setTimeout(r, 3500))
await p.addStyleTag({ content: '.pk-field { opacity: .25 }' })
await p.evaluate(() => { const e = document.querySelector('.pk-m-birds'); e.style.opacity = 1; e.style.transform = 'translate(150%, -90%) scale(.85, .5)'; const f = e.cloneNode(true); f.style.transform = 'translate(260%, -130%) scale(.95, 1)'; e.after(f) })
await p.screenshot({ path: process.env.HOME + '/lab/smooth/birds-desk.png', clip: { x: 200, y: 40, width: 900, height: 360 } }); await b.close()
