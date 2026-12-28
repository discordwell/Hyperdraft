// Delve's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's keywords and
// popouts, and the ask box read. Each term is a word the game's cards, keepsakes, foes or rules say with one meaning.
//
// - `short` is the popout, `page` the mechanic's page, a line each, in the rules' own words. A figure is read from the
//   game's tuning, and the rules a term names state it (`wiki.term-figures`).
// - `makes` and `reads` come from the pack's data through `reading`: what each course op a card holds makes and reads
//   (`OP_SAYS`, one row for every op, so a new op states its terms), what a card's own fields make (a Cairn's `feeds`, a
//   wall, a dig), and what each keepsake does (`KEEPSAKE_SAYS`, one row for every keepsake). `wiki.term-makers` holds
//   them to the engine's fights.
// - A status's page says how a player comes by it in the lines `makerLines` writes from the reading.
// - No term says "worked": the Work is the turn's act and nothing else (LN449).

import type { CardDef, Game, RelicDef } from "../../../packages/core/src/index.ts";
import { dealsOf, goldText } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading, Side, Unseen, Way } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { wakingWords } from "../mechanics/noise/index.ts";
import { NOISE_TUNING, noiseTuning } from "../mechanics/noise/tuning.ts";
import { stepsInWords } from "../mechanics/noise/waits.ts";
import { CRACKS, RAVENOUS, RISE, STATUS_ID, UNDERMINED, BLINDED } from "../content/statuses.ts";
import { cardData } from "../mechanics/course/data.ts";
import { KEEP } from "../mechanics/course/keepsakes.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { digNeeds, oreRaises } from "../mechanics/course/words.ts";
import type { Count, CourseCardData, CourseOp, FeedKind, OpName, StatusWord, Who } from "../mechanics/types.ts";
import { namedLine } from "./foes.ts";
import { QUESTIONS } from "./questions.ts";
import { REST_RAISES, RUN_PAGES, listed } from "./run.ts";

const GAME = "delve";

/** Every term's id, so the reading and the rows name one list. A status's term has its status's id. */
export const T = {
  work: "work",
  block: "block",
  more: "one-more-block",
  width: "width",
  tier: "level",
  metal: "metal",
  next: "next",
  right: "to-the-right",
  fire: "activate",
  stays: "stands",
  beside: "beside-the-course",
  usedUp: "used-up",
  firstHand: "in-your-first-hand",
  spike: "spike",
  edge: "tool",
  wall: "wall",
  flat: "stands-up-again",
  joins: "hits-with",
  gains: "what-it-gains",
  behindWalls: "behind-your-walls",
  fold: "beside-walls",
  struck: "each-ore-hits",
  lifts: "when-it-lifts",
  statuses: "statuses",
  thrown: "thrown-down",
  cairn: "cairn",
  light: "light",
  dark: "dark",
  night: "night-thing",
  front: "front-foe",
  guard: "guard",
  batter: "batter",
  reach: "reach",
  behind: "from-behind",
  snap: "snap",
  shy: "shy",
  rime: "rime",
  seam: "seam",
  face: "last-block",
  dig: "dig",
  beyond: "beyond-the-seam",
  ore: "ore",
  loose: "ore-shaken-loose",
  forge: "forge",
  noise: "noise",
  ring: "ring",
  mark: "mark",
  arrival: "arrival",
  level: "size",
  keepsake: "keepsake",
  gold: "gold",
  rise: RISE as string,
  ravenous: RAVENOUS as string,
  cracks: CRACKS as string,
  undermined: UNDERMINED as string,
  blinded: BLINDED as string,
  wager: "wager",
  loan: "on-loan",
} as const;
type TermId = (typeof T)[keyof typeof T];

// ---- the reading: what makes and reads each term, from the pack's data ------------------------------------------------

/**
 * What a course op or a keepsake makes and reads. For a status: whom it is given to (`on`) and how (`ways`: put on from
 * nothing, passed from one foe to others, or only added to what a foe holds).
 */
type Given = { readonly term: TermId; readonly on: Side; readonly ways: readonly Way[] };
type Says = {
  readonly makes?: readonly TermId[];
  readonly reads?: readonly TermId[];
  readonly status?: Given | readonly Given[];
};

const NONE: Says = {};

/** A status as a card names it, as its term. */
const statusTerm = (s: StatusWord): TermId => STATUS_ID[s] as TermId;

/** The term a count reads: a Cairn, a wall, a light, the ore, the dark's marks, a status. */
function countTerms(c: Count): TermId[] {
  switch (c) {
    case "cairn":
      return [T.cairn];
    case "wall":
      return [T.wall];
    case "light":
      return [T.light];
    case "edges":
      return [T.edge];
    case "oreDug":
      return [T.ore];
    case "oreBeyond":
      return [T.ore, T.beyond];
    case "oreLeft":
      return [T.seam];
    case "marks":
      return [T.mark];
    case "dark":
      return [T.dark];
    case "cracksFront":
      return [T.cracks];
    case "statuses":
      return [T.rise, T.cracks, T.undermined, T.blinded];
    case "foes":
    case "hand":
    case "lost":
    case "own":
      return [];
  }
}

/** Which foes an op names: every lit foe reads the lights, every night thing the night things. */
const whoReads = (who: Who | "self"): TermId[] => (who === "lit" ? [T.light] : who === "night" ? [T.night] : who === "arrived" ? [T.arrival] : []);

/** A status given to `who`: to Wren for "self", else to foes. */
const gives = (who: Who | "self", s: StatusWord, ways: readonly Way[]): Says => ({ status: { term: statusTerm(s), on: who === "self" ? "you" : "foes", ways }, reads: whoReads(who) });

type OpSays = { readonly [K in OpName]: (op: Extract<CourseOp, { readonly op: K }>) => Says };

