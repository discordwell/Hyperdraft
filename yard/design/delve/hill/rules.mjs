// One hill of Delve!, dug block by block: every rule of the toy, plain data in and plain data out.
//
// There is one thing to do: a swing at a block that touches open ground (`d<cell>`). What falls, runs, blows up, wakes or is
// taken follows from it by itself, and `events` says it in the order it happens. Rooms are walls to break like any other.
//
// A cell is a number, row by row from the top left. "Near" is one shape for everything: two blocks round (`NEAR`).

import { NUM, SHOWN, forgeAt, greatAt } from "./numbers.mjs";
import { hill } from "./ground.mjs";
import { BANDS, FAR, FARTHER, H, HAS, HEAP, NEAR, ORE_IN, R, ROOM_0, ROWS, SHELF, TAKEN, W, round, sides } from "./grid.mjs";

export * from "./grid.mjs";
export { FINDS, KINDS, OPENINGS, kindOf } from "./ground.mjs";
export { NUM, SHOWN, forgeAt, greatAt };

/** `met`: what this player has found before, by name, and in which of their hills last. What was never found comes first. */
export function start({ seed = 1, hard = false, met = {} } = {}) {
  const n = NUM[hard ? "hard" : "regular"], g = hill(seed, met);
  const s = {
    seed, hard, ...g, wet: new Array(W * H).fill(0), seen: new Array(W * H).fill(0),
    health: n.health, most: n.health, ore: 0, gold: 0, level: 0, breath: n.breath, over: 0,
    /** The cell she stands on. */
    at: W + 7,
    ahead: 0, carried: 0, moss: 0, lamp: false, kept: [], swings: 0, short: 0, end: null, /** The layer she fell in. */ fell: null,
  };
  s.rock.forEach((k, i) => { if (k === R.OPEN) light(s, [], i); });
  // What makes the hill's kind is seen from the first look on, however dark the rock round it is: kegs, water, and the stones over the den.
  const den = denOf(s);
  s.rock.forEach((k, i) => { if (k === R.KEG || k === R.SPRING || (k === R.LOOSE && den.cells.some((j) => (j - i) % W === 0 && j > i && j - i <= ROWS * W))) s.seen[i] = 2; });
  return s;
}

const copy = (s) => ({ ...s, rock: s.rock.slice(), left: s.left.slice(), has: s.has.slice(), wet: s.wet.slice(), seen: s.seen.slice(), rooms: s.rooms.map((r) => ({ ...r })), kept: s.kept.slice(), bear: { ...s.bear } });
const roomAt = (s, i) => s.rooms[s.has[i] - ROOM_0];
/** What gives way to a swing. Slate does once the bear is hers. */
const digs = (s, i) => { const k = s.rock[i]; return k === R.EARTH || k === R.STONE || k === R.LOOSE || k === R.KEG || k === R.CART || k === R.ROOM || k === R.HALL || (k === R.SLATE && s.bear.hers && i >= W); };
/** Whether the bear is somewhere in the hill where it can stand in her way. */
const about = (s) => s.bear.up && !s.bear.hers;

/** The open ground she can walk to, as a mask. The bear, once it is up, lets nobody past. */
export function ground(s) {
  const mine = new Uint8Array(s.rock.length);
  if (!about(s)) { for (let i = W; i < s.rock.length; i++) if (s.rock[i] === R.OPEN) mine[i] = 1; return mine; }
  const todo = [s.at];
  mine[s.at] = 1;
  while (todo.length > 0) for (const j of sides(todo.pop())) if (!mine[j] && s.rock[j] === R.OPEN && j !== s.bear.at) { mine[j] = 1; todo.push(j); }
  return mine;
}
const swingable = (s, i, mine = ground(s)) => digs(s, i) && sides(i).some((j) => mine[j]);

