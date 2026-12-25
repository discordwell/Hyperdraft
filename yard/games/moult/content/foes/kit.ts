// The words the foes are written in. A foe is its moves, the order they come in, the lunge it makes when it smells a
// moult (mechanics/moult.ts), and the one rule it has of its own (mechanics/beasts.ts).

import type { ActionDef, CaseDef, CaseTier, EnemyDef, EnemySlot, Json, Op, PatternDef, TraitDef } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId } from "../../../../packages/core/src/index.ts";
import type { BeastData, Begins, RoomData, Rule } from "../../mechanics/beasts.ts";
import { ASIDE, BALL, BANG, FALL, GUARDS, OVER, PAST, does, drawsBack, smellsSays, traitsOf } from "../../mechanics/beasts.ts";
import { MOULT } from "../../mechanics/kinds.ts";

export const strikes = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
/** Goes to health whatever she wears; `fall`: takes as much as the Shell she wears. */
export const past = (amount: number, times = 1, ...flags: string[]): Op => ({ op: "attack", amount, times, flags: [PAST, ...flags] });
export const fall = (): Op => ({ op: "attack", amount: 0, times: 1, flags: [FALL] });
/** No cast takes it. `aside`: it comes beside what the foe is really doing, which is no attack. */
export const over = (amount: number, times = 1): Op => ({ op: "attack", amount, times, flags: [OVER] });
export const aside = (amount: number, ...flags: string[]): Op => ({ op: "attack", amount, times: 1, flags: [...flags, OVER, ASIDE] });
/** The bang that follows a fist: double where the fist broke her Shell. */
export const bang = (amount: number): Op => ({ op: "attack", amount, times: 1, flags: [BANG] });
/** The ball getting to her: its weight, whatever that is by then. */
export const ball = (): Op => ({ op: "attack", amount: 0, times: 1, flags: [BALL] });
/** The guards, who come with its move when she has broken an order. */
export const guards = (amount: number): Op => ({ op: "attack", amount, times: 1, flags: [GUARDS] });
export const plates = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
export const grows = (n: number): Op => ({ op: "applyStatus", status: "grit", stacks: n, target: { sel: "self" } });
export const allGrow = (n: number): Op => ({ op: "applyStatus", status: "grit", stacks: n, target: { sel: "allEnemies" } });
export const cracks = (n: number): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel: "player" } });
export const numbs = (n: number): Op => ({ op: "applyStatus", status: "shaken", stacks: n, target: { sel: "player" } });
export const leaks = (n: number): Op => ({ op: "applyStatus", status: "bleeding", stacks: n, target: { sel: "player" } });
/** What no foe of weight falls before (mechanics/beasts/king.ts `strikesFirst`). */
export const TURN = "Not before its turn";
/** A wind-up: it shows what the move behind it will hit for. */
export const winds = (): Op => does("winds");
export { does };

/** `how` is the blow's shape for the page, null for a move that does not strike. */
export const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });

type Order = { readonly opener?: readonly string[]; readonly cycle: readonly string[] };
type Beast = {
  readonly hp: number;
  /** An ordinary one's health on Regular, where that is not 85 in 100 of Hard's. */
  readonly regular?: number;
  readonly moves: readonly ActionDef[];
  /** The order they come round in; absent, every move in turn. */
  readonly order?: Order;
  readonly lunge?: ActionDef;
  /** Moves no order names: its rule puts them in. */
  readonly put?: readonly ActionDef[];
  readonly rules?: readonly Rule[];
  /** What a move hits harder by each time it comes round. */
  readonly grows?: Readonly<Record<string, number>>;
  /** Moves in which it cannot smell her. */
  readonly blind?: readonly string[];
  /** What is another on Hard: by the move ("lunge" too), what its first hits come to; by the rule, what of it is another; what its moves grow by. */
  readonly hard?: {
    readonly hits: Readonly<Record<string, number | readonly number[]>>;
    readonly rules?: { readonly [K in Rule["is"]]?: Partial<Extract<Rule, { readonly is: K }>> };
    readonly grows?: Readonly<Record<string, number>>;
  };
  readonly role?: EnemyDef["role"];
  readonly acts?: EnemyDef["acts"];
};

