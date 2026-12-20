// What a finger finds on a phone page, as the harness's phone walk reads it (delve-merge, 2026-12-20; the checks
// screen.phone-press-size and screen.phone-no-hover-only): a word's anchor that takes no press is hidden from the walk,
// a block under a laid card is no anchor of its own, and what a card's sheet covers is inert while it is open.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { frames, script } from "../facts.tsx";
import client from "../index.tsx";
import type { Layer } from "../peek.tsx";
import { KEPT_LIVE, holdStep, inertBeside } from "../peek.tsx";
import type { HoldEvent } from "../peek.tsx";
import type { DelveState, Shape } from "../shape.tsx";

const frame = (id: string): { readonly save: DelveState; readonly tags: readonly string[] } => {
  const f = script(null).frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return { save: f.save as DelveState, tags: f.tags };
};

/** The markup of frame `id` drawn on a phone of `size`, as the shell's Page draws it, its tags placed as the frames pass places them. */
function onPhone(id: string, size: Size): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const f = frame(id);
  store.loadFixture(f.save);
  frames.place?.(f.tags, (m) => store.send(m));
  store.settleNow();
  const b = boxFor(size, "phone");
  if (!b.ok || b.box.form !== "phone") throw new Error(`no phone box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** An element of the markup: its opening tag and the opening tags of every element round it, the outermost first. */
type El = { readonly tag: string; readonly within: readonly string[] };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** Every element of `markup` with the elements it stands in (React's static markup: no comments, attributes quoted). */
function elements(markup: string): El[] {
  const out: El[] = [];
  const open: string[] = [];
  const names: string[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [whole, close, name, , self] = m;
    if (close === "/") {
      const k = names.lastIndexOf(name!);
      if (k >= 0) {
        names.length = k;
        open.length = k;
      }
      continue;
    }
    out.push({ tag: whole, within: [...open] });
    if (self !== "/" && !VOID.has(name!.toLowerCase())) {
      open.push(whole);
      names.push(name!);
    }
  }
  return out;
}

const HIDDEN = /( aria-hidden="true"| inert="")/;
/** Whether it takes no press: the pointer-events nearest it, its own first, say none. */
const quiet = (e: El): boolean => [e.tag, ...[...e.within].reverse()].map((t) => /pointer-events:(none|auto)/.exec(t)?.[1]).find((v) => v !== undefined) === "none";
const hidden = (e: El): boolean => HIDDEN.test(e.tag) || e.within.some((t) => HIDDEN.test(t));
const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1] ?? null;

const SIZES: readonly Size[] = [{ w: 844, h: 390 }, { w: 750, h: 340 }];

describe("a phone page as a finger's walk reads it (delve-merge)", () => {
  // Regression (the phone checks, 2026-12-20): the foes' status lines, the told foes past the light, the marks over the
  // blocks, what stands on a block, the things beside the course and an act's heal take no press on a phone (their
  // column, block or line lists them), yet each was still an anchor of words, under something: 3,472 presses no finger
  // reached, and "no point of the anchor was found" for their words.
  it("hides from the walk every anchor of words that takes no press", () => {
    let quietAnchors = 0;
    for (const id of ["fight", "fell-row", "fell-told", "beside", "salt-row", "two-folds", "tor-flat", "hall-8-row", "names-faces", "reward-act-end", "encounter-delve_a2_ravine"])
      for (const s of SIZES) {
        for (const e of elements(onPhone(id, s))) {
          if (attr(e.tag, "data-tip") === null || !quiet(e)) continue;
          quietAnchors++;
          expect(hidden(e), `${id} ${s.w}x${s.h}: ${e.tag.slice(0, 160)}`).toBe(true);
        }
      }
    expect(quietAnchors).toBeGreaterThan(50);
  });

  // Regression: a laid card covers its block whole on a phone, and the block's anchor under it was one no finger reached
  // (fell-row: Pick, Lampstone, Drystone Wall, each 57 by 57 under the card's glyph).
  it("makes a block under a laid card no anchor of its own, its card listing what the block would", () => {
    let covered = 0;
    let listed = 0;
    for (const id of ["fell-row", "two-folds", "fell-lit", "example-1"])
      for (const s of SIZES) {
        const els = elements(onPhone(id, s));
        const marked = new Set(els.flatMap((e) => (attr(e.tag, "data-marks-at") === null ? [] : [Number(attr(e.tag, "data-marks-at"))])));
        for (const tile of els.filter((e) => attr(e.tag, "data-laid-tile") !== null)) {
          const at = Number(/^block:(\d+)$/.exec(attr(tile.tag, "data-card-zone") ?? "")?.[1]);
          const block = els.find((e) => attr(e.tag, "data-block") === String(at));
          expect(block, `${id} ${s.w}x${s.h} block ${at}`).toBeDefined();
          expect(attr(block!.tag, "data-tip"), `${id} ${s.w}x${s.h} block ${at}`).toBeNull();
          expect(els.some((e) => attr(e.tag, "data-block-reach") === String(at)), `${id} ${s.w}x${s.h} block ${at}'s reach`).toBe(false);
          covered++;
          // The marks over a block it covers are in its words.
          if (marked.has(at)) {
            expect((attr(tile.tag, "data-lists") ?? "").length, `${id} ${s.w}x${s.h} the card over block ${at}`).toBeGreaterThan(0);
            listed++;
          }
        }
      }
    expect(covered).toBeGreaterThan(4);
    expect(listed).toBeGreaterThan(0);
  });

  // Regression: a card's sheet on the fight stands over the bar and the stage, and the bar's deck, stats and settings, the
  // figures' columns and their plates were presses under it no finger reached.
  it("makes what a card's sheet covers on the fight inert while it is open, the course and the hand live", () => {
    for (const s of SIZES) {
      for (const id of ["fight-aim", "fight-peek"]) {
        const els = elements(onPhone(id, s));
        const under = els.filter((e) => attr(e.tag, "data-under-sheet") !== null);
        expect(under.length, `${id} ${s.w}x${s.h}`).toBe(1);
        expect(under[0]!.tag, `${id} ${s.w}x${s.h}`).toContain(' inert=""');
        const inside = (e: El): boolean => e.within.includes(under[0]!.tag);
        // The bar and the figures' columns are under it; the course, the hand and the sheet are not.
        expect(els.some((e) => attr(e.tag, "data-column-of") !== null && inside(e)), `${id} ${s.w}x${s.h} columns`).toBe(true);
        expect(els.some((e) => attr(e.tag, "data-control") === "deck" && inside(e)), `${id} ${s.w}x${s.h} deck`).toBe(true);
        for (const live of els.filter((e) => attr(e.tag, "data-region") === "course" || attr(e.tag, "data-tab") !== null || attr(e.tag, "data-region") === "sheet")) expect(inside(live), `${id} ${s.w}x${s.h} ${live.tag.slice(0, 60)}`).toBe(false);
      }
      const rest = elements(onPhone("fight", s)).filter((e) => attr(e.tag, "data-under-sheet") !== null);
      expect(rest.length).toBe(1);
      expect(rest[0]!.tag).not.toContain(" inert=");
    }
  });

  it("stands a hold's words clear of the sheet's face", () => {
    const sheet = elements(onPhone("fight-aim", { w: 844, h: 390 })).find((e) => attr(e.tag, "data-sheet-face") !== null);
    expect(sheet?.tag).toContain('data-tip-clear=""');
  });
});

