// open.mjs <port> <own turn> : keeps a Pokemon match with no Stadium in play at that own turn, as kept-pokemon-7-m<turn>
import { writeFileSync } from 'fs'
const [port, TURN] = process.argv.slice(2).map(Number), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const J = async (u, b) => (await fetch(u, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const board = async (id) => { const p = await J(`${base}/api/table/${id}?since=0`); return p.board ?? p.steps?.at(-1)?.board ?? p }
for (let seed = 7; seed < 60; seed++) { const id = (await J(`${base}/api/table`, { game: 'pokemon', level: 'regular', seed })).id; let mine = 0, ended = false, n = 0; const t0 = Date.now()
  while (Date.now() - t0 < 40000) { const p = await J(`${base}/api/table/${id}?since=999999`); if (p.over) break; const ms = (p.moves ?? []).filter((m) => !m.why_not && m.kind !== 'stadium' && !/Stadium/.test(m.label ?? '')); if (p.turn !== 'you' || !ms.length) { await wait(60); continue }
    if (ended) { mine++; ended = false; n = 0 } if (mine >= TURN && ms.some((m) => /end|pass/.test(m.kind)) && !ms.some((m) => m.kind === 'answer')) break
    const rank = (m) => /concede|undo|^toss|^stop|^hold|^swap|put_back|mulligan|retreat/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : m.kind === 'attack' ? 4 : 2, s = [...ms].sort((a, b) => rank(a) - rank(b)), pick = n++ > 14 ? ms.find((m) => /end|pass|done/.test(m.kind)) ?? s[0] : s[0]
    if (/end|pass|attack/.test(pick.kind)) ended = true; await J(`${base}/api/table/${id}/move`, { move: pick.id, at: p.last }) }
  const s = await J(`${base}/api/table/${id}?since=0`), b = JSON.stringify(await board(id)), st = /"stadium":(null|"[^"]*")/g, all = [...b.matchAll(st)].map((m) => m[1]); console.log(seed, id, 'own turns', mine, 'over', !!s.over, 'stadium', all.at(-1))
  if (!s.over && mine >= TURN && all.at(-1) === 'null') { await wait(500); writeFileSync(`${process.env.TABLES}/kept-pokemon-7-m${TURN}.txt`, id); break } }
