// The fall's content data, parsed at the boundary (T4 unit fall-play; the architect's headers, 2026-12-19). Every rule
// reads a card's, a foe's, a case's and a keepsake's `mech` through these and never casts it itself. `fallCheck` is the
// module's `check`: it reports what does not parse, and the rules of 6.1 `check` (every card carries `pocket` on both
// faces and the one PLAY operation, a pack's cards name only known clauses and keywords). One hunter a hunt is
// `foesCheck`'s (foes.ts), so a fault is reported once.
//
// A follower's and a source's faces also carry core's `exhaust`: the card stays in the exhausted pile while its body or
// its source stands (promise 29). Core moves a played card at its play's end (`finishCardPlay`), so a card op that moved
// the resolving card itself would throw there; the keyword is core's own way to send it to the exhausted pile.

import type { CardDef, CardFace, CardId, CaseId, EnemyId, Game, Json, MechFault, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import { POOL_KEEPSAKE_KINDS } from "../../content/keepsakes.ts";
import type { NamedCard } from "../../content/cards.ts";
import type { CardKind, Clause, FallAmount, FallCard, FallCase, FallFace, FallFoe, FallTuning, KeepsakeData, KeepsakeRule, Keyword, Static, Trigger } from "../types.ts";
import { COLOURS, FALL, INK, PLAY } from "../types.ts";
import { fallTuning } from "./tuning.ts";

// ---- reading ---------------------------------------------------------------------------------------------------------

const cardCache = new WeakMap<object, Map<string, FallCard | null>>();

/** A card's `mech.fall`, or null for a card that carries none (a scaffold's card; `fallCheck` refuses one in a pack). */
export function cardOf(game: Game, card: CardId): FallCard | null {
  const cards = game.content.cards;
  let byId = cardCache.get(cards);
  if (byId === undefined) cardCache.set(cards, (byId = new Map()));
  const known = byId.get(card);
  if (known !== undefined) return known;
  const def = cards[card];
  const data = def === undefined || def.type === "junk" ? undefined : def.mech?.[FALL];
  const parsed = data !== undefined && fallCardFaults(data, "").length === 0 ? (data as unknown as FallCard) : null;
  byId.set(card, parsed);
  return parsed;
}

/** A card's face at a tier: 0 plain, 1 practised. Under F10's `numbers` arm the practised face is the plain one with one number raised. */
export function faceAt(game: Game, card: FallCard, tier: number): FallFace {
  return faceOfTier(card, tier, fallTuning(game));
}

/** `faceAt` under a tuning already read: the face mana and the floor read at a tier. */
export function faceOfTier(card: FallCard, tier: number, t: FallTuning): FallFace {
  // F7's lasting arm plays the card's lasting faces (Black Water), at both tiers.
  const faces = t.inkLine === "lasting" && card.lasting !== undefined ? card.lasting : card.faces;
  if (tier <= 0) return faces[0];
  return t.practice === "forms" ? faces[1] : oneNumberRaised(faces[0]);
}

/**
 * F10's other arm: the plain face with one number raised by 1 (11.6's "round 1" form, which the fork measures against).
 * A follower's power; a trick's first clause that holds a number; a face with no number stays as it is. Never the cost.
 */
export function oneNumberRaised(face: FallFace): FallFace {
  if (face.body !== undefined) return { ...face, body: { power: face.body.power + 1, toughness: face.body.toughness } };
  const does = face.does ?? [];
  const at = does.findIndex((c) => raised(c) !== null);
  if (at === -1) return face;
  return { ...face, does: does.map((c, i) => (i === at ? raised(c)! : c)) };
}

function raisedAmount(a: FallAmount): FallAmount {
  return typeof a === "number" ? a + 1 : { ...a, each: a.each + 1 };
}

function raised(c: Clause): Clause | null {
  switch (c.do) {
    case "damage":
      return { ...c, n: raisedAmount(c.n) };
    case "pump":
      return { ...c, toughness: raisedAmount(c.toughness) };
    case "fry":
    case "feed":
    case "eat":
    case "draw":
    case "look":
    case "daze":
      return { ...c, n: c.n + 1 };
    case "vent":
      return typeof c.n === "string" ? null : { ...c, n: raisedAmount(c.n) };
    case "mana":
      return { ...c, any: c.any + 1 };
    case "inkLine":
      return { ...c, each: c.each + 1 };
    default:
      return null;
  }
}

const probeChecked = new WeakMap<object, boolean>();
const probeKeeps = new WeakMap<object, boolean>();
/** A foe's `mech.fall`, or null for a foe that carries none. */
export function foeOf(game: Game, enemy: EnemyId): FallFoe | null {
  const data = game.content.enemies[enemy]?.mech?.[FALL];
  // PROBE ONLY (branch probe/take-or-skip): each foe's data is checked once, for speed.
  if (data === undefined || data === null || typeof data !== "object") return data !== undefined && foeFaults(data, "").length === 0 ? (data as unknown as FallFoe) : null;
  let ok = probeChecked.get(data);
  if (ok === undefined) probeChecked.set(data, (ok = foeFaults(data, "").length === 0));
  return ok ? (data as unknown as FallFoe) : null;
}

/** A case's `mech.fall`; `{}` for a case that carries none. */
export function caseOf(game: Game, c: CaseId): FallCase {
  const data = game.content.cases[c]?.mech?.[FALL];
  return data !== undefined && caseFaults(data, "").length === 0 ? (data as unknown as FallCase) : {};
}

/** A keepsake's rule, or null for a relic that is no keepsake. */
export function keepsakeOf(game: Game, relic: RelicId): KeepsakeData | null {
  const data = game.content.relics[relic]?.mech;
  if (data === undefined || data === null || typeof data !== "object") return null;
  // PROBE ONLY (branch probe/take-or-skip): each keepsake's data is checked once, for speed.
  let ok = probeKeeps.get(data);
  if (ok === undefined) probeKeeps.set(data, (ok = keepsakeFaults(data, "").length === 0 && isRecord(data) && (FALL in data || INK in data)));
  return ok ? (data as unknown as KeepsakeData) : null;
}

/** The keepsakes the run holds, in the order it took them. */
export function keepsakesHeld(game: Game, run: RunState): readonly KeepsakeData[] {
  return run.relics.flatMap((r) => {
    const k = keepsakeOf(game, r);
    return k === null ? [] : [k];
  });
}

/** The fall's rules of the keepsakes the run holds (each `KeepsakeRule` under `fall`), in the order taken. */
export function fallKeepsakes(game: Game, run: RunState): readonly KeepsakeRule[] {
  return keepsakesHeld(game, run).flatMap((k) => (FALL in k ? [k[FALL]] : []));
}

// ---- building ---------------------------------------------------------------------------------------------------------

/**
 * A key of the contract's (content/keys.ts, content/cards.ts) as a content id. Core's ids take lower-case letters, digits
 * and underscores only (core ids.ts `isContentId`), and the contract's keys carry hyphens ("source-glow"), so each hyphen
 * is an underscore. Every id the fall makes from a key goes through this; once the keys are ids it changes nothing.
 */
export const idOf = (key: string): string => {
  // PROBE ONLY (branch probe/take-or-skip): each key is turned once, for speed.
  let id = probeIds.get(key);
  if (id === undefined) probeIds.set(key, (id = key.replaceAll("-", "_")));
  return id;
};
const probeIds = new Map<string, string>();

/** The one operation on a face: the PLAY of the fall, aimed with core's chosen target when the card is aimed. */
function playOp(aimed: boolean): CardFace["effect"][number] {
  return aimed ? { op: "mech", id: FALL, ev: PLAY, n: 0, target: { sel: "chosen" } } : { op: "mech", id: FALL, ev: PLAY, n: 0 };
}

/** The keywords a card's face carries in core: `pocket` always (promise 28); `exhaust` where its card stands on the floor. */
export function faceKeywords(kind: CardKind): CardFace["keywords"] {
  return kind === "trick" ? ["pocket"] : ["pocket", "exhaust"];
}

/**
 * The core card a named card is: both faces carry `pocket` and the one PLAY operation (aimed with core's chosen target
 * when `aim` is set), cost 0 (core spends no energy; the fall pays the mana), and `mech.fall` is its data. The pack and
 * the fixture build every card through this, so no card is built by hand.
 */
export function cardDefOf(key: string, card: NamedCard): CardDef {
  const face: CardFace = { cost: 0, keywords: faceKeywords(card.data.kind), effect: [playOp(card.data.aim !== undefined)] };
  return {
    id: cardId(idOf(key)),
    name: card.name,
    rarity: card.rarity,
    archetype: card.line === "starter" || card.line === "basic" ? "starter" : card.line === "bridge" ? "bridge" : "neutral",
    type: "skill",
    symbols: [],
    base: face,
    upgraded: face,
    mech: { [FALL]: card.data as unknown as Json },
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
    const faults = fallCardFaults(data, `${at}.mech.${FALL}`);
    out.push(...faults);
    if (faults.length > 0) continue;
    const fc = data as unknown as FallCard;
    for (const [tier, face] of [["base", def.base], ["upgraded", def.upgraded]] as const) {
      if (!face.keywords.includes("pocket")) out.push({ code: "fall.pocket", path: `${at}.${tier}.keywords`, message: `${def.name}'s ${tier} face does not carry pocket: the hand is kept by it alone (promise 28)` });
      const wantsExhaust = fc.kind !== "trick";
      if (face.keywords.includes("exhaust") !== wantsExhaust)
        out.push({ code: "fall.stands", path: `${at}.${tier}.keywords`, message: `${def.name}'s ${tier} face ${wantsExhaust ? "does not carry" : "carries"} exhaust: a ${fc.kind}'s card ${wantsExhaust ? "stands in the exhausted pile while it is on the floor (promise 29)" : "goes to the spent pile"}` });
      const [op, ...more] = face.effect;
      const aimed = fc.aim !== undefined;
      const one = op !== undefined && more.length === 0 && op.op === "mech" && op.id === FALL && op.ev === PLAY && (op.target?.sel === "chosen") === aimed;
      if (!one) out.push({ code: "fall.play-op", path: `${at}.${tier}.effect`, message: `${def.name}'s ${tier} face is not the one PLAY operation${aimed ? " aimed at a chosen foe" : ""}: the fall plays the whole card from its data` });
      if (face.cost !== 0) out.push({ code: "fall.energy", path: `${at}.${tier}.cost`, message: `${def.name}'s ${tier} face costs ${face.cost} energy: the fall pays its mana, and core spends no energy` });
    }
  }
  for (const [id, c] of Object.entries(game.content.cases)) {
    const data = c.mech?.[FALL];
    if (data !== undefined) out.push(...caseFaults(data, `cases.${id}.mech.${FALL}`));
  }
  for (const [id, r] of Object.entries(game.content.relics)) {
    if (r.mech !== undefined) out.push(...keepsakeFaults(r.mech, `relics.${id}.mech`));
  }
  return out;
}

// ---- the shapes, held ----------------------------------------------------------------------------------------------------

type Rec = { readonly [k: string]: Json };
const isRecord = (j: Json | undefined): j is Rec => j !== null && j !== undefined && typeof j === "object" && !Array.isArray(j);
const isWhole = (j: Json | undefined): boolean => typeof j === "number" && Number.isInteger(j) && j >= 0;
const fault = (path: string, message: string): MechFault => ({ code: "fall.data", path, message });

const KINDS: readonly CardKind[] = ["source", "follower", "trick"];
const PICKS = ["biggest", "smallest", "all", "self"];
const COUNTS = ["inks", "shoal", "fall", "putDown"];
const KEYWORDS: readonly Keyword["kw"][] = ["shoal", "through", "gulp", "rich", "tend", "shell"];
const STATICS: readonly Static["st"][] = ["shoalStrikers", "gulpBites", "ready", "ventFirst"];
const WHENS: readonly Trigger["when"][] = ["joins", "dies", "eats", "turnEnd", "survives", "strikes", "shoalStrike"];
const CLAUSES: readonly Clause["do"][] = ["damage", "pump", "fry", "daze", "feed", "sink", "eat", "double", "vent", "glow", "draw", "look", "mana", "away", "returnEaten", "inkLine"];
const KEEPSAKES_FALL: readonly string[] = ["firstDeathFeeds", "mostHealth", "combOfLight", "firstStrikerThrough", "hollowStone", "ventMore", "shoalMore", "blot", "firstStrikerFight", "alwaysGlow", ...POOL_KEEPSAKE_KINDS];

function amountFaults(a: Json | undefined, path: string): MechFault[] {
  if (isWhole(a)) return [];
  if (!isRecord(a)) return [fault(path, "an amount is a whole number or { base, each, per }")];
  const out: MechFault[] = [];
  if (!isWhole(a["each"])) out.push(fault(`${path}.each`, "each is a whole number"));
  if (a["base"] !== undefined && !isWhole(a["base"])) out.push(fault(`${path}.base`, "base is a whole number"));
  if (!COUNTS.includes(a["per"] as string)) out.push(fault(`${path}.per`, `per names a count the fall reads: ${COUNTS.join(", ")}`));
  return out;
}

function clauseFaults(c: Json, path: string): MechFault[] {
  if (!isRecord(c) || !CLAUSES.includes(c["do"] as Clause["do"])) return [{ code: "fall.clause", path, message: `a clause is one of the closed list: ${CLAUSES.join(", ")}` }];
  const n = (k: string): MechFault[] => (isWhole(c[k]) ? [] : [fault(`${path}.${k}`, `${k} is a whole number`)]);
  const pick = (): MechFault[] => (PICKS.includes(c["who"] as string) ? [] : [fault(`${path}.who`, `who is ${PICKS.join(", ")}`)]);
  switch (c["do"] as Clause["do"]) {
    case "damage":
      return [...amountFaults(c["n"], `${path}.n`), ...(["aimed", "hunter"].includes(c["to"] as string) ? [] : [fault(`${path}.to`, "damage goes to the aimed foe or the hunter")]), ...(c["rich"] === undefined ? [] : n("rich"))];
    case "pump":
      return [...pick(), ...amountFaults(c["power"], `${path}.power`), ...amountFaults(c["toughness"], `${path}.toughness`), ...(c["eatsIfLives"] === undefined ? [] : n("eatsIfLives"))];
    case "fry":
    case "feed":
    case "draw":
    case "look":
      return n("n");
    case "daze":
      return [...n("n"), ...(["dazzled", "grabbed"].includes(c["status"] as string) ? [] : [fault(`${path}.status`, "daze is dazzled or grabbed")]), ...(["aimed", "biggestKin"].includes(c["to"] as string) ? [] : [fault(`${path}.to`, "daze goes to the aimed kin or the biggest kin")])];
    case "sink":
      return pick();
    case "eat":
      return [...pick(), ...n("n")];
    case "vent":
      return c["n"] === "all" || c["n"] === "putDown" ? [] : amountFaults(c["n"], `${path}.n`);
    case "mana":
      return n("any");
    case "inkLine":
      return n("each");
    case "away":
      return c["draws"] === undefined ? [] : n("draws");
    case "double":
    case "glow":
    case "returnEaten":
      return [];
  }
}

const clausesFaults = (cs: Json | undefined, path: string): MechFault[] =>
  Array.isArray(cs) ? cs.flatMap((c, i) => clauseFaults(c, `${path}.${i}`)) : [fault(path, "clauses are a list")];

function faceFaults(f: Json | undefined, kind: string, path: string): MechFault[] {
  if (!isRecord(f)) return [fault(path, "a face is an object")];
  const out: MechFault[] = [];
  const cost = f["cost"];
  if (!isRecord(cost) || !isWhole(cost["generic"]) || !isRecord(cost["pips"])) out.push(fault(`${path}.cost`, "a cost is { generic, pips }"));
  else for (const [c, k] of Object.entries(cost["pips"])) if (!(COLOURS as readonly string[]).includes(c) || !isWhole(k)) out.push(fault(`${path}.cost.pips.${c}`, "a pip is a colour and a whole number"));
  const body = f["body"];
  if (kind === "follower" && (!isRecord(body) || !isWhole(body["power"]) || !isWhole(body["toughness"]) || (body["toughness"] as number) < 1)) out.push(fault(`${path}.body`, "a follower has a power and a toughness of 1 or more"));
  if (kind !== "follower" && body !== undefined) out.push(fault(`${path}.body`, `a ${kind} has no body`));
  if (f["keywords"] !== undefined) {
    if (!Array.isArray(f["keywords"])) out.push(fault(`${path}.keywords`, "keywords are a list"));
    else
      f["keywords"].forEach((k, i) => {
        const kw = isRecord(k) ? (k["kw"] as Keyword["kw"]) : undefined;
        if (kw === undefined || !KEYWORDS.includes(kw)) out.push({ code: "fall.keyword", path: `${path}.keywords.${i}`, message: `a keyword is one of ${KEYWORDS.join(", ")}` });
        else if (kw !== "shoal" && kw !== "through" && !isWhole((k as Rec)["n"])) out.push(fault(`${path}.keywords.${i}.n`, `${kw} takes a whole number`));
      });
  }
  if (f["does"] !== undefined) out.push(...clausesFaults(f["does"], `${path}.does`));
  if (kind === "trick" && f["does"] === undefined) out.push(fault(`${path}.does`, "a trick does something"));
  if (f["triggers"] !== undefined) {
    if (!Array.isArray(f["triggers"])) out.push(fault(`${path}.triggers`, "triggers are a list"));
    else
      f["triggers"].forEach((t, i) => {
        if (!isRecord(t) || !WHENS.includes(t["when"] as Trigger["when"])) out.push(fault(`${path}.triggers.${i}`, `a trigger fires on ${WHENS.join(", ")}`));
        else out.push(...clausesFaults(t["does"], `${path}.triggers.${i}.does`));
      });
  }
  if (f["statics"] !== undefined) {
    if (!Array.isArray(f["statics"])) out.push(fault(`${path}.statics`, "statics are a list"));
    else f["statics"].forEach((s, i) => (isRecord(s) && STATICS.includes(s["st"] as Static["st"]) ? undefined : out.push(fault(`${path}.statics.${i}`, `a lasting rule is one of ${STATICS.join(", ")}`))));
  }
  return out;
}

/** What does not parse of a card's `mech.fall`, by path. */
export function fallCardFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a card's fall data is an object")];
  const kind = j["kind"];
  if (!KINDS.includes(kind as CardKind)) return [fault(`${path}.kind`, `a card is a ${KINDS.join(", a ")}`)];
  const faces = j["faces"];
  if (!Array.isArray(faces) || faces.length !== 2) return [fault(`${path}.faces`, "a card has two faces, plain and practised")];
  const out = faces.flatMap((f, i) => faceFaults(f, kind as string, `${path}.faces.${i}`));
  const lasting = j["lasting"];
  if (lasting !== undefined) {
    if (!Array.isArray(lasting) || lasting.length !== 2) out.push(fault(`${path}.lasting`, "F7's lasting faces are two, plain and practised"));
    else out.push(...lasting.flatMap((f, i) => faceFaults(f, kind as string, `${path}.lasting.${i}`)));
  }
  if (kind === "source") {
    const s = j["source"];
    if (!isRecord(s) || !Array.isArray(s["colours"]) || s["colours"].length < 1 || s["colours"].length > 2 || !s["colours"].every((c) => (COLOURS as readonly string[]).includes(c as string)))
      out.push(fault(`${path}.source`, "a source gives one colour, or one of two for a seam"));
    else if (s["onLay"] !== undefined) out.push(...clausesFaults(s["onLay"], `${path}.source.onLay`));
  } else if (j["source"] !== undefined) out.push(fault(`${path}.source`, `a ${kind as string} is no source`));
  if (j["aim"] !== undefined && (kind !== "trick" || !["foe", "kin"].includes(j["aim"] as string))) out.push(fault(`${path}.aim`, "only a trick is aimed, at a foe or a kin"));
  return out;
}

function foeFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a foe's fall data is an object")];
  const out: MechFault[] = [];
  if (j["role"] !== "hunter" && j["role"] !== "kin") out.push(fault(`${path}.role`, "a foe is the hunter or a kin"));
  if (typeof j["family"] !== "string") out.push(fault(`${path}.family`, "a foe names its family"));
  if (!isWhole(j["power"])) out.push(fault(`${path}.power`, "a foe's power is a whole number"));
  for (const k of ["stings", "rich"]) if (j[k] !== undefined && !isWhole(j[k])) out.push(fault(`${path}.${k}`, `${k} is a whole number`));
  if (j["dark"] !== undefined && j["dark"] !== true) out.push(fault(`${path}.dark`, "dark is true or absent"));
  return out;
}

function caseFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [fault(path, "a case's fall data is an object")];
  const out: MechFault[] = [];
  if (j["fall"] !== undefined && !isWhole(j["fall"])) out.push(fault(`${path}.fall`, "the fall it opens on is a whole number"));
  if (j["kit"] !== undefined && j["kit"] !== true) out.push(fault(`${path}.kit`, "kit is true or absent"));
  if (j["deeds"] !== undefined && (!Array.isArray(j["deeds"]) || !j["deeds"].every((d) => ["together", "untouched", "crowd"].includes(d as string)))) out.push(fault(`${path}.deeds`, "a deed is together, untouched or crowd"));
  return out;
}

function keepsakeFaults(j: Json, path: string): MechFault[] {
  if (!isRecord(j)) return [];
  const rule = j[FALL];
  if (rule === undefined) return [];
  if (!isRecord(rule) || !KEEPSAKES_FALL.includes(rule["k"] as string)) return [{ code: "fall.keepsake", path: `${path}.${FALL}`, message: `a keepsake of the fall's names one of its rules: ${KEEPSAKES_FALL.join(", ")}` }];
  return Object.entries(rule)
    .filter(([k]) => k !== "k")
    .flatMap(([k, v]) => (isWhole(v) ? [] : [fault(`${path}.${FALL}.${k}`, `${k} is a whole number`)]));
}
