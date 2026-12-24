// The end of the turn as a payload (unit `payload`; mechanics/train/payload.ts): the text, the price of a lay, what the
// train takes, the names and their reading back, the search's seeds and growth in every order, and the forecast. Its
// promises are the plan's 1, 2 and 16 (bible/plan.ts). Each example is a function of the thing it tests, so a planted
// copy runs the same example and fails it. Most run on the fake port (test/helpers/fake-port.ts); the last block runs
// the member through the engine on the pack.

import { describe, expect, it } from "vitest";
import type { CardUid, EventBlock, GameEvent, GameState, Mechanic, PayloadFire } from "../../../packages/core/src/index.ts";
import { createLog, encSim, forecastTurn, newRun, observe, payloadForecast, payloadsOf, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { EncounterSetup } from "../../../packages/sim/src/index.ts";
import { encounterState, growthOrderFaults, growthProbeStates, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, EXAMPLE, card, fight } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { Namer } from "../mechanics/train/lays.ts";
import { layCost } from "../mechanics/train/lays.ts";
import { firesOf, forecastOn, parsePayload, payloadOf, whistleEnds, whistleGrow, whistleMenu, whistleName, whistlePrice, whistleProblem, whistleRead, whistleSeeds } from "../mechanics/train/payload.ts";
import { whistle } from "../mechanics/train/whistle.ts";
import type { TrainCtx, Whistle } from "../mechanics/types.ts";
import { firstFight } from "./helpers/chart-walk.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

// ---- section 9's fight on the fake port ------------------------------------------------------------------------------

const HB = [1, 2, 3, 4, 5];
const BR = [6, 7, 8, 9, 10];
const CS = 11;
const SH = 12;
const SC = 13;
const DS = 14;
const CINDERS = [21, 22, 23];

type Fight = { readonly f: FakeFight; readonly ctx: TrainCtx };

const nameOf = (f: FakeFight, uid: number): string => {
  const c = f.cards.get(uid);
  return c === undefined ? `card #${uid}` : c.cinder ? "Cinder" : KINDS[c.key as CardKey].name;
};

/** Every card section 9's deck holds, a Double Shift and three Cinders, by the uids above. */
function deal(f: FakeFight): void {
  for (const u of HB) addCard(f, u, "headbutt");
  for (const u of BR) addCard(f, u, "brace");
  addCard(f, CS, "coal_shovel");
  addCard(f, SH, "steam_hammer");
  addCard(f, SC, "salvage_crew");
  addCard(f, DS, "double_shift");
  for (const u of CINDERS) addCard(f, u, "cinder");
}

/**
 * Section 9's fight at each turn's whistle, after the hand's plays (synthesis section 9): the Rail Gang's health, the
 * train on four flatcars, the Heat and Drag the turn's run left, the hand and the energy left.
 */
function section9(turn: 1 | 2 | 3 | 4): Fight {
  const i = turn - 1;
  const f = fakeFight([{ key: "rail_gang", hp: [75, 51, 33, 3][i]!, at: "ahead" }]);
  deal(f);
  const ctx = fakeCtx(f, { flatcars: EXAMPLE.flatcars });
  const train: readonly (readonly (readonly [number, number])[])[] = [[], [[1, CS], [2, SH]], [[1, CS], [2, SH], [4, SC]], [[1, CS], [2, SH], [4, SC]]];
  const cars = train[i]!;
  for (const [flatcar, uid] of cars) onFlatcar(ctx, f, flatcar, uid);
  ctx.s.heat = [0, 2, 2, 2][i]!;
  ctx.s.drag = [0, 1, 1, 1][i]!;
  f.hand = [[CS, SH, HB[0]!, BR[1]!], [SC, HB[2]!, BR[2]!], [HB[0]!, HB[1]!, BR[0]!, BR[3]!], [...CINDERS, BR[1]!]][i]!;
  f.energy = [2, 1, 2, 2][i]!;
  f.draws = [HB[3]!, HB[4]!];
  return { f, ctx };
}

/** A copy of a fight, as core's `payloadForecast` gives the member one. */
function copy(x: Fight): Fight {
  const f = structuredClone(x.f);
  return { f, ctx: fakeCtx(f, { s: structuredClone(x.ctx.s), tuning: x.ctx.t }) };
}

/** Everything a fight holds, to show a member left it as it was. */
const held = (x: Fight): string => JSON.stringify({ s: x.ctx.s, f: { ...x.f, cards: [...x.f.cards], fittings: [...x.f.fittings] } });

/** Every payload the train lists, seeds and grows on a fight: the menu, the seeds, and all growth from them. */
function everyPayload(ctx: TrainCtx): string[] {
  const out = new Set([...whistleMenu(ctx), ...whistleSeeds(ctx, false)]);
  const queue = [...out];
  while (queue.length > 0) for (const g of whistleGrow(ctx, queue.shift()!)) if (!out.has(g)) (out.add(g), queue.push(g));
  return [...out];
}

const named: (f: FakeFight) => Namer = (f) => (uid) => nameOf(f, uid);
const onScreen: (f: FakeFight) => Namer = (f) => (uid) => `${nameOf(f, uid)} #${uid}`;

/** A card read as the text game reads it (protocol `typedEndTurn`): "Coal Shovel #11", "#11", or a name, the first copy not yet named. */
function reader(f: FakeFight): (typed: string) => number | null {
  const used = new Set<number>();
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.toLowerCase();
  return (typed) => {
    const m = /^(.*?)\s*#(\d+)\s*$/.exec(typed);
    const hit = m !== null ? f.hand.find((u) => u === Number(m[2]) && (m[1]!.trim() === "" || same(m[1]!, nameOf(f, u)))) : f.hand.find((u) => !used.has(u) && same(typed, nameOf(f, u)));
    if (hit === undefined) return null;
    used.add(hit);
    return hit;
  };
}

// ---- the text ------------------------------------------------------------------------------------------------------

describe("the payload's text", () => {
  it("writes the lays in carriage order, then the lever: :hb for a highball, :wo for Wide open", () => {
    expect(payloadOf({ lays: [{ card: 17, flatcar: 3 }, { card: 12, flatcar: 1 }], lever: "end" })).toBe("12@1,17@3");
    expect(payloadOf({ lays: [{ card: 12, flatcar: 1 }], lever: "highball" })).toBe("12@1:hb");
    expect(payloadOf({ lays: [{ card: 12, flatcar: 1 }], lever: "wide" })).toBe("12@1:wo");
    expect((["end", "highball", "wide"] as const).map((lever) => payloadOf({ lays: [], lever }))).toEqual(["", ":hb", ":wo"]);
  });

  it("reads any order back, and refuses a card twice, a carriage twice, a carriage below 1 and other text", () => {
    expect(parsePayload("17@3,12@1:hb")).toEqual({ lays: [{ card: 12, flatcar: 1 }, { card: 17, flatcar: 3 }], lever: "highball" });
    expect(parsePayload("17@3:wo")).toEqual({ lays: [{ card: 17, flatcar: 3 }], lever: "wide" });
    expect(parsePayload("")).toEqual({ lays: [], lever: "end" });
    for (const bad of ["12@1,12@2", "12@1,17@1", "12@0", "12@-1", "0@1", "12@01", "12@1:hb:hb", "12@1:hb:wo", ":x", "12", ",", "hb", "12@1 "]) expect(parsePayload(bad), bad).toBeNull();
  });
});

// ---- promise 1: the price of a lay -----------------------------------------------------------------------------------

/**
 * Promise 1's example as a function of the lay's price: every card of the pack and the Cinder, at each tier, in a hand
 * on a four-flatcar train whose flatcar 2 holds a car. Each is taken on each free flatcar for its price, which is what
 * playing it costs and never under 1 (a Cinder, which cannot be played, 1; a card whose own words name a price, that); it is refused on the held flatcar, past the
 * train, and with one energy less than its price. Empty when the promise holds.
 */
/** The price a card's own words give its coupling ("Couple for 0", the better Milk It); null: what the rule says. */
const ownPrice = (key: (typeof CARD_KEYS)[number], tier: number): number | null => KINDS[key].lays?.[tier] ?? null;

function promise1Faults(price: typeof layCost): string[] {
  const faults: string[] = [];
  for (const key of [...CARD_KEYS, "cinder"] as const)
    for (const tier of [0, 1]) {
      const f = fakeFight();
      f.energy = 9;
      addCard(f, 1, key, tier);
      addCard(f, 2, "brace");
      f.hand = [1];
      const ctx = fakeCtx(f, { flatcars: 4 });
      onFlatcar(ctx, f, 2, 2);
      const play = ctx.port.cost(1);
      const want = key === "cinder" ? 1 : (ownPrice(key, tier) ?? Math.max(play, 1));
      const got = price(ctx, 1, 0);
      const at = `${key} at tier ${tier}`;
      if (got !== want) faults.push(`${at} costs ${got} to lay; playing it costs ${play}`);
      for (const flatcar of [1, 3, 4]) {
        const why = whistleProblem(ctx, `1@${flatcar}`, named(f));
        if (why !== null) faults.push(`${at} is refused on empty carriage ${flatcar}: ${why}`);
      }
      if (whistleProblem(ctx, "1@2", named(f)) === null) faults.push(`${at} is taken on carriage 2, which a carriage holds`);
      if (whistleProblem(ctx, "1@5", named(f)) === null) faults.push(`${at} is taken on flatcar 5 of a four-flatcar train`);
      f.energy = want - 1;
      if (want > 0 && whistleProblem(ctx, "1@1", named(f)) === null) faults.push(`${at} is taken with ${want - 1} energy for a price of ${want}`);
    }
  return faults;
}

describe("promise 1: a card can be laid on any empty carriage for what playing it costs, never under 1 unless its own words say so", () => {
  it("promise 1: every card of the pack and the Cinder, at both tiers, on each empty carriage", () => {
    expect(promise1Faults(layCost)).toEqual([]);
  });

  it("promise 1: a 0-cost card takes 1 to lay", () => {
    const zero = CARD_KEYS.filter((k) => KINDS[k].cost.includes(0));
    expect(zero.length).toBeGreaterThan(0);
    for (const k of zero)
      for (const tier of [0, 1]) {
        const f = fakeFight();
        addCard(f, 1, k, tier);
        f.hand = [1];
        expect(layCost(fakeCtx(f), 1, 0), `${k} at tier ${tier}`).toBe(ownPrice(k, tier) ?? Math.max(1, KINDS[k].cost[tier]!));
      }
  });

  it("promise 1: Flying Switch frees the first lay of a turn, cards played before it or not, and the second pays", () => {
    for (const played of [0, 1]) {
      const f = fakeFight();
      f.energy = 1;
      addCard(f, CS, "coal_shovel");
      addCard(f, SH, "steam_hammer");
      f.hand = [CS, SH];
      const ctx = fakeCtx(f, { flatcars: 4 });
      ctx.s.turn.count.played = played;
      const both = `${CS}@1,${SH}@2`;
      expect(whistleProblem(ctx, both, named(f)), `${played} played, without it`).toBe("coupling Coal Shovel and Steam Hammer costs 2 energy: you have 1");
      f.fittings.add("flying_switch");
      expect([layCost(ctx, CS, 0), layCost(ctx, SH, 1)], `${played} played`).toEqual([0, 1]);
      // The price the train takes reads it: two 1-cost lays on 1 energy.
      expect(whistleProblem(ctx, both, named(f)), `${played} played`).toBeNull();
    }
    const f = fakeFight();
    addCard(f, CS, "coal_shovel");
    f.hand = [CS];
    expect(layCost(fakeCtx(f), CS, 0)).toBe(1);
  });

  it("break: a 0-cost lay that costs 0, caught by promise 1", () => {
    const planted: typeof layCost = (ctx, uid) => ctx.port.cost(uid);
    const faults = promise1Faults(planted);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.join("\n")).toContain("cut_loose at tier 0 costs 0 to lay");
  });
});

