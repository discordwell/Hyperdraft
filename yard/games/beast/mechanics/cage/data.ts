// The cage's data on content, read at the boundary (types.ts `ThingData`, `CardData`, `CaseData`), the trophies the run
// holds, and the module's `check` (synthesis 13.1). Owned by the T4 unit "cage": the signatures are the architect's.

import type { CardDef, CardFace, CaseDef, CaseId, EncSim, EnemyDef, EnemyId, Game, Json, MechFault, Op, RngKey, RunState, StatusDef } from "../../../../packages/core/src/index.ts";
import { caseSlots, fact, rollBelow, seed, statusTableOf } from "../../../../packages/core/src/index.ts";
import { LIMBS } from "../../content/act3/script.ts";
import { BAG, CORNERED, COUNTED, STARSTRUCK, trophyId } from "../../content/keys.ts";
import type { CageCardEv, CageEnemyEv, CageStep, CardData, CardGroup, CaseData, GateData, OneHand, RoomSize, Route, RouteRole, RuleCtx, StepJudge, StepPay, ThingClass, ThingData, Trophies, TrophyKey, WholeGate } from "../types.ts";
import { AIMED_EVS, BUILT_ENEMY_EVS, CAGE, CAGE_CARD_EVS, CAGE_ENEMY_EVS, CARD_GROUPS, CLASSES, DARE, GATE_WAYS, POWER_EVS, ROUTES, ROUTE_ROLES, STEP_JUDGES, STEP_PAYS, TROPHY_KEYS } from "../types.ts";
import { kindId } from "./cards.ts";
import type { KindKey } from "./cards.ts";
import { pairsOff } from "./deals.ts";
import { cageTuning } from "./tuning.ts";

type Obj = { readonly [key: string]: Json };
const isObj = (v: Json | undefined): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: Json | undefined): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;
const isIds = (v: Json | undefined): v is readonly string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const extra = (o: Obj, known: readonly string[]): string | null => {
  const k = Object.keys(o).find((x) => !known.includes(x));
  return k === undefined ? null : `has a key the cage does not read: ${k}`;
};
/** A route card's parts in its route (A3 r1: the fixer's F2 roles). */
const ROLES: readonly RouteRole[] = ROUTE_ROLES;

/**
 * A thing's `mech.cage`, or why it does not parse: a push of 0 or more, a class, `hides` true, `counts` a whole number,
 * and nothing else.
 */
function readThing(raw: Json | undefined): ThingData | string {
  if (!isObj(raw)) return "is missing: every thing has a push and a class";
  const bad = extra(raw, ["push", "cls", "hides", "counts", "aside", "field", "fieldBlock", "allOne", "ring", "bag", "wanes", "offAir"]);
  if (bad !== null) return bad;
  if (!isCount(raw["push"])) return "has no push of 0 or more, a whole number";
  const cls = raw["cls"];
  if (typeof cls !== "string" || !CLASSES.includes(cls as ThingClass)) return `has no class the cage knows (${CLASSES.join(", ")})`;
  if (raw["hides"] !== undefined && raw["hides"] !== true) return "says hides with something other than true";
  if (raw["counts"] !== undefined && !isCount(raw["counts"])) return "counts by something other than a whole number of 0 or more";
  if (raw["aside"] !== undefined && raw["aside"] !== true) return "says aside with something other than true";
  // A4 r3 (the integrator): the antimemetic field's strength, the cards played in a turn to each card it discards.
  if (raw["field"] !== undefined && (!isCount(raw["field"]) || (raw["field"] as number) < 1)) return "has a field of something other than a whole number of 1 or more";
  if (raw["fieldBlock"] !== undefined && (raw["field"] === undefined || !isCount(raw["fieldBlock"]) || (raw["fieldBlock"] as number) < 1)) return "gives Block for its field's cards with no field, or by something other than a whole number of 1 or more";
  if (raw["allOne"] !== undefined && (!isCount(raw["allOne"]) || (raw["allOne"] as number) < 1)) return "is one with what it lets in by something other than a whole number of 1 or more";
  if (raw["ring"] !== undefined && (!isCount(raw["ring"]) || (raw["ring"] as number) < 1)) return "has doors in its coat that make its hits harder by something other than a whole number of 1 or more";
  if (raw["bag"] !== undefined && !isCount(raw["bag"])) return "checks his bag with a free share that is no whole number";
  if (raw["wanes"] !== undefined && raw["wanes"] !== true) return "says wanes with something other than true";
  if (raw["offAir"] !== undefined && (!isCount(raw["offAir"]) || (raw["offAir"] as number) > 10000)) return "goes off the air at something other than a share of 0 to 10000";
  const counts = raw["counts"] as number | undefined;
  return {
    push: raw["push"],
    cls: cls as ThingClass,
    ...(raw["hides"] === true ? { hides: true as const } : {}),
    ...(counts === undefined || counts === 0 ? {} : { counts }),
    ...(raw["aside"] === true ? { aside: true as const } : {}),
    ...(raw["field"] === undefined ? {} : { field: raw["field"] as number }),
    ...(raw["fieldBlock"] === undefined ? {} : { fieldBlock: raw["fieldBlock"] as number }),
    ...(raw["allOne"] === undefined ? {} : { allOne: raw["allOne"] as number }),
    ...(raw["ring"] === undefined ? {} : { ring: raw["ring"] as number }),
    ...(raw["bag"] === undefined ? {} : { bag: raw["bag"] as number }),
    ...(raw["wanes"] === true ? { wanes: true as const } : {}),
    ...(raw["offAir"] === undefined ? {} : { offAir: raw["offAir"] as number }),
  };
}

