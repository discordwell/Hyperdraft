// The Bailiffs (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 2.8, 3, 7.1; promises 23, 25, 26, 28, 43 to
// 45): in every fight until his debt goes, one more a turn, his size and his doubling hit, his god's coin, the feat that
// brings him over to her side, what he does there, and 7.1's two debts at The Stair. The fights are the fixture's
// (test/helpers/fixture.ts), each started through the engine with both modules.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyState, Game, GameEvent, GameState, LogEntry, Mechanic, TurnEnd } from "../../../packages/core/src/index.ts";
import { caseId, defeatEnemies, endTurnThroughEnemyTurn, finishEncounter } from "../../../packages/core/src/index.ts";
import { DUES, bailiffSize, faceHit } from "../mechanics/debt/bailiff.ts";
import { debtComing } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { OWNER_LINE, debtObserve } from "../mechanics/debt/observe.ts";
import { DEBT_TUNING, debtTuning } from "../mechanics/debt/tuning.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { BlessingId, DebtRun, DebtState, DebtView, Kind } from "../mechanics/types.ts";
import { bailiffsYours } from "../mechanics/state.ts";
import { DEBT, KINDS, emptyBar } from "../mechanics/types.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { debtIn, endTurn, fightOf, flat, lineIn, nextFight, play, read, yoursDealt } from "./helpers/fight.ts";
import { FOE, FX, NO_ADDS, failsAsExample, fixture as packFixture, foesOn, handUid, plantHand, withContent, withTuning } from "./helpers/fixture.ts";

// Each line here is sized to leave a foe standing with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7,
// LN665): with them the landing that pays the debt fells the fight's foes, and the fight ends before the Bailiff is read.
const fixture = withTuning(NO_ADDS, packFixture);

// ---- the debts, the board and the turns ------------------------------------------------------------------------------------

/** A blessing of each god that changes nothing these examples read: the debt is what is tested. */
const QUIET: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "regrowth", hands: "upTheSleeve", flip: "afterglow" };

/** The debt's run state owing one debt to each of these gods, oldest first. */
const owing =
  (...gods: readonly Kind[]) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: QUIET[god], god, act: 1, debt: i + 1 })),
    owed: gods.map((god, i) => ({ id: i + 1, god, blessing: QUIET[god], act: 1, from: "stash" as const })),
    nextId: gods.length + 1,
  });

/** His sizes in the fixture. */
const T = debtTuning(fixture).bailiff;

const isBailiff = (e: EnemyState): boolean => KINDS.some((k) => FOE.bailiff[k] === e.enemy);
const bailiffsOn = (g: Game, s: GameState): EnemyState[] => read(g, s).enc.enemies.filter(isBailiff);
const bailiffOf = (g: Game, s: GameState, god: Kind): EnemyState | undefined => read(g, s).enc.enemies.find((e) => e.enemy === FOE.bailiff[god]);
/** What a foe hits for now: his face's hit and his Dues. */
const hitOf = (g: Game, e: EnemyState): number => faceHit(g, e.enemy) + ((e.statuses as Readonly<Record<string, number>>)[DUES] ?? 0);

const events = (r: { readonly events: readonly unknown[] }): GameEvent[] => flat(r.events as unknown as LogEntry[]);
const debtSaid = (r: { readonly events: readonly unknown[] }, ev: string) => events(r).filter((e): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === DEBT && e.ev === ev);

/** The fixture with the debt's members changed (a planted copy); its own getters stay lazy. */
const withDebt = (change: Partial<Mechanic<DebtState, DebtRun>>, g: Game = fixture): Game => {
  const risk = Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(debt), ...Object.getOwnPropertyDescriptors(change) }) as Mechanic;
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } };
};

/** The fixture with no closing-in hit, so a turn she does not land shows the Bailiffs' hits alone. */
const quiet: Game = withTuning({ closing: { ...LINE_TUNING.closing, first: 0 } }, fixture);

/** A planted state: the Bailiffs left on the board, the case's foes gone. */
const onlyBailiffs = (g: Game, s: GameState): GameState => {
  const c = structuredClone(s);
  const es = read(g, c);
  es.enc.enemies.splice(0, es.enc.enemies.length, ...es.enc.enemies.filter(isBailiff));
  return c;
};

