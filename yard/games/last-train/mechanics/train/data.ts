// The train's data on content, read at the boundary: `mech.train` on a card, an enemy and a case (types.ts `CardData`,
// `FoeData`, `CaseData`) and a fitting's rules on its relic, parsed once and held by the module's `check`. Nothing else in
// the module reads a content definition's `mech` field but bolted.ts, for a relic's rules.
//
// The check lists, each as a `MechFault`: a card but the Cinder with no train data, or with data that does not parse (an
// act that is not said in the language, a tier missing, a sentence of its own whose numbers are not its acts'); a card
// whose chassis face is not the one `play` operation (cards.ts `faceAt`), or whose aim differs from its Play side's acts
// (an aimed face that does nothing to one foe; a Play side that Flags its target on a face with none); a fitting whose
// rules do not parse, or a rider or a debt of content/riders.ts; an enemy with no train data, or one that builds, calls or becomes a foe the game lacks; an enemy
// move's `mech` operation whose `ev` is no `TrainEnemyEv`; an attack flag that names no carriage the train knows; a case
// with no trouble mark; a fitting of content/keys.ts the content lacks.
//
// A word that no row is written for yet (rows.ts) is no fault here: a card may stand in the content before the word it
// waits for does, and it throws "not built: <name>" where it is read.
//
// Junk carries no data (core's junk has no `mech`): the Cinder and the hard setting's junk are the ash's and the
// chassis's, and the train reads them by their id.

import type { CardDef, CardFace, CaseDef, CaseId, Difficulty, Effect, EnemyDef, EnemyId, Game, Json, MechFault, Op, RelicDef } from "../../../../packages/core/src/index.ts";
import { FITTING_KEYS } from "../../content/keys.ts";
import type { Help, Rider } from "../../content/riders.ts";
import { OWED, RIDERS } from "../../content/riders.ts";
import type { CardData, CaseData, FoeData, FoeDataOfBoth, FoeRole, OwnWords, TrainTuning } from "../types.ts";
import { PAINTS, ROUTES, THROUGH, TRAIN, TROUBLES, flatActs } from "../types.ts";
import { aimsAtTarget, doneAsPlayed, needsTarget } from "./cards.ts";
import { isFoeCar } from "./foe-words/cars.ts";
import { foeWordOf } from "./foe-words/table.ts";
import { ownProblem } from "./own.ts";
import { inDeckProblem, isObj, placeProblem, rulesProblem, sideProblem, whole } from "./shape.ts";

const ROLE: Readonly<Record<FoeRole, true>> = { hangman: true, hook: true, town: true, model: true, house: true, devil: true, herd: true };

type Raw = Readonly<Record<string, unknown>>;
const some = (x: unknown): boolean => whole(x) && x >= 1;
const optional = (raw: Raw, field: string, ok: (x: unknown) => boolean): boolean => raw[field] === undefined || ok(raw[field]);

// ---- a card ----------------------------------------------------------------------------------------------------------

/** What says whether each part of a card is said in the language: its two sides, and what it does by being in the deck. */
const PARTS = {
  inDeck: inDeckProblem,
  played: (acts: unknown) => sideProblem(acts, "played"),
  coupled: (acts: unknown) => sideProblem(acts, "coupled"),
} as const;

/** Why a part of a card at both tiers is not said in the language, or its own sentence is not its acts', or null. */
function byTierProblem(x: unknown, side: keyof typeof PARTS, own: OwnWords | undefined): string | null {
  if (!Array.isArray(x) || x.length !== 2) return `its ${side} acts are not given at both tiers`;
  for (const [tier, acts] of x.entries()) {
    const problem = PARTS[side](acts) ?? (own === undefined ? null : ownProblem(typeof own === "string" ? own : own[tier as 0 | 1], acts));
    if (problem !== null) return problem;
  }
  return null;
}

/** Whether a card's own sentences are given as sentences: for a part of it, one or one for each tier. */
const ownShape = (own: unknown): own is NonNullable<CardData["own"]> =>
  isObj(own) && Object.entries(own).every(([side, x]) => Object.hasOwn(PARTS, side) && (typeof x === "string" || (Array.isArray(x) && x.length === 2 && x.every((s) => typeof s === "string"))));