/** What each op of the course makes and reads (mechanics/types.ts says what each does). Every op has a row. */
const OP_SAYS: OpSays = {
  hit: (o) => ({ reads: [...whoReads(o.who), ...(o.perStatus === undefined ? [] : [statusTerm(o.perStatus.status)])] }),
  hitStanding: (o) => ({ reads: [...countTerms(o.count), ...whoReads(o.who)] }),
  hitPer: (o) => ({ reads: [...countTerms(o.count), ...whoReads(o.who)] }),
  guard: () => ({ makes: [T.guard] }),
  tier: () => NONE,
  twice: () => NONE,
  widen: () => ({ makes: [T.more] }),
  muffle: () => ({ reads: [T.noise] }),
  topple: (o) => ({ makes: [T.thrown], reads: [T.wall, ...whoReads(o.who)] }),
  stone: (o) => ({ reads: whoReads(o.who) }),
  light: () => ({ makes: [T.light] }),
  edgeTier: () => ({ reads: [T.edge, T.lifts] }),
  foldMend: (o) => ({ reads: [...countTerms(o.count), ...(o.who === null ? [] : whoReads(o.who))] }),
  loose: () => ({ makes: [T.loose, T.ore, T.noise] }),
  oreHits: (o) => ({ reads: [T.ore, ...whoReads(o.who)] }),
  status: (o) => gives(o.who, o.status, ["puts"]),
  statusPer: (o) => {
    const g = gives(o.who, o.status, ["puts"]);
    return { ...g, reads: [...(g.reads ?? []), ...countTerms(o.count)] };
  },
  tick: (o) => ({ reads: [statusTerm(o.status), ...whoReads(o.who)] }),
  double: (o) => {
    const g = gives(o.who, o.status, ["adds"]);
    return { ...g, reads: [...(g.reads ?? []), statusTerm(o.status)] };
  },
  copyStatus: (o) => {
    const g = gives(o.to, o.status, ["passes"]);
    return { ...g, reads: [...(g.reads ?? []), statusTerm(o.status)] };
  },
  hitStatus: (o) => ({ reads: [statusTerm(o.status), ...whoReads(o.who)] }),
  hitLost: (o) => ({ reads: whoReads(o.who) }),
  strip: (o) => {
    const reads = o.what === "rise" ? [T.rise] : [T.guard];
    if (o.gain !== true) return { reads };
    return o.what === "rise" ? { status: { term: T.rise, on: "you", ways: ["passes"] }, reads } : { makes: [T.guard], reads };
  },
  guardHits: () => ({ reads: [T.guard, T.front] }),
  statusOnHits: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["adds"] }, reads: [statusTerm(o.status)] }),
  statusLifts: (o) => ({ reads: [statusTerm(o.status), T.edge] }),
  statusByNext: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["puts"] } }),
  carryStatus: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["passes"] }, reads: [statusTerm(o.status)] }),
  tierPer: (o) => ({ reads: countTerms(o.count) }),
  countDouble: (o) => ({ makes: countTerms(o.count), reads: countTerms(o.count) }),
  guardPer: (o) => ({ makes: [T.guard], reads: countTerms(o.count) }),
  guardRise: (o) => ({ makes: [T.guard], reads: countTerms(o.count) }),
  cairnfall: (o) => ({ makes: [T.thrown], reads: [T.cairn, ...whoReads(o.who)] }),
  tierKeep: () => NONE,
  asHigh: () => NONE,
  mendWalls: () => ({ reads: [T.wall] }),
  robWalls: (o) => ({ reads: [T.wall, ...whoReads(o.who)] }),
  unbatter: () => ({ reads: [T.wall, T.batter] }),
  hitBack: () => ({ reads: [T.wall] }),
  strikeOff: () => ({ makes: [T.joins], reads: [T.wall, T.front] }),
  rebuild: () => ({ makes: [T.thrown], reads: [T.wall, T.cairn] }),
  stagger: () => ({ reads: [T.wall] }),
  packWalls: () => ({ reads: [T.wall] }),
  spread: () => NONE,
  reveal: () => ({ reads: [T.dark] }),
  lampWalls: () => ({ makes: [T.light], reads: [T.wall, T.light] }),
  faceAt: () => ({ makes: [T.beyond], reads: [T.face] }),
  guardIfDigs: () => ({ makes: [T.guard], reads: [T.dig] }),
  digAll: () => ({ makes: [T.beyond, T.ore, T.noise], reads: [T.seam] }),
  seamAdd: () => ({ reads: [T.seam] }),
  digSeam: () => ({ makes: [T.ore, T.noise], reads: [T.seam] }),
  digMore: () => ({ makes: [T.ore], reads: [T.dig] }),
  oreExtra: () => ({ makes: [T.ore] }),
  oreAgain: () => ({ makes: [T.beyond, T.ore] }),
  digHits: () => ({ reads: [T.dig] }),
  putBack: () => ({ makes: [T.guard], reads: [T.ore, T.seam] }),
  again: () => NONE,
  acrossGap: () => NONE,
  climb: () => NONE,
  sand: () => NONE,
  drawNext: () => NONE,
  blockTimes: () => NONE,
  keep: () => NONE,
  fireHand: () => ({ reads: [T.light] }),
  edgesFromHand: () => ({ reads: [T.edge] }),
  returnNext: () => NONE,
  hits: (o) => ({ reads: whoReads(o.who) }),
  pull: () => NONE,
  thaw: () => ({ reads: [T.rime] }),
  halfGuard: () => ({ reads: [T.guard] }),
  hunker: () => ({ makes: [T.guard] }),
  balance: (o) => ({ reads: whoReads(o.who) }),
  reachToWalls: () => ({ makes: [T.behindWalls], reads: [T.reach, T.behind, T.wall, T.guard] }),
  oreOnFall: () => ({ makes: [T.ore] }),
  forgeFree: () => ({ reads: [T.forge] }),
  spendOre: (o) => {
    const then = o.then.map(opSays);
    return { makes: then.flatMap((s) => s.makes ?? []), reads: [T.ore, ...then.flatMap((s) => s.reads ?? [])] };
  },
  mend: () => NONE,
  exhaustJunk: () => NONE,
  lastJob: () => ({ makes: [T.thrown] }),
  heap: () => ({ makes: [T.cairn] }),
  rework: () => ({ reads: [T.edge] }),
  cap: () => ({ reads: [T.cairn] }),
  pair: () => NONE,
  burnBlock: () => NONE,
  roll: () => NONE,
  repeat: (o) => ({ reads: countTerms(o.count) }),
  noise: () => ({ makes: [T.noise] }),
  hush: () => ({ reads: [T.noise] }),
  braceDoor: () => ({ makes: [T.guard], reads: [T.arrival] }),
  marks: () => ({ reads: [T.edge] }),
  drill: () => ({ status: { term: T.cracks, on: "foes", ways: ["puts"] } }),
  shine: () => ({ status: { term: T.cracks, on: "foes", ways: ["puts"] } }),
  freeze: () => ({ status: { term: T.cracks, on: "foes", ways: ["puts"] } }),
  bone: () => ({ reads: [T.arrival] }),
  drop: () => NONE,
};

function opSays(o: CourseOp): Says {
  return (OP_SAYS[o.op] as (op: CourseOp) => Says)(o);
}

/** What a card's own fields make beyond its ops: what it counts as while it stands, a wall, a dig, a spike's ring. */
function fieldSays(d: CourseCardData): Says[] {
  const feeds: Readonly<Record<FeedKind, TermId>> = { cairn: T.cairn, wall: T.wall, light: T.light };
  return [
    d.feeds === undefined ? NONE : { makes: [feeds[d.feeds]] },
    d.kind === "edge" ? { makes: [T.edge] } : NONE,
    d.wall === undefined ? NONE : { makes: [T.wall] },
    d.wall?.guards === true ? { makes: [T.guard], reads: [T.gains] } : NONE,
    d.wall?.bites === undefined ? NONE : { status: { term: statusTerm(d.wall.bites.status), on: "foes", ways: ["puts"] } },
    d.wall?.healthPer === undefined ? NONE : { reads: countTerms(d.wall.healthPer.count) },
    d.digs === undefined ? NONE : { makes: [T.ore, T.noise], reads: [T.face] },
    d.spike === undefined ? NONE : { makes: [T.noise] },
    d.usedUp === true ? { makes: [T.usedUp] } : NONE,
    d.firstHand === true ? { makes: [T.firstHand] } : NONE,
  ];
}

/** Everything a card's course data says: its fields, its ops, what it does as it is built and on the seam's face. */
function cardSays(def: CardDef): Says[] {
  const d = cardData(game, def.id);
  if (d === null) return [];
  return [...fieldSays(d), ...d.ops.map(opSays), ...(d.onBuild ?? []).map(opSays), ...(d.onFace ?? []).map(opSays)];
}

/** Says as roles: what it makes and reads, and a status with its side and its ways. */
function rolesOfSays(says: readonly Says[]): RoleOf[] {
  const out: RoleOf[] = [];
  for (const s of says) {
    for (const term of s.makes ?? []) out.push({ term, role: "makes" });
    for (const term of s.reads ?? []) out.push({ term, role: "reads" });
    for (const g of s.status === undefined ? [] : [s.status].flat()) for (const way of g.ways) out.push({ term: g.term, role: "makes", on: g.on, way });
  }
  return out;
}

