// `cage.check` (T4 unit cage; synthesis 13.1, 20.2 and 20.3): the cage's data on content holds the rules, and each way to
// break them, planted as JSON on the fixture, is a fault naming the card, the thing, the case or the status. Promises 18
// and 25 are read here on the fixture and on the pack.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CaseDef, EnemyDef, Game, Json, MechFault, Op, StatusTable } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { cageCheck, cageOps, hidersIn, parseCard, parseThing, readCase, readThing, undoBounds } from "../mechanics/cage/data.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { STATUSES, fixture, thingIdOf, withContent } from "./helpers/cage-fixture.ts";

/** The fault of a code whose words hold `words`, or undefined. */
const found = (game: Game, code: string, words: string | RegExp): MechFault | undefined =>
  cageCheck(game).find((f) => f.code === code && (typeof words === "string" ? f.message.includes(words) : words.test(f.message)));

/** The fixture with one card rewritten (a JSON plant). */
function withCard(k: KindKey, change: (def: ActionCardDef) => ActionCardDef): Game {
  const cid = kindId(k);
  return withContent((c) => ({ ...c, cards: { ...c.cards, [cid]: change(c.cards[cid] as ActionCardDef) } }));
}

/** Both faces' operations rewritten the same way. */
const faces = (def: ActionCardDef, ops: (effect: readonly Op[]) => readonly Op[]): ActionCardDef => ({ ...def, base: { ...def.base, effect: ops(def.base.effect) }, upgraded: { ...def.upgraded, effect: ops(def.upgraded.effect) } });

/** The fixture with one thing rewritten. */
function withThing(k: Parameters<typeof thingIdOf>[0], change: (def: EnemyDef) => EnemyDef): Game {
  const eid = thingIdOf(k);
  return withContent((c) => ({ ...c, enemies: { ...c.enemies, [eid]: change(c.enemies[eid] as EnemyDef) } }));
}

/** A thing's first move with operations added to it. */
const firstMoveAdds = (def: EnemyDef, ops: readonly Op[]): EnemyDef => ({
  ...def,
  pattern: { ...def.pattern, actions: def.pattern.actions.map((a, i) => (i === 0 ? { ...a, effect: [...a.effect, ...ops] } : a)) as unknown as typeof def.pattern.actions },
});