/** Why a card's train data does not parse, or null. */
function cardDataProblem(raw: Json | undefined): string | null {
  if (raw === undefined) return "it carries no train data (mech.train): the train words and plays every card";
  if (!isObj(raw)) return "its train data is not an object";
  if (typeof raw["key"] !== "string" || raw["key"] === "") return "its train data names no kind (key)";
  if (!PAINTS.includes(raw["paint"] as never)) return `its paint ${String(raw["paint"])} is none of ${PAINTS.join(", ")}`;
  if (!optional(raw, "route", (x) => ROUTES.includes(x as never))) return `its route ${String(raw["route"])} is none of ${ROUTES.join(", ")}`;
  if (!optional(raw, "bottle", (x) => x === true)) return "its bottle is not true";
  if (!optional(raw, "owner", (x) => x === "LN216" || x === "LN217")) return `its owner row ${String(raw["owner"])} is neither LN216 nor LN217`;
  const own = raw["own"];
  if (own !== undefined && !ownShape(own)) return "its own words are not a sentence for a side, or one for each tier";
  if (!optional(raw, "lays", (x) => Array.isArray(x) && x.length === 2 && x.every((n) => n === null || whole(n)))) return "what coupling it costs is not a whole number, or none, for each tier";
  return (raw["inDeck"] === undefined ? null : byTierProblem(raw["inDeck"], "inDeck", own?.inDeck)) ?? byTierProblem(raw["played"], "played", own?.played) ?? byTierProblem(raw["coupled"], "coupled", own?.coupled);
}

const cards = new WeakMap<CardDef, CardData | null>();

/** A card's train data, or null for a card that carries none (the Cinder) or whose data does not parse. */
export function cardData(card: CardDef): CardData | null {
  const known = cards.get(card);
  if (known !== undefined) return known;
  const raw = card.type === "junk" ? undefined : card.mech?.[TRAIN];
  const data = cardDataProblem(raw) === null ? (raw as unknown as CardData) : null;
  cards.set(card, data);
  return data;
}

/** What coupling a card that costs `cost` takes by itself: its own price where it has one, else its cost, and never less than the train's least. `d`: its data, null for one that has none. */
export const layPriceOf = (d: CardData | null, tier: 0 | 1, cost: number, t: TrainTuning): number => d?.lays?.[tier] ?? Math.max(cost, t.layFloor);

// ---- a foe -----------------------------------------------------------------------------------------------------------

const TOWN_HARD = (x: unknown): boolean => isObj(x) && some(x["hp"]) && whole(x["step"]) && whole(x["shell"]);
const TOWN = (x: unknown): boolean => isObj(x) && typeof x["model"] === "string" && TOWN_HARD(x) && optional(x, "harder", whole) && optional(x, "hard", TOWN_HARD);
/** Another foe a foe brings or becomes: its kind, its health, and on Hard. */
const OTHER = (x: unknown): boolean => isObj(x) && typeof x["foe"] === "string" && some(x["hp"]) && optional(x, "hard", some) && optional(x, "strength", some);

/** A foe's own words, each with what it must be. */
const FOE: Readonly<Record<Exclude<keyof FoeData, "at">, readonly [(x: unknown) => boolean, string]>> = {
  smoke: [(x) => x === true, "true"],
  inWay: [(x) => x === true, "true"],
  air: [(x) => x === true, "true"],
  role: [(x) => typeof x === "string" && Object.hasOwn(ROLE, x), "a boss's part, or herd"],
  town: [TOWN, "a model, a health of 1 or more, a step and a shell"],
  pricks: [some, "a health of 1 or more"],
  flees: [(x) => x === true, "true"],
  mad: [some, "a Strength of 1 or more"],
  herd: [(x) => isObj(x) && some(x["stampede"]) && some(x["spared"]), "a stampede and the cows that are spared"],
  calls: [OTHER, "a foe and a health of 1 or more"],
  then: [OTHER, "a foe and a health of 1 or more"],
  throws: [OTHER, "a foe and a health of 1 or more"],
  keeps: [(x) => typeof x === "string", "a foe"],
  mends: [(x) => x === true, "true"],
  twice: [(x) => x === true, "true"],
  beside: [(x) => isObj(x) && some(x["n"]), "how many of your places are beside it as the fight starts, 1 or more"],
  moon: [(x) => isObj(x) && Array.isArray(x["counts"]) && x["counts"].length > 0 && x["counts"].every(whole) && some(x["kept"]) && optional(x, "hard", some), "how many times a hit counts at each of its moves, and the damage a kept card adds to its own, 1 or more"],
  bets: [(x) => isObj(x) && some(x["first"]) && some(x["step"]) && optional(x, "hard", some), "a first bet and a step of 1 or more"],
  bottles: [(x) => Array.isArray(x) && x.length > 0 && x.every((r) => Array.isArray(r) && r.length > 0 && r.every((b) => typeof b === "string")), "the bottles of each turn"],
  quick: [(x) => x === true, "true"],
  parting: [(x) => x === true, "true"],
  sings: [(x) => isObj(x) && some(x["move"]) && some(x["health"]), "the place of its song in its order and the health it gives, 1 or more"],
  behind: [some, "how many of its kind wait behind it, 1 or more"],
  past: [(x) => x === true, "true"],
  bursts: [(x) => isObj(x) && some(x["at"]) && some(x["step"]) && some(x["per"]), "how many Cinders, how many more each time, and the health each costs it, all 1 or more"],
};

