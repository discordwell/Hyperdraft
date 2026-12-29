// The Beast's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's keywords
// and popouts, and the ask box read. Each term is a word the game's cards, trophies, foes or rules say with one meaning.
//
// - `short` is the popout, `page` the mechanic's page, a line each, in the rules' own words. Every number is read from
//   the pack and the game's tuning (pack.ts), and the rules a term names state it (`wiki.term-figures`).
// - `makes` and `reads` come from the pack's data through `reading`: what each word a card says to the cage or the
//   dare makes and reads (`CARD_WORDS`, one row for every word, so a new word states its terms), and what each trophy
//   does (`TROPHY_TERMS`). `wiki.term-makers` holds them to the engine's fights.
// - A page's lines say nothing its `short`, its questions or its lists of makers and readers say: the three stand on it
//   together (2026-12-23: 38 sentences stood there twice).

import type { CardDef, Game, RelicDef } from "../../../packages/core/src/index.ts";
import { dealsOf, topTier } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading, Side, Unseen, Way } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { FIELD_NAME } from "../mechanics/cage/field-words.ts";
import { keptNames } from "../mechanics/cage/ops/giveaway.ts";
import { CHILLS_TIP } from "../mechanics/cage/ops/dread.ts";
import { GIVES_HYPE, onCameraNow } from "../mechanics/cage/ops/show.ts";
import { statusNames } from "../mechanics/cage/rules.ts";
import { harder } from "../mechanics/cage/words.ts";
import type { CageCardEv, TrophyKey } from "../mechanics/types.ts";
import { bagFree, bossPays, bossesBefore, cage, cardName, cellOf, dare, dareSizes, doorPrice, hardCard, hardPays, listedAnd, numberWord, readMakes, restHeals, storesOffer } from "./pack.ts";
import { QUESTIONS } from "./questions.ts";

const GAME = "beast";

/** What Loud is, in one wording wherever it is said short: a tip, the book, the words of the wiki (entries.ts). */
export const LOUD_SAYS = "After the card, everything else, loose or in the cage, takes this much Fright. What the card itself frightens has it in the card's number already.";

/** Every term's id, so the reading and the rows name one list. A status's term has its status's id. */
export const T = {
  fright: "fright",
  panic: "panic",
  push: "push",
  bars: "bars",
  cage: "cage",
  door: "door",
  cell: "cell",
  hold: "hold-the-door",
  burst: "burst",
  field: "antimemetic-field",
  offAir: "off-the-air",
  calm: "calm",
  loud: "loud",
  quiet: "quiet",
  loose: "loose",
  hiding: "hiding",
  intent: "intent",
  cls: "class",
  hype: "hype",
  spooked: "spooked",
  jittery: "more-fright",
  camera: "on-camera",
  creeped: "chills",
  guest: "counts-as-2",
  mark: "mark",
  used: "used-up",
  dare: "dare",
  forfeit: "forfeit",
  prize: "prize",
  money: "prize-money",
  block: "block",
  cornered: "cornered",
  starstruck: "starstruck",
  counted: "grit",
  bag: "bag",
  rest: "rest",
  read: "read",
  shop: "shop",
  map: "map",
  trophy: "trophy",
  hard: "hard",
  bonus: "bonus",
  sponsor: "sponsor",
} as const;
type TermId = (typeof T)[keyof typeof T];

// ---- the reading: what makes and reads each term, from the pack's data ------------------------------------------------

/**
 * What a word a card says to the cage makes and reads, by the word (mechanics/types.ts says what each does): `makes` in
 * the card's own play, `later` what a power makes later in the fight (at a turn's start, a door, a run-in), `clears`
 * what the word takes off again before the card is done (Mic Drop calms the cage after what it frightens runs in), and for a status,
 * whom it is given to and how.
 */
type Says = {
  readonly makes?: readonly TermId[];
  readonly later?: readonly TermId[];
  readonly clears?: readonly TermId[];
  readonly reads?: readonly TermId[];
  readonly on?: Side;
  readonly ways?: readonly Way[];
};

/** Fright on a thing: past its nerve it is panic (cage.panic). A thing it brings to its nerve runs in as the card ends, and pushes (`RUN_IN`). */
const SCARE: Says = { makes: [T.fright, T.panic] };
const BARS: Says = { makes: [T.bars] };
const HYPE: Says = { makes: [T.hype] };
const CREEP: Says = { makes: [T.creeped] };
const NONE: Says = {};
const scare = (...reads: TermId[]): Says => ({ ...SCARE, reads });

/** What a card that counts the kinds of mark on a thing reads: the word, and each mark with a page of its own. */
const MARKS = [T.mark, T.cornered, T.spooked, T.starstruck, T.jittery, T.camera, T.creeped, T.guest] as const;

