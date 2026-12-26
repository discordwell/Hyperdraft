// The words the foes are written in. A foe is its moves, the order they come in, the lunge it makes when it smells a
// moult (mechanics/moult.ts), and the one rule it has of its own (mechanics/beasts.ts).

import type { ActionDef, CaseDef, CaseTier, EnemyDef, EnemySlot, Json, Op, PatternDef, TraitDef } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId } from "../../../../packages/core/src/index.ts";
import type { BeastData, Begins, RoomData, Rule } from "../../mechanics/beasts.ts";
import { ASIDE, BALL, BANG, FALL, GUARDS, OVER, PAST, does, drawsBack, smellsSays, traitsOf } from "../../mechanics/beasts.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { isLoy } from "../../mechanics/beasts/loy.ts";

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
  /** An ordinary one's health on Regular, where that is not the act's share of Hard's (`REGULAR`). */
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
  readonly role?: EnemyDef["role"];
  readonly acts?: EnemyDef["acts"];
};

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
  const whole = (effect: ActionDef["effect"]): ActionDef["effect"] => [...effect, ...(draws.length > 0 ? [winds()] : [])];
  return [{ ...b.lunge, id: actionId("lunge"), effect: whole(b.lunge.effect), ...(b.lunge.hardEffect === undefined ? {} : { hardEffect: whole(b.lunge.hardEffect) }) }];
}

/**
 * How much of its health on Hard a foe has on Regular, by the act it is first met in: an ordinary one, a hard one or a boss, and Loy. 2026-12-25: with 85 in
 * 100 for the ordinary ones of every act and all of it for the great ones, 6 of 98 first runs by somebody who knows such games were won on Regular (the
 * aim is about 30), and 49 ended in the second act.
 * Then Loy was where they ended: 11 of the 19 who got there.
 */
const REGULAR = { ordinary: { 1: 0.85, 2: 0.85, 3: 0.75 }, great: { 1: 1, 2: 0.85, 3: 0.85 }, loy: 0.6 } as const;
/**
 * And how hard Loy hits there. With a third less health and the same blows Loy still ended 24 of the 42 first runs of 98 that got there, and 18 were won
 * (2026-12-25; the players' twenty said the same). Their decks, set before Loy again, won twice as often at 70 in 100. What goes past Shell stays as it
 * is: its number is told in words.
 */
const LOY_HITS = 0.7;
const eased = (m: ActionDef): ActionDef => {
  const effect = m.effect.map((o): Op => (o.op === "attack" && typeof o.amount === "number" && o.flags?.includes(PAST) !== true ? { ...o, amount: Math.round(o.amount * LOY_HITS) } : o));
  return { ...m, effect, hardEffect: m.effect };
};
/**
 * A beast: its health is Hard's. The hard fights and the bosses of the first act keep all of it on Regular, too: a newcomer had the Ant-lion down before it bit and
 * the Stag before it threw, and saw nothing of what they are there for (2026-12-24). The ordinary ones had
 * troubled nobody; at whole health too they left 11 of 28 runs of a player that hardly moults to come out of the wood, where it had been 18.
 */
export function beast(id: string, name: string, hard: Beast): EnemyDef {
  const b: Beast = !isLoy(id) ? hard : { ...hard, moves: hard.moves.map(eased), ...(hard.put === undefined ? {} : { put: hard.put.map(eased) }), ...(hard.lunge === undefined ? {} : { lunge: eased(hard.lunge) }) };
  const order: Order = b.order ?? { cycle: b.moves.map((m) => m.id) };
  const pattern: PatternDef = {
    actions: [...b.moves, ...(b.put ?? []), ...lungeOf(id, b)] as unknown as PatternDef["actions"],
    opener: (order.opener ?? []).map((m) => actionId(m)) as unknown as PatternDef["opener"],
    then: { kind: "cycle", order: order.cycle.map((m) => actionId(m)) as unknown as Extract<PatternDef["then"], { kind: "cycle" }>["order"] },
    swaps: [],
  };
  const rules = b.rules ?? [], traits = [...traitsOf(rules), ...nose(b)];
  const data: BeastData = { rules, grows: b.grows ?? {}, blind: b.blind ?? [] };
  return {
    id: enemyId(id), name, acts: b.acts ?? [1], role: b.role ?? "regular", hp: b.regular ?? Math.round(b.hp * (isLoy(id) ? REGULAR.loy : REGULAR[b.role === undefined ? "ordinary" : "great"][(b.acts ?? [1])[0] as 1 | 2 | 3])), hardBaseHp: b.hp, triggers: [], pattern,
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
