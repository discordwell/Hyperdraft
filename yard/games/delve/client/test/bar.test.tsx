// The run bar (bar.tsx; G2, the bar unit, 2026-12-12): on every page it draws the engine's own numbers (health, gold, ore,
// the deck, the act and the row the run stands on), the keepsakes Wren carries as pictures, the keepers' things in the
// act whose boss they are for, and the statistics drawer's button; it stays glyphs, numbers and pictures, with every
// word in a tooltip. Pages are drawn as the shell draws them over delve's client, from states of a run played by the
// pack's own rules. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/bar.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, ShellState, View, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { EVENTS } from "../../content/events.ts";
import { KIT, KIT_DOES, KIT_FLAGS } from "../../content/kit.ts";
import { oreOf } from "../../mechanics/course/forge.ts";
import { GOLD_LINE, KEEPSAKES_SHOWN, TopBar } from "../bar.tsx";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { Stats } from "../stats.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, HERO, VALUE, keepsakeArt } from "../shape.tsx";
import { HOSTS } from "../views.tsx";

// ---- a run played by the pack's rules ------------------------------------------------------------------------------

/** The pack's observation as the client's engine gives it off the row: every action wrapped. */
function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

/** The way on: cards and keepsakes left, the trader left, a fight's stop where one is open. */
function onward(o: DelveObs): string {
  const legal = o.inner.legal;
  const of = (t: string) => legal.find((l) => l.action.t === t)?.key;
  const travel = legal.filter((l) => l.action.t === "travel");
  const kind = (k: string) => o.inner.run.map?.stops.find((x) => `travel:${x.id}` === k)?.kind ?? "";
  const fight = travel.find((l) => game.content.map?.kinds[kind(l.key)]?.does.does === "fight") ?? travel[0];
  return of("skipCard") ?? of("leaveRelic") ?? of("leaveFence") ?? fight?.key ?? legal[0]!.key;
}

/**
 * Every state of a run from a new run on seed `n`, Wren's health topped up at each step so it goes deep: each fight turn
 * the hand laid left to right on the first block the pack takes, then the Work; between fights the way on.
 */
