// What makes each term and what reads it, read from the game's data, never from its words (the YARD kit's design 2.1):
// the shared shape a game fills in its own wiki folder, and the walk over its cards at every tier, its trophies and its
// foes. Core's own ops are read here for every game: `applyStatus` and `gainGrit` make a status, and core's Block op
// makes the term a game names for Block (`RoleReading.block`), which a count of your Block reads; a count of a status's
// stacks, a count of the statuses on a unit, the "statuses on enemies" condition and the `statusApplied` trigger read one. A game's own ops (a module's `mech`
// data, a `mech` op's words to its module) are the game's to read: it says, in a `RoleReading`, what each of its op kinds
// makes and reads.
//
// A maker also says, where its data does, whom it gives the term to (`on`: you, or foes) and how (`way`: it puts it on
// from nothing, passes one foe's on to other foes, or only adds to what is held). A status's page tells a player
// how to give it from these (`makerLines`), so the owner's "how do I give a foe Cracks?" is answered by the data, and
// `wiki.term-makers` holds the makers, their sides and their ways to the engine's runs.
//
// Browser-safe: core's values and the registry only.

import type { CardDef, EnemyDef, Game, RelicDef, Trigger } from "@yard/core";
import { hitBonusStatus, statusTableOf, topTier } from "@yard/core";
import type { Ref } from "./registry.ts";
import { termIdOf } from "./registry.ts";

export type Role = "makes" | "reads";

/** Whom a maker gives a term to: you (the hero), or foes. */
export type Side = "you" | "foes";

/** How a maker gives it: puts it on from nothing; passes the stacks one foe holds on to other foes (holding some or none); adds only to what is held. */
export type Way = "puts" | "passes" | "adds";

/**
 * One thing's role on one term, as its data says it: the term's id (a status's term id is its status's id, registry.ts
 * `termIdOf`); for a maker, whom it gives it to and how, where the data says.
 */
export type RoleOf = { readonly term: string; readonly role: Role; readonly on?: Side; readonly way?: Way; readonly own?: boolean };

/**
 * A maker of a term, with every side and way its data says (none where it says none), and `own`: whether it gives the
 * term to itself (true), to others of its side (false), or both, where its data says (W1 r1 p1, looker-rules F8: Den
 * Mother gives Rise to the wolves, and the glossary said she gained it by her own moves).
 */
export type MadeBy = { readonly ref: Ref; readonly on: readonly Side[]; readonly ways: readonly Way[]; readonly own?: readonly boolean[] };

/**
 * How a game reads its own data for makers and readers (its ops are its own): what a card does at a tier, a trophy, a
 * foe. Each part is read beside core's ops, which this file reads for every game. Absent: core's ops alone.
 */
export type RoleReading = {
  readonly card?: (def: CardDef, tier: number, game: Game) => readonly RoleOf[];
  readonly trophy?: (def: RelicDef, game: Game) => readonly RoleOf[];
  readonly foe?: (def: EnemyDef, game: Game) => readonly RoleOf[];
  /** The term core's Block is in the game ("guard" where the game calls it Guard): core's ops that gain Block make it. */
  readonly block?: string;
  /**
   * Makers whose moment `wiki.term-makers`' probe of the engine never reaches (a wall a foe hits on its own turn), each
   * with why: a listed maker named here is not a finding for going unseen, and its reason is said in the check's evidence
   * for a person to read against its words. One the probe does see, or one its term does not list, is a fault.
   */
  readonly unseen?: readonly Unseen[];
};

/** A maker of a term that the engine's probe never reaches, and why (`RoleReading.unseen`). */
export type Unseen = { readonly ref: Ref; readonly term: string; readonly why: string };

