// The ink (T4 unit ink, 2026-12-19): promises 15 and 17 of bible/plan.ts as T4 built them, and the ink's members as the
// engine, the screen and the search reach them. Promise 16 (the bill) is test/bill.test.ts's. This file plays the ink's
// as-built arm (`INK_AS_BUILT`: the first ink given, what reaches Maren halved, the draw and 2 x (n - 1) health), which
// stays a switch's arm; the standing arm is test/ink-form.test.ts's (the ink's designer, 2026-12-21).
//   15: once a turn, the first of each fight given as turn 1 ends; every strike that reaches Maren in that hunt's turn
//       is halved, rounded down, and the screen shows the halved numbers first.
//   17: the ink changes nothing of the fall and runs no member of it: it bills only through the draw, `loseHp` and a
//       status on Maren. Every member runs while the engine's L62 guard (core mechanic.ts `guarded`, the comparison
//       `mechanic.contract`'s probe walks under) compares the fall, and this file's own watch compares it around the
//       members the engine does not guard (the search's value, the counts).

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { CountDef, EncSim, Game, GameEvent, GameState, IncomingHit, Json, LogEntry, MechEvent, Mechanic, StatusDef } from "../../../packages/core/src/index.ts";
import { cloneState, computeHit, step, endTurnPlan, endTurnThroughEnemyTurn, hitFactors, indexById, loseHp, observe, relicId, riskWrote, statusTableOf, wordsOf } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS, countRefs, makeBot, movesOf, readCounts, seedsOf, withCount } from "../../../packages/sim/src/index.ts";
import contractCheck, { contractFaults } from "../../../harness/checks/mechanic/contract.check.ts";
import { plan } from "../bible/plan.ts";
import { STARTER, STATUS } from "../content/keys.ts";
import { foeOf, idOf } from "../mechanics/fall/data.ts";
import { join } from "../mechanics/fall/floor.ts";
import { fall } from "../mechanics/fall/index.ts";
import { billFor } from "../mechanics/ink/bill.ts";
import { INK_SOURCE, inkBeforeBlock, inkCheck, inkDraw, inkTurnEnd } from "../mechanics/ink/fight.ts";
import { ink } from "../mechanics/ink/index.ts";
import type { InkView } from "../mechanics/ink/observe.ts";
import { inkCounts, inkNarrate, inkRules, inkTell } from "../mechanics/ink/observe.ts";
import { INK_AS_BUILT } from "../mechanics/ink/tuning.ts";
import { DRAW_WORTH, FOE_HP, INKS_A_FIGHT, inkRelicWorth, inkValue, inkWonValue, kinAFight } from "../mechanics/ink/value.ts";
import { fallOf, inkOf } from "../mechanics/state.ts";
import type { FallFoe, InkState, InkTuning } from "../mechanics/types.ts";
import { FALL, INK, INK_EV } from "../mechanics/types.ts";
import { edit, endTurn, flat, inkIn, mechEvents, read } from "./helpers/fight.ts";
import { HUNT, deal, game as fixture, withFall, withFallModule } from "./helpers/fixture.ts";
import { FOES, foe, grow, hunt, strike, testKey } from "./helpers/foes.ts";

// ---- the fights ------------------------------------------------------------------------------------------------------

const hunter = (power: number): FallFoe => ({ role: "hunter", family: "teeth", power });

/** This file's own foes: a hunter that strikes 5 every turn (an odd strike, halved down to 2), and one that only grows. */
const MINE = {
  odd: foe("ink-odd", "Test Odd", 20, hunter(5), [strike(5)]),
  idle: foe("ink-idle", "Test Idle", 20, hunter(2), [grow(1)]),
} as const;
const FIGHT = { odd: testKey("ink-odd"), idle: testKey("ink-idle"), through: testKey("ink-through") } as const;

const game: Game = tuned(
  {
    ...fixture,
    content: {
      ...fixture.content,
      enemies: { ...fixture.content.enemies, ...indexById([FOES.through, ...Object.values(MINE)]) },
      cases: { ...fixture.content.cases, ...indexById([hunt("ink-odd", MINE.odd), hunt("ink-idle", MINE.idle), hunt("ink-through", FOES.through)]) },
    },
  },
  INK_AS_BUILT,
);

