// The first game's content as it stood on 2026-12-22 at dd40f3dc6, frozen for the tests that show what a player does with
// a certain card, foe or case. The game itself is worked on every day, and each change of a card made such a test false
// although nothing in the sims had changed. A test that asks something of the game as it is now imports
// @yard/content-noir; every other one imports this. The rules are the live ones: only the data stands still.
//
// It is `noir` less its rules and its list of retired cards, written with JSON.stringify. If a change of core's content
// types breaks it, change the data by hand or freeze a newer commit, and then read each number the tests pin again.

import { readFileSync } from "node:fs";
import type { CardDef, CaseDef, EnemyDef, Game, RelicDef } from "@yard/core";
import { indexById } from "@yard/core";
import { noir as live } from "@yard/content-noir";

const data = JSON.parse(readFileSync(new URL("first-game.json", import.meta.url), "utf8")) as Omit<Game, "rules">;

export const noir: Game = { ...data, rules: live.rules };

/**
 * The frozen game with a test's own cards, relics, foes and cases, its people acting from turn 1 with all of their
 * health on any day: what content-noir's test/verify/helpers.ts gameWith is to the live one.
 */
export function gameWith(extra: { readonly cards?: readonly CardDef[]; readonly relics?: readonly RelicDef[]; readonly enemies?: readonly EnemyDef[]; readonly cases?: readonly CaseDef[] }): Game {
  const { content } = noir;
  const { firstInWait: _waits, ...tuning } = content.tuning;
  const cases = Object.fromEntries(Object.entries(content.cases).map(([id, { grows: _grows, ...c }]) => [id, c]));
  return {
    ...noir,
    content: {
      ...content,
      tuning,
      cards: { ...content.cards, ...indexById(extra.cards ?? []) },
      relics: { ...content.relics, ...indexById(extra.relics ?? []) },
      enemies: { ...content.enemies, ...indexById(extra.enemies ?? []) },
      cases: { ...cases, ...indexById(extra.cases ?? []) },
    },
  };
}
