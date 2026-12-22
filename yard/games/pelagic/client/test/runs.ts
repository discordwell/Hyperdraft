// Runs for the client's tests that hold whatever the hunts' numbers are (raising the hunters' strikes broke eight tests
// that leaned on what one seed's run happened to meet, 2026-12-21).

import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import type { ClientKey } from "../shape.tsx";
import { readKey } from "../shape.tsx";

/** The first seed whose Regular run by the sim's `bot` takes a key of each of these kinds within `cap` keys. */
export function seedTaking(bot: BotKind, kinds: readonly ClientKey["t"][], cap = 300): number {
  for (let n = 1; n <= 200; n++) {
    const player = enginePlayer(engine, game, makeBot(game, { bot }));
    const wanted = new Set<string>(kinds);
    let s = engine.newRun({ seed: n, difficulty: "regular", variant: null }, engine.profiles.fresh);
    for (let taken = 0, over = false; taken < cap && !over; )
      for (const key of player.next(s)) {
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
        wanted.delete(readKey(key)?.t ?? "");
        if (wanted.size === 0) return n;
        s = r.state;
        taken++;
        over = engine.ended(r.log) !== null;
        if (over) break;
      }
  }
  throw new Error(`no run of ${bot}'s takes ${kinds.join(", ")}`);
}

const eased = (s: GameState): GameState => {
  const run = { ...s.run, hp: s.run.maxHp };
  if (s.screen.screen !== "encounter") return { ...s, run };
  const { enc } = s.screen;
  return { ...s, run, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: Math.min(e.hp, 1) })) } } };
};

/**
 * The states of a Regular run from this seed, in order, its ending the last, for the pages between its fights: the greedy player
 * plays it, and after each step Maren is at full health and every foe at 1, so each fight ends by the first hit that
 * lands. (Healed alone, the greedy player stood for ever before a wall of grown squids.)
 */
export function* walk(n: number): Generator<GameState> {
  const r = rand(1);
  let s = eased(newRun(game, { seed: seed(n), difficulty: "regular" }));
  for (let i = 0; i < 6000; i++) {
    yield s;
    if (s.screen.screen === "over") return;
    const next = step(game, s, greedyPolicy(r, legalActions(game, s), s, game).action, { events: false });
    if (!next.ok) throw new Error("the greedy player's step was refused");
    s = eased(next.state);
  }
}
