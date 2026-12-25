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
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { textPx } from "../../../../packages/shell/src/theme/text.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { FaceMetrics, FaceWords, Measured } from "../../art/faces.ts";
import { CHECKS, faceTexts, linesOf, marksOf, titleWide, wordsHigh } from "../../art/faces.ts";
import { game } from "../../content/index.ts";
import { cardSides } from "../sides.ts";
import { FOOT, PICTURE, PICTURE_LARGER, WORDS_READ, cutOf, nameAt, nameMost, nameWide, wordSizes, wordsAt, wordsMost } from "../ticket.tsx";
import { BILLED_CARD, FACE_LEAST, FACE_RATIO, drawerFace } from "../faces.ts";
import { BERTH_FACE } from "../chart.tsx";
import { benchLay, shopLay } from "../near.ts";
import { giftLay } from "../gift.tsx";
import { landLay } from "../land.tsx";
import { offerLay, offerUnder } from "../offer.ts";
import { terms } from "../../wiki/terms.ts";
import client from "../index.tsx";
import { FITTINGS } from "./page-at.tsx";
import { HAND_LAY, HAND_X, SLOT, endColumn, handSpots } from "../layout.tsx";

const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "faces.json"), "utf8")) as { readonly checks: readonly { readonly w: number; readonly px: number }[]; readonly metrics: FaceMetrics; readonly faces: readonly Measured[] };
const M = FIXTURE.metrics;
/** Every card a run can deal, as its words stand now. */
const FACES = faceTexts();

/** How tall a card's words stand at `px` in `w`: as the browser drew them where it was asked just that, else as they are read. */
function high(f: FaceWords, w: number, px: number): number {
  const i = CHECKS.findIndex((c) => c.w === w && c.px === px);
  return FIXTURE.faces.find((x) => i >= 0 && x.card === f.card && x.tier === f.tier && x.text === f.text)?.high[i] ?? wordsHigh(M, f, w, px);
}

/** The size a card's words stand at on a ticket `w` by `h`, `foot` of it behind the rack's lip, or null where they are not whole at any. `phone`: on one, as a player with `text` has it. */
function sizeOn(f: FaceWords, w: number, h: number, foot = 0, phone: { readonly text: TextSize } | null = null): number | null {
  const [on, larger] = [phone !== null, phone !== null && phone.text !== "normal"];
  const cut = cutOf(w, on);
  const wide = titleWide(M, f.title.replace(/\+$/, ""));
  const words = f.title.split(" ").map((x) => titleWide(M, x));
  const room = nameWide(cut, w, f.rarity);
  const name = nameAt((px, lines) => (lines === 1 ? wide * px <= room : Math.max(...words) * px <= room && wide * px <= 1.7 * room), nameMost(cut, w, h, on), words.length > 1);
  return wordsAt((px) => high(f, w - 2 * cut.side, px), h - foot, wordsMost(cut, h - foot, name), wordSizes(w, h, on, 1, larger), larger ? PICTURE_LARGER : PICTURE);
}

