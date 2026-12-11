// A day with one way on, and what a harder fight pays (LN117, 2026-12-11, the maintainer; the T7 r10 premise round).
//
// (2) The board forces a day (an act's midpoint on its last free day; on Hard its harder fight the day before) and listed
// that fight alone: a run page with one way on, a page with one choice (WORDS.md rule 8; B5.24-harder-shown; T7 r9 p1
// looker-rules 2, looker-screen 1). The client's engine now goes straight on from the reward before it, as the pack goes
// to an act's boss: no step comes to such a page, the step is the two presses the player would have made, the reward
// names the fight in few words (its tags and tooltip say the rest), the fight opens with its name, the layer keeps the
// day's row, and the keys replay.
//
// (1) A harder fight pays ore beyond what was dug (course/forge.ts `harderPay`): the reward of one says what it paid, and
// the reward before one the run goes straight on to says what it will pay. Its way on the run page is run-page.test.tsx's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gameForRun, legalAction, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { harderPay, harderPayWords } from "../../mechanics/course/forge.ts";
import { engine, onlyWay } from "../engine.tsx";
import { metalInk } from "../bar.tsx";
import { HARDER, hereOf } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { openingOf, straightDug, wentStraightOn } from "../slice.tsx";
import { nextTip, nextWords, paidWords } from "../views.tsx";

type Step = { readonly key: ActionKey; readonly from: DelveState; readonly to: DelveState; readonly before: DelveObs; readonly after: DelveObs };

/** Wren with health to spare: the engine's quick player is no Hard player, and the board's days do not read her health. */
const tough = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 999, maxHp: 999 } } });

const start = (seed: number, difficulty: Difficulty): DelveState => tough(engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh));

/**
 * On a run page, the way a player who puts off the board's own fights takes: a fight of the act's pool while one is
 * offered, so the midpoint and the harder fight wait for the day the board forces them. Null on any other page.
 */
function onBoard(s: DelveState): ActionKey[] | null {
  if (s.inner.screen.screen !== "board") return null;
  const o = engine.observe(s);
  const kind = (l: (typeof o.legal)[number]) => (l.action.t === "inner" && l.action.action.t === "follow" ? game.content.leads[l.action.action.lead]?.kind : undefined);
  const way = o.legal.find((l) => kind(l) === "pool") ?? ways(o)[0];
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
      steps.push({ key, from: q, to, before: engine.observe(q), after: engine.observe(to) });
      q = to;
      if (q.inner.screen.screen === "over") break;
    }
  }
  return steps;
}

const ways = (o: DelveObs) => o.legal.filter((l) => l.action.t === "inner" && (l.action.action.t === "follow" || l.action.action.t === "walkBeat"));
const RUNS = { regular: played(11, "regular"), hard: played(11, "hard") } as const;
const straight = (steps: readonly Step[]) => steps.filter((a) => wentStraightOn({ before: a.before, after: a.after, shown: [] }));
const fightOf = (o: DelveObs) => {
  if (o.inner.screen.view !== "encounter") throw new Error(`no fight: ${o.inner.screen.view}`);
  return o.inner.screen.case;
};
const isHarder = (o: DelveObs): boolean => game.content.cases[fightOf(o).id]?.tier === "elite";

