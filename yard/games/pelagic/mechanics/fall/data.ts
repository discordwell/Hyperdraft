// The fall's content data, read at the boundary: a card's faces, a keepsake's lines, a foe's and a case's own. Every rule
// reads `mech.fall` through these and never casts it itself; `fallCheck` is the module's `check` and says what does not
// read, an unknown verb or name in a line among it.
//
// A key is a content id everywhere in the state ("vent_shrimp"): `idOf` makes one of a pool's key ("vent-shrimp").

import type { CardDef, CardFace, CardId, CaseId, EnemyId, Game, Json, MechFault, Rarity, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { AskOf, CardKind, Face, FallCard, FallCase, FallFoe, Keepsake, KeywordName, ManaCost } from "../types.ts";
import { COLOURS, FALL, OWN_WORDS, PLAY } from "../types.ts";
import type { CardLine, Fn, LineWhen, Words } from "./lines.ts";
import { exprOf, lineFaults, lineOf } from "./lines.ts";

/** A pool's key as a content id: core's ids take lower-case letters, digits and underscores. */
export const idOf = (key: string): string => key.replaceAll("-", "_");

// ---- reading ---------------------------------------------------------------------------------------------------------

/** Reads kept by the table of content they come from, so an overridden pack is read anew. */
function keptBy<T>(read: (game: Game, key: string) => T): (game: Game, table: object, key: string) => T {
  const tables = new WeakMap<object, Map<string, T>>();
  let last: object | null = null;
  let lastOf: Map<string, T> = new Map();
  return (game, table, key) => {
    if (table !== last) {
      let of = tables.get(table);
      if (of === undefined) tables.set(table, (of = new Map()));
      last = table;
      lastOf = of;
    }
    let v = lastOf.get(key);
    if (v === undefined) lastOf.set(key, (v = read(game, key)));
    return v;
  };
}

const cards = keptBy((game, key): FallCard | null => {
  const def = game.content.cards[key as CardId];
  const data = def === undefined || def.type === "junk" ? undefined : def.mech?.[FALL];
  return data !== undefined && fallCardFaults(data, "").length === 0 ? (data as unknown as FallCard) : null;
});
/** A card's `mech.fall`, or null for one that carries none (Hard's junk). */
export const cardOf = (game: Game, card: string): FallCard | null => cards(game, game.content.cards, card);

export const faceAt = (card: FallCard, tier: number): Face => card.faces[tier > 0 ? 1 : 0];

/** A card of this run by its uid: its key, its data and the tier it is at; null for one the fall does not play. */
export function cardByUid(es: { readonly game: Game; readonly run: RunState }, uid: number): { readonly uid: number; readonly key: string; readonly data: FallCard; readonly tier: number } | null {
  const inst = es.run.deck[uid as never] as { readonly card: CardId; readonly tier: number } | undefined;
  if (inst === undefined) return null;
  const data = cardOf(es.game, inst.card);
  return data === null ? null : { uid, key: inst.card, data, tier: inst.tier > 0 ? 1 : 0 };
}

const foes = keptBy((game, key): FallFoe | null => {
  const data = game.content.enemies[key as EnemyId]?.mech?.[FALL];
  return data !== undefined && foeFaults(data, "").length === 0 ? (data as unknown as FallFoe) : null;
});
/** A foe's `mech.fall`, or null for one that carries none. */
export const foeOf = (game: Game, enemy: EnemyId): FallFoe | null => foes(game, game.content.enemies, enemy);

const cases = keptBy((game, key): FallCase => {
  const data = game.content.cases[key as CaseId]?.mech?.[FALL];
  return data !== undefined && caseFaults(data, "").length === 0 ? (data as unknown as FallCase) : {};
});
/** A case's `mech.fall`; `{}` for one that carries none. */
export const caseOf = (game: Game, c: CaseId): FallCase => cases(game, game.content.cases, c);

/** The kin a fight brings as that turn of hers starts. */
export const comesOn = (c: FallCase, turn: number): readonly string[] => [...(c.arrivals?.[String(turn)] ?? []), ...(c.every !== undefined && turn >= c.every.from ? [c.every.kin] : [])];
/** Whether a fight brings any after that turn. */
export const moreCome = (c: FallCase, turn: number): boolean => c.every !== undefined || Object.keys(c.arrivals ?? {}).some((t) => Number(t) > turn);

const keepsakes = keptBy((game, key): Keepsake | null => {
  const data = game.content.relics[key as RelicId]?.mech;
  const own = isRecord(data) ? data[FALL] : undefined;
  return own !== undefined && keepsakeFaults(own, "").length === 0 ? (own as unknown as Keepsake) : null;
});
/** A keepsake's lines and words, or null for a relic that is none. */
export const keepsakeOf = (game: Game, relic: RelicId): Keepsake | null => keepsakes(game, game.content.relics, relic);

/** The keepsakes the run holds, in the order it took them. */
export function keepsakesHeld(game: Game, run: RunState): readonly { readonly key: string; readonly keepsake: Keepsake }[] {
  return run.relics.flatMap((r) => {
    const k = keepsakeOf(game, r);
    return k === null ? [] : [{ key: r as string, keepsake: k }];
  });
}

/** Whether she owns this card: what one card alone reads is kept for her who has it. */
export const owns = (run: RunState, key: string): boolean => {
  for (const c of Object.values(run.deck)) if (c.card === key) return true;
  return false;
};

/** Whether she holds this keepsake, by its id. */
export const holds = (run: RunState, id: string): boolean => run.relics.includes(id as RelicId);

/** Food it needs to grow up, 0 for one that is never young. */
/** All of a cost, whatever its colours. */
export const wholeCost = (c: ManaCost): number => c.generic + Object.values(c.pips).reduce((n, k) => n + k, 0);
export const youngOf = (face: Face): number => face.keywords.reduce((n, k) => (k.kw === "young" ? k.n : n), 0);

// ---- compiled: a face's lines by the event they wait for --------------------------------------------------------------

const NO_KEYWORDS: ReadonlySet<KeywordName> = new Set();
/** A body with no words: a fry, a pup, a ghost, a kin that joined her, one still young. */
export const PLAIN_WORDS: Words = { key: "", face: null, on: {}, statics: null, armed: null, keywords: NO_KEYWORDS, gulp: 0 };

function compiled(key: string, tier: number, rule: readonly string[], face: Face | null): Words {
  const on: Partial<Record<LineWhen, CardLine[]>> = {};
  let statics: Record<string, Fn> | null = null;
  let armed: Record<string, Fn> | null = null;
  rule.forEach((text, i) => {
    const line = lineOf(text);
    if (line.when === "static") {
      if (line.where === "keep") (armed ??= {})[line.name!] = line.value!;
      else (statics ??= {})[line.name!] = line.value!;
    } else (on[line.when] ??= []).push({ ...line, id: `${key}${tier > 0 ? "+" : ""}.${i}` });
  });
  const keywords = face?.keywords ?? [];
  return { key, face, on, statics, armed, keywords: keywords.length === 0 ? NO_KEYWORDS : new Set(keywords.map((k) => k.kw)), gulp: keywords.reduce((n, k) => (k.kw === "gulp" ? k.n : n), 0) };
}

const plainWords = keptBy((game, key) => wordsRead(game, key, 0));
const practisedWords = keptBy((game, key) => wordsRead(game, key, 1));
function wordsRead(game: Game, key: string, tier: number): Words {
  const data = cardOf(game, key);
  if (data === null) return PLAIN_WORDS;
  const face = faceAt(data, tier);
  return compiled(key, tier, face.rule, face);
}
/** A card's lines at a tier, compiled and set out by the event they wait for; the plain words of a body with no card. */
export const wordsOf = (game: Game, key: string, tier: number): Words => (tier > 0 ? practisedWords : plainWords)(game, game.content.cards, key);

const relicWords = keptBy((game, key): Words => {
  const k = keepsakeOf(game, key as RelicId);
  return k === null ? PLAIN_WORDS : compiled(key, 0, k.rule, null);
});
const heldBy = new WeakMap<readonly RelicId[], { readonly n: number; readonly words: readonly Words[] }>();
/** The lines of the keepsakes the run holds, in the order it took them. */
export function keepsakeWords(game: Game, run: RunState): readonly Words[] {
  const known = heldBy.get(run.relics);
  if (known !== undefined && known.n === run.relics.length) return known.words;
  const words = run.relics.map((r) => relicWords(game, game.content.relics, r)).filter((w) => w !== PLAIN_WORDS);
  heldBy.set(run.relics, { n: run.relics.length, words });
  return words;
}

// ---- building ---------------------------------------------------------------------------------------------------------

/** The one operation on every face: the module does the whole card. */
const PLAYS: CardFace = { cost: 0, keywords: [], effect: [{ op: "mech", id: FALL, ev: PLAY, n: 0 }] };

/**
 * The core card a card's data makes: no energy (the fall pays its mana), and the one operation. A basic source follows
 * the deck by itself, and a source has one form, so neither is ever practised.
 */
export function cardDefOf(key: string, card: { readonly name: string; readonly rarity: Rarity; readonly data: FallCard }): CardDef {
  const { data } = card;
  return {
    id: cardId(idOf(key)),
    name: card.name,
    rarity: card.rarity,
    archetype: card.rarity === "starter" || data.source?.basic === true ? "starter" : data.colours.length > 1 ? "bridge" : "neutral",
    type: "skill",
    symbols: [],
    base: PLAYS,
    upgraded: PLAYS,
    ...(data.source?.basic === true ? { basic: true as const } : data.kind === "source" ? { oneForm: true as const } : {}),
    mech: { [FALL]: data as unknown as Json },
  };
}

// ---- the check ------------------------------------------------------------------------------------------------------------

/** The module's `check`. */
export function fallCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  for (const [id, def] of Object.entries(game.content.cards)) {
    if (def.type === "junk") continue;
    const at = `cards.${id}`;
    const data = def.mech?.[FALL];
    if (data === undefined) {
      out.push({ code: "fall.card-data", path: `${at}.mech.${FALL}`, message: `${def.name} carries no fall data, so the fall can neither word nor play it` });
      continue;
    }
    out.push(...fallCardFaults(data, `${at}.mech.${FALL}`));
    for (const [tier, face] of [["base", def.base], ["upgraded", def.upgraded]] as const) {
      const [op, ...more] = face.effect;
      const one = op !== undefined && more.length === 0 && op.op === "mech" && op.id === FALL && op.ev === PLAY;
      if (!one) out.push({ code: "fall.play-op", path: `${at}.${tier}.effect`, message: `${def.name}'s ${tier} face is not the one PLAY operation: the fall plays the whole card from its data` });
      if (face.cost !== 0) out.push({ code: "fall.energy", path: `${at}.${tier}.cost`, message: `${def.name}'s ${tier} face costs ${face.cost} energy: the fall pays its mana, and core spends no energy` });
    }
  }
  for (const [id, c] of Object.entries(game.content.cases)) {
    const data = c.mech?.[FALL];
    if (data !== undefined) out.push(...caseFaults(data, `cases.${id}.mech.${FALL}`));
  }
  for (const [id, e] of Object.entries(game.content.enemies)) {
    const data = e.mech?.[FALL];
    if (data !== undefined) out.push(...foeFaults(data, `enemies.${id}.mech.${FALL}`));
  }
  for (const [id, r] of Object.entries(game.content.relics)) {
    const own = isRecord(r.mech) ? r.mech[FALL] : undefined;
    if (own !== undefined) out.push(...keepsakeFaults(own, `relics.${id}.mech.${FALL}`));
  }
  return out;
}

