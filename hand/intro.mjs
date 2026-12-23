import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [port, game, size, out] = process.argv.slice(2), dir = `/tmp/hand/pages/${out}`; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone }), p = await c.newPage(); const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
const id = (await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, level: 'regular', seed: 7 }) })).json()).id
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-intro'); await wait(3000)
const cdp = await c.newCDPSession(p); let k = 0, t0 = Date.now(); const said = []; let what = 'before'
cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => { void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); writeFileSync(`${dir}/${String(k).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')); said.push(`${Math.round(metadata.timestamp * 1000 - t0)} ${what}`); k++ })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, everyNthFrame: 1, maxWidth: phone ? 390 : 1152, maxHeight: phone ? 844 : 623 }); t0 = Date.now(); await wait(300)
what = 'next'; await p.locator('.t-intro .t-main').click(); await wait(1200); what = 'back'; await p.getByRole('button', { name: 'Back' }).click(); await wait(800)
await cdp.send('Page.stopScreencast'); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(out, 'pictures', k, 'wrong', wrong.join(' | ')); await b.close()