/** Its move with its hits as Hard has them. */
function hardened(m: ActionDef, hits: number | readonly number[] | undefined): ActionDef {
  if (hits === undefined) return m;
  const left = [hits].flat();
  const hardEffect = m.effect.map((o): Op => { const amount = o.op === "attack" ? left.shift() : undefined; return amount === undefined ? o : { ...o, amount } as Op; });
  if (left.length > 0) throw new Error(`${m.name} has fewer hits than Hard gives it`);
  return { ...m, hardEffect };
}
/** The beast that it is on Hard. */
function onHard({ hard, ...b }: Beast): Beast {
  if (hard === undefined) return b;
  const as = (m: ActionDef): ActionDef => { const { hardEffect, ...same } = hardened(m, hard.hits[m.id]); return { ...same, effect: hardEffect ?? m.effect }; };
  return { ...b, ...(b.lunge === undefined ? {} : { lunge: as(b.lunge) }), rules: b.rules?.map((r): Rule => ({ ...r, ...hard.rules?.[r.is] }) as Rule) ?? [], grows: { ...b.grows, ...hard.grows } };
}
const traitsHere = (b: Beast): readonly TraitDef[] => [...traitsOf(b.rules ?? []), ...nose(b)];

/** What it does when it smells a moult, told of every beast that has a lunge. */
function nose(b: Beast): TraitDef[] {
  const op = b.lunge?.effect.find((o) => o.op === "attack");
  if (b.lunge === undefined || op === undefined || op.op !== "attack") return [];
  const more = b.grows?.["lunge"] !== undefined || b.rules?.some((r) => r.is === "waits" || r.is === "buries" || r.is === "loads") === true;
  return [{ id: "smells_moult", name: "Smells a moult", says: smellsSays(b.lunge.name, `${op.amount}${more ? " or more" : ""}`, typeof op.times === "number" ? op.times : 1, op.flags?.includes(PAST) === true) }];
}

/** The lunge. That of a foe which draws a blow back shows the blow that is still to come: whatever else it does that is no attack, it cannot smell her in. */
function lungeOf(id: string, b: Beast): readonly ActionDef[] {
  if (b.lunge === undefined) return [];
  const quiet = b.moves.filter((m) => !m.effect.some((o) => o.op === "attack" && o.flags?.includes(ASIDE) !== true) && b.blind?.includes(m.id) !== true), draws = quiet.filter(drawsBack);
  if (draws.length > 0 && draws.length < quiet.length) throw new Error(`${id}: one that winds up has no other quiet move`);
  return [{ ...b.lunge, id: actionId("lunge"), effect: [...b.lunge.effect, ...(draws.length > 0 ? [winds()] : [])] }];
}

/** On Regular an ordinary foe has 85 in 100 of the health it has on Hard. */
const REGULAR = 0.85;
/**
 * A beast: its health is Hard's. The hard fights and the bosses keep all of it on Regular, too: a newcomer had the Ant-lion down before it bit and
 * the Stag before it threw, and saw nothing of what they are there for (2026-12-24). The ordinary ones had
 * troubled nobody; at whole health too they left 11 of 28 runs of a player that hardly moults to come out of the wood, where it had been 18.
 */
