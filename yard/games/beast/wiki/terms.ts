// The Beast's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's keywords
// and popouts, and the ask box read. Each term is a word the game's cards, trophies, foes or rules say with one meaning.
//
// - `short` is the popout, `page` the mechanic's page, a line each, in the rules' own words. Every number is read from
//   the pack and the game's tuning (pack.ts), and the rules a term names state it (`wiki.term-figures`).
// - `makes` and `reads` come from the pack's data through `reading`: what each word a card says to the cage or the
//   dare makes and reads (`CARD_WORDS`, one row for every word, so a new word states its terms), and what each trophy
//   does (`TROPHY_TERMS`). `wiki.term-makers` holds them to the engine's fights.
// - A status's page says how a player comes by it in the lines `makerLines` writes from the reading.

import type { CardDef, Game, RelicDef } from "../../../packages/core/src/index.ts";
import { dealsOf, topTier } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading, Side, Unseen, Way } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { FIELD_NAME } from "../mechanics/cage/field-words.ts";
import { keptNames } from "../mechanics/cage/ops/giveaway.ts";
import { statusNames } from "../mechanics/cage/rules.ts";
import type { CageCardEv, TrophyKey } from "../mechanics/types.ts";
import { acts, actsNamed, bagFree, bossHeals, bossPays, bossesBefore, cage, cellOf, dare, dareSizes, doorPrice, guestMakers, hardCard, hardMore, hardNerve, hardPays, listedAnd, numberWord, readMakes, restHeals, storesOffer } from "./pack.ts";
import { QUESTIONS } from "./questions.ts";

const GAME = "beast";

