// The line's counts (unit line-view; synthesis 11.5, 11.8; core `CountDef`): one for each count a fight shows, each read
// as the screen shows it, each set as a card or a rule would set it, and each sentence's claims shown on a fight: what
// raises it and what lowers it, played through the engine, and what it does, read as the harness reads it (sim
// counts.ts: the count taken away on a copy of the fight, the same step taken, the two compared). The probes stage reads
// the same counts in whole runs (`content.counts-explained`, `content.count-twice`).
//
// Played on the line's fixture game (test/helpers/fixture.ts), with line-foes' test foes for the lord's sand.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { COUNT_GATES, COUNT_MOVES, legalAction, observe, payloadsOf, step, wordsOf } from "../../../packages/core/src/index.ts";
import type { CountRef } from "../../../packages/sim/src/index.ts";
import { atTurnEnd, countRefs, movesOf, readCount, withCount } from "../../../packages/sim/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { CORE_MECHANICS, HELD_LANDS, LINE_COUNT_IDS, lineCounts } from "../mechanics/line/counts.ts";
import { lineNarrate } from "../mechanics/line/observe.ts";
import type { LineState, LineView } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { act, edit, fightOf, inHand, play, read } from "./helpers/fight.ts";
import { FX, fixture, foesOn, lineState, plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

type Id = (typeof LINE_COUNT_IDS)[number];
const game: Game = withTestFoes(fixture);

const ref = (id: Id): CountRef => countRefs(game).find((c) => c.key === `${LINE}.${id}`)!;
const def = (id: Id) => lineCounts().find((c) => c.id === id)!;
/** A count's value in a state's fight, as the harness reads it (0 outside a fight). */
function count(s: GameState, id: Id): number {
  const v = readCount(game, s, ref(id));
  return v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0);
}
const change = (s: GameState, f: (t: LineState) => void): GameState => edit(game, s, (es) => f(es.enc.mech![LINE] as unknown as LineState));
const viewOf = (s: GameState): LineView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  return o.screen.mech![LINE] as unknown as LineView;
};

/** The state after playing these cards from the hand, in order. */
function playAll(s: GameState, keys: readonly string[]): GameState {
  let x = s;
  for (const k of keys) x = play(game, x, inHand(game, x, k)[0]!).state;
  return x;
}

const DECK = [...STARTER, "frontside_180", "five_forty", "three_sixty", "kickflip", "double_flip", "pop_shove_it", "fifty_fifty", "fifty_fifty", "long_rail", "dig_in", "hang_on", "indy", "tail_grab", "madonna"];

/** A fight with `keys` played from a planted hand (`hand` stays in it), on `energy`. */
function line(fight: string, keys: readonly string[], hand: readonly string[] = [], energy = 9): GameState {
  return playAll(plantHand(game, fightOf(game, fight, DECK), [...keys, ...hand], energy), keys);
}

/** The moves taking a count away makes on one step, as sim counts.ts reads them (a turn's end the copy refuses is taken on its first listed end). */
function movesTakingAway(s: GameState, key: string, id: Id) {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const a = step(game, s, l.action, { events: true });
  if (!a.ok) throw new Error(`${key} was refused`);
  const away = withCount(game, s, ref(id), 0);
  const b = step(game, away, l.action, { events: true });
  let taken: Parameters<typeof movesOf>[3] = b.ok ? { ok: true, state: b.state, events: b.events } : { ok: false };
  if (!b.ok && l.action.t === "endTurn") {
    const first = payloadsOf(game).menu(read(game, away))[0] ?? payloadsOf(game).none(read(game, away));
    const again = step(game, away, { t: "endTurn", payload: first }, { events: true });
    if (again.ok) taken = { ok: true, state: again.state, events: again.events, refused: true };
  }
  return movesOf(game, l.action, { ok: true, state: a.state, events: a.events }, taken, countRefs(game), ref(id));
}

const foe = (s: GameState, i = 0): number => foesOn(game, s)[i]!;

