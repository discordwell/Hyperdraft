// The course's data on content, parsed at the boundary (docs/yard/delve/mechanic/synthesis.md 6.1; types.ts): a card's
// `mech.course`, a case's and an enemy's. What parses is what the authoring types allow: no word that points left, no
// spike with a top, a condition, no ring or a use-up, no block that asks for a kind of card (LN3). What does not parse
// is a fault of `course.check`, and the module reads only what parsed. Also here: the rules the Work reads (`WorkRules`)
// and the row's view of the fight (`RowView`), both built from the encounter. Owned by the T4 unit "course".

import type { CardDef, CardId, CardUid, EncSim, EnemyId, EnemyState, EnemyUid, Game, Json, MechFault } from "../../../../packages/core/src/index.ts";
import { faceOf as cardFaceOf, starterTier, statusTableOf, wordsOf } from "../../../../packages/core/src/index.ts";
import type { CourseCardData, CourseCaseData, CourseFoeData, CourseState, CourseTuning, HandCard, HitFlag, Laid, LaidCard, Place, RowView, Tier, TodayOp, WorkRules } from "../types.ts";
import { COUNTS, COURSE, DELVE_ARCHETYPES, EDGES, FEED_KINDS, PLACES, STATUS_WORDS } from "../types.ts";
import { inBossRoom } from "../noise/index.ts";
import { shutBy } from "./foes/index.ts";
import { edgesApart, firesRule, harmless, harmsNone, oneCard, passedDown, passesDown } from "./deals.ts";
import { keptData } from "./keepsakes.ts";
import { is, isSteps } from "./ops/family.ts";
import { poolFields } from "./ops/index.ts";
import { cardName, foeNow } from "./port.ts";
import type { RowWords, Span } from "./row.ts";
import { courseTuning } from "./tuning.ts";
import { faceOf, freeBlocks, standsAt } from "./work.ts";

/** The status the caves' dark gives an unlit night thing (2.11): the pack states it, with the behaviour `hitBonus`. */
export const RAVENOUS = "ravenous";

// ---- parsing ------------------------------------------------------------------------------------------------------

type Obj = { readonly [key: string]: Json };
const isObj = (v: Json | undefined): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: Json | undefined): v is number => typeof v === "number" && Number.isInteger(v);
const isNum = (v: Json | undefined): v is number => typeof v === "number" && Number.isFinite(v);

const KINDS = ["edge", "move", "stands", "spike"] as const;
/** What a card feeds by the field `feeds`; a light says it by its op. */
const FEEDS = ["cairn", "wall"] as const;
const WHO = ["front", "farthest", "every", "lit", "night", "arrived"] as const;
const WHERE = ["next", "right"] as const;
const one = <T extends string>(xs: readonly T[], v: Json | undefined): v is T => typeof v === "string" && (xs as readonly string[]).includes(v);

/**
 * The fields of each op the course fired before the pool besides `op`, each with its test. A pool op's are its
 * family's (ops/index.ts `poolFields`; A3 r1).
 */
const OP_FIELDS: Readonly<Record<TodayOp["op"], Readonly<Record<string, (v: Json | undefined) => boolean>>>> = {
  // A3 r1 S38: Crowbar's `overflow`; 2026-12-22: Hatchet's `refires`, Dazzle's `perStatus`.
  hit: { who: (v) => one(WHO, v), size: is.size, overflow: is.opt(is.count), refires: is.opt((v) => v === true), perStatus: is.opt((v) => isObj(v) && one(STATUS_WORDS, v["status"]) && is.size(v["per"]) && Object.keys(v).length === 2) },
  hitStanding: { who: (v) => one(WHO, v), size: is.size, count: (v) => one(FEED_KINDS, v), base: (v) => isInt(v) && v >= 0 },
  // A3 r1 S15b: any count, and `per` a number or a Size.
  hitPer: { who: (v) => one(WHO, v), count: (v) => one(COUNTS, v), per: (v) => isNum(v) || is.size(v), after: is.opt((v) => v === true), climbs: is.opt((v) => v === true), burns: is.opt((v) => v === true) },
  guard: { size: is.size },
  tier: { at: (v) => one(WHERE, v), n: is.whole },
  twice: { at: (v) => one(WHERE, v) },
  widen: { n: isInt },
  muffle: { at: (v) => one(WHERE, v) },
  topple: { who: (v) => one(WHO, v), again: is.whole },
  stone: { who: (v) => one(WHO, v), size: is.size },
  light: { n: is.opt((v) => is.whole(v) && !(isSteps(v) && (v as readonly number[]).includes(0))), fallen: (v) => v === undefined || v === true },
  edgeTier: { count: (v) => v === EDGES },
  foldMend: { who: (v) => one(WHO, v), count: (v) => one(FEED_KINDS, v), from: (v) => isInt(v) && v >= 1 },
  loose: { n: is.whole },
  oreHits: { who: (v) => one(WHO, v), per: isNum },
};

