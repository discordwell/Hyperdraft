// Every card Last Train draws holds its words whole (early slice, verifier r1 finding 1: at the template's 120 by 170
// hand, the drawer's 104 by 146 and the crate's 128 by 180, Steam Hammer's picture went to a hairline and Bellows's,
// Scalding Jet's, Open Her Up's and Cinder's to strips, in the hand, the shop and the deck drawer). A ticket
// (ticket.tsx) keeps its cost and its name on its painting and gives the rest to the words, at the size they are read at
// or, where they are too many, the largest that holds them (`wordsAt`). Here:
//
// - each card's words are read by the letters' widths as a browser measured them (art/faces.ts, written to faces.json),
//   a little wide, so a card tuned since needs no new measure (LN381: the probes tune cards while the screen is built);
// - every ticket the client draws, at every size of the grid, holds every card's words whole (the slice's gate,
//   2026-12-15, screen.clipping: the Cash Cow's pick of the deck at 93 by 136 and the shed's at 96 by 146 at 1024 by
//   768, where the Ash Hopper's words ran 2 to 20 px past their box);
// - in a hand of five at 1728 by 934 they stand at 16 px on the glass, and no card has more words than a ticket has lines.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/faces.test.tsx --maxWorkers 2

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT_FACES } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { FaceMetrics, FaceWords, Measured } from "../../art/faces.ts";
import { CHECKS, faceTexts, linesOf, marksOf, titleWide, wordsHigh } from "../../art/faces.ts";
import { game } from "../../content/index.ts";
import { cardSides } from "../sides.ts";
import { FOOT, WORDS_READ, cutOf, nameAt, nameMost, nameWide, wordSizes, wordsAt, wordsMost } from "../ticket.tsx";
import { FACE_LEAST, FACE_RATIO, OUT_FACE, SHOP_CARD, drawerFace } from "../faces.ts";
import { BERTH_FACE, deckRow } from "../chart.tsx";
import { crateOf, shedRows } from "../pages.tsx";
import { OFFER_FACE, landLay, offerLay, offerAsks } from "../land.tsx";
import { terms } from "../../wiki/terms.ts";
import client from "../index.tsx";
import { HAND_LAY, HAND_X, SLOT, endColumn } from "../layout.tsx";
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";

const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "faces.json"), "utf8")) as { readonly checks: readonly { readonly w: number; readonly px: number }[]; readonly metrics: FaceMetrics; readonly faces: readonly Measured[] };
const M = FIXTURE.metrics;
/** Every card a run can deal, as its words stand now. */
const FACES = faceTexts();

/** How tall a card's words stand at `px` in `w`: as the browser drew them where it was asked just that, else as they are read. */
function high(f: FaceWords, w: number, px: number): number {
  const i = CHECKS.findIndex((c) => c.w === w && c.px === px);
  return FIXTURE.faces.find((x) => i >= 0 && x.card === f.card && x.tier === f.tier && x.text === f.text)?.high[i] ?? wordsHigh(M, f, w, px);
}

/** The size a card's words stand at on a ticket `w` by `h`, `foot` of it behind the rack's lip, or null where they are not whole at any. */
function sizeOn(f: FaceWords, w: number, h: number, foot = 0): number | null {
  const cut = cutOf(w, false);
  const wide = titleWide(M, f.title.replace(/\+$/, ""));
  const words = f.title.split(" ").map((x) => titleWide(M, x));
  const room = nameWide(cut, w, f.rarity);
  const name = nameAt((px, lines) => (lines === 1 ? wide * px <= room : Math.max(...words) * px <= room && wide * px <= 1.7 * room), nameMost(cut, h, false), words.length > 1);
  return wordsAt((px) => high(f, w - 2 * cut.side, px), h - foot, wordsMost(cut, h - foot, name), wordSizes(h, false));
}

