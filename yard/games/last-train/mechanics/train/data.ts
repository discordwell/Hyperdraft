// The train's data on content, read at the boundary (unit `module`): `mech.train` on a card, an enemy and a case
// (types.ts `CardData`, `FoeData`, `CaseData`), parsed once and held by the module's `check`. Nothing else in the module
// reads a content definition's `mech` field.
//
// The check lists, each as a `MechFault`: a card but the Cinder with no train data, or with data that does not parse
// (an unknown act, a tier missing, an act where it can do nothing or would never end); a card whose chassis face is not
// the one `play` operation (cards.ts `faceAt`), or whose aim differs from its Played acts (an aimed face that does
// nothing to one foe; a `flag` of the target on a face with none); an enemy with no train data, or a `town` foe whose
// model is not an enemy of the game; an enemy move's `mech` operation whose `ev` is no `TrainEnemyEv`; an attack flag
// that is a `car:` word but no `CarFlag`; a case with no trouble mark; a fitting of content/keys.ts the content lacks.
//
// Junk carries no data (core's junk has no `mech`): the Cinder and the hard setting's junk are the ash's and the
// chassis's, and the train reads them by their id.

import type { CardDef, CardFace, CaseDef, CaseId, Difficulty, Effect, EnemyDef, EnemyId, Game, Json, MechFault, Op } from "../../../../packages/core/src/index.ts";
import type { Act, CardData, CarName, CaseData, FoeData, FoeRole, Hears, Tally, TrainEnemyEv } from "../types.ts";
import { CAR_FLAGS, PAINTS, ROUTES, TRAIN, TROUBLES } from "../types.ts";
import { FITTING_KEYS } from "../../content/keys.ts";

// ---- the words each field may hold, each table exhaustive over its type ----------------------------------------------

const TALLY: Readonly<Record<Tally, true>> = { repeatsRun: true, repeatsTurn: true, drawnPast: true, named: true, cinders: true, cardsPlayed: true, heatCars: true, heatRun: true, hitCars: true };
const CAR_NAME: Readonly<Record<CarName, true>> = { ahead: true, behind: true, rear: true, front: true };
const HEARS: Readonly<Record<Hears, true>> = { carHit: true, thirdDraw: true, thirdPast: true, carHeat: true, lost: true, cardPlayed: true, burned: true, stopped: true };
/** What a carriage that hears it may answer by activating once more (`again`): a carriage's own hit or Heat would set it off for ever, and one that is gone has no turn. */
const AGAIN: Readonly<Record<Hears, boolean>> = { carHit: false, carHeat: false, lost: false, thirdDraw: true, thirdPast: true, cardPlayed: true, burned: true, stopped: true };
const ROLE: Readonly<Record<FoeRole, true>> = { hangman: true, hook: true, town: true, model: true, devil: true };
const ENEMY_EV: Readonly<Record<TrainEnemyEv, true>> = { drag: true, "board:rear": true, "board:front": true, "board:third": true, hook: true, pull: true, town: true, "light:front": true, "light:hardest": true };

const has = <K extends string>(table: Readonly<Record<K, true>>, x: unknown): x is K => typeof x === "string" && Object.hasOwn(table, x);
const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
const whole = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
/** A count of times, turns, cows or carriages: a whole number of 1 or more. */
const count = (x: unknown): boolean => whole(x) && x >= 1;
const amountOk = (x: unknown): boolean => typeof x === "number" && Number.isFinite(x) && x >= 0;

/** Where an act stands: its face, and the `on` it is under (null at the face's top). */
type ActAt = { readonly face: "played" | "coupled"; readonly under: Hears | null };

/** Why a list of acts does not parse, or null: the first problem, in the train's words. */
function actsProblem(x: unknown, where: ActAt): string | null {
  if (!Array.isArray(x)) return "its acts are not a list";
  for (const a of x) {
    const p = actProblem(a, where);
    if (p !== null) return p;
  }
  return null;
}

