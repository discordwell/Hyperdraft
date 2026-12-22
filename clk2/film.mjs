// film.mjs <port> <size> <id> <button text> : presses it and films what comes, one picture as often as it can
import { open } from './browse.mjs'
const [, , port, size, id, text, ms = '4500'] = process.argv
const { page, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(1500)
const cdp = await page.context().newCDPSession(page); const shots = []
cdp.on('Page.screencastFrame', (f) => { shots.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
await page.evaluate(() => { const log = window.__log = []; let was = ''; const t0 = performance.now(); const tick = () => { const now = ['foe', 'you'].map((w) => document.querySelector(`.clk-core[data-side=${w}] .clk-shop .clk-front`)?.textContent).join(' ') + ' | ' + [...document.querySelectorAll('.t-float')].map((f) => f.dataset.of + f.textContent + (getComputedStyle(f).opacity > .1 ? '' : ' waits')).join(', ') + ' | ' + (document.querySelector('.clk-robot[data-style]')?.getAttribute('aria-label') ?? ''); if (now !== was) log.push(Math.round(performance.now() - t0) + ' ' + now); was = now; requestAnimationFrame(tick) }; tick() })
await page.locator('button', { hasText: text }).first().click()
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: size === 'phone' ? 390 : 864, maxHeight: size === 'phone' ? 844 : 467 })
await page.waitForTimeout(Number(ms)); await cdp.send('Page.stopScreencast')
const fs = await import('node:fs'); fs.rmSync(`shots/film-${size}`, { recursive: true, force: true }); fs.mkdirSync(`shots/film-${size}`, { recursive: true })
const t0 = shots[0][0]; for (const [t, d] of shots) fs.writeFileSync(`shots/film-${size}/${String(Math.round((t - t0) * 1000)).padStart(5, '0')}.jpg`, Buffer.from(d, 'base64'))
console.log(shots.length, 'pictures in', ((shots.at(-1)[0] - t0)).toFixed(2), 's'); console.log((await page.evaluate(() => window.__log)).join('\n')); await close()