/** What each keepsake makes and reads (content/keepsakes, mechanics/course/keepsakes.ts, mechanics/noise/keepsakes.ts), by its key. */
const KEEPSAKE_SAYS: Readonly<Record<string, Says>> = {
  feltboots: { reads: [T.mark] },
  crock: NONE,
  vest: { makes: [T.guard] },
  hardhat: { reads: [T.dark] },
  saltpouch: NONE,
  wedgebag: { status: { term: T.cracks, on: "foes", ways: ["puts"] } },
  gloves: { status: { term: T.rise, on: "you", ways: ["puts"] } },
  strap: { makes: [T.loose, T.ore, T.noise], reads: [T.dig] },
  oresack: { makes: [T.ore], reads: [T.arrival] },
  file: { reads: [T.forge, T.edge] },
  apron: { reads: [T.snap, T.wall] },
  pocketmirror: { reads: [T.dark] },
  coldchisel: { status: { term: T.undermined, on: "foes", ways: ["puts"] } },
  hobnails: NONE,
  ropebell: { makes: [T.ore], reads: [T.arrival] },
  cloth: { reads: [T.noise, T.ring] },
  loudhammer: { makes: [T.guard], reads: [T.mark] },
  crackedbell: { status: { term: T.cracks, on: "foes", ways: ["puts"] }, reads: [T.mark] },
  glowglass: { status: { term: T.blinded, on: "foes", ways: ["puts"] } },
  colours: { status: [{ term: T.cracks, on: "foes", ways: ["puts"] }, { term: T.undermined, on: "foes", ways: ["puts"] }], reads: [T.cracks, T.blinded] },
  saddle: NONE,
  plumb: { reads: [T.block] },
  mossy: { makes: [T.ore], reads: [T.cairn, T.face, T.dig, T.noise] },
  tooth: { status: { term: T.rise, on: "you", ways: ["puts"] } },
  listening: { reads: [T.arrival, T.level] },
  toll: { makes: [T.gold], reads: [T.arrival, T.level] },
  felt: { reads: [T.ring, T.noise] },
  mallet: { makes: [T.cairn, T.noise] },
  crook: { makes: [T.wall] },
  everlit: { makes: [T.light, T.noise] },
  splitting: { makes: [T.noise], status: { term: T.cracks, on: "foes", ways: ["puts"] }, reads: [T.cracks] },
  echostone: { makes: [T.arrival], reads: [T.mark, T.tier] },
  stamp: { reads: [T.dig, T.tier] },
  dovetail: { makes: [T.cairn], reads: [T.wall] },
  // Finds which leave their use unsaid (as asked, 28 December 2026): what each does, and never what it goes with.
  longhandle: NONE,
  mould: { reads: [T.tier, T.forge] },
  tortoise: { reads: [T.guard] },
  bale: { makes: [T.guard], reads: [T.block] },
  supper: NONE,
  box: { reads: [T.rise, T.cracks, T.undermined, T.blinded] },
  masongloves: { reads: [T.cairn] },
  oldapron: { reads: [T.forge, T.metal] },
  heavypack: NONE,
  masonplumb: { makes: [T.noise], reads: [T.wall, T.tier] },
  bottomless: { reads: [T.seam, T.level] },
  bargain: { reads: [T.tier, T.level] },
  sunstone: { makes: [T.light], status: { term: T.rise, on: "foes", ways: ["puts"] } },
  annex: { makes: [T.noise], reads: [T.block] },
  bellows: { makes: [T.noise], reads: [T.edge] },
  doublehook: { makes: [T.noise], reads: [T.block] },
  heavyhammer: { reads: [T.edge, T.forge] },
  frostwedge: { makes: [T.noise], status: { term: T.cracks, on: "foes", ways: ["puts", "adds"] }, reads: [T.cracks] },
  coin: { makes: [T.gold] },
  // Held out of the pack until their asks land (content/keepsakes/index.ts WAITING): no page shows them.
  stick: NONE,
  luckystone: NONE,
  ledger: NONE,
  ration: NONE,
  scale: NONE,
  tongs: NONE,
  goodstone: NONE,
};

/** A keepsake's key from its id (`delve_<key>`). */
const keepsakeKey = (def: Pick<RelicDef, "id">): string => def.id.replace(/^delve_/, "");

function keepsakeRoles(def: RelicDef): RoleOf[] {
  const says = KEEPSAKE_SAYS[keepsakeKey(def)];
  if (says === undefined) throw new Error(`${def.name} has no row in KEEPSAKE_SAYS`);
  return rolesOfSays([says]);
}

// ---- what the probe of the engine never reaches (`RoleReading.unseen`) ------------------------------------------------

/** Makers whose moment the probe never reaches, read by hand against the engine. */
const MOMENTS: readonly { readonly ref: Ref; readonly terms: readonly TermId[]; readonly why: string }[] = [
  {
    ref: { kind: "card", id: "delve_shalewall" },
    terms: [T.cracks],
    why: "a wall's bite lands when a foe's hit strikes it, in the foes' turn, which the probe's Work never plays (mechanics/course/index.ts tellStruck)",
  },
  {
    ref: { kind: "card", id: "delve_rampart" },
    terms: [T.guard],
    why: "Rampart gives Guard equal to each gain, and a wall gains only from the turn after the one it is laid in, which the probe's one turn never reaches (mechanics/course/work.ts wall mend)",
  },
  {
    ref: { kind: "trophy", id: "delve_colours" },
    terms: [T.undermined],
    why: "it gives Undermined only to a foe that holds both Cracks and Blinded, which the replayed fights never reached (content/keepsakes/core.ts colours)",
  },
];

/** The game's reading of its own data: its cards' course data, its keepsakes, core's Block op as Guard, and what the probe never reaches. */
export const reading: RoleReading = {
  block: T.guard,
  card: (def) => rolesOfSays(cardSays(def)),
  trophy: (def) => keepsakeRoles(def),
  unseen: MOMENTS.flatMap((m): Unseen[] => m.terms.map((term) => ({ ref: m.ref, term, why: m.why }))),
};

const roles = rolesOf(game, reading);
const of = (id: TermId): { readonly makes: Ref[]; readonly reads: Ref[] } => ({ makes: roles.makes(id), reads: roles.reads(id) });

/** A card or keepsake by its name, as a maker line says it: "lay Wedge", "carry Bag of Wedges". */
const say = (r: Ref): string =>
  r.kind === "card"
    ? `lay ${game.content.cards[r.id as keyof typeof game.content.cards]?.name ?? r.id}`
    : r.kind === "trophy"
      ? `carry ${game.content.relics[r.id as keyof typeof game.content.relics]?.name ?? r.id}`
      : (game.content.enemies[r.id as keyof typeof game.content.enemies]?.name ?? r.id);
