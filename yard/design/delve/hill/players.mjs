// Ways to play a hill, as programs. None of them sees more than the page shows: each plans on `known(state)`.
//
//   down   straight down by the way that makes the least noise, and nothing else
//   all    whatever glints, the nearest first, and down only when nothing glints any more
//   near   the nearest ore in each layer, then down
//   sneak  never wakes the bear
//   race   may wake it, and is through the door of the hall before it is with her
//   hunt   digs loud, meets the bear when she can afford it, and digs everything up afterwards
//   best   chooses among the three as the hill goes on
//
// The last four are one program with another purpose: it weighs each way in sight by how the hall is likely to end after it.

import { BANDS, H, HALL_Y, HAS, NUM, R, SHELF, W, ROWS, bandAt, bearSign, byWater, canMeet, deep, dig, forecast, forgeAt, glint, ground, known, layerAt, reach, risen, route, settles, shelfAt, sign, way } from "./rules.mjs";

/** The rooms of the next shelf, or the hall's roof, each with the cell of it that is cheapest to get to. */
function doors(s, map, b = deep(s)) {
  if (b === BANDS) {
    let best = -1;
    for (let x = 0; x < W; x++) { const i = HALL_Y * W + x; if (best < 0 || map.cost[i] < map.cost[best]) best = i; }
    return [{ to: best, room: null, at: -1 }];
  }
  const out = [];
  for (const r of s.rooms) if (r.band === b && r.kind !== "den" && r.kind !== "vault") {
    let to = r.cells[0];
    for (const c of r.cells) if (map.cost[c] < map.cost[to]) to = c;
    out.push({ to, room: r, at: s.rooms.indexOf(r) });
  }
  return out;
}

const straight = (s) => { const map = reach(s), all = doors(s, map).filter((d) => map.cost[d.to] < Infinity).sort((a, b) => map.cost[a.to] - map.cost[b.to]); return all.length > 0 ? way(s, all[0].to, map) : anyway(s, map); };
/** Where the bear stands in the only way: at it, or whatever there is to dig. */
const anyway = (s, map) => (canMeet(s) ? ["b"] : [map.cost.reduce((a, c, i) => (c > 0 && c < map.cost[a] ? i : a), map.cost.findIndex((c) => c > 0 && c < Infinity))]);

export function down(s) { return straight(known(s)); }

/** Every cell in sight that holds something: lit or only glinting. */
function sights(s, only) {
  const out = [];
  for (let i = W; i < s.rock.length; i++) if (s.seen[i] > 0 && s.rock[i] !== R.OPEN && s.rock[i] !== R.ROOM && s.rock[i] !== R.HALL) {
    const g = glint(s, i);
    if (g !== null && only(g, i)) out.push(i);
  }
  return out;
}
const nearest = (s, map, list) => list.filter((i) => map.cost[i] < Infinity).reduce((a, i) => (a === -1 || map.cost[i] < map.cost[a] ? i : a), -1);

export function all(s) {
  const k = known(s), map = reach(k), b = deep(s), to = nearest(k, map, sights(s, (g, i) => i >= bandAt(b) * W && i < shelfAt(b) * W));
  return to === -1 ? straight(k) : way(k, to, map);
}
export function near(s, memory) {
  const k = known(s), b = deep(s);
  if (memory.band !== b) { memory.band = b; memory.ore = k.ore + 3 * k.level; memory.had = false; }
  if (!memory.had && k.ore + 3 * k.level > memory.ore) memory.had = true;
  if (!memory.had) {
    const map = reach(k), to = nearest(k, map, sights(s, (g) => g === "blue"));
    if (to !== -1) return way(k, to, map);
  }
  return straight(k);
}

// ---- the one who looks ahead -------------------------------------------------------------------------------------------

