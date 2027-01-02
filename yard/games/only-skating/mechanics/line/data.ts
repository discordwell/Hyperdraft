// The line's content data, parsed at the boundary (synthesis 6.3, 9.1): a card's `mech.line` (`CardLine`), a foe's
// (`FoeLine`), a case's (`CaseLine`), and the line's `check` over them. Unit `line-bar`. A card is read by its key, never
// by its name. The rest of the module reads content only through these functions; a definition is never changed in
// place, so a card's data is parsed once per definition and the search's many landings read it cheaply.

import type { ActionId, CardDef, CardFace, CardId, CaseId, Difficulty, EnemyId, Game, Json, MechFault, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { fact } from "../../../../packages/core/src/index.ts";
import { parties } from "../../bible/story.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { part } from "../../content/keys.ts";
import type { Bar, BarRead, Brings, CardFx, CardLine, CaseLine, Clause, FoeLine, Kind, LineTuning, Notches, SpotShape } from "../types.ts";
import { CARD_ACTS, HABIT_KEYS, KINDS, LINE, READER_COUNTS, SHAPE_KIND, barOf, barSize, emptyBar } from "../types.ts";
import { countedLine, countsOver, countsTimes } from "./boards.ts";
import { POOL } from "./cards.ts";
import { ACTS, COUNTS, IFS, MOMENTS, PURSES } from "./effects.ts";
import type { HandShares } from "./stale.ts";
import { WHOLE, shareSaid, worn, wornLine } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** The line's card operations: a trick's, each card act's, and `fx`, its clauses that happen as it is played. */
export const LINE_CARD_EVS = ["trick", ...CARD_ACTS, "fx"] as const;
export type LineCardEv = (typeof LINE_CARD_EVS)[number];

const SPOTS = Object.keys(SHAPE_KIND) as SpotShape[];
const PARTIES = Object.keys(parties);
const ROLES = ["boss", "velvet", "receiver", "rails"];

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
const amount = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0;
const whole = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const byTier = (x: unknown, ok: (y: unknown) => boolean): boolean => Array.isArray(x) && x.length === 2 && ok(x[0]) && ok(x[1]);
const symbolsOk = (x: unknown): boolean => isObj(x) && Object.entries(x).every(([k, n]) => (KINDS as readonly string[]).includes(k) && whole(n));

const has = (table: object, k: unknown): boolean => typeof k === "string" && Object.hasOwn(table, k);

/** Why a clause does not parse, or null: every word of it is a row of the registry (`effects.ts`). */
function clauseProblem(c: unknown): string | null {
  if (!isObj(c) || !has(MOMENTS, c["on"])) return "a clause of it names no moment";
  if (c["if"] !== undefined && !has(IFS, c["if"])) return "a clause of it asks what the line does not know";
  if (c["spend"] !== undefined && c["spend"] !== "all" && !whole(c["spend"])) return "a clause of it spends no whole number";
  if (c["purse"] !== undefined && (c["spend"] === undefined || !has(PURSES, c["purse"]))) return "a clause of it is paid in what she does not hold";
  const does = c["do"];
  if (!Array.isArray(does) || does.length === 0) return "a clause of it does nothing";
  for (const d of does) {
    if (!isObj(d) || !has(ACTS, d["act"])) return "a clause of it does what the line does not know";
    if (!amount(d["n"])) return `its ${String(d["act"])} has no number`;
    if (d["per"] !== undefined && !has(COUNTS, d["per"])) return `its ${String(d["act"])} counts what the line does not count`;
    if (d["every"] !== undefined && (d["per"] === undefined || !whole(d["every"]) || d["every"] === 0)) return `its ${String(d["act"])} counts by no whole step`;
    if (d["act"] === "add" && !has(POOL, d["card"])) return "it adds a card the game does not know";
    if (d["act"] === "put" && !(KINDS as readonly unknown[]).includes(d["kind"])) return "it puts a symbol of no kind";
  }
  return null;
}

/** Why a card's key, kind or clauses do not parse, or null. */
function fxProblem(raw: Readonly<Record<string, unknown>>): string | null {
  if (typeof raw["key"] !== "string" || raw["key"] === "") return "its line data names no key";
  if (raw["kind"] !== null && !(KINDS as readonly unknown[]).includes(raw["kind"])) return `its kind ${String(raw["kind"])} is none of ${KINDS.join(", ")}, nor plain (null)`;
  if (raw["fx"] === undefined) return null;
  if (!byTier(raw["fx"], Array.isArray)) return "its clauses are not given at both tiers";
  return (raw["fx"] as readonly unknown[][]).flat().map(clauseProblem).find((p) => p !== null) ?? null;
}

/** Whether a card's data says it joins no line: a Style, or a card that only does something. */
const joinsNone = (raw: Json | undefined): boolean => isObj(raw) && raw["points"] === undefined && raw["fx"] !== undefined;

/** Why the line data of a card that joins the line does not parse, or null. */
function cardLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  const p = fxProblem(raw);
  if (p !== null) return p;
  if (!byTier(raw["points"], amount)) return "its points are not given at both tiers";
  if (!byTier(raw["symbols"], symbolsOk)) return "what it prints is not given at both tiers as symbols by kind";
  const first = barOf((raw["symbols"] as readonly Json[])[0] as never);
  if (raw["kind"] === null && barSize(first) > 0) return "it is filed as plain, yet it prints a symbol";
  if (raw["kind"] !== null && first[raw["kind"] as Kind] === 0) return `it is filed under ${String(raw["kind"])}, yet it prints none`;
  const r = raw["reader"];
  if (r !== undefined) {
    if (!isObj(r) || !(READER_COUNTS as readonly unknown[]).includes(r["count"])) return "its reader names no count the line keeps";
    if (r["pays"] !== "points" && r["pays"] !== "block") return "its reader pays neither points nor Block";
    if (!byTier(r["per"], amount)) return "its reader's step is not given at both tiers";
  }
  const acts = raw["acts"];
  if (acts !== undefined && (!Array.isArray(acts) || acts.some((a) => !(CARD_ACTS as readonly unknown[]).includes(a)))) return `its acts are not a list of the line's card acts (${CARD_ACTS.join(", ")})`;
  return null;
}

