// P-volume's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-5-p-volume.md): the contract's checks of the
// part (its cards at the skeleton's shape, each word played and said, the route's spike), then a played example of each
// new word on a fake room at both faces, each card's words as the cage renders them, Air Horn and Wall of Sound kept in
// hand by the engine, and what each word and Speaker Stack down are worth.

import { describe, expect, it } from "vitest";
import type { CardDef } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { volume } from "../../mechanics/cage/ops/volume.ts";
import { applyCardEv, emptyCage, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageCardWorth, cageValue } from "../../mechanics/cage/value.ts";
import { cageCardText, cageLine } from "../../mechanics/cage/words.ts";
import { openingOf } from "../../../../packages/lint/src/look-alike.ts";
import { cageIn, edit, endTurn, fightOf, inHand, read } from "../helpers/cage-fixture.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import type { Room } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { cardFaults, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";

/** A number on a kind's face: the `n` of its first `word`. */
function num(k: KindKey, tier: "base" | "upgraded", word: string): number {
  for (const o of KINDS[k][tier].ops) if ("cage" in o && o.cage === word) return o.n;
  throw new Error(`${k} says no ${word} at its ${tier} face`);
}
const loudOf = (k: KindKey, tier: "base" | "upgraded"): number => KINDS[k][tier].loud;
const TIERS = ["base", "upgraded"] as const;

/** The panic in the cage. */
const panicIn = (r: Room): number => r.s.inCage.reduce((n, uid) => n + (r.s.panic[String(uid)] ?? 0), 0);
/** The family's own events, as "ev:n". */
const ownEvents = (r: Room): string[] => r.events.filter((e) => e.ev.startsWith("volume:")).map((e) => `${e.ev}:${e.n}`);

describe("P-volume", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-volume")).toEqual([]);
  });

  for (const w of wordsOf("P-volume")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-volume")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("volume")).toEqual([]);
  });
});

describe("Mosh Pit: the cage calmed, and its panic onto what is loose", () => {
  for (const tier of TIERS) {
    it(`every loose thing takes its share of the cage's panic as Fright, and the cage is calmed (${tier})`, () => {
      // Two things in the cage with 3 and 2 panic; two loose.
      const r = fakeRoom([{ nerve: 40, push: 3 }, { nerve: 40, push: 3 }, { nerve: 8, push: 4, fright: 11 }, { nerve: 8, push: 4, fright: 10 }], { inside: [3, 4] });
      playKind(r, "mosh_pit", null, undefined, tier);
      const each = num("mosh_pit", tier, "scareLoose") + Math.floor((5 * num("mosh_pit", tier, "mosh")) / 100);
      expect([r.fright(1), r.fright(2), panicIn(r)]).toEqual([each, each, 0]);
      expect(r.said("calmed").length).toBe(1);
    });
  }

  it("on an empty cage, or one with no panic, its floor lands and the line says the rest did nothing", () => {
    const empty = fakeRoom([{ nerve: 40, push: 3 }]);
    playKind(empty, "mosh_pit");
    expect(empty.fright(1)).toBe(num("mosh_pit", "base", "scareLoose"));
    expect(empty.said("idle").map((e) => e.n)).toEqual([0]);
    const calm = fakeRoom([{ nerve: 40, push: 3 }, { nerve: 8, push: 4, fright: 8 }], { inside: [2] });
    playKind(calm, "mosh_pit");
    expect(calm.fright(1)).toBe(num("mosh_pit", "base", "scareLoose"));
    expect([calm.said("calmed").map((e) => e.n), cageLine("calmed", 0)]).toEqual([[0], "The cage calms, but there is no extra push in it."]);
  });
});

describe("Stage Dive: a scare, and the turn's Loud on one thing", () => {
  for (const tier of TIERS) {
    it(`frightens its thing its floor and n for each Loud this turn (${tier})`, () => {
      const r = fakeRoom([{ nerve: 60, push: 3 }, { nerve: 60, push: 3 }], { s: { noise: 5 } });
      playKind(r, "stage_dive", 1, undefined, tier);
      expect([r.fright(1), r.fright(2)]).toEqual([num("stage_dive", tier, "scare") + 5 * num("stage_dive", tier, "aimByNoise"), 0]);
    });
  }

  it("after no loud card its floor lands, and it says there is none to count", () => {
    const r = fakeRoom([{ nerve: 60, push: 3 }]);
    playKind(r, "stage_dive", 1);
    expect(r.fright(1)).toBe(num("stage_dive", "base", "scare"));
    expect(ownEvents(r)).toEqual(["volume:noNoise:0"]);
    expect(volume.line("volume:noNoise", 0, [])).toBe("You have made no noise this turn yet.");
  });
});

