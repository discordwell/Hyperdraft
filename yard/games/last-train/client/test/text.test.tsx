// The words this client sets itself, as large as the player has them (Settings, TEXT; client/text.ts). The owner's
// addendum, 2026-12-24: the shell's words grew and these did not, the phone's of 11 to 13 px among them.
// How they stand at each size is looked at in a browser; here, that none is left as it was drawn.

import { describe, expect, it } from "vitest";
import type { Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { textPx } from "../../../../packages/shell/src/theme/text.ts";
import { textW } from "../phone/rect.tsx";
import type { TextPx } from "../text.ts";
import { DRAWN_PX, asTextTo, fitPx, triedFrom } from "../text.ts";
import { drawnAt, scripted } from "./page-at.tsx";

const LARGEST: TextPx = (px) => textPx(px, "largest");

/** Sizes a style sets in px alone on what the client draws, under `least`, each with the things it stands in: a card's own words and a picture's left out. */
function fixed(html: string, least: number): readonly string[] {
  const out: string[] = [], open: { readonly tag: string; readonly own: boolean; readonly name: string | undefined }[] = [];
  for (const [all, end, tag, rest] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (end === "/") {
      while (open.length > 0 && open.pop()!.tag !== tag);
      continue;
    }
    const own = (open.at(-1)?.own ?? true) && !/^(svg|style)$/.test(tag!) && !/ class="[^"]*\bcard\b/.test(all) && !/ data-(?:ticket|hand-card|tab-|head=|sheet-words|lay-price)/.test(all);
    const px = Number(/font-size:(\d+(?:\.\d+)?)px/.exec(rest!)?.[1] ?? Infinity);
    const name = / data-((?!tip)[\w-]+="[^"]{0,24}")/.exec(rest!)?.[1];
    if (own && px < least) out.push(`${px}px ${[...open.flatMap((x) => x.name ?? []).slice(-2), name ?? tag].join(" < ")}`);
    if (!rest!.endsWith("/") && !/^(img|br|input|hr|path|rect|circle)$/.test(tag!)) open.push({ tag: tag!, own, name });
  }
  return out;
}

const FORMS: readonly (readonly [Form, Size])[] = [["phone", { w: 844, h: 390 }], ["desk", { w: 1728, h: 934 }]];
const pages = (text: TextSize) => scripted.flatMap((f) => FORMS.map(([form, size]) => ({ where: `${f.id} ${form}`, html: drawnAt(f.id, size, form, form === "phone" ? "touch" : "mouse", (store) => store.setSettings({ text })).markup })));

describe("the client's own words", () => {
  it("leaves none under 14 px at Largest, on any page of either form", () => {
    const small = new Map<string, string>();
    for (const { where, html } of pages("largest")) for (const x of fixed(html, 14)) if (!small.has(x)) small.set(x, where);
    expect([...small].map(([x, where]) => `${x} (${where})`)).toEqual([]);
  });
});

describe("a size where the room is fixed", () => {
  it("stands as it is drawn at Normal, and never under that", () => {
    expect(triedFrom([15, 13, 12], DRAWN_PX)).toEqual([15, 13, 12]);
    expect(fitPx(12, 17, 10, DRAWN_PX)).toBe(17);
    expect(fitPx(12, 17, 10, LARGEST)).toBe(17);
    expect(asTextTo(15.5, 12)).toContain(", 15.5px)");
  });

  it("is the player's where that has room, and else the largest that has", () => {
    const tries = triedFrom([13, 12], LARGEST);
    expect([tries[0], ...tries.slice(-2)]).toEqual([LARGEST(13), 13, 12]);
    expect(tries).toEqual([...tries].sort((a, b) => b - a));
    expect(fitPx(5, 17, 1000, LARGEST)).toBe(LARGEST(17));
    const w = textW(5, 19);
    expect(fitPx(5, 17, w, LARGEST)).toBeCloseTo(19);
  });
});