/** Every term's id, so the reading and the rows name one list. A status's term has its status's id. */
export const T = {
  fright: "fright",
  nerve: "nerve",
  panic: "panic",
  push: "push",
  bars: "bars",
  cage: "cage",
  door: "door",
  cell: "cell",
  hold: "hold-the-door",
  burst: "burst",
  field: "antimemetic-field",
  calm: "calm",
  loud: "loud",
  quiet: "quiet",
  loose: "loose",
  hiding: "hiding",
  intent: "intent",
  cls: "class",
  head: "head",
  hype: "hype",
  noise: "big-noise",
  spooked: "spooked",
  jittery: "jittery",
  camera: "on-camera",
  creeped: "creeped-out",
  guest: "special-guest",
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
  prize: NONE,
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
  prizeAll: NONE,
  scaffold: { later: [T.bars], reads: [T.bars] },
  echo: { later: [T.fright] },
  wild: { later: [T.hype] },
  amp: NONE,
  megaphone: { later: [T.fright], reads: [T.hype] },
  louder: NONE,
  barsByHype: { makes: [T.bars], reads: [T.hype] },
  reveal: scare(T.hype),
  cooldown: { makes: [T.block], reads: [T.hype] },
  doubleHype: { makes: [T.hype], reads: [T.hype] },
  hypeByPanic: { makes: [T.hype], reads: [T.panic] },
  scareByNoise: scare(T.noise),
  barsByNoise: { makes: [T.bars], reads: [T.noise] },
  double: { makes: [T.bars], reads: [T.bars] },
  rattle: scare(T.bars),
  blockByBars: { makes: [T.block], reads: [T.bars] },
  drawByHype: { reads: [T.hype] },
  barsByPush: { makes: [T.bars], reads: [T.push] },
  drawByHeads: { reads: [T.guest] },
  barsByClasses: BARS,
  // The thing runs in now, at its nerve: no panic.
  runNow: { makes: [T.fright, T.push] },
  shutNow: NONE,
  lockOne: { reads: [T.push] },
  dared: NONE,
  // The pool's words (mechanics/types.ts POOL_WORDS), by family.
  jitter: { makes: [T.jittery] },
  jitterLoose: { makes: [T.jittery] },
  starLoose: { makes: [T.starstruck], on: "foes", ways: ["puts", "adds"] },
  scareByStar: scare(T.starstruck),
  unstar: { reads: [T.starstruck] },
  uncount: { reads: [T.cornered, T.counted] },
  spookLoose: { makes: [T.spooked] },
  findAll: NONE,
  weld: NONE,
  hushNext: NONE,
  drawMore: NONE,
  // A thing On Camera gives Hype to each card whose Fright or Loud reaches it, the card's own Loud first.
  onCamera: { makes: [T.camera, T.hype] },
  onCameraLoose: { makes: [T.camera, T.hype] },
  stream: { later: [T.hype], reads: [T.camera] },
  hypeByNoise: { makes: [T.hype], reads: [T.noise] },
  hypeBlock: { later: [T.block], reads: [T.hype] },
  hypeByLoose: HYPE,
  hypeByCamera: { makes: [T.hype], reads: [T.camera] },
  hypeByPush: { makes: [T.hype], reads: [T.push] },
  hypeTurn: { later: [T.hype] },
  hypeMore: { later: [T.hype] },
  // Each card that gives Hype is louder by it, the card's own Hype after it too.
  hypeLoud: { makes: [T.noise] },
  premiere: scare(T.hype),
  blockByHype: { makes: [T.block], reads: [T.hype] },
  mosh: scare(T.panic),
  aimByNoise: scare(T.noise),
  stack: { later: [T.bars] },
  loudUp: NONE,
  calmAfter: { clears: [T.panic], reads: [T.panic] },
  loudAsTop: NONE,
  creep: CREEP,
  creepLoose: CREEP,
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
  creepLeft: { later: [T.creeped], reads: [T.creeped] },
  doubleTick: { later: [T.fright], reads: [T.creeped] },
  creepLooseByNoise: { makes: [T.creeped], reads: [T.noise] },
  barsOnOwnRun: { makes: [T.bars], reads: [T.push] },
  guest: { makes: [T.guest] },
  blockByHeads: { makes: [T.block], reads: [T.guest] },
  hypeByHeads: { makes: [T.hype], reads: [T.guest] },
  barsByHeads: { makes: [T.bars], reads: [T.guest] },
  barsOnRun: { later: [T.bars], reads: [T.push] },
  scareByHeads: scare(T.guest),
  scareClass: SCARE,
  passOn: scare(T.fright),
  passBoth: scare(T.fright),
  scareRun: SCARE,
  scareRunUp: SCARE,
  scareByLoose: SCARE,
  scareByGuests: scare(T.guest),
  creepByGuests: { makes: [T.creeped], reads: [T.guest] },
  scareByShut: SCARE,
  usedUpOn: { makes: [T.used] },
  runAll: { makes: [T.fright, T.push] },
  // The clean break: no Fright goes past a nerve, or what would goes on, or its noise panics nothing.
  stopAtNerve: { clears: [T.panic] },
  passOver: { makes: [T.fright], clears: [T.panic] },
  softNoise: { clears: [T.panic] },
  barsByRun: BARS,
  barsByClean: { makes: [T.bars], reads: [T.panic] },
  blockByCalm: { makes: [T.block], reads: [T.panic] },
  soothe: { reads: [T.panic, T.push] },
  sootheRoom: { reads: [T.panic, T.push] },
  edge: { reads: [T.fright] },
  spareTurn: NONE,
  spareHalf: NONE,
  scaffoldMore: { later: [T.bars] },
  cheapHold: NONE,
  halfHold: NONE,
  releaseOne: { reads: [T.push] },
  releaseNear: { reads: [T.push] },
  barsByOut: { makes: [T.bars], reads: [T.push] },
  blockToBars: { makes: [T.bars], reads: [T.block] },
  brawl: { makes: [T.block], reads: [T.push] },
  brawlOn: { makes: [T.block], reads: [T.push] },
  drawByCells: NONE,
  barsByDrew: BARS,
  barsByCaught: BARS,
  barsByCaughtAgain: BARS,
  barsUp: NONE,
  holdNow: { reads: [T.bars, T.push] },
  scareByUsed: scare(T.used),
  barsByUsed: { makes: [T.bars], reads: [T.used] },
  hypeByUsed: { makes: [T.hype], reads: [T.used] },
  scareLooseByUsed: scare(T.used),
  giveAll: { makes: [T.used] },
  giveaway: { later: [T.fright], reads: [T.used] },
  blockByUsed: { makes: [T.block], reads: [T.used] },
  drawByGiven: NONE,
  // Its Loud is by what it gives away, so its face's own is none: the noise lands all the same.
  loudByGiven: { makes: [T.fright, T.panic, T.noise] },
  scareByTurns: SCARE,
  scareFirst: SCARE,
  scareByDrawn: SCARE,
  barsByDrawn: BARS,
  barsNext: { later: [T.bars] },
  barsAfter: { later: [T.bars] },
  growBlock: { makes: [T.block], reads: [T.block] },
  keepBlock: { reads: [T.block] },
  blockByPlays: { makes: [T.block] },
  barsByPlays: BARS,
  quietTwice: NONE,
  trade: NONE,
  drawTraded: NONE,
  box: NONE,
  leftBack: NONE,
  hypeByLeft: { later: [T.hype] },
  blockByLeft: { later: [T.block] },
  creepByQuiet: CREEP,
  // The next hit is one more card aimed at it: what answers it is the thing's Jittery and a trophy's, not the card's own.
  aimAgain: NONE,
  scareByAims: SCARE,
  hypeByMarks: { makes: [T.hype], reads: MARKS },
  scareByLost: scare(T.cornered, T.counted),
  prizeBack: { ...SCARE, reads: [T.intent] },
  prizeAllBack: { ...SCARE, reads: [T.intent] },
  scareByStars: scare(T.starstruck),
  unstarLoose: { reads: [T.starstruck] },
  blockByLoose: { makes: [T.block], reads: [T.loose] },
};

/** The words, core's and the cage's, that ask the player a choice before the card goes on: put a card back, use one up from the hand, look at the pile, discard some, put one in the box. */
const CHOICES: ReadonlySet<string> = new Set(["topdeck", "exhaustFromHand", "scry", "trade", "box"]);
const asksOf = (o: { readonly op: string; readonly ev?: string }): boolean => CHOICES.has(o.op === "mech" ? (o.ev ?? "") : o.op);

/** When a card makes a term: in its play before any choice it asks, after that choice (the act's end, its own use-up), or later in the fight (a power). */
type When = "play" | "after a choice" | "later";

