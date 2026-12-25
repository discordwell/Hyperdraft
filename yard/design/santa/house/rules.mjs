// Down and up again: all the rules. Plain JSON state, no page, no imports.
export const ROOMS = ["Roof", "Chimney", "Living room", "Hall", "Stairs", "Landing", "Desk"];
export const ROOF = 0, DESK = 6;
export const ENERGY = 3, HAND = 5, WALK_NOISE = 2, BUMP_DAZE = 1;

// kind of target: room (a move), push (a foe and a side), foe, me
export const CARDS = {
  tiptoe:   { name: "Tiptoe", cost: 1, noise: 0, aim: "room", move: 1 },
  run:      { name: "Run", cost: 1, noise: 3, aim: "room", move: 2 },
  hide:     { name: "Hide", cost: 1, noise: 0, aim: "me", coat: 6 },
  shove:    { name: "Shove", cost: 1, noise: 2, aim: "push", push: 1, reach: 1 },
  hush:     { name: "Hush", cost: 1, noise: 0, aim: "me", hush: 3 },
  lull:     { name: "Lullaby", cost: 1, noise: 0, aim: "foe", reach: 1, lull: 1 },
  snowfall: { name: "Fresh snow", cost: 1, noise: 0, aim: "me", power: "snow" },
  drift:    { name: "Drift", cost: 1, noise: 0, aim: "room", move: 1, drift: 1 },
  breath:   { name: "Hold breath", cost: 0, noise: 0, aim: "me", breath: 2 },
  rug:      { name: "Rug", cost: 0, noise: 0, aim: "push", push: 1, reach: 1, soft: 1 },
  charge:   { name: "Charge", cost: 2, noise: 4, aim: "room", move: 3, charge: 1 },
  hoho:     { name: "Ho ho ho", cost: 1, noise: 4, aim: "me", daze: 1 },
  thunder:  { name: "Thunder", cost: 1, noise: 0, aim: "me", power: "thunder" },
  bells:    { name: "Bells", cost: 1, noise: 0, aim: "me", power: "bells" },
  bowl:     { name: "Bowl over", cost: 1, noise: 3, aim: "push", push: 3, reach: 1 },
  snowball: { name: "Snowball", cost: 0, noise: 1, aim: "foe", reach: 2, daze: 1 },
  rebound:  { name: "Rebound", cost: 1, noise: 0, aim: "me", power: "rebound" },
  shoulder: { name: "Shoulder", cost: 1, noise: 2, aim: "room", move: 1, shoulder: 1 },
};

const n = (id, k) => Array(k).fill(id);
export const DECKS = {
  plain:    { name: "Plain", cards: [...n("tiptoe", 3), ...n("run", 2), ...n("hide", 2), ...n("shove", 2), "hush"] },
  snow:     { name: "Snow", cards: [...n("tiptoe", 3), "run", "hide", ...n("snowfall", 2), ...n("drift", 2), "breath", "lull", "rug"] },
  storm:    { name: "Storm", cards: ["tiptoe", ...n("run", 3), "hide", ...n("charge", 2), ...n("hoho", 2), "thunder", ...n("bells", 2)] },
  skittles: { name: "Skittles", cards: [...n("tiptoe", 2), ...n("run", 2), "shove", ...n("bowl", 2), "snowball", "rebound", ...n("shoulder", 2), "hide"] },
};

// kinds: walker (up and down, to the minute), lump (asleep; awake it fills the room), follower, tap (grows until shut off)
const F = {
  walker:   (at, lo, hi, dir) => ({ kind: "walker", at, lo, hi, dir, ears: 3 }),
  lump:     (at, ears) => ({ kind: "lump", at, ears, asleep: 1 }),
  follower: (at, ears) => ({ kind: "follower", at, ears, asleep: 1, pace: 2 }),
  tap:      (at) => ({ kind: "tap", at, size: 1 }),
};
export const HITS = { walker: [9, 13], lump: [11, 16], follower: [7, 10], tap: [0, 0] };
export const FIGHTS = {
  small: { name: "Small house", foes: (r, h) => [F.walker(r(2) ? 5 : 4, 2, 5, r(2) ? 1 : -1), F.follower(3, 4), F.lump(r(2) ? 4 : 2, 4), ...(h ? [F.follower(5, 5)] : [])] },
  wet:   { name: "Wet house", foes: (r, h) => [...(r(2) ? [F.follower(2, 5), F.tap(3), F.lump(4, 4), F.follower(5, 4)] : [F.lump(2, 5), F.tap(3), F.follower(4, 4), F.lump(5, 5)]), ...(h ? [F.walker(6, 3, 6, -1)] : [])] },
  full:  { name: "Full house", foes: (r, h) => [F.walker(5, 2, 5, -1), ...(r(2) ? [F.follower(2, 5), F.tap(3), F.lump(4, 5), F.follower(5, 5)] : [F.lump(2, 5), F.follower(3, 5), F.tap(4), F.lump(5, 5)]), ...(h ? [F.follower(6, 6)] : [])] },
};

