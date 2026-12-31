// What holds on every turn of every fight: the engine's own rules on each step, an end she may take, and an answer to whatever is asked.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardId, legalActions, observe } from "../../../packages/core/src/index.ts";
import { greedyPolicy, playEncounter, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CARD_KEYS, FIGHTS, PART_KEYS, STARTER, fight } from "../content/keys.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { act, edit, endTurn, fightOf, holding, lineIn, plantHand, read } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, tricksFor, unhurt } from "./helpers/spots.ts";

const KEYS = Object.keys(FIGHTS);

// The same seed gives the same fight, a step never changes the state it was given, and looking ahead never changes the fight.
it.each([["random", randomPolicy], ["greedy", greedyPolicy]] as const)("every step of every fight holds the engine's rules: a %s player", { timeout: 60_000 }, (_, policy) => {
  for (const key of KEYS) expect([key, playEncounter(game, fightOf(game, fight(key), STARTER), rand(seedsOf("dev", 2)[1]!), { cap: 2000, deep: true, policy }).outcome]).not.toEqual([key, "capped"]);
});

const ends = (s: GameState): string[] => legalActions(game, s).filter((l) => l.action.t === "endTurn").map((l) => (l.key as string).slice(8));

// LN601, the owner: a very strong line may fell a boss on its first turn.
it("no rule forbids to win a boss's fight on its first turn", () => {
  const s = lineFor(spotFight("a1-boss"), 99_999);
  expect(ends(s).filter((e) => e.startsWith("land:")).map((e) => endTurn(game, s, e).state.screen.screen)).toContain("reward");
});

/** There is something to press, and none of it ends her turn while something is asked. */
function answers(s: GameState, where: string): void {
  if (s.screen.screen !== "encounter") return;
  const legal = legalActions(game, s);
  expect([legal.length > 0, legal.some((l) => l.action.t === "endTurn")], where).toEqual([true, read(game, s).enc.pending === null]);
}
/** The state with this card played, if it can be, and every question it asks given the first answer there is. */
function played(s: GameState, card: string, where: string): GameState {
  let l = legalActions(game, s).find((x) => x.action.t === "play" && s.run.deck[x.action.card]!.card === cardId(card)), x = s;
  for (let i = 0; i < 20 && l !== undefined; i++) {
    x = act(game, x, l.key).state;
    answers(x, where);
    l = x.screen.screen === "encounter" && read(game, x).enc.pending !== null ? legalActions(game, x)[0] : undefined;
  }
  return x;
}

// Regressions: Long Game, done again by a Ghost Ride as she rode, asked her to sort her draw pile before the foes had their turn; their hits waited
// behind the choice, and once the turn's draw had taken those cards there was nothing left to choose (2026-12-23, a whole run). The Block a gift
// gives as her turn starts raised a card in the line, and the page stopped as it worked out what riding costs (2026-12-22).
it("whatever card she plays, and has done again as she rides, and whatever part she holds, the page can show it, she can answer it, and the end of her turn ends it", { timeout: 60_000 }, () => {
  const rows: readonly (readonly [card: string, opts: FightOpts])[] = [...CARD_KEYS.flatMap((k) => [[k, {}], [k, { fixed: [0] }]] as const), ...PART_KEYS.map((p) => ["kickflip", { parts: [p] }] as const)];
  for (const [k, opts] of rows) {
    const hand = ["hang_on", k, "ghost_ride"], where = `${k} ${JSON.stringify(opts)}`;
    const from = plantHand(game, unhurt(fightOf(game, fight("a1-new-boots"), [k, "ghost_ride", "hang_on", ...STARTER], { ...opts, gold: 200, debt: holding(["callus"], 0) })), hand);
    const s = hand.reduce((x, c) => (x.screen.screen === "encounter" ? played(x, c, where) : x), edit(game, from, (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000, maxHp: 9000, justIn: false }))));
    if (s.screen.screen !== "encounter") continue;
    for (const end of new Set([ends(s)[0]!, ends(s).at(-1)!])) {
      const after = endTurn(game, s, end).state;
      answers(after, `${where}, ${end}`);
      if (end === "ride") observe(game, after);
      if (after.screen.screen !== "encounter") continue;
      const { turn, pending } = read(game, after).enc;
      expect([turn > read(game, s).enc.turn || lineIn(game, s).landings < lineIn(game, after).landings, pending], `${where}, ${end}`).toEqual([true, null]);
    }
  }
});