// ---- promise 2: a lay does nothing until the whistle -------------------------------------------------------------------

describe("promise 2: a lay named with the end of the turn changes nothing before the whistle, and an end without it couples nothing", () => {
  it("promise 2: every member read with a payload naming lays leaves section 9's fight as it was", () => {
    const x = section9(1);
    const before = held(x);
    const p = `${CS}@1,${SH}@2`;
    expect(whistleProblem(x.ctx, p, named(x.f))).toBeNull();
    whistleMenu(x.ctx);
    whistleSeeds(x.ctx, true);
    whistleGrow(x.ctx, p);
    expect(whistleRead(whistleName(p, onScreen(x.f)), reader(x.f))).toBe(p);
    forecastOn(copy(x).ctx, parsePayload(p)!);
    expect(held(x)).toBe(before);
    expect(x.ctx.s.cars).toEqual({});
    expect(x.f.hand).toEqual([CS, SH, HB[0], BR[1]]);
  });

  it("promise 2: the whistle couples only the cards its payload names, and the plain end couples nothing", () => {
    const coupled = (x: Fight) => x.f.log.flatMap((e) => (e.e === "move" && e.to === "coupled" ? [e.card] : []));
    const one = section9(1);
    whistle(one.ctx, parsePayload(`${CS}@1`)!);
    expect(one.ctx.s.cars).toEqual({ "1": CS });
    expect(coupled(one)).toEqual([CS]);
    expect(one.f.hand).toContain(SH);
    const none = section9(1);
    whistle(none.ctx, parsePayload("")!);
    expect(none.ctx.s.cars).toEqual({});
    expect(coupled(none)).toEqual([]);
    expect(none.f.hand).toEqual([CS, SH, HB[0], BR[1]]);
  });
});