/** Their turn, run on a copy of the state, stopping before her next turn starts: what their hits did. */
function theirTurn(g: Game, s: GameState, payload = "ride"): GameState {
  const c = structuredClone(s);
  endTurnThroughEnemyTurn(read(g, c), payload);
  return c;
}

/** A won fight: every foe felled through core, and the fight closed (the modules' `run.close`, the case's pay). */
function win(g: Game, s: GameState): GameState {
  const c = structuredClone(s);
  const es = read(g, c);
  defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "killed");
  finishEncounter(es);
  return c;
}

/** Plays these cards from a planted hand (with `energy`) and lands the line on the foe at `at`, left to right. */
function playAndLand(g: Game, s0: GameState, keys: readonly string[], at = 0, energy = 9) {
  let s = plantHand(g, s0, keys, energy);
  for (const k of keys) s = play(g, s, handUid(g, s, k)).state;
  return endTurn(g, s, `land:${foesOn(g, s)[at]}`);
}

// ---- promise 44: in every fight until the debt goes -----------------------------------------------------------------------

describe("a debt's Bailiff in her fights (promise 44)", () => {
  it("promise 44: owing the Scab, his Bailiff is on the board from her first turn, and again in her next fight", () => {
    const s = fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") });
    expect(bailiffsOn(fixture, s).map((e) => e.enemy)).toEqual([FOE.bailiff.grind]);
    expect(debtIn(fixture, s).standing.map((b) => b.debt)).toEqual([1]);
    const won = win(fixture, s);
    expect(won.run.mech?.[DEBT]).toMatchObject({ owed: [{ id: 1, god: "grind" }] });
    const next = nextFight(fixture, won, FX.carry);
    expect(bailiffsOn(fixture, next).map((e) => e.enemy)).toEqual([FOE.bailiff.grind]);
  });

  it("promise 44: owing four in Act 1, one Bailiff stands as the fight opens and one more walks in at the end of each of her turns, the oldest debt's first", () => {
    const s0 = fightOf(quiet, FX.carry, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("hands", "spin", "flip", "grind") });
    const here = (s: GameState) => debtIn(quiet, s).standing.map((b) => b.god);
    expect(here(s0)).toEqual(["hands"]);
    let s = s0;
    const met = [here(s)];
    for (let turn = 0; turn < 4; turn++) {
      s = structuredClone(s);
      read(quiet, s).enc.player.block = 999;
      s = endTurn(quiet, s, "ride").state;
      met.push(here(s));
    }
    expect(met.slice(1)).toEqual([["hands", "spin"], ["hands", "spin", "flip"], ["hands", "spin", "flip", "grind"], ["hands", "spin", "flip", "grind"]]);
  });

  it("promise 44: as many of those she owes for stand there as a fight opens as the act's number, the oldest debts' first, and every one of them waits turn 1 out", () => {
    for (const act of [1, 2, 3, 4] as const) {
      const s = fightOf(quiet, FX.carry, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act, debt: owing("hands", "spin", "flip", "grind", "hands") });
      expect(debtIn(quiet, s).standing.map((b) => b.god)).toEqual((["hands", "spin", "flip", "grind"] as const).slice(0, act));
      expect(bailiffsOn(quiet, s).every((e) => e.justIn)).toBe(true);
    }
  });

  // Regression (2026-12-22): at Lord Alabaster he hit for 54 to 72 on turn 1, before a card was played.
  it("promise 44: the Bailiff who opens a fight shows his first hit on turn 1 and waits, and lands it on turn 2", () => {
    const s = onlyBailiffs(quiet, fightOf(quiet, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") }));
    const b = bailiffOf(quiet, s, "grind")!;
    expect(b.justIn).toBe(true);
    expect(b.intent).not.toBeNull();
    expect(hitOf(quiet, b)).toBe(T.hit[0]!);
    expect(theirTurn(quiet, s, "ride").run.hp).toBe(s.run.hp);
    const second = endTurn(quiet, s, "ride").state;
    expect(hitOf(quiet, bailiffOf(quiet, second, "grind")!)).toBe(T.hit[0]!);
    expect(theirTurn(quiet, second, "ride").run.hp).toBe(second.run.hp - T.hit[0]!);
  });

  // Regression (2026-12-23, 138 boards of whole runs): every turn that took 40 health or more was two or three of them hitting at once on turn 2, and doubling.
  it("promise 44: those she owes for take turns: one hits a turn, on the turn his sign has shown since he came, for the hit it has shown", () => {
    for (const [act, gods, order] of [[2, ["hands", "spin"], ["spin", "hands"]], [3, ["hands", "grind", "flip"], ["flip", "grind", "hands"]], [2, ["hands", "spin", "flip"], ["spin", "hands", "flip"]], [1, ["hands", "spin", "flip"], ["hands", "spin", "flip"]]] as const) {
      let s = onlyBailiffs(quiet, fightOf(quiet, FX.carry, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act, debt: owing(...gods) }));
      const told = new Map<number, { readonly turn: number; readonly hit: number }>();
      const came: (string | undefined)[] = [];
      for (let turn = 1; turn <= 6; turn++) {
        const es = read(quiet, s);
        const { waits } = debtObserve(es, debtIn(quiet, s)) as unknown as DebtView;
        const hitting = bailiffsOn(quiet, s).filter((e) => !e.justIn);
        expect(hitting.length, `act ${act}, turn ${turn}`).toBe(turn === 1 ? 0 : 1);
        for (const e of bailiffsOn(quiet, s)) {
          const now = { turn: waits.find((w) => w.uid === (e.uid as number))?.turn ?? turn, hit: hitOf(quiet, e) };
          if ((told.get(e.uid as number)?.turn ?? 0) >= turn) expect(now).toEqual(told.get(e.uid as number));
          told.set(e.uid as number, now);
        }
        came.push(debtIn(quiet, s).standing.find((b) => b.uid === (hitting[0]?.uid as number | undefined))?.god);
        s = structuredClone(s);
        s.run.hp = s.run.maxHp = 9999;
        read(quiet, s).enc.player.block = 0;
        expect(9999 - theirTurn(quiet, s).run.hp).toBe(hitting.reduce((n, e) => n + hitOf(quiet, e), 0));
        s = endTurn(quiet, s, "ride").state;
      }
      // Of those at the door the one who hits hardest goes first: every hit doubles while its man waits. Who walks in later comes after them.
      expect(came.slice(1)).toEqual([...order, ...order, ...order, ...order, ...order].slice(0, 5));
    }
  });

  it("promise 44: one of them knocked out leaves his turn empty, and nobody's is brought forward", () => {
    const s = structuredClone(onlyBailiffs(quiet, fightOf(quiet, FX.carry, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 3, debt: owing("hands", "spin", "flip") })));
    defeatEnemies(read(quiet, s), [bailiffOf(quiet, s, "flip")!.uid], "killed");
    let now: GameState = s;
    const hits: number[] = [];
    for (let turn = 1; turn <= 5; turn++) {
      hits.push(bailiffsOn(quiet, now).filter((e) => !e.justIn).length);
      now = structuredClone(now);
      now.run.hp = now.run.maxHp = 9999;
      now = endTurn(quiet, now, "ride").state;
    }
    expect(hits).toEqual([0, 1, 0, 1, 1]);
  });

  it("promise 44: landing the feat led by his god's kind while he stands lets the debt go, and he leaves their side", () => {
    // Owing the Carver: four spins are his Ultimate, landed on the boss.
    const s = fightOf(fixture, FX.boss, ["nine_hundred", "ollie", "ollie", "ollie", "ollie"], { debt: owing("spin") });
    const r = playAndLand(fixture, s, ["nine_hundred"]);
    const d = debtIn(fixture, r.state);
    expect(d.owed).toEqual([]);
    expect(d.letGo).toEqual([1]);
    expect(bailiffOf(fixture, r.state, "spin")).toBeUndefined();
    expect(events(r).some((e) => e.e === "defeated" && e.how === "fled")).toBe(true);
  });

  it("promise 44: a feat of another god's kind lets his debt go nowhere", () => {
    // Owing the Carver, four grinds land: the Scab's Ultimate, not his.
    const s = fightOf(fixture, FX.rail, ["long_rail", "fifty_fifty", "ollie", "ollie", "ollie"], { debt: owing("spin") });
    const r = playAndLand(fixture, s, ["long_rail", "fifty_fifty"]);
    expect(debtIn(fixture, r.state).owed.map((x) => x.god)).toEqual(["spin"]);
    expect(bailiffOf(fixture, r.state, "spin")).toBeDefined();
  });

  it("promise 44: knocked out, his debt cannot be let go in that fight: the feat needs him standing", () => {
    const deck = ["nine_hundred", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"];
    const s0 = structuredClone(fightOf(quiet, FX.rail, deck, { debt: owing("spin") }));
    defeatEnemies(read(quiet, s0), [bailiffOf(quiet, s0, "spin")!.uid], "killed");
    // A turn goes by, and the next lands the Carver's Ultimate with him gone.
    const s = endTurn(quiet, s0, "ride").state;
    const r = playAndLand(quiet, s, ["nine_hundred"]);
    expect(debtIn(quiet, r.state).owed.map((x) => x.id)).toEqual([1]);
    expect(debtIn(quiet, r.state).out).toEqual([1]);
  });
});