/** Each word a card says to the cage. The record holds every word: one added to the cage must say its terms here. */
export const CARD_WORDS: Readonly<Record<CageCardEv, Says>> = {
  aimed: NONE,
  scare: SCARE,
  spook: { makes: [T.spooked] },
  star: { makes: [T.starstruck], on: "foes", ways: ["puts", "adds"] },
  prize: { makes: [T.prize] },
  scareByHype: scare(T.hype),
  scareByPush: scare(T.push),
  scareByStatuses: scare(...MARKS),
  doubleFright: scare(T.fright),
  // Its Loud number: every word but `loud` itself is read before it (cardRoles reads n).
  loud: NONE,
  scareLoose: SCARE,
  bars: BARS,
  hype: HYPE,
  draw: NONE,
  calm: { reads: [T.panic] },
  // What a calm pays, by the panic it took off.
  barsByCalm: { makes: [T.bars], reads: [T.panic] },
  drawByCalm: { reads: [T.panic] },
  scaffold: { later: [T.bars], reads: [T.bars] },
  echo: { later: [T.fright] },
  wild: { later: [T.hype] },
  amp: NONE,
  megaphone: { later: [T.fright], reads: [T.hype] },
  louder: NONE,
  cooldown: { makes: [T.block], reads: [T.hype] },
  doubleHype: { makes: [T.hype], reads: [T.hype] },
  scareByNoise: scare(T.loud),
  double: { makes: [T.bars], reads: [T.bars] },
  rattle: scare(T.bars),
  blockByBars: { makes: [T.block], reads: [T.bars] },
  barsByPush: { makes: [T.bars], reads: [T.push] },
  drawByHeads: { reads: [T.guest] },
  barsByClasses: { makes: [T.bars], reads: [T.cls] },
  // The thing runs in now, at its nerve: no panic.
  runNow: { makes: [T.fright, T.push] },
  shutNow: NONE,
  lockOne: { reads: [T.push] },
  dared: NONE,
  // The pool's words (mechanics/types.ts POOL_WORDS), by family.
  jitter: { makes: [T.jittery] },
  jitterLoose: { makes: [T.jittery] },
  rile: { makes: [T.cornered] },
  scareByStar: scare(T.starstruck),
  unstar: { reads: [T.starstruck] },
  uncount: { reads: [T.cornered, T.counted] },
  hushNext: NONE,
  drawMore: NONE,
  // A thing that gives Hype gives it to each card whose Fright or Loud reaches it, the card's own Loud first.
  onCamera: { makes: [T.camera, T.hype] },
  onCameraLoose: { makes: [T.camera, T.hype] },
  stream: { later: [T.hype], reads: [T.loose] },
  hypeByNoise: { makes: [T.hype], reads: [T.loud] },
  hypeBlock: { later: [T.block], reads: [T.hype] },
  hypeByLoose: HYPE,
  hypeTurn: { later: [T.hype] },
  hypeMore: { later: [T.hype] },
  trend: HYPE,
  hypeByHits: { later: [T.hype] },
  hypeHolds: { reads: [T.hype, T.hold] },
  // Each card that gives Hype is louder by it, the card's own Hype after it too.
  hypeLoud: NONE,
  premiere: scare(T.hype),
  mosh: scare(T.panic),
  stack: { later: [T.bars] },
  loudUp: NONE,
  catcher: NONE,
  calmAfter: { clears: [T.panic], reads: [T.panic] },
  loudAsTop: NONE,
  // All the Loud of the cards before it, on everything.
  saves: scare(T.loud),
  // The noise of the cards after it, as bars.
  wall: { later: [T.bars], reads: [T.loud] },
  creep: CREEP,
  creepLoose: CREEP,
  eitherSide: { makes: [T.creeped], reads: [T.push] },
  doubleCreep: { makes: [T.creeped], reads: [T.creeped] },
  doubleCreepLoose: { makes: [T.creeped], reads: [T.creeped] },
  haunt: { later: [T.creeped] },
  hauntTwo: { later: [T.creeped] },
  // The stack lands as Fright now, and then the thing has none.
  tickNow: { ...scare(T.creeped), clears: [T.creeped] },
  scareByCreep: scare(T.creeped),
  creepByFright: { makes: [T.creeped], reads: [T.fright] },
  blockByCreep: { makes: [T.block], reads: [T.creeped] },
  copyCreep: { makes: [T.creeped], reads: [T.creeped] },
  contagion: { later: [T.creeped], reads: [T.creeped] },
  creepGrows: { later: [T.creeped], reads: [T.creeped] },
  creepGrowsNow: { makes: [T.creeped], later: [T.creeped], reads: [T.creeped] },
  doubleTick: { later: [T.fright], reads: [T.creeped] },
  creepLooseByNoise: { makes: [T.creeped], reads: [T.loud] },
  alone: { later: [T.fright] },
  guest: { makes: [T.guest] },
  blockByHeads: { makes: [T.block], reads: [T.guest] },
  hypeByHeads: { makes: [T.hype], reads: [T.guest] },
  barsByHeads: { makes: [T.bars], reads: [T.guest] },
  barsOnRun: { later: [T.bars], reads: [T.push] },
  scareClass: scare(T.cls),
  passOn: scare(T.fright),
  passBoth: scare(T.fright),
  scareRun: SCARE,
  scareRunUp: SCARE,
  scareByLoose: SCARE,
  scareByGuests: scare(T.guest),
  scareByShut: SCARE,
  usedUpOn: { makes: [T.used] },
  // It runs in at the Fright it has, which is no more than its nerve: no panic.
  // With nobody in the cage the bars are his Block (2026-12-24).
  swap: { makes: [T.block], reads: [T.push, T.bars] },
  swapNear: { makes: [T.block], reads: [T.push, T.bars] },
  runAgain: { reads: [T.panic] },
  // Never past its nerve, so no panic; it lands as the turn ends, if the cage bursts.
  stampede: { later: [T.fright], reads: [T.push] },
  payIn: { reads: [T.fright, T.money] },
  giveMoney: { reads: [T.money] },
  letIn: { reads: [T.money] },
  letInByHeads: { reads: [T.cage, T.money] },
  stepBack: { reads: [T.push], clears: [T.panic] },
  stepBackHalf: { reads: [T.push], clears: [T.panic] },
  moveOut: NONE,
  moveIn: { later: [T.push] },
  // The clean break: no Fright goes past a nerve, or what would goes on, or its noise panics nothing.
  stopAtNerve: { clears: [T.panic] },
  passOver: { makes: [T.fright], clears: [T.panic] },
  softNoise: { clears: [T.panic] },
  barsByClean: { makes: [T.bars], reads: [T.panic] },
  blockByCalm: { makes: [T.block], reads: [T.panic] },
  soothe: { reads: [T.panic, T.push] },
  sootheRoom: { reads: [T.panic, T.push] },
  edge: { reads: [T.fright] },
  spareExact: { reads: [T.bars, T.push] },
  backIfCalm: { reads: [T.panic] },
  blockHolds: { reads: [T.block, T.push] },
  releaseOne: { reads: [T.push] },
  releaseNear: { reads: [T.push] },
  barsByOut: { makes: [T.bars], reads: [T.push] },
  blockToBars: { makes: [T.bars], reads: [T.block] },
  brawl: { reads: [T.push] },
  drawByCells: NONE,
  barsByDrew: BARS,
  barsByCaught: BARS,
  barsByCaughtAgain: BARS,
  barsUp: NONE,
  shutFit: { reads: [T.bars, T.push] },
  tug: { makes: [T.bars], reads: [T.push, T.loose] },
  ajar: { reads: [T.bars] },
  barsNextByHeads: { later: [T.bars], reads: [T.guest] },
  jam: { reads: [T.push] },
  jamLeast: { reads: [T.push] },
  scareByUsed: scare(T.used),
  barsByUsed: { makes: [T.bars], reads: [T.used] },
  scareLooseByUsed: scare(T.used),
  giveAll: { makes: [T.used] },
  giveaway: { later: [T.fright], reads: [T.used] },
  blockByUsed: { makes: [T.block], reads: [T.used] },
  drawByGiven: NONE,
  clearName: { makes: [T.used, T.block] },
  // Its Loud is by what it gives away, so its face's own is none: the noise lands all the same.
  scareByTurns: SCARE,
  scareFirst: SCARE,
  scareByDrawn: SCARE,
  barsByDrawn: BARS,
  barsNext: { later: [T.bars] },
  barsAfter: { later: [T.bars] },
  keepBlock: { reads: [T.block] },
  blockByPlays: { makes: [T.block] },
  barsByPlays: BARS,
  quietTwice: NONE,
  trade: NONE,
  drawTraded: NONE,
  barsByTraded: BARS,
  drawFewer: NONE,
  leftBack: NONE,
  hypeByLeft: { later: [T.hype] },
  blockByLeft: { later: [T.block] },
  creepByQuiet: CREEP,
  leftAlone: { reads: [T.fright] },
  // The next hit is one more card aimed at it: what answers it is the thing's Jittery and a trophy's, not the card's own.
  aimAgain: NONE,
  scareByAims: SCARE,
  hypeByMarks: { makes: [T.hype], reads: MARKS },
  scareByLost: scare(T.cornered, T.counted),
  prizeBack: { makes: [...SCARE.makes!, T.prize], reads: [T.intent] },
  scareByStars: scare(T.starstruck),
  unstarLoose: { reads: [T.starstruck] },
  scareByBlow: scare(T.intent),
  pickDraw: { reads: [T.hype] },
  pickUsed: { reads: [T.used] },
  pickNew: NONE,
  pickNewBetter: NONE,
  backByHeads: { reads: [T.loud, T.guest] },
  betterByHeads: { reads: [T.loud, T.guest] },
};

/** The words, core's and the cage's, that ask the player a choice before the card goes on: put a card back, use one up from the hand, look at the pile, discard some, name the cards to use up, pick one from a page. */
const CHOICES: ReadonlySet<string> = new Set(["topdeck", "exhaustFromHand", "scry", "trade", "clearName", "pickDraw", "pickUsed", "pickNew", "pickNewBetter", "backByHeads", "betterByHeads"]);
const asksOf = (o: { readonly op: string; readonly ev?: string }): boolean => CHOICES.has(o.op === "mech" ? (o.ev ?? "") : o.op);

/** When a card makes a term: in its play before any choice it asks, after that choice (the act's end, its own use-up), or later in the fight (a power). */
type When = "play" | "after a choice" | "later";

