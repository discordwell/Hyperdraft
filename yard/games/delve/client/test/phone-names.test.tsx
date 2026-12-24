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
import { LINE_GAP, chipHeight } from "../table.tsx";
import { PHONE_CHIP_U, headFootLeast } from "../phone/fight.tsx";
import { HEAD_QUIET, PHONE_HEAD_QUIET_CSS, PHONE_QUIET_CSS, QUIET_NAMES } from "../phone/names.tsx";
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

/** A phone foe line's room as fight.tsx `onFoot` stands it: its left, its foot (`top`), the most it stands across. */
const footOf = (tag: string): { readonly x: number; readonly foot: number; readonly w: number } => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), foot: n("top"), w: n("max-width") };
};

/** Where a foe's intent's foot stands in its line's room (fight.tsx `headOver`) when the line is `h` tall as laid. */
function headFoot(markup: string, fig: string, foot: number, h: number): number {
  const held = tagsWith(markup, { "data-head-room": fig })[0]!;
  const m = /bottom:max\((-?[\d.]+)px, min\(calc\(100% \+ ([\d.]+)px\), (-?[\d.]+)px\)\)/.exec(held);
  if (m === null) throw new Error(`${fig}: no bottom in ${held}`);
  return foot - Math.max(Number(m[1]), Math.min(h + Number(m[2]), Number(m[3])));
}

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
        expect(plain.includes(QUIET_NAMES) || plain.includes(HEAD_QUIET), `${id} ${at(s)}: Names off`).toBe(false);
      }
    expect(walls).toBeGreaterThan(10);
    // The rule itself: no name, no press room over and under the chip.
    expect(PHONE_QUIET_CSS).toMatch(/\[data-label-of\] \{ display: none !important; \}/);
    expect(PHONE_QUIET_CSS).toMatch(/min-height: auto !important; margin-top: 0 !important; margin-bottom: 0 !important;/);
  });

  // Regression (delve-merge verify-r3 C2, blocking, 2026-12-21): with Names on, a foe's line was a name's line taller a
  // row and its intent stopped lower under the run bar, so where the bar stopped it the intent lay over the line's top
  // row: at 750 by 340 and 800 by 360 the "6" of "Snaps 6" stood under the intent's Hit, and a crawler's line took four
  // rows at 750, its "Dark" read "Dar.".
  it("stands each foe's intent clear over its line's top wherever Names off does", () => {
    const rowH = chipHeight(PHONE_CHIP_U);
    let lines = 0;
    let named = 0;
    let quiet = 0;
    for (const id of ["fell-woken", "tor-stood", "salt-crawlers", "salt-row", "fell-broken", "tor", "fight"])
      for (const s of PHONES) {
        const on = onPhone(frame(id), s, true);
        const off = onPhone(frame(id), s, false);
        for (const t of tagsWith(on, { "data-marks-of": null })) {
          const fig = /data-marks-of="([^"]*)"/.exec(t)![1]!;
          const what = `${id} ${at(s)} ${fig}`;
          // The line prints no names, so it stands where it stands with Names off.
          expect(t, what).toContain(QUIET_NAMES);
          const room = tagsWith(on, { "data-line-room": fig })[0];
          if (room === undefined) continue;
          expect(footOf(room), what).toEqual(footOf(tagsWith(off, { "data-line-room": fig })[0]!));
          if (tagsWith(on, { "data-head-room": fig }).length === 0) continue;
          const head = tagsWith(on, { "data-head-room": fig })[0]!;
          const prints = !head.includes(HEAD_QUIET);
          if (prints) named++;
          else quiet++;
          const { foot } = footOf(room);
          const chips = (elementAt(on, on.indexOf(t)).match(/ data-(status|mark)="/g) ?? []).length;
          for (let rows = 1; rows <= chips; rows++) {
            const h = rows * rowH + (rows - 1) * LINE_GAP;
            const top = foot - h;
            const was = headFoot(off, fig, foot, h);
            const now = headFoot(on, fig, foot, h);
            const why = `${what}: ${rows} rows (${h} px) from ${foot}; the intent's foot ${now} with Names, ${was} without`;
            // Under the run bar, by its own height: a tap tall with its name, its press round its ink without.
            expect(now, why).toBeGreaterThanOrEqual(headFootLeast(prints) - 0.01);
            // Clear over the line's top wherever Names off stands it clear.
            if (was <= top - 2) expect(now, why).toBeLessThanOrEqual(top - 2);
          }
          lines++;
        }
      }
    expect(lines).toBeGreaterThan(20);
    expect(named).toBeGreaterThan(0);
    expect(quiet).toBeGreaterThan(0);
    // An intent with no name stands as with Names off: no name, its press round its ink.
    expect(PHONE_HEAD_QUIET_CSS).toMatch(/\[data-label-of\] \{ display: none !important; \}/);
    expect(PHONE_HEAD_QUIET_CSS).toContain("margin-top: -9px !important; margin-bottom: -9px !important;");
  });
});
