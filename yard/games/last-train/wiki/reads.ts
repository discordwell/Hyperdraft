// What the pack makes and reads, in the wiki's terms: each word of the card language (mechanics/language.ts) and each word
// a foe says to the train, with the terms it makes and the ones it reads. A card's, a fitting's and a foe's come from the
// words it is written in, so a new card, fitting or foe states nothing here, and a new word fails to compile until it does.
//
// Beside them the pack's numbers as the pages and the answers quote them, read from the acts and never typed.

import type { CardDef, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import type { FittingRow } from "../content/fittings.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES, HARD, RATTLED, STRENGTH } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { mostWith } from "../mechanics/train/carriages.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { cardData } from "../mechanics/train/data.ts";
import type { FoeWord } from "../mechanics/train/foe-words/rows.ts";
import { foeWordOf } from "../mechanics/train/foe-words/table.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { Act, ActKind, ActOf, FoeData, Hears, Hold, StandingName, Tally } from "../mechanics/types.ts";
import { TRAIN, countsOf, flatActs, hearsOf, heldBy } from "../mechanics/types.ts";

/** Every term's id, so the readings and the rows name one list. A status's is the status's id: Strength's, Flagged's and Rattled's. */
export const T = {
  train: "train",
  locomotive: "locomotive",
  caboose: "caboose",
  carriage: "carriage",
  play: "play",
  couple: "couple",
  firstCoupled: "first-coupled",
  freeCoupled: "free-coupled",
  firstCard: "first-card",
  pass: "pass",
  activate: "activate",
  repeat: "repeat",
  swap: "swap",
  move: "move",
  loaded: "loaded",
  sitOut: "sit-out",
  heat: "heat",
  drag: "drag",
  highball: "highball",
  wide: "wide-open",
  alight: "alight",
  cows: "cows-aboard",
  cinder: "cinder",
  dead: "dead-carriage",
  turnStart: "start-of-turn",
  turnEnd: "end-of-turn",
  energy: "energy",
  block: "block",
  strength: STRENGTH,
  flagged: "exposed",
  rattled: RATTLED,
  later: "next-turn",
  intent: "intent",
  ahead: "ahead",
  alongside: "alongside",
  aboard: "aboard",
  aim: "aim",
  inWay: "in-the-way",
  loose: "knocked-loose",
  uncouple: "uncouple",
  hook: "hook",
  rear: "back-carriage",
  front: "front-carriage",
  third: "third-carriage",
  middle: "middle-carriage",
  beside: "carriage-ahead",
  newest: "coupled-last",
  hardest: "hits-hardest",
  blocker: "most-block",
  backCar: "carriage-short",
  model: "model",
  smoke: "smoke",
  deck: "deck",
  drawPile: "draw-pile",
  discard: "discard-pile",
  extraCard: "extra-card",
  upgraded: "upgraded",
  colour: "colour",
  fitting: "fitting",
  berth: "berth",
  money: "money",
  pickUp: "pick-up",
  rider: "rider",
  unknown: "unknown",
  water: "water",
  shop: "shop",
  wreck: "wreck",
  bill: "bill-of-sale",
  hardFight: "hard-fight",
  hard: "hard",
  map: "map",
  fight: "fight",
  boss: "boss",
  health: "health",
} as const;
export type TermId = (typeof T)[keyof typeof T];

type Says = { readonly makes?: readonly TermId[]; readonly reads?: readonly TermId[] };
const NONE: Says = {};
const makes = (...ids: readonly TermId[]): Says => ({ makes: ids });
const reads = (...ids: readonly TermId[]): Says => ({ reads: ids });
/** A carriage activated by something: a repeat (Flywheel counts it). */
const ACTIVATES = makes(T.activate, T.repeat);

/** The count a card reads, by its tally. None: a count of this very act's, or of something with no page. */
const TALLY_TERMS: Readonly<Record<Tally, TermId | null>> = {
  heatRun: T.heat,
  heatCars: T.heat,
  otherHeatCars: T.heat,
  aheadHeat: T.heat,
  hitCars: T.pass,
  blockCars: T.block,
  repeatsTurn: T.repeat,
  repeatsSince: T.repeat,
  cardsPlayed: T.play,
  laid: T.couple,
  drawn: T.drawPile,
  drawnPast: T.extraCard,
  heatTurn: T.heat,
  spentTurn: T.heat,
  lostFight: T.loose,
  lostSelf: T.loose,
  lostLately: T.loose,
  burnedFight: T.cinder,
  foeHits: null,
  cinders: T.cinder,
  hand: null,
  cars: T.loaded,
  full: T.loaded,
  atBack: T.rear,
  empty: T.carriage,
  wallCars: T.block,
  colours: T.colour,
  cows: T.cows,
  cowCars: T.cows,
  ownCows: T.cows,
  cowsThere: T.cows,
  named: T.intent,
  flagged: T.flagged,
  goesForTrain: T.intent,
  heat: T.heat,
  block: T.block,
  blockLeft: T.block,
  blow: T.intent,
  energy: T.energy,
  health: T.health,
  scrip: T.money,
  worked: T.activate,
  firstStands: T.couple,
  ownRepeats: T.repeat,
  frontRepeats: T.repeat,
  itsFires: T.repeat,
  took: null,
  tookCost: T.energy,
  heard: null,
};

/** What a listener hears, by what it hears. None: a hit and a draw have no page of their own. */
const HEARS_TERMS: Readonly<Record<Hears, TermId | null>> = {
  fight: T.fight,
  won: T.fight,
  turnStart: T.turnStart,
  pass: T.pass,
  turnEnd: T.turnEnd,
  repeat: T.repeat,
  dealt: null,
  hits: null,
  spent: T.heat,
  drawn: null,
  drawnPast: T.extraCard,
  cinderDrawn: T.cinder,
  played: T.play,
  stands: T.couple,
  coupled: T.couple,
  shuffled: T.drawPile,
  lost: T.loose,
  burned: T.cinder,
  cowAboard: T.cows,
  foeHits: null,
  struck: null,
  stopped: T.block,
  boarded: T.aboard,
  felled: null,
};

/** What holds, by its name. */
const HOLD_TERMS: Readonly<Record<StandingName, (h: Hold) => Says>> = {
  moreHeat: () => makes(T.heat),
  firstHeat: () => makes(T.heat),
  boilerEvery: () => reads(T.heat),
  moreBlock: () => makes(T.block),
  keepBlock: () => reads(T.block),
  blockToHeat: () => ({ makes: [T.heat], reads: [T.block] }),
  noHits: () => NONE,
  softer: () => NONE,
  takesAll: () => reads(T.loose),
  holds: () => reads(T.loose),
  carHolds: () => reads(T.loose),
  decoy: () => reads(T.intent),
  saves: () => ({ makes: [T.loose], reads: [T.block] }),
  safe: () => reads(T.loose, T.aboard),
  worksBoarded: () => reads(T.aboard, T.sitOut),
  keepHand: () => NONE,
  keepEnergy: () => reads(T.energy),
  handBack: () => reads(T.play),
  moreDraw: () => NONE,
  noHand: () => reads(T.turnStart),
  moreEnergy: () => makes(T.energy),
  oweHealth: () => reads(T.energy, T.health),
  playCinders: () => reads(T.cinder),
  freeCinders: () => reads(T.cinder),
  cheaper: () => reads(T.energy),
  comesBack: () => reads(T.play),
  freeLays: () => reads(T.couple),
  freeBack: () => reads(T.couple),
  laidTimes: () => ({ ...ACTIVATES, reads: [T.couple] }),
  bothLines: () => reads(T.play, T.couple),
  moves: (h) => ({ makes: "activate" in h ? [T.move, T.activate, T.repeat] : [T.move] }),
  twice: (h) => ("in" in h ? { ...ACTIVATES, reads: [T.highball] } : ACTIVATES),
  alightTimes: () => ({ ...ACTIVATES, reads: [T.alight] }),
  burnLate: () => reads(T.alight),
  fireproof: () => reads(T.alight),
  spareFires: () => reads(T.alight),
  startPasses: () => ({ makes: [T.pass], reads: [T.turnStart] }),
  morePasses: () => ({ makes: [T.pass], reads: [T.highball] }),
  tuned: () => reads(T.upgraded),
  mirror: () => NONE,
  deadMirror: () => reads(T.dead),
  cowsGive: () => ({ makes: [T.heat, T.extraCard], reads: [T.cows] }),
  hitsMore: () => NONE,
  spills: () => NONE,
  sharedHerd: () => reads(T.cows),
  cowsCount: () => reads(T.cows),
  dragSlips: () => reads(T.drag),
  moreCars: (h) => ("n" in h && h.n !== undefined && h.n < 0 ? reads(T.carriage) : makes(T.carriage)),
  boxcars: () => makes(T.carriage, T.dead),
  swingLay: () => ({ makes: [T.uncouple], reads: [T.couple] }),
  highballCost: () => reads(T.highball, T.wide),
  noWideOpen: () => reads(T.wide),
  fewerCinders: () => reads(T.highball, T.cinder),
  softCinders: () => reads(T.cinder),
  seeTwo: () => reads(T.intent),
  noSmoke: () => reads(T.smoke, T.intent),
  lastStand: () => reads(T.health),
  noRest: () => reads(T.water),
  restAndWork: () => reads(T.water),
  restUpgrades: () => ({ makes: [T.upgraded], reads: [T.water] }),
  pickMore: () => reads(T.fight),
  knowsUnknown: () => reads(T.unknown),
};

/** What one act makes and reads of itself, by its kind: what its numbers count and the acts inside it are read for every act alike (`saysOf`). */
const ACT_TERMS: { readonly [K in ActKind]: (a: ActOf<K>) => Says } = {
  hit: () => NONE,
  flag: () => makes(T.flagged),
  rattle: () => makes(T.rattled),
  strength: () => makes(T.strength),
  throwOff: () => reads(T.aboard),
  block: () => makes(T.block),
  draw: () => makes(T.extraCard),
  drawTo: () => makes(T.extraCard),
  energy: () => makes(T.energy),
  heal: () => makes(T.health),
  loseHealth: () => reads(T.health),
  scrip: () => makes(T.money),
  heat: () => makes(T.heat),
  multiply: (a) => (a.what === "heat" ? { makes: [T.heat], reads: [T.heat] } : { makes: [T.block], reads: [T.block] }),
  boiler: () => reads(T.heat),
  spend: (a) => reads(a.what === undefined ? T.heat : { block: T.block, energy: T.energy, scrip: T.money }[a.what]),
  burn: () => reads(T.cinder),
  discard: (a) => reads(a.what === "cinder" ? T.cinder : T.discard),
  throw: () => makes(T.cinder),
  shuffle: () => reads(T.discard, T.drawPile),
  couple: (a) => (a.from === "cinder" ? makes(T.couple, T.dead) : a.from === "self" ? { makes: [T.couple], reads: [T.fight, T.drawPile] } : makes(T.couple)),
  stand: () => makes(T.dead),
  away: () => NONE,
  change: () => makes(T.couple, T.uncouple),
  return: () => NONE,
  next: (a) => (a.what === "noPass" ? reads(T.pass) : a.what === "passes" ? makes(T.pass) : a.what === "noHand" ? reads(T.turnStart) : makes(T.later)),
  activate: () => ACTIVATES,
  swap: (a) => (a.activate === true ? makes(T.swap, T.activate, T.repeat) : makes(T.swap)),
  destroy: (a) => (a.to === "hand" ? makes(T.uncouple, T.loose) : makes(T.loose)),
  playLine: () => reads(T.play),
  again: () => reads(T.intent),
  hire: () => ({ makes: [T.couple], reads: [T.intent] }),
  sitOut: () => makes(T.sitOut),
  tune: () => makes(T.upgraded),
  copy: () => NONE,
  highball: (a) => ({ makes: a.clean === true ? [T.highball] : [T.highball, T.cinder], reads: [T.drag] }),
  cows: () => makes(T.cows),
  gather: () => reads(T.cows),
  light: () => makes(T.alight),
  putOut: () => reads(T.alight),
  drag: (a) => (a.n === "none" || a.n < 0 ? reads(T.drag) : makes(T.drag)),
  if: () => NONE,
  on: (a) => reads(...hearsOf(a).flatMap((h) => HEARS_TERMS[h] ?? [])),
  while: (a) => HOLD_TERMS[a.what](a),
};

/** What each word a foe says to the train makes and reads. */
const FOE_TERMS: Readonly<Record<FoeWord, Says>> = {
  drag: makes(T.drag),
  board: NONE,
  light: makes(T.alight),
  hook: makes(T.hook, T.loose, T.strength),
  pull: makes(T.loose),
  town: makes(T.model),
  freeze: makes(T.sitOut),
  turn: NONE,
  bill: reads(T.train),
  pack: NONE,
  crash: NONE,
  rob: reads(T.money),
  tip: makes(T.loose),
  cut: { makes: [T.loose], reads: [T.highball] },
  kick: makes(T.loose),
  call: NONE,
  halve: reads(T.heat),
  ash: makes(T.cinder),
  cast: reads(T.train),
  copies: reads(T.train),
  serve: { reads: [T.train, T.highball] },
  bet: reads(T.highball),
  cure: reads(T.block),
  drinks: makes(T.strength),
};

function saysOf(a: Act): Says {
  const own = (ACT_TERMS[a.do] as (x: Act) => Says)(a);
  return joined([own, reads(...countsOf(a).flatMap((t) => TALLY_TERMS[t] ?? [])), ...heldBy(a).map(saysOf)]);
}
const joined = (xs: readonly Says[]): Says => ({ makes: xs.flatMap((x) => x.makes ?? []), reads: xs.flatMap((x) => x.reads ?? []) });
const rolesIn = (s: Says): RoleOf[] => [...new Set(s.makes ?? [])].map((term): RoleOf => ({ term, role: "makes" })).concat([...new Set(s.reads ?? [])].map((term) => ({ term, role: "reads" })));

/** A card's: what it does by being in the deck, and both its lines' acts, at the tier. A card with no lines of its own (the Cinder, Hard's Ear Tag) is a dead carriage once laid. */
function cardRoles(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return rolesIn(makes(T.dead));
  const d = cardData(def);
  if (d === null) throw new Error(`${def.name} carries no train data`);
  const at = tier > 0 ? 1 : 0;
  return rolesIn(joined([...(d.inDeck?.[at] ?? []), ...d.played[at], ...d.coupled[at]].map(saysOf)));
}

/** A fitting's, from its rules; a Berth has none. */
function fittingRoles(def: RelicDef): RoleOf[] {
  const row: FittingRow = FITTINGS[def.id as string as FittingKey];
  return rolesIn(joined([...(row.berth === undefined ? [] : [makes(T.berth)]), ...row.rules.map(saysOf)]));
}

/** A foe's, from its words to the train and its own standing rules; its Strength on itself is core's op. */
function foeRoles(def: EnemyDef): RoleOf[] {
  const words = def.pattern.actions.flatMap((a) => a.effect).flatMap((o) => (o.op === "mech" && o.id === TRAIN ? [foeWordOf(o.ev)?.word ?? []].flat() : []));
  const data = def.mech?.[TRAIN] as unknown as FoeData | undefined;
  return rolesIn(joined([...words.map((w) => FOE_TERMS[w]), data?.inWay === true ? makes(T.inWay) : NONE, data?.smoke === true ? makes(T.smoke) : NONE, data?.bursts !== undefined ? reads(T.cinder) : NONE]));
}

/** The pack read for its terms: its cards' acts, its fittings' rules, its foes' words; core's own Block op (a foe's) makes Block. */
export const reading: RoleReading = { block: T.block, card: cardRoles, trophy: fittingRoles, foe: foeRoles };

// ---- the pack's numbers, as the pages and the answers quote them ---------------------------------------------------------

export type Face = "played" | "coupled";

/** The first act of a kind on a card's line before it is made better, those inside another included. */
export function actOn<K extends ActKind>(k: CardKey, face: Face, kind: K): ActOf<K> {
  const a = flatActs(KINDS[k][face][0]).find((x): x is ActOf<K> => x.do === kind);
  if (a === undefined) throw new Error(`last-train/wiki: ${k}'s ${face} line has no ${kind}`);
  return a;
}

/** The number of that act: what it deals, makes, gains or spends. */
export function numberOn(k: CardKey, face: Face, kind: "hit" | "heat" | "block" | "spend"): number {
  const { n } = actOn(k, face, kind);
  if (typeof n !== "number") throw new Error(`last-train/wiki: ${k}'s ${face} ${kind} is ${n}, not a number`);
  return n;
}

/** The number a fitting holds by a name: the energy of Bigger Whistle's Highball. */
export function fittingNumber(k: FittingKey, what: StandingName): number {
  const { rules }: FittingRow = FITTINGS[k];
  const h = rules.find((r) => r.do === "while" && r.what === what);
  if (h === undefined || !("n" in h) || typeof h.n !== "number") throw new Error(`last-train/wiki: ${k} holds no number of ${what}`);
  return h.n;
}

/** How many carriages a train with this fitting and no other can have, in a word. */
export const limitWith = (k: "old_flatcar" | "flying_switch"): string => numberWord(mostWith(trainTuning(game), FITTINGS[k].rules));

/** The cards with an act of one of these kinds on either line, in the pack's order. */
export const cardsThat = (...asks: readonly (ActKind | ((a: Act) => boolean))[]): string[] => Object.values(KINDS).filter((k) => flatActs([...k.played[0], ...k.coupled[0]]).some((a) => asks.some((q) => (typeof q === "string" ? a.do === q : q(a))))).map((k) => k.name);

/** The foes met before the last act that climb aboard more than once: their boarding stands in the round, not in what they open with. */
export const CLIMBS_AGAIN: readonly string[] = [...new Set(Object.values(FOES).filter((f) => f.act < 3 && f.cycle.some((m) => m.does.some((d) => "train" in d && d.train.startsWith("board")))).map((f) => f.name))];

/** The foes met before the last act that move before a Highball (`quick`) on Hard, by the names on their plates. */
export const MOVES_FIRST: readonly string[] = [...new Set(Object.values(HARD).filter((f) => f.act < 3 && f.data.quick === true).map((f) => f.name))];

/** An act that spends Heat, whatever it takes: some of it, or all there is. */
export const spendsHeat = (a: Act): boolean => a.do === "spend" && a.what === undefined;
