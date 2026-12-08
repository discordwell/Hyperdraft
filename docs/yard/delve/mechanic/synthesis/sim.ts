// The course as decided (delve T3, the synthesis): a throwaway simulation of docs/yard/delve/mechanic/synthesis.md.
// It starts from draft-1's simulation (draft-1/sim.ts) and plays the rules the synthesis changed:
//   - a spike stands in its block, fires at every Work, adds to a stat with no top, and rings (noise by its count);
//   - the noise brings at most one arrival a turn, heavier by the fight's noise level;
//   - a won fight cancels what the noise had told; all of a fight's noise goes on to the act's count;
//   - the starter holds a width-2 card, two position cards and two standing things.
// It adds the measures the judges asked the winner for: a searching player with no rollouts, a left-to-right beam
// of 10, the two copy probes by place, spike arms on the starter plus one card (growth, wins, the bill paid), the
// kit at the last fight, a silent-dig ablation, and an act played in order with health and noise carried.
//
// From yard/ (one slot of the machine's worker lock, one thread; dev seeds, and confirm seeds only with --pool confirm):
//   node ../docs/yard/delve/mechanic/synthesis/sim.ts --mode table --seeds 25
//   node ../docs/yard/delve/mechanic/synthesis/sim.ts --mode spikes --seeds 50 [--pool confirm]
//   node ../docs/yard/delve/mechanic/synthesis/sim.ts --mode kit | chain | silent | starter
//   node ../docs/yard/delve/mechanic/synthesis/sim.ts --trace 7 --deck starter+temper
//
// Nothing here is the game's engine or its numbers: the numbers are a draft's.

import { parseArgs } from "node:util";
import { withSlots } from "../../../../../yard/packages/lock/src/index.ts";
import { seedsOf } from "../../../../../yard/packages/sim/src/seeds.ts";

// ---------------------------------------------------------------- numbers

/**
 * A card's magnitude by tier: bare, slate, bluesilver, salt-iron, roots-metal; past the top, 10 more a tier. Each step
 * is about half again (draft-1's 3, 5, 7, 10, 18 made a tier worth 2 on the Fell, so no position card paid there);
 * the last step (12 to 20) is still the largest, twice the one before.
 */
export function M(t: number): number {
  const table = [3, 5, 8, 12, 20];
  return t < 0 ? 1 : t <= 4 ? table[t]! : 20 + 10 * (t - 4);
}
/** Ore a dig takes by tier. */
export function D(t: number): number {
  const table = [1, 1, 2, 3, 5];
  return t < 0 ? 0 : t <= 4 ? table[t]! : 5 + 2 * (t - 4);
}
const NOISE_STEP = 3; // a mark each time the fight's noise reaches the next multiple of this
const ACT_STEP = 6; // the act's noise carried into a fight: one mark of noise level for each of these
/**
 * What a run of the simulation may switch. `ring`: how loud a spike is at each Work. `levelHp`, `levelHit`: what each
 * noise level adds to an arrival. `foldStep`: what each point of Fold adds to a wall's mend. `pulse`: what each point
 * of Shine adds to Light the Room's pulse. `foeHp`: every foe's health, times this (the foes are draft-1's; the
 * ladder here is steeper and the leaf better, so the searching player would sit at its ceiling without it).
 * `fellCourse`: the Fell's blocks (four as decided; draft-1 and LN10's sketch had three). `fellFoeHp`: the Fell's
 * foes' health, times this, on a course of four: draft-1 sized them for three blocks, and a third more room is
 * about a third more work a turn. `fellFoeHit`: their hits, times this, for the same reason (a fourth block is a
 * fourth more guard).
 */