/** The words a field's name earns when it is not the rules': LN3's block, a top, a condition, a word that points left. */
function strayField(key: string, where: string): string {
  if (key === "blocks") return `${where} names blocks: no block asks for a kind of card (LN3)`;
  if (key === "top") return `${where} has a top: a spike grows with no top, and "gains a tier" has none`;
  if (key === "when") return `${where} has a condition: a spike fires at every Work with no further act`;
  return `${where} has a field the course does not know: ${key}`;
}

function strays(o: Obj, allowed: readonly string[], where: string, out: string[]): void {
  for (const k of Object.keys(o)) if (!allowed.includes(k)) out.push(strayField(k, where));
}

function parseOp(v: Json, where: string, out: string[]): void {
  if (!isObj(v) || typeof v["op"] !== "string") return void out.push(`${where} is not an op`);
  const name = v["op"];
  const fields = (OP_FIELDS as Readonly<Record<string, Readonly<Record<string, (v: Json | undefined) => boolean>>>>)[name] ?? poolFields(name);
  if (fields === undefined) return void out.push(`${where} is an op the course does not know: ${name}`);
  strays(v, ["op", ...Object.keys(fields)], `${where} (${name})`, out);
  for (const [k, ok] of Object.entries(fields)) {
    // A3 r1: a field that is a list of ops (Throw Ore's `then`) is parsed as ops.
    if (ok(v[k]) && k === "then" && Array.isArray(v[k])) (v[k] as Json[]).forEach((o, i) => parseOp(o, `${where}.then[${i}]`, out));
    if (ok(v[k])) continue;
    // A word that points left is the rule this check exists for (2.4): name it as such.
    if (k === "at" && typeof v[k] === "string") out.push(`${where} (${name}) reaches ${String(v[k])}: no card changes a card to its left; it reaches "next" or "right"`);
    else out.push(`${where} (${name}) has no proper ${k}`);
  }
}

/** A card's `mech.course` parsed, with every way it breaks the rules. */
export function parseCardData(v: Json | undefined, where = "mech.course"): { readonly data: CourseCardData | null; readonly problems: readonly string[] } {
  const out: string[] = [];
  if (!isObj(v)) return { data: null, problems: [`${where} is missing: a card the course lays says what it is on the course`] };
  strays(v, ["kind", "arch", "feeds", "beside", "digs", "usedUp", "ops", "wall", "spike", ...POOL_CARD_FIELDS], where, out);
  const kind = v["kind"];
  if (!one(KINDS, kind)) out.push(`${where}.kind is not one of ${KINDS.join(", ")}`);
  if (v["arch"] !== undefined && !one(DELVE_ARCHETYPES, v["arch"])) out.push(`${where}.arch is not one of ${DELVE_ARCHETYPES.join(", ")}`);
  if (v["digs"] !== undefined && !(isInt(v["digs"]) && v["digs"] >= 1)) out.push(`${where}.digs is not a whole number from 1`);
  if (v["usedUp"] !== undefined && v["usedUp"] !== true) out.push(`${where}.usedUp is true or absent`);
  const ops = v["ops"];
  if (!Array.isArray(ops)) out.push(`${where}.ops is not a list`);
  else ops.forEach((op, i) => parseOp(op, `${where}.ops[${i}]`, out));
  poolCardFields(v, kind, where, out);
  const built = kind === "stands" || kind === "spike";
  // Round 5's kinds and round 4 of T4's `beside` (types.ts): a road counts only a thing that stands, and only a thing
  // that is built can stand beside the course.
  if (v["feeds"] !== undefined && !one(FEEDS, v["feeds"])) out.push(`${where}.feeds is not one of ${FEEDS.join(", ")}`);
  else if (v["feeds"] !== undefined && kind !== "stands") out.push(`${where}.feeds is on a card that does not stand (${String(kind)}): a road counts what stands`);
  if (v["beside"] !== undefined && typeof v["beside"] !== "boolean") out.push(`${where}.beside is true, false or absent`);
  else if (v["beside"] === true && !built) out.push(`${where}.beside is on a card that is not built (${String(kind)})`);
  if (v["usedUp"] === true && kind === "spike") out.push(`${where}: a spike is never used up; it stands for the fight`);
  else if (v["usedUp"] === true && kind === "stands") out.push(`${where}: a built thing leaves its block only by Topple, never used up`);
  const wall = v["wall"];
  if (wall !== undefined) {
    if (!built) out.push(`${where}.wall is on a card that does not stand (${String(kind)})`);
    if (!isObj(wall) || !is.size(wall["health"]) || !is.size(wall["mend"])) out.push(`${where}.wall has no proper health and mend`);
    else {
      strays(wall, ["health", "mend", "fall", "bites", "turns", "guards", "byWall", "healthPer"], `${where}.wall`, out);
      wallFields(wall, `${where}.wall`, out);
    }
  }
  const spike = v["spike"];
  if (spike !== undefined && kind !== "spike") out.push(`${where}.spike is on a card that is not a spike (${String(kind)})`);
  if (kind === "spike") {
    if (!isObj(spike)) out.push(`${where}: a spike with no ring: every spike carries its bill`);
    else {
      strays(spike, ["grows", "ring"], `${where}.spike`, out);
      // Round 5: a spike grows (Light the Room, Struck Lode) or counts (Ring Wall, Temper), never both, never neither.
      // A3 r1: an op that reads any count but its own number counts (Light the Room's `tierPer` by the lights set).
      const counts = Array.isArray(ops) && ops.some((o) => isObj(o) && (o["op"] === "foldMend" || o["op"] === "edgeTier" || (typeof o["count"] === "string" && o["count"] !== "own")));
      if (!(isInt(spike["grows"]) && spike["grows"] >= 0)) out.push(`${where}.spike.grows is not a whole number from 0`);
      else if (spike["grows"] > 0 && counts) out.push(`${where}: a spike that grows and counts: it reads a count or adds to its number at every Work, not both`);
      else if (spike["grows"] === 0 && !counts) out.push(`${where}: a spike that neither grows nor counts: it adds to its number at every Work or reads a count`);
      if (!one(["ring", "ore"] as const, spike["ring"])) out.push(`${where}: a spike with no ring: every spike carries its bill`);
    }
  }
  return out.length === 0 ? { data: v as unknown as CourseCardData, problems: [] } : { data: null, problems: out };
}

