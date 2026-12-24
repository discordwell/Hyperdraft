// Delve!'s own frame (frame/frame.tsx and herself.tsx, 2026-12-23, in place of a bar on top): on every page of a run it
// draws the engine's own numbers (gold, ore and the deck on her belt, the act and the row at the rock's edge, health where
// she stands), the keepsakes Wren carries as pictures, the keepers' things in the act whose boss they are for, and what
// opens the statistics drawer; it stays glyphs, numbers and pictures, with every word in a tooltip. Pages are drawn as the shell draws them over delve's client, from states of a run played by the
// pack's own rules. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/bar.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { GameShape, ShellState, View, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { EVENTS } from "../../content/events.ts";
import { KIT, KIT_DOES, KIT_FLAGS } from "../../content/kit.ts";
import { GOLD_LINE } from "../bar.tsx";
import { engine } from "../engine.tsx";
import { Frame } from "../frame/frame.tsx";
import client from "../index.tsx";
import { Stats } from "../stats.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, HERO, VALUE, keepsakeArt } from "../shape.tsx";
import { obsOf, toLastAct } from "./deep-run.ts";
import { script } from "./scripted.ts";

// ---- a run played by the pack's rules ------------------------------------------------------------------------------

/** One run, played to the last act's map. */
const RUN = toLastAct(7);
const last = RUN.at(-1)!;

/** The row of the act's map the run stands on, from 1, read off the map's own stop (0 before the act's first row). */
const rowOn = (s: GameState): number => {
  const map = observe(game, s).run.map;
  const at = map?.stops.find((x) => x.id === map.at);
  return at === undefined ? 0 : at.row + 1;
};

// ---- drawing it ----------------------------------------------------------------------------------------------------

function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

/** A page as the shell renders it over delve's client, at a window size. */
function page(s: GameState, w = 1440, h = 900): string {
  return pageOfState({ inner: s, row: [] }, w, h);
}

/** A page as the shell renders it over delve's client, from a whole state (its row and fixture kept), at a window size. */
function pageOfState(s: DelveState, w = 1440, h = 900): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = storeOf(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** The frame alone, drawn from a model the test hands it (an observation changed where the pack has no content yet). */
function barOf(o: DelveObs, store = storeOf({ inner: RUN[0]!, row: [] })): string {
  const model: Model = { obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Frame, { model, send: () => undefined, size: { w: 1440, h: 900 } })));
}

/** An element of rendered markup: its tag, its attributes, the element it stands in, and its own words. */
type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; text: string; own: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** The elements of the markup React renders, each with its parent, in document order. */
function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, text: "", own: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      at.own += m[5];
      for (let e: El | null = at; e !== null; e = e.parent) e.text += unescape(m[5]);
      continue;
    }
    if (m[1] === "/") {
      at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = unescape(a[2] ?? "");
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, text: "", own: "" };
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}

const within = (e: El, root: El): boolean => {
  for (let x: El | null = e; x !== null; x = x.parent) if (x === root) return true;
  return false;
};

/** The frame's elements in a page's markup, but for its styles, which draw no word. */
function barEls(markup: string): El[] {
  const els = elements(markup);
  const bar = els.find((e) => e.attrs["data-region"] === "run-bar");
  if (bar === undefined) throw new Error("no frame round the page");
  return [bar, ...els.filter((e) => e !== bar && e.tag !== "style" && within(e, bar))];
}

/** Each number the page draws under a field (`data-value-of`), as the facts walker reads it: its first number. */
function numbersOn(markup: string): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const e of elements(markup)) {
    const f = e.attrs["data-value-of"];
    const n = /-?\d+/.exec(e.text)?.[0];
    if (f !== undefined && n !== undefined) out[f] = Number(n);
  }
  return out;
}

/** A control, as the facts walker reads one, less a tooltip's own anchor. */
const isControl = (e: El): boolean => e.tag === "button" || "data-control" in e.attrs || e.attrs["role"] === "button";
const anchorsTip = (e: El): boolean => {
  for (let x: El | null = e; x !== null; x = x.parent) if ("data-tip" in x.attrs) return true;
  return false;
};

