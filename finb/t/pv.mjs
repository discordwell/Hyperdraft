process.env.STAY = '1'
const { page, id, base, get, close } = await import('/tmp/finb/t/see.mjs')
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const whole = async () => { let p; for (let k = 0; k < 200; k++) { p = await (await fetch(`${base}/api/table/${id}?since=0`)).json(); if (p.turn === 'you' || p.over) return p; await new Promise((r) => setTimeout(r, 100)) } return p }
let s = await get(); await post(`/api/table/${id}/move`, { move: s.moves.find((m) => m.kind === 'end').id, at: s.last })
const p = await whole(), b = p.steps.at(-1).board, end = p.moves.find((m) => m.kind === 'end')
const show = (x) => JSON.stringify({ day: x.turn, active: x.active, capital: x.you.capital, cash: x.you.cash, debt: x.you.debt, rate: x.you.rate, bill: x.you.bill, after: x.you.capital_after_bill, tape: x.tape, fixtures: x.you.fixtures.map((i) => [x.cards[i].name, x.cards[i].text, x.cards[i].holds_cash]) })
console.log('now    ', show(b)); console.log('end    ', end.label, end.id)
const pv = await post(`/api/table/${id}/preview`, { move: end.id, at: p.last }); const v = pv.board ?? pv.steps?.at(-1)?.board; console.log('preview', Object.keys(pv).join(), pv.sure, show(v))
await post(`/api/table/${id}/move`, { move: end.id, at: p.last }); const q = await whole(), mine = q.steps.filter((x) => x.n > p.last)[0]; console.log('real   ', mine.label, show(mine.board), JSON.stringify(mine.beats))
await close()
