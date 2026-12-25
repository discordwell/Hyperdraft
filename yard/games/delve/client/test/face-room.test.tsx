// Every card says what it does at the size it is read at, and keeps its picture, wherever a face is drawn: the hand from
// five cards to fourteen, the slabs, the course and the lists (as asked, 2026-12-23: words, none under 16 px at 1728 wide,
// the picture all that they leave, and none lower than 36 px).
//
// The shell shares a face's height in the browser (Card.tsx `shareFace`). This runs the same share over the widths of the
// letters (reckon.ts), so a card whose words are too many is named here, and not by a player.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { pictureMost } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { lineNameSteps } from "../../../../packages/shell/src/ui/card/name.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { faceWords } from "../../mechanics/course/words.ts";
import { laidBox } from "../course.tsx";
import { RAISE } from "../bunk.tsx";
import { handReads, handStands, raisedWidth } from "../hand.tsx";
import { LISTED } from "../listed.tsx";
import { phoneNightLayout, phoneRewardLayout } from "../phone/pages.tsx";
import { phoneRoom } from "../frame/room.ts";
import { OPENING, PARTNERS } from "../../content/seeds.ts";
import { pairReads } from "../pair.tsx";
import { readsAt } from "../reads.ts";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { Printed } from "../reckon.ts";
import { shared, titleOn } from "../reckon.ts";
import { HAND_RAISES, cellAt, fightLayout, handFull, handSlots } from "../table.tsx";
import { OFFERED, OPENING_RULE, OPENING_STORY, SMALL_LAYOUT, offeredAt } from "../views.tsx";

type Size = { readonly w: number; readonly h: number };
type Said = Printed & { readonly k: KindKey; readonly tier: number; readonly wide: number };

const t = courseTuning(game);
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** Every card at the levels a forge gives it, stone to lake-iron. */
const PRINTED: readonly Said[] = KEYS.flatMap((k) =>
  [1, 2, 3].map((tier) => {
    const def = game.content.cards[kindId(k)]!, data = cardData(game, def.id)!;
    return { k, tier, wide: cardWidth(def, data, t), title: def.name, plus: "+".repeat(tier - 1), rarity: def.rarity, ...faceWords(def.name, data, tier, t) };
  }),
);
const named = (cards: readonly Said[]): readonly string[] => [...new Set(cards.map((c) => c.k))];

/** The owner's window, and how large a px of the page's design stands on its glass. */
const DESK = (() => {
  const b = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!b.ok) throw new Error("no box");
  return { l: fightLayout(b.box, [1], 0, 4), glass: 934 / b.box.size.h };
})();
/** A card one block wide in a hand of so many; `wide`: one of a hand of `n` blocks that is wider. */
const inHand = (n: number, l = DESK.l, wide = 1): Size => handFull(handSlots(l, [wide, ...Array<number>(n - wide).fill(1)])[0]!);
/** A card of the hand of so many blocks, its letters at what all the hand has them at. */
const dealt = (c: Said, n: number) => shared(c, inHand(n, DESK.l, c.wide), undefined, handReads(DESK.l, n));

