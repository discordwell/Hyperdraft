// What the cards, relics, people and rooms an answer names do, read from the pack for the questions (questions.ts) and
// their proofs (test/questions/*.ts), so that no number of theirs is typed twice. The game's own numbers are numbers.ts.

import type { Amount, CardDef, CaseDef, EnemyDef, Op, PatternDef, Trigger } from "../../../packages/core/src/index.ts";
import { RULE_FACTORS, jobId, opsIn } from "../../../packages/core/src/index.ts";
import { noir } from "./numbers.ts";

const given = <T>(v: T | null | undefined, what: string): T => {
  if (v === null || v === undefined) throw new Error(`wiki/reads.ts: the pack has no ${what}, and an answer says it has`);
  return v;
};
const number = (x: unknown, what: string): number => {
  if (typeof x !== "number") throw new Error(`wiki/reads.ts: the pack has no plain number for ${what}, and an answer gives one`);
  return x;
};

// ---- a number of an operation -------------------------------------------------------------------------------------------

/** So much, and so much more for each thing it counts. */
export type Counted = { readonly base: number; readonly per: number };
const counted = (a: Amount): Counted => (typeof a === "number" ? { base: a, per: 0 } : { base: a.base, per: a.per });
const numberOf = (op: Op): Counted | null => {
  switch (op.op) {
    case "attack":
    case "damage":
    case "block":
      return counted(op.amount);
    case "gainEnergy":
    case "gainGrit":
    case "draw":
    case "drink":
    case "scry":
      return counted(op.n);
    case "applyStatus":
      return counted(op.stacks);
    default:
      return null;
  }
};
/** The number of the `at`-th operation of a kind (from 0) among these. */
function nth(ops: readonly Op[], kind: Op["op"], at: number, of: string): Counted {
  const op = ops.filter((o) => o.op === kind)[at];
  return given(op === undefined ? null : numberOf(op), `${kind} ${at} of ${of}`);
}

// ---- cards and relics ---------------------------------------------------------------------------------------------------

const effects = (triggers: readonly Trigger[]): Op[] => triggers.flatMap((t) => opsIn(t.effect));
/** Everything a card does, in its order: as it is played, while it stays in play, and once it is spent. */
function cardOps(id: string, better: boolean): Op[] {
  const def: CardDef = given(Object.values(noir.content.cards).find((c) => c.id === id), `card ${id}`);
  if (def.type === "junk") throw new Error(`wiki/reads.ts: ${id} is Junk and does nothing`);
  const face = better ? def.upgraded : def.base;
  const inPlay = def.type === "habit" ? (better ? def.upgraded : def.base).passives.triggers : [];
  return [...opsIn(face.effect), ...effects(inPlay), ...opsIn(face.spent ?? [])];
}
const relicOps = (id: string): Op[] => effects(given(Object.values(noir.content.relics).find((r) => r.id === id), `relic ${id}`).passives.triggers);
/** What a card says for its `at`-th operation of a kind. */
export const says = (id: string, kind: Op["op"], at = 0, better = false): Counted => nth(cardOps(id, better), kind, at, id);
export const relicSays = (id: string, kind: Op["op"], at = 0): Counted => nth(relicOps(id), kind, at, id);

/** A hit on somebody Exposed, and one from somebody Shaken (rule 65). */
export const exposed = (n: number): number => Math.floor((n * RULE_FACTORS.exposed) / 10000);
export const shaken = (n: number): number => Math.floor((n * RULE_FACTORS.shaken) / 10000);

export const JAB = says("jab", "damage").base;
export const DUCK = says("duck", "block").base;
export const ROUGH_UP = says("rough_up", "damage").base;
export const SWEET_TALK = says("sweet_talk", "applyStatus").base;
export const SNOOP = says("snoop", "scry").base;
/** What a Bourbon gives and costs, and the Grit Mean Drunk gives for a drink. */
export const DRINK = { energy: says("bourbon", "gainEnergy").base, drunk: says("bourbon", "drink").base };
export const MEAN = says("mean_drunk", "gainGrit").base;
/** What Haymaker adds for each Grit. */
export const HAY = says("haymaker", "damage").per;
export const PIPE = relicSays("lead_pipe", "gainGrit").base;
/** How many more symbols a Signed Statement asks at the last boss. */
export const PAPER = ((): number => {
  const def = Object.values(noir.content.cards).find((c) => c.id === "signed_statement");
  return number(def?.type === "junk" ? def.lastBossAsks : undefined, "a Signed Statement");
})();

// ---- who can owe you one ------------------------------------------------------------------------------------------------

/** What each of a favor's cards says, one an act. */
const favor = (id: string, read: (op: Op) => unknown): readonly number[] =>
  given(Object.values(noir.content.favors ?? {}).find((x) => x.id === id), `favor ${id}`).cards.map((c) => number(cardOps(String(c), false).map(read).find((n) => n !== undefined), id));
export const KID = favor("kid_donnelly", (op) => (op.op === "damage" ? op.amount : undefined));
export const PLUMB = favor("mr_plumb", (op) => (op.op === "takeAway" ? op.atMost : undefined));

// ---- people and rooms ---------------------------------------------------------------------------------------------------

