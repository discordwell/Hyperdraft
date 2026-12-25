// A card's words and its name for a player who has the text larger than normal (Settings, TEXT), as asked, 2026-12-25: at the
// normal size nothing moves; larger, the words of cards that stand together are as much larger as he asks for as long as each
// one's stand whole and its picture keeps half of its height, all at one size, and every name on its one line.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TEXT_MORE, textFactor, type TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { padOf } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { cardWidth, cardData } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { Card, Together } from "../card.tsx";
import { phoneRoom } from "../frame/room.ts";
import type { Dealt } from "../hand.tsx";
import { handReads, raisedReads, turnReads } from "../hand.tsx";
import client from "../index.tsx";
import { LISTED, STRIP, Strip } from "../listed.tsx";
import { TAB_FIRST, TAB_NAME, nameNeed, phoneHandSlots } from "../phone/fight.tsx";
import { phoneRewardLayout } from "../phone/pages.tsx";
import { heldAt, smallBy, smallTall } from "../phone/small.tsx";
import { FOOT, blocksPinned, clearOf, showsBlocks, strapOf, tierPinned } from "../pins.ts";
import { pairsRead } from "../pair.tsx";
import type { Reads } from "../reads.ts";
import { readsAt, sharesOf } from "../reads.ts";
import type { OnFace } from "../reckon.ts";
import { drawnAs, grown, largerBy, largerOn, pinsClear, printedOf, titleOn } from "../reckon.ts";
import type { Shape } from "../shape.tsx";
import { fightLayout, handSlots, handFull } from "../table.tsx";
import { OPENING_RULE, OPENING_STORY, offeredAt } from "../views.tsx";
import { cardFaceAt } from "../wiki.tsx";

