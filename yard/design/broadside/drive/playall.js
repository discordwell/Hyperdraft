// playall.js: plays a fight to its end through the page, as a hand would press it, and answers what did not come true. PLAYALL(turns) in a page that shows the board.
// Every turn: the best of a few dozen hands by the rules' own forecast, each act through the page; then End turn by its button, and what was promised against what is there.
window.PLAYALL = async (most = 30, wait = 60) => {
  const nap = (t) => new Promise((r) => setTimeout(r, t)), bad = [], b = () => window.board, R = b().rules, gone = () => !document.querySelector('.bf') || !b()?.state, idle = async (was, end) => { const t0 = performance.now(); let k = 0; while (performance.now() - t0 < 90000) { await nap(wait); if (++k % 20 === 0 && !gone() && !b().busy && b().state === was) end.click(); if (gone() || (!b().busy && b().state !== was && document.body.dataset.busy !== 'true')) return nap(400) /* the shell takes no press for 300 ms after a turn */ } bad.push('stuck') }
  const worth = (s) => { const f = R.forecast(s); return (f.over === 'won' ? 500 : f.over === 'lost' ? -900 : 0) + f.health * 1.4 - f.foes.reduce((a, q) => a + q.health + (q.health > 0 ? 6 : 0), 0) }
  let turns = 0
  for (; turns < most && !gone(); turns++) {
    for (let i = 0; i < 9 && !gone(); i++) { const s = b().state, now = worth(s); let best = null, v = now + 0.5; for (const a of R.legal(s)) { if (a.key === 'end') continue; const w = worth(R.step(s, a).state) + (a.kind === 'card' ? 0.6 : 0); if (w > v) { v = w; best = a } } if (!best) break; b().act(best.key); for (let q = 0; q < 100 && !gone() && b().state === s; q++) await nap(wait); if (gone()) break; if (b().state === s) { bad.push('refused ' + best.key); break } }
    if (gone()) break; const s = b().state, f = R.forecast(s), end = document.querySelector('[data-control="end-turn"],[data-action-key="f:end"]'), cost = getComputedStyle(end, '::after').content; if (f.over === null && !cost.includes(String(s.hp - f.health))) bad.push(`t${s.turn} says ${cost}, costs ${s.hp - f.health}`)
    end.click(); await idle(s, end); if (gone()) return { turns: turns + 1, over: f.over, hull: f.health, bad }
    const n = b().state; if (n.turn !== s.turn + 1) { bad.push('did not go on'); break } if (n.hp !== f.health) bad.push(`t${s.turn} hull ${n.hp}, said ${f.health}`); for (const q of f.foes) { const g = n.foes.find((o) => o.id === q.id); if ((g?.hp ?? 0) !== q.health) bad.push(`t${s.turn} ${q.id} ${g?.hp}, said ${q.health}`) } if (b().board.jump > 0.05) bad.push(`t${s.turn} jump ${b().board.jump.toFixed(2)}`)
  }
  return { turns, over: gone() ? 'gone' : null, hull: b()?.state?.hp, bad }
}