/** The pool's card fields (A3 r1, types.ts `CourseCardData`), which `parseCardData` allows beside the course's own. */
const POOL_CARD_FIELDS = ["feedsAs", "onBuild", "deep", "onFace", "forgeStep", "edgesAs", "comesBack", "on", "takes", "unlaid", "firstHand", "body"] as const;

/** The pool's card fields parsed (A3 r1; each read by the family its type names). */
function poolCardFields(v: Obj, kind: Json | undefined, where: string, out: string[]): void {
  const feedsAs = v["feedsAs"];
  if (feedsAs !== undefined && !(isInt(feedsAs) && feedsAs >= 2) && !isSteps(feedsAs)) out.push(`${where}.feedsAs is a whole number from 2, its steps, or absent`);
  else if (feedsAs !== undefined && v["feeds"] === undefined) out.push(`${where}.feedsAs is on a card that feeds no kind`);
  for (const k of ["onBuild", "onFace"] as const) {
    const list = v[k];
    if (list === undefined) continue;
    if (!Array.isArray(list)) out.push(`${where}.${k} is not a list`);
    else list.forEach((op, i) => parseOp(op, `${where}.${k}[${i}]`, out));
  }
  if (v["onBuild"] !== undefined && kind !== "stands" && kind !== "spike") out.push(`${where}.onBuild is on a card that is not built (${String(kind)})`);
  if (v["onFace"] !== undefined && v["digs"] === undefined) out.push(`${where}.onFace is on a card that does not dig`);
  if (v["deep"] !== undefined && (v["deep"] !== true || v["digs"] === undefined)) out.push(`${where}.deep is true on a card that digs, or absent`);
  if (v["on"] !== undefined && ((v["on"] !== "standing" && v["on"] !== "cairn") || kind !== "move")) out.push(`${where}.on is "standing" or "cairn" on a move, or absent`);
  if (v["takes"] !== undefined && ((v["takes"] !== "card" && v["takes"] !== "tool") || kind !== "stands")) out.push(`${where}.takes is "card" or "tool" on a thing that stands, or absent`);
  if (v["unlaid"] !== undefined && (v["unlaid"] !== true || kind !== "move")) out.push(`${where}.unlaid is true on a move, or absent`);
  if (v["firstHand"] !== undefined && (v["firstHand"] !== true || kind !== "move")) out.push(`${where}.firstHand is true on a move, or absent`);
  const step = v["forgeStep"];
  if (step !== undefined && !(isInt(step) && step >= 2)) out.push(`${where}.forgeStep is a whole number from 2, or absent`);
  const edgesAs = v["edgesAs"];
  if (edgesAs !== undefined && (kind !== "edge" || !(isInt(edgesAs) && edgesAs >= 2))) out.push(`${where}.edgesAs is a whole number from 2 on an edge, or absent`);
  if (v["body"] !== undefined && (typeof v["body"] !== "string" || kind !== "stands" || v["wall"] === undefined)) out.push(`${where}.body is a foe's id on a wall that stands, or absent`);
  if (v["comesBack"] !== undefined && (v["comesBack"] !== true || kind === "stands" || kind === "spike" || v["usedUp"] === true)) out.push(`${where}.comesBack is true on a card that leaves its block and is not used up, or absent`);
}

