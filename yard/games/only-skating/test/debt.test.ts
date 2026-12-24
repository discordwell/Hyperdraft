// The debt in a fight (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 2.8, 3, 9.2; promises 27, 43):
// the debt writes none of the line's state, the chassis blessings, the Oathless's Sign Here, the debt's check and its
// carried line. The Bailiffs are test/bailiff.test.ts's, the run's side test/debt-run.test.ts's. The fights are the fixture's
// (test/helpers/fixture.ts), each started through the engine with both modules.
//
// Carried from round 1's file, on the new rules: the L62 plant in each member (promise 18 then, 27 now), Sign Here held
// for the fight only, the check's faults, LN344's energy through core's `afterDraw`. Dropped with their rules: the 720
// as the one let-off, a bail telling a Bailiff, the boss's queue, the held room (`cleared`), the gifts and Winded.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { defeatEnemies, endTurnThroughEnemyTurn, faceOf, finishEncounter, mechCardOp, mechComing, mechEnemyOp, mechKeptBlock, playCost, observe, runCleared } from "../../../packages/core/src/index.ts";
import { game as shipped } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import { DUES } from "../mechanics/debt/bailiff.ts";
import { SIGN_HERE, SIGN_HERE_DEF, debtCheck } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtCarried } from "../mechanics/debt/run.ts";
import { lineOf } from "../mechanics/state.ts";
import type { BlessingId, DebtRun, DebtState, Kind, LineView } from "../mechanics/types.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { DEBT, DEBT_EV, LINE_EV } from "../mechanics/types.ts";
import { act, debtIn, endTurn, fightOf, inHand, mechEvents, play, read } from "./helpers/fight.ts";
import { FIXTURE_STATUSES, FOE, FX, fixture, plantHand, withContent, withTuning } from "./helpers/fixture.ts";

// ---- the game, the deck and the debts ------------------------------------------------------------------------------------

const DECK = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless", "ollie", "ollie"];

/** Each blessing's god (types.ts `BLESSINGS`; synthesis 3). */
const GOD: Readonly<Partial<Record<BlessingId, Kind>>> = { frenzy: "spin", callus: "grind", overgrowth: "grind", regrowth: "grind", more: "flip", afterglow: "flip", loophole: "hands", upTheSleeve: "hands" };

/** Blessings held, each one's debt let go before this fight. */
const paid =
  (...ids: readonly BlessingId[]) =>
  (r: DebtRun): DebtRun => ({ ...r, blessings: ids.map((id, i) => ({ id, god: GOD[id]!, act: 1, debt: i + 1 })), letGo: ids.map((_, i) => i + 1), nextId: ids.length + 1 });

/** Blessings held, each one's debt still owed. */
const owed =
  (...ids: readonly BlessingId[]) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: ids.map((id, i) => ({ id, god: GOD[id]!, act: 1, debt: i + 1 })),
    owed: ids.map((id, i) => ({ id: i + 1, god: GOD[id]!, blessing: id, act: 1, from: "stash" as const })),
    nextId: ids.length + 1,
  });

/** The fixture with no closing-in hit, so a turn she does not land shows the foes' hits alone. */
const quiet: Game = withTuning({ closing: { ...LINE_TUNING.closing, first: 0 } });

/** The game with the debt's members changed (a planted copy); its own getters stay lazy. */
function withDebt(change: Partial<Mechanic<DebtState, DebtRun>>, g: Game = fixture): Game {
  const risk = Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(debt), ...Object.getOwnPropertyDescriptors(change) }) as Mechanic;
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } };
}
const withHooks = (hooks: Partial<(typeof debt)["hooks"]>, g: Game = fixture): Game => withDebt({ hooks: { ...debt.hooks, ...hooks } }, g);

/** The fixture with Sign Here among its cards, as the pack states it. */
const signing: Game = withContent((c) => ({ ...c, cards: { ...c.cards, [SIGN_HERE]: SIGN_HERE_DEF } }));

/** A copy of the state changed by a call on its fight. */
function edit(g: Game, s: GameState, change: (es: EncSim) => void): GameState {
  const c = structuredClone(s);
  change(read(g, c));
  return c;
}

// ---- promise 27: the debt writes none of the line's state ----------------------------------------------------------------

/** A write of the line's Grip, as a debt member would make it if it wrote the line (the break of promise 27). */
const writeGrip = (es: EncSim): void => void (lineOf(es)!.grip += 1);