// ---- promise 45: his size, his doubling hit, knocked out ------------------------------------------------------------------

describe("a Bailiff's size (promise 45)", () => {
  it("promise 45: his first hit is larger by `perBlessing` for each blessing she held when she took his debt", () => {
    const s = fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 3, debt: owing("grind", "hands", "flip") });
    const sizes = debtIn(fixture, s).owed.map((d) => bailiffSize(fixture, read(fixture, s).run, d));
    expect(sizes.map((x) => x.hit)).toEqual([0, 1, 2].map((n) => Math.round(T.hit[2]! * (1 + n * T.perBlessing))));
    expect(sizes.map((x) => x.hp)).toEqual([T.hp[2], T.hp[2], T.hp[2]]);
  });

  it("promise 45: he is sized by the act of the fight, and the Last Park is Act 4", () => {
    const at = (act: 1 | 2 | 3) => bailiffsOn(fixture, fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act, debt: owing("grind") }))[0]!;
    expect([1, 2, 3].map((a) => at(a as 1 | 2 | 3).hp)).toEqual(debtTuning(fixture).bailiff.hp.slice(0, 3));
    expect([1, 2, 3].map((a) => hitOf(fixture, at(a as 1 | 2 | 3)))).toEqual(debtTuning(fixture).bailiff.hit.slice(0, 3));
    const park = fightOf(fixture, FX.park, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 4, debt: owing("grind") });
    expect(bailiffOf(fixture, park, "grind")!.hp).toBe(debtTuning(fixture).bailiff.hp[3]);
  });

  it("promise 45: his hit doubles each turn he stands, from the turn he first hits", () => {
    let s = onlyBailiffs(fixture, fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") }));
    s = structuredClone(s);
    read(fixture, s).enc.player.block = 999;
    const seen: number[] = [];
    for (let turn = 0; turn < 4; turn++) {
      seen.push(hitOf(fixture, bailiffOf(fixture, s, "grind")!));
      s = endTurn(fixture, s, "ride").state;
      read(fixture, s).enc.player.block = 999;
    }
    expect(seen).toEqual([1, 1, 2, 4].map((x) => x * T.hit[0]!));
  });

  it("promise 45: knocked out, he is gone for that fight and the debt stands; he is back in the next", () => {
    const s0 = fightOf(fixture, FX.carry, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") });
    const s = structuredClone(s0);
    defeatEnemies(read(fixture, s), [bailiffOf(fixture, s, "grind")!.uid], "killed");
    const later = endTurn(fixture, s, "ride").state;
    expect(bailiffOf(fixture, later, "grind")).toBeUndefined();
    expect(debtIn(fixture, later).owed.map((d) => d.id)).toEqual([1]);
    expect(debtIn(fixture, later).out).toEqual([1]);
    const next = nextFight(fixture, win(fixture, later), FX.rail);
    expect(bailiffOf(fixture, next, "grind")).toBeDefined();
  });

  it("a god's Bailiff the room places is the act's: its health and its first hit, turn 1 waited out, then doubling each turn he stands", () => {
    const room = withContent((c) => {
      const id = caseId(FX.rail);
      return { ...c, cases: { ...c.cases, [id]: { ...c.cases[id]!, enemies: [{ enemy: FOE.bailiff.grind, cast: null, ownStep: null }, { enemy: FOE.plain, cast: null, ownStep: null }] } } };
    }, quiet);
    let s = fightOf(room, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("flip") });
    expect(debtIn(room, s).standing.map((b) => b.god)).toEqual(["flip"]);
    expect(read(room, s).enc.enemies[0]!.maxHp).toBe(debtTuning(room).bailiff.room.hp[0]);
    const hits: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      hits.push(hitOf(room, read(room, s).enc.enemies[0]!));
      s = structuredClone(s);
      read(room, s).enc.player.block = 999;
      s = endTurn(room, s, "ride").state;
    }
    expect(hits).toEqual([1, 1, 2].map((x) => x * T.hit[0]!));
  });

  it("promise 45: bailiffSize counts only the blessings taken before his debt", () => {
    const s = fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind", "spin") });
    const es = read(fixture, s);
    const [first, second] = debtIn(fixture, s).owed;
    expect(bailiffSize(fixture, es.run, first!).hit).toBe(T.hit[0]);
    // The Carver's hits half again as hard (2.8).
    expect(bailiffSize(fixture, es.run, second!).hit).toBe(Math.round(T.hit[0]! * (1 + T.perBlessing) * 1.5));
  });
});