/** Why a foe's train data does not parse, or null. */
function foeDataProblem(raw: Json | undefined): string | null {
  if (raw === undefined) return "it carries no train data (mech.train): every foe stands Ahead, Alongside or Aboard";
  if (!isObj(raw)) return "its train data is not an object";
  if (!TROUBLES.includes(raw["at"] as never)) return `it stands ${String(raw["at"])}, none of ${TROUBLES.join(", ")}`;
  const { at: _at, hard = {}, ...both } = raw;
  if (!isObj(hard)) return "what it has on Hard alone is not an object";
  for (const own of [both, hard] as const) {
    for (const [field, [ok, what]] of Object.entries(FOE)) if (!optional(own, field, ok)) return `its ${field} is ${JSON.stringify(own[field])}, not ${what}`;
    const more = Object.keys(own).find((k) => !Object.hasOwn(FOE, k));
    if (more !== undefined) return `it says ${more}, nothing a foe has`;
  }
  if (raw["role"] === "town" && raw["town"] === undefined) return "it is the Company Town and says no model to build (town)";
  if ((raw["role"] === "herd") !== (raw["herd"] !== undefined)) return "a herd says its part (role) and what its fall and its sparing do (herd), both";
  return null;
}

/** An enemy's train data as written, and with its numbers on Hard. */
type Foes = { readonly regular: FoeData | null; readonly hard: FoeData | null };
const foes = new WeakMap<EnemyDef, Foes>();

/** Another foe at the health it has on Hard. */
const onHard = <T extends { readonly hp: number; readonly hard?: number }>(other: T): T => (other.hard === undefined ? other : { ...other, hp: other.hard });

function read(enemy: EnemyDef): Foes {
  let data = foes.get(enemy);
  if (data === undefined) {
    const raw = enemy.mech?.[TRAIN];
    foes.set(enemy, (data = foeDataProblem(raw) === null ? eachOf(raw as unknown as FoeDataOfBoth) : { regular: null, hard: null }));
  }
  return data;
}

/** Its data taken apart by difficulty. */
function eachOf({ hard: alone, ...regular }: FoeDataOfBoth): Foes {
  return {
    regular,
    hard: {
      ...regular,
      ...alone,
      ...(regular.town?.hard === undefined ? {} : { town: { ...regular.town, ...regular.town.hard } }),
      ...(regular.calls === undefined ? {} : { calls: onHard(regular.calls) }),
      ...(regular.then === undefined ? {} : { then: onHard(regular.then) }),
      ...(regular.bets === undefined ? {} : { bets: { ...regular.bets, first: regular.bets.hard ?? regular.bets.first } }),
      ...(regular.throws === undefined ? {} : { throws: onHard(regular.throws) }),
      ...(regular.moon === undefined ? {} : { moon: { ...regular.moon, kept: regular.moon.hard ?? regular.moon.kept } }),
    },
  };
}

/** An enemy's train data, or null. */
export const foeData = (enemy: EnemyDef): FoeData | null => read(enemy).regular;

/** An enemy's train data by its id as a fight reads it, its numbers those of the difficulty played, or null for one the game lacks or that carries none. */
export function foeDataOf(game: Game, enemy: EnemyId, difficulty: Difficulty = "regular"): FoeData | null {
  const def = game.content.enemies[enemy];
  if (def === undefined) return null;
  return read(def)[difficulty === "hard" ? "hard" : "regular"];
}

// ---- a case ----------------------------------------------------------------------------------------------------------

/** A case's train data, or null. */
function caseData(c: CaseDef): CaseData | null {
  const raw = c.mech?.[TRAIN];
  if (!isObj(raw) || !TROUBLES.includes(raw["trouble"] as never)) return null;
  if (!optional(raw, "bringsBackCar", (x) => x === true)) return null;
  return raw as unknown as CaseData;
}

