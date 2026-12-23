// What Hard does, said from the pack's own numbers on the new-run page's HARD (game.ts `GameWords.hard`): the shell's line
// ("Harder fights and less healing.") named no amount and not the junk card every Hard deck holds (the owner's fresh
// player, 2026-12-22: nothing said what Hard changes). It names the act its foes grow from, for act one's stay Regular's.

import type { EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { andList, fightHeal } from "../../../packages/core/src/index.ts";
import { HARD_SAYS } from "../content/second.ts";
import { actWord } from "./shape.tsx";

/** Whether a foe is another on Hard: its health, or a move of its. */
const grows = (e: EnemyDef): boolean => e.hardBaseHp !== undefined || e.pattern.actions.some((a) => a.hardEffect !== undefined);

export function hardLine(g: Pick<Game, "content">): string {
  const { cases, enemies, acts, cards, hardJunk } = g.content;
  const from = Math.min(...Object.values(cases).filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => grows(enemies[s.enemy]!))).map((c) => c.act));
  const foes = from === Infinity ? "" : from === 1 ? "Foes hit harder." : `Foes hit harder from Act ${actWord(from)} on.`;
  const more = Object.values(cases).some((c) => c.hardWaves !== undefined) ? HARD_SAYS : "";
  // The first act's heal, then each act's that gives back another than the act before it.
  const heals = acts.map(({ act }) => ({ act, ...fightHeal(g.content, act) }));
  const less = heals.flatMap(({ act, hard }, i) => (i === 0 ? [`${hard} health`] : hard === heals[i - 1]!.hard ? [] : [`${hard} in Act ${actWord(act)}`]));
  const healing = heals.some((h) => h.hard < h.regular) ? `A won fight gives back ${andList(less)}, not ${heals[0]!.regular}.` : "";
  const junk = hardJunk === undefined ? "" : `Your deck starts with ${cards[hardJunk]!.name}, a card you can never lay.`;
  return [foes, more, healing, junk].filter((s) => s !== "").join(" ");
}