/** S16's wall fields parsed (A3 r1, types.ts `WallData`). */
function wallFields(wall: Obj, where: string, out: string[]): void {
  if (wall["fall"] !== undefined && !one(["leaves", "flat"] as const, wall["fall"])) out.push(`${where}.fall is "leaves", "flat" or absent`);
  const bites = wall["bites"];
  if (bites !== undefined && !(isObj(bites) && one(STATUS_WORDS, bites["status"]) && is.size(bites["stacks"]) && Object.keys(bites).every((k) => k === "status" || k === "stacks"))) out.push(`${where}.bites has no proper status and stacks`);
  for (const f of ["turns", "guards", "byWall"]) if (wall[f] !== undefined && wall[f] !== true) out.push(`${where}.${f} is true or absent`);
  const per = wall["healthPer"];
  if (per !== undefined && !(isObj(per) && one(COUNTS, per["count"]) && is.size(per["per"]) && Object.keys(per).every((k) => k === "count" || k === "per"))) out.push(`${where}.healthPer has no proper count and per`);
}

/** A case's `mech.course` parsed. */
export function parseCaseData(v: Json | undefined, where = "mech.course"): { readonly data: CourseCaseData | null; readonly problems: readonly string[] } {
  const out: string[] = [];
  if (!isObj(v)) return { data: null, problems: [`${where} is missing: a fight names its place`] };
  strays(v, ["place", "seam", "litWhen", "over", "noHole", "asks"], where, out);
  if (!one(PLACES, v["place"])) out.push(`${where}.place is not one of ${PLACES.join(", ")}`);
  const seam = v["seam"];
  if (seam !== undefined) {
    if (!isObj(seam) || !(isInt(seam["metal"]) && seam["metal"] >= 0) || !(isInt(seam["ore"]) && seam["ore"] >= 0)) out.push(`${where}.seam has no proper metal (a tier) and ore (a count)`);
    else strays(seam, ["metal", "ore"], `${where}.seam`, out);
  }
  if (v["litWhen"] !== undefined && typeof v["litWhen"] !== "string") out.push(`${where}.litWhen is not a flag`);
  if (v["over"] !== undefined && v["over"] !== "last") out.push(`${where}.over is not "last"`);
  if (v["noHole"] !== undefined && v["noHole"] !== true) out.push(`${where}.noHole is not true`);
  const asks = v["asks"];
  if (asks !== undefined && !(isObj(asks) && Object.values(asks).every((k) => typeof k === "string"))) out.push(`${where}.asks does not name a question for each kind of foe`);
  return out.length === 0 ? { data: v as unknown as CourseCaseData, problems: [] } : { data: null, problems: out };
}

/** An enemy's `mech.course` parsed. */
export function parseFoeData(v: Json | undefined, where = "mech.course"): { readonly data: CourseFoeData | null; readonly problems: readonly string[] } {
  const out: string[] = [];
  if (!isObj(v)) return { data: null, problems: [`${where} is missing: a foe says whether it is a night thing`] };
  strays(v, ["night", "snaps"], where, out);
  if (typeof v["night"] !== "boolean") out.push(`${where}.night is not true or false`);
  if (v["snaps"] !== undefined && !(isInt(v["snaps"]) && v["snaps"] >= 1)) out.push(`${where}.snaps is not a whole number from 1`);
  return out.length === 0 ? { data: v as unknown as CourseFoeData, problems: [] } : { data: null, problems: out };
}

/** The word on a snap's hit (port.ts `snap`): the course's own, never an attack's word in content. */
export const SNAP = "snap";

/** What a foe snaps back for when struck in the open (its `mech.course.snaps`); 0 for a foe that does not. */
export function snapsOf(game: Game, enemy: EnemyId): number {
  return parseFoeData(mechOf(game.content.enemies[enemy])).data?.snaps ?? 0;
}

const HIT_WORDS: ReadonlySet<string> = new Set<HitFlag>(["batter", "reach", "stretch"]);

// ---- reading the content ------------------------------------------------------------------------------------------

const mechOf = (def: { readonly mech?: Readonly<Record<string, Json>> } | undefined): Json | undefined => def?.mech?.[COURSE];

/** Parsed card data by card id, worked out once a content's cards. */
const cardCache = new WeakMap<object, Map<string, CourseCardData | null>>();
/** The same as a deal has it (deals.ts), kept apart: under Pass It Down a card's words reach the other way about, and under Stop Hitting Yourself it has no hit. */
const passedCache = new WeakMap<object, Map<string, CourseCardData | null>>();
const harmlessCache = new WeakMap<object, Map<string, CourseCardData | null>>();

/** A card's course data as this game plays it, or null for one the course does not lay (junk, or data that does not parse). */
export function cardData(game: Game, card: CardId | string): CourseCardData | null {
  const passed = passesDown(game);
  const none = harmsNone(game);
  const cache = passed ? passedCache : none ? harmlessCache : cardCache;
  let m = cache.get(game.content.cards);
  if (m === undefined) cache.set(game.content.cards, (m = new Map()));
  let d = m.get(card);
  if (d === undefined) {
    const def = game.content.cards[card as CardId];
    d = def === undefined || def.type === "junk" ? null : parseCardData(mechOf(def)).data;
    if (passed && d !== null) d = passedDown(d);
    if (none && d !== null) d = harmless(d);
    m.set(card, d);
  }
  return d;
}

