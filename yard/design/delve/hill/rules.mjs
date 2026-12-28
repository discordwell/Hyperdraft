// One hill of Delve!, dug block by block: every rule of the toy, plain data in and plain data out.
//
// There is one thing to do: a swing at a block that touches open ground (`d<cell>`). What falls, runs, blows up, wakes or is
// taken follows from it by itself, and `events` says it in the order it happens. Rooms are walls to break like any other.
//
// A cell is a number, row by row from the top left. "Near" is one shape for everything: two blocks round (`NEAR`).

import { NUM, SHOWN, forgeAt, greatAt } from "./numbers.mjs";
import { hill } from "./ground.mjs";
import { BANDS, FAR, FARTHER, H, HAS, HEAP, NEAR, ORE_IN, R, ROOM_0, TAKEN, W, round, sides } from "./grid.mjs";

export * from "./grid.mjs";
export { FINDS, OPENINGS } from "./ground.mjs";
export { NUM, SHOWN, forgeAt, greatAt };

/** `met`: what this player has found before, by name, and in which of their hills last. What was never found comes first. */
export function start({ seed = 1, hard = false, met = {} } = {}) {
  const n = NUM[hard ? "hard" : "regular"], g = hill(seed, met);
  const s = {
    seed, hard, ...g, wet: new Array(W * H).fill(0), seen: new Array(W * H).fill(0),
    health: n.health, most: n.health, ore: 0, gold: 0, level: 0, breath: n.breath, over: 0,
    ahead: 0, carried: 0, moss: 0, lamp: false, kept: [], swings: 0, short: 0, end: null, /** The layer of the room she fell in. */ fell: null,
  };
  s.rock.forEach((k, i) => { if (k === R.OPEN) light(s, [], i); });
  return s;
}

const copy = (s) => ({ ...s, rock: s.rock.slice(), left: s.left.slice(), has: s.has.slice(), wet: s.wet.slice(), seen: s.seen.slice(), rooms: s.rooms.map((r) => ({ ...r })), kept: s.kept.slice() });
const roomAt = (s, i) => s.rooms[s.has[i] - ROOM_0];
const digs = (k) => k === R.EARTH || k === R.STONE || k === R.LOOSE || k === R.KEG || k === R.CART || k === R.ROOM || k === R.HALL;

/** The blocks she can swing at. */
export function targets(s) {
  if (s.end) return [];
  const out = [];
  for (let i = W; i < s.rock.length; i++) if (digs(s.rock[i]) && sides(i).some((j) => s.rock[j] === R.OPEN)) out.push(i);
  return out;
}
export const legal = (s) => targets(s).map((i) => ({ key: `d${i}`, kind: s.rock[i] === R.HALL ? "end" : s.rock[i] === R.ROOM ? "room" : "dig", text: `swing at ${i % W}, ${Math.floor(i / W)}` }));

export function step(before, key) {
  const i = Number(key.slice(1)), s = copy(before), ev = [];
  if (s.end || !digs(s.rock[i]) || !sides(i).some((j) => s.rock[j] === R.OPEN)) throw new Error(`${key} is no swing here`);
  const k = s.rock[i], q = [];
  // Whoever breaks into the hall is there: that swing is no noise to anybody any more, so the page's number holds to the last.
  if (k === R.HALL) { ev.push({ e: "swing", at: i, k, has: 0 }); lastFight(s, ev); return { state: s, events: ev }; }
  const quiet = byWater(s, i) ? "water" : s.moss > 0 ? "moss" : null;
  if (quiet === "moss") s.moss--;
  s.swings++;
  ev.push({ e: "swing", at: i, k, has: s.has[i] });
  if (k === R.KEG) bang(s, ev, q, i, quiet);
  else {
    const n = s.has[i] === HAS.GEODE ? NUM.bell : 1;
    if (k === R.CART) rolls(s, ev, q, i);
    else if (k === R.ROOM) opens(s, ev, q, roomAt(s, i), false);
    else {
      s.left[i] = k === R.STONE && s.kept.includes("steel") ? 0 : s.left[i] - 1;
      if (s.left[i] <= 0) breaks(s, ev, q, i);
    }
    settle(s, ev, q);
    noise(s, ev, i, n, quiet);
  }
  settle(s, ev, q);
  for (const r of s.rooms) if (r.open && !r.done && !s.end) plays(s, ev, r);
  return { state: s, events: ev };
}