// ---- what the train takes, in its words --------------------------------------------------------------------------------

describe("what the train takes, in its words", () => {
  it("refuses each thing it never takes, naming the card", () => {
    const x = section9(2);
    const why = (p: string) => whistleProblem(x.ctx, p, named(x.f));
    expect(why("13@4")).toBeNull();
    expect(why("13@x")).toContain("is not an end of the turn");
    expect(why(`${SH}@3`)).toBe("Steam Hammer is not in your hand");
    expect(why("13@5")).toBe("the train has 4 carriages, so there is no carriage 5 for Salvage Crew");
    expect(why("13@1")).toBe("Coal Shovel is coupled on carriage 1: couple Salvage Crew on an empty carriage");
    expect(why("13@0")).toBe("Salvage Crew is coupled on carriage 0: carriages are counted from 1");
    expect(why("13@3,13@4")).toBe("Salvage Crew is coupled twice");
    expect(why("13@3,3@3")).toBe("Salvage Crew and Headbutt are both on carriage 3: a carriage takes one card");
    expect(why("13@3,3@4")).toBe("coupling Salvage Crew and Headbutt costs 2 energy: you have 1");
    expect(why("13@3:hb")).toBe("coupling Salvage Crew costs 1 energy and the highball 1 more: you have 1");
    x.f.energy = 0;
    expect(why(":hb")).toBe("a highball costs 1 energy: you have 0");
    x.f.energy = 2;
    expect(why(":wo")).toBe("Wide open costs 3 energy: you have 2");
    expect(why("13@3:wo")).toBe("coupling Salvage Crew costs 1 energy and Wide open 3 more: you have 2");
  });

  it("refuses Wide open with no carriage to set alight, and takes it for the carriage laid that turn", () => {
    const x = section9(1);
    x.f.energy = 6;
    expect(whistleProblem(x.ctx, ":wo", named(x.f))).toBe("Wide open sets your carriages alight: none holds a card");
    expect(whistleProblem(x.ctx, `${CS}@1:wo`, named(x.f))).toBeNull();
  });

  it("takes a lay on a coupled carriage under Swing Coupling, and a highball for nothing with Bigger Whistle", () => {
    const x = section9(2);
    x.f.fittings.add("swing_coupling");
    expect(whistleProblem(x.ctx, "13@1", named(x.f))).toBeNull();
    expect(whistleGrow(x.ctx, "")).toContain("13@1");
    x.f.fittings.add("bigger_whistle");
    x.f.energy = 0;
    expect(whistleProblem(x.ctx, ":hb", named(x.f))).toBeNull();
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb"]);
    // Bigger Whistle makes the Highball cheaper, and Wide open is 3 still.
    x.f.energy = 2;
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb"]);
    x.f.energy = 3;
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb", ":wo"]);
  });
});

