// Delve's fight drawn on a phone with the shell's NAMES setting on (Settings "NAMES": each glyph's name under it): the
// chips that take no press there print no name and stand as they do with Names off (phone/names.tsx), so nothing a
// player plays by lies under the hand's tabs or under a foe's intent. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/phone-names.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { PHONE_QUIET_CSS, QUIET_NAMES } from "../phone/names.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { script } from "./scripted.ts";

/** The kit's four phones and the shell's smallest phone box. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];
const at = (s: Size): string => `${s.w}x${s.h}`;

afterEach(() => setInputKind("mouse", undefined));

/** The frames the facts script lays (built once: a build takes seconds). */
let frames: ReturnType<typeof script>["frames"] | null = null;
const frame = (id: string): DelveState => {
  frames ??= script(null).frames;
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

/** The page's markup on a phone's box of `size`, touch, with Names as given. */
function onPhone(state: DelveState, size: Size, labels: boolean): string {
  setInputKind("touch", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", labels });
  store.loadFixture(state);
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${at(size)}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** Each opening tag in markup, and where it starts. */
const tagsOf = (markup: string): readonly { readonly tag: string; readonly index: number }[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => ({ tag: m[0], index: m.index! }));

/** Whether a tag carries every attribute given (a value of null: the attribute at all). */
const carries = (tag: string, attrs: Readonly<Record<string, string | null>>): boolean =>
  Object.entries(attrs).every(([k, v]) => (v === null ? tag.includes(` ${k}=`) || tag.includes(` ${k} `) || tag.includes(` ${k}>`) : tag.includes(`${k}="${v}"`)));

/** The opening tags in markup that carry every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] => tagsOf(markup).filter((t) => carries(t.tag, attrs)).map((t) => t.tag);

/** The element (its opening tag to its closing tag) whose opening tag starts at `from`. */
function elementAt(markup: string, from: number): string {
  const name = /^<([a-z]+)/.exec(markup.slice(from, from + 20))![1]!;
  const re = new RegExp(`<(/?)${name}[ >]`, "g");
  re.lastIndex = from;
  let depth = 0;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    depth += m[1] === "/" ? -1 : 1;
    if (depth === 0) return markup.slice(from, markup.indexOf(">", m.index) + 1);
  }
  throw new Error(`no end to ${markup.slice(from, from + 80)}`);
}

/** Whether the tag at `index` lies inside an element whose opening tag carries `attr`. */
const inside = (markup: string, index: number, attr: string): boolean =>
  tagsOf(markup).some((t) => t.index < index && carries(t.tag, { [attr]: null }) && t.index + elementAt(markup, t.index).length > index);

describe("a phone's fight with Names on", () => {
  // Regression (delve-merge verify-r3 C1, blocking, 2026-12-21): with Names on, a block's chips kept a tap's height each
  // with a name under it, so a wall's forecast ("→10", what the Work as laid leaves of it) wrapped a row lower, out of
  // its block, under the hand's tabs or the band, at 750 by 340, 800 by 360 and 844 by 390 in both browsers.
  it("prints no name under a block's chips, so a wall's forecast stands in its block as with Names off", () => {
    let walls = 0;
    for (const id of ["fell-lit", "fell-woken", "tor-flat", "tor-stood", "two-folds", "example-2", "example-2-start", "fell-face-wall"])
      for (const s of PHONES) {
        const named = onPhone(frame(id), s, true);
        const plain = onPhone(frame(id), s, false);
        const chips = tagsOf(named).filter((t) => /data-value-of="wall-after:\d+"/.test(t.tag));
        // Names on: every forecast in a holder whose chips print no name and keep no press room.
        for (const c of chips) {
          expect(inside(named, c.index, QUIET_NAMES), `${id} ${at(s)}: ${c.tag}`).toBe(true);
          walls++;
        }
        if (chips.length > 0) expect(named.includes(PHONE_QUIET_CSS), `${id} ${at(s)}: the rule`).toBe(true);
        // Names off: the page as it was.
        expect(plain.includes(QUIET_NAMES), `${id} ${at(s)}: Names off`).toBe(false);
      }
    expect(walls).toBeGreaterThan(10);
    // The rule itself: no name, no press room over and under the chip.
    expect(PHONE_QUIET_CSS).toMatch(/\[data-label-of\] \{ display: none !important; \}/);
    expect(PHONE_QUIET_CSS).toMatch(/min-height: auto !important; margin-top: 0 !important; margin-bottom: 0 !important;/);
  });

  // Regression (delve-merge verify-r3 C2, blocking, 2026-12-21): with Names on, a foe's line was a name's line taller a
  // row, and its intent lay over the line's top row. The line stands in the plate since 2026-12-23 and prints no names.
  it("stands each foe's line where it stands with Names off, and prints no name in it", () => {
    let lines = 0;
    for (const id of ["fell-woken", "tor-stood", "salt-crawlers", "salt-row", "fell-broken", "tor", "fight"])
      for (const s of PHONES) {
        const place = (tag: string) => /style="([^"]*)"/.exec(tag)![1]!;
        const on = onPhone(frame(id), s, true), off = onPhone(frame(id), s, false);
        for (const t of tagsWith(on, { "data-marks-of": null })) {
          const fig = /data-marks-of="([^"]*)"/.exec(t)![1]!;
          expect(t, `${id} ${at(s)} ${fig}`).toContain(QUIET_NAMES);
          expect(place(t), `${id} ${at(s)} ${fig}`).toBe(place(tagsWith(off, { "data-marks-of": fig })[0]!));
          lines++;
        }
        if (tagsWith(on, { "data-marks-of": null }).length > 0) expect(on.includes(PHONE_QUIET_CSS), `${id} ${at(s)}: the rule`).toBe(true);
      }
    expect(lines).toBeGreaterThan(20);
  });
});
