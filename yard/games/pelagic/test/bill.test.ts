// The ink's bill (T4 unit ink, 2026-12-19): promise 16 of bible/plan.ts. The nth ink of a fight costs the next turn's
// draw and 2 x (n - 1) health by `loseHp`, never below 1 health, shown on its button; an ink is refused when her health
// less the halved shown strikes would not stay above its bill. The bill is no hit: no guard and no Away meets it. F2's
// other arms (the draw alone; 3 health a step) and Old Shell each bill by the same arithmetic. This file plays the ink's
// as-built arm (`INK_AS_BUILT`), which stays a switch's arm; the standing arm's bill is test/ink-form.test.ts's (the
// ink's designer, 2026-12-21).

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameEvent, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { indexById, loseHp, observe, payloadsOf } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { billFor, halvedShown, inkKeepsakeFaults, inkRefused, nextBill } from "../mechanics/ink/bill.ts";
import { INK_SOURCE, billWords } from "../mechanics/ink/fight.ts";
import { ink } from "../mechanics/ink/index.ts";
import type { InkView } from "../mechanics/ink/observe.ts";
import { INK_AS_BUILT } from "../mechanics/ink/tuning.ts";
import { inkOf } from "../mechanics/state.ts";
import type { FallFoe, InkState, InkTuning } from "../mechanics/types.ts";
import { INK, INK_EV } from "../mechanics/types.ts";
import { edit, endTurn, flat, inkIn, mechEvents, read } from "./helpers/fight.ts";
import { deal, failsItsCheck, game as fixture, withFall } from "./helpers/fixture.ts";
import { FOES, foe, grow, hunt, strike, testKey } from "./helpers/foes.ts";

// ---- the fights ------------------------------------------------------------------------------------------------------

const hunter = (power: number, extra: Partial<FallFoe> = {}): FallFoe => ({ role: "hunter", family: "teeth", power, ...extra });

/** This file's own foes: a dark hunter that strikes 4 every turn (its number hidden on an unlit floor), and one that only grows. */
const MINE = {
  darkHeavy: foe("bill-dark-heavy", "Test Dark Heavy", 20, hunter(4, { family: "eye", dark: true }), [strike(4)]),
  idle: foe("bill-idle", "Test Idle", 20, hunter(2), [grow(1)]),
} as const;
const FIGHT = { heavy: testKey("bill-heavy"), dark: testKey("bill-dark"), idle: testKey("bill-idle") } as const;

const game: Game = tuned(
  {
    ...fixture,
    content: {
      ...fixture.content,
      enemies: { ...fixture.content.enemies, ...indexById([FOES.heavy, ...Object.values(MINE)]) },
      cases: { ...fixture.content.cases, ...indexById([hunt("bill-heavy", FOES.heavy), hunt("bill-dark", MINE.darkHeavy), hunt("bill-idle", MINE.idle)]) },
    },
  },
  INK_AS_BUILT,
);

/** `g` with the ink's tuning moved by path (`tuning.mech.ink.<key>`), as F2's arms move it. */
function tuned(g: Game, t: Partial<InkTuning>): Game {
  const tuning = g.content.tuning as typeof g.content.tuning & { readonly mech: Readonly<Record<string, unknown>> };
  const own = { ...(tuning.mech[INK] as InkTuning), ...t };
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [INK]: own } } as typeof g.content.tuning } };
}

/** `g` with the ink's members planted over its own (a planted copy of the ink). */
function withInk(g: Game, members: Partial<Mechanic<InkState>>): Game {
  const planted: unknown = Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(ink), ...Object.getOwnPropertyDescriptors(members) });
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk: planted as Mechanic } } };
}

const hp = (g: Game, s: GameState): number => read(g, s).run.hp;
const hand = (g: Game, s: GameState): number => read(g, s).enc.piles.hand.length;
const withHp = (g: Game, s: GameState, n: number): GameState =>
  edit(g, s, (es) => {
    es.run.hp = n;
  });
