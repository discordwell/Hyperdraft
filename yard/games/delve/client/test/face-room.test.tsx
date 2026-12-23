// Every card says what it does at the size it is read at, and keeps its picture, wherever a face is drawn: the hand from
// five cards to fourteen, the slabs, the course and the lists (as asked, 2026-12-23: words, none under 16 px at 1728 wide,
// the picture all that they leave, and none lower than 36 px).
//
// The shell shares a face's height in the browser (Card.tsx `shareFace`). This runs the same share over the widths of the
// letters, as Liberation Sans has them, which stands in for Avenir Next where a machine has none and is the wider of the
// two: so a card whose words are too many is named here, and not by a player.

import { describe, expect, it } from "vitest";
import type { Rarity } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { Asks, Settable } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { levelOf, padOf, pictureMost, shareFace } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { NameStep } from "../../../../packages/shell/src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, SOFT_HYPHEN, keptNameSteps, nameSteps, syllables } from "../../../../packages/shell/src/ui/card/name.ts";
import { rarityCornerRoom } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { game } from "../../content/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { faceWords } from "../../mechanics/course/words.ts";
import { laidBox } from "../course.tsx";
import { RAISE } from "../bunk.tsx";
import { LISTED } from "../listed.tsx";
import { phoneNightLayout } from "../phone/pages.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { readsAt } from "../skin.tsx";
import { cellAt, fightLayout, handFull, handSlots } from "../table.tsx";
import { OFFERED, SMALL_LAYOUT, offeredAt } from "../views.tsx";

type Size = { readonly w: number; readonly h: number };
type Said = { readonly k: KindKey; readonly tier: number; readonly wide: number; readonly title: string; readonly rarity: Rarity; readonly first: string; readonly rest: readonly string[] };

/** How wide each letter stands, in thousandths of its size, plain and bold; and in capitals, a title's. */
const REG = widths([556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500], 680);
const BOLD = widths([556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500], 720);
function widths(letters: readonly number[], capital: number): (s: string) => number {
  const one = (c: string): number => letters[c.charCodeAt(0) - 97] ?? (/\d/.test(c) ? 556 : /[A-Z]/.test(c) ? capital : c === "+" || c === "\u00d7" ? 584 : 278);
  return (s) => [...s].reduce((n, c) => n + one(c), 0) / 1000;
}
const NAME_EMS: Readonly<Record<string, number>> = { " ": 0.283, "'": 0.196, "-": 0.338, A: 0.672, B: 0.672, C: 0.727, D: 0.727, E: 0.672, F: 0.616, G: 0.783, H: 0.727, I: 0.283, J: 0.505, K: 0.672, L: 0.561, M: 0.838, N: 0.727, O: 0.783, P: 0.672, Q: 0.783, R: 0.727, S: 0.672, T: 0.616, U: 0.727, V: 0.672, W: 0.949, Y: 0.672, Z: 0.616 };
const ems = (s: string, table: Readonly<Record<string, number>>): number => [...s].reduce((n, c) => n + (table[c] ?? 0.6), 0);

/** How many lines words of these widths take, a space between two on a line. */
function linesOf(widths: readonly number[], space: number, room: number): number {
  let n = 1;
  let x = 0;
  for (const w of widths) {
    if (x > 0 && x + space + w > room) (n++, (x = 0));
    x += (x > 0 ? space : 0) + w;
  }
  return n;
}

/** How many lines a title takes at a step of its sizes, `across` px of room to a line; null where it does not stand in the lines the step has. */
function nameLines(title: string, step: NameStep, across: number): number | null {
  const track = step.track === undefined ? 0.03 : Number.parseFloat(step.track);
  const wide = (w: string): number => (ems(w.toUpperCase(), NAME_EMS) + track * w.length) * step.px;
  // A line may break after a hyphen, as a browser breaks it ("Through-Stone").
  const parts = title.split(step.wrap ? /(?<=-)| / : / /).flatMap((word) => {
    if (step.syllables !== true || wide(word) <= across) return [word];
    return syllables(word).split(SOFT_HYPHEN).reduce<string[]>((lines, s) => (lines.length > 0 && wide(`${lines.at(-1)!}${s}-`) <= across ? [...lines.slice(0, -1), lines.at(-1)! + s] : [...lines, s]), []);
  });
  const at = parts.map(wide);
  const n = linesOf(at, (0.28 + track) * step.px, across);
  return Math.max(...at) <= across && n <= (step.three === true ? 3 : step.wrap ? 2 : 1) ? n : null;
}