const cardCache = new WeakMap<CardDef, CardLine | null>();

/** A card's line data, or null for a card that carries none (Brace) or whose data does not parse (the check names it). */
export function cardLineOf(_game: Game, card: CardDef): CardLine | null {
  const hit = cardCache.get(card);
  if (hit !== undefined) return hit;
  const raw = card.type === "junk" ? undefined : card.mech?.[LINE];
  const out = raw === undefined || cardLineProblem(raw) !== null ? null : (raw as unknown as CardLine);
  cardCache.set(card, out);
  return out;
}

const fxCache = new WeakMap<CardDef, CardFx | null>();

/** What a card does by tier, a trick's, a Style's or any other's, or null for a card with no clause (or whose data does not parse). */
export function cardFxOf(card: CardDef): CardFx | null {
  const hit = fxCache.get(card);
  if (hit !== undefined) return hit;
  const raw = card.type === "junk" ? undefined : card.mech?.[LINE];
  const out = isObj(raw) && raw["fx"] !== undefined && fxProblem(raw) === null ? (raw as unknown as CardFx) : null;
  fxCache.set(card, out);
  return out;
}

/**
 * What playing a card costs her, to show on it: its cost, or all the energy she holds for one whose words spend it all (Full Send), or that does
 * such a one again (`uid`, in her hand). Regression (dealt, 2027-01-02): Double Take after Full Send said 0, and all 5 went.
 */
export function costShown(card: CardDef | undefined, tier: number, cost: number | null, her?: Her, uid?: number): number | null {
  const all = card !== undefined && her?.energy !== undefined && (cardFxOf(card)?.fx[at(tier)] ?? []).some((c) => c.purse === "energy" && c.spend === "all");
  const goes = Math.max(all ? her.energy! : 0, (uid === undefined ? undefined : her?.brings?.[uid]?.now?.spent) ?? 0);
  return goes > (cost ?? 0) ? goes : cost;
}

