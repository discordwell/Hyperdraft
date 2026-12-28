// The test players play what a person plays (KEPT.md, bug 54): every figure of the game is measured with them, and one that plays badly
// has the game turned for nobody. gate.test.ts and last-fights.test.ts have the last boss of it. What a find changes for them: ruling 70.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import type { GameState, MapView } from "../../../packages/core/src/index.ts";
import { enemyDef, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { boardInput, dot, loadTable, makeBot, parseFlags, publicModel, routeFeatures } from "../../../packages/sim/src/index.ts";
import { fittedPolicy } from "../../../harness/jobs/common.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { game } from "../content/index.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { act } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { foeFight, plain, thingId } from "./helpers/foe-fight.ts";

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

type Turn = { /** Each card it plays, and whom it is aimed at. */ readonly played: readonly { readonly card: string; readonly at: number | null }[]; /** How many it leaves in the hand. */ readonly left: number; readonly holds: boolean };
/** The strongest player's turn from here. */
function turnOf(state: GameState): Turn {
  const policy = fittedPolicy(readManifest("beast")), flags = ("flag" in policy ? policy.flag : ["--policy", "prior"]).map((f) => (f.includes("/") ? here(`../../../${f}`) : f));
  const bot = makeBot(game, parseFlags(["--game", "beast", "--bot", "t2", ...flags]).spec), played: Turn["played"][number][] = [];
  let left = 0, holds = false;
  bot.reset();
  for (let s = state, key = ""; s.screen.screen === "encounter" && !key.startsWith("endTurn"); s = act(s, key, game).state) {
    key = bot.decide(observe(game, s), publicModel(game, s)).key;
    [left, holds] = [s.screen.enc.piles.hand.length, key === "endTurn:hold"];
    const play = /^play:(\d+)(?::e(\d+))?/.exec(key);
    if (play !== null) played.push({ card: s.run.deck[Number(play[1]) as keyof typeof s.run.deck]!.card.slice("beast_".length), at: play[2] === undefined ? null : Number(play[2]) });
  }
  return { played, left, holds };
}

// 2026-12-17: at 8 health it ran the rats in first, the draw's noise panicked them, and the held door cost 2 more. Any card that draws is that draw.
it("a loud card that draws is played before the last thing is run in", () => {
  const { state } = JSON.parse(readFileSync(here("./fixtures/a2-draw-first.json"), "utf8")) as { readonly state: GameState };
  const played = turnOf(state).played.map((p) => p.card);
  const draw = played.findIndex((k) => k === "jump_scare" || k === "house"), last = played.indexOf("last_one");
  expect([draw >= 0, last < 0 || draw < last]).toEqual([true, true]);
});

// 2026-12-22: a Hard room was charged its health twice, and a healthy player walked round nearly every one, his trophies with it.
it("goes into a Hard room when healthy, and round it when nearly dead", () => {
  const table = loadTable(here("../players/run-policy.json")), stop = (id: string, kind: string, row: number, col = 0) => ({ id, kind, row, col, says: "" });
  const map = {
    stops: [stop("1a", "fight", 0), stop("2a", "hard", 1), stop("2b", "fight", 1, 1), stop("3a", "rest", 2), stop("4a", "last", 3)],
    paths: [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3a"], ["3a", "4a"]],
    kinds: { fight: "Fight", hard: "Hard fight", rest: "Rest", last: "Boss" }, at: "1a", next: ["2a", "2b"], rows: 3, hidden: 0,
  } as MapView;
  const board = { ...boardInput(observe(game, newRun(game, { seed: seed(3), difficulty: "hard" }))), map, act: 1 as const };
  const ahead = (hp: number): number => ((at) => at("2a") - at("2b"))((to: string) => dot(table.weights, routeFeatures(game, { ...board, hp }, map, to, table)));
  expect([ahead(70) > 0, ahead(12) < 0]).toEqual([true, true]);
});

// 2026-12-28, as asked: a find nobody is told the use of has to change what the strongest player does, or its count says nothing.
const less = (key: string, by: number): ThingPut => ({ key, fright: enemyDef(game.content, thingId(key)).hp - by }), pushOf = (key: string): number => thingDataOf(game, thingId(key))!.push;
const FINDS: readonly (readonly [does: string, find: TrophyKey, row: readonly ThingPut[], hand: readonly Entry[], opts: FoeFightOpts, (t: Turn, f: FoeFight) => boolean])[] = [
  ["keeps back a card it has no bars for", "sticky_fingers", [less("moth", 1), "third_chair"], ["jump_scare"], {}, (t) => t.left > 0],
  ["plays its last card, though the cage would burst, for the two that come", "top_hat", ["eyes", { key: "moth", in: true }], ["hello"], { bars: pushOf("moth"), pile: Array.from({ length: 10 }, () => "put_up_bars" as const) }, (t) => t.played[0]?.card === "hello"],
  ["breaks the one that needs little, and not the big one", "newton", [less("moth", 2), "eyes"], ["surprise"], { bars: pushOf("moth") }, (t, f) => t.played[0]?.at === f.things[0]],
  ["holds a door it would have let burst", "baby_monitor", [{ key: "eyes", in: true, panic: 6 }, "monitor", "guard", "guard"], ["surprise"], {}, (t) => t.holds],
  ["leaves a card for its Block", "oven_mitts", ["eyes"], ["surprise", "hello", "slam"], {}, (t) => t.left > 0],
];
it.each(FINDS)("%s with %s, and not without", (_does, find, row, hand, opts, does) => {
  const [without, held] = [[], [find]].map((trophies) => { const f = foeFight(row, hand, { room: "eyes", ...opts, trophies }); return does(turnOf(plain(f.s)), f); });
  expect([without, held]).toEqual([false, true]);
});