// Regression (2026-12-24, a first-time player on Hard): a run was played with Stage Dive for its bare 4, since its words
// counted only a Loud of 3 or more. Three cards of Loud 1 count as one of Loud 3 does, for every card that counts them.
describe("this turn's Loud, for every card that counts it", () => {
  for (const [k, target] of [["stage_dive", 1], ["air_horn", null], ["wall_of_sound", null], ["going_live", null], ["ringing_ears", null]] as const)
    it(`${KINDS[k].name} gives as much after three cards of Loud 1 as after one of Loud 3`, () => {
      const gave = (louds: readonly number[]): readonly unknown[] => {
        const r = fakeRoom([{ nerve: 90, push: 3 }]);
        for (const n of louds) applyCardEv(r.s, r.port, "loud", n, null, r.ctx);
        playKind(r, k, target);
        return [r.fright(1), r.s.bars, r.s.hype, r.s.noise, r.s.fam?.dread];
      };
      expect(gave([1, 1, 1])).toEqual(gave([3]));
      expect(gave([1, 1, 1])).not.toEqual(gave([]));
    });
});

describe("Speaker Stack: every big card puts up bars of its Loud for the rest of the fight", () => {
  for (const tier of TIERS) {
    it(`its floor goes up, then each card of Loud 3 or more puts up its share of its Loud as it lands, and a smaller one none (${tier})`, () => {
      const r = fakeRoom([{ nerve: 90, push: 3 }]);
      playKind(r, "speaker_stack", null, undefined, tier);
      const floor = num("speaker_stack", tier, "bars");
      expect(r.s.bars).toBe(floor);
      const share = num("speaker_stack", tier, "stack");
      playKind(r, "encore");
      expect(r.s.bars).toBe(floor + Math.floor((loudOf("encore", "base") * share) / 100));
      const before = r.s.bars;
      playKind(r, "hello");
      expect(r.s.bars).toBe(before);
    });
  }

  it("lasts past the turn, and reads the Loud as it landed (Make Some Noise! counts it twice)", () => {
    const r = fakeRoom([{ nerve: 90, push: 3 }]);
    playKind(r, "speaker_stack");
    turnStartRules(r.s, r.port, r.ctx, 2);
    r.s.powers.amp = 1;
    const before = r.s.bars;
    playKind(r, "mic_drop");
    expect(r.s.bars - before).toBe(2 * loudOf("mic_drop", "base"));
    expect(ownEvents(r)).toEqual(["volume:stack:12"]);
  });

  // The fixer's F4: every power adds per copy, with no exception.
  it("a second copy down adds its share to the first", () => {
    const r = fakeRoom([{ nerve: 90, push: 3 }]);
    playKind(r, "speaker_stack");
    playKind(r, "speaker_stack");
    const before = r.s.bars;
    playKind(r, "encore");
    expect(r.s.bars - before).toBe(2 * loudOf("encore", "base"));
  });
});

