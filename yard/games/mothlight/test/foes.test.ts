import { describe, expect, it } from "vitest";
import type { ActNo, EnemyView, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardUid, caseId, createLog, encounterKey, legalAction, newRun, observe, relicId, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { block, card, draw, energy, grit, habit, hit, kill, next, oil, plays, scale, sweep, turnStart, when } from "../content/cards/kit.ts";
import { game as built } from "../content/index.ts";
import type { FoesView } from "../mechanics/foes.ts";
import { roomOn } from "../mechanics/foes.ts";
import * as laid from "./table.ts";

/** Plain cards of the tests' own, so that no change to the pool moves a number here. */
const PLAIN = [
  card("flash", "Flash", "common", 0, () => [hit(5)], "Deal $0.", { burns: true }),
  card("sweep", "Sweep", "common", 2, () => [sweep(13)], "Deal $0."),
  card("lens", "Lens", "common", 1, () => [hit(scale(energy, 3, 7)), block(6)], ""),
  card("spark", "Sparks", "common", 1, () => [hit(3, 3)], "Deal $0."),
  card("diver", "Dive", "common", 1, () => [hit(12), when(kill, oil(1), draw(2))], ""),
  card("ripples", "Ripple", "common", 1, () => [sweep(6), next(sweep(8))], ""),
  card("wisp", "Wisp", "common", 0, () => [oil(1)], "", { burns: true }),
  card("echo", "Echo", "common", 1, () => [hit(scale(plays, 2, 2), 3)], ""),
  card("tonight", "Moonrise", "common", 0, () => [next(grit(3), draw(2))], "", { burns: true }),
  habit("chorus", "Chorus", "common", 1, () => [], () => [turnStart([sweep(scale(plays, 6))])], ""),
];
const game: Game = { ...built, content: { ...built.content, cards: { ...built.content.cards, ...Object.fromEntries(PLAIN.map((c) => [c.id, c])) } } };

/** `lit`: the lights in the lantern; dark, a foe of Act 2 or 3 starts with Flame. */
type Setup = { readonly hp?: number; readonly foes?: readonly number[]; readonly lit?: number };

/** A Hard fight with this hand, in this order, then what lies under it. */
function fight(room: string, deck: readonly string[], set: Setup = {}): GameState {
  const id = caseId("moth_" + room);
  const state = newRun(game, {
    seed: seed(1), difficulty: "hard", relics: [relicId("moth_jar")], deck: deck.map((k) => ({ card: cardKey(k), upgraded: false })),
    forced: { [rngKeys.shuffle(encounterKey(id, null), 1)]: { forced: "order", uids: deck.map((_, i) => cardUid(i + 1)) } },
  });
  state.run.act = Number(room[0]) as ActNo;
  if (set.lit !== undefined) state.run.mech = { ...state.run.mech, wick: { lit: set.lit, last: "lit" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(room);
  if (set.hp !== undefined) state.run.maxHp = state.run.hp = set.hp;
  set.foes?.forEach((hp, i) => ((state.screen as { enc: { enemies: { hp: number }[] } }).enc.enemies[i]!.hp = hp));
  return state;
}

function play(state: GameState, ...keys: string[]): GameState {
  for (const key of keys) {
    const entry = legalAction(game, state, key);
    if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map((l) => l.key).join(", ")}`);
    const result = step(game, state, entry.action);
    if (!result.ok) throw new Error(result.rejected.reason);
    state = result.state;
  }
  return state;
}

function page(state: GameState) {
  const s = observe(game, state).screen;
  if (s.view !== "encounter") throw new Error(s.view);
  return s;
}
type Stood = { hp: number; statuses: { bleeding: number }; intent: { hesitate: boolean } | null };
const legalOf = (state: GameState): string[] => observe(game, state).legal.map((l) => l.key);
const foesOf = (state: GameState): Stood[] => (state.screen as unknown as { enc: { enemies: Stood[] } }).enc.enemies;
const foes = (state: GameState): readonly EnemyView[] => page(state).enemies;
const hps = (state: GameState): number[] => foes(state).map((e) => e.hp);
const names = (state: GameState): string[] => foes(state).map((e) => e.name);
/** Each foe's marks by name, with their numbers. */
const marks = (state: GameState, i = 0): Record<string, number | null> =>
  Object.fromEntries(((page(state).mech as { foes: FoesView }).foes.foes[foes(state)[i]!.uid] ?? []).filter((m) => m.id !== "next").map((m) => [m.id, m.n]));
/** The words of each of its marks. */
const plateOf = (state: GameState, i = 0): Record<string, string> =>
  Object.fromEntries(((page(state).mech as { foes: FoesView }).foes.foes[foes(state)[i]!.uid] ?? []).map((m) => [m.id, m.says]));
/** What a foe's move would take from someone with no Block: the number on its plate. */
const shown = (e: EnemyView): number => (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
/** Ends the turn, and holds the fight to the numbers it showed. */
function end(state: GameState): GameState {
  const s = page(state);
  const next = play(state, "endTurn:");
  expect(s.incoming.afterBlock, "the plates and the sum").toBe(Math.max(0, s.enemies.reduce((n, e) => n + shown(e), 0) - s.block));
  expect(state.run.hp - next.run.hp, "what was shown").toBe(s.incoming.lost);
  return next;
}

/** With another beside them of the one who stands first. */
function beside(state: GameState): GameState {
  if (state.screen.screen === "encounter") state.screen.enc.enemies.push({ ...structuredClone(state.screen.enc.enemies[0]!), uid: "e9" as never });
  return state;
}
const FILL = ["fold", "fold", "fold", "fold", "fold"];
/** A whole hand, as with a lit lantern, and none of its Flame. */
const plain = (state: GameState): GameState => { if (state.screen.screen === "encounter") state.screen.enc.player.statuses.grit = 0; return state; };

describe("whom a card reaches, and with how much", () => {
  it("Guard takes the first card you aim each turn, and no other", () => {
    const open = fight("1_pier", ["flash", "flash", "ripples", "fold", "fold"]);
    expect(marks(open)).toEqual({ guard: null });
    // It could be aimed at the other, and went to him all the same: only where a card can go is there anything to aim at (2026-12-24).
    expect(() => play(open, "play:1:e2")).toThrow();
    const first = play(open, "play:1:e1");
    expect(hps(first)).toEqual([hps(open)[0]! - 5, hps(open)[1]!]);
    expect(marks(first)).toEqual({});
    expect(hps(play(first, "play:2:e2"))[1]).toBe(hps(open)[1]! - 5);
    // A card that hits everyone is not aimed.
    expect(marks(play(open, "play:3"))).toEqual({ guard: null });
  });

  it("Crust halves a hit and loses one to each, till it is gone", () => {
    let s = plain(fight("2_shore", ["flash", "flash", "flash", "flash", "flash", ...FILL], { lit: 1 }));
    const crust = marks(s)["crust"]!;
    s = play(s, "play:1:e1");
    expect(hps(s)[0]).toBe(foes(s)[0]!.maxHp - 3);
    expect(marks(s)).toEqual({ crust: crust - 1 });
    s = play(s, "play:2:e1", "play:3:e1", "play:4:e1", "play:5:e1");
    const under = fight("2_shore", ["echo", "echo", "spark", "diver", "fold"]);
    const bare = play(under, "play:1:e1", "play:2:e1");
    expect(marks(bare)).toEqual({});
    expect(hps(bare)[0]! - hps(play(bare, "play:4:e1"))[0]!).toBe(12);
  });

  it("Hide takes from each hit, and in Act 3 one big enough hit cracks it for good", () => {
    const stone = fight("2_porch", ["flash", "diver", "spark", "fold", "fold"]);
    expect(hps(stone)[0]! - hps(play(stone, "play:1:e1"))[0]!).toBe(5 - marks(stone)["hide"]!);
    expect(hps(play(stone, "play:3:e1"))[0]).toBe(hps(stone)[0]);
    const pearl = fight("3_shore", ["lens", "flash", "diver", "fold", "fold"]);
    expect(hps(play(pearl, "play:2:e1"))[0]).toBe(hps(pearl)[0]);
    // Two energy left behind the lens make 17; with a wisp's three they make 24.
    const wisp = fight("3_shore", ["wisp", "lens", "flash", "fold", "fold"]);
    const cracked = play(wisp, "play:1", "play:2:e1");
    expect(hps(wisp)[0]! - hps(cracked)[0]!).toBe(24);
    expect(marks(cracked)).toEqual({});
    expect(hps(cracked)[0]! - hps(play(cracked, "play:3:e1"))[0]!).toBe(5);
  });

  it("Shut gives half until enough cards are played, and is shut again next turn", () => {
    const s = fight("1_slip", ["flash", "flash", "flash", "fold", "fold", ...FILL]);
    const after = play(s, "play:1:e1", "play:2:e1", "play:3:e1");
    expect(hps(s)[0]! - hps(after)[0]!).toBe(3 + 3 + 5);
    expect(marks(after)).toEqual({});
    expect(marks(end(after))).toEqual({ shut: 2 });
  });

  it("the Nautilus takes half from a name it has met this turn, and has forgotten it by the next", () => {
    let s = plain(fight("3_chambers", ["flash", "spark", "flash", "spark", "flash", ...FILL, ...FILL], { lit: 1, hp: 300 }));
    expect(marks(s)).toEqual({ learns: 0 });
    // Three hits of one card are one name, and count in full; those of the next card of that name do not.
    const took = [1, 2, 3, 4].map((uid) => { const before = hps(s)[0]!; s = play(s, `play:${uid}:e1`); return [before - hps(s)[0]!, marks(s)["learns"]]; });
    expect(took).toEqual([[5, 1], [9, 2], [3, 2], [6, 2]]);
    expect(plateOf(s)["learns"]).toBe("Takes half from a card if one of that name has already hit it this turn. So far: Flash, Sparks.");
    const next = plain(play(laid.quiet(s), "endTurn:"));
    expect(marks(next)).toEqual({ learns: 0 });
    expect(plateOf(next)["learns"]).not.toContain("So far");
    Object.assign(laid.enc(next).piles.hand[0]!, { uid: cardUid(2) });
    expect(hps(next)[0]! - hps(play(next, "play:2:e1"))[0]!).toBe(9);
  });

  it("the Nautilus knows a card by its name, upgraded or not, and learns nothing from what comes by itself", () => {
    const s = laid.withEnergy(laid.fight(["nest", "nest+", "ripples", "ripples", "fold", ...FILL, ...FILL], { room: "3_chambers", foes: [900], lit: 1 }), 9);
    const deals = (state: GameState, ...keys: string[]) => laid.lost(laid.play(state, ...keys))[0]! - laid.lost(state)[0]!;
    expect(deals(laid.play(s, "play:1:e1"), "play:2:e1")).toBe(Math.ceil(deals(s, "play:2:e1") / 2));
    // What a card leaves for the next turn is not halved when it comes, its words say so, and it teaches no name.
    const [now, later] = laid.nums("ripples") as [number, number], set = laid.play(s, "play:3"), half = Math.ceil((now + laid.flame(s)) / 2);
    expect([...laid.says(set, "Ripples").matchAll(/\d+/g)].map(Number)).toEqual([half, later + laid.flame(s)]);
    expect(deals(set, "play:4")).toBe(half);
    const both = laid.play(set, "play:4"), next = laid.play(laid.quiet(both), "endTurn:");
    expect(laid.lost(next)[0]! - laid.lost(both)[0]!).toBe(2 * (later + laid.flame(s)));
    expect(marks(next)).toEqual({ learns: 0 });
  });

  it("the Nautilus takes a card that happens twice in full both times", () => {
    const s = laid.withEnergy(laid.fight(["twins", "swoop", "swoop", ...FILL, ...FILL], { room: "3_chambers", foes: [900], lit: 1 }), 9), blow = laid.nums("swoop")[0]! + laid.flame(s);
    const twice = laid.play(s, "play:1", "play:2:e1");
    expect(laid.lost(twice)).toEqual([2 * blow]);
    expect(marks(twice)).toEqual({ learns: 1 });
    expect(laid.lost(laid.play(twice, "play:3:e1"))[0]! - laid.lost(twice)[0]!).toBe(Math.ceil(blow / 2));
  });

  it("Grey Whiskers takes half while you hold less than 2 energy, once the card is paid for, and its plate counts down to it", () => {
    let s = laid.withEnergy(fight("1_fog", ["flash", "spark", "flash", "spark", "flash", ...FILL]), 4);
    const took = [1, 2, 3, 4, 5].map((uid) => { const before = hps(s)[0]!; s = play(s, `play:${uid}:e1`); return [before - hps(s)[0]!, marks(s)["fog"]]; });
    expect(took).toEqual([[5, 2], [9, 1], [5, 1], [9, 0], [5, 0]]);
    const dim = play(fight("1_fog", ["fold", "flash", "spark", "sweep", "fold", ...FILL]), "play:1", "play:5");
    expect(marks(dim)).toEqual({ fog: null });
    expect(plateOf(dim)["fog"]).toBe("Takes half while you hold less than 2 energy. It takes half now.");
    expect(hps(dim)[0]! - hps(play(dim, "play:2:e1"))[0]!).toBe(3);
    expect(hps(dim)[0]! - hps(play(dim, "play:3:e1"))[0]!).toBe(6);
  });

  it("Grey Whiskers takes in full what lands as your turn starts, for you hold that turn's energy then", () => {
    const s = laid.fight(["ripples", "ripples", "fold", ...FILL, ...FILL], { room: "1_fog", foes: [900] }), [now, later] = laid.nums("ripples") as [number, number];
    const once = laid.play(s, "play:3", "play:4", "play:1");
    expect(laid.lost(once)).toEqual([Math.ceil(now / 2)]);
    // The second has not been played: its words tell now by halves, and what comes next turn in full.
    expect([...laid.says(once, "Ripples").matchAll(/\d+/g)].map(Number)).toEqual([Math.ceil(now / 2), later]);
    expect(laid.lost(laid.play(laid.quiet(once), "endTurn:"))).toEqual([Math.ceil(now / 2) + later]);
  });

  it("Grey Whiskers sees both halves of a card that happens twice by what is left once it is paid for", () => {
    for (const energy of [3, 2]) {
      const s = laid.withEnergy(laid.fight(["twins", "swoop", ...FILL, ...FILL], { room: "1_fog", foes: [900] }), energy), blow = laid.nums("swoop")[0]!;
      expect(laid.lost(laid.play(s, "play:1", "play:2:e1"))).toEqual([energy === 3 ? 2 * blow : 2 * Math.ceil(blow / 2)]);
    }
  });

  it("Grey Whiskers takes half of what a relic does as your turn ends, and END TURN has said so", () => {
    const foe = laid.lost(laid.play(laid.fight(["fold", "fold", ...FILL], { relics: ["chime"], foes: [900] }), "play:1", "play:2", "endTurn:"))[0]!;
    for (const [energy, falls] of [[4, true], [3, false]] as const) {
      const s = laid.play(laid.withEnergy(laid.fight(["fold", "fold", ...FILL, ...FILL], { room: "1_fog", relics: ["chime"], foes: [foe] }), energy), "play:1", "play:2");
      const told = laid.page(s).incoming.lost, over = laid.play(s, "endTurn:");
      expect([told === 0, over.screen.screen !== "encounter", 500 - over.run.hp]).toEqual([falls, falls, told]);
    }
  });
});

describe("the number a card shows", () => {
  const says = (state: GameState, name: string): number => Number(/Deal (\d+)/.exec(page(state).hand.find((c) => c.name === name)!.text)![1]);
  // What the card in the hand says, and what the foe then loses to it.
  const both = (state: GameState, key: string, i = 0): number[] => {
    const uid = Number(key.split(":")[1]);
    return [says(state, page(state).hand.find((c) => c.uid === uid)!.name), hps(state)[i]! - hps(play(state, key))[i]!];
  };

  it("is what lands on a foe that is shut, crusted or hidden", () => {
    const shut = fight("1_slip", ["flash", "flash", "flash", "fold", "fold", ...FILL]);
    expect(both(shut, "play:1:e1")).toEqual([3, 3]);
    expect(both(play(shut, "play:1:e1", "play:2:e1"), "play:3:e1")).toEqual([5, 5]);
    expect(both(fight("2_shore", ["flash", ...FILL]), "play:1:e1")).toEqual([3, 3]);
    expect(both(fight("2_porch", ["flash", ...FILL]), "play:1:e1")).toEqual([1, 1]);
    expect(both(fight("3_shore", ["flash", ...FILL]), "play:1:e1")).toEqual([0, 0]);
  });

  it("is half on a foe that has met the card's name this turn, for one hit or several", () => {
    const s = plain(fight("3_chambers", ["flash", "flash", "sweep", "spark", "spark", ...FILL], { lit: 1 }));
    expect(both(s, "play:1:e1")).toEqual([5, 5]);
    const met = play(s, "play:1:e1");
    expect(both(met, "play:2:e1")).toEqual([3, 3]);
    expect(both(met, "play:3")).toEqual([13, 13]);
    const sparks = play(met, "play:4:e1");
    expect(page(sparks).hand.find((c) => c.name === "Sparks")!.text).toBe("Deal 2 damage (halved) 3 times.");
    expect(hps(sparks)[0]! - hps(play(sparks, "play:5:e1"))[0]!).toBe(6);
  });

  it("is half in the fog, for a card aimed and one that hits all, as soon as its cost would bring the fog in", () => {
    const s = fight("1_fog", ["flash", "spark", "sweep", "flash", "spark", ...FILL]);
    expect(both(s, "play:1:e1")).toEqual([5, 5]);
    expect(page(s).hand.find((c) => c.name === "Sparks")!.text).toBe("Deal 3 damage 3 times.");
    // It costs 2 of the 3.
    expect(both(s, "play:3")).toEqual([7, 7]);
    const next = play(s, "play:2:e1");
    expect(both(next, "play:1:e1")).toEqual([5, 5]);
    expect(page(next).hand.find((c) => c.name === "Sparks")!.text).toBe("Deal 2 damage (halved) 3 times.");
    expect(hps(next)[0]! - hps(play(next, "play:5:e1"))[0]!).toBe(6);
  });

  it("tells each hit apart where the shell gives way between them", () => {
    const s = play(plain(fight("2_shore", ["flash", "flash", "flash", "flash", "spark", ...FILL], { lit: 1 })), "play:1:e1", "play:2:e1", "play:3:e1", "play:4:e1");
    expect(page(s).hand.find((c) => c.name === "Sparks")!.text).toBe("Deal 2, 2 and 3 damage.");
    expect(hps(s)[0]! - hps(play(s, "play:5:e1"))[0]!).toBe(7);
  });

  it("is 0 while what came back is rising, one foe or three", () => {
    const choir = play(fight("2_beacon", ["flash", "flash", "sweep", ...FILL], { foes: [5] }), "play:1:e1");
    expect(names(choir)).toHaveLength(3);
    expect(both(choir, "play:3")).toEqual([0, 0]);
    expect(both(choir, "play:2:e2")).toEqual([0, 0]);
  });
});

describe("what your cards do to its blow", () => {
  it("Swells with every hit this turn, and is itself again the next", () => {
    const s = fight("1_shoal", ["flash", "flash", "fold", "fold", "fold", ...FILL]);
    const blow = shown(foes(s)[0]!);
    const hit = play(s, "play:1:e1", "play:2:e1");
    expect(shown(foes(hit)[0]!)).toBe(blow + 6);
    expect(marks(end(hit))).toEqual({ swells: 0 });
  });

  it("Flinches once it has lost enough in your turn, and not from what it lost before", () => {
    const s = fight("1_steps", ["diver", "diver", "fold", "fold", "fold", ...FILL]);
    const near = play(s, "play:1:e1");
    expect(marks(near)).toEqual({ flinches: 10 });
    expect([plateOf(s)["flinches"], plateOf(near)["flinches"]]).toEqual(["Loses its move if it loses 22 health in your turn.", "Loses its move if it loses 22 health in your turn. 10 more to go."]);
    expect(shown(foes(near)[0]!)).toBeGreaterThan(0);
    const over = play(near, "play:2:e1");
    expect(foes(over)[0]!.intent!.hesitate).toBe(true);
    const next = end(over);
    expect(next.run.hp).toBe(s.run.hp);
    expect(marks(next)).toEqual({ flinches: 22 });
    expect(foes(next)[0]!.intent!.hesitate).toBe(false);
  });

  it("a Heavy foe feels the first five hits of each turn, and Bleeding gets under it", () => {
    const s = plain(fight("3_drop", ["echo", "echo", "flash", "salt", "fold", ...FILL], { lit: 1, foes: [180] }));
    expect(marks(s)).toEqual({ heavy: 5 });
    // Three hits of 2, then three of 4, of which the last is one too many.
    const five = play(s, "play:1:e1", "play:2:e1");
    expect([hps(five), marks(five)]).toEqual([[166], { heavy: 0 }]);
    expect(hps(play(five, "play:3:e1"))).toEqual([166]);
    const next = end(play(s, "play:4:e1", "play:1:e1"));
    expect(hps(next)[0]!).toBeLessThan(174);
    expect(marks(next)).toEqual({ heavy: 5 });
  });

  // Regression (a test player, 2026-12-23): with 1 Exposed on Pip, gone by the time it strikes, the Star Dial's sign said 100 for a blow of 67, and the run was lost by it.
  it.each([["exposed", 1], ["exposed", 2], ["shaken", 1], ["none", 0]] as const)("a sign tells the moves ahead as the plate will, with %s %i standing", (mark, n) => {
    const marked = (room: string): GameState => {
      const s = fight(room, ["fold", "flash", "fold", "fold", "fold", ...FILL], { hp: 900 }), enc = (s.screen as unknown as { enc: { player: { statuses: Record<string, number> }; enemies: { statuses: Record<string, number> }[] } }).enc;
      if (mark !== "none") (mark === "exposed" ? enc.player : enc.enemies[0]!).statuses[mark] = n;
      return s;
    };
    const plate = (s: GameState): string => foes(s)[0]!.intent!.text;
    const dial = marked("3_compass");
    const ahead = plateOf(dial)["dial"]!.match(/Next: (.+)\.$/)![1]!.split(". Then: ");
    const one = play(dial, "play:1"), two = play(one, "play:3"), three = play(two, "play:4");
    expect(ahead).toEqual([plate(one), plate(two), plate(three)]);
    const mother = marked("2_beacon");
    const [, attack, other] = plateOf(mother)["answers"]!.match(/If your last card is an attack: (.+)\. If not: (.+)\.$/)!;
    expect([attack, other]).toEqual([plate(play(mother, "play:2:e1")), plate(play(mother, "play:1"))]);
  });

  it("one drinks the light you hold and the other fears it", () => {
    const s = fight("2_font", ["fold", "fold", "fold", "fold", "fold", ...FILL], { lit: 1 });
    const at = (state: GameState) => foes(state).map(shown);
    const none = play(s, "play:1", "play:2", "play:3");
    expect(at(s)).toEqual([at(none)[0]! + 12, Math.ceil(at(none)[1]! / 2)]);
    expect(marks(s)).toEqual({ drinks: 12 });
    // Three guests read the number for the energy they held as the whole blow (2026-12-22): the mark says both.
    const said = (state: GameState) => foes(state).map((f) => (page(state).mech as { foes: FoesView }).foes.foes[f.uid]!.find((m) => /drinks|fears/.test(m.id))!.says.match(/\d+(?=\. With|\.$)/g)!.map(Number));
    expect(said(s)).toEqual(said(none));
    expect(said(s).map(([dark]) => dark)).toEqual(at(none));
    expect(said(s).map(([, one]) => one)).toEqual(at(play(s, "play:1", "play:2")));
    end(s);
    end(none);
  });

  it("Tolls for each card left in your hand", () => {
    const s = fight("2_deep", ["flash", "flash", "fold", "fold", "fold", ...FILL], { hp: 200 });
    const played = play(s, "play:1:e1", "play:2:e1");
    expect(shown(foes(s)[0]!) - shown(foes(played)[0]!)).toBe(4);
    end(end(played));
  });

  it("Counts your cards over the turns, and the fifth costs you a hit Block can take", () => {
    const s = fight("2_nave", ["fold", "flash", "flash", "flash", "flash", "flash", "fold", "fold", "fold", "fold"], { hp: 200, lit: 1 });
    const four = play(s, "play:2:e2", "play:3:e2", "play:4:e2", "play:5:e2");
    expect(marks(four)).toEqual({ counts: 1 });
    expect(four.run.hp).toBe(200);
    const blocked = play(four, "play:1");
    expect(marks(blocked)).toEqual({ counts: 5 });
    // The fifth card is a Cocoon: its Block is there before the hit of 6 comes, and stops it.
    expect([blocked.run.hp, page(blocked).block]).toEqual([200, laid.cocoon() - 6]);
    expect(marks(end(four))).toEqual({ counts: 1 });
  });

  it("the Harbour Master hits once with each arm that is up, and each hit on it sends one under until your next turn", () => {
    const s = fight("1_quay", ["spark", "flash", "sweep", "chorus", "fold", ...FILL], { hp: 200 });
    const blows = (state: GameState) => foes(state)[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.hits] : []));
    expect([marks(s), blows(s)]).toEqual([{ arms: 8 }, [8]]);
    const three = play(s, "play:1:e1");
    expect([marks(three), blows(three)]).toEqual([{ arms: 5 }, [5]]);
    expect(shown(foes(three)[0]!)).toBe((shown(foes(s)[0]!) / 8) * 5);
    // Block is no hit, and one great blow is one hit.
    expect(marks(play(three, "play:5"))).toEqual({ arms: 5 });
    expect(marks(play(three, "play:3"))).toEqual({ arms: 4 });
    expect(marks(end(three))).toEqual({ arms: 8 });
    // A Power that hits as your turn starts has sent one under by then.
    expect(marks(end(play(three, "play:4")))).toEqual({ arms: 7 });
    // With every arm under, nothing is left to hit you with.
    const under = play(fight("1_quay", ["echo", "spark", "spark", "fold", "fold", ...FILL], { hp: 200 }), "play:1:e1", "play:2:e1", "play:3:e1");
    expect([marks(under), blows(under)]).toEqual([{ arms: 0 }, [0]]);
    expect(end(under).run.hp).toBe(under.run.hp);
  });

  it("Spines prick for each hit", () => {
    const s = fight("3_trench", ["spark", "flash", "fold", "fold", "fold"]);
    expect(play(s, "play:1:e1").run.hp).toBe(s.run.hp - 9);
    expect(play(s, "play:1:e2").run.hp).toBe(s.run.hp);
    // What a habit does by itself as your turn starts draws no blood.
    const chorus = fight("3_glass", ["chorus", ...FILL, ...FILL, ...FILL], { hp: 200 });
    const sung = end(play(chorus, "play:1"));
    expect(hps(sung)[0]).toBeLessThan(hps(chorus)[0]!);
  });

  it("Answers the last card you played with a move it shows", () => {
    const s = fight("2_mast", ["flash", "fold", "fold", "fold", "fold", ...FILL], { hp: 200 });
    const move = (state: GameState) => foes(state)[0]!.intent!.name;
    const attack = play(s, "play:1:e1");
    expect(move(attack)).not.toBe(move(s));
    expect(move(play(attack, "play:2"))).toBe(move(s));
    end(attack);
    end(play(attack, "play:2"));
  });

  it("the Star Dial turns with each card, all the way round", () => {
    let s = fight("3_compass", ["flash", "flash", "flash", "flash", "fold", ...FILL], { hp: 300 });
    const seen = [foes(s)[0]!.intent!.name];
    for (const uid of [1, 2, 3, 4]) {
      s = play(s, `play:${uid}:e1`);
      seen.push(foes(s)[0]!.intent!.name);
    }
    expect(new Set(seen).size).toBe(4);
    expect(seen[4]).toBe(seen[0]);
    end(s);
  });

  it("Cornered strikes twice from half its health down", () => {
    const s = fight("3_mast", ["flash", ...FILL], { hp: 200, foes: [90] });
    const low = play(s, "play:1:e1");
    expect(hps(low)[0]! * 2).toBeLessThanOrEqual(foes(low)[0]!.maxHp);
    expect(shown(foes(low)[0]!)).toBe(2 * shown(foes(s)[0]!));
    end(low);
  });

  it("the Effigy sleeps until it is hit, or until it is alone", () => {
    const s = fight("2_crypt", ["flash", "flash", ...FILL, ...FILL], { hp: 200, foes: [100, 5] });
    expect(shown(foes(s)[0]!)).toBe(0);
    expect(shown(foes(play(s, "play:1:e1"))[0]!)).toBeGreaterThan(0);
    const alone = play(s, "play:1:e2");
    expect(shown(foes(alone)[0]!)).toBe(0);
    expect(shown(foes(end(alone))[0]!)).toBeGreaterThan(0);
  });

  it("two Effigies wake once nobody else is awake, and not before", () => {
    const s = beside(fight("2_crypt", ["flash", "flash", ...FILL, ...FILL], { hp: 200, foes: [100, 5] }));
    const blows = (state: GameState) => foes(state).map((e) => shown(e) > 0);
    expect(blows(s)).toEqual([false, true, false]);
    expect(blows(end(s))).toEqual([false, true, false]);
    const left = play(s, "play:1:e2");
    expect(blows(left)).toEqual([false, false]);
    expect(blows(end(left))).toEqual([true, true]);
  });

  // Regression (three test players, 2026-12-23): awake, it still stood there as Asleep, and asleep it read
  // "Asleep: sleeps" does nothing now: it would change nothing.
  it("the text page calls the Effigy asleep while it sleeps, and no longer", () => {
    const s = fight("2_crypt", ["flash", "flash", ...FILL, ...FILL], { hp: 200, foes: [100, 5] });
    const line = (state: GameState) => renderObservation(observe(game, state)).split("\n").find((l) => l.startsWith("  Effigy"))!;
    expect(line(s)).toMatch(/Asleep \(Sleeps until it is hit.*; intends Asleep: sleeps$/);
    expect(line(play(s, "play:1:e1"))).not.toContain("Asleep");
  });
});

describe("the Verger's locks", () => {
  /** The cards that are locked, and what the page says of one that you try. */
  const locked = (state: GameState): number[] => (page(state).mech as { foes: FoesView }).foes.locked.map((c) => c.uid);
  const why = (state: GameState, uid: number): string | null => page(state).hand.find((c) => c.uid === uid)!.why;
  const can = (state: GameState): number[] => page(state).hand.filter((c) => c.playable).map((c) => c.uid);
  const DOORS = { lit: 1, hp: 200 };

  it("keep the first and the last card of each hand until two others are played, and say so", () => {
    const s = fight("2_doors", ["flash", "fold", "flash", "fold", "flash", ...FILL], DOORS);
    expect([locked(s), can(s), marks(s)]).toEqual([[1, 5], [2, 3, 4], { locks: 2 }]);
    expect(why(s, 5)).toBe("It is locked until you play 2 more cards.");
    expect(plateOf(s)["locks"]).toMatch(/2 more to go\.$/);
    const one = play(s, "play:3:e1");
    expect([locked(one), marks(one), why(one, 1)]).toEqual([[1, 5], { locks: 1 }, "It is locked until you play 1 more card."]);
    const two = play(one, "play:2");
    expect([locked(two), can(two), marks(two)]).toEqual([[], [1, 4, 5], { locks: 0 }]);
    const next = end(two), hand = page(next).hand.map((c) => c.uid);
    expect([locked(next), marks(next)]).toEqual([[hand[0], hand.at(-1)], { locks: 2 }]);
  });

  it("take the hand as it stands once all its cards are drawn, and none that comes later", () => {
    // Moonrise draws two more as the next turn starts: the last of the seven is the one that is locked.
    const s = play(fight("2_doors", ["fold", "tonight", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "dust", "fold", "fold", "fold", "fold"], DOORS), "play:2", "endTurn:");
    const hand = page(s).hand.map((c) => c.uid);
    expect([hand.length, locked(s)]).toEqual([7, [hand[0], hand[6]]]);
    const drew = play(s, "play:10");
    expect(can(drew)).toContain(page(drew).hand.at(-1)!.uid);
    expect(locked(drew)).toEqual(locked(s));
  });

  it("count a card that happens twice once", () => {
    // The Black Candle has the card that brings you to 1 energy happen twice.
    const s = laid.fight([...FILL, ...FILL], { room: "2_doors", relics: ["candle"], lit: 1 }), one = fight("2_doors", FILL, DOORS);
    (s.screen as { enc: { player: { energy: number } } }).enc.player.energy = 2;
    const twice = laid.play(s, "play:2");
    expect([page(twice).block, marks(twice)]).toEqual([2 * page(play(one, "play:2")).block, { locks: 1 }]);
  });

  it("ask for no more than the hand between them can give", () => {
    // Junk opens nothing: with one card that can be played one is enough, and with none the hand is left open.
    expect(marks(fight("2_doors", ["fold", "soot", "fold", "soot", "fold", ...FILL], DOORS))).toEqual({ locks: 1 });
    const open = fight("2_doors", ["fold", "soot", "soot", "soot", "fold", ...FILL], DOORS);
    expect([locked(open), can(open), marks(open)]).toEqual([[], [1, 5], { locks: 0 }]);
  });

  it("open for what is left in the hand, where a locked card has burned", () => {
    const s = play(fight("2_doors", ["fold", "ashmoths", "fold", "fold", "fold", ...FILL], DOORS), "play:2", "chooseCard:5", "doneChoosing");
    expect([locked(s), marks(s)]).toEqual([[1], { locks: 1 }]);
    expect(marks(play(s, "play:3"))).toEqual({ locks: 0 });
  });

  // Regression (the bench, 2026-12-23): a locked Firefly is gone for good as the turn ends, and the fight broke where the Verger then bled out.
  it("do not outlive the turn, where the last hand's cards are gone as it falls", () => {
    const s = laid.fight(["fold", "fold", "fold", "fold", "fold", ...FILL], { room: "2_doors", relics: ["fireflyjar"], lit: 1, foes: [3] });
    expect(page(s).hand.at(-1)).toMatchObject({ uid: locked(s)[1], name: "Firefly" });
    foesOf(s)[0]!.statuses.bleeding = 5;
    expect(play(s, "endTurn:").screen.screen).not.toBe("encounter");
  });

  it("leave the number on a card what it does, for one hit, for several, and for a card that happens twice", () => {
    const says = (state: GameState, uid: number): number => [...page(state).hand.find((c) => c.uid === uid)!.text.matchAll(/Deal (\d+)(?: damage (?:(\d+) times|(twice)))?/g)].reduce((n, [, d, t, two]) => n + Number(d) * (two ? 2 : Number(t ?? 1)), 0);
    const lost = (state: GameState, key: string): number => hps(state)[0]! - hps(play(state, key))[0]!;
    const s = plain(fight("2_doors", ["flash", "spark", "twins", "fold", "spark", ...FILL], DOORS));
    expect([says(s, 2), lost(s, "play:2:e1")]).toEqual([9, 9]);
    const twice = play(s, "play:3");
    expect(lost(twice, "play:2:e1")).toBe(18);
    // The second card opens the locks, and what was behind them does what it said there.
    const open = play(twice, "play:2:e1");
    expect([says(s, 1), says(open, 1), lost(open, "play:1:e1")]).toEqual([5, 5, 5]);
  });
});

describe("the Two Choirs, and the Abbot who comes when both have fallen", () => {
  const FLASH = ["flash", "spark", "flash", "sweep", "wisp", "spark", "flash"];
  /** Seven cards in hand, no Flame anywhere and energy to spare. */
  const choirs = (deck: readonly string[] = FLASH): GameState => {
    const s = laid.withEnergy(plain(fight("2_choirs", [...deck, ...FILL, ...FILL], { lit: 1, hp: 500 })), 9), { piles } = laid.enc(s);
    piles.hand = deck.map((_, i) => ({ ...piles.hand[0]!, uid: cardUid(i + 1) }));
    piles.unseen = piles.unseen.filter((uid) => !piles.hand.some((h) => h.uid === uid));
    return s;
  };
  const alone = (deck?: readonly string[]): GameState => {
    const s = choirs(deck);
    for (const e of foesOf(s)) e.hp = 1;
    const up = laid.withEnergy(play(s, "play:4"), 9);
    // Felled in your turn, he is out of reach until the next: here he has been there a while.
    Object.assign((laid.enc(up).mech as unknown as { foes: object }).foes, { rising: [], last: null });
    return up;
  };
  const deals = (state: GameState, key: string): number[] => { const after = hps(play(state, key)); return hps(state).map((hp, i) => hp - after[i]!); };

  it("one takes half from a card if the last card that hit anyone hit it, for one hit and for several", () => {
    const s = choirs();
    expect([names(s), marks(s), marks(s, 1)]).toEqual([["Brother Ebb", "Brother Flow"], { calls: null }, { calls: null }]);
    expect(deals(s, "play:2:e1")).toEqual([9, 0]);
    const one = play(s, "play:1:e1");
    expect([marks(one), marks(one, 1)]).toEqual([{ hushed: null }, { calls: null }]);
    expect(deals(one, "play:3:e1")).toEqual([3, 0]);
    expect(deals(one, "play:2:e1")).toEqual([6, 0]);
    expect(deals(one, "play:2:e2")).toEqual([0, 9]);
    // Struck half, he is still the last; a card that hits nobody changes nothing; the other's turn opens him again.
    expect(marks(play(one, "play:3:e1", "play:5"))).toEqual({ hushed: null });
    const other = play(one, "play:2:e2");
    expect([marks(other), marks(other, 1)]).toEqual([{ calls: null }, { hushed: null }]);
  });

  it("a card that hits both counts as the last on both", () => {
    const one = play(choirs(), "play:1:e1");
    expect(deals(one, "play:4")).toEqual([7, 13]);
    const both = play(one, "play:4");
    expect([marks(both), marks(both, 1)]).toEqual([{ hushed: null }, { hushed: null }]);
    expect(deals(both, "play:3:e2")).toEqual([0, 3]);
    expect(marks(play(both, "play:3:e2"))).toEqual({ calls: null });
  });

  it("whose turn it is holds from one turn of yours to the next", () => {
    const next = plain(play(laid.quiet(play(choirs(), "play:1:e2")), "endTurn:"));
    expect([marks(next), marks(next, 1)]).toEqual([{ calls: null }, { hushed: null }]);
  });

  it("the one left alone loses the rule and burns, and nobody does where both fall to one card", () => {
    const s = play(choirs(), "play:1:e2");
    foesOf(s)[0]!.hp = 1;
    const left = play(s, "play:3:e1"), gains = Number(/gains (\d+) Flame/.exec(plateOf(s)["calls"]!)![1]);
    expect([names(left), marks(left), foes(left)[0]!.statuses["grit"]]).toEqual([["Brother Flow"], {}, gains]);
    expect([deals(left, "play:2:e2"), deals(play(left, "play:2:e2"), "play:6:e2")]).toEqual([[9], [9]]);
    expect(renderObservation(observe(game, left))).not.toContain("Call and answer");
    const up = alone();
    expect([names(up), foes(up)[0]!.statuses["grit"] ?? 0]).toEqual([["The Abbot"], 0]);
  });

  it("the Abbot takes half from an attack played right after an attack, and not after anything else or in a new turn", () => {
    const s = alone();
    expect(marks(s)).toEqual({ withdraws: null });
    const one = play(s, "play:1:e3");
    expect([deals(s, "play:1:e3"), marks(one)]).toEqual([[5], { drawn: null }]);
    expect([deals(one, "play:3:e3"), deals(one, "play:2:e3")]).toEqual([[3], [6]]);
    const between = play(one, "play:5");
    // The wisp's Flame is on the blow too.
    expect([marks(between), deals(between, "play:3:e3")]).toEqual([{ withdraws: null }, [5 + page(between).statuses["grit"]!]]);
    expect(marks(play(laid.quiet(one), "endTurn:"))).toEqual({ withdraws: null });
  });

  it("both rules take a card that happens twice in full both times, and what comes by itself in full", () => {
    const twice = laid.withEnergy(laid.fight(["twins", "swoop", "ripples", "ripples", ...FILL, ...FILL, ...FILL], { room: "2_choirs", foes: [900, 900], lit: 1 }), 9), blow = laid.nums("swoop")[0]! + laid.flame(twice);
    expect(laid.lost(laid.play(twice, "play:1", "play:2:e1"))).toEqual([2 * blow, 0]);
    // What a card left for this turn neither halves nor changes whose turn it is.
    const later = laid.nums("ripples")[1]! + laid.flame(twice), swept = laid.play(twice, "play:3"), next = laid.play(laid.quiet(swept), "endTurn:");
    expect(laid.lost(next).map((n, i) => n - laid.lost(swept)[i]!)).toEqual([later, later]);
    expect(marks(next)).toEqual({ hushed: null });
    const up = alone(["twins", "spark", "flash", "sweep", "wisp"]);
    expect(deals(play(up, "play:3:e3"), "play:2:e3")).toEqual([6]);
    expect(deals(play(up, "play:1"), "play:2:e3")).toEqual([18]);
    expect(marks(play(up, "play:1", "play:2:e3"))).toEqual({ drawn: null });
  });

  it("the number a card shows is what the Abbot then loses to it", () => {
    const one = play(alone(), "play:1:e3"), text = (state: GameState, uid: number) => page(state).hand.find((c) => c.uid === uid)!.text;
    expect([text(one, 3), text(one, 2)]).toEqual(["Deal 3 damage (halved). Burns.", "Deal 2 damage (halved) 3 times."]);
    expect([deals(one, "play:3:e3"), deals(one, "play:2:e3")]).toEqual([[3], [6]]);
    // Over two of them a card that hits all tells what each is dealt.
    expect(text(play(choirs(), "play:1:e1"), 4)).toBe("Deal 7 or 13 damage to every foe.");
  });
});

describe("what it takes from you", () => {
  it("a thief has the costliest card left in your hand until it falls, and a second thief the next one", () => {
    const deck = [...FILL, "beam", "sweep", "flash", "beam", "soot", "beam", "beam", "beam", "beam", "beam"];
    const s = end(fight("1_mast", deck, { hp: 200 }));
    const held = page(s).hand.find((c) => c.name === "Sweep")!.uid;
    const gone = end(s);
    const cards = (state: GameState) => page(state).hand.length + page(state).discard.length + page(state).unseenCount;
    expect(marks(gone)).toEqual({ thief: 1 });
    expect(cards(gone)).toBe(deck.length - 1);
    if (gone.screen.screen !== "encounter") throw new Error("no fight");
    // Someone else still stands, so there is a hand for it to come back to.
    gone.screen.enc.enemies.push({ ...structuredClone(gone.screen.enc.enemies[0]!), uid: 9 as never });
    gone.screen.enc.enemies[0]!.hp = 1;
    const back = play(gone, `play:${page(gone).hand[0]!.uid}:e1`);
    expect(page(back).hand.map((c) => c.uid)).toContain(held);
    const two = end(end(beside(fight("1_mast", deck, { hp: 200 }))));
    expect([marks(two), marks(two, 1)]).toEqual([{ thief: 1 }, { thief: 1 }]);
    expect(cards(two)).toBe(deck.length - 2);
  });

  it("the Lamprey mends with each card that costs nothing, and with no other", () => {
    const s = fight("3_trench", ["flash", "fold", "fold", "flash", "fold", ...FILL], { hp: 200, foes: [112, 60] });
    expect(marks(s, 1)).toEqual({ mends: 8 });
    expect(hps(play(s, "play:2"))[1]).toBe(60);
    expect(hps(play(s, "play:1:e2"))[1]).toBe(60 - 5 + 8);
    expect(hps(play(s, "play:1:e1", "play:2", "play:4:e1"))[1]).toBe(60 + 16);
    expect(hps(end(s))[1]).toBe(60);
  });

  it("the Angler puts a Firefly in your hand each turn, and gains Flame for each one you play", () => {
    const s = fight("3_lights", ["match", "fold", "fold", "fold", "fold", ...FILL], { hp: 200, lit: 1 }), flies = (state: GameState) => laid.page(state).hand.filter((c) => c.name === "Firefly");
    expect(flies(s)).toHaveLength(1);
    const flame = (state: GameState) => foes(state)[0]!.statuses.grit ?? 0, bait = `play:${flies(s)[0]!.uid}`;
    expect(marks(s)).toEqual({ baits: 4 });
    expect([flame(play(s, `${bait}:e2`)) - flame(s), flame(play(s, "play:2")) - flame(s)]).toEqual([4, 0]);
    expect(shown(foes(play(s, `${bait}:e2`))[0]!) - shown(foes(s)[0]!)).toBe(4);
    expect(flies(end(s))).toHaveLength(1);
  });

  // Three guests of three won on Hard with hands of 300 and more, and the late foes fell before they had moved (2026-12-23).
  describe("the last stand of the Gloam", () => {
    const FLASHES = ["flash", "flash", "fold", "fold", "fold", ...FILL];
    const down = () => play(fight("3_shoal", FLASHES, { hp: 200, foes: [5], lit: 1 }), "play:1:e1");

    it("a hit that would fell it leaves it its move, and nothing hurts it until then", () => {
      const s = fight("3_shoal", FLASHES, { hp: 200, foes: [5], lit: 1 });
      expect(plateOf(s)["last"]).toMatch(/^If a hit fells it/);
      expect([names(down()), hps(down()), shown(foes(down())[0]!)]).toEqual([["Gloam"], [1], shown(foes(s)[0]!)]);
      expect(plateOf(down())["down"]).toMatch(/^It is down/);
      expect(hps(play(down(), "play:2:e1"))).toEqual([1]);
    });

    it("then it falls, and who comes next has not moved", () => {
      const over = end(down());
      expect(names(over)).toEqual(["Black Urchin"]);
      expect(over.run.hp).toBe(200 - page(down()).incoming.lost!);
    });

    it("Bleeding ends it before its move", () => {
      const s = structuredClone(down());
      foesOf(s)[0]!.statuses.bleeding = 1;
      const over = end(s);
      expect([names(over), over.run.hp]).toEqual([["Black Urchin"], 200]);
    });

    it("one that has lost its move falls as your turn ends", () => {
      const s = structuredClone(down());
      foesOf(s)[0]!.intent = { ...foesOf(s)[0]!.intent!, hesitate: true };
      const over = end(s);
      expect([names(over), over.run.hp]).toEqual([["Black Urchin"], 200]);
    });

    it("one just in has no move to make, and falls at once", () => {
      const s = fight("3_drop", ["flash", "flash", "flash", ...FILL], { hp: 200, foes: [5], lit: 1 });
      const came = play(s, "play:1:e1");
      expect(names(came)).toEqual(["Gloam", "Droplet"]);
      const weak = structuredClone(came);
      (weak.screen as unknown as { enc: { enemies: Stood[] } }).enc.enemies.splice(1);
      Object.assign(foesOf(weak)[0]!, { hp: 5, block: 0 });
      expect(play(weak, `play:2:e${foes(weak)[0]!.uid}`).screen.screen).not.toBe("encounter");
    });
  });

  // Regression (a test player, 2026-12-23): one Chorister alone struck for 4 and 5 by turns, and was let sing for a hundred turns.
  it("a Chorister left alone sings louder each time round", () => {
    let s = fight("2_pool", FILL, { hp: 300, foes: [40, 1, 1], lit: 1 });
    s = structuredClone(s);
    (s.screen as unknown as { enc: { enemies: Stood[] } }).enc.enemies.splice(1);
    const two = (state: GameState) => play(play(state, "endTurn:"), "endTurn:"), blows = [s, two(s), two(two(s))].map((at) => foes(at)[0]!.statuses["grit"] ?? 0);
    expect(blows).toEqual([0, 1, 2]);
  });

  it("a Chorister sings back half of the hardest hit a card gave it, this turn only", () => {
    const s = fight("2_pool", ["ember", "flash", "fold", "fold", "fold", ...FILL], { hp: 300, lit: 1 }), light = play(s, "play:2:e1"), hard = play(light, "play:1:e1");
    const took = (from: GameState, to: GameState) => hps(from)[0]! - hps(to)[0]!, blow = (state: GameState) => shown(foes(state)[0]!);
    expect(marks(s)).toEqual({ echoes: 0 });
    expect([blow(light) - blow(s), blow(hard) - blow(s)]).toEqual([Math.floor(took(s, light) / 2), Math.floor(took(light, hard) / 2)]);
    expect(took(light, hard)).toBeGreaterThan(took(s, light));
    // The others heard nothing, and a lighter hit after it adds nothing.
    expect(foes(hard).slice(1).map(shown)).toEqual(foes(s).slice(1).map(shown));
    expect(marks(end(hard))).toEqual({ echoes: 0 });
  });

  it("the Blue Chime rings: every foe gains Flame as your second turn starts, and as each after it does", () => {
    const s = fight("2_pier", FILL, { hp: 300, lit: 1 }), grit = (state: GameState) => foes(state).map((e) => e.statuses["grit"] ?? 0);
    const two = play(s, "endTurn:");
    expect([grit(s), grit(two), grit(play(two, "endTurn:"))]).toEqual([[0, 0], [2, 2], [4, 4]]);
  });

  it("the Noon Eater takes Flame with a hit that hurts, and none through Block", () => {
    const s = fight("3_deep", ["tonight", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold"], { hp: 200 });
    const lit = play(s, "play:1", "endTurn:"), had = foes(lit)[0]!.statuses["grit"]!;
    expect(page(lit).statuses["grit"]).toBe(3);
    const eaten = play(lit, "endTurn:");
    expect(page(eaten).statuses["grit"]).toBe(0);
    expect(foes(eaten)[0]!.statuses["grit"]).toBe(had + 3);
  });
});

describe("the dark in Acts 2 and 3", () => {
  const flames = (s: GameState) => foes(s).map((e) => e.statuses["grit"] ?? 0);
  it("gives every foe Flame, and a lit lantern none", () => {
    const rooms = ["1_shore", "2_shore", "2_nave", "2_deep", "2_beacon", "3_shore", "3_kelp", "3_wake", "3_light"];
    expect(rooms.map((r) => flames(fight(r, FILL)))).toEqual([[0], [5], [3, 3], [3], [3], [8], [4, 4], [4, 4], [4]]);
    expect(rooms.flatMap((r) => flames(fight(r, FILL, { lit: 1 }))).every((n) => n === 0)).toBe(true);
  });
  it("shows in a foe's first blow, which lands with it", () => {
    const alone = fight("2_shore", FILL);
    const before = alone.run.hp, after = end(alone);
    expect(before - after.run.hp).toBe(shown(foes(alone)[0]!));
    expect(foes(after)[0]!.statuses["grit"]).toBe(5);
  });
});

describe("what comes of felling it", () => {
  it("a twin gets up again unless both fall in one turn", () => {
    const s = fight("1_lamps", ["flash", "flash", ...FILL, ...FILL], { foes: [5, 5] });
    const one = play(s, "play:1:e1");
    const back = end(one);
    expect([...names(back)].sort()).toEqual(["Port", "Starboard"]);
    expect(Math.max(...hps(back))).toBe(18);
    expect(play(one, "play:2:e2").screen.screen).not.toBe("encounter");
  });

  it("the Buoy King gets up once, if you hold exactly 1 energy as he falls", () => {
    const s = fight("1_beacon", ["flash", "flash", "lens", "lens", "lens", ...FILL], { foes: [5] });
    expect(marks(s)).toEqual({ rights: null });
    expect(play(s, "play:1:e1").screen.screen).not.toBe("encounter");
    const one = play(fight("1_beacon", ["lens", "lens", "flash", "flash", "flash", ...FILL]), "play:1:e1", "play:2:e1");
    expect(page(one).energy).toBe(1);
    expect(marks(one)).toEqual({ rights: 60 });
    foesOf(one)[0]!.hp = 5;
    const up = play(one, "play:3:e1");
    expect([names(up), hps(up), marks(up)]).toEqual([["The Buoy King"], [60], {}]);
    // He is there at once: he can be struck, and he strikes as the turn ends.
    const uid = foes(up)[0]!.uid;
    expect(hps(play(up, `play:4:e${uid}`))).toEqual([55]);
    expect(end(up).run.hp).toBeLessThan(up.run.hp);
    // And the second time he stays down, on 1 as well.
    foesOf(up)[0]!.hp = 5;
    expect(play(up, `play:4:e${uid}`).screen.screen).not.toBe("encounter");
  });

  it("the Rose Window breaks in two at half, each with what is left, and one great blow leaves nothing", () => {
    const s = fight("2_window", ["flash", "diver", ...FILL], { foes: [84] });
    const broken = play(s, "play:1:e1");
    expect(names(broken)).toEqual(["Pane", "Pane"]);
    expect(hps(broken)).toEqual([79, 79]);
    // The halves are said to sit this turn out, and do.
    expect(marks(broken)).toEqual({ new: null });
    const next = play(broken, "endTurn:");
    expect(next.run.hp).toBe(broken.run.hp);
    expect(marks(next)).toEqual({});
    expect(play(fight("2_window", ["diver", ...FILL], { foes: [12] }), "play:1:e1").screen.screen).not.toBe("encounter");
  });

  it("the Rose Window breaks by Bleeding too, before it can strike", () => {
    const s = fight("2_window", [...FILL, ...FILL], { foes: [90] });
    foesOf(s)[0]!.statuses.bleeding = 10;
    expect(page(s).incoming.afterBlock).toBe(0);
    const next = play(s, "endTurn:");
    expect(names(next)).toEqual(["Pane", "Pane"]);
    expect(hps(next)).toEqual([80, 80]);
    expect(next.run.hp).toBe(s.run.hp);
  });

  it("the Rose Window breaks by the Bleeding a card brings on, in your own turn", () => {
    const s = fight("2_window", ["barb", ...FILL], { foes: [102] });
    Object.assign(foesOf(s)[0]!, { maxHp: 200 });
    const next = play(s, "play:1:e1");
    expect(names(next)).toEqual(["Pane", "Pane"]);
    expect(hps(next)).toEqual([97, 97]);
    expect(play(next, "endTurn:").run.hp).toBe(s.run.hp);
  });

  it("two Droplets left standing at the end of your next turn are a Moon Drop again, with their health and Bleeding, and it strikes", () => {
    const s = fight("3_pool", ["flash", ...FILL, ...FILL], { foes: [5, 5], hp: 200 });
    foesOf(s).splice(1, 1);
    const split = play(s, "play:1:e1");
    expect(names(split)).toEqual(["Droplet", "Droplet"]);
    // They came in this turn, so this turn's end leaves them two.
    const next = play(split, "endTurn:");
    expect(names(next)).toEqual(["Droplet", "Droplet"]);
    expect(next.run.hp).toBe(split.run.hp);
    foesOf(next).forEach((e, i) => { e.hp = 10 + i; e.statuses.bleeding = 2 * i; });
    const told = page(next).incoming.total, says = plateOf(next)["joins"], whole = play(next, "endTurn:");
    expect(names(whole)).toEqual(["Moon Drop"]);
    expect(hps(whole)).toEqual([21 - 2]);
    expect(told).toBeGreaterThan(0);
    expect(says).toContain(`${told} damage`);
    // Its blow, and the 2 Bleeding that come with it.
    expect(whole.run.hp).toBe(next.run.hp - told - 2);
    // Held by Dead Calm, what they become is held too: it struck a guest for 17 (2026-12-23).
    const calm = laid.quiet(structuredClone(next));
    expect(plateOf(calm)["joins"]).toContain("It makes no move.");
    expect(end(calm).run.hp).toBe(calm.run.hp);
    // One that will not live to move does not join.
    foesOf(next)[1]!.statuses.bleeding = 11;
    expect(names(play(next, "endTurn:"))).toEqual(["Droplet"]);
  });

  it("a Moon Drop leaves two Droplets", () => {
    expect(names(play(fight("3_pool", ["flash", ...FILL], { foes: [5] }), "play:1:e1")).sort()).toEqual(["Droplet", "Droplet", "Moon Drop"]);
    // They come out of its fall, so there is no winning before them: the text page counts them with those to beat.
    const says = (state: GameState) => renderObservation(observe(game, state));
    expect(says(fight("3_pool", ["flash", ...FILL]))).toContain("Beat the 2 standing, and the 5 that come as they fall, to win the fight.");
    expect(says(play(fight("3_pool", ["flash", ...FILL], { foes: [5] }), "play:1:e1"))).toContain("Beat the 3 standing, and the 3 that come as they fall, to win the fight.");
  });

  it("the fewer the Sprats, the softer each one hits", () => {
    const s = fight("1_nets", ["flash", ...FILL], { foes: [5] });
    const [, ...rest] = foes(s).map(shown);
    expect(foes(play(s, "play:1:e1")).map(shown)).toEqual(rest.map((n) => n - 1));
  });

  it("a Dewbell burns for each that falls beside it, and the Precentor's choir leaves with him", () => {
    const pool = fight("1_pool", ["flash", ...FILL], { foes: [30, 5] });
    expect(foes(play(pool, "play:1:e2"))[0]!.statuses["grit"]).toBe(2);
    const choir = fight("2_stalls", ["flash", ...FILL], { foes: [5] }), there = foes(choir).map((e) => e.uid);
    expect(foes(play(choir, "play:1:e1")).filter((e) => there.includes(e.uid))).toEqual([]);
  });
});

describe("a boss in its shapes", () => {
  it("comes back as something else, which only Bleeding hurts until your next turn and which strikes this one", () => {
    const s = fight("2_beacon", ["flash", "flash", "flash", "sweep", "fold", ...FILL], { foes: [5] });
    const risen = play(s, "play:1:e1");
    expect(names(risen)).toEqual(["Chorister", "Chorister", "Chorister"]);
    expect(marks(risen)).toHaveProperty("rising");
    expect(hps(play(risen, "play:4"))).toEqual(hps(risen));
    // Regression (a test player, 2026-12-23): the sign said nothing hurts it, and Fishhook's Bleeding took 14 from it and 11 more as it moved.
    expect(plateOf(risen)["rising"]).toMatch(/only Bleeding hurts it, and nothing you set/);
    const bled = structuredClone(risen);
    for (const e of foesOf(bled)) e.statuses.bleeding = 4;
    expect(hps(end(bled))).toEqual(hps(risen).map((n) => n - 4));
    expect(foes(risen).map(shown).every((n) => n > 0)).toBe(true);
    const next = end(risen);
    expect(marks(next)).not.toHaveProperty("rising");
    if (next.screen.screen !== "encounter") throw new Error("no fight");
    for (const e of next.screen.enc.enemies) e.hp = 1;
    const sweep = structuredClone(next);
    if (sweep.screen.screen !== "encounter") throw new Error("no fight");
    sweep.screen.enc.piles.hand.push({ ...sweep.screen.enc.piles.hand[0]!, uid: cardUid(4) });
    sweep.screen.enc.piles.discard = sweep.screen.enc.piles.discard.filter((c) => c !== cardUid(4));
    expect(names(play(sweep, "play:4"))).toEqual(["The Great Bell"]);
  });

  // Regression (a first player, 2026-12-22): Dawn Chorus felled two forms of the last boss while the hand was still being drawn.
  it("is not hurt by what lands as your next turn begins, or as you draw", () => {
    const s = laid.play(laid.fight(["chorus", "beam", ...FILL, ...FILL, ...FILL], { room: "2_beacon", foes: [1], relics: ["chart"] }), "play:1", "play:2:e1");
    const risen = laid.page(s).enemies.map((e) => e.hp);
    expect(names(s)).toEqual(["Chorister", "Chorister", "Chorister"]);
    const next = laid.play(s, "endTurn:");
    expect(laid.hand(next)).toHaveLength(7);
    expect(laid.page(next).enemies.map((e) => e.hp)).toEqual(risen);
    expect(marks(next)).not.toHaveProperty("rising");
  });

  // A reading's player (2026-12-22) left Mother of Bells at 1 health for a hundred turns behind three Cocoons: she never grew, and Pip's Flame did.
  it.each(["1_yard", "1_quay", "1_fog", "2_doors", "2_beacon", "2_organ", "2_choirs", "3_beacon", "3_light", "3_chambers", "3_whale"])("cannot be waited out: %s", (room) => {
    let state = fight(room, FILL, { hp: 9999 });
    const shadows = () => page(state).hand.filter((c) => c.card === cardKey("shadow")).length;
    const turns = Array.from({ length: 24 }, () => {
      const seen = { blow: foes(state).reduce((n, e) => n + shown(e), 0), shadows: shadows() };
      state = play(state, "endTurn:");
      return seen;
    });
    const most = (part: typeof turns, of: "blow" | "shadows") => Math.max(...part.map((t) => t[of]));
    const early = turns.slice(0, 6), late = turns.slice(-6);
    expect(most(late, "blow") >= most(early, "blow") + 6 || most(late, "shadows") >= 3).toBe(true);
  });
  it("the Eclipse's second shape is the one your light calls", () => {
    const s = fight("3_beacon", ["flash", "sweep", "fold", "fold", "fold"], { foes: [5], lit: 1 });
    expect(names(play(s, "play:1:e1"))).toEqual(["The Diamond Ring"]);
    expect(names(play(s, "play:3", "play:4", "play:5", "play:1:e1"))).toEqual(["Totality"]);
  });
  it("the Last Dark puts out half your Flame as each of your turns starts, and its plate says how much", () => {
    /** One blow fells the shape that stands. */
    const fell = (state: GameState): GameState => {
      foesOf(state)[0]!.hp = 1;
      const flash = page(state).hand.find((c) => c.name === "Flash")!.uid;
      return play(state, observe(game, state).legal.map((l) => l.key).find((k) => k.startsWith(`play:${flash}:`))!);
    };
    const flashes = Array.from({ length: 10 }, () => "flash");
    const ring = play(fell(fight("3_beacon", [...flashes, ...FILL, ...FILL], { hp: 900, lit: 7 })), "endTurn:");
    const dark = fell(ring);
    expect(names(dark)).toEqual(["The Last Dark"]);
    const had = page(dark).statuses["grit"]!;
    expect(had).toBeGreaterThan(4);
    expect(marks(dark)).toMatchObject({ dims: Math.floor(had / 2) });
    // The Jar keeps every energy, so the wick does not light on the way.
    expect(page(play(dark, "endTurn:")).statuses["grit"]).toBe(had - Math.floor(had / 2));
  });
});

describe("the Shipwright, who boards up with what you gain", () => {
  const blocks = (state: GameState): number => foes(state)[0]!.block;
  const yard = (deck: readonly string[], set: Setup = {}): GameState => fight("1_yard", [...deck, ...FILL, ...FILL], { hp: 900, ...set });
  /** Its Block now, without playing the turns that led to it. */
  const boarded = (state: GameState, n: number): GameState => { (state.screen as unknown as { enc: { enemies: { block: number }[] } }).enc.enemies[0]!.block = n; return state; };
  /** On to the turn whose plate shows this move. */
  const until = (state: GameState, move: string): GameState => { while (foes(state)[0]!.intent!.name !== move) state = play(state, "endTurn:"); return state; };

  it("nails on as much as you gain, from a card, from one that happens twice and from a relic", () => {
    const s = yard(["fold", "fold", "twins", "fold", "flash"]);
    expect([marks(s), blocks(s)]).toEqual([{ nails: null }, 0]);
    const one = play(s, "play:1");
    expect([blocks(one), page(one).block]).toEqual([6, 6]);
    expect(blocks(play(one, "play:3", "play:2"))).toBe(18);
    const id = caseId("moth_1_yard");
    const limpet = newRun(game, { seed: seed(1), difficulty: "hard", relics: [relicId("moth_shell")] });
    startEncounter({ game, state: limpet, log: createLog(false) }, { caseId: id, soured: false, street: null });
    expect([blocks(limpet), page(limpet).block]).toEqual([10, 10]);
  });

  it("keeps it through its own turn, and adds what its own move gives it", () => {
    const s = end(play(yard(["fold", "fold", "fold", "fold", "fold"]), "play:1"));
    expect([blocks(s), foes(s)[0]!.intent!.name]).toEqual([6, "Plank up"]);
    const own = foes(s)[0]!.intent!.parts.find((p) => p.part === "block")!;
    expect(blocks(end(s))).toBe(6 + (own as { amount: number }).amount);
  });

  it("is hurt by Bleeding under its planks", () => {
    const s = boarded(yard(["salt", "fold", "fold", "fold", "fold"]), 200);
    const next = end(play(s, "play:1:e1"));
    expect(hps(next)[0]).toBeLessThan(hps(s)[0]!);
    expect(blocks(next)).toBe(200 - (blocks(s) - blocks(play(s, "play:1:e1"))));
  });

  it("comes down the slip with what is nailed on, and plate and mark follow every plank", () => {
    const s = until(yard(["fold", "fold", "fold", "fold", "fold"]), "Down the slip");
    const bare = shown(foes(boarded(s, 0))[0]!);
    const at = (n: number) => { boarded(s, n); return { blow: shown(foes(s)[0]!), more: marks(s)["planks"] }; };
    expect(at(0).more).toBe(0);
    expect(at(1)).toEqual({ blow: bare, more: 0 });
    expect(at(30).more).toBe(15);
    expect(at(30).blow).toBeGreaterThan(bare + 14);
    end(boarded(s, 30));
    // What you gain now is in the blow before you end the turn, and what you knock off is out of it.
    const fold = page(s).hand.find((c) => c.name === "Cocoon")!.uid;
    const more = play(boarded(s, 10), `play:${fold}`);
    expect(blocks(more)).toBe(16);
    expect(shown(foes(more)[0]!)).toBeGreaterThan(at(10).blow);
    end(more);
  });
});

// The Shoal was a room of every act, and a guest took three fights for the same one met again (2026-12-22).
describe("the Whale, who swallows your cards", () => {
  /** The two on top go down as the turn starts; the next five are the hand. */
  const whale = (under: readonly string[], hand: readonly string[], ...rest: readonly string[]): GameState =>
    plain(fight("3_whale", [...under, ...hand, ...rest], { lit: 1, hp: 400 }));
  const cards = (state: GameState): string[] => page(state).hand.map((c) => c.name);
  /** Leaves it this much to lose until they come up. */
  const near = (state: GameState, left: number): GameState => {
    const e = foesOf(state)[0]!;
    e.hp -= marks(state)["swallows"]! - left;
    return state;
  };

  it("has two more as each of your turns starts, says which, and hits harder for each it holds", () => {
    const s = whale(["flash", "sweep"], FILL, "lens", "spark", ...FILL, ...FILL), all = foes(s)[0]!;
    expect(cards(s)).toEqual(Array.from({ length: 5 }, () => "Cocoon"));
    expect(marks(s)).toMatchObject({ swallows: 80, belly: 2 });
    expect(plateOf(s)["belly"]).toMatch(/^Flash, Sweep\. It hits 6 harder for them\./);
    const later = end(s);
    expect(marks(later)).toMatchObject({ swallows: 80, belly: 4 });
    expect(plateOf(later)["belly"]).toMatch(/^Flash, Sweep, Lens, Sparks\. It hits 12 harder/);
    // The plate's number falls as they come up, before you end your turn.
    const free = play(near(whale(["flash", "sweep"], ["flash", ...FILL]), 5), "play:3:e1");
    expect(shown(all) - shown(foes(free)[0]!)).toBe(6 * all.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits : 0), 0));
    end(free);
  });

  it("gives them all back to your hand once it has lost 80, by one hit, between two of a card or by a card that happens twice", () => {
    for (const [card, left] of [["flash", 5], ["spark", 4], ["spark", 9], ["sweep", 1]] as const) {
      const s = near(whale(["lens", "diver"], [card, "fold", "fold", "fold", "fold"], ...FILL), left), hp = hps(s)[0]!;
      const after = play(s, legalOf(s).find((k) => k.startsWith("play:3"))!);
      expect(cards(after), card).toEqual(["Cocoon", "Cocoon", "Cocoon", "Cocoon", "Lens", "Dive"]);
      expect(marks(after)).toEqual({ swallows: 80 - (hp - hps(after)[0]! - left), returns: 4 });
    }
    const short = near(whale(["lens", "diver"], ["flash", ...FILL]), 6);
    expect(marks(play(short, "play:3:e1"))).toMatchObject({ swallows: 1, belly: 2 });
    const twice = near(whale(["lens", "diver"], ["twins", "flash", "fold", "fold", "fold"], ...FILL), 6);
    expect(cards(play(twice, "play:3", "play:4:e1")).slice(-2)).toEqual(["Lens", "Dive"]);
  });

  it("gives them back once for each 80, and keeps count through a blow that passes one", () => {
    const s = laid.withEnergy(near(whale(["lens", "diver"], ["sweep", "sweep", "sweep", "fold", "fold"], ...FILL, ...FILL), 8), 9);
    const one = play(s, "play:3");
    expect(marks(one)).toMatchObject({ swallows: 75 });
    const next = end(one);
    expect(marks(next)).toMatchObject({ swallows: 75, belly: 2 });
  });

  it("gives them back as your turn starts where it bled past the 80 on its own, and strikes first with what its plate showed", () => {
    const s = near(whale(["lens", "diver"], FILL, ...FILL, ...FILL), 3);
    foesOf(s)[0]!.statuses.bleeding = 4;
    const next = end(s);
    expect(cards(next).slice(0, 2)).toEqual(["Lens", "Dive"]);
    expect(cards(next)).toHaveLength(7);
    expect(marks(next)).toMatchObject({ belly: 2 });
  });

  it("takes no more than lie in the draw pile, so there is always a hand to draw", () => {
    let s = fight("3_whale", ["flash", "sweep", ...FILL, "lens"], { hp: 9999, lit: 1 });
    for (let turn = 0; turn < 6; turn++) {
      s = play(s, "endTurn:");
      expect(page(s).hand).toHaveLength(5);
    }
  });

  it("swallows you as it falls: what it still holds is in your hand for nothing, and stays there", () => {
    const s = whale(["lens", "diver"], ["flash", ...FILL], ...FILL);
    foesOf(s)[0]!.hp = 5;
    const inside = play(s, "play:3:e1");
    expect(names(inside)).toEqual(["Rib", "Rib", "Rib", "The Swallowed Eclipse"]);
    expect(page(inside).hand.slice(-2).map((c) => [c.name, c.cost])).toEqual([["Lens", 0], ["Dive", 0]]);
    expect(new Set(foes(inside).slice(0, 3).map((e) => e.intent!.name)).size).toBe(3);
    for (const e of foes(inside).slice(0, 3)) expect(plateOf(s)["returns"]).toContain(`One Rib opens with ${e.intent!.text}.`);
    expect(plateOf(s)["returns"]).toContain(`The Swallowed Eclipse opens with ${foes(inside)[3]!.intent!.text}.`);
    expect(cards(end(inside)).slice(0, 2)).toEqual(["Lens", "Dive"]);
  });

  it("a dark lantern's Flame is shared by the four inside, not given to each", () => {
    const s = laid.withEnergy(plain(fight("3_whale", ["lens", "diver", "flash", ...FILL], { lit: 0, hp: 400 })), 9);
    const flame = (state: GameState): readonly number[] => foes(state).map((e) => e.statuses.grit ?? 0);
    const [outside] = flame(fight("3_whale", FILL, { lit: 0, hp: 400 }));
    foesOf(s)[0]!.hp = 5;
    const inside = flame(play(s, "play:3:e1"));
    expect(inside).toHaveLength(4);
    expect(inside.reduce((a, b) => a + b)).toBe(outside);
  });

  describe("and its Heart", () => {
    const heart = (...hand: readonly string[]): GameState => {
      const s = laid.withEnergy(plain(fight("3_whale", ["flash", "flash", "flash", ...FILL, ...hand, ...FILL], { lit: 1, hp: 900 })), 0);
      foesOf(s)[0]!.hp = 5;
      return laid.withEnergy(plain(play(s, "play:3:e1", "endTurn:")), 12);
    };
    const uid = (state: GameState, name: string): number => page(state).hand.find((c) => c.name === name)!.uid;

    it("takes half while a Rib stands, and all once the last is down, in the middle of a card too", () => {
      const s = heart("sweep", "spark", "flash", "flash"), at = uid(s, "Sweep");
      for (const e of laid.enc(s).enemies) e.block = 0;
      expect(marks(s, 3)).toMatchObject({ caged: 3 });
      expect(hps(play(s, `play:${at}`)).map((n, i) => hps(s)[i]! - n)).toEqual([13, 13, 13, 7]);
      expect(hps(s)[3]! - hps(play(s, `play:${uid(s, "Sparks")}:e5`))[3]!).toBe(6);
      for (const e of foesOf(s).slice(0, 3)) e.hp = 13;
      const bare = play(s, `play:${at}`);
      expect(names(bare)).toEqual(["The Swallowed Eclipse"]);
      expect(hps(s)[3]! - hps(bare)[0]!).toBe(13);
      expect(marks(bare)).toMatchObject({ caged: 0 });
      expect(hps(bare)[0]! - hps(play(bare, `play:${uid(bare, "Sparks")}:e5`))[0]!).toBe(9);
    });

    it("strikes once more for each Rib that has fallen, as its plate shows at once, and all of them leave with it", () => {
      const s = heart("flash", "flash", "sweep"), hits = (state: GameState): number => foes(state).at(-1)!.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits : 0), 0);
      foesOf(s)[0]!.hp = 5;
      const one = play(s, legalOf(s).find((k) => k.endsWith(":e2"))!);
      expect([names(one).length, hits(one) - hits(s)]).toEqual([3, 1]);
      end(one);
      foesOf(one)[2]!.hp = 1;
      expect(play(one, legalOf(one).find((k) => k.endsWith(":e5"))!).screen.screen).not.toBe("encounter");
    });
  });
});

it("no room goes by the name of another, or of a card, a relic or a foe", () => {
  const { cases, cards, relics, enemies } = game.content;
  const names = [cases, cards, relics, enemies].flatMap((all) => Object.values(all).map((d: { readonly name: string }) => d.name));
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});

it.each(["regular", "hard"] as const)("no foe stands in more than a third of a coast's fights, on %s", (difficulty) => {
  for (const act of [1, 2, 3]) {
    const fights = Object.values(game.content.cases).filter((c) => c.act === act);
    const often = new Map<string, number>();
    for (const f of fights) for (const e of new Set([...f.enemies.map((x) => x.enemy as string), ...(roomOn(f, difficulty)?.then ?? []).flat() as string[]])) often.set(e, (often.get(e) ?? 0) + 1);
    for (const [e, n] of often) expect(n * 3, e).toBeLessThanOrEqual(fights.length);
  }
});

// The owner's side, 2026-12-24: Hard was won too often from Act 2 on, and Regular stays as it is.
it("on Hard more come after the first in the rooms of two and three, and Act 1 and Regular are as they were", () => {
  const rooms = Object.values(game.content.cases).filter((c) => c.tier === "normal"), waves = (c: (typeof rooms)[number], on: "regular" | "hard") => (roomOn(c, on)?.then ?? []).length;
  for (const c of rooms) expect([c.id, waves(c, "hard") >= waves(c, "regular"), c.act !== 1 || waves(c, "hard") === 0]).toEqual([c.id, true, true]);
  expect(rooms.filter((c) => c.act === 2 && waves(c, "hard") === 0)).toEqual([]);
  expect(rooms.filter((c) => c.act === 2 && c.enemies.length > 1 && waves(c, "regular") > 0)).toEqual([]);
});

describe("a second wave", () => {
  const down = (state: GameState): GameState => { for (const e of foesOf(state)) e.hp = 1; return state; };

  // Three first players of three felled the foes that stood alone before those had moved (2026-12-22).
  it("comes once the first has fallen, as its plate said; in an ordinary fight your next card strikes it behind its Block, and it makes no move that turn", () => {
    const s = down(fight("2_shore", Array.from({ length: 10 }, () => "flash")));
    expect(plateOf(s)["next"]).toMatch(/^When it falls, the Wax Acolyte \(\d+ health\) comes with \d+ Block, or with none if you have 1 energy left then\. It makes no move that turn\. Wax Acolyte: Hits half as hard if you end your turn with energy left\.$/);
    // Regression (a test player, 2026-12-22): Fireflies thrown at an Urchin just in were paid for one by one, its rule untold.
    expect(plateOf(fight("3_shoal", ["flash"]))["next"]).toMatch(/Black Urchin: Each hit from a card you play pricks you for \d+\.$/);
    const after = play(s, "play:1:e1");
    expect(names(after)).toEqual(["Wax Acolyte"]);
    expect(plateOf(s)["next"]).toContain(`(${foes(after)[0]!.maxHp} health) comes with ${foes(after)[0]!.block} Block`);
    expect(foes(play(after, "play:2:e2"))[0]!.block).toBeLessThan(foes(after)[0]!.block);
    const next = play(after, "endTurn:");
    expect(next.run.hp).toBe(after.run.hp);
    expect(plateOf(next)["next"]).toBeUndefined();
    expect(foes(next)[0]!.block).toBe(foes(after)[0]!.block);
    expect(foes(play(next, "play:6:e2"))[0]!.block).toBeLessThan(foes(next)[0]!.block);
    const last = end(next);
    expect(last.run.hp).toBeLessThan(next.run.hp);
  });

  // The light was asked for only as a fight ended, and cost a strong deck nothing but filler cards (three guests, 2026-12-23).
  it("comes without Block where the last of the first fell on 1 energy, in your turn or after it", () => {
    const holds = (state: GameState, energy: number): void => void ((state.screen as unknown as { enc: { player: { energy: number } } }).enc.player.energy = energy);
    const block = (energy: number, relic?: string) => {
      const s = down(fight("2_shore", Array.from({ length: 10 }, () => "flash")));
      if (relic !== undefined) s.run.relics.push(relicId(relic));
      holds(s, energy);
      return foes(play(s, "play:1:e1"))[0]!.block;
    };
    const behind = block(3);
    expect(behind).toBeGreaterThan(0);
    expect([block(0), block(1), block(2), block(2, "moth_doublewick")]).toEqual([behind, 0, behind, 0]);
    // Left to bleed out: what the turn ended on counts.
    const bled = (energy: number) => {
      const s = down(fight("2_shore", FILL));
      foesOf(s)[0]!.statuses.bleeding = 5;
      holds(s, energy);
      return foes(end(s))[0]!.block;
    };
    expect([bled(1), bled(2)]).toEqual([0, behind]);
  });

  // With 1 energy asked for in every room, each of these fights was the same sum as its end (three guests of three, 2026-12-23).
  it("comes without Block for cards or Block held back, where that is what the room asks, and the plate says which", () => {
    const FLASH = Array.from({ length: 10 }, () => "flash");
    const opened = (room: string) => down(fight(room, FLASH));
    const comes = (state: GameState, key: string) => foes(play(state, key)).at(-1)!.block;
    const cards = (n: number) => {
      const s = opened("2_shoal"), { piles } = (s.screen as unknown as { enc: { piles: { hand: unknown[] } } }).enc;
      piles.hand.length = n + 1;
      return comes(s, "play:1:e1");
    };
    expect(plateOf(opened("2_shoal"))["next"]).toContain("or with none if you hold 2 or more cards then.");
    expect([cards(3), cards(2)]).toEqual([0, 0]);
    expect(cards(1)).toBeGreaterThan(0);
    const block = (n: number) => {
      const s = opened("2_mast");
      (s.screen as unknown as { enc: { player: { block: number } } }).enc.player.block = n;
      return comes(s, "play:1:e1");
    };
    expect(plateOf(opened("2_mast"))["next"]).toContain("or with none if you have 15 or more Block then.");
    expect(block(15)).toBe(0);
    expect(block(14)).toBeGreaterThan(0);
    // Left to bleed out: the cards your turn ended with count, and not the empty hand of the foes' turn.
    const bled = opened("2_shoal");
    foesOf(bled)[0]!.statuses.bleeding = 5;
    expect(foes(end(bled))[0]!.block).toBe(0);
  });

  // A guest's Open the Sluice came again as a turn began and felled the Gargoyle; what came could not be hurt and did
  // not move all that turn, and there was nothing to do but end it (2026-12-22).
  it("can be hurt that turn where the first fell as your turn began, and moves at its end", () => {
    const s = down(fight("2_shore", ["ripples", ...FILL.slice(1), ...FILL.map(() => "flash")]));
    foesOf(s)[0]!.hp = 9999;
    const set = play(s, "play:1");
    foesOf(set)[0]!.hp = 1;
    const turn = end(set);
    expect(names(turn)).toEqual(["Wax Acolyte"]);
    expect(plateOf(turn)["rising"]).toBeUndefined();
    const card = page(turn).hand.find((c) => c.name === "Flash")!.uid;
    expect(foes(play(turn, `play:${card}:e2`))[0]!.block).toBeLessThan(foes(turn)[0]!.block);
    expect(end(turn).run.hp).toBeLessThan(turn.run.hp);
  });

  // Two guests met such a blow unwarned: 42 at the Drowned Organ, and 55 at 19 health from the light come on (2026-12-22).
  it("says before it what each that strikes at once will strike with, and strikes with that", () => {
    for (const room of ["2_deep", "2_stalls", "2_beacon", "2_organ", "3_beacon", "3_light", "3_whale"]) for (const lit of [0, 2]) {
      const s = down(fight(room, ["flash", "flash", "flash", "flash", "flash", ...FILL], { lit }));
      const told = plateOf(s)["next"] ?? plateOf(s)["returns"]!;
      const after = play(s, "play:3:e1");
      const move = plateOf(after)["answers"] ?? page(after).enemies[0]!.intent!.text;
      expect(told, room).toContain(move);
    }
  });

  // A newcomer on Hard met the last boss's three shapes unwarned; a sentence on the page told them, till the sign got its number (2026-12-25).
  it("says by its sign how many are still to come, and that many come", () => {
    const signed = (s: GameState): number => ((page(s).mech as { foes: FoesView }).foes.foes[foes(s)[0]!.uid] ?? []).find((m) => m.id === "next" || m.id === "returns")?.n ?? 0;
    for (const [room, n] of [["2_deep", 1], ["2_beacon", 4], ["2_organ", 4], ["3_beacon", 2], ["3_light", 2], ["3_whale", 4]] as const) {
      const s = down(fight(room, ["flash", "flash", "flash", "flash", "flash", ...FILL]));
      expect(signed(s), `${room} ${names(s).join()}`).toBe(n);
      const met = new Set(foes(s).map((e) => e.uid)), after = play(s, "play:3:e1");
      const came = foes(after).filter((e) => !met.has(e.uid)).length;
      expect(came, room).toBeGreaterThan(0);
      expect(signed(after), room).toBe(n - came);
    }
  });

  // One, two or three cards a turn, always the number that left the Organist at Rest, held a fight still for fifty turns (2026-12-23).
  it("strikes with every move of a foe whose move your cards choose", () => {
    const chosen = Object.values(built.content.enemies).filter((e) => (e.mech?.["foes"] as readonly { is: string }[] | undefined)?.some((t) => t.is === "dial"));
    expect(chosen.map((e) => e.name).sort()).toEqual(["Bottlecap", "Star Dial", "The Organist"]);
    for (const e of chosen) for (const a of e.pattern.actions) expect(JSON.stringify(a), `${e.name}: ${a.name}`).toContain('"op":"attack"');
  });

  // Rest was told of the Organist, and a guest's Sea Wall felled the one before him as the turn ended: he came with Bass, for 37 (2026-12-22).
  it("says of one that turns with each card what it comes with on the next, and what if your turn's end brings it", () => {
    const eels = down(play(down(fight("2_organ", Array.from({ length: 20 }, () => "flash"), { hp: 500 })), "play:1:e1", "endTurn:"));
    const s = [1, 2].reduce((at) => play(at, legalOf(at).find((k) => k.startsWith("play:"))!), eels);
    const [, next, late] = plateOf(s)["next"]!.match(/If your next card fells this, the Organist opens with (.+?)\. If you play no more cards: (.+?)\./)!;
    expect(next).not.toBe(late);
    expect(page(play(s, legalOf(s).find((k) => k.startsWith("play:"))!)).enemies[0]!.intent!.text).toBe(next);
  });

  it("strikes at once in a hard fight, and says so before", () => {
    const s = down(fight("2_deep", ["flash", "flash", "flash", "flash", "flash", ...FILL]));
    expect(plateOf(s)["next"]).toMatch(/^When it falls, the Choir Gull \(\d+ health\) comes\. If that is on your turn, it strikes at once, and only Bleeding hurts it until your next hand\./);
    const after = play(s, "play:1:e1");
    expect(names(after)).toEqual(["Choir Gull"]);
    expect(end(after).run.hp).toBeLessThan(after.run.hp);
  });

  // A guest who was told the Gull would strike at once kept 36 Block for it; the Ray had bled out on its own turn, and it did not (2026-12-22).
  it("does not strike in the turn of the foes in which the one before it bled out", () => {
    const s = down(fight("2_deep", FILL));
    s.screen.screen === "encounter" && (s.screen.enc.enemies[0]!.statuses.bleeding = 99);
    const after = end(s);
    expect(names(after)).toEqual(["Choir Gull"]);
    expect(after.run.hp).toBe(s.run.hp);
  });

  it("comes though those before it left with the one who led them", () => {
    const s = down(fight("2_stalls", ["flash", "flash", "flash", "flash", "flash", ...FILL]));
    expect(plateOf(s)["next"]).toMatch(/^When the Precentor falls, the others leave and 3 more Choristers \(\d+ health each\) come\. If that is on your turn, they strike at once, and only Bleeding hurts them until your next hand\./);
    const after = play(s, "play:1:e1");
    expect(names(after)).toEqual(["Chorister", "Chorister", "Chorister"]);
    expect(plateOf(after)["rising"]).toContain("only Bleeding hurts it");
  });

  it("comes with Flame while your lantern is dark, as those before it did", () => {
    const flame = (lit: number): number[] => {
      const s = down(fight("2_mast", ["flash", "flash", "flash", "flash", "flash", ...FILL], { lit }));
      return [s, play(s, "play:1:e1")].map((x) => foes(x)[0]!.statuses["grit"] ?? 0);
    };
    expect(flame(0)).toEqual([5, 5]);
    expect(flame(2)).toEqual([0, 0]);
  });
});

// Regression (a trial of 163 runs, 2026-12-23): Candlemas and The Undercroft were written 28 and 33 in 100 lighter, but
// the engine gave a hard room's share of health only to a foe of the hard kind, and neither room has one.
it("gives every foe of a room the health the room is written with, in a hard fight too", () => {
  const wrong: string[] = [];
  for (const c of Object.values(built.content.cases)) {
    const s = fight(c.id.replace("moth_", ""), []), share = (c.grows?.healthBps[0] ?? 10_000) / 10_000;
    for (const f of foes(s)) {
      const def = built.content.enemies[f.enemy]!, own = (def.hardBaseHp ?? def.hp) * (def.role === "elite" || def.role === "boss" ? built.content.economy.hard.eliteBossHp / 10_000 : 1);
      if (Math.abs(f.maxHp - own * share) > 1.5) wrong.push(`${c.name}: ${f.name} ${f.maxHp}, not ${own * share}`);
    }
  }
  expect(wrong).toEqual([]);
});

// Regression (a stranger who kept the lantern lit, 2026-12-23): "The next two groups each died in one turn." A room of the
// first act had the same health at its third stop and at its eighth, where the lantern gives three times the Flame.
it("makes the first act's ordinary rooms tougher towards its end, the small ones most, and leaves its first stops and the other acts as written", () => {
  const health = (room: string, day: number): number => {
    const s = fight(room, []);
    s.run.day = day;
    laid.begin(s, room);
    return foes(s).reduce((sum, f) => sum + f.maxHp, 0);
  };
  const rooms = Object.values(built.content.cases).filter((c) => c.act === 1 && c.tier === "normal").map((c) => c.id.replace("moth_", ""));
  expect(rooms.length).toBeGreaterThan(8);
  for (const room of rooms) {
    const [first, third, sixth, last] = [1, 3, 6, 8].map((day) => health(room, day)) as [number, number, number, number];
    expect(third, room).toBe(first);
    expect(last, room).toBeGreaterThanOrEqual(95);
    if (last > first) expect(sixth, room).toBeGreaterThan(first);
  }
  expect(["2_nave", "3_pool"].map((room) => health(room, 8))).toEqual(["2_nave", "3_pool"].map((room) => health(room, 1)));
});

// Six hard rooms had only the act's ordinary foes in them, and were dealt no more; now each has a foe of its own (2026-12-23).
describe("the hard rooms' own six", () => {
  const flashes = Array.from({ length: 12 }, () => "flash"), aimed = (state: GameState): string => legalOf(state).find((k) => k.startsWith("play:") && k.endsWith(":e1"))!;

  it("the White Horse takes half in your first turn and every other, all of it in between, and what is set for the next in full", () => {
    let s = fight("1_race", [...flashes, "ripples"]);
    const lost = (key: string): number => { const [a] = hps(s); s = play(s, key); return a! - hps(s)[0]!; };
    expect(lost("play:1:e1")).toBe(3);
    expect(plateOf(s)).toEqual({ wave: "Takes half this turn, and all of it next turn." });
    s = play(laid.quiet(s), "endTurn:");
    expect(plateOf(s)).toEqual({ tide: "Takes all of it this turn, and half next turn." });
    expect(lost(aimed(s))).toBe(5);
  });

  it("an egg hatches as your fourth turn starts, and Old Blackback is the angrier for each one broken", () => {
    let s = fight("1_roost", flashes, { hp: 400, foes: [5, 90, 20] });
    const anger = marks(s, 1)["mourns"];
    expect(names(s)).toEqual(["Gull's Egg", "Old Blackback", "Gull's Egg"]);
    s = play(s, "play:1:e1");
    expect([names(s), foes(s)[0]!.statuses["grit"]]).toEqual([["Old Blackback", "Gull's Egg"], anger]);
    s = play(s, "endTurn:", "endTurn:");
    expect(names(s)).toEqual(["Old Blackback", "Gull's Egg"]);
    s = play(s, "endTurn:");
    expect(names(s)).toEqual(["Old Blackback", "Bread Thief"]);
    // It leaves the shell; nobody has fallen.
    expect(foes(s)[0]!.statuses["grit"]).toBe(anger);
  });

  it("the Great Candle loses health and gains Flame as it moves, and can burn out by itself", () => {
    let s = fight("2_candles", flashes, { hp: 400, lit: 3 });
    const [hp] = hps(s);
    s = play(s, "endTurn:");
    expect([hp! - hps(s)[0]!, foes(s)[0]!.statuses["grit"]]).toEqual([marks(s)["burns"], 3]);
    foesOf(s)[0]!.hp = 10;
    expect(names(play(s, "endTurn:"))).toEqual(["Wax Acolyte"]);
  });

  it("the Sexton buries the last card you played, unless it is burned, and gives them back as it falls", () => {
    const deck = ["lens", "spark", "diver", "flash", "echo", "lens", "spark", "diver", "echo", "lens", "spark", "diver"];
    let s = fight("2_under", deck, { hp: 400, lit: 3 });
    s = play(s, "play:1:e1", "play:2:e1");
    expect(plateOf(s)["buries"]).toContain("Now: Sparks.");
    const burned = play(s, "play:4:e1");
    expect(plateOf(burned)["buries"]).not.toContain("Now:");
    expect(marks(play(laid.quiet(burned), "endTurn:"))).toMatchObject({ buries: 0 });
    s = play(laid.quiet(s), "endTurn:");
    expect([marks(s)["buries"], plateOf(s)["buries"]]).toEqual([1, expect.stringContaining("Buried so far: Sparks.")]);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const { hand, window, unseen, discard } = s.screen.enc.piles;
    expect([...hand.map((c) => c.uid), ...window, ...unseen, ...discard]).not.toContain(2);
    foesOf(s)[0]!.hp = 1;
    s = play(s, aimed(s));
    expect(page(s).hand.map((c) => c.uid as number)).toContain(2);
  });

  it("the Albatross is out of reach for the rest of the turn once it has lost its share", () => {
    let s = fight("3_rookery", flashes, { hp: 400, lit: 3 });
    const share = marks(s)["wing"]!;
    foesOf(s)[0]!.hp -= share - 4;
    expect(marks(s)).toEqual({ wing: 4 });
    s = play(s, "play:1:e1");
    expect(marks(s)).toEqual({ aloft: null });
    const [hp] = hps(s);
    s = play(s, "play:2:e1");
    expect(hps(s)[0]).toBe(hp);
    s = play(laid.quiet(s), "endTurn:");
    expect(marks(s)).toEqual({ wing: share });
  });

  it("under the Fallen Moon a turn draws two more and has one energy less", () => {
    const deck = Array.from({ length: 20 }, () => "spark"), plain = page(fight("3_rookery", deck, { lit: 3 })), moon = page(fight("3_sunk", deck, { lit: 3 }));
    expect([moon.hand.length - plain.hand.length, moon.energy - plain.energy]).toEqual([2, -1]);
  });
});
