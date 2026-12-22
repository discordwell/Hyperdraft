// Every card face Last Train draws holds its words (early slice, verifier r1 finding 1: at the template's 120 by 170
// hand, the drawer's 104 by 146 and the crate's 128 by 180, Steam Hammer's picture went to a hairline and Bellows's,
// Scalding Jet's, Open Her Up's and Cinder's to strips, in the hand, the shop and the deck drawer). A face of the shell's
// Card cuts its picture window, a quarter at a time, until its words fit at 11 px (Card.tsx `fitText`), and past the
// last quarter its words run out of their box. Here:
//
// - each card's words are read as the browser measured them in the game's fonts (art/faces.ts, written to faces.json),
//   or, for a card tuned since (LN381: the probes tune cards while the screen is built), by a conservative estimate from
//   the same fonts' measured characters; a card is never failed for having no measure, only for words that do not fit;
// - every face the client draws, at every size of the grid, holds every card's words whole (the slice's gate,
//   2026-12-15, screen.clipping: the Cash Cow's pick of the deck at 93 by 136 and the shed's at 96 by 146 at 1024 by
//   768, where the Ash Hopper's words ran 2 to 20 px past their box);
// - at 1440 by 900 each face keeps three quarters of the picture or more, half in the hand and a Berth's row.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/faces.test.tsx --maxWorkers 2

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { windowGap, windowHeight } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { rarityCornerRoom } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { FORMS, boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { TAKE_OUT_FACES, wideCard } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Rarity } from "../../../../packages/core/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { FaceMetrics, FaceWords as Measured } from "../../art/faces.ts";
import { LINE_AT_11, WIDTHS, estimateText, estimateTitle, faceTexts, marksOf, padOf, PLUS_CLEAR, wordsWide } from "../../art/faces.ts";
import { game } from "../../content/index.ts";
import { FACE_LEAST, FACE_RATIO, OUT_FACE, SHOP_CARD, drawerFace } from "../faces.ts";
import { BERTH_FACE, deckRow } from "../chart.tsx";
import { REWARD_CARD, crateOf, rewardCard, shedRows } from "../pages.tsx";
import { terms } from "../../wiki/terms.ts";
import client from "../index.tsx";
import { HAND_X, SLOT, endColumn, slotOf } from "../layout.tsx";

type Heights = { readonly whole: number; readonly cut: number };
const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "faces.json"), "utf8")) as { readonly widths: readonly number[]; readonly metrics: FaceMetrics; readonly faces: readonly Measured[] };
const M = FIXTURE.metrics;

/** A face's words as the test reads them: the browser's measure where there is one, else the estimate. */
type Face = { readonly title: string; readonly tier: number; readonly rarity: string; readonly measured: boolean; readonly titleAt10: number; at(w: number): Heights & { readonly widest: number } };

/** The estimate of a text at a face `w` wide: its lines at 11 px in each line box, and its widest line. */
function estimated(f: Pick<Measured, "text" | "marks" | "tier">, w: number): Heights & { readonly widest: number } {
  const e = estimateText(M, f.text, wordsWide(w, f.tier), f.marks);
  return { whole: e.lines * LINE_AT_11.whole, cut: e.lines * LINE_AT_11.cut, widest: e.widest };
}

/** Every face a run can deal, as its words stand now. */
const FACES: readonly Face[] = faceTexts().map((f) => {
  const m = FIXTURE.faces.find((x) => x.card === f.card && x.tier === f.tier && x.title === f.title && x.text === f.text && JSON.stringify(x.marks) === JSON.stringify(f.marks));
  return {
    title: f.title,
    tier: f.tier,
    rarity: f.rarity,
    measured: m !== undefined,
    titleAt10: m?.titleAt10 ?? estimateTitle(M, f.title),
    at: (w) => {
      const got = m?.at[String(w)];
      return got === undefined ? estimated(f, w) : { ...got, widest: 0 };
    },
  };
});