/** Every term's makers and readers, and at which tiers a card holds each role. */
export type Roles = {
  /** The things that make the term, cards first, then trophies, then foes, each in the content's order. */
  makes(term: string): Ref[];
  /** The makers, each with the sides and ways its data says, in the order of `makes`. */
  made(term: string): MadeBy[];
  reads(term: string): Ref[];
  /** The tiers (0 to the game's top) at which a card holds the role: a card that makes a term only once raised lists those. */
  tiers(term: string, role: Role, card: string): number[];
  /** Every term some thing holds a role on. */
  readonly terms: readonly string[];
};

/** A status's term, from its id in the game's table. */
const statusTerm = (status: string): string => termIdOf(status);

/** Whom core's selector names, `self` being the acting unit's side: undefined where it may be either (the trigger's subject, where the trigger does not say). */
function sideOf(target: unknown, self: Side, subject: Side | undefined): Side | undefined {
  const sel = (target as { readonly sel?: string } | undefined)?.sel;
  if (sel === "player") return "you";
  if (sel === "self") return self;
  if (sel === "subject") return subject;
  if (sel === "chosen" || sel === "allEnemies" || sel === "named" || sel === "leftOfSelf") return "foes";
  return undefined;
}

/**
 * What core's own ops and counts inside any value (an effect, an op, a trigger) do to statuses, and to the term a game
 * calls Block (`block`). `self` is the side of the thing whose value it is: you for a card or a trophy, foes for a foe.
 */
export function coreRoles(value: unknown, game: Pick<Game, "statuses">, self: Side = "you", block?: string): RoleOf[] {
  const out: RoleOf[] = [];
  const every = () => statusTableOf(game).map((d) => ({ term: statusTerm(d.id), role: "reads" as const }));
  const make = (term: string, on: Side | undefined, target?: unknown): RoleOf => {
    const sel = typeof target === "object" && target !== null ? (target as { readonly sel?: unknown }).sel : undefined;
    // Only a foe's own side is told apart: itself or other foes.
    const own = sel === undefined || self !== "foes" || on !== "foes" ? {} : { own: sel === "self" };
    return { term, role: "makes", ...(on === undefined ? {} : { on }), way: "puts", ...own };
  };
  const walk = (v: unknown, subject: Side | undefined): void => {
    if (Array.isArray(v)) {
      for (const x of v) walk(x, subject);
      return;
    }
    if (typeof v !== "object" || v === null) return;
    const o = v as Record<string, unknown>;
    // A trigger names whom its subject is: a status applied to an enemy, an enemy defeated.
    const on = o["on"];
    const sub = typeof on !== "string" ? subject : o["to"] === "enemy" || on === "enemyDefeated" ? "foes" : o["to"] === "player" ? "you" : subject;
    if (o["op"] === "applyStatus" && typeof o["status"] === "string") out.push(make(statusTerm(o["status"]), sideOf(o["target"], self, sub), o["target"]));
    if (o["op"] === "gainGrit") out.push(make(statusTerm(hitBonusStatus(statusTableOf(game))), self, { sel: "self" }));
    if (block !== undefined && o["op"] === "block") out.push(make(block, self));
    if (block !== undefined && o["op"] === "gainBlock") out.push(make(block, sideOf(o["target"], self, sub)));
    if (o["count"] === "statusStacks" && typeof o["status"] === "string") out.push({ term: statusTerm(o["status"]), role: "reads" });
    // F3: a count of your Block reads the term the game names for Block.
    if (block !== undefined && o["count"] === "block") out.push({ term: block, role: "reads" });
    if (o["count"] === "differentStatusesOn") out.push(...every());
    if (o["cond"] === "statusesOnEnemies" && Array.isArray(o["statuses"])) for (const s of o["statuses"]) if (typeof s === "string") out.push({ term: statusTerm(s), role: "reads" });
    if (on === "statusApplied") {
      const t = o as Extract<Trigger, { readonly on: "statusApplied" }>;
      if (t.status === undefined) out.push(...every());
      else out.push({ term: statusTerm(t.status), role: "reads" });
    }
    for (const x of Object.values(o)) walk(x, sub);
  };
  walk(value, undefined);
  return out;
}