function played(n: number, until: (s: GameState) => boolean): readonly GameState[] {
  const out: GameState[] = [];
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 1500 && s.screen.screen !== "over" && !until(s); i++) {
    s = { ...s, run: { ...s.run, hp: 999, maxHp: 999 } };
    out.push(s);
    const o = obsOf(s);
    if (o.inner.screen.view === "encounter") {
      const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
      let row: { readonly uid: number; readonly at: number }[] = [];
      for (const h of o.inner.screen.hand)
        for (let at = 0; at < len; at++) {
          const next = [...row, { uid: h.uid as unknown as number, at }].sort((a, b) => a.at - b.at);
          if (legalAction(game, s, `endTurn:${next.map((l) => `${l.uid}@${l.at}`).join(",")}`) !== null) {
            row = next;
            break;
          }
        }
      const r = step(game, s, { t: "endTurn", payload: row.map((l) => `${l.uid}@${l.at}`).join(",") });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(game, s, onward(o));
    if (a === null) throw new Error(`not legal: ${onward(o)}`);
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  out.push(s);
  return out;
}

/** The first run from seed 10 on that is played into the last act's map: a lost fight ends this player's run at any health, and which seeds do changes with the game. */
const RUN = (() => {
  for (let n = 10; n < 60; n++) {
    const run = played(n, (s) => s.run.act === 3 && s.screen.screen === "board");
    if (run.at(-1)!.run.act === 3) return run;
  }
  throw new Error("no run of fifty reached the last act");
})();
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
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = storeOf(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The run bar alone, drawn from a model the test hands it (an observation changed where the pack has no content yet). */
function barOf(o: DelveObs): string {
  const store = storeOf({ inner: RUN[0]!, row: [] });
  const model: Model = { obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(TopBar, { model, send: () => undefined, rect: { x: 0, y: 0, w: 1440, h: 36 } })));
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

/** The run bar's elements in a page's markup, but for its styles, which draw no word. */
function barEls(markup: string): El[] {
  const els = elements(markup);
  const bar = els.find((e) => e.attrs["data-region"] === "run-bar");
  if (bar === undefined) throw new Error("no run bar on the page");
  return [bar, ...els.filter((e) => e !== bar && e.tag !== "style" && within(e, bar))];
}

/** Each number the bar draws under a field (`data-value-of`), as the facts walker reads it: its first number. */
function barNumbers(markup: string): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const e of barEls(markup)) {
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

const keepsake = (n: number) => ({ relic: `delve_keepsake_${n}` as RelicId, name: `Keepsake ${n}`, text: `It does thing ${n}.` });

// ---- the tests ------------------------------------------------------------------------------------------------------

describe("the run bar's numbers", () => {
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
      const got = barNumbers(page(s));
      const at = `${s.screen.screen} in act ${s.run.act}`;
      expect(got[valueField.hp(HERO)], at).toBe(o.inner.run.hp);
      expect(got[VALUE.gold], at).toBe(o.inner.run.gold);
      expect(got[VALUE.deck], at).toBe(o.inner.run.deck.length);
      expect(got[VALUE.act], at).toBe(s.run.act);
      expect(got[VALUE.row], at).toBe(rowOn(s));
      for (const [metal, n] of Object.entries(o.ore)) if (n > 0) expect(got[VALUE.ore(Number(metal))], `${at}: ore ${metal}`).toBe(n);
      rows.add(got[VALUE.row]!);
    }
    // The run went down its maps: the bar said more than the top row.
    expect(Math.max(...rows)).toBeGreaterThan(3);
  });

  // The owner could not find his money anywhere (LN294, BRIEF 5.40): the build he played, from Codex's line, drew no gold
  // on its bar. Every page a run shows draws the run's gold on the bar, the engine's number: each scripted frame of a
  // run, the opening, the map, a fight, a reward, the trader, a rest, the bench and both endings among them.
  it("draws the run's gold on every page a run shows, the engine's number (LN294)", () => {
    const frames = script(null).frames.filter((f) => f.save !== null);
    const pages = new Set<string>();
    for (const f of frames) {
      const s = f.save as DelveState;
      const got = barNumbers(pageOfState(s));
      expect(got[VALUE.gold], f.id).toBe(engine.observe(s).inner.run.gold);
      pages.add(f.tags.find((t) => t.startsWith("page:")) ?? "");
    }
    for (const kind of ["page:fight", "page:reward", "page:run", "page:service", "page:rest", "page:ending"]) expect([...pages], kind).toContain(kind);
  });

  it("draws the gold the run holds once the trader can take it, with what it is for", () => {
    const rich = RUN.find((s) => s.run.gold > 0 && s.screen.screen === "board");
    if (rich === undefined) throw new Error("the run never held gold on its run page");
    const gold = barEls(page(rich)).find((e) => e.attrs["data-value-of"] === VALUE.gold)!.parent!;
    expect(gold.attrs["data-tip"]).toBe(`${rich.run.gold} gold`);
    expect(gold.attrs["data-tip-line"]).toBe(GOLD_LINE);
  });

  // A4 r4 fixer (2026-12-20; L102, LN443): the gold's tooltip and Tansy's said she sells cards and takes one out. She
  // sells keepsakes too (economy `fence.relics`), and since A4 r3 an event's choice may cost gold (content/events.ts:
  // Keld's Bench, the Tinker, the well, Tansy's Cups). What the words say gold buys is read off the pack itself.
  it("says everything the run's gold buys: the trader's cards and keepsakes, her removal, and the events that cost gold", () => {
    const eco = game.content.economy;
    const priced = EVENTS.filter((e) => e.choices.some((c) => c.pays.some((x) => x.k === "gold" && x.n < 0))).map((e) => e.name);
    expect(priced.length).toBeGreaterThan(0);
    const wants = [...(eco.fence.cards > 0 ? ["card"] : []), ...(eco.fence.relics > 0 ? ["keepsake"] : []), "out of your deck"];
    for (const [who, line] of [["the gold", GOLD_LINE], ["Tansy", HOSTS.trader.line]] as const) for (const w of wants) expect(line, `${who}: ${w}`).toContain(w);
    expect(GOLD_LINE, priced.join(", ")).toMatch(/\bevents?\b/);
  });
});

describe("the run bar's keepsakes", () => {
  it("draws each keepsake Wren carries as its picture, its name and words a tooltip, and nothing when she carries none", () => {
    expect(barEls(barOf(obsOf(RUN[0]!))).some((e) => "data-relic" in e.attrs)).toBe(false);
    const two = [keepsake(1), keepsake(2)];
    const els = barEls(barOf(withRun(RUN[5]!, () => ({ relics: two }))));
    const chips = els.filter((e) => "data-relic" in e.attrs);
    expect(chips.map((c) => c.attrs["data-relic"])).toEqual(two.map((k) => k.relic));
    for (const [i, c] of chips.entries()) {
      expect(c.attrs["data-tip"]).toBe(two[i]!.name);
      expect(c.attrs["data-tip-line"]).toBe(two[i]!.text);
      expect(els.some((e) => e.tag === "img" && e.attrs["data-art"] === keepsakeArt(two[i]!.relic) && within(e, c))).toBe(true);
      expect(isControl(c)).toBe(false);
    }
  });

  it("draws the keepsakes past the most it shows as one chip with their count, naming each in its tooltip", () => {
    const many = Array.from({ length: KEEPSAKES_SHOWN + 3 }, (_, i) => keepsake(i + 1));
    const els = barEls(barOf(withRun(RUN[5]!, () => ({ relics: many }))));
    const chips = els.filter((e) => "data-relic" in e.attrs);
    expect(chips.length).toBe(KEEPSAKES_SHOWN - 1);
    const more = els.find((e) => "data-relic-more" in e.attrs)!;
    const rest = many.slice(KEEPSAKES_SHOWN - 1);
    expect(more.attrs["data-relic-more"]).toBe(String(rest.length));
    expect(more.text).toBe(`+${rest.length}`);
    for (const k of rest) expect(more.attrs["data-tip-line"]).toContain(k.name);
  });
});