/** Why one act does not parse, or null. */
function actProblem(a: unknown, where: ActAt): string | null {
  if (!isObj(a)) return "an act is not an object";
  const k = a["do"];
  const num = (field: string): string | null => (amountOk(a[field]) ? null : `its ${String(k)}'s ${field} is not a number of 0 or more`);
  const some = (field: string, optional: boolean): string | null => ((a[field] === undefined && optional) || count(a[field]) ? null : `its ${String(k)}'s ${field} is not a whole number of 1 or more`);
  const only = (field: string, value: Json): string | null => (a[field] === undefined || a[field] === value ? null : `its ${String(k)}'s ${field} is not ${JSON.stringify(value)}`);
  const tally = (): string | null => (has(TALLY, a["per"]) ? null : `its ${String(k)} counts ${String(a["per"])}, no tally the train keeps`);
  const sub = (field: string, optional: boolean): string | null => (a[field] === undefined && optional ? null : actsProblem(a[field], where));
  const coupled = (what: string): string | null => (where.face === "coupled" ? null : `${what} on a Played face: only a coupled card stands on the train`);
  const activates = k === "fire" || k === "fireAll" || k === "swap" || k === "highball";
  if (activates && where.under !== null && where.under !== "lost") return `a ${k} under a carriage that hears ${where.under}: what a carriage does as it hears activates nothing (3.3)`;
  switch (k) {
    case "hit":
      return num("n") ?? some("times", true) ?? sub("fells", true);
    case "hitAll":
    case "block":
    case "draw":
    case "energy":
    case "throw":
      return num("n");
    case "hitPer":
      return num("n") ?? tally() ?? only("all", true);
    case "blockPer":
    case "drawPer":
    case "heatPer":
      return num("n") ?? tally();
    case "blast":
      if (a["part"] !== "all" && a["part"] !== "half" && !count(a["part"])) return "its blast spends neither all, nor half, nor up to a whole number of 1 or more";
      return num("per") ?? (a["plus"] === undefined ? null : num("plus"));
    case "ram":
      return a["lose"] === "all" || a["lose"] === "half" || a["lose"] === "none" ? num("bps") : "its ram loses neither all of the Block, nor half, nor none";
    case "flag":
      return some("n", false) ?? only("all", true);
    case "heat":
      return num("n") ?? (a["ifAhead"] === undefined ? null : (num("ifAhead") ?? coupled("a heat with ifAhead")));
    case "doubleHeat":
      return only("by", 3);
    case "boiler":
      return null;
    case "fireAll":
      return some("times", true);
    case "highball":
      return only("clean", true);
    case "spend":
      return num("heat") ?? sub("then", false) ?? sub("else", true);
    case "fire":
    case "loose":
      return has(CAR_NAME, a["car"]) ? (k === "fire" ? some("times", true) : null) : `its ${k} names ${String(a["car"])}, no carriage the train names`;
    case "uncouple":
      if (!has(CAR_NAME, a["car"])) return `its uncouple names ${String(a["car"])}, no carriage the train names`;
      return a["to"] === "hand" || a["to"] === "discard" ? sub("then", true) : "its uncouple sends the card neither to the hand nor to the discard pile";
    case "swap":
      return (a["which"] === "ends" || a["which"] === "sides") && typeof a["fire"] === "boolean" ? only("again", true) : "its swap names neither the ends nor the sides, or doesn't say whether both activate";
    case "again":
      return where.under !== null && AGAIN[where.under] ? null : `an again ${where.under === null ? "under no on" : `under an on that hears ${where.under}`}: a carriage activates once more only as it hears a card played, a draw, a Cinder burned or a hit stopped`;
    case "cows":
      if (a["on"] !== "self" && !has(CAR_NAME, a["on"])) return `its cows climb aboard ${String(a["on"])}, no carriage the train names`;
      return some("n", false) ?? (a["on"] === "self" ? coupled("cows aboard this carriage") : null);
    case "light":
      if (a["which"] === "rear") return some("n", false);
      return a["which"] === "ahead" || a["which"] === "sides" ? coupled(`a light of ${a["which"] === "ahead" ? "the carriage ahead" : "the carriages on either side"}`) : `its light names ${String(a["which"])}: neither the rear, the one ahead, nor both sides`;
    case "burn":
      return a["n"] === 1 || a["n"] === "all" ? (sub("each", false) ?? sub("else", true)) : "its burn burns neither one Cinder nor every one";
    case "if": {
      const when = a["when"];
      const known = isObj(when) && (when["is"] === "repeated" || (when["is"] === "heat" && amountOk(when["n"])));
      return known ? (sub("then", false) ?? sub("else", true)) : "its if asks neither for a repeat this turn nor for a number of Heat";
    }
    case "on":
      if (where.under !== null) return "an on under an on";
      if (!has(HEARS, a["hears"])) return `its on hears ${String(a["hears"])}, nothing the train says`;
      if (a["first"] !== undefined && a["hears"] !== "cardPlayed") return "its on's first counts cards played, and it hears something else";
      return coupled("an on") ?? some("first", true) ?? actsProblem(a["then"], { face: "coupled", under: a["hears"] });
    default:
      return `an unknown act ${JSON.stringify(k)}`;
  }
}