const OLD_SHELL = relicId(idOf("old-shell"));
const SQUIRT = relicId(idOf("squirt"));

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
/** Maren's Inked stacks. */
const inkedOn = (es: EncSim): number | undefined => (es.enc.player.statuses as Readonly<Record<string, number>>)[STATUS.inked];
const viewOf = (g: Game, s: GameState): InkView => (observe(g, s).screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[INK] as InkView;
const linesOf = (g: Game, s: GameState): readonly string[] => (observe(g, s).screen as { readonly mechLines?: readonly string[] }).mechLines ?? [];
const inkEvents = (r: ReturnType<typeof endTurn>) => mechEvents(r.events).filter((e) => e.by === INK);
const events = (r: ReturnType<typeof endTurn>): GameEvent[] => flat(r.events as unknown as LogEntry[]);
/** The state as the search's leaf reads it: her turn ended on the payload and the hunt's turn played, before her next start. */
const leafOf = (g: Game, s: GameState, payload: string): GameState => edit(g, s, (es) => endTurnThroughEnemyTurn(es, payload));

// ---- promise 15 ------------------------------------------------------------------------------------------------------

describe("as built, promise 15: the ink halves the hunt's turn, the first of each fight given", () => {
  it("as built, promise 15: turn 1 is inked with no flag; the strike of 5 is halved to 2, and turn 2 is not inked unless she inks", () => {
    const s0 = deal(game, FIGHT.odd, STARTER);
    const full = hp(game, s0);
    const r1 = endTurn(game, s0);
    // The given ink, the strike halved (5 to 2: 3 off), and its bill as turn 2 starts: the draw.
    expect(inkEvents(r1).map((e) => [e.ev, e.n])).toEqual([
      [INK_EV.given, 1],
      [INK_EV.halved, 3],
      [INK_EV.bill, 0],
    ]);
    expect(hp(game, r1.state)).toBe(full - 2);
    // Turn 2 with no flag: no ink, the strike whole.
    const r2 = endTurn(game, r1.state);
    expect(inkEvents(r2).filter((e) => e.ev !== INK_EV.bill)).toEqual([]);
    expect(hp(game, r2.state)).toBe(full - 2 - 5);
    expect(inkIn(game, r2.state)).toMatchObject({ inks: 1, inked: false, owed: null });
    // Turn 2 with the flag: the second ink, its number in the event, the strike halved again.
    const r2i = endTurn(game, r1.state, ";ink");
    expect(inkEvents(r2i).filter((e) => e.ev === INK_EV.ink || e.ev === INK_EV.halved).map((e) => [e.ev, e.n])).toEqual([
      [INK_EV.ink, 2],
      [INK_EV.halved, 3],
    ]);
    // Once a turn: the turn's one end makes one ink, and the halving lasts the hunt's turn only.
    expect(inkIn(game, r2i.state).inks).toBe(2);
    expect(inkIn(game, r2i.state).inked).toBe(false);
  });

  it("as built, promise 15: the screen shows the halved numbers first: End turn's plan with the flag and without", () => {
    const s0 = deal(game, FIGHT.odd, STARTER);
    // Turn 1: inked either way (given), so the plan shows 2 with and without the flag.
    expect(endTurnPlan(game, s0, "")?.afterBlock).toBe(2);
    expect(viewOf(game, s0).given).toBe(true);
    const s1 = endTurn(game, s0).state;
    // Turn 2: 5 without the flag, 2 with it, before she chooses.
    expect(endTurnPlan(game, s1, "")?.afterBlock).toBe(5);
    expect(endTurnPlan(game, s1, ";ink")?.afterBlock).toBe(2);
    // The plan is what happens.
    expect(hp(game, s1) - hp(game, endTurn(game, s1, ";ink").state)).toBe(2 + billFor(INK_AS_BUILT, 2, false).health);
  });

  it("as built, promise 15: the ink halves what reaches her after the guards: Through's 2 past a 2/2 guard reaches her as 1", () => {
    const s0 = edit(game, deal(game, FIGHT.through, STARTER), (es) => {
      const f = fallOf(es)!;
      const g = join(es, f, idOf("rockfish"), null, 0);
      if (g !== null) g.isNew = true;
    });
    const r = endTurn(game, s0, "1:g>h");
    expect(hp(game, s0) - hp(game, r.state)).toBe(1);
    expect(inkEvents(r).filter((e) => e.ev === INK_EV.halved).map((e) => e.n)).toEqual([1]);
  });

  it("as built, promise 15: only a foe's strike is halved, and a strike of 1 rounds down to nothing", () => {
    const es = read(game, deal(game, FIGHT.odd, STARTER));
    const s: InkState = { inks: 1, inked: true, owed: null };
    const hit = (amount: number, source: IncomingHit["source"]): IncomingHit => ({ amount, attack: true, flags: [], source }) as unknown as IncomingHit;
    const foeUid = es.enc.enemies[0]!.uid;
    expect(inkBeforeBlock(es, s, hit(1, { src: "enemy", enemy: foeUid }))).toEqual({ pass: 0, block: true });
    expect(inkBeforeBlock(es, s, hit(7, { src: "enemy", enemy: foeUid }))).toEqual({ pass: 3, block: true });
    expect(inkBeforeBlock(es, s, hit(7, INK_SOURCE))).toEqual({ pass: 7, block: true });
    expect(inkBeforeBlock(es, { ...s, inked: false }, hit(7, { src: "enemy", enemy: foeUid }))).toEqual({ pass: 7, block: true });
  });

  it("as built, promise 15: a turn end that won the fight inks nothing and owes nothing", () => {
    const s0 = deal(game, FIGHT.odd, STARTER);
    edit(game, s0, (es) => {
      const s = inkOf(es)!;
      es.enc.outcome = "victory";
      inkTurnEnd(es, s, { payload: ";ink", heard: [] });
      expect(s).toEqual({ inks: 0, inked: false, owed: null });
    });
  });
});

// ---- promise 17 ------------------------------------------------------------------------------------------------------

/** What promise 17's watch saw: the ink's members that ran, each fault, and the ink's members running now (innermost last). */
type Watch = { readonly ran: Set<string>; readonly faults: string[]; readonly running: string[] };
const newWatch = (): Watch => ({ ran: new Set(), faults: [], running: [] });

/**
 * The one member of the fall's that may run inside the ink's: `intentHidden`, which core's own reader of the intents
 * (`intentHidden`) asks on the screen's behalf. The ink weighs a refusal against the strikes the screen shows (the fall's
 * `shownStrikes`), so a dark hunter's hidden strike stays hidden from the button too; the engine runs it as a query and
 * it returns a yes or no. Every other member of the fall's that runs inside the ink's is a fault.
 */
const SCREEN_READS: ReadonlySet<string> = new Set(["intentHidden"]);

/** Every function of an object (one of a module's members), wrapped; plain objects of functions are walked, getters kept. */
function wrapAll(o: object, wrap: (path: string, f: (...a: unknown[]) => unknown) => (...a: unknown[]) => unknown, path: string, depth = 0): object {
  const out: PropertyDescriptorMap = {};
  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(o))) {
    const at = path === "" ? k : `${path}.${k}`;
    if (typeof d.value === "function") out[k] = { ...d, value: wrap(at, d.value as (...a: unknown[]) => unknown) };
    else if (depth < 3 && d.value !== null && typeof d.value === "object" && !Array.isArray(d.value)) out[k] = { ...d, value: wrapAll(d.value as object, wrap, at, depth + 1) };
    else out[k] = d;
  }
  return Object.defineProperties({}, out);
}