const foe = (id: string): EnemyDef => given(Object.values(noir.content.enemies).find((e) => e.id === id), `enemy ${id}`);
export const kase = (id: string): CaseDef => given(Object.values(noir.content.cases).find((c) => c.id === id), `case ${id}`);
const room = (id: string): PatternDef => given(kase(id).scene.pattern, `moves of the room of ${id}`);
const move = (moves: PatternDef, id: string) => given(moves.actions.find((a) => a.id === id), `move ${id}`);
const does = (id: string, action: string, kind: Op["op"]): Counted => nth(opsIn(move(foe(id).pattern, action).effect), kind, 0, `${id}'s ${action}`);
const roomDoes = (id: string, action: string, kind: Op["op"]): Counted => nth(opsIn(move(room(id), action).effect), kind, 0, `the room of ${id}`);
export const stepName = (c: string, key: string): string => given(kase(c).beats.flatMap((b) => b.steps).find((s) => s.key === key), `step ${key}`).name;

const EVERY: Readonly<Record<number, string>> = { 1: "Every", 2: "Every second", 3: "Every third", 4: "Every fourth" };
/** How often somebody does a move that comes once in his round: "Every third turn". */
export const everyTurn = (id: string): string => {
  const { then } = foe(id).pattern;
  const n = then.kind === "cycle" ? then.order.length : 0;
  return `${given(EVERY[n], `word for ${n} turns`)} turn`;
};

/** The last turn on which the Ragman calls somebody: his calls are all before his round begins, and whoever opens a case waits a turn. */
export const LAST_CALL = foe("ragman").pattern.opener.length + 1;

export const PUNCH = does("goon", "punch", "attack").base;
export const GRAB = { hit: does("goon", "grab", "attack").base, exposed: does("goon", "grab", "applyStatus").base };
export const SWING = { hit: does("mugger", "swing", "attack").base, grit: does("mugger", "swing", "applyStatus").base };
/** How many of your turns most of those who get up lie still. */
export const LIES = given(foe("usher").getsUp, "Usher who gets up").after;
/** What Victor's Hug hits for against this much Block, and the Block an answer shows it with: two Ducks. */
export const hug = (block: number): number => ((h) => h.base + h.per * block)(does("victor", "the_hug", "attack"));
export const GUARD = 2 * DUCK;
/** The turn from which the Ragman's room pays him, what it pays then (1 more every turn after), and what it shows on turn 1. */
export const INTEREST = ((): { readonly from: number; readonly grit: number; readonly first: string } => {
  const loft = room("the_ledger_cage");
  const from = loft.opener.length + 1;
  const { base, per } = roomDoes("the_ledger_cage", "interest", "applyStatus");
  return { from, grit: base + per * from, first: move(loft, String(loft.opener[0])).name };
})();
/** What each box of the red track adds to the water at the gate. */
export const A_BOX = roomDoes("sluice_gate_nine", "the_flood", "damage").per;
/** How many tags the Bailiff ties before he goes, and the word for the last. */
export const TAGS = number(opsIn(move(foe("ezra_lott").pattern, "ties_a_tag_on_it").effect).flatMap((op) => (op.op === "tag" ? [op.of] : []))[0], "the Bailiff's tags");
export const LAST_TAG = given(({ 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth" } as Readonly<Record<number, string>>)[TAGS], `word for tag ${TAGS}`);

/** The car that crashes with nobody driving: what it does to everybody in it, and the step it leaves. */
const WHEEL = given((kase("taken_for_a_ride").mech as { readonly case?: { readonly rule?: { readonly hurts?: unknown; readonly to?: { readonly name: string } } } } | undefined)?.case?.rule, "rule of the car");
export const CRASH = number(WHEEL.hurts, "a crash");
export const BRAKE = given(WHEEL.to, "step after a crash").name;

// ---- the run ------------------------------------------------------------------------------------------------------------

const ERRANDS = given(noir.content.jobs?.kinds[jobId("errand")], "a Crook's Errand");
/** What a Crook's Errand pays in Act 1, "$45 to $60". */
export const ERRAND_PAYS = given(ERRANDS.pays?.[0]?.map((w) => (typeof w.gold === "object" ? `$${w.gold.min} to $${w.gold.max}` : null))[0] ?? undefined, "pay of a Crook's Errand");
export const CASH = given(noir.content.jobs?.kinds[jobId("cash_up_front")], "Cash Up Front");
/** Act 1's calendar: the day some of its cases first bring one man more. */
export const MORE_MEN = number(noir.content.acts[0].calendar?.[0]?.from, "a day on Act 1's calendar");
/** The day from which everybody in the others has more HP, and how much more. */
export const HEAVIER = ((): { readonly from: number; readonly by: string } => {
  const g = given(Object.values(noir.content.cases).find((c) => c.act === 1 && c.tier === "normal" && c.grows !== undefined)?.grows, "Act 1 case that grows");
  return { from: g.days[1], by: `${Math.round((g.healthBps[1] - 10000) / 100)}%` };
})();
/** The most circles proof fills on the step that asks for it. */
export const PROOF = ((): number => {
  const papers = kase("the_civic_improvement_ball").beats.flatMap((b) => b.steps).find((s) => s.key === "serve_the_papers");
  return number((papers?.startFrom ?? []).flatMap((f) => ("flags" in f ? [f.cap] : []))[0], "proof at the Ball");
})();