/** The title bar's height (Card.tsx, name.ts `nameSteps`, `nameBox`): the cost disc, or the title's box where it is taller. */
function barHeight(f: Face, w: number): number {
  const narrow = w < 136;
  const pad = padOf(w);
  const disc = narrow ? 22 : 26;
  const room = w - 2 * pad - disc - 5 - 4 - rarityCornerRoom(f.rarity as Rarity, w);
  // A title on one line at its smallest one-line step before it wraps (13 px narrow, 14 wide): 1.15 lines and ink room.
  const one = narrow ? 13 : 14;
  if ((f.titleAt10 * one) / 10 <= room) return Math.max(disc, one * 1.45);
  // Else on two lines at the wrap's first step (14 px narrow, 15 wide).
  const two = narrow ? 14 : 15;
  return Math.max(disc, two * 2.6);
}

/** The picture's step a face of w by h draws a card's words at, 11 px: 0 whole, 1 three quarters, 2 a half, 3 a quarter, 4 none; 5, past its box. */
function stepOf(f: Face, w: number, h: number): number {
  const at = f.at(w);
  const pad = padOf(w);
  if (at.widest > wordsWide(w, f.tier)) return 5;
  const gap = w < 136 ? 2 : 3;
  for (let step = 0; step < 5; step++) {
    const win = windowHeight(w - 2 * pad, h, pad, step);
    const room = h - 2 * pad - barHeight(f, w) - 2 * gap - win - windowGap(win) - (f.tier > 0 ? PLUS_CLEAR.foot : 0);
    if ((step === 0 ? at.whole : at.cut) <= room + 0.3) return step;
  }
  return 5;
}