/** What a card makes at a tier, and when; and what it reads. */
function cardSays(def: CardDef, tier: number): { readonly made: ReadonlyMap<TermId, When>; readonly reads: readonly TermId[] } {
  const made = new Map<TermId, When>();
  const reads: TermId[] = [];
  if (def.type === "junk") return { made: made.set(T.used, "play"), reads };
  const face = tier > 0 ? def.upgraded : def.base;
  const asks = face.effect.some(asksOf);
  const end: When = asks ? "after a choice" : "play";
  const rank: Readonly<Record<When, number>> = { play: 0, "after a choice": 1, later: 2 };
  const make = (term: TermId, when: When) => {
    const was = made.get(term);
    if (was === undefined || rank[when] < rank[was]) made.set(term, when);
  };
  let now: When = "play";
  const cleared: TermId[] = [];
  for (const o of face.effect) {
    const op = o as { readonly op: string; readonly id?: string; readonly ev?: string; readonly n?: number };
    if (asksOf(op)) now = "after a choice";
    if (op.op === "block") make(T.block, now);
    if (op.op === "exhaustFromHand") make(T.used, "after a choice");
    if (op.op !== "mech") continue;
    if (op.id === "dare") {
      // A dare card opens a dare, and reads those open for its forfeit (dare.step).
      make(T.dare, now);
      reads.push(T.dare);
    }
    if (op.id !== "cage" || op.ev === undefined) continue;
    const says = CARD_WORDS[op.ev as CageCardEv];
    if (says === undefined) throw new Error(`${def.name} says the word ${op.ev} to the cage, which CARD_WORDS has no row for`);
    for (const t of says.makes ?? []) make(t, now);
    for (const t of says.later ?? []) make(t, "later");
    reads.push(...(says.reads ?? []));
    cleared.push(...(says.clears ?? []));
    // Its Loud lands on everything not shut in, in the cage or out (cage.loud).
    if (op.ev === "loud" && (op.n ?? 0) > 0) for (const t of SCARE.makes!) make(t, now);
  }
  // A thing a card brings to its nerve runs into the cage as the card ends, and pushes there (cage.run-in).
  if (made.has(T.fright) && made.get(T.fright) !== "later") make(T.push, end);
  // A card used up goes as its act ends.
  if ((face.keywords ?? []).includes("exhaust")) make(T.used, end);
  for (const t of cleared) made.delete(t);
  return { made, reads };
}

function cardRoles(def: CardDef, tier: number): RoleOf[] {
  const { made, reads } = cardSays(def, tier);
  const out: RoleOf[] = reads.map((term) => ({ term, role: "reads" }));
  const words = wordsOfFace(def, tier);
  for (const term of made.keys()) {
    const status = words.find((w) => (w.makes ?? []).includes(term) && w.on !== undefined);
    if (status === undefined) out.push({ term, role: "makes" });
    else for (const way of status.ways ?? []) out.push({ term, role: "makes", on: status.on!, way });
  }
  return out;
}

/** The rows of the words a card's face says to the cage. */
function wordsOfFace(def: CardDef, tier: number): Says[] {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  return face.effect.flatMap((o) => {
    const op = o as { readonly op: string; readonly id?: string; readonly ev?: string };
    return op.op === "mech" && op.id === "cage" && op.ev !== undefined ? [CARD_WORDS[op.ev as CageCardEv]] : [];
  });
}

/** What each trophy makes and reads (mechanics/cage/trophies.ts and content/relics.ts act each), by its key. */
export const TROPHY_TERMS: Readonly<Record<TrophyKey, Says>> = {
  indoor: NONE,
  bullhorn: SCARE,
  earplugs: NONE,
  padlock: BARS,
  spare_key: NONE,
  padded: { makes: [T.block] },
  chalk: { makes: [T.fright] },
  popper: NONE,
  biscuit: HYPE,
  ring_light: HYPE,
  confetti: { reads: [T.hype] },
  pleaser: HYPE,
  stunt_mat: NONE,
  double: { makes: [T.hype], reads: [T.hype] },
  mixed_bag: { makes: [T.block, T.bars, T.hype] },
  boombox: { makes: [T.loud] },
  creepy_doll: CREEP,
  bedtime: CREEP,
  glow_stick: CREEP,
  clicker: NONE,
  toolbox: BARS,
  hard_hat: { makes: [T.block], reads: [T.bars] },
  poker_chip: BARS,
  gift_bag: { makes: [T.block], reads: [T.used] },
  donation_box: { reads: [T.used] },
  snack_bag: NONE,
  clipboard: NONE,
  night_vision: { makes: [T.bars], reads: [T.creeped] },
  whistle: BARS,
  laugh_track: { makes: [T.fright, T.hype], reads: [T.panic] },
  catch_release: HYPE,
  foam_finger: HYPE,
  velvet_rope: { reads: [T.guest] },
  name_tags: { makes: [T.guest] },
  folding_chairs: BARS,
  gaffer: { makes: [T.bars], reads: [T.used] },
  tally_wall: { makes: [T.block] },
  prop_box: scare(...MARKS),
  sticky_note: NONE,
  teleprompter: { reads: [T.hype] },
  studio_audience: HYPE,
  echo_chamber: { makes: [T.loud], reads: [T.loud] },
  night_light: NONE,
  blackout: { makes: [T.spooked] },
  collector_shelf: { reads: [T.guest] },
  prize_wheel: { reads: [T.used] },
  turnstile: NONE,
  reading_glasses: NONE,
  // Its price: every card you aim is Loud 1 more.
  second_camera: { makes: [T.fright, T.panic, T.push], reads: [T.hype] },
  // Its price: a thing you aimed a card at this fight pushes 2 more in the cage.
  seekers_lamp: { makes: [T.fright, T.panic, T.push] },
  clown_car: { reads: [T.push] },
  // Its price: the turn's first card you aim is Loud 2 more.
  commentary: SCARE,
  late_checkout: { makes: [T.block] },
  prize_budget: NONE,
  found_footage: { makes: [T.creeped, T.push], reads: [T.creeped] },
  clearance: scare(T.used),
  feedback_loop: { makes: [T.loud], reads: [T.loud] },
  must_go: { reads: [T.used] },
  // 2026-12-28: what these five go with is his to find, so their pages name nothing.
  sticky_fingers: NONE,
  top_hat: NONE,
  newton: NONE,
  baby_monitor: NONE,
  oven_mitts: NONE,
};

/** A trophy's key from its id (content/keys.ts `trophyId`: the pack's prefix and the key). */
const trophyKey = (def: Pick<RelicDef, "id">): TrophyKey => def.id.replace(/^beast_/, "") as TrophyKey;

function trophyRoles(def: RelicDef): RoleOf[] {
  const says = TROPHY_TERMS[trophyKey(def)];
  if (says === undefined) throw new Error(`${def.name} has no row in TROPHY_TERMS`);
  return [...(says.makes ?? []).map((term) => ({ term, role: "makes" as const })), ...(says.reads ?? []).map((term) => ({ term, role: "reads" as const }))];
}

// ---- what the probe of the engine never reaches (`RoleReading.unseen`) ------------------------------------------------

/** Why the engine's probe never sees a card make a term it makes only after a choice, or only later as a power. */
const WHEN_WHY: Readonly<Record<Exclude<When, "play">, string>> = {
  "after a choice": "it makes it only once the choice it asks is made (a card put back or used up from the hand, the pile looked at), and the probe reads a card's play up to that choice",
  later: "it is a power that makes it later in the fight (at a turn's start, a door or a run-in), and the probe reads the card's own play alone",
};

/**
 * Makers whose moment the probe never reaches, read by hand against the engine: a card's Fright that is only its Loud 1
 * makes panic only on what is already in the cage, which no probe state holds; and each trophy whose moment the six
 * replayed fights, played with the starting deck, never meet before the trophy parts them from the plain fight.
 */
