// The page held against the match at every number it shows, with the page kept busy: at each change of a shield the numbers that any board of the match gives that boat, and at each rest the match's own.
import { open } from '../../lead/browse.mjs'
const [, , size, seed, me, foe, busy = '60'] = process.argv, B = 'http://127.0.0.1:8410'
const { page, close, problems } = await open({ size, dir: 'shots/hull' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${B}/draft/depths`)
const id = await page.evaluate(async (a) => { localStorage.setItem('hyperdraft:table:intro', '["depths"]'); localStorage.setItem('hyperdraft:table:lesson', '{"depths":null}'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) })).json()).id }, { game: 'depths', level: 'regular', seed: Number(seed), deck: me, foe_deck: foe })
await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000); await page.keyboard.press('Escape'); await wait(800)
await page.evaluate((busy) => {
  window.said = {}
  const read = () => { for (const e of document.querySelectorAll('.dp-boat[data-thing]:not(.dp-ghost)')) { const b = e.querySelector('.dp-hull > .dp-plate b'); if (!b) continue; const l = window.said[e.dataset.thing] ??= []; const n = Number(b.textContent); if (l.at(-1)?.[0] !== n) l.push([n, Math.round(performance.now())]) } }
  new MutationObserver(read).observe(document.querySelector('.t-board') ?? document.body, { subtree: true, childList: true, characterData: true }); read()
  let x = 7; const spin = () => { const till = performance.now() + (x = (x * 37) % 101) / 100 * 2 * busy; while (performance.now() < till); setTimeout(spin, 12) }; if (busy) spin() // so long, and never the same twice
}, Number(busy))
const all = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); return { last: p.last, turn: p.turn, ask: p.ask, over: !!p.over, moves: p.moves, steps: p.steps.map((s) => ({ n: s.n, kind: s.kind, left: Object.fromEntries(Object.entries(s.board.cards).filter(([, c]) => typeof c.left === 'number').map(([k, c]) => [k, c.left])), hurts: s.beats.filter((b) => /^(hurt|mend)$/.test(b.kind)).map((b) => [b.target, b.kind === 'hurt' ? b.n : -b.n]) })) } }, id)
let rests = 0, hits = 0, wrong = []
for (let k = 0; k < 40; k++) {
  let s; for (let i = 0; i < 150; i++) { s = await all(); if (s.over || (s.turn === 'you' && await page.evaluate(() => !document.querySelector('.t-play')?.matches('[data-watching], [data-telling]')))) break; await wait(300) }
  await wait(1500); s = await all(); if (s.over) break
  const now = s.steps.at(-1).left, page_ = await page.evaluate(() => Object.fromEntries(Object.entries(window.said).filter(([k]) => document.querySelector(`[data-thing="${k}"] .dp-hull`)).map(([k, l]) => [k, l.at(-1)[0]])))
  rests++; for (const [b, n] of Object.entries(page_)) if (b in now && now[b] !== n) wrong.push(`at rest, step ${s.last}: ${b} shows ${n}, is ${now[b]}`)
  const at = await page.evaluate(() => document.querySelector('.dp-shot') !== null)
  const fire = s.moves.find((m) => m.kind === 'fire' && m.why_not == null && m.targets.length) // a shot of mine by the match's own door, so that the page has it to tell
  const what = s.ask === 'block' || at ? s.moves.find((m) => m.kind === 'let') : fire ?? s.moves.find((m) => m.kind === 'end')
  if (!what) { console.log('nothing to do', s.ask); break }
  if (what.kind === 'fire') { const box = async (i) => page.locator(`.dp-boat[data-thing="${i}"]`).first().boundingBox(), a = await box(what.source), b = await box(what.targets[0]); if (a && b) { await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 }); await wait(250); await page.mouse.up() } }
  else await page.locator('.t-controls .t-end').first().click({ timeout: 4000 }).catch(() => {})
  await wait(900)
  if ((await all()).last === s.last) await page.locator('.t-controls .t-end').first().click({ timeout: 4000 }).catch(() => {})
}
const s = await all(), said = await page.evaluate(() => window.said)
for (const [b, l] of Object.entries(said)) { // every number that was shown has to be one that the match had, blow by blow, and no lower
  const had = new Set(); let left
  for (const st of s.steps) { for (const [t, n] of st.hurts) if (t === b && left !== undefined) { hits++; for (let i = 0; i <= Math.abs(n); i++) had.add(Math.max(0, left - Math.sign(n) * i)); left = Math.max(0, left - n) } if (b in st.left) had.add(left = st.left[b]) }
  for (const [n] of l) if (!had.has(n)) wrong.push(`${b} showed ${n}; the match had ${[...had].join(' ')}`)
  let low = Infinity; const mended = s.steps.some((st) => st.hurts.some(([t, n]) => t === b && n < 0))
  if (!mended) for (const [n] of l) { if (n > low) wrong.push(`${b} rose from ${low} to ${n}: ${l.map((x) => x.join('@')).join(' ')}`); low = Math.min(low, n) }
}
console.log(size, seed, me, foe, `busy ${busy}: match ${id}, ${rests} rests, ${hits} hits, ${s.steps.length} steps, over ${s.over}; wrong: ${wrong.length}`); wrong.slice(0, 12).forEach((w) => console.log('  ', w)); console.log((await problems()).slice?.(0, 3)); await close()
