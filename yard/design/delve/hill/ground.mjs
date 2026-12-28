// Lays out a hill: its rock, what lies in it, and its rooms. The same seed and the same finds give the same hill.

import { BANDS, H, HALL_Y, HAS, NEAR, R, ROOM_0, ROWS, SHELF, W, bandAt, round, shelfAt, sides } from "./grid.mjs";
import { NUM, SHOWN } from "./numbers.mjs";

export function dice(seed) {
  let a = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ (seed >>> 13)) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** A whole number from `a` to `b`, both of them possible. */
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = (all) => all[Math.floor(next() * all.length)];
  const mix = (all) => { const out = all.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  return { next, int, pick, mix };
}

/** Everything that can be found, by the name a page keeps it under. */
export const FINDS = ["geode", "loose", "water", "keg", "sleeper", "gallery", "rail", "anvil", "chest", "lamp", "moss"];
/** Which finds do something to each other when they lie in one layer. */
const PAIRS = { water: ["keg", "geode", "sleeper"], keg: ["water", "loose", "rail", "moss"], sleeper: ["loose", "moss", "water"], gallery: ["loose", "keg"], rail: ["keg", "sleeper"], geode: ["water", "moss"], moss: ["geode", "keg"], loose: ["sleeper", "gallery", "keg"] };
const KEEPSAKES = ["steel", "boots", "wool", "bread"];

/**
 * Every hill has a kind, and shows it from the first look on: kegs and stones over the bear, water, or what is worth something lying
 * deep under it (2026-12-28, as asked: which way is right hangs on the hill). `powder` is a hill to hunt in: a keg hangs over the den;
 * `wet` one to be quiet in: a spring lies over the den, and once it runs down beside the bear, that hears nothing any more;
 * `deep` one to run in. `den` is the shelf the bear sleeps in, `vault` those the strongroom may be in, `veins` the veins of ore in each
 * layer, at least and at most.
 */
export const KINDS = {
  powder: { den: 3, vault: [1, 2, 4], veins: [[1, 2], [1, 2], [1, 1], [1, 2], [2, 3]] },
  wet: { den: 2, vault: [1, 3, 4], veins: [[1, 1], [1, 1], [1, 1], [1, 1], [0, 1]] },
  deep: { den: 1, vault: [3, 4], veins: [[2, 2], [2, 3], [2, 3], [4, 4], [4, 4]] },
};
/** The next hill is of another kind. */
export const kindOf = (seed) => ["powder", "wet", "deep"][seed % 3];
/** Two hills were chosen block for block, the first one anybody opens and the one the page shows its great dig in: they lie as they lay before hills had kinds, and have none. */
const CHOSEN = [1, SHOWN.seed];

/** The rooms of the five shelves. The first and the third hold nothing but fights, so every way through the hill has its fights. */
const SHELVES = (d) => [
  d.pick([["fight", "fight"], ["fight", "hard"]]),
  d.pick([["fight", "ask"], ["fight", "hard", "ask"], ["fight", "stall"], ["hard", "stall", "ask"]]),
  d.pick([["fight", "hard"], ["fight", "fight", "hard"]]),
  d.pick([["fight", "bunk"], ["hard", "bunk", "stall"], ["fight", "ask", "bunk"], ["fight", "stall"]]),
  d.pick([["fight", "hard"], ["fight", "hard", "stall"], ["fight", "bunk"]]),
];

/** The rooms of a hill that has a kind, with a question or a bed beside every fight that can have one. */
const CALM = (d) => [
  ["fight", "fight"],
  d.pick([["fight", "ask"], ["fight", "ask", "stall"]]),
  d.pick([["fight", "hard"], ["fight", "fight", "hard"]]),
  d.pick([["fight", "bunk"], ["fight", "ask", "bunk"]]),
  d.pick([["fight", "bunk"], ["fight", "hard", "bunk"]]),
];