/** What she takes a hill to be like where she can't see it. Set by runs on hills that the table does not count. */
export const MIND = {
  /** The ore that lies on her way through a layer, and how much ore a noise to spare is good for. */
  onTheWay: 1.5, aBreath: 0.35,
  /** The ore a noise brings to somebody who digs loud, and how many noises a layer is good for. */
  loud: 0.4, layer: 22,
  /** How much of what she sees is hers in the end once nobody hears, and how much ore a dark block is good for. */
  seen: 0.9, dark: 0.07,
  /** How much of a noise the bear gains on her while she digs away from it, and while she digs towards it. */
  closing: 0.6, towards: 1.6,
  /** Noises in each layer to come that the one who sneaks keeps back. */
  careful: 1, short: 1.2,
  /** From so few noises of its sleep on she thinks of the way she would run. */
  near: 14,
  /** How the one who chooses reads the chances of each way: so much is added, and so much of it counts. `node fit.mjs` over hills the table does not count gave them. */
  trust: { sneak: [1, 1], race: [0.75, 0.65], raceUp: [0.15, 0.65], hunt: [0.85, 1.1], huntUp: [0.1, 1.9] },
  /** How little a second way counts beside the best one. */
  open: 2,
  /** How often a loose stone or a keg she knows of will get it, before it is up. */
  trap: 0.2,
  /** Noises after it has got up, for each row between its den and the hall. */
  lead: 0.45,
  /** How sure all this is: points of health in the hall, and more for each layer still to come. */
  sure: 4, unsure: 3,
  /** What a glint is good for, by what it may be, and a dark block that comes into sight. */
  hope: 1, sight: 0.02,
};
const HOPE = { blue: 1.6, gold: 1.5, eyes: 0.8, odd: 2.2, ask: 0 };

const oreOf = (s) => s.level * forgeAt + s.ore;
const ROW = (i) => Math.floor(i / W);
/** What the boss takes from her with so much ore, and what the bear does. */
const great = (n, ore) => Math.max(n.least, n.boss - n.bossPer * Math.max(0, ore / forgeAt - 0.33));
const grim = (n, ore) => Math.max(n.least, n.bear - n.bearPer * Math.max(0, ore / forgeAt - 0.33));

/**
 * Every way through the rooms from here on, one room a shelf, with the noise the quietest path makes from the first of them to the
 * hall. Where the rooms lie, and which rock is between them, is seen from the first look on.
 */
function lines(s) {
  const kept = [], rooms = s.rooms.map((r, n) => n).filter((n) => s.rooms[n].kind !== "den" && s.rooms[n].kind !== "vault");
  const from = (n) => {
    if (kept[n] !== undefined) return kept[n];
    const r = s.rooms[n], l = r.band, all = [];
    const { cost } = reach({ ...s, bear: { ...s.bear, up: false }, rock: s.rock.map((k, i) => (r.cells.includes(i) ? R.OPEN : k === R.OPEN ? R.EARTH : k)) });
    if (l === BANDS - 1) { let least = Infinity; for (let x = 0; x < W; x++) least = Math.min(least, cost[HALL_Y * W + x]); all.push({ rooms: [n], noise: least }); }
    else for (const m of rooms) if (s.rooms[m].band === l + 1) { let c = Infinity; for (const i of s.rooms[m].cells) c = Math.min(c, cost[i]); for (const x of from(m)) all.push({ rooms: [n, ...x.rooms], noise: c + x.noise }); }
    return (kept[n] = all);
  };
  return (n) => (n < 0 ? NONE : from(n));
}
const NONE = [{ rooms: [], noise: 0 }];

/**
 * The way down through these rooms, shelf by shelf. `gain(l)` is the ore she digs in a layer before its room, `meet(l)` whether
 * the bear is with her there. Gives what is left of her when the boss is through with her, or at the worst moment before that.
 */
