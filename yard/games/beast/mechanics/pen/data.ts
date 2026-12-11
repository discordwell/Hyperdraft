// The pen's content data, parsed at the boundary (types.ts `ThingData`, `CardData`), and the pen's `check` (11.1).
// Owned by the T4 unit "pen".

import type { CardDef, CardFace, CaseDef, EnemyDef, Game, Json, MechFault, Op } from "../../../../packages/core/src/index.ts";
import { statusTableOf } from "../../../../packages/core/src/index.ts";
import type { CardData, CardGroup, CaseData, PenCardEv, Route, ThingClass, ThingData } from "../types.ts";
import { AIMED_EVS, CLASSES, PEN, PEN_CARD_EVS, PEN_ENEMY_EVS, ROUTES } from "../types.ts";

const GROUPS: readonly CardGroup[] = ["starter", "plain", "pot", "days", "hype", "held", "variety", "dare"];
/** The powers (11.1): each lasts the fight, so its card is used up. */
const POWERS: readonly PenCardEv[] = ["megaphone", "chain"];

type Obj = { readonly [key: string]: Json };
const isObj = (v: Json | undefined): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: Json | undefined): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;
const extra = (o: Obj, known: readonly string[]): string | null => {
  const k = Object.keys(o).find((x) => !known.includes(x));
  return k === undefined ? null : `has a key the pen does not read: ${k}`;
};

/** A thing's `mech.pen`, or why it does not parse: a strain of 0 or more, a known class, `hides` and `porter` booleans, nothing else. */
export function parseThing(raw: Json | undefined): ThingData | string {
  if (!isObj(raw)) return "is missing: every thing has a strain and a class";
  const bad = extra(raw, ["strain", "cls", "hides", "porter"]);
  if (bad !== null) return bad;
  if (!isCount(raw["strain"])) return "has no strain of 0 or more, a whole number";
  const cls = raw["cls"];
  if (typeof cls !== "string" || !CLASSES.includes(cls as ThingClass)) return `has no class the pen knows (${CLASSES.join(", ")})`;
  for (const k of ["hides", "porter"] as const) if (raw[k] !== undefined && typeof raw[k] !== "boolean") return `says ${k} with something other than true or false`;
  return {
    strain: raw["strain"],
    cls: cls as ThingClass,
    ...(raw["hides"] === true ? { hides: true } : {}),
    ...(raw["porter"] === true ? { porter: true } : {}),
  };
}

/** A card's `mech.pen`, or why it does not parse. */
export function parseCard(raw: Json | undefined): CardData | string {
  if (!isObj(raw)) return "is missing: a card the pen fires names its group and its Loud numbers";
  const bad = extra(raw, ["group", "route", "loud"]);
  if (bad !== null) return bad;
  const group = raw["group"];
  if (typeof group !== "string" || !GROUPS.includes(group as CardGroup)) return `has no group the pen knows (${GROUPS.join(", ")})`;
  const route = raw["route"];
  if (route !== undefined && (typeof route !== "string" || !ROUTES.includes(route as Route))) return `names a route the pen does not know: ${String(route)}`;
  const loud = raw["loud"];
  if (!isObj(loud) || !isCount(loud["base"]) || !isCount(loud["upgraded"]) || Object.keys(loud).length !== 2) return "has no Loud number of 0 or more at each face (base, upgraded)";
  return { group: group as CardGroup, ...(route === undefined ? {} : { route: route as Route }), loud: { base: loud["base"], upgraded: loud["upgraded"] } };
}

/** A case's `mech.pen`, or why it does not parse: `hides`, a list of enemy ids, and nothing else. */
export function parseCase(raw: Json | undefined): CaseData | string {
  if (raw === undefined) return {};
  if (!isObj(raw)) return "is not a record";
  const bad = extra(raw, ["hides"]);
  if (bad !== null) return bad;
  const hides = raw["hides"];
  if (hides === undefined) return {};
  if (!Array.isArray(hides) || !hides.every((x) => typeof x === "string")) return "says hides with something other than a list of enemy ids";
  return { hides: hides as readonly string[] };
}

