import { match, W } from './lib.mjs'
const [size, foe = 'Gardevoir', least = 3, late = ''] = process.argv.slice(2)
const has = (s) => s.moves.find((x) => x.kind === 'attack' && x.label.startsWith('Phantom Dive'))
const want = /Dragapult ex|Drakloak|Dreepy/, to = (x) => x.label.split(/ (?:to|on|for|with) /).pop()
const rank = { energy: (x) => (want.test(to(x)) ? 1 : 6), attack: 8.5, bench: (x) => (want.test(x.label) ? -1 : .5), pick: (x) => (want.test(x.label) ? -1 : 0), part: (x) => (want.test(x.label) ? -1 : 0),
  retreat: (x, st) => { const act = st.board.cards[st.board.you.active], b = st.board.cards[x.targets?.[0]]; return !want.test(act?.name ?? '') && want.test(b?.name ?? '') && (b?.energy?.length ?? 0) > 1 ? 4 : 10 } }
let m, s
for (let k = 0; k < 14 && !s; k++) { m = await match({ size, deck: 'Dragapult', foe, seed: 7 + k }); s = await m.until((s) => has(s) && s.board.foe.bench.length >= +least && (!late || s.board.you.prizes_left <= +late), rank); if (!s) await m.close() }
if (!s) { console.log('never'); process.exit() }
const { page } = m; await m.show()
const big = () => page.locator('.pk-end .t-end:visible').allInnerTexts(), hp = () => page.locator('.pk-bench[data-who=foe] .pk-hp').allInnerTexts()
const last = async () => (await m.now()).last
console.log(size, 'turn', s.board.turn, 'prizes', s.board.you.prizes_left, 'bench', s.board.foe.bench.map((b) => `${b} ${s.board.cards[b].name} ${s.board.cards[b].hp_left}`))
const plate = await m.mid(".pk-front[data-who=you] .pk-strike >> nth=1"); await m.tap(plate); await W(600); await m.shot(`${size}-0aim`); await m.tap(plate); await W(3500)
await m.shot(`${size}-1asked`); const n0 = await last(); console.log('asked', (await m.now()).board.ask?.words, await big(), await hp())
if (!(await m.now()).board.ask?.lay) { console.log('no lay', (await m.now()).over); await m.close(); process.exit() }
const bd = (await m.now()).board, b = [...bd.foe.bench].sort((x, y) => bd.cards[x].hp_left - bd.cards[y].hp_left), tapOn = async (id) => { await m.tap(await m.thing(id, .5, .45)); await W(90) }
const kill = Math.min(5, Math.ceil(bd.cards[b[0]].hp_left / 10)); for (let i = 0; i < kill; i++) await tapOn(b[0]); for (let i = kill; i < 5; i++) await tapOn(b[1]); await W(300); await m.shot(`${size}-2five`); console.log('5 laid', await big(), await hp(), 'made', (await last()) - n0)
await m.tap(await m.mid(`.t-play [data-thing="${b[0]}"] .pk-less`)); await W(200); console.log('one back', await big(), await hp())
await m.tap(await m.mid('.t-undo')); await W(200); console.log('Undo', await big(), await hp(), 'made', (await last()) - n0, 'still asked', !!(await m.now()).board.ask)
await m.tap(await m.mid('.pk-end .t-end')); await W(300); console.log('button before all lie: made', (await last()) - n0)
for (let i = 0; i < 6; i++) await tapOn(b[0]); await W(250); await m.shot(`${size}-3full`); console.log('all', await big(), await hp(), await page.locator('.t-note').allInnerTexts())
const cdp = await m.context.newCDPSession(page), frames = []
await page.evaluate(() => { window.__h = []; const t0 = performance.now(); const f = () => { const x = [...document.querySelectorAll('.pk-bench[data-who=foe] .pk-hp')].map((e) => e.innerText.replace(/\s+/g, '>')).join(' ') + ' | ' + [...document.querySelectorAll('.pk-end .t-end')].map((e) => e.innerText).join(',') + ' | laid ' + document.querySelectorAll('.pk-laid').length; if (window.__h.at(-1)?.[1] !== x) window.__h.push([Math.round(performance.now() - t0), x]); if (performance.now() - t0 < 5000) requestAnimationFrame(f) }; f() })
cdp.on('Page.screencastFrame', (f) => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70 })
await m.tap(await m.mid('.pk-end .t-end')); await W(2600); await cdp.send('Page.stopScreencast')
const { writeFileSync } = await import('node:fs'); const t0 = frames[0]?.[0]; for (let i = 0; i < 6; i++) { const t = t0 + .12 + i * .3, f = frames.reduce((x, y) => (Math.abs(y[0] - t) < Math.abs(x[0] - t) ? y : x)); writeFileSync(`/tmp/pkm2nd/shots/${size}-4go${i}.jpg`, Buffer.from(f[1], 'base64')) }
await W(2500); console.log((await page.evaluate(() => window.__h)).map((x) => x.join(' ')).join('\n'))
const st = await page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()).steps, m.id); console.log(st.slice(n0, n0 + 9).map((x) => `${x.n} ${x.by} ${x.kind} ${x.label} [${x.beats.map((b) => b.kind + (b.name !== undefined ? ':' + b.name : ''))}]`).join('\n'))
await page.locator('.t-icon').first().click().catch(() => {}); await W(500); await m.shot(`${size}-5log`)
console.log(await m.problems()); await m.close()
