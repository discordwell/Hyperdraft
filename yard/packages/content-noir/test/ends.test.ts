// The ends of a run (act3/fights/courtroom.ts, incline.ts, act3/house.ts, act3/spine.ts `act3Ending`) name only whom that run has
// stood before (src/strangers.ts; core run/met.ts).

import { expect, it } from "vitest";
import type { Action, CaseId, GameState, PersonDef } from "@yard/core";
import { SCHEMA, bossesOf, contentHash, createLog, endingPanels, initialRun, nobodyCalls, observe, seed, spendAction, startEncounter } from "@yard/core";
import { noir as shipped, noirStory, toldOf } from "../src/index.ts";
import { JOE_NAMED } from "../src/act1/flags.ts";
import { act, attackCard, edit, enc, end, gameWith, play } from "./verify/helpers.ts";

const game = gameWith({ cards: [attackCard("sweep_", ["wild" as never], [{ op: "damage", amount: 900, times: 1, target: { sel: "allEnemies" } }])] });
const { content } = game;
const five = Object.values(content.people).filter((p): p is PersonDef & Required<Pick<PersonDef, "unmet">> => p.unmet !== undefined);
const sets = five.reduce<(typeof five)[]>((all, p) => [...all, ...all.map((met) => [...met, p])], [[]]);
const ends: readonly CaseId[] = bossesOf(content.acts.at(-1)!).flatMap((b) => [b.fallback, ...b.variants.map((v) => v.case)]);

/** The last case as a run comes to it that closed one case of each of `met`, and no other. */
function at(kase: CaseId, met: typeof five): GameState {
  const run = initialRun(game, { seed: seed(3), difficulty: "regular", forced: {}, deck: Array.from({ length: 12 }, () => ({ card: "sweep_" as never, upgraded: false })), hp: 900, gold: 0, relics: [], flags: [] });
  Object.assign(run, { act: 3, day: 12, closed: met.map((p) => p.unmet.cases[0]!) });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: kase, soured: false, street: null });
  return state;
}

/** Every step he can work on full, and what comes of it. */
const filled = (s: GameState): GameState => end(game, edit(s, (x) => { for (const st of enc(x).progress.beats[0]!.steps) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count; }), []);
/** All he has dealt Ashworth, and whoever gets up for it. */
const struck = (s: GameState): GameState => play(game, s, observe(game, s).screen.view === "encounter" ? enc(s).piles.hand[0]!.uid : 0, null);
const named = (says: unknown): readonly string[] => five.map((p) => p.name).filter((n) => JSON.stringify(says).includes(n));

// Regression (28 December 2026): the court swore in, and the cable car set down, people that run had never laid eyes on, by name.
it("in every last case, whoever is named stood before you in that run, whoever that was", () => {
  const bad: unknown[] = [], once = new Set<string>();
  for (const kase of ends) for (const met of sets) {
    const s = at(kase, met), known = met.map((p) => p.name);
    for (const [when, x] of [["it begins", s], ["they are filled", filled(s)], ["he is struck", struck(s)]] as const) {
      const said = named({ ...observe(game, x), legal: [], endTurnNames: {} });
      for (const n of said) if (known.includes(n)) once.add(n);
      const strange = said.filter((n) => !known.includes(n));
      if (strange.length > 0) bad.push([kase, when, strange, known]);
    }
  }
  expect(bad.slice(0, 5)).toEqual([]);
  // And those who did go by their names there, or this asks nothing.
  expect([...once].sort()).toEqual(five.map((p) => p.name).sort());
});

it("and in the pictures after it", () => {
  for (const met of sets) for (const flags of [[], [JOE_NAMED]]) {
    const { run } = at(ends[0]!, met);
    expect(named(endingPanels(shipped, { ...run, flags })).filter((n) => !met.some((p) => p.name === n))).toEqual([]);
  }
});

const strange = (s: GameState): readonly string[] => Object.keys(observe(game, s).run.strangers ?? {});

it("somebody who only called at the office has been met too", () => {
  for (const p of five.filter((x) => x.unmet.callers.length > 0)) {
    const s = at("the_midnight_incline" as CaseId, []);
    s.run.called = [{ id: p.unmet.callers[0]!, way: "", act: 3, day: 1 }];
    expect(strange(s)).not.toContain(p.id);
  }
});

it("and so has whoever he only bought from, in any act", () => {
  const { run } = at(ends[0]!, []);
  const keepers = content.acts.map((a) => {
    nobodyCalls(game, run);
    const shop = act(game, { schema: SCHEMA, contentHash: contentHash(content), run: { ...structuredClone(run), act: a.act, day: 5, actLog: { followed: 1, lastOffDuty: 0 } }, screen: { screen: "board" } }, { t: "offDuty", what: "fence" }).state;
    return five.filter((p) => !strange({ ...shop, run: { ...shop.run, act: 3, called: [] } }).includes(p.id)).map((p) => p.name);
  });
  expect(keepers).toEqual([["Abe Sorkin"], ["Rosa Quill"], ["Rosa Quill"]]);
});

/** What was told as the last case was won: `hit` until he falls, or every step `worked on` and nobody touched. */
function wonBy(kase: CaseId, how: "hit" | "worked on"): ReturnType<typeof toldOf> {
  let s = at(kase, five);
  for (let k = 0; k < 60; k++) {
    s = edit(s, (x) => { for (const b of enc(x).progress.beats) for (const st of b.steps) for (const g of st.def.goals) if (g.goal === "symbols" && (how === "worked on" || st.def.goals.length === 1)) st.placed = g.count; });
    const card = how === "hit" ? enc(s).piles.hand[0] : undefined;
    const action: Action = card === undefined ? spendAction([]) : { t: "play", card: card.uid, target: null };
    const done = act(game, s, action);
    if (done.state.screen.screen === "over") return toldOf(noirStory, content, { before: observe(game, s), after: observe(game, done.state), action, events: done.events, last: done.state.run.lastEncounter });
    s = done.state;
  }
  throw new Error(`${kase} does not end`);
}

// Regression (a stranger, 28 December 2026): nobody could tell what became of Ashworth. His last word stood in the data, and no step told it.
it("Ashworth has his last word in every last case he falls in, and none where he does not", () => {
  const told = ends.map((c) => [c, wonBy(c, "hit")] as const);
  expect(told.map(([c, t]) => [c, t?.told.scene?.speaker, t?.told.scene?.lines, t?.place])).toEqual(ends.map((c) => [c, "bust/ashworth", ["I find I'm overdrawn, Mr. Sloane."], content.cases[c]!.place.plate]));
  expect(wonBy("the_midnight_incline" as CaseId, "worked on")).toBe(null);
});