describe("the run bar's keepers' things", () => {
  // A hard fight of Act 2 already gives the horn (content/kit.ts `gives`), so which of a run's pages hold none is read off its flags.
  const holds = (s: GameState): boolean => KIT_FLAGS.some((f) => s.run.flags.includes(f.id));
  const met = RUN.find((s) => s.run.act === 3)!;
  const act3: GameState = { ...met, run: { ...met.run, flags: met.run.flags.filter((f) => !KIT_FLAGS.some((k) => k.id === f)) } };

  // Regression (A4 r3, 2026-12-19; LN470, LN481): the bar counted the King's keepers' things out of four ("0/4",
  // "2/4"), where a run takes one or two. Each thing is drawn once taken, its picture from the voxel models, its name
  // and what it does in his fight its tooltip, and no count stands anywhere on the bar.
  it("draws each thing the kit holds as it is taken, by its picture, its name and what it does, with no count", () => {
    const none = barEls(barOf(obsOf(act3)));
    expect(none.some((e) => "data-kit" in e.attrs)).toBe(false);
    expect(none.some((e) => e.attrs["data-value-of"] === VALUE.count("keepers"))).toBe(false);
    const markup = barOf(withRun(act3, (r) => ({ flags: [...r.flags, KIT.dew, KIT.song] })));
    const els = barEls(markup);
    const chips = els.filter((e) => "data-kit" in e.attrs);
    expect(chips.map((c) => c.attrs["data-kit"])).toEqual([KIT.dew, KIT.song]);
    expect(chips.map((c) => c.attrs["data-tip"])).toEqual(["The menders' bucket", "The horn"]);
    expect(chips.map((c) => c.attrs["data-tip-line"])).toEqual([KIT_DOES.dew, KIT_DOES.song]);
    for (const c of chips) {
      expect(els.some((e) => e.tag === "img" && e.attrs["data-art"] === keepsakeArt(c.attrs["data-kit"]!) && within(e, c))).toBe(true);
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

describe("the run bar", () => {
  const pages = [RUN.find((s) => s.screen.screen === "encounter")!, RUN.find((s) => s.screen.screen === "board")!, RUN.find((s) => s.screen.screen === "reward")!, last];

  // L60, B5.27-run-page: no label names what the screen shows. The facts walker counts a run of text as a word when it
  // holds a letter (packages/shell/gfx/facts.ts): the bar's text holds none, on every page at every size.
  it("holds no word at rest, with every keepsake and the keepers' things on it, on every page at every size", () => {
    const full = withRun(last, (r) => ({ relics: [keepsake(1), keepsake(2), keepsake(3)], flags: [...r.flags, KIT.dew] }));
    const markups = [...pages.flatMap((s) => SIZE_GRID.map(([w, h]) => page(s, w, h))), barOf(full)];
    for (const m of markups) {
      const words = barEls(m).filter((e) => e.tag !== "style").flatMap((e) => e.own.split(/\s+/).filter((w) => /\p{L}/u.test(w)));
      expect(words).toEqual([]);
    }
  });

  it("anchors a tooltip on every control and every mark it draws", () => {
    for (const s of pages) {
      const els = barEls(page(s));
      for (const e of els.filter(isControl)) expect(anchorsTip(e), e.attrs["data-control"] ?? e.attrs["aria-label"]).toBe(true);
      for (const e of els.filter((x) => "data-value-of" in x.attrs)) expect(anchorsTip(e), e.attrs["data-value-of"]).toBe(true);
    }
  });

  it("holds the statistics drawer's button, which opens the game's drawer of the run's counts", () => {
    const button = barEls(page(pages[1]!)).find((e) => e.attrs["data-control"] === CONTROL.stats);
    expect(button?.tag).toBe("button");
    expect(button?.attrs["data-tip"]).toBe("This run");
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