export function hill(seed, met = {}) {
  const d = dice(seed), kind = kindOf(seed), lean = CHOSEN.includes(seed) ? null : KINDS[kind];
  const g = { rock: new Array(W * H).fill(R.SLATE), left: new Array(W * H).fill(0), has: new Array(W * H).fill(0), rooms: [], rails: [], chests: d.mix(KEEPSAKES) };
  g.kind = lean === null ? null : kind;
  (lean === null ? SHELVES : CALM)(d).forEach((kinds, b) => rooms(d, g, b, d.mix(kinds)));
  const plan = share(d, met), deep = dice(seed * 31 + 17);
  if (lean !== null) { leans(d, plan, kind); under(deep, g, lean); }
  for (let b = 0; b < BANDS; b++) for (let t = 0; ; t++) {
    // A layer that came out wrong is laid again. The dice go on, so the next try is another one.
    if (t > 400) throw new Error(`layer ${b} of hill ${seed} cannot be laid`);
    const tried = layer(d, g, b, plan[b], OPENING[seed % OPENING.length], lean);
    if (tried === null) continue;
    Object.assign(g, tried);
    break;
  }
  for (let i = HALL_Y * W; i < W * H; i++) g.rock[i] = R.HALL;
  if (lean === null) under(deep, g, { den: null, vault: null });
  seams(deep, g);
  return g;
}

/** What a kind puts into the layers in place of what the dice gave them. */
function leans(d, plan, kind) {
  const strip = (...what) => { for (const mine of plan) for (const f of what) while (mine.includes(f)) mine.splice(mine.indexOf(f), 1); }, put = (b, f) => { if (!plan[b].includes(f)) plan[b].push(f); };
  if (kind === "powder") {
    strip("water", "keg", "rail");
    put(3, "keg");
    put(d.int(1, 2), "keg");
    if (d.next() < 0.2) put(3, "loose");
    put(d.int(1, 2), "loose");
  } else if (kind === "wet") {
    strip("water", "keg", "moss");
    // One spring over the den, and the keg beside another one, where its bang does not reach the bear.
    const other = d.pick([1, 3]);
    for (const b of [0, KINDS.wet.den, other]) put(b, "water");
    put(other, "keg");
    put(d.int(1, 2), "moss");
  } else {
    strip("water", "keg");
    for (const b of [3, 4]) { put(b, "keg"); put(b, "geode"); }
    put(3, "anvil");
  }
}

/** The bear's den and the strongroom, in the slate beside the rooms. Without a kind they are laid when all else lies, so that nothing else moves for them. */
function under(d, g, lean) {
  const open = (b, x) => { for (let dy = 0; dy < SHELF; dy++) for (let k = -1; k <= 3; k++) if (x + k >= 0 && x + k < W && g.rock[(shelfAt(b) + dy) * W + x + k] !== R.SLATE) return false; return true; };
  /** Nothing over it or under it that would drown it or fall on it before anybody has done a thing. */
  const calm = (b, x) => [-1, 0, 1, 2, 3].every((k) => { const c = Math.min(W - 1, Math.max(0, x + k)); return g.rock[(shelfAt(b) - 1) * W + c] !== R.SPRING && g.rock[(shelfAt(b) + SHELF) * W + c] !== R.SPRING; });
  const room = (kind, shelves, more = {}) => {
    for (const b of d.mix(shelves)) {
      const spots = []; for (let x = 0; x <= W - 3; x++) if (open(b, x) && calm(b, x)) spots.push(x);
      if (spots.length === 0) continue;
      const x = d.pick(spots), y = shelfAt(b), cells = [];
      for (let dy = 0; dy < SHELF; dy++) for (let dx = 0; dx < 3; dx++) cells.push((y + dy) * W + x + dx);
      for (const i of cells) { g.rock[i] = R.ROOM; g.has[i] = ROOM_0 + g.rooms.length; }
      g.rooms.push({ x, y, band: b, kind, cells, open: false, done: false, gone: false, ...more });
      return g.rooms.at(-1);
    }
    return null;
  };
  // Where no shelf has a gap wide enough, it has turned somebody out of a room.
  const at = lean.den ?? 2, den = room("den", lean.den === null ? [1, 2, 3] : [lean.den]) ?? Object.assign(d.pick(g.rooms.filter((r) => r.band === at)), { kind: "den" });
  g.bear = { at: den.y * W + den.x + 1, up: false, hers: false, hurt: 0, daze: 0, stride: 0 };
  room("vault", (lean.vault ?? [1, 2, 3, 4]).filter((b) => b !== den.band), { knocks: NUM.knocks });
}

