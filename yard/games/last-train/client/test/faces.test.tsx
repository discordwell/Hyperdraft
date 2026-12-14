// Every card face Last Train draws keeps its picture (early slice, verifier r1 finding 1: at the template's 120 by 170
// hand, the drawer's 104 by 146 and the crate's 128 by 180, Steam Hammer's picture went to a hairline and Bellows's,
// Scalding Jet's, Open Her Up's and Cinder's to strips, in the hand, the shop and the deck drawer). A face of the shell's
// Card cuts its picture window, a quarter at a time, until its words fit at 11 px (Card.tsx `fitText`); here each face
// size the client draws at 1440 by 900 holds every card's words, as the browser measured them in the game's fonts
// (art/faces.ts, written to faces.json), with the window cut once at most: three quarters of the picture or more.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/faces.test.tsx --maxWorkers 2

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { windowGap, windowHeight } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { rarityCornerRoom } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Rarity } from "../../../../packages/core/src/index.ts";
import { KEYWORD_WORDS, WIDTHS, faceTexts, padOf } from "../../art/faces.ts";
import { SHOP_CARD, drawerFace } from "../faces.ts";
import { BERTH_FACE } from "../chart.tsx";
import { REWARD_CARD } from "../pages.tsx";
import { SLOT } from "../layout.tsx";
import { KEYWORDS } from "../words.tsx";

type Measured = { readonly card: string; readonly tier: number; readonly rarity: string; readonly title: string; readonly text: string; readonly titleAt10: number; readonly at: Readonly<Record<string, { readonly whole: number; readonly cut: number }>> };
const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "faces.json"), "utf8")) as { readonly keywords: readonly string[]; readonly widths: readonly number[]; readonly faces: readonly Measured[] };

/** The title bar's height (Card.tsx, name.ts `nameSteps`, `nameBox`): the cost disc, or the title's box where it is taller. */
function barHeight(f: Measured, w: number): number {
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

/** The picture's step a face of w by h draws a card's words at, 11 px: 0 whole, 1 three quarters, 2 a half, ... */
function stepOf(f: Measured, w: number, h: number): number {
  const at = f.at[String(w)];
  if (at === undefined) throw new Error(`faces.json has no measure at ${w} px: add ${w} to art/faces.ts WIDTHS and run it`);
  const pad = padOf(w);
  const gap = w < 136 ? 2 : 3;
  for (let step = 0; step < 5; step++) {
    const win = windowHeight(w - 2 * pad, h, pad, step);
    const room = h - 2 * pad - barHeight(f, w) - 2 * gap - win - windowGap(win);
    if ((step === 0 ? at.whole : at.cut) <= room + 0.3) return step;
  }
  return 5;
}

const box = boxFor({ w: 1440, h: 900 });
if (!box.ok) throw new Error("1440 by 900 is a size of the grid");
const SIZES = [
  { where: "the hand", w: SLOT.w, h: SLOT.h },
  { where: "the deck drawer", ...drawerFace(box.box) },
  { where: "the Cash Cow's crate", ...SHOP_CARD },
  { where: "the reward", ...REWARD_CARD },
  // A Berth's row (early slice, verifier r3, its blocker: at 72 by 100 Armour Plate's name read "ARMC PLATE").
  { where: "a Berth's row", ...BERTH_FACE },
];

describe("a card's face, at every size the client draws one", () => {
  it("is measured for every card the game deals, at every tier, as its words are now", () => {
    expect([...FIXTURE.keywords]).toEqual(Object.keys(KEYWORDS));
    expect([...FIXTURE.widths]).toEqual([...WIDTHS]);
    const measured = new Set(FIXTURE.faces.map((f) => `${f.card}@${f.tier}: ${f.title}: ${f.text}`));
    const stale = faceTexts().filter((f) => !measured.has(`${f.card}@${f.tier}: ${f.title}: ${f.text}`));
    expect(stale.map((f) => `${f.title} (run art/faces.ts again)`)).toEqual([]);
    for (const s of SIZES) expect(FIXTURE.widths, s.where).toContain(s.w);
  });

  // The hand's 214 px band holds a face no taller than 196: a title on two lines there leaves half the picture.
  it.each(SIZES)("keeps half the picture or more in $where ($w by $h), and three quarters off the hand", ({ where, w, h }) => {
    const least = where === "the hand" || where === "a Berth's row" ? 2 : 1;
    const cut = FIXTURE.faces.filter((f) => stepOf(f, w, h) > least).map((f) => `${f.title}: step ${stepOf(f, w, h)}`);
    expect(cut).toEqual([]);
  });
});