type Rec = { readonly [k: string]: Json };
const isRecord = (j: Json | undefined): j is Rec => j !== null && j !== undefined && typeof j === "object" && !Array.isArray(j);
const isWhole = (j: Json | undefined): boolean => typeof j === "number" && Number.isInteger(j) && j >= 0;
const fault = (path: string, message: string): MechFault => ({ code: "fall.data", path, message });

const KINDS: readonly CardKind[] = ["source", "follower", "trick"];
const KEYWORDS: readonly KeywordName[] = ["shoal", "through", "quick", "rise", "guest", "gulp", "young"];
const ASKS: readonly AskOf[] = ["foe", "kin", "mine", "any", "spent", "hand", "sources", "place", "home"];

const rulesFaults = (j: Json | undefined, path: string): MechFault[] =>
  Array.isArray(j) ? j.flatMap((x: Json, i) => (typeof x === "string" ? lineFaults(x).map((m) => ({ code: "fall.line", path: `${path}.${i}`, message: `${x}: ${m}` })) : [fault(`${path}.${i}`, "a line is a text")])) : [fault(path, "a rule is a list of lines")];

function askFaults(j: Json | undefined, path: string): MechFault[] {
  if (j === undefined) return [];
  if (!isRecord(j) || !ASKS.includes(j["of"] as AskOf)) return [fault(path, `a card asks for one of ${ASKS.join(", ")}`)];
  const out: MechFault[] = [];
  if (!isWhole(j["least"])) out.push(fault(`${path}.least`, "the least it asks is a whole number"));
  if (!isWhole(j["most"]) && j["most"] !== "any") out.push(fault(`${path}.most`, "the most it asks is a whole number or any"));
  if (j["that"] !== undefined) {
    try {
      exprOf(String(j["that"]));
    } catch (e) {
      out.push(fault(`${path}.that`, e instanceof Error ? e.message : String(e)));
    }
  }
  return out;
}