/**
 * The game with both modules watched: each ink member that reads a fight compares the fall's state before and after it
 * runs (as the engine's guard does for the hooks it guards, and for the members it does not: the search's value, the
 * counts), and every member of the fall marks a fault when it runs inside one of the ink's.
 */
function watched(g: Game, w: Watch): Game {
  const risk = g.rules.mechanics.risk as unknown as Mechanic<InkState>;
  const fallJson = (es: EncSim): string => JSON.stringify(fallOf(es) ?? null);
  const inkMember = (path: string, f: (...a: unknown[]) => unknown) =>
    function (this: unknown, ...a: unknown[]): unknown {
      const es = a[0] as EncSim | undefined;
      const reads = es !== undefined && typeof es === "object" && es !== null && "enc" in es;
      w.ran.add(path);
      const before = reads ? fallJson(es) : "";
      w.running.push(path);
      try {
        return f.apply(this, a);
      } finally {
        w.running.pop();
        if (reads && fallJson(es) !== before) w.faults.push(`the ink's ${path} wrote the fall`);
      }
    };
  const counts = risk.counts?.map((c) => wrapAll(c, (p, f) => inkMember(`counts.${c.id}.${p}`, f), "") as CountDef<InkState>);
  const inkWatched = { ...(wrapAll(risk, inkMember, "") as Mechanic<InkState>), ...(counts === undefined ? {} : { counts }) };
  const fallMember = (path: string, f: (...a: unknown[]) => unknown) =>
    function (this: unknown, ...a: unknown[]): unknown {
      const inside = w.running[w.running.length - 1];
      if (inside !== undefined && !SCREEN_READS.has(path)) w.faults.push(`the fall's ${path} ran inside the ink's ${inside}`);
      return f.apply(this, a);
    };
  const fallWatched = wrapAll(g.rules.mechanics.defining, fallMember, "") as Mechanic;
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: fallWatched, risk: inkWatched as unknown as Mechanic } } };
}