// ---- the menu, the seeds and growth in every order ----------------------------------------------------------------------

describe("the menu, the search's seeds and growth in every order", () => {
  it("lists the highball end only where it is paid for and runs a carriage or clears Drag", () => {
    expect(whistleEnds(section9(1).ctx)).toEqual([""]);
    expect(whistleEnds(section9(3).ctx)).toEqual(["", ":hb"]);
    const poor = section9(2);
    poor.f.energy = 0;
    expect(whistleEnds(poor.ctx)).toEqual([""]);
    const dragged = section9(1);
    dragged.ctx.s.drag = 1;
    expect(whistleEnds(dragged.ctx)).toEqual(["", ":hb"]);
  });

  it("lists Wide open only where it is paid for and a carriage is not alight yet", () => {
    const x = section9(3);
    x.f.energy = 2;
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb"]);
    x.f.energy = 3;
    x.ctx.s.alight = { [CS]: 1, [SH]: 1 };
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb", ":wo"]);
    x.ctx.s.alight = { [CS]: 1, [SH]: 1, [SC]: 1 };
    expect(whistleEnds(x.ctx)).toEqual(["", ":hb"]);
  });

  // T4 r1 verifier, finding 1: the action list held the plays and the two plain ends, and no lay, so the text game never
  // offered the defining mechanic. The menu lists each kind in the hand alone on each open flatcar, after the ends.
  it("lists each kind in the hand alone on each open carriage after the ends, where it can be paid", () => {
    const x = section9(1);
    expect(whistleMenu(x.ctx)).toEqual(["", ...[CS, SH, HB[0]!, BR[1]!].flatMap((u) => [1, 2, 3, 4].map((fc) => `${u}@${fc}`))]);
    const two = section9(2);
    expect(whistleMenu(two.ctx)).toEqual(["", ":hb", ...[SC, HB[2]!, BR[2]!].flatMap((u) => [3, 4].map((fc) => `${u}@${fc}`))]);
    two.f.energy = 0;
    expect(whistleMenu(two.ctx)).toEqual([""]);
    const copies = fakeFight();
    deal(copies);
    copies.hand = [HB[0]!, HB[1]!];
    expect(whistleMenu(fakeCtx(copies, { flatcars: 2 }))).toEqual(["", `${HB[0]}@1`, `${HB[0]}@2`]);
  });

  it("seeds the menu, then each kind in the hand alone on each open carriage, the highball's after, then Wide open's", () => {
    const x = section9(1);
    x.f.energy = 1;
    const seeds = whistleSeeds(x.ctx, false);
    expect(seeds[0]).toBe("");
    expect(seeds).toHaveLength(1 + 4 * 4);
    expect(seeds).toContain(`${CS}@1`);
    expect(seeds).toContain(`${BR[1]}@4`);
    x.f.energy = 3;
    const more = whistleSeeds(x.ctx, false);
    expect(more).toHaveLength(1 + 4 * 4 * 2);
    expect(more.slice(1 + 16).every((p) => p.endsWith(":hb"))).toBe(true);
    x.f.energy = 4;
    const most = whistleSeeds(x.ctx, false);
    expect(most).toHaveLength(1 + 4 * 4 * 3);
    expect(most.slice(1 + 32).every((p) => p.endsWith(":wo"))).toBe(true);
  });

  it("seeds the first of two copies only, and every copy with `all`", () => {
    const f = fakeFight();
    deal(f);
    f.hand = [HB[0]!, HB[1]!];
    f.energy = 1;
    const ctx = fakeCtx(f, { flatcars: 3 });
    expect(whistleSeeds(ctx, false)).toEqual(["", "1@1", "1@2", "1@3"]);
    expect(whistleSeeds(ctx, true)).toEqual(["", "1@1", "1@2", "1@3", "2@1", "2@2", "2@3"]);
  });

  it("grows a payload by each card not yet laid on every open flatcar: before, between and after the cards laid", () => {
    const f = fakeFight();
    deal(f);
    f.hand = [CS, SH, SC];
    f.energy = 3;
    const ctx = fakeCtx(f, { flatcars: 4 });
    expect(whistleGrow(ctx, `${SH}@2`).sort()).toEqual([`${CS}@1,${SH}@2`, `${SH}@2,${CS}@3`, `${SH}@2,${CS}@4`, `${SC}@1,${SH}@2`, `${SH}@2,${SC}@3`, `${SH}@2,${SC}@4`].sort());
    expect(whistleGrow(ctx, `${CS}@1,${SH}@3`).sort()).toEqual([`${CS}@1,${SC}@2,${SH}@3`, `${CS}@1,${SH}@3,${SC}@4`].sort());
    // The highball rides along; what the energy cannot pay is not grown.
    expect(whistleGrow(ctx, `${CS}@1:hb`)).toContain(`${CS}@1,${SH}@2:hb`);
    expect(whistleGrow(ctx, `${CS}@1,${SH}@2:hb`)).toEqual([]);
    f.energy = 5;
    expect(whistleGrow(ctx, `${CS}@1:wo`)).toContain(`${CS}@1,${SH}@2:wo`);
    f.energy = 3;
    expect(whistleGrow(ctx, `${CS}@1,${SH}@2`)).toEqual([`${CS}@1,${SH}@2,${SC}@3`, `${CS}@1,${SH}@2,${SC}@4`]);
    expect(whistleGrow(ctx, `${CS}@1,${SH}@2,${SC}@3`)).toEqual([]);
  });

  it("lays a kind's copies in hand order, so two orders of one kind are one payload", () => {
    const f = fakeFight();
    deal(f);
    f.hand = [HB[0]!, HB[1]!, CS];
    const ctx = fakeCtx(f, { flatcars: 3 });
    expect(whistleGrow(ctx, "1@2")).toEqual(["1@1,2@2", "1@2,2@3", `${CS}@1,1@2`, `1@2,${CS}@3`]);
    expect(whistleGrow(ctx, "1@1")).toContain("1@1,2@2");
  });
});