const owesTheScab = (g: Game) => fightOf(g, FX.rail, DECK, { debt: owed("callus") });

/** Each member of the debt this unit builds, the engine's own path that runs it, and that member with the write planted. */
const PLANTS: readonly { readonly member: string; readonly plant: Partial<Mechanic<DebtState, DebtRun>>; readonly run: (g: Game) => unknown }[] = [
  { member: "init", plant: { init: (es) => (writeGrip(es), debt.init!(es, null)) }, run: owesTheScab },
  { member: "hooks.turnStart", plant: { hooks: { ...debt.hooks, turnStart: (es, s) => (writeGrip(es), debt.hooks.turnStart!(es, s)) } }, run: owesTheScab },
  { member: "hooks.afterDraw", plant: { hooks: { ...debt.hooks, afterDraw: (es, s) => (writeGrip(es), debt.hooks.afterDraw!(es, s)) } }, run: owesTheScab },
  { member: "hooks.turnEnd", plant: { hooks: { ...debt.hooks, turnEnd: (es, s, end) => (writeGrip(es), debt.hooks.turnEnd!(es, s, end)) } }, run: (g) => endTurn(g, owesTheScab(g), "ride") },
  { member: "draw", plant: { draw: (es, s, n) => (writeGrip(es), debt.draw!(es, s, n)) }, run: owesTheScab },
  { member: "beforeBlock", plant: { beforeBlock: (es, s, hit) => (writeGrip(es), debt.beforeBlock!(es, s, hit)) }, run: (g) => edit(g, owesTheScab(g), (es) => endTurnThroughEnemyTurn(es, "ride")) },
  { member: "keepsBlock", plant: { keepsBlock: (es, s) => (writeGrip(es), debt.keepsBlock!(es, s)) }, run: (g) => edit(g, owesTheScab(g), (es) => mechKeptBlock(es)) },
  { member: "coming", plant: { coming: (es, s) => (writeGrip(es), debt.coming!(es, s)) }, run: (g) => edit(g, owesTheScab(g), (es) => mechComing(es)) },
  { member: "enemyOp", plant: { enemyOp: { ...debt.enemyOp!, apply: (es, s, ev, n, by) => (writeGrip(es), debt.enemyOp!.apply(es, s, ev, n, by)) } }, run: (g) => edit(g, owesTheScab(g), (es) => mechEnemyOp(es, { id: DEBT, ev: "sign" }, 1, null)) },
  {
    member: "cardOp",
    plant: { cardOp: { ...debt.cardOp!, apply: (es, s, ev, n, at) => (writeGrip(es), debt.cardOp!.apply(es, s, ev, n, at)) } },
    run: (g) => edit(g, owesTheScab(g), (es) => mechCardOp(es, { id: DEBT, ev: "call" }, 1, { card: es.enc.piles.hand[0]!.uid as CardUid, target: null })),
  },
  {
    member: "run.close",
    plant: { run: { ...debt.run!, close: (es, s, r) => (writeGrip(es), debt.run!.close(es, s, r)) } },
    run: (g) =>
      edit(g, owesTheScab(g), (es) => {
        defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "killed");
        finishEncounter(es);
      }),
  },
];