/** A title as it stands on a face: the largest of its steps that holds it, and the lines it takes. */
function titleOn(title: string, rarity: Rarity, { w, h }: Size): { readonly step: NameStep; readonly lines: number } {
  const narrow = w < 136, kept = readsAt({ title }, w, h), name = kept?.title ?? title, across = w - 2 * padOf(w) - 4 - rarityCornerRoom(rarity, w), many = name.includes(" ");
  const step = (kept === null ? nameSteps(narrow, many) : keptNameSteps(narrow, many, kept.name, kept.whole)).find((s) => nameLines(name, s, across) !== null);
  if (step === undefined) throw new Error(`${title} fits at no size on ${w} by ${h}`);
  return { step, lines: nameLines(name, step, across)! };
}
const barOf = (title: string, rarity: Rarity, size: Size): number => {
  const { step, lines } = titleOn(title, rarity, size);
  return Math.max(size.w < 136 ? 22 : 26, (lines * NAME_LINE + 2 * NAME_INK) * step.px);
};

/** A card's words on a face with `across` px for them, as the page sets them (Card.tsx `wordsAt`): the first thing larger, its number larger still, and the rest on from it where its line holds it whole. */
function wordsOn({ first, rest }: Said, across: number): Settable {
  const lines = (s: string, px: number, from = 0): number => {
    let n = 1, x = from;
    for (const at of s.split(" ").map((w) => REG(w) * px)) {
      if (x > 0 && x + 0.278 * px + at > across) (n++, (x = 0));
      x += (x > 0 ? 0.278 * px : 0) + at;
    }
    return n;
  };
  return {
    lines: rest.length,
    opens: first !== "",
    at: (px, shown) => {
      const said = rest.slice(0, shown), high = 1.1 * px;
      if (said.some((s) => s.split(" ").some((w) => REG(w) * px > across))) return null;
      if (first === "") return { px, first: px, broken: false, tall: said.reduce((n, s) => n + lines(s, px) * high, 0) };
      const big = Math.min(24, px * 1.2), wide = first.split(/([+\u00d7]?\d+)/).reduce((n, part, i) => n + BOLD(part) * big * (i % 2 === 0 ? 1 : 1.62), 0);
      const on = /^[a-z]/.test(said[0] ?? "") && lines(said[0]!, px, wide) === 1;
      const top = Math.max(high, (/\d/.test(first) ? 1.62 : 1) * 0.95 * big);
      return { px, first: big, broken: !on, tall: top + said.slice(on ? 1 : 0).reduce((n, s) => n + lines(s, px) * high, 0) };
    },
  };
}

/** A card on a face of this size, as the shell shares its height out (Card.tsx `shareFace`), on the level its row's words begin on. */
function shared(c: Said, size: Size, short?: "first" | "sentences", level: (own: Asks | null) => number = () => 0, asked = 0) {
  const { w, h } = size, pad = padOf(w), room = h - 2 * pad - barOf(c.title, c.rarity, size) - 2 * (w < 136 ? 2 : 3);
  const words = wordsOn(c, w - 2 * pad), at = shareFace(words, h, room, pictureMost(w, h), Math.max(asked, readsAt({ title: c.title }, w, h)?.words ?? 11), short, level);
  return { ...at, past: Math.round((words.at(at.px, at.lines)?.tall ?? 0) + at.high - room) };
}

const t = courseTuning(game);
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** Every card at the levels a forge gives it, stone to lake-iron. */
const PRINTED: readonly Said[] = KEYS.flatMap((k) =>
  [1, 2, 3].map((tier) => {
    const def = game.content.cards[kindId(k)]!, data = cardData(game, def.id)!;
    return { k, tier, wide: cardWidth(def, data, t), title: def.name, rarity: def.rarity, ...faceWords(data, tier, t) };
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
    // In a list a card with no first thing says its first sentence, a px under that where it is a long one (Leave a Gap).
    expect(small(PRINTED, SMALL_LAYOUT, "sentences", 14.5)).toEqual([]);
    expect(named(PRINTED.filter((c) => small([c], SMALL_LAYOUT, "sentences").length > 0))).toEqual(["lightroom", "gap"]);
  });

  it("at 20 px and over a picture on a slab, where a card is met for the first time", () => {
    const slab = offeredAt({ w: 226, h: 281 }), k = (226 / OFFERED.laid) * DESK.glass;
    const at = PRINTED.filter((c) => c.tier === 1).map((c) => ({ c, at: shared(c, slab, undefined, undefined, OFFERED.words) }));
    expect(at.filter((x) => x.at.px * k < 20 || x.at.high < 36).map((x) => x.c.k)).toEqual([]);
    expect(at.filter((x) => x.at.high * k < 80).map((x) => x.c.k), "the one with the longest words").toEqual(["turf"]);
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

  it("laid, every card keeps it, at every window of the grid: at 1024 by 768 the one with two lines of name on two low blocks alone has none", () => {
    const none: string[] = [];
    for (const [w, h] of [...SIZE_GRID, [1728, 934] as const]) {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = fightLayout(b.box, [1], 0, 4);
      for (const wide of [1, 2, 3]) none.push(...named(PRINTED.filter((c) => c.wide === wide && shared(c, laidBox(cellAt(l.course, 1, wide)), "first").high < 20)).map((k) => `${k} at ${w} by ${h}`));
    }
    expect(none).toEqual(["featherplug at 1024 by 768"]);
  });
});