/**
 * Promise 17's example: ten inks in a row on the hunter and its two kin, holding Old Shell (the bills stay under her
 * health) and Squirt (its hits reach the kin), with Away planted before each turn ends, so a bill that met it as a
 * hit would spend it. Each turn the search's members (value, wonValue), the screen's (observe) and the count's (read,
 * set on a copy) run too. Returns the watch's faults; throws on the engine's own L62 comparison.
 */
function tenInks(g: Game): { readonly faults: readonly string[]; readonly ran: ReadonlySet<string>; readonly inks: number } {
  const w = newWatch();
  const gw = watched(g, w);
  let s = deal(gw, HUNT.pack, STARTER, { keepsakes: [idOf("old-shell"), idOf("squirt")] });
  const risk = gw.rules.mechanics.risk as unknown as Mechanic<InkState>;
  for (let turn = 1; turn <= 10 && s.screen.screen === "encounter"; turn++) {
    s = withFall(gw, s, (f) => {
      f.away = true;
    });
    observe(gw, s);
    const leaf = leafOf(gw, s, turn === 1 ? "" : ";ink");
    if (leaf.screen.screen === "encounter") {
      const es = read(gw, cloneState(leaf));
      const st = inkOf(es)!;
      risk.value?.(es, st, 1);
      risk.wonValue?.(es, st, 1);
      for (const c of risk.counts ?? []) c.set(es, st, Number(c.read(es, st)) + 1);
    }
    s = endTurn(gw, s, turn === 1 ? "" : ";ink").state;
  }
  return { faults: w.faults, ran: w.ran, inks: s.screen.screen === "encounter" ? inkIn(g, s).inks : -1 };
}

describe("promise 17: the ink changes nothing of the fall and runs no member of it", () => {
  it("promise 17: ten inks with Old Shell and Squirt, Away held each turn: every member runs, and the fall is the same before and after each", () => {
    const r = tenInks(game);
    expect(r.faults).toEqual([]);
    expect(r.inks).toBe(10);
    for (const m of ["init", "hooks.turnStart", "hooks.turnEnd", "beforeBlock", "draw", "observe", "value", "wonValue", "counts.inks.read", "counts.inks.set"]) expect([m, r.ran.has(m)]).toEqual([m, true]);
  });

  it("L62 by structure: the ink writes its own state, Maren's statuses and health, and the kin; never the fall's", () => {
    expect(ink.writes).toEqual([INK, "statuses", "hp", "enemies"]);
    expect(ink.writes).not.toContain(FALL);
    expect(contractFaults(game, plan).filter((f) => f.code.startsWith(`mechanic.${INK}`) || f.code.startsWith("mechanic.risk"))).toEqual([]);
  });

  it("break: an ink that says it writes the fall, caught by mechanic.contract", () => {
    const says = withInk(game, { writes: [INK, FALL] });
    expect(contractFaults(says, plan).map((f) => f.code)).toContain("mechanic.risk-writes");
  });

  it("break: an ink whose bill meets Away as a hit (spending it), caught by the engine's L62 comparison at turn start", () => {
    const meetsAway = withInk(game, {
      hooks: {
        ...ink.hooks,
        turnStart: (es: EncSim, s: InkState) => {
          s.inked = false;
          const owed = s.owed;
          if (owed === null) return;
          const f = fallOf(es)!;
          if (f.away) f.away = false;
          else if (owed.health > 0) loseHp(es, { unit: "player" }, owed.health, INK_SOURCE);
          s.owed = owed.draw ? { draw: true, health: 0 } : null;
        },
      },
    });
    expect(() => tenInks(meetsAway)).toThrow(riskWrote(INK, FALL, "turnStart", "", "").split(" (before")[0]!);
  });

  it("break: an ink whose value lights the floor as it reads it, caught by promise 17's watch", () => {
    const lights = withInk(game, {
      value: (es: EncSim, s: InkState, runWorth?: number) => {
        const f = fallOf(es);
        if (f !== null) f.glowing = true;
        return inkValue(es, s, runWorth);
      },
    });
    expect(tenInks(lights).faults).toContain("the ink's value wrote the fall");
  });

  it("break: an ink that halves by running the fall's beforeBlock, caught by promise 17's watch", () => {
    const runsFall = withInk(game, {
      // The fall's own answer read on a copy of its state, as an ink that asked the guards first would.
      beforeBlock: (es: EncSim, s: InkState, hit: IncomingHit) => {
        const f = fallOf(es);
        if (f !== null) es.game.rules.mechanics.defining.beforeBlock?.(es, JSON.parse(JSON.stringify(f)), hit);
        return inkBeforeBlock(es, s, hit);
      },
    });
    const w = newWatch();
    const gw = watched(runsFall, w);
    endTurn(gw, deal(gw, FIGHT.odd, STARTER));
    expect(w.faults).toContain("the fall's beforeBlock ran inside the ink's beforeBlock");
  });
});