/** Why a face's acts at both tiers do not parse, or null. */
function byTierProblem(x: unknown, face: "played" | "coupled"): string | null {
  if (!Array.isArray(x) || x.length !== 2) return `its ${face} acts are not given at both tiers`;
  return actsProblem(x[0], { face, under: null }) ?? actsProblem(x[1], { face, under: null });
}

/** Why a card's train data does not parse, or null. */
function cardDataProblem(raw: Json | undefined): string | null {
  if (raw === undefined) return "it carries no train data (mech.train): the train words and plays every card";
  if (!isObj(raw)) return "its train data is not an object";
  if (typeof raw["key"] !== "string" || raw["key"] === "") return "its train data names no kind (key)";
  if (!PAINTS.includes(raw["paint"] as never)) return `its paint ${String(raw["paint"])} is none of ${PAINTS.join(", ")}`;
  if (raw["route"] !== undefined && !ROUTES.includes(raw["route"] as never)) return `its route ${String(raw["route"])} is none of ${ROUTES.join(", ")}`;
  if (raw["owner"] !== undefined && raw["owner"] !== "LN216" && raw["owner"] !== "LN217") return `its owner row ${String(raw["owner"])} is neither LN216 nor LN217`;
  return byTierProblem(raw["played"], "played") ?? byTierProblem(raw["coupled"], "coupled");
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

/** Why a foe's train data does not parse, or null. */
function foeDataProblem(raw: Json | undefined): string | null {
  if (raw === undefined) return "it carries no train data (mech.train): every foe stands Ahead, Alongside or Aboard";
  if (!isObj(raw)) return "its train data is not an object";
  if (!TROUBLES.includes(raw["at"] as never)) return `it stands ${String(raw["at"])}, none of ${TROUBLES.join(", ")}`;
  if (raw["smoke"] !== undefined && raw["smoke"] !== true) return "its smoke is not true";
  if (raw["inWay"] !== undefined && raw["inWay"] !== true) return "its inWay is not true";
  if (raw["role"] !== undefined && !has(ROLE, raw["role"])) return `its part ${String(raw["role"])} is no boss's part`;
  const town = raw["town"];
  if (town !== undefined) {
    if (!isObj(town) || typeof town["model"] !== "string" || !(whole(town["hp"]) && town["hp"] >= 1) || !whole(town["step"]) || !whole(town["shell"])) return "its town is not a model, a health of 1 or more, a step and a shell";
  }
  if (raw["role"] === "town" && town === undefined) return "it is the Company Town and says no model to build (town)";
  return null;
}

/** An enemy's train data, or null. */
export function foeData(enemy: EnemyDef): FoeData | null {
  const raw = enemy.mech?.[TRAIN];
  return foeDataProblem(raw) === null ? (raw as unknown as FoeData) : null;
}

/** A case's train data, or null. */
export function caseData(c: CaseDef): CaseData | null {
  const raw = c.mech?.[TRAIN];
  if (!isObj(raw) || !TROUBLES.includes(raw["trouble"] as never)) return null;
  if (raw["bringsBackCar"] !== undefined && raw["bringsBackCar"] !== true) return null;
  return raw as unknown as CaseData;
}

/** An enemy's train data by its id, its Town's numbers those of the difficulty played, or null for one the game lacks or that carries none. */
export function foeDataOf(game: Game, enemy: EnemyId, difficulty: Difficulty = "regular"): FoeData | null {
  const def = game.content.enemies[enemy];
  const data = def === undefined ? null : foeData(def);
  return difficulty === "hard" && data?.town?.hard !== undefined ? { ...data, town: { ...data.town, ...data.town.hard } } : data;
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

/** Every act of a list, those inside another included (what a spend, a burn, an if, an on, an uncouple or a felling hit then does). */
export function flatActs(acts: readonly Act[]): Act[] {
  return acts.flatMap((a): Act[] => {
    switch (a.do) {
      case "hit":
        return [a, ...flatActs(a.fells ?? [])];
      case "spend":
      case "if":
        return [a, ...flatActs(a.then), ...flatActs(a.else ?? [])];
      case "burn":
        return [a, ...flatActs(a.each), ...flatActs(a.else ?? [])];
      case "on":
        return [a, ...flatActs(a.then)];
      case "uncouple":
        return [a, ...flatActs(a.then ?? [])];
      default:
        return [a];
    }
  });
}

/** An act that needs the foe the player picks on a Played face: a flag of one foe (a hit with none lands where the train aims). */
const needsTarget = (a: Act): boolean => a.do === "flag" && a.all !== true;
/** An act a Played face does to its target. */
const aimsAtTarget = (a: Act): boolean => needsTarget(a) || a.do === "hit" || (a.do === "hitPer" && a.all !== true) || a.do === "blast" || a.do === "ram";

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
    const played = flatActs(data.played[tier]);
    if (shape.aimed && !played.some(aimsAtTarget)) out.push(fault("aim", `${path}.${name}`, `${def.name} is aimed at a foe at tier ${tier}, and its Played face does nothing to the foe it is aimed at`));
    if (!shape.aimed && played.some(needsTarget)) out.push(fault("aim", `${path}.${name}`, `${def.name}'s Played face at tier ${tier} Flags a foe the player picks, and the card is aimed at no one`));
  });
  return out;
}

