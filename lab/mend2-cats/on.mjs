// on.mjs <port> <id> : plays a match begun long ago to its end by the API and prints the hands at each of its rounds
const [, , port, id] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => { const r = await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined); if (!r.ok) throw new Error(`${p} ${r.status} ${await r.text()}`); return r.json(); };
let m = await get(`/api/table/${id}`), was = 0, i = 0; const out = [];
const look = () => { const b = m.steps?.at(-1)?.board; if (b && b.turn !== was) { was = b.turn; out.push(`r${b.turn}: ${b.you.hand.length}+${b.foe.hand_size}, library ${b.you.library}`); } };
look();
while (!m.over && i < 80) {
  for (let k = 0; k < 400 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(50); m = await get(`/api/table/${id}?since=${m.last - 1}&wait=1`); }
  look(); if (m.over) break;
  const ms = m.moves.filter((x) => !x.why_not && x.kind !== 'concede'); m = await get(`/api/table/${id}/move`, { move: ms[(i++ * 5 + 1) % ms.length].id, at: m.last }); look();
}
const b = m.steps.at(-1).board; console.log(id, out.join(' | '), '| over', JSON.stringify(m.over), 'score', b.you.score, b.foe.score, 'hands at the end', b.you.hand.length, b.foe.hand_size);