function walk(s, n, b, line, gain, meet, hers, calm = false) {
  let health = s.health, ore = oreOf(s), gold = s.gold, ahead = s.ahead, carried = s.carried, mine = hers;
  let worst = Infinity;
  for (let l = b; l < BANDS; l++) {
    ore += gain(l, mine);
    if (!mine && meet(l)) {
      health -= Math.ceil(grim(n, ore) * NUM.hit ** hits(s));
      worst = Math.min(worst, health);
      mine = true;
      ore += gain(l, true);
    }
    const r = s.rooms[line[l - b]];
    if (r === undefined) continue;
    if (r.kind === "fight" || r.kind === "hard") {
      if (!r.open && !r.gone && !r.cells.some((i) => s.rock[i - W] === R.LOOSE)) health -= Math.max(1, n[r.kind][l] - n.per * (l === b ? Math.floor(ore / forgeAt) : Math.max(0, ore / forgeAt - 0.33)));
      health -= ahead * n.ahead[l];
      if (!r.open) { ore += NUM.pays[r.kind] + carried; gold += NUM.coins[r.kind]; }
      ahead = carried = 0;
    } else if (r.open) continue;
    else if (r.kind === "bunk") health += Math.min(NUM.sleep, s.most - health);
    else if (r.kind === "stall") { const levels = Math.floor(gold / NUM.price); ore += levels * forgeAt; gold -= levels * NUM.price; }
    else if (r.kind === "ask") ore += 2.5;
    worst = Math.min(worst, health);
  }
  ore += gain(BANDS, mine);
  if (!mine && meet(BANDS)) { health -= Math.ceil(grim(n, ore) * NUM.hit ** hits(s)); worst = Math.min(worst, health); mine = true; }
  return Math.min(worst, health - (calm ? Math.max(n.least, great(n, ore) - n.asleep) : great(n, ore) / (mine ? 2 : 1)) - ahead * n.ahead[BANDS]);
}
/** How often the hill will have hit the bear when it is with her: a loose stone on its den, or over its way. */
function hits(s) {
  if (s.trap !== undefined) return s.trap;
  let n = s.bear.hurt;
  if (!s.bear.up) { const den = s.rooms.find((r) => r.kind === "den"); if (den.cells.some((i) => s.rock[i - W] === R.LOOSE)) n++; }
  else n += bearSign(s).hits.length;
  // One that is known of and not on its way yet may still get it.
  let traps = 0;
  for (let i = W; i < HALL_Y * W; i++) if (s.seen[i] === 2 && (s.rock[i] === R.LOOSE || s.rock[i] === R.KEG)) traps++;
  if (n === s.bear.hurt) n += 1 - (1 - MIND.trap) ** traps;
  return (s.trap = n);
}
/** The ore she sees in each layer, and how many blocks of it are dark. */
function sightOf(s) {
  const ore = new Array(BANDS + 1).fill(0), dark = new Array(BANDS + 1).fill(0);
  for (let i = W; i < HALL_Y * W; i++) {
    const b = Math.floor((ROW(i) - 1) / (ROWS + SHELF)), h = s.has[i];
    if (s.seen[i] === 0) { if (i < shelfAt(b) * W) dark[b]++; }
    else if (h === HAS.ORE) ore[b]++;
    else if (h === HAS.GEODE || h === HAS.HEAP || h === HAS.SEAM || h === HAS.ANVIL || h === HAS.CHEST) ore[b] += 3;
  }
  for (const r of s.rooms) if (r.kind === "vault" && !r.open) ore[r.band] += NUM.vault;
  return { ore, dark };
}