const MOMENTS: readonly { readonly ref: Ref; readonly terms: readonly TermId[]; readonly why: string }[] = [
  ...(["prize", "across_hall"] as const).map((k) => ({
    ref: { kind: "card" as const, id: kindId(k) },
    terms: [T.panic],
    why: "its one Fright is its Loud 1, which makes panic only on what is already in the cage; it is aimed, so it is played only while a thing is loose, and the one probe state with anything in the cage has nothing loose",
  })),
  {
    ref: { kind: "card", id: kindId("final_round") },
    terms: [T.fright, T.panic, T.push],
    why: "it cannot be played on an empty cage, and on the one probe state with anything in the cage its door clears the room and ends the fight, which the probe does not read",
  },
  {
    ref: { kind: "trophy", id: trophyId("chalk") },
    terms: [T.fright],
    why: "its Fright lands with the card after a door, and the door already sets that Fright waiting, which parts the replayed fight from the plain one, after which the probe reads no more of it",
  },
  ...(
    [
      ["whistle", [T.bars], "a card of Loud 3 or more is played"],
      ["padded", [T.block], "a card of Loud 3 or more is played"],
      ["echo_chamber", [T.loud], "a turn starts after one with Loud"],
      ["feedback_loop", [T.loud], "a turn starts after one with Loud"],
      ["prop_box", [T.fright, T.panic], "a card is aimed at a thing with a mark on it"],
      ["night_vision", [T.bars], "a thing with Chills runs in"],
      ["bedtime", [T.creeped], "a card gives a thing Chills"],
      ["found_footage", [T.push], "a thing with Chills is in the cage"],
      ["poker_chip", [T.bars], "a dare is taken"],
      ["pleaser", [T.hype], "a dare is taken"],
      ["double", [T.hype], "Hype is gained with 10 or more held"],
      ["name_tags", [T.guest], "a thing runs in after another in the same turn"],
      ["clearance", [T.fright, T.panic], "a card is used up"],
      ["gift_bag", [T.block], "a card is used up"],
      ["gaffer", [T.bars], "a card is used up"],
      ["tally_wall", [T.block], "a fight starts with five things shut in this run"],
      ["late_checkout", [T.block], "a door is held"],
    ] as const
  ).map(([k, terms, moment]) => ({ ref: { kind: "trophy" as const, id: trophyId(k) }, terms, why: `it acts only when ${moment}, which never happens in the fights the probe replays with it before they part from the plain fight` })),
];

/** Each card's terms made at no tier in its own play, with why the probe misses them; then the moments above. */
function unseenOf(g: Game): Unseen[] {
  const out: Unseen[] = [];
  const order: readonly When[] = ["play", "after a choice", "later"];
  for (const def of Object.values(g.content.cards)) {
    const first = new Map<TermId, When>();
    for (let tier = 0; tier <= topTier(g); tier++)
      for (const [t, w] of cardSays(def, tier).made) if (!first.has(t) || order.indexOf(w) < order.indexOf(first.get(t)!)) first.set(t, w);
    for (const [term, when] of first) if (when !== "play") out.push({ ref: { kind: "card", id: def.id }, term, why: WHEN_WHY[when] });
  }
  for (const m of MOMENTS) for (const term of m.terms) out.push({ ref: m.ref, term, why: m.why });
  return out;
}

/** The game's reading of its own data: its cards' words, its trophies, core's Block op as the term Block, and what the probe never reaches. */
export const reading: RoleReading = {
  block: T.block,
  card: (def, tier) => cardRoles(def, tier),
  trophy: (def) => trophyRoles(def),
  unseen: unseenOf(game),
};

const roles = rolesOf(game, reading);
const of = (id: TermId): { readonly makes: Ref[]; readonly reads: Ref[] } => ({ makes: roles.makes(id), reads: roles.reads(id) });

/**
 * The cards whose words count how much Starstruck a thing holds (the cage's `scareByStar`: frighten it N for each), read
 * from their faces, so its page says what more of it does (W1 r2, looker-rules F15: the page said how to add more, and
 * not that more makes its hits no softer).
 */
const starCounters = Object.values(game.content.cards)
  .filter((def) => def.type !== "junk" && [def.base, def.upgraded].some((f) => f.effect.some((o) => (o as { readonly op: string; readonly ev?: string }).op === "mech" && (o as { readonly ev?: string }).ev === "scareByStar")))
  .map((def) => def.name);

type Row = Omit<GameTerm, "makes" | "reads">;
const row = (r: Row): GameTerm => ({ ...r, ...of(r.id as TermId) });

/**
 * What a player calls a thing here before they know the game's word for it, the genre's own words among them (exhaust,
 * upgrade, gold), by the page that answers it. A phrase finds its page over a term said in passing; one word does not.
 */
