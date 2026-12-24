// SCP-738 (mechanics/cage/foes/gold.ts): it hands back his first card each turn, and its hits grow as he plays
// that card again.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

const piles = (f: FoeFight) => read(f.s, f.game).enc.piles;
const inHand = (f: FoeFight, i: number): boolean => piles(f).hand.some((h) => h.uid === f.hand[i]);
const out = (f: FoeFight): readonly number[] => read(f.s, f.game).enc.turnState.out ?? [];
const back = (f: FoeFight, card: number, by = 0) => ({ foe: f.things[by], kind: "handsBack", on: { card: f.hand[card] } });
const grows = (f: FoeFight, n: number, i = 0) => ({ foe: f.things[i], kind: "harder", on: { thing: f.things[i] }, n });

describe("SCP-738", () => {
  it("has nerve 16 and push 5, and hits for 5, then 3 twice", () => {
    const f = foeFight(["gold"]);
    expect([read(f.s, f.game).enc.enemies[0]!.maxHp, lineOf(f, 0).push, moveOf(f, 0)]).toEqual([16, 5, "Small Print 5"]);
    expect(moveOf(foeFight([{ key: "gold", move: "Sign Here, and Here" }]), 0)).toBe("Sign Here, and Here 3x2");
  });

  it.each([[false, 1], [true, 2]] as const)("hands back his first card, and played again it costs %s: each hit grows by %i", (hard, n) => {
    const f = foeFight([{ key: "gold", move: "Sign Here, and Here" }, "monitor"], ["surprise", "surprise"], { hard });
    const one = playIn(f, 0, 1);
    expect([one.signs, one.said, inHand(one, 0), out(one)]).toEqual([[back(f, 0)], ["SCP-738 hands Surprise! back to you."], true, []]);
    expect(moveOf(one, 0)).toBe(moveOf(f, 0));
    const two = playIn(one, 0, 1);
    expect([two.signs, two.said, inHand(two, 0), out(two)]).toEqual([[grows(f, n)], [`SCP-738 hits ${n} harder from now on.`], false, [f.hand[0]]]);
    expect(moveOf(two, 0)).toBe(`Sign Here, and Here ${3 + n}x2`);
    // Both plays landed: 5 and a noise of 1 on the Monitor, twice.
    expect(frightOf(two.s, thingAt(two.s, 1, two.game), two.game)).toBe(12);
    expect(asShown(two).lost - asShown(one).lost).toBe(2 * n);
  });

  it("left in his hand, the card costs nothing", () => {
    const f = foeFight(["gold", "monitor"], ["duck", "duck"]);
    const g = playIn(playIn(f, 0), 1);
    expect([g.signs, inHand(g, 0), inHand(g, 1), moveOf(g, 0)]).toEqual([[], true, false, "Small Print 5"]);
  });

  it("grants one wish a turn, a new one the next, and its hits stay grown", () => {
    const f = playIn(playIn(foeFight(["gold", "monitor"], ["duck"]), 0), 0);
    expect(moveOf(f, 0)).toBe("Small Print 6");
    const next = asShown(f).after;
    expect(moveOf(next, 0)).toBe("Sign Here, and Here 4x2");
    const g = { ...next, hand: piles(next).hand.map((h) => h.uid) };
    const one = playIn(g, 0);
    expect([one.signs, moveOf(one, 0)]).toEqual([[back(g, 0)], "Sign Here, and Here 4x2"]);
    expect(moveOf(playIn(one, 0), 0)).toBe("Sign Here, and Here 5x2");
  });

  it("a card handed back late in the turn is still the one it grows by", () => {
    const f = playIn(foeFight(["gold", "monitor"], ["duck", "encore"]), 0);
    const g = playIn(playIn(f, 1), 0);
    expect(g.signs).toEqual([grows(f, 1)]);
  });

  it("a card used up does not come back, nor does the next in its place", () => {
    const f = foeFight(["gold", "monitor", { key: "monitor", in: true }], ["hundred_days", "duck"], { bars: 20 });
    const one = playIn(f, 0);
    expect([one.signs, piles(one).exhausted]).toEqual([[], [f.hand[0]]]);
    const two = playIn(one, 1);
    expect([two.signs, inHand(two, 1)]).toEqual([[], false]);
  });

  it("the card that runs it in does not come back, and in the cage it hands nothing back", () => {
    const f = foeFight([{ key: "gold", fright: 12 }, "monitor"], ["surprise", "duck"], { bars: 9 });
    const one = playIn(f, 0, 0);
    expect([cageIn(one.s, one.game).inCage, one.signs, inHand(one, 0)]).toEqual([[f.things[0]], [], false]);
    const caged = playIn(foeFight([{ key: "gold", in: true }, "monitor"], ["duck"], { bars: 9 }), 0);
    expect([caged.signs, inHand(caged, 0)]).toEqual([[], false]);
  });

  it("run in by the card it handed back, it hits no harder; what it had grown by it keeps when it gets out", () => {
    const f = foeFight([{ key: "gold", fright: 9 }, "monitor"], ["surprise"], { bars: 9 });
    const two = playIn(playIn(f, 0, 0), 0, 0);
    expect([cageIn(two.s, two.game).inCage, two.signs, inHand(two, 0)]).toEqual([[f.things[0]], [], false]);
    const wished = playIn(foeFight([{ key: "gold", fright: 11 }, "monitor"], ["duck", "surprise"]), 0);
    const ends = [wished, playIn(wished, 0)].map((g) => asShown(playIn(g, 1, 0)));
    expect(ends.map((e) => e.does)).toEqual(["burst", "burst"]);
    // Cornered adds 1 to each hit of one that got out.
    expect(ends.map((e) => moveOf(e.after, 0))).toEqual(["Sign Here, and Here 4x2", "Sign Here, and Here 5x2"]);
  });

  it("two of them hand back one card between them, and only that one's hits grow", () => {
    const f = foeFight(["gold", "gold", "monitor"], ["duck"]);
    const one = playIn(f, 0);
    const two = playIn(one, 0);
    expect([one.signs, two.signs, moveOf(two, 0), moveOf(two, 1)]).toEqual([[back(f, 0)], [grows(f, 1)], "Small Print 6", "Small Print 5"]);
    // The front one run in by his first card, the other hands it back.
    const g = playIn(foeFight([{ key: "gold", fright: 12 }, "gold", "monitor"], ["surprise"]), 0, 0);
    expect(g.signs).toEqual([back(g, 0, 1)]);
  });

  it("a card handed back past a full hand is discarded, and is out until the turn ends", () => {
    const cap = pack.content.economy.handCap;
    const full = { ...pack, content: { ...pack.content, economy: { ...pack.content.economy, handCap: 2 } } };
    expect(cap).toBeGreaterThan(2);
    const f = playIn(foeFight(["gold", "monitor"], ["duck", "duck", "duck"], { game: full }), 0);
    expect([inHand(f, 0), piles(f).discard, out(f)]).toEqual([false, [f.hand[0]], [f.hand[0]]]);
  });

  it("the card is his to play again at once, and once more only", () => {
    const f = playIn(foeFight(["gold", "monitor"], ["duck"]), 0);
    expect(legalActions(f.game, f.s).map((l) => l.key)).toContain(`play:${f.hand[0]}`);
    const g = playIn(f, 0);
    expect(legalActions(g.game, g.s).map((l) => l.key)).not.toContain(`play:${f.hand[0]}`);
  });
});
