import { expect, it } from "vitest";
import type { GameState, Observation, RunSetup } from "../../../packages/core/src/index.ts";
import { dealsOf, gameForRun, legalAction, newRun, observe, relicId, seed, step } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";

/** The input of every step is frozen, so a step or a page that writes on it throws. */
function freeze<T>(x: T): T {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) { Object.freeze(x); for (const v of Object.values(x)) freeze(v); }
  return x;
}
/** A simple player: Block first where the turn would cost health, else blows; on the road the first thing that can be had, and on. */
function choose({ screen, legal }: Observation): string {
  const keys = legal.map((l) => l.key);
  if (screen.view !== "encounter") return keys.find((k) => /^(take|travel|mech:wick)/.test(k)) ?? keys[0]!;
  const type = (key: string) => screen.hand.find((c) => String(c.uid) === key.split(":")[1])?.type;
  const plays = screen.pending ? [] : keys.filter((k) => k.startsWith("play:"));
  for (const want of screen.incoming.lost > 0 ? ["skill", "attack", "habit"] : ["attack", "habit", "skill"]) { const key = plays.find((k) => type(k) === want); if (key !== undefined) return key; }
  return (screen.pending ? keys[0] : keys.find((k) => k.startsWith("endTurn"))) ?? keys[0]!;
}
/** One step by its key, and whether each card that joined the deck was told of. */
function go(state: GameState, key: string): { state: GameState; untold: string[] } {
  const own = gameForRun(game, state.run), entry = legalAction(own, state, key);
  const done = entry === null ? null : step(own, state, entry.action);
  if (done === null || !done.ok) throw new Error(`${key} on ${state.screen.screen} was refused`);
  const news = Object.values(done.state.run.deck).filter((c) => state.run.deck[c.uid] === undefined && c.lifetime === "run"), told = news.length === 0 ? "" : JSON.stringify(done.events);
  return { state: done.state, untold: news.filter((c) => !told.includes(`"cardGained","card":${c.uid},`)).map((c) => c.card) };
}

const STRONG = ["anchor", "mirror", "jetty", "shellback", "ember", "sootfall", "cinders", "swoop", "nest", "twins", "still", "wall", "red", "bow", "pilot"];
const strong = { deck: STRONG.map((k) => ({ card: cardKey(k), upgraded: true })), relics: ["jar", "clock", "star", "candle", "chart"].map((r) => relicId(`moth_${r}`)), hp: 3000 };
const RUNS: [string, RunSetup][] = [
  ...(["regular", "hard"] as const).flatMap((difficulty, i): [string, RunSetup][] => [
    [`${difficulty}, from the start`, { seed: seed(1 + i), difficulty }],
    [`${difficulty}, strong enough for three acts`, { seed: seed(3 + i), difficulty, ...strong }],
  ]),
  ...dealsOf(game).map((deal, i): [string, RunSetup] => [deal.name, { seed: seed(20 + i), difficulty: "hard", tuning: deal.tuning }]),
];

// KEEP 5, 6, 35 (2026-12-25): from the first page to the last, through what a page shows and a press does alone.
it.each(RUNS)("a run comes to its end, the same each time, and goes on the same once written down: %s", (_, setup) => {
  let state = freeze(newRun(game, setup));
  const keys: string[] = [], untold: string[] = [];
  while (state.screen.screen !== "over" && keys.length < 5000) {
    const key = choose(observe(gameForRun(game, state.run), state)), next = go(state, key);
    keys.push(key);
    untold.push(...next.untold);
    state = freeze(next.state);
  }
  expect(state.screen.screen, `after ${keys.length} steps, act ${state.run.act}`).toBe("over");
  expect(untold, "cards that joined the deck, and no event told of them").toEqual([]);
  let again = newRun(game, setup);
  for (const [i, key] of keys.entries()) again = go(i % 40 === 20 ? (JSON.parse(JSON.stringify(again)) as GameState) : again, key).state;
  expect(JSON.stringify(again)).toBe(JSON.stringify(state));
});
