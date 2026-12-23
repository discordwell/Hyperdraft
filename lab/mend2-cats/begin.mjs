// far node begin.mjs <port> <moves> <seed> : begins a match and plays that many of your moves; prints its id and hands
const [, , port, moves, seed = 5] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
let m = await get('/api/table', { game: 'cats', deck: 'Naptime Tyrants', foe_deck: 'Snack Rush', level: 'regular', seed: Number(seed) });
const mine = async () => { for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(60); m = await get(`/api/table/${m.id}?since=${m.last - 1}&wait=1`); } };
await mine();
for (let i = 0; i < Number(moves) && !m.over; i++) { const ms = m.moves.filter((x) => !x.why_not); m = await get(`/api/table/${m.id}/move`, { move: ms[(i * 5 + 1) % ms.length].id, at: m.last }); await mine(); }
const b = m.steps.at(-1).board; console.log(m.id, 'round', b.turn, b.phase, 'hands', b.you.hand.length, b.foe.hand_size, 'library', b.you.library, 'score', b.you.score, b.foe.score);
