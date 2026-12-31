// The boards that Wheels lends out (deals/): each does in a fight and to a run what its one sentence says, and her own board none of it.

import { expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { gameForRun, legalActions, newRun, observe, rewardCards, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { ENCORE, HOLD_TIMES, NO_TIMES, ONE_A_TURN, PONY_TIMES, SKIN_COSTS, TEN_BETTER, godsMayShow } from "../mechanics/line/boards.ts";
import { lineRunOf } from "../mechanics/state.ts";
import { edit, endTurn, fightOf, inHand, lineIn, nextFight, plantHand, play, read } from "./helpers/fight.ts";
import { viewOf } from "./helpers/spots.ts";

const DECK = ["kickflip", "kickflip", "fifty_fifty", "ollie", "stomp"], FIGHT = fight("a1-first-boots");
const under = (id: string): Game => gameForRun(game, { tuning: `deal-${id}` });
/** The fight against one of them, with these cards played out of her hand, and the rest of them in it. */
const dealt = (g: Game, hand: readonly string[], hp = 60): GameState => edit(g, plantHand(g, fightOf(g, FIGHT, DECK, { hp }), hand), (es) => void es.enc.enemies.splice(1));
const plays = (g: Game, s: GameState, ...keys: readonly string[]): GameState => keys.reduce((x, k) => play(g, x, inHand(g, x, k)[0]!).state, s);
const foe = (g: Game, s: GameState) => read(g, s).enc.enemies[0]!;
const lands = (g: Game, s: GameState): GameState => endTurn(g, s, `land:${foe(g, s).uid}`).state;
const weak = (g: Game, s: GameState): GameState => edit(g, s, (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)));
const ends = (g: Game, s: GameState): string[] => legalActions(g, s).map((l) => (l.key as string).split(":")).flatMap(([a, b]) => (a === "endTurn" ? [b!] : []));
/** What the page says of a card of her hand. */
const said = (g: Game, s: GameState, name: string): string => JSON.stringify((observe(g, s).screen as unknown as { hand: readonly { name: string }[] }).hand.find((c) => c.name === name));
const points = (g: Game, s: GameState): readonly number[] => [lineIn(g, s).trickPoints, lineIn(g, s).plainPoints];
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string).sort();

it("Hold It: nothing is landed before a ride, and a ride makes the line three times what it was", () => {
  const g = under("hold-it"), s = plays(g, dealt(g, ["kickflip", "ollie"]), "kickflip", "ollie"), rode = endTurn(g, s).state;
  expect([ends(g, s), ends(g, rode)]).toEqual([["ride"], expect.arrayContaining(["ride", "land"])]);
  expect(points(g, rode)).toEqual(points(g, s).map((n) => n * HOLD_TIMES));
  // On a turn she may not ride she lands at once.
  expect(ends(g, edit(g, s, (es) => void (lineIn(g, es.state).whistled = true)))).toEqual(["land"]);
});

it("No.: each trick counts double, and the kind she did most in the last fight counts for nothing in the next", () => {
  const g = under("no"), keys = ["kickflip", "ollie", "fifty_fifty"], own = plays(game, dealt(game, keys), ...keys), s = plays(g, dealt(g, keys), ...keys);
  expect(points(g, s)).toEqual([points(game, own)[0]! * NO_TIMES, points(game, own)[1]]);
  const next = plantHand(g, nextFight(g, lands(g, weak(g, s)), FIGHT), ["fifty_fifty", "kickflip"]), refused = plays(g, next, "fifty_fifty");
  expect([points(g, refused), lineIn(g, refused).bar.grind, lineIn(g, plays(g, refused, "kickflip")).bar.flip]).toEqual([[0, 0], 0, 1]);
});

it("Back for More: everybody gets up once, and each landing is double the one before", () => {
  const g = under("encore"), s = plays(g, dealt(g, ["kickflip"]), "kickflip"), up = lands(g, weak(g, s)), again = plays(g, plantHand(g, up, ["kickflip"]), "kickflip");
  expect([foe(g, up).uid === foe(g, s).uid, foe(g, up).hp]).toEqual([true, Math.ceil(foe(g, s).maxHp * ENCORE.up.first)]);
  expect(viewOf(again, g).lands[0]!.landing.deals).toBe(viewOf(s, g).lands[0]!.landing.deals * ENCORE.times);
  expect(lands(g, weak(g, again)).run.lastEncounter?.result).toBe("victory");
});