function rand(s, k) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % k;
}
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// fight: "small", "wet", "full", with "!" behind it for hard
export function start({ seed = 1, fight = "small", deck = "plain", health = 40 } = {}) {
  const hard = fight.endsWith("!"), id = fight.replace("!", "");
  const s = { seed, fight, deck, hard, rng: (seed * 7919 + 13) | 0, turn: 1, night: hard ? 6 : 7, hp: health, max: health, coat: 0, energy: ENERGY,
    at: ROOF, gave: false, silent: 0, noise: 0, snow: 0, thunder: 0, bells: 0, rebound: 0, foes: [], hand: [], draw: [], discard: [], over: null };
  s.foes = FIGHTS[id].foes((k) => rand(s, k), hard).map((f, i) => {
    const ears = f.ears ? f.ears - (hard && f.asleep ? 1 : 0) : 0;
    return { id: i, dir: 1, asleep: 0, daze: 0, size: 0, lo: 1, hi: DESK, ...f, ears, left: ears, hit: HITS[f.kind][hard ? 1 : 0] };
  });
  const cards = Array.isArray(deck) ? deck : DECKS[deck].cards;
  s.draw = shuffle(s, cards.map((c, u) => ({ u, c })));
  take(s, HAND - 1, []);
  return s;
}

function copy(s) { return { ...s, foes: s.foes.map((f) => ({ ...f })), hand: s.hand.slice(), draw: s.draw.slice(), discard: s.discard.slice() }; }

function take(s, k, ev) {
  for (; k > 0; k--) {
    if (!s.draw.length) { if (!s.discard.length) return; s.draw = shuffle(s, s.discard); s.discard = []; }
    if (s.hand.length >= 9) return;
    const c = s.draw.pop(); s.hand.push(c); ev.push({ t: "draw", u: c.u });
  }
}

export const up = (f) => f.kind !== "tap" && !f.asleep && !f.daze;
const awakeIn = (s, r) => s.foes.some((f) => f.at === r && up(f));
const lumpIn = (s, r) => s.foes.find((f) => f.at === r && f.kind === "lump" && up(f));
const near = (a, b, d = 1) => Math.abs(a - b) <= d;

function hurt(s, k, ev, id, why) {
  const kept = Math.min(s.coat, k); s.coat -= kept; s.hp = Math.max(0, s.hp - (k - kept));
  ev.push({ t: "hit", id, k, kept, why, hp: s.hp });
  if (!s.hp) s.over = "lost";
}

function wake(s, f, ev) {
  if (!f.asleep) return;
  f.asleep = 0; f.left = 0; ev.push({ t: "wake", id: f.id });
  if (s.thunder) { s.energy += s.thunder; take(s, s.thunder, ev); ev.push({ t: "energy", k: s.thunder }); }
}

function loud(s, room, k, ev, mine) {
  if (mine) { k = Math.max(0, k - s.snow); if (!k) return 0; s.noise += k; }
  ev.push({ t: "noise", room, k, mine: !!mine });
  if (mine && s.bells) { s.coat += k * s.bells; ev.push({ t: "coat", k: k * s.bells }); }
  for (const f of s.foes) if (f.asleep && near(f.at, room)) { f.left = Math.max(0, f.left - k); if (!f.left) wake(s, f, ev); }
  return k;
}

/** Whoever is awake where you stand holds on to you: each makes a move away dearer by one. */
export const held = (s) => s.foes.reduce((k, f) => k + (f.at === s.at && up(f) ? 1 : 0), 0);
export const costOf = (s, id) => CARDS[id].cost + (CARDS[id].aim === "room" && !CARDS[id].charge ? held(s) : 0);

/** The rooms a move of `d` can end in: whoever is awake stops you in its room. */
function reach(s, d, through) {
  const out = [];
  for (const dir of [1, -1]) for (let k = 1; k <= d; k++) {
    const r = s.at + dir * k; if (r < ROOF || r > DESK) break;
    out.push(r); if (!through && awakeIn(s, r)) break;
  }
  return out;
}