/** Every operation of an effect, those an `if` holds included. */
function flatOps(effect: Effect): Op[] {
  return effect.flatMap((op): Op[] => (op.op === "if" ? [op, ...flatOps(op.then), ...flatOps(op.else)] : [op]));
}

/** An enemy's faults: its data, its Company Town's model, and the train's words on each of its moves. */
function enemyFaults(game: Game, def: EnemyDef): MechFault[] {
  const path = `enemies.${def.id}`;
  const out: MechFault[] = [];
  const problem = foeDataProblem(def.mech?.[TRAIN]);
  if (problem !== null) out.push(fault("foe-data", `${path}.mech.${TRAIN}`, `${def.name}: ${problem}`));
  else {
    const model = foeData(def)!.town?.model;
    if (model !== undefined && game.content.enemies[model as EnemyId] === undefined) out.push(fault("town-model", `${path}.mech.${TRAIN}.town.model`, `${def.name} builds ${model}, which is no enemy of the game`));
  }
  for (const action of def.pattern.actions) {
    for (const op of flatOps(action.effect)) {
      if (op.op === "mech" && op.id === TRAIN) {
        if (!has(ENEMY_EV, op.ev)) out.push(fault("enemy-ev", `${path}.${action.id}`, `${def.name}'s ${action.name} says ${op.ev} to the train, a word it does not hear (${Object.keys(ENEMY_EV).join(", ")})`));
        else if (!whole(op.n)) out.push(fault("enemy-ev", `${path}.${action.id}`, `${def.name}'s ${action.name} says ${op.ev} to the train with ${JSON.stringify(op.n)}, not a whole number`));
      }
      if (op.op === "attack") {
        for (const flag of op.flags ?? []) {
          if (flag.startsWith("car:") && !CAR_FLAGS.includes(flag as never)) out.push(fault("car-flag", `${path}.${action.id}`, `${def.name}'s ${action.name} aims at ${flag}, no car the train names (${CAR_FLAGS.join(", ")})`));
        }
      }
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
  for (const def of Object.values(c.enemies)) out.push(...enemyFaults(game, def));
  for (const def of Object.values(c.cases)) {
    if (caseData(def) === null) out.push(fault("case-data", `cases.${def.id}.mech.${TRAIN}`, `${def.name} has no trouble mark (mech.train.trouble: ${TROUBLES.join(", ")})`));
  }
  for (const key of FITTING_KEYS) {
    if (c.relics[key as never] === undefined) out.push(fault("fitting", `relics.${key}`, `the fitting ${key} is not among the game's relics`));
  }
  return out;
}
