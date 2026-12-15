// The line's content data, parsed at the boundary (unit line-turn). Every card, foe and fight carries its `mech.line`
// entry (types.ts `CardLine`, `FoeLine`, `CaseLine`); this file reads it and the module's `check` reports what does
// not parse, and the rules a card's data must keep: a reader is never of the kind it counts (promise 5), and the
// starter holds no kind, no spin and no Hold, and no reader counts what a starter card raises (promises 5, 19).
//
// The rest of the module reads content only through `cardLineOf`, `foeLineOf` and `caseLineOf`. A card's data is
// parsed once per definition (a definition is never changed in place), so the search's many landings read it cheaply.

import type { CardDef, CardFace, CaseId, EnemyId, Game, Json, MechFault, Op } from "../../../../packages/core/src/index.ts";
import { parties } from "../../bible/story.ts";
import type { CardAct, CardLine, CaseLine, FoeLine, LineCount, SpotShape, TrickKind } from "../types.ts";
import { DEBT, LINE, LINE_COUNTS, LINE_FOE_EVS, SPOT_KIND, TRICK_KINDS } from "../types.ts";

/** The words a card's `{ op: "mech", id: "line" }` may say: a trick, and each card act the line does. `owe` is the debt's. */
export const LINE_CARD_EVS = ["trick", "windUp", "bailOut", "scout", "drawIfRidden"] as const;
export type LineCardEv = (typeof LINE_CARD_EVS)[number];

const CARD_ACTS: Readonly<Record<CardAct, true>> = { windUp: true, bailOut: true, scout: true, drawIfRidden: true, owe: true };
const SPOTS = Object.keys(SPOT_KIND) as SpotShape[];
const PARTIES = Object.keys(parties);

/**
 * The kind of trick a count counts (promise 5: a reader is never of it). `held` is Hold spent, and Hold is a grab's
 * (fork hold-reader's other arm reads the grabs themselves); `kinds` counts every kind, so its reader is plain; a bail
 * and a gift are no trick's.
 */
const COUNTS_KIND: Readonly<Record<LineCount, TrickKind | "any" | null>> = {
  grinds: "grind",
  flips: "flip",
  held: "grab",
  spinning: "spin",
  kinds: "any",
  bails: null,
  gifts: null,
};

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
const amount = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0;
const whole = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const byTier = (x: unknown): x is readonly [number, number] => Array.isArray(x) && x.length === 2 && amount(x[0]) && amount(x[1]);

/** Why a card's line data does not parse, or null. */
function cardLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  if (typeof raw["key"] !== "string" || raw["key"] === "") return "its line data names no kind of card (key)";
  if (typeof raw["trick"] !== "boolean") return "its line data does not say whether it is a trick";
  if (raw["kind"] !== null && !TRICK_KINDS.includes(raw["kind"] as TrickKind)) return `its kind ${String(raw["kind"])} is none of ${TRICK_KINDS.join(", ")}, nor plain (null)`;
  if (!byTier(raw["adds"])) return "what it adds is not given at both tiers";
  if (raw["half"] !== undefined && !whole(raw["half"])) return "its half turns are not a whole number";
  if (raw["hold"] !== undefined && !whole(raw["hold"])) return "its Hold is not a whole number";
  if (raw["trick"] === false && (raw["kind"] !== null || raw["adds"][0] !== 0 || raw["adds"][1] !== 0 || raw["half"] !== undefined || raw["hold"] !== undefined)) {
    return "it is not a trick, yet it has a kind, adds to the line, or winds spin or Hold";
  }
  const r = raw["reader"];
  if (r !== undefined) {
    if (!isObj(r) || !LINE_COUNTS.includes(r["count"] as LineCount) || !byTier(r["per"])) return "its reader names no count the line keeps, or its step at both tiers";
    if (raw["trick"] !== true) return "it reads the line but is not a trick";
  }
  const acts = raw["acts"];
  if (acts !== undefined && (!Array.isArray(acts) || acts.some((a) => typeof a !== "string" || !Object.hasOwn(CARD_ACTS, a)))) return "its acts are not a list of the card acts the line and the debt know";
  return null;
}

const cardCache = new WeakMap<CardDef, CardLine | null>();

/** A card's line data, or null for a card that carries none (Brace, Lockdown) or whose data does not parse (the check names it). */
export function cardLineOf(_game: Game, card: CardDef): CardLine | null {
  const hit = cardCache.get(card);
  if (hit !== undefined) return hit;
  const raw = card.type === "junk" ? undefined : card.mech?.[LINE];
  const out = raw === undefined || cardLineProblem(raw) !== null ? null : (raw as unknown as CardLine);
  cardCache.set(card, out);
  return out;
}

/** Why a foe's line data does not parse, or null. */
function foeLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  if (!PARTIES.includes(raw["party"] as string)) return `its party ${String(raw["party"])} is none of the story's parties`;
  if (raw["role"] !== undefined && raw["role"] !== "bailiff" && raw["role"] !== "boss") return `its role ${String(raw["role"])} is neither bailiff nor boss`;
  return null;
}

/** A foe's line data (its party), or null for one that carries none. */
export function foeLineOf(game: Game, enemy: EnemyId): FoeLine | null {
  const raw = game.content.enemies[enemy]?.mech?.[LINE];
  return raw === undefined || foeLineProblem(raw) !== null ? null : (raw as unknown as FoeLine);
}

/** Why a fight's line data does not parse, or null. */
function caseLineProblem(raw: Json | undefined): string | null {
  if (!isObj(raw)) return "its line data is not an object";
  return SPOTS.includes(raw["spot"] as SpotShape) ? null : `its spot ${String(raw["spot"])} is none of ${SPOTS.join(", ")}`;
}