/** What a card makes at a tier, and when; and what it reads. */
function cardSays(def: CardDef, tier: number): { readonly made: ReadonlyMap<TermId, When>; readonly reads: readonly TermId[] } {
  const made = new Map<TermId, When>();
  const reads: TermId[] = [];
  if (def.type === "junk") return { made, reads };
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
    // Its Loud lands on everything not shut in, in the cage or out (cage.loud); of the big noise's size, it adds to it.
    if (op.ev === "loud" && (op.n ?? 0) > 0) for (const t of [...SCARE.makes!, ...((op.n ?? 0) >= cage.bigLoud ? [T.noise] : [])]) make(t, now);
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
  bullhorn: { makes: [T.fright, T.panic, T.noise] },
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
  boombox: { makes: [T.noise] },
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
  echo_chamber: { makes: [T.noise], reads: [T.noise] },
  night_light: { reads: [T.creeped] },
  blackout: scare(T.creeped, T.spooked),
  collector_shelf: { reads: [T.guest] },
  prize_wheel: { reads: [T.used] },
  turnstile: NONE,
  reading_glasses: NONE,
  // Its price: every card you aim is Loud 1 more.
  second_camera: { makes: [T.fright, T.panic, T.push], reads: [T.hype] },
  // Its price: a thing you aimed a card at this fight pushes 2 more in the cage.
  seekers_lamp: { makes: [T.fright, T.push], reads: [T.jittery] },
  clown_car: { reads: [T.push] },
  commentary: NONE,
  late_checkout: { makes: [T.block] },
  prize_budget: NONE,
  // What Creeped Out lands past a nerve goes on to another thing as Fright, and no thing gains the mark (dread.ts, spill).
  found_footage: { makes: [T.push], reads: [T.creeped] },
  clearance: { reads: [T.used] },
  feedback_loop: { makes: [T.noise], reads: [T.noise] },
  must_go: { makes: [T.used] },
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
    ref: { kind: "card", id: kindId("warehouse") },
    terms: [T.noise],
    why: "it uses up the hand before its noise lands, the reader of the big noise the probe holds there with it, and the big noise counts only while a card in the hand reads it",
  },
  {
    ref: { kind: "trophy", id: trophyId("chalk") },
    terms: [T.fright],
    why: "its Fright lands with the card after a door, and the door already sets that Fright waiting, which parts the replayed fight from the plain one, after which the probe reads no more of it",
  },
  ...(
    [
      ["bullhorn", [T.fright, T.panic, T.noise], "a card of Loud 3 or more is played"],
      ["whistle", [T.bars], "a card of Loud 3 or more is played"],
      ["padded", [T.block], "a card of Loud 3 or more is played"],
      ["echo_chamber", [T.noise], "a turn ends with a big noise to carry"],
      ["feedback_loop", [T.noise], "a turn ends with a big noise to carry"],
      ["prop_box", [T.fright, T.panic], "a card is aimed at a thing with a mark on it"],
      ["night_vision", [T.bars], "a Creeped Out thing runs in"],
      ["seekers_lamp", [T.fright], "a card is aimed at a Jittery thing"],
      ["blackout", [T.fright, T.panic], "Creeped Out lands on a Spooked thing"],
      ["bedtime", [T.creeped], "a card gives a thing Creeped Out"],
      ["found_footage", [T.push], "a Creeped Out thing is in the cage"],
      ["poker_chip", [T.bars], "a dare is taken"],
      ["pleaser", [T.hype], "a dare is taken"],
      ["double", [T.hype], "Hype is gained with 10 or more held"],
      ["name_tags", [T.guest], "a thing runs in after another in the same turn"],
      ["must_go", [T.used], "a card is used up"],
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

/** A card or trophy by its name, as a maker line says it: "play Selfie", "hold Ring Light". */
const say = (r: Ref): string => (r.kind === "card" ? `play ${game.content.cards[r.id as keyof typeof game.content.cards]?.name ?? r.id}` : r.kind === "trophy" ? `hold ${game.content.relics[r.id as keyof typeof game.content.relics]?.name ?? r.id}` : (game.content.enemies[r.id as keyof typeof game.content.enemies]?.name ?? r.id));
const THING = { one: "thing", many: "things" } as const;
const madeLines = (name: string, id: TermId): string[] => makerLines(name, roles.made(id), say, THING);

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
  [`t:${T.nerve}`]: ["health", "hit points", "HP", "break a thing", "break an enemy", "break it", "to break", "exact break"],
  [`t:${T.panic}`]: ["terrify", "terrified", "terrifying", "too scared", "too much Fright", "overkill", "more than it needs"],
  "u:cage.nerve": ["kill", "killed", "die"],
  [`t:${T.cage}`]: ["catch", "trap", "capture", "contain", "jail"],
  [`t:${T.fright}`]: ["scare", "scared", "fear", "damage", "attack", "hurt"],
  [`t:${T.starstruck}`]: ["weak", "weaker", "softer"],
  [`t:${T.spooked}`]: ["vulnerable"],
  [`t:${T.bag}`]: ["deck size", "too many cards", "big deck", "cards in my deck", "bag"],
  [`t:${T.push}`]: ["how strong", "strength"],
  [`t:${T.hold}`]: ["pay health"],
  [`t:${T.loud}`]: ["noise", "noisy"],
  [`t:${T.intent}`]: ["do next", "next move", "next attack", "going to do", "will do", "about to do", "sign over", "over a monster", "over its head", "hourglass", "winds up", "winding up"],
  [`t:${T.hiding}`]: ["question mark", "hidden"],
  [`t:${T.cell}`]: ["views", "viewers", "watching", "eye number", "subscribers"],
  [`t:${T.map}`]: ["red circle", "red circles", "red ring", "elite", "elites", "acts", "floors", "crate"],
  [`t:${T.trophy}`]: ["relic", "relics", "artifact"],
  [`t:${T.hard}`]: ["difficulty", "on hard", "hard mode", "harder"],
  [`t:${T.bonus}`]: ["thumbs up", "thumb"],
  [`t:${T.dare}`]: ["bet", "wager"],
  [`t:${T.block}`]: ["shield", "armor", "armour", "defend", "defence", "defense", "dodge", "avoid"],
  [`t:${T.used}`]: ["exhaust", "exhausted", "disappear", "disappeared", "vanish"],
  [`t:${T.money}`]: ["gold", "money", "coins", "cash"],
  [`t:${T.rest}`]: ["heal", "healing", "recover", "health back", "more health", "hp back", "after a boss"],
  [`t:${T.read}`]: ["upgrade", "upgrades", "upgraded", "improve"],
  [`t:${T.shop}`]: ["store", "merchant", "buy", "remove a card", "take a card out", "taking a card out", "cards from my deck", "expensive"],
  "u:cage.hand": ["energy", "mana", "cost", "how many cards"],
  // A thing by the short of its name, as a player asks of it.
  "e:beast_moth": ["moth"],
  "e:beast_guard": ["the guard"],
  "e:beast_rats": ["rats"],
  "e:beast_eyes": ["thousand eyes"],
  "e:beast_monitor": ["monitor"],
  "e:beast_grey": ["gray man"],
  "e:beast_shoes": ["shoes"],
  "e:beast_bear": ["bear"],
  "e:beast_a2_security": ["security"],
  "e:beast_a2_specimen": ["specimen"],
  "e:beast_a2_white": ["white room"],
  "e:beast_a2_patient": ["patient"],
  "e:beast_a2_director": ["o5"],
  "e:beast_scp_173": ["SCP 173", "173"],
  "e:beast_scp_096": ["SCP 096", "096"],
  "e:beast_scp_1048": ["SCP 1048", "1048"],
  "e:beast_a2_scp_914": ["SCP 914", "914"],
  "e:beast_a2_scp_049": ["SCP 049", "049"],
  "e:beast_a2_scp_106": ["SCP 106", "106"],
};

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  asks: ASKS,
  questions: QUESTIONS,
  terms: [
    row({
      id: T.fright,
      name: "Fright",
      kind: "term",
      forms: ["Fright", "frighten", "frightens", "frightened"],
      short: "What fills a thing's nerve. The moment its Fright reaches its nerve, it runs into the cage.",
      page: [
        "A thing's nerve is how much Fright it takes before it runs.",
        "A card that frightens a thing gives it that much Fright, and a card's Loud gives everything not shut in that much Fright.",
        "A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it.",
        "Fright past a thing's nerve is panic.",
        // W1 r1, looker-rules F6: a thing's own move takes Fright off too (SCP-3125's), and so does a rule (the Quiet Thing's).
        "Fright falls when the cage is calmed or bursts, when a thing gets out some other way, and when a thing's own rule or move takes it off.",
      ],
      rules: ["cage.nerve", "cage.loud", "cage.run-in", "cage.panic"],
    }),
    row({
      id: T.nerve,
      name: "nerve",
      kind: "term",
      forms: ["nerve"],
      short: "How much Fright a thing takes before it runs into the cage.",
      page: [
        "A thing's nerve is how much Fright it takes before it runs.",
        "Nothing is killed: a thing whose Fright reaches its nerve breaks, and runs into the cage.",
        "Fright that lands exactly on its nerve breaks it with no panic, and past that each point is panic.",
      ],
      rules: ["cage.nerve", "cage.run-in"],
    }),
    row({
      id: T.panic,
      name: "panic",
      kind: "term",
      forms: ["panic"],
      short: "Fright past a thing's nerve. In the cage every point of it pushes the bars one harder.",
      page: ["Fright past a thing's nerve is panic.", "In the cage every point of panic pushes the bars one harder.", "Calming the cage takes it off: all of it, or half with Duck."],
      rules: ["cage.panic"],
    }),
    row({
      id: T.push,
      name: "push",
      kind: "term",
      forms: ["push", "pushes"],
      short: "How hard what is in the cage pushes on the bars: each thing's own push, and its panic.",
      page: [
        "Once in the cage, a thing pushes the bars with its own push, shown on it.",
        // W1 r1, looker-rules F5: a thing's push is its own, whatever its class (the Director is Safe and pushes 22).
        "Its push is its own, whatever its class.",
        "Some push harder or softer for what you do or for who is in there with them, and it says how on them.",
        "A thing pushes half as hard once a turn, however many cards say so.",
        "In the cage every point of panic pushes the bars one harder.",
        "As your turn ends, the door shuts if the bars cover the push in the cage.",
      ],
      rules: ["cage.push", "cage.panic", "cage.door"],
    }),
    row({
      id: T.bars,
      name: "bars",
      kind: "term",
      forms: ["bars?"],
      short: "What the cage holds with. As your turn ends, the door shuts if the bars cover the push.",
      page: [
        "Cards put bars up.",
        "As your turn ends, if the bars cover the push in the cage, the door shuts on everything in it, and the cell takes every bar.",
        "An empty cage keeps its bars.",
        `If the bars are short, you hold the door for ${doorPrice} health for each bar short, or the cage bursts.`,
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
      short: "The open cage in the room. A thing runs into it the moment its Fright reaches its nerve.",
      page: [
        "A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it.",
        "Some things make another wait, or wait themselves. A thing that waits stays out at its nerve and runs in the moment it's let go. More Fright on it is panic, unless it waits until tomorrow.",
        "Some go along with another as it runs in, whatever their Fright, and it says so on them.",
        "No card can aim at a thing in the cage.",
        "As your turn ends, the door shuts on everything in the cage if your bars cover their push. If the bars are short, you hold the door or the cage bursts.",
        "Nothing is in the cage during the things' turn.",
        // W1 r1, looker-rules F17: "until it is caged" means until a door shuts on it.
        "A thing is caged when a door shuts on it. In the open cage it is not caged yet.",
      ],
      rules: ["cage.run-in", "cage.door", "cage.short", "cage.their-turn"],
    }),
    row({
      id: T.door,
      name: "door",
      kind: "term",
      forms: ["doors?"],
      short: "The cage's door. When it shuts, everything in the cage goes into one cell, out of the fight, and a new cage stands.",
      page: [
        "As your turn ends, if the bars cover the push in the cage, the door shuts on everything in it: one cell, out of the fight.",
        "Some get out as the door shuts, or are held only by bars that stood before this turn, and you see it before you end your turn.",
        "The cell takes every bar, and a new cage stands.",
        "If the bars are short, you hold the door or the cage bursts.",
      ],
      rules: ["cage.door", "cage.short"],
    }),
    row({
      id: T.cell,
      name: "cell",
      kind: "term",
      forms: ["cells?"],
      short: "Where a shut door puts what was in the cage, out of the fight. Each cell pays prize money when you win the fight.",
      page: ["A shut door puts everything in the cage into one cell, out of the fight.", "The fight is won when the last thing is shut in.", "As it closes, each cell pays prize money by the square of its head count."],
      rules: ["cage.door", "cage.win"],
    }),
    row({
      id: T.hold,
      name: "Hold the door",
      kind: "term",
      forms: ["hold the door", "holding the door", "held door"],
      short: `If the bars are short as your turn ends, you may hold the door: you lose ${doorPrice} health for each bar short, and the door shuts.`,
      page: [`Holding the door costs ${doorPrice} health for each bar short, which Block does not stop.`, "The door then shuts as if the bars had held.", "It is not offered when it would end the run or keep nobody in."],
      rules: ["cage.short"],
    }),
    row({
      id: T.burst,
      name: "burst",
      kind: "term",
      forms: ["bursts?"],
      // A4 r3 (LN704, LN717, LN719): what breaks out breaks a bar for each point it hits for, and no more.
      short: "If the bars are short and you let the cage burst, everything in it gets out, Cornered. Its hits break the bars first, a bar for each point.",
      page: [
        "Everything in the cage gets out at half its nerve, rounded down, with no panic, and Cornered.",
        "On the things' turn, each hit of a thing that got out breaks a bar for each point first, and only what the bars do not take reaches you.",
        "Bars it does not break stay up.",
        "A few things get out without a burst. Each says how on it, and none is Cornered for it.",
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
        "An antimemetic field shows on the thing that has it, and says how often it takes a card: every card you play, or every second card you play in a turn, as the Grey Man's does.",
        "While that thing is on the board, each such card discards a random card from your hand once it is done.",
        "A field ends when its thing is shut in.",
      ],
      rules: ["cage.field"],
    }),
    row({
      id: T.calm,
      name: "calm",
      kind: "term",
      forms: ["calm", "calms", "calmed", "calming"],
      short: "Calming takes panic off what is in the cage. Duck leaves half of it, rounded down, and any other calm leaves none.",
      page: [
        "Calming the cage takes panic off everything in it. There, There calms one thing: the one that pushes hardest.",
        "Duck leaves each thing half its panic, rounded down.",
        "Any other calm leaves none: each thing falls back to its nerve.",
        "Some calms pay you for the panic they take off, in bars, cards, Hype or Block.",
      ],
      rules: ["cage.panic"],
    }),
    row({
      id: T.loud,
      name: "Loud",
      kind: "keyword",
      forms: ["Loud"],
      short: "When the card has done its act, everything loose and everything in the cage takes its Loud number as Fright, its own target too.",
      page: [
        "When a card has done its act, everything not shut in takes its Loud number as Fright, in the cage or out, its own target too.",
        "Some things do not hear it, and it says when on them.",
        "A loud card makes the cage harder to hold: its Loud is panic on what is in there, and each point needs one more bar.",
      ],
      rules: ["cage.loud"],
    }),
    row({
      id: T.quiet,
      name: "Quiet",
      kind: "keyword",
      forms: ["quiet"],
      short: "A quiet card makes no noise: it frightens nothing but what its words say.",
      page: ["A quiet card frightens nothing by its noise.", "A thing a quiet card brings exactly to its nerve runs in with no panic."],
      rules: ["cage.loud"],
    }),
    row({
      id: T.loose,
      name: "loose",
      kind: "term",
      forms: ["loose"],
      short: "In the room: not in the cage and not shut in a cell.",
      page: ["A card you aim can go on any loose thing, and something else may step in front of it."],
      rules: ["cage.picks"],
    }),
    row({
      id: T.hiding,
      name: "Hiding",
      kind: "term",
      forms: ["hiding", "hides", "hider"],
      short: "A thing that hides keeps its intent from you until a card is aimed at it.",
      page: ["A hider's intent shows from the moment a card is aimed at it.", "A card's Loud alone does not find it."],
      rules: ["cage.hider"],
    }),
    row({
      id: T.intent,
      name: "intent",
      kind: "term",
      forms: ["intents?"],
      short: "What a thing will do on its next move, shown over it.",
      page: [
        "A thing's intent shows what it does on its next move.",
        "A hider's intent shows from the moment a card is aimed at it.",
        // The signs the client draws and no page named (client/glyphs.tsx `cut`, `mend`, `lost`); the hit, the door and the question mark are its questions'.
        "An hourglass is a thing winding up: it hits nobody this turn, and the number beside the hourglass is what it hits for next turn, or the turn after next where its sign says so.",
        "The other signs over a thing: two bars with a cross between them cut that many of your bars, a column with an arrow going up takes that much Fright off the thing itself, and a spiky mark with a line through it is a move lost.",
      ],
      rules: ["cage.hider", "cage.winds"],
    }),
    row({
      id: T.cls,
      name: "class",
      kind: "term",
      forms: ["class", "classes"],
      // W1 r1, looker-rules F5: class sets no push; only what counts classes reads it.
      short: "A thing's class: Safe, Euclid or Keter. Only the cards and trophies that count classes read it.",
      page: ["A thing's class is shown under it.", "Its push is its own, whatever its class.", "Only the cards and trophies that count classes read it."],
      rules: ["cage.push"],
    }),
    row({
      id: T.head,
      name: "head",
      kind: "term",
      forms: ["heads?"],
      // W1 r1, looker-rules F19: said plainly.
      short: "Each thing a door shuts on, a cell holds or a dare bets on is a head. A Special Guest counts as more.",
      page: ["A cell pays prize money by the square of its head count.", "A dare bets on the heads its door shuts on."],
      rules: ["cage.win", "dare.bet"],
    }),
    row({
      id: T.hype,
      name: "Hype",
      kind: "term",
      forms: ["Hype"],
      // Regression (a fresh player on Hard, 2026-12-22, shot 0042): it said only that the cards that say Hype use it, and not
      // for what. What it buys is every kind of card that reads it (test/wiki-parts.test.ts holds the four to the pack).
      short: "A count you build up in a fight, which stays from turn to turn. The more you have, the more some cards frighten a thing, put up bars, give you Block or draw cards. Only the cards and trophies that say Hype use it.",
      page: ["Your Hype stays from turn to turn, and falls only when a card spends it.", "The more you have, the more some cards frighten a thing, put up bars, give you Block or draw cards.", "Only the cards and trophies that say Hype use it."],
      rules: ["cage.hype"],
    }),
    row({
      id: T.noise,
      name: "big noise",
      kind: "term",
      forms: ["big noise"],
      short: `The Loud of every card of Loud ${cage.bigLoud} or more played this turn, as it landed, added up. It is gone when the turn ends.`,
      page: [`The big noise is the Loud of every card of Loud ${cage.bigLoud} or more played this turn, as it landed.`, "The cards that name it read it.", "It is gone when the turn ends."],
      rules: ["cage.big-noise"],
    }),
    row({
      id: T.spooked,
      name: "Spooked",
      kind: "term",
      forms: ["Spooked"],
      short: "Every Loud number lands on it once more for each Spooked on it, until it is caged.",
      page: ["Every Loud number lands on a Spooked thing once more for each Spooked on it, in the cage or out.", "It stays until the thing is caged."],
      rules: [],
    }),
    row({
      id: T.jittery,
      name: "Jittery",
      kind: "term",
      forms: ["Jittery"],
      short: "Each card you aim at it frightens it 1 more for each Jittery on it, until it is caged.",
      page: [
        "Each card you aim at a Jittery thing frightens it 1 more for each Jittery on it.",
        "A card that acts on a thing twice or more counts each time as a card you aim at it, so Jittery answers each time.",
        "It stays until the thing is caged.",
      ],
      rules: [],
    }),
    row({
      id: T.camera,
      name: "On Camera",
      kind: "term",
      forms: ["On Camera"],
      short: "Each card whose Fright or Loud reaches it gives you 1 Hype for each On Camera on it.",
      page: ["Each time a card's Fright or Loud reaches a thing On Camera, you gain 1 Hype for each On Camera on it."],
      rules: [],
    }),
    row({
      id: T.creeped,
      name: "Creeped Out",
      kind: "term",
      forms: ["Creeped Out"],
      short: "With your first card each turn, the thing takes as much Fright as its Creeped Out. It stays until it is shut in or a card turns it into Fright, and a burst halves it.",
      // W1 r1, looker-rules F16: a burst halves it, rounded down (mechanics/cage/ops/dread.ts), as the burst's rule halves.
      page: ["With your first card each turn, a Creeped Out thing takes as much Fright as its Creeped Out.", "It stays until the thing is shut in or a card turns it into Fright.", "A burst halves it, rounded down."],
      rules: ["cage.short"],
    }),
    row({
      id: T.guest,
      name: "Special Guest",
      kind: "term",
      forms: ["Special Guests?"],
      short: "In the cage it counts 1 more head for each, at its door, in its cell and in a dare.",
      page: [`${listedAnd(guestMakers)} make a thing a Special Guest: in the cage it counts 1 more head for each.`],
      rules: [],
    }),
    // 2026-12-22 (the cards round): the one word for what stays on a thing and shows on its line, and for nothing else.
    row({
      id: T.mark,
      name: "mark",
      kind: "term",
      forms: ["marks?"],
      short: `What a card or a burst leaves on a thing: ${listedAnd(statusNames())}.`,
      page: [
        `A mark is what a card or a burst leaves on a thing. The kinds of mark are ${listedAnd(statusNames())}.`,
        "A card that counts the kinds of mark on a thing counts each kind once, however much of it the thing has.",
        "A thing's class, its count and its hiding are not marks.",
      ],
      rules: [],
    }),
    row({
      id: T.used,
      name: "Used up",
      kind: "keyword",
      forms: ["used up", "use up"],
      // 2026-12-23: what stays of a hand used up left Empty the Warehouse's face for this tip.
      short: `Once played, it is out until the fight ends. Using up your hand leaves ${keptNames()} in it.`,
      page: ["A card that is used up is out for the rest of the fight.", "A dare card is used up when played.", `A card that uses up your hand leaves ${keptNames()} in it.`],
      rules: ["dare.bet"],
    }),
    row({
      id: T.dare,
      name: "Dare",
      kind: "keyword",
      forms: ["dares?"],
      // W1 r1, looker-rules F16: the door that clears the room moves a lost dare's forfeit to the next fight (rule dare.cleared).
      short: `A bet on your next door, and its card is used up. Won, it pays ${dare.paysPerHead} prize money for each thing it bets on, or ${dare.tightPays} for a bet on bars to spare. Lost, its forfeit of health lands at the start of the next turn, or of your next fight when the door that lost it cleared the room.`,
      page: [
        "A dare card bets on the next door you shut: that it holds a number of things or more, or that the bars hold it with only a few to spare.",
        "The next door that shuts after you take it judges it, held or not.",
        "A burst before its door loses it.",
        `A dare you win pays ${dare.paysPerHead} prize money for each thing it bets on: ${dareSizes.map((n) => `${dare.paysPerHead * n} for ${numberWord(n)}`).join(", ")}, and ${dare.tightPays} for a bet on bars to spare. Some also put ${dare.aheadBars} bars up as your next fight starts.`,
        `Lost, a dare costs you ${dare.forfeit} health at the start of the next turn, and ${dare.step} more for each dare that was still open when you took it.`,
        "Lost by the door that clears the room, its forfeit lands at the start of your next fight's first turn; in the run's last fight it lands at once, but never takes your last health.",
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
        `A dare's forfeit is ${dare.forfeit} health, and ${dare.step} more for each dare still open when you take it.`,
        "It lands at the start of the next turn, or, when the door that lost the dare cleared the room, at the start of your next fight's first turn; in the run's last fight it lands at once.",
        "Nothing forgives a forfeit.",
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
      short: "The run's money. Cells and won dares pay it, and the shop takes it.",
      // The run bar's own words for the two (client/fight.tsx `PRIZE_LINE`). Regression (2026-12-21): the page left them
      // out, so the ask said the wiki does not cover what a Hard fight pays.
      page: [
        `As a fight closes, each cell pays prize money by the heads in it: ${[1, 2, 3, 4].map((n) => `${cellOf(n)} for ${n === 1 ? "one thing" : numberWord(n)}`).join(", ")}.`,
        `A Hard fight pays ${hardPays} more, and the boss of each floor but the last ${bossPays} more.`,
        "A won dare pays it too, and so do a few rooms' bonuses.",
      ],
      rules: ["cage.win", "dare.won"],
    }),
    row({
      id: T.block,
      name: "Block",
      kind: "keyword",
      forms: ["Block"],
      short: "Hits take Block before health. It lasts until your next turn, and it does not stop what holding the door costs.",
      page: ["A hit takes Block before it takes health.", "What is left of it is gone as your next turn starts.", "Holding the door costs health that Block does not stop."],
      rules: ["cage.short"],
    }),
    row({
      id: T.cornered,
      name: "Cornered",
      kind: "status",
      forms: ["Cornered"],
      short: "It got out when the cage burst. Each of its hits lands half again as hard for each burst it got out in, until it is caged.",
      // W1 r1, looker-rules F14: the number beside Cornered on the screen is what it adds to the thing's next hit.
      page: ["A burst lets everything in the cage out Cornered.", "A Cornered thing hits half again as hard for each burst it got out in, until it is caged.", "The number the screen shows beside it is how much more its next hit does.", ...madeLines("Cornered", T.cornered)],
      rules: ["cage.cornered", "cage.short"],
    }),
    row({
      id: T.starstruck,
      name: "Starstruck",
      kind: "status",
      forms: ["Starstruck"],
      short: "Its hits are a quarter softer until it is caged.",
      page: [
        "A Starstruck thing's hits are a quarter softer until it is caged.",
        `However much Starstruck a thing holds, its hits are no softer than that.${starCounters.length === 0 ? "" : ` ${listedAnd(starCounters)} ${starCounters.length === 1 ? "counts" : "count"} how much it holds.`}`,
        ...madeLines("Starstruck", T.starstruck),
      ],
      rules: [],
    }),
    row({
      id: T.counted,
      name: "Counted",
      kind: "status",
      // W1 r1, looker-rules F7: the bare word "count" is Hype's and head's too, so only a thing's own count links here.
      forms: ["Counted", "(?<=thing that )counts", "(?<=It )counts", "(?<=its )count"],
      short: "A thing that counts raises its count after each of its moves. Each of its hits lands harder by its count.",
      page: ["A thing that counts raises its count after each of its moves, even one it loses to a prize.", "Some count only the moves their own rule names.", "Each of its hits lands harder by its count.", ...madeLines("Counted", T.counted)],
      rules: ["cage.count"],
    }),
    row({
      id: T.bag,
      name: "Your bag",
      kind: "status",
      forms: ["Your bag", "Bag Check"],
      short: `The last boss counts your deck as it comes in. For each card over ${bagFree}, each of its hits lands 1 harder.`,
      page: [
        `The last boss counts the cards in your deck each time it comes in, ${hardCard} too on Hard. ${bagFree} are free.`,
        "For each card over that, each of its hits lands 1 harder until it is shut in. No card takes that off it.",
        `The deck at the top of the screen keeps the count between fights: 22/${bagFree} is 22 cards, and ${bagFree + 3} +3 is ${bagFree + 3} cards, for which each hit lands 3 harder.`,
        "The Shop takes a card out for prize money, and the count comes down with it.",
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
      page: [`At a Rest stop you rest and heal ${restHeals} of your full health, or you Read.`],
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
      short: "SCP-261, a vending machine in the corridor: buy a tray of two things, or pay to take a card out of your deck.",
      page: ["The Shop is SCP-261, a vending machine that gives something else each time. It sells trays for prize money, two things on each: a trophy or a card only it sells, and a card with it. You buy a tray whole or not at all.", "The Shop takes one card a visit out of your deck, for prize money, and the price rises each time."],
      rules: [],
    }),
    // The run round the fights: the map's signs, trophies, the two settings and a room's bonus. Nothing here names the last
    // act, whose foes the wiki keeps to itself (packages/wiki/src/ask.ts `hiddenAct`).
    row({
      id: T.map,
      name: "Map",
      kind: "term",
      forms: ["Map", "map"],
      short: "The plan of the act: every room and every way between them, seen from the start.",
      page: [
        `A run is ${acts} acts, one map each. First come ${actsNamed.join(", then ")}. Each act ends with its boss.`,
        // The signs as the client draws them (client/glyphs.tsx); the last act's boss has a sign of its own.
        `The signs on the map: a cross is a fight, and a cross in a red ring is a Hard fight. A question mark is an Unknown room. A crossed box is Stores, where you pick one trophy of ${storesOffer}. A bed is Rest, and a hatch with an arrow is the Shop. Stairs lead to the boss of the first ${bossesBefore} acts.`,
        "Most Unknown rooms are one hand long, with a prize for what you shut in. The rest are fights, and never two in a row. You see which it is when you go in.",
      ],
      rules: [],
    }),
    row({
      id: T.trophy,
      name: "Trophy",
      kind: "term",
      forms: ["Trophy", "trophy", "Trophies", "trophies"],
      short: "A thing you keep for the whole run. Its words say what it does for you.",
      page: ["You keep a trophy for the whole run. Its words say what it does for you."],
      rules: [],
    }),
    row({
      id: T.hard,
      name: "Regular and Hard",
      kind: "term",
      // Never a Hard fight's word, nor a name that opens with it (Hard Hat, Hard to Destroy).
      forms: ["Regular and Hard", "Regular", "Hard(?! (?:fights?|rooms?|Hat|to)\\b)"],
      short: "The two settings of a run. You choose one as the run starts.",
      page: [
        `On Hard, bosses and other big things have at least ${hardNerve} more nerve.`,
        `On Hard, your deck starts with ${hardCard}, a card that can't be played.`,
        `On Hard, you heal ${bossHeals("hard")} your missing health after an act's boss, not all of it.`,
        ...hardMore.map((l) => `On Hard, ${l[0]!.toLowerCase()}${l.slice(1)}`),
      ],
      rules: [],
    }),
    row({
      id: T.bonus,
      name: "Bonus",
      kind: "term",
      forms: ["Bonus", "bonus", "Bonuses", "bonuses"],
      short: "An extra thing to do in a room, for a small reward.",
      page: [
        "A thumbs up beside you in a fight means the room has a bonus. Its words say what to do and what it pays: a little health, a little prize money, a second card from the same choice, or the name of a fight ahead. Some ask for the room's prize money in return.",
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
      page: [`Win a run on Hard, and three sponsors' deals are laid out each time you start one there. Until then, each run on Hard you lose in Act ${game.tunings!.asks!.lostIn} adds one, up to three. You take one or none.`, "A deal is a gift with a catch, and both last the whole run.", ...dealsOf(game).map((d) => `${d.name}: ${d.face}`)],
      rules: [],
    }),
  ],
};