describe("cage.check on the fixture and the pack", () => {
  it("promise 25: the fixture's kinds, its things, its fights and its statuses hold the rules: no status lasts a number of turns", () => {
    // A3 r1: the fixture deals every kind of the pack, the probe's 53 and the pool's.
    expect(KIND_KEYS.length).toBeGreaterThanOrEqual(53);
    expect(cageCheck(fixture)).toEqual([]);
  });

  it("promise 18: cage.check on the pack finds no card aimed at a thing for a word whose thing the cage picks, and no other fault", () => {
    expect(cageCheck(pack)).toEqual([]);
  });

  it("a thing's, a card's and a case's data parse at the boundary, and what does not parse says why", () => {
    expect(parseThing({ push: 4, cls: "safe" })).toEqual({ push: 4, cls: "safe" });
    expect(parseThing({ push: 23, cls: "keter", counts: 1 })).toEqual({ push: 23, cls: "keter", counts: 1 });
    expect(parseThing({ push: 3, cls: "safe", hides: true })).toEqual({ push: 3, cls: "safe", hides: true });
    expect(readThing({ push: 4, cls: "apollyon" })).toMatch(/no class/);
    expect(readThing({ push: -1, cls: "safe" })).toMatch(/no push/);
    expect(readThing({ push: 4, cls: "safe", nerve: 8 })).toMatch(/does not read: nerve/);
    expect(readThing(undefined)).toMatch(/missing/);
    expect(parseThing({ push: 4, cls: "apollyon" })).toBeNull();
    expect(parseCard({ group: "show", route: "show", role: "reader", loud: { base: 1, upgraded: 1 } })).toEqual({ group: "show", route: "show", role: "reader", loud: { base: 1, upgraded: 1 } });
    expect(parseCard({ group: "cage", loud: { base: 0, upgraded: 0 }, power: true })).toEqual({ group: "cage", loud: { base: 0, upgraded: 0 }, power: true });
    expect(parseCard({ group: "pot", loud: { base: 1, upgraded: 1 } })).toBeNull();
    expect(parseCard({ group: "show", role: "reader", loud: { base: 1, upgraded: 1 } })).toBeNull();
    expect(parseCard({ group: "show", loud: { base: 1 } })).toBeNull();
    expect(readCase(undefined)).toEqual({});
    expect(readCase({ hides: ["a"], calls: ["b"] })).toEqual({ hides: ["a"], calls: ["b"] });
    expect(readCase({ calls: "b" })).toMatch(/calls with something other than a list/);
    // 2026-12-24: the nerve of each limb that comes in SCP-3125's second fight, five for either difficulty.
    const last = pack.content.cases["beast_a3_last_again" as never] as CaseDef, gate = (last.mech![CAGE] as { readonly gate: Record<string, Json> }).gate;
    expect(readCase({ gate })).toMatchObject({ gate: { nerves: gate["nerves"] } });
    for (const nerves of [undefined, [100, 125, 150, 175, 200], { regular: [100, 125, 150, 175, 200] }, { regular: [100, 125, 150, 175, 200], hard: [100, 125, 150, 175] }, { regular: [100, 125, 150, 175, 200], hard: [0, 125, 150, 175, 200] }]) {
      const { nerves: _, ...rest } = gate;
      expect(readCase({ gate: nerves === undefined ? rest : { ...rest, nerves: nerves as Json } }), JSON.stringify(nerves)).toMatch(/no nerve for each of its 5 limbs/);
    }
  });

  it("a card's cage operations are read in order, each with its number and whether it is aimed", () => {
    const def = fixture.content.cards[kindId("unboxing")] as ActionCardDef;
    expect(cageOps(def.base.effect)).toEqual([
      { ev: "aimed", n: 0, aimed: true },
      { ev: "scare", n: 6, aimed: true },
      { ev: "scareByHype", n: 3, aimed: true },
      { ev: "loud", n: 1, aimed: false },
    ]);
  });

  it("a hider hides by its own data or by its case's list, and only in a room it is in", () => {
    expect([...hidersIn(fixture, "fx_rack")]).toEqual(["fx_rack"]);
    expect([...hidersIn(fixture, "fx_moths")]).toEqual([]);
    const listed = withContent((c) => ({ ...c, cases: { ...c.cases, fx_moths: { ...(c.cases["fx_moths" as never] as CaseDef), mech: { [CAGE]: { hides: ["fx_moth"] } } } } }));
    expect([...hidersIn(listed, "fx_moths")]).toEqual(["fx_moth"]);
  });

  it("section 9's bounds are read from the starter: the most Fright its best hand lands on one thing, and the bars its cards put up", () => {
    // Four Surprise! at 5 and Loud 1, and Hello, Everybody!'s 2 and Loud 2 (T5 r9): 28. Three Put Up Bars at 6: 18.
    expect(undoBounds(fixture)).toEqual({ fright: 28, bars: 18 });
  });
});