/** A fight's line data (its spot), or null for one that carries none. */
export function caseLineOf(game: Game, kase: CaseId): CaseLine | null {
  const raw = game.content.cases[kase]?.mech?.[LINE];
  return raw === undefined || caseLineProblem(raw) !== null ? null : (raw as unknown as CaseLine);
}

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
  const ops = mechOps(face.effect as readonly Op[]);
  const line = ops.filter((o) => o.id === LINE);
  for (const o of line) if (!(LINE_CARD_EVS as readonly string[]).includes(o.ev)) return `its tier ${tier} face says ${o.ev} to the line, a word the line does not know`;
  const tricks = line.filter((o) => o.ev === "trick");
  if (data.trick && tricks.length !== 1) return `it is a trick, but its tier ${tier} face joins the line ${tricks.length} times`;
  if (!data.trick && tricks.length > 0) return `its tier ${tier} face joins the line, but its line data says it is not a trick`;
  if (data.trick && tricks[0]!.n !== data.adds[tier]) return `its tier ${tier} face adds ${String(tricks[0]!.n)} to the line, its line data ${data.adds[tier]}`;
  const acts = data.acts ?? [];
  for (const a of acts) {
    const id = a === "owe" ? DEBT : LINE;
    if (!ops.some((o) => o.id === id && o.ev === a)) return `its line data says ${a}, but its tier ${tier} face does not`;
  }
  for (const o of line) if (o.ev !== "trick" && !acts.includes(o.ev as CardAct)) return `its tier ${tier} face says ${o.ev}, but its line data does not`;
  return null;
}

/** What each count is raised by among a card's data: its kind, its half turns, its Hold. */
function raises(data: CardLine): ReadonlySet<LineCount> {
  const out = new Set<LineCount>();
  if (data.kind !== null) out.add("kinds");
  if (data.kind === "grind") out.add("grinds");
  if (data.kind === "flip") out.add("flips");
  if (data.kind === "grab" || (data.hold ?? 0) > 0) out.add("held");
  if (data.kind === "spin" || (data.half ?? 0) > 0) out.add("spinning");
  return out;
}

/** The module's `check`: data that does not parse, a reader of its own kind, a starter card with a kind, half turns or Hold. */
export function lineCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const fault = (code: string, path: string, message: string) => out.push({ code, path, message });
  const c = game.content;
  const readers: { readonly id: string; readonly data: CardLine }[] = [];

  for (const card of Object.values(c.cards)) {
    if (card === undefined || card.type === "junk") continue;
    const path = `cards.${card.id}`;
    const raw = card.mech?.[LINE];
    const sayLine = mechOps([card.base.effect, card.upgraded.effect]).some((o) => o.id === LINE);
    if (raw === undefined) {
      if (sayLine) fault("line.card-data", path, `${card.name} says something to the line but carries no line data (mech.line)`);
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
    if (data.reader !== undefined) {
      readers.push({ id: card.id, data });
      const of = COUNTS_KIND[data.reader.count];
      if (of !== null && data.kind !== null && (of === "any" || of === data.kind)) {
        fault("line.reader-own-kind", path, `${card.name} is a ${data.kind} and reads ${data.reader.count}: a reader is never of the kind it counts (promise 5)`);
      }
    }
  }

  // Promise 19: the starter holds no kind, no spin and no Hold. Promise 5: no reader counts what a starter card raises.
  const starterRaises = new Set<LineCount>();
  for (const id of new Set(c.starterDeck)) {
    const card = c.cards[id];
    if (card === undefined || card.type === "junk") continue;
    const data = cardLineOf(game, card);
    if (data === null) continue;
    const path = `cards.${card.id}`;
    if (data.kind !== null) fault("line.starter-kind", path, `${card.name} is in the starter and is a ${data.kind}: the starter's tricks are plain (promise 19)`);
    if ((data.half ?? 0) > 0) fault("line.starter-spin", path, `${card.name} is in the starter and winds ${data.half} half turns: the starter holds no spin (promise 19)`);
    if ((data.hold ?? 0) > 0) fault("line.starter-hold", path, `${card.name} is in the starter and gives ${data.hold} Hold: the starter holds no Hold (promise 19)`);
    for (const r of raises(data)) starterRaises.add(r);
  }
  for (const r of readers) {
    const count = r.data.reader!.count;
    if (starterRaises.has(count)) fault("line.reads-starter", `cards.${r.id}`, `${c.cards[r.id as never]?.name ?? r.id} reads ${count}, which a starter card raises (promise 5)`);
  }

  for (const e of Object.values(c.enemies)) {
    if (e === undefined) continue;
    const path = `enemies.${e.id}`;
    const raw = e.mech?.[LINE];
    if (raw === undefined) fault("line.foe-data", path, `${e.name} carries no line data (mech.line: its party)`);
    else {
      const p = foeLineProblem(raw);
      if (p !== null) fault("line.foe-data", path, `${e.name}: ${p}`);
    }
    for (const o of mechOps(e.pattern)) {
      if (o.id === LINE && !(LINE_FOE_EVS as readonly string[]).includes(o.ev)) fault("line.foe-op", path, `${e.name} says ${o.ev} to the line, a word the line does not know`);
    }
  }

  for (const k of Object.values(c.cases)) {
    if (k === undefined) continue;
    const raw = k.mech?.[LINE];
    if (raw === undefined) fault("line.case-data", `cases.${k.id}`, `${k.name} carries no line data (mech.line: its spot)`);
    else {
      const p = caseLineProblem(raw);
      if (p !== null) fault("line.case-data", `cases.${k.id}`, `${k.name}: ${p}`);
    }
  }
  return out;
}