/** A card's `mech.cage`, or why it does not parse: a group, a route and its half where it has one, its Loud at each face, `power` true, and nothing else. */
export function readCard(raw: Json | undefined): CardData | string {
  if (!isObj(raw)) return "is missing: every card names its group and its Loud numbers";
  const bad = extra(raw, ["group", "route", "role", "loud", "power"]);
  if (bad !== null) return bad;
  const group = raw["group"];
  if (typeof group !== "string" || !CARD_GROUPS.includes(group as CardGroup)) return `has no group the cage knows (${CARD_GROUPS.join(", ")})`;
  const route = raw["route"];
  if (route !== undefined && (typeof route !== "string" || !ROUTES.includes(route as Route))) return `names a route the cage does not know: ${String(route)}`;
  const role = raw["role"];
  if (role !== undefined && (typeof role !== "string" || !ROLES.includes(role as RouteRole))) return `names a half of a route the cage does not know: ${String(role)}`;
  if (role !== undefined && route === undefined) return "names a half of a route and no route";
  const loud = raw["loud"];
  if (!isObj(loud) || !isCount(loud["base"]) || !isCount(loud["upgraded"]) || Object.keys(loud).length !== 2) return "has no Loud number of 0 or more at each face (base, upgraded)";
  if (raw["power"] !== undefined && raw["power"] !== true) return "says power with something other than true";
  return {
    group: group as CardGroup,
    ...(route === undefined ? {} : { route: route as Route }),
    ...(role === undefined ? {} : { role: role as RouteRole }),
    loud: { base: loud["base"], upgraded: loud["upgraded"] },
    ...(raw["power"] === true ? { power: true as const } : {}),
  };
}

/** Whether this says how big a thing is in a room (types.ts `RoomSize`): counts, its blow a whole number that may be below 0. */
const isSize = (x: Json): boolean =>
  isObj(x) && extra(x, ["nerve", "hard", "push", "blow", "asIs"]) === null && ["nerve", "hard", "push"].every((k) => x[k] === undefined || isCount(x[k])) && (x["blow"] === undefined || Number.isInteger(x["blow"])) && (x["asIs"] === undefined || x["asIs"] === true);

/**
 * A case's `mech.cage`, or why it does not parse: `hides` and `calls`, each a list of enemy ids, `queue` (the front
 * gate's, A4) true and `waited` its percent, `plain` and `slips`, enemy ids too (2026-12-22, 2026-12-23), `blow` and `push` counts, `step` its optional step (A4 r1, the fixer), and nothing else. Absent: an empty record.
 */
function readCase(raw: Json | undefined): CaseData | string {
  if (raw === undefined) return {};
  if (!isObj(raw)) return "is not a record";
  const bad = extra(raw, ["oneHand", "plain", "slips", "blow", "push", "sizes", "hides", "calls", "again", "queue", "waited", "step", "gate"]);
  if (bad !== null) return bad;
  for (const k of ["plain", "slips", "hides", "calls"] as const) if (raw[k] !== undefined && !isIds(raw[k])) return `says ${k} with something other than a list of enemy ids`;
  for (const more of ["blow", "push"]) if (raw[more] !== undefined && !isCount(raw[more])) return `says ${more} with something other than a count`;
  if (raw["again"] !== undefined && (raw["again"] !== true || raw["calls"] === undefined || raw["queue"] === true)) return "says again with something other than true, or where nothing is called in";
  if (raw["queue"] !== undefined && raw["queue"] !== true) return "says queue with something other than true";
  if (raw["waited"] !== undefined && (!isCount(raw["waited"]) || (raw["waited"] as number) > 99 || raw["queue"] !== true)) return "says waited with something other than a percent under 100 of a queue's";
  if (raw["sizes"] !== undefined && (!isObj(raw["sizes"]) || !Object.values(raw["sizes"]).every(isSize))) return "says sizes with something other than a nerve, a push and a blow, by enemy id";
  const step = raw["step"] === undefined ? undefined : readStep(raw["step"]);
  if (typeof step === "string") return `has a step that ${step}`;
  const oneHand = raw["oneHand"] === undefined ? undefined : readOneHand(raw["oneHand"]);
  if (typeof oneHand === "string") return `is one hand long and ${oneHand}`;
  const gate = raw["gate"] === undefined ? undefined : readGate(raw["gate"]);
  if (typeof gate === "string") return `has a front gate that ${gate}`;
  return {
    ...(oneHand === undefined ? {} : { oneHand }),
    ...(raw["plain"] === undefined ? {} : { plain: raw["plain"] as readonly string[] }),
    ...(raw["slips"] === undefined ? {} : { slips: raw["slips"] as readonly string[] }),
    ...(raw["blow"] === undefined ? {} : { blow: raw["blow"] as number }),
    ...(raw["push"] === undefined ? {} : { push: raw["push"] as number }),
    ...(raw["sizes"] === undefined ? {} : { sizes: raw["sizes"] as unknown as NonNullable<CaseData["sizes"]> }),
    ...(raw["hides"] === undefined ? {} : { hides: raw["hides"] as readonly string[] }),
    ...(raw["calls"] === undefined ? {} : { calls: raw["calls"] as readonly string[] }),
    ...(raw["again"] === true ? { again: true as const } : {}),
    ...(raw["queue"] === true ? { queue: true as const } : {}),
    ...(raw["waited"] === undefined ? {} : { waited: raw["waited"] as number }),
    ...(step === undefined ? {} : { step }),
    ...(gate === undefined ? {} : { gate }),
  };
}

