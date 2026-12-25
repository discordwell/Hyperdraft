// What a player here goes by is what a person at the page can see, or every number told of a game is a cheat's. One test
// for all of them: each plays its own run, and at every decision a second of its kind is asked the same on a state that
// looks the same, with everything the page does not show dealt again.

import { expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { caseId, cloneState, enemyDef, legalAction, mapView, newRun, observe, relicId, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot } from "../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, encounterState, makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import { DECK_TRIALS, DeckTrialsBot } from "../src/deck-trials.ts";
import { BoldRoad } from "../src/road.ts";
import { TrialDraftBot } from "../src/trial-draft.ts";
import { game as map } from "../../../games/stub-map/content/plan.ts";
import { fixture } from "./contract/fixture.ts";

const dealt = { piles: 0, moves: 0, cases: 0 };

/** The state as the page shows it, and all else another: the seed, the order of the pile, the move a foe hides, the fight an unnamed stop holds. */
function dealtAgain(game: Game, s: GameState, k: number): GameState {
  const t = cloneState(s);
  t.run = { ...t.run, seed: seed((s.run.seed ^ (0x9e3779b9 + k)) >>> 0), forced: {} };
  if (t.screen.screen === "encounter") {
    const { piles, enemies } = t.screen.enc;
    if (piles.unseen.length > 1) dealt.piles++;
    piles.unseen = [...piles.unseen.slice(1), ...piles.unseen.slice(0, 1)];
    const seen = observe(game, s).screen;
    for (const e of enemies) {
      if (e.intent === null || seen.view !== "encounter" || seen.enemies.find((v) => v.uid === e.uid)?.intentHidden !== true) continue;
      const other = enemyDef(game.content, e.enemy).pattern.actions.find((a) => a.id !== e.intent!.action);
      if (other === undefined) continue;
      e.intent = { ...e.intent, action: other.id };
      dealt.moves++;
    }
  } else if (t.run.map !== undefined) {
    const shown = JSON.stringify(mapView(game, t.run));
    const cases = [...new Set(t.run.map.stops.flatMap((x) => x.case ?? []))];
    for (const x of t.run.map.stops) {
      const [at, { stops, ...rest }] = [t.run.map!.stops.findIndex((y) => y.id === x.id), t.run.map!];
      const other = cases.find((c) => c !== x.case);
      if (x.case === null || other === undefined) continue;
      const run = { ...t.run, map: { ...rest, stops: stops.with(at, { ...x, case: other }) } };
      if (JSON.stringify(mapView(game, run)) !== shown) continue;
      t.run = run;
      dealt.cases++;
    }
  }
  return t;
}

const flags = (f: string) => (g: Game): Bot => makeBot(g, parseFlags(splitFlags(f)).spec);
const greedy = flags("--bot greedy");
const SMALL = "--beam 2 --max-nodes 4 --samples 1";

/** Every kind of player, with numbers small enough for a test, and how many decisions of a run it is asked. */
const PLAYERS: Readonly<Record<string, readonly [(g: Game) => Bot, asked: number]>> = {
  random: [flags("--bot random"), 400],
  "the first timer": [flags("--bot first"), 200],
  greedy: [greedy, 400],
  "the turn's search": [flags("--bot t2"), 200],
  "lines played on": [flags(`--bot t2 ${SMALL} --ahead 2,2,60`), 60],
  rollouts: [(g) => new EncounterSearchBot(g, BOT_DEFAULTS, { ...C3_DEFAULTS(BOT_DEFAULTS.t2), rollouts: 2, width: 2, horizon: 2 }), 30],
  "looking ahead between fights": [flags(`--bot p4 ${SMALL} --la-samples 1 --la-horizon 0 --la-boss 0`), 60],
  "the run's search": [flags(`--bot rs ${SMALL} --rs-samples 1 --rs-gain-samples 1`), 60],
  "all the habits": [flags("--bot greedy --habits full"), 400],
  "drafting by trials": [(g) => new TrialDraftBot(g, greedy(g), BOT_DEFAULTS), 60],
  "a deck by trials": [(g) => new DeckTrialsBot(g, greedy(g), BOT_DEFAULTS, { ...DECK_TRIALS, reward: { ...DECK_TRIALS.reward, least: 2, most: 2 } }), 60],
  "the bold road": [(g) => new BoldRoad(g, greedy(g)), 400],
};

it.each(Object.entries(PLAYERS))("%s decides the same whatever the page does not show", { timeout: 60_000 }, (_, [make, asked]) => {
  for (const game of [fixture, map]) {
    const [player, other] = [make(game), make(game)];
    let s = newRun(game, { seed: seed(3), difficulty: "regular" });
    player.reset();
    other.reset();
    for (let n = 0; n < asked && s.screen.screen !== "over"; n++) {
      const obs = observe(game, s);
      const twin = dealtAgain(game, s, n);
      expect(observe(game, twin)).toEqual(obs);
      const { key } = player.decide(obs, publicModel(game, s));
      expect(other.decide(observe(game, twin), publicModel(game, twin)).key, `decision ${n}`).toBe(key);
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
  }
});

it("piles, moves and fights not shown were there to be dealt again", () => {
  for (const [what, n] of Object.entries(dealt)) expect(n, what).toBeGreaterThan(0);
});

// Found 25 December 2026, not mended yet: five cards count what the foes are about to do into their words ("Gain 10 Block.")
// while Smoked Glasses hide it. This goes red the day the engine is mended: take ".fails" away then.
it.fails("no card's words tell a blow that is hidden", () => {
  const told = Object.values(noir.content.cards).filter((c) => c.type !== "junk").filter(({ id }) => {
    const deck = Array.from({ length: 5 }, () => ({ card: id, upgraded: true }));
    const s = encounterState(noir, { caseId: caseId("the_undertaker"), difficulty: "regular", soured: false, deck, relics: [relicId("smoked_glasses")], flags: [], hp: 60 }, 7);
    const words = [s, dealtAgain(noir, s, 1)].map((x) => {
      const { screen } = observe(noir, x);
      return screen.view === "encounter" && JSON.stringify(screen.hand);
    });
    return words[0] !== words[1];
  });
  expect(told.map((c) => c.id)).toEqual([]);
});