const CFG = { vOre: 4, ring: "flat" as "count" | "flat" | "none", silentDig: false, oldStarter: false, levelHp: 0.3, levelHit: 2, foldStep: 4, pulse: 5, foeHp: 1, fellCourse: 4, fellFoeHp: 1.3, fellFoeHit: 1.25 };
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
  temper: { id: "temper", name: "Temper", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  fold: { id: "fold", name: "Raise the Fold", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lightroom: { id: "lightroom", name: "Light the Room", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lode: { id: "lode", name: "Struck Lode", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
};
type Card = { readonly uid: number; readonly id: CardId; readonly tier: number };
const cardKey = (c: Card): string => `${c.id}${c.tier}`;
const SPIKES: readonly CardId[] = ["temper", "fold", "lightroom", "lode"];
const isSpike = (id: CardId): boolean => SPIKES.includes(id);
const isWall = (id: CardId): boolean => id === "wall" || id === "fold";
const TIER_NAMES = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const cardName = (c: Card): string => `${DEFS[c.id].name}${DEFS[c.id].edge || c.id === "wall" || c.id === "fold" || c.id === "brace" ? ` (${TIER_NAMES[c.tier] ?? `tier ${c.tier}`})` : ""}`;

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
const SPIKE_OF: Record<Archetype, CardId> = { edge: "temper", mason: "fold", lamplight: "lightroom", lode: "lode" };
type Spec = readonly (readonly [CardId, number, number?])[]; // [card, tier, copies]
/** The starter as decided: four edges (one two blocks wide, one that raises the next card), three guards, a doubler, a raiser, a wall that stands. */
const STARTER: Spec = [["pick", 1, 2], ["chisel", 1, 1], ["mattock", 1, 1], ["brace", 1, 3], ["swing", 1, 1], ["grain", 1, 1], ["wall", 1, 1]];
/** draft-1's starter, kept to compare the Fell's probes. */
const OLD_STARTER: Spec = [["pick", 1, 4], ["brace", 1, 4], ["swing", 1, 1], ["wall", 1, 1]];
const BASE: Record<Place, Spec> = {
  fell: STARTER,
  salt: [["pick", 2, 2], ["chisel", 2, 1], ["mattock", 2, 1], ["brace", 2, 3], ["swing", 1, 1], ["whet", 1, 1], ["wall", 2, 1], ["clear", 1, 1]],
  hall: [["pick", 3, 2], ["chisel", 3, 1], ["mattock", 3, 1], ["brace", 3, 2], ["swing", 1, 2], ["whet", 1, 1], ["wall", 3, 1], ["clear", 1, 1]],
};
const ADDS: Record<Archetype, Record<Place, Spec>> = {
  edge: {
    fell: [["whet", 1], ["pick", 2, 2], ["swing", 1]],
    salt: [["grain", 1], ["mattock", 2], ["pick", 2], ["temper", 1], ["chisel", 2]],
    hall: [["grain", 1, 2], ["mattock", 4], ["pick", 4], ["temper", 1], ["chisel", 3], ["sledge", 3]],
  },
  mason: {
    fell: [["wall", 1, 2], ["topple", 1], ["brace", 1]],
    salt: [["wall", 2, 2], ["topple", 1], ["fold", 2], ["grain", 1], ["brace", 2]],
    hall: [["wall", 3, 2], ["topple", 1, 2], ["fold", 3], ["grain", 1], ["brace", 3]],
  },
  lamplight: {
    fell: [["lamp", 1], ["glare", 2], ["pail", 1], ["glare", 1]],
    salt: [["lamp", 1], ["glare", 2, 2], ["pail", 1], ["lightroom", 1], ["grain", 1]],
    hall: [["lamp", 1], ["glare", 3, 2], ["pail", 1], ["lightroom", 1], ["grain", 1], ["sledge", 3]],
  },
  lode: {
    fell: [["mattock", 1], ["muffle", 1], ["ring", 1], ["pick", 2]],
    salt: [["mattock", 2], ["muffle", 1], ["ring", 1], ["lode", 1], ["grain", 1]],
    hall: [["mattock", 3], ["muffle", 1], ["ring", 1, 2], ["lode", 1], ["grain", 1], ["pick", 4]],
  },
};
function build(spec: Spec): Card[] {
  const out: Card[] = [];
  let uid = 0;
  for (const [id, tier, copies] of spec) for (let i = 0; i < (copies ?? 1); i++) out.push({ uid: uid++, id, tier });
  return out;
}
/** A deck by name: an archetype's deck for the place; "starter"; "starter+<card>"; "<archetype>-nospike" (its spike swapped for a Pick of the place's tier). */
export function deckFor(name: string, p: Place): Card[] {
  if (name === "starter") return build(CFG.oldStarter ? OLD_STARTER : STARTER);
  if (name.startsWith("starter+")) return build([...STARTER, [name.slice(8) as CardId, 1]]);
  const bare = name.endsWith("-nospike");
  const a = (bare ? name.slice(0, -8) : name) as Archetype;
  const base = p === "fell" && CFG.oldStarter ? OLD_STARTER : BASE[p];
  const spec = [...base, ...ADDS[a][p]].map(([id, tier, copies]) => (bare && isSpike(id) ? (["pick", p === "salt" ? 2 : 3, copies] as const) : ([id, tier, copies] as const)));
  return build(spec);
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
  def: FoeDef; hp: number; maxHp: number; guard: number; str: number; idx: number;
  intent: Action | null; stunned: boolean; justIn: boolean; fromNoise: boolean;
};
type Built = { card: Card; health: number }; // health is read for walls only
type Channel = "tools" | "walls" | "light" | "ore";
type Totals = { ore: number; arrivals: number; built: number; builtTurns: number; digTurns: number; lastTurnDigs: number; fizzles: number; laid: number; blocksFull: number; handShort: number; turns: number; spikes: number; dmg: number[]; chan: Record<Channel, number>; lostToNoise: number; cancelled: number; noise: number; dugNoise: number };
type S = {
  place: Place; turn: number;
  hp: number; maxHp: number; guard: number;
  len: number; built: (Built | null)[]; frozen: boolean[]; nextFrozen: number;
  foes: Foe[]; due: { turn: number; foe: string; level: number; noise: boolean }[]; owed: number; marks: number;
  draw: Card[]; discard: Card[]; hand: Card[]; gone: Card[];
  temper: number; fold: number; lightroom: number; lode: number; // each spike's stat: it grows by one at every Work the spike fires
  dmgNow: number;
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
    t: { ...s.t, dmg: s.t.dmg.slice(), chan: { ...s.t.chan } },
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
/** `level` is the fight's noise level when the noise told this arrival: each level above the first adds `levelHp` of its health and `levelHit` to every hit. */
const FELL_FOES: ReadonlySet<string> = new Set(["wolf", "stone", "noonman", "bear", "thaw", "tor"]);
const baseHp = (def: FoeDef): number => Math.round(def.hp * CFG.foeHp * (FELL_FOES.has(def.id) && CFG.fellCourse > 3 ? CFG.fellFoeHp : 1));
function newFoe(def: FoeDef, rng: Rng, justIn: boolean, level = 1, fromNoise = false): Foe {
  const hp = Math.round(baseHp(def) * (1 + CFG.levelHp * (level - 1)));
  const f: Foe = { def, hp, maxHp: hp, guard: 0, str: CFG.levelHit * (level - 1), idx: 0, intent: null, stunned: false, justIn, fromNoise };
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

export type Carry = { readonly hp?: number; readonly actNoise?: number };
/** The course's length by place; the Fell's can be switched for fork F5. */
const courseOf = (place: Place): number => (place === "fell" ? CFG.fellCourse : PLACES[place].course);
export function startFight(fight: Fight, deck: Card[], seed: number, carry: Carry = {}): S {
  const p = PLACES[fight.place];
  const rng = new Rng(seed);
  const s: S = {
    place: fight.place, turn: 0, hp: carry.hp ?? p.hp, maxHp: p.hp, guard: 0,
    len: courseOf(fight.place), built: Array(courseOf(fight.place)).fill(null), frozen: Array(courseOf(fight.place)).fill(false), nextFrozen: 0,
    foes: [], due: [], owed: 0, marks: 0,
    draw: rng.shuffle(deck.slice()), discard: [], hand: [], gone: [],
    temper: 0, fold: 0, lightroom: 0, lode: 0, dmgNow: 0,
    seamOre: p.seamOre, seamTier: p.seamTier, oreDug: 0, noise: 0,
    rng, t: { ore: 0, arrivals: 0, built: 0, builtTurns: 0, digTurns: 0, lastTurnDigs: 0, fizzles: 0, laid: 0, blocksFull: 0, handShort: 0, turns: 0, spikes: 0, dmg: [], chan: { tools: 0, walls: 0, light: 0, ore: 0 }, lostToNoise: 0, cancelled: 0, noise: 0, dugNoise: 0 },
    foeHpStart: 0,
    kit: fight.kit ?? [], warmthSpent: false,
  };
  s.foes = fight.foes.map((id) => newFoe(FOES[id]!, rng, false));
  s.foeHpStart = s.foes.reduce((a, f) => a + f.hp, 0);
  // The act's noise carried in (the risk module): the fight opens at that noise level, with a tell on its first turn.
  s.marks = Math.floor((carry.actNoise ?? 0) / ACT_STEP);
  if (s.marks > 0) s.owed = 1;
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
    s.foes.push(newFoe(FOES[d.foe]!, s.rng, true, d.level, d.noise));
    if (d.noise) s.t.arrivals++;
  }
  s.due = s.due.filter((x) => x.turn !== s.turn);
  // One arrival for every mark the last Work passed, at the fight's noise level: more noise brings a heavier thing, not a crowd.
  if (s.owed > 0) {
    s.owed = 0;
    s.due.push({ turn: s.turn + 1 + s.rng.int(2), foe: PLACES[s.place].arrival, level: s.marks, noise: true });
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

function hitFoe(s: S, f: Foe, n: number, ch: Channel = "tools"): number {
  if (f.hp <= 0 || n <= 0) return 0;
  let d = n;
  const g = Math.min(f.guard, d);
  f.guard -= g;
  d -= g;
  const dealt = Math.min(f.hp, d);
  f.hp -= d;
  s.dmgNow += dealt;
  s.t.chan[ch] += dealt;
  return dealt;
}
/** The course tells the risk module how loud a Work was; the module counts marks and owes a tell at the next turn's start. */
function addNoise(s: S, n: number, dug = false): void {
  if (n <= 0) return;
  // only digging goes on to the act's count: a spike's ring is heard in its own fight
  if (dug) s.t.dugNoise += n;
  const before = s.noise;
  s.noise += n;
  const passed = Math.floor(s.noise / NOISE_STEP) - Math.floor(before / NOISE_STEP);
  s.marks += passed;
  s.owed += passed;
}
/** A spike rings at every Work it fires: by its count (the rule as decided), by one, or not at all. */
function ring(s: S, count: number): void {
  addNoise(s, CFG.ring === "count" ? count : CFG.ring === "flat" ? 1 : 0);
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
      const onFace = end === L - 1 && def.digs > 0 && s.seamOre > 0 && t >= s.seamTier - 1;
      if (onFace) {
        const want = D(t) * def.digs;
        const got = Math.min(want, s.seamOre);
        s.seamOre -= got;
        s.oreDug += got;
        dugThisWork += got;
        if (s.lode > 0) for (const f of s.foes) hitFoe(s, f, 3 * got, "ore");
        if (b < quietFrom && !CFG.silentDig) addNoise(s, got, true);
        log?.lines.push(`  block ${b + 1}: ${cardName(card)} digs the seam: ${got} ore${b >= quietFrom ? " (muffled)" : ""}`);
        continue;
      }
      fire(s, card, t, b, end, tierBonus, echo, log, (n) => (grow += n), (q) => (quietFrom = Math.min(quietFrom, q)), b >= quietFrom, (n) => (dugThisWork += n));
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
  for (const l of lays) if (isSpike(s.hand[l.h]!.id)) s.t.spikes++;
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
  grow: (n: number) => void, quiet: (from: number) => void, muffled: boolean, dug: (n: number) => void,
): void {
  const stand = (health = 0): boolean => {
    if (s.built[b] !== null) return false;
    s.built[b] = { card, health };
    s.t.built++;
    return true;
  };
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
      const mend = M(t) + CFG.foldStep * s.fold;
      w.health += mend;
      let extra = "";
      if (s.fold > 0) {
        const f = front(s);
        if (f) extra = `; the fold hits ${f.def.name} for ${hitFoe(s, f, mend, "walls")}`;
      }
      say(`mends ${mend} (health ${w.health})${extra}`);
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
      say(`throws down the walls to its left: hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, sum, "walls") : 0} (${sum})`);
      return;
    }
    case "glare": {
      let d = 0;
      for (const f of s.foes) if (f.hp > 0 && lit(s, f)) d += hitFoe(s, f, M(t) + 1, "light");
      say(`hits every lit foe for ${M(t) + 1} (${d} in all)`);
      return;
    }
    case "pail": {
      let n = 0;
      for (const f of s.foes)
        if (f.hp > 0 && f.def.night) {
          f.stunned = true;
          hitFoe(s, f, 10, "light");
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
      for (const f of s.foes) d += hitFoe(s, f, s.oreDug, "ore");
      say(`hits every foe for the ore dug this fight, ${s.oreDug} (${d} in all)`);
      return;
    }
    case "clear":
      grow(1);
      say("the course gains a block for this fight");
      return;
    // The four spikes. Each stands in its block, fires at every Work with no further act, adds one to its own stat
    // (no top), and rings by that stat.
    case "temper":
      stand();
      s.temper++;
      ring(s, s.temper);
      say(`Temper ${s.temper}: every edge fires ${s.temper} tier(s) higher for the rest of the fight`);
      return;
    case "fold": {
      const fresh = stand(2 * M(t));
      s.fold++;
      ring(s, s.fold);
      const w = s.built[b]!;
      if (fresh) {
        say(`stands as a wall with health ${w.health}; Fold ${s.fold}: every wall mends ${CFG.foldStep * s.fold} more and hits for what it mends`);
        return;
      }
      const mend = M(t) + CFG.foldStep * s.fold;
      w.health += mend;
      const f = front(s);
      say(`Fold ${s.fold}: mends ${mend} (health ${w.health}) and hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, mend, "walls") : 0}`);
      return;
    }
    case "lightroom": {
      stand();
      s.lightroom++;
      ring(s, s.lightroom);
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, CFG.pulse * s.lightroom, "light");
      say(`Shine ${s.lightroom}: every foe is lit and takes ${CFG.pulse * s.lightroom} (${d} in all)`);
      return;
    }
    case "lode": {
      stand();
      s.lode++;
      // The lode cracks wider at every Work: every foe takes 3 for each point of Lode, one ore falls to the pack, and
      // it rings as loud as its number (the other spikes ring one). A Muffle to its left quiets it. Like any ring it
      // is heard in its own fight only.
      s.oreDug += 1;
      dug(1);
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, 3 * s.lode, "ore");
      if (!muffled && !CFG.silentDig) addNoise(s, s.lode);
      say(`Lode ${s.lode}: every foe takes ${3 * s.lode} (${d} in all); one ore to the pack${muffled ? " (muffled)" : ""}`);
      return;
    }
  }
}

// ---------------------------------------------------------------- the foes' turn

/** Hits on Wren strike the walls first (the one nearest the foes first), then her Guard, then her. */
function hitWren(s: S, n: number, mode: "hit" | "batter" | "reach", log: WorkLog, who: string): void {
  let d = n;
  if (mode !== "reach") {
    for (let b = s.len - 1; b >= 0 && d > 0; b--) {
      const w = s.built[b];
      if (!w || !isWall(w.card.id) || w.health <= 0) continue;
      const mult = mode === "batter" ? 2 : 1;
      const take = Math.min(w.health, d * mult);
      w.health -= take;
      d -= Math.ceil(take / mult);
      // the Fold is knocked flat and is laid again at the next Work: it keeps its block
      if (w.health <= 0 && w.card.id === "wall") {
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

/** What one hit of a foe's intent lands for: its size (the Fell's foes' scaled on a course of four) and the foe's rise. */
function hitSize(f: Foe, n: number): number {
  return Math.round(n * (FELL_FOES.has(f.def.id) && CFG.fellCourse > 3 ? CFG.fellFoeHit : 1)) + f.str;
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
      f.hp = Math.min(f.maxHp, f.hp + f.def.mends);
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
          for (let i = 0; i < p.times; i++) hitWren(s, hitSize(f, p.n) + hungry, p.k, log, f.def.name);
          if (f.fromNoise) s.t.lostToNoise += before - s.hp;
          log?.lines.push(`  ${f.def.name}: ${p.k} ${hitSize(f, p.n) + hungry}${p.times > 1 ? `x${p.times}` : ""}; Wren loses ${before - s.hp}`);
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
          s.due.push({ turn: s.turn + 1, foe: p.foe, level: 1, noise: false });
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
  s.dmgNow = 0;
  work(s, lays, log);
  s.t.dmg.push(s.dmgNow);
  s.t.noise = s.noise;
  if (won(s)) {
    if (s.t.digTurns > lastSeam) s.t.lastTurnDigs++;
    // What the noise had told and owed never comes in a won fight; what was dug goes on to the act's count.
    s.t.cancelled += s.due.filter((d) => d.noise).length + (s.owed > 0 ? 1 : 0);
    s.due = [];
    s.owed = 0;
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
    for (const p of a) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += w * Math.round(p.n * (FELL_FOES.has(d.id) && CFG.fellCourse > 3 ? CFG.fellFoeHit : 1)) * p.times;
  });
  return sum;
}
/** The rise a foe's pattern adds to its hits in a turn, on average. */
function meanRise(d: FoeDef): number {
  let sum = 0;
  d.acts.forEach((a, i) => {
    const w = d.cycle ? 1 / d.acts.length : d.weights![i]!;
    for (const p of a) if (p.k === "rise") sum += w * p.n;
  });
  return sum;
}
function intentThreat(f: Foe): number {
  let sum = 0;
  for (const p of f.intent ?? []) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += (p.n + f.str) * p.times;
  return sum;
}

// ---------------------------------------------------------------- the leaf

const W_HP = 2; // one point of Wren's HP against one point of a foe's
const SPIKE_VALUE = 4;
const RACE = 0.5; // the share of the foes' coming hits the leaf counts against her (the rest she guards) // a standing spike, a turn it has left to grow in (the leaf's price for a thing that pays later)

/** A turn's value: work the course on a copy, play the foes' turn as the player can read it, and score. */
export function leaf(s: S, lays: readonly Lay[]): number {
  const c = cloneS(s);
  // unread intents: the player plans against the pattern's mean
  const unread = c.foes.map((f) => f.hp > 0 && !readable(s, f));
  work(c, lays);
  if (c.foes.every((f) => f.hp <= 0)) return 1000 + W_HP * c.hp + W_HP * CFG.vOre * c.oreDug;
  c.foes.forEach((f, i) => {
    if (unread[i] && f.hp > 0) f.intent = [hit(Math.round(meanThreat(f.def) / (FELL_FOES.has(f.def.id) && CFG.fellCourse > 3 ? CFG.fellFoeHit : 1)))];
  });
  foesTurn(c);
  if (c.hp <= 0) return -1000 + c.hp;
  let v = W_HP * c.hp; // Wren's HP after the foes' turn
  // The race: what the rest of the fight will cost her. Its length is the foes' health over a turn's rough damage;
  // every turn of it costs the foes' hits, which rise; she guards a share. So a hit is worth the turns it saves.
  const dpt = 0.7 * c.len * M(c.place === "fell" ? 1 : c.place === "salt" ? 2 : 3);
  let foeHp = 0, threat = 0, rises = 0;
  for (const f of c.foes)
    if (f.hp > 0) {
      foeHp += f.hp + 0.5 * f.guard;
      threat += meanThreat(f.def) + f.str;
      rises += meanRise(f.def);
    }
  const left = foeHp / dpt;
  v -= 0.3 * foeHp + W_HP * RACE * (left * threat + (rises * left * left) / 2);
  v += W_HP * CFG.vOre * c.oreDug;
  const weight = (level: number): number => 1 + CFG.levelHp * (level - 1);
  let pending = c.owed > 0 ? weight(c.marks) : 0;
  for (const d of c.due) pending += weight(d.level);
  v -= W_HP * PLACES[c.place].arrivalCost * pending * 0.6;
  // What stands is priced over the turns it has left (at most six): what it yields a turn, less what its block
  // would have done (about one card's work). A spike's yield grows each turn, so it is priced by the turns squared.
  const placeTier = c.place === "fell" ? 1 : c.place === "salt" ? 2 : 3;
  const horizon = Math.min(6, left);
  const blockWorth = 1.2 * M(placeTier);
  for (const b of c.built) {
    if (b === null) continue;
    const id = b.card.id;
    let yields = 0;
    if (id === "wall") yields = 1.6 * M(b.card.tier);
    else if (id === "whet") yields = 1.5 * (M(placeTier + 1) - M(placeTier));
    else if (id === "lamp") yields = c.place === "salt" ? W_HP * 3 * alive(c).filter((f) => f.def.night).length : 0.15 * W_HP * threat;
    if (isWall(id)) v += 0.6 * b.health;
    v += (yields - blockWorth) * horizon + (isSpike(id) ? SPIKE_VALUE * horizon * horizon : 0);
  }
  v += blockWorth * horizon * (c.len - s.len);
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
  if (won(c) && c.hp > 0) return 1000 + W_HP * c.hp + W_HP * CFG.vOre * c.oreDug;
  const done = 1 - alive(c).reduce((a, f) => a + f.hp, 0) / Math.max(1, c.foeHpStart);
  return -1000 + 400 * done;
}

type PlaceProbe = { decisions: number; orderMatters: number; knapsackDiffers: number; knapsackWorse: number };
export type SearchStats = {
  decisions: number; arrangements: number[]; capped: number; orderGap: number[]; orderMatters: number; knapsackDiffers: number; knapsackLoss: number[];
  byPlace: Record<Place, PlaceProbe>;
  beamDecisions: number; beamWorse: number; beamGap: number[]; beamLeaves: number[];
};
const newStats = (): SearchStats => ({
  decisions: 0, arrangements: [], capped: 0, orderGap: [], orderMatters: 0, knapsackDiffers: 0, knapsackLoss: [],
  byPlace: { fell: { decisions: 0, orderMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 }, salt: { decisions: 0, orderMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 }, hall: { decisions: 0, orderMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 } },
  beamDecisions: 0, beamWorse: 0, beamGap: [], beamLeaves: [],
});
export let searchStats: SearchStats = newStats();
const SEARCH = { cap: 6000, top: 5, rollouts: 6, leafWeight: 0.3, beam: 10 };

/**
 * The engine's shape of search: the row is built from left to right, a beam of `width` partial rows kept at each
 * block, each valued by the leaf of what is laid so far. Position words only point right, so what a prefix fired is
 * final. Returns the best row found and the leaves it valued.
 */
export function beamSearch(s: S, width: number): { lays: Lay[]; v: number; leaves: number } {
  type Node = { lays: Lay[]; used: boolean[]; taken: boolean[]; v: number };
  let leaves = 1;
  const root: Node = { lays: [], used: Array<boolean>(s.len).fill(false), taken: Array<boolean>(s.hand.length).fill(false), v: leaf(s, []) };
  let best: Node = root;
  const at: Node[][] = Array.from({ length: s.len + 1 }, () => []);
  at[0]!.push(root);
  for (let b = 0; b < s.len; b++) {
    const here = at[b]!.sort((x, y) => y.v - x.v).slice(0, width);
    for (const n of here) {
      at[b + 1]!.push(n); // leave block b empty
      if (s.built[b] !== null || s.frozen[b]) continue;
      const seen = new Set<string>();
      for (let h = 0; h < s.hand.length; h++) {
        if (n.taken[h]) continue;
        const card = s.hand[h]!;
        const k = cardKey(card);
        if (seen.has(k)) continue;
        seen.add(k);
        if (!fits(s, n.used, card, b)) continue;
        const w = DEFS[card.id].width;
        const used = n.used.slice();
        for (let i = b; i < b + w; i++) used[i] = true;
        const taken = n.taken.slice();
        taken[h] = true;
        const lays = [...n.lays, { h, b }];
        const child: Node = { lays, used, taken, v: leaf(s, lays) };
        leaves++;
        if (child.v > best.v) best = child;
        at[b + w]!.push(child);
      }
    }
  }
  return { lays: best.lays, v: best.v, leaves };
}
export const beamPlayer: Player = (s) => beamSearch(s, SEARCH.beam).lays;

/** Every arrangement valued by the leaf alone: the searching player with no rollouts. With `probe`, also reads the beam against it. */
export function makeLeafPlayer(probe: boolean): Player {
  return (s) => {
    const { lays: all } = arrangements(s, SEARCH.cap);
    let best = all[0]!;
    let bestV = -Infinity;
    for (const l of all) {
      const v = leaf(s, l);
      if (v > bestV) {
        bestV = v;
        best = l;
      }
    }
    if (probe) {
      const bm = beamSearch(s, SEARCH.beam);
      searchStats.beamDecisions++;
      searchStats.beamLeaves.push(bm.leaves);
      const gap = Math.max(0, bestV - bm.v);
      searchStats.beamGap.push(gap);
      if (gap >= 10) searchStats.beamWorse++;
    }
    return best;
  };
}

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
      searchStats.byPlace[s.place].decisions++;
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
  if (gap >= 10) {
    searchStats.orderMatters++;
    searchStats.byPlace[s.place].orderMatters++;
  }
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
    searchStats.byPlace[s.place].knapsackDiffers++;
    // the knapsack set's best arrangement
    const sub = { ...s, hand: bestSet.map((h) => s.hand[h]!) } as S;
    const { lays: arr } = arrangements(sub, SEARCH.cap);
    let bv = -Infinity;
    for (const l of arr) if (l.length === bestSet.length) bv = Math.max(bv, leaf(sub, l));
    const loss = bv === -Infinity ? 0 : Math.max(0, chosenV - bv);
    searchStats.knapsackLoss.push(loss);
    if (loss >= 10) searchStats.byPlace[s.place].knapsackWorse++;
  } else searchStats.knapsackLoss.push(0);
}

// ---------------------------------------------------------------- running

export type FightResult = { fight: number; deck: string; seed: number; won: boolean; hpLost: number; hpEnd: number; turns: number; t: Totals };
const deckIndex = (deck: string): number => [...deck].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 1000;
export function playFight(fight: Fight, deck: string, seed: number, player: Player, playerRng: Rng, log: WorkLog = null, carry: Carry = {}): FightResult {
  const s = startFight(fight, deckFor(deck, fight.place), mix(seed, fight.n, deckIndex(deck)), carry);
  const hp0 = s.hp;
  while (!won(s) && !lost(s)) {
    if (log) describeTurn(s, log);
    const lays = player(s, playerRng);
    if (log) log.lines.push(`  lays: ${lays.length === 0 ? "nothing" : [...lays].sort((a, b) => a.b - b.b).map((l) => `block ${l.b + 1} ${cardName(s.hand[l.h]!)}`).join(", ")}`);
    playTurn(s, lays, log);
  }
  return { fight: fight.n, deck, seed, won: won(s) && s.hp > 0, hpLost: hp0 - Math.max(0, s.hp), hpEnd: Math.max(0, s.hp), turns: s.t.turns, t: s.t };
}
function describeTurn(s: S, log: { lines: string[] }): void {
  const stat = (b: Built): string => (b.card.id === "temper" ? ` ${s.temper}` : b.card.id === "fold" ? ` ${b.health}, Fold ${s.fold}` : b.card.id === "lightroom" ? `, Shine ${s.lightroom}` : b.card.id === "lode" ? ` Lode ${s.lode}` : b.card.id === "wall" ? ` ${b.health}` : "");
  log.lines.push(`Turn ${s.turn}. Wren ${s.hp}/${s.maxHp}. Course ${s.len} blocks: ${s.built.map((b, i) => (b ? `[${i + 1}: ${cardName(b.card)}${stat(b)}]` : s.frozen[i] ? `[${i + 1}: rime]` : `[${i + 1}]`)).join(" ")}. Seam: ${s.seamOre} ore. Noise ${s.noise} (level ${s.marks}).`);
  for (const f of s.foes)
    if (f.hp > 0)
      log.lines.push(`  ${f.def.name} ${f.hp}/${f.maxHp}${f.guard ? ` guard ${f.guard}` : ""}${f.str ? ` +${f.str}` : ""}${f.justIn ? " (just in)" : ""}: ${readable(s, f) ? (f.intent ?? []).map((p) => (p.k === "call" ? `call ${p.foe}` : "times" in p ? `${p.k} ${hitSize(f, p.n)}${p.times > 1 ? `x${p.times}` : ""}` : `${p.k} ${p.n}`)).join(" + ") : "? (unread)"}`);
  if (s.due.length) log.lines.push(`  told: ${s.due.map((d) => `${FOES[d.foe]!.name}${d.level > 1 ? ` at noise level ${d.level}` : ""} around turn ${d.turn}`).join(", ")}`);
  log.lines.push(`  hand: ${s.hand.map(cardName).join(", ")}`);
}

const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;
const pct = (xs: number[], q: number): number => {
  if (xs.length === 0) return 0;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(q * a.length))]!;
};
const mean = (xs: number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);

/** DESIGN 5.5's growth: damage a turn over the last third of a fight against the first third. Null under three turns or with a first third of nothing. */
function growthOf(dmg: readonly number[]): number | null {
  const k = Math.floor(dmg.length / 3);
  if (k === 0) return null;
  const first = mean(dmg.slice(0, k));
  const last = mean(dmg.slice(dmg.length - k));
  return first <= 0 ? null : last / first;
}
/** The median health of a place's foes, over its fights: what the best turn is read against. */
function medianFoeHp(place: Place): number {
  return pct(FIGHTS.filter((f) => f.place === place).flatMap((f) => f.foes.map((id) => baseHp(FOES[id]!))), 0.5);
}

type Summary = Record<string, number>;
function summarize(rs: readonly FightResult[]): Summary {
  const n = rs.length;
  const w = rs.filter((r) => r.won);
  const turns = rs.reduce((a, r) => a + r.turns, 0);
  const sum = (f: (r: FightResult) => number): number => rs.reduce((a, r) => a + f(r), 0);
  const growth = rs.map((r) => growthOf(r.t.dmg)).filter((g): g is number => g !== null);
  const big = rs.map((r) => Math.max(0, ...r.t.dmg) / medianFoeHp(FIGHTS[r.fight - 1]!.place));
  const chan = { tools: sum((r) => r.t.chan.tools), walls: sum((r) => r.t.chan.walls), light: sum((r) => r.t.chan.light), ore: sum((r) => r.t.chan.ore) };
  const all = chan.tools + chan.walls + chan.light + chan.ore;
  return {
    fights: n, won: w.length, winRate: round(w.length / Math.max(1, n), 3),
    hpLost: round(sum((r) => r.hpLost) / Math.max(1, n), 1),
    hpLostWon: round(w.reduce((a, r) => a + r.hpLost, 0) / Math.max(1, w.length), 1),
    turns: round(turns / Math.max(1, n), 2), ore: round(sum((r) => r.t.ore) / Math.max(1, n), 2),
    arrivals: round(sum((r) => r.t.arrivals) / Math.max(1, n), 2), cancelled: round(sum((r) => r.t.cancelled) / Math.max(1, n), 2),
    hpLostToArrivals: round(sum((r) => r.t.lostToNoise) / Math.max(1, n), 1), noise: round(sum((r) => r.t.noise) / Math.max(1, n), 1),
    built: round(sum((r) => r.t.built) / Math.max(1, n), 2), digShare: round(rs.filter((r) => r.t.ore > 0).length / Math.max(1, n), 3),
    lastTurnDigShare: round(sum((r) => r.t.lastTurnDigs) / Math.max(1, sum((r) => r.t.digTurns)), 3),
    spikeShare: round(rs.filter((r) => r.t.spikes > 0).length / Math.max(1, n), 3),
    fizzlesPerFight: round(sum((r) => r.t.fizzles) / Math.max(1, n), 2),
    blocksFullShare: round(sum((r) => r.t.blocksFull) / Math.max(1, turns), 3),
    handShortShare: round(sum((r) => r.t.handShort) / Math.max(1, turns), 3),
    growthMedian: round(pct(growth, 0.5), 2), growthFights: growth.length, growth2xShare: round(growth.filter((g) => g >= 2).length / Math.max(1, growth.length), 3),
    bigTurnMedian: round(pct(big, 0.5), 2),
    toolsShare: round(chan.tools / Math.max(1, all), 3), wallsShare: round(chan.walls / Math.max(1, all), 3), lightShare: round(chan.light / Math.max(1, all), 3), oreShare: round(chan.ore / Math.max(1, all), 3),
  };
}

const PLAYERS: Record<string, () => Player> = {
  random: () => randomPlayer,
  greedy: () => greedyPlayer,
  beam: () => beamPlayer,
  leaf: () => makeLeafPlayer(true),
  leafplain: () => makeLeafPlayer(false),
  search: () => makeSearchPlayer(true),
};
function run(player: string, fights: readonly Fight[], decks: readonly string[], seeds: readonly number[]): FightResult[] {
  const p = PLAYERS[player]!();
  const out: FightResult[] = [];
  for (const seed of seeds)
    for (const fight of fights)
      for (const deck of decks) out.push(playFight(fight, deck, seed, p, new Rng(mix(seed, fight.n, deckIndex(deck), player.length))));
  return out;
}
const probesOut = (st: SearchStats): Record<string, unknown> => ({
  decisions: st.decisions,
  arrangementsPerTurn: { median: pct(st.arrangements, 0.5), p90: pct(st.arrangements, 0.9), max: pct(st.arrangements, 1), capped: st.capped },
  orderMattersShare: round(st.orderMatters / Math.max(1, st.decisions), 3),
  orderGapLeaf: { median: round(pct(st.orderGap, 0.5), 1), p90: round(pct(st.orderGap, 0.9), 1) },
  knapsackDiffersShare: round(st.knapsackDiffers / Math.max(1, st.decisions), 3),
  knapsackWorseShare: round(st.knapsackLoss.filter((x) => x >= 10).length / Math.max(1, st.decisions), 3),
  byPlace: Object.fromEntries(Object.entries(st.byPlace).map(([p, x]) => [p, { decisions: x.decisions, orderMattersShare: round(x.orderMatters / Math.max(1, x.decisions), 3), knapsackDiffersShare: round(x.knapsackDiffers / Math.max(1, x.decisions), 3), knapsackWorseShare: round(x.knapsackWorse / Math.max(1, x.decisions), 3) }])),
  beam: { decisions: st.beamDecisions, width: SEARCH.beam, worseShare: round(st.beamWorse / Math.max(1, st.beamDecisions), 3), gapLeafP90: round(pct(st.beamGap, 0.9), 1), leavesMedian: pct(st.beamLeaves, 0.5), leavesP90: pct(st.beamLeaves, 0.9), leavesMax: pct(st.beamLeaves, 1) },
  units: "leaf units: 2 is one point of Wren's health, 1 one point of a foe's; a gap of 10 or more counts",
});

const ELITES_AND_BOSSES = FIGHTS.filter((f) => f.kind !== "ordinary");

type Out = Record<string, unknown>;
const tick = (t0: number, what: string): void => void process.stderr.write(`${what}: ${Math.round((Date.now() - t0) / 1000)} s\n`);

/** The twenty fights, an archetype's deck for each place, every player on the same fights and seeds. */
function modeTable(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  searchStats = newStats();
  const table = (rs: FightResult[]): Out => ({
    all: summarize(rs),
    byPlace: Object.fromEntries((["fell", "salt", "hall"] as Place[]).map((p) => [p, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.place === p))])),
    byKind: Object.fromEntries(["ordinary", "elite", "boss"].map((k) => [k, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.kind === k))])),
    byDeck: Object.fromEntries(ARCHETYPES.map((a) => [a, summarize(rs.filter((r) => r.deck === a))])),
    bosses: Object.fromEntries(FIGHTS.filter((f) => f.kind === "boss").map((f) => [f.n, summarize(rs.filter((r) => r.fight === f.n)).winRate])),
  });
  const res: Out = {};
  for (const name of players) {
    res[name] = table(run(name, FIGHTS, ARCHETYPES, seeds));
    tick(t0, `table ${name}`);
  }
  return {
    population: `${FIGHTS.length} fights x ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds = ${FIGHTS.length * ARCHETYPES.length * seeds.length} fights a player; each fight alone at the place's full health`,
    players: res, probes: probesOut(searchStats),
  };
}