const upFirst = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** What level each ore takes, where most cards dig it. */
const DIG_LEVELS = `Most cards must be at a high enough level to dig: ${digNeeds(COURSE_TUNING)}.`;
/** What digs any ore, and what covers a seam: on the seam's page and on the last block's. */
const ANY_LEVEL = "Deep Drill on the last block, and Strip the Seam on any block, dig any ore at any level.";
const COVERED = "While a thing stands on the last block, only Follow the Vein, laid with a card that digs next to it, or Strip the Seam digs the seam. A Cairn is no trouble while you carry Mossy Cairn.";
/** What each kind of won fight pays, from the economy. */
const PAYS = ((g: typeof game.content.economy.gold) => `A Fight pays ${goldText(g.normal)} gold, a Hard fight ${goldText(g.elite)} and a boss ${goldText(g.boss)}. The last boss pays none.`)(game.content.economy.gold);
const LAST_ACT = Math.max(...game.content.acts.map((a) => a.act));
/** A foe first met in the last act: the wiki hides it until asked (packages/wiki/src/ask.ts `spoilerFoe`), so no page names it. */
const hidden = (r: Ref): boolean => r.kind === "foe" && Math.min(...(game.content.enemies[r.id as keyof typeof game.content.enemies]?.acts ?? [0])) === LAST_ACT;
/** The cards no run is offered any more (content/index.ts `notOffered`), by their addresses: none has a page, and no line here sends a player to one. */
export const GONE: ReadonlySet<string> = new Set((game.content.notOffered ?? []).map((id) => `c:${id}`));
/** A line of `makerLines` with "lay" and "carry" said once each: "To gain Rise, lay A, B or C, or carry D or E." */
const saidOnce = (line: string): string => {
  const at = line.search(/, (?:lay|carry) /);
  if (at < 0) return line;
  const things = line.slice(at + 2, -1).split(/, | or (?=(?:lay|carry) )/);
  const by = ["lay", "carry"].map((verb) => things.filter((x) => x.startsWith(`${verb} `)).map((x) => x.slice(verb.length + 1))).flatMap((xs, i) => (xs.length === 0 ? [] : [`${["lay", "carry"][i]} ${xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} or ${xs.at(-1)}`}`]));
  return `${line.slice(0, at)}, ${by.join(", or ")}.`;
};
const madeLines = (name: string, id: TermId): string[] => makerLines(name, roles.made(id).filter((m) => !hidden(m.ref) && !(m.ref.kind === "card" && GONE.has(`c:${m.ref.id}`))), say).map(saidOnce);

type Row = Omit<GameTerm, "makes" | "reads">;
/** The words whose meaning a player has to learn, which a card's face sets bold (as asked, 2026-12-23): "dig", "the next card", "to its right" and "every foe" mean what they say. */
const LEARNED: ReadonlySet<string> = new Set<TermId>([T.guard, T.wall, T.light, T.tier, T.cairn, T.edge, T.noise, T.rise, T.cracks, T.blinded, T.undermined, T.ravenous, T.night]);
const row = (r: Row): GameTerm => ({ ...r, ...(LEARNED.has(r.id) ? { learned: true } : {}), ...of(r.id as TermId) });

/** The foes of a kind, by their names, each once, in the content's order. */
const foeNames = (pick: (d: { readonly night: boolean; readonly snaps?: number }) => boolean): string[] => [
  ...new Set(
    Object.values(game.content.enemies).flatMap((e) => {
      const d = (e as { readonly mech?: { readonly course?: { readonly night: boolean; readonly snaps?: number } } }).mech?.course;
      return d !== undefined && pick(d) ? [e.name] : [];
    }),
  ),
];
const NIGHT = foeNames((d) => d.night);
const SNAPS = foeNames((d) => (d.snaps ?? 0) > 0);

/** The spikes, by their names: the cards whose kind is a spike. */
const ofKind = (kind: CourseCardData["kind"]): string[] => Object.values(game.content.cards).flatMap((def) => (def.type !== "junk" && cardData(game, def.id)?.kind === kind ? [def.name] : []));
const SPIKES = ofKind("spike");
const TOOLS = ofKind("edge");
const idsOf = (kind: CourseCardData["kind"]): string[] => Object.values(game.content.cards).flatMap((def) => (def.type !== "junk" && cardData(game, def.id)?.kind === kind ? [def.id] : []));

/**
 * The gold page's way to more gold, each keepsake that pays it by name (delve-wiki, 2026-12-21: with only "Fights pay
 * gold." the ask answered "how do I get more gold?" with Toll Jar's pay as a rule of the game).
 */
const MORE_GOLD = `${saidOnce(`To gain more gold, ${[...new Set(roles.makes(T.gold).map(say))].join(" or ")}.`)} What each pays is on its own page.`;

/**
 * What a player calls a thing here before they know the game's word for it, the genre's own words among them (exhaust,
 * upgrade, poison), by the page that answers it. A phrase finds its page over a term said in passing; one word does not.
 */
const ASKS: Readonly<Record<string, readonly string[]>> = {
  [`t:${T.guard}`]: ["shield", "armor", "armour", "defend", "defence", "defense", "through my shield", "through my guard", "ignored my guard"],
  [`t:${T.dark}`]: ["can't see", "hidden intent", "hidden move"],
  [`t:${T.rise}`]: ["strength", "hit harder", "hits harder", "stronger", "more damage"],
  [`t:${T.undermined}`]: ["vulnerable", "take more damage", "takes more damage"],
  [`t:${T.blinded}`]: ["weak", "weaker", "less damage"],
  [`t:${T.cracks}`]: ["poison", "bleed", "bleeding", "damage over time"],
  [`t:${T.width}`]: ["energy", "mana", "cost", "costs"],
  [`t:${T.usedUp}`]: ["exhaust", "exhausted", "disappear", "disappeared", "vanish"],
  [`t:${T.forge}`]: ["upgrade", "upgrades", "upgraded", "improve"],
  [`t:${T.gold}`]: ["money", "coins", "cash"],
  [`t:${T.keepsake}`]: ["relic", "relics"],
  [`t:${T.arrival}`]: ["another monster", "another enemy", "new monster", "more monsters", "more enemies", "reinforcements"],
  [`t:${T.snap}`]: ["hit me back", "hits me back", "strikes back", "thorns"],
  [`t:${T.rime}`]: ["freeze", "ice"],
  [`t:${T.dig}`]: ["mine", "mines", "mined", "mining"],
  [`t:${T.noise}`]: ["loud", "sound", "sounds"],
  [`t:${T.light}`]: ["lantern", "torch", "lamp", "lamps"],
  [`t:${T.wall}`]: ["barrier", "barricade"],
  [`t:${T.behind}`]: ["from the back", "behind her", "behind me", "the hole"],
  [`t:${T.reach}`]: ["past my walls", "through my walls", "ignored my walls"],
  [`t:${T.edge}`]: ["weapon", "weapons", "attack card", "attack cards", "pickaxe"],
  [`t:${T.stays}`]: ["permanent", "permanents", "stay in play", "stays in play"],
  [`t:${T.fire}`]: ["trigger", "triggers", "activate", "activates", "goes off"],
  [`t:${T.block}`]: ["slot", "slots"],
  [`t:${T.work}`]: ["end turn", "end my turn", "end the turn"],
  "u:course.draw": ["how many cards do I draw", "cards do I draw", "draw a turn", "hand size"],
  // A foe by the short of its name, as a player asks of it.
  "e:delve_wolf": ["wolf", "wolves"],
  "e:delve_bear": ["bear"],
  "e:delve_tor": ["the tor"],
  "e:delve_adder": ["adder"],
  "e:delve_badger": ["badger"],
  "e:delve_toad": ["toad"],
  "e:delve_geode": ["geode"],
  "e:delve_dam": ["the mother"],
  "e:delve_gnawer": ["gnawer"],
  "e:delve_eel": ["eel"],
  "e:delve_shell": ["shell beast"],
  "e:delve_serpent": ["serpent", "snake"],
  "e:delve_hod": ["hod carrier"],
  "e:delve_climber": ["climber"],
  "e:delve_household": ["the miner"],
  "e:delve_hornblower": ["horn blower", "hornblower"],
};

/** The rules' pages by the player's words: their ids keep the world's old ones (the meadow was the Fell). A rule not named here has a plain word for its id. */
const RULE_TITLES: Readonly<Record<string, string>> = {
  "course.next": "Next, and to the right",
  "course.tier": "Levels",
  "course.stands": "Cards that stand",
  "course.full": "When no block is free",
  "course.wall-flat": "A wall that breaks",
  "course.spike": "Spikes",
  "course.count": "Cards that count",
  "course.fold-strike": "Ring Wall",
  "course.temper-row": "Temper",
  "course.guard-first": "Guard, then walls",
  "course.behind": "From behind",
  "course.face": "Digging the seam",
  "course.face-covered": "A covered seam",
  "course.plain-pay": "Ore for a Fight won",
  "course.draw": "Blocks and cards drawn",
  "course.found-draw": "Cards drawn for cards found",
  "course.first-hand": "The first hand",
  "course.used-up": "Once a fight",
  "course.hand-stays": "Cards left in the hand",
  "course.hand-fires": "Activating from the hand",
  "course.on-thing": "Cards laid on a thing that stands",
  "course.on-block": "What lies on a block",
  "course.stone": "Stones on the blocks",
  "course.frozen": "Frozen blocks",
  "course.snaps": "Snaps",
  "course.forge-more": "Raises past the forge's own",
  "course.dig-event": "Events you dig",
  "light.fell": "The dark of the meadow",
  "light.fell-shy": "Shy",
  "light.salt": "The dark of the caves",
  "light.hall": "The dark of the King's Country",
  "light.order": "The order of a foe's moves",
  "noise.heard": "What makes noise",
  "noise.hush": "Lowering the noise",
  "noise.mark": "The dark hears you",
  "noise.bill": "What wakes",
  "noise.one-a-work": "Only one wakes",
  "noise.draws-in": "The dark draws in",
  "noise.level": "How big it is",
  "noise.held-back": "Brace the Door",
  "noise.won": "What the last Work wakes",
  "noise.waits": "Who waits with the boss",
  "noise.act-count": "The act's count",
};

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  // Which of the player's cards a piece on offer works with goes by these words (packages/wiki speaks.ts).
  goes: [T.cairn, T.light, T.guard, T.ore, T.loose, T.noise, T.rise, T.cracks, T.undermined, T.blinded],
  kinds: [
    { forms: ["[Tt]ools?"], cards: idsOf("edge") },
    // "Wall 5" is what a wall says of itself, and names no other.
    { forms: ["(?:walls?)", "Walls"], says: "\\bWall \\d" },
    { forms: ["(?<=\\b[Cc]ards that )hit", "(?<=\\b[Yy]our )hits"], says: "\\bHit \\d" },
    { forms: ["[Dd]igs", "(?<=\\b(?:you|first) )dig", "dug"], says: "\\b[Dd]ig (?:\\d|all)" },
  ],
  asks: ASKS,
  pages: RUN_PAGES,
  ruleTitles: RULE_TITLES,
  questions: QUESTIONS,
  terms: [
    row({
      id: T.work,
      name: "Work",
      kind: "term",
      forms: ["Work", "Works"],
      short: "Your turn's act. When you end your turn, the cards activate once, from left to right, and then the foes act.",
      page: [
        "Everything built activates too, the thing built in this Work included.",
        "A card activates at its level, raised by every level it gained to its left in this Work.",
        "Cards left in your hand go to your discard pile as the turn ends, unless Set Aside or a Deep Pocket keeps them.",
        "Bright as Day activates cards that hit from your hand after the Work. Each holds no block, so nothing is next to it, and no foe snaps at it.",
      ],
      rules: ["course.work-order", "course.tier", "course.hand-stays", "course.hand-fires"],
    }),
    row({
      id: T.block,
      name: "block",
      kind: "term",
      // Lower case, and "Block 2" as the narration names one: the genre's Block is Guard (W1 r1 p1, looker-rules F3).
      forms: ["(?:blocks?|Block(?= \\d))"],
      short: "One place in the row you lay your cards on. A card takes as many touching free blocks as its width.",
      page: [
        `There are ${COURSE_TUNING.lengths[0]} blocks on the meadow, ${COURSE_TUNING.lengths[1]} in the caves and ${COURSE_TUNING.lengths[2]} in the King's Country. Each turn you draw two more cards than there are blocks.`,
        "A thing that stands keeps its block for the fight.",
        "When no block is free, a card may be laid over a thing that stands, which goes to the discard pile as the Work starts.",
        "A frozen block takes no card.",
        "Salt the Ice sands its own block and the blocks you leave empty: next turn the card laid on one gains levels.",
        "Smith's Mark, Drill the Line and Look for Flaws leave something on a block for the card you lay there: a tool's marks, a drilled hole, the flaw of this turn. A wide card over several gains by the best of each, once.",
      ],
      rules: ["course.width", "course.stands", "course.full", "course.draw", "course.sand", "course.on-thing", "course.on-block", "course.stone", "course.frozen"],
    }),
    row({
      id: T.more,
      name: "One more block",
      kind: "keyword",
      forms: ["(?<=\\+)1 block"],
      short: "From your next turn on you have one block more, and you draw one card more each turn.",
      page: ["It lasts for the rest of the fight."],
      rules: ["course.draw"],
    }),
    row({
      id: T.width,
      name: "Width",
      kind: "keyword",
      forms: ["(?:[Ww]idth|[Tt]akes \\d blocks)"],
      short: "How many blocks a card takes. A card that names no width takes a single block. Width is a card's only cost: there is no energy.",
      page: ["The blocks a card takes must be free and touch each other."],
      rules: ["course.width"],
    }),
    row({
      id: T.tier,
      name: "level",
      kind: "term",
      forms: ["levels?"],
      short: "How strong a card is. Each level makes its hits, its Guard, its walls and its digs bigger. A card can gain levels from the cards to its left.",
      page: [
        `The cards you start with are at level ${game.content.tuning.starterTier ?? 0}. Each + behind a card's name is one raise: Pick+ is at level ${(game.content.tuning.starterTier ?? 0) + 1}. The notches in its frame count the level it activates at.`,
        "The forge raises a card a level at a time after a fight.",
        // As asked, 2026-12-23: the one place that says what a right click does.
        "Right-click a card to see where its numbers come from, and the card a level higher.",
        // As asked, 2026-12-23: the one place that says what a hold does.
        "On a phone, hold a card in your hand to see it a level higher.",
        "In a Work a card activates at its level, raised by every level it gained to its left: it is lifted. A gained level lasts this Work, stacks, and has no top. Past level 4 each level adds as much as the step from 3 to 4 did.",
        "What stands keeps the level it last activated at until it activates again, and one that adds to every dig keeps the highest.",
        "A lifted card hits, guards and digs for more, and counts more for each ore. The levels, the lights and the cards a card gives go by its own level, so only the forge raises those.",
        "A card that gains a level for the whole fight keeps it until the fight ends.",
      ],
      rules: ["course.tier", "course.forge"],
    }),
    row({
      id: T.metal,
      name: "metal",
      kind: "term",
      forms: ["metal"],
      short: "The kind of ore a seam holds: bluesilver, lake-iron or roots-metal. A harder one takes a higher level to dig, and raises a card higher.",
      page: [
        DIG_LEVELS,
        "To dig a seam too hard for your cards, lay Deep Drill on the last block or Strip the Seam on any block: both dig any ore at any level.",
        `${upFirst(oreRaises(COURSE_TUNING))}. With the Old Apron a raise can go past that, at twice the price.`,
      ],
      rules: ["course.face", "course.forge"],
    }),
    row({
      id: T.next,
      name: "Next",
      kind: "keyword",
      forms: ["Next", "next card", "next block"],
      short: "The block just right of a card's last block, and the card laid there. With nothing there, the effect does nothing.",
      page: ["No card changes a card to its left unless its words say so."],
      rules: ["course.next"],
    }),
    row({
      id: T.right,
      name: "To the right",
      kind: "keyword",
      forms: ["to the right", "to its right"],
      short: "Every block right of a card, to the last one.",
      page: ["No card changes a card to its left unless its words say so."],
      rules: ["course.next"],
    }),
    row({
      id: T.fire,
      name: "activate",
      kind: "term",
      forms: ["activates?", "activated"],
      short: "When the Work comes to a card, it activates: it does what its words say. Twice is all of it again.",
      page: ["Each card laid on the blocks activates once in a Work, from left to right. A thing that stands activates every turn."],
      rules: ["course.work-order", "course.stands"],
    }),
    row({
      id: T.stays,
      name: "Stands",
      kind: "term",
      // On a card "each turn" says it, after what the card does; in a rule it is the plain words (2026-12-23).
      forms: ["(?<=(?:\\+\\d+|Guard \\d+|Dig \\d+|Cracks|Blinded|Cairn) )each turn", "built", "builds"],
      short: "It stays on its block for the rest of the fight and activates every turn.",
      page: [
        "A card that stands is built when the Work comes to it.",
        "When no block is free, a card may be laid over it: it goes to the discard pile as the Work starts, and the card takes its block.",
        "A Lampstone and a few others leave their block after the Work they are laid in and stand beside the blocks. There they stop nothing that comes down a block.",
      ],
      rules: ["course.stands", "course.full"],
    }),
    row({
      id: T.beside,
      name: "Beside the blocks",
      kind: "term",
      forms: ["beside the blocks"],
      short: "Some things leave their block after the Work they are laid in, and stand beside the blocks for the rest of the fight. They take up no block and activate every turn. A light there stays lit.",
      page: [
        "Those that do are Lampstone, Light the Room, Glowworm Jar, Prospector's Lamp, Fault Line, Smith's Mark, Look for Flaws and Freeze and Thaw.",
        "They activate there as each later Work starts, before the cards on the blocks.",
      ],
      rules: ["course.stands"],
    }),
    row({
      id: T.usedUp,
      name: "Once a fight",
      kind: "keyword",
      forms: ["Once a fight", "used-up", "gone for the rest of the fight"],
      short: "Once it activates, it is gone for the rest of the fight. It is back in your deck for the next.",
      page: ["Left in your hand, it goes to the discard pile as any card does, and you can draw it again."],
      rules: ["course.used-up", "course.hand-stays"],
    }),
    row({
      id: T.firstHand,
      name: "In your first hand",
      kind: "keyword",
      forms: ["In your first hand"],
      short: "It is always among the cards you draw on the first turn of a fight.",
      page: [],
      rules: ["course.first-hand"],
    }),
    row({
      id: T.spike,
      name: "spike",
      kind: "term",
      forms: ["spikes?"],
      short: "A card that stands, activates every turn and grows with no limit. It makes noise each time.",
      page: [
        `The spikes are ${listed(SPIKES)}.`,
        "Struck Lode adds to its own number each time it activates. The others grow with what they count.",
        "A Temper makes noise only when it lifts a tool.",
      ],
      rules: ["course.spike", "noise.heard"],
    }),
    row({
      id: T.edge,
      name: "tool",
      kind: "term",
      forms: ["tools?"],
      short: "A card that is a hand tool and hits, like a Pick, a Chisel or a Sledgehammer. Some cards lift your tools or count them.",
      page: [
        `The tools are ${listed(TOOLS)}.`,
        "Temper and some other cards lift or repeat the tools to their right, and say so. A tool laid on the Anvil returns next turn, higher for the fight.",
        "Temper lifts them more each turn it stands. One laid on the last block to dig is lifted too.",
      ],
      rules: ["course.temper-row", "course.count"],
    }),
    row({
      id: T.wall,
      name: "wall",
      kind: "term",
      forms: ["walls?"],
      // What is left of a hit, and that Ring Wall comes back, were said on no card (a reader, 2026-12-25).
      short: "It takes what gets past your Guard: its first number is its health, and it gains the second each turn after. With none left it breaks and the rest of the hit goes on, but a Ring Wall stands up again the next time it activates.",
      page: [
        "The standing wall nearest the foes is struck first.",
        "A battering hit strikes walls twice as hard, and a hit that reaches passes them. To the right of a Gatepost walls take the first as a plain hit and meet the second.",
        "On Hard no wall meets what comes from behind you.",
        "A wall that breaks goes to the discard pile, and its block is free, unless its card says it stands up again. With a Rebuild standing its card comes back to your hand a level higher.",
        "A wall's health has no limit.",
        ...namedLine("wall", "a wall"),
      ],
      rules: ["course.guard-first", "course.wall-flat"],
    }),
    row({
      id: T.flat,
      name: "Stands up",
      kind: "term",
      forms: ["[Ss]tands? up(?: again)?"],
      short: "Broken, this wall keeps its block and takes no hit. It stands up again the next time it activates.",
      page: ["Ring Wall does this too. It stands up with only the health it gains then, and until then no card counts it."],
      rules: ["course.wall-flat", "course.count"],
    }),
    // What a card says in a word or two, and the rule under the word (2026-12-23, as asked: a card's words are short).
    row({
      id: T.joins,
      name: "Hits when cards beside it hit",
      kind: "keyword",
      forms: ["Hits when cards beside it hit"],
      short: "When a card laid beside this wall hits a foe, the wall hits the front foe too, for all its health. Then it loses half its health.",
      page: ["Turf Wall does this. It hits once each time that card activates, however many foes the card hits."],
      rules: [],
    }),
    row({
      id: T.gains,
      name: "What it gains",
      kind: "keyword",
      forms: ["[Ww]hat it gains"],
      short: "All the health it gains after you lay it: its own each turn, and what cards add. The health it is laid with gives you no Guard.",
      page: ["Rampart gives you as much Guard while another wall stands beside it."],
      rules: [],
    }),
    row({
      id: T.behindWalls,
      name: "Behind your walls",
      kind: "keyword",
      forms: ["behind your walls"],
      short: "Until your next turn your walls take every hit before your Guard does, even a hit that passes walls. Then the Guard you have left hits the front foe.",
      page: [
        "Get Behind the Wall does this. On Hard your walls then meet what comes from behind you too.",
        "What your walls do not stop meets your Guard, then you.",
      ],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.fold,
      name: "Cards beside walls",
      kind: "keyword",
      forms: ["left of a wall", "beside walls"],
      short: "Each turn, a card laid just left of a wall heals it. One laid just right has that wall hit the front foe, and the wall loses nothing. Both grow with your other walls.",
      page: [
        "This lasts while Ring Wall stands. A card between two walls does both.",
        "The number is 3 times as big with two other walls standing, 6 times with three and 10 times with four.",
        "Ring Wall is a wall for this too. It counts a second Ring Wall, and never itself.",
      ],
      rules: ["course.fold-strike"],
    }),
    row({
      id: T.struck,
      name: "Digs hit",
      kind: "keyword",
      forms: ["Digs hit"],
      short: "While Struck Lode stands, each dig hits every foe once, for that much per ore it takes. Struck Lode also shakes 1 ore loose each turn: that is its noise, and no dig.",
      page: ["What is added to a hit is added once for each dig, however much ore it takes. The ore Struck Lode shakes loose is yours when the fight is won."],
      rules: ["noise.heard"],
    }),
    row({
      id: T.lifts,
      name: "When it lifts",
      kind: "keyword",
      forms: ["when it lifts"],
      short: "Temper makes its noise each time it activates with a tool to lift. Activated twice in a turn, it rings twice and gives its levels once.",
      page: ["With no tool to its right it makes no noise."],
      rules: ["course.temper-row", "noise.heard"],
    }),
    row({
      id: T.statuses,
      name: "different statuses",
      kind: "term",
      forms: ["different status(?:es)?"],
      short: "The statuses are Cracks, Blinded, Undermined, Rise and Ravenous. Each one the foe has counts once, however many points of it.",
      page: ["Tinker's Box counts those on the front foe."],
      rules: [],
    }),
    row({
      id: T.thrown,
      name: "Throw down",
      kind: "keyword",
      forms: ["[Tt]hrow down", "[Tt]hrown down", "[Tt]hrow(?= the wall| walls)", "(?<=Cairns )fall"],
      short: "What is thrown goes to the discard pile, and its block is free. A wall that Rebuild throws hits for its health, and each that Topple throws for the health of all of them together.",
      page: [
        "Topple throws down the walls to its left, and leaves Ring Wall standing. Landslide throws down every Cairn on the blocks.",
        "A Rebuild throws the wall just left of it at the front foe each turn. That wall comes back to your hand next turn, a level higher for the rest of the fight.",
        "Some foes throw things down too. Their pages say when.",
      ],
      rules: [],
    }),
    row({
      id: T.cairn,
      name: "Cairn",
      kind: "term",
      forms: ["Cairns?"],
      short: "A pile of stones that stands on its block, found among the rewards: some cards get stronger with each Cairn standing. A card that is also a Cairn counts as one, and does only what its own words say.",
      page: [
        "Some cards count as a Cairn, and Heaped Cairn counts as one more for each card laid on it. A Cairn counts only while it stands on a block, or beside the blocks once a Capstone lies on it.",
        "A card that counts them reads the blocks as it activates: a Cairn built to its left in this Work counts, one laid to its right does not yet.",
      ],
      rules: ["course.count"],
    }),
    row({
      id: T.light,
      name: "light",
      kind: "term",
      forms: ["lights lit", "lights?", "lit"],
      short: "While a light stands you see every foe's next move, and the dark helps no foe. Lights last all fight, and some cards count them.",
      page: [
        "A light works on its block or beside the blocks, and Lights lit counts it in both places. A card that counts as more than one says so.",
        ...namedLine("light", "a light"),
      ],
      rules: ["light.fell", "light.salt", "light.hall", "course.count"],
    }),
    row({
      id: T.dark,
      name: "the dark",
      kind: "term",
      forms: ["in the dark", "unlit"],
      short: "Where no light falls. What the dark does depends on the place: a light ends it, for every foe.",
      page: [
        "On the meadow the front foe stands in the light of your lamp, and stays in it for that turn if another steps in front of it. Every unlit foe behind it hides its intent.",
        `In the caves every unlit night thing is Ravenous: each of its hits deals ${COURSE_TUNING.ravenous} more.`,
        "In the King's Country no foe's intent shows until a light stands.",
        `While you carry a Hard Hat, each hit from a foe in the dark deals ${KEEP.hardhat.less} less, in every place.`,
        "The dark hides the move a foe will make next, never the order of the moves it repeats.",
      ],
      rules: ["light.fell", "light.salt", "light.hall", "light.order"],
    }),
    row({
      id: T.night,
      name: "night thing",
      kind: "term",
      forms: ["night things?"],
      short: "A creature of the dark. Light makes it shy on the meadow, and in the caves it is Ravenous while unlit.",
      page: [`The night things are ${listed(NIGHT)}.`],
      rules: ["light.fell-shy", "light.salt"],
    }),
    row({
      id: T.front,
      name: "front foe",
      kind: "term",
      forms: ["front foe", "last foe"],
      short: "The front foe is the one nearest you, and your hits strike it unless the card says otherwise. The last foe is the one furthest back.",
      page: ["When it falls, the next foe in the line is the front foe."],
      rules: ["course.count"],
    }),
    row({
      id: T.guard,
      name: "Guard",
      kind: "keyword",
      forms: ["Guard"],
      canonical: "block",
      short: "It takes a hit before your walls and your health do. Yours is gone as your next turn starts, unless a Standing Stone keeps half of it or a Tortoise all.",
      page: [
        "After Get Behind the Wall your walls meet each hit before it, until your next turn.",
        "On Hard it meets what comes from behind you first, then the rest of the blow.",
        "Foes gain Guard by their moves. It takes your hits before their health does, and is gone as their next turn starts.",
      ],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.batter,
      name: "Batter",
      kind: "keyword",
      forms: ["batters?", "battering"],
      short: "A battering hit strikes walls twice as hard.",
      page: ["Guard takes it as a plain hit, and so does a wall to the right of a Gatepost."],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.reach,
      name: "Reach",
      kind: "keyword",
      // Only a hit's reach: "the Work reaches it" and "the noise reaches 3" are other senses (W1 r1 p1, looker-rules F1,
      // LN450), so a form is the keyword's own phrase.
      forms: ["Reach", "reach(?:es)? past", "(?<=hits? that )reach(?:es)?", "reaching(?= hits?)"],
      short: "A hit that reaches passes your walls. Your Guard still takes it.",
      page: [
        "To stop it at your walls, lay Get Behind the Wall, for one turn, or stand a Gatepost to their left.",
        "A foe's move that reaches says so: \"reaches past your walls\".",
      ],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.behind,
      name: "From behind",
      kind: "term",
      forms: ["from behind"],
      short: "On Hard, a part of each blow that comes from a hole behind you. Your Guard takes it, and no wall does.",
      page: [
        `On Hard, most fights of Acts 2 and 3 have a boarded hole in the rock behind you, and from turn ${COURSE_TUNING.behindFrom[1]} half of each blow comes out of it. The boss's fight has none.`,
        "It is a part of the blow and never more on top of it. The plan over the foe's head shows both parts.",
        "Your Guard meets it first, and what Guard is left meets the front part. After Get Behind the Wall your walls meet the whole blow, for that turn.",
        "A hit that reaches comes from the front, whole.",
      ],
      rules: ["course.behind"],
    }),
    row({
      id: T.snap,
      name: "snap",
      kind: "term",
      forms: ["snaps?"],
      short: "Struck while no wall stands, a foe that snaps hits you back at once.",
      page: [
        `${listed(SNAPS)} ${SNAPS.length === 1 ? "snaps" : "snap"}. Each one's page says for how much.`,
        "Only a card laid this Work makes it snap, not a thing that stood before. A foe the hit fells or stops still does not snap.",
        "The snap is a hit of its own: it meets your Guard, its Rise does not add to it, and a Hard Hat takes nothing off it.",
        "A wall laid to the left of the hits stands before they land. The Den Mother snaps past any wall, and only Guard meets it.",
      ],
      rules: ["course.snaps"],
    }),
    row({
      id: T.shy,
      name: "shy",
      kind: "term",
      forms: ["shies", "shy"],
      short: "On the meadow a night thing in the dark shies once when a light first falls on it: it loses its next move.",
      page: ["One that comes in while a light stands shies as it comes. Your own lamp makes none shy, and a second light makes none shy again."],
      rules: ["light.fell-shy"],
    }),
    row({
      id: T.rime,
      name: "frozen",
      kind: "term",
      forms: ["rime", "frozen", "freezes?", "thaws?"],
      short: "A frozen block takes no card for a turn. Some foes freeze blocks, and so does Freeze and Thaw.",
      page: [
        "The Thaw freezes the blocks you strike it from. Freeze and Thaw freezes the blocks you leave empty.",
        "A frozen block thaws as your next Work ends. With Freeze and Thaw it gives every foe Cracks then, whoever froze it.",
        "A block where something stands does not freeze, and the last free block never does.",
        "Salt the Ice thaws every block, and none freezes before your next Work.",
      ],
      rules: ["course.frozen"],
    }),
    row({
      id: T.seam,
      name: "seam",
      kind: "term",
      forms: ["seams?"],
      short: "The ore in a fight's rock, at the last block. Lay a card that digs on that block to dig it.",
      page: [
        `Most hold ${COURSE_TUNING.seamOre[0]} bluesilver ore on the meadow, ${COURSE_TUNING.seamOre[1]} lake-iron in the caves and ${COURSE_TUNING.seamOre[2]} roots-metal in the King's Country.`,
        DIG_LEVELS,
        ANY_LEVEL,
        COVERED,
      ],
      rules: ["course.face", "course.face-covered"],
    }),
    row({
      id: T.face,
      name: "the last block",
      kind: "term",
      forms: ["last block"],
      short: "Where the ore is. A card that digs, laid there, digs in place of the rest of its words while any ore is left.",
      page: [
        ANY_LEVEL,
        COVERED,
      ],
      rules: ["course.face", "course.face-covered"],
    }),
    row({
      id: T.dig,
      name: "Digs",
      kind: "term",
      forms: ["digs?", "dug", "digging"],
      short: "Laid on the last block, a card that digs takes that much ore, or what is left there, in place of its other words. Each ore dug makes one noise.",
      page: [
        "With the seam dug out it does what its other words say, so a card that activates twice never wastes one.",
        "A Muffle to its left quiets the dig. Ore shaken loose is no dig, and is heard all the same.",
        "The ore is yours when the fight is won.",
      ],
      rules: ["course.face", "noise.heard"],
    }),
    row({
      id: T.beyond,
      name: "Beyond the seam",
      kind: "term",
      forms: ["beyond the seam(?:'s own)?"],
      short: "Ore dug past what the seam held, ore shaken loose, and ore a card says counts so. Burst the Vein counts it for the rest of the fight.",
      page: ["Burst the Vein also counts all the ore of its own Work, the seam's too."],
      rules: [],
    }),
    row({
      id: T.loose,
      name: "Ore shaken loose",
      kind: "term",
      forms: ["[Ss]hakes? \\d+ ore loose", "shaken loose", "shook loose"],
      short: "Ore you get from any block, with no dig. It is yours when the fight is won. Each time it makes one noise, and no Muffle quiets that.",
      page: ["It is no dig, and a card that counts it says so. It is ore beyond the seam."],
      rules: ["noise.heard"],
    }),
    row({
      id: T.ore,
      name: "ore",
      kind: "term",
      forms: ["ore"],
      short: "What you dig from the seam. It goes to your pack when the fight is won, and the forge spends it to raise your cards.",
      page: [
        `A Fight you choose on the map pays more of the same ore when it is won: ${COURSE_TUNING.plainOre[0]} on the meadow, ${COURSE_TUNING.plainOre[1]} in the caves and ${COURSE_TUNING.plainOre[2]} in the King's Country.`,
        "After a fight won you can dig on for a little more, and what that wakes waits with the act's boss.",
        "A card that spends ore in a fight spends your pack's. Ore dug in the same fight is not there yet.",
        "Ore dug is what your cards took out of the seam. What counts the ore shaken loose too says both.",
        "Half the ore dug or shaken loose in a Work with Burst the Vein, rounded up, goes up in its blast and never reaches the pack.",
        ...namedLine("ore", "ore"),
      ],
      rules: ["course.face", "course.plain-pay", "course.dig-on", "course.forge"],
    }),
    row({
      id: T.forge,
      name: "forge",
      kind: "term",
      forms: ["forge", "forging"],
      short: "After each fight won, the forge raises cards one level at a time while the ore lasts.",
      page: [
        `A level costs 3 bluesilver, 4 lake-iron or 6 roots-metal ore. ${upFirst(oreRaises(COURSE_TUNING))}.`,
        "Old Apron, carried, lets a raise go past that, at twice the price. Favour, laid in a fight, makes the next raise cost no ore.",
        `A night at a Rest can raise one card for no ore, ${REST_RAISES}.`,
        "An Heirloom rises two levels a raise, for one raise's price, past the level that ore stops at.",
        "A card that has the same numbers at every level can't be raised, at the forge or at a Rest.",
      ],
      rules: ["course.forge", "course.forge-more"],
    }),
    row({
      id: T.noise,
      name: "noise",
      kind: "term",
      forms: ["noise"],
      short: "Digging makes it, and a card marked Noise makes that much each time it activates, or when it says so. Each time the fight's noise comes to a multiple of 3, the dark hears you.",
      page: [
        "Each ore dug makes one noise, and each ring is one noise.",
        "A card that lowers the noise lowers it as its Work ends, but never takes back a time the dark heard you.",
        "Everything heard goes on to the act's count, which makes what wakes in the act's later fights bigger.",
      ],
      rules: ["noise.heard", "noise.hush", "noise.mark", "noise.act-count"],
    }),
    row({
      id: T.ring,
      name: "ring",
      kind: "term",
      forms: ["rings?"],
      short: "The noise a card makes of its own. Each ring is one noise.",
      page: ["A spike rings one noise each time it activates, but a Temper only when it lifts a tool.", "A card that says it makes noise rings as a spike does.", "A ring goes on to the act's count, as dug ore does."],
      rules: ["noise.heard", "noise.act-count"],
    }),
    row({
      id: T.mark,
      name: "the dark hears you",
      kind: "term",
      forms: ["marks?", "[Tt]he dark (?:hears|has heard|heard)(?: you)?"],
      short: "Each time the fight's noise comes to a multiple of 3, the dark hears you. It stirs what sleeps by the seam, or wakes it.",
      page: [
        `It wakes ${wakingWords(NOISE_TUNING)}. Each multiple of 3 before that only stirs it.`,
        "The waves drawn by the seam fill as you make noise, and the last one wakes it. A wave is one noise in Act 1, and three later.",
        "Once it is up, nothing more wakes in that fight.",
      ],
      rules: ["noise.mark", "noise.bill", "noise.one-a-work"],
    }),
    row({
      id: T.arrival,
      name: "what the noise wakes",
      kind: "term",
      forms: ["arrivals?", "[Ww]hat (?:the|your) noise wakes", "what sleeps by the seam"],
      short: "A foe your noise woke: it steps in front of the others as that Work ends, or hangs over the last block if it is a Crawler. Once only such foes stand, each turn starts with more Rise for them.",
      page: [
        "One sleeps in the rock beside each fight's seam. It does not act on the turn it comes in.",
        "While only foes the noise woke stand, each of them gains Rise at the start of each turn: 1, then 2, then 3.",
        "What the winning Work wakes goes on ahead and waits with the act's boss.",
        "Only one waits there. Each one after makes it bigger instead: a fight's by a size, a dig on's by health and harder hits.",
        `In the boss's fight it steps in front of him ${stepsInWords(noiseTuning(game))}. What is left of that Work lands on it, and it does not act that turn.`,
        "A notch on the boss's bar shows where, with its figure over it. A single hit that takes all he has left still wins the fight, and it never comes.",
        "Brace the Door keeps what its own Work wakes out until the next turn starts, and holds who waits with the boss for a turn if it activates first.",
      ],
      rules: ["noise.bill", "noise.one-a-work", "noise.level", "noise.won", "noise.waits", "noise.held-back"],
    }),
    row({
      id: T.level,
      name: "size",
      kind: "term",
      forms: ["sizes?(?= (?:bigger|smaller|above))", "(?<=first )size"],
      short: "How big a thing your noise wakes is. Each size above the first gives it 30% more health and 2 more on each hit.",
      page: [
        `It wakes at ${listed(NOISE_TUNING.wakesAt.map((k, a) => `size ${k} in Act ${a + 1}`))}, and a size bigger for each further multiple of 3 its Work comes to.`,
        "In each later fight of the act it comes one size bigger for every 12 noise of the act's count.",
      ],
      rules: ["noise.level", "noise.mark", "noise.act-count"],
    }),
    row({
      id: T.keepsake,
      name: "keepsake",
      kind: "term",
      forms: ["keepsakes?"],
      canonical: "relic",
      short: "What this game calls a relic: a thing you carry for the rest of the run.",
      page: ["What each keepsake does is on its page."],
      rules: [],
    }),
    row({
      id: T.gold,
      name: "gold",
      kind: "term",
      forms: ["gold"],
      canonical: "gold",
      short: "The run's money. Fights pay it, and a stall takes it.",
      page: [
        PAYS,
        MORE_GOLD,
        "A stall sells keepsakes and a few cards for it, and its crusher takes a card out of your deck for it.",
      ],
      rules: [],
    }),
    // The deals (deals/): each says its own face here, as on every page. Whose wagers they are is not said: the King is
    // a foe this wiki hides until asked.
    row({
      id: T.wager,
      name: "wager",
      kind: "term",
      forms: ["[Ww]agers?"],
      short: "A deal you can take as you start a run on Hard: a gift with a catch, and both last the whole run.",
      page: [
        `Win a run on Hard, and three wagers are laid out each time you start one there. Until then, each run on Hard you lose in Act ${game.tunings!.asks!.lostIn} adds one, up to three. You take one or none.`,
        ...dealsOf(game).map((d) => `${d.name}: ${d.face}`),
      ],
      rules: [],
    }),
    row({
      id: T.loan,
      name: "On loan",
      kind: "keyword",
      forms: ["[Oo]n loan"],
      short: "Lay it, and it goes back once the fight is won. The card laid after it gains a level for good, once for each card on loan.",
      page: ["Only the wager Borrow What You Like has cards on loan."],
      rules: [],
    }),
    row({
      id: T.rise,
      name: "Rise",
      kind: "status",
      forms: ["Rise"],
      short: "Each point adds 1 to every hit of whoever has it, for the rest of the fight.",
      page: [
        "While only foes the noise woke stand, each of them gains Rise at the start of each turn, one more each turn: 1, then 2, then 3.",
        "When 6 Works pass and no foe has fallen in that time, or lost a quarter of its full health, the dark draws in. Every foe then gains Rise at the start of each turn: 1, then 2, then 4, twice as much each turn, until one does.",
        "Foes that the noise woke or that were called in count for this only once none of the fight's own stands.",
        ...madeLines("Rise", T.rise),
      ],
      rules: ["noise.one-a-work", "noise.draws-in"],
    }),
    row({
      id: T.ravenous,
      name: "Ravenous",
      kind: "status",
      forms: ["Ravenous"],
      short: `In the caves every unlit night thing is Ravenous: each of its hits deals ${COURSE_TUNING.ravenous} more.`,
      page: [
        "It ends when a light stands.",
        `No card or keepsake gives it. While you carry a Hard Hat, each hit from the dark deals ${KEEP.hardhat.less} less, as much as Ravenous adds.`,
      ],
      rules: ["light.salt"],
    }),
    row({
      id: T.cracks,
      name: "Cracks",
      kind: "status",
      forms: ["Cracks?"],
      short: "As its turn starts, a foe loses 1 health for each of its Cracks. Guard does not stop it, and Cracks never wear off.",
      page: [
        ...madeLines("Cracks", T.cracks),
        ...namedLine("cracks", "Cracks"),
      ],
      rules: [],
    }),
    row({
      id: T.undermined,
      name: "Undermined",
      kind: "status",
      forms: ["Undermined"],
      short: "Your hits on this foe do half as much again. It loses 1 as each turn ends, but not on the turn you give it.",
      page: [...madeLines("Undermined", T.undermined)],
      rules: [],
    }),
    row({
      id: T.blinded,
      name: "Blinded",
      kind: "status",
      forms: ["Blinded"],
      short: "This foe's hits do a third less. It loses 1 as each turn ends, but not on the turn you give it.",
      page: [...madeLines("Blinded", T.blinded)],
      rules: [],
    }),
  ],
};