/** The ink's view as the screen gets it: the encounter view's `mech.ink`. */
const viewOf = (g: Game, s: GameState): InkView => (observe(g, s).screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[INK] as InkView;
const problem = (g: Game, s: GameState, payload: string): string | null => payloadsOf(g).problem(read(g, s), payload);
const inkEvents = (events: ReturnType<typeof endTurn>["events"]) => mechEvents(events).filter((e) => e.by === INK);
const events = (r: ReturnType<typeof endTurn>): GameEvent[] => flat(r.events as unknown as LogEntry[]);

// ---- the bill's arithmetic -------------------------------------------------------------------------------------------

describe("the bill's arithmetic", () => {
  it("as built, promise 16: the nth ink costs the next draw and 2 x (n - 1) health; F2's arms and Old Shell bill by the same arithmetic", () => {
    const at = (t: InkTuning, shell: boolean) => [1, 2, 3, 4].map((n) => billFor(t, n, shell));
    expect(at(INK_AS_BUILT, false)).toEqual([
      { draw: true, health: 0 },
      { draw: true, health: 2 },
      { draw: true, health: 4 },
      { draw: true, health: 6 },
    ]);
    // Old Shell takes half the health, rounded down; it never takes the draw.
    expect(at(INK_AS_BUILT, true).map((b) => b.health)).toEqual([0, 1, 2, 3]);
    expect(at({ ...INK_AS_BUILT, bill: "draw" }, false)).toEqual(Array.from({ length: 4 }, () => ({ draw: true, health: 0 })));
    // The health arm: no draw, and a step of health for each ink this fight, that ink included.
    expect(at({ ...INK_AS_BUILT, bill: "health", step: 3 }, false)).toEqual([3, 6, 9, 12].map((health) => ({ draw: false, health })));
    expect(at({ ...INK_AS_BUILT, bill: "health", step: 3 }, true).map((b) => b.health)).toEqual([1, 3, 4, 6]);
  });

  it("a bill in words, as the button and the log say it", () => {
    expect(billWords({ draw: true, health: 0 })).toBe("no draw");
    expect(billWords({ draw: true, health: 2 })).toBe("no draw, 2 health");
    expect(billWords({ draw: false, health: 3 })).toBe("3 health");
  });

  it("Old Shell's and Squirt's rules are read from a relic's mech.ink, and nothing else is", () => {
    expect(inkKeepsakeFaults({ [INK]: { k: "oldShell" } }, "r")).toEqual([]);
    expect(inkKeepsakeFaults({ [INK]: { k: "squirt", n: 1 } }, "r")).toEqual([]);
    expect(inkKeepsakeFaults({ fall: { k: "blot" } }, "r")).toEqual([]);
    for (const bad of [{ k: "oldShell", n: 2 }, { k: "squirt" }, { k: "squirt", n: 0 }, { k: "squirt", n: 1.5 }, { k: "blot" }, 3]) {
      expect(inkKeepsakeFaults({ [INK]: bad }, "relics.x.mech").map((f) => [f.code, f.path])).toEqual([["ink.keepsake", `relics.x.mech.${INK}`]]);
    }
  });
});

// ---- promise 16 in a fight -------------------------------------------------------------------------------------------

describe("promise 16: the bill in a fight", () => {
  it("as built, promise 16: three inks in a row: no draw each next turn, then 2 and 4 health by loseHp, each bill on the button first", () => {
    // A hunter that strikes 6 every turn, at 80 health: each inked round's strike is halved to 3.
    let s = deal(game, FIGHT.heavy, STARTER);
    const full = hp(game, s);
    const cards = hand(game, s);
    // Turn 1: the first ink is given; its button shows its bill (the draw), and nothing refuses it.
    expect(viewOf(game, s)).toMatchObject({ inks: 0, given: true, next: { draw: true, health: 0 }, refused: null });
    s = endTurn(game, s).state;
    expect([hp(game, s), hand(game, s)]).toEqual([full - 3, cards]);
    // Turn 2: the second ink's bill is the draw and 2.
    expect(viewOf(game, s)).toMatchObject({ inks: 1, given: false, next: { draw: true, health: 2 }, refused: null });
    let r = endTurn(game, s, ";ink");
    s = r.state;
    expect(inkEvents(r.events).filter((e) => e.ev === INK_EV.bill).map((e) => e.n)).toEqual([2]);
    expect([hp(game, s), hand(game, s)]).toEqual([full - 3 - 3 - 2, cards]);
    // Turn 3: the third's is the draw and 4.
    expect(viewOf(game, s)).toMatchObject({ inks: 2, next: { draw: true, health: 4 } });
    r = endTurn(game, s, ";ink");
    s = r.state;
    expect(inkEvents(r.events).filter((e) => e.ev === INK_EV.bill).map((e) => e.n)).toEqual([4]);
    expect([hp(game, s), hand(game, s)]).toEqual([full - 3 - 3 - 2 - 3 - 4, cards]);
    // Each bill's health was lost by `loseHp` (cause "bleeding"), named by the ink.
    const lost = events(r).filter((e) => e.e === "hp" && e.unit.unit === "player" && e.by !== undefined && e.by.src === "module" && e.by.id === INK);
    expect(lost.map((e) => (e.e === "hp" ? [e.delta, e.cause] : null))).toEqual([[-4, "bleeding"]]);
    expect(INK_SOURCE).toEqual({ src: "module", id: INK });
    // A turn with no ink bills nothing at the next start: the draw comes back.
    const plain = endTurn(game, s).state;
    expect(hand(game, plain)).toBe(cards + 1);
    expect(hp(game, plain)).toBe(hp(game, s) - 6);
  });

  it("as built, promise 16: an ink is refused when her health less the halved shown strikes would not stay above its bill, with the reason", () => {
    let s = deal(game, FIGHT.heavy, STARTER);
    s = endTurn(game, s).state;
    s = endTurn(game, s, ";ink").state;
    // The third ink's bill is 4; the strike of 6 shows halved as 3. At 7, 7 - 3 = 4 does not stay above 4.
    const at7 = withHp(game, s, 7);
    const why = "No ink: its bill is 4 health, and after the halved strikes (3) you would have 4.";
    expect(halvedShown(read(game, at7))).toBe(3);
    expect(inkRefused(game, read(game, at7))).toBe(why);
    expect(problem(game, at7, ";ink")).toBe(why);
    expect(viewOf(game, at7).refused).toBe(why);
    expect(() => endTurn(game, at7, ";ink")).toThrow();
    // At 8 it stays above: the ink is taken, and the bill lands with her at 1 after the strike and the bill.
    const at8 = withHp(game, s, 8);
    expect(problem(game, at8, ";ink")).toBeNull();
    const after = endTurn(game, at8, ";ink").state;
    expect(read(game, after).enc.outcome).toBeNull();
    expect(hp(game, after)).toBe(1);
  });

  it("as built, promise 16: a given first ink is never refused, and an ink with no strike shown is weighed against her health alone", () => {
    const low = withHp(game, deal(game, FIGHT.heavy, STARTER), 2);
    expect(inkRefused(game, read(game, low))).toBeNull();
    // The idle hunter shows no strike: at 2 health the second ink's bill of 2 is refused, at 3 taken.
    let s = deal(game, FIGHT.idle, STARTER);
    s = endTurn(game, s).state;
    expect(halvedShown(read(game, s))).toBe(0);
    expect(problem(game, withHp(game, s, 2), ";ink")).toBe("No ink: its bill is 2 health, and you have 2.");
    expect(problem(game, withHp(game, s, 3), ";ink")).toBeNull();
  });

  // Regression (the integrator, T4 round 1; the ink unit's open 4): the fall weighed `;ink` before the Bite beside it
  // was paid, so the payload passed and the turn's end, the Bite paid, dropped the ink with no word.
  it("as built, promise 16: an ink beside a Bite is weighed after the Bite's price, and a payload whose ink the Bite leaves short is refused", () => {
    const s = endTurn(game, deal(game, FIGHT.idle, STARTER)).state;
    // The second ink's bill is 2 and the first Bite costs 2: at 4 health either alone is taken, both together not.
    expect(problem(game, withHp(game, s, 4), ";ink")).toBeNull();
    expect(problem(game, withHp(game, s, 4), ";bite")).toBeNull();
    expect(problem(game, withHp(game, s, 4), ";ink;bite")).toBe("No ink: its bill is 2 health, and after your Bite (2) you would have 2.");
    expect(problem(game, withHp(game, s, 5), ";ink;bite")).toBeNull();
    // Taken at 5, both are paid: the Bite as the turn ends, the ink's bill of 2 as the next starts.
    const after = endTurn(game, withHp(game, s, 5), ";ink;bite").state;
    expect([hp(game, after), viewOf(game, after).inks]).toEqual([1, 2]);
  });

  it("as built, promise 16: the bill is no hit: Away held as the next turn starts stops nothing of it, and no hit reaches her", () => {
    let s = deal(game, FIGHT.idle, STARTER);
    s = endTurn(game, s).state;
    // Away planted before the second ink; the idle hunter never strikes, so it is still held as turn 3 starts.
    const away = withFall(game, s, (f) => {
      f.away = true;
    });
    const before = hp(game, away);
    const r = endTurn(game, away, ";ink");
    expect(hp(game, r.state)).toBe(before - 2);
    expect(events(r).filter((e) => e.e === "hit" && e.target.unit === "player")).toEqual([]);
    expect(inkEvents(r.events).map((e) => e.ev)).toEqual([INK_EV.ink, INK_EV.bill]);
  });
});

// ---- never below 1 ---------------------------------------------------------------------------------------------------

/**
 * Promise 16's floor: a dark hunter's strike is hidden on an unlit floor, so the refusal weighs her health alone. At 4,
 * the second ink (bill 2) is taken; the hidden strike of 4 lands halved (2), and the bill of 2 lands as she has 2: it
 * takes her to 1 and no lower, and the fight goes on.
 */
function billFloors(g: Game): void {
  let s = deal(g, FIGHT.dark, STARTER);
  s = endTurn(g, s).state;
  const at4 = withHp(g, s, 4);
  expect(halvedShown(read(g, at4))).toBe(0);
  expect(nextBill(g, read(g, at4).run, inkIn(g, at4))).toEqual({ draw: true, health: 2 });
  const r = endTurn(g, at4, ";ink");
  // Read from the run first: a fight lost leaves no fight to read.
  expect(r.state.run.hp).toBe(1);
  expect(r.state.screen.screen).toBe("encounter");
  expect(inkEvents(r.events).filter((e) => e.ev === INK_EV.bill).map((e) => e.n)).toEqual([1]);
}

describe("promise 16: a bill never takes her below 1 health", () => {
  it("as built, promise 16: a bill larger than her health less 1 takes her to 1", () => {
    billFloors(game);
  });

  it("break: a bill that lands in full below 1 health, caught by promise 16's floor", () => {
    const fullBill = withInk(game, {
      hooks: {
        ...ink.hooks,
        turnStart: (es: EncSim, s: InkState) => {
          s.inked = false;
          const owed = s.owed;
          if (owed === null) return;
          if (owed.health > 0) loseHp(es, { unit: "player" }, owed.health, INK_SOURCE);
          s.owed = owed.draw ? { draw: true, health: 0 } : null;
        },
      },
    });
    failsItsCheck(() => billFloors(fullBill));
  });
});

// ---- F2's arms in a fight --------------------------------------------------------------------------------------------

describe("F2's arms in a fight", () => {
  it("the draw alone: every ink costs the next draw and no health", () => {
    const g = tuned(game, { bill: "draw" });
    let s = deal(g, FIGHT.idle, STARTER);
    const cards = hand(g, s);
    s = endTurn(g, s).state;
    s = endTurn(g, s, ";ink").state;
    s = endTurn(g, s, ";ink").state;
    expect([hp(g, s), hand(g, s), inkIn(g, s).inks]).toEqual([read(g, deal(g, FIGHT.idle, STARTER)).run.hp, cards, 3]);
  });

  it("3 health a step: no draw is taken, and the nth ink costs 3 x n health", () => {
    const g = tuned(game, { bill: "health", step: 3 });
    let s = deal(g, FIGHT.idle, STARTER);
    const full = hp(g, s);
    const cards = hand(g, s);
    s = endTurn(g, s).state;
    expect([hp(g, s), hand(g, s)]).toEqual([full - 3, cards + 1]);
    s = endTurn(g, s, ";ink").state;
    expect([hp(g, s), hand(g, s)]).toEqual([full - 3 - 6, cards + 2]);
    expect(viewOf(g, s).next).toEqual({ draw: false, health: 9 });
  });

  it("the first chosen: no ink is given, and the first she makes costs the draw", () => {
    const g = tuned(game, { first: "chosen" });
    let s = deal(g, FIGHT.heavy, STARTER);
    const full = hp(g, s);
    expect(viewOf(g, s).given).toBe(false);
    s = endTurn(g, s).state;
    expect([inkIn(g, s).inks, hp(g, s)]).toEqual([0, full - 6]);
    s = endTurn(g, s, ";ink").state;
    expect([inkIn(g, s).inks, hp(g, s)]).toEqual([1, full - 6 - 3]);
  });

  it("Old Shell: the third ink's bill of 4 lands as 2", () => {
    const shell = deal(game, FIGHT.idle, STARTER, { keepsakes: [idOf("old-shell")] });
    expect(inkOf(read(game, shell))).not.toBeNull();
    let s = endTurn(game, shell).state;
    s = endTurn(game, s, ";ink").state;
    expect(viewOf(game, s).next).toEqual({ draw: true, health: 2 });
    const before = hp(game, s);
    s = endTurn(game, s, ";ink").state;
    expect(hp(game, s)).toBe(before - 2);
  });
});