// ---- the gate ----------------------------------------------------------------------------------------------------------

const ctx = { gameId: "pelagic", plan, root: fileURLToPath(new URL("../../../", import.meta.url)), stamp: {} as never, workers: 1, plant: null };

/** A fault of the ink's own, or the engine's L62 comparison stopping one of its members. */
const inksOwn = (f: { readonly code: string }): boolean => f.code.startsWith(`mechanic.${INK}`) || f.code.startsWith("mechanic.risk");

describe("mechanic.contract on the ink", () => {
  it("promise 17: mechanic.contract, its probe's walks under the engine's L62 guard included, finds no fault of the ink's", { timeout: 120_000 }, async () => {
    const v = await contractCheck.run(game, ctx);
    expect((v.faults ?? []).filter(inksOwn)).toEqual([]);
  });

  it("promise 17: the probe's walks run to their end under the guard, the fall's typed read stood aside", { timeout: 120_000 }, async () => {
    // The probe stops at its first fault, and its reading of a typed turn (mechanic.read) is the fall's payload's own
    // check; a copy of the fall that states no typed read lets every walk run, the ink billing in each.
    const { read: _typed, ...untyped } = fall.endTurn!;
    const walks = withFallModule(game, { endTurn: untyped });
    const v = await contractCheck.run(walks, ctx);
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
  });
});

// ---- the draw, the count, the screen, the log ------------------------------------------------------------------------

