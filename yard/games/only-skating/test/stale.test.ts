// No turn goes on for ever, whoever plays it and whatever she holds: the very same card again in one line is worth less each time and then
// nothing, in all it does (mechanics/line/stale.ts), and what is never worth less costs more each time.

import { expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, gameForRun, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { LoopFinder } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, fight } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { standing } from "./helpers/spots.ts";

const LIMIT = game.content.economy.playsPerTurn.limit;
/** A fight whose foes no line fells, with this deck; "relic x" is a part of hers. */
const at = (deck: readonly string[], g: Game = game): GameState => {
  const cards = deck.filter((k) => !k.startsWith("relic ")), parts = deck.filter((k) => k.startsWith("relic ")).map((k) => k.slice(6));
  return edit(g, fightOf(g, fight("a1-new-boots"), cards.map((k) => k.replace("+", "")), { fixed: cards.flatMap((k, i) => (k.endsWith("+") ? [i] : [])), parts }), (es) =>
    es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 1e6, maxHp: 1e6 })));
};
/** The state with these cards in her hand at no cost and the rest of the deck in the draw pile. */
const holding = (g: Game, s: GameState, hand: readonly CardUid[]): GameState => edit(g, s, (es) => {
  const styles = es.enc.piles.habits, rest = Object.values(es.run.deck).map((c) => c.uid).filter((u) => !hand.includes(u) && !styles.includes(u));
  Object.assign(es.enc.piles, { hand: hand.map((uid) => ({ uid, paired: false, free: true })), window: [], unseen: rest, discard: [], exhausted: [] });
});
const uidOf = (s: GameState, k: string): CardUid => Object.values(s.run.deck).find((c) => c.card === cardId(k))!.uid;

/** How many cards the turn is of somebody who plays, with all of a small deck in hand, what leaves her the most cards and energy. */
function goesOn(deck: readonly string[]): number {
  let s = at(deck);
  s = edit(game, s, (es) => { const p = es.enc.piles; for (const uid of [...p.window.splice(0), ...p.unseen.splice(0)]) p.hand.push({ uid, paired: false }); });
  const left = (x: GameState): number => read(game, x).enc.piles.hand.length + 2 * read(game, x).enc.player.energy;
  for (let plays = 0; ; plays++) {
    const next = legalActions(game, s).filter((l) => l.action.t === "play").flatMap((l) => { const r = step(game, s, l.action, { events: false }); return r.ok && r.state.screen.screen === "encounter" ? [r.state] : []; });
    if (next.length === 0) return plays;
    s = next.reduce((a, b) => (left(b) > left(a) ? b : a));
  }
}

// Regressions: two Mixtapes in a deck of eight (2026-12-22); what the search for loops named, and Primo beside a Powerslide with nothing left in
// it, which still emptied the bar (2026-12-23); cards at no cost that draw each other, played on to the game's own limit (2026-12-24).
const FEW = ["ollie", "five_o", "nose_grab"];
it.each([
  ["mixtape", "mixtape"], ["drop_in", "drop_in+"], ["scout", "scout"], ["scout", "scout", "mixtape"], ["not_a_scratch", "not_a_scratch+"], ["not_a_scratch+", "mixtape"], ["say_yes+", "scout"],
  ["pop_shove_it+", "frontside_180+", "one_foot+", "scout", "mixtape"], ["quick_feet", "ollie_180+", "ollie_180+", "darkslide+"], ["quick_feet", "where_am_i", "japan+", "japan+"],
  ["push+", "where_am_i+", "where_am_i+"], ["duck+", "duck+"], ["relic twin_tail", "fingerflip", "fingerflip", "pop_shove_it+", "one_foot+", "scout"],
  ["relic twin_tail", "double_take+", "double_take+", "darkslide+"], ["relic twin_tail", "fingerflip", "fingerflip", "ollie_flip+"], ["relic twin_tail", "ghost_ride+", "where_am_i+", "scout"],
  ["relic twin_tail", "fingerflip", "ollie_flip+", "stomp+"], ["relic twin_tail", "triple_flip", "double_take+", "double_take+"], ["primo+", "powerslide", "scout", "scout+"],
  ["hair_trigger", "relic twin_tail", "relic cleaver", "relic stamp_of_approval", ...Array.from({ length: 6 }, () => "pop_shove_it+")],
].map((deck) => [deck.join(" "), deck] as const))("a turn ends by itself: %s", (_, deck) => {
  expect(goesOn([...deck, ...FEW])).toBeLessThan(LIMIT);
  expect(new LoopFinder(game).endless(deck)).toBeNull();
});