/** The enemy ids of a case's room: its first wave's and every written wave's. */
const roomOf = (c: CaseDef): readonly string[] => [...c.enemies, ...c.waves.flatMap((w) => [...w.enemies])].map((s) => s.enemy as string);

/**
 * The enemy ids that hide in a case (8, promise 14): a thing whose own data says it hides, or one the case's
 * `mech.pen.hides` lists. Empty for a case the game does not hold.
 */
export function hidersIn(game: Game, caseId: string): ReadonlySet<string> {
  const c = (game.content.cases as Readonly<Record<string, CaseDef | undefined>>)[caseId];
  if (c === undefined) return new Set();
  const parsed = parseCase(c.mech?.[PEN]);
  const listed = new Set(typeof parsed === "string" ? [] : (parsed.hides ?? []));
  return new Set(roomOf(c).filter((e) => listed.has(e) || thingOf(game, e)?.hides === true));
}

/** A thing's data in this game, or null for an enemy with none (the check reports it). */
export function thingOf(game: Game, enemy: EnemyDef | string): ThingData | null {
  const def = typeof enemy === "string" ? (game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[enemy] : enemy;
  if (def === undefined) return null;
  const parsed = parseThing(def.mech?.[PEN]);
  return typeof parsed === "string" ? null : parsed;
}

/** A card's pen data in this game, or null for a card with none. */
export function cardDataOf(card: CardDef): CardData | null {
  if (card.type === "junk") return null;
  const parsed = parseCard(card.mech?.[PEN]);
  return typeof parsed === "string" ? null : parsed;
}

/** A face's pen operations, in order: `{ op: "mech", id: "pen" }`. */
export function penOps(face: CardFace): readonly (Op & { readonly op: "mech" })[] {
  return face.effect.filter((o): o is Op & { readonly op: "mech" } => o.op === "mech" && o.id === PEN);
}

/** A face's Loud number: its `loud` operation's n, 0 for a quiet card. */
export function loudOf(face: CardFace): number {
  const l = penOps(face).find((o) => o.ev === "loud");
  return l === undefined || typeof l.n !== "number" ? 0 : l.n;
}

/**
 * The pen's check (11.1, 19.3's last rows): every enemy has a strain and a class in its `mech.pen`; a case's `mech.pen`
 * lists as hiders only things in its room; every card's pen
 * operation names an event the pen knows (`PEN_CARD_EVS`); every card carrying an event of `AIMED_EVS` leads with
 * `aimed` and no card without a target carries it; a card's `loud` operation is its last and agrees with its data's
 * Loud number at each face; every power (`megaphone`, `chain`) is used up; no card lowers a thing's health but through
 * the pen (no core `damage` or `attack` operation on a card); every enemy `mech` operation naming the pen is one of
 * `PEN_ENEMY_EVS`; no status of the game lowers a thing's health (`overTime` on things: no card or thing puts one on a
 * thing; one the table states for the Beast, or that nothing applies, is the chassis's).
 */
export function penCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const fault = (code: string, path: string, message: string): void => void out.push({ code, path, message });

  for (const [id, def] of Object.entries(game.content.enemies as Readonly<Record<string, EnemyDef>>)) {
    const parsed = parseThing(def.mech?.[PEN]);
    if (typeof parsed === "string") fault("thing", `enemies.${id}.mech.${PEN}`, `${def.name}'s pen data ${parsed}`);
    for (const action of def.pattern.actions) {
      for (const op of action.effect) {
        if (op.op !== "mech" || op.id !== PEN) continue;
        if (!PEN_ENEMY_EVS.includes(op.ev as never)) fault("thing", `enemies.${id}.pattern.${action.id}`, `${def.name}'s move ${action.name} says ${op.ev} to the pen, which knows only ${PEN_ENEMY_EVS.join(", ")}`);
      }
    }
  }

  // A case's hiders parse, and each is a thing in its room (8).
  for (const [id, c] of Object.entries(game.content.cases as Readonly<Record<string, CaseDef>>)) {
    const parsed = parseCase(c.mech?.[PEN]);
    if (typeof parsed === "string") fault("case", `cases.${id}.mech.${PEN}`, `${c.name}'s pen data ${parsed}`);
    else for (const e of parsed.hides ?? []) if (!roomOf(c).includes(e)) fault("case", `cases.${id}.mech.${PEN}.hides`, `${c.name} says ${e} hides in it, and no ${e} is in its room`);
  }

  for (const [id, def] of Object.entries(game.content.cards as Readonly<Record<string, CardDef>>)) {
    if (def.type === "junk") continue;
    const faces = [["base", def.base], ["upgraded", def.upgraded]] as const;
    const carries = faces.some(([, f]) => penOps(f).length > 0) || def.mech?.[PEN] !== undefined;
    if (!carries) continue;
    const path = `cards.${id}`;
    const data = parseCard(def.mech?.[PEN]);
    if (typeof data === "string") fault("card", `${path}.mech.${PEN}`, `${def.name}'s pen data ${data}`);
    for (const [tier, face] of faces) {
      const at = `${path}.${tier}`;
      const ops = face.effect;
      const pens = penOps(face);
      for (const op of ops) {
        if (op.op === "damage" || op.op === "attack") fault("card", at, `${def.name} lowers a thing's health by a core ${op.op}: a thing's nerve falls only as Fright, through the pen`);
      }
      for (const op of pens) {
        if (!PEN_CARD_EVS.includes(op.ev as PenCardEv)) fault("card", at, `${def.name} says ${op.ev} to the pen, an event it does not know`);
      }
      const aimedOps = pens.filter((o) => AIMED_EVS.includes(o.ev as PenCardEv));
      if (aimedOps.length > 0) {
        const first = ops[0];
        if (first === undefined || first.op !== "mech" || first.id !== PEN || first.ev !== "aimed") fault("card", at, `${def.name} is aimed at a thing (${aimedOps.map((o) => o.ev).join(", ")}) and does not lead with aimed`);
        for (const o of aimedOps) if (o.target?.sel !== "chosen") fault("card", at, `${def.name}'s ${o.ev} has no target: a card without a target carries no ${o.ev}`);
      }
      const louds = pens.filter((o) => o.ev === "loud");
      if (louds.length > 1) fault("card", at, `${def.name} has ${louds.length} Loud numbers`);
      if (louds.length === 1 && ops[ops.length - 1] !== louds[0]) fault("card", at, `${def.name}'s Loud number is not its last operation`);
      if (typeof data !== "string") {
        const said = data.loud[tier];
        const has = loudOf(face);
        if (said !== has) fault("card", at, `${def.name}'s data says Loud ${said} and its ${tier} face is Loud ${has}`);
      }
      const power = pens.find((o) => POWERS.includes(o.ev as PenCardEv));
      if (power !== undefined && !face.keywords.includes("exhaust")) fault("card", at, `${def.name} lays the power ${power.ev} and is not used up`);
    }
  }

  // A status that lowers health over time, put on a thing by a card or by a thing (on the Beast it is the chassis's).
  const overTime = new Map(statusTableOf(game).filter((d) => d.behaviour === "overTime").map((d) => [d.id as string, d.name]));
  const onThing = (op: Op, card: boolean): boolean =>
    op.op === "applyStatus" && overTime.has(op.status) && op.target.sel !== "player" && !(card && op.target.sel === "self");
  for (const [id, def] of Object.entries(game.content.cards as Readonly<Record<string, CardDef>>)) {
    if (def.type === "junk") continue;
    for (const [tier, face] of [["base", def.base], ["upgraded", def.upgraded]] as const)
      for (const op of face.effect)
        if (onThing(op, true)) fault("status", `cards.${id}.${tier}`, `${def.name} puts ${overTime.get((op as { status: string }).status)} on a thing, a status that lowers health over time: a thing's nerve falls only as Fright, through the pen`);
  }
  for (const [id, def] of Object.entries(game.content.enemies as Readonly<Record<string, EnemyDef>>))
    for (const action of def.pattern.actions)
      for (const op of action.effect)
        if (onThing(op, false)) fault("status", `enemies.${id}.pattern.${action.id}`, `${def.name}'s ${action.name} puts ${overTime.get((op as { status: string }).status)} on a thing, a status that lowers health over time: a thing's nerve falls only as Fright, through the pen`);
  return out;
}