/** A one-hand room's bars and rungs (types.ts `OneHand`), or why they do not parse: a count of bars, and at least one rung, each reached by how many or by which, all of them the one way, and paying what the cage knows. */
function readOneHand(raw: Json): OneHand | string {
  if (!isObj(raw)) return "is not a record";
  const rungs = raw["rungs"];
  if (extra(raw, ["bars", "inside", "dreams", "rungs"]) !== null || !isCount(raw["bars"]) || !["inside", "dreams"].every((k) => raw[k] === undefined || isCount(raw[k])) || !Array.isArray(rungs) || rungs.length === 0) return "has something other than its bars and a list of rungs";
  for (const r of rungs as readonly Json[]) {
    if (!isObj(r) || extra(r, ["at", "pays"]) !== null || !isObj(r["pays"])) return "has a rung with something other than what it asks and what it pays";
    const { at } = r;
    const push = isObj(at) && extra(at, ["push"]) === null ? at["push"] : at;
    if (typeof at !== typeof (rungs[0] as Obj)["at"] || !((isCount(push) && push > 0) || (typeof at === "string" && at !== ""))) return "has rungs that do not all ask how many, all which, or all how much push";
    const { pays, n, of } = r["pays"];
    if (typeof pays !== "string" || !["money", "page", "off", "trophy", "copy"].includes(pays)) return "has a rung that pays what the cage does not know";
    if ((pays === "money" && !(isCount(n) && n > 0)) || (pays === "trophy" && !(isCount(of) && of > 0))) return `has a rung that pays no number of ${pays}`;
  }
  return raw as unknown as OneHand;
}

/** What each of the run's last fights names (types.ts `GateData`): ids, as strings, and counts of 1 or more. */
const GATE_IDS = { doorman: ["risen", "out"], part: ["part"], whole: ["terminal", "portal", "limb", "won", "kept"] } as const;
const WHOLE_COUNTS = ["takes", "block"] as const;

/** The nerve of each limb that comes, a count of 1 or more for each on both difficulties, or null. */
function readNerves(raw: Json | undefined): WholeGate["nerves"] | null {
  const of = raw !== undefined && isObj(raw) ? raw : {};
  const [regular, hard] = (["regular", "hard"] as const).map((on) => of[on]).filter((xs): xs is number[] => Array.isArray(xs) && xs.length === LIMBS && xs.every((n) => isCount(n) && n > 0));
  return regular === undefined || hard === undefined || Object.keys(of).length !== 2 ? null : { regular, hard };
}

/** Which of the last fights a case is and what it brings in (types.ts `GateData`), or why it does not parse. */
function readGate(raw: Json): GateData | string {
  if (!isObj(raw)) return "is not a record";
  const fight = (["doorman", "part", "whole"] as const).find((f) => f === raw["fight"]);
  if (fight === undefined) return "is none of the last fights (doorman, part, whole)";
  const ids: readonly string[] = GATE_IDS[fight];
  const bad = extra(raw, ["fight", ...ids, ...(fight === "doorman" ? ["comes", "with", "blow"] : fight === "whole" ? ["nerves", ...WHOLE_COUNTS] : [])]);
  if (bad !== null) return bad;
  const missing = ids.find((k) => typeof raw[k] !== "string" || raw[k] === "");
  if (missing !== undefined) return `names no ${missing}`;
  if (fight === "doorman") {
    if (!GATE_WAYS.some((w) => w === raw["comes"])) return `says no way he comes (${GATE_WAYS.join(", ")})`;
    if (raw["with"] !== undefined && (typeof raw["with"] !== "string" || raw["with"] === "")) return "has him come back with nobody it names";
    if (raw["blow"] !== undefined && !isCount(raw["blow"])) return "has his second form hit harder on Hard by no whole number";
  }
  if (fight === "whole") {
    if (readNerves(raw["nerves"]) === null) return `has no nerve for each of its ${LIMBS} limbs, on Regular and on Hard`;
    const count = WHOLE_COUNTS.find((k) => !isCount(raw[k]) || (raw[k] as number) < 1);
    if (count !== undefined) return `has a field whose ${count} is no whole number of 1 or more`;
  }
  return raw as unknown as GateData;
}

/** A case's optional step (types.ts `CageStep`), or why it does not parse: a name, what to do, a judge the cage knows and a pay. */
function readStep(raw: Json): CageStep | string {
  if (!isObj(raw)) return "is not a record";
  const bad = extra(raw, ["name", "does", "judge", "pays"]);
  if (bad !== null) return bad;
  const { name, does, judge, pays } = raw;
  if (typeof name !== "string" || name === "" || typeof does !== "string" || does === "") return "has no name or no words for what to do";
  if (typeof pays !== "string" || !STEP_PAYS.includes(pays as StepPay)) return `pays what the cage does not know (${STEP_PAYS.join(", ")})`;
  if (!isObj(judge) || typeof judge["judge"] !== "string" || !STEP_JUDGES.includes(judge["judge"] as StepJudge["judge"])) return `is judged by what the cage does not know (${STEP_JUDGES.join(", ")})`;
  const j = judge["judge"] as StepJudge["judge"];
  const thing = judge["thing"];
  if ((j === "first" || j === "last") !== (typeof thing === "string")) return j === "first" || j === "last" ? `names no thing for ${j}` : `names a thing ${j} does not read`;
  if (Object.keys(judge).some((k) => k !== "judge" && k !== "thing")) return "has a judge with a key the cage does not read";
  return { name, does, judge: (j === "first" || j === "last" ? { judge: j, thing: thing as string } : { judge: j }) as StepJudge, pays: pays as StepPay };
}

/** Whether an enemy stands aside (types.ts `ThingData.aside`): the cage never reads it. */
const readThingAside = (def: EnemyDef): boolean => parseThing(def.mech?.[CAGE])?.aside === true;

/** `read`, once for each record: content never changes, and a page asks for the same few things and rooms hundreds of times (2026-12-23). */
function readOnce<T extends object>(read: (raw: Json | undefined) => T | string): (raw: unknown) => T | null {
  const kept = new WeakMap<object, T | null>();
  return (raw) => {
    const known = typeof raw === "object" && raw !== null ? kept.get(raw) : undefined;
    if (known !== undefined) return known;
    const r = read(raw as Json | undefined);
    const got = typeof r === "string" ? null : r;
    if (typeof raw === "object" && raw !== null) kept.set(raw, got);
    return got;
  };
}

