// Each pool card's words played through the card, and the trophies the pen reads in a card's words (synthesis 3 and
// 7.3; the T4 verifier's findings 3 and 6). Each example sets the pen as an opening position, plays the card from the
// hand through the engine on the pen's fixture, and reads back what its words say it does, at both faces where the
// raised face changes a number.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyUid, Game, GameState, StatusStacks } from "../../../packages/core/src/index.ts";
import { RILED, SHAKEN } from "../content/keys.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import type { PenState, TrophyKey } from "../mechanics/types.ts";
import type { Entry } from "./helpers/pen-fixture.ts";
import { deckOf, edit, fightOf, fixture, frightOf, holdIn, penIn, play, press, read, thingAt, toHand, withTuning } from "./helpers/pen-fixture.ts";

type Opts = { readonly game?: Game; readonly trophies?: readonly TrophyKey[]; readonly filler?: number };

/**
 * A fight of `key` with the cards of `cards` (each at its tier) among Ducks, every one of them in the hand, and the pen
 * changed: an opening position. Returns the state and the cards' uids in the order given.
 */
function opening(key: string, cards: readonly (readonly [KindKey, number])[], change: (es: EncSim, p: PenState) => void = () => {}, opts: Opts = {}): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const game = opts.game ?? fixture;
  const deck: Entry[] = [...cards, ...Array.from({ length: opts.filler ?? 5 }, (): Entry => "duck")];
  const s0 = fightOf(key, deck, { game, trophies: opts.trophies ?? [] });
  const byKind = new Map<KindKey, CardUid[]>();
  const uids = cards.map(([k]) => {
    const left = byKind.get(k) ?? deckOf(s0, k);
    byKind.set(k, left.slice(1));
    return left[0]!;
  });
  const s = edit(s0, (es, p) => {
    for (const u of uids) toHand(es, u);
    change(es, p);
  }, game);
  return { s, uids };
}

/** One card at a tier, in the hand. */
const one = (key: string, card: KindKey, tier: number, change?: (es: EncSim, p: PenState) => void, opts: Opts = {}) => {
  const o = opening(key, [[card, tier]], change, opts);
  return { s: o.s, uid: o.uids[0]! };
};

/** What a step added to a thing's Fright. */
const moved = (before: GameState, after: GameState, uid: EnemyUid, game: Game = fixture): number => frightOf(after, uid, game) - frightOf(before, uid, game);

/** The things of a fight at these places in the row, behind the door. */
const holding = (...at: number[]) => (es: EncSim, p: PenState): void => {
  for (const i of at) holdIn(es, p, es.enc.enemies[i]!.uid);
};

const TIERS = [0, 1] as const;