function faceFaults(f: Json | undefined, kind: string, path: string): MechFault[] {
  if (!isRecord(f)) return [fault(path, "a face is an object")];
  const out: MechFault[] = [];
  const cost = f["cost"];
  if (!isRecord(cost) || !isWhole(cost["generic"]) || !isRecord(cost["pips"])) out.push(fault(`${path}.cost`, "a cost is { generic, pips }"));
  else for (const [c, k] of Object.entries(cost["pips"])) if (!(COLOURS as readonly string[]).includes(c) || !isWhole(k)) out.push(fault(`${path}.cost.pips.${c}`, "a pip is a colour and a whole number"));
  const body = f["body"];
  if (kind === "follower" && (!isRecord(body) || !isWhole(body["power"]) || !isWhole(body["toughness"]) || (body["toughness"] as number) < 1)) out.push(fault(`${path}.body`, "a follower has a power and a toughness of 1 or more"));
  if (kind !== "follower" && body !== undefined) out.push(fault(`${path}.body`, `a ${kind} has no body`));
  if (!Array.isArray(f["keywords"])) out.push(fault(`${path}.keywords`, "keywords are a list"));
  else
    f["keywords"].forEach((k: Json, i) => {
      const kw = isRecord(k) ? (k["kw"] as KeywordName) : undefined;
      if (kw === undefined || !KEYWORDS.includes(kw)) out.push({ code: "fall.keyword", path: `${path}.keywords.${i}`, message: `a keyword is one of ${KEYWORDS.join(", ")}` });
      else if ((kw === "gulp" || kw === "young") && !isWhole((k as Rec)["n"])) out.push(fault(`${path}.keywords.${i}.n`, `${kw} takes a whole number`));
    });
  out.push(...rulesFaults(f["rule"], `${path}.rule`), ...askFaults(f["ask"], `${path}.ask`), ...askFaults(f["actAsk"], `${path}.actAsk`));
  if (typeof f["text"] !== "string") out.push(fault(`${path}.text`, "a face says what it does"));
  return out;
}

