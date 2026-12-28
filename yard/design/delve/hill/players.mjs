// Four ways to play a hill, as programs. None of them sees more than the page shows: each plans on `known(state)`.
//
//   down   straight down by the way that makes the least noise, and nothing else
//   all    whatever glints, the nearest first, and down only when nothing glints any more
//   near   the nearest ore in each layer, then down
//   ahead  weighs each thing in sight, and each room, by how the hall would end after it

import { BANDS, H, HALL_Y, HAS, NUM, R, W, bandAt, byWater, dig, forecast, forgeAt, glint, known, reach, risen, shelfAt, sign, way } from "./rules.mjs";

/** The layer she can dig in: the one under the last shelf she has come through. */
const layerOf = (s) => s.rooms.reduce((b, r) => (r.open ? Math.max(b, r.band + 1) : b), 0);
/** The rooms of the next shelf, or the hall's roof, each with the cell of it that is cheapest to get to. */
function doors(s, map) {
  const b = layerOf(s);
  if (b === BANDS) {
    let best = -1;
    for (let x = 0; x < W; x++) { const i = HALL_Y * W + x; if (best < 0 || map.cost[i] < map.cost[best]) best = i; }
    return [{ to: best, room: null }];
  }
  return s.rooms.filter((r) => r.band === b && !r.open).map((r) => ({ to: r.cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)), room: r }));
}

const straight = (s) => { const map = reach(s), all = doors(s, map).filter((d) => map.cost[d.to] < Infinity).sort((a, b) => map.cost[a.to] - map.cost[b.to]); return way(s, all[0].to, map); };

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
  const k = known(s), map = reach(k), b = layerOf(s), to = nearest(k, map, sights(s, (g, i) => i >= bandAt(b) * W && i < shelfAt(b) * W));
  return to === -1 ? straight(k) : way(k, to, map);
}
export function near(s, memory) {
  const k = known(s), b = layerOf(s);
  if (memory.band !== b) { memory.band = b; memory.ore = k.ore + 3 * k.level; memory.had = false; }
  if (!memory.had && k.ore + 3 * k.level > memory.ore) memory.had = true;
  if (!memory.had) {
    const map = reach(k), to = nearest(k, map, sights(s, (g) => g === "blue"));
    if (to !== -1) return way(k, to, map);
  }
  return straight(k);
}

// ---- the one who looks ahead -------------------------------------------------------------------------------------------

/**
 * How the hall is likely to end from here: the way down through what is known and through layers like any other, the rooms on it
 * at the level she will have, and what stands in the hall then. Breaths to spare are ore she will still dig.
 */
function worth(s) {
  // A lost hill counts by how far it was from being won, and by the layers under it.
  if (s.end) return s.end === "won" ? s.health : layerOf(s) === BANDS ? -s.short : -s.short - 45 - 25 * (BANDS - layerOf(s));
  const n = NUM[s.hard ? "hard" : "regular"], b = layerOf(s), map = reach(s), left = BANDS - 1 - b;
  const kit = (BANDS - b) * ((s.lamp ? 1 : 0) + (s.kept.includes("steel") ? 2.5 : 0) + (s.kept.includes("boots") ? 0.4 : 0)) + Math.min(s.moss, 10) * 0.7;
  let best = -300;
  for (const d of doors(s, map)) {
    if (map.cost[d.to] === Infinity) continue;
    const o = d.room === null ? {} : sign(s, d.room);
    let health = s.health + (o.heals ?? 0) * 0.8 - (o.cost ?? 0), ore = s.level * forgeAt + s.ore + (o.ore ?? 0) + (o.levels ?? 0) * forgeAt + (d.room?.kind === "ask" ? 2.5 : 0);
    const spare = s.breath - map.cost[d.to] - MIND.wayDown * Math.max(0, left), more = Math.max(0, spare) * MIND.aBreath;
    if (health <= 0) { best = Math.max(best, health - 25 * (BANDS - b) - 45); continue; }
    for (let l = b + 1; l < BANDS; l++) {
      ore += MIND.onTheWay + more / left;
      health -= SHARE[l] * Math.max(1, n.fight[l] - n.per * Math.floor(ore / forgeAt));
      ore += SHARE[l];
    }
    if (left <= 0) ore += more * 0.3;
    const boss = Math.max(n.least, n.boss - n.bossPer * (ore / forgeAt)), up = !risen(s) && spare >= 0 ? 0 : n.rises + n.grows * (s.over - spare - 1);
    best = Math.max(best, health - boss - up + kit);
  }
  return best;
}
/** What a layer costs in noise by a good way, the ore that lies on it, and how much ore a breath to spare is good for. */
export const MIND = { wayDown: 10, onTheWay: 2, aBreath: 0.35, hope: 0.3 };
/** How often the room she takes in a layer is a fight. */
const SHARE = [1, 0.7, 1, 0.5, 0.8];