describe("a sheet over the whole box (delve-merge)", () => {
  /** A layer of the app's box, as far as `inertBeside` reads it: `kept` matches the selector of the layers kept live. */
  const fake = (kept: boolean, inert = false): Layer & { readonly attrs: Map<string, string> } => {
    const attrs = new Map<string, string>(inert ? [["inert", ""]] : []);
    return { attrs, hasAttribute: (k) => attrs.has(k), setAttribute: (k, v) => void attrs.set(k, v), removeAttribute: (k) => void attrs.delete(k), matches: (sel) => kept && sel === KEPT_LIVE };
  };
  // Regression (the phone checks, 2026-12-20): a card's sheet over the reward, the forge or the deck's drawer left the page
  // and the drawer live under it, and their cards and the drawer's close were presses under the sheet.
  it("makes every layer beside it inert while it is open, but the words open and what is read aloud", () => {
    const page = fake(false);
    const drawer = fake(false);
    const already = fake(false, true);
    const tip = fake(true);
    const sheet = fake(false);
    const live = inertBeside([page, drawer, already, tip, sheet], sheet);
    expect([page, drawer, already, tip, sheet].map((l) => l.hasAttribute("inert"))).toEqual([true, true, true, false, false]);
    live();
    expect([page, drawer, already, tip, sheet].map((l) => l.hasAttribute("inert"))).toEqual([false, false, true, false, false]);
  });
});

describe("the click after a hold (delve-merge)", () => {
  // Regression (2026-12-20, by touch in Chromium and WebKit at 844 by 390): after a hold on a laid card on the fight, whose
  // release clicks nothing, the sheet's close shut it only at its second tap; the first was taken for the hold's release.
  // And a ware's sheet on the trader, drawn over the held card, shut at the lift itself once only a click on the card was
  // taken for the release.
  it("takes the lift's own click for a hold's release on a phone, wherever it lands, and no click after a new press", () => {
    const run = (events: readonly HoldEvent[], phone: boolean): boolean[] => {
      let held = false;
      return events.map((ev) => {
        const s = holdStep(held, ev, phone);
        held = s.held;
        return s.takes;
      });
    };
    // A ware held: the lift's click lands on its sheet, and is the release.
    expect(run(["down-on-card", "held", "click"], true)).toEqual([false, false, true]);
    // A laid card held, the lift clicking nothing: the next tap, on the sheet's close, is the close's.
    expect(run(["down-on-card", "held", "down-elsewhere", "click"], true)).toEqual([false, false, false, false]);
    // A tap with no hold is never taken.
    expect(run(["down-on-card", "click"], true)).toEqual([false, false]);
    // The desk's as the lane has it: the first click through the card's wrapper after a hold, a press elsewhere or not.
    expect(run(["down-on-card", "held", "down-elsewhere", "click", "click"], false)).toEqual([false, false, false, true, false]);
  });
});
