// The session arm's Bailiffs (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 2.8, 3, 7.1; promises 23,
// 25, 26, 28, 43 to 45): in every fight until his debt goes, his size and his doubling hit, his god's coin, the feat that
// lets his debt go while he stands, and 7.1's two debts at The Stair. The fights are the fixture's
// (test/helpers/fixture.ts), each started through the engine with both modules.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyState, Game, GameEvent, GameState, LogEntry, Mechanic, TurnEnd } from "../../../packages/core/src/index.ts";
import { caseId, defeatEnemies, endTurnThroughEnemyTurn, finishEncounter } from "../../../packages/core/src/index.ts";
import { DUES, bailiffSize, faceHit } from "../mechanics/debt/bailiff.ts";
import { debt } from "../mechanics/debt/index.ts";
import { OWNER_LINE } from "../mechanics/debt/observe.ts";
import { DEBT_TUNING, debtTuning } from "../mechanics/debt/tuning.ts";
import type { BlessingId, DebtRun, DebtState, Kind } from "../mechanics/types.ts";
import { DEBT, KINDS } from "../mechanics/types.ts";
import { debtIn, endTurn, fightOf, flat, lineIn, nextFight, play, read } from "./helpers/fight.ts";
import { FOE, FX, NO_ADDS, failsAsExample, fixture as packFixture, foesOn, handUid, plantHand, withContent, withTuning } from "./helpers/fixture.ts";

// Each line here is sized to leave a foe standing with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7,
// LN665): with them the landing that pays the debt fells the fight's foes, and the fight ends before the Bailiff is read.
const fixture = withTuning(NO_ADDS, packFixture);

// ---- the debts, the board and the turns ------------------------------------------------------------------------------------

/** A blessing of each god that changes nothing these examples read: the debt is what is tested. */
const QUIET: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "callus", hands: "loophole", flip: "afterglow" };

/** The debt's run state owing one debt to each of these gods, oldest first, each with its blessing asleep. */
const owing =
  (...gods: readonly Kind[]) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: QUIET[god], god, act: 1, debt: i + 1, awake: false })),
    owed: gods.map((god, i) => ({ id: i + 1, god, blessing: QUIET[god], act: 1, from: "stash" as const })),
    nextId: gods.length + 1,
  });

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
const quiet: Game = withTuning({ closing: { first: 0, times: 2 } }, fixture);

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

  it("promise 44: a Bailiff comes in before the first intents and hits in their first turn", () => {
    const s = onlyBailiffs(quiet, fightOf(quiet, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") }));
    const b = bailiffOf(quiet, s, "grind")!;
    expect(b.justIn).toBe(false);
    expect(b.intent).not.toBeNull();
    const after = theirTurn(quiet, s, "ride");
    expect(after.run.hp).toBe(s.run.hp - 4);
  });

  it("promise 44: landing the feat led by his god's kind while he stands lets the debt go: he leaves and the blessing wakes", () => {
    // Owing the Carver: four spins are his Ultimate, landed on the trooper.
    const s = fightOf(fixture, FX.rail, ["nine_hundred", "ollie", "ollie", "ollie", "ollie"], { debt: owing("spin") });
    const r = playAndLand(fixture, s, ["nine_hundred"]);
    const d = debtIn(fixture, r.state);
    expect(d.owed).toEqual([]);
    expect(d.letGo).toEqual([1]);
    expect(d.blessings[0]).toMatchObject({ id: "frenzy", awake: true });
    expect(bailiffOf(fixture, r.state, "spin")).toBeUndefined();
    expect(events(r).some((e) => e.e === "defeated" && e.how === "fled")).toBe(true);
  });

  it("promise 44: a feat of another god's kind lets his debt go nowhere (the session arm)", () => {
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
  it("promise 45: his first hit is 35% larger for each blessing she held when she took his debt", () => {
    const s = onlyBailiffs(fixture, fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind", "hands", "flip") }));
    // Synthesis 3: a first hit of 4 in Act 1; 4 × 1.35 and 4 × 1.7 for the second and third.
    expect(bailiffsOn(fixture, s).map((e) => hitOf(fixture, e))).toEqual([4, 5, 7]);
    expect(bailiffsOn(fixture, s).map((e) => e.hp)).toEqual([30, 30, 30]);
  });

  it("promise 45: he is sized by the act of the fight, and the Last Park is Act 4", () => {
    const at = (act: 1 | 2 | 3) => bailiffsOn(fixture, fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act, debt: owing("grind") }))[0]!;
    expect([1, 2, 3].map((a) => at(a as 1 | 2 | 3).hp)).toEqual(debtTuning(fixture).bailiff.hp.slice(0, 3));
    expect([1, 2, 3].map((a) => hitOf(fixture, at(a as 1 | 2 | 3)))).toEqual(debtTuning(fixture).bailiff.hit.slice(0, 3));
    const park = fightOf(fixture, FX.park, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 4, debt: owing("grind") });
    expect(bailiffOf(fixture, park, "grind")!.hp).toBe(debtTuning(fixture).bailiff.hp[3]);
  });

  it("promise 45: his hit doubles each turn he stands", () => {
    let s = onlyBailiffs(fixture, fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind") }));
    s = structuredClone(s);
    read(fixture, s).enc.player.block = 999;
    const seen: number[] = [];
    for (let turn = 0; turn < 4; turn++) {
      seen.push(hitOf(fixture, bailiffOf(fixture, s, "grind")!));
      s = endTurn(fixture, s, "ride").state;
      read(fixture, s).enc.player.block = 999;
    }
    expect(seen).toEqual([4, 8, 16, 32]);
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

  it("a god's Bailiff the room places is the act's: its health and its first hit, doubling each turn he stands", () => {
    const room = withContent((c) => {
      const id = caseId(FX.rail);
      return { ...c, cases: { ...c.cases, [id]: { ...c.cases[id]!, enemies: [{ enemy: FOE.bailiff.grind, cast: null, ownStep: null }, { enemy: FOE.plain, cast: null, ownStep: null }] } } };
    }, quiet);
    let s = fightOf(room, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("flip") });
    expect(debtIn(room, s).standing.map((b) => b.god)).toEqual(["flip"]);
    expect(read(room, s).enc.enemies[0]!.maxHp).toBe(debtTuning(room).bailiff.hp[0]);
    const hits: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      hits.push(hitOf(room, read(room, s).enc.enemies[0]!));
      s = structuredClone(s);
      read(room, s).enc.player.block = 999;
      s = endTurn(room, s, "ride").state;
    }
    expect(hits).toEqual([4, 8, 16]);
  });

  it("promise 45: bailiffSize counts only the blessings taken before his debt", () => {
    const s = fightOf(fixture, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing("grind", "spin") });
    const es = read(fixture, s);
    const [first, second] = debtIn(fixture, s).owed;
    expect(bailiffSize(fixture, es.run, first!).hit).toBe(4);
    // The Carver's: 4 × 1.35 × 1.5, the cut she was given (2.8).
    expect(bailiffSize(fixture, es.run, second!).hit).toBe(8);
  });
});

