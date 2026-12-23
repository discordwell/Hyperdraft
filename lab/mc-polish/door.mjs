// door.mjs <port> <desk|phone> <out>: from the door's Play to the table, on the real clock: when things stand, and the pictures of it
import { mkdirSync, writeFileSync } from 'node:fs'
const { open } = await import(process.env.HOME + '/tools/browse.mjs')
const [port, size, out] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const { page, close } = await open({ size, delay: 40 })
await page.goto(`http://127.0.0.1:${port}/draft/minecraft`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft']))); await page.reload()
await page.waitForTimeout(5000)
const asked = []; page.on('request', (r) => /\.(webp|js|css|json)|api/.test(r.url()) && asked.push([Date.now(), r.url().split('/').slice(-2).join('/')]))
await page.evaluate(() => { window.__s = []; const f = () => { const m = document.querySelector('.mc'); const k = [location.pathname.slice(0, 6), !!m, !!document.querySelector('[data-arriving]'), document.querySelectorAll('.t-hand-card').length, [...document.querySelectorAll('.t-hand img')].filter((i) => i.complete && i.naturalWidth).length].join(' '); if (window.__k !== k) { window.__k = k; window.__s.push([Date.now(), k]) } requestAnimationFrame(f) }; f() })
const cdp = await page.context().newCDPSession(page), shots = []
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { shots.push([metadata.timestamp * 1000, data]); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 864, maxHeight: 844 })
const t = Date.now(); await page.locator('button.t-main, button:has-text("Play")').last().click(); await page.waitForTimeout(+(process.env.FOR ?? 6000))
await cdp.send('Page.stopScreencast')
for (const [at, k] of await page.evaluate(() => window.__s)) console.log(at - t, k)
console.log('asked:', asked.map(([at, u]) => `${at - t} ${u}`).join(' | ').slice(0, 1500)); console.log(shots.length, 'pictures at', shots.map(([at]) => Math.round(at - t)).join(' '))
shots.forEach(([at, d]) => writeFileSync(`${out}/${String(Math.max(0, Math.round(at - t))).padStart(5, '0')}.jpg`, Buffer.from(d, 'base64'))); await close()