/** The blocks she can swing at. */
export function targets(s) {
  if (s.end) return [];
  const out = [], mine = ground(s);
  for (let i = W; i < s.rock.length; i++) if (swingable(s, i, mine)) out.push(i);
  return out;
}
/** Whether she can go for the bear herself: it is up, and her ground touches it. Asleep, it is met by a swing at its den. */
export const canMeet = (s) => { if (s.end || !about(s)) return false; const mine = ground(s); return sides(s.bear.at).some((j) => mine[j]); };
export const legal = (s) => [
  ...targets(s).map((i) => ({ key: `d${i}`, kind: s.rock[i] === R.HALL ? "end" : s.rock[i] === R.ROOM ? "room" : "dig", text: `swing at ${i % W}, ${Math.floor(i / W)}` })),
  ...(canMeet(s) ? [{ key: "b", kind: "bear", text: "go for the bear" }] : []),
];

export function step(before, key) {
  const s = copy(before), ev = [], q = [];
  if (key === "b") {
    if (!canMeet(s)) throw new Error("she can't get at the bear from here");
    s.at = walks(s, s.bear.at, ground(s)).at;
    meets(s, ev);
    return { state: s, events: ev };
  }
  const i = Number(key.slice(1)), mine = ground(s);
  if (s.end || !swingable(s, i, mine)) throw new Error(`${key} is no swing here`);
  if (!sides(i).includes(s.at)) {
    const { at, steps } = walks(s, i, mine);
    s.at = at;
    // Up, it does not wait while she walks. What she was on her way to may be gone by then, or behind it.
    if (about(s)) { comes(s, ev, q, Math.floor(steps / NUM.steps)); if (s.end || !swingable(s, i)) return { state: s, events: ev }; }
  }
  const k = s.rock[i], room = k === R.ROOM ? roomAt(s, i) : null, iron = room?.kind === "vault" && !s.bear.hers;
  // Whoever breaks into the hall is there: that swing is no noise to anybody any more, so the page's number holds to the last.
  if (k === R.HALL) { ev.push({ e: "swing", at: i, k, has: 0 }); lastFight(s, ev); return { state: s, events: ev }; }
  // Iron rings through water and moss.
  const quiet = s.bear.hers ? "hers" : iron ? null : byWater(s, i) ? "water" : s.moss > 0 ? "moss" : null;
  if (quiet === "moss") s.moss--;
  s.swings++;
  ev.push({ e: "swing", at: i, k, has: s.has[i] });
  if (k === R.KEG) bang(s, ev, q, i, quiet);
  else if (room?.kind === "den") {
    // She is in its den: no noise tells it more than that.
    opens(s, ev, q, room, false);
    room.done = true;
    settle(s, ev, q);
    s.at = i;
    if (!s.bear.up) meets(s, ev);
  } else {
    const n = s.has[i] === HAS.GEODE ? NUM.bell : iron ? NUM.iron : 1;
    if (k === R.CART) rolls(s, ev, q, i);
    else if (iron && room.knocks > 1) { room.knocks--; ev.push({ e: "knocks", room: s.rooms.indexOf(room), left: room.knocks }); }
    else if (k === R.ROOM) opens(s, ev, q, room, false);
    else {
      s.left[i] = s.bear.hers || (k === R.STONE && s.kept.includes("steel")) ? 0 : s.left[i] - 1;
      if (s.left[i] <= 0) breaks(s, ev, q, i);
    }
    settle(s, ev, q);
    if (s.rock[i] === R.OPEN) s.at = i; else stepsBack(s, mine);
    noise(s, ev, q, i, n, quiet);
  }
  settle(s, ev, q);
  if (s.rock[i] === R.OPEN && !(about(s) && s.bear.at === i)) s.at = i; else stepsBack(s, mine);
  if (beside(s)) meets(s, ev);
  for (const r of s.rooms) if (r.open && !r.done && !s.end) plays(s, ev, r);
  return { state: s, events: ev };
}

/** The nearest of her ground from which she can swing at a block, and how many steps it is away. */
function walks(s, i, mine) {
  const by = sides(i).filter((j) => mine[j]), seen = new Set([s.at]);
  let row = [s.at];
  for (let steps = 0; row.length > 0; steps++) {
    for (const j of row) if (by.includes(j)) return { at: j, steps };
    const next = [];
    for (const j of row) for (const x of sides(j)) if (mine[x] && !seen.has(x)) { seen.add(x); next.push(x); }
    row = next;
  }
  return { at: by[0], steps: 0 };
}
/** Where a stone has come down on the place she swung from, she stands in the nearest open ground that was hers. */
function stepsBack(s, mine) {
  const seen = new Set([s.at]);
  for (const i of seen) { if (s.rock[i] === R.OPEN) { s.at = i; return; } for (const j of sides(i)) if (mine[j]) seen.add(j); }
}

