// No fight can be sat out.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { FIGHT_KEYS, card, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { fightStart } from "../players/record.ts";
import { waitOut } from "../players/waiting.ts";
import { take } from "./helpers/chart-walk.ts";

const ten = (at: FightKey, k: CardKey, x: { readonly hp: number; readonly flatcars: number }): GameState =>
  fightStart(game, { caseId: fight(at), deck: Array.from({ length: 10 }, () => ({ card: card(k), tier: 0 })), maxHp: x.hp, ...x, seed: 1, difficulty: "regular" });
const ended = (s: GameState, lays = ""): GameState => take(s, `endTurn:${lays}`).state;

// Block carriages gave more Block each turn than the Brand Inspector or the Company Town hit for: a player who never
// attacked stood at full health for a hundred turns.
it.each(FIGHT_KEYS)("%s: a train of Block carriages that never attacks is beaten by turn 30", (key) => {
  const turns = waitOut(key, { seed: 1, turns: 31, difficulty: "hard" });
  expect(turns.at(-1)!.hp).toBe(0);
  expect(turns.length).toBeLessThanOrEqual(30);
});

// The one turn of the pack in which nobody hits and nobody grew: held by Déjà Moo it was a fight with no end.
it("the Night Riders kept at their Lullaby by Déjà Moo grow with every one: let go after twenty, the two of them end the fight in a turn", () => {
  let s = ended(ten("a3_herd", "deja_moo", { hp: 80, flatcars: 1 }));
  const riders = s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => String(e.enemy) === "night_rider") : [];
  const { hp } = s.run;
  for (let turn = 0; turn < 20; turn++) s = ended(riders.reduce((now, r) => take(now, observe(game, now).legal.find((l) => l.key.startsWith("play:") && l.key.endsWith(`:e${r.uid}`))!.key).state, s));
  expect(s.run.hp).toBe(hp);
  expect(ended(ended(s)).run.hp).toBe(0);
});

// A train whose every hit met one of the Town's models never reached the Town, which built the next for nothing.
it("the Company Town falls to carriages whose every hit meets a model, for it pays for each it builds", () => {
  let s = ten("a2_town", "rivet_gun", { hp: 9999, flatcars: 5 });
  let turns = 0;
  for (; s.screen.screen === "encounter" && turns < 40; turns++) {
    const { enc } = s.screen;
    // Three a turn on the first two, and then every flatcar has its own.
    const free = [1, 2, 3, 4, 5].slice(turns * enc.player.energy);
    s = ended(s, free.slice(0, enc.player.energy).map((f, i) => `${enc.piles.hand[i]!.uid}@${f}`).join());
  }
  expect(s.screen.screen).not.toBe("encounter");
  expect(turns).toBeLessThanOrEqual(30);
});