describe("the ink's members", () => {
  it("draw: one fewer while a bill with the draw is owed, and the bill is paid by it", () => {
    const es = read(game, deal(game, FIGHT.odd, STARTER));
    const owing: InkState = { inks: 1, inked: false, owed: { draw: true, health: 0 } };
    expect(inkDraw(es, owing, 1)).toBe(0);
    expect(owing.owed).toBeNull();
    expect(inkDraw(es, owing, 1)).toBe(1);
    expect(inkDraw(es, { inks: 2, inked: false, owed: { draw: true, health: 0 } }, 0)).toBe(0);
    expect(inkDraw(es, { inks: 2, inked: false, owed: { draw: false, health: 3 } }, 1)).toBe(1);
  });

  it("the Inked status counts the inks this fight on Maren, and changes no hit", () => {
    let s = deal(game, FIGHT.idle, STARTER);
    s = endTurn(game, s).state;
    s = endTurn(game, s, ";ink").state;
    const es = read(game, s);
    expect(inkedOn(es)).toBe(2);
    const t = statusTableOf(game);
    expect(computeHit(6, null, es.enc.player.statuses, true, hitFactors(game.content.tuning), t)).toBe(computeHit(6, null, {}, true, hitFactors(game.content.tuning), t));
  });

  it("the count: inks this fight, raised by the turn, its bill set from it", () => {
    const [count] = inkCounts(INK_AS_BUILT);
    expect(count).toMatchObject({ id: "inks", on: "fight", claims: { raisedBy: ["turn"], loweredBy: [] } });
    expect(count!.mechanic).toBeUndefined();
    const s = endTurn(game, deal(game, FIGHT.idle, STARTER)).state;
    edit(game, s, (es) => {
      const st = inkOf(es)!;
      expect(count!.read(es, st)).toBe(1);
      st.owed = { draw: true, health: 0 };
      count!.set!(es, st, 3);
      expect(st).toMatchObject({ inks: 3, owed: billFor(INK_AS_BUILT, 3, false) });
      expect(inkedOn(es)).toBe(3);
      count!.set!(es, st, 0);
      expect(st).toMatchObject({ inks: 0, owed: null });
      expect(inkedOn(es) ?? 0).toBe(0);
    });
  });

  // Regression (the integrator, T4 round 1; the fall-value unit's reading): the count claimed `costs` at the turn's
  // start and `hurts` at a card, where play shows its bill set as the turn ends and its draw taken as the next starts.
  it("the count's claims are the moves play shows taking it away, read as the harness reads them", () => {
    const [count] = inkCounts(INK_AS_BUILT);
    const ref = countRefs(game).find((c) => c.key === `${INK}.inks`)!;
    const movesAway = (s: GameState, payload: string): string[] => {
      const action = { t: "endTurn", payload } as const;
      const a = step(game, s, action, { events: true });
      const b = step(game, withCount(game, s, ref, 0), action, { events: true });
      if (!a.ok || !b.ok) throw new Error(`the turn's end ${payload} was refused`);
      return movesOf(game, action, { ok: true, state: a.state, events: a.events }, { ok: true, state: b.state, events: b.events }, countRefs(game), ref).map((m) => `${m.move} at ${m.when}`);
    };
    // The second ink of a fight: taken away, it is the first, and its bill takes no health.
    const shown = new Set([FIGHT.odd, FIGHT.idle].flatMap((hunt) => movesAway(endTurn(game, deal(game, hunt, STARTER)).state, ";ink")));
    // The given first ink, set back as turn 1 ends, as the harness reads whole runs: turn 2 draws its card.
    const reading = readCounts(game, makeBot(game, { bot: "greedy" }), "greedy", { seeds: seedsOf("dev", 2), difficulty: "hard", steps: 40 });
    for (const m of reading.counts.find((c) => c.key === ref.key)!.moves) shown.add(`${m.move} at ${m.when}`);
    expect([...shown].sort()).toEqual(count!.claims.does.map((d) => `${d.move} at ${d.when}`).sort());
  });

  it("observe and narrate: the inks, the round inked, the bill owed, and the next ink's bill or why it is refused", () => {
    const s0 = deal(game, FIGHT.odd, STARTER);
    expect(viewOf(game, s0)).toEqual({ inks: 0, inked: false, owed: null, next: { draw: true, health: 0 }, given: true, refused: null, cut: { side: false, stop: false }, one: false });
    expect(linesOf(game, s0)).toEqual(expect.arrayContaining(["Inks this fight: 0.", "As this turn ends the first ink is given. Its bill: no draw."]));
    const s1 = endTurn(game, s0).state;
    expect(viewOf(game, s1)).toEqual({ inks: 1, inked: false, owed: null, next: { draw: true, health: 2 }, given: false, refused: null, cut: { side: false, stop: false }, one: false });
    expect(linesOf(game, s1)).toEqual(expect.arrayContaining(["Inks this fight: 1.", "Ink: halve what reaches you this round. Its bill: no draw, 2 health."]));
    // Between her turn's end and the next start (the leaf), the round is inked and the bill is owed.
    const leaf = leafOf(game, s1, ";ink");
    const v = inkIn(game, leaf);
    expect(v).toEqual({ inks: 2, inked: true, owed: { draw: true, health: 2 } });
    expect(inkNarrate({ inks: 2, inked: true, owed: { draw: true, health: 2 }, next: { draw: true, health: 4 }, given: false, refused: "No ink: x.", cut: { side: false, stop: false } }, wordsOf(game))).toEqual([
      "Inks this fight: 2. This round is inked.",
      "The ink's bill as your next turn starts: no draw, 2 health.",
      "No ink: x.",
    ]);
    expect(inkNarrate("not the ink's", wordsOf(game))).toEqual([]);
  });

  it("tell: each of the ink's events in the game's words, and nothing for another's", () => {
    const words = wordsOf(game);
    const ev = (e: string, n: number): MechEvent => ({ by: INK, ev: e, n });
    expect(inkTell(ev(INK_EV.ink, 2), words)).toBe(`${words.hero} inks (2 this fight).`);
    expect(inkTell(ev(INK_EV.given, 1), words)).toBe(`The first ink of the fight is given to ${words.hero}.`);
    expect(inkTell(ev(INK_EV.bill, 2), words)).toBe("The ink's bill: 2 health.");
    expect(inkTell(ev(INK_EV.bill, 0), words)).toBe("The ink's bill comes due.");
    expect(inkTell(ev(INK_EV.halved, 3), words)).toBe("The ink takes 3 off the strike.");
    expect(inkTell(ev(INK_EV.squirt, 2), words)).toBe("Squirt: each kin takes 2.");
    expect(inkTell(ev("eat", 2), words)).toBeNull();
  });

  it("the rules say each arm's bill, and the given first only where it is given", () => {
    const ids = (t: InkTuning) => inkRules(t).map((r) => r.id);
    expect(ids(INK_AS_BUILT)).toEqual(["ink", "first", "bill", "bill-floor", "bill-no-hit", "refused", "inked"]);
    expect(ids({ ...INK_AS_BUILT, first: "chosen" })).not.toContain("first");
    const bill = (t: InkTuning) => inkRules(t).find((r) => r.id === "bill")!.text;
    expect(bill(INK_AS_BUILT)).toContain("loses 2 health for each ink before it");
    expect(bill({ ...INK_AS_BUILT, bill: "draw" })).toBe("An ink's bill comes as Maren's next turn starts: she draws no card.");
    expect(bill({ ...INK_AS_BUILT, bill: "health", step: 3 })).toContain("loses 3 health for each ink this fight");
    expect(ink.rulesAt?.(tuned(game, { bill: "draw" })).find((r) => r.id === "bill")?.text).toBe(bill({ ...INK_AS_BUILT, bill: "draw" }));
  });
});