/** A case's course data, or null. */
export function caseData(game: Game, id: string): CourseCaseData | null {
  return parseCaseData(mechOf(game.content.cases[id as keyof Game["content"]["cases"]])).data;
}

/** Whether a foe is a night thing (2.11): its `mech.course.night`. */
export function isNight(game: Game, enemy: EnemyId): boolean {
  return parseFoeData(mechOf(game.content.enemies[enemy])).data?.night ?? false;
}

/** The place a case is fought in: its data's, or its act's for a case with none (a fault `check` names). */
export function placeOf(game: Game, caseId: string, act: number): Place {
  return caseData(game, caseId)?.place ?? PLACES[Math.min(3, Math.max(1, act)) - 1]!;
}

/** The course data of a card the course lays or that stands (the row has passed `problem`); throws for any other. */
export function dataFn(game: Game): (card: string) => CourseCardData {
  return (card) => {
    const d = cardData(game, card);
    if (d === null) throw new Error(`course: ${card} has no course data, so it is never laid`);
    return d;
  };
}

/** `dataFn` as the keepsakes the run holds change it (keepsakes.ts `keptData`): what stands counts by this outside a Work too. */
export function heldData(es: EncSim): (card: string) => CourseCardData {
  const data = dataFn(es.game);
  return (card) => keptData(es.run.relics, data(card), card);
}

/** A card's own metal in this fight: its tier in the deck, and the tiers higher it came back (Rebuild; `CourseState.raised`). */
export const metalOf = (es: EncSim, uid: CardUid): Tier => (es.run.deck[uid]?.tier ?? 0) + (courseOf(es).raised?.[String(uid)] ?? 0);

/** What the Work reads besides the state and the row (types.ts WorkRules). */
export function workRules(game: Game, place: Place): WorkRules {
  return { place, t: courseTuning(game), data: dataFn(game), starterTier: starterTier(game), ...firesRule(game), ...(harmsNone(game) ? { noHits: true as const } : {}) };
}

/** The course's state in the fight on screen. */
export function courseOf(es: EncSim): CourseState {
  const s = es.enc.mech?.[COURSE];
  if (s === undefined) throw new Error("course: the fight has no course state");
  return s as unknown as CourseState;
}

// ---- the row's view of the fight -----------------------------------------------------------------------------------

/** A width as a card's kind keeps it: a spike the tuning's `spikeWidth` at least (Light the Room's own is more, 2026-12-23). */
const widthAs = (cost: number, data: CourseCardData | null, t: CourseTuning): number => (data?.kind === "spike" ? Math.max(cost, t.spikeWidth) : cost);

/** A card's width on the course: its face's cost (section 11), as its kind keeps it. */
export function widthOf(es: EncSim, uid: CardUid, data: CourseCardData, t: CourseTuning): number {
  return widthAs(cardFaceOf(es.game, es.run, uid)?.cost ?? 1, data, t);
}

/** A card's width as its words say it: the same rule as `widthOf`, read from its definition (both faces cost the same). */
export function cardWidth(def: CardDef, data: CourseCardData | null, t: CourseTuning): number {
  return def.type === "junk" ? 1 : widthAs(def.base.cost, data, t);
}

/** The hand as the row sees it: the cards with course data, less the ones never laid (Elbow Grease) and those the tuning's `dead` names. */
export function handOf(es: EncSim, t: CourseTuning): HandCard[] {
  const out: HandCard[] = [];
  for (const h of es.enc.piles.hand) {
    const inst = es.run.deck[h.uid];
    if (inst === undefined || t.dead.includes(inst.card)) continue;
    const data = cardData(es.game, inst.card);
    if (data === null || data.unlaid === true) continue;
    out.push({ uid: h.uid, card: inst.card, width: widthOf(es, h.uid, data, t), tier: metalOf(es, h.uid), kind: data.kind, digs: data.digs ?? 0, ...(data.on === undefined ? {} : { on: data.on }), ...(data.ops.some((op) => op.op === "burnBlock") ? { burns: true as const } : {}), ...(data.ops.some((op) => op.op === "drop") ? { drops: true as const } : {}) });
  }
  return out;
}

/** What the row's rules read (row.ts): the blocks now, the face, and the hand. */
export function rowView(es: EncSim, c: CourseState): RowView {
  const r = workRules(es.game, c.place);
  return { len: c.len, free: freeBlocks(c, es.enc.turn, r), stands: standsAt(c, r.data), face: faceOf(c), hand: handOf(es, r.t), ...(edgesApart(es.game) ? { edgesApart: true as const } : {}), ...(oneCard(es.game) ? { one: true as const } : {}), ...(inBossRoom(es) ? { bottom: true as const } : {}) };
}

