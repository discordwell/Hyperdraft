// The cage, the Crowd and the Build of the cards round (2026-12-22, Part 2e): each face the round gave a new rule, played
// in a fight and read off the board. better-faces.test.ts holds the faces that changed by a number.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { caughtInRun } from "../../mechanics/cage/ops/build.ts";
import { guestsOf } from "../../mechanics/cage/ops/crowd.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import type { CageState } from "../../mechanics/types.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cageObserve } from "../../mechanics/cage/words.ts";
import { cageEvents, cageIn, deckOf, edit, endTurn, fightOf, fixture, frightOf, play, putIn, read, thingAt, toHand, won } from "../helpers/cage-fixture.ts";

type Tier = 0 | 1;
type Change = (es: EncSim, c: CageState) => void;

/** A fight with these cards in the hand in order, each at a tier, over ten Ducks to draw, and the board changed. */
function table(fight: string, cards: readonly (readonly [KindKey, Tier])[], change: Change = () => {}, hp = 70): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const s0 = fightOf(fight, [...cards, ...Array.from({ length: 10 }, () => "duck" as const)], { hp });
  const uids = cards.map(([k], i) => deckOf(s0, k)[cards.slice(0, i).filter(([x]) => x === k).length]!);
  const s = edit(s0, (es, c) => {
    const p = es.enc.piles;
    p.unseen.push(...p.hand.map((h) => h.uid));
    p.hand = [];
    for (const u of uids) toHand(es, u);
    change(es, c);
  });
  return { s, uids };
}

/** The first things of the room in the cage, at these panics. */
const inside = (...panic: readonly number[]): Change => (es, c) => panic.forEach((p, i) => putIn(es, c, es.enc.enemies[i]!.uid, p));
const both = (...fs: readonly Change[]): Change => (es, c) => fs.forEach((f) => f(es, c));
/** A thing made a Special Guest before the test begins. */
function guest(c: CageState, uid: number): void {
  famOf(c, "crowd").guests[String(uid)] = 1;
}
const cell = (...kinds: readonly string[]) => ({ heads: kinds.length, kinds, classes: ["safe" as const], row: 0, hundred: false });

const view = (s: GameState): CageView => cageObserve(read(s), cageIn(s)) as unknown as CageView;
const block = (s: GameState): number => read(s).enc.player.block;
const hp = (s: GameState): number => s.run.hp;
const inHandNow = (s: GameState, uid: CardUid): boolean => read(s).enc.piles.hand.some((h) => h.uid === uid);
const usedUp = (s: GameState, uid: CardUid): boolean => (read(s).enc.piles.exhausted as readonly number[]).includes(uid);
const uids = (s: GameState): number[] => read(s).enc.enemies.map((e) => e.uid);