const ASKS: Readonly<Record<string, readonly string[]>> = {
  [`t:${T.cornered}`]: ["got out", "escaped", "broke out", "hit harder", "hits harder", "more damage", "stronger", "angrier"],
  [`t:${T.burst}`]: ["get out", "gets out", "getting out", "escape", "escapes", "cage breaks", "cage broke", "breach"],
  // "Break" is the marks' own word on a thing's line ("3 more Fright to break"), and what he says of it: "without terrifying it".
  [`t:${T.panic}`]: ["terrify", "terrified", "terrifying", "too scared", "too much Fright", "overkill", "more than it needs"],
  "u:cage.nerve": ["kill", "killed", "die"],
  [`t:${T.cage}`]: ["catch", "trap", "capture", "contain", "jail"],
  [`t:${T.fright}`]: ["scare", "scared", "fear", "damage", "attack", "hurt", "health", "hit points", "HP", "break a thing", "break an enemy", "break it", "to break", "exact break"],
  [`t:${T.starstruck}`]: ["weak", "weaker", "softer"],
  [`t:${T.spooked}`]: ["vulnerable"],
  [`t:${T.bag}`]: ["deck size", "too many cards", "big deck", "cards in my deck", "bag"],
  [`t:${T.push}`]: ["how strong", "strength"],
  [`t:${T.hold}`]: ["pay health"],
  [`t:${T.loud}`]: ["noise", "noisy"],
  [`t:${T.intent}`]: ["do next", "next move", "next attack", "going to do", "will do", "about to do", "sign over", "over a monster", "over its head", "fist", "winds up", "winding up", "what happens when I end my turn", "what happens if I end my turn with things loose"],
  [`t:${T.hiding}`]: ["question mark", "hidden"],
  [`t:${T.cell}`]: ["views", "viewers", "watching", "eye number", "subscribers"],
  [`t:${T.map}`]: ["red circle", "red circles", "red ring", "elite", "elites", "acts", "floors", "crate", "can I choose where to go"],
  [`t:${T.trophy}`]: ["relic", "relics", "artifact"],
  [`t:${T.hard}`]: ["difficulty", "on hard", "hard mode", "harder"],
  [`t:${T.bonus}`]: ["thumbs up", "thumb"],
  [`t:${T.dare}`]: ["bet", "wager"],
  [`t:${T.block}`]: ["shield", "armor", "armour", "defend", "defence", "defense", "dodge", "avoid", "how do I block", "how do I defend", "what stops a hit"],
  [`t:${T.used}`]: ["exhaust", "exhausted", "disappear", "disappeared", "vanish"],
  [`t:${T.money}`]: ["gold", "money", "coins", "cash", "what is money for"],
  [`t:${T.rest}`]: ["heal", "healing", "recover", "health back", "more health", "hp back", "after a boss"],
  [`t:${T.read}`]: ["upgrade", "upgrades", "upgraded", "improve"],
  [`t:${T.shop}`]: ["store", "merchant", "buy", "remove a card", "take a card out", "taking a card out", "cards from my deck", "expensive"],
  "u:cage.hand": ["energy", "mana", "cost", "how many cards", "how much energy do I have", "how do I get more energy", "what does a card cost", "how many cards do I draw", "how many cards can I play in a turn"],
  "u:cage.one-hand": ["what is an event", "signs in the room", "what do the signs in the room mean", "what does the sign on an event mean"],
  [`t:${T.door}`]: ["how do I shut the cage", "how do I close the cage", "how do I shut the door", "when does the door shut"],
  // A thing by the short of its name, as a player asks of it.
  "e:beast_moth": ["prisoner", "orange", "d class"],
  "e:beast_guard": ["the guard", "guard", "security guard", "pole"],
  "e:beast_hands": ["riot shield", "nine-tailed fox", "epsilon-11", "mobile task force", "task force", "mtf", "soldier", "soldiers"],
  "e:beast_rats": ["SCP 1507", "1507", "flamingo", "flamingos"],
  "e:beast_grey": ["gray man"],
  "e:beast_shoes": ["SCP 966", "966"],
  "e:beast_bear": ["bear"],
  "e:beast_tapper": ["SCP 650", "650"],
  "e:beast_gold": ["SCP 738", "738"],
  "e:beast_twin": ["SCP 303", "303", "doorman"],
  "e:beast_old_wing": ["SCP 4975", "4975", "clicking"],
  "e:beast_a2_security": ["red hand", "alpha-1"],
  "e:beast_a2_clerk": ["left hand", "omega-1"],
  "e:beast_a2_typewriter": ["speaker", "loudspeaker", "savage beasts", "eta-11"],
  "e:beast_a2_lab_rat": ["forget me nots", "syringe", "epsilon-7"],
  "e:beast_a2_masked": ["flamethrower", "epsilon-9"],
  "e:beast_a2_head": ["doctor gears", "gears"],
  "e:beast_a2_vents": ["SCP 058", "058"],
  "e:beast_a2_quiet": ["SCP 2521", "2521", "dots", "the dots"],
  "e:beast_a2_specimen": ["hazmat", "yellow suit", "beta-7"],
  "e:beast_a2_white": ["D 9341", "9341", "white room"],
  "e:beast_a2_patient": ["SCP 049 2", "049 2", "patient", "zombie"],
  "e:beast_a2_director": ["O5", "O-5", "05", "0-5", "director", "site director", "redacted"],
  "e:beast_scp_173": ["SCP 173", "173", "statue"],
  "e:beast_scp_096": ["SCP 096", "096"],
  "e:beast_scp_1048": ["SCP 1048", "1048"],
  "e:beast_scp_939": ["SCP 939", "939", "blind"],
  "e:beast_scp_2006": ["SCP 2006", "2006", "sheet", "ghost"],
  "e:beast_a2_scp_914": ["SCP 914", "914"],
  "e:beast_a2_scp_049": ["SCP 049", "049"],
  "e:beast_a2_scp_106": ["SCP 106", "106"],
  "e:beast_a2_scp_1471": ["SCP 1471", "1471", "photo"],
  "e:beast_a2_scp_3199": ["SCP 3199", "3199", "egg", "eggs", "hatch"],
  "e:beast_balloons": ["SCP 4743", "4743", "balloon", "balloons", "scream"],
  "e:beast_hut": ["SCP 3168", "3168", "house", "houses", "hen house"],
  "e:beast_gorilla": ["SCP 3092", "3092", "gorilla", "gorillas", "stuffed toy"],
  "e:beast_king": ["SCP 6409", "6409", "bowling ball", "ball"],
  "e:beast_pin": ["pin", "pins", "skittles"],
  "e:beast_lizard": ["SCP 1779", "1779", "lizard", "lizards", "eats my money"],
  "e:beast_penguin": ["SCP 7598", "7598", "penguin", "explodes", "explosion"],
  "e:beast_scout": ["SCP 3198", "3198", "tiny soldiers", "little car", "small soldiers"],
  "e:beast_a2_gull": ["SCP 3586", "3586", "gull", "gulls", "seagull"],
  "e:beast_a2_suit": ["SCP 4723", "4723", "cat", "cats", "man in a suit"],
  "e:beast_a3_scrap": ["SCP 1661", "1661", "propeller", "aircraft parts", "screwdriver"],
  "e:beast_a3_crawler": ["mole rats", "zeta-9"],
  "e:beast_a3_fence_walker": ["SCP 3008", "3008"],
  "e:beast_a3_gate_guard": ["nu-7"],
  "e:beast_a3_storm_arm": ["medic"],
  "e:beast_a3_big_moth": ["angle grinders", "theta-90"],
  "e:beast_a3_extra_dog": ["SCP 023", "023"],
  "e:beast_a3_pole": ["SCP 076", "076"],
  "e:beast_a3_runner": ["SCP 2662", "2662", "tentacles"],
  "e:beast_squonk": ["SCP 9192", "9192", "squonk", "puddle", "crying pig", "pig"],
  "e:beast_a2_balloons": ["SCP 4743", "4743", "balloon", "balloons", "scream"],
  "e:beast_a2_chair": ["scientist", "doctor"],
  "e:beast_a2_third_chair": ["breacher", "ram", "battering ram"],
  "e:beast_a2_robot": ["SCP 1370", "1370", "robot", "war on everybody"],
  "e:beast_a2_brass": ["SCP 531", "531", "brass cat", "brass cats", "statue of a cat"],
  "e:beast_a2_ink": ["SCP 2303", "2303", "ink", "inkblot", "blank paper"],
  "e:beast_a2_grub": ["SCP 7416", "7416", "grub", "laws", "rules read"],
  "e:beast_a2_hawk": ["SCP 4384", "4384", "hawk", "bird", "thunder"],
  "e:beast_a2_hider": ["SCP 9404", "9404", "hider", "claws", "behind somebody"],
  "e:beast_a2_snake": ["SCP 8647", "8647", "snake", "doors", "opens my cell"],
  "e:beast_a3_hands": ["riot shield", "shield"],
  "e:beast_a3_third_chair": ["breacher", "ram", "battering ram"],
  "e:beast_a3_captain": ["captain", "officer"],
  "e:beast_a3_squid": ["SCP 7566", "7566", "squid", "walking door", "knocks"],
  "e:beast_a3_corgi": ["SCP 3097", "3097", "corgi", "corgis", "big dog"],
  "e:beast_a3_goat": ["SCP 1175", "1175", "goat", "skull", "statues with horns"],
  "e:beast_a3_gator": ["SCP 3579", "3579", "alligator", "alligators", "crocodile"],
  "e:beast_a3_truck": ["SCP 3899", "3899", "truck", "lorry"],
  "e:beast_a3_crab": ["SCP 1568", "1568", "crab", "boat", "fishing boat"],
  "e:beast_a3_scp_2317": ["SCP 2317", "2317", "chains", "seven chains", "locks"],
  "e:beast_a3_celebrant": ["helmet", "holy water", "priest", "bucket"],
  "e:beast_a3_scp_457": ["SCP 457", "457", "burning man", "fire", "flames"],
  // The trophies that are SCPs, by number and by what one sees.
  "r:beast_biscuit": ["SCP 999", "999", "slime", "orange slime", "jelly", "blob"],
  "r:beast_clipboard": ["SCP 131", "131", "eyes on wheels", "teardrops", "pods"],
  "r:beast_creepy_doll": ["SCP 529", "529", "josie", "half a cat", "cat"],
  "r:beast_feedback_loop": ["SCP 4384", "4384", "hawk trophy", "thunder", "loudspeaker"],
  "r:beast_snack_bag": ["SCP 458", "458", "pizza", "pizza box"],
  "r:beast_sticky_note": ["SCP 662", "662", "bell", "butler", "mr deeds"],
  "r:beast_collector_shelf": ["SCP 1867", "1867", "sea slug", "slug", "gentleman", "fish tank"],
  "r:beast_boombox": ["SCP 066", "066", "ball of yarn", "yarn", "beethoven"],
  "r:beast_gift_bag": ["SCP 2295", "2295", "teddy", "teddy bear", "bear trophy"],
  "r:beast_clown_car": ["SCP 184", "184", "dodecahedron", "brass", "bigger inside"],
  "r:beast_spare_key": ["SCP 262", "262", "coat", "arms", "hands", "spare key"],
  "r:beast_night_light": ["SCP 2980", "2980", "devil", "lamp", "bedtime story"],
  "r:beast_donation_box": ["SCP 4602", "4602", "cat", "lucky cat", "beckoning cat", "maneki neko"],
  "r:beast_glow_stick": ["SCP 649", "649", "matches", "matchbox", "snow", "glow stick"],
  "r:beast_mixed_bag": ["SCP 465", "465", "party", "box", "guests"],
  "r:beast_padlock": ["SCP 159", "159", "lock", "open sign", "neon"],
  "r:beast_toolbox": ["SCP 117", "117", "multitool", "tools", "pliers"],
  "r:beast_clicker": ["SCP 8042", "8042", "platypus", "accountant", "taxes", "clicker"],
};

/** The cards no run is offered any more (content/index.ts `notOffered`), by their addresses: none has a page (entries.ts
 *  `without`), and nothing here sends a player to one. */