/** An enemy's `mech.cage`, or null where it does not parse. */
const parseThing = readOnce<ThingData>(readThing);

/** A card's `mech.cage`, or null where it does not parse. */
const parseCard = readOnce<CardData>(readCard);

const parseCase = readOnce<CaseData>(readCase);

const enemiesOf = (game: Game): Readonly<Record<string, EnemyDef | undefined>> => game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>;
const casesOf = (game: Game): Readonly<Record<string, CaseDef | undefined>> => game.content.cases as Readonly<Record<string, CaseDef | undefined>>;

/** An enemy's cage data in this game; null for an enemy the game lacks or whose data does not parse (`check`'s fault). */
export function thingDataOf(game: Game, enemy: EnemyId | string): ThingData | null {
  const def = enemiesOf(game)[enemy];
  return def === undefined ? null : parseThing(def.mech?.[CAGE]);
}

/** A card's cage data in this game, or null for a card that carries none (junk). */
export function cardDataOf(game: Game, card: CardDef): CardData | null {
  return card.type === "junk" || game.content.cards[card.id] === undefined ? null : parseCard(card.mech?.[CAGE]);
}

const NO_CASE: CaseData = {};
/** A case's cage data in this game: an empty record for a case with none, or that the game lacks, or whose data does not parse. */
export function caseDataOf(game: Game, caseId: CaseId | string): CaseData {
  const c = casesOf(game)[caseId];
  return (c === undefined ? null : parseCase(c.mech?.[CAGE])) ?? NO_CASE;
}

/** How big a thing is in a room (types.ts `RoomSize`); null where it is its kind's size. */
export const sizeIn = (game: Game, caseId: CaseId | string, enemy: string): RoomSize | null => caseDataOf(game, caseId).sizes?.[enemy] ?? null;

/** How much harder each door in the Doorman's coat makes his hits than the one before (types.ts `ThingData.ring`), in a room where he has one; 0 in any other. */
export function keyStepIn(game: Game, caseId: CaseId | string): number {
  const risen = risenIn(game, caseId);
  return risen === undefined ? 0 : (thingDataOf(game, risen)?.ring ?? 0);
}

/** The Doorman's second form in this fight, or undefined in one that is not his. */
export function risenIn(game: Game, caseId: CaseId | string): string | undefined {
  const { gate } = caseDataOf(game, caseId);
  return gate?.fight === "doorman" ? gate.risen : undefined;
}

/** The cage's operations on a face, in order, each with its word and its `n` (a number: the cage's cards never read a core count). */
export const cageOps = fact((effect: readonly Op[]): readonly { readonly ev: CageCardEv | string; readonly n: number; readonly aimed: boolean }[] =>
  effect.flatMap((o) => (o.op === "mech" && o.id === CAGE ? [{ ev: o.ev, n: typeof o.n === "number" ? o.n : Number.NaN, aimed: o.target?.sel === "chosen" }] : [])),
);

/** One newly walked past takes one of the first this many places in the gate's line (`queueOf`). */
const NEAR_THE_FRONT = 4;

/**
 * The front gate's queue for a run (`CaseData.queue`; story 6.2): for each Hard room it walked past, that room's first
 * thing, at its own act's size. The flags stand in the order walking past set them (content `MapRules.passed`), and each
 * newly walked past takes one of the first NEAR_THE_FRONT places, those behind it moving down one. Which one is read
 * from the flags so far, so the page, which has no seed, says the same line. Empty for a game with no plan, or a run
 * that took every Hard room it met.
 *
 * 2026-12-22 (the coordinator: "each thing walked past in one of the first four places"): the last walked past was the
 * first in, and those are nearly always The Reptile and The Mask, so SCP-682 came in first in 21 of 32 fights. With the
 * oldest first a run met Act 1's things alone.
 */
export function queueOf(game: Game, flags: readonly string[]): readonly string[] {
  const whose = walkedPast(game);
  const line: string[] = [];
  const walked: string[] = [];
  for (const f of flags) {
    const first = whose.get(f);
    if (first === undefined) continue;
    walked.push(f);
    const near = Math.min(line.length + 1, NEAR_THE_FRONT);
    line.splice(rollBelow(seed(0), walked.join(" ") as RngKey, 0, near), 0, first);
  }
  return line;
}

/** Each Hard room's first thing, by the flag that says the room was walked past. */
const walkedPast = (game: Game): ReadonlyMap<string, string> =>
  new Map(Object.entries(game.content.map?.passed ?? {}).flatMap(([kase, flag]) => { const first = casesOf(game)[kase]?.enemies[0]?.enemy; return first === undefined ? [] : [[flag as string, first as string] as const]; }));

/** A run's flags without those of whoever it walked past and has in a cell by now. */
export function stillLoose<F extends string>(game: Game, flags: readonly F[], inCells: ReadonlySet<string>): F[] {
  const whose = walkedPast(game);
  return flags.filter((f) => !inCells.has(whose.get(f) ?? ""));
}

/** The enemy ids of a case's room: its first wave's, every written wave's (Hard's too), and what its boss can call in. */
export function roomOf(game: Game, c: CaseDef): readonly string[] {
  return caseSlots(c).map((s) => s.enemy as string).concat(caseDataOf(game, c.id).calls ?? []);
}

/** The enemy ids that hide in this case's room: by their own data, or by the case's list (10). Empty for a case the game lacks. */
export function hidersIn(game: Game, caseId: CaseId | string): ReadonlySet<string> {
  const known = hiders(game);
  let of = known.get(caseId);
  if (of === undefined) known.set(caseId, (of = readHiders(game, caseId)));
  return of;
}
const hiders = fact((_: Game) => new Map<string, ReadonlySet<string>>());

