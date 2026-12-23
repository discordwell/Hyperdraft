// A card's symbol is what it does (A4 carry, 2026-12-19; ADDENDUM 10 item 3). The Mac's browser pass on A4 at
// 76f867abf saw Staggered Stones and Counting Stones wear the hit's mark as their picture, and neither hits: table.tsx
// `windowGlyph` ended on the hit's mark, so every card no earlier rule named wore it, 43 that hit nothing among them.
// Held here over the whole pool: a card wears the hit's mark only where, laid, it hits a foe, and every card wears a
// mark its own face line shows or a picture of its own.

import { Fragment, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, RelicId } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseCardData } from "../../mechanics/types.ts";
import { mainSign } from "../phone/hand.tsx";
import { pinnedOf, skins } from "../skin.tsx";
import { faceLine, windowGlyph } from "../table.tsx";

const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
const t = courseTuning(game);

/** A card's width on the course, as the face reads it (table.tsx `faceOf`). */
const widthOf = (card: string): number => {
  const def = game.content.cards[card as never]!;
  if (def.type === "junk") return 1;
  return cardWidth(def, cardData(game, def.id), t);
};

// The owner's fresh player, 2026-12-22: Raise the Fold's words said "Noise 1" and its face showed no noise.
describe("a card that makes noise", () => {
  it("shows the noise's mark on its face wherever its words say it makes some", () => {
    const silent = kinds.filter((k) => {
      const def = game.content.cards[kindId(k)]!;
      return /\bNoise \d/.test(cardText(game, def, 0, []) ?? "") && !faceLine(cardData(game, def.id), 1, widthOf(def.id), t).includes("{glyph:noise}");
    });
    expect(silent).toEqual([]);
  });
});

/** The rows of one to three hand cards laid side by side from block 0, in every order, that hold one of `mine`. */
function rowsWith(hand: readonly { readonly uid: number; readonly card: string }[], mine: ReadonlySet<number>): string[] {
  const out: string[] = [];
  const grow = (row: readonly { readonly uid: number; readonly card: string }[]) => {
    if (row.some((h) => mine.has(h.uid))) {
      let at = 0;
      out.push(payloadOf(row.map((h) => ({ uid: h.uid, at: (at += widthOf(h.card)) - widthOf(h.card) }))));
    }
    if (row.length < 3) for (const h of hand) if (!row.includes(h)) grow([...row, h]);
  };
  grow([]);
  return out;
}

/**
 * Whether a card of kind `k` hits a foe when laid: over fights in each act, beside its road's partners, a Pick and a
 * Brace, with ore in the pack (Pay Dirt spends it), for eight turns, any row of up to three hand cards with it laid
 * deals a hit from it in the preview (the fight's own turn end, LN446). Each turn the longest such row the pack takes
 * is worked, so what it counts can stand. A card that strikes the foes that arrived (Ambush) goes with loud cards, so
 * the noise brings some in: Keld's Marks, which ring as each is laid and hurt nobody (Feather and Plug fells the room now).
 */
function hitsWhenLaid(k: KindKey, i: number): boolean {
  const arch = (KINDS[k].course as CourseCardData).arch;
  const partners = kinds.filter((x) => x !== k && arch !== undefined && (KINDS[x].course as CourseCardData).arch === arch);
  const loud: readonly KindKey[] = JSON.stringify(KINDS[k].course).includes('"arrived"') ? ["mark", "mark", "cavein"] : [];
  for (const act of [1, 2, 3]) {
    const cases = Object.values(game.content.cases).filter((c) => c.act === act);
    const deck = [k, k, ...loud, ...partners.slice(0, 4), "pick", "brace"].map((x) => ({ card: kindId(x as KindKey) as never, upgraded: true, tier: 2 }));
    let s = encounterState(game, { caseId: cases[i % cases.length]!.id as CaseId, difficulty: "hard", soured: false, deck, relics: [] as RelicId[], flags: [], hp: 90 }, 5100 + i * 3 + act);
    s = { ...s, run: { ...s.run, mech: { ...(s.run.mech ?? {}), course: { ...((s.run.mech?.["course"] ?? {}) as object), ore: { 1: 6 } } } } };
    for (let turn = 0; turn < 8 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; turn++) {
      const hand = s.screen.enc.piles.hand.map((h) => ({ uid: h.uid as unknown as number, card: s.run.deck[h.uid as never]!.card as string }));
      const mine = new Set(hand.filter((h) => h.card === kindId(k)).map((h) => h.uid));
      const taken = rowsWith(hand, mine).flatMap((p) => {
        const said = preview(game, s, p);
        return said === null ? [] : [{ p, hits: said.dealt.some((d) => mine.has(d.card)) }];
      });
      if (taken.some((x) => x.hits)) return true;
      const longest = [...taken].sort((a, b) => b.p.length - a.p.length || (a.p < b.p ? -1 : 1))[0]?.p ?? "";
      const r = step(game, s, { t: "endTurn", payload: longest });
      if (!r.ok) break;
      s = r.state;
    }
  }
  return false;
}

