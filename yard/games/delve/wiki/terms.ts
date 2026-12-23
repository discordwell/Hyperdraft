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
import { dealsOf } from "../../../packages/core/src/index.ts";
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
import type { Count, CourseCardData, CourseOp, FeedKind, OpName, StatusWord, Who } from "../mechanics/types.ts";
import { namedLine } from "./foes.ts";
import { QUESTIONS } from "./questions.ts";
import { RUN_PAGES } from "./run.ts";

const GAME = "delve";

/** Every term's id, so the reading and the rows name one list. A status's term has its status's id. */
export const T = {
  work: "work",
  course: "course",
  block: "block",
  width: "width",
  tier: "level",
  metal: "metal",
  next: "next",
  right: "to-the-right",
  fire: "activate",
  stays: "stands",
  beside: "beside-the-course",
  usedUp: "used-up",
  spike: "spike",
  edge: "tool",
  wall: "wall",
  flat: "stands-up-again",
  joins: "hits-with",
  behindWalls: "behind-your-walls",
  fold: "beside-walls",
  struck: "each-ore-hits",
  kinds: "kinds-of-card",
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
    case "kinds":
      return [T.cairn, T.wall, T.light, T.edge];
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
  widen: () => NONE,
  muffle: () => ({ reads: [T.noise] }),
  topple: (o) => ({ makes: [T.thrown], reads: [T.wall, ...whoReads(o.who)] }),
  stone: (o) => ({ reads: whoReads(o.who) }),
  light: () => ({ makes: [T.light] }),
  edgeTier: () => ({ reads: [T.edge] }),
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
  hitPerStatuses: (o) => ({ reads: [...countTerms("statuses"), ...whoReads(o.who)] }),
  strip: (o) => {
    const reads = o.what === "rise" ? [T.rise] : [T.guard];
    if (o.gain !== true) return { reads };
    return o.what === "rise" ? { status: { term: T.rise, on: "you", ways: ["passes"] }, reads } : { makes: [T.guard], reads };
  },
  hitGuard: () => ({ reads: [T.guard] }),
  statusOnHits: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["adds"] }, reads: [statusTerm(o.status)] }),
  statusLifts: (o) => ({ reads: [statusTerm(o.status), T.edge] }),
  statusByNext: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["puts"] } }),
  carryStatus: (o) => ({ status: { term: statusTerm(o.status), on: "foes", ways: ["passes"] }, reads: [statusTerm(o.status)] }),
  tierPer: (o) => ({ reads: countTerms(o.count) }),
  countDouble: (o) => ({ makes: countTerms(o.count), reads: countTerms(o.count) }),
  guardPer: (o) => ({ makes: [T.guard], reads: countTerms(o.count) }),
  guardRise: (o) => ({ makes: [T.guard], reads: countTerms(o.count) }),
  cairnfall: (o) => ({ makes: [T.thrown], reads: [T.cairn, ...whoReads(o.who)] }),
  liftEdges: () => ({ reads: [T.edge] }),
  tierKeep: () => NONE,
  edgesKeep: () => ({ reads: [T.edge] }),
  asEdge: () => ({ makes: [T.edge] }),
  mendWalls: () => ({ reads: [T.wall] }),
  robWalls: (o) => ({ reads: [T.wall, ...whoReads(o.who)] }),
  unbatter: () => ({ reads: [T.wall, T.batter] }),
  hitBack: () => ({ reads: [T.wall] }),
  strikeOff: () => ({ makes: [T.joins], reads: [T.wall, T.front] }),
  rebuild: () => ({ makes: [T.thrown], reads: [T.wall, T.cairn] }),
  stagger: () => ({ reads: [T.wall] }),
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
  again: () => NONE,
  acrossGap: () => NONE,
  climb: () => NONE,
  sand: () => NONE,
  drawNext: () => NONE,
  countLaid: () => NONE,
  keep: () => NONE,
  fireHand: () => ({ reads: [T.light] }),
  edgesFromHand: () => ({ reads: [T.edge] }),
  returnNext: () => NONE,
  hits: (o) => ({ reads: whoReads(o.who) }),
  pull: () => NONE,
  thaw: () => ({ reads: [T.rime] }),
  halfGuard: () => ({ reads: [T.guard] }),
  doubleGuard: () => ({ makes: [T.guard], reads: [T.guard] }),
  reachToWalls: () => ({ makes: [T.behindWalls], reads: [T.reach, T.behind, T.wall, T.guard] }),
  oreOnFall: () => ({ makes: [T.ore] }),
  forgeFree: () => ({ reads: [T.forge] }),
  spendOre: (o) => {
    const then = o.then.map(opSays);
    return { makes: then.flatMap((s) => s.makes ?? []), reads: [T.ore, ...then.flatMap((s) => s.reads ?? [])] };
  },
  mend: () => NONE,
  exhaustJunk: () => NONE,
  repeat: (o) => ({ reads: countTerms(o.count) }),
  noise: () => ({ makes: [T.noise] }),
  hush: () => ({ reads: [T.noise] }),
  braceDoor: () => ({ makes: [T.guard], reads: [T.arrival] }),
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
    d.wall?.guards === true ? { makes: [T.guard] } : NONE,
    d.wall?.bites === undefined ? NONE : { status: { term: statusTerm(d.wall.bites.status), on: "foes", ways: ["puts"] } },
    d.wall?.healthPer === undefined ? NONE : { reads: countTerms(d.wall.healthPer.count) },
    d.digs === undefined ? NONE : { makes: [T.ore, T.noise], reads: [T.face] },
    d.spike === undefined ? NONE : { makes: [T.noise] },
    d.usedUp === true ? { makes: [T.usedUp] } : NONE,
  ];
}