export const over = (s) => s.end;

/** What a swing brought by its events: the ore of it, and whether nobody who sleeps has heard it. */
export const brings = (events) => ({ ore: events.reduce((n, e) => n + (e.e === "takes" ? e.ore : 0), 0), quiet: !events.some((e) => e.e === "noise" && e.quiet === null) });
export const isGreat = (events) => { const b = brings(events); return b.quiet && b.ore >= greatAt; };

// ---- the end, and what the page says of it all the time ----------------------------------------------------------------

const num = (s) => NUM[s.hard ? "hard" : "regular"];
/** Whether the bear in the hall is on its feet. `breath` are the noises it still sleeps through; the first one after that, and `over` counts those, wakes it (2026-12-28, as asked: the number is what is still safe). */
export const risen = (s) => s.over > 0;
/** How the hall would end if she stood in it now, with what she carries. The fight in the hall is this function. */
export function forecast(s) {
  const n = num(s), level = s.level + Math.floor(s.ore / forgeAt);
  const boss = Math.max(n.least, n.boss - n.bossPer * level), sleeper = risen(s) ? n.rises + n.grows * (s.over - 1) : 0, ahead = s.ahead * n.ahead[BANDS];
  const health = s.health - boss - sleeper - ahead;
  return { boss, sleeper, ahead, health: Math.max(0, health), short: Math.max(0, -health) };
}
/** A loose stone lies on this room: it falls in as soon as somebody opens it, and the fight is over before she comes. */
const under = (s, r) => !r.open && r.cells.some((i) => s.rock[i - W] === R.LOOSE);
/** What a room does to her health now, and what it gives. */
export function sign(s, r) {
  const n = num(s), level = s.level + Math.floor(s.ore / forgeAt);
  if (r.kind === "fight" || r.kind === "hard") {
    const by = under(s, r) ? "loose" : null;
    return { cost: (r.gone || by ? 0 : Math.max(1, n[r.kind][r.band] - n.per * level)) + s.ahead * n.ahead[r.band], ore: NUM.pays[r.kind] + s.carried, gold: NUM.coins[r.kind], by };
  }
  if (r.kind === "bunk") return { heals: Math.min(NUM.sleep, s.most - s.health) };
  if (r.kind === "stall") { const levels = Math.floor(s.gold / NUM.price); return { levels, pays: levels * NUM.price }; }
  return {};
}

function forge(s, ev, where) {
  const n = Math.floor(s.ore / forgeAt);
  if (n === 0) return;
  s.ore -= n * forgeAt;
  s.level += n;
  ev.push({ e: "forge", n, where, level: s.level });
}

function plays(s, ev, r) {
  r.done = true;
  ev.push({ e: "room", room: s.rooms.indexOf(r), kind: r.kind, gone: r.gone });
  forge(s, ev, "room");
  const o = sign(s, r);
  if (r.kind === "fight" || r.kind === "hard") {
    s.health -= o.cost;
    ev.push({ e: "fight", cost: o.cost, ahead: s.ahead, gone: r.gone, ore: o.ore, gold: o.gold });
    s.ahead = s.carried = 0;
    if (s.health <= 0) { s.short = -s.health; s.health = 0; s.end = "lost"; s.fell = r.band; ev.push({ e: "over", won: false, where: "room" }); return; }
    s.ore += o.ore;
    s.gold += o.gold;
  } else if (r.kind === "bunk") { s.health += o.heals; ev.push({ e: "sleeps", heals: o.heals }); }
  else if (r.kind === "stall") { s.gold -= o.pays; s.level += o.levels; ev.push({ e: "trades", levels: o.levels, pays: o.pays }); }
  else asks(s, ev, r.asks);
  forge(s, ev, "room");
}
/** What was behind a question mark. In the hill as she knows it that is nothing yet. */
function asks(s, ev, what) {
  if (what === "chest") keepsake(s, ev, s.chests[s.chests.length - 1]);
  if (what === "moss") s.moss += NUM.muffled;
  if (what === "ore") s.ore += HEAP;
  if (what === "coins") s.gold += NUM.price;
  ev.push({ e: "asked", what });
}
function lastFight(s, ev) {
  forge(s, ev, "hall");
  const f = forecast(s);
  s.health = f.health;
  s.short = f.short;
  s.end = f.health > 0 ? "won" : "lost";
  ev.push({ e: "hall", ...f }, { e: "over", won: s.end === "won", where: "hall" });
}

