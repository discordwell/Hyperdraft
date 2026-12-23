#!/usr/bin/env node
// A turn as a sheet of pictures. The clock of the scene is stepped by hand, so the pictures stand at true seconds however slowly this machine draws.
//   node _bench/film.mjs <toy> <out.png> "<js that sets the board up>" "<js that begins what plays>" [seconds 5] [pictures 12] [WxH 960x520] [from which second 0]
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from './hand.mjs'
const here = dirname(fileURLToPath(import.meta.url)), [toy, out, set, go, secs = 5, many = 12, size = '960x520', from = 0] = process.argv.slice(2), [width, height] = size.split('x').map(Number)
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const page = await browser.newPage({ viewport: { width, height } }), errors = []; page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 500)))
  await page.goto(`${pathToFileURL(join(here, '..', toy, 'index.html')).href}#fight`); await page.waitForFunction(() => window.table?.scene)
  await page.evaluate(() => { const sc = window.table.scene, own = sc.tick; let moved = false; sc.tick = () => { const m = moved; moved = false; return m }
    window.step = async (s) => { for (let k = Math.max(1, Math.round(s / 0.05)), i = 0; i < k; i++) { if (own(s / k, i === k - 1)) moved = true; for (let j = 0; j < 12; j++) await null } moved = true; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))) }
    // what the page itself moves (cards, boxes) goes by the same clock
    const walk = window.step; window.step = async (s) => { for (let left = s; left > 1e-6; left -= 0.05) { const dt = Math.min(0.05, left); for (const a of document.getAnimations()) { a.pause(); const end = a.effect.getComputedTiming().endTime; if ((a.currentTime ?? 0) + dt * 1000 >= end) a.finish(); else a.currentTime = (a.currentTime ?? 0) + dt * 1000 } await walk(dt) } for (const a of document.getAnimations()) a.pause() } })
  await page.evaluate(set); await page.evaluate(() => window.step(3)); await page.evaluate(go)
  const each = secs / many, shots = []; for (let i = 0; i < many; i++) { await page.evaluate((s) => window.step(s), i ? each : 0.05 + Number(from)); shots.push({ t: (Number(from) + i * each).toFixed(2), busy: await page.evaluate(() => window.table.busy), src: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }) }
  const sheet = await browser.newPage({ viewport: { width: 1920, height: Math.ceil(many / 3) * Math.round(640 * height / width) } })
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,640px);background:#000">${shots.map((s) => `<div style="position:relative;font:700 20px sans-serif;color:#ff0"><img style="width:640px;display:block" src="data:image/jpeg;base64,${s.src}"><b style="position:absolute;left:300px;top:4px">${s.t}${s.busy ? '' : ' over'}</b></div>`).join('')}</body>`)
  await sheet.screenshot({ path: resolve(out) }); console.log(errors.join('\n') || 'no error', resolve(out))
} finally { await browser.close() }
