// The course (delve T3, draft-1): a throwaway simulation of the mechanic in docs/yard/delve/mechanic/draft-1.md.
// It plays twenty fights of the three places with four archetype decks, by three players over the same fights and
// seeds: a random player, a greedy player (lays one card at a time where it scores best this turn) and a searching
// player (every distinct arrangement of the turn, valued by a leaf, its best few rolled out to the fight's end by the
// greedy player on re-drawn hidden parts). It also reads, at each of the searching player's turns, how much the order
// of the same cards is worth and whether it lays the set a "slots as energy" player would.
//
// From yard/ (it holds one slot of the machine's worker lock and runs on one thread; dev seeds only):
//   node ../docs/yard/delve/mechanic/draft-1/sim.ts --seeds 12 > ../docs/yard/delve/mechanic/draft-1/sim.json
//   node ../docs/yard/delve/mechanic/draft-1/sim.ts --trace 2 --deck edge     (one fight, turn by turn, searching player)
//
// Nothing here is the game's engine or its numbers: the numbers are a draft's, for comparing drafts.

import { parseArgs } from "node:util";
import { withSlots } from "../../../../../yard/packages/lock/src/index.ts";
import { seedsOf } from "../../../../../yard/packages/sim/src/seeds.ts";

// ---------------------------------------------------------------- numbers

/** A card's magnitude by tier: bare, slate, bluesilver, salt-iron, roots-metal; past the top, 8 more a tier. The last jump (10 to 18) is the ladder's spike. */
export function M(t: number): number {
  const table = [3, 5, 7, 10, 18];
  return t < 0 ? 1 : t <= 4 ? table[t]! : 18 + 8 * (t - 4);
}
/** Ore a dig takes by tier. */
export function D(t: number): number {
  const table = [1, 1, 2, 3, 5];
  return t < 0 ? 0 : t <= 4 ? table[t]! : 5 + 2 * (t - 4);
}
const NOISE_STEP = 3; // a tell each time the fight's noise reaches the next multiple of this
const DRAW_OVER = 2; // draw this many more cards than the course has blocks
const TURN_CAP = 30; // a fight not won by then counts as lost (a stall)

// ---------------------------------------------------------------- cards

type CardId =
  | "pick" | "mattock" | "sledge" | "chisel" | "brace" | "swing" | "grain" | "clear" | "wall" | "lamp" | "whet"
  | "topple" | "glare" | "pail" | "muffle" | "ring" | "temper" | "fold" | "lightroom" | "lode";