/** How likely she is to win from here in each of the three ways, as she sees it: `{ sneak, race, hunt }`, each as the logarithm of its odds, so 0 is even. */
export function chances(s, on = lines(s), want = ALL, behind = null) {
  if (s.end) {
    const v = s.end === "won" ? 50 + s.health / 100 : -50 + layerAt(s.at) - Math.min(40, s.short) / 40;
    return { sneak: v, race: v, hunt: v };
  }
  const n = NUM[s.hard ? "hard" : "regular"], b = deep(s), map = reach(s), after = BANDS - b;
  const up = s.bear.up && !s.bear.hers, sure = MIND.sure + MIND.unsure * after;
  const kit = after * ((s.lamp ? 1 : 0) + (s.kept.includes("steel") ? 2.5 : 0) + (s.kept.includes("boots") ? 0.4 : 0));
  const out = { sneak: -40, race: -40, hunt: -40 }, wins = (margin) => (margin + kit) / sure;
  const seen = sightOf(s);
  // Once nobody hears: all she sees, wherever it lies, and what the dark is good for.
  let before = 0; for (let l = 0; l < b; l++) before += seen.ore[l] * MIND.seen + seen.dark[l] * MIND.dark;
  const free = (l) => (l < BANDS ? seen.ore[l] * MIND.seen + seen.dark[l] * MIND.dark : 0) + (l === b ? before : 0);
  if (s.bear.hers) {
    let v = -40;
    for (const d of doors(s, map, b)) for (const { rooms } of on(d.at)) v = Math.max(v, wins(walk(s, n, b, rooms, free, () => false, true)));
    return { sneak: v, race: v, hunt: v, line: null };
  }
  const sig = up ? bearSign(s) : null, den = s.rooms.find((r) => r.kind === "den");
  // Noises until it is with her if she goes on down all the time.
  const below = up && ROW(s.bear.at) > ROW(s.at) + 1;
  const quiet = s.breath + Math.min(s.moss, 10) * 0.7, away = up ? (sig.comes === Infinity ? 60 : sig.comes / (below ? MIND.towards : MIND.closing)) + Math.min(s.moss, 10) * 0.7 : quiet + MIND.lead * (HALL_Y - den.y);
  if (want.sneak || want.race) for (const d of doors(s, map, b)) {
    const cost = map.cost[d.to];
    if (cost < Infinity) for (const { rooms, noise } of on(d.at)) {
      const through = (noises, exact, calm) => {
        const spare = exact ?? noises - cost - noise - MIND.careful * after, more = Math.max(0, spare) * MIND.aBreath;
        const v = walk(s, n, b, rooms, (l) => (l > b && l < BANDS ? MIND.onTheWay : 0) + (l < BANDS ? more / after : after === 0 ? more : 0), () => false, false, calm);
        // A noise short is a bear in the way.
        return wins(v) - Math.log(1 + Math.exp(-(spare + 1) * MIND.short));
      };
      if (!up) out.sneak = Math.max(out.sneak, through(quiet, null, true));
      if (want.race && (behind === null || behind.rooms === rooms)) { const v = through(away, behind?.spare, false); if (v > out.race) { out.race = v; out.line = { d, rooms }; } }
    }
  }
  if (!up) out.race = Math.max(out.race, out.sneak);
  if (want.hunt || up) {
    // Loud: layer by layer, until it is with her.
    let noises, met;
    const gain = (l, mine) => {
      if (mine) return free(l);
      const here = Math.min(noises, MIND.layer), rich = Math.min(1, (seen.ore[l] + seen.dark[l] * MIND.dark * 1.3) / 9);
      noises -= here;
      if (noises <= 0) met = l;
      return here * MIND.loud * rich;
    };
    for (const d of doors(s, map, b)) for (const { rooms } of on(d.at)) {
      [noises, met] = [up ? Math.min(40, sig.comes) : quiet + 8, -1];
      out.hunt = Math.max(out.hunt, wins(walk(s, n, b, rooms, gain, (l) => met === l || l === BANDS, false)));
    }
  }
  return out;
}

const ALL = { sneak: true, race: true, hunt: true };
/** What each purpose has to weigh. */
const WANT = { sneak: { sneak: true }, race: { race: true }, hunt: { hunt: true }, best: ALL };

/**
 * Runs for the hall from here by the rooms of a line, block for block, and says how many noises the bear is behind her in the
 * end; where it gets her, how many she is short, as a number under 0.
 */
function flight(s, { d, rooms }) {
  let first = d;
  for (let n = 0; ; n++) {
    const map = reach(s), b = deep(s), all = doors(s, map, b), next = first ?? all.find((x) => x.room === null || x.at === rooms[n]) ?? all[0], blocks = way(s, next.to, map), was = s.bear.hers;
    first = null;
    if (blocks === null) return -8;
    if (next.room === null) { const up = s.bear.up && !s.bear.hers; return up ? Math.min(30, bearSign(s).comes) : s.bear.hers ? 0 : s.breath + 10; }
    s = dig(s, blocks, false).state;
    if (s.end || (s.bear.hers && !was)) return -2 - 6 * (BANDS - deep(s));
    if (n > 12) return -8;
  }
}