// ---- promise 26: his god's coin ---------------------------------------------------------------------------------------------

describe("a Bailiff collects in his god's coin (promise 26)", () => {
  /** A fight in which he has waited his first turn out, so their next turn is his hit. */
  const fightFor = (god: Kind, block: number, grip = 0): GameState => {
    const s = onlyBailiffs(quiet, fightOf(quiet, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing(god) }));
    const c = structuredClone(s);
    for (const e of read(quiet, c).enc.enemies) e.justIn = false;
    read(quiet, c).enc.player.block = block;
    lineIn(quiet, c).grip = grip;
    return c;
  };

  it("promise 26: the Carver's hits half again as hard", () => {
    const s = fightFor("spin", 0);
    const his = Math.round(T.hit[0]! * 1.5);
    expect(hitOf(quiet, bailiffOf(quiet, s, "spin")!)).toBe(his);
    expect(theirTurn(quiet, s).run.hp).toBe(s.run.hp - his);
  });

  it("promise 26: a hit of the Scab's first rots half her Block", () => {
    const s = fightFor("grind", 10);
    const after = theirTurn(quiet, s);
    // 10 Block rots to 5, and his hit comes off that.
    expect(read(quiet, after).enc.player.block).toBe(5 - T.hit[0]!);
    expect(after.run.hp).toBe(s.run.hp);
  });

  it("promise 26: a hit of the Kick's that gets through stops her flips saving that turn, and one her Block stops does not", () => {
    expect(lineIn(quiet, theirTurn(quiet, fightFor("flip", 0))).noSaves).toBe(true);
    expect(lineIn(quiet, theirTurn(quiet, fightFor("flip", 99))).noSaves).toBe(false);
  });

  it("promise 26: a hit of the Catch's that gets through takes 1 Grip, and one her Block stops does not", () => {
    expect(lineIn(quiet, theirTurn(quiet, fightFor("hands", 0, 2))).grip).toBe(1);
    expect(lineIn(quiet, theirTurn(quiet, fightFor("hands", 99, 2))).grip).toBe(2);
  });

  it("promise 26: no debt takes a symbol or a point off the line: each god's hit leaves the cards, points and bar as they were", () => {
    for (const god of KINDS) {
      let s = fightOf(fixture, FX.rail, ["kickflip", "three_sixty", "ollie", "ollie", "ollie"], { debt: owing(god) });
      s = plantHand(fixture, s, ["kickflip", "three_sixty"]);
      s = play(fixture, s, handUid(fixture, s, "kickflip")).state;
      s = play(fixture, s, handUid(fixture, s, "three_sixty")).state;
      const before = lineIn(fixture, s);
      const after = lineIn(fixture, theirTurn(fixture, s));
      expect({ cards: after.cards, tricks: after.trickPoints, plain: after.plainPoints, bar: after.bar }).toEqual({ cards: before.cards, tricks: before.trickPoints, plain: before.plainPoints, bar: before.bar });
    }
  });
});