// The cards round, 2026-12-22: copies of Louder! and Make Some Noise! add and never multiply. Its critic's numbers for two
// better ones, multiplied: a Loud 3 landed 27, a Lights Out+ 63, an Air Horn+ after it 318.
describe("Louder!: every Loud number counts once more, twice more on its better face, and copies add", () => {
  const BIG = { nerve: 900, push: 3 };
  /** What a card lands on the big thing under `n` Louder! at a tier. */
  const under = (n: number, tier: "base" | "upgraded", k: KindKey, kTier: "base" | "upgraded" = "base"): { readonly r: Room; readonly fright: number } => {
    const r = fakeRoom([BIG]);
    for (let i = 0; i < n; i++) playKind(r, "louder", null, undefined, tier);
    const before = r.fright(1);
    playKind(r, k, null, undefined, kTier);
    return { r, fright: r.fright(1) - before };
  };

  it("one makes a Loud 3 land 6 or 9, two make it 9 or 15", () => {
    expect([under(1, "base", "encore").fright, under(1, "upgraded", "encore").fright, under(2, "base", "encore").fright, under(2, "upgraded", "encore").fright]).toEqual([6, 9, 9, 15]);
  });

  it("two better ones: Lights Out+ lands 35 and counts once in the turn's Loud, which Air Horn+ and Wall of Sound+ count, and Speaker Stack+ puts up its share of what landed", () => {
    const { r, fright } = under(2, "upgraded", "lights_out", "upgraded");
    const loud = 2 * loudOf("louder", "upgraded") + loudOf("lights_out", "upgraded");
    expect([fright, r.s.noise]).toEqual([35, loud]);
    const before = r.fright(1);
    playKind(r, "air_horn", null, undefined, "upgraded");
    playKind(r, "wall_of_sound", null, undefined, "upgraded");
    expect([r.fright(1) - before, r.s.bars]).toEqual([3 + num("air_horn", "upgraded", "scareByNoise") * loud, 6 + num("wall_of_sound", "upgraded", "barsByNoise") * loud]);
    const stacked = fakeRoom([BIG]);
    playKind(stacked, "speaker_stack", null, undefined, "upgraded");
    for (let i = 0; i < 2; i++) playKind(stacked, "louder", null, undefined, "upgraded");
    const bars = stacked.s.bars;
    playKind(stacked, "lights_out", null, undefined, "upgraded");
    expect(stacked.s.bars - bars).toBe(Math.floor(35 * 1.5));
  });

  it("adds to Make Some Noise!: a big card under one of each lands three times, a small one twice", () => {
    const r = fakeRoom([BIG]);
    r.s.powers.amp = 1;
    playKind(r, "louder");
    let f = r.fright(1);
    playKind(r, "encore");
    expect(r.fright(1) - f).toBe(9);
    f = r.fright(1);
    applyCardEv(r.s, r.port, "loud", 2, null, r.ctx);
    expect(r.fright(1) - f).toBe(4);
  });
});

describe("Make Some Noise!: a Loud big enough for its face lands once more this fight", () => {
  const BIG = { nerve: 900, push: 3 };
  it("the plain one for a Loud of 3 or more, the better one for 2 as well, its own Loud 3 among them, and copies add", () => {
    const lands = (tiers: readonly ("base" | "upgraded")[], loud: number): number => {
      const r = fakeRoom([BIG]);
      for (const tier of tiers) playKind(r, "make_noise", null, undefined, tier);
      const f = r.fright(1);
      applyCardEv(r.s, r.port, "loud", loud, null, r.ctx);
      return (r.fright(1) - f) / loud;
    };
    expect([1, 2, 3].map((n) => lands(["base"], n))).toEqual([1, 1, 2]);
    expect([1, 2, 3].map((n) => lands(["upgraded"], n))).toEqual([1, 2, 2]);
    expect([1, 2, 3].map((n) => lands(["base", "upgraded"], n))).toEqual([1, 2, 3]);
    for (const tier of TIERS) {
      const r = fakeRoom([BIG]);
      playKind(r, "make_noise", null, undefined, tier);
      expect(r.fright(1)).toBe(2 * 3);
    }
  });
});

describe("Encore's better face: as loud as the loudest card he has played this turn", () => {
  const BIG = { nerve: 900, push: 3 };
  const encore = (r: Room): number => {
    const f = r.fright(1);
    playKind(r, "encore", null, undefined, "upgraded");
    return r.fright(1) - f;
  };

  it("is Loud 3 with nothing louder played, and as loud as the highest Loud number played this turn after it", () => {
    const r = fakeRoom([BIG]);
    expect(encore(r)).toBe(3);
    playKind(r, "surprise", 1);
    expect(encore(r)).toBe(3);
    playKind(r, "mic_drop");
    playKind(r, "lights_out");
    expect(encore(r)).toBe(loudOf("mic_drop", "base"));
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(encore(r)).toBe(3);
  });

  it("reads the number as printed: under Up to Eleven it is lifted once, and one Encore never raises another", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "eleven");
    playKind(r, "lights_out");
    expect(encore(r)).toBe(loudOf("lights_out", "base") + num("eleven", "base", "loudUp"));
    expect(encore(r)).toBe(loudOf("lights_out", "base") + num("eleven", "base", "loudUp"));
    expect(r.s.loudest).toBe(loudOf("lights_out", "base"));
  });

  it("goes with its card: the card after it is as loud as printed", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "mic_drop");
    encore(r);
    const f = r.fright(1);
    playKind(r, "encore");
    expect(r.fright(1) - f).toBe(3);
  });
});

