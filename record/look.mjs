// node look.mjs <port> <what: doors|shelf|ends> [games]
import { open } from '~/tools/browse.mjs'
const [, , port, what, only] = process.argv
const base = `http://127.0.0.1:${port}`
const games = (only ?? 'hearthstone,cats,pokemon,draft').split(',')
const made = (n, seed = 5) => { // a record as record.ts keeps it
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  const tally = () => ({ played: 0, won: 0, lost: 0, streak: 0, best: 0, last: [] })
  const out = { matches: {}, runs: {}, guests: {}, decks: {} }
  const add = (t, id, at, won, lost) => { const clean = won > 0 && !lost; t.played++; t.won += clean; t.lost += lost > 0 && !won; t.streak = clean ? t.streak + 1 : 0; t.best = Math.max(t.best, t.streak); t.last = [...t.last, { id, at, won, lost }].slice(-12) }
  for (let i = 0; i < n; i++) { const level = n === 3 || rnd() < 0.75 ? 'hard' : 'regular'; const x = n === 3 ? [0.1, 0.9, 0.1][i] : rnd(); add(out.matches[level] ??= tally(), `s${i}`, 1000 + i, +(x < 0.6), +(x > 0.65)) }
  if (n > 3) for (let i = 0; i < 5; i++) add(out.guests.Claude ??= tally(), `g${i}`, 1000 + i, +(i % 2 === 0), +(i % 2 === 1))
  return out
}
const runs = (n) => { const o = made(0); const t = { played: 0, won: 0, lost: 0, streak: 0, best: 0, last: [], top: [0, 3] }; for (let i = 0; i < n; i++) { const [w, l] = [[3, 0], [2, 1], [1, 2], [3, 0], [0, 3]][i % 5]; t.played++; if (!l) { t.won++; t.streak++ } else t.streak = 0; t.best = Math.max(t.best, t.streak); if (w > t.top[0]) t.top = [w, l]; t.last = [...t.last, { id: `r${i}`, at: i, won: w, lost: l }].slice(-12) } o.runs = { hard: t }; return o }
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 20 })
  await page.goto(`${base}/draft`); const served = (await (await page.request.get(`${base}/api/table/games`)).json()).games
  const seed = async (n) => page.evaluate(([rec, gs]) => { localStorage.clear(); localStorage.setItem('hyperdraft:table:intro', JSON.stringify(gs)); localStorage.setItem('hyperdraft:table:pace', '"fast"'); if (rec) localStorage.setItem('hyperdraft:table:record', JSON.stringify(rec)) }, [n ? Object.fromEntries(served.map((g) => { const r = g.id === 'draft' ? runs(n) : made(n); if (n > 3) { r.decks = { [g.first.you]: { hard: 3, regular: 1 }, [g.decks[1].id]: { hard: 2 }, [g.decks[2]?.id]: { regular: 1 } } } return [g.id, r] })) : null, served.map((g) => g.id)])
  if (what === 'doors') for (const n of [0, 3, 40]) { await seed(n); for (const g of games) { await page.goto(`${base}/draft/${g}`); await page.waitForSelector('.t-start'); await page.waitForTimeout(900); await shot(`door-${g}-${size}-${n}`)
    const start = await page.evaluate(() => { const r = document.querySelector('.t-start').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight, document.querySelector('.t-door').scrollHeight] }); console.log(g, size, n, 'Play', start.join(' '), (await problems()).filter((p) => !p.startsWith('off the side') && !/ high in /.test(p)).join('; ')) } }
  if (what === 'shelf') for (const n of [0, 3, 40]) { await seed(n); await page.goto(`${base}/draft`); await page.waitForTimeout(1500); await shot(`shelf-${size}-${n}`); console.log('shelf', size, n, (await problems()).join('; ')) }
  if (what === 'ends') for (const n of [0, 3, 40]) for (const g of games) { await seed(n)
    const id = await page.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game: g, level: 'hard' })
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(1500)
    await page.click('[aria-label=Menu]'); await page.click('text=Give up'); await page.click('text=Yes, give up'); await page.waitForSelector('.t-over', { timeout: 15000 }); await page.waitForTimeout(600); await shot(`end-${g}-${size}-${n}`)
    console.log('end', g, size, n, JSON.stringify(await page.evaluate((x) => { const r = JSON.parse(localStorage.getItem('hyperdraft:table:record'))[x]; return [r.matches.hard?.played, r.matches.hard?.streak, r.matches.hard?.lost] }, g)), (await problems()).join('; ')) }
  await close()
}