// ---- promise 25: a Bailiff never takes a blessing away ------------------------------------------------------------------

/** Owing the Scab: his Bailiff knocked out, the fight won, and the fight after: the blessing is hers throughout. */
function keepsTheBlessing(g: Game): void {
  const s0 = fightOf(g, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") });
  const s = structuredClone(s0);
  defeatEnemies(read(g, s), [bailiffOf(g, s, "grind")!.uid], "killed");
  const later = endTurn(g, s, "ride").state;
  expect(debtIn(g, later).blessings.map((b) => b.id)).toEqual([QUIET.grind]);
  const won = win(g, later);
  expect((won.run.mech?.[DEBT] as unknown as DebtRun).blessings.map((b) => b.id)).toEqual([QUIET.grind]);
  expect(debtIn(g, nextFight(g, won, FX.carry)).blessings.map((b) => b.id)).toEqual([QUIET.grind]);
}

describe("a Bailiff never takes a blessing away (promise 25)", () => {
  it("promise 25: knocked out, left unpaid in a won fight and met again, his debt's blessing stays hers", () => keepsTheBlessing(fixture));

  it("break: a Bailiff who takes his blessing as he falls, caught by promise 25", () => {
    const g = withDebt({
      hooks: {
        ...debt.hooks,
        turnEnd: (es: EncSim, s: DebtState, end: TurnEnd) => {
          debt.hooks.turnEnd!(es, s, end);
          s.blessings = s.blessings.filter((b) => !s.out.includes(b.debt));
        },
      },
    });
    failsAsExample(() => keepsTheBlessing(g));
  });
});

// ---- promise 28: no debt outlives the run ----------------------------------------------------------------------------------

describe("no debt outlives the run (promise 28)", () => {
  it("promise 28: what she owes at the last fight comes in there, at an act's boss and at the Last Park", () => {
    for (const key of [FX.boss, FX.park]) {
      const s = fightOf(fixture, key, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 3, debt: owing("spin", "grind", "hands", "flip") });
      expect(debtIn(fixture, s).standing.map((b) => b.god)).toEqual(["spin", "grind", "hands"]);
      expect(debtComing(read(fixture, s), debtIn(fixture, s))).toBe(1);
    }
  });

  it("promise 28: at the Last Park the rails' Bailiffs sit on the rails beside hers, and under `own` only hers come", () => {
    const rails = (g: Game) => read(g, fightOf(g, FX.park, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 4, debt: owing("grind") })).enc.enemies.filter((e) => e.enemy === FOE.rails);
    expect(rails(fixture).map((e) => e.hp)).toEqual([20, 20]);
    expect(rails(fixture).map((e) => hitOf(fixture, e))).toEqual([3, 3]);
    expect(rails(withTuning({}, fixture, { park: { ...DEBT_TUNING.park, bailiffs: "own" } }))).toEqual([]);
  });
});