export const GONE: ReadonlySet<string> = new Set((game.content.notOffered ?? []).map((id) => `c:${id}`));

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  // Which of the player's cards a piece on offer works with goes by these words (packages/wiki speaks.ts).
  goes: [T.bars, T.loud, T.quiet, T.hype, T.creeped, T.guest, T.used, T.dare, T.block, T.starstruck, T.spooked, T.jittery, T.calm, T.camera],
  kinds: [
    { forms: ["[Cc]ards? of Loud 1"], says: "Loud 1\\." },
    { forms: ["[Cc]ards? of Loud 3 or more", "Loud of 3 or more"], says: "Loud (?:[3-9]|\\d\\d)\\." },
    { forms: ["Loud cards?"], says: "Loud \\d+\\." },
    { forms: ["[Qq]uiet cards?"], says: "Quiet\\." },
    { forms: ["[Cc]ards? that puts? up bars"], says: "[Pp]uts? up [^.]*\\bbars?\\b|\\bGain [^.]*\\bbars?\\b" },
    { forms: ["[Cc]ards? (?:you|already) aim(?:ed)?", "aimed cards?"], types: ["attack"] },
    { forms: ["[Cc]ards? that counts? everything in the cage"], says: "for each thing in the cage" },
    { forms: ["extra cards? drawn"], says: "\\b[Dd]raw (?:a card|\\d|as many)" },
    { forms: ["[Cc]ards? in your deck that uses? up cards"], says: "[Uu]se up" },
  ],
  asks: ASKS,
  questions: Object.fromEntries(Object.entries(QUESTIONS).filter(([page]) => !GONE.has(page))),
  terms: [
    row({
      id: T.fright,
      name: "Fright",
      kind: "term",
      forms: ["Fright", "frighten", "frightens", "frightened"],
      short: "How scared a thing is. At the number shown on it, it breaks and runs into the cage.",
      page: [
        "It runs in once the card that broke it is done.",
        "Nothing is killed: a thing leaves the fight only through a shut door.",
        "A card that frightens a thing gives it that much Fright, and its Loud gives everything else not shut in that much Fright.",
        "Fright that lands exactly on that number brings no extra push, and each point past it is extra push.",
        // W1 r1, looker-rules F6: a thing's own move takes Fright off too (SCP-3125's), and so does a rule (●●|●●●●●|●●|●'s).
        "Fright falls when the cage is calmed or bursts, when a thing gets out some other way, and when a thing's own rule or move takes it off.",
      ],
      rules: ["cage.nerve", "cage.loud", "cage.run-in", "cage.panic"],
    }),
    row({
      id: T.panic,
      name: "extra push",
      kind: "term",
      forms: ["extra push"],
      short: "Fright past the number a thing breaks at. Each point makes it push 1 harder in the cage.",
      page: ["Calming the cage takes it off: all of it, or half with Duck."],
      rules: ["cage.panic"],
    }),
    row({
      id: T.push,
      name: "push",
      kind: "term",
      forms: ["push", "pushes"],
      short: "How hard the things in the cage press on the bars.",
      page: [
        // W1 r1, looker-rules F5: a thing's push is its own, whatever its class (the Director is Safe and pushes 22).
        "Each thing has its own push, shown on it, whatever its class.",
        "Some push harder or softer for what you do or for who is in there with them, and it says how on them.",
        "However many cards or things halve a thing's push, it is halved once a turn at most. Velvet Rope's half comes on top.",
        "Each point of Fright past the number it breaks at adds 1.",
        "As your turn ends, the door shuts if the bars cover the push in the cage.",
      ],
      rules: ["cage.push", "cage.panic", "cage.door"],
    }),
    row({
      id: T.bars,
      name: "bars",
      kind: "term",
      forms: ["bars?"],
      // Regression (a reader, 2026-12-25): two put bars up against hits, and lost 10 and 2 health.
      short: "Bars hold the cage and stop no hits. If they cover the push as your turn ends, the door shuts.",
      page: [
        // A4 r3 (LN704, LN717): a burst takes no bar itself.
        "A burst takes no bar itself. What gets out breaks them with its hits.",
      ],
      rules: ["cage.door", "cage.short"],
    }),
    row({
      id: T.cage,
      name: "cage",
      kind: "term",
      forms: ["cage"],
      short: "A thing that breaks runs in here. Almost no card can aim at it there, but noise still reaches it.",
      page: [
        "Some stay out once broken, held back by another thing or by their own rule, and run in the moment they are let go. More Fright on them is extra push, unless they wait until your next turn.",
        "Some go along with another as it runs in, whatever their Fright, and it says so on them.",
        "As your turn ends, the door shuts on everything in the cage if your bars cover their push. If the bars are short, you hold the door or the cage bursts.",
        "Nothing is in the cage during the things' turn, but what waits there behind a door you kept open. That makes no move.",
      ],
      rules: ["cage.run-in", "cage.door", "cage.short", "cage.their-turn"],
    }),
    row({
      id: T.door,
      name: "door",
      kind: "term",
      // The cage's. The Doorman has doors of his own, before him and in his coat.
      forms: ["(?<!\\b[Hh]is (?:own )?)[Dd]oors?(?! in [Hh]is [Cc]oat| stands? open| opens in)"],
      short: "It shuts as your turn ends, if the bars hold. What is behind it is out of the fight.",
      page: [
        "Everything in the cage goes into one cell, which takes every bar, and a new cage stands.",
        "Some get out as the door shuts, and some are held only by bars that stood before this turn. You see it before you end your turn.",
        "If the bars are short, you hold the door or the cage bursts.",
      ],
      rules: ["cage.door", "cage.short"],
    }),
    row({
      id: T.cell,
      name: "cell",
      kind: "term",
      forms: ["cells?"],
      short: `Where a shut door puts what was in the cage. When you win, it pays prize money: ${cellOf(1)} for one thing, ${cellOf(2)} for two, ${cellOf(3)} for three.`,
      page: ["The fight is won when the last thing is shut in."],
      rules: ["cage.door", "cage.win"],
    }),
    row({
      id: T.hold,
      name: "Hold the door",
      kind: "term",
      forms: ["hold the door", "holding the door", "held door"],
      short: `When bars are missing as your turn ends, you may pay ${doorPrice} health for each. The door shuts all the same.`,
      page: ["Block does not stop what it costs. It is not offered when that price alone would end the run, or when nobody would stay in.", "What still hits you that turn comes on top. HOLD DOOR shows both as one number before you press it, and says so if they would end the run."],
      rules: ["cage.short"],
    }),
    row({
      id: T.burst,
      name: "burst",
      kind: "term",
      forms: ["bursts?"],
      // A4 r3 (LN704, LN717, LN719): what breaks out breaks a bar for each point it hits for, and no more.
      short: "When bars are missing and you do not hold the door, everything in the cage gets out, and its hits are harder.",
      page: [
        "Everything in the cage gets out at half the Fright it breaks at, rounded down, or at what it had if that is less. It has no extra push any more.",
        `It hits ${harder(cage.cornerBps)} for each burst it got out in, until a door shuts on it.`,
        "On the things' turn, each hit of a thing that got out breaks a bar for each point first, and only what the bars do not take reaches you.",
        "Bars it does not break stay up.",
        "A few things get out without a burst. Each says how on it, and none hits harder for it.",
      ],
      rules: ["cage.short", "cage.cornered", "cage.out"],
    }),
    row({
      id: T.field,
      name: FIELD_NAME,
      kind: "term",
      forms: ["antimemetic fields?"],
      short: "While the thing that has it is on the board, each card you play (every second one, with the Grey Man) discards a random card from your hand. It ends when that thing is shut in.",
      page: [
        "It shows on the thing that has it. The random card goes once the card you played has done its act.",
        "The palm over that thing holds a card while the next card you play costs you one, and only a card's empty place while it costs none.",
      ],
      rules: ["cage.field"],
    }),
    row({
      id: T.offAir,
      name: "off the air",
      kind: "term",
      forms: ["off the air"],
      short: "A boss whose whole name goes dark in one turn is off the air: it loses its next move.",
      page: [
        "A boss's name hangs in lit letters over the door. Each card that frightens the boss puts letters out, the first one first. While you hold a card over the boss, you see which letters it would put out.",
        "Only the Fright of this turn counts, but all of it does: your cards', their noise, Chills, and what goes past the number the boss breaks at. The page of each boss says how much it takes.",
        "With the last letter, the hit over the boss's head goes. What it has done before that this turn is done.",
        "The next turn starts with every letter lit, however many were out. You can put the name out again.",
        "A boss that was winding up winds up again, so that hit comes a turn later.",
      ],
      rules: ["cage.off-air"],
    }),
    row({
      id: T.calm,
      name: "calm",
      kind: "term",
      forms: ["calm", "calms", "calmed", "calming"],
      short: "Calm means no extra push. Calming the cage takes all of it off, and halfway takes half.",
      page: [
        "There, There calms one thing alone: the one that pushes hardest.",
        "Duck leaves each thing half its extra push, rounded down.",
        // Regression (a player, 2026-12-28): with The Architect the push fell by 56, Hold Still+ paid for the 76 of extra push, and nothing said which.
        "Some calms pay you for the push they take off, in bars, cards, Hype or Block. They count all the extra push, even where a trophy makes the thing push less.",
      ],
      rules: ["cage.panic"],
    }),
    row({
      id: T.loud,
      name: "Loud",
      kind: "keyword",
      forms: ["Loud"],
      // Regression (a reader, 2026-12-25): with Jump Scare he added its Loud to the number for the others, which has it in, and lost 12 health.
      // Regression (three readers, 2026-12-27): its plain words promised it to everything, and they looked for it on what they had aimed at beside the card's number.
      short: LOUD_SAYS,
      page: [
        "A card that frightens more than once, or only by a count, adds it on top.",
        "Some things do not hear it, and it says when on them.",
        "A loud card makes the cage harder to hold: its Loud is extra push on what is in there, and each point needs one more bar.",
        "Added up, the Loud numbers of the cards you play in a turn are this turn's Loud, which some cards count. It is gone when the turn ends.",
      ],
      rules: ["cage.loud"],
    }),
    row({
      id: T.quiet,
      name: "Quiet",
      kind: "keyword",
      forms: ["quiet"],
      // A quiet card wears no mark, so the word says how it is known (as asked, 2026-12-23).
      short: "A card with no Loud number on it is quiet: it frightens nothing but what its words say.",
      page: ["A thing a quiet card breaks exactly runs in with no extra push."],
      rules: ["cage.loud"],
    }),
    row({
      id: T.loose,
      name: "loose",
      kind: "term",
      forms: ["loose"],
      short: "In the room, and not in the cage.",
      page: ["A card you aim can go on any loose thing, and something else may step in front of it."],
      rules: ["cage.picks"],
    }),
    row({
      id: T.hiding,
      name: "Hiding",
      kind: "term",
      forms: ["hiding", "hides", "hider"],
      short: "A thing that hides keeps its intent from you until a card is aimed at it.",
      page: ["A card's Loud alone does not find it."],
      rules: ["cage.hider"],
    }),
    row({
      id: T.intent,
      name: "intent",
      kind: "term",
      forms: ["intents?"],
      short: "What a thing will do on its next move, shown over it.",
      page: [
        "A hider's intent shows from the moment a card is aimed at it.",
        // The signs the client draws and no page named (client/glyphs.tsx `cut`, `mend`, `lost`); the hit, the door and the question mark are its questions'.
        "The other signs over a thing: two bars with a cross between them cut that many of your bars, a burst with an arrow down takes that much Fright off the thing itself, and a fist struck through is a move lost.",
      ],
      rules: ["cage.hider", "cage.winds"],
    }),
    row({
      id: T.cls,
      name: "class",
      kind: "term",
      forms: ["class", "classes"],
      // W1 r1, looker-rules F5: class sets no push; only what counts classes reads it.
      short: "Safe, Euclid or Keter. The words on a thing's push say which it is.",
      page: ["Its push is its own, whatever its class.", "Only the cards and trophies that count classes read it."],
      rules: ["cage.push"],
    }),
    row({
      id: T.hype,
      name: "Hype",
      kind: "term",
      forms: ["Hype"],
      // Regression (a fresh player on Hard, 2026-12-22, shot 0042): it said only that the cards that say Hype use it, and not
      // for what. What it buys is every kind of card that reads it (test/wiki.test.ts).
      short: `The more you have, the more Fright or Block some cards give you, and with ${cardName("crowd_barrier")} it holds the door for you. It stays from turn to turn.`,
      page: ["It falls only when a card spends it, or when you hold the door with it."],
      rules: ["cage.hype"],
    }),
    row({
      id: T.spooked,
      name: "Jumpy",
      kind: "term",
      forms: ["Jumpy"],
      short: "Every Loud lands on it one more time, until a door shuts on it.",
      page: ["Each time it is made Jumpy adds one more, in the cage or out."],
      rules: [],
    }),
    row({
      id: T.jittery,
      // The cards write it out (2026-12-23), so their words are its forms.
      name: "More Fright when aimed at",
      kind: "term",
      forms: ["takes? \\d+ more(?: Fright)? when aimed at", "more Fright when aimed at"],
      short: "Each go of a card counts as a card you aim. Two cards that do this add up, and it lasts until a door shuts on the thing.",
      page: ["Each card you aim at such a thing frightens it that much more.", `${cardName("musical_chairs")} does it to everything loose for the whole fight: to whoever comes in later too, and to whoever gets out of the cage.`],
      rules: [],
    }),
    row({
      id: T.camera,
      // No card says its name since 2026-12-24: the sign on a thing does, and what it does is said on it and on the cards.
      name: GIVES_HYPE,
      kind: "term",
      forms: [GIVES_HYPE],
      short: onCameraNow(1),
      page: ["A card's Loud alone is enough. One that hits the thing more than once gives you Hype for each hit.", "Two cards that do this to one thing make it 2 Hype."],
      rules: [],
    }),
    row({
      id: T.creeped,
      name: "Chills",
      kind: "term",
      forms: ["Chills?"],
      short: CHILLS_TIP,
      // W1 r1, looker-rules F16: a burst halves it, rounded down (mechanics/cage/ops/dread.ts), as the burst's rule halves.
      page: ["In the cage they do nothing. A card can turn them into Fright, and getting out of the cage halves them, rounded down."],
      rules: [],
    }),
    row({
      id: T.guest,
      name: "Counts as 2 in the cage",
      kind: "term",
      forms: ["counts? as [23](?: in the cage)?", "counting as 2 in the cage"],
      short: "Its cell, your dares and your cards all count it that way.",
      page: ["Its cell pays for 2, a dare counts 2 behind its door, and a card that counts what is in the cage counts it twice."],
      rules: [],
    }),
    // 2026-12-22 (the cards round): the one word for what stays on a thing and shows on its line, and for nothing else.
    row({
      id: T.mark,
      name: "mark",
      kind: "term",
      forms: ["marks?"],
      short: "A sign that your cards or a burst left on a thing. Two of the same kind count once.",
      page: [
        `The kinds of mark are ${listedAnd(statusNames())}.`,
        "A thing's class and its hiding are not marks, and nor is what its own moves add to its hits.",
      ],
      rules: [],
    }),
    row({
      id: T.used,
      name: "Used up",
      kind: "keyword",
      forms: ["used up", "use up"],
      // 2026-12-23: what stays of a hand used up left Empty the Warehouse's face for this tip.
      short: `It is gone until the fight ends. Using up your hand leaves ${keptNames()} in it.`,
      page: ["A dare card is used up when played."],
      rules: [],
    }),
    row({
      id: T.dare,
      name: "Dare",
      kind: "keyword",
      forms: ["dares?"],
      // W1 r1, looker-rules F16: the door that clears the room moves a lost dare's forfeit to the next fight (rule dare.cleared).
      short: "A bet on your next door, and its card is used up. A cage that bursts first loses it.",
      page: [
        "It bets on the next door you shut: that it holds a number of things or more, that the bars hold it with only a few to spare, that the cage is calm, or that your hand is empty. That door judges it, held or not.",
        `A dare you win pays ${dare.paysPerHead} prize money for each thing it bets on: ${dareSizes.map((n) => `${dare.paysPerHead * n} for ${numberWord(n)}`).join(", ")}. A bet on bars to spare pays ${dare.tightPays}, one on a calm cage ${dare.cleanPays}, and one on an empty hand ${dare.emptyPays}. One you lose costs its forfeit.`,
      ],
      rules: ["dare.bet", "dare.door", "dare.burst", "dare.won", "dare.lost", "dare.step", "dare.cleared", "dare.cage"],
    }),
    row({
      id: T.forfeit,
      name: "forfeit",
      kind: "term",
      forms: ["forfeits?"],
      short: `What a lost dare costs: ${dare.forfeit} health, and ${dare.step} more for each dare still open when you take it.`,
      page: [
        "It lands at the start of the next turn. When the room is over with this one, it lands as your next fight starts; in the run's last fight nothing is owed.",
        "Block stops it as it stops a hit. Stunt Mat halves it, rounded down.",
      ],
      rules: ["dare.step", "dare.lost", "dare.cleared"],
    }),
    row({
      id: T.prize,
      name: "prize",
      kind: "term",
      forms: ["prizes?"],
      short: "A thing holding a prize loses its next move.",
      page: ["A thing holding a prize loses its next move."],
      rules: ["cage.their-turn"],
    }),
    row({
      id: T.money,
      name: "prize money",
      kind: "term",
      forms: ["prize money"],
      short: "The Shop takes it. Cells, Hard fights, bosses and won dares pay it.",
      // The run bar's own words for the two (client/fight.tsx `PRIZE_LINE`). Regression (2026-12-21): the page left them
      // out, so the ask said the wiki does not cover what a Hard fight pays.
      page: [
        `On top of the cells, a Hard fight pays ${hardPays}, and the boss of each act but the last ${bossPays}.`,
        "A won dare pays it too, and so do a few rooms' bonuses.",
      ],
      rules: ["cage.win", "dare.won"],
    }),
    row({
      id: T.block,
      name: "Block",
      kind: "keyword",
      forms: ["Block"],
      short: "Hits take Block before health. It is gone as your next turn starts.",
      page: ["Holding the door costs health that Block does not stop."],
      rules: ["cage.short", "cage.first-hand"],
    }),
    row({
      id: T.cornered,
      name: "Hits half again as hard",
      kind: "status",
      forms: ["hits? half again as hard", "harder hits"],
      short: "It got out when the cage burst, or a card made everything loose hit harder. This lasts until a door shuts on it.",
      // W1 r1, looker-rules F14: what the number beside its sign on the screen is.
      page: [`The number beside its sign is how many times over: once for each burst it got out in, and once for each ${cardName("musical_chairs")} you played this fight.`],
      rules: ["cage.cornered", "cage.short"],
    }),
    row({
      id: T.starstruck,
      name: "Starstruck",
      kind: "status",
      forms: ["Starstruck"],
      short: "Its hits are a quarter softer until a door shuts on it.",
      page: [`More Starstruck makes its hits no softer${starCounters.length === 0 ? "" : `, but ${listedAnd(starCounters)} ${starCounters.length === 1 ? "counts" : "count"} how much it holds`}.`],
      rules: [],
    }),
    row({
      id: T.counted,
      name: "Hits harder each turn",
      kind: "status",
      forms: ["growing hits", "hits? harder with each move"],
      short: "Its own rule makes its hits grow. This lasts until a door shuts on it.",
      page: ["Some count every move they make, even one they lose to a prize. The others count only what their own page names."],
      rules: ["cage.count"],
    }),
    row({
      id: T.bag,
      name: "Your bag",
      kind: "status",
      forms: ["Your bag", "Bag Check", "[Yy]our deck: \\d+(?: of| cards,) \\d+ free"],
      short: `The last boss counts your deck as it comes in. For each card over ${bagFree}, each of its hits lands 1 harder.`,
      page: [
        `It counts each time it comes in, ${hardCard} too on Hard.`,
        `The deck at the top of the screen keeps the count between fights: 22/${bagFree} is 22 cards, and ${bagFree + 3} +3 is ${bagFree + 3} cards, for which each hit lands 3 harder.`,
      ],
      rules: ["cage.bag"],
    }),
    row({
      id: T.rest,
      name: "Rest",
      kind: "term",
      forms: ["Rest"],
      // 2026-12-21: "How do I heal?" is this page's to answer, and it said neither that resting heals nor how much.
      short: `A stop on the map where you rest, which heals ${restHeals} of your full health, or Read to make cards better.`,
      page: [],
      rules: [],
    }),
    row({
      id: T.read,
      name: "Read",
      kind: "term",
      forms: ["Read"],
      short: `At a Rest stop, Read makes as many as ${readMakes} cards better, in place of resting.`,
      page: [`At a Rest stop, Read makes as many as ${readMakes} cards better, in place of resting.`],
      rules: [],
    }),
    // The map's Shop stop opens this page (client/grid.tsx `t:shop`), so the wiki in the game says what the Shop does.
    row({
      id: T.shop,
      name: "Shop",
      kind: "term",
      forms: ["Shop", "shop"],
      short: "A vending machine, SCP-261: buy a tray of two, or have a card taken out.",
      page: ["Each tray holds a trophy or a card only the Shop sells, and a card with it. You buy it whole or not at all."],
      rules: ["cage.kept"],
    }),
    // The run round the fights: the map's signs, trophies, the two settings and a room's bonus. Nothing here names the last
    // act, whose foes the wiki keeps to itself (packages/wiki/src/ask.ts `hiddenAct`).
    row({
      id: T.map,
      name: "Map",
      kind: "term",
      forms: ["Map", "map"],
      short: "The act's plan: every room and every way between them, seen from the start.",
      page: [
        // The signs as the client draws them (client/glyphs.tsx); the last act's boss has a sign of its own.
        `The signs on the map: a cross is a fight, and a cross in a red ring is a Hard fight. A question mark is an Unknown room. Three narrow doors are Lockers, where you pick one trophy of ${storesOffer}. A bed is Rest, and a hatch with an arrow is the Shop. Stairs lead to the boss of the first ${bossesBefore} acts.`,
        "Most Unknown rooms are one hand long, with a prize for what you shut in. The rest are fights, and never two in a row. From the room before it you see which it is: a shut eye means everything outside your cage is asleep, and walking on costs nothing.",
      ],
      rules: ["cage.one-hand"],
    }),
    row({
      id: T.trophy,
      name: "Trophy",
      kind: "term",
      forms: ["Trophy", "trophy", "Trophies", "trophies"],
      short: "A thing you keep for the whole run. Its words say what it does for you.",
      page: [],
      rules: [],
    }),
    row({
      id: T.hard,
      name: "Regular and Hard",
      kind: "term",
      // Never a Hard fight's word, nor a name that opens with it (Hard Hat, Hard to Destroy).
      forms: ["Regular and Hard", "Regular", "Hard(?! (?:fights?|rooms?|Hat|to)\\b)"],
      short: "The two settings of a run. You choose one as the run starts.",
      page: ["Each thing's own page says what is different about it on Hard."],
      rules: [],
    }),
    row({
      id: T.bonus,
      name: "Bonus",
      kind: "term",
      forms: ["Bonus", "bonus", "Bonuses", "bonuses"],
      short: "An extra thing to do in a room, for a small reward.",
      page: [
        "A thumbs up under the cage's prices means the room has a bonus. The number beside it is what it pays, and its words say what to do. It lights up once it is yours, and goes once it is out of reach. It pays a little health, a little prize money, a second card from the same choice, or the name of a fight ahead. A few are offered after the fight, in place of its prize money.",
        "Missing a bonus costs nothing.",
      ],
      rules: [],
    }),
    // The deals (deals/): each says its own face here, as on every page.
    row({
      id: T.sponsor,
      name: "Sponsor",
      kind: "term",
      forms: ["[Ss]ponsors?"],
      short: "A deal you can take as you start a run on Hard: a gift with a catch, and both last the whole run.",
      page: [`Win a run on Hard, and three sponsors' deals are laid out each time you start one there. Until then, each run on Hard you lose in Act ${game.tunings!.asks!.lostIn} adds one, up to three. You take one or none.`, ...dealsOf(game).map((d) => `${d.name}: ${d.face}`)],
      rules: [],
    }),
  ],
};