describe("every card is read at 16 px at 1728 wide, and no word of it past its face", () => {
  const small = (cards: readonly Said[], size: Size, short?: "first" | "sentences", least = 16) =>
    cards.map((c) => ({ c, at: shared(c, size, short) })).filter(({ at }) => at.px * DESK.glass < least || at.past > 1).map(({ c, at }) => `${c.k} at level ${c.tier}: ${at.px} px, ${at.past} past`);

  it("in a hand of five cards to twelve", () => {
    expect(PRINTED.length).toBeGreaterThan(300);
    const one = PRINTED.filter((c) => c.wide === 1);
    for (const n of [5, 7, 10, 12]) expect(small(one, inHand(n)), `a hand of ${n}`).toEqual([]);
    for (const wide of [2, 3]) expect(small(PRINTED.filter((c) => c.wide === wide), handFull(handSlots(DESK.l, [wide, 1, 1, 1, 1, 1, 1, 1])[0]!)), `${wide} wide`).toEqual([]);
  });

  // Regression (played at 1728 wide, 2026-12-24): Rocking Stone and Hunker Down lay in the hand with their words alone.
  it("Rocking Stone, Hunker Down and Look for Flaws with a picture over their words in every hand", () => {
    const three = PRINTED.filter((c) => ["foot", "digin", "flaws"].includes(c.k));
    expect(three).toHaveLength(9);
    for (const n of [5, 9, 10, 11, 12]) expect(named(three.filter((c) => dealt(c, n).high < 36)), `a hand of ${n}`).toEqual([]);
  });

  it("in a list whole, with every sentence and a picture over it (as asked, 2026-12-23: a list may scroll, it may not shrink a card)", () => {
    expect(small(PRINTED, LISTED)).toEqual([]);
    const at = PRINTED.map((c) => ({ c, at: shared(c, LISTED) }));
    expect(at.filter((x) => x.at.lines < x.c.rest.length).map((x) => x.c.k)).toEqual([]);
    expect(named(at.filter((x) => x.at.high < 36).map((x) => x.c)), "no picture over it").toEqual([]);
    // A phone's two large ones, before and after the forge, at each of its sizes.
    for (const s of PHONE_SIZES) expect(PRINTED.filter((c) => shared(c, phoneNightLayout(s, { cards: 1, picked: RAISE }).face).past > 1).map((c) => c.k), `${s.w} by ${s.h}`).toEqual([]);
  });

  // Regression (the first morning filmed at 667 by 331, 2026-12-24): five of the six cards on the page had no picture.
  it("in the first morning's pairs on a phone, both cards of a pair at one size, the big ones nearly all with their picture", () => {
    const first = (keys: readonly KindKey[]) => PRINTED.filter((c) => c.tier === 1 && keys.includes(c.k)), big = first(OPENING), small = first(Object.values(PARTNERS).flatMap((p) => p.map((x) => x.card)));
    const bare = [{ w: 667, h: 331 }, ...PHONE_SIZES].map((s) => {
      const b = boxFor(s, "phone");
      if (!b.ok) throw new Error("no box");
      const { front, behind } = phoneRewardLayout(phoneRoom(b.box.size), { kind: "opening", cards: 3, relics: 0, gains: 0, next: true, skip: true, tiles: 0, leftover: 0, relicChars: 0, openingChars: `${OPENING_STORY} ${OPENING_RULE}`.length, pairs: true, corner: true }).pair!;
      const without = (cards: readonly Said[], face: Size) => cards.filter((c) => shared(c, face, undefined, { ...readsAt(face.w, face.h), ...pairReads(front) }).high === 0);
      return { at: `${s.w} by ${s.h}`, big: named(without(big, front)), small: named(without(small, behind)) };
    });
    // Three of the six say too much for 110 by 161, at any size a phone's words may be.
    expect(bare.filter((b) => b.big.length > 0).map((b) => [b.at, [...b.big].sort()])).toEqual([["667 by 331", ["fold", "lightroom", "temper"]]]);
    expect(bare.filter((b) => b.small.length > 6).map((b) => [b.at, b.small])).toEqual([]);
  });

  it("laid, and on the stall", () => {
    for (const wide of [1, 2, 3]) expect(small(PRINTED.filter((c) => c.wide === wide), laidBox(cellAt(DESK.l.course, 1, wide)), "first"), `laid, ${wide} wide`).toEqual([]);
    // A card that leaves the deck, small.
    expect(small(PRINTED, SMALL_LAYOUT, "sentences", 14.5)).toEqual([]);
  });

  it("at 20 px and over a picture on a slab, where a card is met for the first time", () => {
    const slab = offeredAt({ w: 226, h: 281 }), k = (226 / OFFERED.laid) * DESK.glass;
    const at = PRINTED.filter((c) => c.tier === 1).map((c) => ({ c, at: shared(c, slab) }));
    expect(at.filter((x) => x.at.px * k < 20 || x.at.high < 36).map((x) => x.c.k)).toEqual([]);
    expect(at.filter((x) => x.at.high * k < 80).map((x) => x.c.k).toSorted(), "the one with the longest words").toEqual(["lightroom"]);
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
        const up = n >> 1, place = slots[up]!, full = handFull(place), wide = raisedWidth({ ...c, text, upgraded: c.tier > 1, plus: c.tier - 1 }, place), stand = handStands(slots, up, l.hand.w, undefined, wide)[up]!;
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
  // As asked, 2026-12-24: "names on one line". On a card of the hand and of a list each stands so at the size the skin gives
  // it, or as near to it as the card is wide; none is cut (the test after this one asks every card for it in every hand).
  it("stands on one line on every card, as large as the card's own size but for the longest in a full hand", () => {
    const small: Record<string, readonly string[]> = {};
    for (const n of [5, 8, 10, 12]) {
      const size = inHand(n), reads = handReads(DESK.l, n), { name } = reads;
      for (const c of PRINTED.filter((c) => c.wide === 1 && c.tier === 1)) {
        const { px } = titleOn(c, size, reads);
        if (px < name) small[`${n}`] = [...(small[`${n}`] ?? []), `${c.title} ${px}`];
      }
    }
    expect(small).toEqual({ 12: ["Prospector's Lamp 15"] });
    const under = (px: number, size: { readonly w: number; readonly h: number }) => PRINTED.filter((c) => titleOn(c, size).px * DESK.glass < px).map((c) => `${c.title}${c.plus}`);
    for (const size of [LISTED, offeredAt({ w: 226, h: 281 })]) expect(under(14, size), `on ${size.w}`).toEqual([]);
    const one = (names: readonly string[]) => names.filter((n) => PRINTED.some((c) => c.wide === 1 && `${c.title}${c.plus}` === n));
    // Laid on one block, the two longest names with their pluses are the smallest letters of the game; pointed at, the card stands large.
    expect(one(under(11, SMALL_LAYOUT)).sort()).toEqual(["Freeze and Thaw++", "Prospector's Lamp++"]);
    expect(under(9, SMALL_LAYOUT)).toEqual([]);
  });

  // Regression (2026-12-24): The King's third turn dealt fifteen cards on sixteen places, "Read the Stones+++" among them. A card that comes up
  // gives the others the width its words leave; its name fitted there at no size, and that threw: the page stopped, and stopped
  // again at every reload of the run. A hand has no top (content/index.ts `handCap`), so every hand is asked until its cards
  // are as narrow as they get, and past that.
  it("fits on every card there is, at every level, in every hand of every window: whole, and as large once the card comes up", () => {
    const levels = game.content.tuning.topTier!, start = game.content.tuning.starterTier!;
    const every = Object.values(game.content.cards).flatMap((d) => {
      const data = cardData(game, d.id);
      return Array.from({ length: d.type === "junk" ? 1 : levels - start + 1 }, (_, i) => ({ title: d.name, plus: "+".repeat(i), rarity: d.rarity, wide: data === null ? 1 : cardWidth(d, data, t), ...(data === null ? { first: "", rest: [] } : faceWords(d.name, data, start + i, t)) }));
    });
    expect(every.map((c) => `${c.title}${c.plus}`)).toEqual(expect.arrayContaining(["Rubble", "Read the Stones+++", "Prospector's Lamp+++"]));
    const least = lineNameSteps(readsAt(96, 200).name).at(-1)!.px, narrowest: Record<string, number> = {}, smallest: Record<string, string> = {}, cut: string[] = [], shrunk: string[] = [];
    for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768]] as const) {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error("no box");
      const l = fightLayout(b.box, [1], 0, 4), seen = new Set<string>();
      let low = Infinity;
      for (let n = 1; n <= 40; n++) {
        for (const wide of [1, 2, 3].filter((k) => k <= n)) {
          const place = handSlots(l, [wide, ...Array<number>(n - wide).fill(1)])[0]!, full = handFull(place), reads = handReads(l, n), key = `${wide} ${place.w} ${full.w} ${full.h} ${reads.name} ${reads.words}`;
          if (seen.has(key)) continue;
          seen.add(key);
          if (wide === 1) narrowest[`${w} by ${h}`] = n;
          for (const c of every.filter((c) => c.wide === wide)) {
            const up = raisedWidth({ title: c.title, plus: c.plus.length, upgraded: c.plus !== "", rarity: c.rarity, first: c.first, text: c.rest.join("\n") }, place, true, reads);
            const [rests, raised] = [full.w, up].map((across) => titleOn(c, { w: across, h: full.h }, reads).px) as [number, number], says = `${c.title}${c.plus} in ${n} at ${w} by ${h}`;
            if (Math.min(rests, raised) <= least) cut.push(says);
            if (raised < rests) shrunk.push(says);
            if (rests < low) [low, smallest[`${w} by ${h}`]] = [rests, `${c.title}${c.plus} ${rests}`];
          }
        }
      }
    }
    expect(cut, "at the smallest size there is, or past it").toEqual([]);
    expect(shrunk, "smaller as the card comes up").toEqual([]);
    // From so many cards on none is narrower.
    expect(narrowest).toEqual({ "1728 by 934": 18, "1440 by 900": 15, "1024 by 768": 11 });
    expect(smallest).toEqual({ "1728 by 934": "Prospector's Lamp+++ 6.5", "1440 by 900": "Freeze and Thaw+++ 7", "1024 by 768": "Prospector's Lamp+++ 9" });
    // A phone's hand is tabs; its faces stand on the pages after a fight and between two.
    const won = { kind: "fight", cards: 3, relics: 0, gains: 3, next: false, skip: true, tiles: 0, leftover: 0, relicChars: 0, openingChars: 0, corner: true } as const;
    for (const s of PHONE_SIZES) for (const { face } of [phoneNightLayout(s, { cards: 1, picked: RAISE }), phoneNightLayout(s, { cards: 3 }), phoneRewardLayout(phoneRoom(s), won)]) expect(every.filter((c) => titleOn(c, face).px <= least).map((c) => `${c.title}${c.plus} on ${face.w} by ${face.h}`)).toEqual([]);
  });

  it("is set at the smallest size where none holds it, and stops no page", () => {
    expect(titleOn({ title: "A name no card of the game is as long as", plus: "+++", rarity: "rare" }, { w: 84, h: 204 }).px).toBe(6);
  });
});