/** Thick seams in the slate that only the bear gets out: beside a room, where her lamp falls on them as she goes by. */
function seams(d, g) {
  for (const b of d.mix([0, 1, 2, 3, 4]).slice(0, NUM.seams)) {
    const near = []; for (const r of g.rooms) if (r.band === b) for (let dy = 0; dy < SHELF; dy++) for (const dx of [-2, -1, 3, 4]) { const x = r.x + dx, i = (r.y + dy) * W + x; if (x >= 0 && x < W && g.rock[i] === R.SLATE) near.push(i); }
    const first = near.length > 0 ? d.pick(near) : undefined;
    if (first === undefined) continue;
    const more = sides(first).filter((i) => g.rock[i] === R.SLATE && Math.floor(i / W) >= shelfAt(b) && Math.floor(i / W) < shelfAt(b) + SHELF);
    for (const i of [first, ...d.mix(more).slice(0, NUM.thick - 1)]) g.has[i] = HAS.SEAM;
  }
}

function rooms(d, g, b, kinds) {
  const y = shelfAt(b), n = kinds.length, part = W / n;
  kinds.forEach((kind, k) => {
    const lo = Math.ceil(part * k + (k === 0 ? 1 : 0.5)), hi = Math.floor(part * (k + 1) - 3 - (k === n - 1 ? 1 : 0.5)), x = d.int(lo, Math.max(lo, hi));
    const cells = [];
    for (let dy = 0; dy < SHELF; dy++) for (let dx = 0; dx < 3; dx++) cells.push((y + dy) * W + x + dx);
    for (const i of cells) { g.rock[i] = R.ROOM; g.has[i] = ROOM_0 + g.rooms.length; }
    g.rooms.push({ x, y, band: b, kind, cells, open: false, done: false, gone: false, ...(kind === "ask" ? { asks: d.pick(["chest", "moss", "ore", "coins"]) } : {}) });
  });
}

/** Which finds lie in which layer: what was never found first, then what was found longest ago; and those together that act on each other. */
function share(d, met) {
  const order = d.mix(FINDS).sort((a, b) => (met[a] ?? -1) - (met[b] ?? -1)), rest = [...order.slice(0, 9)], out = [];
  for (let b = 0; b < BANDS; b++) {
    const first = rest.shift(), mine = first === undefined ? [] : [first];
    if (b > 0 && mine.length > 0) {
      const with_ = rest.find((f) => (PAIRS[first] ?? []).includes(f)), next = with_ ?? rest[0];
      if (next !== undefined) { mine.push(next); rest.splice(rest.indexOf(next), 1); }
    }
    // A loose stone is a thing of the rock as much as a find: most layers have one.
    if (!mine.includes("loose") && d.next() < 0.6) mine.push("loose");
    out.push(mine);
  }
  // In every other hill or so the water lies in the keg's layer: what nobody hears is there to be found, not to be counted on.
  const keg = out.findIndex((mine) => mine.includes("keg")), water = out.findIndex((mine) => mine.includes("water"));
  if (keg > 0 && water !== keg && d.next() < 0.6) { if (water >= 0) out[water].splice(out[water].indexOf("water"), 1); out[keg].push("water"); }
  // A lamp is worth something only while there is much left to see.
  const late = out.findIndex((mine, b) => b > 2 && mine.includes("lamp"));
  if (late > 0) {
    const early = out[d.int(0, 2)], other = early.findIndex((f) => f !== "keg" && f !== "water");
    out[late].splice(out[late].indexOf("lamp"), 1, ...early.splice(other, other < 0 ? 0 : 1));
    early.push("lamp");
  }
  // Two geodes to a hill at least, so that somebody who has met everything still has something loud to deal with.
  if (!out[3].includes("geode")) out[3].push("geode");
  return out;
}