// ---- promises 23 and 43: the owner's line, and a gift that works at once --------------------------------------------------

describe("the owner's line and the gift that works at once (promises 23, 43)", () => {
  it("promise 23: each debt a feat lets go is said with the owner's line, once: a double lets two go and says it twice", () => {
    // Owing the Carver and the Scab: a 900 and a Smith put five spins and a grind; Hang On adds Hands. The Ultimate of
    // spin is the Carver's; spin, grind and Hands are a Hat Trick with the Scab's grind in it.
    // The Scab's comes in as her first turn ends.
    const s0 = structuredClone(fightOf(fixture, FX.rail, ["nine_hundred", "smith", "hang_on", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("spin", "grind") }));
    read(fixture, s0).enc.player.block = 999;
    const s = endTurn(fixture, s0, "ride").state;
    const r = playAndLand(fixture, s, ["nine_hundred", "smith", "hang_on"]);
    const said = debtSaid(r, "letGo");
    expect(said.map((e) => e.n).sort()).toEqual([1, 2]);
    for (const e of said) expect((e.told ?? "").split(OWNER_LINE).length - 1).toBe(1);
    expect(events(r).filter((e) => e.e === "mech" && (e.told ?? "").includes(OWNER_LINE))).toHaveLength(2);
  });

  it("promise 43: More draws from the first fight after she takes it, owed for or paid, and in the next", () => {
    const deck = ["kickflip", "pop_shove_it", "double_flip", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"];
    const more = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "more", god: "flip", act: 1, debt: 1 }], owed: [{ id: 1, god: "flip", blessing: "more", act: 1, from: "stash" }], nextId: 2 });
    const s = fightOf(fixture, FX.carry, deck, { debt: more });
    expect(read(fixture, s).enc.piles.hand).toHaveLength(7);
    // Four flips: a Kickflip, a Pop Shove-It and a Double Flip, the Kick's Ultimate.
    const r = playAndLand(fixture, s, ["kickflip", "pop_shove_it", "double_flip"]);
    expect(debtIn(fixture, r.state).owed).toEqual([]);
    expect(read(fixture, r.state).enc.piles.hand).toHaveLength(7);
    expect(read(fixture, nextFight(fixture, win(fixture, r.state), FX.rail)).enc.piles.hand).toHaveLength(7);
  });

});