describe("the hand at 1728 by 934", () => {
  // As asked, 2026-12-24: "card text in one size on all cards of a hand", 16.6 px of the window at the least.
  it("has all its cards' words at one size and all their first things at one, over 16.6 px of the window, in any hand to twelve blocks", () => {
    for (let n = 1; n <= 12; n++) {
      const at = PRINTED.filter((c) => c.wide <= n).map((c) => ({ c, at: dealt(c, n) })), { words, first } = handReads(DESK.l, n);
      expect(at.filter((x) => x.at.px !== words || (x.c.first !== "" && x.at.first !== first) || x.at.past > 0 || x.at.lines < x.c.rest.length).map((x) => x.c.k), `${n} blocks`).toEqual([]);
      expect(words * DESK.glass).toBeGreaterThanOrEqual(16.6);
    }
  });

  // As asked, 2026-12-24: a card with more to say gives up picture and not letters, and a picture takes what the words leave: Drystone
  // Wall, Mattock and Build Higher ended in a white field of three lines.
  it("gives each picture all that its own card's words leave: at most two lines white under any words, and none under a lower picture", () => {
    for (const n of [5, 9, 12]) {
      const { words } = handReads(DESK.l, n), size = inHand(n), at = PRINTED.filter((c) => c.wide === 1 && c.first !== "").map((c) => ({ c, at: dealt(c, n) }));
      expect(at.filter((x) => -x.at.past > 2.6 * words).map((x) => x.c.k), `white in ${n} blocks`).toEqual([]);
      expect(at.filter((x) => x.at.high > 0 && x.at.high < pictureMost(size.w, size.h) - 1 && -x.at.past > 0.6 * words).map((x) => x.c.k), `lower than its words need in ${n} blocks`).toEqual([]);
    }
  });

  it("keeps a picture on all but the few cards with the most to say", () => {
    const none = (n: number) => named(PRINTED.filter((c) => c.wide === 1 && dealt(c, n).high === 0));
    expect([...none(9)].toSorted()).toEqual(["bar", "fold", "kit", "lode", "turf"]);
    // The first of them at its last level alone: "right hits 12." keeps its number, which takes a line more.
    expect([...none(12)].toSorted()).toEqual(["fold", "turf"]);
  });

  it("laid, every card keeps it, at every window of the grid", () => {
    const none: string[] = [];
    for (const [w, h] of [...SIZE_GRID, [1728, 934] as const]) {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = fightLayout(b.box, [1], 0, 4);
      for (const wide of [1, 2, 3]) none.push(...named(PRINTED.filter((c) => c.wide === wide && shared(c, laidBox(cellAt(l.course, 1, wide)), "first").high < 20)).map((k) => `${k} at ${w} by ${h}`));
    }
    expect(none).toEqual([]);
  });
});