it("All the Skin You've Got: a trick costs health, never the last of it, and nothing in the game gives any back", () => {
  const g = under("all-the-skin"), s = plays(g, dealt(g, ["kickflip", "kickflip", "ollie"], SKIN_COSTS * 2), "kickflip");
  expect([s.run.hp, plays(g, s, "ollie").run.hp, legalActions(g, s).filter((l) => l.action.t === "play").length]).toEqual([SKIN_COSTS, SKIN_COSTS, 1]);
  const { economy, acts, cards, relics, notOffered } = g.content, out = new Set<string>(notOffered ?? []);
  expect([economy.restHeal, economy.bossHealMissing.hard, ...acts.map((a) => a.healsIn?.hard ?? 0)].filter((n) => n !== 0)).toEqual([]);
  expect([...Object.values(cards), ...Object.values(relics)].filter((x) => !out.has(x.id) && /\bheals?\b|most health|get \d+ health/i.test(JSON.stringify(x))).map((x) => x.id)).toEqual([]);
  expect(godsMayShow(g, "regrowth")).toBe(false);
});

it("One-Trick Pony: the turn's one trick is done three times, and no other that turn", () => {
  const g = under("one-trick-pony"), keys = ["fifty_fifty", "kickflip", "ollie"], own = plays(game, dealt(game, keys), "fifty_fifty"), s = plays(g, dealt(g, keys), "fifty_fifty");
  expect([points(g, s)[0], lineIn(g, s).bar.grind]).toEqual([points(game, own)[0]! * PONY_TIMES, lineIn(game, own).bar.grind * PONY_TIMES]);
  const next = plantHand(g, endTurn(g, s).state, ["kickflip"]);
  expect([s, plays(g, s, "ollie"), next].map((x) => said(g, x, "Kickflip").includes(ONE_A_TURN))).toEqual([true, true, false]);
});

it("Everything Must Go: sixty cards, no two alike, and of three of her own after a fight she keeps the one she takes", () => {
  const g = under("everything-must-go"), start = (n: number): GameState => newRun(game, { seed: seed(n), difficulty: "hard", tuning: "deal-everything-must-go" });
  const one = deckOf(start(1));
  expect([new Set(one).size, deckOf(start(2)).join() === one.join()]).toEqual([61, false]);
  const first = Array.from({ length: 40 }, (_, n) => start(n + 1)).find((x) => deckOf(x).includes("kickflip"))!;
  let s = plays(g, plantHand(g, edit(g, first, (es) => void es.enc.enemies.splice(1)), ["kickflip"]), "kickflip");
  s = lands(g, weak(g, s));
  const by = (is: string): GameState => { const l = legalActions(g, s).find((x) => x.action.t === is) ?? legalActions(g, s)[0]!, r = step(g, s, l.action); if (!r.ok) throw new Error(`${l.key} was refused`); return r.state; };
  while (s.screen.screen === "reward" && s.screen.queue[0]?.choice !== "card") s = by("");
  const was = deckOf(s), after = deckOf(by("takeCard"));
  expect([legalActions(g, s).filter((l) => l.action.t === "takeCard").length, legalActions(g, s).some((l) => l.action.t === "skipCard"), was.length - after.length]).toEqual([3, false, 2]);
});

// Regression: an Ollie never grew under it, and nothing said so.
it("The Same Ten: a card of turn 1's line is worth more for good, an Ollie as much as a trick, and no card is ever offered", () => {
  const g = under("the-same-ten"), s = plays(g, dealt(g, ["kickflip", "ollie"]), "kickflip", "ollie"), uids = lineIn(g, s).cards.map((c) => c.uid);
  expect(lineRunOf(lands(g, weak(g, s)).run)?.notches).toEqual(Object.fromEntries(uids.map((u) => [u, TEN_BETTER])));
  expect([rewardCards(g), g.content.economy.fence.removal]).toEqual([[], "none"]);
});