// ---- the names, read back ------------------------------------------------------------------------------------------------

describe("the payload's name, read back", () => {
  it("names each end of the turn in the train's words, each card as the screen names it", () => {
    const x = section9(1);
    expect(whistleName("", onScreen(x.f))).toBe("End turn");
    // Regression (ask T7-cold-words): "End turn and highball" did not read cold; it says what a highball does.
    expect(whistleName(":hb", onScreen(x.f))).toBe("End turn and highball to activate the whole train again");
    expect(whistleName(":wo", onScreen(x.f))).toBe("End turn and go Wide open to set the whole train alight and activate it again");
    expect(whistleName(`${CS}@1`, onScreen(x.f))).toBe("End turn: couple Coal Shovel #11 on carriage 1");
    expect(whistleName(`${CS}@1:hb`, onScreen(x.f))).toBe("End turn: couple Coal Shovel #11 on carriage 1 and highball to activate the whole train again");
    expect(whistleName(`${SH}@2,${CS}@1:hb`, onScreen(x.f))).toBe("End turn: couple Coal Shovel #11 on carriage 1 and Steam Hammer #12 on carriage 2, and highball to activate the whole train again");
    expect(whistleName(`${CS}@1,${SH}@2,${HB[0]}@4`, onScreen(x.f))).toBe("End turn: couple Coal Shovel #11 on carriage 1, Steam Hammer #12 on carriage 2 and Headbutt #1 on carriage 4");
  });

  it("names what the end costs on the fight: its energy, and one Cinder for every carriage", () => {
    const x = section9(3);
    x.f.energy = 9;
    const name = (p: string): string => whistleName(p, onScreen(x.f), (w) => whistlePrice(x.ctx, w));
    expect(name("")).toBe("End turn");
    expect(name(":hb")).toBe("End turn and highball to activate the whole train again (1 energy, 3 Cinders)");
    expect(name(":wo")).toBe("End turn and go Wide open to set the whole train alight and activate it again (3 energy, 3 Cinders)");
    expect(name(`${HB[0]}@3:hb`)).toContain("(2 energy, 4 Cinders)");
    // A Spark Arrestor takes one off, of two here.
    const two = section9(2);
    two.f.fittings.add("spark_arrestor");
    expect(whistleName(":hb", onScreen(two.f), (w) => whistlePrice(two.ctx, w))).toContain("(1 energy, 1 Cinder)");
  });

  it("reads every payload of section 9's turns back from its name, and by plain names, case and spacing loose", () => {
    for (const turn of [1, 2, 3, 4] as const) {
      const x = section9(turn);
      x.f.energy = 6;
      for (const p of everyPayload(x.ctx)) expect(whistleRead(whistleName(p, onScreen(x.f)), reader(x.f)), p).toBe(p);
    }
    const x = section9(1);
    // The word the game says it with, and the one players type.
    for (const verb of ["couple", "LAY"]) expect(whistleRead(`end turn:   ${verb} coal shovel on carriage 1 and steam hammer on carriage 2, and highball`, reader(x.f))).toBe(`${CS}@1,${SH}@2:hb`);
    expect(whistleRead("End turn, and highball", reader(x.f))).toBe(":hb");
    expect(whistleRead("end turn and wide open", reader(x.f))).toBe(":wo");
    expect(whistleRead("End turn: couple coal shovel on carriage 1 and go wide open (4 energy, 1 Cinder)", reader(x.f))).toBe(`${CS}@1:wo`);
    expect(whistleRead("end turn and highball to run the train again (2 energy, 1 Cinder)", reader(x.f))).toBe(":hb");
    expect(whistleRead("End turn: couple coal shovel on carriage 1 and highball to run the whole train again", reader(x.f))).toBe(`${CS}@1:hb`);
    expect(whistleRead("play Coal Shovel", reader(x.f))).toBeNull();
  });

  it("refuses in the train's words what it never takes", () => {
    const x = section9(1);
    expect(whistleRead("End turn: lay Salvage Crew on carriage 1", reader(x.f))).toEqual({ refused: "Salvage Crew is not a card in your hand" });
    expect(whistleRead("End turn: lay Coal Shovel on carriage 0", reader(x.f))).toEqual({ refused: "Coal Shovel is coupled on carriage 0: carriages are counted from 1" });
    expect(whistleRead("End turn: lay Coal Shovel #11 on carriage 1 and Coal Shovel #11 on carriage 2", reader(x.f))).toEqual({ refused: "Coal Shovel #11 is coupled twice" });
    expect(whistleRead("End turn: lay Coal Shovel on carriage 1 and Steam Hammer on carriage 1", reader(x.f))).toEqual({ refused: "Coal Shovel and Steam Hammer are both on carriage 1: a carriage takes one card" });
  });
});