/**
 * DESIGN 5.5's reading: the starter plus one spike against the starter alone, on the Fell's elite and boss; then each
 * archetype's own deck with its spike and with a Pick in its place, on the Salt's and the Hall's elites and bosses.
 */
function modeSpikes(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const fell = ELITES_AND_BOSSES.filter((f) => f.place === "fell");
  const later = ELITES_AND_BOSSES.filter((f) => f.place !== "fell");
  const res: Out = {};
  for (const name of players) {
    const arms: Record<string, Summary> = {};
    for (const deck of ["starter", ...SPIKES.map((c) => `starter+${c}`)]) arms[deck] = summarize(run(name, fell, [deck], seeds));
    for (const a of ARCHETYPES) {
      arms[`${a} deck, a Pick for its spike`] = summarize(run(name, later, [`${a}-nospike`], seeds));
      arms[`${a} deck`] = summarize(run(name, later, [a], seeds));
    }
    res[name] = arms;
    tick(t0, `spikes ${name}`);
  }
  return {
    population: `starter arms: the Fell's elite and boss x ${seeds.length} ${pool} seeds = ${fell.length * seeds.length} fights an arm; deck arms: the Salt's and the Hall's elites and bosses x ${seeds.length} = ${later.length * seeds.length} fights an arm`,
    arms: res,
  };
}