/** The kind a card is filed under, a Style's too, or null for a plain card and one the line knows nothing of. */
export function kindOf(card: CardDef): Kind | null {
  const raw = card.type === "junk" ? undefined : card.mech?.[LINE];
  return isObj(raw) && fxProblem(raw) === null ? (raw["kind"] as Kind | null) : null;
}

/** The kind she holds most of, by the cards filed under each; the first of those that tie. */
export function mostKind(deck: readonly CardDef[]): Kind {
  const n = emptyBar();
  for (const c of deck) {
    const k = kindOf(c);
    if (k !== null) n[k] += 1;
  }
  return [...KINDS].sort((a, b) => n[b] - n[a])[0]!;
}

/** Whether all a card's words do is about whoever is next in, who never comes in Act 1: its rooms hold one lot each. */
const forWhoComes = (def: CardDef): boolean => cardFxOf(def)?.fx[0].some((c) => c.do.some((d) => d.act === "keepsOut")) === true;

/** Whether she may be offered a card: none that does nothing in this act; and under the No Skating Sign, only the kind she holds most of, and cards of no kind. */
export function lineOffersCard(game: Game, run: Pick<RunState, "act" | "relics" | "deck">, card: CardId): boolean {
  if (run.act === 1 && forWhoComes(game.content.cards[card]!)) return false;
  if (!run.relics.includes(part("no_skating_sign"))) return true;
  const deck = Object.values(run.deck).flatMap((c) => game.content.cards[c.card] ?? []);
  const kind = kindOf(game.content.cards[card]!);
  return kind === null || kind === mostKind(deck);
}

/** The parts that are for a run of one size alone: none is offered to another. One that waits for a card or a gift she can still find is offered all the same, and says what it waits for (its row's `works`, `now`). */
const WANTS: Readonly<Partial<Record<PartKey, (game: Game, run: RunState) => boolean>>> = {
  // A deck small enough to go round in a fight.
  worn_in_deck: (_game, run) => Object.keys(run.deck).length <= 15,
};
export const lineOffersRelic = (game: Game, run: RunState, relic: RelicId): boolean => WANTS[relic as string as PartKey]?.(game, run) ?? true;

/** Why a foe's line data does not parse, or null. */
function foeLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  if (!PARTIES.includes(raw["party"] as string)) return `its party ${String(raw["party"])} is none of the story's parties`;
  const habit = raw["habit"];
  if (habit !== undefined && !(isObj(habit) && (HABIT_KEYS as readonly string[]).includes(String(habit["does"])) && Number.isSafeInteger(habit["n"]) && (habit["n"] as number) > 0 && (habit["hard"] === undefined || Number.isSafeInteger(habit["hard"])))) return `its habit ${JSON.stringify(habit)} is none of ${HABIT_KEYS.join(", ")} with a whole number`;
  if (raw["role"] !== undefined && !ROLES.includes(raw["role"] as string)) return `its role ${String(raw["role"])} is none of ${ROLES.join(", ")}`;
  return null;
}

const foeLineSound = fact((raw: object): boolean => foeLineProblem(raw as Json) === null);

/** A foe's line data, or null. */
export function foeLineOf(game: Game, enemy: EnemyId): FoeLine | null {
  const raw = game.content.enemies[enemy]?.mech?.[LINE];
  return typeof raw !== "object" || raw === null || !foeLineSound(raw) ? null : (raw as unknown as FoeLine);
}

/** Why a case's line data does not parse, or null. */
function caseLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  if (!SPOTS.includes(raw["spot"] as SpotShape)) return `its spot ${String(raw["spot"])} is none of ${SPOTS.join(", ")}`;
  const kinds = raw["kinds"];
  if (!Array.isArray(kinds) || kinds.length === 0 || kinds.some((k) => !(KINDS as readonly unknown[]).includes(k))) return "its kinds are not a list of kinds";
  if (new Set(kinds).size !== kinds.length) return "it names a kind twice";
  if (raw["ultimate"] !== undefined && raw["ultimate"] !== "always") return `its Ultimate bonus ${String(raw["ultimate"])} is not always`;
  if (raw["park"] !== undefined && raw["park"] !== true) return "its park mark is not true";
  return null;
}

const caseLineSound = fact((raw: object): boolean => caseLineProblem(raw as Json) === null);