// ---- promise 26: his god's coin ---------------------------------------------------------------------------------------------

describe("a Bailiff collects in his god's coin (promise 26)", () => {
  const fightFor = (god: Kind, block: number, grip = 0): GameState => {
    const s = onlyBailiffs(quiet, fightOf(quiet, FX.rail, ["ollie", "ollie", "ollie", "ollie", "ollie"], { debt: owing(god) }));
    const c = structuredClone(s);
    read(quiet, c).enc.player.block = block;
    lineIn(quiet, c).grip = grip;
    return c;
  };

  it("promise 26: the Carver's hits half again as hard", () => {
    const s = fightFor("spin", 0);
    expect(hitOf(quiet, bailiffOf(quiet, s, "spin")!)).toBe(6);
    expect(theirTurn(quiet, s).run.hp).toBe(s.run.hp - 6);
  });

  it("promise 26: a hit of the Scab's first rots half her Block", () => {
    const s = fightFor("grind", 10);
    const after = theirTurn(quiet, s);
    // 10 Block rots to 5, and his hit of 4 leaves 1: without the rot it would leave 6.
    expect(read(quiet, after).enc.player.block).toBe(1);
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
  expect(debtIn(g, later).blessings.map((b) => b.id)).toEqual(["callus"]);
  const won = win(g, later);
  expect((won.run.mech?.[DEBT] as unknown as DebtRun).blessings.map((b) => b.id)).toEqual(["callus"]);
  expect(debtIn(g, nextFight(g, won, FX.carry)).blessings.map((b) => b.id)).toEqual(["callus"]);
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
      expect(debtIn(fixture, s).standing.map((b) => b.god)).toEqual(["spin", "grind", "hands", "flip"]);
      expect(bailiffsOn(fixture, s)).toHaveLength(4);
    }
  });

  it("promise 28: at the Last Park the rails' Bailiffs sit on the rails beside hers, and under `own` only hers come", () => {
    const rails = (g: Game) => read(g, fightOf(g, FX.park, ["ollie", "ollie", "ollie", "ollie", "ollie"], { act: 4, debt: owing("grind") })).enc.enemies.filter((e) => e.enemy === FOE.rails);
    expect(rails(fixture).map((e) => e.hp)).toEqual([20, 20]);
    expect(rails(fixture).map((e) => hitOf(fixture, e))).toEqual([3, 3]);
    expect(rails(withTuning({}, fixture, { park: { ...DEBT_TUNING.park, bailiffs: "own" } }))).toEqual([]);
  });
});

// ---- promises 23 and 43: the owner's line, and a blessing asleep until paid ----------------------------------------------

