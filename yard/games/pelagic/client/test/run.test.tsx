// The run's own pages (views.tsx, bar.tsx): where each place of a run is drawn, the catch on every page of the run
// (`screen.money-always-shown`), the keepsakes held as themselves and never as a count (LN2016), the slope's map on a
// phone in a box that scrolls down and never sideways (`screen.phone-fits`), and the ending either way. Every run here is
// the pack's own, played by the greedy player (runs.ts). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/run.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { actionKey, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { ActionKey, DesignBox, Send, ShellState } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { render, tagsWith, testStore } from "../../../../packages/shell/test/helpers.ts";
import { HUNTER_SPECS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { LAST_ACT, MET } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { TERM } from "../../content/term-ids.ts";
import { RunBar } from "../bar.tsx";
import { KEEPSAKE_DRAWER } from "../drawers.ts";
import { GangDrawer } from "../gang.tsx";
import { layerOf, mapRows } from "../grid.tsx";
import type { Model, Shape } from "../shape.tsx";
import { ART, THING, VALUE } from "../shape.tsx";
import { gangOf } from "../turn.tsx";
import { walk } from "./runs.ts";
import { WIKI_PAGES, hiddenFoe } from "./wiki-pages.ts";
import { WON_PICTURE } from "../ended.tsx";
import { runSaid } from "../run-said.ts";
import { gangOfHers } from "../hers.tsx";
import { engine } from "../engine.tsx";
import { SERVICE, route } from "../route.ts";
import { viewsOf } from "../views.tsx";

const box = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const DESK = box(1440, 900);
const PHONE_BOX = box(844, 390);
const send = (() => undefined) as Send<Shape>;
const views = viewsOf(null);

/** The model the views draw for a state of the pack: its observation, its legal actions, nothing picked up. */
function modelOf(s: GameState): Model {
  const o = observe(game, s);
  return {
    obs: { ...o, turn: null, plan: null, gang: gangOf(o), deck: null, ways: {}, unknown: null, unknownsMet: {}, won: null, foot: "boss-1", beatBy: null, away: false, hunts: 0, undoable: [] },
    shown: null,
    view: null,
    legal: legalActions(game, s).map((l) => ({ key: actionKey(l.action) as string as ActionKey, action: { t: "pack", action: l.action } as const })),
    local: { hand: null, arms: [], laid: 0, act: null, pick: null, scene: null, removal: false, kept: null, went: null, asked: [], asks: null, stirs: null },
    shell: { drawer: null, settings: { motion: "off" } } as unknown as ShellState,
  };
}

/** Every state of one run on `n`'s seed, played by the greedy player with nothing eased: a lost one. */
function lostWalk(n: number): GameState[] {
  const r = rand(1);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  const out: GameState[] = [];
  for (let i = 0; i < 6000; i++) {
    out.push(s);
    if (s.screen.screen === "over") break;
    const next = step(game, s, greedyPolicy(r, legalActions(game, s), s, game).action, { events: false });
    if (!next.ok) break;
    s = next.state;
  }
  return out;
}

const drawn = (b: DesignBox, node: ReactNode): string => render(testStore().store, createElement(BoxContext.Provider, { value: b }, node));
const runPage = (b: DesignBox, m: Model): string => drawn(b, createElement(views.run, { model: m, box: b, send }));
const routeName = (m: Model): string => {
  const r = route(m);
  return r.view === "service" ? `service:${r.service}` : r.view;
};

/**
 * A won run: the first dev seed whose greedy walk wins. A fixed seed lost once the rules moved under it (seed 7 lost in
 * act 3 after the trunk's merge, T7 r2's fixer, 2026-12-20), and the pages a won run meets were read off a lost one.
 */
function wonWalk(): GameState[] {
  for (let n = 1; n <= 40; n++) {
    const states = [...walk(n)];
    const last = states[states.length - 1]!;
    if (last.screen.screen === "over" && observe(game, last).screen.view === "over" && (observe(game, last).screen as { readonly result: string }).result === "won") return states;
  }
  throw new Error("no dev seed's greedy walk wins a run");
}
const WON = wonWalk();
const pagesOf = (states: readonly GameState[]) => states.filter((s) => s.screen.screen !== "encounter" || s === states.find((x) => x.screen.screen === "encounter")).map(modelOf);
const PAGES = pagesOf(WON);
const offers = (m: Model, t: string): boolean => m.legal.some((l) => l.action.t === "pack" && l.action.action.t === t);
const travels = (m: Model): boolean => offers(m, "travel");
const rests = (m: Model): boolean => offers(m, "offDuty");

/** The markup inside the first element carrying `attr` (`name="value"`). */
function inside(html: string, attr: string): string {
  const open = html.lastIndexOf("<", html.indexOf(attr));
  const tag = /^<([a-z]+)/.exec(html.slice(open))![1]!;
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = open;
  let depth = 0;
  for (let x = re.exec(html); x !== null; x = re.exec(html)) {
    depth += x[1] === "/" ? -1 : 1;
    if (depth === 0) return html.slice(html.indexOf(">", open) + 1, x.index);
  }
  throw new Error(`no end to ${attr}`);
}

describe("where each place of a run is drawn", () => {
  // Each route is held to what its page must offer, as the pack's own steps say it.
  it("draws the slope where a way on is open, and the stop's own page while it is being chosen at", () => {
    // Every kind of stop the content declares with a page of its own is met on the won run, or on the first runs beside it.
    const pageOf = { either: "rest", fence: `service:${SERVICE.fence}` } as Readonly<Record<string, string>>;
    const kinds = Object.values(game.content.map!.kinds).map((k) => (k.does.does === "prize" ? (k.hidden === true ? `service:${SERVICE.unknown}` : `service:${SERVICE.treasure}`) : pageOf[k.does.does]));
    const wanted = ["run", "reward", ...kinds.filter((page) => page !== undefined)];
    const met = new Set<string>();
    const look = (m: Model) => {
      const o = m.obs!;
      const name = routeName(m);
      met.add(name);
      if (o.screen.view === "encounter") expect(name).toBe("fight");
      if (o.screen.view === "over") expect(name).toBe("ending");
      if (name === "run") expect(travels(m)).toBe(true);
      if (name === "rest") expect(!travels(m) && (o.screen.view === "study" || rests(m))).toBe(true);
      if (name === `service:${SERVICE.unknown}`) expect([travels(m), m.legal.length > 0]).toEqual([false, true]);
      if (name === `service:${SERVICE.fence}`) expect(o.screen.view).toBe("fence");
      if (name === `service:${SERVICE.treasure}`) expect(o.screen.view === "reward" && o.screen.choice.choice).toBe("prizeRelic");
    };
    PAGES.forEach(look);
    for (let n = 1; n <= 10 && wanted.some((page) => !met.has(page)); n++) pagesOf([...walk(n)]).forEach(look);
    expect([...met]).toEqual(expect.arrayContaining(wanted));
  });
});

describe("who waits at the foot of an act", () => {
  /** The last stop as the map has it with that boss dealt. */
  const last = (foot: string) => {
    const m = modelOf(newRun(game, { seed: seed(1), difficulty: "regular" }));
    return layerOf({ ...m, obs: { ...m.obs!, foot } }).map!.stops.find((x) => x.kind === "last")!;
  };
  it("is Carmine in the last act, by his name and with how he will fight, and nobody who is named before", () => {
    const [ways, others] = [true, false].map((his) => MET.filter((f) => f.tier === "boss" && (f.act === LAST_ACT) === his)) as [typeof MET, typeof MET];
    expect(ways.length).toBeGreaterThan(1);
    for (const f of ways) expect([last(f.key).name, `${last(f.key).says}.`]).toEqual(["Carmine", HUNTER_SPECS[f.key]!.own!.says]);
    for (const f of others) expect(last(f.key).name).toBeUndefined();
  });
});

describe("the things of the pages between fights", () => {
  // T7 r2's lookers: the shop's heading, its keepsakes, BALANCE, the catch and the kit carried their pages on a box round
  // the anchor or under a bare id the wiki does not know, so their explanations had no way to the wiki (LN2094).
  it("name a page the wiki holds, on the anchor of their explanation, on every page and drawer at both forms", () => {
    let named = 0;
    const pages = PAGES.filter((m) => m.obs!.screen.view !== "encounter");
    for (const b of [DESK, PHONE_BOX])
      for (const m of pages) {
        const r = route(m);
        const View = r.view === "service" ? views.services![r.service] : r.view === "fight" ? null : views[r.view];
        if (View === null || View === undefined) continue;
        const drawers = Object.values(views.drawers ?? {});
        for (const html of [drawn(b, createElement(View, { model: m, box: b, send })), ...drawers.map((D) => drawn(b, createElement(D, { model: m, box: b, send })))])
          for (const [, tag, first = ""] of html.matchAll(/(<[a-z0-9]+\s[^>]*data-thing="[^"]*"[^>]*>)(?=(<[a-z0-9]+[^>]*>)?)/g)) {
            const page = /data-thing="([^"]+)"/.exec(tag!)![1]!;
            named++;
            // A stone of PRACTISE (slab.tsx) holds its card's words itself. A frame that says which card is in it (cards.tsx
            // `asItIs`) has the anchor of that same page right inside.
            const anchor = first.includes(`data-thing="${page}"`) ? first : tag;
            expect(anchor, `${routeName(m)} at ${b.form}: ${page} stands on no anchor of words`).toMatch(/ data-tip="| data-card="| data-slab="/);
            expect(WIKI_PAGES.has(page) || hiddenFoe(page), `${routeName(m)} at ${b.form}: ${page}`).toBe(true);
          }
      }
    expect(named).toBeGreaterThan(0);
    // The shop's heading has one, and its clean-out the same: the cleaners' page says what they take out.
    const shop = pages.find((m) => routeName(m) === `service:${SERVICE.fence}`);
    expect(shop, "a run that met the cleaners").toBeDefined();
    const html = drawn(DESK, createElement(views.services![SERVICE.fence]!, { model: shop!, box: DESK, send }));
    expect(html).toContain(`data-thing="${THING.term(TERM.cleaners)}"`);
  });
});

describe("the catch on every page of the run", () => {
  it("is on the run bar and the slope's page, at its number, on a desk and a phone", () => {
    const at = PAGES.find((m) => routeName(m) === "run" && m.obs!.run.gold > 0)!;
    for (const b of [DESK, PHONE_BOX]) {
      for (const [m, html] of [
        [at, drawn(b, createElement(RunBar, { m: at, box: b, send }))],
        [at, runPage(b, at)],
      ] as const) {
        const gold = [...html.matchAll(new RegExp(`data-value-of="${VALUE.gold}"[^>]*>(\\d+)<`, "g"))].map((x) => Number(x[1]));
        expect(gold).toEqual([m.obs!.run.gold]);
      }
    }
  });
});

describe("the keepsakes held", () => {
  it("are drawn as themselves, each its picture and its page, with no count of them", () => {
    const m = PAGES.find((x) => x.obs!.run.relics.length >= 2) ?? PAGES.find((x) => x.obs!.run.relics.length >= 1)!;
    const relics = m.obs!.run.relics;
    const html = drawn(DESK, createElement(RunBar, { m, box: DESK, send }));
    const region = inside(html, 'data-region="relics"');
    expect([...region.matchAll(/data-held="([^"]+)"/g)].map((x) => x[1])).toEqual(relics.map((r) => ART.relic(r.relic)));
    for (const r of relics) expect(tagsWith(region, { "data-thing": THING.relic(r.relic) })).toHaveLength(1);
    expect(region.replace(/<[^>]+>/g, "")).toBe("");
  });

  it("are faint once they do nothing more this turn", () => {
    const w = new Water({ hunt: "a1-shark", hand: ["nip"], keepsakes: ["music-box", "jawbone"] });
    const faint = (): readonly string[] => [...drawn(DESK, createElement(RunBar, { m: modelOf(w.state), box: DESK, send })).matchAll(/data-spent=.*?data-held="([^"]+)"/g)].map((x) => x[1]!);
    expect(faint()).toEqual([]);
    w.cast("nip", { at: "hunter" });
    expect(faint()).toEqual([ART.relic("music_box" as RelicId)]);
  });

  // Every keepsake the content declares, held at once: more than a phone's line has room for.
  it("on a phone, are as many as the line has room for and the rest one bunch, every one of them in the keepsakes' drawer", () => {
    const at = WON.find((s) => s.screen.screen === "board")!;
    const all = Object.keys(game.content.relics) as RelicId[];
    const m = modelOf({ ...at, run: { ...at.run, relics: all } });
    const held = (html: string): string[] => [...inside(html, 'data-region="relics"').matchAll(/data-held="([^"]+)"/g)].map((x) => x[1]!);
    const small = box(932, 430);
    const phone = drawn(small, createElement(RunBar, { m, box: small, send }));
    const shown = held(phone);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown).toEqual(all.slice(0, shown.length).map(ART.relic));
    expect(tagsWith(phone, { "data-control": "keepsakes" })).toHaveLength(1);
    // What any of them does comes out of where it hangs.
    for (const r of all) expect(tagsWith(phone, { "data-kept": r }), r).toHaveLength(1);
    const drawer = drawn(small, createElement(views.drawers[KEEPSAKE_DRAWER]!, { model: m, box: small, send }));
    expect([...drawer.matchAll(/data-held="([^"]+)"/g)].map((x) => x[1])).toEqual(all.map(ART.relic));
    const desk = drawn(DESK, createElement(RunBar, { m, box: DESK, send }));
    // On a desk's line every one hangs, however many.
    expect(held(desk)).toEqual(all.map(ART.relic));
    expect(tagsWith(desk, { "data-control": "keepsakes" })).toHaveLength(0);
  });
});

describe("the kit", () => {
  // LN2016: who comes to the whale is said by name, as the pack's own line says it, never as a count out of the set.
  it("is on the bar once the run carries one, its words naming each piece, opening the kit's page", () => {
    // The first state of the won run that carries a piece, on whatever page (it may first be carried in a fight).
    const carrying = WON.find((x) => (observe(game, x).run.carried ?? []).length > 0);
    const m = carrying === undefined ? undefined : modelOf(carrying);
    expect(m, "a run that carries a kit").toBeDefined();
    const line = m!.obs!.run.carried!.join(" ");
    for (const b of [DESK, PHONE_BOX]) {
      const html = drawn(b, createElement(RunBar, { m: m!, box: b, send }));
      // The kit's page on the anchor of its words (LN2094).
      const [kit] = tagsWith(html, { "data-thing": "t:kit", "data-tip-line": line.replace(/&/g, "&amp;").replace(/"/g, "&quot;") });
      expect(kit).toBeDefined();
    }
    const none = PAGES.find((x) => (x.obs!.run.carried ?? []).length === 0)!;
    expect(drawn(DESK, createElement(RunBar, { m: none, box: DESK, send }))).not.toContain('data-thing="t:kit"');
  });
});

describe("the slope on a phone", () => {
  const m = PAGES.find((x) => routeName(x) === "run" && x.obs!.run.map!.at !== null)!;
  const map = layerOf(m).map!;

  it("scrolls down in its own box, never sideways, every two stops a finger apart", () => {
    const html = runPage(PHONE_BOX, m);
    const [slope] = tagsWith(html, { "data-region": "slope", "data-scrolls": "down" });
    expect(slope).toBeDefined();
    expect(slope).toContain("overflow-x:hidden");
    expect(slope).toContain("overflow-y:auto");
    const width = (tag: string): number => Number(/width:([\d.]+)px/.exec(tag)![1]);
    const [drawnMap] = tagsWith(html, { "data-region": "map" });
    expect(width(drawnMap!)).toBeLessThanOrEqual(width(slope!));
    expect(width(slope!)).toBeLessThanOrEqual(PHONE_BOX.size.w);
    // No two stops nearer than a finger, whichever way it comes.
    const middles = map.stops.map((s) => {
      const [tag] = tagsWith(html, { "data-stop": s.id });
      const px = (name: string): number => Number(new RegExp(`[";]${name}:([\\d.]+)px`).exec(tag!)![1]);
      return [px("left") + px("width") / 2, px("top") + px("height") / 2] as const;
    });
    for (const [i, [x, y]] of middles.entries()) for (const [u, v] of middles.slice(i + 1)) expect(Math.hypot(x - u, y - v)).toBeGreaterThanOrEqual(PHONE.tap);
  });

  it("is drawn whole on a desk, with no box to scroll", () => {
    const html = runPage(DESK, m);
    expect(tagsWith(html, { "data-region": "slope" })).toHaveLength(1);
    expect(tagsWith(html, { "data-scrolls": "down" })).toHaveLength(0);
  });
});

describe("the ending", () => {
  const won = modelOf(WON[WON.length - 1]!);
  const LOST = lostWalk(7);
  const lost = modelOf(LOST[LOST.length - 1]!);

  it("is a run's end either way: its own picture, the run's summary, the way back to the title and the next run", () => {
    expect([won.obs!.screen.view === "over" && won.obs!.screen.result, lost.obs!.screen.view === "over" && lost.obs!.screen.result]).toEqual(["won", "lost"]);
    for (const [m, picture] of [
      [won, WON_PICTURE],
      [lost, ART.slope(lost.obs!.run.act, lost.obs!.foot)],
    ] as const) {
      expect(routeName(m)).toBe("ending");
      const html = drawn(DESK, createElement(views.ending!, { model: m, box: DESK, send }));
      expect(tagsWith(html, { "data-art": picture })).toHaveLength(1);
      expect(tagsWith(html, { "data-control": "to-title" })).toHaveLength(1);
      expect(tagsWith(html, { "data-control": "again" })).toHaveLength(1);
    }
  });

  it("says in words how the run ended, either way (the lost page said nothing of the loss; only TITLE's tooltip did)", () => {
    for (const [m, said] of [
      [won, /^The run is won(, after \d+ hunts?)?\.$/],
      [lost, /^(.+ beat you|Maren's health ran out) (in|at) The \w+(, after \d+ hunts?)?\.$/],
    ] as const) {
      const html = drawn(DESK, createElement(views.ending!, { model: m, box: DESK, send }));
      const words = [...html.matchAll(/<p[^>]*data-words="result"[^>]*>([^<]*)<\/p>/g)].map((x) => x[1]!.replace(/&#x27;|&#39;/g, "'"));
      expect(words).toEqual([expect.stringMatching(said)]);
    }
  });

  it("shows a lost run where it ended: who beat her, her whole gang, and no stop open", () => {
    const o = engine.observe({ inner: LOST[LOST.length - 1]!, draft: null, spending: false });
    const last = LOST[LOST.length - 2]!;
    const hunter = last.screen.screen === "encounter" ? (last.screen.enc.enemies[0]!.enemy as string) : null;
    expect(hunter).not.toBeNull();
    expect(o.beatBy).toBe(hunter);
    expect(runSaid(o, null).by?.foe).toBe(hunter);
    for (const b of [DESK, PHONE_BOX]) {
      const html = drawn(b, createElement(views.ending!, { model: { ...lost, obs: o }, box: b, send }));
      expect(tagsWith(html, { "data-region": "beat-by" })).toHaveLength(1);
      expect(tagsWith(html, { "data-stop-been": "next" })).toHaveLength(0);
      expect(gangOfHers(o).length).toBeGreaterThan(0);
      expect(html.match(/<span data-by="way"/g)).toHaveLength(gangOfHers(o).length);
    }
  });

  it("opens THE GANG from its picture, where every one of the deck is seen and nothing is asked of it any more", () => {
    for (const [ending, states] of [[won, WON], [lost, LOST]] as const) {
      const m = { ...ending, obs: engine.observe({ inner: states[states.length - 1]!, draft: null, spending: false }) };
      expect(tagsWith(drawn(DESK, createElement(views.ending!, { model: m, box: DESK, send })), { "data-control": "gang" })).toHaveLength(1);
      const gang = drawn(DESK, createElement(GangDrawer, { model: m, box: DESK, send }));
      expect(gang).toContain("data-deck-card=");
      expect(gang).not.toContain("data-moves=");
      expect(tagsWith(gang, { "data-words": "least" })).toHaveLength(0);
    }
  });

  it("plays the won run's ending pictures over its page first, where the content gives them", () => {
    const o = won.obs!;
    const n = o.screen.view === "over" ? o.screen.ending.length : 0;
    expect(views.over(won)?.name ?? null).toBe(n === 0 ? null : "ending:1");
    expect(views.over(lost)).toBeNull();
  });
});
