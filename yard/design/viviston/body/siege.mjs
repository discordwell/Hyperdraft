// The four fights in a row with one body: node siege.mjs [runs] [player] [deck] [seconds]
import { over, after, shuffle, living, start, step, GROWN, DAYS, FIGHTS, DECKS, CARDS } from './rules.mjs';
import { turn } from './players.mjs';
const [runs = 20, who = 'careful', deck = 'freighter', secs = 90] = process.argv.slice(2), until = Date.now() + secs * 1000;
const LIKE = ['allhands', 'egg', 'spite', 'chorus', 'sac', 'hollow', 'knot', 'goad', 'ram', 'plate', 'bait', 'heave', 'phantom', 'keloid', 'net'];
const got = [0, 0, 0, 0]; let n = 0; const left = [[], [], [], []];
for (; n < runs && Date.now() < until; n++) {
  let days = DAYS.all, body = DECKS[deck].cards.map((id) => ({ id, scar: 0 })); const seed = 3000 + n * 17;
  const grow = shuffle({ rng: seed * 77 }, GROWN.slice()).slice(0, 6);
  for (const [i, fight] of Object.keys(FIGHTS).entries()) {
    let s = start({ seed: seed + i, fight, deck: body, help: i === 3 ? days * DAYS.shot : 0 });
    while (!over(s) && s.turn < 25) { for (const k of turn(s, who)) if (!s.over) s = step(s, k).state; if (!s.over) s = step(s, 'end').state; }
    if (over(s) !== 'won') break;
    got[i]++; body = after(s); left[i].push(living(s));
    const loot = s.foes.flatMap((f) => f.parts.filter((p) => p.whole && p.gives).map((p) => p.gives));
    if (loot.length) body.push({ id: loot[0], scar: 0 });
    // a third of the days each time: grow one or two, heal the rest
    let spend = i < 2 ? 10 : days;
    for (const c of body) if (c.scar && spend > 3 * (i < 2) && days > 0) { c.scar = 0; days--; spend--; }
    grow.sort((a, b) => LIKE.indexOf(a) - LIKE.indexOf(b));
    while (spend >= DAYS.grow && days >= DAYS.grow && grow.length) { body.push({ id: grow.shift(), scar: 0 }); days -= DAYS.grow; spend -= DAYS.grow; }
  }
}
console.log(who, deck, `${n} runs, won each fight:`, got.map((x) => Math.round((100 * x) / n) + '%').join(' '), 'living after:', left.map((l) => (l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '-')).join(' '));