/** A case's train data by its id, or null. */
export function caseDataOf(game: Game, c: CaseId): CaseData | null {
  const def = game.content.cases[c];
  return def === undefined ? null : caseData(def);
}

const tables = new WeakMap<Game["content"], ReadonlyMap<string, CardData>>();

/** Every card kind's train data in this game, by its key (`CardData.key`): what `TrainCtx.data` reads. */
export function dataOf(game: Game): (key: string) => CardData | null {
  let table = tables.get(game.content);
  if (table === undefined) {
    const m = new Map<string, CardData>();
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(def);
      if (d !== null && !m.has(d.key)) m.set(d.key, d);
    }
    table = m;
    tables.set(game.content, table);
  }
  const t = table;
  return (key) => t.get(key) ?? null;
}

// ---- the check -------------------------------------------------------------------------------------------------------

const fault = (code: string, path: string, message: string): MechFault => ({ code: `train.${code}`, path, message });

/** Whether a chassis face is the one `play` operation that hands the card to the train; and whether it is aimed. */
function faceShape(face: CardFace): { readonly ok: boolean; readonly aimed: boolean } {
  const [op, ...rest] = face.effect;
  if (op === undefined || rest.length > 0 || op.op !== "mech" || op.id !== TRAIN || op.ev !== "play" || op.n !== 0) return { ok: false, aimed: false };
  if (op.target !== undefined && op.target.sel !== "chosen") return { ok: false, aimed: false };
  return { ok: true, aimed: op.target !== undefined };
}

/** A card's faults: its data, its two chassis faces, and each face's aim at each tier. */
function cardFaults(def: CardDef): MechFault[] {
  if (def.type === "junk") return [];
  const path = `cards.${def.id}`;
  const problem = cardDataProblem(def.mech?.[TRAIN]);
  if (problem !== null) return [fault("card-data", `${path}.mech.${TRAIN}`, `${def.name}: ${problem}`)];
  const data = def.mech![TRAIN] as unknown as CardData;
  const out: MechFault[] = [];
  ([["base", def.base, 0], ["upgraded", def.upgraded, 1]] as const).forEach(([name, face, tier]) => {
    const shape = faceShape(face);
    if (!shape.ok) {
      out.push(fault("face", `${path}.${name}`, `${def.name}'s ${name} face is not the one operation that hands the card to the train ({ op: "mech", id: "${TRAIN}", ev: "play", n: 0 })`));
      return;
    }
    const played = doneAsPlayed(data.played[tier]);
    if (shape.aimed && !played.some(aimsAtTarget)) out.push(fault("aim", `${path}.${name}`, `${def.name} is aimed at a foe at tier ${tier}, and its Play side does nothing to the foe it is aimed at`));
    if (!shape.aimed && played.some(needsTarget)) out.push(fault("aim", `${path}.${name}`, `${def.name}'s Play side at tier ${tier} does something to a foe the player picks, and the card is aimed at no one`));
  });
  return out;
}

/** A fitting's faults: its rules, and its own sentence beside them. A Berth has no rules, and its sentence names no number. */
function relicFaults(def: RelicDef): MechFault[] {
  if (def.mech === undefined) return [];
  const path = `relics.${def.id}.mech`;
  if (!isObj(def.mech)) return [fault("fitting-rules", path, `${def.name}: what it carries for the train is not its rules`)];
  const { rules, says } = def.mech as { readonly rules?: unknown; readonly says?: unknown };
  const problem = rulesProblem(rules) ?? (says === undefined || (rules as readonly unknown[]).length === 0 ? null : typeof says === "string" ? ownProblem(says, rules as never) : "its own words are not a sentence");
  return problem === null ? [] : [fault("fitting-rules", path, `${def.name}: ${problem}`)];
}

/** The faults of a rider's own carriage, and of what stays of her help beside it: its rules, and its sentence beside them. */
export function ownCarriageFaults(key: string, { carriage, keeps }: Pick<Rider, "carriage" | "keeps">): MechFault[] {
  const of = (what: "carriage" | "keeps", help: Help | undefined, wrong: (rules: unknown) => string | null): MechFault[] => {
    const problem = help === undefined ? null : (wrong(help.rules) ?? ownProblem(help.says, help.rules));
    return problem === null ? [] : [fault("rider", `riders.${key}.${what}`, `${key}'s ${what}: ${problem}`)];
  };
  return [...of("carriage", carriage, placeProblem), ...of("keeps", keeps, rulesProblem)];
}

