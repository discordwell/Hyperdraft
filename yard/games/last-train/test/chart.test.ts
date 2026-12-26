// A run between its fights, on the game's own chart through the engine's `step`: Buck's card, a new act, the Berth.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { fitting } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN, flatActs } from "../mechanics/types.ts";
import { beatBoss, fightTrain, runTrain, take, toNextAct, walkTo, winFight } from "./helpers/chart-walk.ts";
import { between, inFight } from "./helpers/road-stops.ts";

/** The run as it opens, at the first switch: Buck's cards held out, no fight met yet. */
const atSwitch = (runSeed: number): GameState => newRun(game, { seed: seed(runSeed), difficulty: runSeed % 2 === 0 ? "hard" : "regular" });
const keysOf = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key);
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).sort((a, b) => a.uid - b.uid).map((c) => c.card as string);
function handOf(s: GameState): string[] {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
}

// A player, December: the first fight was met with ten Headbutts and Braces, and his card came after it. 24 December: with a
// gift that only blocked, the first fight went on longer than with none.
it("Buck's card hits, played and coupled, and is in the first fight's first hand on every seed, and in no later one by right", () => {
  const later: boolean[] = [];
  for (let n = 1; n <= 20; n++) {
    const s = atSwitch(n);
    const key = keysOf(s)[n % 3]!;
    const kind = key.replace("mech:train:buck:", "");
    for (const side of ["played", "coupled"] as const) expect(flatActs(KINDS[kind as CardKey][side][0]).some((a) => a.do === "hit"), `${kind}, ${side}`).toBe(true);
    const first = take(s, key).state;
    expect(handOf(first), `seed ${n}`).toContain(kind);
    const won = winFight(first).state;
    const next = won.run.map!.stops.find((x) => x.row === 1 && x.kind === "fight");
    if (next !== undefined) later.push(handOf(walkTo(won, next.id).state).includes(kind));
  }
  expect(later).toContain(false);
});

// A promise of every run: the same seed and the same steps make the same run, from a save too.
it("Buck's card joins the deck as it is taken, the other two are gone, and the same steps make the same run", () => {
  const s = atSwitch(1);
  for (const key of keysOf(s).slice(0, 3)) {
    const { state } = take(s, key);
    expect(deckOf(state)).toEqual([...deckOf(s), key.replace("mech:train:buck:", "")]);
    expect(runTrain(state).gift).toBeUndefined();
    expect(take(atSwitch(1), key).state).toEqual(state);
    expect(take(JSON.parse(JSON.stringify(s)) as GameState, key).state).toEqual(state);
  }
});

// 23 December, a player: a new act went into its first fight with its chart unseen, and so did putting a card on a carriage there.
it("a new act opens on its chart and waits for her to set off, a card given to the Berth there or none", () => {
  const board = (s: GameState): unknown[] => [s.run.act, s.screen.screen, s.run.map!.at, keysOf(s).filter((k) => k.startsWith("travel:")).length];
  let s = beatBoss(atSwitch(3)).state;
  for (const act of [2, 3] as const) {
    s = toNextAct(s);
    let berthed = cloneState(s);
    berthed.run.relics = [...berthed.run.relics, fitting("first_class_berth")];
    for (const on of [/:berth:\d/, /:berth_1:/]) berthed = take(berthed, keysOf(berthed).find((k) => on.test(k))!).state;
    expect(Object.values(runTrain(berthed).berths)).toHaveLength(1);
    expect([board(s), board(berthed)]).toEqual([[act, "board", null, 1], [act, "board", null, 1]]);
    if (act === 2) s = beatBoss(s).state;
  }
});

// 23 December, a player: the page asked for the Berth's card under the fittings the Town paid, one choice drawn over the other.
it("the Berth asks for its card on the chart and beside a card reward, never while fittings are to be chosen", () => {
  const asks = (s: GameState): boolean => keysOf(s).some((k) => k.startsWith("mech:train:berth:"));
  const run = between({ fittings: ["first_class_berth"] });
  const won = winFight(inFight(run, "a1_heelers")).state;
  if (won.screen.screen !== "reward") throw new Error(`the fight pays on ${won.screen.screen}`);
  const paid = { ...won, screen: { ...won.screen, queue: won.screen.queue.filter((q) => q.choice === "card") } };
  expect([paid.screen.queue.length, asks(run), asks(paid)]).toEqual([1, true, true]);
  for (const choice of ["bossRelic", "eliteRelic", "prizeRelic"] as const)
    expect(asks({ ...won, screen: { ...won.screen, queue: [{ choice, options: [fitting("ash_pan"), fitting("spark_arrestor")] }] } }), choice).toBe(false);
});

// 23 December, a whole run of the measuring player: the cows a run brings stood in the cab and nothing told of them, so the
// page, which goes by what it is told, had them only once the turn was over.
it("the cows a run brings to a fight, and those its fittings add, are told as it opens", () => {
  for (const fittings of [[], ["salt_lick"]] as const) {
    const s = between({ fittings, train: { cows: 2 } });
    const { state, events } = take(s, keysOf(s).find((k) => k.startsWith("travel:"))!);
    const told = events.reduce((n, e) => n + (e.e === "mech" && e.by === TRAIN && e.ev === "cab" ? e.n : 0), 0);
    expect([told >= 2, told]).toEqual([true, fightTrain(state).cab]);
  }
});