describe("20.3's breaks of cage.check, each planted as JSON and caught", () => {
  it("break: a card with a mech event the cage does not know, caught by cage.check", () => {
    const g = withCard("put_up_bars", (d) => faces(d, (e) => [{ op: "mech", id: CAGE, ev: "walls", n: 6 } as Op, ...e.slice(1)]));
    expect(found(g, "card", "says walls to the cage, a word it does not know")).toBeDefined();
  });

  it("break: an aimed card with no aimed, caught by cage.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => e.filter((o) => !(o.op === "mech" && o.ev === "aimed"))));
    expect(found(g, "card", "does not lead with aimed")).toBeDefined();
  });

  it("an aimed word with no target, caught by cage.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => e.map((o) => (o.op === "mech" && o.ev === "scare" ? ({ op: "mech", id: CAGE, ev: "scare", n: 5 } as Op) : o))));
    expect(found(g, "card", "scare has no target")).toBeDefined();
  });

  it("break: a power not used up, caught by cage.check", () => {
    const g = withCard("scaffolding", (d) => ({ ...d, base: { ...d.base, keywords: [] } }));
    expect(found(g, "card", "lays the power scaffold and is not used up")).toBeDefined();
    expect(cageCheck(g).filter((f) => f.path.endsWith(".upgraded"))).toEqual([]);
  });

  it("break: a core damage on a card, caught by cage.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => [e[0]!, { op: "damage", amount: 5, times: 1, target: { sel: "chosen" } } as Op, ...e.slice(1)]));
    expect(found(g, "card", "lowers a thing's health by a core damage")).toBeDefined();
  });

  it("break: a card aimed at a thing the cage would pick itself (Last One In aimed at its thing), caught by cage.check", () => {
    const aimed = { op: "mech", id: CAGE, ev: "aimed", n: 0, target: { sel: "chosen" } } as Op;
    const g = withCard("last_one", (d) => ({ ...faces(d, (e) => [aimed, ...e.map((o) => (o.op === "mech" && o.ev === "runNow" ? ({ ...o, target: { sel: "chosen" } } as Op) : o))]), type: "attack" }));
    expect(found(g, "card", "would not be the one it is for")).toBeDefined();
  });

  it("break: a status that lasts two turns, caught by cage.check (promise 25)", () => {
    const twoTurns: StatusTable = STATUSES.map((d) => (d.name === "Starstruck" ? { ...d, sparesFresh: true } : d));
    expect(found({ ...fixture, statuses: twoTurns }, "status", "Starstruck ticks (sideEnd, sparing a fresh one)")).toBeDefined();
    const corneredTicks: StatusTable = STATUSES.map((d) => (d.name === "harder hits" ? { ...d, ticks: "sideEnd" } : d));
    expect(found({ ...fixture, statuses: corneredTicks }, "status", "harder hits ticks (sideEnd)")).toBeDefined();
  });

  it("break: a thing that mends its whole nerve each turn, caught by cage.check (promise 24)", () => {
    const mends = (amount: number): Op => ({ op: "mend", amount, target: { sel: "self" } }) as Op;
    // The moth mends its 8 of nerve: within the starter's 28, and still its whole nerve.
    expect(found(withThing("moth", (d) => firstMoveAdds(d, [mends(8)])), "thing", "mends D-Class's whole nerve (8)")).toBeDefined();
    // The Counting Man mends 40: more than the starter lands on one thing in a turn.
    expect(found(withThing("counting", (d) => firstMoveAdds(d, [mends(40)])), "thing", "mends 40 nerve, more than the starter lands on one thing in a turn (28)")).toBeDefined();
    // A little mending is the thing's own to have.
    expect(cageCheck(withThing("counting", (d) => firstMoveAdds(d, [mends(5)])))).toEqual([]);
  });

  it("a thing that cuts more bars a move than the starter puts up, caught by cage.check (promise 24)", () => {
    const cut = (n: number): Op => ({ op: "mech", id: CAGE, ev: "cut", n }) as Op;
    expect(found(withThing("guard", (d) => firstMoveAdds(d, [cut(10), cut(9)])), "thing", "cuts 19 bars, more than the starter's cards put up (18)")).toBeDefined();
  });

  it("break: an enemy word the cage does not know, caught by cage.check", () => {
    const lock = { op: "mech", id: CAGE, ev: "lock", n: 0 } as Op;
    expect(found(withThing("moth", (d) => firstMoveAdds(d, [lock])), "thing", "says lock to the cage, which knows only")).toBeDefined();
  });

  // A4 (2026-12-19) built `open` and `forget`: each is bounded as section 9 and the gate's row ask (G2-gate-row) say.
  it("break: a door to the gate for no room, and a forgetting past section 9, caught by cage.check", () => {
    const word = (ev: string, n: number): Op => ({ op: "mech", id: CAGE, ev, n }) as Op;
    expect(found(withThing("moth", (d) => firstMoveAdds(d, [word("open", 0)])), "thing", "opens the gate while fewer than 0 are on the board")).toBeDefined();
    expect(found(withThing("moth", (d) => firstMoveAdds(d, [word("open", 4)])), "thing", "opens the gate while fewer than 4 are on the board")).toBeDefined();
    expect(found(withThing("counting", (d) => firstMoveAdds(d, [word("forget", 40)])), "thing", "forgets 40 Fright, more than the starter lands on one thing in a turn (28)")).toBeDefined();
    expect(found(withThing("moth", (d) => firstMoveAdds(d, [word("forget", 8)])), "thing", "forgets its whole nerve (8)")).toBeDefined();
    expect(cageCheck(withThing("counting", (d) => firstMoveAdds(d, [word("forget", 10)])))).toEqual([]);
  });

  it("a card that takes a thing's move, and a dare card, are used up, caught by cage.check", () => {
    const prize = withCard("prize", (d) => ({ ...d, base: { ...d.base, keywords: [] } }));
    expect(found(prize, "card", "takes a thing's move (prize) and is not used up")).toBeDefined();
    const hesitates = withCard("selfie", (d) => faces(d, (e) => [e[0]!, { op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" } as Op, ...e.slice(1)]));
    expect(found(hesitates, "card", "takes a thing's move (changeIntent) and is not used up")).toBeDefined();
    const dare = withCard("double_dare", (d) => ({ ...d, upgraded: { ...d.upgraded, keywords: [] } }));
    expect(found(dare, "card", "takes a dare and is not used up")).toBeDefined();
    const bet = withCard("steel_bars", (d) => faces(d, (e) => [{ op: "mech", id: DARE, ev: "bet", n: 2 } as Op, ...e]));
    expect(found(bet, "card", "Steel Bars takes a dare and is not used up")).toBeDefined();
  });

  it("a kept card that is not kept, caught by cage.check (promise 14)", () => {
    const g = withCard("duck", (d) => {
      const { kept: _k, ...rest } = d;
      return rest as ActionCardDef;
    });
    expect(found(g, "card", "Duck is not kept")).toBeDefined();
  });

  it("a Loud number that is not last, that its data does not say, or that a card lacks, caught by cage.check", () => {
    const first = withCard("put_up_bars", (d) => faces(d, (e) => [e[e.length - 1]!, ...e.slice(0, -1)]));
    expect(found(first, "card", "Loud number is not its last operation")).toBeDefined();
    const louder = withCard("put_up_bars", (d) => ({ ...d, mech: { [CAGE]: { group: "starter", loud: { base: 2, upgraded: 0 } } as unknown as Json } }));
    expect(found(louder, "card", "data says Loud 2 and its base face is Loud 0")).toBeDefined();
    const none = withCard("take_cover", (d) => faces(d, (e) => e.filter((o) => !(o.op === "mech" && o.ev === "loud"))));
    expect(found(none, "card", "Take Cover has 0 Loud numbers")).toBeDefined();
  });

  it("a card word that reads a core count, caught by cage.check", () => {
    const g = withCard("steel_bars", (d) => faces(d, (e) => e.map((o) => (o.op === "mech" && o.ev === "bars" ? ({ ...o, n: { base: 2, per: 1, of: { count: "playedThisTurn" } } } as Op) : o))));
    expect(found(g, "card", "says bars to the cage with something other than a whole number")).toBeDefined();
  });

  it("a thing with no push or class, and a card with no cage data, caught by cage.check", () => {
    expect(found(withThing("moth", (d) => ({ ...d, mech: {} })), "thing", "D-Class's cage data is missing")).toBeDefined();
    const bare = withCard("put_up_bars", (d) => {
      const { mech: _m, ...rest } = d;
      return rest as ActionCardDef;
    });
    expect(found(bare, "card", "Put Up Bars's cage data is missing")).toBeDefined();
  });

  it("a status that lowers health, put on a thing by a card, caught by cage.check", () => {
    const stated: StatusTable = [...STATUSES, { id: "jitters", behaviour: "overTime", ticks: "never", name: "Jitters" }];
    expect(cageCheck({ ...fixture, statuses: stated })).toEqual([]);
    const jitters = { op: "applyStatus", status: "jitters", stacks: 2, target: { sel: "chosen" } } as unknown as Op;
    const g = withCard("surprise", (d) => faces(d, (e) => [e[0]!, jitters, ...e.slice(1)]));
    expect(found({ ...g, statuses: stated }, "status", "puts Jitters on a thing, a status that lowers health")).toBeDefined();
  });

  it("a table without the cage's statuses, caught by cage.check", () => {
    expect(found({ ...fixture, statuses: STATUSES.filter((d) => d.name !== "harder hits") }, "status", "states no Cornered")).toBeDefined();
  });

  it("a case whose hiders are not in its room, or whose boss calls a thing the game lacks, caught by cage.check", () => {
    const listing = (data: Json): Game => withContent((x) => ({ ...x, cases: { ...x.cases, fx_moth: { ...(x.cases["fx_moth" as never] as CaseDef), mech: { [CAGE]: data } } } }));
    expect(cageCheck(listing({ hides: ["fx_moth"] }))).toEqual([]);
    expect(found(listing({ hides: ["nobody"] }), "case", "says nobody hides in it, and no nobody is in its room")).toBeDefined();
    expect(found(listing({ calls: ["nobody"] }), "case", "boss calls nobody, a thing the game does not have")).toBeDefined();
    expect(found(listing({ hides: true }), "case", "says hides with something other than a list")).toBeDefined();
  });
});