function go(s, room, noise, ev, c = {}) {
  const dir = Math.sign(room - s.at), from = s.at;
  if (c.charge) for (let r = s.at + dir; ; r += dir) { for (const f of s.foes) if (f.at === r && f.kind !== "tap" && !f.asleep) { f.daze = Math.max(f.daze, 1); ev.push({ t: "daze", id: f.id }); } if (r === room) break; }
  if (c.shoulder) for (const f of s.foes) if (f.at === room && f.kind !== "tap") push(s, f, dir, 1, ev);
  s.at = room; ev.push({ t: "you", from, to: room });
  const l = lumpIn(s, room); if (l) hurt(s, l.hit, ev, l.id, "in");
  if (s.over) return 0;
  const tap = s.foes.find((f) => f.kind === "tap" && f.at === room);
  const made = loud(s, room, noise + (tap ? tap.size : 0), ev, true);
  if (s.gave && s.at === ROOF && !s.over) { s.over = "won"; ev.push({ t: "won" }); }
  return made;
}

function push(s, f, dir, k, ev, soft) {
  const from = f.at; let hit = null;
  if (!soft) wake(s, f, ev);
  for (; k > 0 && hit === null; k--) {
    const r = f.at + dir; if (r < 1 || r > DESK) { hit = -1; break; }
    f.at = r; if (!soft) { const o = s.foes.find((x) => x !== f && x.kind !== "tap" && x.at === r); if (o) hit = o.id; }
  }
  ev.push({ t: "push", id: f.id, from, to: f.at });
  if (soft || hit === null) return;
  if (hit === -1) { f.daze = Math.max(f.daze, 1); ev.push({ t: "bump", id: f.id, wall: 1 }); }
  else {
    const o = s.foes[hit]; wake(s, o, ev); f.daze = o.daze = BUMP_DAZE; ev.push({ t: "bump", id: f.id, other: hit });
  }
  if (s.rebound) { s.energy += s.rebound; ev.push({ t: "energy", k: s.rebound }); take(s, s.rebound, ev); }
}

export function targets(s, id) {
  const c = CARDS[id], out = [];
  if (c.aim === "me") return ["me"];
  if (c.aim === "room") return reach(s, c.move + (c.drift ? s.silent : 0), c.charge).map((r) => "r" + r);
  for (const f of s.foes) {
    if (f.kind === "tap" || !near(f.at, s.at, c.reach) || (c.soft && !f.asleep) || (c.lull && f.asleep)) continue;
    if (c.aim === "foe") { out.push("f" + f.id); continue; }
    for (const d of [1, -1]) if (f.at === s.at || Math.sign(f.at - s.at) === d) { if (c.soft && (f.at + d < 1 || f.at + d > DESK)) continue; out.push("f" + f.id + (d > 0 ? ">" : "<")); }
  }
  return out;
}

export function legal(s) {
  if (s.over) return [];
  const out = [{ key: "end", kind: "end", text: "End turn" }];
  if (s.at === DESK && !s.gave) out.push({ key: "give", kind: "give", text: "Leave the present" });
  if (s.energy > 0) {
    if (s.energy > held(s)) for (const r of reach(s, 1)) out.push({ key: "walk:r" + r, kind: "walk", text: "Walk to " + ROOMS[r] });
    if (s.foes.some((f) => f.kind === "tap" && f.size && f.at === s.at)) out.push({ key: "shut", kind: "shut", text: "Shut the tap" });
  }
  const seen = new Set();
  for (const h of s.hand) {
    const c = CARDS[h.c]; if (costOf(s, h.c) > s.energy) continue;
    for (const t of targets(s, h.c)) out.push({ key: `card:${h.u}:${t}`, kind: "card", text: `${c.name} ${t}`, same: seen.has(h.c + t) || !seen.add(h.c + t) });
  }
  return out;
}