describe("the cage, the Crowd and the Build of the cards round, each new face played in a fight", () => {
  it("Hello, Everybody!: the better one is worth more the fuller the room", () => {
    for (const [fight, loose] of [["moth", 1], ["three", 3]] as const) {
      const fright = ([0, 1] as const).map((tier) => {
        const { s, uids: [u] } = table(fight, [["hello", tier]]);
        const after = play(s, u!).state;
        return frightOf(after, thingAt(s, 0));
      });
      // Its own Loud 2 lands on both faces.
      expect(fright).toEqual([4, 4 + loose]);
    }
  });

  describe("Conga Line", () => {
    const line = (tier: Tier, fright: readonly number[]) => {
      const { s, uids: [u] } = table("mixed", [["conga_line", tier]], (es) => fright.forEach((f, i) => void (es.enc.enemies[i]!.hp -= f)));
      return { s, after: play(s, u!).state };
    };
    it("goes again while it runs one in, and stops when it runs nothing in", () => {
      // The Eyes 29 of nerve, a guard 14 with 5 on it, a moth 8 with 3: 5 runs the moth in, 5 more the guard, 5 more none.
      const { s, after } = line(0, [0, 5, 3]);
      expect(cageIn(after).inCage).toEqual([uids(s)[2], uids(s)[1]]);
      // Three goes at 5, and its Loud 3.
      expect(frightOf(after, thingAt(s, 0))).toBe(5 * 3 + 3);
    });
    it("runs nothing in and goes once", () => {
      const { s, after } = line(0, [0, 0, 0]);
      // 5 leaves the moth 3 short, so only the card's own Loud 3 lands after it.
      expect(frightOf(after, thingAt(s, 0))).toBe(5 + 3);
    });
    it("the better one goes again 3 harder each time", () => {
      const { s, after } = line(1, [0, 1, 3]);
      // 5 runs the moth in, 8 the guard (1 + 5 + 8), 11 nothing.
      expect(cageIn(after).inCage).toEqual([uids(s)[2], uids(s)[1]]);
      expect(frightOf(after, thingAt(s, 0))).toBe(5 + 8 + 11 + 3);
    });
  });

  describe("Cage Match", () => {
    it("the two that push hardest fight: the weaker one's push off both this turn, and that much Block", () => {
      // The Eyes push 11, the guard 5, the moth 4: 20 in all. The guard's 5 comes off the Eyes and off itself.
      const { s, uids: [u] } = table("mixed", [["cage_match", 0]], inside(0, 0, 0));
      expect(view(s).push).toBe(20);
      const r = play(s, u!);
      expect([view(r.state).push, block(r.state), cageIn(r.state).bars]).toEqual([10, 5, 6]);
      expect(cageEvents(r.events).filter((e) => e.startsWith("build:"))).toEqual(["build:brawl:5", "build:brawl:5"]);
      expect(usedUp(r.state, u!)).toBe(false);
    });
    it("the better one goes on until only one still pushes", () => {
      // The Eyes 11 and the guard 5 fight (6 and 0), then the Eyes 6 and the moth 4 (2 and 0).
      const { s, uids: [u] } = table("mixed", [["cage_match", 1]], inside(0, 0, 0));
      const after = play(s, u!).state;
      expect([view(after).push, block(after)]).toEqual([2, 9]);
    });
    it("two that push alike leave nobody pushing, and a tie goes to the ones that ran in first", () => {
      const { s, uids: [u] } = table("moths", [["cage_match", 1]], inside(0, 0));
      const after = play(s, u!).state;
      expect([view(after).push, block(after)]).toEqual([0, 4]);
      const three = table("three", [["cage_match", 0]], inside(0, 0, 0));
      const r = play(three.s, three.uids[0]!);
      expect(Object.keys(cageIn(r.state).fam!.build!.off).map(Number)).toEqual(uids(three.s).slice(0, 2));
    });
    it("panic is push, so it comes off too, and pushing comes back with the next turn", () => {
      const { s, uids: [u] } = table("moths", [["cage_match", 0]], both(inside(3, 1), (_es, c) => void (c.bars = 2)));
      const [a, b] = [view(s).push, view(play(s, u!).state).push];
      const first = view(s).things.map((t) => t.push);
      expect(b).toBe(a - 2 * Math.min(...first));
      // A cage that bursts leaves the room loose for another turn, and nothing is off their push then.
      const t = table("mixed", [["cage_match", 0]], inside(0, 0));
      const next = endTurn(edit(play(t.s, t.uids[0]!).state, (_es, c) => void (c.bars = 0)), "press").state;
      expect(view(edit(next, inside(0, 0))).push).toBe(16);
    });
    it("on a cage with fewer than two in it nobody fights, and the page says why; its bars go up all the same", () => {
      for (const [change, says] of [[() => {}, "build:noBrawl:0"], [inside(0), "build:noBrawl:1"]] as const) {
        const { s, uids: [u] } = table("moths", [["cage_match", 0]], change);
        const r = play(s, u!);
        expect([cageEvents(r.events).filter((e) => e.startsWith("build:")), block(r.state), cageIn(r.state).bars]).toEqual([[says], 0, 6]);
      }
    });
    it("the bars that hold the door are the bars it now needs", () => {
      const { s, uids: [u] } = table("mixed", [["cage_match", 0]], both(inside(0, 0, 0), (_es, c) => void (c.bars = 4)));
      expect(view(s).door.press).toBe("burst");
      const after = play(s, u!).state;
      expect(view(after).door.press).toBe("shut");
      expect(won(endTurn(after, "press").state)).toBe(true);
    });
  });

  describe("Behind the Bars", () => {
    it("every bar up is Block too, or every two at its plain face, and they all stay up", () => {
      for (const [tier, bars, got] of [[0, 0, 4], [0, 21, 14], [1, 0, 4], [1, 21, 25]] as const) {
        const { s, uids: [u] } = table("moths", [["behind", tier]], (_es, c) => void (c.bars = bars));
        const after = play(s, u!).state;
        expect([block(after), cageIn(after).bars]).toEqual([got, bars]);
      }
    });
    // The two feed each other: the Block it gives is what Carry the Set turns into bars, which it counts again.
    it("with Carry the Set twice over in one turn, each better, at 20 bars and at 40", () => {
      for (const [bars, steps] of [[20, [[24, 20], [0, 51], [55, 51], [0, 113]]], [40, [[44, 40], [0, 91], [95, 91], [0, 193]]]] as const) {
        const { s, uids } = table("moths", [["behind", 1], ["carry_set", 1], ["behind", 1], ["carry_set", 1]], (_es, c) => void (c.bars = bars));
        let now = s;
        const seen = uids.map((u) => {
          now = play(now, u).state;
          return [block(now), cageIn(now).bars];
        });
        expect(seen).toEqual(steps);
      }
    });
  });

  it("Check the Locks: a card for the turn and one for each cell shut, and 3 bars for each it draws; better, 5 for each card drawn this turn", () => {
    for (const [tier, cells, cards, bars] of [[0, 0, 1, 3], [0, 2, 3, 9], [1, 0, 1, 5], [1, 2, 3, 15]] as const) {
      const { s, uids: [u] } = table("eyes", [["check_locks", tier]], (_es, c) => void c.cells.push(...Array.from({ length: cells }, () => cell("moth"))));
      const after = play(s, u!).state;
      expect([read(after).enc.piles.hand.length, cageIn(after).bars]).toEqual([cards, bars]);
    }
    // Two drawn before it by another card: the better one pays for them too.
    const { s, uids: [ask, u] } = table("eyes", [["head_count", 0], ["check_locks", 1]], inside(0, 0));
    const drew = play(s, ask!).state;
    const before = cageIn(drew).drawn;
    expect(before).toBeGreaterThan(0);
    expect(cageIn(play(drew, u!).state).bars).toBe(5 * (before + 1));
  });

  it("Tally Marks: 6 bars, and one more for every 5 things shut in this run, this fight's too; its better face counts them again for each cell shut this fight", () => {
    for (const [tier, bars] of [[0, 6 + 2], [1, 6 + 2 * 3]] as const) {
      const { s, uids: [u] } = table("eyes", [["tally_marks", tier]], (_es, c) => {
        c.fam!.build!.caught = 9;
        c.cells.push(cell("moth", "moth"), cell("guard"));
      });
      expect(caughtInRun(cageIn(s))).toBe(12);
      expect(cageIn(play(s, u!).state).bars).toBe(bars);
    }
  });

  it("Not You: what goes out puts up its push as bars, its panic in it; the better one is out a whisper short of its nerve", () => {
    for (const [tier, left] of [[0, 4], [1, 1]] as const) {
      const { s, uids: [u] } = table("moths", [["not_you", tier]], inside(2, 5));
      const out = thingAt(s, 0);
      const after = play(s, u!).state;
      expect([cageIn(after).inCage, 8 - frightOf(after, out), cageIn(after).bars]).toEqual([[thingAt(s, 1)], left, 4 + 4 + 2]);
      // Anything Loud runs it back in from there.
      const { s: s2, uids: [n, h] } = table("moths", [["not_you", tier], ["hello", 0]], inside(2, 5));
      expect(cageIn(play(play(s2, n!).state, h!).state).inCage.length).toBe(2);
    }
  });

  describe("bars left up behind a door", () => {
    /** The bars up after the turn's door on a moth (push 4) and `bars` up. */
    const left = (cards: readonly (readonly [KindKey, Tier])[], bars: number) => {
      const { s, uids: us } = table("moths", cards, both(inside(0), (_es, c) => void (c.bars = bars)));
      const down = us.reduce((x, u) => play(x, u).state, s);
      const before = cageIn(down).bars;
      return { before, now: view(down).door, after: cageIn(endTurn(down, "press").state).bars };
    };
    it("Measure Twice: the plain one keeps what the door did not need, the better one half of what it did as well", () => {
      expect(left([["measure", 0]], 0)).toMatchObject({ before: 5, after: 1 });
      expect(left([["measure", 1]], 0)).toMatchObject({ before: 5, after: 1 + 2 });
    });
    it("Scaffolding: the better one puts up 4 more at every door", () => {
      expect(left([["scaffolding", 0]], 3)).toMatchObject({ before: 7, after: 3 });
      expect(left([["scaffolding", 1]], 3)).toMatchObject({ before: 7, after: 3 + 4 });
    });
    it("both better ones down together: every bar not needed, half of those needed, and 4 more", () => {
      expect(left([["measure", 1], ["scaffolding", 1]], 0)).toMatchObject({ before: 9, after: 5 + 2 + 4 });
    });
  });

  it("Brace Yourself: the better one holds the door at 1 health for every 2 bars short, rounded down", () => {
    for (const [tier, bars, price] of [[0, 0, 11], [1, 0, 5], [1, 1, 5], [1, 10, 0]] as const) {
      const { s, uids: [u] } = table("eyes", [["brace", tier]], both(inside(0), (_es, c) => void (c.bars = bars)));
      const after = play(s, u!).state;
      expect(block(after)).toBe(6);
      expect(view(after).door.hold ?? 0).toBe(price);
    }
  });

  describe("Plus One and Knitted for You", () => {
    /** The better face on the Eyes, with `others` guests in the room beside it. */
    const on = (k: KindKey, tier: Tier, others: number) => {
      const { s, uids: [u] } = table("mixed", [[k, tier]], (es, c) => {
        for (let i = 1; i <= others; i++) guest(c, es.enc.enemies[i]!.uid);
      });
      return { s, after: play(s, u!, thingAt(s, 0)).state };
    };
    it("a guest is one more head on both faces, and made again it is still one", () => {
      for (const k of ["plus_one", "knitted"] as const) {
        for (const tier of [0, 1] as const) {
          const { s, after } = on(k, tier, 0);
          expect([k, tier, guestsOf(cageIn(after), thingAt(s, 0))]).toEqual([k, tier, 1]);
        }
      }
      const { s, uids: [a, b] } = table("eyes", [["plus_one", 1], ["plus_one", 1]]);
      const twice = play(play(s, a!, thingAt(s, 0)).state, b!, thingAt(s, 0)).state;
      expect(guestsOf(cageIn(twice), thingAt(s, 0))).toBe(1);
      const shut = endTurn(edit(twice, both(inside(0), (_es, c) => void (c.bars = 40))), "press").state;
      expect(cageIn(shut).cells.map((x) => x.heads)).toEqual([2]);
    });
    it("Plus One's better face frightens for every guest in the room, the new one among them", () => {
      for (const others of [0, 1, 2]) {
        const { s, after } = on("plus_one", 1, others);
        expect(frightOf(after, thingAt(s, 0))).toBe(5 + 4 * (1 + others) + 1);
      }
    });
    it("Knitted for You's gives Creeped Out for every guest", () => {
      const got = [0, 1, 2].map((others) => {
        const { s, after } = on("knitted", 1, others);
        return creepOf(cageIn(after), thingAt(s, 0));
      });
      expect(got).toEqual([3 + 2, 3 + 4, 3 + 6]);
    });
  });

  it("Squeeze In: the push in the cage and 3 more; the better one is used up the second time", () => {
    const { s, uids: [plain] } = table("eyes", [["squeeze_in", 0]], inside(0));
    const once = play(s, plain!).state;
    expect([cageIn(once).bars, usedUp(once, plain!)]).toEqual([11 + 3, true]);

    const b = table("eyes", [["squeeze_in", 1], ["squeeze_in", 1]], inside(0));
    const first = play(b.s, b.uids[0]!).state;
    expect([cageIn(first).bars, usedUp(first, b.uids[0]!)]).toEqual([14, false]);
    // Another copy counts its own plays.
    const other = play(first, b.uids[1]!).state;
    expect(usedUp(other, b.uids[1]!)).toBe(false);
    const again = play(edit(other, (es) => toHand(es, b.uids[0]!)), b.uids[0]!).state;
    expect([usedUp(again, b.uids[0]!), inHandNow(again, b.uids[0]!)]).toEqual([true, false]);
  });

  it("Domino Effect: the better one falls both ways, and on past each thing it brings to its nerve", () => {
    for (const [tier, inCage] of [[0, 1], [1, 2]] as const) {
      const { s, uids: [u] } = table("three", [["domino", tier]], (es) => void (es.enc.enemies[1]!.hp = 5));
      const after = play(s, u!, thingAt(s, 1)).state;
      // The middle moth holds 3 and takes 5: 8 of Fright, its nerve, and so is each moth it lands on.
      expect(cageIn(after).inCage.filter((x) => x !== thingAt(s, 1))).toHaveLength(inCage);
    }
  });

  it("The Dinner Gong: half their nerve, or a third with the better one", () => {
    // The room takes 3 first, then all at half of 29, 14 and 8 (15, 7, 4) or a third of them (10, 5, 3) run in; Loud 4 after.
    const fright = [8, 3, 0];
    for (const [tier, at] of [[0, []], [1, [0, 1, 2]]] as const) {
      const { s, uids: [u] } = table("mixed", [["dinner_gong", tier]], (es) => fright.forEach((f, i) => void (es.enc.enemies[i]!.hp -= f)));
      const after = play(s, u!).state;
      expect([...cageIn(after).inCage].sort()).toEqual(at.map((i) => uids(s)[i]!));
      expect(usedUp(after, u!)).toBe(true);
    }
  });

  it("Slam the Door: the better one frightens for each head its own door shut in", () => {
    for (const [tier, more] of [[0, 0], [1, 4]] as const) {
      const { s, uids: [u] } = table("boss", [["slam", tier]], (es, c) => {
        for (const i of [1, 2]) putIn(es, c, es.enc.enemies[i]!.uid);
        c.bars = 8;
      });
      const after = play(s, u!).state;
      expect([cageIn(after).cells.length, frightOf(after, thingAt(s, 0))]).toEqual([1, 4 + more + 3]);
      expect(cageIn(after).fam!.crowd!.shutIn).toBe(0);
    }
  });

  describe("Final Round", () => {
    const short = (tier: Tier, health: number) => table("eyes", [["final_round", tier]], both(inside(0), (_es, c) => void (c.bars = 3)), health);
    it("holds the door now: 2 health a bar short, or 1 with the better one, and two cards", () => {
      for (const [tier, price] of [[0, 16], [1, 8]] as const) {
        const { s, uids: [u] } = short(tier, 70);
        const after = play(s, u!).state;
        expect([hp(after), cageIn(after).cells.length, read(after).enc.piles.hand.length]).toEqual([70 - price, 1, 2]);
      }
    });
    it("cannot be played where holding would end the run", () => {
      for (const [tier, dies] of [[0, 16], [1, 8]] as const) {
        const at = (health: number) => {
          const { s, uids: [u] } = short(tier, health);
          return legalAction(fixture, s, `play:${u!}`) !== null;
        };
        expect([at(dies), at(dies + 1)]).toEqual([false, true]);
      }
    });
  });

  // The round's first rule (2026-12-22): Double Up under Deluxe Cage made 108 bars of 30.
  it("Double Up only doubles, whatever Deluxe Cage's face", () => {
    for (const tier of [0, 1] as const) {
      const { s, uids: [deluxe, double] } = table("eyes", [["deluxe_cage", tier], ["double_up", 0]]);
      const down = edit(play(s, deluxe!).state, (_es, c) => void (c.bars = 27));
      const lifted = 27 + (tier === 0 ? 4 : 6);
      const after = cageIn(play(down, double!).state).bars;
      expect([after % 2, after]).toEqual([0, 2 * lifted]);
    }
  });

  // The number a count makes now (ops/family.ts `Family.now`): what the face in the hand says is what the play gives.
  describe("the number now on each face that counts", () => {
    const face = (s: GameState, uid: CardUid): string => {
      const v = observe(fixture, s).screen;
      if (v.view !== "encounter") throw new Error("no fight");
      return v.hand.find((c) => c.uid === uid)!.text;
    };
    const says = (fight: string, k: KindKey, tier: Tier, change?: Change): string => {
      const { s, uids: [u] } = table(fight, [[k, tier]], change);
      return face(s, u!);
    };
    const cells = (n: number): Change => (_es, c) => void c.cells.push(...Array.from({ length: n }, () => cell("moth")));

    it("counts the room, the cells, the push and the guests", () => {
      expect(says("three", "hello", 1)).toBe("Frighten every loose thing 2, and 1 more for each loose thing (5 now). Loud 2.");
      expect(says("eyes", "check_locks", 1, cells(2))).toBe("Draw a card, and 1 more for each cell shut this fight (3 now). Put up 5 bars for each card you have drawn this turn after your five (15 now). Quiet.");
      expect(says("eyes", "squeeze_in", 0, inside(0))).toBe("Put up as many bars as the push in the cage, and 3 more (14 now). Used up. Quiet.");
      expect(says("mixed", "cage_match", 0, inside(0, 0, 0))).toContain("gain it as Block (5 now). Quiet.");
      expect(says("mixed", "cage_match", 1, inside(0, 0, 0))).toContain("gain it as Block (9 now). Again while two push. Quiet.");
      expect(says("mixed", "cage_match", 0, inside(0))).toContain("(0 now)");
      expect(says("mixed", "slam", 1, both(inside(0), (_es, c) => void (c.bars = 11)))).toContain("(6 now)");
    });
    it("Not You counts the push of the one it would let out, and with nobody in the cage says no number", () => {
      expect(says("mixed", "not_you", 0, inside(1, 0, 3))).toContain("Put up 4 bars, and as many more as it pushed (9 now). Quiet.");
      expect(says("mixed", "not_you", 1)).toContain("Put up 4 bars, and as many more as it pushed. Quiet.");
    });
    it("counts the guest its own card makes, and leaves the number out where the target decides it", () => {
      const guests = (...at: readonly number[]): Change => (es, c) => at.forEach((i) => guest(c, es.enc.enemies[i]!.uid));
      expect(says("mixed", "plus_one", 1)).toContain("Frighten it 5, and 4 more for each Special Guest, loose or caged (9 now).");
      expect(says("mixed", "knitted", 1, guests(0, 1, 2))).toContain("(9 now)");
      expect(says("mixed", "plus_one", 1, guests(1))).not.toContain("now)");
    });
    // Regression (2026-12-22): a thing let back out of its cell (a Masked Man, SCP-106) was shut in this run, as the play
    // counts it, and the hand's number left it out.
    it("Tally Marks' number in the hand counts what was let back out of a cell, as its play does", () => {
      for (const tier of [0, 1] as const) {
        const { s, uids: [u] } = table("eyes", [["tally_marks", tier]], (_es, c) => {
          c.fam!.build!.caught = 9;
          c.opened = [900];
          c.cells.push(cell("moth"));
        });
        expect(cageIn(play(s, u!).state).bars).toBe(Number(/\((\d+) now\)/.exec(face(s, u!))?.[1]));
      }
    });
    it("Tally Marks says it in the hand, in the deck and on the reward page, the last fight's cells among them", () => {
      const { s, uids: [u, bars] } = table("moths", [["tally_marks", 1], ["put_up_bars", 1]], both(inside(0, 0), (_es, c) => {
        c.cells.push(cell("moth", "moth", "moth", "moth", "moth"));
      }));
      const deckSays = (x: GameState): string => observe(fixture, x).run.deck.find((c) => c.uid === u)!.text;
      expect([face(s, u!), deckSays(s)].map((t) => /\((\d+) now\)/.exec(t)?.[1])).toEqual(["8", "8"]);
      expect(face(s, u!)).toContain("in this run (8 now). Count them again for each cell shut this fight. Quiet.");
      const done = endTurn(play(s, bars!).state, "press").state;
      expect(done.screen.screen).toBe("reward");
      expect(deckSays(done)).toBe("Put up 6 bars, and 1 more for every 5 things you have shut in this run (7 now). Count them again for each cell shut this fight. Quiet.");
    });
  });
});
