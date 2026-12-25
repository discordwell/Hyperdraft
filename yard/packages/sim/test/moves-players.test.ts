// Every player on a map game whose module has ways of playing a card and acts of its own (ways-game.ts).

import { expect, it } from "vitest";
import type { ActionKey, Mechanic } from "@yard/core";
import { actionKey } from "@yard/core";
import type { Bot, BotSpec } from "../src/index.ts";
import { RUN_DEFAULTS, makeBot, newStats, parseFlags, playMeasuredRun, simIn, splitFlags, triedLines, turnMoves } from "../src/index.ts";
import { CALL, GUARD, SWING, TWO, smithy, smithyGame, smithyTurn } from "./ways-game.ts";

const game = smithyGame();
const SMALL = "--beam 2 --max-nodes 4 --max-steps 300";

// 22 December 2026: the players on a game whose module lists moves. A run ends, whoever plays it, and is not cut off.
it.each(["--bot random", "--bot first", "--bot greedy", `--bot t2 ${SMALL}`, `--bot t2 ${SMALL} --boss-c3 2,1,1`, `--bot p4 ${SMALL} --la-samples 1 --la-horizon 0 --la-boss 0`, "--bot greedy --habits full"])("%s ends its run, the module's acts among its moves", { timeout: 60_000 }, (flags) => {
  let acts = 0;
  const { spec }: { readonly spec: BotSpec } = parseFlags(splitFlags(flags));
  const row = playMeasuredRun(game, 1, makeBot(game, spec), newStats(), { ...RUN_DEFAULTS, tier0: "on", onStep: ({ before, action }) => void (before.screen.screen === "encounter" && action.t === "mech" && acts++) });
  expect(["won", "lost"]).toContain(row.result);
  expect(acts).toBeGreaterThan(0);
});

// 24 December 2026, Last Train: where only some of a module's acts count as plays the others were left out of the search,
// and no player ever moved a carriage. 22 December 2026, the first game: an act that is a play was listed twice.
it("an act is searched once, whether it counts as a play or not", () => {
  const { plays: _, ...plain } = smithy();
  const acts = { ...plain.acts!, menu: () => ["bellows"], problem: () => null, play: { is: (p: string) => p === "stoke", menu: () => ["stoke"] } };
  const some = { ...game, rules: { ...game.rules, mechanics: { defining: { ...plain, acts } as unknown as Mechanic } } };
  const listed = turnMoves(simIn(some, smithyTurn(some, [SWING, CALL, GUARD]))).map(actionKey);
  expect(listed.filter((k) => k.startsWith("mech:"))).toEqual(["mech:smithy:stoke", "mech:smithy:bellows"]);
});

// 22 December 2026: a play turned on another foe was made in the card's first way, so a fight that only a later way wins
// had no winning line and could be told as one nobody can win.
it("a line tried on another foe plays each card in the way it was played", () => {
  const two = smithyTurn(game, [SWING, SWING], { at: TWO, edit: (s, k) => {
    k.heat = 2;
    if (s.screen.screen === "encounter") [s.screen.enc.enemies[0]!.hp, s.screen.enc.enemies[1]!.hp] = [40, 19];
  } });
  const script = ["play:1:e1>hot", "mech:smithy:stoke", "play:2:e1>hot"];
  let next = 0;
  const stubborn: Bot = { name: "stubborn", reset: () => void (next = 0), decide: (obs) => ({ key: (script[next++] ?? obs.legal.find((l) => l.action.t === "endTurn")!.key) as ActionKey, steps: 0, search: null }) };
  expect(triedLines(game, two, stubborn, 1)?.play.end).toBe("won");
});
