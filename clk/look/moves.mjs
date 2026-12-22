const base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const wide = ['build', 'weld', 'yard', 'run', 'set up', 'act', 'pick', 'climb', 'block', 'hold', 'keep', 'end']
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: 'ethos', foe_deck: 'mirth', seed: 6 }); let last = -1, board
for (let n = 0; n < 260; n++) {
  const p = await api(`/api/table/${id}?since=${last}&wait=5`); last = p.last; if (p.steps?.length) board = p.steps.at(-1).board
  if (p.over) break; if (p.turn !== 'you') { await wait(40); continue }
  const ok = p.moves.filter((m) => !m.why_not); if (board.active==='you' && board.turn >= 14) { console.log(id, board.turn, JSON.stringify(ok.map((m)=>[m.id,m.kind,m.source,m.targets.join('+'),m.label]),null,0).replaceAll('],[','],\n[')); break }
  const m = wide.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
}
