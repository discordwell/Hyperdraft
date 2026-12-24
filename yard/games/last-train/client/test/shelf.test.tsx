// The wiki's shelf as her train (shelf.tsx): every section it has is a vehicle, on a desk and on a phone; everything
// painted on one is in the game's pictures; and whoever hears the page hears the section's name and nothing of the drawing.
// From yard/: node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/shelf.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SECTIONS } from "../../../../packages/wiki/src/entries.ts";
import { entries } from "../../wiki/entries.ts";
import { SHELF, paintingOf } from "../shelf.tsx";
import { DRESS } from "../skin-wiki.tsx";

/** The sections Last Train's wiki has, "decks" aside: a run begins with one deck. */
const ALL = SECTIONS.filter((s) => s !== "decks");
const drawn = (pic: string, h: number): string => renderToStaticMarkup(createElement(DRESS.Pic!, { pic, w: Math.round(h * 1.3), h, otherwise: "the frame's own" })).replace(/<link[^>]*>/g, "");

describe("the wiki's shelf", () => {
  it("has a vehicle for each of its eight sections, asked for by name and drawn at both sizes", () => {
    expect(ALL).toHaveLength(8);
    expect(Object.keys(entries.sections!)).toEqual(ALL);
    expect(entries.drawn).toEqual(ALL.map((s) => entries.sections![s]!.pic));
    for (const s of ALL) for (const h of [62, 30]) expect(drawn(entries.sections![s]!.pic!, h), `${s} at ${h}`).toContain('class="lt-load"><');
    expect(new Set(ALL.map((s) => drawn(entries.sections![s]!.pic!, 62))).size).toBe(8);
  });

  it("leaves every other picture to the frame", () => {
    for (const pic of ["e:yard_bull", "char/stoker/idle", "section/decks"]) expect(drawn(pic, 62)).toBe("the frame&#x27;s own");
  });

  it("asks for no painting the game does not have", () => {
    for (const [s, v] of Object.entries(SHELF)) for (const put of [...v.load, ...(v.small ?? [])]) if ("of" in put) expect(paintingOf(put.of), `${s}: ${put.of}`).not.toBeNull();
    // The flatcar, and a painting in the window of each of its three cards.
    for (const h of [62, 30]) expect(drawn("section/cards", h).match(/<img/g), `cards at ${h}`).toHaveLength(4);
  });

  it("writes what a card costs only where the number can be read", () => {
    expect(drawn("section/cards", 62)).toContain(">1</text>");
    expect(drawn("section/cards", 30)).not.toContain("<text");
  });

  it("says nothing to whoever hears the page: the tab's word is its name", () => {
    for (const s of ALL) expect(drawn(entries.sections![s]!.pic!, 62)).toMatch(/^<span class="lt-shelf" aria-hidden="true">/);
  });
});