const boxOf = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w} by ${h} is a size of the grid`);
  return b.box;
};

const FENCE = game.content.economy.fence;
/** The deck a run starts with, as the copies of each card: the piles the Cash Cow's pick and the shed draw. */
const STARTER = Object.values(game.content.starterDeck.reduce<Record<string, number>>((n, c) => ({ ...n, [String(c)]: (n[String(c)] ?? 0) + 1 }), {}));

/** A hand of `n` as the page lays it: a card's size in it. */
const handFace = (n: number, box: DesignBox): { readonly w: number; readonly h: number } => {
  const { w, h } = layHand(n, box.size.w - HAND_X - endColumn(box.size), HAND_LAY)[0]!;
  return { w, h };
};

/** An offered card on the land a fight was won on, over `below` px of a Berth's row. */
const offered = (box: DesignBox, below: number) => offerLay(box.size.h, landLay({ obs: null, shown: null }, box, offerAsks(below)).rail, below).face;

/** Each face the client draws a card whole at, on a page drawn in `box`. */
function sizesAt(box: DesignBox): readonly { readonly where: string; readonly w: number; readonly h: number; readonly foot?: number }[] {
  return [
    { where: "the hand", ...handFace(5, box), foot: FOOT },
    { where: "the deck drawer", ...drawerFace(box) },
    { where: "the Cash Cow's crate", ...crateOf(box, FENCE.cards, FENCE.relics).card },
    { where: "the reward", ...offered(box, 0) },
    { where: "the reward over a Berth's row", ...offered(box, deckRow(1, box.size).h) },
    { where: "a Berth's row", ...BERTH_FACE },
    { where: "the deck opened at the Cash Cow's", ...OUT_FACE.desk },
    { where: "the card picked at the Cash Cow's", ...TAKE_OUT_FACES.desk.big },
    { where: "the engine shed", ...shedRows(box, STARTER).face },
  ];
}

describe("a card's ticket, at every size the client draws one", () => {
  it("is read in the client's own words", () => {
    // The marks a face is read with are the terms the shell marks by (index.tsx `words.terms`).
    expect(marksOf("Gain 5 Block.")).toEqual([[7, 12]]);
    expect(client.words.terms).toBe(terms);
    expect(FIXTURE.checks).toEqual(CHECKS);
    // A card's words stand in their parts, but for the few that are never played.
    expect([...new Set(FACES.filter((f) => cardSides(f.text) === null).map((f) => f.card))]).toEqual(["cinder", "boxcar", "ear_tag"]);
    for (const table of [M.text, M.keyword, M.name, M.title]) expect(table.length).toBe(M.chars.length);
  });

  // The reading stands in for the browser only where it never says less than the browser drew: on every card that was
  // measured, as the fixture holds its words (whatever the cards say now).
  it("reads no card's words shorter, and no title narrower, than the browser drew them", () => {
    const under: string[] = [];
    for (const f of FIXTURE.faces) {
      if (titleWide(M, f.title) < f.titleWide - 0.01) under.push(`${f.title}: title ${titleWide(M, f.title).toFixed(2)} under ${f.titleWide}`);
      for (const [i, { w, px }] of FIXTURE.checks.entries()) {
        const high = wordsHigh(M, f, w, px);
        if (high < f.high[i]! - 1) under.push(`${f.title} at ${px} px in ${w}: ${high.toFixed(1)} under ${f.high[i]}`);
      }
    }
    expect(under).toEqual([]);
  });

  it("holds every card's words whole at the least face, and at every width from there to the whole one's", () => {
    for (let w = FACE_LEAST.w; w <= SLOT.w; w++) {
      const h = Math.round(w * FACE_RATIO);
      expect(FACES.filter((f) => sizeOn(f, w, h) === null).map((f) => `${f.title} at ${w} by ${h}`)).toEqual([]);
    }
  });

  it.each([...SIZE_GRID, [1728, 934] as const].map(([w, h]) => ({ w, h })))("holds every card's words whole on every page at $w by $h", ({ w, h }) => {
    for (const s of sizesAt(boxOf(w, h))) expect(FACES.filter((f) => sizeOn(f, s.w, s.h, s.foot) === null).map((f) => `${s.where} (${s.w} by ${s.h}): ${f.title}`)).toEqual([]);
  });

  // The Mac, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("writes every card of a hand of five at 16 px on a window 1728 by 934", () => {
    const box = boxOf(1728, 934);
    expect(WORDS_READ.desk * box.scale).toBeGreaterThanOrEqual(16);
    const { w, h } = handFace(5, box);
    const small = FACES.filter((f) => (sizeOn(f, w, h, FOOT) ?? 0) < WORDS_READ.desk).map((f) => f.card);
    expect(small).toEqual([]);
  });

  // A card that needs more has too many words: fewer say it better than smaller ones.
  it.each([{ words: 206, lines: 6 }, { words: 167, lines: 7 }])("has no card with more words than $lines lines, $words wide", ({ words, lines }) => {
    const taken = (f: FaceWords): number => linesOf(f.text, high(f, words, WORDS_READ.desk), WORDS_READ.desk);
    expect(FACES.filter((f) => taken(f) > lines).map((f) => `${f.title}: ${taken(f)}`)).toEqual([]);
  });

  it("draws the crate and the reward at their full size where the page is wide enough", () => {
    expect(crateOf(boxOf(1440, 900), FENCE.cards, FENCE.relics).card).toEqual(SHOP_CARD);
    expect(crateOf(boxOf(1728, 934), FENCE.cards, FENCE.relics).card).toEqual(OFFER_FACE.card);
    const reward = (w: number, h: number, below: number) => offered(boxOf(w, h), below);
    const drawn = (c: { readonly w: number; readonly grown: number }) => Math.round(c.w * c.grown);
    expect([reward(1728, 934, 0), reward(1440, 900, 0)].map(drawn)).toEqual([314, 314]);
    expect(drawn(reward(1728, 934, deckRow(1, boxOf(1728, 934).size).h))).toBeGreaterThanOrEqual(OFFER_FACE.card.w);
    expect(drawn(reward(1024, 768, 0))).toBeGreaterThan(OFFER_FACE.card.w);
    // His window: a hand of five at the widest ticket, and of up to seven whole.
    expect(handFace(5, boxOf(1728, 934)).w).toBe(HAND_LAY.w);
    expect(layHand(7, boxOf(1728, 934).size.w - HAND_X - endColumn(boxOf(1728, 934).size), HAND_LAY).every((s) => !s.narrow)).toBe(true);
  });
});