// ---- Squirt ----------------------------------------------------------------------------------------------------------

describe("Squirt: when she inks, each kin takes 1 for each ink this fight", () => {
  it("each kin takes 1 on the given ink and 2 on the second, never the hunter", () => {
    let s = deal(game, HUNT.pack, STARTER, { keepsakes: [idOf("squirt")] });
    const kin = (st: GameState) => read(game, st).enc.enemies.filter((e) => foeOf(game, e.enemy)?.role === "kin").map((e) => e.uid as number);
    const kin0 = kin(s);
    expect(kin0).toHaveLength(2);
    // Squirt's hits: no attack, on a kin; nothing else on this floor (no follower) hits a foe.
    const relicHits = (r: ReturnType<typeof endTurn>) =>
      events(r).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" && !e.attack ? [[e.target.uid as number, -e.amount]] : []));
    const r1 = endTurn(game, s);
    expect(inkEvents(r1).filter((e) => e.ev === INK_EV.squirt).map((e) => e.n)).toEqual([1]);
    expect(relicHits(r1)).toEqual(kin0.map((uid) => [uid, -1]));
    s = r1.state;
    const r2 = endTurn(game, s, ";ink");
    expect(inkEvents(r2).filter((e) => e.ev === INK_EV.squirt).map((e) => e.n)).toEqual([2]);
    // The kin were mended as turn 2 started (2 health): two each fells them, and they leave the fight.
    expect(relicHits(r2).map(([, d]) => d)).toEqual(kin0.map(() => -2));
    expect(kin(r2.state).filter((uid) => kin0.includes(uid))).toEqual([]);
  });

  it("without kin, or without Squirt, nothing is hit", () => {
    const alone = endTurn(game, deal(game, FIGHT.odd, STARTER, { keepsakes: [idOf("squirt")] }));
    expect(inkEvents(alone).filter((e) => e.ev === INK_EV.squirt)).toEqual([]);
    const none = endTurn(game, deal(game, HUNT.pack, STARTER));
    expect(inkEvents(none).filter((e) => e.ev === INK_EV.squirt)).toEqual([]);
  });
});

// ---- the value -----------------------------------------------------------------------------------------------------------

