// Every card says what it does at the size it is read at, and keeps its picture, wherever a face is drawn: the hand from
// five cards to fourteen, the slabs, the course and the lists (as asked, 2026-12-23: words, none under 16 px at 1728 wide,
// the picture all that they leave, and none lower than 36 px).
//
// The shell shares a face's height in the browser (Card.tsx `shareFace`). This runs the same share over the widths of the
// letters (reckon.ts), so a card whose words are too many is named here, and not by a player.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { Asks } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { levelOf } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../../content/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { faceWords } from "../../mechanics/course/words.ts";
import { laidBox } from "../course.tsx";
import { RAISE } from "../bunk.tsx";
import { handStands, raisedWidth } from "../hand.tsx";
import { LISTED } from "../listed.tsx";
import { phoneNightLayout } from "../phone/pages.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { Printed } from "../reckon.ts";
import { shared, titleOn } from "../reckon.ts";
import { HAND_RAISES, cellAt, fightLayout, handFull, handSlots } from "../table.tsx";
import { OFFERED, SMALL_LAYOUT, offeredAt } from "../views.tsx";

type Size = { readonly w: number; readonly h: number };
type Said = Printed & { readonly k: KindKey; readonly tier: number; readonly wide: number };

const t = courseTuning(game);
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** Every card at the levels a forge gives it, stone to lake-iron. */
const PRINTED: readonly Said[] = KEYS.flatMap((k) =>
  [1, 2, 3].map((tier) => {
    const def = game.content.cards[kindId(k)]!, data = cardData(game, def.id)!;
    return { k, tier, wide: cardWidth(def, data, t), title: def.name, rarity: def.rarity, ...faceWords(def.name, data, tier, t) };
  }),
);
const named = (cards: readonly Said[]): readonly string[] => [...new Set(cards.map((c) => c.k))];

/** The owner's window, and how large a px of the page's design stands on its glass. */
const DESK = (() => {
  const b = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!b.ok) throw new Error("no box");
  return { l: fightLayout(b.box, [1], 0, 4), glass: 934 / b.box.size.h };
})();
/** A card one block wide in a hand of so many. */
const inHand = (n: number, l = DESK.l): Size => handFull(handSlots(l, Array<number>(n).fill(1))[0]!);

describe("every card is read at 16 px at 1728 wide, and no word of it past its face", () => {
  const small = (cards: readonly Said[], size: Size, short?: "first" | "sentences", least = 16) =>
    cards.map((c) => ({ c, at: shared(c, size, short) })).filter(({ at }) => at.px * DESK.glass < least || at.past > 1).map(({ c, at }) => `${c.k} at level ${c.tier}: ${at.px} px, ${at.past} past`);

  it("in a hand of five cards to twelve", () => {
    expect(PRINTED.length).toBeGreaterThan(300);
    const one = PRINTED.filter((c) => c.wide === 1);
    for (const n of [5, 7, 10, 12]) expect(small(one, inHand(n)), `a hand of ${n}`).toEqual([]);
    for (const wide of [2, 3]) expect(small(PRINTED.filter((c) => c.wide === wide), handFull(handSlots(DESK.l, [wide, 1, 1, 1, 1, 1, 1, 1])[0]!)), `${wide} wide`).toEqual([]);
  });

  it("in a list whole, with every sentence and a picture over it (as asked, 2026-12-23: a list may scroll, it may not shrink a card)", () => {
    expect(small(PRINTED, LISTED)).toEqual([]);
    const at = PRINTED.map((c) => ({ c, at: shared(c, LISTED) }));
    expect(at.filter((x) => x.at.lines < x.c.rest.length || x.at.high < 36).map((x) => x.c.k)).toEqual([]);
    // A phone's two large ones, before and after the forge, at each of its sizes.
    for (const s of PHONE_SIZES) expect(PRINTED.filter((c) => shared(c, phoneNightLayout(s, { cards: 1, picked: RAISE }).face).past > 1).map((c) => c.k), `${s.w} by ${s.h}`).toEqual([]);
  });

  it("laid, and on the stall", () => {
    for (const wide of [1, 2, 3]) expect(small(PRINTED.filter((c) => c.wide === wide), laidBox(cellAt(DESK.l.course, 1, wide)), "first"), `laid, ${wide} wide`).toEqual([]);
    // In a list a card with no first thing says its first sentence, a px under that where it is a long one (Leave a Gap) or has a word that is (Undermined).
    expect(small(PRINTED, SMALL_LAYOUT, "sentences", 14.5)).toEqual([]);
    expect(named(PRINTED.filter((c) => small([c], SMALL_LAYOUT, "sentences").length > 0))).toEqual(["gap", "findgrain"]);
  });

  it("at 20 px and over a picture on a slab, where a card is met for the first time", () => {
    const slab = offeredAt({ w: 226, h: 281 }), k = (226 / OFFERED.laid) * DESK.glass;
    const at = PRINTED.filter((c) => c.tier === 1).map((c) => ({ c, at: shared(c, slab, undefined, undefined, OFFERED.words) }));
    expect(at.filter((x) => x.at.px * k < 20 || x.at.high < 36).map((x) => x.c.k)).toEqual([]);
    expect(at.filter((x) => x.at.high * k < 80).map((x) => x.c.k), "the two with the longest words").toEqual(["lightroom", "turf"]);
  });
});

