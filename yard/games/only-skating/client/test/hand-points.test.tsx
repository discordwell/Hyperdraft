// The points a card in the hand names are the points it brings, where a place, a part or a sign makes more or less of them: each
// is read off its face, then played on a copy, and the line is looked at. Every card, in fights of every kind: truth.test.tsx.
//
// Regression (played at Lord Alabaster's, 2026-12-24): once a kind counted double its tricks said +39 in the hand and lay in the
// line for 78; the Shrine Nose, the Cracked Deck, the Twin Tail and the third trick at the Long Masks' were said nowhere on a card either.
// Run from yard/: node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hand-points.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, fight } from "../../content/keys.ts";
import { COLLECTION, DOWN } from "../../mechanics/line/spots-bosses.ts";
import { KINDS } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { edit, fightOf, lineIn, read } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { tricksFor } from "../../test/helpers/spots.ts";
import { done, named } from "./truth/hand.ts";

const wrong = (s: GameState, where: string): string[] => named(s).flatMap((c) => (c.says === null || c.says === c.brings ? [] : [`${where}: ${c.card} says ${c.says} and brings ${c.brings} (${c.text})`]));

const PLAIN = "a1-first-boots";
/** A trick of every kind, a plain card, and one of each sort that counts something. */
const SOME = ["ollie", "ollie_flip", "five_o", "nose_grab", "three_sixty", "nine_hundred", "carve", "dead_weight", "flip_out"] as const;
const dealt = (key: string, hand: readonly string[], more: FightOpts = {}, g = game): GameState => plantHand(g, fightOf(g, fight(key), [...hand, ...Array.from({ length: 12 }, () => "brace")], { hp: 300, difficulty: "hard", act: FIGHTS[key]!.act, ...more }), hand, 30);
/** So many tricks of this hand done first. */
function after(s: GameState, n: number): GameState {
  for (let i = 0; i < n; i++) {
    const g = gameForRun(game, s.run), tricks = lineIn(g, s).tricksThisTurn;
    const next = legalActions(g, s).filter((l) => l.action.t === "play").map((l) => step(g, s, l.action)).flatMap((r) => (r.ok ? [done(r.state)] : [])).find((t) => t.screen.screen === "encounter" && lineIn(g, t).tricksThisTurn > tricks);
    if (next === undefined) return s;
    s = next;
  }
  return s;
}