/** What does not read of a card's `mech.fall`, by path. */
export function fallCardFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a card's fall data is an object")];
  const kind = j["kind"];
  if (!KINDS.includes(kind as CardKind)) return [fault(`${path}.kind`, `a card is a ${KINDS.join(", a ")}`)];
  const out: MechFault[] = [];
  const colours = j["colours"];
  if (!Array.isArray(colours) || !colours.every((c) => (COLOURS as readonly string[]).includes(c as string))) out.push(fault(`${path}.colours`, `a card's colours are of ${COLOURS.join(", ")}`));
  else if (kind === "source" && colours.length === 0) out.push(fault(`${path}.colours`, "a source gives a colour"));
  const faces = j["faces"];
  if (!Array.isArray(faces) || faces.length !== 2) out.push(fault(`${path}.faces`, "a card has two faces, plain and practised"));
  else out.push(...faces.flatMap((f: Json, i) => faceFaults(f, kind as string, `${path}.faces.${i}`)));
  if (j["source"] !== undefined && (kind !== "source" || !isRecord(j["source"]))) out.push(fault(`${path}.source`, `a ${kind as string} is no source`));
  return out;
}

function foeFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a foe's fall data is an object")];
  const out: MechFault[] = [];
  if (j["role"] !== "hunter" && j["role"] !== "kin") out.push(fault(`${path}.role`, "a foe is the hunter or a kin"));
  if (typeof j["family"] !== "string") out.push(fault(`${path}.family`, "a foe names its family"));
  for (const k of ["power", "threads", "shell"]) if ((k === "power" || j[k] !== undefined) && !isWhole(j[k])) out.push(fault(`${path}.${k}`, `a foe's ${k} is a whole number`));
  if (j["dark"] !== undefined && j["dark"] !== true) out.push(fault(`${path}.dark`, "dark is true or absent"));
  const stages = j["stages"];
  if (stages !== undefined && (!isRecord(stages) || !["hunts", "frenzies", "grow"].every((k) => isWhole(stages[k])))) out.push(fault(`${path}.stages`, "a hunter's stages say when it hunts, when it frenzies and how much it grows"));
  const second = j["second"];
  if (second !== undefined && (!isRecord(second) || !isWhole(second["health"]) || !isWhole(second["each"]))) out.push(fault(`${path}.second`, "a second body has its health, and more for each kin it eats"));
  const own = j["own"];
  if (own !== undefined && (!isRecord(own) || typeof own["says"] !== "string" || !(OWN_WORDS as readonly Json[]).includes(own["word"] ?? null))) out.push(fault(`${path}.own`, `a hunter's own rule has its sentence, and is one of ${OWN_WORDS.join(", ")}`));
  return out;
}

function caseFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a case's fall data is an object")];
  const out: MechFault[] = [];
  if (j["fall"] !== undefined && !isWhole(j["fall"])) out.push(fault(`${path}.fall`, "the food it opens on is a whole number"));
  if (j["kit"] !== undefined && j["kit"] !== true) out.push(fault(`${path}.kit`, "kit is true or absent"));
  if (j["deeds"] !== undefined && (!Array.isArray(j["deeds"]) || !j["deeds"].every((d) => ["together", "untouched", "crowd"].includes(d as string)))) out.push(fault(`${path}.deeds`, "a deed is together, untouched or crowd"));
  const arrivals = j["arrivals"];
  if (arrivals !== undefined && (!isRecord(arrivals) || !Object.entries(arrivals).every(([t, who]) => /^[1-9]\d*$/.test(t) && Array.isArray(who) && who.every((w) => typeof w === "string"))))
    out.push(fault(`${path}.arrivals`, "arrivals name the kin that come, by turn"));
  const every = j["every"];
  if (every !== undefined && (!isRecord(every) || !isWhole(every["from"]) || typeof every["kin"] !== "string")) out.push(fault(`${path}.every`, "one that comes every turn has its turn to begin, and is named"));
  return out;
}

function keepsakeFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a keepsake's fall data is an object")];
  return [...rulesFaults(j["rule"], `${path}.rule`), ...(typeof j["text"] === "string" ? [] : [fault(`${path}.text`, "a keepsake says what it does")])];
}
