import fs from 'node:fs'
import { match, W } from './lib.mjs'
// a whole match by the Regular bot against the Regular bot's like, filmed: watch.mjs size deck foe seed every(ms) many
const [size, deck, foe, seed = 7, turns = 6] = process.argv.slice(2)
const m = await match({ size, deck, foe, seed: +seed })
const { page } = m
const s = await m.until((s) => s.board.turn >= +turns && s.moves.some((x) => x.kind === 'end'), { energy: 1, evolve: 0, bench: 0.5, play: 3, ability: 2, attack: 8 })
if (!s) { console.log('over early'); process.exit() }
await m.show()
const end = s.moves.find((x) => x.kind === 'attack') ?? s.moves.find((x) => x.kind === 'end')
const cdp = await m.context.newCDPSession(page); const frames = []
cdp.on('Page.screencastFrame', async (f) => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 75 })
await page.locator('.t-controls .t-end').click()
const t0 = Date.now(); while (Date.now() - t0 < 40000) { await W(400); const n = await m.now(); const watching = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); if (n.turn === 'you' && !watching && Date.now() - t0 > 3000) break }
await W(1500); await cdp.send('Page.stopScreencast')
const a = frames[0][0], b = frames.at(-1)[0]; console.log('seconds', (b - a).toFixed(1), frames.length, end.label)
const many = 24; for (let i = 0; i < many; i++) { const t = a + (i / (many - 1)) * (b - a); const f = frames.reduce((x, y) => (Math.abs(y[0] - t) < Math.abs(x[0] - t) ? y : x)); fs.writeFileSync(`/tmp/pkm3/shots/watch-${size}-${String(i).padStart(2, '0')}.jpg`, Buffer.from(f[1], 'base64')) }
await m.close()