/** A card's core effect at a tier, and a Habit's passives: the upgraded face above tier 0, as the engine plays it (core lookup.ts `faceOf`). */
function cardCore(def: CardDef, tier: number): unknown {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  return [face.effect, "passives" in face ? face.passives : []];
}

/** Every card at every tier (0 to the game's top), every trophy and every foe, read by core and by the game's own reading. */
export function rolesOf(game: Game, reading: RoleReading = {}): Roles {
  type Key = `${Role} ${string}`;
  const refs = new Map<Key, Ref[]>();
  const sides = new Map<string, { on: Side[]; ways: Way[]; own: boolean[] }>();
  const cardTiers = new Map<string, number[]>();
  const add = (r: RoleOf, ref: Ref): void => {
    const k: Key = `${r.role} ${r.term}`;
    const list = refs.get(k) ?? [];
    if (!list.some((x) => x.kind === ref.kind && x.id === ref.id)) list.push(ref);
    refs.set(k, list);
    if (r.role !== "makes") return;
    const how = sides.get(`${r.term} ${ref.kind} ${ref.id}`) ?? { on: [], ways: [], own: [] };
    if (r.on !== undefined && !how.on.includes(r.on)) how.on.push(r.on);
    if (r.way !== undefined && !how.ways.includes(r.way)) how.ways.push(r.way);
    if (r.own !== undefined && !how.own.includes(r.own)) how.own.push(r.own);
    sides.set(`${r.term} ${ref.kind} ${ref.id}`, how);
  };
  const top = topTier(game);
  const { block } = reading;
  for (const def of Object.values(game.content.cards)) {
    const ref: Ref = { kind: "card", id: def.id };
    for (let tier = 0; tier <= top; tier++) {
      for (const r of [...coreRoles(cardCore(def, tier), game, "you", block), ...(reading.card?.(def, tier, game) ?? [])]) {
        add(r, ref);
        const k = `${r.role} ${r.term} ${def.id}`;
        const ts = cardTiers.get(k) ?? [];
        if (!ts.includes(tier)) ts.push(tier);
        cardTiers.set(k, ts);
      }
    }
  }
  for (const def of Object.values(game.content.relics)) for (const r of [...coreRoles(def.passives, game, "you", block), ...(reading.trophy?.(def, game) ?? [])]) add(r, { kind: "trophy", id: def.id });
  for (const def of Object.values(game.content.enemies)) for (const r of [...coreRoles([def.pattern.actions.map((a) => a.effect), def.triggers], game, "foes", block), ...(reading.foe?.(def, game) ?? [])]) add(r, { kind: "foe", id: def.id });
  const terms = [...new Set([...refs.keys()].map((k) => k.slice(k.indexOf(" ") + 1)))];
  const makes = (term: string): Ref[] => [...(refs.get(`makes ${term}`) ?? [])];
  return {
    makes,
    made: (term) =>
      makes(term).map((ref) => {
        const how = sides.get(`${term} ${ref.kind} ${ref.id}`);
        const own = how?.own ?? [];
        return { ref, on: [...(how?.on ?? [])], ways: [...(how?.ways ?? [])], ...(own.length === 0 ? {} : { own: [...own] }) };
      }),
    reads: (term) => [...(refs.get(`reads ${term}`) ?? [])],
    tiers: (term, role, card) => [...(cardTiers.get(`${role} ${term} ${card}`) ?? [])].sort((a, b) => a - b),
    terms,
  };
}

/** A list as a person says it: "a, b or c" (`last` "or"), "a, b and c". */
const listed = (xs: readonly string[], last: "or" | "and"): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`);

/** The heads of `makerLines`' lines, by side and way, for a status's name and what the game calls a foe (one, many). */
const HEADS: readonly { readonly on: Side; readonly way: Way; readonly head: (name: string, one: string, many: string) => string }[] = [
  { on: "foes", way: "puts", head: (name, one) => `To give a ${one} ${name}` },
  { on: "foes", way: "passes", head: (name, one, many) => `To pass a ${one}'s ${name} on to other ${many}` },
  { on: "foes", way: "adds", head: (name, one) => `To add to the ${name} a ${one} holds` },
  { on: "you", way: "puts", head: (name) => `To gain ${name}` },
  { on: "you", way: "passes", head: (name, one) => `To take a ${one}'s ${name}` },
  { on: "you", way: "adds", head: (name) => `To add to your ${name}` },
];