/** Every operation of an effect, those an `if` holds included. */
function flatOps(effect: Effect): Op[] {
  return effect.flatMap((op): Op[] => (op.op === "if" ? [op, ...flatOps(op.then), ...flatOps(op.else)] : [op]));
}

/** Whether a word on an attack is the train's own and is none it knows. */
const strayFlag = (flag: string): boolean => (flag.startsWith("car:") ? !isFoeCar(flag.slice("car:".length)) : flag.startsWith(THROUGH) && flag !== THROUGH);

/** An enemy's faults: its data, the foes it builds, calls or becomes, and the train's words on each of its moves. */
function enemyFaults(game: Game, def: EnemyDef): MechFault[] {
  const path = `enemies.${def.id}`;
  const out: MechFault[] = [];
  const problem = foeDataProblem(def.mech?.[TRAIN]);
  if (problem !== null) out.push(fault("foe-data", `${path}.mech.${TRAIN}`, `${def.name}: ${problem}`));
  else {
    const { town, calls, then, throws, keeps, bottles } = foeData(def)!;
    for (const key of new Set(bottles?.flat())) if (dataOf(game)(key)?.bottle !== true) out.push(fault("foe-bottle", `${path}.mech.${TRAIN}.bottles`, `${def.name} hands out ${key}, which is no bottle of the game`));
    const others = [["town-model", "town.model", town?.model, "builds"], ["foe-other", "calls.foe", calls?.foe, "calls"], ["foe-other", "then.foe", then?.foe, "becomes"], ["foe-other", "throws.foe", throws?.foe, "throws"], ["foe-other", "keeps", keeps, "keeps carriages for"]] as const;
    for (const [code, where, foe, does] of others) if (foe !== undefined && game.content.enemies[foe as EnemyId] === undefined) out.push(fault(code, `${path}.mech.${TRAIN}.${where}`, `${def.name} ${does} ${foe}, which is no enemy of the game`));
  }
  for (const action of def.pattern.actions) {
    for (const op of flatOps(action.effect)) {
      if (op.op === "mech" && op.id === TRAIN) {
        if (foeWordOf(op.ev) === null) out.push(fault("enemy-ev", `${path}.${action.id}`, `${def.name}'s ${action.name} says ${op.ev} to the train, a word it does not hear (types.ts TrainEnemyEv)`));
        else if (!whole(op.n)) out.push(fault("enemy-ev", `${path}.${action.id}`, `${def.name}'s ${action.name} says ${op.ev} to the train with ${JSON.stringify(op.n)}, not a whole number`));
      }
      if (op.op === "attack") for (const flag of op.flags ?? []) if (strayFlag(flag)) out.push(fault("car-flag", `${path}.${action.id}`, `${def.name}'s ${action.name} aims at ${flag}, no carriage the train names`));
    }
  }
  return out;
}

/** The train's faults in the game's content (the module's `check`), as the header lists them. */
export function trainCheck(game: Game): readonly MechFault[] {
  const c = game.content;
  const out: MechFault[] = [];
  const keys = new Map<string, string>();
  for (const def of Object.values(c.cards)) {
    out.push(...cardFaults(def));
    const d = cardData(def);
    if (d === null) continue;
    const first = keys.get(d.key);
    if (first !== undefined) out.push(fault("card-key", `cards.${def.id}.mech.${TRAIN}.key`, `${def.name} and ${first} carry one kind, ${d.key}: the train reads a card by its kind`));
    else keys.set(d.key, def.name);
  }
  for (const def of Object.values(c.relics)) out.push(...relicFaults(def));
  for (const [key, { rules }] of Object.entries({ ...RIDERS, ...OWED })) {
    const problem = rulesProblem(rules);
    if (problem !== null) out.push(fault("rider", `riders.${key}`, `${key}: ${problem}`));
  }
  for (const [key, rider] of Object.entries(RIDERS)) out.push(...ownCarriageFaults(key, rider));
  for (const def of Object.values(c.enemies)) out.push(...enemyFaults(game, def));
  for (const def of Object.values(c.cases)) {
    if (caseData(def) === null) out.push(fault("case-data", `cases.${def.id}.mech.${TRAIN}`, `${def.name} has no trouble mark (mech.train.trouble: ${TROUBLES.join(", ")})`));
  }
  for (const key of FITTING_KEYS) {
    if (c.relics[key as never] === undefined) out.push(fault("fitting", `relics.${key}`, `the fitting ${key} is not among the game's relics`));
  }
  return out;
}