const boxOf = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w} by ${h} is a size of the grid`);
  return b.box;
};

const FENCE = game.content.economy.fence;
/** The shop's shelf at its fullest. */
const shelf = (box: DesignBox) => shopLay(box, FENCE.cards, FITTINGS.slice(0, FENCE.relics)).cards[0]!;

/** A hand of `n` as the page lays it: a card's size in it. */
const handFace = (n: number, box: DesignBox): { readonly w: number; readonly h: number } => {
  const { w, h } = handSpots(n, box.size.w - HAND_X - endColumn(box.size))[0]!;
  return { w, h };
};

/** One of `n` cards offered on the land a fight was won on. */
const offered = (box: DesignBox, n = 3) => offerLay(box, landLay({ obs: null, shown: null }, box, offerUnder(box)).rail, { tickets: n }).tickets[0]!;

/** Each face the client draws a card whole at, on a page drawn in `box`. */
function sizesAt(box: DesignBox): readonly { readonly where: string; readonly w: number; readonly h: number; readonly foot?: number }[] {
  return [
    { where: "the hand", ...handFace(5, box), foot: FOOT },
    { where: "the deck drawer", ...drawerFace(box) },
    { where: "the Cash Cow's car", ...shelf(box) },
    { where: "Buck's cab", ...giftLay(box, 3, ["a line of his"]).cards[0]! },
    { where: "the reward", ...offered(box) },
    { where: "the reward of four", ...offered(box, 4) },
    { where: "a Berth's row", ...BERTH_FACE },
    { where: "the card his bill goes on", ...BILLED_CARD },
    ...(["shop", "shed"] as const).flatMap((what) => [5, 7, 14, 30].map((n) => ({ where: `${n} kinds on the bench of the ${what}`, ...benchLay(box, n, what, { lever: what === "shed" }).face }))),
    { where: "kinds on the bench with what each pays under it", ...benchLay(box, 14, "shop", { feet: true }).face },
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

  // Regression (a stranger's look, 2026-12-24): at Largest the fittings under them grew, and the cards' own words fell from 12 px to 11.
  it.each([[844, 390], [932, 430], [800, 360], [750, 340]] as const)("keeps the shop's cards at a phone's %i by %i as large in their words when the player asks for larger ones", (w, h) => {
    const b = boxFor({ w, h }, "phone", true);
    if (!b.ok) throw new Error(`${w} by ${h} is a phone`);
    const cards = (text: TextSize) => {
      const c = shopLay(b.box, FENCE.cards, ["Dinner Triangle", "Mailbag", "Turnstile"].map((name) => FITTINGS.find((f) => f.name === name)!), (px) => textPx(px, text)).cards[0]!;
      return FACES.map((f) => sizeOn(f, c.w, c.h, 0, { text }) ?? 0);
    };
    const normal = cards("normal");
    for (const text of ["large", "largest"] as const) expect(cards(text).flatMap((px, i) => (px < normal[i]! ? [`${FACES[i]!.title} at ${text}: ${px} for ${normal[i]}`] : []))).toEqual([]);
  });

  // The Mac, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("writes every card of a hand of five and every card offered at 16 px on a window 1728 by 934", () => {
    const box = boxOf(1728, 934);
    expect(WORDS_READ.desk * box.scale).toBeGreaterThanOrEqual(16);
    for (const s of [{ ...handFace(5, box), foot: FOOT }, { ...offered(box), foot: 0 }, { ...offered(box, 4), foot: 0 }]) expect(FACES.filter((f) => (sizeOn(f, s.w, s.h, s.foot) ?? 0) < WORDS_READ.desk).map((f) => `${f.card} on ${s.w} by ${s.h}`)).toEqual([]);
  });

  // Where a lay is free (Flying Switch, a card back in the hand with a Knuckle Coupler) every card of the hand may say so.
  it.each([...SIZE_GRID, [1728, 934] as const].map(([w, h]) => ({ w, h })))("holds them whole in the hand with a free lay said too, at $w by $h", ({ w, h }) => {
    const free = FACES.map((f) => f.text.replace(/\bPlay or couple: /, "Play for 1, or couple for 0: ").replace(/\bCouple: /, "Couple for 0: ")).map((text, i) => ({ ...FACES[i]!, text, marks: marksOf(text) }));
    const s = handFace(5, boxOf(w, h));
    expect(free.filter((f) => sizeOn(f, s.w, s.h, FOOT) === null).map((f) => f.title)).toEqual([]);
    if (w === 1728) expect(free.filter((f) => sizeOn(f, s.w, s.h, FOOT)! < WORDS_READ.desk && !LONGER.has(f.card)).map((f) => f.title)).toEqual([]);
  });

  // Cards whose words are decided and longer than that (24 December 2026): they stand whole, a size smaller where the ticket is narrow.
  const LONGER: ReadonlySet<string> = new Set(["moove_over", "holy_cow", "twice_cooked", "all_change", "carry_on", "youre_hired", "deja_moo", "dead_ringers", "cowpower"]);
  // A card that needs more has too many words: fewer say it better than smaller ones.
  it.each([{ words: 206, lines: 6 }, { words: 167, lines: 7 }])("has no card with more words than $lines lines, $words wide", ({ words, lines }) => {
    const taken = (f: FaceWords): number => linesOf(f.text, high(f, words, WORDS_READ.desk), WORDS_READ.desk);
    expect(FACES.filter((f) => taken(f) > lines + (LONGER.has(f.card) ? 1 : 0)).map((f) => `${f.title}: ${taken(f)}`)).toEqual([]);
  });

  it("draws the reward and what the Cash Cow sells at their full size where the page is wide enough", () => {
    expect(shelf(boxOf(1728, 934)).w).toBeGreaterThanOrEqual(185);
    expect([offered(boxOf(1728, 934)), offered(boxOf(1440, 900))].map((c) => Math.round(c.w))).toEqual([241, 241]);
    expect(offered(boxOf(1024, 768)).w).toBeGreaterThan(SLOT.w);
    // His window: a hand of five at the widest ticket.
    expect(handFace(5, boxOf(1728, 934)).w).toBe(HAND_LAY.w);
  });

  // The owner, 2026-12-23: while the cards stand side by side their words are whole, and where there are too many for that they show none.
  it("reads every card at 14 px on his window in as many as stand side by side, and covers the rest alike", () => {
    const his = boxOf(1728, 934);
    expect(FACES.filter((f) => (sizeOn(f, HAND_LAY.whole, HAND_LAY.h, FOOT) ?? 0) * his.scale < (LONGER.has(f.card) ? 12 : 14)).map((f) => f.card)).toEqual([]);
    const whole = (w: number, h: number): number => [...Array(16).keys()].filter((n) => n > 0 && handSpots(n, boxOf(w, h).size.w - HAND_X - endColumn(boxOf(w, h).size)).every((s) => !s.narrow)).at(-1)!;
    expect([[1728, 934], [1440, 900], [1280, 720], [1024, 768]].map(([w, h]) => whole(w!, h!))).toEqual([8, 6, 6, 5]);
    for (const n of [9, 10, 12]) expect(new Set(handSpots(n, his.size.w - HAND_X - endColumn(his.size)).slice(0, -1).map((s) => s.inSight)).size, `${n} cards`).toBe(1);
  });
});