export const over = (s) => s.end;

/** What a swing brought by its events: the ore of it, and whether nobody who sleeps has heard it. */
export const brings = (events) => ({ ore: events.reduce((n, e) => n + (e.e === "takes" ? e.ore : 0), 0), quiet: !events.some((e) => e.e === "noise" && e.quiet === null) });
export const isGreat = (events) => { const b = brings(events); return b.quiet && b.ore >= greatAt; };

// ---- the end, and what the page says of it all the time ----------------------------------------------------------------

const num = (s) => NUM[s.hard ? "hard" : "regular"];
const levelOf = (s) => s.level + Math.floor(s.ore / forgeAt);
/** What the boss of the hall takes from her at her level, and what the bear does. */
const bossOf = (s) => { const n = num(s); return Math.max(n.least, n.boss - n.bossPer * levelOf(s)); };
const bearOf = (s) => { const n = num(s); return Math.max(n.least, n.bear - n.bearPer * levelOf(s)); };
/** Whether the bear is on its feet. `breath` are the noises it still sleeps through; the first one after that, and `over` counts those, wakes it (2026-12-28, as asked: the number is what is still safe). */
export const risen = (s) => s.bear.up;
/**
 * How the hall would end if she stood in it now, with what she carries. The fight in the hall is this function. Her own bear takes
 * half of it. As long as the bear sleeps nobody has warned the boss, and it takes less from her: `asleep` says how much (2026-12-28).
 */
export function forecast(s) {
  const n = num(s), all = bossOf(s), bear = s.bear.hers ? Math.floor(all / 2) : 0, asleep = s.bear.up ? 0 : Math.min(n.asleep, all - n.least), boss = all - bear - asleep, ahead = s.ahead * n.ahead[BANDS];
  const health = s.health - boss - ahead;
  return { boss, bear, asleep, ahead, health: Math.max(0, health), short: Math.max(0, -health) };
}
/** What the bear takes from her if they meet now: only `hit` of it for each time the hill has hit it. A stone that lies on its den hits it as soon as the den is open. */
const bearCost = (s) => Math.ceil(bearOf(s) * NUM.hit ** (s.bear.hurt + onDen(s)) - 1e-9);
/** How many loose stones come down on the bear when its den is opened: all that lie over it, one on another too. */
export function onDen(s) {
  const den = denOf(s);
  let n = 0;
  if (!den.open) for (let x = 0; x < 3; x++) for (let i = den.cells[x] - W; i >= W && s.rock[i] === R.LOOSE; i -= W) n++;
  return n;
}
const denOf = (s) => s.rooms.find((r) => r.kind === "den");
/**
 * What the page says of the bear if she stays where she is: what it takes from her now, in how many noises it is with her (`null`
 * asleep or hers, `Infinity` if there is no way to her), the cells it goes through, where it `stands` after each of those noises,
 * the ones it only sits through left out, and the cells of its way where a loose stone or a keg `hits` it.
 */