export function beast(id: string, name: string, b: Beast): EnemyDef {
  const order: Order = b.order ?? { cycle: b.moves.map((m) => m.id) };
  const all = [...b.moves, ...(b.put ?? []), ...lungeOf(id, b)], hits = b.hard?.hits ?? {}, odd = Object.keys(hits).find((m) => !all.some((a) => a.id === m));
  if (odd !== undefined) throw new Error(`${id} has no move ${odd}`);
  const pattern: PatternDef = {
    actions: all.map((m) => hardened(m, hits[m.id])) as unknown as PatternDef["actions"],
    opener: (order.opener ?? []).map((m) => actionId(m)) as unknown as PatternDef["opener"],
    then: { kind: "cycle", order: order.cycle.map((m) => actionId(m)) as unknown as Extract<PatternDef["then"], { kind: "cycle" }>["order"] },
    swaps: [],
  };
  const there = onHard(b), says = traitsHere(there).map((t) => t.says), traits = traitsHere(b).map((t, i) => (says[i] === t.says ? t : { ...t, hardSays: says[i]! }));
  const data: BeastData = { rules: b.rules ?? [], grows: b.grows ?? {}, blind: b.blind ?? [], ...(b.hard === undefined ? {} : { hard: { rules: there.rules!, grows: there.grows! } }) };
  return {
    id: enemyId(id), name, acts: b.acts ?? [1], role: b.role ?? "regular", hp: b.regular ?? (b.role === undefined ? Math.round(b.hp * REGULAR) : b.hp), hardBaseHp: b.hp, triggers: [], pattern,
    mech: { [MOULT]: data as unknown as Json }, ...(traits.length === 0 ? {} : { traits }),
  };
}

/** Who stands there, and the move of its order it begins on: "sexton@digs"; "ked" begins on the first. */
function placed(foe: string): { readonly enemy: EnemyDef["id"]; readonly at: string | undefined } {
  const [who, at] = foe.split("@");
  return { enemy: enemyId(who!), at };
}

const slot = (foe: string): EnemySlot => { const { enemy, at } = placed(foe); return { enemy, cast: null, ownStep: null, ...(at === undefined ? {} : { opensOn: actionId(at) }) }; };

/** A fight: who stands there, each as `placed` reads it. */
export const fight = (act: CaseDef["act"], id: string, name: string, tier: CaseTier, ...foes: string[]): CaseDef => ({
  id: caseId(id), name, act, tier, street: false,
  place: { plate: `bg/act/${act}`, mirror: false, ways: [] },
  enemies: foes.map(slot),
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});

/** The other way that fight may open (mechanics/beasts.ts `opensEither`): the same foes in the same places, each on the move it begins on then. "master_gunner@0": with nothing in the claw. */
export function or(room: CaseDef, ...foes: string[]): CaseDef {
  const other = foes.map(placed);
  if (other.map((f) => f.enemy).join() !== room.enemies.map((e) => e.enemy).join()) throw new Error(`${room.id} opens on the same foes either way`);
  const data: RoomData = { or: other.map(({ at }): Begins => (at === undefined ? null : at === "0" ? 0 : actionId(at))) };
  return { ...room, mech: { [MOULT]: data as unknown as Json } };
}

/**
 * From this stop of an act on she has a deck, and on Hard somebody more comes into its ordinary rooms, or they open otherwise (`late`).
 * 2026-12-23: 24 of 25 rooms there cost a knowing hand nothing in the wood, and 15 of 21 in Hasp and in the King.
 */
export const DEEP = 7;

/**
 * What the room is on Hard from the act's stop `from` on (`RoomData.late`). `comes`: they come in as turn 2 ends, or as turn `after`
 * does, even if everybody is dead by then. `opens`: those of its foes who begin elsewhere than they do before, each in its place, "" for one who does not;
 * "sexton@buries", a move no order names: already at it.
 */
export function late(room: CaseDef, from: number, { comes = [], after = 2, opens, strikes }: { readonly comes?: readonly string[]; readonly after?: 1 | 2 | 3; readonly opens?: readonly string[]; readonly strikes?: true }): CaseDef {
  const [first, ...others] = comes.map(slot), begins = opens?.flatMap((foe, i): (readonly [number, Begins])[] => {
    if (foe === "") return [];
    const { enemy, at } = placed(foe);
    if (enemy !== room.enemies[i]?.enemy) throw new Error(`${room.id} has no ${foe} in place ${i + 1}`);
    return [[i, at === undefined ? null : actionId(at)]];
  });
  return {
    ...room,
    ...(first === undefined ? {} : { hardWaves: [{ enemies: [first, ...others], turn: after + 1, onItsTurn: true }] }),
    mech: { [MOULT]: { ...(room.mech?.[MOULT] as object | undefined), late: { from, ...(strikes === undefined ? {} : { strikes }), ...(begins === undefined ? {} : { opens: Object.fromEntries(begins) }) } } as unknown as Json },
  };
}