const t = courseTuning(game);
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** Every card at the levels a forge gives it, as a page has its face, and how many blocks it takes. */
const FACES = KEYS.flatMap((k) => [1, 2, 3].map((tier) => ({ k, tier, takes: cardWidth(game.content.cards[kindId(k)]!, cardData(game, kindId(k))!, t), face: cardFaceAt(kindId(k), tier)! })));
const LARGER = [textFactor("large"), textFactor("largest")] as const;
const boxOf = (w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const three = (i: number) => [FACES[i]!, FACES[(i + 31) % FACES.length]!, FACES[(i + 77) % FACES.length]!];

describe("the cards of a player with the text at normal", () => {
  /** Faces `w` by `h` in design px, and what they had their names and words at before TEXT reached them. */
  const BEFORE = [
    [110, 161, 14, 14], [112, 157, 14, 14], [130, 128, 15.5, 13], [138, 172, 15.5, 14], [148, 196, 16.5, 15.5], [152, 212, 17, 16], [156, 216, 17.5, 17], [160, 224, 18, 17], [188, 235, 19, 17], [236, 262, 19, 17],
  ] as const;
  it.each(BEFORE)("%i by %i are read at what they were", (w, h, name, words) => {
    expect(readsAt(w, h)).toMatchObject({ name, words, one: true });
    for (const { face } of three(w)) expect(largerOn({ face, w, h }, [], 1)).toEqual(readsAt(w, h));
  });
  it("have a hand's as its places have them", () => {
    const l = fightLayout(boxOf(1728, 934), [1], 0, 4);
    for (const blocks of [5, 9, 12]) expect(turnReads(l, blocks, 1, three(5))).toEqual({ row: handReads(l, blocks), normal: handReads(l, blocks), larger: 1 });
  });
});

/** What is wrong with a face read at `now`, that had its letters at `normal`: words or lines of it lost, less than half of its picture, or its name off its line or smaller than the row's. */
function wrong(on: OnFace, normal: Reads, now: Reads, phone = false): readonly string[] {
  const was = drawnAs(on, normal, phone), is = drawnAs(on, now, phone), c = printedOf(on.face), named = titleOn(c, on, normal).px;
  return [
    ...(is.lines < was.lines ? ["a sentence is lost"] : []),
    ...(is.past > Math.max(0, was.past) ? [`${is.past} px past its foot`] : []),
    ...(2 * is.high < was.high ? [`a picture of ${is.high} px, was ${was.high}`] : []),
    ...(is.px < now.words && was.px === normal.words ? [`words at ${is.px}, the row's at ${now.words}`] : []),
    ...(titleOn(c, on, now).px < now.name && named === normal.name ? [`a name at ${titleOn(c, on, now).px}, the row's at ${now.name}`] : []),
  ].map((what) => `${c.title}${c.plus ?? ""} on ${on.w} by ${on.h}: ${what}`);
}

describe("the cards of a player with the text larger", () => {
  it("have their words as much larger as he asks for, or as the wordiest one lets them", () => {
    const most: number[] = [];
    for (const { w, h } of [LISTED, offeredAt({ w: 226, h: 281 }), { w: 152, h: 212 }]) for (const larger of LARGER) for (let i = 0; i < FACES.length; i += 5) {
      const row = three(i).map(({ face }): OnFace => ({ face, w, h })), normal = readsAt(w, h), at = row.map((on) => largerOn(on, row, larger));
      expect(new Set(at.map((r) => JSON.stringify(r))).size).toBe(1);
      expect(at[0]!.words).toBeGreaterThanOrEqual(normal.words);
      expect(at[0]!.words).toBeLessThanOrEqual(normal.words * larger);
      expect(at[0]!.name).toBeGreaterThanOrEqual(normal.name);
      expect(row.flatMap((on) => wrong(on, normal, at[0]!))).toEqual([]);
      most.push(at[0]!.words / normal.words);
    }
    // They do grow: half of the rows by a tenth at least.
    expect(most.sort((a, b) => a - b)[Math.floor(most.length / 2)]).toBeGreaterThan(1.1);
  });

  it("have a hand at one size by its own wordiest card, and one that has come up no smaller than it stood", () => {
    const l = fightLayout(boxOf(1728, 934), [1], 0, 4), grew: number[] = [];
    for (const n of [5, 9]) for (let i = 0; i < FACES.length; i += 17) {
      const dealt: readonly Dealt[] = Array.from({ length: n }, (_, j) => FACES[(i + 23 * j) % FACES.length]!), blocks = dealt.reduce((a, c) => a + c.takes, 0);
      const read = turnReads(l, blocks, LARGER[1], dealt);
      expect(read.row.words).toBeGreaterThanOrEqual(read.normal.words);
      grew.push(read.row.words / read.normal.words);
      for (const c of dealt) {
        const full = handFull(handSlots(l, [c.takes, ...Array<number>(Math.max(0, blocks - c.takes)).fill(1)])[0]!), up = raisedReads(c.face, full, read);
        expect([up.words >= read.row.words, up.name >= read.row.name], c.face.title).toEqual([true, true]);
        if (blocks <= 10) expect(wrong({ face: c.face, w: full.w, h: full.h }, read.normal, up), `up in a hand of ${blocks}`).toEqual([]);
      }
    }
    expect(Math.max(...grew)).toBeGreaterThan(1.12);
  });

  it("have the letters of one with too much to say for its face as they were, and hold back no other", () => {
    const at = { w: 110, h: 161 }, long = FACES.map(({ face }): OnFace => ({ face, ...at })).find((on) => drawnAs(on, readsAt(110, 161), false).past > 1 || drawnAs(on, readsAt(110, 161), false).px < readsAt(110, 161).words);
    if (long === undefined) return;
    const by = grown([{ on: long, reads: readsAt(110, 161) }], LARGER[1]), now = largerBy(readsAt(110, 161), by);
    expect(wrong(long, readsAt(110, 161), now)).toEqual([]);
  });
});

describe("on the page", () => {
  const drawn = (text: TextSize, form: "desk" | "phone", what: ReactNode): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
    store.setSettings({ text });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(BoxContext.Provider, { value: form === "phone" ? boxOf(844, 390, "phone") : boxOf(1728, 934) }, what)));
  };
  const words = (html: string): readonly number[] => [...html.matchAll(/data-words="rules"[^>]*?font-size:([\d.]+)px/g)].map((x) => Number(x[1]));

  it("a row's cards are read at one size, and one by itself at its own", () => {
    const some = three(12).map((c) => c.face), card = (face: (typeof some)[number], zone = "shop") => createElement(Card, { key: face.id, face, ...LISTED, zone });
    const faces = some.map((face) => ({ face, ...LISTED })), row = (text: TextSize) => words(drawn(text, "desk", createElement(Together, { faces, children: some.map((f) => card(f)) })));
    expect(row("normal")).toEqual([17, 17, 17]);
    for (const text of ["large", "largest"] as const) {
      const sizes = row(text);
      expect(new Set(sizes).size, text).toBe(1);
      expect(sizes[0], text).toBeGreaterThan(17);
      for (const f of some) expect(words(drawn(text, "desk", createElement(Together, { faces, children: card(f, "peek") })))[0], `${f.title}, ${text}`).toBeGreaterThanOrEqual(sizes[0]!);
    }
  });

  it("a card that has its letters larger already is not made larger again", () => {
    const { face } = FACES[12]!, reads = { ...readsAt(LISTED.w, LISTED.h), words: 19 };
    for (const text of ["normal", "largest"] as const) expect(words(drawn(text, "desk", createElement(Card, { face, ...LISTED, zone: "shop", reads })))).toEqual([19]);
  });

  it("a strip of a list has its words as much larger, but for one in a phone's one row", () => {
    const card = { card: "delve_pick", uid: 1, name: "Pick", tier: 1, rarity: "starter" } as unknown as Parameters<typeof Strip>[0]["card"], o = null as unknown as Parameters<typeof Strip>[0]["o"];
    const says = [{ words: "Hit 4 on the block it stands on.", is: "both", strong: false }] as const;
    const at = (text: TextSize, form: "desk" | "phone", low?: number) => words(drawn(text, form, createElement(Strip, { card, o, says, low })))[0];
    for (const text of ["normal", "large", "largest"] as const) {
      expect(at(text, "desk"), text).toBeCloseTo(STRIP.desk * (1 + TEXT_MORE[text]), 5);
      expect(at(text, "phone"), text).toBeCloseTo(STRIP.words * (1 + TEXT_MORE[text]), 5);
      expect(at(text, "phone", 14), text).toBe(14);
    }
  });
});