export function bearSign(s) {
  const b = s.bear, cost = bearCost(s), path = [], stands = [], hits = [];
  if (!about(s)) return { cost, comes: null, path, stands, hits };
  const to = trail(s);
  if (to[b.at] === Infinity) return { cost, comes: Infinity, path, stands, hits };
  let wet = byWater(s, b.at), comes = wet && !b.deaf ? Math.max(b.daze, NUM.daze) : b.daze, i = b.at, stride = b.stride;
  for (let j = onward(s, to, i); j !== -1; j = onward(s, to, i)) {
    for (; stride < strides(s, j); stride += NUM.pace) { comes++; if (i !== b.at && stands.at(-1) !== i) stands.push(i); }
    stride -= strides(s, j);
    path.push((i = j));
    const hit = s.rock[i] === R.KEG || (s.rock[i - W] === R.LOOSE && s.rock[i] !== R.OPEN && s.rock[i] !== R.HOLLOW), was = wet;
    wet = byWater(s, i);
    if (hit) hits.push(i);
    if (hit || (wet && !was && to[i] > 0)) { comes += NUM.daze; stride = 0; }
  }
  if (path.length > 0) stands.push(i);
  return { cost, comes, path, stands, hits };
}
/** A loose stone lies on this room: it falls in as soon as somebody opens it, and the fight is over before she comes. */
const under = (s, r) => !r.open && r.cells.some((i) => s.rock[i - W] === R.LOOSE);
/** What a room does to her health now, and what it gives. */
export function sign(s, r) {
  const n = num(s), level = levelOf(s);
  if (r.kind === "den") return { cost: bearCost(s) };
  if (r.kind === "vault") return { ore: NUM.vault, knocks: r.knocks };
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
  } else if (r.kind === "vault") { s.ore += o.ore; ev.push({ e: "vault", ore: o.ore }); }
  else if (r.kind === "bunk") { s.health += o.heals; ev.push({ e: "sleeps", heals: o.heals }); }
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

/** Whether the bear sleeps beside running water: then it hears nothing, whatever she digs. (`bear.deaf` is of one that is up.) */
export const lulled = (s) => !s.bear.up && byWater(s, s.bear.at);

/** `stunned`: the bang that made this noise has hit the bear, so it is no call to it. */
function noise(s, ev, q, i, n, quiet, stunned = false) {
  // Her own bear walks with her: nobody is left who hears, not a keg either that another one or a cart has lit.
  if (s.bear.hers) quiet = "hers";
  ev.push({ e: "noise", at: i, n, quiet });
  if (quiet) return;
  // Who sleeps in the rock hears what is near.
  if (!s.kept.includes("boots")) for (const j of round(i, NEAR)) if (s.has[j] === HAS.SLEEPER) {
    s.left[j] = Math.max(0, s.left[j] - n);
    if (s.left[j] > 0) ev.push({ e: "stirs", at: j, left: s.left[j] });
    else { s.has[j] = 0; s.ahead++; ev.push({ e: "wakes", at: j }); }
  }
  // The bear hears all of it, wherever it is; asleep beside running water it hears nothing.
  if (stunned) return;
  if (lulled(s)) { ev.push({ e: "deaf", at: s.bear.at }); return; }
  const slept = Math.min(s.breath, n), rest = n - slept, rises = !s.bear.up && rest > 0;
  s.breath -= slept;
  s.over += rest;
  ev.push({ e: "hears", breath: s.breath, over: s.over, rises });
  if (rises) wakes(s, ev, q);
  if (s.bear.up) comes(s, ev, q, rest);
}

// ---- the bear ----------------------------------------------------------------------------------------------------------