/** An observation of a real state, its run changed by `run`: the bar reads what the pack cannot hold yet. */
function withRun(s: GameState, run: (r: DelveObs["inner"]["run"]) => Partial<DelveObs["inner"]["run"]>): DelveObs {
  const o = obsOf(s);
  return { ...o, inner: { ...o.inner, run: { ...o.inner.run, ...run(o.inner.run) } } };
}

/** The picture of a keepsake or a keeper's thing: its blocks, or its painting where it has none. */
const pictures = (e: El, id: string): boolean => e.tag === "canvas" || (e.tag === "img" && e.attrs["data-art"] === keepsakeArt(id));

const keepsake = (n: number) => ({ relic: `delve_keepsake_${n}` as RelicId, name: `Keepsake ${n}`, text: `It does thing ${n}.` });

// ---- the tests ------------------------------------------------------------------------------------------------------

describe("the numbers of the frame", () => {
  it("are the engine's on every page of a run played into the last act: health, gold, ore, the deck, the act and the row", () => {
    expect(last.run.act).toBe(3);
    // Every page kind the run met, and every act: a page of each kind and act once, and each row of the first act's map.
    const seen = new Set<string>();
    const picked = RUN.filter((s) => {
      const k = `${s.run.act}:${s.screen.screen}:${s.run.act === 1 ? rowOn(s) : ""}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    expect(picked.length).toBeGreaterThan(10);
    const rows = new Set<number>();
    for (const s of picked) {
      const o = obsOf(s);
      const markup = page(s), got = numbersOn(markup);
      const at = `${s.screen.screen} in act ${s.run.act}`;
      expect(got[valueField.hp(HERO)], at).toBe(o.inner.run.hp);
      expect(got[VALUE.gold], at).toBe(o.inner.run.gold);
      expect(got[VALUE.deck], at).toBe(o.inner.run.deck.length);
      expect(barEls(markup).find((e) => "data-depth" in e.attrs)?.attrs["data-depth"], at).toBe(`${s.run.act}.${rowOn(s)}`);
      for (const [metal, n] of Object.entries(o.ore)) if (n > 0) expect(got[VALUE.ore(Number(metal))], `${at}: ore ${metal}`).toBe(n);
      rows.add(rowOn(s));
    }
    // The run went down its maps: the rock said more than the top row.
    expect(Math.max(...rows)).toBeGreaterThan(3);
  });

  // The owner could not find his money anywhere (LN294, BRIEF 5.40): the build he played, from Codex's line, drew no gold
  // on its bar. Every page a run shows draws the run's gold at her purse, the engine's number: each scripted frame of a
  // run, the opening, the map, a fight, a reward, the trader, a rest, the bench and both endings among them.
  it("draws the run's gold on every page a run shows, the engine's number (LN294)", () => {
    const frames = script(null).frames.filter((f) => f.save !== null);
    const pages = new Set<string>();
    for (const f of frames) {
      const s = f.save as DelveState;
      const got = numbersOn(pageOfState(s));
      expect(got[VALUE.gold], f.id).toBe(engine.observe(s).inner.run.gold);
      pages.add(f.tags.find((t) => t.startsWith("page:")) ?? "");
    }
    for (const kind of ["page:fight", "page:reward", "page:run", "page:service", "page:rest", "page:ending"]) expect([...pages], kind).toContain(kind);
  });

  it("draws the gold the run holds once the trader can take it, with what it is for", () => {
    const rich = RUN.find((s) => s.run.gold > 0 && s.screen.screen === "board");
    if (rich === undefined) throw new Error("the run never held gold on its run page");
    const gold = barEls(page(rich)).find((e) => e.attrs["data-value-of"] === VALUE.gold)!.parent!.parent!;
    expect(gold.attrs["data-tip"]).toBe(`${rich.run.gold} gold`);
    expect(gold.attrs["data-tip-line"]).toBe(GOLD_LINE);
  });

  // A4 r4 fixer (2026-12-20; L102, LN443): the gold's tooltip said the trader sells cards and takes one out. The stall
  // sells keepsakes too (economy `fence.relics`), and since A4 r3 an event's choice may cost gold (content/events.ts:
  // Keld's Bench, the Tinker, the well, the cups). What the words say gold buys is read off the pack itself.
  it("says everything the run's gold buys: the trader's cards and keepsakes, her removal, and the events that cost gold", () => {
    const eco = game.content.economy;
    const priced = EVENTS.filter((e) => e.choices.some((c) => c.pays.some((x) => x.k === "gold" && x.n < 0))).map((e) => e.name);
    expect(priced.length).toBeGreaterThan(0);
    const wants = [...(eco.fence.cards > 0 ? ["card"] : []), ...(eco.fence.relics > 0 ? ["keepsake"] : []), "out of your deck"];
    for (const w of wants) expect(GOLD_LINE).toContain(w);
    expect(GOLD_LINE, priced.join(", ")).toMatch(/\bevents?\b/);
  });
});

describe("the keepsakes on her belt", () => {
  it("draws each keepsake Wren carries as its picture, its name and words a tooltip, and nothing when she carries none", () => {
    expect(barEls(barOf(obsOf(RUN[0]!))).some((e) => "data-relic" in e.attrs)).toBe(false);
    const two = [keepsake(1), keepsake(2)];
    const els = barEls(barOf(withRun(RUN[5]!, () => ({ relics: two }))));
    const chips = els.filter((e) => "data-relic" in e.attrs);
    expect(chips.map((c) => c.attrs["data-relic"])).toEqual(two.map((k) => k.relic));
    for (const [i, c] of chips.entries()) {
      expect(c.attrs["data-tip"]).toBe(two[i]!.name);
      expect(c.attrs["data-tip-line"]).toBe(two[i]!.text);
      expect(els.some((e) => pictures(e, two[i]!.relic) && within(e, c))).toBe(true);
      expect(isControl(c)).toBe(false);
    }
  });

  it("hangs every keepsake of the pack on it at once, none behind a count", () => {
    const all = Object.values(game.content.relics).map((r) => ({ relic: r.id, name: r.name, text: r.says ?? "" }));
    const chips = barEls(barOf(withRun(RUN[5]!, () => ({ relics: all })))).filter((e) => "data-relic" in e.attrs);
    expect(chips.map((c) => c.attrs["data-tip"])).toEqual(all.map((k) => k.name));
  });
});

describe("the keepers' things on her belt", () => {
  // A hard fight of Act 2 already gives the horn (content/kit.ts `gives`), so which of a run's pages hold none is read off its flags.
  const holds = (s: GameState): boolean => KIT_FLAGS.some((f) => s.run.flags.includes(f.id));
  const met = RUN.find((s) => s.run.act === 3)!;
  const act3: GameState = { ...met, run: { ...met.run, flags: met.run.flags.filter((f) => !KIT_FLAGS.some((k) => k.id === f)) } };

  // Regression (A4 r3, 2026-12-19; LN470, LN481): the bar counted the King's keepers' things out of four ("0/4",
  // "2/4"), where a run takes one or two. Each thing is drawn once taken, its picture from the voxel models, its name
  // and what it does in his fight its tooltip, and no count stands anywhere on her belt.
  it("draws each thing the kit holds as it is taken, by its picture, its name and what it does, with no count", () => {
    const none = barEls(barOf(obsOf(act3)));
    expect(none.some((e) => "data-kit" in e.attrs)).toBe(false);
    expect(none.some((e) => e.attrs["data-value-of"] === VALUE.count("keepers"))).toBe(false);
    const markup = barOf(withRun(act3, (r) => ({ flags: [...r.flags, KIT.dew, KIT.song] })));
    const els = barEls(markup);
    const chips = els.filter((e) => "data-kit" in e.attrs);
    expect(chips.map((c) => c.attrs["data-kit"])).toEqual([KIT.dew, KIT.song]);
    expect(chips.map((c) => c.attrs["data-tip"])).toEqual(["The menders' bucket", "The horn"]);
    // This run has no drawn King, as an older build's has none: he is behind his men.
    expect(chips.map((c) => c.attrs["data-tip-line"])).toEqual([KIT_DOES.dew.men, KIT_DOES.song.men]);
    for (const c of chips) {
      expect(els.some((e) => pictures(e, c.attrs["data-kit"]!) && within(e, c))).toBe(true);
      expect(isControl(c)).toBe(false);
    }
    for (const e of els) expect(e.text).not.toMatch(new RegExp(`/${KIT_FLAGS.length}\\b|of ${KIT_FLAGS.length}\\b|of four`));
    for (const e of els) for (const v of Object.values(e.attrs)) expect(v).not.toMatch(new RegExp(`/${KIT_FLAGS.length}\\b|of ${KIT_FLAGS.length}\\b|of four`));
  });

  it("are not drawn before a keeper has been met", () => {
    expect(RUN.some((s) => !holds(s))).toBe(true);
    for (const s of RUN.filter((x) => !holds(x))) expect(barEls(barOf(obsOf(s))).some((e) => "data-kit" in e.attrs), `act ${s.run.act}`).toBe(false);
  });
});

describe("the frame", () => {
  const pages = [RUN.find((s) => s.screen.screen === "encounter")!, RUN.find((s) => s.screen.screen === "board")!, RUN.find((s) => s.screen.screen === "reward")!, last];

  // L60, B5.27-run-page: no label names what the screen shows. The facts walker counts a run of text as a word when it
  // holds a letter (packages/shell/gfx/facts.ts): the frame's text holds none, on every page at every size.
  it("holds no word at rest, with every keepsake and the keepers' things on it, on every page at every size", () => {
    const full = withRun(last, (r) => ({ relics: [keepsake(1), keepsake(2), keepsake(3)], flags: [...r.flags, KIT.dew] }));
    const markups = [...pages.flatMap((s) => SIZE_GRID.map(([w, h]) => page(s, w, h))), barOf(full)];
    for (const m of markups) {
      const words = barEls(m).filter((e) => e.tag !== "style").flatMap((e) => e.own.split(/\s+/).filter((w) => /\p{L}/u.test(w)));
      expect(words).toEqual([]);
    }
  });

  it("anchors a tooltip on every control, every mark and every thing on the belt, on a desk and on a phone", () => {
    const laden = withRun(last, (r) => ({ relics: [keepsake(1), keepsake(2)], flags: [...r.flags, KIT.dew] }));
    for (const m of [...pages.flatMap((s) => [page(s), page(s, 844, 390)]), barOf(laden)]) {
      const els = barEls(m);
      for (const e of els.filter(isControl)) expect(anchorsTip(e), e.attrs["data-control"] ?? e.attrs["aria-label"]).toBe(true);
      for (const mark of ["data-value-of", "data-purse", "data-tin-of-ore", "data-relic", "data-kit"]) for (const e of els.filter((x) => mark in x.attrs)) expect(anchorsTip(e), `${mark} ${e.attrs[mark]}`).toBe(true);
    }
  });

  // The rule for every page (2026-12-23): an icon and its number, no sentence beside it, and what it means under the pointer.
  it("says by a sign, with its words under it, that the browser keeps nothing of the run", () => {
    const blocked = { getItem: () => null, setItem: () => { throw new Error("blocked"); }, removeItem: () => undefined };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: blocked, uncounted: true, replayer: fakeReplayer });
    store.newRun("regular", { seed: 3 });
    const els = barEls(barOf(obsOf(last), store)), sign = els.find((e) => "data-unkept" in e.attrs);
    expect(sign?.attrs["data-tip"]).toBe("Not saving");
    expect(els.filter((e) => e.tag !== "style").filter((e) => /\p{L}/u.test(e.own))).toEqual([]);
    expect(barEls(barOf(obsOf(last))).filter((e) => "data-unkept" in e.attrs)).toEqual([]);
  });

  it("has the statistics drawer behind the rock's edge, which opens the game's drawer of the run's counts", () => {
    const button = barEls(page(pages[1]!)).find((e) => e.attrs["data-control"] === CONTROL.stats);
    expect(button?.tag).toBe("button");
    expect(button?.attrs["data-region"]).toBe("depth");
    // The drawer draws the statistics as stats.tsx does, its cards (none) marked as drawn in a drawer (peek.tsx `inDrawer`).
    const store = storeOf({ inner: pages[1]!, row: [] });
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box at 1440 by 900");
    const props: ViewProps<Shape> = { box: b.box, model: store.getSnapshot().model, send: () => null };
    const drawn = (v: View<Shape>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(v, props)));
    expect(drawn(client.views.drawers[DRAWER.stats]!)).toBe(drawn(Stats));
    expect(client.words.drawers[DRAWER.stats]).toBe("This run");
  });
});