describe("Up to Eleven: every card after it this turn is louder", () => {
  for (const tier of TIERS) {
    it(`its own Loud is as printed, and each card after it is Loud n more: a quiet card crosses the big line (${tier})`, () => {
      const r = fakeRoom([{ nerve: 90, push: 3 }]);
      playKind(r, "eleven", null, undefined, tier);
      const own = loudOf("eleven", tier);
      expect([r.fright(1), r.s.noise]).toEqual([own, own]);
      const up = num("eleven", tier, "loudUp");
      playKind(r, "put_up_bars");
      expect([r.fright(1), r.s.noise]).toEqual([own + up, own + up]);
      expect(ownEvents(r)).toEqual([`volume:loudUp:${up}`, `volume:lifted:${up}`]);
    });
  }

  it("is gone at the next turn's start, and two add", () => {
    const r = fakeRoom([{ nerve: 90, push: 3 }]);
    playKind(r, "eleven");
    playKind(r, "eleven");
    const up = num("eleven", "base", "loudUp");
    // The second is lifted by the first; the cards after both by both.
    expect(r.fright(1)).toBe(2 * loudOf("eleven", "base") + up);
    const before = r.fright(1);
    playKind(r, "put_up_bars");
    expect(r.fright(1) - before).toBe(2 * up);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const next = r.fright(1);
    playKind(r, "put_up_bars");
    expect(r.fright(1)).toBe(next);
  });
});

describe("Mic Drop: its noise lands on everything, then the cage is calmed", () => {
  for (const tier of TIERS) {
    it(`the cage hears it (promise 2), what it frightens runs in, and the cage it leaves holds no panic (${tier})`, () => {
      const r = fakeRoom([{ nerve: 8, push: 3, fright: 4 }, { nerve: 8, push: 4, fright: 8 }], { inside: [2] });
      playKind(r, "mic_drop", null, undefined, tier);
      const loud = loudOf("mic_drop", tier);
      // The thing in the cage took the whole noise as panic, and the loose one ran in past its nerve.
      expect(r.said("panicked").filter((e) => e.foe === 2).map((e) => e.n)).toEqual([loud]);
      expect(r.said("ran").map((e) => e.foe)).toEqual([1]);
      expect([r.s.inCage, panicIn(r)]).toEqual([[2, 1], 0]);
    });
  }
});