// ---- promise 16: what the whistle will fire is shown, and the whistle fires that -------------------------------------------

type Forecast = (ctx: TrainCtx, w: Whistle) => readonly PayloadFire[];

const spots = (fires: readonly PayloadFire[]): string[] => fires.map((x) => `${x.card}@${x.at + 1}`);

/**
 * Promise 16's example as a function of the forecast: on each fight, every payload the train lists, seeds and grows is
 * forecast on a copy, and the whistle then blown on another copy. The forecast must hold the fires the whistle makes in
 * order, card, flatcar, tier and count (read as they happen, `firesOf`), and the same fires as the train's own `fire`
 * events (its narration's, read apart from `firesOf`); and the fight it was read on is left as it was. Empty when the
 * promise holds.
 */
function promise16Faults(forecast: Forecast, fights: readonly Fight[]): string[] {
  const faults: string[] = [];
  for (const [i, x] of fights.entries()) {
    const before = held(x);
    for (const p of everyPayload(x.ctx)) {
      const w = parsePayload(p)!;
      const shown = forecast(copy(x).ctx, w);
      const blown = copy(x);
      const fired = firesOf(blown.ctx, (c) => whistle(c, w));
      const told = blown.f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [`${e.about?.card}@${e.about?.flatcar}`] : []));
      if (JSON.stringify(shown) !== JSON.stringify(fired)) faults.push(`fight ${i + 1}, "${p}": shown ${spots(shown).join(" ")}, activated ${spots(fired).join(" ")}`);
      else if (JSON.stringify(spots(shown).sort()) !== JSON.stringify(told.sort())) faults.push(`fight ${i + 1}, "${p}": shown ${spots(shown).join(" ")}, the train told ${told.join(" ")}`);
    }
    if (held(x) !== before) faults.push(`fight ${i + 1}: forecasting changed the fight`);
  }
  return faults;
}

/** Section 9's four whistles, a Double Shift laid behind a Coal Shovel with energy for a highball, and turn 3 with energy for Wide open. */
function promise16Fights(): Fight[] {
  const works = section9(1);
  onFlatcar(works.ctx, works.f, 1, CS);
  works.f.hand = [DS, SH, HB[0]!];
  works.f.energy = 3;
  const wide = section9(3);
  wide.f.energy = 6;
  return [section9(1), section9(2), section9(3), section9(4), works, wide];
}