/** The vein beside her hollow, as x and y in the first layer: two of it glint before she has swung once, on another side in another hill. */
const OPENING = [
  { earth: [10, 1], stone: [11, 2], beside: [10, 0] },
  { earth: [4, 0], stone: [3, 1], beside: [4, 1] },
  { earth: [5, 2], stone: [4, 3], beside: [6, 2] },
  { earth: [10, 2], stone: [9, 2], beside: [8, 2] },
];

export const OPENINGS = OPENING.length;

function layer(d, was, b, finds, vein, lean) {
  const g = { rock: was.rock.slice(), left: was.left.slice(), has: was.has.slice(), rails: was.rails.slice() };
  const y0 = bandAt(b), at = (x, y) => (y0 + y) * W + x, taken = new Set();
  const cells = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < W; x++) cells.push(at(x, y));
  const set = (i, rock, has = 0) => { g.rock[i] = rock; g.has[i] = has; g.left[i] = rock === R.EARTH ? 1 : rock === R.STONE ? 2 : rock === R.LOOSE ? 1 : 0; };
  const free = (list) => list.every((i) => i !== null && !taken.has(i));
  const cell = (x, y) => (x < 0 || x >= W || y < 0 || y >= ROWS ? null : at(x, y));
  const hold = (list) => { for (const i of list) if (i !== null) taken.add(i); };
  const under = was.rooms.filter((r) => r.band === b - 1), below = was.rooms.filter((r) => r.band === b);
  const underRoom = (x) => under.some((r) => x >= r.x - 1 && x <= r.x + 3);

  // The rock: earth, with stone in it in lumps, more of it further down.
  const lumps = Array.from({ length: 5 + b }, () => ({ x: d.int(0, W - 1), y: d.int(0, ROWS - 1), w: 1.3 + d.next() * 1.9, h: 0.8 + d.next() * 0.8 }));
  for (const i of cells) {
    const x = i % W, y = Math.floor(i / W) - y0;
    set(i, lumps.some((l) => ((x - l.x) / l.w) ** 2 + ((y - l.y) / l.h) ** 2 < 1) || d.next() < 0.06 ? R.STONE : R.EARTH);
  }
  // Slate in ledges, which no pick opens.
  for (let n = d.int(1, 2) + (b > 1 ? 1 : 0); n > 0; n--) {
    const y = d.int(1, 3), x = d.int(0, W - 3), long = d.int(2, 4);
    for (let k = 0; k < long && x + k < W; k++) set(at(x + k, y), R.SLATE);
  }

  if (b === 0) {
    // Her hollow under the grass; a block below it that cracks before it breaks; a vein beside it that glints.
    for (const x of [6, 7, 8]) { set(at(x, 0), R.OPEN); hold([at(x, 0)]); }
    set(at(7, 1), R.STONE);
    set(at(6, 1), R.EARTH);
    set(at(5, 0), R.EARTH);
    set(at(...vein.earth), R.EARTH, HAS.ORE);
    set(at(...vein.stone), R.STONE, HAS.ORE);
    set(at(...vein.beside), R.EARTH);
    hold([[7, 1], [6, 1], [8, 1], [5, 0], [5, 1], [9, 0], [9, 1], vein.earth, vein.stone, vein.beside].map(([x, y]) => at(x, y)));
    if (g.rock[at(8, 1)] === R.SLATE) set(at(8, 1), R.EARTH);
  }

  for (const f of finds.slice().sort((a, c) => ORDER.indexOf(a) - ORDER.indexOf(c))) if (!LAY[f]({ d, g, b, at, set, free, cell, hold, underRoom, below, cells, taken, finds, lean })) return null;

  // Ore in veins of two to four, and a little gold. In a hill to be quiet in a vein lies along the water, where nobody hears a pick (2026-12-28, as asked).
  const shore = lean === KINDS.wet ? along(g, cells) : [], first = (all) => { const wet = all.filter((i) => shore.includes(i)); return d.pick(wet.length > 0 ? wet : all); };
  for (let n = lean !== null ? d.int(...lean.veins[b]) : b === 0 ? 1 : d.int(2, 3); n > 0; n--) {
    const from = first(cells.filter((i) => !taken.has(i) && g.rock[i] !== R.SLATE));
    if (from === undefined) break;
    let i = from;
    for (let k = d.int(2, 4); k > 0 && i !== undefined; k--) {
      g.has[i] = HAS.ORE;
      taken.add(i);
      const x = i % W;
      i = first([i - W, i + W, i - 1, i + 1, i - W - 1, i - W + 1, i + W - 1, i + W + 1].filter((j) => cells.includes(j) && Math.abs((j % W) - x) <= 1 && !taken.has(j) && g.rock[j] !== R.SLATE));
    }
  }
  for (let n = d.int(1, 2); n > 0; n--) {
    const i = d.pick(cells.filter((j) => !taken.has(j) && g.rock[j] !== R.SLATE));
    if (i !== undefined) { g.has[i] = HAS.GOLD; taken.add(i); }
  }
  return sound(g, cells, y0) ? g : null;
}