/** Everything a card's course data says: its fields, its ops, what it does as it is built and on the seam's face. */
function cardSays(def: CardDef): Says[] {
  if (def.type === "junk") return [];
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
  hardhat: { reads: [T.dark, T.guard] },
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
    why: "a wall's bite lands when a foe's hit strikes it, in the foes' turn, which the probe's Work never plays (mechanics/course/index.ts tellStruck; test/pool/rules.test.ts S16 bites)",
  },
  {
    ref: { kind: "card", id: "delve_hurdle" },
    terms: [T.blinded],
    why: "a wall's bite lands when a foe's hit strikes it, in the foes' turn, which the probe's Work never plays (mechanics/course/index.ts tellStruck; test/pool/rules.test.ts S16 bites)",
  },
  {
    ref: { kind: "card", id: "delve_rampart" },
    terms: [T.guard],
    why: "Rampart gives Guard equal to each gain, and a wall gains only from the turn after the one it is laid in, which the probe's one turn never reaches (mechanics/course/work.ts wall mend; test/pool/mason.test.ts)",
  },
  {
    ref: { kind: "trophy", id: "delve_colours" },
    terms: [T.undermined],
    why: "it gives Undermined only to a foe that holds both Cracks and Blinded, which the replayed fights never reached (content/keepsakes/core.ts colours; test/pool/keepsakes.test.ts colours)",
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
const LAST_ACT = Math.max(...game.content.acts.map((a) => a.act));
/** A foe first met in the last act: the wiki hides it until asked (packages/wiki/src/ask.ts `spoilerFoe`), so no page names it. */
const hidden = (r: Ref): boolean => r.kind === "foe" && Math.min(...(game.content.enemies[r.id as keyof typeof game.content.enemies]?.acts ?? [0])) === LAST_ACT;
const madeLines = (name: string, id: TermId): string[] => makerLines(name, roles.made(id).filter((m) => !hidden(m.ref)), say);

type Row = Omit<GameTerm, "makes" | "reads">;
/** The words whose meaning a player has to learn, which a card's face sets bold (as asked, 2026-12-23): "dig", "the next card", "to its right" and "every foe" mean what they say. */
const LEARNED: ReadonlySet<string> = new Set<TermId>([T.guard, T.wall, T.light, T.tier, T.cairn, T.edge, T.noise, T.rise, T.cracks, T.blinded, T.undermined, T.ravenous, T.night]);
const row = (r: Row): GameTerm => ({ ...r, ...(LEARNED.has(r.id) ? { learned: true } : {}), ...of(r.id as TermId) });

/** A list as a person says it: "a, b and c". */
const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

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

/**
 * The gold page's way to more gold, each keepsake that pays it by name (delve-wiki, 2026-12-21: with only "Fights pay
 * gold." the ask answered "how do I get more gold?" with Toll Jar's pay as a rule of the game).
 */
const MORE_GOLD = ((ways: readonly string[]) => `To gain more gold, ${ways.length <= 1 ? (ways[0] ?? "") : `${ways.slice(0, -1).join(", ")} or ${ways.at(-1)}`}: what each pays is on its own page.`)([...new Set(roles.makes(T.gold).map(say))]);

/**
 * What a player calls a thing here before they know the game's word for it, the genre's own words among them (exhaust,
 * upgrade, poison), by the page that answers it. A phrase finds its page over a term said in passing; one word does not.
 */
const ASKS: Readonly<Record<string, readonly string[]>> = {
  [`t:${T.guard}`]: ["shield", "armor", "armour", "defend", "defence", "defense"],
  [`t:${T.dark}`]: ["through my shield", "through my guard", "ignored my guard", "can't see", "hidden intent", "hidden move"],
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
  [`t:${T.rime}`]: ["frozen", "freeze", "ice"],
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
  // A foe by the short of its name, as a player asks of it.
  "e:delve_wolf": ["wolf", "wolves"],
  "e:delve_bear": ["bear"],
  "e:delve_tor": ["the tor"],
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

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  asks: ASKS,
  pages: RUN_PAGES,
  questions: QUESTIONS,
  terms: [
    row({
      id: T.work,
      name: "Work",
      kind: "term",
      forms: ["Work", "Works"],
      short: "Your turn's act. When you end your turn, the cards activate once, from left to right, and then the foes act.",
      page: [
        "You lay your cards on the course, then the Work activates them once, from left to right.",
        "Each card you laid activates once on its block, and everything built activates too, the thing built in this Work included.",
        "A card activates at its level, raised by every level it gained to its left in this Work.",
        "Then the foes act.",
        "Cards left in your hand go to your discard pile as the turn ends, unless Set Aside or a Salt Pouch keeps them.",
        "Bright as Day activates cards that hit from your hand after the Work. Each holds no block, so nothing is next to it, and no foe snaps at it.",
      ],
      rules: ["course.work-order", "course.tier", "course.hand-stays", "course.hand-fires"],
    }),
    row({
      id: T.course,
      name: "course",
      kind: "term",
      forms: ["course"],
      short: "The row of blocks you lay your cards on. The Work activates them from left to right.",
      page: [
        "The course is a row of blocks. Each place sets how many.",
        "A card takes as many touching free blocks as its width.",
        "When no block is free, the course is full: a card may be laid over a thing that stands, which goes to the discard pile as the Work starts.",
        "Each turn Wren draws two more cards than the course has blocks.",
      ],
      rules: ["course.width", "course.full", "course.draw"],
    }),
    row({
      id: T.block,
      name: "block",
      kind: "term",
      // Lower case, and "Block 2" as the narration names one: the genre's Block is Guard (W1 r1 p1, looker-rules F3).
      forms: ["(?:blocks?|Block(?= \\d))"],
      short: "A place on the course. A card takes as many touching free blocks as its width.",
      page: ["The course is a row of blocks, counted from the left.", "A card takes as many touching free blocks as its width.", "A thing that stands keeps its block for the fight.", "A frozen block takes no card.", "Sand the Blocks sands its own block and the blocks you leave empty: next turn the card laid on one gains levels."],
      rules: ["course.width", "course.stands", "course.full", "course.sand", "course.stone", "course.frozen"],
    }),
    row({
      id: T.width,
      name: "Width",
      kind: "keyword",
      forms: ["(?:[Ww]idth|[Tt]akes \\d blocks)"],
      short: "How many blocks a card takes. A card that names no width takes a single block. Width is a card's only cost: there is no energy.",
      page: ["A card takes as many touching free blocks as its width.", "A card that names no width takes a single block.", "Width is its only cost: there is no energy."],
      rules: ["course.width"],
    }),
    row({
      id: T.tier,
      name: "level",
      kind: "term",
      forms: ["levels?"],
      short: "How strong a card is. Each level makes its hits, its Guard, its walls and its digs bigger. A card can gain levels from the cards to its left.",
      page: [
        "A card's level is its metal: wood, stone, bluesilver, lake-iron, then roots-metal, each stronger than the last.",
        "Its frame is of that metal, with a notch cut in its left side for each level: none for wood, one for stone, two for bluesilver.",
        "The forge raises a card's level after a fight.",
        // As asked, 2026-12-23: the one place that says what a right click does.
        "Right-click a card to see where its numbers come from, and the card a level higher.",
        // As asked, 2026-12-23: the one place that says what a hold does.
        "On a phone, hold a card in your hand to see it a level higher.",
        "In a Work a card activates at its level, raised by every level it gained to its left. A gained level lasts this Work, stacks, and has no top. What stands keeps the level it last activated at until it activates again, and one that adds to every dig keeps the highest.",
        "A lifted card hits, guards and digs for more, and counts more for each ore. The levels, the lights and the cards a card gives go by its own metal, so only the forge raises those.",
        "A card that gains a level for the whole fight keeps it until the fight ends.",
      ],
      rules: ["course.tier", "course.forge"],
    }),
    row({
      id: T.metal,
      name: "metal",
      kind: "term",
      forms: ["metal"],
      short: "What a card of each level is made of, and the kind of ore a seam holds: wood, stone, bluesilver, lake-iron or roots-metal.",
      page: [
        "Each level has a metal: wood, stone, bluesilver, lake-iron and roots-metal, in that order.",
        "A seam's ore is of one metal, and most cards dig it if their level is no more than one below that metal.",
        "To dig a seam too hard for your cards, lay Auger on the last block or Hammer and Gad on any block: both dig any metal at any level, wood too.",
        "The forge raises a card no higher than the metal of the ore it is paid in, unless you carry Keld's Old Apron: then it can go past that metal, at twice the price.",
      ],
      rules: ["course.face", "course.forge"],
    }),
    row({
      id: T.next,
      name: "Next",
      kind: "keyword",
      forms: ["Next", "next card", "next block"],
      short: "The block just right of a card's last block, and the card laid there. With nothing there, the effect does nothing.",
      page: ["\"Next\" is the block just right of a card's last block: the next card is the card laid there.", "With nothing there, the effect does nothing.", "No card changes a card to its left unless its words say so."],
      rules: ["course.next"],
    }),
    row({
      id: T.right,
      name: "To the right",
      kind: "keyword",
      forms: ["to the right", "to its right"],
      short: "Every block right of a card, to the end of the course.",
      page: ["\"To the right\" is every block right of a card.", "No card changes a card to its left unless its words say so."],
      rules: ["course.next"],
    }),
    row({
      id: T.fire,
      name: "activate",
      kind: "term",
      forms: ["activates?", "activated"],
      short: "When the Work comes to a card, it activates: it does what its words say. Twice is all of it again.",
      page: ["The Work activates each card laid on the course once, from left to right.", "A thing that stands activates every turn.", "A card that activates again does all its words again."],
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
        "It keeps its block for the fight and activates every turn.",
        "When the course is full, a card may be laid over it: it goes to the discard pile as the Work starts, and the card takes its block.",
      ],
      rules: ["course.stands", "course.full"],
    }),
    row({
      id: T.beside,
      name: "Beside the course",
      kind: "term",
      forms: ["beside the course"],
      short: "Some things leave their block after the Work they are laid in, and stand beside the course for the rest of the fight. They take up no block and activate every turn. A light there stays lit.",
      page: [
        "A Lampstone, Light the Room, a Glowworm Jar, an Ore Cart, a Prospector's Lamp, a Fault Line and Keld's Mark keep their block only for the Work they are laid.",
        "Then they stand beside the course: they hold no block, and they activate there as each later Work starts.",
        "A light beside the course still lights.",
      ],
      rules: ["course.stands"],
    }),
    row({
      id: T.usedUp,
      name: "Once a fight",
      kind: "keyword",
      forms: ["Once a fight", "used-up", "gone for the rest of the fight"],
      short: "Once it activates, it is gone for the rest of the fight. It is back in your deck for the next.",
      page: ["A used-up card leaves the fight when it activates.", "It is back in your deck for the next fight."],
      rules: ["course.used-up"],
    }),
    row({
      id: T.spike,
      name: "spike",
      kind: "term",
      forms: ["spikes?"],
      short: "A card that stands, activates every turn and grows with no limit. It makes noise each time.",
      page: [
        `The spikes are ${listed(SPIKES)}.`,
        "A spike either adds to its own number each time it activates, or reads a count; neither has a top.",
        "It rings each time it activates, but a Temper rings only when it lifts a tool. Its noise goes on to the act's count.",
      ],
      rules: ["course.spike", "noise.heard"],
    }),
    row({
      id: T.edge,
      name: "tool",
      kind: "term",
      forms: ["tools?"],
      short: "A card that is a hand tool and hits, like a Pick, a Chisel or a Sledge. Some cards lift your tools or count them.",
      page: [`The tools are ${listed(TOOLS)}.`, "Temper, the Anvil and some other cards lift or repeat the tools to their right, and say so.", "Temper lifts them more each turn it stands, one laid on the last block to dig among them.", "Sharpen makes the next card a tool for that Work alone, whatever it is."],
      rules: ["course.temper-row", "course.count"],
    }),
    row({
      id: T.wall,
      name: "wall",
      kind: "term",
      forms: ["walls?"],
      short: "It takes what gets past your Guard. Its first number is its health, and it gains the second each turn after. With none left it breaks.",
      page: [
        "A wall stands with the health its card says when it first activates, and gains its second number each time after.",
        "A hit on Wren meets her Guard first, then her walls, the standing wall nearest the foes first, then her.",
        "A battering hit strikes walls twice as hard, and a hit that reaches passes them. To the right of a Gatepost walls take the first as a plain hit and meet the second.",
        "No wall stands behind Wren: what comes from behind her, on Hard, meets her Guard alone.",
        "A wall at no health goes to the discard pile, and its block is free, unless its card says it stands up again. With a Rebuild standing its card comes back to the hand a level higher, and the wall just left of the Rebuild is thrown at the front foe each turn.",
        "A wall has no most: what gives it health always adds to it.",
        ...namedLine("wall", "a wall"),
      ],
      rules: ["course.guard-first", "course.wall-flat"],
    }),
    row({
      id: T.flat,
      name: "Stands up again",
      kind: "term",
      forms: ["stands? up again"],
      short: "Broken, this wall keeps its block and takes no hit. It stands up again the next time it activates.",
      page: ["Raise the Fold, and a wall whose card says it stands up again, are not thrown away when they break.", "Broken, such a wall takes no hit and keeps its block.", "It stands up again the next time it activates, with only what it gains then.", "Until then no card counts it."],
      rules: ["course.wall-flat", "course.count"],
    }),
    // What a card says in a word or two, and the rule under the word (2026-12-23, as asked: a card's words are short).
    row({
      id: T.joins,
      name: "Hits with the card beside it",
      kind: "keyword",
      forms: ["Hits with the card beside it"],
      short: "When a card laid beside this wall hits a foe, the wall hits the front foe too, for its health. Then it loses half its health.",
      page: [
        "When a card laid beside a Turf Wall or a Gate Hurdle hits a foe, that wall hits the front foe for its health, then loses half its health.",
        "It hits once each time that card activates, however many foes the card hits.",
      ],
      rules: [],
    }),
    row({
      id: T.behindWalls,
      name: "Behind your walls",
      kind: "keyword",
      forms: ["behind your walls"],
      short: "Until your next turn your walls take every hit before your Guard does, even a hit that passes walls. Then the Guard you have left hits the front foe.",
      page: [
        "After Get Behind the Wall her walls meet every hit first until her next turn, one that reaches past walls and one from behind her too.",
        "What her walls do not stop meets her Guard, then her.",
        "As her next turn starts, the Guard she has left hits the front foe.",
      ],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.fold,
      name: "Cards beside walls",
      kind: "keyword",
      forms: ["beside walls", "left of a wall"],
      short: "Each turn, a card laid just left of a wall adds health to it, and a card laid just right of one has that wall hit the front foe. Both grow with your other walls.",
      page: [
        "While Raise the Fold stands, each card laid just left of a wall adds to that wall's health as it activates.",
        "Each card laid just right of a wall has that wall hit the front foe for as much. A card between two walls does both.",
        "The number is 3 times as big with two other walls standing, 6 times with three and 10 times with four.",
        "Raise the Fold is a wall for this too, and never counts itself.",
      ],
      rules: ["course.fold-strike"],
    }),
    row({
      id: T.struck,
      name: "Each ore dug hits",
      kind: "keyword",
      forms: ["Each ore dug hits"],
      short: "While Struck Lode stands, each ore you dig hits every foe. Struck Lode shakes 1 ore loose each turn itself, and that is its noise.",
      page: ["While Struck Lode stands, each ore a card digs hits every foe for the number on the card.", "Struck Lode shakes 1 ore loose each turn. That makes its noise, and the ore is yours when the fight is won."],
      rules: ["noise.heard"],
    }),
    row({
      id: T.kinds,
      name: "kinds of card",
      kind: "term",
      forms: ["kinds? of card"],
      short: "The kinds are Cairn, wall, light, tool, and any card that gives Cracks. Each counts once, laid this turn or standing.",
      page: ["Tinker's Kit counts five kinds: a Cairn, a wall, a light, a tool, and a card that gives Cracks.", "Each kind counts once, laid this turn or standing from before."],
      rules: [],
    }),
    row({
      id: T.thrown,
      name: "Throw down",
      kind: "keyword",
      forms: ["[Tt]hrow down", "[Tt]hrown down", "[Tt]hrow(?= the wall)", "(?<=Cairns )fall"],
      short: "A thing thrown down goes to the discard pile, and its block is free. A wall a Rebuild throws hits for its health.",
      page: [
        "A thing thrown down goes to the discard pile, and its block is free.",
        "Topple throws down the walls to its left, and leaves Raise the Fold standing. Landslide throws down every Cairn on the course.",
        "A Rebuild throws the wall just left of it at the front foe each turn, for the wall's health. That wall comes back to the hand next turn, a level higher for the rest of the fight.",
      ],
      rules: [],
    }),
    row({
      id: T.cairn,
      name: "Cairn",
      kind: "term",
      forms: ["Cairns?"],
      short: "A pile of stones that stands on the course. Some cards get stronger with each Cairn standing. You find Cairns among the rewards.",
      page: [
        "Cairns standing is how many Cairns stand on the course. Some cards count as a Cairn, and Heaped Cairn counts as two.",
        "A Cairn counts only on the course and only while it stands.",
        "A card that counts them reads the course as it activates: a Cairn built to its left in this Work counts, one laid to its right does not yet.",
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
        "A card that says it is a light lights every foe while it stands, on its block or beside the course.",
        "Lights lit counts every light standing in this fight, beside the course too. A card that counts as more than one says so.",
        "A foe no light falls on is in the dark, and what the dark does depends on the place.",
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
        "On the meadow the front foe stands in the light of Wren's lamp, and stays in it for that turn if another steps in front of it. Every foe behind it, unlit when it acts, shows an unread intent and its hits pass Guard, not walls.",
        "In the caves every unlit night thing is Ravenous: each of its hits deals more.",
        "In the Old Country no foe's intent shows until a light stands.",
        `While you carry a Hard Hat, each hit from a foe in the dark deals ${KEEP.hardhat.less} less, in every place, and your Guard meets it on the meadow too.`,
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
      page: [
        `The night things are ${listed(NIGHT)}.`,
        "On the meadow a night thing in the dark shies once when a set-down light first falls on it, or as it comes in to a standing light: it loses its next move.",
        "In the caves every unlit night thing is Ravenous.",
      ],
      rules: ["light.fell-shy", "light.salt"],
    }),
    row({
      id: T.front,
      name: "front foe",
      kind: "term",
      forms: ["front foe", "last foe"],
      short: "The front foe is the one nearest you, and your hits strike it unless the card says otherwise. The last foe is the one furthest back.",
      page: ["The front foe is the first foe standing in the line.", "When it falls, the next foe in the line is the front foe.", "The last foe is the last foe standing in the line."],
      rules: ["course.count"],
    }),
    row({
      id: T.guard,
      name: "Guard",
      kind: "keyword",
      forms: ["Guard"],
      canonical: "block",
      short: "It takes a hit before your walls and your health do. Yours is gone as your next turn starts, but for the half a Standing Stone keeps.",
      page: [
        "A hit on Wren meets her Guard first, then her walls, then her.",
        "Her Guard is gone as her next turn starts.",
        "To keep half of it to her next turn, have a Standing Stone standing.",
        "After Get Behind the Wall her walls meet each hit before it, until her next turn. The Guard she has left then hits the front foe.",
        "On the meadow a hit from a foe in the dark passes Guard.",
        "On Hard it meets what comes from behind her first, then the rest of the blow.",
        "Foes gain Guard by their moves, and a hit takes it before their health.",
      ],
      rules: ["course.guard-first", "light.fell"],
    }),
    row({
      id: T.batter,
      name: "Batter",
      kind: "keyword",
      forms: ["batters?", "battering"],
      short: "A battering hit strikes walls twice as hard.",
      page: ["A battering hit strikes walls twice as hard.", "Guard takes it as a plain hit, and so does a wall to the right of a Gatepost."],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.reach,
      name: "Reach",
      kind: "keyword",
      // Only a hit's reach: "the Work reaches it" and "the noise reaches 3" are other senses (W1 r1 p1, looker-rules F1,
      // LN450), so a form is the keyword's own phrase.
      forms: ["Reach", "reach(?:es)? past", "(?<=hits? that )reach(?:es)?"],
      short: "A hit that reaches passes Wren's walls. Her Guard still takes it, unless the meadow's dark hides the foe.",
      page: ["A hit that reaches passes Wren's walls.", "Her Guard still takes it first, unless it comes out of the dark on the meadow: then only her health meets it, until a light stands.", "To stop it at her walls, lay Get Behind the Wall, for one turn, or stand a Gatepost to their left.", "A foe's move that reaches says so: \"reaches past your walls\"."],
      rules: ["course.guard-first"],
    }),
    row({
      id: T.behind,
      name: "From behind",
      kind: "term",
      forms: ["from behind"],
      short: "On Hard, a part of each blow that comes from a hole behind Wren. Her Guard takes it, and no wall does.",
      page: [
        `On Hard, most fights of Acts 2 and 3 have a boarded hole in the rock behind Wren, and from turn ${COURSE_TUNING.behindFrom[1]} a part of each blow comes out of it. Each fight's page says whether it has one, from which turn and how much.`,
        "It is a part of the blow and never more on top of it. The plan over the foe's head shows the front part and the part from behind.",
        "Her Guard meets it first, and what Guard is left meets the front part. No wall meets it, but for the turn of Get Behind the Wall: then her walls meet the whole blow.",
        "A Gatepost does nothing for it, since it is no hit that reaches.",
      ],
      rules: ["course.behind"],
    }),
    row({
      id: T.snap,
      name: "snap",
      kind: "term",
      forms: ["snaps?"],
      short: "Struck while no wall stands, a foe that snaps hits Wren back at once.",
      page: [
        `${listed(SNAPS)} ${SNAPS.length === 1 ? "snaps" : "snap"}.`,
        "A foe that snaps, struck by a card laid this Work while no wall stands on the course, snaps back at Wren at once for its number. Its page gives the number.",
        "The snap is a hit of its own: it meets her Guard even from the dark, its Rise does not add to it, and a Hard Hat takes nothing off it.",
        "A wall laid to the left of the hits stands before they land. The Den Mother snaps past any wall, and only Guard meets it.",
        "A foe the hit fells or stops still does not snap, and neither does one struck by a thing that stood before this Work.",
      ],
      rules: ["course.snaps"],
    }),
    row({
      id: T.shy,
      name: "shy",
      kind: "term",
      forms: ["shies", "shy"],
      short: "On the meadow a night thing in the dark shies once when a light first falls on it: it loses its next move.",
      page: [
        "On the meadow a night thing in the dark shies once when a set-down light first falls on it, or as it comes in to a standing light.",
        "It loses its next move.",
        "A second light shies nothing.",
      ],
      rules: ["light.fell-shy"],
    }),
    row({
      id: T.rime,
      name: "rime",
      kind: "term",
      forms: ["rime", "frozen", "freezes?", "thaws?"],
      short: "A foe can freeze blocks of the course for your next turn. A frozen block takes no card.",
      page: ["A foe can freeze blocks of the course for your next turn: the Thaw freezes the blocks you strike it from.", "A frozen block takes no card.", "A block where something stands does not freeze, and the last free block never does.", "Sand the Blocks thaws every block, and none freezes before your next Work."],
      rules: ["course.frozen"],
    }),
    row({
      id: T.seam,
      name: "seam",
      kind: "term",
      forms: ["seams?"],
      short: "The ore in a fight's rock, at the last block of the course. Lay a card that digs on that block to dig it.",
      page: [
        "While the seam holds ore, a card that digs, laid on the last block, digs in place of the rest of its words.",
        "A seam's ore is of one metal, and most cards dig it if their level is no more than one below that metal.",
        "To dig a seam too hard for your cards, lay Auger on the last block or Hammer and Gad on any block: both dig any metal at any level, wood too.",
        "With a thing standing on the last block, a card laid there digs nothing. A Cairn is no trouble while you carry Mossy Cairn.",
        "To dig a covered seam, lay Follow the Vein with a card that digs next to it, or Hammer and Gad on any block.",
      ],
      rules: ["course.face", "course.face-covered"],
    }),
    row({
      id: T.face,
      name: "the last block",
      kind: "term",
      forms: ["last block"],
      short: "Where the ore is. A card that digs, laid there, digs in place of the rest of its words.",
      page: [
        "While the seam holds ore, it is dug from the last block of the course.",
        "A card that digs, laid there, digs in place of the rest of its words. Most cards dig if their level is no more than one below the seam's metal.",
        "To dig a seam too hard for your cards, lay Auger on the last block or Hammer and Gad on any block: both dig any metal at any level, wood too.",
        "With a thing standing on the last block, a card laid there digs nothing. A Cairn is no trouble while you carry Mossy Cairn.",
        "To dig a covered seam, lay Follow the Vein with a card that digs next to it, or Hammer and Gad on any block.",
      ],
      rules: ["course.face", "course.face-covered"],
    }),
    row({
      id: T.dig,
      name: "Digs",
      kind: "term",
      forms: ["digs?", "dug", "digging"],
      short: "Laid on the last block, a card that digs takes that much ore in place of its other words. Each ore dug makes one noise.",
      page: ["A card that digs, laid on the last block, digs ore in place of the rest of its words.", "Each ore dug makes one noise, unless a Muffle to its left quiets it. Ore shaken loose is no dig, and is heard all the same.", "Ore dug goes to the pack as the fight is won."],
      rules: ["course.face", "noise.heard"],
    }),
    row({
      id: T.beyond,
      name: "Beyond the seam",
      kind: "term",
      forms: ["beyond the seam(?:'s own)?"],
      short: "Ore dug past what the seam held, ore shaken loose, and ore a card says counts so. Burst the Vein counts it for the rest of the fight.",
      page: [
        "Ore beyond the seam is the ore dug past what the seam held, the ore shaken loose, and the ore a card's words say counts as beyond it.",
        "Burst the Vein counts it for the rest of the fight, and with it all the ore of its own Work.",
      ],
      rules: [],
    }),
    row({
      id: T.loose,
      name: "Ore shaken loose",
      kind: "term",
      forms: ["[Ss]hakes? \\d+ ore loose", "shaken loose"],
      short: "Ore you get from any block, with no dig. It is yours when the fight is won. Each time it makes one noise, and no Muffle quiets that.",
      page: [
        "Ore shaken loose comes out of any block, with no dig, and goes to your pack as the fight is won.",
        "Each time ore is shaken loose it makes one noise, and no Muffle quiets that.",
        "It counts as ore dug this fight, and as ore beyond the seam.",
      ],
      rules: ["noise.heard"],
    }),
    row({
      id: T.ore,
      name: "ore",
      kind: "term",
      forms: ["ore"],
      short: "What you dig from the seam. It goes to your pack when the fight is won, and the forge spends it to raise your cards.",
      page: [
        "Ore goes to the pack as the fight is won. A Fight you choose on the map pays more, in its place's metal.",
        "After a fight won, dig on takes a little more, and what its noise wakes waits with the act's boss.",
        "The forge spends it to raise your cards.",
        "A card that spends ore in a fight spends your pack's. Ore dug in the same fight is not there yet.",
        "Ore dug this fight counts the ore dug from the seam and the ore shaken loose.",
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
        "After each fight won, the forge raises cards one level at a time while the ore lasts.",
        "Each raise lifts a card no higher than the metal of the ore it is paid in: 3 bluesilver, 4 lake-iron or 6 roots-metal ore a level.",
        "Keld's Old Apron, carried, lets a raise go past that metal, at twice the price. Keld's Commission, laid in a fight, makes the next raise cost no ore.",
        "A night at a Rest can raise one card for no ore, as high as the metal of that act's seams.",
        "Keld's Heirloom rises two levels a raise, for one raise's price, past the metal of that ore.",
        "The forge can't raise a card that has the same numbers at every level, and a night at the forge can't either.",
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
        "Each time the fight's noise comes to a multiple of 3, the dark hears you.",
        "A card that lowers the noise lowers it as its Work ends, but never below where it stood after the last mark.",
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
        `Each multiple of 3 is a mark. One mark of a fight wakes what sleeps there: ${wakingWords(NOISE_TUNING.wakesAt)}. Each before it stirs it.`,
        "Noise fills the waves between the seam and the one asleep, and the last wakes it. Where the first mark wakes it, each noise fills a wave. Later, three do.",
        "One Work wakes one thing, however many times the dark heard you in it.",
        "Once it is up, a mark wakes nothing more in that fight.",
      ],
      rules: ["noise.mark", "noise.bill", "noise.one-a-work"],
    }),
    row({
      id: T.arrival,
      name: "arrival",
      kind: "term",
      forms: ["arrivals?"],
      short: "A foe the noise woke. It steps in front of the others as the Work that woke it ends. A Crawler hangs over the last block instead.",
      page: [
        "One sleeps in the rock beside each fight's seam. It first acts in the foes' turn of the turn after the Work that woke it.",
        "While only foes the noise woke stand, a mark wakes nothing, and each of them gains Rise at the start of each turn.",
        "What the winning Work wakes goes on ahead and waits with the act's boss.",
        "One waits with him: the first to go ahead, from a fight won or a dig on. Each after makes that one bigger instead: by a size for a fight won, by health, and harder hits with it, for a dig on.",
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
      short: "How big a thing your noise wakes comes. Each size above the first gives it 30% more health and 2 more on each hit.",
      page: [
        "It comes at the first size, and one size bigger for each other mark the fight has had by then.",
        "Each size above the first gives it 30% more health and 2 more on each hit.",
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
      page: ["Fights pay gold.", MORE_GOLD, "A stall sells keepsakes and a few cards for it, and its crusher takes a card out of your deck for it."],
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
      page: [`Win a run on Hard, and three wagers are laid out each time you start one there. Until then, each run on Hard you lose in Act ${game.tunings!.asks!.lostIn} adds one, up to three. You take one or none.`, "A wager is a gift with a catch, and both last the whole run.", ...dealsOf(game).map((d) => `${d.name}: ${d.face}`)],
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
        "When 6 Works in a row bring no foe nearer to falling, the dark draws in. Every foe then gains Rise at the start of each turn: 1, then 2, then 4, twice as much each turn, until a foe has lost a quarter of its full health since that last happened, or falls.",
        "A foe the noise woke, or another foe called in, does not count for that while one of the fight's own stands.",
        ...madeLines("Rise", T.rise),
      ],
      rules: ["noise.one-a-work", "noise.draws-in"],
    }),
    row({
      id: T.ravenous,
      name: "Ravenous",
      kind: "status",
      forms: ["Ravenous"],
      short: "In the caves every unlit night thing is Ravenous: each point adds 1 to every hit it makes.",
      page: ["It lasts while the night thing stands unlit. A light settles it, and it stops being Ravenous.", `No card or keepsake gives it. While you carry a Hard Hat, each hit from the dark deals ${KEEP.hardhat.less} less, as much as Ravenous adds.`],
      rules: ["light.salt"],
    }),
    row({
      id: T.cracks,
      name: "Cracks",
      kind: "status",
      forms: ["Cracks?"],
      short: "Each turn a foe loses as much health as it has Cracks, all fight. Guard does not stop it.",
      page: [...madeLines("Cracks", T.cracks), ...namedLine("cracks", "Cracks")],
      rules: [],
    }),
    row({
      id: T.undermined,
      name: "Undermined",
      kind: "status",
      forms: ["Undermined"],
      short: "Your hits on this foe do half as much again. It loses 1 a turn, from its second turn on.",
      page: [...madeLines("Undermined", T.undermined)],
      rules: [],
    }),
    row({
      id: T.blinded,
      name: "Blinded",
      kind: "status",
      forms: ["Blinded"],
      short: "This foe's hits do a third less. It loses 1 a turn, from its second turn on.",
      page: [...madeLines("Blinded", T.blinded)],
      rules: [],
    }),
  ],
};