/** It gets up, and its den stands open. */
function wakes(s, ev, q) {
  const den = denOf(s);
  s.bear.up = true;
  s.breath = 0;
  for (const i of den.cells) s.seen[i] = 2;
  opens(s, ev, q, den, false);
  den.done = true;
  settle(s, ev, q);
}
/** What a cell costs it, in steps through open ground: rock is dug, open ground and a room it runs through. A hollow nobody has seen counts as rock, so that the page's number gives nothing away. */
const strides = (s, i) => { const k = s.rock[i]; return k === R.SLATE || k === R.HALL ? Infinity : k === R.OPEN || k === R.ROOM || (k === R.HOLLOW && s.seen[i] === 2) ? 1 : NUM.pace; };
/** For each cell what it costs from there until it is beside her. */
function trail(s) {
  const to = new Array(s.rock.length).fill(Infinity), rows = Array.from({ length: NUM.pace + 1 }, () => []), n = rows.length;
  to[s.at] = 0;
  for (const j of sides(s.at)) if (strides(s, j) < Infinity) { to[j] = 0; rows[0].push(j); }
  // Costs are 1 and the pace, so that many rows of cells and one more, taken in turn, are all the order there has to be.
  for (let c = 0, idle = 0; idle < n; c++) {
    const row = rows[c % n];
    idle = row.length === 0 ? idle + 1 : 0;
    for (let a = 0; a < row.length; a++) {
      const i = row[a], next = c + strides(s, i);
      if (to[i] !== c) continue;
      for (const j of sides(i)) if (next < to[j] && strides(s, j) < Infinity) { to[j] = next; rows[next % n].push(j); }
    }
    rows[c % n] = [];
  }
  return to;
}
/** The next cell of its way, or -1: it is beside her, or there is no way. */
function onward(s, to, i) {
  if (to[i] === 0 || to[i] === Infinity) return -1;
  let best = -1, least = Infinity;
  for (const j of sides(i)) { const c = strides(s, j) + to[j]; if (c < least) { least = c; best = j; } }
  return best;
}
/** The hill as it would be if the next noise woke the bear and she stayed where she is. `bearSign` of that says how soon it would be with her, while it still sleeps. */
export function woken(s) {
  const t = copy(s), ev = [], q = [];
  if (t.bear.up) return t;
  wakes(t, ev, q);
  comes(t, ev, q, 1);
  return t;
}
/** So many noises bring it nearer: one block of rock each, or `pace` of open ground. */
function comes(s, ev, q, n) {
  const b = s.bear;
  for (; n > 0 && about(s) && !s.end; n--) {
    listens(s, ev);
    if (b.daze > 0) { b.daze--; continue; }
    b.stride += NUM.pace;
    const hurt = b.hurt;
    while (!beside(s)) {
      const to = onward(s, trail(s), b.at);
      if (to === -1 || strides(s, to) > b.stride) break;
      b.stride -= strides(s, to);
      goes(s, ev, q, to);
      if (!beside(s) && listens(s, ev) || b.hurt > hurt) { b.stride = 0; break; }
    }
    if (beside(s)) { b.stride = 0; meets(s, ev); }
  }
}
/** Where it comes beside running water it has lost her, and sits as long as after a blow before it goes on. */
function listens(s, ev) {
  const b = s.bear, was = b.deaf;
  b.deaf = byWater(s, b.at);
  if (!b.deaf || was) return false;
  b.daze = Math.max(b.daze, NUM.daze);
  ev.push({ e: "deaf", at: b.at });
  return true;
}
/** One cell further, through whatever is there; what was there is broken. */
function goes(s, ev, q, to) {
  const k = s.rock[to], from = s.bear.at;
  ev.push({ e: "comes", from, to, digs: k !== R.OPEN && k !== R.HOLLOW && k !== R.ROOM });
  s.bear.at = to;
  if (k === R.ROOM) {
    const r = roomAt(s, to);
    ev.push({ e: "tramples", room: s.rooms.indexOf(r), kind: r.kind });
    for (const i of r.cells) s.seen[i] = 2;
    opens(s, ev, q, r, true);
    r.done = true;
  } else if (k === R.KEG) bang(s, ev, q, to, byWater(s, to) ? "water" : null);
  else if (k !== R.OPEN && k !== R.HOLLOW) breaks(s, ev, q, to, "bear");
  else gone(s, ev, to, "bear");
  s.seen[to] = 2;
  settle(s, ev, q);
}
/** Whether it stands at her side. */
const beside = (s) => !s.end && about(s) && (s.bear.at === s.at || sides(s.bear.at).includes(s.at));
/** Whether something that hits this cell hits the bear: it fills a room it is in. */
const onBear = (s, i) => !s.bear.hers && (i === s.bear.at || s.rooms.some((r) => r.open && r.cells.includes(i) && r.cells.includes(s.bear.at)));
/** The hill has hit it: a third weaker, and it sits for a while. */
function struck(s, ev, by) {
  s.bear.hurt++;
  s.bear.daze = NUM.daze;
  ev.push({ e: "struck", by, hurt: s.bear.hurt });
}
/** They fight, there and then. Beaten, it is hers. */
function meets(s, ev) {
  const cost = bearCost(s);
  ev.push({ e: "meets", at: s.bear.at, cost });
  s.health -= cost;
  if (s.health <= 0) { s.short = -s.health; s.health = 0; s.end = "lost"; s.fell = layerAt(s.at); ev.push({ e: "over", won: false, where: "bear" }); return; }
  Object.assign(s.bear, { up: true, hers: true, daze: 0, stride: 0 });
  ev.push({ e: "hers" });
}
/** The layer of a cell; a shelf counts to the layer over it. */
export const layerAt = (i) => Math.min(BANDS - 1, Math.floor((Math.floor(i / W) - 1) / (ROWS + SHELF)));
/** The lowest layer she can dig in: `BANDS` once only the hall is under her. An open room leads into the layer under it. */
export function deep(s, mine = ground(s)) {
  let low = W;
  for (let i = mine.length - 1; i >= W; i--) if (mine[i]) { low = i; break; }
  const y = Math.floor(low / W) - 1, b = Math.floor(y / (ROWS + SHELF));
  return y % (ROWS + SHELF) >= ROWS ? b + 1 : b;
}