type Def = { readonly id: CardId; readonly name: string; readonly width: number; readonly edge: boolean; readonly built: boolean; readonly usedUp: boolean; readonly digs: number };
const DEFS: Record<CardId, Def> = {
  pick: { id: "pick", name: "Pick", width: 1, edge: true, built: false, usedUp: false, digs: 1 },
  mattock: { id: "mattock", name: "Mattock", width: 2, edge: true, built: false, usedUp: false, digs: 2 },
  sledge: { id: "sledge", name: "Sledge", width: 3, edge: true, built: false, usedUp: false, digs: 0 },
  chisel: { id: "chisel", name: "Chisel", width: 1, edge: true, built: false, usedUp: false, digs: 0 },
  brace: { id: "brace", name: "Brace", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  swing: { id: "swing", name: "Swing Through", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  grain: { id: "grain", name: "Read the Grain", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  clear: { id: "clear", name: "Set a Prop", width: 1, edge: false, built: false, usedUp: true, digs: 0 },
  wall: { id: "wall", name: "Drystone Wall", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lamp: { id: "lamp", name: "Lampstone", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  whet: { id: "whet", name: "Hone", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  topple: { id: "topple", name: "Topple", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  glare: { id: "glare", name: "Glare", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  pail: { id: "pail", name: "Pail of Daylight", width: 1, edge: false, built: false, usedUp: true, digs: 0 },
  muffle: { id: "muffle", name: "Muffle", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  ring: { id: "ring", name: "Ring the Vein", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  temper: { id: "temper", name: "Temper", width: 2, edge: false, built: false, usedUp: true, digs: 0 },
  fold: { id: "fold", name: "Raise the Fold", width: 2, edge: false, built: false, usedUp: true, digs: 0 },
  lightroom: { id: "lightroom", name: "Light the Room", width: 2, edge: false, built: false, usedUp: true, digs: 0 },
  lode: { id: "lode", name: "Struck Lode", width: 1, edge: false, built: false, usedUp: true, digs: 0 },
};
type Card = { readonly uid: number; readonly id: CardId; readonly tier: number };
const cardKey = (c: Card): string => `${c.id}${c.tier}`;
const TIER_NAMES = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const cardName = (c: Card): string => `${DEFS[c.id].name}${DEFS[c.id].edge || c.id === "wall" || c.id === "brace" ? ` (${TIER_NAMES[c.tier] ?? `tier ${c.tier}`})` : ""}`;

// ---------------------------------------------------------------- foes

type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number }
  | { readonly k: "batter"; readonly n: number; readonly times: number } // hits that strike walls double
  | { readonly k: "reach"; readonly n: number; readonly times: number } // hits that pass walls
  | { readonly k: "guard"; readonly n: number }
  | { readonly k: "rise"; readonly n: number }
  | { readonly k: "rime"; readonly n: number } // the rightmost free blocks are frozen for the next turn
  | { readonly k: "call"; readonly foe: string };
type Action = readonly Part[];
type FoeDef = { readonly id: string; readonly name: string; readonly hp: number; readonly night: boolean; readonly cycle: boolean; readonly acts: readonly Action[]; readonly weights?: readonly number[]; readonly mends?: number };
const hit = (n: number, times = 1): Part => ({ k: "hit", n, times });
const batter = (n: number, times = 1): Part => ({ k: "batter", n, times });
const reach = (n: number, times = 1): Part => ({ k: "reach", n, times });
const guard = (n: number): Part => ({ k: "guard", n });
const rise = (n: number): Part => ({ k: "rise", n });
const rime = (n: number): Part => ({ k: "rime", n });
const call = (foe: string): Part => ({ k: "call", foe });

const FOES: Record<string, FoeDef> = {
  // The Fell
  wolf: { id: "wolf", name: "Starving Wolf", hp: 12, night: true, cycle: false, acts: [[hit(6)], [hit(3, 2)], [rise(2)]], weights: [0.5, 0.3, 0.2] },
  stone: { id: "stone", name: "Risen Stone", hp: 28, night: true, cycle: false, acts: [[hit(11)], [hit(6), rime(1)], [guard(8), rise(2)]], weights: [0.45, 0.3, 0.25] },
  noonman: { id: "noonman", name: "Noonman", hp: 18, night: false, cycle: true, acts: [[hit(7)], [hit(4, 2)], [guard(6), rise(1)]] },
  bear: { id: "bear", name: "Woken Bear", hp: 36, night: true, cycle: true, acts: [[hit(12)], [hit(6, 2)], [rise(3)]] },
  thaw: { id: "thaw", name: "Ice-Cave Thing", hp: 60, night: true, cycle: false, acts: [[rime(2), hit(5)], [hit(16)], [hit(5, 3)]], weights: [0.3, 0.4, 0.3] },
  tor: { id: "tor", name: "The Great Tor", hp: 100, night: true, cycle: true, acts: [[hit(14)], [guard(10), rise(2)], [batter(9)], [hit(7, 2)]] },
  // The Salt
  eel: { id: "eel", name: "Salt-Eel", hp: 40, night: true, cycle: false, acts: [[hit(10)], [guard(10), rise(2)], [hit(5, 2)]], weights: [0.5, 0.25, 0.25] },
  shell: { id: "shell", name: "Coiled Shell-Beast", hp: 80, night: true, cycle: true, acts: [[guard(16)], [hit(17)], [hit(6, 3)]] },
  crawler: { id: "crawler", name: "Road-Crawler", hp: 30, night: true, cycle: false, acts: [[hit(8)], [hit(4, 3)]], weights: [0.6, 0.4] },
  watch: { id: "watch", name: "Stair Watch", hp: 52, night: false, cycle: true, acts: [[hit(12)], [reach(7, 2)], [guard(12)]] },
  serpent: { id: "serpent", name: "Sea Serpent", hp: 180, night: true, cycle: true, acts: [[guard(12), rise(3)], [hit(24)], [batter(10, 2)], [reach(13)]] },
  maren: { id: "maren", name: "Maren", hp: 300, night: false, cycle: true, acts: [[reach(12, 2)], [call("watch")], [guard(24), rise(3)], [batter(26)]] },
  // The Noon Hall
  household: { id: "household", name: "Household", hp: 75, night: false, cycle: true, acts: [[hit(12)], [hit(7, 2)], [guard(12)]] },
  tender: { id: "tender", name: "Cage-Tender", hp: 200, night: false, cycle: true, acts: [[batter(16)], [guard(20), rise(3)], [hit(9, 3)]] },
  tender2: { id: "tender2", name: "Cage-Tender", hp: 230, night: false, cycle: true, acts: [[batter(16)], [guard(20), rise(3)], [hit(9, 3)]] },
  hungry: { id: "hungry", name: "Heat-Hungry", hp: 110, night: false, cycle: false, acts: [[reach(17)], [reach(8, 2)], [rise(4)]], weights: [0.5, 0.3, 0.2] },
  stowe: { id: "stowe", name: "Aldous Stowe", hp: 600, night: false, cycle: true, acts: [[hit(16, 2)], [call("household")], [guard(35), rise(4)], [reach(40)]], mends: 12 },
};

// ---------------------------------------------------------------- places, fights, decks

type Place = "fell" | "salt" | "hall";
type PlaceDef = { readonly name: string; readonly course: number; readonly hp: number; readonly seamOre: number; readonly seamTier: number; readonly arrival: string; readonly arrivalCost: number };
const PLACES: Record<Place, PlaceDef> = {
  fell: { name: "the Fell", course: 3, hp: 70, seamOre: 4, seamTier: 2, arrival: "wolf", arrivalCost: 12 },
  salt: { name: "the Salt", course: 4, hp: 80, seamOre: 6, seamTier: 3, arrival: "eel", arrivalCost: 16 },
  hall: { name: "the Noon Hall", course: 5, hp: 90, seamOre: 8, seamTier: 4, arrival: "household", arrivalCost: 20 },
};
/** The pieces of the morning carried to the last fight (story 7.4): each takes one thing off Stowe's side. */
type Piece = "dew" | "song" | "colour" | "warmth";
type Fight = { readonly n: number; readonly place: Place; readonly kind: "ordinary" | "elite" | "boss"; readonly foes: readonly string[]; readonly kit?: readonly Piece[] };
export const FIGHTS: readonly Fight[] = [
  { n: 1, place: "fell", kind: "ordinary", foes: ["wolf", "wolf"] },
  { n: 2, place: "fell", kind: "ordinary", foes: ["stone"] },
  { n: 3, place: "fell", kind: "ordinary", foes: ["noonman", "noonman"] },
  { n: 4, place: "fell", kind: "ordinary", foes: ["bear"] },
  { n: 5, place: "fell", kind: "ordinary", foes: ["wolf", "wolf", "wolf"] },
  { n: 6, place: "fell", kind: "elite", foes: ["thaw"] },
  { n: 7, place: "fell", kind: "boss", foes: ["tor"] },
  { n: 8, place: "salt", kind: "ordinary", foes: ["eel", "eel"] },
  { n: 9, place: "salt", kind: "ordinary", foes: ["shell"] },
  { n: 10, place: "salt", kind: "ordinary", foes: ["crawler", "crawler", "crawler"] },
  { n: 11, place: "salt", kind: "ordinary", foes: ["watch", "watch"] },
  { n: 12, place: "salt", kind: "ordinary", foes: ["shell", "eel"] },
  { n: 13, place: "salt", kind: "elite", foes: ["serpent"] },
  { n: 14, place: "salt", kind: "boss", foes: ["maren"] },
  { n: 15, place: "hall", kind: "ordinary", foes: ["household", "household", "household"] },
  { n: 16, place: "hall", kind: "ordinary", foes: ["tender"] },
  { n: 17, place: "hall", kind: "ordinary", foes: ["hungry", "hungry"] },
  { n: 18, place: "hall", kind: "ordinary", foes: ["tender", "household", "household"] },
  { n: 19, place: "hall", kind: "elite", foes: ["tender2", "tender2"] },
  { n: 20, place: "hall", kind: "boss", foes: ["stowe"], kit: ["dew", "song", "colour"] },
];

export type Archetype = "edge" | "mason" | "lamplight" | "lode";
export const ARCHETYPES: readonly Archetype[] = ["edge", "mason", "lamplight", "lode"];
type Spec = readonly (readonly [CardId, number, number?])[]; // [card, tier, copies]
const BASE: Record<Place, Spec> = {
  fell: [["pick", 1, 4], ["brace", 1, 4], ["swing", 1, 1], ["wall", 1, 1]],
  salt: [["pick", 2, 3], ["brace", 2, 3], ["swing", 1, 1], ["wall", 2, 1], ["clear", 1, 1]],
  hall: [["pick", 3, 3], ["brace", 3, 2], ["swing", 1, 2], ["wall", 3, 1], ["clear", 1, 1]],
};
const ADDS: Record<Archetype, Record<Place, Spec>> = {
  edge: {
    fell: [["grain", 1], ["mattock", 2], ["pick", 2], ["swing", 1]],
    salt: [["grain", 1], ["mattock", 2], ["pick", 2], ["whet", 1], ["temper", 1], ["chisel", 2]],
    hall: [["grain", 1, 2], ["mattock", 4], ["pick", 4], ["whet", 1], ["temper", 1], ["chisel", 3], ["sledge", 3]],
  },
  mason: {
    fell: [["wall", 1, 2], ["topple", 1], ["grain", 1]],
    salt: [["wall", 2, 2], ["topple", 1], ["fold", 1], ["grain", 1], ["brace", 2]],
    hall: [["wall", 3, 2], ["topple", 1, 2], ["fold", 1], ["grain", 1], ["brace", 3]],
  },
  lamplight: {
    fell: [["lamp", 1], ["glare", 2], ["pail", 1], ["grain", 1]],
    salt: [["lamp", 1], ["glare", 2, 2], ["pail", 1], ["lightroom", 1], ["grain", 1]],
    hall: [["lamp", 1], ["glare", 3, 2], ["pail", 1], ["lightroom", 1], ["grain", 1], ["sledge", 3]],
  },
  lode: {
    fell: [["mattock", 1], ["muffle", 1], ["ring", 1], ["grain", 1]],
    salt: [["mattock", 2], ["muffle", 1], ["ring", 1], ["lode", 1], ["grain", 1]],
    hall: [["mattock", 3], ["muffle", 1], ["ring", 1, 2], ["lode", 1], ["grain", 1], ["pick", 4]],
  },
};
export function deckFor(a: Archetype, p: Place): Card[] {
  const out: Card[] = [];
  let uid = 0;
  for (const [id, tier, copies] of [...BASE[p], ...ADDS[a][p]]) for (let i = 0; i < (copies ?? 1); i++) out.push({ uid: uid++, id, tier });
  return out;
}

// ---------------------------------------------------------------- random numbers

export class Rng {
  s: number;
  constructor(seed: number) {
    this.s = seed >>> 0 || 1;
  }
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(n: number): number {
    return Math.floor(this.next() * n);
  }
  shuffle<T>(a: T[]): T[] {
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      const x = a[i]!;
      a[i] = a[j]!;
      a[j] = x;
    }
    return a;
  }
}
const mix = (...xs: number[]): number => xs.reduce((h, x) => Math.imul(h ^ (x >>> 0), 2654435761) >>> 0, 0x9e3779b9);

// ---------------------------------------------------------------- state

type Foe = {
  def: FoeDef; hp: number; guard: number; str: number; idx: number;
  intent: Action | null; stunned: boolean; justIn: boolean;
};
type Built = { card: Card; health: number }; // health is read for walls only
type Totals = { ore: number; arrivals: number; built: number; builtTurns: number; digTurns: number; lastTurnDigs: number; fizzles: number; laid: number; blocksFull: number; handShort: number; turns: number; spikes: number };
type S = {
  place: Place; turn: number;
  hp: number; maxHp: number; guard: number;
  len: number; built: (Built | null)[]; frozen: boolean[]; nextFrozen: number;
  foes: Foe[]; due: { turn: number; foe: string }[]; tells: number;
  draw: Card[]; discard: Card[]; hand: Card[]; gone: Card[];
  temper: number; fold: number; lightroom: number; lode: number;
  seamOre: number; seamTier: number; oreDug: number; noise: number;
  rng: Rng; // the world's own draws: shuffles, intents, coins
  t: Totals; foeHpStart: number;
  kit: readonly Piece[]; warmthSpent: boolean;
};
function cloneS(s: S, rng?: Rng): S {
  return {
    ...s,
    built: s.built.map((b) => (b === null ? null : { card: b.card, health: b.health })),
    frozen: s.frozen.slice(),
    foes: s.foes.map((f) => ({ ...f })),
    due: s.due.map((d) => ({ ...d })),
    draw: s.draw.slice(), discard: s.discard.slice(), hand: s.hand.slice(), gone: s.gone.slice(),
    rng: rng ?? new Rng(s.rng.s),
    t: { ...s.t },
  };
}
const alive = (s: S): Foe[] => s.foes.filter((f) => f.hp > 0);
const lampStanding = (s: S): boolean => s.built.some((b) => b !== null && b.card.id === "lamp");
function lit(s: S, f: Foe): boolean {
  if (s.lightroom > 0 || lampStanding(s) || s.kit.includes("colour")) return true;
  if (s.place === "fell") return alive(s)[0] === f; // the front foe stands in the splinter's light
  return false;
}
/** The intent a player can read: the Fell's and the Noon Hall's unlit foes show none (the dark, the glare). */
function readable(s: S, f: Foe): boolean {
  return s.place === "salt" || lit(s, f);
}
function newFoe(def: FoeDef, rng: Rng, justIn: boolean): Foe {
  const f: Foe = { def, hp: def.hp, guard: 0, str: 0, idx: 0, intent: null, stunned: false, justIn };
  pickIntent(f, rng);
  return f;
}
function pickIntent(f: Foe, rng: Rng): void {
  const d = f.def;
  if (d.cycle) {
    f.intent = d.acts[f.idx % d.acts.length]!;
    f.idx++;
  } else {
    const r = rng.next();
    let acc = 0;
    for (let i = 0; i < d.acts.length; i++) {
      acc += d.weights![i]!;
      if (r < acc || i === d.acts.length - 1) {
        f.intent = d.acts[i]!;
        break;
      }
    }
  }
}

export function startFight(fight: Fight, deck: Card[], seed: number): S {
  const p = PLACES[fight.place];
  const rng = new Rng(seed);
  const s: S = {
    place: fight.place, turn: 0, hp: p.hp, maxHp: p.hp, guard: 0,
    len: p.course, built: Array(p.course).fill(null), frozen: Array(p.course).fill(false), nextFrozen: 0,
    foes: [], due: [], tells: 0,
    draw: rng.shuffle(deck.slice()), discard: [], hand: [], gone: [],
    temper: 0, fold: 0, lightroom: 0, lode: 0,
    seamOre: p.seamOre, seamTier: p.seamTier, oreDug: 0, noise: 0,
    rng, t: { ore: 0, arrivals: 0, built: 0, builtTurns: 0, digTurns: 0, lastTurnDigs: 0, fizzles: 0, laid: 0, blocksFull: 0, handShort: 0, turns: 0, spikes: 0 },
    foeHpStart: 0,
    kit: fight.kit ?? [], warmthSpent: false,
  };
  s.foes = fight.foes.map((id) => newFoe(FOES[id]!, rng, false));
  s.foeHpStart = s.foes.reduce((a, f) => a + f.hp, 0);
  startTurn(s);
  return s;
}

function drawCards(s: S, n: number): void {
  for (let i = 0; i < n; i++) {
    if (s.draw.length === 0) {
      if (s.discard.length === 0) return;
      // shuffled from a fixed order, so the same set shuffles alike whatever order it was discarded in
      s.draw = s.rng.shuffle(s.discard.sort((a, b) => a.uid - b.uid));
      s.discard = [];
    }
    s.hand.push(s.draw.pop()!);
  }
}

/** The start of the player's turn: Guard goes, the dark's bill comes in (the risk module), then the draw. */
function startTurn(s: S): void {
  s.turn++;
  s.guard = 0;
  // The risk module: arrivals told earlier come in now, show their intent and act a turn later (L117). A tell
  // shown now brings its arrival around one or two turns on (L75: around a turn, with a tell).
  for (const d of s.due.filter((x) => x.turn === s.turn)) {
    s.foes.push(newFoe(FOES[d.foe]!, s.rng, true));
    s.t.arrivals++;
  }
  s.due = s.due.filter((x) => x.turn !== s.turn);
  while (s.tells > 0) {
    s.tells--;
    s.due.push({ turn: s.turn + 1 + s.rng.int(2), foe: PLACES[s.place].arrival });
  }
  drawCards(s, s.len + DRAW_OVER);
}

// ---------------------------------------------------------------- the course: laying and working

/** A placement: the hand card at `h` laid with its first block at `b`. */
export type Lay = { readonly h: number; readonly b: number };
function freeBlocks(s: S): boolean[] {
  const out: boolean[] = [];
  for (let b = 0; b < s.len; b++) out.push(s.built[b] === null && !s.frozen[b]);
  return out;
}
export function fits(s: S, used: boolean[], card: Card, b: number): boolean {
  const w = DEFS[card.id].width;
  if (b + w > s.len) return false;
  for (let i = b; i < b + w; i++) if (used[i] || s.built[i] !== null || s.frozen[i]) return false;
  return true;
}

function hitFoe(s: S, f: Foe, n: number): number {
  if (f.hp <= 0 || n <= 0) return 0;
  let d = n + (s.lightroom > 0 && lit(s, f) ? 3 * s.lightroom : 0);
  const g = Math.min(f.guard, d);
  f.guard -= g;
  d -= g;
  const dealt = Math.min(f.hp, d);
  f.hp -= d;
  return dealt;
}
const front = (s: S): Foe | undefined => s.foes.find((f) => f.hp > 0);
const farthest = (s: S): Foe | undefined => [...s.foes].reverse().find((f) => f.hp > 0);

type WorkLog = { lines: string[] } | null;

/**
 * Work: the course fires from left to right, laid cards and standing things alike. Mutates `s`. The hand's
 * unlaid cards and the laid one-shot cards go to the discard pile; used-up cards leave the fight; built things stay.
 */
export function work(s: S, lays: readonly Lay[], log: WorkLog = null): void {
  const L = s.len;
  const startAt: ({ card: Card; laid: boolean } | null)[] = Array(L).fill(null);
  for (let b = 0; b < L; b++) if (s.built[b] !== null && !s.frozen[b]) startAt[b] = { card: s.built[b]!.card, laid: false };
  for (const l of lays) startAt[l.b] = { card: s.hand[l.h]!, laid: true };
  const tierBonus = new Array<number>(L + 1).fill(0);
  const echo = new Array<number>(L + 1).fill(0);
  let quietFrom = Infinity;
  let grow = 0;
  let dugThisWork = 0;
  for (let b = 0; b < L; b++) {
    const occ = startAt[b];
    if (occ === null) continue;
    const card = occ.card;
    const def = DEFS[card.id];
    const end = b + def.width - 1;
    const times = 1 + echo[b]!;
    for (let k = 0; k < times; k++) {
      const t = card.tier + tierBonus[b]! + (def.edge ? s.temper : 0);
      const onFace = end === L - 1 && def.digs > 0 && (s.seamOre > 0 || s.lode > 0) && t >= s.seamTier - 1;
      if (onFace) {
        const want = D(t) * def.digs;
        const got = s.lode > 0 ? want : Math.min(want, s.seamOre);
        if (s.lode === 0) s.seamOre -= got;
        s.oreDug += got;
        dugThisWork += got;
        if (s.lode > 0) for (const f of s.foes) hitFoe(s, f, 3 * got * s.lode);
        if (b < quietFrom) {
          const before = s.noise;
          s.noise += got;
          // the noise passed a mark: the dark has heard (one tell for each mark passed)
          s.tells += Math.floor(s.noise / NOISE_STEP) - Math.floor(before / NOISE_STEP);
        }
        log?.lines.push(`  block ${b + 1}: ${cardName(card)} digs the seam: ${got} ore${b >= quietFrom ? " (muffled)" : ""}`);
        continue;
      }
      fire(s, card, t, b, end, tierBonus, echo, log, (n) => (grow += n), (q) => (quietFrom = Math.min(quietFrom, q)));
    }
    if (occ.laid) {
      // a modifier whose next block is empty did nothing
      if ((card.id === "swing" || card.id === "whet" || card.id === "chisel") && (end + 1 >= L || startAt[end + 1] === null)) s.t.fizzles++;
      if (card.id === "grain" && !startAt.some((o, i) => i > end && o !== null)) s.t.fizzles++;
    } else if (card.id === "whet" && (end + 1 >= L || startAt[end + 1] === null)) {
      // a standing hone with nothing next to it is not a fizzle of a laid card; not counted
    }
  }
  if (dugThisWork > 0) s.t.digTurns++;
  s.t.ore = s.oreDug;
  // after the Work: laid cards leave the hand
  const laidIdx = new Set(lays.map((l) => l.h));
  s.t.laid += lays.length;
  for (const l of lays) if (["temper", "fold", "lightroom", "lode"].includes(s.hand[l.h]!.id)) s.t.spikes++;
  for (const l of lays) {
    const c = s.hand[l.h]!;
    const def = DEFS[c.id];
    if (def.built) {
      // already standing (fire() raised it)
    } else if (def.usedUp) s.gone.push(c);
    else s.discard.push(c);
  }
  s.hand.forEach((c, i) => {
    if (!laidIdx.has(i)) s.discard.push(c);
  });
  s.hand = [];
  for (let b = 0; b < L; b++) s.frozen[b] = false;
  if (grow > 0) {
    s.len += grow;
    for (let i = 0; i < grow; i++) {
      s.built.push(null);
      s.frozen.push(false);
    }
  }
  s.t.builtTurns += s.built.filter((x) => x !== null).length;
}

function fire(
  s: S, card: Card, t: number, b: number, end: number, tierBonus: number[], echo: number[], log: WorkLog,
  grow: (n: number) => void, quiet: (from: number) => void,
): void {
  const say = (x: string): void => void log?.lines.push(`  block ${b + 1}: ${cardName(card)}${t !== card.tier ? ` at ${TIER_NAMES[t] ?? `tier ${t}`}` : ""}: ${x}`);
  switch (card.id) {
    case "pick": {
      const f = front(s);
      say(`hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, M(t)) : 0} (${M(t)})`);
      return;
    }
    case "mattock": {
      const f = front(s);
      say(`hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, 2 * M(t) + 2) : 0} (${2 * M(t) + 2})`);
      return;
    }
    case "sledge": {
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, 2 * M(t) + 2);
      say(`hits every foe for ${2 * M(t) + 2} (${d} in all)`);
      return;
    }
    case "chisel": {
      const f = farthest(s);
      tierBonus[end + 1] = (tierBonus[end + 1] ?? 0) + 1;
      say(`hits ${f?.def.name ?? "nothing"} (the farthest) for ${f ? hitFoe(s, f, M(t)) : 0}; the next card gains a tier`);
      return;
    }
    case "brace":
      s.guard += M(t) + 1;
      say(`Guard ${M(t) + 1} (now ${s.guard})`);
      return;
    case "swing":
      echo[end + 1] = (echo[end + 1] ?? 0) + 1;
      say("the next card fires twice");
      return;
    case "grain":
      for (let x = end + 1; x < s.len; x++) tierBonus[x] = (tierBonus[x] ?? 0) + 1;
      say("every card to the right gains a tier");
      return;
    case "whet":
      if (s.built[b] === null) {
        s.built[b] = { card, health: 0 };
        s.t.built++;
      }
      tierBonus[end + 1] = (tierBonus[end + 1] ?? 0) + 1;
      say("the next card gains a tier");
      return;
    case "lamp":
      if (s.built[b] === null) {
        s.built[b] = { card, health: 0 };
        s.t.built++;
      }
      say("stands: every foe is lit");
      return;
    case "wall": {
      const w = s.built[b];
      if (w === null || w === undefined) {
        // laid: it stands with health twice its magnitude, and mends from the next fire on
        s.built[b] = { card, health: 2 * M(t) };
        s.t.built++;
        say(`stands with health ${2 * M(t)}`);
        return;
      }
      w.health += M(t);
      let extra = "";
      if (s.fold > 0) {
        const f = front(s);
        if (f) extra = `; the fold hits ${f.def.name} for ${hitFoe(s, f, M(t) * s.fold)}`;
      }
      say(`mends ${M(t)} (health ${w.health})${extra}`);
      return;
    }
    case "topple": {
      let sum = 0;
      for (let x = 0; x < b; x++) {
        const w = s.built[x];
        if (w && w.card.id === "wall") {
          sum += w.health;
          s.built[x] = null;
          s.discard.push(w.card);
        }
      }
      const f = front(s);
      say(`throws down the walls to its left: hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, sum) : 0} (${sum})`);
      return;
    }
    case "glare": {
      let d = 0;
      for (const f of s.foes) if (f.hp > 0 && lit(s, f)) d += hitFoe(s, f, M(t) + 1);
      say(`hits every lit foe for ${M(t) + 1} (${d} in all)`);
      return;
    }
    case "pail": {
      let n = 0;
      for (const f of s.foes)
        if (f.hp > 0 && f.def.night) {
          f.stunned = true;
          hitFoe(s, f, 10);
          n++;
        }
      say(`daylight: ${n} night thing(s) turn to stone for a turn and take 10`);
      return;
    }
    case "muffle":
      quiet(end + 1);
      say("digs to the right make no noise");
      return;
    case "ring": {
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, s.oreDug);
      say(`hits every foe for the ore dug this fight, ${s.oreDug} (${d} in all)`);
      return;
    }
    case "clear":
      grow(1);
      say("the course gains a block for this fight");
      return;
    case "temper":
      s.temper++;
      say("for the rest of the fight every edge gains a tier");
      return;
    case "fold":
      s.fold++;
      say("for the rest of the fight every wall that mends also hits the front foe");
      return;
    case "lightroom":
      s.lightroom++;
      say("for the rest of the fight every foe is lit and takes 3 more from every hit");
      return;
    case "lode":
      s.lode++;
      say("for the rest of the fight the seam never runs dry and every dig hits every foe for 3 an ore");
      return;
  }
}

// ---------------------------------------------------------------- the foes' turn

/** Hits on Wren strike the walls first (the one nearest the foes first), then her Guard, then her. */
function hitWren(s: S, n: number, mode: "hit" | "batter" | "reach", log: WorkLog, who: string): void {
  let d = n;
  if (mode !== "reach") {
    for (let b = s.len - 1; b >= 0 && d > 0; b--) {
      const w = s.built[b];
      if (!w || w.card.id !== "wall") continue;
      const mult = mode === "batter" ? 2 : 1;
      const take = Math.min(w.health, d * mult);
      w.health -= take;
      d -= Math.ceil(take / mult);
      if (w.health <= 0) {
        s.built[b] = null;
        s.discard.push(w.card);
        log?.lines.push(`  ${who} breaks the wall in block ${b + 1}`);
      }
    }
  }
  const g = Math.min(s.guard, d);
  s.guard -= g;
  d -= g;
  s.hp -= d;
}

export function foesTurn(s: S, log: WorkLog = null): void {
  for (const f of s.foes) if (f.hp > 0) f.guard = 0;
  const live = s.foes.filter((f) => f.hp > 0);
  for (const f of live) {
    if (f.justIn) continue;
    if (f.stunned) {
      f.stunned = false;
      log?.lines.push(`  ${f.def.name} is stone this turn`);
      continue;
    }
    if (f.def.mends && !s.kit.includes("dew")) {
      f.hp = Math.min(f.def.hp, f.hp + f.def.mends);
      log?.lines.push(`  the tenders mend ${f.def.name} ${f.def.mends}`);
    }
    const hungry = s.place === "salt" && !lit(s, f) && f.def.night ? 3 : 0;
    for (const p of f.intent ?? []) {
      if ((p.k === "hit" || p.k === "batter" || p.k === "reach") && f.def.mends && s.kit.includes("warmth") && !s.warmthSpent) {
        s.warmthSpent = true;
        log?.lines.push(`  a warm stone in wool: ${f.def.name}'s hand stops`);
        continue;
      }
      switch (p.k) {
        case "hit":
        case "batter":
        case "reach": {
          const before = s.hp;
          for (let i = 0; i < p.times; i++) hitWren(s, p.n + f.str + hungry, p.k, log, f.def.name);
          log?.lines.push(`  ${f.def.name}: ${p.k} ${p.n + f.str + hungry}${p.times > 1 ? `x${p.times}` : ""}; Wren loses ${before - s.hp}`);
          break;
        }
        case "guard":
          f.guard += p.n;
          log?.lines.push(`  ${f.def.name}: guard ${p.n}`);
          break;
        case "rise":
          f.str += p.n;
          log?.lines.push(`  ${f.def.name}: rises ${p.n} (hits +${f.str})`);
          break;
        case "rime":
          s.nextFrozen += p.n;
          log?.lines.push(`  ${f.def.name}: rime on ${p.n} block(s) of the course`);
          break;
        case "call":
          if (p.foe === "household" && s.kit.includes("song")) {
            log?.lines.push(`  a lark sings: the household lies down`);
            break;
          }
          s.due.push({ turn: s.turn + 1, foe: p.foe });
          log?.lines.push(`  ${f.def.name}: calls a ${FOES[p.foe]!.name}`);
          break;
      }
    }
  }
  for (const f of s.foes) f.justIn = false;
  // rime: the rightmost free blocks are frozen through the next turn
  let n = s.nextFrozen;
  for (let b = s.len - 1; b >= 0 && n > 0; b--)
    if (s.built[b] === null) {
      s.frozen[b] = true;
      n--;
    }
  s.nextFrozen = 0;
  for (const f of s.foes) if (f.hp > 0) pickIntent(f, s.rng);
}

/** The fight is won when every foe is down; whatever the dark was bringing never comes. */
export const won = (s: S): boolean => s.foes.every((f) => f.hp <= 0);
export const lost = (s: S): boolean => s.hp <= 0 || s.turn > TURN_CAP;

/** One whole turn: work the course, and if the fight goes on, the foes' turn and the next turn's start. */
export function playTurn(s: S, lays: readonly Lay[], log: WorkLog = null): void {
  const free = freeBlocks(s).filter(Boolean).length;
  const widths = lays.reduce((a, l) => a + DEFS[s.hand[l.h]!.id].width, 0);
  if (widths >= free && s.hand.length > lays.length) s.t.blocksFull++;
  if (widths < free && s.hand.length === lays.length) s.t.handShort++;
  const lastSeam = s.t.digTurns;
  work(s, lays, log);
  if (won(s)) {
    if (s.t.digTurns > lastSeam) s.t.lastTurnDigs++;
    s.due = [];
    s.t.turns = s.turn;
    return;
  }
  foesTurn(s, log);
  s.t.turns = s.turn;
  if (s.hp > 0) startTurn(s);
}

// ---------------------------------------------------------------- what a player can see

/** A copy of the state as the player can know it: the draw pile re-drawn, and each unread intent re-picked from its pattern. */
function publicSample(s: S, rng: Rng): S {
  const c = cloneS(s, rng);
  rng.shuffle(c.draw);
  for (const f of c.foes) if (f.hp > 0 && !readable(s, f)) {
    f.intent = f.def.acts[rng.int(f.def.acts.length)]!;
  }
  return c;
}
/** The expected hits of a foe's whole pattern, for a leaf that cannot read the intent. */
function meanThreat(d: FoeDef): number {
  let sum = 0;
  d.acts.forEach((a, i) => {
    const w = d.cycle ? 1 / d.acts.length : d.weights![i]!;
    for (const p of a) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += w * p.n * p.times;
  });
  return sum;
}
function intentThreat(f: Foe): number {
  let sum = 0;
  for (const p of f.intent ?? []) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += (p.n + f.str) * p.times;
  return sum;
}

// ---------------------------------------------------------------- the leaf

const V_ORE = 4; // one ore, in Wren's HP: the forge's tier step priced over the run (the design's section on ore)
const W_HP = 2; // one point of Wren's HP against one point of a foe's

/** A turn's value: work the course on a copy, play the foes' turn as the player can read it, and score. */
export function leaf(s: S, lays: readonly Lay[]): number {
  const c = cloneS(s);
  // unread intents: the player plans against the pattern's mean
  const unread = c.foes.map((f) => f.hp > 0 && !readable(s, f));
  work(c, lays);
  if (c.foes.every((f) => f.hp <= 0)) return 1000 + W_HP * c.hp + W_HP * V_ORE * c.oreDug;
  c.foes.forEach((f, i) => {
    if (unread[i] && f.hp > 0) f.intent = [hit(Math.round(meanThreat(f.def)))];
  });
  foesTurn(c);
  if (c.hp <= 0) return -1000 + c.hp;
  let v = W_HP * c.hp; // Wren's HP after the foes' turn
  for (const f of c.foes) if (f.hp > 0) v -= f.hp + 0.5 * f.guard + 1.5 * meanThreat(f.def) + 2 * f.str;
  v += W_HP * V_ORE * c.oreDug;
  const pending = c.tells + c.due.length;
  v -= W_HP * PLACES[c.place].arrivalCost * pending * 0.6;
  for (const b of c.built) {
    if (b === null) continue;
    if (b.card.id === "wall") v += 0.6 * b.health + 1.5 * M(b.card.tier);
    if (b.card.id === "lamp") v += c.place === "fell" ? 3 : c.place === "salt" ? 6 : 5;
    if (b.card.id === "whet") v += 4;
  }
  v += 10 * (c.len - s.len) + 10 * (c.temper - s.temper) + 8 * (c.fold - s.fold) + 10 * (c.lightroom - s.lightroom) + 10 * (c.lode - s.lode);
  return v;
}

// ---------------------------------------------------------------- the players

type Player = (s: S, rng: Rng) => Lay[];

/** Lays each hand card, in a shuffled order, in a random place it fits, four times in five. */
export const randomPlayer: Player = (s, rng) => {
  const used = Array<boolean>(s.len).fill(false);
  const lays: Lay[] = [];
  for (const h of rng.shuffle(s.hand.map((_, i) => i))) {
    if (rng.next() < 0.2) continue;
    const card = s.hand[h]!;
    const spots: number[] = [];
    for (let b = 0; b < s.len; b++) if (fits(s, used, card, b)) spots.push(b);
    if (spots.length === 0) continue;
    const b = spots[rng.int(spots.length)]!;
    for (let i = b; i < b + DEFS[card.id].width; i++) used[i] = true;
    lays.push({ h, b });
  }
  return lays;
};

/** Lays one card at a time where the turn's leaf rises most, and stops when nothing raises it. */
export const greedyPlayer: Player = (s) => {
  const used = Array<boolean>(s.len).fill(false);
  const lays: Lay[] = [];
  const inHand = new Set(s.hand.map((_, i) => i));
  let best = leaf(s, lays);
  for (;;) {
    let pick: Lay | null = null;
    let pickV = best;
    const seen = new Set<string>();
    for (const h of inHand) {
      const card = s.hand[h]!;
      for (let b = 0; b < s.len; b++) {
        if (!fits(s, used, card, b)) continue;
        const key = `${cardKey(card)}@${b}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const v = leaf(s, [...lays, { h, b }]);
        if (v > pickV + 1e-9) {
          pickV = v;
          pick = { h, b };
        }
      }
    }
    if (pick === null) return lays;
    lays.push(pick);
    inHand.delete(pick.h);
    for (let i = pick.b; i < pick.b + DEFS[s.hand[pick.h]!.id].width; i++) used[i] = true;
    best = pickV;
  }
};

/** Every distinct arrangement of the hand on the free blocks (identical cards counted once), up to `cap`. */
export function arrangements(s: S, cap: number): { lays: Lay[][]; capped: boolean } {
  const out: Lay[][] = [];
  const used = Array<boolean>(s.len).fill(false);
  const taken = Array<boolean>(s.hand.length).fill(false);
  let capped = false;
  const cur: Lay[] = [];
  const rec = (b: number): void => {
    if (out.length >= cap) {
      capped = true;
      return;
    }
    if (b >= s.len) {
      out.push(cur.slice());
      return;
    }
    rec(b + 1); // leave block b empty
    if (used[b] || s.built[b] !== null || s.frozen[b]) return;
    const seen = new Set<string>();
    for (let h = 0; h < s.hand.length; h++) {
      if (taken[h]) continue;
      const card = s.hand[h]!;
      const k = cardKey(card);
      if (seen.has(k)) continue;
      seen.add(k);
      if (!fits(s, used, card, b)) continue;
      const w = DEFS[card.id].width;
      taken[h] = true;
      for (let i = b; i < b + w; i++) used[i] = true;
      cur.push({ h, b });
      rec(b + w);
      cur.pop();
      for (let i = b; i < b + w; i++) used[i] = false;
      taken[h] = false;
    }
  };
  rec(0);
  return { lays: out, capped };
}

/** Plays the candidate turn and then the fight to its end with the greedy player, on hidden parts re-drawn; scores the end. */
function rollout(s: S, lays: readonly Lay[], rng: Rng): number {
  const c = publicSample(s, rng);
  playTurn(c, lays);
  while (!won(c) && !lost(c)) playTurn(c, greedyPlayer(c, rng));
  if (won(c) && c.hp > 0) return 1000 + W_HP * c.hp + W_HP * V_ORE * c.oreDug;
  const done = 1 - alive(c).reduce((a, f) => a + f.hp, 0) / Math.max(1, c.foeHpStart);
  return -1000 + 400 * done;
}

export type SearchStats = { decisions: number; arrangements: number[]; capped: number; orderGap: number[]; orderMatters: number; knapsackDiffers: number; knapsackLoss: number[] };
export const searchStats: SearchStats = { decisions: 0, arrangements: [], capped: 0, orderGap: [], orderMatters: 0, knapsackDiffers: 0, knapsackLoss: [] };
const SEARCH = { cap: 6000, top: 5, rollouts: 6, leafWeight: 0.3 };

export function makeSearchPlayer(probe: boolean): Player {
  return (s, rng) => {
    const { lays: all, capped } = arrangements(s, SEARCH.cap);
    const scored = all.map((l) => ({ l, v: leaf(s, l) })).sort((a, b) => b.v - a.v);
    const top = scored.slice(0, SEARCH.top);
    let best = top[0]!;
    let bestV = -Infinity;
    if (top.length > 1) {
      const base = rng.int(1 << 30);
      for (const cand of top) {
        let sum = 0;
        // common random numbers: every candidate is rolled out on the same re-drawn samples
        for (let r = 0; r < SEARCH.rollouts; r++) sum += rollout(s, cand.l, new Rng(mix(base, r)));
        const v = sum / SEARCH.rollouts + SEARCH.leafWeight * cand.v;
        if (v > bestV) {
          bestV = v;
          best = cand;
        }
      }
    }
    if (probe) {
      searchStats.decisions++;
      searchStats.arrangements.push(all.length);
      if (capped) searchStats.capped++;
      probeOrder(s, best.l, best.v);
      probeKnapsack(s, best.l, best.v);
    }
    return best.l;
  };
}
/** The same cards in the same blocks in every order: how much the order is worth this turn (leaf units; 2 = 1 HP). */
function probeOrder(s: S, lays: readonly Lay[], chosenV: number): void {
  if (lays.length < 2) {
    searchStats.orderGap.push(0);
    return;
  }
  const blocks = lays.map((l) => l.b).sort((a, b) => a - b);
  const cards = lays.map((l) => l.h);
  let worst = Infinity;
  const seen = new Set<string>();
  const perm = (rest: number[], acc: number[]): void => {
    if (rest.length === 0) {
      const key = acc.map((h) => cardKey(s.hand[h]!)).join(",");
      if (seen.has(key)) return;
      seen.add(key);
      // place left to right into the same starting blocks; skip orders whose widths do not fit
      const used = Array<boolean>(s.len).fill(false);
      const out: Lay[] = [];
      let at = 0;
      for (const h of acc) {
        const card = s.hand[h]!;
        let b = at < blocks.length ? blocks[at]! : -1;
        while (b >= 0 && !fits(s, used, card, b)) b = ++at < blocks.length ? blocks[at]! : -1;
        if (b < 0) return;
        for (let i = b; i < b + DEFS[card.id].width; i++) used[i] = true;
        out.push({ h, b });
        at++;
      }
      worst = Math.min(worst, leaf(s, out));
      return;
    }
    for (let i = 0; i < rest.length; i++) perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, rest[i]!]);
  };
  if (cards.length <= 7) perm(cards, []);
  const gap = worst === Infinity ? 0 : chosenV - worst;
  searchStats.orderGap.push(gap);
  if (gap >= 10) searchStats.orderMatters++;
}

/** The set a "slots as energy" player lays: each card valued alone, the best set whose widths fit, order ignored. */
function probeKnapsack(s: S, lays: readonly Lay[], chosenV: number): void {
  const free = freeBlocks(s);
  const nFree = free.filter(Boolean).length;
  const base = leaf(s, []);
  const alone = s.hand.map((card, h) => {
    let best = -Infinity;
    for (let b = 0; b < s.len; b++) if (fits(s, Array(s.len).fill(false), card, b)) best = Math.max(best, leaf(s, [{ h, b }]) - base);
    return best;
  });
  // knapsack over widths
  const n = s.hand.length;
  let bestSet: number[] = [];
  let bestSum = 0;
  for (let mask = 1; mask < 1 << n; mask++) {
    let w = 0;
    let v = 0;
    const set: number[] = [];
    for (let h = 0; h < n; h++)
      if (mask & (1 << h)) {
        w += DEFS[s.hand[h]!.id].width;
        v += alone[h]!;
        set.push(h);
      }
    if (w <= nFree && v > bestSum) {
      bestSum = v;
      bestSet = set;
    }
  }
  const keyOf = (hs: number[]): string => hs.map((h) => cardKey(s.hand[h]!)).sort().join(",");
  const chosen = lays.map((l) => l.h);
  if (keyOf(bestSet) !== keyOf(chosen)) {
    searchStats.knapsackDiffers++;
    // the knapsack set's best arrangement
    const sub = { ...s, hand: bestSet.map((h) => s.hand[h]!) } as S;
    const { lays: arr } = arrangements(sub, SEARCH.cap);
    let bv = -Infinity;
    for (const l of arr) if (l.length === bestSet.length) bv = Math.max(bv, leaf(sub, l));
    searchStats.knapsackLoss.push(bv === -Infinity ? 0 : Math.max(0, chosenV - bv));
  } else searchStats.knapsackLoss.push(0);
}

// ---------------------------------------------------------------- running

export type FightResult = { fight: number; deck: Archetype; seed: number; won: boolean; hpLost: number; turns: number; t: Totals };
export function playFight(fight: Fight, deck: Archetype, seed: number, player: Player, playerRng: Rng, log: WorkLog = null): FightResult {
  const s = startFight(fight, deckFor(deck, fight.place), mix(seed, fight.n, ARCHETYPES.indexOf(deck)));
  while (!won(s) && !lost(s)) {
    if (log) describeTurn(s, log);
    const lays = player(s, playerRng);
    if (log) log.lines.push(`  lays: ${lays.length === 0 ? "nothing" : [...lays].sort((a, b) => a.b - b.b).map((l) => `block ${l.b + 1} ${cardName(s.hand[l.h]!)}`).join(", ")}`);
    playTurn(s, lays, log);
  }
  return { fight: fight.n, deck, seed, won: won(s) && s.hp > 0, hpLost: s.maxHp - Math.max(0, s.hp), turns: s.t.turns, t: s.t };
}
function describeTurn(s: S, log: { lines: string[] }): void {
  log.lines.push(`Turn ${s.turn}. Wren ${s.hp}/${s.maxHp}. Course ${s.len} blocks: ${s.built.map((b, i) => (b ? `[${i + 1}: ${cardName(b.card)}${b.card.id === "wall" ? ` ${b.health}` : ""}]` : s.frozen[i] ? `[${i + 1}: rime]` : `[${i + 1}]`)).join(" ")}. Seam: ${s.seamOre} ore${s.lode ? " (never dry)" : ""}. Noise ${s.noise}.`);
  for (const f of s.foes)
    if (f.hp > 0)
      log.lines.push(`  ${f.def.name} ${f.hp}/${f.def.hp}${f.guard ? ` guard ${f.guard}` : ""}${f.str ? ` +${f.str}` : ""}${f.justIn ? " (just in)" : ""}: ${readable(s, f) ? (f.intent ?? []).map((p) => (p.k === "call" ? `call ${p.foe}` : "times" in p ? `${p.k} ${p.n + f.str}${p.times > 1 ? `x${p.times}` : ""}` : `${p.k} ${p.n}`)).join(" + ") : "? (unread)"}`);
  if (s.due.length) log.lines.push(`  told: something comes ${s.due.map((d) => `around turn ${d.turn}`).join(", ")}`);
  log.lines.push(`  hand: ${s.hand.map(cardName).join(", ")}`);
}

type Summary = { fights: number; won: number; winRate: number; hpLostWon: number; turns: number; ore: number; arrivals: number; built: number; digShare: number; lastTurnDigShare: number; fizzlesPerFight: number; blocksFullShare: number; handShortShare: number; spikeShare: number };
function summarize(rs: readonly FightResult[]): Summary {
  const n = rs.length;
  const w = rs.filter((r) => r.won);
  const turns = rs.reduce((a, r) => a + r.turns, 0);
  const digFights = rs.filter((r) => r.t.ore > 0).length;
  const sum = (f: (r: FightResult) => number): number => rs.reduce((a, r) => a + f(r), 0);
  return {
    fights: n, won: w.length, winRate: round(w.length / n, 3),
    hpLostWon: round(w.reduce((a, r) => a + r.hpLost, 0) / Math.max(1, w.length), 1),
    turns: round(turns / n, 2), ore: round(sum((r) => r.t.ore) / n, 2), arrivals: round(sum((r) => r.t.arrivals) / n, 2),
    built: round(sum((r) => r.t.built) / n, 2), digShare: round(digFights / n, 3),
    lastTurnDigShare: round(sum((r) => r.t.lastTurnDigs) / Math.max(1, sum((r) => r.t.digTurns)), 3),
    spikeShare: round(rs.filter((r) => r.t.spikes > 0).length / Math.max(1, n), 3),
    fizzlesPerFight: round(sum((r) => r.t.fizzles) / n, 2),
    blocksFullShare: round(sum((r) => r.t.blocksFull) / Math.max(1, turns), 3),
    handShortShare: round(sum((r) => r.t.handShort) / Math.max(1, turns), 3),
  };
}
const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;
const pct = (xs: number[], q: number): number => {
  if (xs.length === 0) return 0;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(q * a.length))]!;
};

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { seeds: { type: "string", default: "12" }, "fast-seeds": { type: "string", default: "50" }, trace: { type: "string" }, deck: { type: "string", default: "edge" }, players: { type: "string", default: "random,greedy,search" } } });
  if (values.trace !== undefined) {
    const fight = FIGHTS[Number(values.trace) - 1]!;
    const log = { lines: [] as string[] };
    const seed = seedsOf("dev", 1)[0]!;
    const r = playFight(fight, values.deck as Archetype, seed, makeSearchPlayer(false), new Rng(mix(seed, 7)), log);
    console.log(log.lines.join("\n"));
    console.log(`Result: ${r.won ? "won" : "lost"} in ${r.turns} turns, Wren lost ${r.hpLost}, ore ${r.t.ore}, arrivals ${r.t.arrivals}`);
    return;
  }
  const nSeeds = Number(values.seeds);
  const nFast = Number(values["fast-seeds"]);
  const players = values.players!.split(",");
  await withSlots(1, async () => {
    const t0 = Date.now();
    const out: Record<string, unknown> = {
      population: {
        fights: FIGHTS.length, decks: ARCHETYPES, seeds: `dev pool, first ${nSeeds} (all three players); random and greedy also on the first ${nFast}`,
        note: "Each fight starts at the place's full health with the archetype's deck for that place; fights are independent.",
      },
      search: SEARCH,
    };
    const byPlayer: Record<string, FightResult[]> = {};
    for (const name of players) {
      const results: FightResult[] = [];
      const n = name === "search" ? nSeeds : nSeeds;
      for (const seed of seedsOf("dev", n))
        for (const fight of FIGHTS)
          for (const deck of ARCHETYPES) {
            const prng = new Rng(mix(seed, fight.n, ARCHETYPES.indexOf(deck), name.length));
            const p = name === "random" ? randomPlayer : name === "greedy" ? greedyPlayer : makeSearchPlayer(true);
            results.push(playFight(fight, deck, seed, p, prng));
          }
      byPlayer[name] = results;
      process.stderr.write(`${name}: ${results.length} fights, ${Math.round((Date.now() - t0) / 1000)} s\n`);
    }
    const table = (rs: FightResult[]): Record<string, unknown> => ({
      all: summarize(rs),
      byPlace: Object.fromEntries((["fell", "salt", "hall"] as Place[]).map((p) => [p, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.place === p))])),
      byKind: Object.fromEntries(["ordinary", "elite", "boss"].map((k) => [k, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.kind === k))])),
      byDeck: Object.fromEntries(ARCHETYPES.map((a) => [a, summarize(rs.filter((r) => r.deck === a))])),
      byFight: Object.fromEntries(FIGHTS.map((f) => [f.n, { wr: summarize(rs.filter((r) => r.fight === f.n)).winRate, hp: summarize(rs.filter((r) => r.fight === f.n)).hpLostWon }])),
    });
    out["players"] = Object.fromEntries(Object.entries(byPlayer).map(([k, v]) => [k, table(v)]));
    if (nFast > nSeeds) {
      const fast: Record<string, unknown> = {};
      for (const name of players.filter((p) => p !== "search")) {
        const results: FightResult[] = [];
        for (const seed of seedsOf("dev", nFast))
          for (const fight of FIGHTS)
            for (const deck of ARCHETYPES) {
              const prng = new Rng(mix(seed, fight.n, ARCHETYPES.indexOf(deck), name.length));
              results.push(playFight(fight, deck, seed, name === "random" ? randomPlayer : greedyPlayer, prng));
            }
        fast[name] = table(results);
      }
      out["wider"] = fast;
    }
    const st = searchStats;
    out["probes"] = {
      decisions: st.decisions,
      arrangementsPerTurn: { median: pct(st.arrangements, 0.5), p90: pct(st.arrangements, 0.9), max: pct(st.arrangements, 1), capped: st.capped },
      orderGapLeaf: { median: round(pct(st.orderGap, 0.5), 1), p75: round(pct(st.orderGap, 0.75), 1), p90: round(pct(st.orderGap, 0.9), 1) },
      orderMattersShare: round(st.orderMatters / Math.max(1, st.decisions), 3),
      knapsackDiffersShare: round(st.knapsackDiffers / Math.max(1, st.decisions), 3),
      knapsackLossLeaf: { median: round(pct(st.knapsackLoss, 0.5), 1), p75: round(pct(st.knapsackLoss, 0.75), 1), p90: round(pct(st.knapsackLoss, 0.9), 1) },
      knapsackWorseShare: round(st.knapsackLoss.filter((x) => x >= 10).length / Math.max(1, st.decisions), 3),
      units: "leaf units: 2 is one point of Wren's HP, 1 one point of a foe's",
    };
    out["seconds"] = Math.round((Date.now() - t0) / 1000);
    console.log(JSON.stringify(out, null, 1));
  }, { what: "delve T3 draft-1 course sim" });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
