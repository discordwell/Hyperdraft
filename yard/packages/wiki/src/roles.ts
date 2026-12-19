// What makes each term and what reads it, read from the game's data, never from its words (the YARD kit's design 2.1):
// the shared shape a game fills in its own wiki folder, and the walk over its cards at every tier, its trophies and its
// foes. Core's own ops are read here for every game: `applyStatus` and `gainGrit` make a status; a count of a status's
// stacks, a count of the statuses on a unit, the "statuses on enemies" condition and the `statusApplied` trigger read
// one. A game's own ops (a module's `mech` data, a `mech` op's words to its module) are the game's to read: it says, in
// a `RoleReading`, what each of its op kinds makes and reads. `wiki.term-makers` holds the makers to the engine's runs.
//
// Browser-safe: core's values and the registry only.

import type { CardDef, EnemyDef, Game, RelicDef, Trigger } from "@yard/core";
import { hitBonusStatus, statusTableOf, topTier } from "@yard/core";
import type { Ref } from "./registry.ts";
import { termIdOf } from "./registry.ts";

export type Role = "makes" | "reads";

/** One thing's role on one term, as its data says it: the term's id (a status's term id is its status's id, registry.ts `termIdOf`). */
export type RoleOf = { readonly term: string; readonly role: Role };

/**
 * How a game reads its own data for makers and readers (its ops are its own): what a card does at a tier, a trophy, a
 * foe. Each part is read beside core's ops, which this file reads for every game. Absent: core's ops alone.
 */
export type RoleReading = {
  readonly card?: (def: CardDef, tier: number, game: Game) => readonly RoleOf[];
  readonly trophy?: (def: RelicDef, game: Game) => readonly RoleOf[];
  readonly foe?: (def: EnemyDef, game: Game) => readonly RoleOf[];
};

/** Every term's makers and readers, and at which tiers a card holds each role. */
export type Roles = {
  /** The things that make the term, cards first, then trophies, then foes, each in the content's order. */
  makes(term: string): Ref[];
  reads(term: string): Ref[];
  /** The tiers (0 to the game's top) at which a card holds the role: a card that makes a term only once raised lists those. */
  tiers(term: string, role: Role, card: string): number[];
  /** Every term some thing holds a role on. */
  readonly terms: readonly string[];
};

/** A status's term, from its id in the game's table. */
const statusTerm = (status: string): string => termIdOf(status);

/** What core's own ops and counts inside any value (an effect, an op, a trigger) do to statuses. */
export function coreRoles(value: unknown, game: Pick<Game, "statuses">): RoleOf[] {
  const out: RoleOf[] = [];
  const every = () => statusTableOf(game).map((d) => ({ term: statusTerm(d.id), role: "reads" as const }));
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      for (const x of v) walk(x);
      return;
    }
    if (typeof v !== "object" || v === null) return;
    const o = v as Record<string, unknown>;
    if (o["op"] === "applyStatus" && typeof o["status"] === "string") out.push({ term: statusTerm(o["status"]), role: "makes" });
    if (o["op"] === "gainGrit") out.push({ term: statusTerm(hitBonusStatus(statusTableOf(game))), role: "makes" });
    if (o["count"] === "statusStacks" && typeof o["status"] === "string") out.push({ term: statusTerm(o["status"]), role: "reads" });
    if (o["count"] === "differentStatusesOn") out.push(...every());
    if (o["cond"] === "statusesOnEnemies" && Array.isArray(o["statuses"])) for (const s of o["statuses"]) if (typeof s === "string") out.push({ term: statusTerm(s), role: "reads" });
    if (o["on"] === "statusApplied") {
      const t = o as Extract<Trigger, { readonly on: "statusApplied" }>;
      if (t.status === undefined) out.push(...every());
      else out.push({ term: statusTerm(t.status), role: "reads" });
    }
    for (const x of Object.values(o)) walk(x);
  };
  walk(value);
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
  const cardTiers = new Map<string, number[]>();
  const add = (r: RoleOf, ref: Ref): void => {
    const k: Key = `${r.role} ${r.term}`;
    const list = refs.get(k) ?? [];
    if (!list.some((x) => x.kind === ref.kind && x.id === ref.id)) list.push(ref);
    refs.set(k, list);
  };
  const top = topTier(game);
  for (const def of Object.values(game.content.cards)) {
    const ref: Ref = { kind: "card", id: def.id };
    for (let tier = 0; tier <= top; tier++) {
      for (const r of [...coreRoles(cardCore(def, tier), game), ...(reading.card?.(def, tier, game) ?? [])]) {
        add(r, ref);
        const k = `${r.role} ${r.term} ${def.id}`;
        const ts = cardTiers.get(k) ?? [];
        if (!ts.includes(tier)) ts.push(tier);
        cardTiers.set(k, ts);
      }
    }
  }
  for (const def of Object.values(game.content.relics)) for (const r of [...coreRoles(def.passives, game), ...(reading.trophy?.(def, game) ?? [])]) add(r, { kind: "trophy", id: def.id });
  for (const def of Object.values(game.content.enemies)) for (const r of [...coreRoles([def.pattern.actions.map((a) => a.effect), def.triggers], game), ...(reading.foe?.(def, game) ?? [])]) add(r, { kind: "foe", id: def.id });
  const terms = [...new Set([...refs.keys()].map((k) => k.slice(k.indexOf(" ") + 1)))];
  return {
    makes: (term) => [...(refs.get(`makes ${term}`) ?? [])],
    reads: (term) => [...(refs.get(`reads ${term}`) ?? [])],
    tiers: (term, role, card) => [...(cardTiers.get(`${role} ${term} ${card}`) ?? [])].sort((a, b) => a - b),
    terms,
  };
}