// ---- what a broken block sets off ---------------------------------------------------------------------------------------

/** A block is gone: what was in it is hers. `q` are the cells that have just opened, whose surroundings are still to be seen to. */
function breaks(s, ev, q, i, how = "swing") {
  ev.push({ e: "breaks", at: i, k: s.rock[i], has: s.has[i], how });
  s.rock[i] = R.HOLLOW;
  s.left[i] = s.has[i] === HAS.SLEEPER ? s.left[i] : 0;
  q.push(i);
  if (how === "bear") s.has[i] = 0; else take(s, ev, i);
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
  if (what === "wool") { if (!s.bear.up) s.breath += NUM.wool; else if (about(s)) s.bear.daze += NUM.wool; }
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
    else if (k === R.ROOM && roomAt(s, j).kind === "den") wakes(s, ev, q);
    else if (k === R.ROOM) opens(s, ev, q, roomAt(s, j), true);
    else if (k === R.SPRING) bursts(s, ev, q, j);
    else {
      gone(s, ev, j, "bang");
      if (k !== R.OPEN && k !== R.HOLLOW) breaks(s, ev, q, j, "bang");
      else take(s, ev, j);
    }
  }
  const hit = s.bear.up && cells.some((j) => onBear(s, j));
  if (hit) struck(s, ev, "bang");
  noise(s, ev, q, i, NUM.blast, quiet, hit);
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
    if (s.bear.up && onBear(s, j)) { struck(s, ev, "cart"); break; }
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
    if (onBear(s, to)) { bits = true; struck(s, ev, "stone"); break; }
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
  if (h === HAS.ORE || h === HAS.GEODE || h === HAS.HEAP || h === HAS.SEAM) return "blue";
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
  const n = s.rock.length, cost = new Array(n).fill(Infinity), from = new Array(n).fill(-1), rows = [[]], done = new Uint8Array(n), mine = ground(s);
  const price = (i) => {
    const k = s.rock[i];
    // A hollow that has been seen is walked through; the bear is not.
    if (k === R.HOLLOW || k === R.OPEN) return about(s) && i === s.bear.at ? Infinity : 0;
    if (!digs(s, i) || spare.includes(i)) return Infinity;
    if (s.bear.hers) return 0.1;
    if (k === R.ROOM && roomAt(s, i).kind === "vault") return roomAt(s, i).knocks * NUM.iron;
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
  for (let i = 0; i < n; i++) if (mine[i]) { cost[i] = 0; done[i] = 1; }
  for (let i = 0; i < n; i++) if (done[i]) for (const j of sides(i)) if (!done[j]) put(j, price(j), i);
  for (let c = 0; c < rows.length; c++) for (let a = 0; a < rows[c].length; a++) {
    const i = rows[c][a];
    if (done[i]) continue;
    done[i] = 1;
    const k = s.rock[i];
    if (k === R.KEG || k === R.CART || k === R.ROOM || k === R.HALL) continue;
    for (const j of sides(i)) if (!done[j]) put(j, cost[i] + price(j), i);
  }
  return { cost, from };
}
/** The blocks to break on the way to a cell, the first one first. */
export function way(s, to, map = reach(s)) {
  const out = [];
  if (map.cost[to] === Infinity) return null;
  for (let i = to; i !== -1; i = map.from[i]) if (s.rock[i] !== R.HOLLOW && s.rock[i] !== R.OPEN) out.unshift(i);
  return out;
}
/**
 * The way that makes the least noise to one of these cells, as `{ to, blocks, heard }`, or null. A cart is ridden where that is
 * less (2026-12-28: the way to a room was priced 13 with a cart beside her that opened it for 1). A loose stone that would end a
 * fight is left where it is: on the room she goes to as long as another way goes there, on any other room if that costs no more
 * than `SPARES` noises (2026-12-28: the quietest way dug it out, and a room whose sign said 5 took 13). What she stands beside she
 * digs from there, whatever it costs (2026-12-28: a press on the door under her feet sent her three layers up to a cart).
 */