const PURPOSE = {
  // To the one who sneaks, an awake bear is worse than a lost hall.
  sneak: (c, s) => (s.bear.up && !s.end ? Math.max(c.race, c.hunt) - 100 : c.sneak),
  // The one who races fights it only where she would be lost without.
  race: (c, s) => (s.end ? c.race : s.bear.hers ? c.race - 20 : s.bear.up ? Math.max(c.race, c.hunt - 20) : c.race),
  hunt: (c) => c.hunt,
  // Three ways that are open are better than one of them.
  best: (c, s) => {
    if (s.end || s.bear.hers) return c.hunt + (s.end ? 0 : 1);
    const t = MIND.trust, up = s.bear.up ? "Up" : "", all = [["race" + up, c.race], ["hunt" + up, c.hunt], ...(up ? [] : [["sneak", c.sneak]])].map(([way, v]) => t[way][0] + t[way][1] * v), most = Math.max(...all);
    return most + Math.log(all.reduce((sum, v) => sum + Math.exp((v - most) * MIND.open), 0)) / MIND.open;
  },
};

const touches = (s, i) => byWater(s, i) || s.rock[i - W] === R.LOOSE || [i - 1, i + 1, i - W, i + W].some((j) => s.rock[j] === R.SPRING);

/** Nobody hears any more: all that glints, then the dark, then the room that takes least. */
function harvest(s, k) {
  const map = reach(k), b = deep(k), low = (b === BANDS ? HALL_Y : shelfAt(b) + SHELF) * W;
  let to = -1;
  const on = settles(k);
  for (let i = W; i < low; i++) {
    if (map.cost[i] === Infinity || map.cost[i] === 0 || k.rock[i] === R.ROOM || k.rock[i] === R.HALL || on.includes(i)) continue;
    const g = s.seen[i] > 0 ? glint(s, i) : null, dark = s.seen[i] === 0 && s.rock[i] !== R.SLATE && i < shelfAt(Math.min(b, BANDS - 1)) * W;
    if ((g !== null && g !== "eyes") || dark) if (to === -1 || map.cost[i] < map.cost[to]) to = i;
  }
  const vault = k.rooms.find((r) => r.kind === "vault" && !r.open && r.band <= b);
  if (vault !== undefined) for (const i of vault.cells) if (map.cost[i] < Infinity && (to === -1 || map.cost[i] < map.cost[to])) to = i;
  if (to !== -1) return way(k, to, map);
  // A room that pays more than it takes, on any shelf she has come to.
  let best = null, most = -Infinity;
  const worst = NUM[k.hard ? "hard" : "regular"];
  for (const r of k.rooms) {
    if (r.open || r.band > b || r.kind === "den" || r.kind === "vault") continue;
    const o = sign(k, r), blocks = route(k, r.cells)?.blocks;
    if (blocks === undefined) continue;
    const v = (o.heals ?? 0) - (o.cost ?? 0) * 1.01 + (o.ore ?? 0) * 0.7 + (o.levels ?? 0) * 2 + (r.kind === "ask" ? 2 : 0) - ((o.cost ?? 0) >= k.health ? 100 : 0);
    if (r.band === b ? v > most : v > Math.max(0, most)) { most = v; best = blocks; }
  }
  if (b === BANDS && most <= 0) return straight(k);
  return best ?? straight(k);
}