function readHiders(game: Game, caseId: CaseId | string): ReadonlySet<string> {
  const c = casesOf(game)[caseId];
  if (c === undefined) return new Set();
  const listed = new Set(caseDataOf(game, caseId).hides ?? []);
  return new Set(roomOf(game, c).filter((e) => listed.has(e) || thingDataOf(game, e)?.hides === true));
}

/**
 * The run's row the run stands on, which a cell is chalked with (types.ts `Cell`): every row of the acts before this one,
 * each act's boss on a row of its own, then the plan's row plus one; 0 off the plan. Regression (a first-time player,
 * 2026-12-22): the boss of an act and the first fight of the next stood on one row, so that fight's page added his cell
 * to its own and said +7 for the 3 it paid.
 */
export function runRow(game: Game, run: Pick<RunState, "act" | "map">): number {
  const stop = run.map?.stops.find((x) => x.id === run.map!.at);
  return stop === undefined ? 0 : (run.act - 1) * ((game.content.map?.rows ?? 0) + 1) + stop.row + 1;
}

/** The last answer, by the trophies it was of: a search asks for the same ones at every play (2026-12-22). */
let lastTrophies: { readonly of: string; readonly held: Trophies } | null = null;

/** The trophies the run holds, by key (types.ts `Trophies`; content/keys.ts `trophyId`). */
export function trophiesOf(es: Pick<EncSim, "run">): Trophies {
  const of = es.run.relics.join(" ");
  if (lastTrophies?.of === of) return lastTrophies.held;
  const held = new Set<string>(es.run.relics);
  const out = {} as Record<TrophyKey, boolean>;
  for (const k of TROPHY_KEYS) out[k] = held.has(trophyId(k));
  lastTrophies = { of, held: out };
  return out;
}

/** The cards that hush the others while he holds them and save up their Loud (`saves`; Hold It In, 2026-12-24), by id. */
const savers = fact((content: Game["content"]): ReadonlySet<string> =>
  new Set(Object.values(content.cards as Readonly<Record<string, CardDef>>).flatMap((c) => (c.type !== "junk" && cageOps(c.base.effect).some((o) => o.ev === "saves") ? [c.id as string] : []))),
);

/** Those of them in his hand. */
function savingNow(es: Pick<EncSim, "game" | "run" | "enc">): readonly number[] {
  const by = savers(es.game.content);
  return es.enc.piles.hand.flatMap(({ uid }) => (by.has(es.run.deck[uid]?.card ?? "") ? [uid] : []));
}

/** The rules' context in this fight: the game's cage tuning, the run's trophies, its difficulty, who asks nothing in this room, and which cards in his hand hush the others. */
export function ruleCtx(es: Pick<EncSim, "game" | "run" | "enc">): RuleCtx {
  const { plain, slips } = caseDataOf(es.game, es.enc.caseId);
  const saving = savingNow(es);
  return { t: cageTuning(es.game), r: trophiesOf(es), ...(es.run.difficulty === "hard" ? { hard: true as const } : {}), ...(plain === undefined ? {} : { plain }), ...(slips === undefined ? {} : { slips }), ...(pairsOff(es.game) ? { pairsOff: true as const } : {}), ...(saving.length === 0 ? {} : { saving }) };
}

// ---- the check -----------------------------------------------------------------------------------------------------

/** Every operation of an effect, those inside an `if` and a `delay` included, in order. */
function allOps(effect: readonly Op[]): Op[] {
  return effect.flatMap((o) => (o.op === "if" ? [o, ...allOps(o.then), ...allOps(o.else)] : o.op === "delay" ? [o, ...allOps(o.effect)] : [o]));
}

/**
 * The most things on the board the gate's door lets one through to (`open`, A4): the row a fight's screen lays at its
 * least readable width (ask G2-gate-row: "at most three things on the board at once"). A cleared room brings this many
 * of the queue at once, as many times as core lets a module hold a room open (CLEARED_MOST).
 */
export const OPEN_MOST = 3;

/** The starter's three kept cards (2.2, promise 14): the Shop never takes the last of each out. */
const KEPT: readonly KindKey[] = ["put_up_bars", "duck", "hello"];
/** The cage's words that pick their own thing by a rule the card states (13.5, G2): a card never names the thing. */
const PICKED: readonly string[] = ["runNow", "lockOne", "soothe", "sootheRoom"];
/** The cage's words that take a thing's move (section 9): the card is used up. */
const TAKES_MOVE: readonly string[] = ["prize", "prizeBack", "edge", "stampede", "moveOut", "moveIn"];

/** The starter deck's cards, each at its base face. */
function starterFaces(game: Game): CardFace[] {
  const cards = game.content.cards as Readonly<Record<string, CardDef | undefined>>;
  return (game.content.starterDeck as readonly string[]).flatMap((id) => {
    const def = cards[id];
    return def === undefined || def.type === "junk" ? [] : [def.base];
  });
}

/**
 * Section 9's bound on what a thing may undo by its own move in a turn. Fright: what the starter lands on one thing in a
 * turn at most, its five best cards' aimed scares and Loud numbers (28 in the pack's starter). Bars: what the starter's
 * cards put up together, the three Put Up Bars (18).
 */