// ---- noise -------------------------------------------------------------------------------------------------------------

/** Running water beside a block, or on it. */
export const byWater = (s, i) => {
  const x = i % W;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && x + dx < W && s.wet[i + dy * W + dx] === 1) return true;
  return false;
};

function noise(s, ev, i, n, quiet) {
  ev.push({ e: "noise", at: i, n, quiet });
  if (quiet) return;
  // Who sleeps in the rock hears what is near.
  if (!s.kept.includes("boots")) for (const j of round(i, NEAR)) if (s.has[j] === HAS.SLEEPER) {
    s.left[j] = Math.max(0, s.left[j] - n);
    if (s.left[j] > 0) ev.push({ e: "stirs", at: j, left: s.left[j] });
    else { s.has[j] = 0; s.ahead++; ev.push({ e: "wakes", at: j }); }
  }
  // The one in the hall hears all of it.
  const slept = Math.min(s.breath, n), rest = n - slept, asleep = !risen(s);
  s.breath -= slept;
  s.over += rest;
  ev.push({ e: "hears", breath: s.breath, over: s.over, rises: asleep && risen(s) });
}

// ---- what a broken block sets off ---------------------------------------------------------------------------------------

/** A block is gone: what was in it is hers. `q` are the cells that have just opened, whose surroundings are still to be seen to. */
function breaks(s, ev, q, i, how = "swing") {
  ev.push({ e: "breaks", at: i, k: s.rock[i], has: s.has[i], how });
  s.rock[i] = R.HOLLOW;
  s.left[i] = s.has[i] === HAS.SLEEPER ? s.left[i] : 0;
  q.push(i);
  take(s, ev, i);
}
function take(s, ev, i) {
  const h = s.has[i];
  if (!TAKEN.includes(h)) return;
  s.has[i] = 0;
  const ore = ORE_IN[h] ?? 0;
  s.ore += ore;
  if (h === HAS.GOLD) s.gold += NUM.purse;
  if (h === HAS.MOSS) s.moss += NUM.muffled;
  if (h === HAS.LAMP) { s.lamp = true; s.rock.forEach((k, j) => { if (k === R.OPEN) light(s, ev, j); }); }
  if (h === HAS.ANVIL) s.level++;
  ev.push({ e: "takes", at: i, has: h, ore, gold: h === HAS.GOLD ? NUM.purse : 0 });
  if (h === HAS.CHEST) keepsake(s, ev, s.chests[s.kept.length % s.chests.length]);
}
function keepsake(s, ev, what) {
  s.kept.push(what);
  if (what === "bread") s.health = Math.min(s.most, s.health + NUM.bread);
  if (what === "wool" && !risen(s)) s.breath += NUM.wool;
  ev.push({ e: "keepsake", what });
}
/** Whom a stone, a bang, a cart or the water comes down on is gone, and what he had lies there. */
function gone(s, ev, i, by) {
  if (s.has[i] !== HAS.SLEEPER && s.has[i] !== HAS.MINER) return;
  ev.push({ e: "gone", at: i, who: s.has[i], by });
  s.has[i] = s.has[i] === HAS.MINER ? HAS.HEAP : 0;
}
function opens(s, ev, q, r, blown) {
  if (r.open) return;
  r.open = true;
  r.gone = r.gone || blown;
  ev.push({ e: "opens", room: s.rooms.indexOf(r), blown });
  for (const i of r.cells) { s.rock[i] = R.HOLLOW; s.has[i] = 0; q.push(i); }
}
function bang(s, ev, q, i, quiet) {
  s.rock[i] = R.HOLLOW;
  s.has[i] = 0;
  const cells = round(i, NEAR);
  ev.push({ e: "bang", at: i, cells });
  q.push(i);
  const next = [];
  for (const j of cells) {
    const k = s.rock[j];
    if (k === R.SLATE || k === R.HALL || j === i) continue;
    if (k === R.KEG) next.push(j);
    else if (k === R.ROOM) opens(s, ev, q, roomAt(s, j), true);
    else if (k === R.SPRING) bursts(s, ev, q, j);
    else {
      gone(s, ev, j, "bang");
      if (k !== R.OPEN && k !== R.HOLLOW) breaks(s, ev, q, j, "bang");
      else take(s, ev, j);
    }
  }
  noise(s, ev, i, NUM.blast, quiet);
  for (const j of next) if (s.rock[j] === R.KEG) bang(s, ev, q, j, byWater(s, j) ? "water" : null);
}
/** The cart goes to the end of its rail, through whatever is in the way. */
function rolls(s, ev, q, i) {
  const rail = s.rails.find((r) => r.from === i), d = Math.sign(rail.to - rail.from), kegs = [];
  ev.push({ e: "rolls", from: rail.from, to: rail.to });
  s.rock[i] = R.HOLLOW;
  s.has[i] = 0;
  q.push(i);
  for (let j = i + d; j !== rail.to + d; j += d) {
    const k = s.rock[j];
    gone(s, ev, j, "cart");
    if (k === R.KEG) { kegs.push(j); break; }
    if (k === R.SPRING) bursts(s, ev, q, j);
    else if (k === R.EARTH || k === R.STONE || k === R.LOOSE) breaks(s, ev, q, j, "cart");
    else if (k === R.HOLLOW || k === R.OPEN) take(s, ev, j);
    else break;
  }
  for (const j of kegs) bang(s, ev, q, j, byWater(s, j) ? "water" : null);
}
function bursts(s, ev, q, i) {
  s.rock[i] = R.HOLLOW;
  s.has[i] = 0;
  s.wet[i] = 1;
  ev.push({ e: "bursts", at: i });
  q.push(i);
  runs(s, ev, q, i);
}
/** Water goes straight down from a wet cell, through what is open and through earth. */
function runs(s, ev, q, i) {
  for (let j = i + W; j < s.rock.length; j += W) {
    const k = s.rock[j];
    if (s.wet[j] || (k !== R.OPEN && k !== R.HOLLOW && k !== R.EARTH)) break;
    s.wet[j] = 1;
    ev.push({ e: "runs", at: j });
    gone(s, ev, j, "water");
    if (k === R.EARTH) breaks(s, ev, q, j, "water");
    else if (k === R.HOLLOW) { take(s, ev, j); q.push(j); }
  }
}
/** A loose stone comes down as far as it can. On the floor of a room it goes to bits, so nothing stands in her way there. */
function falls(s, ev, q, i) {
  let to = i, bits = false;
  while (!bits && to + W < s.rock.length && (s.rock[to + W] === R.OPEN || s.rock[to + W] === R.HOLLOW)) {
    to += W;
    gone(s, ev, to, "stone");
    const r = s.rooms.find((x) => x.cells.includes(to));
    if (r === undefined) continue;
    bits = !r.cells.includes(to + W);
    if (!r.done && !r.gone && (r.kind === "fight" || r.kind === "hard")) { r.gone = true; ev.push({ e: "gone", at: to, who: "room", by: "stone" }); }
  }
  ev.push({ e: "falls", from: i, to, bits });
  s.rock[i] = R.HOLLOW;
  s.left[i] = 0;
  q.push(i);
  if (bits) return;
  s.rock[to] = R.LOOSE;
  s.left[to] = 1;
  s.wet[to] = 0;
  if (s.rock[to + W] === R.KEG) bang(s, ev, q, to + W, byWater(s, to + W) ? "water" : null);
}