/** The places a card fits, as a person says them: "block 1, 3 or 4"; "blocks 2 and 3 or blocks 3 and 4". */
export function fitWords(fits: readonly Span[]): string {
  const or = (xs: readonly string[]): string => (xs.length === 1 ? xs[0]! : `${xs.slice(0, -1).join(", ")} or ${xs.at(-1)}`);
  if (fits.every((f) => f.from === f.to)) return `block ${or(fits.map((f) => String(f.from + 1)))}`;
  return or(fits.map((f) => (f.to - f.from === 1 ? `blocks ${f.from + 1} and ${f.to + 1}` : `blocks ${f.from + 1} to ${f.to + 1}`)));
}

/**
 * The names a refused row is said in (row.ts `RowWords`): a card in the hand by its name, any other by its name and
 * number; a card in the hand the course never lays with why (Hard's Rubble, as the game's words say it); and what keeps
 * a block from a card, the thing that stands there or the frost (T5 r4 looker-screen S25, S26; looker-rules R3).
 */
export function rowWords(es: EncSim, c: CourseState): RowWords {
  const t = courseTuning(es.game);
  const held = (uid: number) => es.enc.piles.hand.some((h) => h.uid === uid);
  return {
    name: (uid) => (held(uid) || es.run.deck[uid as CardUid] === undefined ? cardName(es, uid) : `${cardName(es, uid)} #${uid}`),
    never: (uid) => {
      const id = es.run.deck[uid as CardUid]?.card;
      if (id === undefined || !held(uid)) return null;
      const def = es.game.content.cards[id];
      if (cardData(es.game, id)?.unlaid === true) return "you never lay it. It works from your hand";
      if (def?.type === "junk") return wordsOf(es.game).junkRefused ?? `${cardName(es, uid)} is never laid`;
      return t.dead.includes(id) || cardData(es.game, id) === null ? `${cardName(es, uid)} is never laid` : null;
    },
    // T5 r8 F7 (player-model-a, player-first-timer-a: "Light the Room stands on block 5" with a block free): a thing that
    // stands is laid over only on a full course (rule course.full, promise 26), so a refusal while blocks are free names
    // them. T5 r10 looker-screen S2: one sentence, the two halves joined by "so". Ask T7-refusal-fit (T7 r9 looker-rules
    // 7: in the Ice Cave a Mattock was sent to the one free block, the very lay refused): it names only the places the
    // card fits beside the rest of the row (row.ts `fitsBeside`), or says it fits nowhere now.
    holds: (b, uid, fits) => {
      const on = cardData(es.game, es.run.deck[uid as CardUid]?.card ?? "")?.on;
      const s = c.built.find((x) => x.at >= 0 && x.at <= b && b < x.at + x.width);
      if (on !== undefined) {
        const it = on === "cairn" ? "no Cairn" : "nothing", there = s === undefined || shutBy(c, b) !== null ? null : cardData(es.game, s.card);
        if (s !== undefined && on === "cairn" && there?.wall !== undefined && there.feeds === "cairn") return `${cardName(es, s.uid)} is a wall, and a wall keeps its block`;
        return fits.length === 0 ? `${it} stands on your row` : `${it} stands on block ${b + 1}, so lay ${cardName(es, uid)} on ${fitWords(fits)}`;
      }
      const by = shutBy(c, b);
      if (by !== null) return `${foeNow(es, by)} holds block ${b + 1}`;
      if (s === undefined) return `block ${b + 1} is frozen`;
      const there = `${cardName(es, s.uid)} is on block ${b + 1}`;
      return fits.length === 0 ? `${there}, so ${cardName(es, uid)} fits on no block now` : `${there}, so lay ${cardName(es, uid)} on ${fitWords(fits)}`;
    },
  };
}

/** The row's cards as the Work fires them. The row has passed `problem`, so each is a hand card with course data. */
export function laidCards(es: EncSim, row: readonly Laid[], t: CourseTuning): LaidCard[] {
  return row.map((l) => {
    const inst = es.run.deck[l.uid as CardUid];
    const data = inst === undefined ? null : cardData(es.game, inst.card);
    if (inst === undefined || data === null) throw new Error(`course: card ${l.uid} cannot be laid`);
    return { uid: l.uid, at: l.at, card: inst.card, width: widthOf(es, inst.uid, data, t), tier: metalOf(es, inst.uid), data };
  });
}

/** The front foe: the first that stands in the line (2.8), or null for an empty line. One that hangs over a block stands in none (2026-12-22, types.ts `FoeState.hangs`). */
export const frontOf = (es: EncSim): EnemyUid | null => firstInLine(es, () => true);

/** The first foe in the line that answers `of`. */
export function firstInLine(es: EncSim, of: (e: EnemyState) => boolean): EnemyUid | null {
  const foes = (es.enc.mech?.[COURSE] as unknown as CourseState | undefined)?.foes;
  return es.enc.enemies.find((e) => foes?.[e.uid]?.hangs !== true && of(e))?.uid ?? null;
}