describe("the Volume's words, as the cage renders them", () => {
  const text = (k: KindKey, tier: 0 | 1): string | null => cageCardText(game, game.content.cards[kindId(k)] as CardDef, tier);
  it("each new card says what it does at both faces", () => {
    expect([text("mosh_pit", 0), text("mosh_pit", 1)]).toEqual([
      "Calm the cage. Frighten every loose thing 4, plus the push calmed. Quiet.",
      "Calm the cage. Frighten every loose thing 4, plus 1½ times the push calmed. Quiet.",
    ]);
    expect([text("stage_dive", 0), text("stage_dive", 1)]).toEqual([
      "Frighten a thing 4, +3 for each Loud this turn, never more than it needs. Quiet.",
      "Frighten a thing 4, +4 for each Loud this turn, never more than it needs. Quiet.",
    ]);
    expect([text("speaker_stack", 0), text("speaker_stack", 1)]).toEqual([
      "This fight, each Loud of 3 or more puts up as many bars. Put up 4 now. Used up. Loud 2.",
      "This fight, each Loud of 3 or more puts up 1½ times the bars. Put up 4 now. Used up. Loud 2.",
    ]);
    expect([text("eleven", 0), text("eleven", 1)]).toEqual(["This turn, every card after this one gets Loud +3, quiet ones too. Loud 3.", "This turn, every card after this one gets Loud +4, quiet ones too. Loud 3."]);
    expect([text("mic_drop", 0), text("mic_drop", 1)]).toEqual([
      "After its noise, calm the cage. Draw a card for every 8 push calmed. Loud 6.",
      "After its noise, calm the cage. Draw a card for every 6 push calmed. Loud 8.",
    ]);
  });

  // Regression (A3 r1, P-volume): written in the skeleton's order, its floor first, Speaker Stack opened "Put up 4 bars."
  // as Put Up Bars and Steel Bars do, which stay where it is used up, a pair page.look-alike flags (B5.29-look-alike).
  it("Speaker Stack opens with its rule, never as the bar cards that stay", () => {
    for (const t of [0, 1] as const) {
      const mine = openingOf(text("speaker_stack", t) ?? "");
      expect(mine).toMatch(/^This fight/);
      for (const k of ["put_up_bars", "steel_bars"] as const) expect(openingOf(text(k, t) ?? "")).not.toBe(mine);
    }
  });

  it("each of its lines says what happened", () => {
    expect(volume.line("volume:loudUp", 3, [])).toBe("This turn, every card after this one gets Loud +3, quiet ones too.");
    expect(volume.line("volume:lifted", 3, [])).toBe("Up to Eleven: this card is Loud 3 more.");
    expect(volume.line("volume:stack", 6, [])).toBe("Speaker Stack turns the noise into bars.");
  });

  // Synthesis 9.6: "the cage's words say 'Stays in your hand.'" (L52: what the text says is what the game does). The
  // words are words.ts `cageCardText`'s, not this part's: this fails until the integrator says core's `pocket` there.
  it("Air Horn and Wall of Sound say they stay in hand, as they do", () => {
    // A3 r2 (judge-true-text, minor): "Stays in your hand." after the act read as the card staying once played.
    for (const k of ["air_horn", "wall_of_sound"] as const) for (const t of [0, 1] as const) expect(text(k, t)).toMatch(/Stays until played\./);
  });
});

describe("Air Horn and Wall of Sound stay in hand at the turn's end (synthesis 9.6)", () => {
  it("the engine keeps them in hand where the rest of the hand is discarded", () => {
    const deck: Entry[] = ["air_horn", "wall_of_sound", "surprise", "put_up_bars", "duck"];
    const s = fightOf("eyes_alone", deck);
    const held = [...inHand(s, "air_horn"), ...inHand(s, "wall_of_sound")];
    expect(held.length).toBe(2);
    const next = endTurn(s, "press").state;
    expect([...inHand(next, "air_horn"), ...inHand(next, "wall_of_sound")].sort()).toEqual([...held].sort());
    expect(inHand(next, "duck").length + inHand(next, "surprise").length + inHand(next, "put_up_bars").length).toBeLessThanOrEqual(3);
  });
});

describe("what the Volume's words are worth", () => {
  it("each new card is worth something in one play", () => {
    for (const k of ["mosh_pit", "stage_dive", "speaker_stack", "eleven", "mic_drop"] as const)
      for (const up of [false, true]) expect(cageCardWorth(game, kindId(k), up), `${k} ${up ? "better" : "base"}`).toBeGreaterThan(0);
  });

  it("Speaker Stack down is worth something at a leaf while the deck makes a big card, and nothing in a deck that makes none", () => {
    const down = (deck: readonly Entry[], stack: number): number => {
      const s = edit(fightOf("eyes_alone", deck), (_es, c) => void (famOf(c, "volume").stack = stack));
      return cageValue(read(s), cageIn(s), 1);
    };
    const big: Entry[] = ["encore", "surprise", "put_up_bars", "duck", "hello"];
    const quiet: Entry[] = ["surprise", "put_up_bars", "duck", "hello", "surprise"];
    expect(down(big, 100)).toBeGreaterThan(down(big, 0));
    expect(down(big, 200)).toBeGreaterThan(down(big, 100));
    expect(down(quiet, 100)).toBe(down(quiet, 0));
  });

  it("a point that only reads the family's state never writes it (a dry play compares a copy of the cage)", () => {
    const s = emptyCage(1, 0);
    expect(volume.at.loud!({ s, ctx: ctxOf(), card: null, n: 0 })).toBe(0);
    expect(s.fam).toBeUndefined();
  });
});