// Regressions: a foe fell to the landing that answered his hit, and the rest of his move stopped the game (2026-12-22, an earlier build's saves
// played on); The Great No hit her for laying it while he forbade hand tricks, it landed at once, and the price of a trick was asked of an empty line
// (2026-12-25, found by this test).
it("Kick Out answers whoever hits her, in every fight, and the turn goes on without those it fells", () => {
  let fell = 0;
  for (const [key, turn] of KEYS.flatMap((k) => [[k, 1], [k, 2]] as const)) {
    const first = unhurt(spotFight(key, {}, ["kick_out", ...STARTER])), there = turn === 1 ? first : endTurn(game, first, "ride").state;
    const at = played(plantHand(game, there, ["kick_out"]), "kick_out", key);
    if (lineIn(game, at).cards.length === 0 || !ends(at).includes("ride")) continue;
    const s = edit(game, at, (es) => es.enc.enemies.forEach((e, i, all) => void Object.assign(e, { hp: i === all.length - 1 ? 900 : 1, block: 0, justIn: false })));
    const was = read(game, s).enc.enemies.map((e) => e.uid), after = endTurn(game, s, "ride").state;
    answers(after, key);
    if (after.screen.screen === "encounter" && read(game, after).enc.enemies.filter((e) => was.includes(e.uid)).length < was.length) fell++;
  }
  expect(fell).toBeGreaterThan(5);
});

// The same bug, 2026-12-22, with a line that is worth enough to fell him: he hits her, falls to her landing, and marked her all the same.
it("whoever falls to the landing that answers his hit does nothing more of his move", () => {
  const s = ["kickflip", "kick_out"].reduce((x, c) => played(x, c, c), plantHand(game, unhurt(spotFight("a2-gravy", {}, ["kickflip", "kick_out", ...STARTER])), ["kickflip", "kick_out"]));
  const after = (hp: number) => {
    const on = endTurn(game, edit(game, s, (es) => {
      const him = es.enc.enemies.find((e) => e.enemy === "bought")!, other = es.enc.enemies.find((e) => e !== him)!;
      es.enc.enemies = [Object.assign(him, { hp, block: 0, justIn: false }), Object.assign(other, { hp: 900 })];
    }), "ride").state;
    return [read(game, on).enc.enemies.some((e) => e.enemy === "bought"), lineIn(game, on).marked];
  };
  expect([after(900), after(1)]).toEqual([[true, true], [false, false]]);
});

it("grabbed, whistled and roped at once she may land the line she has, and with none there is an end she may take", () => {
  for (const key of KEYS) {
    const lined = tricksFor(spotFight(key), [[6, "spin"]]), foe = Number(ends(lined).find((e) => e.startsWith("land:"))!.slice(5));
    const held = (s: GameState): string[] => ends(edit(game, s, (es) => void Object.assign(lineIn(game, es.state), { whistled: true, roped: true, marked: true, sand: 99, grabbedBy: foe })));
    expect([held(lined).some((e) => e !== "ride"), held(spotFight(key))], key).toEqual([true, ["ride"]]);
  }
});

// Regression (2026-12-23, whole runs on Hard): with the Crawlers down only the pots of the Field Kitchen were left to land on, and a line that had
// grown cost 230 health there at 63.
it("a long line leaves her a way out of the turn that does not kill her, whoever is left standing", () => {
  for (const key of KEYS)
    for (const left of [0, 1, 9]) {
      const s = edit(game, lineFor(spotFight(key), 4600), (es) => {
        es.enc.enemies = es.enc.enemies.filter((_, i, all) => left > all.length || i === Math.min(left, all.length - 1));
        lineIn(game, es.state).grip = 9;
      });
      expect(ends(s).some((e) => endTurn(game, s, e).state.run.hp > 0), `${key}, ${standing(s).map((e) => e.enemy).join()}`).toBe(true);
    }
});