/** The blocks of a layer beside its water, and on it, as far as it will run once it is let out and the block under it is dug. */
function along(g, cells) {
  const out = new Set();
  for (const spring of cells.filter((i) => g.rock[i] === R.SPRING)) for (let i = spring; i === spring || (cells.includes(i) && ([R.EARTH, R.HOLLOW].includes(g.rock[i]) || (i === spring + W && g.rock[i] === R.STONE))); i += W)
    for (let dy = -W; dy <= W; dy += W) for (const dx of [-1, 0, 1]) if (cells.includes(i + dy + dx) && Math.abs(((i + dx + W) % W) - (i % W)) <= 1) out.add(i + dy + dx);
  return [...out];
}

/** Nothing moves before she does, and every block that is no slate can be reached from every other. */
function sound(g, cells, y0) {
  const open = (i) => g.rock[i] === R.HOLLOW || g.rock[i] === R.OPEN;
  for (const i of cells) {
    if (g.rock[i] === R.LOOSE && open(i + W)) return false;
    if (g.rock[i] === R.SPRING && (sides(i).some(open) || g.rock[i - W] === R.ROOM)) return false;
  }
  const solid = cells.filter((i) => g.rock[i] !== R.SLATE), seen = new Set([solid[0]]), todo = [solid[0]];
  while (todo.length > 0) for (const j of sides(todo.pop())) if (!seen.has(j) && Math.floor(j / W) >= y0 && Math.floor(j / W) < y0 + ROWS && g.rock[j] !== R.SLATE && g.rock[j] !== R.KEG && g.rock[j] !== R.CART) { seen.add(j); todo.push(j); }
  // A keg and a cart are where a way ends, so they only have to be touched.
  return solid.every((i) => seen.has(i) || ((g.rock[i] === R.KEG || g.rock[i] === R.CART) && sides(i).some((j) => seen.has(j))));
}

/** The large ones first, then what is laid beside them. */
const ORDER = ["rail", "gallery", "sleeper", "water", "keg", "loose", "geode", "chest", "lamp", "anvil", "moss"];

const single = (has, rock, rows) => ({ d, g, set, at, hold, taken, underRoom }) => {
  for (let t = 0; t < 60; t++) {
    const x = d.int(0, W - 1), y = d.int(...rows), i = at(x, y);
    if (taken.has(i) || (y === 0 && underRoom(x))) continue;
    set(i, rock, has);
    if (has === HAS.GEODE) g.left[i] = 1;
    hold([i]);
    return true;
  }
  return false;
};