export function step(s0, key) {
  const s = copy(s0), ev = [];
  if (s.over) return { state: s, events: ev };
  if (key === "end") { endTurn(s, ev); return { state: s, events: ev }; }
  if (key === "give") {
    if (s.at !== DESK || s.gave) throw Error("no: " + key);
    s.gave = true; ev.push({ t: "give" }); take(s, 1, ev); return { state: s, events: ev };
  }
  if (key === "shut") {
    const f = s.foes.find((x) => x.kind === "tap" && x.at === s.at && x.size); if (!f || !s.energy) throw Error("no: " + key);
    s.energy--; f.size = 0; ev.push({ t: "shut", id: f.id }); return { state: s, events: ev };
  }
  const [what, a, b] = key.split(":");
  if (what === "walk") { const r = +a.slice(1); const e = 1 + held(s); if (s.energy < e || !reach(s, 1).includes(r)) throw Error("no: " + key); s.energy -= e; go(s, r, WALK_NOISE, ev); return { state: s, events: ev }; }
  const i = s.hand.findIndex((h) => h.u === +a), h = s.hand[i], c = h && CARDS[h.c];
  const e = c && costOf(s, h.c);
  if (!c || e > s.energy || !targets(s, h.c).includes(b)) throw Error("no: " + key);
  s.energy -= e; s.hand.splice(i, 1);
  ev.push({ t: "card", u: h.u, c: h.c });
  let made = 0;
  if (c.aim === "room") made = go(s, +b.slice(1), c.noise, ev, c);
  else if (c.aim === "me") {
    if (c.coat) { s.coat += c.coat; ev.push({ t: "coat", k: c.coat }); }
    if (c.power) { s[c.power]++; ev.push({ t: "power", p: c.power }); }
    if (c.breath && !s.noise) take(s, c.breath, ev);
    if (c.hush) for (const f of s.foes) if (f.asleep && near(f.at, s.at) && f.left < f.ears) { f.left = Math.min(f.ears, f.left + c.hush); ev.push({ t: "hush", id: f.id }); }
    if (c.noise) made = loud(s, s.at, c.noise, ev, true);
    if (c.daze) for (const f of s.foes) if (f.kind !== "tap" && !f.asleep && near(f.at, s.at)) { f.daze = Math.max(f.daze, c.daze); ev.push({ t: "daze", id: f.id }); }
  } else {
    const f = s.foes[+b[1]];
    if (c.lull) { f.asleep = 1; f.left = f.ears; f.daze = 0; ev.push({ t: "sleep", id: f.id }); }
    if (c.push) push(s, f, b[2] === ">" ? 1 : -1, c.push, ev, c.soft);
    if (c.noise) made = loud(s, f.at, c.noise, ev, true);
    if (c.daze) { wake(s, f, ev); f.daze = Math.max(f.daze, c.daze); ev.push({ t: "daze", id: f.id }); }
  }
  if (!made && !c.power) s.silent++;
  if (!c.power) s.discard.push(h);
  return { state: s, events: ev };
}

function endTurn(s, ev) {
  ev.push({ t: "end" });
  const lazy = s.foes.map((f) => f.daze > 0);
  for (const f of s.foes) {
    if (f.kind === "tap") { if (f.size) { f.size++; ev.push({ t: "grow", id: f.id, size: f.size }); } continue; }
    if (f.asleep || lazy[f.id]) continue;
    const from = f.at;
    if (f.kind === "walker") {
      if (f.at <= f.lo) f.dir = 1; else if (f.at >= f.hi) f.dir = -1;
      const o = lumpIn(s, f.at + f.dir); if (o) f.dir = -f.dir; else f.at += f.dir;
      f.next = 0;
    }
    if (f.kind === "follower" && f.at !== s.at) { const d = Math.sign(s.at - f.at); for (let k = 0; k < f.pace && f.at !== s.at; k++) { const r = f.at + d; if (r < 1 || lumpIn(s, r)) break; f.at = r; } }
    if (f.at !== from) ev.push({ t: "step", id: f.id, from, to: f.at });
    if (f.at === s.at) hurt(s, f.hit, ev, f.id, "end");
    if (s.over) return;
  }
  for (const f of s.foes) if (f.kind === "walker" && !f.asleep && !lazy[f.id]) loud(s, f.at, 1, ev, false);
  for (const f of s.foes) if (lazy[f.id]) { f.daze--; if (!f.daze) ev.push({ t: "undaze", id: f.id }); }
  s.coat = 0; s.silent = 0; s.noise = 0;
  s.discard.push(...s.hand); s.hand = [];
  if (s.turn >= s.night) { s.over = "lost"; ev.push({ t: "dawn" }); return; }
  s.turn++; s.energy = ENERGY; ev.push({ t: "turn", turn: s.turn });
  take(s, s.gave ? HAND : HAND - 1, ev);
}

/** What END TURN would do now: the very step, on a copy. */
export const forecast = (s) => step(s, "end");
export const over = (s) => s.over;