/**
 * The pictures a card wears that no face line holds, each for what its cards do: a digger's seam and a Mattock's head,
 * the Sledge's block, a hit on the farthest foe, the Dazzle's flash, a wall knocked down or turned to stone, a light, a
 * thing that stands, a spike, the Fold, Light the Room, ore shaken loose, the two pictures item 3 drew, a blade on its stone
 * and a board's grain, a card pinned in the hand and one fired from it.
 */
const PICTURES: ReadonlySet<string> = new Set(["seam", "mattock", "sledge", "far", "dazzle", "topple", "stone", "lamp", "stands", "spike", "fold", "light-room", "ore", "wall", "spread", "reveal", "hone", "grain", "kept", "fires"]);

describe("a card's symbol is what it does (ADDENDUM 10 item 3)", () => {
  it("Staggered Stones wears the wall it feeds and Counting Stones what stands, not the hit's mark", () => {
    const of = (name: string) => windowGlyph(cardData(game, Object.values(game.content.cards).find((c) => c.name === name)!.id));
    expect(of("Staggered Stones")).toBe("wall");
    expect(of("Counting Stones")).toBe("stands");
  });

  // 2026-12-22: on a phone a laid card shows its sign alone. Crust of Bread and Clear the Rubble both wore the spike, and
  // Set Aside and Bright as Day a plain card.
  it("the eight cards of the hand wear eight signs, none a spike's, a light's or a plain card's", () => {
    const signs = (["grain", "gap", "clear", "aside", "wind", "salt", "crust", "noon"] as const).map((k) => windowGlyph(cardData(game, kindId(k))));
    expect(new Set(signs).size, signs.join(" ")).toBe(8);
    for (const other of ["spike", "lamp", "card"]) expect(signs).not.toContain(other);
  });

  it("over the whole pool, a card wears the hit's mark only where, laid, it hits a foe", () => {
    const wearers = kinds.filter((k) => windowGlyph(cardData(game, kindId(k))) === "hit");
    expect(wearers.length).toBeGreaterThan(5);
    expect(wearers.filter((k) => !hitsWhenLaid(k, kinds.indexOf(k))).map((k) => KINDS[k].name)).toEqual([]);
  });

  // 2026-12-23, off a film: a phone's hand said names only.
  it("in a phone's hand a card shows its main sign with its number, and never what every card has", () => {
    const of = (k: KindKey) => mainSign(faceLine(cardData(game, kindId(k)), 1, 1, t));
    expect([of("pick"), of("wall"), of("brace"), of("lamp"), of("hammer")]).toEqual([{ glyph: "hit", n: "5" }, { glyph: "wall", n: "10" }, { glyph: "guard", n: "6" }, { glyph: "lit", n: "" }, { glyph: "hit", n: "5×2" }]);
    // A tier it shows is one it gives, never its own.
    for (const k of kinds) {
      const d = cardData(game, kindId(k)), main = d === null ? null : mainSign(faceLine(d, 1, 2, t));
      expect(main?.glyph === "width" || (main?.glyph === "tier" && !main.n.startsWith("+")), KINDS[k].name).toBe(false);
    }
  });

  // 2026-12-23, off a film: a card's tier is the notches of its frame, one each, in the tier's own metal.
  it("its frame has a notch for each tier it fires at, none for wood, and a number past five", () => {
    const of = (tier: number): string => renderToStaticMarkup(createElement(Fragment, null, skins.skins[0]!.card!.pinned!(pinnedOf(tier, 150), 157)));
    for (const tier of [1, 2, 3, 4, 5]) expect([of(tier).split("<path").length - 2, of(tier).includes("<text")], `level ${tier}`).toEqual([tier, false]);
    expect(of(2)).toContain("var(--game-metal-bluesilver)");
    expect(of(0)).not.toContain("<svg");
    expect(of(7)).toContain(">7</text>");
  });

  it("over the whole pool, every card wears a mark its own face shows, or a picture of its own", () => {
    const wrong: string[] = [];
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      const glyph = windowGlyph(d);
      const marks = new Set([...faceLine(d, 1, 1, t).matchAll(/\{glyph:([^}]+)\}/g)].map((m) => m[1]!));
      if (!marks.has(glyph) && !PICTURES.has(glyph)) wrong.push(`${def.name} wears ${glyph}, its face ${[...marks].join(" ")}`);
    }
    expect(wrong).toEqual([]);
  });
});