const boxOf = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w} by ${h} is a size of the grid`);
  return b.box;
};

const FENCE = game.content.economy.fence;
/** The deck a run starts with, as the copies of each card: the piles the Cash Cow's pick and the shed draw. */
const STARTER = Object.values(game.content.starterDeck.reduce<Record<string, number>>((n, c) => ({ ...n, [String(c)]: (n[String(c)] ?? 0) + 1 }), {}));

/** Each face the client draws a card whole at, on a page drawn in `box`. */
function sizesAt(box: DesignBox): readonly { readonly where: string; readonly w: number; readonly h: number }[] {
  return [
    { where: "the hand", ...slotOf(5, box.size.w - HAND_X - endColumn(box.size)) },
    { where: "the deck drawer", ...drawerFace(box) },
    { where: "the Cash Cow's crate", ...crateOf(box, FENCE.cards, FENCE.relics).card },
    { where: "the reward", ...rewardCard(box, 0) },
    { where: "the reward over a Berth's row", ...rewardCard(box, deckRow(1, box.size).h) },
    { where: "a Berth's row", ...BERTH_FACE },
    { where: "the deck opened at the Cash Cow's", ...OUT_FACE },
    { where: "the card picked at the Cash Cow's", ...TAKE_OUT_FACES.desk.big },
    { where: "the engine shed", ...shedRows(box, STARTER).face },
  ];
}

describe("a card's face, at every size the client draws one", () => {
  it("is read in the client's own words, and every card the game deals is read, measured or estimated", () => {
    // The marks a face is read with are the terms the shell marks by (index.tsx `words.terms`).
    expect(marksOf("Gain 5 Block.")).toEqual([[7, 12]]);
    expect(client.words.terms).toBe(terms);
    expect([...FIXTURE.widths]).toEqual([...WIDTHS]);
    expect(FACES.length).toBe(faceTexts().length);
    expect(M.chars.length).toBe(M.text.length);
    expect(M.chars.length).toBe(M.keyword.length);
    expect(M.chars.length).toBe(M.title.length);
  });

  // The estimate stands in for a measure only where it never says less than the browser measured: on every face the
  // tool measured, at every width, as the fixture holds its words (whatever the cards say now).
  it("estimates no face's words shorter, and no title narrower, than the browser measured them", () => {
    const under: string[] = [];
    for (const f of FIXTURE.faces) {
      if (estimateTitle(M, f.title) < f.titleAt10 - 0.15) under.push(`${f.title}: title ${estimateTitle(M, f.title).toFixed(1)} under ${f.titleAt10}`);
      for (const w of FIXTURE.widths) {
        const e = estimated(f, w);
        const got = f.at[String(w)]!;
        if (e.whole < got.whole - 0.15 || e.cut < got.cut - 0.15) under.push(`${f.title} at ${w}: ${e.whole.toFixed(1)} under ${got.whole}`);
      }
    }
    expect(under).toEqual([]);
  });

  it("holds every card's words whole at the least face, and at every width from there to the hand's", () => {
    for (let w = FACE_LEAST.w; w <= SLOT.w; w++) {
      const h = Math.round(w * FACE_RATIO);
      const past = FACES.filter((f) => stepOf(f, w, h) > 4).map((f) => `${f.title}${f.measured ? "" : " (estimated)"} at ${w} by ${h}`);
      expect(past).toEqual([]);
    }
  });

  it.each([...SIZE_GRID, [1728, 934] as const].map(([w, h]) => ({ w, h })))("holds every card's words whole on every page at $w by $h", ({ w, h }) => {
    for (const s of sizesAt(boxOf(w, h))) {
      const past = FACES.filter((f) => stepOf(f, s.w, s.h) > 4).map((f) => `${s.where} (${s.w} by ${s.h}): ${f.title}${f.measured ? "" : " (estimated)"}`);
      expect(past).toEqual([]);
    }
  });

  // At 1440 by 900 every face keeps its picture: three quarters of it or more, half in the hand's 214 px band (where a
  // title on two lines leaves half) and a Berth's row (drawn at the hand's face).
  // The deck opened at the shop is read a card at a time: the one picked keeps its picture.
  it.each(sizesAt(boxOf(1440, 900)).filter((s) => s.where !== "the reward over a Berth's row" && s.where !== "the deck opened at the Cash Cow's"))("keeps half the picture or more in $where ($w by $h) at 1440 by 900, and three quarters off the hand", ({ where, w, h }) => {
    const least = where === "the hand" || where === "a Berth's row" || where === "the engine shed" ? 2 : 1;
    const cut = FACES.filter((f) => stepOf(f, w, h) > least).map((f) => `${f.title}: step ${stepOf(f, w, h)}`);
    expect(cut).toEqual([]);
  });

  // At a phone's least size for rules, on the smallest phone: the picture gives its whole room before a word is cut.
  it("holds every card's words whole on the card picked at the Cash Cow's on the smallest phone", () => {
    const { w, h } = wideCard(FORMS.phone.narrow.h - PHONE.bar);
    const px = PHONE.rules;
    const past = FACES.filter((f) => {
      const { cut } = f.at((w * 11) / px);
      return (cut * px) / 11 > h - 2 * padOf(w) - barHeight(f, w) - 3 - (f.tier > 0 ? PLUS_CLEAR.foot : 0) + 0.3;
    }).map((f) => f.title);
    expect(past).toEqual([]);
  });

  it("draws the crate and the reward at their full size where the page is wide enough", () => {
    expect(crateOf(boxOf(1440, 900), FENCE.cards, FENCE.relics).card).toEqual(SHOP_CARD);
    expect(crateOf(boxOf(1728, 934), FENCE.cards, FENCE.relics).card).toEqual(REWARD_CARD);
    expect(sizesAt(boxOf(1440, 900)).find((s) => s.where === "the reward")).toMatchObject(REWARD_CARD);
    // His window: a hand of up to seven at the wide size, and never one that overlaps where the plain size would not.
    const room = boxOf(1728, 934).size.w - HAND_X - endColumn(boxOf(1728, 934).size);
    expect([5, 7, 8, 10].map((n) => slotOf(n, room).w)).toEqual([167, 167, 150, SLOT.w]);
    expect(slotOf(5, 1440 - HAND_X - endColumn({ w: 1440, h: 900 }))).toEqual({ w: SLOT.w, h: SLOT.h });
  });
});
