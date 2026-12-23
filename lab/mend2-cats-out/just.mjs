// many.mjs <port> <least> : looks for a match in which you hold that many cats; prints its id
const [, , port, least] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
let best = 0;
for (let seed = 1; seed < 80 && best < least; seed++) {
  let m = await get('/api/table', { game: 'cats', deck: 'Shadow Cats', foe_deck: seed % 2 ? "Greg's Diary" : 'Naptime Denial', level: 'regular', seed });
  for (let i = 0; i < 40 && !m.over; i++) {
    for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(40); m = await get(`/api/table/${m.id}?since=${m.last - 1}&wait=1`); }
    const b = m.steps.at(-1).board, n = b.you.hand.length;
    if (n === Number(least)) { best = n; console.log(m.id, 'round', b.turn, 'you', n, 'they', b.foe.hand_size); process.exit(); }
    if (m.over) break;
    const cards = b.cards ?? {}, ms = m.moves.filter((x) => !x.why_not), wish = ms.filter((x) => /Pancake|Phantom|Burglar/.test(JSON.stringify(x) + (cards[x.source]?.name ?? ''))), from = wish.length ? wish : ms;
    m = await get(`/api/table/${m.id}/move`, { move: from[(i * 7 + seed) % from.length].id, at: m.last });
  }
}