function render(s: DelveState, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

describe("a day with one way on (LN117 (2))", () => {
  it("is met in the first act on each difficulty, and on Hard by the harder fight too", () => {
    expect(straight(RUNS.regular).length, "regular").toBeGreaterThan(0);
    expect(straight(RUNS.hard).length, "hard").toBeGreaterThan(0);
    expect(straight(RUNS.hard).some((a) => isHarder(a.after)), "Hard's forced harder fight").toBe(true);
    expect(straight(RUNS.hard).some((a) => !isHarder(a.after)), "a plain forced fight").toBe(true);
  });

  it("never shows its run page: every run page a step comes to offers more than one way on", () => {
    for (const [difficulty, steps] of Object.entries(RUNS)) {
      const boards = steps.filter((a) => a.after.inner.screen.view === "board");
      expect(boards.length, difficulty).toBeGreaterThan(0);
      for (const a of boards) expect(ways(a.after).length, `${difficulty} act ${a.after.inner.run.act} day ${a.after.inner.run.day}`).toBeGreaterThan(1);
    }
  });

  it("takes the two steps the player would have pressed, by the pack's own rules: no fight skipped, none changed", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)]) {
      const g = gameForRun(game, a.from.inner.run);
      const first = step(g, a.from.inner, legalAction(g, a.from.inner, a.key)!.action);
      if (!first.ok) throw new Error("the pack refused the reward's own step");
      expect(first.state.screen.screen).toBe("board");
      const way = onlyWay(g, first.state);
      expect(way, "the page it came to offered one way on").not.toBeNull();
      const second = step(g, first.state, way!);
      if (!second.ok) throw new Error("the pack refused the one way on");
      const untouched = engine.step(a.from, a.key);
      if (!untouched.ok) throw new Error(untouched.reason);
      expect(JSON.stringify(untouched.state.inner)).toBe(JSON.stringify(second.state));
    }
  });

  it("stays on a run page that offers a choice, and on a step taken on a run page", () => {
    const g = gameForRun(game, RUNS.hard[0]!.from.inner.run);
    for (const a of RUNS.hard.filter((x) => x.after.inner.screen.view === "board")) expect(onlyWay(g, a.to.inner), "a page with two ways or more").toBeNull();
    // A save standing on a one-way page (a build before this one made them): a raise pressed there stays on the page.
    const a = straight(RUNS.hard)[0]!;
    const first = step(g, a.from.inner, legalAction(g, a.from.inner, a.key)!.action);
    if (!first.ok) throw new Error("the pack refused the reward's own step");
    const rich: DelveState = { inner: { ...first.state, run: { ...first.state.run, mech: { ...first.state.run.mech, course: { ore: { 2: 9 } } } } }, row: [] };
    const raise = engine.observe(rich).legal.find((l) => l.key.startsWith("mech:"));
    expect(raise, "the forge offers a raise").toBeDefined();
    const r = engine.step(rich, raise!.key);
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.inner.screen.screen).toBe("board");
  });

  it("says on the reward before it which fight is next, in few words, and marks a harder one as the run page would have", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)]) {
      const next = a.before.next!;
      const name = fightOf(a.after).name;
      expect(next).toMatchObject({ name, boss: false, act: null });
      expect(nextWords(next)).toBe(`Next: ${name}`);
      const page = render(a.from);
      const line = page.slice(page.indexOf("data-next-fight"), page.indexOf("</span></span>", page.indexOf("data-next-fight")));
      expect(line).toContain(html(`Next: ${name}`));
      if (isHarder(a.after)) {
        const pay = harderPay(game, fightOf(a.after).id)!;
        expect(next.harder).toEqual({ n: pay.n, says: harderPayWords(pay), metal: pay.metal });
        expect(nextTip(next)).toEqual({ title: name, line: `A harder fight. It starts as soon as you take a card or skip. Win it for ${harderPayWords(pay)} on top of what you dig.` });
        expect(line).toContain(`>${HARDER}<`);
        expect(line).toContain(`data-pay="${pay.n}"`);
        expect(line).toContain(`+${pay.n}`);
      } else {
        expect(next.harder).toBeUndefined();
        expect(nextTip(next)).toEqual({ title: name, line: "It starts as soon as you take a card or skip." });
        expect(line).not.toContain(HARDER);
        expect(line).not.toContain("data-pay=");
      }
    }
  });

  it("opens the fight with its name over its first frame, and keeps the day's row under the column Wren stood in", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)]) {
      const s = { before: a.before, after: a.after, shown: [] };
      expect(openingOf(s)).toEqual({ over: isHarder(a.after) ? "A harder fight" : null, title: fightOf(a.after).name });
      const dug = [{ col: 1, what: "fight" as const }, { col: 0, what: "fight" as const }, { col: 1, what: "fight" as const }, { col: 2, what: "fight" as const }];
      expect(straightDug(s, dug)).toEqual({ col: hereOf(a.after.inner.run.day, dug), what: isHarder(a.after) ? "elite" : "fight" });
    }
    // A fight followed from a run page opens with no name, and digs the cell pressed (the page's own way).
    const followed = RUNS.hard.find((a) => a.before.inner.screen.view === "board" && a.after.inner.screen.view === "encounter")!;
    expect(openingOf({ before: followed.before, after: followed.after, shown: [] })).toBeNull();
    expect(straightDug({ before: followed.before, after: followed.after, shown: [] }, [])).toBeNull();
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

describe("what a harder fight paid, on its reward (LN117 (1))", () => {
  it("is said after a harder fight and after no other", () => {
    const rewards = RUNS.hard.filter((a) => a.before.inner.screen.view === "encounter" && a.after.inner.screen.view === "reward");
    const harder = rewards.filter((a) => isHarder(a.before));
    expect(harder.length).toBeGreaterThan(0);
    for (const a of rewards) {
      const page = render(a.to);
      if (isHarder(a.before)) {
        const pay = harderPay(game, fightOf(a.before).id)!;
        expect(a.after.paid).toEqual({ n: pay.n, says: harderPayWords(pay), metal: pay.metal });
        expect(paidWords(harderPayWords(pay))).toBe(`The harder fight paid ${harderPayWords(pay)} on top of what you dug.`);
        // T7 r11 fixer, 2026-12-11 (looker-screen 2): the pay stood alone on a line as "Harder" and "+3" in the rose-ringed
        // tags, over "Next: Bear in the Hill", the pair that marks the next fight harder, so it read as Bear in the Hill's
        // mark. It is the ore gained, on the line that says the fight was won: its number and its glyph in its metal's
        // ink, no ring and no "Harder".
        const at = page.indexOf("data-harder-paid");
        // On the won line: after its heading, inside the row that holds it.
        const row = page.lastIndexOf('<span class="row"', page.indexOf("data-won"));
        expect(at, "the pay is on the won line").toBeGreaterThan(page.indexOf("data-won"));
        expect(page.indexOf("</h2>", row)).toBeLessThan(at);
        const tag = page.slice(page.lastIndexOf("<span", at), page.indexOf("</span></span>", at));
        expect(tag).toContain(`data-pay="${pay.n}"`);
        expect(tag).toContain(`aria-label="${html(paidWords(harderPayWords(pay)))}"`);
        expect(tag).toContain(`+${pay.n}`);
        expect(tag).toContain(`--ore-fill:${metalInk(pay.metal)}`);
        expect(tag).not.toContain(HARDER);
        expect(tag).not.toContain("data-harder=");
        expect(tag).not.toContain("var(--hot)");
        // It stands before the line that names the next fight, never under it as that fight's tags.
        if (page.includes("data-next-fight")) expect(at).toBeLessThan(page.indexOf("data-next-fight"));
      } else {
        expect(a.after.paid ?? null).toBeNull();
        expect(page).not.toContain("data-harder-paid");
      }
    }
  });
});