function undoBounds(game: Game): { readonly fright: number; readonly bars: number } {
  const faces = starterFaces(game);
  // A Fright on every loose thing lands on the one too (T5 r9: Hello, Everybody! frightens every loose thing 2).
  const onOne = faces.map((f) => cageOps(f.effect).reduce((n, o) => n + (o.ev === "scare" || o.ev === "scareLoose" || o.ev === "loud" ? Math.max(0, o.n) : 0), 0)).sort((a, b) => b - a);
  const hand = game.content.tuning.draw ?? 5;
  return {
    fright: onOne.slice(0, hand).reduce((a, b) => a + b, 0),
    bars: faces.reduce((n, f) => n + cageOps(f.effect).reduce((m, o) => m + (o.ev === "bars" ? Math.max(0, o.n) : 0), 0), 0),
  };
}

/**
 * The cage's `check` (13.1): every enemy has a class and a push in its `mech.cage`; every card carries `mech.cage` and
 * ends with the cage's `loud` at each face, its `n` the data's Loud; every `mech` operation names a word the cage knows;
 * every aimed card leads with `aimed`, and only aimed cards carry `AIMED_EVS`; no card lowers a thing's health but as
 * Fright (no core `damage`, `attack` or `loseHp` operation, no status that lowers health); every power and used-up card
 * carries `exhaust`; Put Up Bars, Duck and Hello, Everybody! are `kept`; every card that takes a thing's move and every
 * dare card is used up; a card whose thing the cage picks is never aimed (13.5; that no card may take one loose thing and not another fell on 2026-12-24, as asked:
 * what is picked up shows who takes it, and Switcheroo takes only who could run in); no enemy move mends more nerve or cuts more bars a turn than section 9 allows, and none uses an
 * enemy word A4 has not built (`BUILT_ENEMY_EVS`); no status of the game counts turns (ticks "never", or Starstruck's
 * one move). Each fault names its path.
 */