describe("on a phone", () => {
  // The phones a run was played on by finger, and the one the marks were seen on the words at.
  const pairs = [[844, 390], [667, 331], [712, 300]].map(([w, h]) => {
    const { pair } = phoneRewardLayout(phoneRoom(boxOf(w!, h!, "phone").size), { kind: "opening", cards: 3, relics: 0, gains: 0, next: true, skip: true, tiles: 0, leftover: 0, relicChars: 0, openingChars: `${OPENING_STORY} ${OPENING_RULE}`.length, pairs: true, corner: true });
    return { at: `${w} by ${h}`, pair: pair! };
  });

  // Regression (the first morning's pairs at 844 by 390, 2026-12-25): the strap of a card's level lay over the first letter of
  // "Hit 10" on Rocking Stone and of "Wall 5" on Turf Wall, and the small blocks touched the last line of Crack It Open.
  it("no word of a card stands under the strap of its level, nor on the small blocks at its foot", () => {
    let bare = 0, blocks = 0;
    for (const { at, pair } of pairs) for (const larger of [1, ...LARGER]) for (const size of [pair.front, pair.behind]) for (const { face } of FACES) {
      const on: OnFace = { face, w: size.w, h: size.h }, reads = { ...readsAt(size.w, size.h), ...pairsRead(pair, [[face, face]], larger, true).front }, clear = pinsClear(on, reads) ?? [0, 0, 0], is = drawnAs(on, reads, true), what = `${face.title} ${size.w} by ${size.h}, ${at}`;
      const strap = strapOf(tierPinned(face.pinned), size.h);
      if (is.high === 0) (bare++, expect(padOf(size.w) + clear[0], what).toBeGreaterThanOrEqual((strap.w - strap.out + strap.line / 2) * strap.u + 1));
      if (showsBlocks(blocksPinned(face.pinned), size.w, size.h)) (blocks++, expect(padOf(size.w) + (clear[2] ?? 0), what).toBeGreaterThanOrEqual(FOOT + 1.5));
    }
    expect([bare, blocks].every((n) => n > 5), `${bare} with no picture, ${blocks} with blocks`).toBe(true);
  });
  it("a card with neither on its words has all its room", () => {
    expect(clearOf("1", 120, 170, 8, false)).toBeUndefined();
    expect(clearOf(undefined, 120, 170, 8, true)).toBeUndefined();
  });

  it("the names on a hand's tabs stand as much larger as the row holds them, and what is under them no smaller", () => {
    const l = { hand: { x: 0, y: 0, w: 640, h: 54 } } as const, few = ["Pick", "Turf Wall", "Tea"], many = FACES.filter((c) => c.tier === 1).slice(0, 9).map((c) => c.face.title);
    for (const names of [few, many]) {
      const takes = names.map(() => 1), normal = phoneHandSlots(l, names, takes);
      expect(phoneHandSlots(l, names, takes, 1)).toEqual(normal);
      for (const larger of LARGER) {
        const at = phoneHandSlots(l, names, takes, larger);
        expect(at.px).toBeGreaterThanOrEqual(normal.px);
        expect(at.first).toBeGreaterThanOrEqual(Math.min(normal.first, TAB_FIRST.most));
        expect(at.scrolls).toBe(normal.scrolls);
        names.forEach((name, i) => expect(at.slots[i]!.w + 1, name).toBeGreaterThanOrEqual(nameNeed(name, at)));
      }
    }
    expect(phoneHandSlots(l, few, [1, 1, 1], LARGER[1]).px).toBeGreaterThan(TAB_NAME.most);
  });

  it("the small card in the air has all its words at one size, larger as far as the page has room", () => {
    const grew = FACES.map(({ face }) => {
      const now = heldAt(face, 140, 390, 1), then = heldAt(face, 140, 390, LARGER[1]), by = smallBy(face, then, LARGER[1]);
      expect(now).toEqual({ w: 140, h: smallTall(face, 140) });
      expect(smallTall(face, then.w, false, by), face.title).toBeLessThanOrEqual(then.h);
      expect(then.h, face.title).toBeLessThanOrEqual(Math.max(0.4 * 390, now.h));
      return by;
    });
    expect(grew.filter((by) => by === LARGER[1]).length).toBeGreaterThan(grew.length / 2);
  });
});

it("sizes are tried from what he asks for down to normal", () => {
  expect(sharesOf(1)).toEqual([1]);
  expect(sharesOf(1.15).map((x) => Math.round(100 * x))).toEqual([115, 110, 105, 100]);
  expect(sharesOf(1.3).map((x) => Math.round(100 * x))).toEqual([130, 125, 120, 115, 110, 105, 100]);
});
