const fs = await import('fs')
await page.goto('http://localhost:8272/play/8dfa9b84f16a454d'); await page.waitForSelector('.t-play'); await wait(3500)
const at = (i) => page.evaluate((i) => { const e = i === 'foe' ? document.querySelector('.mx-player[data-who=foe]') : [...document.querySelectorAll('.t-board [data-thing], .t-hand [data-thing]')].find((x) => x.dataset.thing === i); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, i)
const c = await page.context().newCDPSession(page); const frames = []
if ('-' !== '-') { const a = await at('-'), b = '-' === '-' ? { x: 860, y: 440 } : await at('-'); await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await wait(16) } await wait(900); await shot('film0aim-' + size) }
c.on('Page.screencastFrame', async (f) => { frames.push([f.metadata.timestamp, f.data]); await c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
await c.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 }); const t0 = Date.now() / 1000
if ('-' !== '-') await page.mouse.up(); else await page.locator('.t-controls .t-end').click()
await wait(14 * 1000); await c.send('Page.stopScreencast')
let last = -1; const out = []
for (const [t, d] of frames) { const ms = Math.round((t - t0) * 1000); if (ms - last < -700) continue; last = ms; out.push(ms); fs.writeFileSync('/tmp/d/shots/film' + String(ms).padStart(5, '0') + '.jpg', Buffer.from(d, 'base64')) }
return [frames.length, out]