describe("the pool's cards, played through the card (synthesis 3)", () => {
  it("Everybody Back In lays the chain for the rest of the fight: 2, and 3 on its raised face", () => {
    for (const [tier, n] of [[0, 2], [1, 3]] as const) {
      const { s, uid } = one("moths", "pile_in", tier);
      expect(penIn(s).chain).toBe(0);
      expect([tier, penIn(play(s, uid).state).chain]).toEqual([tier, n]);
    }
  });

  it("Hold the Door puts up its bars, and nothing rattles at the next rattle: a held moth takes no bar and chalks no day", () => {
    const { s, uid } = one("moths", "hold_door", 0, (es, p) => {
      holding(0)(es, p);
      p.bars = 10;
    });
    const played = play(s, uid).state;
    expect([penIn(played).bars, penIn(played).still]).toEqual([15, true]);
    const next = press(played, "hold").state;
    expect([penIn(next).bars, penIn(next).days, penIn(next).still]).toEqual([15, 0, false]);
    // The same held moth without the card rattles a bar off and chalks a day.
    const plain = press(edit(s, (_es, p) => void (p.bars = 15)), "hold").state;
    expect([penIn(plain).bars, penIn(plain).days]).toEqual([14, 1]);
  });

  it("You Haven't Heard the Prize! frightens its target by its number and by the pot, and the pot is not spent", () => {
    for (const [tier, n] of [[0, 2], [1, 3]] as const) {
      const { s, uid } = one("eyes", "heard_prize", tier, (_es, p) => void (p.pot = 5));
      const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
      const after = play(s, uid, eyes).state;
      // Its number and the pot on its target, then its Loud 1 on every loose thing.
      expect([tier, moved(s, after, eyes), moved(s, after, moth), penIn(after).pot]).toEqual([tier, n + 5 + 1, 1, 5]);
    }
  });

  it("Head Count draws a card for each thing in the pen, at most 3, and at most 4 on its raised face", () => {
    const drawn = (tier: number, held: number): number => {
      const { s, uid } = one("crowd", "head_count", tier, holding(...Array.from({ length: held }, (_, i) => i)), { filler: 11 });
      const hand = read(s).enc.piles.hand.length;
      return read(play(s, uid).state).enc.piles.hand.length - (hand - 1);
    };
    expect([drawn(0, 2), drawn(0, 4), drawn(1, 4)]).toEqual([2, 3, 4]);
  });

  it("Mixed Company puts up its bars for each different kind in the pen, not each head: two moths and the eyes are two kinds", () => {
    for (const [tier, n] of [[0, 6], [1, 8]] as const) {
      const { s, uid } = one("crowd", "mixed_company", tier, holding(0, 1, 4));
      expect(penIn(s).inside).toHaveLength(3);
      expect([tier, penIn(play(s, uid).state).bars]).toEqual([tier, 2 * n]);
    }
  });

  it("Squeeze In puts up its bars for each thing in the pen", () => {
    for (const [tier, n] of [[0, 5], [1, 7]] as const) {
      const { s, uid } = one("crowd", "squeeze_in", tier, holding(0, 1, 2));
      expect([tier, penIn(play(s, uid).state).bars]).toEqual([tier, 3 * n]);
    }
  });

  it("Day One Hundred frightens every loose thing by the days on the door, and 4 more on its raised face; a held thing takes nothing", () => {
    for (const [tier, more] of [[0, 0], [1, 4]] as const) {
      const { s, uid } = one("eyes", "day_hundred", tier, (es, p) => {
        holding(1)(es, p);
        p.days = 10;
      });
      const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
      const after = play(s, uid).state;
      expect([tier, moved(s, after, eyes), moved(s, after, moth)]).toEqual([tier, 10 + more, 0]);
    }
  });

  it("The Unboxing frightens its target 3 for each Hype, and 4 on its raised face", () => {
    for (const [tier, n] of [[0, 3], [1, 4]] as const) {
      const { s, uid } = one("eyes", "unboxing", tier, (_es, p) => void (p.hype = 5));
      const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
      const after = play(s, uid, eyes).state;
      expect([tier, moved(s, after, eyes), moved(s, after, moth), penIn(after).hype]).toEqual([tier, n * 5 + 1, 1, 5]);
    }
  });

  // 6 and 8 since T5 r1's F11 (4 and 6 frightened a Shaken thing less than Surprise!).
  it("Never Seen Anything Like It frightens its target 6 for each different status on it, and 8 on its raised face", () => {
    for (const [tier, n] of [[0, 6], [1, 8]] as const) {
      const { s, uid } = one("eyes", "never_seen", tier, (es) => {
        const st = es.enc.enemies[0]!.statuses as unknown as StatusStacks;
        st[SHAKEN] = 1;
        st[RILED] = 3;
      });
      const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
      const after = play(s, uid, eyes).state;
      // Two kinds of status, however many stacks of each.
      expect([tier, moved(s, after, eyes), moved(s, after, moth)]).toEqual([tier, 2 * n + 1, 1]);
      // On the moth, which has none, only its Loud number.
      const bare = play(s, uid, moth).state;
      expect([tier, moved(s, bare, moth)]).toEqual([tier, 1]);
    }
  });

  it("Raise the Stakes doubles the pot at both faces", () => {
    for (const tier of TIERS) {
      const { s, uid } = one("moths", "raise_stakes", tier, (_es, p) => void (p.pot = 5));
      expect([tier, penIn(play(s, uid).state).pot]).toEqual([tier, 10]);
    }
  });

  it("Megaphone puts its power down for the rest of the fight", () => {
    const { s, uid } = one("eyes", "megaphone", 0);
    expect(penIn(play(s, uid).state).megaphone).toBe(true);
  });

  it("under fork megaphone's arm nearest, Megaphone fires once a card, at the loose thing nearest its nerve, whatever the card's words to the pen", () => {
    const g = withTuning({ megaphone: "nearest" });
    // Put Up Bars says two words to the pen, its bars and its Loud number: Megaphone hears the card once.
    const { s, uid } = one("eyes", "put_up_bars", 0, (_es, p) => {
      p.megaphone = true;
      p.hype = 5;
    }, { game: g });
    const [eyes, moth] = [thingAt(s, 0, g), thingAt(s, 1, g)];
    const after = play(s, uid, null, g).state;
    expect([moved(s, after, moth, g), moved(s, after, eyes, g)]).toEqual([5 + 1, 1]);
  });
});

