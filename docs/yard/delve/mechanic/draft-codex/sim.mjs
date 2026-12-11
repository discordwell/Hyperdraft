// A single-thread comparison of course orders. Run with node sim.mjs.
const seeds = [17, 41, 73, 131, 191, 257, 311, 401, 487, 563];
const starter = ["pick", "pick", "mattock", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp", "rubble"];
const widths = { mattock: 2, sledge: 3 };
const width = (k) => widths[k] ?? 1;
const tools = new Set(["pick", "mattock", "chisel", "sledge"]);
const walls = new Set(["wall", "fold"]);
const stands = new Set(["wall", "cairn", "hone", "lamp", "fold", "temper", "room", "lode"]);
const rings = new Set(["fold", "temper", "room", "lode"]);
const spent = new Set(["prop", "dawn"]);
const pool = [...new Set([...starter.filter((k) => k !== "rubble"), "sledge", "hone", "brace", "prop",
  "topple", "dazzle", "dawn", "muffle", "burst", "fold", "temper", "room", "lode"])];
const M = (t) => [3, 5, 8, 12, 24][t] ?? 24 + 10 * (t - 4);
const D = (t) => [1, 2, 3, 4, 7][t] ?? 7 + 2 * (t - 4);

// HP, night, snap, then moves [hit, hits, Guard, Rise, special]. Weighted pickers
// use the pattern's weights. The probe uses draft foe sizes, without Hard's extra HP.
const foes = {
  wolf: [16, true, 6, [[8, 1], [4, 2], [0, 0, 0, 2]], [5, 3, 2]],
  stone: [36, true, 0, [[16, 1], [9, 1, 0, 0, "rime"], [0, 0, 8, 2]], [9, 6, 5]],
  digger: [23, false, 0, [[10, 1], [6, 2], [0, 0, 6, 1]]],
  bear: [47, true, 0, [[17, 1], [9, 2], [0, 0, 0, 3]]],
  thaw: [78, true, 0, [[7, 1, 0, 0, "rime2"], [23, 1], [7, 3]], [3, 4, 3]],
  tor: [124, true, 6, [[22, 1], [0, 0, 10, 2], [14, 1, 0, 0, "batter"], [11, 2]]],
  eel: [50, true, 0, [[12, 1], [0, 0, 10, 2], [6, 2]], [2, 1, 1]],
  shell: [100, true, 0, [[0, 0, 16], [20, 1], [7, 3]]],
  crawler: [38, true, 0, [[10, 1], [5, 3]], [3, 2]],
  watch: [65, false, 0, [[14, 1], [8, 2, 0, 0, "reach"], [0, 0, 12]]],
  serpent: [225, true, 0, [[0, 0, 12, 3], [29, 1], [12, 2, 0, 0, "batter"], [16, 1, 0, 0, "reach"]]],
  mason: [375, false, 0, [[14, 2, 0, 0, "reach"], [0, 0, 0, 0, "watch"], [0, 0, 24, 3], [31, 1, 0, 0, "batter"]]],
  folk: [94, false, 0, [[14, 1], [8, 2], [0, 0, 12]]],
  mender: [250, false, 0, [[19, 1, 0, 0, "batter"], [0, 0, 20, 3], [11, 3]]],
  shield: [288, false, 0, [[19, 1, 0, 0, "batter"], [0, 0, 20, 3], [11, 3]]],
  eater: [138, false, 0, [[20, 1, 0, 0, "reach"], [10, 2, 0, 0, "reach"], [0, 0, 0, 4]], [5, 3, 2]],
  king: [750, false, 0, [[0, 0], [0, 0], [0, 0, 35, 4], [48, 1, 0, 0, "reach"], [19, 2]]],
};
const fights = [
  [0, "Wolves at the Door", ["wolf", "wolf"], "wolf"], [0, "Walking Rocks", ["stone"]],
  [0, "Under the Floor", ["digger", "digger"]], [0, "Bear in the Hill", ["bear"]],
  [0, "Three Wolves", ["wolf", "wolf", "wolf"]], [0, "The Ice Cave", ["thaw"]], [0, "The Great Tor", ["tor"]],
  [1, "Out of the Lake", ["eel", "eel"], "eel"], [1, "The Shell-Beast", ["shell"]],
  [1, "Crawlers", ["crawler", "crawler", "crawler"]], [1, "Watch on the Shelf", ["watch", "watch"]],
  [1, "Shell and Eel", ["shell", "eel"]], [1, "The Thing in the Lake", ["serpent"]], [1, "The Mason", ["mason"]],
  [2, "His Folk", ["folk", "folk", "folk"]], [2, "A Mender at the Wall", ["mender"]], [2, "Lamp-eaters", ["eater", "eater"]],
  [2, "The Menders' Yard", ["mender", "folk", "folk"]], [2, "The Shield-bearer", ["shield", "shield"]], [2, "The King", ["king"]],
];
const routes = [
  ["Drive Home", "drive", ["hone", "hone", "swing"]],
  ["Raise the Fold", "fold", ["wall", "topple", "prop"]],
  ["Temper", "temper", ["sledge", "mattock", "swing"]],
  ["Dazzle", "dazzle", ["lamp", "room", "swing"]],
  ["Burst the Vein", "burst", ["lode", "mattock", "muffle"]],
];

function rng(seed) {
  let x = seed >>> 0;
  return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}
function shuffle(xs, roll) {
  const out = xs.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function enemy(kind, level = 1, wait = 0, stress = 1) {
  return { kind, hp: Math.round(foes[kind][0] * (1 + 0.3 * (level - 1)) * stress),
    guard: 0, rise: 2 * (level - 1), age: 0, shy: false, wait };
}
function move(e, roll) {
  const [, , , moves, weights] = foes[e.kind];
  if (!weights) return moves[e.kind === "king" && e.age > 0 ? 1 + (e.age - 1) % 4 : e.age % moves.length];
  let x = roll * weights.reduce((a, b) => a + b, 0);
  return moves.find((_, i) => (x -= weights[i]) < 0) ?? moves[0];
}

function work(s, row, intentions, forecast = false) {
  const built = s.built.map((b) => b && { ...b });
  const enemies = s.enemies.map((e, origin) => ({ ...e, origin }));
  const released = [];
  const raw = new Map();
  const used = new Set();
  const gains = Array(s.length).fill(0);
  const repeats = Array(s.length).fill(0);
  let { hp, ore, dug, lit, wave } = s;
  let guard = 0, noise = 0, rime = 0, widen = 0, dealt = 0, quiet = false;
  const isLit = (e) => lit || (s.act === 0 && enemies[0] === e);
  function replenish() {
    if (enemies.length === 0 && wave) {
      enemies.push(enemy(wave, 1, 1, s.stress));
      wave = null;
    }
  }
  function incoming(amount, special, bypassGuard = false) {
    if (!bypassGuard) {
      const blocked = Math.min(amount, guard);
      guard -= blocked;
      amount -= blocked;
    }
    if (special !== "reach") {
      const factor = special === "batter" ? 2 : 1;
      for (let i = built.length - 1; i >= 0 && amount > 0; i--) {
        const b = built[i];
        if (!b || !walls.has(b.k) || b.hp <= 0) continue;
        const used = Math.min(b.hp, factor * amount);
        b.hp -= used;
        amount -= used / factor;
        if (b.hp === 0 && b.k === "wall") { released.push(b.k); built[i] = null; }
      }
    }
    hp -= amount;
  }
  function hit(targets, amount, label, fresh) {
    for (const e of targets) {
      if (!e || amount <= 0 || !enemies.includes(e)) continue;
      raw.set(label, (raw.get(label) ?? 0) + amount);
      const absorbed = Math.min(e.guard, amount);
      e.guard -= absorbed;
      const lost = Math.min(e.hp, amount - absorbed);
      e.hp -= lost;
      dealt += lost;
      if (!e.hp) {
        enemies.splice(enemies.indexOf(e), 1);
        replenish();
      } else if (fresh && !built.some((b) => b && b.hp > 0)) {
        incoming(foes[e.kind][2]);
      }
    }
  }
  const all = () => enemies.slice();

  for (let i = 0; i < s.length; i++) if (row[i] !== undefined) {
    for (let j = i; j < i + width(row[i]); j++) {
      if (built[j]) released.push(built[j].k);
      built[j] = null;
    }
  }
  for (let i = 0; i < s.length && enemies.length && hp > 0; i++) {
    const k = row[i] ?? built[i]?.k;
    if (!k) continue;
    const end = i + width(k);
    for (let fire = 0; fire <= repeats[i] && enemies.length && hp > 0; fire++) {
      const left = built.slice(0, i);
      const temper = tools.has(k) ? left.reduce((n, b) => n + (b?.k === "temper" && row.some((k, at) => k === "sledge" && at > left.indexOf(b)) ? 3 * b.n : 0), 0) : 0;
      const tier = s.tier + gains[i] + temper;
      const m = M(tier);
      const fresh = row[i] !== undefined;
      const front = [enemies[0]];
      if (ore > 0 && end === s.length && tier >= s.act + 1 && (k === "pick" || k === "mattock")) {
        const got = Math.min(ore, D(tier) * (k === "mattock" ? 2 : 1));
        ore -= got;
        dug += got;
        if (!quiet) noise += got;
        for (const lode of built.filter((b) => b?.k === "lode")) hit(all(), got * 3, lode.k, false);
        continue;
      }
      if (stands.has(k) && !built[i]) {
        built[i] = { k, hp: walls.has(k) ? 2 * m : 0, n: 0 };
        used.add(i);
      } else if (walls.has(k)) {
        built[i].hp += m;
      }
      if (rings.has(k)) {
        built[i].n++;
        if (!(k === "lode" && quiet)) noise++;
      }
      switch (k) {
        case "lamp": lit = true; break;
        case "pick": hit(front, m, temper ? "temper" : k, fresh); break;
        case "mattock": hit(front, 2 * m + 2, temper ? "temper" : k, fresh); break;
        case "sledge": hit(all(), 2 * m + 2, temper ? "temper" : k, fresh); break;
        case "chisel":
          hit(enemies.slice(-1), m, temper ? "temper" : k, fresh);
          if (end < s.length) gains[end]++;
          break;
        case "drive": {
          const hones = left.filter((b) => b?.k === "hone").length;
          hit(front, m * (1 + hones * (hones + 1)) + 5, k, fresh);
          break;
        }
        case "swing": if (end < s.length) repeats[end]++; break;
        case "hone": if (end < s.length) gains[end]++; break;
        case "cairn":
        case "grain": for (let j = end; j < s.length; j++) gains[j]++; break;
        case "brace": guard += m + 1; break;
        case "muffle": quiet = true; break;
        case "burst": hit(all(), dug, k, fresh); break;
        case "lode": hit(all(), 3 * built[i].n, k, fresh); dug++; break;
        case "room": lit = true; hit(all(), 5 * built[i].n, k, fresh); break;
        case "dazzle": hit(all().filter(isLit), m + 1, k, fresh); break;
        case "dawn":
          for (const e of all().filter((e) => foes[e.kind][1])) e.wait = 1;
          hit(all().filter((e) => foes[e.kind][1]), 10, k, false);
          break;
        case "topple": {
          let health = 0;
          for (let j = 0; j < i; j++) if (built[j]?.k === "wall") {
            const fold = built.slice(0, j).reduce((n, b) => n + (b?.k === "fold" && b.hp > 0 ? 4 * b.n : 0), 0);
            health += built[j].hp * (1 + fold);
            released.push(built[j].k);
            built[j] = null;
          }
          hit(front, health, k, fresh);
          break;
        }
        case "prop": widen++; break;
      }
      if (spent.has(k)) used.add(i);
    }
  }

  for (const e of all()) {
    const intent = intentions[e.origin] ?? move(e, 0);
    const night = foes[e.kind][1];
    const dark = !isLit(e);
    const [damage, hits, block = 0, rise = 0, special] = intent;
    if (e.wait) { e.wait--; continue; }
    e.age++;
    if (s.act === 0 && !s.lit && lit && !e.shy && night && e.origin !== 0) {
      e.shy = true;
      continue;
    }
    e.guard = block;
    for (let j = 0; j < hits && hp > 0; j++) {
      incoming(damage + e.rise + (s.act === 1 && night && dark ? 3 : 0), special, s.act === 0 && dark);
    }
    if (special === "rime" || special === "rime2") rime = Math.max(rime, special === "rime" ? 1 : 2);
    if (special === "watch") enemies.push(enemy("watch", 1, 0, s.stress));
    e.rise += rise;
  }
  if (wave === "wolf" && s.turn === 0) {
    enemies.push(enemy(wave, 1, 0, s.stress));
    wave = null;
  }
  for (let i = 0; i < built.length; i++) if (built[i]?.k === "lamp") built[i] = null;
  const length = Math.min(8, s.length + widen);
  built.length = length;
  const marks = Math.floor((s.noise + noise) / 3) - Math.floor(s.noise / 3);
  const pending = s.pending.slice();
  if (marks > 0) pending.push({ turn: s.turn + 2 + s.delay, level: Math.floor((s.noise + noise) / 3) });
  const won = enemies.length === 0 && !wave && hp > 0;
  if (!forecast && !won) {
    const kinds = ["wolf", "eel", "folk"];
    for (const p of pending.filter((p) => p.turn === s.turn + 1)) enemies.push(enemy(kinds[s.act], p.level, 1, s.stress));
  }
  return { ...s, hp, ore, dug, lit, wave, built, enemies, length, rime, pending, dealt,
    noise: s.noise + noise, raw, used, won, released, turn: s.turn + 1 };
}

function legalBlocks(s) {
  const free = Array.from({ length: s.length }, (_, i) => !s.built[i]);
  let rime = s.rime;
  for (let i = s.length - 1; i >= 0 && rime; i--) if (free[i]) {
    free[i] = false;
    rime--;
  }
  return free.includes(true) ? free : Array.from({ length: s.length }, (_, i) => Boolean(s.built[i]));
}
function fits(free, row, at, k) {
  const w = width(k);
  if (k === "rubble" || at + w > free.length) return false;
  for (let i = at; i < at + w; i++) if (!free[i]) return false;
  return !row.some((card, start) => card !== undefined && start < at + w && at < start + width(card));
}
function value(s, q, hand) {
  if (q.hp <= 0) return -500 + q.hp;
  if (q.won) return 100 + q.hp + 0.6 * q.dug;
  const kinds = s.deck;
  const good = q.built.filter(Boolean);
  const future = good.reduce((v, b, i) => {
    const shelter = walls.has(b.k) ? Math.min(28, b.hp) * 0.24 : 0;
    const right = good.slice(i + 1).filter((x) => x.k === "wall").length;
    const payoff = b.k === "fold" && kinds.includes("wall") && kinds.includes("topple") ? 4 + right * 3
      : b.k === "temper" && kinds.includes("sledge") ? 8
      : b.k === "cairn" ? 6
      : b.k === "hone" && kinds.includes("drive") ? 6
      : b.k === "room" || b.k === "lode" ? 6 : 0;
    return v + shelter + payoff - 2;
  }, 0);
  return (q.hp - s.hp) * 1.5 + q.dealt * 0.8 + 3 * (s.enemies.length - q.enemies.length)
    + future + (q.lit ? 3 : 0) + (q.length - s.length) * 7 + (q.dug - s.dug) * 0.9
    - (q.noise - s.noise) * 0.8 + 0.01 * hand;
}
function choose(s, hand, intents, pilot, roll) {
  const free = legalBlocks(s);
  const empty = Array(s.length).fill(undefined);
  const score = (row) => value(s, work(s, row, intents, true), row.filter(Boolean).length);
  if (pilot !== "searching") {
    let row = empty, left = hand.slice();
    for (let at = 0; at < s.length; at++) {
      const choices = left.filter((k) => fits(free, row, at, k));
      if (choices.length === 0) continue;
      let k, best = score(row);
      if (pilot === "random") k = choices[Math.floor(roll() * choices.length)];
      else for (const candidate of new Set(choices)) {
        const trial = row.slice();
        trial[at] = candidate;
        const worth = score(trial);
        if (worth > best) { best = worth; k = candidate; }
      }
      if (k === undefined) continue;
      row[at] = k;
      left.splice(left.indexOf(k), 1);
    }
    return { row };
  }
  let beam = [{ row: empty, left: hand, v: score(empty) }];
  for (let at = 0; at < s.length; at++) {
    if (!free[at]) continue;
    const next = beam.slice();
    for (const plan of beam) for (const k of new Set(plan.left)) {
      if (!fits(free, plan.row, at, k)) continue;
      const row = plan.row.slice();
      const left = plan.left.slice();
      row[at] = k;
      left.splice(left.indexOf(k), 1);
      next.push({ row, left, v: score(row) });
    }
    next.sort((a, b) => b.v - a.v);
    beam = next.slice(0, 12);
  }
  const { row, v } = beam[0];
  const singles = row.flatMap((k, at) => k && width(k) === 1 ? [at] : []);
  const reverse = row.slice();
  singles.forEach((at, i) => { reverse[at] = row[singles[singles.length - 1 - i]]; });
  const comparable = singles.some((at) => reverse[at] !== row[at]);
  return { row, comparable, changed: comparable && Math.abs(v - score(reverse)) >= 1 };
}
function fight(f, seed, pilot, deck, stress = 1, cap = 35, route) {
  const [act, , kinds, wave] = f;
  const drawRoll = rng(seed);
  const foeRoll = rng(seed ^ 0x64726177);
  const rowRoll = rng(seed ^ 0x6c617965);
  let draw = shuffle(deck, drawRoll);
  const head = draw.filter((k) => stands.has(k)).slice(0, 2);
  for (const k of head) draw.splice(draw.indexOf(k), 1);
  draw = head.concat(draw);
  let discard = [];
  const length = 4 + act;
  let s = { hp: 78 * stress, act, wave, length, tier: act + 1, deck, built: Array(length).fill(null),
    enemies: kinds.map((k) => enemy(k, 1, 0, stress)), rime: 0, lit: act === 2 && kinds[0] === "king",
    ore: 4 + 2 * act, dug: 0, noise: 0, pending: [], delay: 0, stress, won: false, turn: 0 };
  let relevant = 0, changed = 0, routeDamage = 0, lateWorks = 0;
  while (!s.won && s.hp > 0 && s.turn < cap) {
    const hand = [];
    for (let i = 0; i < s.length + 2; i++) {
      if (!draw.length) { draw = shuffle(discard, drawRoll); discard = []; }
      if (!draw.length) break;
      hand.push(draw.shift());
    }
    const actual = s.enemies.map((e) => move(e, foeRoll()));
    const shown = s.enemies.map((e, i) => {
      const hidden = !s.lit && (s.act === 2 || (s.act === 0 && i > 0));
      return hidden && foes[e.kind][4] ? move(e, 0.25) : actual[i];
    });
    const choice = choose(s, hand, shown, pilot, rowRoll);
    if (choice.comparable) relevant++;
    if (choice.changed) changed++;
    const left = hand.slice();
    s.delay = Math.floor(foeRoll() * 2);
    s = work(s, choice.row, actual);
    for (const [i, k] of choice.row.entries()) if (s.used.has(i)) left.splice(left.indexOf(k), 1);
    discard.push(...left, ...s.released);
    if (s.turn >= 7 && route) {
      const labels = route === "fold" ? ["fold", "topple"] : [route];
      routeDamage += labels.reduce((n, k) => n + (s.raw.get(k) ?? 0), 0);
      lateWorks++;
    }
  }
  return { won: +s.won, turns: s.turn, capped: +(s.turn === cap && !s.won && s.hp > 0), relevant, changed, routeDamage, lateWorks };
}

console.log(`Course fight probe. Fights (${fights.length}): ${fights.map((f) => f[1]).join(" | ")}`);
console.log(`Fight seeds: ${seeds.join(", ")} (each offset by fight index × 1009). Same decks and fight seeds per pilot.`);
const pct = (n, d) => (100 * n / d).toFixed(1);
const scores = {};
for (const pilot of ["random", "greedy", "searching"]) {
  let wins = 0, relevant = 0, changed = 0, turns = 0, capped = 0, total = 0;
  for (const [i, f] of fights.entries()) for (const [j, seed] of seeds.entries()) {
    const [, scaler, partners] = routes[j % routes.length];
    const deck = starter.filter((k) => k !== "drive").concat(scaler, ...partners);
    const g = fight(f, seed + i * 1009, pilot, deck);
    wins += g.won;
    turns += g.turns;
    relevant += g.relevant;
    changed += g.changed;
    capped += g.capped;
    total++;
  }
  scores[pilot] = wins / total;
  console.log(`${pilot}: ${wins}/${total} won (${pct(wins, total)}%); ${capped} capped; ${turns} Works`);
  if (pilot === "searching") console.log(`Same hand, same slots, reverse one-block cards: ${changed}/${relevant} changed forecast by at least 1 leaf point (${pct(changed, relevant)}%), ${changed}/${turns} of all Works (${pct(changed, turns)}%).`);
}
console.log(`Paired population win-rate gap, searching minus greedy: ${((scores.searching - scores.greedy) * 100).toFixed(1)} percentage points.`);
const probeSeeds = seeds.slice(0, 4);
console.log(`Route probe seeds: ${probeSeeds.join(", ")}. ${20 * probeSeeds.length} fights per arm and route, searching, sixfold HP, at most 9 Works. Raw route-hit damage per observed Work 7–9 (overkill included).`);
for (const [name, scaler, partners] of routes) {
  const lines = [];
  for (const arm of ["alone", "partners", "random"]) {
    let hits = 0, works = 0, ended = 0;
    for (const [i, f] of fights.entries()) for (const seed of probeSeeds) {
      const key = seed + i * 1009;
      const extra = arm === "partners" ? partners : arm === "random"
        ? shuffle(pool.filter((k) => !routes.some(([, sc]) => sc === k)), rng(key ^ 0x66696c6c)).slice(0, 3) : [];
      const deck = starter.filter((k) => k !== "drive").concat(scaler, ...extra);
      const g = fight(f, key, "searching", deck, 6, 9, scaler);
      hits += g.routeDamage;
      works += g.lateWorks;
      ended += 1 - g.capped;
    }
    lines.push(`${arm} ${(hits / Math.max(1, works)).toFixed(2)} (${works} Works, ${ended} ended before or on 9)`);
  }
  console.log(`${name}: ${lines.join("; ")}`);
}