/** A case's line data, or null for a case with none (a test's plain fight: a floor of spin). */
export function caseLineOf(game: Game, kase: CaseId): CaseLine | null {
  const raw = game.content.cases[kase]?.mech?.[LINE];
  return typeof raw !== "object" || raw === null || !caseLineSound(raw) ? null : (raw as unknown as CaseLine);
}

/** How much of its own number a man's move hits for in this fight: 1, but for the hard moves of the men in a hard fight or a boss's (`CaseLine.even`). */
export const evenShare = (game: Game, kase: CaseId, enemy: EnemyId, move: ActionId): number => {
  const even = caseLineOf(game, kase)?.even;
  return even !== undefined && foeLineOf(game, enemy)?.later?.includes(move) === true ? even : 1;
};

/** A tier's index into a `ByTier`: 0 for the starting tier, 1 for a fixed card. */
const at = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** What a card prints at a tier, as a bar (its own print, before Wind Up, a part, a blessing or the Ultimate bonus). */
export function symbolsAt(d: Pick<CardLine, "symbols">, tier: number): Bar {
  return barOf(d.symbols[at(tier)]);
}

/** A card that prints no symbol at that tier: its points add after spin (promise 11). */
export function isPlain(d: Pick<CardLine, "symbols">, tier: number): boolean {
  return barSize(symbolsAt(d, tier)) === 0;
}

/** The kind a card is a trick of at that tier: what it is filed under, or, filed under none, its first symbol's (Boneless is a hand trick once it is fixed); null for a plain one. */
export function kindAt(d: Pick<CardLine, "kind" | "symbols">, tier: number): Kind | null {
  const has = symbolsAt(d, tier);
  return d.kind ?? KINDS.find((k) => has[k] > 0) ?? null;
}

/** What changes a card of hers: the parts she holds, the first kind the ground she is on favours (null off a fight), and the points each of her cards has for good. */
export type Her = { readonly relics: readonly string[]; readonly spot: Kind | null; readonly notches: Notches; /** The energy she holds, her coin, what is on her bar and the flips of this turn, in a fight. */ readonly energy?: number; readonly coin?: number; readonly bar?: BarRead; readonly flipsThisTurn?: number; /** What the fight makes of each card of her hand, by uid (`brings.ts`). */ readonly brings?: Readonly<Record<string, Pick<Brings, "adds" | "times" | "words" | "from" | "bare" | "goes" | "again" | "now">>> } & /** How much of itself each counts for (`stale.ts`). */ Partial<HandShares>;
/** Nobody's: a card as it is printed. */
export const PRINTED: Her = { relics: [], spot: null, notches: {} };

/** What Heavy Wheels add to a trick, by the cost printed on it: something to any, and far more to a dear one. */
export function heavyPoints(t: LineTuning, key: string, tier: number): number {
  const cost = POOL[key as CardKey]?.cost[at(tier)] ?? 0;
  return cost >= t.parts.heavyCost ? t.parts.heavyPoints : t.parts.heavyLight;
}

/**
 * What a plain card's clauses still do where every plain card is a trick already: that their damage is multiplied is no news then, and is not said. */
const asTricks = (fx: readonly Clause[]): readonly Clause[] => fx.map((c) => ({ ...c, do: c.do.filter((d) => d.act !== "plainTimes") })).filter((c) => c.do.length > 0);

/** What a line card is in her hands (`uid` where it is one of her own): a plain card is a trick of the spot's kind under Locals Only, and one of that kind has more points; any trick has more under Heavy Wheels, and any card for each notch of its own (`more`). Its points are as they count on her board (`boards.ts`), all of it at the share it counts for in this line (`stale.ts`), and what it brings to the line with what the fight makes of that now (`brings.ts`). Its words and its icons both read it.
 */