/** What a glint may be worth, less what is known of it, and a room with a question mark. */
const HOPE = { blue: 1.6, gold: 1.5, eyes: 1.2, odd: 2.2, ask: 8 };

export function ahead(s) {
  const k = known(s), map = reach(k), b = layerOf(s), plans = [];
  const add = (blocks, hope = 0) => { if (blocks !== null && blocks.length > 0) plans.push({ blocks, hope }); };
  for (const d of doors(k, map)) if (map.cost[d.to] < Infinity) add(way(k, d.to, map), d.room?.kind === "ask" ? HOPE.ask : 0);
  const lit = [];
  for (let i = bandAt(Math.max(0, b - 1)) * W; i < Math.min(k.rock.length, shelfAt(Math.min(b, BANDS - 1)) * W); i++) {
    if (map.cost[i] === Infinity || map.cost[i] > 14 || k.rock[i] === R.OPEN) continue;
    if (s.seen[i] === 2 && (glint(k, i) !== null)) lit.push(i);
    else if (s.seen[i] === 1 && glint(s, i) !== null) add(way(k, i, map), HOPE[glint(s, i)]);
    // Beside the water, a keg, a sleeper or under a stone: where a swing sets something off.
    else if (s.seen[i] === 2 && map.cost[i] <= 6 && touches(k, i)) lit.push(i);
  }
  for (const i of lit) add(way(k, i, map));
  // Two things one after another, for what only pays together: the nearest dozen of each.
  const byCost = lit.slice().sort((x, y) => map.cost[x] - map.cost[y]), firsts = [...new Set([...byCost.slice(0, 9), ...byCost.filter((i) => touches(k, i)).slice(0, 4)])];
  for (const i of firsts) {
    const first = dig(k, way(k, i, map), false).state;
    if (first.end) continue;
    const then = reach(first);
    for (const j of lit) if (j !== i && first.rock[j] !== R.OPEN && then.cost[j] <= 8) { const w = way(first, j, then); if (w !== null) add([...way(k, i, map), ...w]); }
  }
  let best = null, most = -Infinity;
  for (const p of plans) {
    const after = dig(k, p.blocks, false).state, v = worth(after) + MIND.hope * p.hope * hopes(after);
    if (v > most + 1e-9) { most = v; best = p; }
  }
  return best?.blocks ?? straight(k);
}
/** The deeper she is, the less an ore still does. */
const hopes = (s) => 0.6 + 0.35 * (BANDS - layerOf(s));
const touches = (s, i) => byWater(s, i) || s.rock[i - W] === R.LOOSE || [i - 1, i + 1, i - W, i + W].some((j) => s.rock[j] === R.SPRING);

export const PLAYERS = { down, all, near, ahead };

/** Plays a whole hill; the keys it pressed go with it. */
export function play(player, s) {
  const memory = {}, keys = [], events = [];
  for (let n = 0; !s.end; n++) {
    if (n > 600) throw new Error("a hill without an end");
    const blocks = player(s, memory), r = dig(s, blocks, true);
    if (r.keys.length === 0) throw new Error(`no swing in ${blocks}`);
    keys.push(...r.keys);
    events.push(...r.events);
    s = r.state;
  }
  return { state: s, keys, events };
}
export { H, HAS, forecast };