/** Sees to all that has just opened, until nothing moves any more. */
function settle(s, ev, q) {
  while (q.length > 0) {
    const i = q.shift();
    if (s.rock[i] !== R.HOLLOW && s.rock[i] !== R.OPEN) continue;
    if (s.rock[i - W] === R.LOOSE) falls(s, ev, q, i - W);
    if (s.rock[i] !== R.HOLLOW && s.rock[i] !== R.OPEN) continue;
    if (s.wet[i - W] && !s.wet[i]) runs(s, ev, q, i - W);
    for (const j of sides(i)) if (s.rock[j] === R.SPRING) bursts(s, ev, q, j);
    if (s.wet[i]) runs(s, ev, q, i);
    if (s.rock[i] === R.HOLLOW && sides(i).some((j) => s.rock[j] === R.OPEN)) joins(s, ev, q, i);
  }
}
/** A hollow that her own ground reaches is part of it: she has what lies there, and whoever is awake in it is off. */
function joins(s, ev, q, i) {
  s.rock[i] = R.OPEN;
  if (s.has[i] === HAS.MINER) { s.has[i] = 0; s.ahead++; s.carried += HEAP; ev.push({ e: "flees", at: i }); }
  take(s, ev, i);
  light(s, ev, i);
  for (const j of sides(i)) if (s.rock[j] === R.HOLLOW) q.push(j);
}