// ---- a Bailiff on her side --------------------------------------------------------------------------------------------------

describe("a Bailiff whose debt is paid fights on her side", () => {
  /** She holds the gods' gifts, each one's debt let go in an earlier fight. */
  const paid =
    (...gods: readonly Kind[]) =>
    (r: DebtRun): DebtRun => ({ ...owing(...gods)(r), owed: [], letGo: gods.map((_, i) => i + 1) });
  const DECK = ["three_sixty", "kickflip", "ollie", "ollie", "ollie", "three_sixty", "kickflip", "ollie", "ollie", "ollie"];
  const per = debtTuning(fixture).yours.per[0]!;
  const helps = (r: { readonly events: readonly unknown[] }) => debtSaid(r, "helps");
  /** What each of his hits was for. */
  const dealt = (r: { readonly events: readonly unknown[] }) => yoursDealt(events(r));

  it("comes over in the landing that pays him, and hits after that very landing", () => {
    const s = fightOf(fixture, FX.carry, ["nine_hundred", "ollie", "ollie", "ollie", "ollie"], { debt: owing("spin") });
    const r = playAndLand(fixture, s, ["nine_hundred"]);
    expect(debtSaid(r, "turned").map((e) => e.n)).toEqual([1]);
    expect(helps(r).map((e) => e.n)).toEqual([1]);
    expect(bailiffsYours(read(fixture, r.state))).toEqual([{ debt: 1, god: "spin" }]);
  });

  it("hits after each landing, harder for every trick of his god's kind landed in the fight, and starts from none in the next", () => {
    const s = plantHand(quiet, fightOf(quiet, FX.boss, DECK, { debt: paid("flip") }), ["kickflip"], 9);
    const first = playAndLand(quiet, s, ["kickflip"]);
    const flips = debtIn(quiet, first.state).landed.flip;
    expect(flips).toBeGreaterThan(0);
    expect(dealt(first)).toEqual([per * flips]);
    const second = playAndLand(quiet, first.state, ["kickflip"]);
    expect(dealt(second)).toEqual([per * flips * 2]);
    expect(debtIn(quiet, nextFight(quiet, second.state, FX.rail)).landed).toEqual({ spin: 0, grind: 0, hands: 0, flip: 0 });
  });

  it("does nothing for a landing with none of his god's tricks in the fight, nor while she rides", () => {
    const s = plantHand(quiet, fightOf(quiet, FX.boss, DECK, { debt: paid("hands") }), ["kickflip"], 9);
    expect(helps(playAndLand(quiet, s, ["kickflip"]))).toEqual([]);
    expect(helps(endTurn(quiet, s, "ride"))).toEqual([]);
  });

  it("hits nobody who came in as her landing cleared the room, and hits one who got back up from it; the Land button says which", () => {
    const at = (key: string): GameState => {
      const s = structuredClone(fightOf(game, fight(key) as string, DECK, { debt: paid("flip"), difficulty: "hard", act: 2 }));
      debtIn(game, s).landed.flip = 2;
      const line = lineIn(game, s);
      line.cards = [{ uid: 1, key: "ollie", tier: 0, points: 90_000, plain: false, put: emptyBar() }];
      line.trickPoints = 90_000;
      return s;
    };
    const hits = debtTuning(game).yours.per[1]! * 2;
    for (const [key, dealt] of [["a2-boss", []], ["a2-hunt", [hits]]] as const) {
      const s = at(key);
      const foe = read(game, s).enc.enemies[0]!.uid as number;
      const says = landPrice(read(game, s), lineIn(game, s), foe).words;
      const r = endTurn(game, s, `land:${foe}`);
      expect([key, yoursDealt(events(r))]).toEqual([key, dealt]);
      expect([key, says.includes(`Bailiff hits for ${hits} more.`)]).toEqual([key, dealt.length > 0]);
      expect([key, read(game, r.state).enc.enemies.map((e) => e.maxHp - e.hp)[0]]).toEqual([key, dealt.length > 0 ? Math.floor(read(game, s).enc.enemies[0]!.maxHp / 2) + hits : 0]);
    }
  });

  // A fresh player who took every gift, 2026-12-23: their own Bailiffs finished Old No and Suet, who got back up for it.
  it("finishes for good one who gets back up, when her landing had three kinds; with two he gets up", () => {
    for (const [bar, up] of [[{ spin: 0, grind: 1, hands: 1, flip: 1 }, false], [{ spin: 0, grind: 1, hands: 0, flip: 1 }, true]] as const) {
      const s = structuredClone(fightOf(game, fight("a2-hunt") as string, DECK, { debt: paid("flip"), difficulty: "hard", act: 2 }));
      debtIn(game, s).landed.flip = 9;
      const foe = read(game, s).enc.enemies[0]!;
      const line = lineIn(game, s);
      line.cards = [{ uid: 1, key: "ollie", tier: 0, points: 20, plain: false, put: emptyBar() }];
      line.trickPoints = 20;
      line.bar = { ...bar };
      foe.hp = landPrice(read(game, s), line, foe.uid as number).landing.deals + 3;
      const r = endTurn(game, s, `land:${foe.uid as number}`);
      expect(yoursDealt(events(r)).length).toBe(1);
      // Alone in his room: the fight is won, or he is up again in it.
      expect(r.state.screen.screen).toBe(up ? "encounter" : "reward");
    }
  });

  it("while his debt is owed he hits nobody for her", () => {
    const s = fightOf(quiet, FX.carry, DECK, { debt: owing("flip") });
    expect(helps(playAndLand(quiet, s, ["kickflip"]))).toEqual([]);
  });
});