export function cageCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const fault = (code: string, path: string, message: string): void => void out.push({ code, path, message });
  const cards = game.content.cards as Readonly<Record<string, CardDef>>;
  const enemies = game.content.enemies as Readonly<Record<string, EnemyDef>>;
  const table = statusTableOf(game);
  const overTime = new Map(table.filter((d) => d.behaviour === "overTime").map((d) => [d.id as string, d.name]));
  /** An operation that puts a status lowering health on a thing (a card's `self` is the Beast). */
  const bleedsThing = (op: Op, card: boolean): boolean =>
    op.op === "applyStatus" && overTime.has(op.status) && op.target.sel !== "player" && !(card && op.target.sel === "self");

  // ---- things ----
  const bounds = undoBounds(game);
  for (const [id, def] of Object.entries(enemies)) {
    const path = `enemies.${id}`;
    const data = readThing(def.mech?.[CAGE]);
    if (typeof data === "string") fault("thing", `${path}.mech.${CAGE}`, `${def.name}'s cage data ${data}`);
    for (const action of def.pattern.actions) {
      const at = `${path}.pattern.${action.id}`;
      let cut = 0;
      for (const op of allOps(action.effect)) {
        if (op.op === "mech" && op.id === CAGE) {
          if (!CAGE_ENEMY_EVS.includes(op.ev as CageEnemyEv)) fault("thing", at, `${def.name}'s move ${action.name} says ${op.ev} to the cage, which knows only ${CAGE_ENEMY_EVS.join(", ")}`);
          else if (!BUILT_ENEMY_EVS.includes(op.ev as CageEnemyEv)) fault("thing", at, `${def.name}'s move ${action.name} says ${op.ev} to the cage, a word A4 builds and T4 has not (built: ${BUILT_ENEMY_EVS.join(", ")})`);
          if (!isCount(op.n as Json)) fault("thing", at, `${def.name}'s move ${action.name} says ${op.ev} with something other than a whole number`);
          else if (op.ev === "cut") cut += op.n as number;
          // 12.4 (A4): SCP-3125 forgets never more than the starter lands on one thing in a turn, and never its whole nerve.
          else if (op.ev === "forget" && (op.n as number) > bounds.fright) fault("thing", at, `${def.name}'s move ${action.name} forgets ${op.n as number} Fright, more than the starter lands on one thing in a turn (${bounds.fright}): section 9`);
          else if (op.ev === "forget" && (op.n as number) >= def.hp) fault("thing", at, `${def.name}'s move ${action.name} forgets its whole nerve (${def.hp}): what it undoes each turn no deck can outrun (section 9)`);
          // The gate's door lets one through while fewer than n are on the board: n of 1 to 3, the row a fight's screen lays (ask G2-gate-row).
          else if (op.ev === "open" && ((op.n as number) < 1 || (op.n as number) > OPEN_MOST)) fault("thing", at, `${def.name}'s move ${action.name} opens the gate while fewer than ${op.n as number} are on the board: 1 to ${OPEN_MOST}`);
        }
        if (op.op === "mend") {
          const amount = typeof op.amount === "number" ? op.amount : Number.NaN;
          const whose = op.target.sel === "named" ? enemies[op.target.enemy] : def;
          if (!Number.isFinite(amount)) fault("thing", at, `${def.name}'s move ${action.name} mends by a count, which section 9 cannot bound`);
          else if (amount > bounds.fright) fault("thing", at, `${def.name}'s move ${action.name} mends ${amount} nerve, more than the starter lands on one thing in a turn (${bounds.fright}): section 9`);
          else if (whose !== undefined && amount >= whose.hp) fault("thing", at, `${def.name}'s move ${action.name} mends ${whose.name}'s whole nerve (${whose.hp}): what it undoes each turn no deck can outrun (section 9)`);
        }
        if (bleedsThing(op, false)) fault("status", at, `${def.name}'s ${action.name} puts ${overTime.get((op as { status: string }).status)} on a thing, a status that lowers health: a thing's nerve falls only as Fright`);
      }
      if (cut > bounds.bars) fault("thing", at, `${def.name}'s move ${action.name} cuts ${cut} bars, more than the starter's cards put up (${bounds.bars}): section 9`);
    }
  }

  // ---- cases: hiders in the room, calls the game has ----
  for (const [id, c] of Object.entries(game.content.cases as Readonly<Record<string, CaseDef>>)) {
    const path = `cases.${id}.mech.${CAGE}`;
    const data = readCase(c.mech?.[CAGE]);
    if (typeof data === "string") {
      fault("case", path, `${c.name}'s cage data ${data}`);
      continue;
    }
    const room = roomOf(game, c);
    for (const e of data.hides ?? []) if (!room.includes(e)) fault("case", `${path}.hides`, `${c.name} says ${e} hides in it, and no ${e} is in its room`);
    for (const e of data.plain ?? []) if (!room.includes(e)) fault("case", `${path}.plain`, `${c.name} says ${e} asks nothing in it, and no ${e} is in its room`);
    for (const e of data.slips ?? []) if (!room.includes(e)) fault("case", `${path}.slips`, `${c.name} says ${e} slips a door in it, and no ${e} is in its room`);
    for (const e of data.calls ?? []) if (enemies[e] === undefined) fault("case", `${path}.calls`, `${c.name}'s boss calls ${e}, a thing the game does not have`);
    // A4 r3 (the act-three author): the last fights name things the game has, the terminal and the portal standing
    // aside (the cage never reads them), and flags the game has; and all but the last lead on to the next.
    const gate = data.gate;
    if (gate !== undefined) {
      const names = gate as unknown as Readonly<Record<string, string | undefined>>;
      const flags = game.content.flags as Readonly<Record<string, unknown>>;
      for (const k of [...GATE_IDS[gate.fight], "with"]) {
        const id = names[k];
        if (id === undefined) continue;
        if (k === "won" || k === "kept" || k === "out") {
          if (flags[id] === undefined) fault("case", `${path}.gate.${k}`, `${c.name} sets ${id}, a flag the game does not have`);
          continue;
        }
        const e = enemies[id], aside = k === "terminal" || k === "portal";
        if (e === undefined) fault("case", `${path}.gate.${k}`, `${c.name} names ${id} as its ${k}, a thing the game does not have`);
        else if (aside !== (readThingAside(e) === true)) fault("case", `${path}.gate.${k}`, `${c.name}'s ${k}, ${e.name}, ${aside ? "must stand aside" : "stands aside, and is a thing of the fight"}`);
      }
      if ((gate.fight === "whole") !== (c.leadsOn === undefined)) fault("case", `cases.${id}.leadsOn`, `${c.name} is ${gate.fight === "whole" ? "the last of the last fights, and leads on to another" : "not the last of the last fights, and leads on to none"}`);
    }
    // A4 r1 (the fixer): a step its room can meet, and only as a harder way to win it or a choice of two (LN325).
    const step = data.step;
    if (step !== undefined) {
      const j = step.judge;
      if (c.tier === "boss") fault("case", `${path}.step`, `${c.name} is a boss's room, which pays no step: a boss's win ends the act or the run`);
      if ((j.judge === "first" || j.judge === "last") && !room.includes(j.thing)) fault("case", `${path}.step`, `${c.name}'s step ${step.name} shuts ${j.thing} ${j.judge}, and no ${j.thing} is in its room`);
      if (j.judge === "first" && !room.some((e) => e !== j.thing)) fault("case", `${path}.step`, `${c.name}'s step ${step.name} shuts ${j.thing} first, and its room holds nothing else: it is no harder way to win`);
      if (j.judge === "last" && !room.some((e) => e !== j.thing)) fault("case", `${path}.step`, `${c.name}'s step ${step.name} shuts ${j.thing} last, and its room holds nothing else: it is no harder way to win`);
      if (j.judge === "one-cell" && (c.waves.length > 0 || data.queue === true || data.calls !== undefined)) fault("case", `${path}.step`, `${c.name}'s step ${step.name} asks for one door, and more come in once a door may have shut`);
      if (j.judge === "one-cell" && room.length < 2) fault("case", `${path}.step`, `${c.name}'s step ${step.name} asks for one door on one thing: it is no harder way to win`);
    }
    // The room's own moves (its Scene's; the Porter's at the front gate until the Doorman took his place, LN696): a word
    // the cage has built, and the door to a queue.
    for (const action of c.scene.pattern?.actions ?? []) {
      const at = `cases.${id}.scene.pattern.${action.id}`;
      for (const op of allOps(action.effect)) {
        if (op.op !== "mech" || op.id !== CAGE) continue;
        if (!BUILT_ENEMY_EVS.includes(op.ev as CageEnemyEv)) fault("case", at, `${c.name}'s ${action.name} says ${op.ev} to the cage, which hears ${BUILT_ENEMY_EVS.join(", ")}`);
        else if (!isCount(op.n as Json)) fault("case", at, `${c.name}'s ${action.name} says ${op.ev} with something other than a whole number`);
        else if (op.ev === "open" && ((op.n as number) < 1 || (op.n as number) > OPEN_MOST)) fault("case", at, `${c.name}'s ${action.name} opens the gate while fewer than ${op.n as number} are on the board: 1 to ${OPEN_MOST}`);
        else if (op.ev === "open" && data.queue !== true) fault("case", at, `${c.name}'s ${action.name} opens a door, and no queue waits behind it (mech.${CAGE}.queue)`);
        else if (op.ev === "forget") fault("case", at, `${c.name}'s ${action.name} forgets, which only a thing on the board can (its own Fright)`);
      }
    }
  }

  // ---- cards ----
  for (const [id, def] of Object.entries(cards)) {
    if (def.type === "junk") continue;
    const path = `cards.${id}`;
    const data = readCard(def.mech?.[CAGE]);
    if (typeof data === "string") fault("card", `${path}.mech.${CAGE}`, `${def.name}'s cage data ${data}`);
    let hasPower = false;
    for (const tier of ["base", "upgraded"] as const) {
      const face = def[tier];
      const at = `${path}.${tier}`;
      const ops = allOps(face.effect);
      const cage = cageOps(ops);
      const exhausts = face.keywords.includes("exhaust");
      for (const op of ops) {
        if (op.op === "damage" || op.op === "attack" || (op.op as string) === "loseHp") fault("card", at, `${def.name} lowers a thing's health by a core ${op.op}: a thing's nerve falls only as Fright, through the cage`);
        if (bleedsThing(op, true)) fault("status", at, `${def.name} puts ${overTime.get((op as { status: string }).status)} on a thing, a status that lowers health: a thing's nerve falls only as Fright, through the cage`);
      }
      for (const o of cage) {
        if (!CAGE_CARD_EVS.includes(o.ev as CageCardEv)) fault("card", at, `${def.name} says ${o.ev} to the cage, a word it does not know`);
        if (!Number.isInteger(o.n) || o.n < 0) fault("card", at, `${def.name} says ${o.ev} to the cage with something other than a whole number of 0 or more: the cage's cards read no core count`);
      }
      // Aimed (13.1): an aimed word on an aimed card, which leads with `aimed`.
      const aimedWords = cage.filter((o) => AIMED_EVS.includes(o.ev as CageCardEv));
      const first = face.effect[0];
      const leads = first !== undefined && first.op === "mech" && first.id === CAGE && first.ev === "aimed" && first.target?.sel === "chosen";
      if (aimedWords.length > 0 && !leads) fault("card", at, `${def.name} is aimed at a thing (${aimedWords.map((o) => o.ev).join(", ")}) and does not lead with aimed`);
      for (const o of aimedWords) if (!o.aimed) fault("card", at, `${def.name}'s ${o.ev} has no target: a card without a target carries no ${o.ev}`);
      // 13.5, G2: a word the cage picks its own thing for is never aimed.
      for (const o of cage) if (PICKED.includes(o.ev) && (o.aimed || leads)) fault("card", at, `${def.name} names a thing for ${o.ev}, whose thing the cage picks by a rule: the thing it is aimed at would not be the one it is for (13.5)`);
      // The Loud number: one, last, the data's.
      const louds = cage.filter((o) => o.ev === "loud");
      const last = face.effect[face.effect.length - 1];
      if (louds.length !== 1) fault("card", at, `${def.name} has ${louds.length} Loud numbers: every card ends with one`);
      else if (last === undefined || last.op !== "mech" || last.id !== CAGE || last.ev !== "loud") fault("card", at, `${def.name}'s Loud number is not its last operation`);
      else if (typeof data !== "string" && data.loud[tier] !== louds[0]!.n) fault("card", at, `${def.name}'s data says Loud ${data.loud[tier]} and its ${tier} face is Loud ${louds[0]!.n}`);
      // Used up: a power, a card that takes a thing's move, a dare.
      const power = cage.find((o) => POWER_EVS.includes(o.ev as CageCardEv));
      if (power !== undefined) hasPower = true;
      if (power !== undefined && !exhausts) fault("card", at, `${def.name} lays the power ${power.ev} and is not used up`);
      if (power !== undefined && typeof data !== "string" && data.power !== true) fault("card", at, `${def.name} lays the power ${power.ev} and its data does not say power`);
      const takes = cage.find((o) => TAKES_MOVE.includes(o.ev)) ?? (ops.some((o) => o.op === "changeIntent") ? { ev: "changeIntent" } : undefined);
      if (takes !== undefined && !exhausts) fault("card", at, `${def.name} takes a thing's move (${takes.ev}) and is not used up: a deck takes as many moves as it holds such cards (section 9)`);
      const dares = ops.some((o) => o.op === "mech" && o.id === DARE) || cage.some((o) => o.ev === "dared");
      if (dares && !exhausts) fault("card", at, `${def.name} takes a dare and is not used up (section 6)`);
    }
    if (typeof data !== "string" && data.power === true && !hasPower) fault("card", `${path}.mech.${CAGE}`, `${def.name}'s data says power and no face lays one`);
  }
  for (const k of KEPT) {
    const def = cards[kindId(k)];
    if (def === undefined) fault("card", `cards.${kindId(k)}`, `the starter's kept card ${k} is not in the game: every deck builds a cage, calms it and frightens the room with it (2.2)`);
    else if ((def as { readonly kept?: true }).kept !== true) fault("card", `cards.${kindId(k)}.kept`, `${def.name} is not kept: the Shop never takes its last copy out (2.2, promise 14)`);
  }

  // ---- statuses: none counts turns (promise 25); the cage's four are stated ----
  const oneMove = (d: StatusDef): boolean => d.id === STARSTRUCK && d.behaviour === "dealsLess" && d.ticks === "sideEnd" && d.sparesFresh !== true;
  for (const d of table) {
    if (d.ticks !== "never" && !oneMove(d)) fault("status", `statuses.${d.id}`, `${d.name} ticks (${d.ticks}${d.sparesFresh === true ? ", sparing a fresh one" : ""}): no status lasts a number of turns, but Starstruck's one move (promise 25)`);
  }
  const want: readonly [string, string, StatusDef["behaviour"]][] = [[CORNERED, "Cornered", "hitBonus"], [STARSTRUCK, "Starstruck", "dealsLess"], [COUNTED, "the count", "hitBonus"], [BAG, "the bag", "hitBonus"]];
  for (const [id, name, behaviour] of want) {
    const d = table.find((x) => x.id === id);
    if (d === undefined) fault("status", `statuses.${id}`, `the game's table states no ${name}, which the cage writes`);
    else if (d.behaviour !== behaviour) fault("status", `statuses.${id}`, `${name} is ${d.behaviour}, where the cage writes it as ${behaviour}`);
  }
  return out;
}