describe("promise 16: what the whistle will activate is shown before it is blown, and the whistle activates that", () => {
  it("promise 16: the forecast of every payload the menu, the seeds and growth give on section 9's turns is what the whistle activates", () => {
    const fights = promise16Fights();
    expect(fights.map((x) => everyPayload(x.ctx).length).reduce((a, b) => a + b)).toBeGreaterThan(50);
    expect(promise16Faults(forecastOn, fights)).toEqual([]);
  });

  it("promise 16: section 9's whistles are shown card and flatcar: turn 1's couplings, turn 2's crew, turn 3's and turn 4's highballs", () => {
    const fire = (card: number, flatcar: number, times = 1): PayloadFire => ({ at: flatcar - 1, card: card as CardUid, tier: 0, times });
    const shown = (turn: 1 | 2 | 3 | 4, p: string) => forecastOn(copy(section9(turn)).ctx, parsePayload(p)!);
    expect(shown(1, `${CS}@1,${SH}@2`)).toEqual([fire(CS, 1), fire(SH, 2)]);
    expect(shown(2, `${SC}@4`)).toEqual([fire(SC, 4)]);
    expect(shown(3, ":hb")).toEqual([fire(CS, 1), fire(SH, 2), fire(SC, 4)]);
    // Turn 4: the hammer fells the Gang, and the run stops there.
    expect(shown(4, ":hb")).toEqual([fire(CS, 1), fire(SH, 2)]);
  });

  it("promise 16: an activation is shown as it activates: the Double Shift, then the carriage ahead, each activate of a card counted", () => {
    const works = promise16Fights()[4]!;
    const fire = (card: number, flatcar: number, times: number): PayloadFire => ({ at: flatcar - 1, card: card as CardUid, tier: 0, times });
    expect(forecastOn(copy(works).ctx, parsePayload(`${DS}@2:hb`)!)).toEqual([fire(DS, 2, 1), fire(CS, 1, 1), fire(CS, 1, 2), fire(DS, 2, 2), fire(CS, 1, 3)]);
  });

  it("promise 16: Wide open is shown as it activates: the whole train, each carriage alight a second time", () => {
    const fires = forecastOn(copy(promise16Fights()[5]!).ctx, parsePayload(":wo")!);
    expect(spots(fires)).toEqual([`${CS}@1`, `${CS}@1`, `${SH}@2`, `${SH}@2`, `${SC}@4`, `${SC}@4`]);
    expect(fires.map((x) => x.times)).toEqual([1, 2, 1, 2, 1, 2]);
  });

  it("break: a forecast that leaves out the highball, caught by promise 16", () => {
    const dropsHighball: Forecast = (ctx, w) => forecastOn(ctx, { ...w, lever: "end" });
    const faults = promise16Faults(dropsHighball, promise16Fights());
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.join("\n")).toContain(`fight 3, ":hb": shown , activated ${CS}@1 ${SH}@2 ${SC}@4`);
  });
});

// ---- the member through the engine, on the pack ------------------------------------------------------------------------

/** The train's `fire` events of a step's end of the turn (its `endTurn` block, before the foes act), as card@flatcar. */
function firesTold(events: readonly EventBlock[]): string[] {
  const out: string[] = [];
  const walk = (xs: readonly (GameEvent | EventBlock)[]) => {
    for (const x of xs) {
      if ("block" in x && "children" in x) walk(x.children);
      else if (x.e === "mech" && x.by === "train" && x.ev === "fire") out.push(`${x.about?.card}@${(x.about?.block ?? -1) + 1}`);
    }
  };
  for (const b of events) if (b.block === "endTurn") walk(b.children);
  return out.sort();
}

/** Section 9's fight on the pack, as a run's fight starts it. */
function exampleFight(runSeed: number): GameState {
  const setup: EncounterSetup = { caseId: fight(EXAMPLE.fight), difficulty: "regular", soured: false, deck: EXAMPLE.deck.map((k) => ({ card: card(k), upgraded: false })), relics: [], flags: [], hp: EXAMPLE.hp };
  return encounterState(game, setup, runSeed);
}