export function look(s, purpose) {
  const k = known(s);
  if (k.bear.hers) return harvest(s, k);
  const map = reach(k), b = deep(k), plans = [], up = k.bear.up;
  const add = (blocks, hope = 0) => { if (blocks !== null && blocks.length > 0) plans.push({ blocks, hope }); };
  if (canMeet(k)) add(["b"]);
  for (const r of k.rooms) if (!r.open && r.band <= b) {
    const to = r.cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a));
    if (map.cost[to] === Infinity) continue;
    add(way(k, to, map), r.kind === "ask" ? HOPE.ask : 0);
    if (r.cells.some((i) => k.rock[i - W] === R.LOOSE)) add(route(k, r.cells)?.blocks ?? null);
  }
  if (b === BANDS) add(straight(k));
  const lit = [], darks = [], top = up ? W : bandAt(Math.max(0, b - 1)) * W, end = Math.min(k.rock.length, shelfAt(Math.min(b, BANDS - 1)) * W);
  for (let i = top; i < end; i++) {
    if (map.cost[i] === Infinity || map.cost[i] > 14 || k.rock[i] === R.OPEN) continue;
    if (s.seen[i] === 2 && (glint(k, i) !== null)) lit.push(i);
    else if (s.seen[i] === 1 && glint(s, i) !== null) add(way(k, i, map), HOPE[glint(s, i)]);
    // Beside the water, a keg, a sleeper or under a stone: where a swing sets something off.
    else if (s.seen[i] === 2 && map.cost[i] <= 6 && touches(k, i)) lit.push(i);
    else if (map.cost[i] >= 2 && map.cost[i] <= 5 && k.rock[i] !== R.ROOM) {
      let n = 0;
      for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx++) { const x = (i % W) + dx, y = ROW(i) + dy; if (dx * dx + dy * dy <= 17 && x >= 0 && x < W && y >= bandAt(Math.min(b, BANDS - 1)) && y < shelfAt(Math.min(b, BANDS - 1)) && s.seen[y * W + x] === 0) n++; }
      if (n > 5) darks.push([i, n]);
    }
  }
  darks.sort((x, y) => y[1] / (map.cost[y[0]] + 2) - x[1] / (map.cost[x[0]] + 2));
  for (const [i, n] of darks.slice(0, 5)) add(way(k, i, map), n * MIND.sight);
  for (const i of lit) add(way(k, i, map));
  // Two things one after another, for what only pays together: the nearest dozen of each.
  const byCost = lit.slice().sort((x, y) => map.cost[x] - map.cost[y]), firsts = [...new Set([...byCost.slice(0, 7), ...byCost.filter((i) => touches(k, i)).slice(0, 4)])];
  for (const i of firsts) {
    const first = dig(k, way(k, i, map), false).state;
    if (first.end) continue;
    const then = reach(first);
    for (const j of lit) if (j !== i && first.rock[j] !== R.OPEN && then.cost[j] <= 8) { const w = way(first, j, then); if (w !== null) add([...way(k, i, map), ...w]); }
  }
  let best = null, most = -Infinity;
  const n = NUM[k.hard ? "hard" : "regular"], value = PURPOSE[purpose], an = (n.per * (BANDS - b) * 0.8 + n.bossPer) / forgeAt, on = lines(k), want = WANT[purpose];
  for (const p of plans) {
    p.after = dig(k, p.blocks, false).state;
    p.chances = chances(p.after, on, want);
    // What a glint may be is worth so many points of health in the hall.
    p.more = p.after.end ? 0 : MIND.hope * p.hope * an / (MIND.sure + MIND.unsure * (BANDS - b));
    p.value = value(p.chances, p.after) + p.more;
  }
  // Whether she gets away from it is no guess: the likeliest ways are run to the hall, in the hill as she knows it.
  if (want.race && (up || k.breath < MIND.near)) {
    plans.sort((x, y) => y.value - x.value);
    let runs = 0;
    for (const p of plans) {
      if (p.after.end || p.after.bear.hers || !p.chances.line) continue;
      if (runs++ >= 6) { p.value -= 100; continue; }
      const c = chances(p.after, on, want, { rooms: p.chances.line.rooms, spare: flight(p.after, p.chances.line) });
      p.value = value(c, p.after) + p.more;
    }
  }
  for (const p of plans) if (p.value > most + 1e-9) { most = p.value; best = p; }
  return best?.blocks ?? straight(k);
}

const sneak = (s) => look(s, "sneak"), race = (s) => look(s, "race"), hunt = (s) => look(s, "hunt"), best = (s) => look(s, "best");
export const PLAYERS = { down, all, near, sneak, race, hunt, best };

/** Plays a whole hill; the keys it pressed go with it. */
export function play(player, s) {
  const memory = {}, keys = [], events = [];
  for (let n = 0; !s.end; n++) {
    if (n > 900) throw new Error("a hill without an end");
    const blocks = player(s, memory), r = dig(s, blocks, true);
    if (r.keys.length === 0) throw new Error(`no swing in ${blocks}`);
    keys.push(...r.keys);
    events.push(...r.events);
    s = r.state;
  }
  return { state: s, keys, events };
}
export { H, HAS, forecast, risen, ground };
