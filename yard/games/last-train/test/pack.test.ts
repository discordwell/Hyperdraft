// The pack in the text game: a whole run as a person types it, and two things the road offers.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FITTING_KEYS, fitting } from "../content/keys.ts";

const DEV = seedsOf("dev", 4);
const hard = (n: number): GameState => newRun(game, { seed: seed(n), difficulty: "hard" });

// A run that can't be typed to its end can't be finished in the text game, whatever the page does.
it("a whole run on Hard is played in the text game to its end: every screen says something, and every action listed is taken as typed", () => {
  let s = hard(DEV[0]!);
  const r = rand(DEV[0]!);
  // The greedy player's play in a fight, typed as its key (typed at random, the first fight is lost); elsewhere one of the list, by its number.
  const player = makeBot(game, { bot: "greedy" });
  player.reset();
  const screens: string[] = [];
  while (s.screen.screen !== "over") {
    if (s.screen.screen === "encounter" && s.screen.enc.turn > 100) throw new Error(`${s.screen.enc.key} has no end`);
    const obs = observe(game, s);
    expect(renderObservation(obs)).not.toBe("");
    if (screens.at(-1) !== s.screen.screen) screens.push(s.screen.screen);
    const named = actionNames(obs);
    const typed = s.screen.screen === "encounter" && s.screen.enc.pending === null ? player.decide(obs, publicModel(game, s)).key : String(1 + r.below(named.length));
    const parsed = parseCommand(typed, named, obs);
    if (!parsed.ok) throw new Error(`${typed}: ${parsed.error}`);
    const next = step(game, s, parsed.legal.action, { events: true });
    if (!next.ok) throw new Error(`${parsed.legal.key}: ${next.rejected.reason}`);
    narrate(next.events, obs, observe(game, next.state));
    s = next.state;
  }
  expect(["won", "lost"]).toContain(s.screen.result);
  expect(screens.filter((x) => x === "encounter").length).toBeGreaterThan(1);
  expect(screens).toEqual(expect.arrayContaining(["board", "reward", "fence", "study"]));
}, 120_000);

// 22 December, a player: after a hard fight both fittings offered would have hurt his train, and one had to be taken.
it("a hard fight's fittings can be left", () => {
  const s = hard(3);
  const page: GameState = { ...s, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: FITTING_KEYS.slice(0, 2).map(fitting) }], later: [], followUps: [], bossClosed: false } };
  const left = step(game, page, { t: "leaveRelic" });
  expect(left.ok && left.state.run.relics).toEqual(s.run.relics);
});

// 22 December, a player: his first two shops sold ten cards, none of which hits.
it("every shop sells a card that hits", () => {
  for (const n of DEV)
    for (const act of [1, 2, 3])
      for (let fenceVisits = 0; fenceVisits < 6; fenceVisits++) {
        const stock = rollFenceStock(game, { ...hard(n).run, act, fenceVisits } as GameState["run"]);
        expect(stock.cards.some((c) => game.content.cards[c.offer.card]?.type === "attack"), `seed ${n}, act ${act}, shop ${fenceVisits + 1}`).toBe(true);
      }
});
