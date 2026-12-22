// The hunts' foes (T4 unit hunts, 2026-12-19): a hunter for each of the twenty fights of content/keys.ts and the six
// kinds of kin, as data in the fall's shapes (`FallFoe` on `mech.fall`; docs/yard/pelagic/mechanic/synthesis.md 10,
// draft-2 9.1 and 9.2). The page gives the shark's numbers (synthesis 9: 24 health, Strike 5 Through, Eat 3, Strike 7
// Through) and the ring's moves (10: Eat 2, a strike, a wait); every other number is the T3 simulation's case table
// (round 2's fixer, `foeCase`), as the architect's plan says: a hunter's health its case's at the simulation's 0.8, a
// kin's its toughness, a kin's strike its power, each foe's moves in the simulation's order, round and round. The
// hunters' strikes were raised once Bold and the Bite were removed (`HUNTER_SPECS`, 2026-12-21).
//
// The simulation's words are the fall's: its feed is Eat, its swallow Gape, its lure Beckon, its "at light" At glow,
// its twice core's `times: 2`. A hunter's `power` is what its strikes come to on the turns it strikes (their mean,
// rounded), which the fall's value reads as its strike a turn (value.ts).
//
// One kind of squid stands in five fights (the contract's six kinds of kin; the simulation sized them 2/1 to 3/3):
// it is 2/2 and shows Eat 2, Strike 2, Wait, round and round, so Carmine's ring eats first as section 10 asks. In a
// fight that opens on an empty fall its Eat shows the next move (fall-hunt), so it strikes first there. Section 10's
// ring strikes 3: that wants a squid of its own (see the unit's report).
//
// A kin's moves say when it can block (2026-12-21, the owner: "just do it the Magic way!"): one that strikes or eats is
// tapped in her next turn, and one that waits is not. So a squid can block one turn in three, a thread, a light, a
// bristlemouth and an isopod every other turn, and a hagfish, which always eats or strikes, only as its fight opens.

import type { ActionDef, EnemyDef, Json, Op } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { Family, FallFoe, FoeEv, HitFlag } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { FIGHTS, KIN, hunterOf } from "./keys.ts";

export type Kin = (typeof KIN)[number];
export type FightKey = (typeof FIGHTS)[number]["key"];

/** A foe's id in the content tables: its key as a content id (data.ts `idOf`). */
export const foeId = (key: string) => enemyId(idOf(key));

// ---- the hunt's moves ------------------------------------------------------------------------------------------------

/** An action's id from its parts: lowercase, words joined by `_` (At glow is `at_glow`). */
const moveId = (...parts: readonly (string | number)[]) => actionId(parts.map((p) => String(p).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)).join("_"));

type How = NonNullable<ActionDef["how"]>;

const strikeOf = (n: number, times: 1 | 2, flags: readonly HitFlag[], how: How): ActionDef => ({
  id: moveId("strike", n, ...(times === 2 ? ["twice"] : []), ...flags),
  name: "Strike",
  effect: [flags.length === 0 ? { op: "attack", amount: n, times } : { op: "attack", amount: n, times, flags: [...flags] }],
  how,
});
/** Strike `n`, with its hit words. */
const strike = (n: number, ...flags: HitFlag[]): ActionDef => strikeOf(n, 1, flags, "bite");
/** Strike `n` with arms or threads, not teeth. */
const reach = (n: number, ...flags: HitFlag[]): ActionDef => strikeOf(n, 1, flags, "reach");
/** Strike `n` Twice. */
const twice = (n: number, ...flags: HitFlag[]): ActionDef => strikeOf(n, 2, flags, "bite");

const fallOp = (ev: FoeEv, n: number): Op => ({ op: "mech", id: FALL, ev, n });
const eat = (n: number): ActionDef => ({ id: moveId("eat", n), name: "Eat", effect: [fallOp("eat", n)] });
const grow = (n: number): ActionDef => ({ id: moveId("grow", n), name: "Grow", effect: [fallOp("grow", n)] });
/** Wait: it does nothing, so it stands untapped in her next turn and may block there. */
const wait: ActionDef = { id: moveId("wait"), name: "Wait", effect: [fallOp("wait", 0)] };
/** Call: one kin of this kind joins the hunt, while fewer than the floor's six stand (promise 30). */
const call = (kin: Kin): ActionDef => ({ id: moveId("call"), name: "Call", effect: [{ op: "summon", enemy: foeId(kin), count: 1, upTo: FALL_TUNING.floor }] });