// ---- her lamp ----------------------------------------------------------------------------------------------------------

/** What a cell shows from afar: blue, gold, two eyes, or one she can't tell. */
export function glint(s, i) {
  const h = s.has[i], k = s.rock[i];
  if (k === R.ROOM) return null;
  if (h === HAS.ORE || h === HAS.GEODE || h === HAS.HEAP) return "blue";
  if (h === HAS.GOLD || h === HAS.CHEST) return "gold";
  if (h === HAS.SLEEPER || h === HAS.MINER) return "eyes";
  if (h !== 0 || k === R.KEG || k === R.CART || k === R.SPRING) return "odd";
  return null;
}
const shown = (s, i) => glint(s, i) !== null || s.rock[i] === R.LOOSE;

function light(s, ev, i) {
  for (const j of round(i, s.lamp ? FAR : NEAR)) if (s.seen[j] < 2) {
    s.seen[j] = 2;
    if (shown(s, j)) ev.push({ e: "shows", at: j, lit: true });
  }
  for (const j of round(i, s.lamp ? FARTHER : FAR)) if (s.seen[j] < 1) {
    s.seen[j] = 1;
    if (glint(s, j) !== null) ev.push({ e: "shows", at: j, lit: false });
  }
}

/** The hill as she knows it: what no lamp has shown is plain rock. A plan made on it, and every preview, knows no more than the player. */
export function known(s) {
  const t = copy(s);
  for (let i = 0; i < t.rock.length; i++) if (t.seen[i] < 2 && t.rock[i] !== R.ROOM) {
    const k = t.rock[i];
    if (k === R.SPRING || k === R.LOOSE) [t.rock[i], t.left[i]] = [R.STONE, 2];
    else if (k === R.KEG || k === R.CART || k === R.HOLLOW) [t.rock[i], t.left[i]] = [R.EARTH, 1];
    t.has[i] = 0;
  }
  for (const r of t.rooms) if (!r.open && r.kind === "ask") r.asks = null;
  return t;
}

// ---- ways --------------------------------------------------------------------------------------------------------------

/**
 * For each cell the least noise a way to it costs from open ground (the block itself with it), and the cell before it. It goes
 * through plain rock only: a keg, a cart or a room is where a way can end, never what it passes, and nor is what is in `spare`.
 */
