// The map before every stop after the act's first, and what a plain fight pays (LN117, 2026-12-11, the maintainer).
//
// (2) 2026-12-23, as asked: a row of one stop (the middle fight, the bunk, the boss) waits for the press on the map like any
// other (content/map.ts `waits`). Only an act's first fight opens by itself, and the reward before it says so.
//
// (1) A plain fight chosen on the map pays ore beyond what was dug (course/forge.ts `plainPay`, 2026-12-23): the reward
// of one says what it paid.
// Its stop on the run page is run-page.test.tsx's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { plainPay, plainPayWords } from "../../mechanics/course/forge.ts";
import { engine } from "../engine.tsx";
import { metalInk } from "../bar.tsx";
import { HARDER } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { atBunk } from "../bunk.tsx";
import { openingOf, wentStraightOn } from "../slice.tsx";
import { nextTip, nextWords, oreWonWords } from "../views.tsx";
import { oreWon } from "../won.tsx";

type Step = { readonly key: ActionKey; readonly from: DelveState; readonly to: DelveState; readonly before: DelveObs; readonly after: DelveObs };

/** Wren with health to spare: the engine's quick player is no Hard player, and the map's rows do not read her health. */
const tough = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 999, maxHp: 999 } } });

const start = (seed: number, difficulty: Difficulty): DelveState => tough(engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh));

/** What a stop of the map does, by its id on the run's map. */
const doesAt = (o: DelveObs, stop: string) => game.content.map?.kinds[o.inner.run.map?.stops.find((x) => x.id === stop)?.kind ?? ""]?.does;

/** On a run page, a harder stop where one is open, else a fight's: the run meets harder fights and the rows of one. */
function onBoard(s: DelveState): ActionKey[] | null {
  if (s.inner.screen.screen !== "board") return null;
  const o = engine.observe(s);
  const travels = o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, does: doesAt(o, l.action.action.stop) }] : []));
  const way = travels.find((t) => t.does?.does === "fight" && t.does.tier === "elite") ?? travels.find((t) => t.does?.does === "fight") ?? travels[0];
  return way === undefined ? null : [way.key];
}

/** A run's first act and a little more, by the sim's quick player through the engine's bridge, her health topped up at each step. */
function played(seed: number, difficulty: Difficulty): Step[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const steps: Step[] = [];
  let q = start(seed, difficulty);
  while (steps.length < 900 && q.inner.screen.screen !== "over" && q.inner.run.act < 2) {
    for (const key of onBoard(q) ?? player.next(q)) {
      const r = engine.step(q, key);
      if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
      const to = tough(r.state);
      steps.push({ key, from: q, to, before: steps.at(-1)?.after ?? engine.observe(q), after: engine.observe(to) });
      q = to;
      if (q.inner.screen.screen === "over") break;
    }
  }
  return steps;
}

const RUNS = { regular: played(11, "regular"), hard: played(11, "hard") } as const;
const fightOf = (o: DelveObs) => {
  if (o.inner.screen.view !== "encounter") throw new Error(`no fight: ${o.inner.screen.view}`);
  return o.inner.screen.case;
};
const isHarder = (o: DelveObs): boolean => game.content.cases[fightOf(o).id]?.tier === "elite";
const fights = (steps: readonly Step[]) => steps.filter((a) => a.after.inner.screen.view === "encounter" && (a.before.inner.screen.view !== "encounter" || fightOf(a.before).id !== fightOf(a.after).id));
/** Whether a step comes to an act's first stop, which opens with the act. */
const opensAct = (a: Step): boolean => (a.from.inner.run.map?.at ?? null) === null || a.from.inner.run.act !== a.to.inner.run.act;