/** The spike arms under each ring rule, arrival weight and payoff size: draft numbers are picked from this, not argued. */
function modeGrid(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const keep = { ...CFG };
  const res: Out = {};
  for (const ringRule of ["count", "flat"] as const)
    for (const [levelHp, levelHit] of [[0.3, 2], [0.15, 1]] as const)
      for (const [foldStep, pulse] of [[2, 3], [4, 5]] as const) {
        Object.assign(CFG, { ring: ringRule, levelHp, levelHit, foldStep, pulse });
        res[`ring ${ringRule}; level +${levelHp * 100}% health, +${levelHit} a hit; fold step ${foldStep}, pulse ${pulse}`] = modeSpikes(seeds, pool, players, t0)["arms"];
      }
  Object.assign(CFG, keep);
  return { population: `as the spike arms, ${seeds.length} ${pool} seeds`, grid: res };
}

/** The Fell's copy probes under the decided starter and under draft-1's. */
function modeStarter(seeds: readonly number[], pool: string, t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const res: Out = {};
  for (const old of [false, true]) {
    CFG.oldStarter = old;
    searchStats = newStats();
    const rs = run("search", fell, ["starter"], seeds);
    res[old ? "draft-1's starter" : "the starter as decided"] = { result: summarize(rs), probes: (probesOut(searchStats)["byPlace"] as Out)["fell"] };
    tick(t0, old ? "starter old" : "starter new");
  }
  CFG.oldStarter = false;
  return { population: `the Fell's ${fell.length} fights x ${seeds.length} ${pool} seeds, the starter alone, the searching player`, starters: res };
}