/** A position, and the step on it that shows what a count does when it is taken away before the step. */
const MOVES: Readonly<Record<Id, readonly (() => { readonly s: GameState; readonly key: string; readonly shows: string })[]>> = {
  line: [
    // Two Ollies landed: taken away, the landing deals nothing.
    () => {
      const s = line(FX.carry, ["ollie", "ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
    () => {
      const s = line(FX.carry, ["ollie", "ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "objective at turn-end" };
    },
  ],
  spin: [
    // A 360 and an Ollie landed: x1.5 on the 360's points.
    () => {
      const s = line(FX.carry, ["three_sixty", "ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
    () => {
      const s = line(FX.carry, ["three_sixty", "ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "objective at turn-end" };
    },
  ],
  grind: [
    // Dig In played beside two grinds: 3 Block for each other grind on the bar.
    () => ({ s: line(FX.carry, ["fifty_fifty", "fifty_fifty"], ["dig_in"]), key: `play:${inHand(game, line(FX.carry, ["fifty_fifty", "fifty_fifty"], ["dig_in"]), "dig_in")[0]}`, shows: "guards at card" }),
    // Four grinds leading ride: Last Rail keeps her Block through her next turn's start.
    () => ({ s: line(FX.hard, ["long_rail", "fifty_fifty", "brace"]), key: "endTurn:ride", shows: "guards at turn-start" }),
    // One grind landed: its part of the multiplier, on a line too small to fell the foe either way.
    () => {
      const s = line(FX.hard, ["fifty_fifty"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
    // The same landing fells a foe only with the grind's part of the multiplier: felled, it lands no hit on her.
    () => {
      const s = line(FX.hard, ["fifty_fifty"]);
      const dealt = read(game, s).enc.enemies[0]!.hp - (read(game, act(game, s, `endTurn:land:${foe(s)}`).state).enc.enemies[0]?.hp ?? 0);
      const near = edit(game, s, (es) => void (es.enc.enemies[0]!.hp = dealt));
      return { s: near, key: `endTurn:land:${foe(near)}`, shows: "guards at turn-end" };
    },
  ],
  hands: [
    // Four hand tricks leading ride with no Block: Dead Hang holds the closing-in hit as the turn ends.
    () => ({ s: line(FX.floor, ["hang_on", "indy"]), key: "endTurn:ride", shows: "guards at turn-end" }),
    () => {
      const s = line(FX.hard, ["tail_grab"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
  ],
  flip: [
    // Four flips leading ride beside two spins: Four Under keeps the bar at her next turn's start; taken away, decay
    // takes a spin. (A lone flip's save shows no event of its own: decay takes one symbol either way, the flip or the
    // spin, so the reading parts only on the counts it leaves.)
    () => ({ s: line(FX.carry, ["three_sixty", "double_flip", "kickflip", "pop_shove_it", "brace", "brace"]), key: "endTurn:ride", shows: "count at turn-start" }),
    () => {
      const s = line(FX.boss, ["frontside_180", "five_forty", "kickflip"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "hurts at turn-end" };
    },
  ],
  grip: [
    // A Tail Grab's Grip rides into the Trooper's 6 with no Block: it covers their turn; taken away, she wipes out.
    () => ({ s: line(FX.rail, ["tail_grab"]), key: "endTurn:ride", shows: "guards at turn-start" }),
    () => ({ s: line(FX.rail, ["tail_grab"]), key: "endTurn:ride", shows: "hand at turn-start" }),
  ],
  closing: [
    // A second ride with no Block: they close in for 4; taken away, for 2.
    () => ({ s: playAll(plantHand(game, act(game, line(FX.rail, ["ollie"]), "endTurn:ride").state, ["ollie"], 3), ["ollie"]), key: "endTurn:ride", shows: "costs at turn-end" }),
  ],
  held: [
    // Dead Hang held 2; a landing that leaves a foe standing pays it.
    () => {
      const held = act(game, line(FX.floor, ["hang_on", "indy"]), "endTurn:ride").state;
      const s = playAll(plantHand(game, held, ["ollie"], 3), ["ollie"]);
      return { s, key: `endTurn:land:${foe(s)}`, shows: "costs at turn-end" };
    },
  ],
  tricks: [
    // Two tricks ridden into the Sisters' penance: taken away, their turn hits her for none of them.
    () => ({ s: line(testFight("penance"), ["frontside_180", "kickflip"]), key: "endTurn:ride", shows: "costs at foes" }),
    // Shrine Nose held, a Kickflip after a Frontside 180: taken away, the Kickflip is the turn's first and takes its points.
    () => {
      const s = playAll(plantHand(game, fightOf(game, FX.carry, DECK, { parts: ["shrine_nose"] }), ["frontside_180", "kickflip"], 9), ["frontside_180"]);
      return { s, key: `play:${inHand(game, s, "kickflip")[0]}`, shows: "count at card" };
    },
  ],
  sand: [
    // An Ollie and a Kickflip landed through 4 sand: taken away, the landing takes more of the fight.
    () => {
      const s = change(line(FX.carry, ["ollie", "kickflip"]), (t) => void (t.sand = 4));
      return { s, key: `endTurn:land:${foe(s)}`, shows: "objective at turn-end" };
    },
  ],
};

describe("the line's counts: one for each count a fight shows (11.5)", () => {
  it("the ten counts, each with its sentence, its core mechanic (11.8), and its claims in core's terms", () => {
    const counts = lineCounts();
    expect(counts.map((c) => c.id)).toEqual([...LINE_COUNT_IDS]);
    const says = Object.fromEntries(counts.map((c) => [c.id, c.says]));
    expect(says).toEqual({
      line: "Everything I've done is in the air until I land it.",
      spin: "Every spin makes it land harder. Four is a 720.",
      grind: "Grinds are my Block. Lead with four and it stays up. Each one lands harder too.",
      hands: "Lead with four hand tricks and I can hang.",
      flip: "A flip saves my other tricks.",
      grip: "Grip keeps me on the board when I get hit.",
      closing: "Every turn I don't land, they hit harder.",
      held: "It's all waiting for me when I come down.",
      sand: "Sand takes from my next landing.",
      tricks: "My first trick each turn gets a boost, and the Sisters make me pay for every one.",
    });
    const mechanic = Object.fromEntries(counts.map((c) => [c.id, c.mechanic ?? null]));
    expect(mechanic).toEqual({ line: "the line", spin: "spin", grind: "grind", hands: "Hands", flip: "flip", grip: "Hands", closing: "the line", held: "the line", sand: null, tricks: "the line" });
    for (const c of counts) {
      if (c.mechanic !== undefined) expect(CORE_MECHANICS).toContain(c.mechanic);
      expect(c.on).toBe("fight");
      for (const d of c.claims.does) {
        expect(COUNT_MOVES).toContain(d.move);
        expect(COUNT_GATES).toContain(d.when);
      }
    }
    // LN600: Grip is a count of its own, beside the bar's Hands.
    expect(counts.find((c) => c.id === "grip")!.name).toBe("Grip");
    expect(counts.find((c) => c.id === "hands")!.name).toBe("Hands");
    // The line and its bar are emptied by every landing at the turn's end (T5 r8: the four kinds too), and the tricks this
    // turn are none as each turn starts; what Dead Hang holds lands turns later.
    expect(def("line").empties).toBe("turn-end");
    expect(counts.filter((c) => c.empties !== undefined).map((c) => c.id)).toEqual(["line", "spin", "grind", "hands", "flip", "tricks"]);
    expect(def("held").lands).toBe(HELD_LANDS);
    expect(Number.isInteger(HELD_LANDS) && HELD_LANDS >= 1).toBe(true);
  });

  it("each count reads what the screen shows of it", () => {
    let s = act(game, line(FX.floor, ["hang_on", "indy"]), "endTurn:ride").state;
    s = change(playAll(plantHand(game, s, ["tail_grab", "madonna", "three_sixty"], 4), ["tail_grab", "madonna", "three_sixty"]), (t) => void (t.sand = 3));
    const v = viewOf(s);
    expect(count(s, "line")).toBe(v.points.tricks + v.points.plain);
    for (const k of ["spin", "grind", "hands", "flip"] as const) expect(count(s, k), k).toBe(v.bar[k]);
    expect(count(s, "grip")).toBe(v.grip);
    expect(count(s, "closing")).toBe(v.closing.turns);
    expect(count(s, "held")).toBe(v.held);
    expect(count(s, "sand")).toBe(v.marks.sand);
    expect(count(s, "tricks")).toBe(v.tricksThisTurn);
    expect([count(s, "spin"), count(s, "grind"), count(s, "hands"), count(s, "grip"), count(s, "closing"), count(s, "held")]).toEqual([2, 1, 5, 5, 1, 2]);
  });

  it("every number the text game shows on its own line of the fight's screen is a declared count, by the name the screen says it", () => {
    // T4 r4 verifier, finding 4: "Tricks this turn: 3." showed with no count declared, so the probes stage's reading of
    // what each count does read it as unexamined.
    let s = act(game, line(FX.floor, ["hang_on", "indy"]), "endTurn:ride").state;
    s = playAll(plantHand(game, s, ["tail_grab", "madonna", "three_sixty"], 4), ["tail_grab", "madonna", "three_sixty"]);
    const shown = lineNarrate(viewOf(s) as never, wordsOf(game)).flatMap((l) => {
      const m = /^\s*([A-Z][A-Za-z ]*): (\d+)\.$/.exec(l);
      return m === null ? [] : [m[1]!.toLowerCase()];
    });
    expect(shown).toEqual(["grip", "hanging", "tricks this turn"]);
    const names = lineCounts().map((c) => c.name.toLowerCase());
    for (const label of shown) expect(names, label).toContain(label);
  });

  it("each count set reads back, leaves the closing-in count and the line's cards as a card or a rule would, and the fight goes on", () => {
    const s = line(FX.carry, ["three_sixty", "ollie", "tail_grab"]);
    for (const id of LINE_COUNT_IDS) {
      for (const n of [0, 3, 7]) {
        const set = withCount(game, s, ref(id), n);
        expect(count(set, id), `${id} set to ${n}`).toBe(n);
        expect(legalAction(game, set, "endTurn:ride"), `${id} set to ${n}`).not.toBeNull();
        if (id !== "closing") expect(lineState(game, set).closing, `${id} set to ${n}`).toBe(lineState(game, s).closing);
      }
    }
    // The line's points set scale with its cards: the line keeps its three cards and its share of plain points.
    const half = withCount(game, s, ref("line"), 8);
    const t = lineState(game, half);
    expect(t.cards.length).toBe(3);
    expect(t.trickPoints + t.plainPoints).toBe(8);
    expect(t.plainPoints).toBeGreaterThan(0);
    // Setting Hands moves no Grip (LN600: two counts).
    expect(lineState(game, withCount(game, s, ref("hands"), 0)).grip).toBe(lineState(game, s).grip);
  });
});

describe("what raises and lowers each count, played through the engine", () => {
  it("a card raises the line, the four kinds and Grip; the turn lowers them (a landing empties the line and the bar; decay)", () => {
    const s0 = plantHand(game, fightOf(game, FX.carry, DECK), ["three_sixty", "fifty_fifty", "tail_grab", "kickflip", "ollie"], 9);
    const s1 = playAll(s0, ["three_sixty", "fifty_fifty", "tail_grab", "kickflip", "ollie"]);
    for (const id of ["line", "spin", "grind", "hands", "flip", "grip"] as const) expect(count(s1, id), id).toBeGreaterThan(count(s0, id));
    const landed = act(game, s1, `endTurn:land:${foe(s1)}`).state;
    for (const id of ["line", "spin", "grind", "hands", "flip"] as const) expect(count(landed, id), id).toBe(0);
    const rode = act(game, s1, "endTurn:ride").state;
    expect(count(rode, "spin") + count(rode, "grind") + count(rode, "hands") + count(rode, "flip")).toBeLessThan(count(s1, "spin") + count(s1, "grind") + count(s1, "hands") + count(s1, "flip"));
    expect(count(rode, "line")).toBe(count(s1, "line"));
  });

  it("Grip is spent by a ridden turn that took health; the turn raises closing in and a landing sets it back", () => {
    const s = line(FX.rail, ["tail_grab"]);
    const rode = act(game, s, "endTurn:ride").state;
    expect(count(rode, "grip")).toBe(count(s, "grip") - 1);
    expect(count(rode, "closing")).toBe(1);
    const back = act(game, playAll(plantHand(game, rode, ["ollie"], 3), ["ollie"]), `endTurn:land:${foe(rode)}`).state;
    expect(count(back, "closing")).toBe(0);
  });

  it("the turn raises held (Dead Hang) and a landing with a foe standing lowers it", () => {
    const held = act(game, line(FX.floor, ["hang_on", "indy"]), "endTurn:ride").state;
    expect(count(held, "held")).toBe(2);
    const s = playAll(plantHand(game, held, ["ollie"], 3), ["ollie"]);
    expect(count(act(game, s, `endTurn:land:${foe(s)}`).state, "held")).toBe(0);
  });

  it("the lord's sand is thrown in their turn and gone with the landing it takes from", () => {
    const s = playAll(plantHand(game, fightOf(game, testFight("sand"), DECK), ["ollie", "brace"], 9), ["ollie", "brace"]);
    expect(count(s, "sand")).toBe(0);
    const thrown = act(game, s, "endTurn:ride").state;
    expect(count(thrown, "sand")).toBeGreaterThan(0);
    const t = playAll(plantHand(game, thrown, ["ollie"], 3), ["ollie"]);
    // At the landing's turn's end, before he throws again.
    const l = legalAction(game, t, `endTurn:land:${foe(t)}`)!;
    expect(atTurnEnd(game, t, l.action, [ref("sand")])!.get(ref("sand").key)).toBe(0);
  });
});

describe("what each count does, read as the harness reads it: taken away on a copy, the same step taken", () => {
  for (const id of LINE_COUNT_IDS) {
    it(`${id}: every move its sentence claims shows in play, at its gate`, () => {
      const claimed = def(id).claims.does.map((d) => `${d.move} at ${d.when}`);
      const shown = new Set<string>();
      for (const position of MOVES[id]) {
        const { s, key, shows } = position();
        const moves = movesTakingAway(s, key, id).map((m) => `${m.move} at ${m.when}`);
        expect(moves, `${id} on ${key}: ${shows}`).toContain(shows);
        for (const m of moves) shown.add(m);
      }
      for (const c of claimed) expect([...shown], `${id} claims ${c}`).toContain(c);
    });
  }

  it("the line taken away at a ride changes nothing the reading counts at once: only a landing spends it", () => {
    const s = line(FX.carry, ["ollie", "ollie", "brace", "brace"]);
    expect(movesTakingAway(s, "endTurn:ride", "line").filter((m) => m.move !== "count")).toEqual([]);
  });
});