describe("the debt writes none of the line's state (promise 27, L62)", () => {
  for (const p of PLANTS) {
    it(`promise 27: the engine runs ${p.member} without a write of the line`, () => {
      expect(() => p.run(signing)).not.toThrow();
    });
    it(`break: the debt writing the line's Grip in ${p.member}, caught by the engine's L62 guard (promise 27)`, () => {
      expect(() => p.run(withDebt(p.plant, signing))).toThrow(/^L62: the risk module debt wrote the defining module line's state/);
    });
  }

  it("break: a cleared room's say that writes the line's Grip, caught by the engine's L62 guard (promise 27)", () => {
    const g = withDebt({ cleared: { most: 3, say: (es) => writeGrip(es) } });
    const run = (game: Game) =>
      edit(game, owesTheScab(game), (es) => {
        es.enc.enemies.length = 0;
        runCleared(es);
      });
    expect(() => run(fixture)).not.toThrow();
    expect(() => run(g)).toThrow(/^L62: the risk module debt wrote the defining module line's state in cleared/);
  });

  it("promise 27: a debt's Bailiff coming in, doubling and leaving changes nothing of the line", () => {
    const seen: { readonly before: string; readonly after: string }[] = [];
    const watch =
      <A extends unknown[]>(f: (es: EncSim, ...a: A) => void) =>
      (es: EncSim, ...a: A) => {
        const before = JSON.stringify(lineOf(es));
        f(es, ...a);
        seen.push({ before, after: JSON.stringify(lineOf(es)) });
      };
    const g = withHooks({ turnStart: watch(debt.hooks.turnStart!), turnEnd: watch(debt.hooks.turnEnd!) }, quiet);
    let s = fightOf(g, FX.carry, DECK, { debt: owed("callus", "more") });
    for (let turn = 0; turn < 3; turn++) s = endTurn(g, s, "ride").state;
    expect(seen.length).toBeGreaterThanOrEqual(6);
    for (const x of seen) expect(x.after).toBe(x.before);
  });
});

// ---- the chassis blessings (promise 43; LN344) ----------------------------------------------------------------------------

describe("the blessings the debt acts on (promise 43)", () => {
  it("promise 43: Frenzy is 1 more energy every turn, after the turn's energy is set (LN344: core's afterDraw), owed for or paid", () => {
    expect(read(fixture, fightOf(fixture, FX.rail, DECK)).enc.player.energy).toBe(3);
    expect(read(fixture, fightOf(fixture, FX.rail, DECK, { debt: paid("frenzy") })).enc.player.energy).toBe(4);
    expect(read(fixture, fightOf(fixture, FX.rail, DECK, { debt: owed("frenzy") })).enc.player.energy).toBe(4);
    const later = endTurn(quiet, fightOf(quiet, FX.rail, DECK, { debt: paid("frenzy") }), "ride").state;
    expect(read(quiet, later).enc.player.energy).toBe(4);
  });

  it("promise 43: Callus starts every turn with 5 Block", () => {
    const s = fightOf(quiet, FX.rail, DECK, { debt: paid("callus") });
    expect(read(quiet, s).enc.player.block).toBe(5);
    // The trooper's 6 takes it; her next turn starts with 5 again.
    expect(read(quiet, endTurn(quiet, s, "ride").state).enc.player.block).toBe(5);
  });

  it("a card in play answers a blessing's Block: Everything Is a Ledge puts a grind on the bar as Callus gives it, and the fight goes on", () => {
    let s = plantHand(shipped, fightOf(shipped, "a1_first_boots", [...DECK, "everything_is_a_ledge"], { debt: paid("callus") }), ["everything_is_a_ledge"]);
    s = play(shipped, s, inHand(shipped, s, "everything_is_a_ledge")[0]!).state;
    const next = endTurn(shipped, s, "ride");
    expect(read(shipped, next.state).enc.player.block).toBe(5);
    expect(mechEvents(next.events).map((e) => e.ev)).toContain("fired");
  });

  // `players`, 2026-12-22: the screen stopped as it worked out what riding on costs ("L62: the risk module debt wrote the
  // defining module line's state in turnStart"): a blessing's Block, as her turn starts, raised a card in the line by it.
  it("whatever waits in the line, or is held, may answer a blessing's Block as her turn starts: no card and no part stops the game or its page", () => {
    const cards = Object.values(shipped.content.cards).filter((c) => c.rarity !== "starter").map((c) => c.id as string);
    const held = Object.keys(shipped.content.relics);
    const stops: string[] = [];
    const rides = (what: string, deck: readonly string[], parts: readonly string[]): void => {
      try {
        let s = fightOf(shipped, "a1_first_boots", deck, { debt: paid("callus"), parts });
        s = edit(shipped, plantHand(shipped, s, [...deck.slice(-1), "ollie"]), (es) => (es.enc.player.energy = 9));
        for (const c of [...deck.slice(-1), "ollie"]) {
          const uid = inHand(shipped, s, c)[0];
          const can = observe(shipped, s).legal.find((l) => l.action.t === "play" && l.action.card === uid);
          if (can !== undefined) s = act(shipped, s, can.key).state;
        }
        // Some ask her something first, or land by themselves: nothing to ride on with.
        if (observe(shipped, s).legal.some((l) => l.key === "endTurn:ride")) observe(shipped, endTurn(shipped, s, "ride").state);
      } catch (e) {
        stops.push(`${what}: ${String(e).slice(0, 160)}`);
      }
    };
    for (const c of cards) rides(c, [...DECK, c], []);
    for (const p of held) rides(p, [...DECK, "ollie"], [p]);
    expect(stops).toEqual([]);
  });

  it("promise 43: Overgrowth starts a fight with 8 Block and keeps her Block between turns; without it, neither", () => {
    const s = fightOf(quiet, FX.rail, DECK, { debt: paid("overgrowth") });
    expect(read(quiet, s).enc.player.block).toBe(8);
    // The trooper's 6 leaves 2, and the 2 stays through her next turn's start.
    expect(read(quiet, endTurn(quiet, s, "ride").state).enc.player.block).toBe(2);
    const off = fightOf(quiet, FX.rail, DECK);
    expect(read(quiet, off).enc.player.block).toBe(0);
    // Without it, 20 Block less the trooper's 6 is gone at her next turn's start.
    const planted = edit(quiet, off, (es) => (es.enc.player.block = 20));
    expect(read(quiet, endTurn(quiet, planted, "ride").state).enc.player.block).toBe(0);
  });

  it("promise 43: More draws 2 more cards every turn", () => {
    expect(read(fixture, fightOf(fixture, FX.rail, DECK, { debt: paid("more") })).enc.piles.hand).toHaveLength(7);
    expect(read(fixture, fightOf(fixture, FX.rail, DECK)).enc.piles.hand).toHaveLength(5);
  });

  it("promise 43: Up the Sleeve makes the first card she plays each turn cost 1 less, in the hand and in the play", () => {
    // T4 r4 integrator: core had no cost hook (ask T4-cost-less), so the blessing did nothing; core's Mechanic.costLess now.
    const costs = (s: GameState): number[] => {
      const es = read(quiet, s);
      return es.enc.piles.hand.map((h) => playCost(es, h.uid, faceOf(quiet, es.run, h.uid)!));
    };
    const printed = (s: GameState): number[] => {
      const es = read(quiet, s);
      return es.enc.piles.hand.map((h) => faceOf(quiet, es.run, h.uid)!.cost);
    };
    const on = fightOf(quiet, FX.rail, DECK, { debt: paid("upTheSleeve") });
    const off = fightOf(quiet, FX.rail, DECK);
    expect(costs(off)).toEqual(printed(off));
    expect(costs(on)).toEqual(printed(on).map((c) => Math.max(0, c - 1)));
    // Play the dearest card: it costs one less; then every card costs what it says, until her next turn.
    const es = read(quiet, on);
    const dear = [...es.enc.piles.hand].sort((a, b) => faceOf(quiet, es.run, b.uid)!.cost - faceOf(quiet, es.run, a.uid)!.cost)[0]!;
    const cost = faceOf(quiet, es.run, dear.uid)!.cost;
    expect(cost).toBeGreaterThan(0);
    const after = play(quiet, on, dear.uid as number).state;
    expect(read(quiet, after).enc.player.energy).toBe(es.enc.player.energy - (cost - 1));
    expect(costs(after)).toEqual(printed(after));
    const next = endTurn(quiet, after, "ride").state;
    expect(costs(next)).toEqual(printed(next).map((c) => Math.max(0, c - 1)));
    // Regression (2026-12-23, a fresh player): every card showed one less until the first was played, and then all went up.
    // What there is to read is each card's price without it, and that there is one off the first; the page has it on the others while one is up (client/would.ts `costWith`).
    const once = (s: GameState) => (observe(quiet, s).screen as unknown as { mech: { line: LineView } }).mech.line.once;
    const full = (s: GameState) => read(quiet, s).enc.piles.hand.map((h, i) => once(s).full[String(h.uid)] ?? costs(s)[i]);
    expect([once(on).first, full(on)]).toEqual([1, printed(on)]);
    expect([once(after).first, full(after)]).toEqual([0, printed(after)]);
  });

  // Regression (2026-12-23, a test player's F14): on a fight's first turn under Razor Tail as well, a card that costs 0
  // showed 1 until one had been played.
  it("Up the Sleeve with Razor Tail: a card's price without the first one's is what it costs once that is played", () => {
    const on = plantHand(quiet, fightOf(quiet, FX.rail, [...DECK, "kickflip", "kickflip"], { debt: paid("upTheSleeve"), parts: ["razor_tail"] }), ["kickflip", "kickflip"]);
    const line = (s: GameState) => (observe(quiet, s).screen as unknown as { mech: { line: LineView } }).mech.line;
    const [one, two] = read(quiet, on).enc.piles.hand.map((h) => h.uid as number) as [number, number];
    const after = play(quiet, on, one).state;
    const cost = playCost(read(quiet, after), two as never, faceOf(quiet, read(quiet, after).run, two as never)!);
    expect(line(on).once.full[String(two)] ?? 0).toBe(cost);
  });

  it("promise 43: Up the Sleeve never makes a card cost less than nothing: a free first card costs 0 and gives no energy", () => {
    // T4 r4 verifier, finding 7: removing core playCost's floor passed every test, and a free first card under Up the
    // Sleeve would then give her an energy.
    const s = plantHand(quiet, fightOf(quiet, FX.rail, [...DECK, "frontside_180"], { debt: paid("upTheSleeve") }), ["frontside_180", "ollie"], 3);
    const es = read(quiet, s);
    const free = es.enc.piles.hand.find((h) => faceOf(quiet, es.run, h.uid)!.cost === 0)!;
    expect(playCost(es, free.uid, faceOf(quiet, es.run, free.uid)!)).toBe(0);
    const after = play(quiet, s, free.uid as number).state;
    expect(read(quiet, after).enc.player.energy).toBe(3);
  });

});

// ---- a feat landed in their turn -----------------------------------------------------------------------------------------

describe("a feat landed in their turn", () => {
  // Regression (2026-12-24): Kick Out landed four hand tricks as they hit her, and the Catch was still owed: the gods heard
  // a landing as her own turn ended or from a card she played, and none in theirs.
  it("Kick Out pays the debt as it lands, in the turn of whoever hit her: the line said once, his Bailiff gone, and nothing of him at the next turn", () => {
    const keys = ["kick_out", "hang_on"] as const;
    const at = (debt: ReturnType<typeof owed>, hand: readonly string[] = keys): GameState => {
      const s = plantHand(shipped, fightOf(shipped, fight("a1-first-boots"), [...DECK, ...hand], { debt }), hand);
      return hand.reduce((x, k) => play(shipped, x, inHand(shipped, x, k)[0]!).state, s);
    };
    const catchIs = (s: GameState): boolean => read(shipped, s).enc.enemies.some((e) => e.enemy === foe("bailiff_hands"));
    const s = at(owed("loophole"));
    expect([debtIn(shipped, s).owed.length, catchIs(s)]).toEqual([1, true]);
    const ride = endTurn(shipped, s, "ride");
    const after = debtIn(shipped, ride.state);
    expect([after.owed, after.letGo, after.standing, catchIs(ride.state)]).toEqual([[], [1], [], false]);
    const said = mechEvents(ride.events).map((e) => e.ev).filter((ev) => ev === LINE_EV.landed || ev === DEBT_EV.letGo);
    expect(said).toEqual([LINE_EV.landed, DEBT_EV.letGo]);
    // Another god's debt, and three hand tricks, are owed still.
    expect(debtIn(shipped, endTurn(shipped, at(owed("callus")), "ride").state).owed).toHaveLength(1);
    expect(debtIn(shipped, endTurn(shipped, at(owed("loophole"), ["kick_out", "nose_grab"]), "ride").state).owed).toHaveLength(1);
  });
});

// ---- Sign Here (2.12) ------------------------------------------------------------------------------------------------

describe("the Oathless's Sign Here", () => {
  const signed = (g: Game): GameState => edit(g, fightOf(g, FX.rail, DECK), (es) => mechEnemyOp(es, { id: DEBT, ev: "sign" }, 1, null));
  const signUid = (g: Game, s: GameState): number => {
    const es = read(g, s);
    return es.enc.piles.hand.find((h) => es.run.deck[h.uid]?.card === SIGN_HERE)!.uid as number;
  };

  it("is hers for the fight only: played, she draws 2 and the Catch's Bailiff walks in for this fight, owed nothing; it never joins the run's deck", () => {
    const s0 = signed(signing);
    const uid = signUid(signing, s0);
    expect(read(signing, s0).run.deck[uid as CardUid]!.lifetime).toBe("encounter");
    const before = read(signing, s0).enc.piles.hand.length;
    const after = act(signing, s0, `play:${uid}`).state;
    const es = read(signing, after);
    expect(es.enc.piles.hand.length).toBe(before - 1 + 2);
    expect(es.enc.piles.exhausted).toContain(uid);
    const walked = es.enc.enemies.filter((e) => e.enemy === FOE.bailiff.hands);
    expect(walked).toHaveLength(1);
    expect(walked[0]!.justIn).toBe(true);
    expect(debtIn(signing, after).standing).toEqual([]);
    expect(debtIn(signing, after).owed).toEqual([]);
    const won = edit(signing, after, (x) => {
      defeatEnemies(x, x.enc.enemies.map((e) => e.uid), "killed");
      finishEncounter(x);
    });
    expect(Object.values(won.run.deck).some((c) => c.card === SIGN_HERE)).toBe(false);
  });

  it("the Bailiff Sign Here calls sits out the turn he walks in, then hits, doubling", () => {
    const s0 = signed(signing);
    let s = act(signing, s0, `play:${signUid(signing, s0)}`).state;
    s = edit(signing, s, (es) => es.enc.enemies.splice(0, 1));
    const hits: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      const him = read(signing, s).enc.enemies[0]!;
      hits.push(4 + ((him.statuses as Readonly<Record<string, number>>)[DUES] ?? 0));
      s = edit(signing, s, (es) => (es.enc.player.block = 999));
      s = endTurn(signing, s, "ride").state;
    }
    expect(hits).toEqual([4, 4, 8]);
  });
});

// ---- the debt's check and its carried line ---------------------------------------------------------------------------------

describe("the debt's check and its carried line", () => {
  it("holds the fixture, and finds a pack with no Dues, a god with no Bailiff, a Bailiff without his god's flag, Sign Here handed and not dealt, or a card asking the debt for a word it does not do", () => {
    expect(debtCheck(fixture)).toEqual([]);
    expect(debtCheck({ ...fixture, statuses: FIXTURE_STATUSES.filter((d) => d.id !== DUES) }).map((f) => f.code)).toEqual(["dues"]);
    const noCatch = withContent((c) => ({ ...c, enemies: Object.fromEntries(Object.entries(c.enemies).filter(([k]) => k !== FOE.bailiff.hands)) as typeof c.enemies }));
    expect(debtCheck(noCatch).map((f) => f.code)).toEqual(["bailiff"]);
    const unflagged = withContent((c) => {
      const kick = c.enemies[FOE.bailiff.flip]!;
      const hook = { ...kick.pattern.actions[0]!, effect: [{ op: "attack" as const, amount: 4, times: 1 }] };
      return { ...c, enemies: { ...c.enemies, [FOE.bailiff.flip]: { ...kick, pattern: { ...kick.pattern, actions: [hook] } } } };
    });
    expect(debtCheck(unflagged).map((f) => f.code)).toEqual(["bailiff"]);
    const signs = withContent((c) => {
      const plain = c.enemies[FOE.plain]!;
      const sign = { ...plain.pattern.actions[0]!, effect: [{ op: "mech" as const, id: DEBT, ev: "sign", n: 1 }] };
      return { ...c, enemies: { ...c.enemies, [FOE.plain]: { ...plain, pattern: { ...plain.pattern, actions: [sign] } } } };
    });
    expect(debtCheck(signs).map((f) => f.code)).toEqual(["sign-here"]);
    const owes = withContent((c) => ({ ...c, cards: { ...c.cards, [SIGN_HERE]: { ...SIGN_HERE_DEF, base: { ...SIGN_HERE_DEF.base, effect: [{ op: "mech", id: DEBT, ev: "owe", n: 1 }] } } } }));
    expect(debtCheck(owes).map((f) => f.code)).toEqual(["card-op"]);
  });

  it("says what she owes beside her coin, and in a fight the fight's copy, so a debt let go stops showing at once", () => {
    const s = fightOf(fixture, FX.rail, DECK, { debt: owed("more", "loophole") });
    const es = read(fixture, s);
    const r = es.run.mech?.[DEBT] as unknown as DebtRun;
    expect(debtCarried(fixture, r)).toBe("owes 2: the Kick, the Catch");
    const fightCopy = { ...debtIn(fixture, s), owed: debtIn(fixture, s).owed.slice(1) };
    expect(debtCarried(fixture, r, { es, s: fightCopy })).toBe("owes 1: the Catch");
    expect(debtCarried(fixture, { ...r, owed: [] })).toBeNull();
  });
});
