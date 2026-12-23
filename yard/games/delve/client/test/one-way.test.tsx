// A row of the map with one way on, and what a plain fight pays (LN117, 2026-12-11, the maintainer; A1 r2, LN162).
//
// (2) A page that offers one way on and nothing else is a page with one choice (WORDS.md rule 8; B5.24-harder-shown).
// The act's map holds rows of one stop (the cold open, the middle fight, the bunk before the boss), and the run goes
// straight on to such a row's stop by the map's own rule (core run/days.ts `startDay`), unless the forge has a raise to
// offer, which is a second thing to do. The act's boss and a bunk that would mend nothing wait for the player's press
// (ADDENDUM 10 item 7, 2026-12-19; content/map.ts `waits`), and so does the way on after a raise made on the map. The client takes no step of its own past such
// a page: its step is the pack's. The reward before names the fight in few words (its tags and tooltip say the rest),
// the fight opens with its name, and the keys replay.
//
// (1) A plain fight chosen on the map pays ore beyond what was dug (course/forge.ts `plainPay`, 2026-12-23): the reward
// of one says what it paid.
// Its stop on the run page is run-page.test.tsx's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LAST_STOP, gameForRun, legalAction, step, waitsAt } from "../../../../packages/core/src/index.ts";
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
const straight = (steps: readonly Step[]) => steps.filter((a) => wentStraightOn({ before: a.before, after: a.after }));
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

describe("a row of the map with one way on (LN117 (2), LN162)", () => {
  it("is met in the first act on each difficulty: the run goes straight on from a reward into its fight", () => {
    expect(straight(RUNS.regular).length, "regular").toBeGreaterThan(0);
    expect(straight(RUNS.hard).length, "hard").toBeGreaterThan(0);
  });

  // ADDENDUM 10 item 7 (2026-12-19): but for a stop that waits for the player's press (content/map.ts `waits`): the act's
  // boss, so the map is shown before it with the boss its one stop. A stretch of the map with one way on is fine (LN379).
  // The bunk holds the run on a page of its own (2026-12-22), so it is no run page here.
  it("never shows its run page but before a stop that waits: every other run page offers more than one way on, or the forge's raise", () => {
    for (const [difficulty, steps] of Object.entries(RUNS)) {
      const boards = steps.filter((a) => a.after.inner.screen.view === "board" && !atBunk(a.after));
      expect(boards.length, difficulty).toBeGreaterThan(0);
      let bosses = 0;
      for (const a of boards) {
        const ways = a.after.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [l.action.action.stop] : []));
        const forge = a.after.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "mech").length;
        const run = a.to.inner.run;
        const stop = ways.length === 1 ? run.map?.stops.find((x) => x.id === ways[0]) : undefined;
        const waits = stop !== undefined && waitsAt(gameForRun(game, run), run, stop);
        if (waits && stop.kind === LAST_STOP) bosses++;
        if (waits) expect(stop.kind, `${difficulty} act ${run.act} day ${run.day}`).toBe(LAST_STOP);
        expect(ways.length > 1 || forge > 0 || waits, `${difficulty} act ${run.act} day ${run.day}`).toBe(true);
      }
      expect(bosses, `${difficulty}: the run page before the act's boss`).toBeGreaterThan(0);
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

  // A1 r2 (2026-12-12, LN162): the client's own step past a forced day of the lead board went with the board; the step
  // is the pack's own, and it is the map's rule that goes straight on.
  it("is the pack's own step: the client takes none of its own past it", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)]) {
      const g = gameForRun(game, a.from.inner.run);
      const own = step(g, a.from.inner, legalAction(g, a.from.inner, a.key)!.action);
      if (!own.ok) throw new Error("the pack refused the reward's own step");
      const r = engine.step(a.from, a.key);
      if (!r.ok) throw new Error(r.reason);
      expect(JSON.stringify(r.state.inner)).toBe(JSON.stringify(own.state));
      expect(own.state.screen.screen).toBe("encounter");
    }
  });

  it("says on the reward before it which fight is next, in few words", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)].filter((x) => x.before.inner.screen.view === "reward")) {
      const next = a.before.next!;
      const name = fightOf(a.after).name;
      expect(next).toMatchObject({ name, boss: false, act: null });
      expect(nextWords(next)).toBe(`Next: ${name}`);
      const page = render(a.from);
      const line = page.slice(page.indexOf("data-next-fight"), page.indexOf("</span></span>", page.indexOf("data-next-fight")));
      expect(line).toContain(html(`Next: ${name}`));
      // As its way on the map would: "Harder" by a harder fight, its ore by a plain one the run would have chosen.
      const pay = plainPay(game, fightOf(a.after).id);
      expect(next.harder).toBe(isHarder(a.after) ? true : undefined);
      expect(line.includes(`>${HARDER}<`)).toBe(isHarder(a.after));
      expect(next.pay).toEqual(pay === null ? undefined : { n: pay.n, says: plainPayWords(pay), metal: pay.metal });
      expect(line.includes("data-pay=")).toBe(pay !== null);
      if (!isHarder(a.after) && pay === null) expect(nextTip(next)).toEqual({ title: name, line: "It starts as soon as you take a card or skip." });
    }
  });

  it("opens the fight with its name over its first frame", () => {
    for (const a of [...straight(RUNS.regular), ...straight(RUNS.hard)]) {
      const s = { before: a.before, after: a.after, shown: [] };
      expect(openingOf(s)).toEqual({ over: isHarder(a.after) ? "A harder fight" : null, title: fightOf(a.after).name });
    }
    // A fight gone to from a run page opens as any fight whose stage opens on a line: its name over it, and no word of a
    // harder fight's (A4: every fight opens on its piece's line).
    const followed = RUNS.hard.find((a) => a.before.inner.screen.view === "board" && !atBunk(a.before) && a.after.inner.screen.view === "encounter")!;
    expect(openingOf({ before: followed.before, after: followed.after, shown: [] })).toEqual({ over: null, title: fightOf(followed.after).name });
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