// As asked, 2026-12-23: no note opens over a card of the hand, so its raised face is the one place that says its words. At 1440
// by 900 two cards' stood under 13 px there, and at 1024 by 768 seventeen's.
describe("a raised card of the hand", () => {
  it.each([[1728, 934, 16], [1440, 900, 13], [1024, 768, 13]])("says all its words at %i by %i at %i px or more: one with more to say is wider, never taller, and stays in the row", (w, h, least) => {
    const b = boxFor({ w, h }, "desk", true);
    if (!b.ok) throw new Error("no box");
    const l = fightLayout(b.box, [1], 0, 4), small: string[] = [], wider = new Set<string>();
    for (const n of [5, 8, 10, 11, 12, 16]) {
      const slots = handSlots(l, Array<number>(n).fill(1));
      for (const c of PRINTED.filter((c) => c.wide === 1)) {
        // With her Rise a card that hits says so in a sentence more.
        const rest = /[Hh]its? /.test([c.first, ...c.rest].join(" ")) ? [...c.rest, "Each hit does 10 more."] : c.rest, text = rest.join("\n");
        const up = n >> 1, place = slots[up]!, full = handFull(place), wide = raisedWidth({ ...c, text }, place), stand = handStands(slots, up, l.hand.w, undefined, wide)[up]!;
        const k = (place.w / full.w) * stand.k, at = shared({ ...c, rest }, { w: stand.wide, h: full.h });
        if (at.px * k * b.box.scale < least - 0.06 || at.past > 0 || at.lines < rest.length) small.push(`${c.k} ${c.tier} in ${n}: ${at.px * k * b.box.scale}, ${at.past} past`);
        if (stand.wide > full.w) wider.add(c.k);
        expect(place.x + stand.by.x >= -1 && place.x + stand.by.x + stand.wide * k <= l.hand.w + 1, `${c.k} in a hand of ${n}`).toBe(true);
        expect(stand.k, `${c.k} is no taller`).toBe(HAND_RAISES);
      }
    }
    expect(small).toEqual([]);
    // Few cards need it.
    expect(wider.size).toBeLessThan(40);
    expect(wider.size > 0).toBe(true);
  });
});

describe("a card's name", () => {
  // As asked, 2026-12-23: "no name breaks inside a word. A long one gets smaller in steps down to 12 px, and only there".
  it("breaks between its words and never inside one, and gets smaller only where a word is too long for the card", () => {
    const small: Record<string, readonly string[]> = {};
    for (const n of [5, 8, 10, 12])
      for (const c of PRINTED.filter((c) => c.wide === 1 && c.tier === 1)) {
        const { step } = titleOn(c.title, c.rarity, inHand(n));
        expect(step.syllables, `${c.title} in a hand of ${n}`).toBeUndefined();
        if (step.px * DESK.glass < 16) small[`${n}`] = [...(small[`${n}`] ?? []), `${c.title} ${step.px}`];
      }
    expect(small).toEqual({ 10: ["Counterweight 14"], 12: ["Wheelbarrow 14", "Counterweight 12", "Prospector's Lamp 14"] });
  });
});

describe("the picture has all that the words leave", () => {
  /** A hand's cards, each asked first what it needs, then drawn on the level they come to. */
  const hand = (cards: readonly Said[], size: Size) => {
    const asks = cards.flatMap((c) => {
      let own: Asks | null = null;
      shared(c, size, undefined, (a) => ((own = a), 0));
      return own === null ? [] : [own as Asks];
    });
    return cards.map((c) => ({ c, at: shared(c, size, undefined, () => levelOf(asks)) }));
  };

  it("and in the first hand every card's stands as high as in any hand before, on one level, its words over 16 px", () => {
    const first = hand(STARTER.slice(0, 5).map((k) => PRINTED.find((c) => c.k === k && c.tier === 1)!), inHand(5));
    expect(new Set(first.map(({ at }) => at.high)).size).toBe(1);
    expect(first[0]!.at.high * DESK.glass).toBeGreaterThan(75);
    expect(Math.min(...first.map(({ at }) => at.px)) * DESK.glass).toBeGreaterThanOrEqual(16);
  });

  it("and is none at all where it would be lower than 36 px: in a hand of ten Raise the Fold's and the Turf Wall's alone", () => {
    const ten = PRINTED.filter((c) => c.wide === 1 && c.tier === 1).map((c) => ({ c, at: shared(c, inHand(10)) }));
    expect(named(ten.filter(({ at }) => at.high === 0).map(({ c }) => c))).toEqual(["fold", "turf"]);
    expect(ten.filter(({ at }) => at.high > 0 && at.high < 36).map(({ c }) => c.k)).toEqual([]);
  });

  it("laid, every card keeps it, at every window of the grid: at 1024 by 768 the two with two lines of name and a first thing on two low blocks alone have none", () => {
    const none: string[] = [];
    for (const [w, h] of [...SIZE_GRID, [1728, 934] as const]) {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = fightLayout(b.box, [1], 0, 4);
      for (const wide of [1, 2, 3]) none.push(...named(PRINTED.filter((c) => c.wide === wide && shared(c, laidBox(cellAt(l.course, 1, wide)), "first").high < 20)).map((k) => `${k} at ${w} by ${h}`));
    }
    expect(none).toEqual(["lightroom at 1024 by 768", "featherplug at 1024 by 768"]);
  });
});