describe("the member through the engine, on the pack", () => {
  it("is the defining module's end of the turn on the pack", () => {
    expect(game.rules.mechanics.defining.id).toBe("train");
    expect(game.rules.mechanics.defining.endTurn?.search.grow).toBeDefined();
  });

  // T4 r1 verifier, finding 1: the action list, on the screen and in --json, held the plays and "End turn" only.
  it("offers a card's coupling on the text game's action list, and takes two typed in its words", () => {
    const s = firstFight(newRun(game, { seed: seed(seedsOf("dev", 1)[0]!), difficulty: "regular" }));
    expect(s.screen.screen).toBe("encounter");
    const obs = observe(game, s);
    const named = actionNames(obs);
    const lays = named.filter((n) => /^End turn: couple .+ on carriage \d+ \(\d+ energy\)$/.test(n.name));
    expect(lays.length).toBeGreaterThan(0);
    const first = lays[0]!;
    expect(renderObservation(obs)).toContain(first.name);
    expect(first.legal.key).toMatch(/^endTurn:\d+@1$/);
    const hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => h.uid) : [];
    const typed = `End turn: couple #${hand[0]} on carriage 1 and #${hand[1]} on carriage 2`;
    const parsed = parseCommand(typed, named, obs, game);
    expect(parsed, typed).toMatchObject({ ok: true, legal: { action: { t: "endTurn", payload: `${hand[0]}@1,${hand[1]}@2` } } });
  });

  it("promise 16: through the engine, the forecast core draws for each seed is what the step's whistle then activates", () => {
    const payloads = payloadsOf(game);
    let s = exampleFight(seedsOf("dev", 1)[0]!);
    let compared = 0;
    for (let turn = 0; turn < 4 && s.screen.screen === "encounter" && s.screen.enc.outcome === null && s.screen.enc.pending === null; turn++) {
      const es = encSim({ game, state: s, log: createLog(false) });
      const seeds = payloads.search.seeds(es, false);
      const grown = [...seeds, ...seeds.flatMap((p) => payloads.search.grow!(es, p))];
      for (const p of grown) {
        const shown = (payloadForecast(es, p) ?? []).map((x) => `${x.card}@${x.at + 1}`).sort();
        const r = step(game, s, { t: "endTurn", payload: p });
        if (!r.ok) throw new Error(`"${p}" refused: ${r.rejected.reason}`);
        expect(shown, `turn ${turn + 1}, "${p}"`).toEqual(firesTold(r.events));
        compared++;
      }
      // On to the next turn with the end that lays the most.
      const next = [...grown].sort((a, b) => payloads.cards(b).length - payloads.cards(a).length)[0]!;
      const r = step(game, s, { t: "endTurn", payload: next });
      if (!r.ok) throw new Error(`"${next}" refused`);
      s = r.state;
    }
    expect(compared).toBeGreaterThan(20);
  });

  // One shuffle of each case's first turn, with the starter and with the whole pool: the gate's mechanic.contract reads
  // three.
  it("growth in every order: growthOrderFaults misses no planted pair on the pack's first turns", () => {
    expect(growthOrderFaults(game, growthProbeStates(game, 1))).toEqual([]);
  });

  it("break: grow that lays only after the cards laid, caught by growthOrderFaults (search.one-order)", () => {
    const train = game.rules.mechanics.defining;
    const end = train.endTurn!;
    const grow = end.search.grow!;
    const flatcarsOf = (p: string) => (parsePayload(p)?.lays ?? []).map((l) => l.flatcar);
    const afterOnly: typeof grow = (es, p) => grow(es, p).filter((q) => flatcarsOf(q).filter((f) => !flatcarsOf(p).includes(f)).every((f) => f > Math.max(0, ...flatcarsOf(p))));
    const defining: Mechanic = { ...train, endTurn: { ...end, search: { ...end.search, grow: afterOnly } } };
    const planted = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
    const faults = growthOrderFaults(planted, growthProbeStates(planted, 1));
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.every((x) => x.code === "search.one-order")).toBe(true);
    expect(faults.map((x) => x.message).join("\n")).toContain("adds no card before the cards a payload holds");
  });
});

// A1 fixer (verifier finding 3, LN446): "Incoming: 5, 5 after your Block and cars", and a Brace laid that turn fired 2
// Block at the whistle, so 3 landed. The line is read for the plain end (core `forecastTurn`'s default payload), and on
// a turn that can end more than one way it says so; the end with the lay lands what the forecast for that end says.
describe("the damage preview and the end of the turn it is read for (LN446)", () => {
  const setup: EncounterSetup = { caseId: fight("a2_town"), difficulty: "hard", soured: false, deck: Array.from({ length: 10 }, () => ({ card: card("brace"), upgraded: false })), relics: [], flags: [], hp: 80 };
  /** The Company Town's turn 2: its model stands and stamps, which hits you and no car. */
  const turnTwo = (): GameState => {
    const r = step(game, encounterState(game, setup, 3), { t: "endTurn", payload: "" });
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("turn 2 not reached");
    return r.state;
  };
  const lost = (s: GameState, payload: string): number => {
    const r = step(game, s, { t: "endTurn", payload });
    if (!r.ok) throw new Error(`refused: ${payload}`);
    return s.run.hp - r.state.run.hp;
  };

  it("says Incoming is the plain end's, and the plain end lands it", () => {
    const s = turnTwo();
    const obs = observe(game, s);
    if (obs.screen.view !== "encounter") throw new Error("not a fight");
    const line = renderObservation(obs).split("\n").find((l) => l.startsWith("Incoming:"))!;
    expect(line).toBe(`Incoming: ${obs.screen.incoming.total}, ${obs.screen.incoming.afterBlock} after your Block and carriages if you end the turn and neither couple a card nor Highball`);
    expect(obs.screen.incoming.afterBlock).toBeGreaterThan(0);
    expect(lost(s, "")).toBe(obs.screen.incoming.afterBlock);
  });

  it("lands, on an end that lays a Brace, what the forecast for that end says, and less than the plain end", () => {
    const s = turnTwo();
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const payload = `${s.screen.enc.piles.hand[0]!.uid}@1`;
    const told = forecastTurn(encSim({ game, state: s, log: createLog(false) }), { payload }).pastBlock;
    expect(lost(s, payload)).toBe(told);
    expect(told).toBeLessThan(lost(s, ""));
  });
});
