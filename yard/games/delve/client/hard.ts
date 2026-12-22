// What Hard does, said from the pack's own numbers on the new-run page's HARD (game.ts `GameWords.hard`): the shell's line
// ("Harder fights and less healing.") named no amount and not the junk card every Hard deck holds (the owner's fresh
// player, 2026-12-22: nothing said what Hard changes). It names the act its foes grow from, for act one's stay Regular's.

import type { EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actWord } from "./shape.tsx";

/** Whether a foe is another on Hard: its health, or a move of its. */
const grows = (e: EnemyDef): boolean => e.hardBaseHp !== undefined || Object.values(e.actions).some((a) => a.hardEffect !== undefined);

export function hardLine(g: Pick<Game, "content">): string {
  const { cases, enemies, economy, cards, hardJunk } = g.content;
  const from = Math.min(...Object.values(cases).filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => grows(enemies[s.enemy]!))).map((c) => c.act));
  const heal = economy.healAfterCase;
  const foes = from === Infinity ? "" : from === 1 ? "Foes hit harder." : `Foes hit harder from Act ${actWord(from)} on.`;
  const healing = heal.hard < heal.regular ? `A won fight gives back ${heal.hard} health, not ${heal.regular}.` : "";
  const junk = hardJunk === undefined ? "" : `Your deck starts with ${cards[hardJunk]!.name}, a card you can never lay.`;
  return [foes, healing, junk].filter((s) => s !== "").join(" ");
}