describe("where the points are raised", () => {
  /** Lord Alabaster's pool with all four pieces in it. */
  const down = (hand: readonly string[], more: FightOpts = {}): GameState => edit(game, dealt("a3-collection", hand, more), (es) => void (lineIn(game, es.state).spot.trick!.on = KINDS.map(() => DOWN)));
  it("at Lord Alabaster's a trick of a kind that is down says it all, and why", () => {
    const [flip] = named(dealt("a3-collection", ["kickflip"])), [twice] = named(down(["kickflip"]));
    expect(twice!.own).toBe(flip!.own * COLLECTION.counts);
    expect(twice!.brings).toBe(twice!.own);
    expect(flip!.raised).toBeUndefined();
    expect(twice!.raised).toBe("The ramp is down, so the points of flips count double.");
    expect(twice!.note).toContain(twice!.raised);
    expect(wrong(down(SOME), "all four down")).toEqual([]);
    expect(wrong(down(SOME, { parts: ["shrine_nose", "heavy_wheels", "locals_only"] }), "and parts")).toEqual([]);
    // The same card again counts half, and its half double.
    expect(wrong(plantHand(game, after(down(["kickflip"]), 1), ["kickflip"], 30), "again")).toEqual([]);
  });
  it("a trick done so often that no symbol of it is left has nothing of what a part gives a trick", () => {
    for (const card of ["double_take", ...SOME]) {
      let s = dealt(PLAIN, [card], { parts: ["heavy_wheels"] });
      for (let n = 0; n < 4; n++) {
        expect(wrong(s, `${card}, done ${n} times`)).toEqual([]);
        s = plantHand(game, after(s, 1), [card], 30);
      }
    }
  });
  it("one that waited in her hand tells how often it goes off, with all that does it again, and whatever else its stamp says", () => {
    const waited = (s: GameState, turns: number, style: string | null = null): GameState => edit(game, s, (es) => {
      const { piles } = es.enc, line = lineIn(game, es.state);
      if (style !== null) piles.habits.push(piles.hand.pop()!.uid);
      line.company = { ...line.company, waits: { uid: piles.hand[0]!.uid as number, turns } };
    });
    const parts: FightOpts = { parts: ["finders_keepers"] };
    const [twice] = named(waited(dealt(PLAIN, ["kickflip", "deja_vu"], parts), 5, "deja_vu")), [drops] = named(waited(dealt("a3-collection", ["kickflip"], parts), 1));
    expect([twice!.says, twice!.note]).toEqual([twice!.brings, "It has waited in your hand: it goes off seven times, and its numbers are for all seven."]);
    // The first flip there brings the ramp down, and that is on its stamp.
    expect(drops!.note).toMatch(/ramp.* It has waited in your hand: it goes off twice, and its numbers are for both\./);
    expect(drops!.says).toBe(drops!.brings);
  });
  it("the Masks' third trick is its own fourth where it happens twice, and one that ends as the third has half", () => {
    // It costs nothing, so the Twin Tail does it twice.
    const [plain] = named(dealt(PLAIN, ["white_knuckles"]));
    for (const [before, times, note] of [[2, 1.5, "counts twice once there is a fourth"], [1, 0.5, "scores nothing until you play a fourth"]] as const) {
      const [c] = named(edit(game, dealt("a3-masks", ["white_knuckles"], { parts: ["twin_tail"] }), (es) => void (lineIn(game, es.state).tricksThisTurn = before)));
      expect([c!.own, c!.brings]).toEqual([plain!.own * times * 2, plain!.own * times * 2]);
      expect(c!.note).toContain("It costs you nothing, so it happens twice, and its numbers are for both.");
      expect(c!.note).toContain(note);
    }
  });
  // Regression (dealt, 2026-12-24): the third trick there, a Double Take does the one before it as the turn's fourth, so it counts itself; it was stamped with nothing.
  it("and a third trick that does another as the fourth counts", () => {
    const s = after(dealt("a3-masks", ["kickflip", "ollie_180", "double_take"], { parts: ["heavy_wheels"] }), 2), [c] = named(s);
    expect([c!.card, c!.says, c!.brings > 0]).toEqual(["double_take", c!.brings, true]);
  });
  it("a trick done twice is hushed once: its card says which time, and brings the other", () => {
    for (const [before, note] of [[2, "The first time scores nothing."], [1, "The second time scores nothing."]] as const) {
      const [c] = named(edit(game, dealt("a1-under-hush", ["white_knuckles"], { parts: ["twin_tail"] }), (es) => void (lineIn(game, es.state).tricksThisTurn = before)));
      expect([c!.says, c!.brings]).toEqual([2, 2]);
      expect(c!.note).toContain(note);
    }
  });
  it("a trick with no symbol left is none that a room has seen: it is not stamped with nothing, and brings what it says", () => {
    let s = dealt(PLAIN, ["kickflip"]);
    for (let n = 0; n < 3; n++) s = plantHand(game, after(s, 1), ["kickflip"], 30);
    const [c] = named(edit(game, s, (es) => void (lineIn(game, es.state).heckled = true)));
    expect([c!.says, c!.brings > 0]).toEqual([c!.brings, true]);
    expect(c!.note).not.toContain("scores nothing");
  });
  it("one that she is short of energy for says what it costs her, and that it scores nothing all the same", () => {
    const [c] = named(edit(game, dealt("a1-under-hush", ["kickflip"], { parts: ["blood_tape"] }), (es) => (es.enc.player.energy = 0, void (lineIn(game, es.state).tricksThisTurn = 2))));
    expect([c!.own, c!.says, c!.brings]).toEqual([0, 0, 0]);
    expect(c!.note).toBe("You are short of energy: it costs you 3 health. Your next trick scores nothing.");
  });
  // Regression (2026-12-24, fights by chance): beside a sign against spins a spin the No board refuses said "you are hit for 2" and +24;
  // it is no trick to the sign, and brought nothing.
  it("under one of Old No's signs a trick that scores nothing says so, with the hit where there is one", () => {
    const OF = { spin: "three_sixty", grind: "five_o", hands: "nose_grab", flip: "kickflip" } as const, no = gameForRun(game, { tuning: "deal-no" });
    const at = (hand: readonly string[], g = game): GameState => { const s = dealt("a1-under-last", hand, {}, g); return g === game ? s : { ...s, run: { ...s.run, tuning: "deal-no" } }; };
    const kind = KINDS.find((k) => read(game, at(["brace"])).enc.enemies.some((e) => (e.enemy as string) === `no_${k}`))!, its = OF[kind];
    const [refused] = named(edit(no, at([its], no), (es) => void (lineIn(no, es.state).refused = kind)));
    expect([refused!.says, refused!.brings]).toEqual([0, 0]);
    expect(refused!.note).toMatch(/^This fight takes no .+: they score nothing\.$/);
    // Right after one of its own kind, before a room that has seen it: the sign hits her for it all the same.
    const heckled = edit(game, tricksFor(at([its]), [[2, kind]]), (es) => void (lineIn(game, es.state).heckled = true));
    const [both] = named(heckled);
    expect([both!.says, both!.brings]).toEqual([0, 0]);
    expect(both!.note).toMatch(/you are hit for \d+\. .*scores nothing\.$/);
  });
  it("and a plain card is raised by nothing", () => {
    const [ollie] = named(down(["ollie"]));
    expect([ollie!.raised, ollie!.own]).toEqual([undefined, ollie!.brings]);
  });
});