/** So many noises near him wake who sleeps in the rock. */
export const NOISES = 3;

const LAY = {
  /** Where there is a keg, within its reach. */
  geode(o) {
    const { d, g, set, cells, taken, hold } = o, keg = cells.find((i) => g.rock[i] === R.KEG);
    const near = keg === undefined ? [] : round(keg, NEAR).filter((i) => cells.includes(i) && !taken.has(i));
    if (near.length === 0) return single(HAS.GEODE, R.STONE, [1, 4])(o);
    const i = d.pick(near);
    set(i, R.STONE, HAS.GEODE);
    g.left[i] = 1;
    hold([i]);
    return true;
  },
  chest: single(HAS.CHEST, R.STONE, [2, 4]),
  lamp: single(HAS.LAMP, R.EARTH, [1, 3]),
  anvil: single(HAS.ANVIL, R.STONE, [2, 4]),
  moss: single(HAS.MOSS, R.EARTH, [0, 2]),

  /** A hollow of two: he lies in one, and what he lies on is in the other. */
  sleeper({ d, g, set, at, free, cell, hold }) {
    for (let t = 0; t < 60; t++) {
      const x = d.int(0, W - 2), y = d.int(2, 4), a = at(x, y), c = at(x + 1, y), round_ = [cell(x - 1, y), cell(x + 2, y), cell(x, y - 1), cell(x + 1, y - 1)];
      if (!free([a, c]) || !round_.every((i) => i === null || free([i]))) continue;
      const left = d.next() < 0.5;
      set(a, R.HOLLOW, left ? HAS.SLEEPER : HAS.HEAP);
      set(c, R.HOLLOW, left ? HAS.HEAP : HAS.SLEEPER);
      g.left[left ? a : c] = NOISES;
      hold([a, c, ...round_]);
      return true;
    }
    return false;
  },

  gallery({ d, set, at, free, cell, hold }) {
    for (let t = 0; t < 60; t++) {
      const long = d.int(4, 6), x = d.int(1, W - 1 - long), y = d.int(1, 3), mine = [];
      for (let k = 0; k < long; k++) mine.push(at(x + k, y));
      const over_ = mine.map((i) => i - W).filter((i) => cell(i % W, y - 1) !== null);
      if (!free(mine) || !free(over_)) continue;
      const who = d.int(1, long - 2);
      mine.forEach((i, k) => set(i, R.HOLLOW, k === who ? HAS.MINER : 0));
      hold([...mine, ...over_, cell(x - 1, y), cell(x + long, y)]);
      return true;
    }
    return false;
  },

  rail({ d, g, set, at, free, hold }) {
    for (let t = 0; t < 60; t++) {
      const long = d.int(6, 9), x = d.int(0, W - long), y = d.int(1, 4), mine = [];
      for (let k = 0; k < long; k++) mine.push(at(x + k, y));
      if (!free(mine)) continue;
      if (d.next() < 0.5) mine.reverse();
      mine.forEach((i, k) => set(i, k === 0 ? R.CART : d.next() < 0.5 ? R.EARTH : R.STONE, k >= 2 && k % 2 === 0 ? HAS.ORE : 0));
      g.rails.push({ from: mine[0], to: mine[long - 1] });
      hold(mine);
      return true;
    }
    return false;
  },

  /** The miners left it at the vein it was meant for; and where there is water in the rock, beside the way that would take. */
  keg({ d, g, b, set, at, free, hold, taken, cells, below, lean }) {
    const spring = cells.find((i) => g.rock[i] === R.SPRING), den = lean === KINDS.powder ? below.find((r) => r.kind === "den") : undefined;
    for (let t = 0; t < 80; t++) {
      // In a hill to hunt in one hangs so close over the den that it reaches the bear in it.
      const x = den !== undefined ? Math.min(W - 3, Math.max(2, den.x + d.int(0, 2))) : spring === undefined ? d.int(2, W - 3) : (spring % W) + d.pick([-1, 1]), y = den !== undefined ? 3 : d.int(1, 3), i = at(x, y), high = spring === undefined ? 0 : Math.floor((i - spring) / W);
      if (x < 2 || x > W - 3 || !free([i, i - 1, i + 1].filter((j) => j !== spring)) || (spring !== undefined && high < 1)) continue;
      set(i, R.KEG);
      hold([i]);
      const near = round(i, NEAR).filter((j) => cells.includes(j) && !taken.has(j)), ore = d.mix(near).slice(0, d.int(6, 8));
      for (const j of ore) { set(j, d.next() < 0.4 ? R.EARTH : R.STONE, HAS.ORE); taken.add(j); }
      for (let n = 1; n <= high; n++) set(spring + n * W, R.EARTH, g.has[spring + n * W]);
      return ore.length >= 6;
    }
    return false;
  },

  water({ d, g, set, at, hold, taken, underRoom, below, lean }) {
    const den = lean === KINDS.wet ? below.find((r) => r.kind === "den") : undefined;
    if (den !== undefined) {
      // In a hill to be quiet in one lies right over the bear. The stone under it holds it up; whoever digs that out lets it down through earth to the roof of the den.
      const all = [2, 3, 4].map((y) => at(den.x + 1, y));
      if (all.some((i) => taken.has(i))) return false;
      all.forEach((i, n) => set(i, [R.SPRING, R.STONE, R.EARTH][n]));
      hold(all);
      return true;
    }
    for (let t = 0; t < 80; t++) {
      const x = d.int(1, W - 2), y = underRoom(x) ? 1 : d.pick([0, 0, 1]), i = at(x, y);
      if (taken.has(i) || g.rock[i + W] === R.HOLLOW || g.rock[i + W] === R.KEG) continue;
      set(i, R.SPRING);
      hold([i]);
      // It has somewhere to go: the two blocks under it are earth.
      for (const j of [i + W, i + 2 * W]) if (g.rock[j] === R.STONE || (g.rock[j] === R.SLATE && !taken.has(j))) set(j, R.EARTH, g.has[j]);
      return true;
    }
    return false;
  },

  /** Over a sleeper, a miner, a keg or a room, with one block between, wherever there is one; else anywhere. */
  loose({ d, g, set, at, hold, taken, below, lean }) {
    const spots = [], den = lean === KINDS.powder ? below.find((r) => r.kind === "den") : undefined;
    // In a hill to hunt in one lies on the den, if there is room beside the keg.
    if (den !== undefined) for (const x of d.mix([0, 1, 2])) { const i = at(den.x + x, 4); if (!taken.has(i)) { set(i, R.LOOSE); hold([i]); return true; } }
    for (let x = 0; x < W; x++) for (let y = 2; y < ROWS; y++) {
      const i = at(x, y);
      if ((g.has[i] === HAS.SLEEPER || g.has[i] === HAS.MINER) && g.rock[i] === R.HOLLOW) spots.push([i - 2 * W, i - W]);
      if (g.rock[i] === R.KEG) spots.push([i - 2 * W, i - W]);
    }
    for (const r of below) if (r.kind === "fight" || r.kind === "hard") spots.push([at(r.x + d.int(0, 2), 4), null]);
    for (const [i, between] of d.mix(spots)) {
      if (taken.has(i) && between === null) continue;
      if (g.rock[i] === R.HOLLOW || g.rock[i] === R.KEG || g.rock[i] === R.SPRING || g.rock[i] === R.OPEN) continue;
      set(i, R.LOOSE);
      hold([i]);
      if (between !== null) { if (g.rock[between] === R.SLATE) set(between, R.EARTH); hold([between]); }
      return true;
    }
    for (let t = 0; t < 60; t++) {
      const i = at(d.int(0, W - 1), d.int(0, 3));
      if (taken.has(i) || g.rock[i + W] === R.HOLLOW || g.rock[i + W] === R.OPEN) continue;
      set(i, R.LOOSE);
      hold([i]);
      return true;
    }
    return false;
  },
};
