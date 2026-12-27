// end.mjs "<sizes>" <seeds,...> [tag]: matches the server plays out, and their last page
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync } from 'fs'
const { chromium } = createRequire('~/tools/')('playwright')
const SIZES = { desk: [1728, 934], phone: [390, 844, 1], side: [844, 390, 1], small: [360, 640, 1] }, base = process.env.BASE ?? 'http://127.0.0.1:8798', tag = process.argv[4] ?? 'end', kept = '~/lab/cats19/ends.json'
const call = async (path, body) => (await fetch(`${base}/api/table${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const ids = existsSync(kept) ? JSON.parse(readFileSync(kept)) : {}, decks = ['Couch Empire', 'Naptime Tyrants', 'Snack Rush', 'Shadow Cats', "Greg's Diary", 'Naptime Denial']
for (const seed of process.argv[3].split(',')) { if (ids[seed]) continue
  let p = await call('', { game: 'cats', level: 'regular', seed: +seed, deck: decks[+seed % 6], foe_deck: decks[(+seed * 2 + 3) % 6] })
  for (let n = 0; n < 600 && !p.over; n++) { if (p.turn !== 'you') { await wait(60); p = await call(`/${p.id}?since=-1`); continue } const m = p.moves.filter((x) => !x.why_not && x.kind !== 'concede'); p = await call(`/${p.id}/move`, { move: m[Math.floor(Math.random() * m.length)].id, at: p.last }) }
  ids[seed] = p.id; writeFileSync(kept, JSON.stringify(ids)) }
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const name of process.argv[2].split(';')) for (const seed of process.argv[3].split(',')) {
  const [w, h, touch] = SIZES[name], c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: +(process.env.DPR ?? 1) }), p = await c.newPage()
  await p.addInitScript((k) => { for (const [a, v] of Object.entries(k)) localStorage.setItem(a, JSON.stringify(v)); localStorage.setItem('hyperdraft:table:intro', '["cats"]'); localStorage.setItem('hyperdraft:table:lesson', '{"cats":null}') }, JSON.parse(process.env.KEPT ?? '{}'))
  await p.goto(`${base}/play/${ids[seed]}`); await p.waitForSelector('.cats-story', { timeout: 20000 }).catch(() => console.log('no story')); await wait(3500)
  await p.screenshot({ path: `~/lab/cats19/shots/${tag}-${name}-${seed}.jpg`, type: 'jpeg', quality: 90 }); await c.close()
}
await b.close()
