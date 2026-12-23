// same.mjs <game[:phone]> name=port ... : the same mid-match on each server, all animation held at one moment, as pictures to lay over each other
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, wait = (ms) => new Promise((r) => setTimeout(r, ms)), [which, ...sides] = process.argv.slice(2), [game, size] = which.split(':'), phone = size === 'phone'
const b = await chromium.launch()
for (const s of sides) { const [name, port] = s.split('='), keep = readFileSync(`${T}/kept-${game}-7-4.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
  writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } }, game)
  await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(14000); await p.mouse.move(4, 400); await wait(600)
  await p.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); if (a.animationName) a.currentTime = 1300 } }); await wait(400); await p.screenshot({ path: `${process.env.HOME}/lab/smooth/same-${game}-${size ?? 'desk'}-${name}.png` }); await c.close() }
await b.close()
