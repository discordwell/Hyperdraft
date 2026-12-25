// One case worked out by hand from the numbered rules (bible part 1, section 7) and played through the real `step`: three
// lines through The Wine Cellar, with a plain cellar of this file's own so that the sums hold whatever the game's does.

import { expect, it } from "vitest";
import type { CaseDef, CaseId, EnemyDef, EnemyId, Game, GameState } from "@yard/core";
import { cardUid, scryShown } from "@yard/core";
import { wave } from "../../src/dsl.ts";
import { act, caseShape, enc, end, noir as atOnce, play, see as seeOf, start } from "./helpers.ts";

/** Its rats alone, biting for 2, with three more of them on turn 5. */
const noir: Game = (() => {
  const rat = atOnce.content.enemies["sewer_rat" as EnemyId]!;
  const [bite] = rat.pattern.actions;
  const pattern = { ...rat.pattern, actions: [{ ...bite, effect: [{ op: "attack", amount: 2, times: 1 }] }] } as EnemyDef["pattern"];
  const { mech: _candle, ...room } = atOnce.content.cases["wine_cellar" as CaseId]!;
  const rats = room.enemies.filter((e) => "enemy" in e && e.enemy === rat.id) as unknown as Parameters<typeof wave>[0];
  const cellar: CaseDef = { ...room, enemies: rats, waves: [wave(rats, 5)] };
  return { ...atOnce, content: { ...atOnce.content, cases: { ...atOnce.content.cases, [cellar.id]: cellar }, enemies: { ...atOnce.content.enemies, [rat.id]: { ...rat, pattern } } } };
})();

const [JabA, DuckA, RoughUp, Snoop, Shot, DuckB, CaseFile, JabB, Gumshoe, SweetTalk] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const DECK = ["jab", "duck", "rough_up", "snoop", "shot_of_rye", "duck", "case_file", "jab", "gumshoe", "sweet_talk"];
const cellar = (): GameState =>
  start(noir, {
    case: "wine_cellar",
    deck: DECK,
    shuffles: [[Snoop, DuckA, DuckB, JabA, RoughUp, Shot, CaseFile, Gumshoe, SweetTalk, JabB].map((n) => n - 1)],
    picks: [{ actor: "scene", turn: 1, action: "one_rat" }, { actor: "scene", turn: 2, action: "two_rats" }, { actor: "scene", turn: 3, action: "one_rat" }],
  });
const all = (s: GameState, ...cards: (readonly [number, number?])[]): GameState => cards.reduce((x, [card, at]) => play(noir, x, card, at ?? null), s);
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const rats = (s: GameState) => enc(s).enemies.map((e) => e.uid as number);
const see = (s: GameState) => seeOf(s, noir);

it("three turns, two blows and one drink kept back: the case is closed on turn 3, before the rats act", () => {
  let s = cellar();
  expect([hand(s), see(s).incoming.total, see(s).scene.intent?.text]).toEqual([[JabA, DuckA, RoughUp, Snoop, Shot], 6, "1 Sewer Rat arrives"]);
  s = end(noir, all(s, [JabA, 1], [RoughUp, 2]), [Snoop, Shot]);
  // Lips fills the first step and the lens moves on; the third rat bites and a fourth comes. A drink you spend is not drunk (rule 10).
  expect([caseShape(s), s.run.hp, rats(s), enc(s).player.drunk]).toEqual([["done", "1/3", "0/2", "0/1"], 68, [3, 4], 0]);
  s = all(s, [JabB, 3], [DuckB], [SweetTalk, 4]);
  // The fourth rat is the last: the screen says who comes if it falls (rule 180). Shaken it bites for 1, into the Block.
  expect([see(s).incoming.total, see(s).ifCleared?.text]).toEqual([1, "3 Sewer Rats come in"]);
  s = end(noir, s, [CaseFile, Gumshoe]);
  // The two lenses fill the bottle, the book is lost (rule 28), and the key moves on to the door (rule 33).
  expect([caseShape(s), s.run.hp, rats(s), enc(s).player.block]).toEqual([["done", "done", "1/2", "0/1"], 68, [4, 5, 6], 0]);
  // The draw pile was empty: all ten are shuffled, and the Ducks pair, and Jab A with Rough Up.
  expect([hand(s), enc(s).piles.hand.filter((h) => h.paired).length]).toEqual([[Snoop, DuckA, DuckB, JabA, RoughUp], 4]);
  s = end(noir, s, [JabA, DuckA]);
  expect([s.screen.screen, s.run.lastEncounter]).toEqual(["reward", { case: "wine_cellar", result: "victory", way: "cracked", turns: 3 }]);
});

// Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat
// has only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
it("with Calm her open a lens is lost, one card or two; two that put nothing on the case earn the Floor's wild (rule 29)", () => {
  const fought = all(cellar(), [Shot], [JabA, 1], [RoughUp, 2]);
  const [one, two] = [end(noir, all(fought, [DuckA]), [Snoop]), end(noir, fought, [DuckA, Snoop])];
  expect([one, two].map((s) => [caseShape(s)[0], enc(s).progress.held, s.run.hp])).toEqual([["0/1", { symbols: [], wilds: 0 }, 70], ["done", { symbols: [], wilds: 0 }, 68]]);
});

it("digging: a scry of three, two thrown away, the third drawn and what it draws; with the bottle open the key is lost", () => {
  let s = all(cellar(), [Snoop]);
  expect(scryShown(enc(s))).toEqual([DuckB, CaseFile, JabB]);
  s = all(act(noir, s, { t: "scryPlace", window: [cardUid(CaseFile)] }).state, [CaseFile]);
  expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Shot, Gumshoe, SweetTalk]);
  s = end(noir, all(s, [Shot], [JabA, 1], [DuckA]), [SweetTalk, Gumshoe]);
  expect([caseShape(s), enc(s).progress.held, s.run.hp]).toEqual([["done", "1/3", "0/2", "0/1"], { symbols: [], wilds: 0 }, 70]);
});