describe("the ink's worth", () => {
  it("its prices are the search leaf's own: a card a draw brings, a point of a foe's health", () => {
    expect(DRAW_WORTH).toBe(EVAL_WEIGHTS.missDraw);
    expect(FOE_HP).toBe(EVAL_WEIGHTS.enemyHp);
  });

  it("at the leaf: the bill owed (its health and the draw) and the next bill's rise; 0 at a won leaf and as wonValue", () => {
    const s0 = deal(game, FIGHT.idle, STARTER);
    // After the given ink: the draw owed, and the next ink costs 2 more than a first would.
    const given = leafOf(game, s0, "");
    const atGiven = read(game, given);
    expect(inkValue(atGiven, inkOf(atGiven)!)).toBeCloseTo(-(DRAW_WORTH + 2), 9);
    const s1 = endTurn(game, s0).state;
    // No ink on turn 2: nothing owed, only the rise.
    const plain = read(game, leafOf(game, s1, ""));
    expect(inkValue(plain, inkOf(plain)!)).toBeCloseTo(-2, 9);
    // The second ink: the draw and 2 owed, the next costs 4.
    const second = read(game, leafOf(game, s1, ";ink"));
    expect(inkValue(second, inkOf(second)!)).toBeCloseTo(-(DRAW_WORTH + 2 + 4), 9);
    // The owed health is what it will take, never past 1 health.
    const low = read(game, edit(game, leafOf(game, s1, ";ink"), (es) => (es.run.hp = 2)));
    expect(inkValue(low, inkOf(low)!)).toBeCloseTo(-(DRAW_WORTH + 1 + 4), 9);
    // Won: no bill lands.
    const won = read(game, edit(game, leafOf(game, s1, ";ink"), (es) => (es.enc.outcome = "victory")));
    expect(inkValue(won, inkOf(won)!)).toBe(0);
    expect(inkWonValue(second, inkOf(second)!)).toBe(0);
    expect(ink.wonValue).toBe(inkWonValue);
  });

  it("value reads and writes nothing of the state it is given", () => {
    const es = read(game, leafOf(game, endTurn(game, deal(game, FIGHT.idle, STARTER)).state, ";ink"));
    const before = JSON.stringify({ enc: es.enc, run: es.run });
    inkValue(es, inkOf(es)!);
    expect(JSON.stringify({ enc: es.enc, run: es.run })).toBe(before);
  });

  it("relicWorth: Old Shell the health it saves and Squirt its hits on the kin, over the inks of a fight; nothing for another relic", () => {
    let shell = 0;
    for (let n = 1; n <= INKS_A_FIGHT; n++) shell += billFor(INK_AS_BUILT, n, false).health - billFor(INK_AS_BUILT, n, true).health;
    expect(inkRelicWorth(game, OLD_SHELL)).toBe(shell);
    expect(shell).toBeGreaterThan(0);
    const kin = kinAFight(game);
    expect(kin).toBeGreaterThan(0);
    expect(inkRelicWorth(game, SQUIRT)).toBeCloseTo((1 + 2) * kin * FOE_HP, 9);
    expect(inkRelicWorth(game, relicId(idOf("blot")))).toBe(0);
    // Under the draw arm Old Shell saves nothing.
    expect(inkRelicWorth(tuned(game, { bill: "draw" }), OLD_SHELL)).toBe(0);
  });
});

// ---- check -----------------------------------------------------------------------------------------------------------------

describe("the ink's check", () => {
  const codes = (g: Game) => inkCheck(g).map((f) => [f.code, f.path]);

  it("finds nothing on the fixture's keepsakes, tuning and Inked", () => {
    expect(inkCheck(game)).toEqual([]);
  });

  it("break: a tuning the ink does not play, caught by ink.tuning", () => {
    const g = tuned(game, { bill: "free" as never, step: -1, first: "maybe" as never });
    expect(codes(g)).toEqual([
      ["ink.tuning", `tuning.mech.${INK}.bill`],
      ["ink.tuning", `tuning.mech.${INK}.step`],
      ["ink.tuning", `tuning.mech.${INK}.first`],
    ]);
    expect(codes(tuned(game, { cap: 3 } as never))).toEqual([["ink.tuning", `tuning.mech.${INK}.cap`]]);
  });

  it("break: an Inked that makes her take more, ticks, or is missing, caught by ink.status", () => {
    const withStatus = (change: (d: StatusDef) => StatusDef | null): Game => ({
      ...game,
      statuses: statusTableOf(game).flatMap((d) => {
        const next = d.id === STATUS.inked ? change(d) : d;
        return next === null ? [] : [next];
      }),
    });
    const takesMore = { ...withStatus((d) => d), content: { ...game.content, tuning: { ...game.content.tuning, exposedBps: 15000 } } };
    expect(codes(takesMore)).toContainEqual(["ink.status", `statuses.${STATUS.inked}`]);
    expect(codes(withStatus((d) => ({ ...d, ticks: "sideEnd" })))).toEqual([["ink.status", `statuses.${STATUS.inked}`]]);
    expect(codes(withStatus(() => null))).toEqual([["ink.status", `statuses.${STATUS.inked}`]]);
  });

  it("break: a keepsake of the ink's that names a rule it does not have, caught by ink.keepsake", () => {
    const relic = game.content.relics[OLD_SHELL]!;
    const g: Game = { ...game, content: { ...game.content, relics: { ...game.content.relics, [OLD_SHELL]: { ...relic, mech: { [INK]: { k: "oldShel" } } as Json } } } };
    expect(codes(g)).toEqual([["ink.keepsake", `relics.${OLD_SHELL}.mech.${INK}`]]);
  });
});