describe("the owner's line and the blessing that wakes (promises 23, 43)", () => {
  it("promise 23: each debt a feat lets go is said with the owner's line, once: a double lets two go and says it twice", () => {
    // Owing the Carver and the Scab: a 900 and a Smith put five spins and a grind; Hang On adds Hands. The Ultimate of
    // spin is the Carver's; spin, grind and Hands are a Hat Trick with the Scab's grind in it.
    const s = fightOf(fixture, FX.rail, ["nine_hundred", "smith", "hang_on", "ollie", "ollie"], { debt: owing("spin", "grind") });
    const r = playAndLand(fixture, s, ["nine_hundred", "smith", "hang_on"]);
    const said = debtSaid(r, "letGo");
    expect(said.map((e) => e.n).sort()).toEqual([1, 2]);
    for (const e of said) expect((e.told ?? "").split(OWNER_LINE).length - 1).toBe(1);
    expect(events(r).filter((e) => e.e === "mech" && (e.told ?? "").includes(OWNER_LINE))).toHaveLength(2);
  });

  it("promise 43: More is asleep while its debt is owed, and wakes for good once a flip feat lets it go", () => {
    const deck = ["kickflip", "pop_shove_it", "double_flip", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie", "ollie"];
    const more = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "more", god: "flip", act: 1, debt: 1, awake: false }], owed: [{ id: 1, god: "flip", blessing: "more", act: 1, from: "stash" }], nextId: 2 });
    const s = fightOf(fixture, FX.carry, deck, { debt: more });
    expect(read(fixture, s).enc.piles.hand).toHaveLength(5);
    // Four flips: a Kickflip, a Pop Shove-It and a Double Flip, the Kick's Ultimate.
    const r = playAndLand(fixture, s, ["kickflip", "pop_shove_it", "double_flip"]);
    expect(debtIn(fixture, r.state).blessings[0]).toMatchObject({ id: "more", awake: true });
    expect(read(fixture, r.state).enc.piles.hand).toHaveLength(7);
    const next = nextFight(fixture, win(fixture, r.state), FX.rail);
    expect(read(fixture, next).enc.piles.hand).toHaveLength(7);
    expect(debtIn(fixture, next).blessings[0]!.awake).toBe(true);
  });
});

// ---- 7.1: two debts at The Stair --------------------------------------------------------------------------------------------

describe("7.1: two debts at The Stair (the session arm)", () => {
  it("promise 44: a Hat Trick with a flip lets the Kick's go; the gods have seen it; a 720 lets the Carver's go and wins on turn 2 with no cut", () => {
    const deck = ["kickflip", "three_sixty", "hang_on", "brace", "ollie", "frontside_180", "five_forty", "boardslide", "ollie", "brace"];
    // Act 1, 52 of 70 health, owing the Kick's (taken first) and the Carver's.
    const s0 = fightOf(fixture, FX.stair, deck, { act: 1, hp: 52, debt: owing("flip", "spin") });
    expect(bailiffsOn(fixture, s0).map((e) => [e.enemy, e.hp, hitOf(fixture, e)])).toEqual([
      [FOE.bailiff.flip, 30, 4],
      [FOE.bailiff.spin, 30, 8],
    ]);

    // Turn 1: the 360, Hang On and the Kickflip, landed on Sister A.
    const t1 = playAndLand(fixture, s0, ["three_sixty", "hang_on", "kickflip"], 0, 3);
    expect(debtSaid(t1, "letGo").map((e) => e.n)).toEqual([1]);
    const d1 = debtIn(fixture, t1.state);
    expect(d1.owed.map((d) => d.god)).toEqual(["spin"]);
    expect(d1.seen).toEqual(["hatTrick"]);
    expect(d1.blessings.map((b) => [b.god, b.awake])).toEqual([
      ["flip", true],
      ["spin", false],
    ]);
    // The 25 fells Sister A and 1 carries into Sister B; the Kick's Bailiff has left. Their turn: the Carver's 8.
    const foes1 = read(fixture, t1.state).enc.enemies;
    expect(foes1.map((e) => e.enemy)).toEqual([FOE.door, FOE.bailiff.spin]);
    expect(foes1[0]!.hp).toBe(23);
    expect(t1.state.run.hp).toBe(44);
    expect(hitOf(fixture, bailiffOf(fixture, t1.state, "spin")!)).toBe(16);

    // Turn 2: the Frontside 180, the 540 and the Boardslide, landed on Sister B.
    const t2 = playAndLand(fixture, t1.state, ["frontside_180", "five_forty", "boardslide"], 0, 3);
    expect(debtSaid(t2, "letGo").map((e) => e.n)).toEqual([2]);
    expect(t2.state.screen.screen).not.toBe("encounter");
    const r = t2.state.run.mech?.[DEBT] as unknown as DebtRun;
    expect(r.owed).toEqual([]);
    expect(r.blessings.every((b) => b.awake)).toBe(true);
    expect(t2.state.run.maxHp).toBe(70);
  });
});