/** Fork F5's first reading: the Fell's fights on three blocks and on four, the starter and the Fell's four decks, the searching player's probes. */
function modeFell(seeds: readonly number[], pool: string, t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const res: Out = {};
  const keep = { ...CFG };
  for (const [blocks, resized] of [[3, false], [4, false], [4, true]] as const) {
    CFG.fellCourse = blocks;
    CFG.fellFoeHp = resized ? keep.fellFoeHp : 1;
    CFG.fellFoeHit = resized ? keep.fellFoeHit : 1;
    searchStats = newStats();
    const rs = run("search", fell, ["starter", ...ARCHETYPES], seeds);
    const s = summarize(rs);
    res[`${blocks} blocks${resized ? `, the Fell's foes at ${keep.fellFoeHp} of their health and ${keep.fellFoeHit} of their hits` : ", draft-1's foes"}`] = { winRate: s["winRate"], hpLost: s["hpLost"], turns: s["turns"], digShare: s["digShare"], blocksFullShare: s["blocksFullShare"], probes: (probesOut(searchStats)["byPlace"] as Out)["fell"], arrangementsPerTurn: probesOut(searchStats)["arrangementsPerTurn"] };
    tick(t0, `fell ${blocks}${resized ? " resized" : ""}`);
  }
  Object.assign(CFG, keep);
  return { population: `the Fell's ${fell.length} fights x 5 decks (the starter and the Fell's four) x ${seeds.length} ${pool} seeds = ${fell.length * 5 * seeds.length} fights a setting, the searching player`, fell: res };
}

/** The last fight with each kit (story 7.4), each archetype's Hall deck. */
function modeKit(seeds: readonly number[], pool: string, t0: number): Out {
  const kits: readonly (readonly Piece[])[] = [[], ["dew", "song"], ["colour", "warmth"], ["dew", "colour"], ["dew", "song", "colour"], ["song", "colour", "warmth"], ["dew", "song", "colour", "warmth"]];
  const stowe = FIGHTS[19]!;
  const res: Record<string, Record<string, number>> = {};
  for (const kit of kits) {
    const row: Record<string, number> = {};
    for (const a of ARCHETYPES) row[a] = summarize(run("search", [{ ...stowe, kit }], [a], seeds)).winRate!;
    res[kit.length === 0 ? "the pin alone" : kit.join(", ")] = row;
    tick(t0, `kit ${kit.join("+") || "none"}`);
  }
  return { population: `Aldous Stowe x ${seeds.length} ${pool} seeds a cell, each archetype's Hall deck, the searching player`, kit: res };
}

/** The dig with and without its noise, and with ore valued and not: what the bill holds back. */
function modeSilent(seeds: readonly number[], pool: string, t0: number): Out {
  const res: Out = {};
  const row = (s: Summary): Out => ({ winRate: s["winRate"], hpLost: s["hpLost"], digShare: s["digShare"], ore: s["ore"], arrivals: s["arrivals"], hpLostToArrivals: s["hpLostToArrivals"], lastTurnDigShare: s["lastTurnDigShare"] });
  for (const silent of [false, true]) {
    CFG.silentDig = silent;
    res[silent ? "digging makes no noise" : "as decided"] = row(summarize(run("leafplain", FIGHTS, ARCHETYPES, seeds)));
    tick(t0, silent ? "dig silent" : "dig loud");
  }
  CFG.silentDig = false;
  CFG.vOre = 0;
  res["as decided, a player who gives ore no value"] = row(summarize(run("leafplain", FIGHTS, ARCHETYPES, seeds)));
  CFG.vOre = 4;
  return { population: `${FIGHTS.length} fights x ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds, the leaf player (every arrangement, no rollouts)`, dig: res };
}

/**
 * An act played in order with one deck: health carried (a quarter healed between fights) and the act's noise carried.
 * The same player twice: one that values ore (it digs) and one that does not.
 */
function modeChain(seeds: readonly number[], pool: string, t0: number): Out {
  const res: Out = {};
  for (const place of ["fell", "salt", "hall"] as Place[]) {
    const act = FIGHTS.filter((f) => f.place === place);
    const row: Out = {};
    for (const v of [4, 0]) {
      CFG.vOre = v;
      const p = makeLeafPlayer(false);
      let cleared = 0, ore = 0, arrivals = 0, lostToNoise = 0, noiseEnd = 0, hpAtBoss = 0, reachedBoss = 0, fights = 0, runs = 0;
      for (const deck of ARCHETYPES)
        for (const seed of seeds) {
          runs++;
          let hp = PLACES[place].hp;
          let actNoise = 0;
          let alive = true;
          for (const fight of act) {
            if (fight.kind === "boss") {
              reachedBoss++;
              hpAtBoss += hp;
            }
            const r = playFight(fight, deck, seed, p, new Rng(mix(seed, fight.n, v)), null, { hp, actNoise });
            fights++;
            ore += r.t.ore;
            arrivals += r.t.arrivals;
            lostToNoise += r.t.lostToNoise;
            actNoise += r.t.dugNoise;
            if (!r.won) {
              alive = false;
              break;
            }
            hp = Math.min(PLACES[place].hp, r.hpEnd + Math.round(PLACES[place].hp / 4));
          }
          if (alive) cleared++;
          noiseEnd += actNoise;
        }
      row[v === 4 ? "digs (ore valued at 4 health)" : "gives ore no value"] = {
        acts: runs, actCleared: round(cleared / runs, 3), reachedBoss: round(reachedBoss / runs, 3), healthAtBoss: round(hpAtBoss / Math.max(1, reachedBoss), 1),
        oreAnAct: round(ore / runs, 1), noiseAnAct: round(noiseEnd / runs, 1), arrivalsAFight: round(arrivals / fights, 2), healthLostToArrivalsAnAct: round(lostToNoise / runs, 1),
      };
    }
    res[place] = row;
    tick(t0, `chain ${place}`);
  }
  CFG.vOre = 4;
  return { population: `each act's 7 fights in order, ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds = ${ARCHETYPES.length * seeds.length} acts a cell; the leaf player; a quarter of full health healed between fights; no forge, no rewards`, chain: res };
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      mode: { type: "string", default: "table" }, seeds: { type: "string", default: "25" }, pool: { type: "string", default: "dev" },
      trace: { type: "string" }, deck: { type: "string", default: "edge" }, players: { type: "string" }, seed: { type: "string", default: "0" },
      ring: { type: "string" }, "level-hp": { type: "string" }, "level-hit": { type: "string" }, "fold-step": { type: "string" }, pulse: { type: "string" }, "foe-hp": { type: "string" },
    },
  });
  if (values.ring !== undefined) CFG.ring = values.ring as typeof CFG.ring;
  if (values["level-hp"] !== undefined) CFG.levelHp = Number(values["level-hp"]);
  if (values["level-hit"] !== undefined) CFG.levelHit = Number(values["level-hit"]);
  if (values["fold-step"] !== undefined) CFG.foldStep = Number(values["fold-step"]);
  if (values.pulse !== undefined) CFG.pulse = Number(values.pulse);
  if (values["foe-hp"] !== undefined) CFG.foeHp = Number(values["foe-hp"]);
  const pool = values.pool === "confirm" ? "confirm" : "dev";
  if (values.trace !== undefined) {
    const fight = FIGHTS[Number(values.trace) - 1]!;
    const log = { lines: [] as string[] };
    const seed = seedsOf("dev", Number(values.seed) + 1)[Number(values.seed)]!;
    const who = values.players ?? "search";
    const r = playFight(fight, values.deck!, seed, who === "search" ? makeSearchPlayer(false) : who === "leaf" ? makeLeafPlayer(false) : PLAYERS[who]!(), new Rng(mix(seed, 7)), log);
    console.log(log.lines.join("\n"));
    console.log(`Result: ${r.won ? "won" : "lost"} in ${r.turns} turns, Wren lost ${r.hpLost}, ore ${r.t.ore}, noise ${r.t.noise}, arrivals ${r.t.arrivals}, told and never came ${r.t.cancelled}; damage by turn ${r.t.dmg.join(", ")}`);
    return;
  }
  // "mode[@pool][:seeds]" jobs, all under one hold of the lock: --mode table:25,spikes:50,spikes@confirm:50
  const jobs = values.mode!.split(",").map((m) => {
    const [head, n] = m.split(":");
    const [name, at] = head!.split("@");
    const p = at === "confirm" ? "confirm" : at === "dev" ? "dev" : pool;
    return { name: name!, key: head!, pool: p, seeds: seedsOf(p, Number(n ?? values.seeds)) };
  });
  await withSlots(1, async () => {
    const t0 = Date.now();
    const out: Out = { config: { ...CFG }, search: SEARCH };
    for (const job of jobs) {
      const players = values.players?.split(",");
      out[job.key] =
        job.name === "table" ? modeTable(job.seeds, job.pool, players ?? ["random", "greedy", "beam", "leaf", "search"], t0)
        : job.name === "spikes" ? modeSpikes(job.seeds, job.pool, players ?? ["leaf", "search"], t0)
        : job.name === "grid" ? modeGrid(job.seeds, job.pool, players ?? ["leaf"], t0)
        : job.name === "starter" ? modeStarter(job.seeds, job.pool, t0)
        : job.name === "fell" ? modeFell(job.seeds, job.pool, t0)
        : job.name === "kit" ? modeKit(job.seeds, job.pool, t0)
        : job.name === "silent" ? modeSilent(job.seeds, job.pool, t0)
        : job.name === "chain" ? modeChain(job.seeds, job.pool, t0)
        : `unknown mode ${job.name}`;
    }
    out["seconds"] = Math.round((Date.now() - t0) / 1000);
    console.log(JSON.stringify(out, null, 1));
  }, { what: "delve T3 synthesis course sim" });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
