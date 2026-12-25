// The chart of the line (content/map.ts, A1 unit chart; story synthesis 6.1 to 6.3, mechanic synthesis 11): each act's
// sheet as core makes it on every seed, held to `content.map-made` and to the story's shape, every fight marked with
// where its trouble comes from (LN360), the story's row scenes on their rows, and the train's acts between fights
// played on the pack's own chart through the engine's `step`: a Pick-up (promise 22, Buck's at the first switch and a
// stop's), the card Buck brings, the Devil's bill of sale until he collects (promise 24), and The Back Car until the Hangman
// Express falls (promise 23). What each stop asks and gives is test/road.test.ts's.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import check from "../../../packages/lint/src/map-made.ts";
import { game } from "../content/index.ts";
import { card, fitting } from "../content/keys.ts";
import { cardData } from "../mechanics/train/data.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import type { Act } from "../mechanics/types.ts";
import { flatActs } from "../mechanics/types.ts";
import { beatBoss, runTrain, take, toNextAct, walkTo, winFight } from "./helpers/chart-walk.ts";
const t = TRAIN_TUNING;
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const ACT1_OPENS = game.content.acts[0].coldOpens;

/** The run as it opens, at the first switch: Buck's cards held out, no fight met yet. */
const atSwitch = (runSeed: number, difficulty: "regular" | "hard" = "regular"): GameState => newRun(game, { seed: seed(runSeed), difficulty });

/** The first hand of the fight on screen, by kind. */
function handOf(s: GameState): string[] {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
}

/** The deck's cards by kind, in the order they were gained. */
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).sort((a, b) => a.uid - b.uid).map((c) => c.card as string);

/** What the board offers now, by key. */
const keysOf = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key);

describe("the train between fights, on the chart through step", () => {

  // Regression (2026-12-24): with a gift that only blocked, the first fight went on longer than with none.
  it("each of Buck's cards deals damage, played and coupled", () => {
    const hits = (acts: readonly Act[]): boolean => flatActs([...acts]).some((a) => a.do === "hit");
    const says = BUCKS_CARDS.flat().map((key) => {
      const { played, coupled } = cardData(game.content.cards[card(key)]!)!;
      return [key, hits(played[0]!), hits(coupled[0]!)];
    });
    expect(says).toEqual(BUCKS_CARDS.flat().map((key) => [key, true, true]));
  });

  it("Buck's card joins the deck as it is taken, the other two are gone, and the run goes on to its first fight; the same steps make the same run, from a save too", () => {
    const s = atSwitch(SEEDS[1]!);
    for (const key of keysOf(s).slice(0, 3)) {
      const r = take(s, key);
      expect(deckOf(r.state)).toEqual([...deckOf(s), key.replace("mech:train:buck:", "")]);
      expect(r.events.filter((e) => e.e === "cardGained")).toHaveLength(1);
      expect(ACT1_OPENS).toContain(r.state.screen.screen === "encounter" && r.state.screen.enc.caseId);
      expect(runTrain(r.state)).toMatchObject({ flatcars: t.startFlatcars + 1, backCar: "home", berths: {} });
      expect(runTrain(r.state).gift).toBeUndefined();
      // The choice is the run's own: a save taken while he holds them out offers the same three, and ends the same.
      expect(take(atSwitch(SEEDS[1]!), key).state).toEqual(r.state);
      expect(take(JSON.parse(JSON.stringify(s)) as GameState, key).state).toEqual(r.state);
    }
  });

  // Regression: the first fight was met with ten Headbutts and Braces, none of which is better laid than played there, and
  // Buck's card came after it.
  it("Buck's card is in the first fight's first hand on every seed, and in no later fight's by right", () => {
    const later: boolean[] = [];
    for (const runSeed of SEEDS.slice(0, 20)) {
      const s = atSwitch(runSeed, runSeed % 2 === 0 ? "hard" : "regular");
      const key = keysOf(s)[runSeed % 3]!;
      const kind = key.replace("mech:train:buck:", "");
      let on = take(s, key).state;
      expect(handOf(on)).toContain(kind);
      on = winFight(on).state;
      expect(runTrain(on).brought).toBeUndefined();
      const next = on.run.map!.stops.find((x) => x.row === 1 && x.kind === "fight");
      if (next !== undefined) later.push(handOf(walkTo(on, next.id).state).includes(kind));
    }
    expect(later).toContain(false);
  });

  // Regression (a player's look at the new chart, 2026-12-23): a new act went into its first fight with its chart unseen,
  // and at a Berth with no card, putting one on a carriage there started that fight.
  it("a new act opens on its chart and waits for her to set off, a card given to the Berth there or none", () => {
    const board = (s: GameState): unknown[] => [s.run.act, s.screen.screen, s.run.map!.at, keysOf(s).filter((k) => k.startsWith("travel:")).length];
    let s = beatBoss(newRun(game, { seed: seed(3), difficulty: "regular" })).state;
    for (const act of [2, 3] as const) {
      s = toNextAct(s);
      expect(board(s)).toEqual([act, "board", null, 1]);
      let berthed = cloneState(s);
      berthed.run.relics = [...berthed.run.relics, fitting("first_class_berth")];
      for (const on of [/:berth:\d/, /:berth_1:/]) berthed = take(berthed, keysOf(berthed).find((k) => on.test(k))!).state;
      expect(Object.values(runTrain(berthed).berths)).toHaveLength(1);
      expect(board(berthed)).toEqual([act, "board", null, 1]);
      if (act === 2) s = beatBoss(s).state;
    }
  });
});