export function reach(s, spare = []) {
  const n = s.rock.length, cost = new Array(n).fill(Infinity), from = new Array(n).fill(-1), rows = [[]], done = new Uint8Array(n);
  const price = (i) => {
    const k = s.rock[i];
    // A hollow that has been seen is walked through.
    if (k === R.HOLLOW) return 0;
    if (!digs(k) || spare.includes(i)) return Infinity;
    const swings = k === R.EARTH || k === R.STONE ? (k === R.STONE && s.kept.includes("steel") ? 1 : s.left[i]) : 1;
    // A swing nobody hears is still a swing: a tenth keeps the shorter of two silent ways.
    return byWater(s, i) ? swings * 0.1 : s.has[i] === HAS.GEODE ? NUM.bell : k === R.KEG ? NUM.blast : swings;
  };
  const put = (i, c, f) => {
    if (c >= cost[i]) return;
    cost[i] = c;
    from[i] = f;
    const at = Math.floor(c * 10);
    while (rows.length <= at) rows.push([]);
    rows[at].push(i);
  };
  for (let i = 0; i < n; i++) if (s.rock[i] === R.OPEN) { cost[i] = 0; done[i] = 1; }
  for (let i = 0; i < n; i++) if (done[i]) for (const j of sides(i)) if (!done[j]) put(j, price(j), i);
  for (let c = 0; c < rows.length; c++) for (let a = 0; a < rows[c].length; a++) {
    const i = rows[c][a];
    if (done[i]) continue;
    done[i] = 1;
    const k = s.rock[i];
    if (k !== R.EARTH && k !== R.STONE && k !== R.LOOSE && k !== R.HOLLOW) continue;
    for (const j of sides(i)) if (!done[j]) put(j, cost[i] + price(j), i);
  }
  return { cost, from };
}
/** The blocks to break on the way to a cell, the first one first. */
export function way(s, to, map = reach(s)) {
  const out = [];
  if (map.cost[to] === Infinity) return null;
  for (let i = to; i !== -1 && s.rock[i] !== R.OPEN; i = map.from[i]) if (s.rock[i] !== R.HOLLOW) out.unshift(i);
  return out;
}
/**
 * The way that makes the least noise to one of these cells, as `{ to, blocks, heard }`, or null. A cart is ridden where that is
 * less (2026-12-28: the way to a room was priced 13 with a cart beside her that opened it for 1). A loose stone that would end a
 * fight is left where it is: on the room she goes to as long as another way goes there, on any other room if that costs no more
 * than `SPARES` noises (2026-12-28: the quietest way dug it out, and a room whose sign said 5 took 13).
 */
export const SPARES = 3;
export function route(s, cells) {
  const on = settles(s).filter((i) => !cells.includes(i)), own = on.filter((i) => cells.includes(i + W)), quiet = quietest(s, cells, []);
  if (on.length === 0 || quiet === null) return quiet;
  const all = quietest(s, cells, on);
  if (all !== null && (own.length > 0 || all.heard <= quiet.heard + SPARES)) return all;
  for (const spare of own.length === 0 ? [] : [own, ...own.map((i) => [i])]) { const found = quietest(s, cells, spare); if (found !== null) return found; }
  return quiet;
}
/** The loose stones that would each end the fight in the room under them. */
export const settles = (s) => s.rooms.filter((r) => !r.open && !r.gone && (r.kind === "fight" || r.kind === "hard")).flatMap((r) => r.cells.map((i) => i - W).filter((i) => s.rock[i] === R.LOOSE));
function quietest(s, cells, spare) {
  const nearest = (map) => cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)), map = reach(s, spare), to = nearest(map), straight = way(s, to, map);
  // Water that a way lets out on its way hushes the rest of it, so what is heard is counted by digging it.
  const heard = (blocks) => dig(s, blocks, false).events.reduce((n, e) => n + (e.e === "noise" && e.quiet === null ? e.n : 0), 0);
  let best = straight === null ? null : { to, blocks: straight, heard: heard(straight) };
  for (const { from } of s.rails) {
    if (s.rock[from] !== R.CART || map.cost[from] === Infinity || cells.includes(from)) continue;
    const first = way(s, from, map), after = dig(s, first, false).state;
    if (after.end || spare.some((i) => after.rock[i] !== R.LOOSE)) continue;
    const then = reach(after, spare), by = nearest(then), on = way(after, by, then);
    if (on === null) continue;
    const blocks = [...first, ...on], n = heard(blocks);
    if (n < (best?.heard ?? Infinity)) best = { to: by, blocks, heard: n };
  }
  return best;
}
/** Whether she stands still after a swing: her lamp has lit something that is neither ore nor coins. A far glint does not stop her. */
export const stops = (s, events) => events.some((e) => e.e === "shows" && e.lit && s.has[e.at] !== HAS.ORE && s.has[e.at] !== HAS.GOLD);
/**
 * Digs a list of blocks one after another, each until it is gone, and stops where she would stand still to look, where a block
 * is no longer to be reached, or at the end. `stop` false: digs on whatever shows.
 */
export function dig(s, blocks, stop = true) {
  const events = [], keys = [];
  for (const i of blocks) while (!s.end && digs(s.rock[i]) && sides(i).some((j) => s.rock[j] === R.OPEN)) {
    const r = step(s, `d${i}`);
    s = r.state;
    keys.push(`d${i}`);
    events.push(...r.events);
    if (stop && stops(s, r.events)) return { state: s, events, keys, stopped: true };
  }
  return { state: s, events, keys, stopped: false };
}
