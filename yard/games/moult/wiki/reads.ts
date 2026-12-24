// The numbers and names the wiki's answers hold (questions.ts), read from the pack for them and for their proofs
// (test/questions/*.ts). Nothing here is typed that the game says itself, but for the examples at the end.

import type { ActionCardDef, ActionDef, Amount, CardDef, Effect, EnemyDef, Op, StaticMod, StatusStacks } from "../../../packages/core/src/index.ts";
import { cardId, computeHit, enemyId, hitFactors, opsIn, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { BeastData, Rule } from "../mechanics/beasts.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { TUNING } from "../mechanics/moult.ts";

const { content } = game, { economy: eco, tuning } = content;
const { per } = TUNING;
const none = (what: string): never => { throw new Error(`wiki/reads.ts: ${what}`); };

// ---- names -------------------------------------------------------------------------------------------------------------

export const card = (id: string): string => content.cards[cardId(id)]!.name;
export const relic = (id: string): string => content.relics[relicId(id)]!.name;
const foeDef = (id: string): EnemyDef => content.enemies[enemyId(id)]!;
export const foe = (id: string): string => foeDef(id).name;
/** A foe's name in the middle of a sentence, where its article is no capital: "the Stag". */
export const amid = (id: string): string => foe(id).replace(/^The /, "the ");
export const said = (n: number): string => ["no", "one", "two", "three", "four", "five", "six"][n] ?? String(n);
export const Said = (n: number): string => said(n).replace(/^./, (c) => c.toUpperCase());

// ---- cards and relics --------------------------------------------------------------------------------------------------

/** What a card does as it is played, and what it does while it stays in play. */
export function opsOf(id: string, better = false): readonly Op[] {
  const c: CardDef = content.cards[cardId(id)]!;
  if (c.type === "junk") return [];
  const later: Effect = c.type === "habit" ? (better ? c.upgraded : c.base).passives.triggers.flatMap((t): Effect => t.effect) : [];
  return opsIn([...(better ? c.upgraded : c.base).effect, ...later]);
}
/** A number as it is printed: what it starts from, where something is counted on top. */
const printed = (a: Amount): number => (typeof a === "number" ? a : a.base);
/** The first thing of this kind that a card does. */
const first = <K extends Op["op"]>(id: string, op: K): Extract<Op, { readonly op: K }> =>
  opsOf(id).find((o): o is Extract<Op, { readonly op: K }> => o.op === op) ?? none(`${id} has no ${op}`);
/** What a card hits for, and how often it counts Might: once by itself, and so many times more. */
export function hitOf(id: string, better = false): { readonly n: number; readonly might: number } {
  const c = content.cards[cardId(id)] as ActionCardDef, hit = opsIn((better ? c.upgraded : c.base).effect).find((o): o is Extract<Op, { readonly op: "damage" }> => o.op === "damage") ?? none(`${id} does not hit`);
  return typeof hit.amount === "number" ? { n: hit.amount, might: 1 } : { n: hit.amount.base, might: 1 + hit.amount.per };
}
/** The number of one of the moult's own words on a card. */
const owns = (id: string, ev: string): number => {
  const found = opsOf(id).find((o) => o.op === "mech" && o.ev === ev);
  return found?.op === "mech" ? printed(found.n as Amount) : none(`${id} has no ${ev}`);
};
/** The number of a rule that a card in play or a relic keeps. */
const keeps = (what: string, of: string, statics: readonly StaticMod[]): number => {
  const found = statics.find((s) => s.mod === "mech" && s.of === of);
  return found?.mod === "mech" ? found.n : none(`${what} has no rule ${of}`);
};
const inPlay = (id: string): readonly StaticMod[] => { const c = content.cards[cardId(id)]!; return c.type === "habit" ? c.base.passives.statics : []; };

// ---- foes --------------------------------------------------------------------------------------------------------------

const moveOf = (id: string, move: string): ActionDef => foeDef(id).pattern.actions.find((a) => (a.id as string) === move) ?? none(`${id} has no ${move}`);
/** The hits of a foe's move the first time it comes, one after another. */
export const blowsOf = (id: string, move: string): readonly number[] =>
  opsIn(moveOf(id, move).effect).flatMap((o) => (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? Array.from({ length: o.times }, () => o.amount as number) : []));
export const blowOf = (id: string, move: string): number => blowsOf(id, move)[0] ?? none(`${id} hits nobody in ${move}`);
/** A foe's rule, for the numbers in it. */
export function ruleOf<K extends Rule["is"]>(id: string, is: K): Extract<Rule, { readonly is: K }> {
  const found = (foeDef(id).mech![MOULT] as unknown as BeastData).rules.find((r) => r.is === is);
  return found === undefined ? none(`${id} has no rule ${is}`) : (found as Extract<Rule, { readonly is: K }>);
}
/** The Shell a foe puts on itself in a move. */
const plated = (id: string, move: string): number => {
  const found = opsIn(moveOf(id, move).effect).find((o) => o.op === "gainBlock");
  return found?.op === "gainBlock" ? printed(found.amount as Amount) : none(`${id} puts nothing on in ${move}`);
};

// ---- worked out --------------------------------------------------------------------------------------------------------

/** The Might that so much new Shell makes, and so much still on from last turn. */
export const mightFor = (fresh: number, old = 0): number => Math.floor((fresh + 2 * old) / per);
/** What a hit for `n` comes to with so much Might, on a Cracked foe or from a Numb hand. */
const NONE: StatusStacks = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
const hit = (n: number, might: number, { cracked = 0, numb = 0 } = {}): number => computeHit(n, { ...NONE, grit: might, shaken: numb }, { ...NONE, exposed: cracked }, true, hitFactors(tuning), game.statuses);

/** Where more foes come in on Hard: as which turn ends, by the act. */
const late = ([1, 2, 3] as const).map((act) => {
  const turns = new Set(Object.values(content.cases).filter((c) => c.act === act).flatMap((c) => (c.hardWaves ?? []).map((w) => (w.turn as number) - 1)));
  return { act, turn: turns.size === 1 ? [...turns][0]! : none(`act ${act}: more foes come in at more than one turn`) };
});
if (late[1]!.turn !== late[2]!.turn) none("acts 2 and 3 no longer send them in on one turn");

/** The Might and the blow of an example, chosen so that what the answer says of it can be seen in the number. */
const MIGHT = 5, ON_CRACKED = 4, WHILE_NUMB = 3;
const CUT = hitOf("cut").n;
export const N = {
  ...TUNING, draw: tuning.draw, energy: eco.energy, might: MIGHT,
  cut: CUT, plate: printed(first("plate", "block").amount), twoPlates: 2 * printed(first("plate", "block").amount),
  eyes: owns("eyes", "eyes"), burst: printed(first("spall", "damage").amount), stool: printed(first("stool", "damage").amount), drawn: printed(first("miss", "draw").n), headbutt: printed(first("nut", "applyStatus").stacks),
  pays: keeps("pay", "pays", inPlay("pay")), hook: keeps("gaff", "gaff", content.relics[relicId("gaff")]!.passives.statics),
  cracked: { might: ON_CRACKED, plain: hit(CUT, ON_CRACKED), now: hit(CUT, ON_CRACKED, { cracked: 1 }) },
  numb: { might: WHILE_NUMB, plain: hit(CUT, WHILE_NUMB), now: hit(CUT, WHILE_NUMB, { numb: 1 }) },
  /** A blow bigger than what is left of an old shell. */
  over: { left: 5, blow: 20 },
  /** The Shell a Sexton digs itself, and a Cut of hers that meets it. */
  digs: plated("sexton_hen", "digs"), cutWith: CUT + 11,
  late,
} as const;
