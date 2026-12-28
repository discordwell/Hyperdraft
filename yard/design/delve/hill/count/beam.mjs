// Every even seed starts with the finds that table.mjs gives it, so that this digs the very hills the table counts.
// node count/beam.mjs <folder of the hill> <hard|regular> <from> <to> [width]: how far one can get in each of these hills who digs as well as a wide search does.
// The search knows the whole hill, so it is more than anybody can do who does not see the rock; every end it names has been dug by the rules. For each hill it says
// the best end in each of the three ways: past the bear (it sleeps to the end), away from it (up, and behind her), with it (beaten): health left, level, swings.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [folder, which = "hard", from = "1", to = "4", wide = "8"] = process.argv.slice(2);
const at = (file) => pathToFileURL(resolve(folder, file)).href;
const Q = await import(at("rules.mjs")), { R, HAS, W, BANDS, HALL_Y, NUM, TAKEN, sides } = Q;
const n = NUM[which], K = Number(wide);

const hash = (s) => { let h = 7; for (let i = 0; i < s.rock.length; i++) h = (h * 31 + s.rock[i] * 7 + s.left[i]) | 0; return `${h}|${s.breath}|${s.over}|${s.level}|${s.ore}|${s.gold}|${s.health}|${s.at}|${s.bear.at}|${s.bear.up}|${s.bear.hers}|${s.moss}`; };

/** Everything worth going to from here, each as the blocks of the way. */
function moves(s) {
  const map = Q.reach(s), b = Q.deep(s), out = [], add = (blocks) => { if (blocks && blocks.length > 0) out.push(blocks); };
  const low = (cells) => cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a));
  if (Q.canMeet(s)) add(["b"]);
  for (const r of s.rooms) {
    if (r.open) continue;
    const c = low(r.cells);
    if (map.cost[c] === Infinity) continue;
    add(Q.way(s, c, map));
    if ((r.kind === "fight" || r.kind === "hard") && !r.gone) add(Q.route(s, r.cells)?.blocks);
  }
  for (let i = W; i < HALL_Y * W; i++) {
    const c = map.cost[i], k = s.rock[i];
    if (c === Infinity || c === 0 || k === R.ROOM) continue;
    if (TAKEN.includes(s.has[i]) && c <= 16) add(Q.way(s, i, map));
    else if ((k === R.KEG || k === R.CART) && c <= 24) add(Q.way(s, i, map));
    // What a swing here sets off: water beside it, a stone over it.
    else if (c <= 9 && (s.rock[i - W] === R.LOOSE || sides(i).some((j) => s.rock[j] === R.SPRING))) add(Q.way(s, i, map));
  }
  if (b === BANDS) { let best = -1; for (let x = 0; x < W; x++) { const i = HALL_Y * W + x; if (best < 0 || map.cost[i] < map.cost[best]) best = i; } if (map.cost[best] < Infinity) add(Q.way(s, best, map)); }
  return out;
}

/** What the rooms still to come take at least, at the level she has now. */
function toCome(s, b) {
  let sum = 0;
  for (let l = b; l < BANDS; l++) {
    const rooms = s.rooms.filter((r) => r.band === l && r.kind !== "den" && r.kind !== "vault");
    if (rooms.some((r) => r.open || r.gone)) continue;
    sum += Math.min(...rooms.map((r) => (r.kind === "fight" || r.kind === "hard" ? (r.cells.some((i) => s.rock[i - W] === R.LOOSE) ? 0 : Math.max(1, n[r.kind][l] - n.per * s.level)) : r.kind === "bunk" ? -Math.min(NUM.sleep, s.most - s.health) : 0)));
  }
  return sum;
}
function worth(s, noise) {
  const f = Q.forecast(s), b = Q.deep(s);
  let v = f.health - f.short - toCome(s, b);
  if (!s.bear.up) v += noise * (s.breath + Math.min(s.moss, 10) * 0.7);
  else if (!s.bear.hers) { const c = Q.bearSign(s).comes; v += noise * Math.min(20, c === Infinity ? 20 : c) - 6; }
  if (s.rooms.some((r) => r.kind === "stall" && !r.open)) v += (s.gold / NUM.price) * n.bossPer * 0.6;
  return v + (s.ore / Q.forgeAt) * n.bossPer + (s.lamp ? 1 : 0) + s.kept.length;
}

function search(seed, noise) {
  const best = { past: null, away: null, with: null }, seen = new Set();
  let beam = [Q.start({ seed, hard: which === "hard", met: seed % 2 === 0 ? Object.fromEntries(Q.FINDS.map((f, i) => [f, (i * seed) % 7])) : {} })];
  for (let round = 0; round < 60 && beam.length > 0; round++) {
    const next = [];
    for (const s of beam) for (const blocks of moves(s)) {
      let r;
      try { r = Q.dig(s, blocks, false); } catch { continue; }
      const t = r.state;
      if (r.keys.length === 0 || t.end === "lost") continue;
      if (t.end === "won") { const way = !t.bear.up ? "past" : t.bear.hers ? "with" : "away"; if (best[way] === null || t.health > best[way].health) best[way] = { health: t.health, level: t.level, swings: t.swings, breath: t.breath }; continue; }
      const h = hash(t);
      if (seen.has(h)) continue;
      seen.add(h);
      next.push({ t, v: worth(t, noise), b: Q.deep(t) * 3 + (t.bear.hers ? 2 : t.bear.up ? 1 : 0) });
    }
    // The best few of each layer, and of each way with the bear in it, so that whoever goes down early is not lost to whoever lingers.
    next.sort((x, y) => y.v - x.v);
    const many = new Map();
    beam = next.filter((x) => { const c = many.get(x.b) ?? 0; many.set(x.b, c + 1); return c < K; }).map((x) => x.t);
  }
  return best;
}
const better = (a, b) => (a === null ? b : b === null ? a : b.health > a.health ? b : a);
for (let seed = Number(from); seed <= Number(to); seed++) {
  let all = { past: null, away: null, with: null };
  for (const noise of [0.4, 0.9]) { const one = search(seed, noise); all = { past: better(all.past, one.past), away: better(all.away, one.away), with: better(all.with, one.with) }; }
  const say = (x) => (x === null ? "lost".padEnd(16) : `${String(x.health).padStart(2)} left, level ${String(x.level).padStart(2)}`);
  console.log(`${which} ${String(seed).padStart(3)} | past ${say(all.past)} | away ${say(all.away)} | with ${say(all.with)}`);
}