/**
 * Whether a foe stands in the light of Wren's lamp on the meadow: the front foe does, and the one that a foe just in has
 * stepped in front of stays in it for that turn. Regression (2026-12-22): who sleeps by the seam steps in front as the
 * Work that woke it ends, so the foe whose blow Wren had read and laid Guard against struck past it, out of the dark.
 */
export const inLamplight = (es: EncSim, foe: EnemyUid): boolean => foe === frontOf(es) || foe === firstInLine(es, (e) => !e.justIn);

// ---- the check ----------------------------------------------------------------------------------------------------

const fault = (code: string, path: string, message: string): MechFault => ({ code, path, message });

/** Every way the game's content and tuning break the course's rules (6.1's `check`). */
export function courseFaults(game: Game): MechFault[] {
  const out: MechFault[] = [];
  const t = courseTuning(game);
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk") continue;
    const path = `cards.${def.id}.mech.course`;
    const p = parseCardData(mechOf(def), path);
    for (const m of p.problems) out.push(fault("card", path, m));
    if (def.base.cost !== def.upgraded.cost) out.push(fault("width", `cards.${def.id}`, `${def.name}'s width (its cost) is ${def.base.cost} on one face and ${def.upgraded.cost} on the other: width is the card's only cost and does not change with its tier`));
    if (def.base.cost < 1) out.push(fault("width", `cards.${def.id}`, `${def.name} is ${def.base.cost} wide: every card takes a block`));
    // A3 r1 cap 1 (bold B8): with no top (`cap` 0) a card is held to the longest course a fight starts on, which props widen.
    const widest = t.cap > 0 ? t.cap : Math.max(...t.lengths);
    if (def.base.cost > widest) out.push(fault("width", `cards.${def.id}`, `${def.name} is ${def.base.cost} wide, wider than any course ${t.cap > 0 ? `(the cap is ${t.cap})` : `starts (the longest is ${widest})`}`));
  }
  for (const def of Object.values(game.content.cases)) {
    const path = `cases.${def.id}.mech.course`;
    const p = parseCaseData(mechOf(def), path);
    for (const m of p.problems) out.push(fault("case", path, m));
    const lit = p.data?.litWhen;
    if (lit !== undefined && game.content.flags[lit as keyof Game["content"]["flags"]] === undefined) out.push(fault("case", `${path}.litWhen`, `the flag ${lit} that lights the fight is not one the content states`));
  }
  for (const def of Object.values(game.content.enemies)) {
    const path = `enemies.${def.id}.mech.course`;
    for (const m of parseFoeData(mechOf(def), path).problems) out.push(fault("foe", path, m));
    def.pattern.actions.forEach((a, i) => {
      for (const on of ["effect", "hardEffect"] as const)
        (a[on] ?? []).forEach((op, j) => {
          if (op.op !== "attack") return;
          for (const f of op.flags ?? []) if (!HIT_WORDS.has(f)) out.push(fault("foe", `enemies.${def.id}.pattern.actions[${i}].${on}[${j}].flags`, `${def.name}'s hit word ${f} is not one the course reads (batter, reach, stretch)`));
        });
    });
  }
  out.push(...tuningFaults(game, t));
  return out;
}