// Regressions (2026-12-23): Primo is never worth less, and its price is what ends its line. With Bail Money behind her it cost nothing for the
// rest of the turn, or bought itself back with all the coin she had; under Hair Trigger its price began again with every landing.
it.each([[["primo"], []], [["primo"], ["relic bail_money"]], [["primo", "hair_trigger"], []]] as const)("Primo costs more each time round and comes to an end: %j %j", (deck, parts) => {
  let s = edit(game, at([...deck, ...parts]), (es) => (void Object.assign(es.run, { hp: 70, gold: 9000 }), void es.enc.piles.habits.push(...deck.slice(1).map((k) => uidOf(es.state, k)))));
  const lost: number[] = [];
  for (; s.screen.screen === "encounter" && s.run.hp > 0 && lost.length < 30; ) {
    const was = holding(game, s, [uidOf(s, "primo")]);
    s = play(game, was, uidOf(s, "primo")).state;
    lost.push(was.run.hp - s.run.hp);
  }
  expect(lost.length).toBeLessThan(30);
  expect(lost.slice(0, 5)).toEqual([0, 1, 2, 3, 4]);
});

/** All that a turn could be gone on with, or be worth more by. */
const has = (g: Game, s: GameState): Readonly<Record<string, number>> => {
  const { bar, mult, grip, windUps, trickPoints, plainPoints, next } = lineIn(g, s), { player, enemies, piles } = read(g, s).enc;
  return { ...bar, mult, grip, windUps, points: trickPoints + plainPoints, cards: piles.hand.length, energy: player.energy, block: player.block, cardsNext: next.draw + next.back.length, energyNext: next.energy, health: s.run.hp, coin: s.run.gold, dealt: -enemies.reduce((n, e) => n + e.hp, 0) };
};
/** Whoever has a trick happen again: nobody, a part, a board, a Style. */
const AGAIN: Readonly<Record<string, { readonly deal?: string; readonly deck: readonly string[] }>> = { "played by itself": { deck: [] }, "with Twin Tail": { deck: ["relic twin_tail"] }, "on One-Trick Pony": { deal: "one-trick-pony", deck: [] }, "under Déjà Vu": { deck: ["deja_vu"] } };

// Regressions (2026-12-23, 2026-12-24): what happens again was the last trick in the line, so a Double Take with nothing left in it laid a whole
// Darkslide a play, for ever; a card that counted for nothing drew cards and gave energy; a stale Handrail said "gain 2.5 Block".
it.each(Object.keys(AGAIN))("a card adds nothing once it counts for nothing, whichever it is, %s", { timeout: 60_000 }, (who) => {
  const { deal, deck } = AGAIN[who]!, g = deal === undefined ? game : gameForRun(game, { tuning: `deal-${deal}` });
  for (const k of CARD_KEYS.filter((x) => x !== "primo" && x !== "darkslide" && POOL[x].style !== true)) for (const fixed of who === "played by itself" ? ["", "+"] : ["+"]) {
    let s = at([`${k}${fixed}`, "darkslide", ...Array.from({ length: 12 }, () => "ollie"), ...deck], g);
    const uid = uidOf(s, k), spare = Object.values(s.run.deck).filter((c) => c.card === cardId("ollie"))[0]!.uid;
    if (deck.includes("deja_vu")) s = edit(g, s, (es) => void es.enc.piles.habits.push(uidOf(es.state, "deja_vu")));
    // A Darkslide is the trick before it; then the card, with all it could ask for, as the first trick of a turn each time.
    s = play(g, holding(g, s, [uidOf(s, "darkslide")]), uidOf(s, "darkslide"), null).state;
    for (let i = 0; i < 5; i++) {
      const was = edit(g, holding(g, s, [uid, spare]), (es) => {
        Object.assign(lineIn(g, es.state), { grip: 20, bar: { spin: 2, grind: 2, hands: 2, flip: 2 }, tricksThisTurn: 0 });
        Object.assign(es.run, { hp: 70, maxHp: 70, gold: 200 });
        es.enc.player.energy = 9;
      });
      const legal = legalActions(g, was).find((l) => l.action.t === "play" && l.action.card === uid);
      if (legal === undefined) break;
      const r = step(g, was, legal.action, { events: false });
      if (!r.ok || r.state.screen.screen !== "encounter") break;
      s = r.state;
      if (i < 3) continue;
      const [before, now] = [has(g, was), has(g, s)], page = observe(g, was).screen;
      expect(Object.keys(now).filter((x) => now[x]! > before[x]!), `${k}${fixed}, time ${i + 1}`).toEqual([]);
      expect(page.view === "encounter" && page.hand[0]!.text, k).not.toMatch(/\d\.\d+ (?:Block|cards?|energy|health|coin)/);
    }
  }
});

it("goes by the very same card and the same line: another of its name is whole, and so is it with the next line, but not after a ride", () => {
  let s = at(["kickflip", "kickflip"]);
  const [a, b] = Object.values(s.run.deck).map((c) => c.uid) as [CardUid, CardUid];
  const adds = (x: GameState, uid: CardUid): readonly [number, GameState] => { const after = play(game, holding(game, x, [uid]), uid).state; return [lineIn(game, after).trickPoints - lineIn(game, x).trickPoints, after]; };
  const [whole, once] = adds(s, a), [again, twice] = adds(once, a);
  s = endTurn(game, once, "ride").state;
  expect([again < whole, adds(twice, b)[0], adds(s, a)[0]]).toEqual([true, whole, again]);
  expect(adds(endTurn(game, once, `land:${standing(once)[0]!.uid}`).state, a)[0]).toBe(whole);
});