function render(s: DelveState, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

describe("the map before every stop after the act's first (2026-12-23)", () => {
  // Regression (played by finger on a phone, 2026-12-23): LEAVE at the stall walked into a harder fight with no map between.
  it("no page but the map opens a fight, whatever page she leaves and however few the ways on", () => {
    for (const [difficulty, steps] of Object.entries(RUNS)) {
      for (const a of fights(steps)) expect(a.before.inner.screen.view, `${difficulty}, ${fightOf(a.after).name}`).toBe(opensAct(a) ? "reward" : "board");
      const alone = steps.filter((a) => a.after.inner.screen.view === "board" && !atBunk(a.after) && a.after.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel").length === 1);
      const kinds = alone.map((a) => a.to.inner.run.map!.stops.find((x) => x.id === a.after.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [l.action.action.stop] : []))[0])!.kind);
      expect(new Set(kinds), difficulty).toEqual(new Set(["middle", "bunk", LAST_STOP]));
    }
  });

  // Regression (a player at the hosted copy, 2026-12-22: "The free raise on the map starts the next fight by itself. It
  // should end on the map."): the map with one way on and a raise Keld owes; the raise is made, and the way on waits.
  it("ends a raise made on the map on the map, its one way on waiting for the press", () => {
    const from = RUNS.regular.find((a) => a.from.inner.run.map !== undefined)!.from;
    const run = from.inner.run;
    const map = run.map!;
    // A fight's stop below the act's last with one way on, its reward taken.
    const at = map.stops.find((x) => x.to.length === 1 && x.row > 0 && game.content.map!.kinds[x.kind]?.does.does === "fight" && map.stops.find((y) => y.id === x.to[0])!.kind !== LAST_STOP)!;
    const s: DelveState = { ...from, inner: { ...from.inner, run: { ...run, map: { ...map, at: at.id }, day: at.row + 2, mech: { ...run.mech, course: { ore: {}, free: 1 } } }, screen: { screen: "board" } } };
    const acts = (q: DelveState) => engine.observe(q).legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, t: l.action.action.t }] : []));
    expect(acts(s).filter((l) => l.t === "travel")).toHaveLength(1);
    const raise = acts(s).find((l) => l.t === "mech")!;
    const r = engine.step(s, raise.key);
    if (!r.ok) throw new Error(r.reason);
    expect(engine.observe(r.state).inner.screen.view).toBe("board");
    expect(acts(r.state).map((l) => l.t)).toEqual(["travel"]);
    // The way on is a stop of the page's map, to press.
    expect(render(r.state)).toContain(`data-action-key="${html(acts(r.state)[0]!.key)}"`);
  });

  it("says on the reward before an act's first fight that it opens, and names no fight on any other", () => {
    const first = start(11, "regular");
    const next = engine.observe(first).next!;
    expect(next.act).toBeNull();
    expect(render(first)).toContain(html(nextWords(next)));
    expect(nextTip(next)).toEqual({ title: next.name, line: "It starts as soon as you take a card or skip." });
    for (const a of [...RUNS.regular, ...RUNS.hard]) if (a.after.inner.screen.view === "reward" && a.after.next != null) expect(a.after.next.act).toBe(a.to.inner.run.act + 1);
  });

  it("opens a fight gone to from the map with its name over its first frame, and no word more", () => {
    const gone = [...fights(RUNS.regular), ...fights(RUNS.hard)].filter((a) => !opensAct(a) && game.content.cases[fightOf(a.after).id]?.tier !== "boss");
    expect(gone.some((a) => isHarder(a.after))).toBe(true);
    for (const a of gone) expect(openingOf({ before: a.before, after: a.after, shown: [] })).toEqual({ over: null, title: fightOf(a.after).name });
  });

  it("replays by its keys to the same state", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const steps = RUNS[difficulty];
      const again = steps.reduce((q, a) => {
        const r = engine.step(q, a.key);
        if (!r.ok) throw new Error(`${a.key} was refused on the replay: ${r.reason}`);
        return tough(r.state);
      }, start(11, difficulty));
      expect(JSON.stringify(again)).toBe(JSON.stringify(steps.at(-1)!.to));
    }
  });
});

describe("what a plain fight chosen on the map paid, on its reward", () => {
  it("is said after such a fight and after no other", () => {
    const rewards = [...RUNS.regular, ...RUNS.hard].filter((a) => a.before.inner.screen.view === "encounter" && a.after.inner.screen.view === "reward");
    const payOf = (a: Step) => plainPay(game, fightOf(a.before).id);
    expect(rewards.filter((a) => payOf(a) !== null).length).toBeGreaterThan(0);
    expect(rewards.filter((a) => isHarder(a.before)).length).toBeGreaterThan(0);
    for (const a of rewards) {
      const page = render(a.to);
      const pay = payOf(a);
      if (pay !== null) {
        expect(a.after.paid).toEqual({ n: pay.n, says: plainPayWords(pay), metal: pay.metal });
        // One sum a metal (2026-12-23): what she dug and what the fight paid, told apart in its words.
        const all = oreWon(null, a.after.paid)[0]!;
        expect(oreWonWords(all)).toBe(`The fight paid ${plainPayWords(pay)} on top of what you dug.`);
        // T7 r11 fixer, 2026-12-11 (looker-screen 2): the pay is the ore gained, with what the fight gave:
        // its number and its glyph in its metal's ink, no ring and no "Harder".
        const at = page.indexOf("data-paid");
        expect(at, "the pay is with what the fight gave").toBeGreaterThan(page.indexOf('data-won=""'));
        const tag = page.slice(page.lastIndexOf("<span", at), page.indexOf("</span></span>", at));
        expect(tag).toContain(`data-paid="${pay.n}"`);
        const n = Number(/data-won-ore="(\d+)"/.exec(tag)?.[1]);
        expect(n).toBeGreaterThanOrEqual(pay.n);
        expect(tag).toContain(`aria-label="${html(oreWonWords({ ...all, n }))}"`);
        expect(tag).toContain(`+${n}`);
        expect(page.match(/data-won-ore=/g)).toHaveLength(1);
        expect(tag).toContain(`--ore-fill:${metalInk(pay.metal)}`);
        expect(tag).not.toContain(HARDER);
        expect(tag).not.toContain("data-harder=");
        expect(tag).not.toContain("var(--hot)");
        if (page.includes("data-next-fight")) expect(at).toBeLessThan(page.indexOf("data-next-fight"));
      } else {
        expect(a.after.paid ?? null).toBeNull();
        expect(page).not.toContain("data-paid");
      }
    }
  });
});