export function lineHeld(game: Game, printed: CardLine, tier: number, her: Her, uid?: number): { readonly d: CardLine; readonly more: number; readonly trick: boolean } {
  const { spot, relics } = her;
  const d = countedLine(game, spot !== null && isPlain(printed, tier) && relics.includes("locals_only") ? { ...printed, kind: spot, symbols: [{ [spot]: 1 }, { [spot]: 1 }] as const, ...(printed.fx === undefined ? {} : { fx: [asTricks(printed.fx[0]), asTricks(printed.fx[1])] as const }) } : printed);
  const notch = uid === undefined ? 0 : (her.notches[uid] ?? 0);
  const share = uid === undefined ? WHOLE : shareSaid(her, uid);
  const now = uid === undefined ? undefined : her.brings?.[uid];
  // One that scores nothing now keeps its words: its stamp says that (client/fight.tsx `stampOf`).
  const over = now === undefined || now.times === 0 ? 1 : now.times;
  // One done so often that no symbol of it is left is a trick all the same, and its points are the line's (`cardop.ts` `join`).
  const trick = !isPlain(d, tier);
  const held = (more: number): ReturnType<typeof lineHeld> => {
    if (share.n === 1 && share.lasts === 1 && over === 1 && now?.now === undefined) return { d, more, trick };
    const own = pointsAt(d, tier), all = now?.now?.own ?? 0;
    // Its own points are all it lays there (`tried.ts`); where that is nothing, its stamp says so and its words are kept.
    return { d: countsOver(wornLine(d, share, now), now?.words ?? over, now?.words ?? over), more: (all > 0 ? all : worn(own + more, share.n) * over) - own, trick };
  };
  if (!trick) return held(notch);
  const local = spot !== null && d.kind === spot && relics.includes("locals_only") ? lineTuning(game).parts.localsPoints : 0;
  // Regression (2026-12-24): under Heavy Wheels a trick done for the third time said +1 in the hand and lay in the line for nothing.
  const more = local + (relics.includes("heavy_wheels") && now?.bare !== true ? heavyPoints(lineTuning(game), d.key, tier) : 0) + notch + (now?.adds ?? 0);
  return held(more * countsTimes(game, true));
}

/** A card's points at a tier, as its data says them. */
export const pointsAt = (d: CardLine, tier: number): number => d.points[at(tier)];

/** Every `{ op: "mech" }` operation under a value, nested effects included (an `if`'s branches, a delayed effect). */
function mechOps(x: unknown, out: { readonly id: string; readonly ev: string; readonly n: unknown }[] = []): { readonly id: string; readonly ev: string; readonly n: unknown }[] {
  if (Array.isArray(x)) {
    for (const y of x) mechOps(y, out);
  } else if (isObj(x)) {
    if (x["op"] === "mech" && typeof x["id"] === "string" && typeof x["ev"] === "string") out.push({ id: x["id"], ev: x["ev"], n: x["n"] });
    for (const v of Object.values(x)) mechOps(v, out);
  }
  return out;
}

/** What a face's operations break of its line data at a tier, or null. */
function faceProblem(data: CardLine, face: CardFace, tier: 0 | 1): string | null {
  const line = mechOps(face.effect).filter((o) => o.id === LINE);
  for (const o of line) if (!(LINE_CARD_EVS as readonly string[]).includes(o.ev)) return `its tier ${tier} face says ${o.ev} to the line, a word the line does not know`;
  const tricks = line.filter((o) => o.ev === "trick");
  if (tricks.length !== 1) return `its tier ${tier} face joins the line ${tricks.length} times, where its line data has it join once`;
  const n = tricks[0]!.n;
  if (typeof n === "number" && n !== data.points[tier]) return `its tier ${tier} face adds ${n} to the line, its line data ${data.points[tier]}`;
  const acts = data.acts ?? [];
  for (const a of acts) if (!line.some((o) => o.ev === a)) return `its line data says ${a}, but its tier ${tier} face does not`;
  const plays = (data.fx?.[tier] ?? []).some((c) => c.on === "play");
  if (plays !== line.some((o) => o.ev === "fx")) return `its tier ${tier} face ${plays ? "never says fx, so its clauses never happen" : "says fx, but it has no clause that happens as it is played"}`;
  for (const o of line) if (o.ev !== "trick" && o.ev !== "fx" && !(acts as readonly string[]).includes(o.ev)) return `its tier ${tier} face says ${o.ev}, but its line data does not`;
  return null;
}