describe("the trophies the pen reads in a card's words (synthesis 7.3)", () => {
  /** The pot after two A Prize Nobody Asked For (8 each since T5 r4), with the trophies given. */
  const pot = (trophies: readonly TrophyKey[]): number => {
    const { s, uids } = opening("eyes", [["prize", 0], ["prize", 0]], () => {}, { trophies });
    return penIn(play(play(s, uids[0]!).state, uids[1]!).state).pot;
  };
  /** Hype after two Turn It Up (3 each), with the trophies given. */
  const hype = (trophies: readonly TrophyKey[]): number => {
    const { s, uids } = opening("eyes", [["turn_up", 0], ["turn_up", 0]], () => {}, { trophies });
    return penIn(play(play(s, uids[0]!).state, uids[1]!).state).hype;
  };

  it("The Biscuit Tin: the first prize each fight counts twice, and only the first", () => {
    expect([pot([]), pot(["biscuit"])]).toEqual([16, 24]);
  });

  it("The Bullhorn: the first Hype each fight counts twice, and only the first", () => {
    expect([hype([]), hype(["bullhorn"])]).toEqual([6, 9]);
  });

  it("Indoor Voice: his first card each turn is quiet and his last is one louder; a turn with no card is quiet", () => {
    const g = fixture;
    const { s, uids } = opening("eyes", [["hello", 0], ["hello", 0]], () => {}, { trophies: ["indoor"] });
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const both = (a: GameState, b: GameState): number[] => [moved(a, b, eyes, g), moved(a, b, moth, g)];
    // The first Hello, Everybody! is quiet; the second is Loud 4.
    const first = play(s, uids[0]!).state;
    expect(both(s, first)).toEqual([0, 0]);
    const second = play(first, uids[1]!).state;
    expect(both(first, second)).toEqual([4, 4]);
    // The last card's one louder lands on every loose thing as the turn ends.
    const ended = press(second, "hold").state;
    expect(both(second, ended)).toEqual([1, 1]);
    // A turn he plays no card makes no noise.
    const idle = press(edit(ended, (es) => {
      for (const h of es.enc.piles.hand) es.enc.piles.discard.push(h.uid);
      es.enc.piles.hand = [];
    }), "hold").state;
    expect(both(ended, idle)).toEqual([0, 0]);
    // The next turn's first card is quiet again.
    const again = edit(idle, (es) => toHand(es, uids[0]!));
    expect(both(again, play(again, uids[0]!).state)).toEqual([0, 0]);
  });

  it("without Indoor Voice every card is as loud as its number, and the turn's end adds nothing", () => {
    const { s, uids } = opening("eyes_alone", [["hello", 0]], () => {});
    const eyes = thingAt(s, 0);
    const played = play(s, uids[0]!).state;
    expect(moved(s, played, eyes)).toBe(4);
    expect(moved(played, press(played, "hold").state, eyes)).toBe(0);
  });
});