/** The tuning's own faults: lists of the right length, numbers in range, words from the switch's set. */
function tuningFaults(game: Game, t: CourseTuning): MechFault[] {
  const out: MechFault[] = [];
  const at = (k: string, m: string) => out.push(fault("tuning", `content.tuning.mech.course.${k}`, m));
  const list = (k: keyof CourseTuning, n: number) => {
    const v = t[k];
    if (!Array.isArray(v) || v.length !== n || !v.every((x) => typeof x === "number" && Number.isFinite(x))) at(k, `${k} is not a list of ${n} numbers`);
  };
  list("magnitude", 5);
  list("dig", 5);
  // Promise 4: a gained tier stacks, so a second is worth at least the first from every tier (stack.second-use): each step
  // of a ladder, the steps past its top among them, is no smaller than the step before it.
  for (const [k, past] of [["magnitude", "magnitudePast"], ["dig", "digPast"]] as const) {
    const v = t[k];
    if (!Array.isArray(v)) continue;
    const steps = [...v.slice(1).map((x, i) => x - v[i]!), t[past]];
    if (steps.some((d, i) => i > 0 && d < steps[i - 1]!)) at(past, `a step of ${k} is smaller than the step before it (${steps.join(", ")}): a second gained tier would add less than the first`);
  }
  list("lengths", 3);
  list("seamMetal", 3);
  list("seamOre", 3);
  list("forgeOre", 3);
  list("plainOre", 3);
  list("digOnOre", 3);
  if (Array.isArray(t.digOnOre) && t.digOnOre.some((n) => !Number.isInteger(n) || n < 0)) at("digOnOre", "digOnOre is whole ore, 0 or more, for each place");
  list("digOnHealth", 3);
  if (Array.isArray(t.digOnHealth) && t.digOnHealth.some((n) => !Number.isInteger(n) || n < 0)) at("digOnHealth", "digOnHealth is whole health, 0 or more, for each place: what a dig on adds for each noise of that fight");
  if (!Number.isInteger(t.digOnMost) || t.digOnMost < 0) at("digOnMost", "digOnMost is a whole number, 0 or more: how many times she may dig on after a fight");
  if (Array.isArray(t.plainOre) && t.plainOre.some((n) => !Number.isInteger(n) || n < 0)) at("plainOre", "plainOre is whole ore, 0 or more, for each place");
  // A3 r1 cap 1 (bold B8): `cap` 0 is no top.
  if (!(Number.isInteger(t.cap) && t.cap >= 0)) at("cap", "cap is 0 (no top) or the most blocks a course holds");
  if (t.lengths.some((n) => n < 1 || (t.cap > 0 && n > t.cap))) at("lengths", t.cap > 0 ? `a course is from 1 block to the cap (${t.cap})` : "a course is 1 block or more");
  if (!["over", "fixed"].includes(t.draw)) at("draw", `draw is "over" or "fixed"`);
  if (!["keeps", "leaves", "open"].includes(t.wallFlat)) at("wallFlat", `wallFlat is "keeps", "leaves" or "open"`);
  if (!["by-ore", "whole"].includes(t.seamPays)) at("seamPays", `seamPays is "by-ore" or "whole"`);
  if (!["unread", "none"].includes(t.fellDark)) at("fellDark", `fellDark is "unread" or "none"`);
  if (!(t.firstHand >= 0)) at("firstHand", "firstHand is 0 or more");
  if (!(t.spikeWidth >= 1)) at("spikeWidth", "a spike keeps a block or more");
  if (!(t.batter >= 1)) at("batter", "batter is 1 or more");
  list("behindFrom", 3);
  if (Array.isArray(t.behindFrom) && t.behindFrom.some((n) => !Number.isInteger(n) || n < 0)) at("behindFrom", "behindFrom is a turn for each act, or 0 for never");
  list("behindPart", 3);
  if (Array.isArray(t.behindPart) && t.behindPart.some((n) => !(n >= 0 && n <= 1))) at("behindPart", "behindPart is the part of a blow that comes from behind, from 0 to 1, for each act");
  if (!(Number.isInteger(t.wallOffers) && t.wallOffers >= 1)) at("wallOffers", "wallOffers is a whole number, 1 or more: 1 draws a wall as any other card of its rarity");
  // The roads' switches (forks mason-blow and temper-step; types.ts CourseTuning).
  if (!["rising", "square"].includes(t.foldShape)) at("foldShape", `foldShape is "rising" or "square"`);
  if (!(t.toppleFold >= 0)) at("toppleFold", "toppleFold is 0 or more");
  if (!(Array.isArray(t.temperPer) ? t.temperPer : [t.temperPer]).every((n) => n > 0)) at("temperPer", "temperPer is more than 0 at every metal: Temper has no top, and a step of nothing is no Temper");
  if (typeof t.temperRings !== "boolean") at("temperRings", "temperRings is true or false");
  if (!["every", "raised", "place"].includes(t.temperBar)) at("temperBar", `temperBar is "every", "raised" or "place"`);
  if (!["rising", "flat", "same"].includes(t.temperShape)) at("temperShape", `temperShape is "rising", "flat" or "same"`);
  if (!(Array.isArray(t.temperGrows) ? t.temperGrows : [t.temperGrows]).every((n) => Number.isInteger(n) && n >= 0)) at("temperGrows", "temperGrows is a whole number of tiers, 0 or more, at every metal");
  if (!["fewer", "waits", "whole"].includes(t.temperSet)) at("temperSet", `temperSet is "fewer", "waits" or "whole"`);
  // A3 r1's switches (types.ts CourseTuning).
  if (!["add", "largest"].includes(t.temperCopies)) at("temperCopies", `temperCopies is "add" or "largest"`);
  if (!["add", "largest"].includes(t.foldCopies)) at("foldCopies", `foldCopies is "add" or "largest"`);
  if (!(Number.isInteger(t.drawPerFound) && t.drawPerFound >= 0)) at("drawPerFound", "drawPerFound is a whole number, 0 or more");
  if (!(Number.isInteger(t.widthPerFound) && t.widthPerFound >= 0)) at("widthPerFound", "widthPerFound is a whole number, 0 or more");
  if (t.ravenous > 0 && !statusTableOf(game).some((d) => d.id === RAVENOUS && d.behaviour === "hitBonus"))
    at("ravenous", `the caves' dark gives Ravenous, and the game states no status ${RAVENOUS} that adds to hits`);
  return out;
}