type Moves = readonly [ActionDef, ...ActionDef[]];

/** What a hunter's strikes come to on the turns it strikes: their mean, rounded (a Twice counts both hits). */
export function strikePowerOf(moves: readonly ActionDef[]): number {
  const strikes = moves.flatMap((m) => m.effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? [op.amount * op.times] : [])));
  return strikes.length === 0 ? 0 : Math.round(strikes.reduce((a, b) => a + b, 0) / strikes.length);
}

/** A foe whose moves come round in the order given; a move met twice is one action named twice in the order. */
function foe(key: string, name: string, role: EnemyDef["role"], hp: number, data: FallFoe, moves: Moves, acts: EnemyDef["acts"]): EnemyDef {
  const actions: Moves = [moves[0], ...moves.slice(1).filter((m, i) => !moves.slice(0, i + 1).some((o) => o.id === m.id))];
  return {
    id: foeId(key),
    name,
    acts,
    role,
    hp,
    pattern: { actions, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

// ---- the kin (14.5: six kinds) -------------------------------------------------------------------------------------------

type KinSpec = { readonly name: string; readonly family: Family; readonly power: number; readonly toughness: number; readonly stings?: true; readonly moves: (power: number) => Moves; readonly acts: EnemyDef["acts"] };

/** The six kinds of kin. A kin strikes for its power (`foesCheck`); its health is its toughness. */
export const KIN_SPECS: Readonly<Record<Kin, KinSpec>> = {
  // Carmine's pack (flashes): the stragglers, his biggest's, the cold and frozen packs, and his ring.
  "kin-squid": { name: "Squid", family: "flashes", power: 2, toughness: 2, moves: (p) => [eat(2), reach(p), wait], acts: [1, 2, 3] },
  // The stingers' threads: whatever a thread touches dies.
  "kin-thread": { name: "Thread", family: "threads", power: 1, toughness: 3, stings: true, moves: (p) => [wait, reach(p)], acts: [1] },
  // The small lights beside the lure hunters.
  "kin-light": { name: "Little Light", family: "lure", power: 2, toughness: 2, moves: (p) => [strike(p), wait], acts: [2] },
  // The fish Auntie Glim's light draws in: she Calls them, none stands as her fight opens.
  "kin-drawn": { name: "Bristlemouth", family: "lure", power: 2, toughness: 2, moves: (p) => [strike(p), wait], acts: [2] },
  // The scavengers: they eat what falls, then strike.
  "kin-hagfish": { name: "Hagfish", family: "slime", power: 2, toughness: 2, moves: (p) => [eat(1), strike(p)], acts: [3] },
  // Shell and legs: slow, hard to kill, a blocker first.
  "kin-isopod": { name: "Isopod", family: "legs", power: 1, toughness: 5, moves: (p) => [wait, strike(p)], acts: [3] },
};

const kinFoe = (key: Kin): EnemyDef => {
  const k = KIN_SPECS[key];
  const data: FallFoe = k.stings === undefined ? { role: "kin", family: k.family, power: k.power } : { role: "kin", family: k.family, power: k.power, stings: k.stings };
  return foe(key, k.name, "regular", k.toughness, data, k.moves(k.power), k.acts);
};

// ---- the hunters (10; one a fight) -----------------------------------------------------------------------------------

type HunterSpec = { readonly name: string; readonly hp: number; readonly dark?: true; readonly moves: Moves };

/**
 * The rules unit, 2026-12-21: with Bold and Maren's Bite removed the expert won 49 of 60 Hard runs against 30 of the
 * same 60 before, so the hunters strike harder: Act 1's three hard fights and its boss 1 more on each strike, its
 * first three fights 1 more on their bigger strike, Act 2's hunters 1 more and Act 3's 2 more on each strike (the
 * losses had moved out of Act 3 and back into Act 1 when every hunter struck 1 more). That leaves Hard a little easier
 * than it was (101 of 150 won, 80 of the same 150 before): they are set again once ink and the draw have changed.
 * Section 9's Blue Shark keeps its numbers as the example fight plays them.
 *
 * Each fight's hunter: its name, its health, whether it is dark (a lure's or the eye's: its strike shows its number only
 * while the floor glows, promise 24), and its moves in order. Names are the animals the story's scenes show.
 */
export const HUNTER_SPECS: Readonly<Record<FightKey, HunterSpec>> = {
  // ---- Act 1, the Blue ----
  "a1-first-stragglers": { name: "Pack Squid", hp: 10, moves: [call("kin-squid"), reach(2), reach(4)] },
  "a1-first-threads": { name: "Jelly", hp: 11, moves: [reach(2), eat(2), reach(3)] },
  // "A long silver fish with a tall sail on its back" (the story's opening).
  "a1-first-fangs": { name: "Lancetfish", hp: 12, moves: [strike(3, "through"), strike(4), eat(2)] },
  "a1-long": { name: "The Long One", hp: 19, moves: [reach(4), call("kin-thread"), reach(5)] },
  // Section 9's example fight.
  "a1-shark": { name: "Blue Shark", hp: 24, moves: [strike(5, "through"), eat(3), strike(7, "through")] },
  "a1-biggest": { name: "Carmine's Biggest", hp: 21, moves: [reach(6), call("kin-squid"), reach(6)] },
  "boss-1": { name: "Broadbill", hp: 32, moves: [strike(5, "through"), twice(4), grow(1), strike(6, "through")] },
  // ---- Act 2, the Sparks ----
  "a2-first-lamp": { name: "Dragonfish", hp: 18, dark: true, moves: [strike(4, "beckon"), strike(5), eat(2)] },
  "a2-first-teeth": { name: "Daggertooth", hp: 19, moves: [strike(5, "gape"), eat(3), strike(4)] },
  "a2-first-cold": { name: "Cold Squid", hp: 16, moves: [reach(4), call("kin-squid"), reach(4)] },
  "a2-fangtooth": { name: "Fangtooth", hp: 29, moves: [strike(7, "gape"), strike(6, "through"), eat(3)] },
  "a2-red": { name: "Stoplight Loosejaw", hp: 27, dark: true, moves: [strike(7, "beckon"), strike(7), call("kin-light")] },
  "a2-giant": { name: "The Long Arms", hp: 35, dark: true, moves: [reach(10, "atGlow"), reach(4, "through"), reach(8, "atGlow"), grow(1)] },
  "boss-2": { name: "Auntie Glim", hp: 56, moves: [strike(8, "beckon"), call("kin-drawn"), strike(9, "gape"), eat(3)] },
  // ---- Act 3, the Bottom ----
  "a3-first-slime": { name: "Hagfish Knot", hp: 16, moves: [eat(4), strike(6), eat(3)] },
  "a3-first-shells": { name: "Giant Isopod", hp: 24, moves: [strike(6), eat(3), strike(6)] },
  "a3-first-frozen": { name: "Frozen Squid", hp: 19, moves: [reach(5), call("kin-squid"), reach(6)] },
  "a3-unfed": { name: "The One That Hasn't Eaten", hp: 40, moves: [strike(9, "gape"), eat(6), strike(10)] },
  "a3-spider": { name: "Long Legs", hp: 35, moves: [reach(8, "through"), reach(8), eat(3)] },
  // On the whale: he Calls his ring first, then strikes, Eats, strikes.
  "boss-3": { name: "Carmine", hp: 72, moves: [call("kin-squid"), reach(8), eat(4), reach(10)] },
};

const ROLE = { normal: "regular", elite: "elite", boss: "boss" } as const satisfies Readonly<Record<(typeof FIGHTS)[number]["tier"], EnemyDef["role"]>>;

const hunterFoe = (fight: (typeof FIGHTS)[number]): EnemyDef => {
  const h = HUNTER_SPECS[fight.key];
  if (h === undefined) throw new Error(`no hunter for the fight ${fight.key}`);
  const power = strikePowerOf(h.moves);
  const data: FallFoe = h.dark === true ? { role: "hunter", family: fight.family, power, dark: true } : { role: "hunter", family: fight.family, power };
  return foe(hunterOf(fight.key), h.name, ROLE[fight.tier], h.hp, data, h.moves, [fight.act]);
};

/** The 26 foes (14.5), in content/keys.ts's order: a hunter for each fight, then the six kin. */
export const FOE_DEFS: readonly EnemyDef[] = [...FIGHTS.map(hunterFoe), ...KIN.map(kinFoe)];