/**
 * What the line's data needs of the game (its `check`): every card's, foe's and case's data parses and every face agrees
 * with its card's data; the starter holds one weak trick of each kind at most (promise 18, LN661); a case's `kinds[0]` is its shape's
 * (`SHAPE_KIND`); the Last Park wears all four. A reader cannot count itself by data: it reads the bar before its own
 * print by rule (`cardop.ts`), and every count it may name counts symbols or her own state, never a card.
 */
export function lineCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const fault = (code: string, path: string, message: string) => out.push({ code, path, message });
  const c = game.content;

  for (const card of Object.values(c.cards)) {
    if (card === undefined || card.type === "junk") continue;
    const path = `cards.${card.id}`;
    const raw = card.mech?.[LINE];
    const says = mechOps([card.base.effect, card.upgraded.effect]).some((o) => o.id === LINE);
    if (raw === undefined) {
      if (says) fault("line.card-data", path, `${card.name} says something to the line but carries no line data (mech.line)`);
      continue;
    }
    if (joinsNone(raw)) {
      const p = fxProblem(raw as Readonly<Record<string, unknown>>);
      if (p !== null) fault("line.card-data", path, `${card.name}: ${p}`);
      else if (card.type !== "habit" && !says) fault("line.card-face", path, `${card.name}: its faces never say fx to the line, so its clauses never happen`);
      continue;
    }
    const problem = cardLineProblem(raw);
    if (problem !== null) {
      fault("line.card-data", path, `${card.name}: ${problem}`);
      continue;
    }
    const data = raw as unknown as CardLine;
    for (const tier of [0, 1] as const) {
      const p = faceProblem(data, tier === 0 ? card.base : card.upgraded, tier);
      if (p !== null) fault("line.card-face", path, `${card.name}: ${p}`);
    }
  }

  // Promise 18 as LN661 makes it: the starter holds one weak trick of each kind at most, each printing one symbol.
  const starterTier = c.tuning.starterTier ?? 0;
  const ofKind = emptyBar();
  for (const id of c.starterDeck) {
    const card = c.cards[id];
    if (card === undefined || card.type === "junk") continue;
    const data = cardLineOf(game, card);
    if (data === null || isPlain(data, starterTier)) continue;
    const print = symbolsAt(data, starterTier);
    if (barSize(print) > 1) fault("line.starter-prints", `cards.${card.id}`, `${card.name} is in the starter and prints ${barSize(print)} symbols: a starter trick prints one (promise 18, LN661)`);
    for (const k of KINDS) if (print[k] > 0) ofKind[k] += 1;
  }
  for (const k of KINDS) if (ofKind[k] > 1) fault("line.starter-prints", "starterDeck", `the starter holds ${ofKind[k]} cards that print ${k}: one of each kind at most (promise 18, LN661)`);

  for (const e of Object.values(c.enemies)) {
    if (e === undefined) continue;
    const raw = e.mech?.[LINE];
    if (raw === undefined) fault("line.foe-data", `enemies.${e.id}`, `${e.name} carries no line data (mech.line: its party)`);
    else {
      const p = foeLineProblem(raw);
      if (p !== null) fault("line.foe-data", `enemies.${e.id}`, `${e.name}: ${p}`);
    }
  }

  for (const k of Object.values(c.cases)) {
    if (k === undefined) continue;
    const path = `cases.${k.id}`;
    const raw = k.mech?.[LINE];
    if (raw === undefined) {
      fault("line.case-data", path, `${k.name} carries no line data (mech.line: its spot and kinds)`);
      continue;
    }
    const p = caseLineProblem(raw);
    if (p !== null) {
      fault("line.case-data", path, `${k.name}: ${p}`);
      continue;
    }
    const data = raw as unknown as CaseLine;
    if (data.kinds[0] !== SHAPE_KIND[data.spot]) fault("line.case-shape", path, `${k.name} is a ${data.spot}, whose kind is ${SHAPE_KIND[data.spot]}, but its first kind is ${data.kinds[0]}`);
    if (data.park === true && !KINDS.every((x) => data.kinds.includes(x))) fault("line.park-kinds", path, `${k.name} is the Last Park but does not wear every kind`);
  }
  return out;
}