// ---- 7.1: two debts at The Stair --------------------------------------------------------------------------------------------

describe("7.1: two debts at The Stair", () => {
  it("promise 44: a Hat Trick with a flip lets the Kick's go; the Carver's walks in as that turn ends; a 720 lets his go too, and both are hers for good", () => {
    const deck = ["kickflip", "three_sixty", "hang_on", "brace", "ollie", "frontside_180", "five_forty", "boardslide", "ollie", "brace"];
    // Act 1, 52 of 70 health, owing the Kick's (taken first) and the Carver's.
    const s0 = fightOf(fixture, FX.stair, deck, { act: 1, hp: 52, debt: owing("flip", "spin") });
    expect(bailiffsOn(fixture, s0).map((e) => [e.enemy, e.hp, hitOf(fixture, e)])).toEqual([[FOE.bailiff.flip, T.hp[0], T.hit[0]]]);

    // Turn 1: the 360, Hang On and the Kickflip, landed on Sister A.
    const t1 = playAndLand(fixture, s0, ["three_sixty", "hang_on", "kickflip"], 0, 3);
    expect(debtSaid(t1, "letGo").map((e) => e.n)).toEqual([1]);
    const d1 = debtIn(fixture, t1.state);
    expect(d1.owed.map((d) => d.god)).toEqual(["spin"]);
    expect(d1.seen).toEqual(["hatTrick"]);
    expect(bailiffsOn(fixture, t1.state).map((e) => e.enemy)).toEqual([FOE.bailiff.spin]);

    // Turn 2: the Frontside 180, the 540 and the Boardslide.
    const t2 = playAndLand(fixture, t1.state, ["frontside_180", "five_forty", "boardslide"], 0, 3);
    expect(debtSaid(t2, "letGo").map((e) => e.n)).toEqual([2]);
    const won = t2.state.screen.screen === "encounter" ? win(fixture, t2.state) : t2.state;
    expect((won.run.mech?.[DEBT] as unknown as DebtRun).owed).toEqual([]);
    expect(bailiffsYours(read(fixture, nextFight(fixture, won, FX.rail))).map((b) => b.god)).toEqual(["flip", "spin"]);
    expect(won.run.maxHp).toBe(s0.run.maxHp);
  });
});