export const SPARES = 3;
export function route(s, cells) {
  const near = cells.find((i) => sides(i).includes(s.at) && swingable(s, i));
  if (near !== undefined) return { to: near, blocks: [near], heard: heardOf(dig(s, [near], false).events) };
  const on = settles(s).filter((i) => !cells.includes(i)), own = on.filter((i) => cells.includes(i + W)), quiet = quietest(s, cells, []);
  if (on.length === 0 || quiet === null) return quiet;
  const all = quietest(s, cells, on);
  if (all !== null && (own.length > 0 || all.heard <= quiet.heard + SPARES)) return all;
  for (const spare of own.length === 0 ? [] : [own, ...own.map((i) => [i])]) { const found = quietest(s, cells, spare); if (found !== null) return found; }
  return quiet;
}
/** The loose stones that would each end the fight in the room under them. */
export const settles = (s) => s.rooms.filter((r) => !r.open && !r.gone && (r.kind === "fight" || r.kind === "hard")).flatMap((r) => r.cells.map((i) => i - W).filter((i) => s.rock[i] === R.LOOSE));
const heardOf = (events) => events.reduce((n, e) => n + (e.e === "noise" && e.quiet === null ? e.n : 0), 0);
function quietest(s, cells, spare) {
  const nearest = (map) => cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)), map = reach(s, spare), to = nearest(map), straight = way(s, to, map);
  // Water that a way lets out on its way hushes the rest of it, so what is heard is counted by digging it. A way she falls on is the last one to take.
  const dug = (blocks) => { const r = dig(s, blocks, false); return { heard: heardOf(r.events), lost: r.state.end === "lost", met: r.events.some((e) => e.e === "meets") }; };
  let best = straight === null ? null : { to, blocks: straight, ...dug(straight) };
  for (const { from } of s.rails) {
    if (s.rock[from] !== R.CART || map.cost[from] === Infinity || cells.includes(from)) continue;
    const first = way(s, from, map), after = dig(s, first, false).state;
    if (after.end || spare.some((i) => after.rock[i] !== R.LOOSE)) continue;
    const then = reach(after, spare), by = nearest(then), on = way(after, by, then);
    if (on === null) continue;
    const blocks = [...first, ...on], ride = { to: by, blocks, ...dug(blocks) };
    // Where the bear meets her on it, less is heard only because it ends there, or because the bear is hers from then on.
    if (!ride.met && (best === null || (ride.lost === best.lost ? ride.heard < best.heard : best.lost))) best = ride;
  }
  return best;
}
/** Whether she stands still after a swing: her lamp has lit something that is neither ore nor coins, or the bear is hers. A far glint does not stop her. */
export const stops = (s, events) => events.some((e) => e.e === "hers" || (e.e === "shows" && e.lit && s.has[e.at] !== HAS.ORE && s.has[e.at] !== HAS.GOLD && s.has[e.at] !== HAS.SEAM));
/**
 * Digs a list of blocks one after another, each until it is gone, and stops where she would stand still to look, where a block
 * is no longer to be reached, or at the end. `stop` false: digs on whatever shows.
 */
export function dig(s, blocks, stop = true) {
  const events = [], keys = [];
  for (const i of blocks) while (i === "b" ? canMeet(s) : !s.end && swingable(s, i)) {
    const key = i === "b" ? "b" : `d${i}`, r = step(s, key);
    s = r.state;
    keys.push(key);
    events.push(...r.events);
    if (stop && stops(s, r.events)) return { state: s, events, keys, stopped: true };
  }
  return { state: s, events, keys, stopped: false };
}