/** Whether a maker of these ways is named on the line of `way`: one that puts the status on adds to what is held too, so its "puts" line says it alone. */
export const saidAs = (way: Way, ways: readonly Way[]): boolean => ways.includes(way) && !(way === "adds" && ways.includes("puts"));

/**
 * How a player comes by a status, a line for each way its makers give it, from their sides and ways (`Roles.made`): the
 * line that answers "how do I give a foe Cracks?". `say` names a card or trophy as the thing to do ("lay Wedge", "hold
 * Cracked Bell"), and a foe by its name; `foe` is what the game calls one (the Beast's "thing"). A card or trophy whose
 * data says neither side nor way, and a rule, are left to the term's own lines.
 */
export function makerLines(name: string, made: readonly MadeBy[], say: (ref: Ref) => string, foe: { readonly one: string; readonly many: string } = { one: "foe", many: "foes" }): string[] {
  const out: string[] = [];
  // Each maker said once, where two of them share a name (two foes called Mender).
  const sayAll = (ms: readonly MadeBy[]): string[] => [...new Set(ms.map((m) => say(m.ref)))];
  const things = made.filter((m) => m.ref.kind === "card" || m.ref.kind === "trophy");
  for (const h of HEADS) {
    const xs = sayAll(things.filter((m) => m.on.includes(h.on) && saidAs(h.way, m.ways)));
    if (xs.length > 0) out.push(`${h.head(name, foe.one, foe.many)}, ${listed(xs, "or")}.`);
  }
  const foes = made.filter((m) => m.ref.kind === "foe");
  // A foe that gives it to its own side: to itself (or where its data does not say whom), or to other foes.
  const onFoes = foes.filter((m) => m.on.includes("foes"));
  const own = sayAll(onFoes.filter((m) => m.own === undefined || m.own.includes(true)));
  const others = sayAll(onFoes.filter((m) => m.own?.includes(false) === true));
  const yours = sayAll(foes.filter((m) => m.on.includes("you")));
  if (own.length > 0) out.push(`${listed(own, "and")} ${own.length === 1 ? "gains" : "gain"} ${name} by ${own.length === 1 ? "its" : "their"} own moves.`);
  if (others.length > 0) out.push(`${listed(others, "and")} ${others.length === 1 ? "gives" : "give"} ${name} to other ${foe.many} by ${others.length === 1 ? "its" : "their"} moves.`);
  if (yours.length > 0) out.push(`${listed(yours, "and")} ${yours.length === 1 ? "gives" : "give"} you ${name}.`);
  return out;
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A line of a status's page that opens as `makerLines`' do ("To give a foe Cracks, lay Wedge."): whom and how it says
 * the things it names give the status, and the words after its head. The foe may be called anything ("a thing", "an
 * enemy"). Null for any other line. `wiki.term-makers` holds such a line, written by hand or not, to the reading.
 */
export function makerLineOf(line: string, name: string): { readonly on: Side; readonly way: Way; readonly head: string; readonly rest: string } | null {
  const ONE = "\u0001";
  const MANY = "\u0002";
  const anyFoe = "[\\w'’ -]+?";
  for (const h of HEADS) {
    const src = escapeRe(h.head(name, ONE, MANY)).replace(`a ${ONE}`, `an? ${anyFoe}`).replace(MANY, anyFoe);
    const m = new RegExp(`^(${src}), (.+)$`).exec(line);
    if (m !== null) return { on: h.on, way: h.way, head: m[1]!, rest: m[2]! };
  }
  return null;
}
