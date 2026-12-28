// What Hard does, said from the pack's own numbers as the title's HARD is pointed at (game.ts `GameWords.hard`), beside the
// sentence that stands under it (content/second.ts `HARD_SAYS`): the shell's line
// ("Harder fights and less healing.") named no amount and not the junk card every Hard deck holds (the owner's fresh
// player, 2026-12-22: nothing said what Hard changes). It names the act its foes grow from, for act one's stay Regular's.

import type { EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { andList, fightHeal } from "../../../packages/core/src/index.ts";
import { behindActs } from "../mechanics/course/behind.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { actWord } from "./shape.tsx";

/** Whether a foe is another on Hard: its health, or a move of its. */
const grows = (e: EnemyDef): boolean => e.hardBaseHp !== undefined || e.pattern.actions.some((a) => a.hardEffect !== undefined);

export function hardLine(g: Game): string {
  const { cases, enemies, acts, cards, hardJunk } = g.content;
  const from = Math.min(...Object.values(cases).filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => grows(enemies[s.enemy]!))).map((c) => c.act));
  const foes = from === Infinity ? "" : `${from === 1 ? "Foes" : `From Act ${actWord(from)} on foes`} have more health, and some hit harder.`;
  // What "more come in, and the wall behind you opens" means, in the sentence under it, which keeps its words as asked
  // (2026-12-28, a reader could tell neither).
  const later = Object.values(cases).filter((c) => c.act >= from && c.tier !== "boss"), joined = later.filter((c) => (c.hardWaves ?? []).length > 0);
  const more = joined.length === 0 ? "" : `One more comes into ${joined.length * 2 > later.length ? "most" : "some"} fights there.`;
  const [hole] = behindActs(courseTuning(g));
  const behind = hole === undefined ? "" : `From turn ${hole.from} ${hole.part} of each blow comes from behind you, where no wall stands.`;
  // The first act's heal, then each act's that gives back another than the act before it.
  const heals = acts.map(({ act }) => ({ act, ...fightHeal(g.content, act) }));
  const less = heals.flatMap(({ act, hard }, i) => (i === 0 ? [`${hard} health`] : hard === heals[i - 1]!.hard ? [] : [`${hard} in Act ${actWord(act)}`]));
  const healing = heals.some((h) => h.hard < h.regular) ? `A won fight gives back ${andList(less)}, not ${heals[0]!.regular}.` : "";
  const junk = hardJunk === undefined ? "" : `Your deck starts with ${cards[hardJunk]!.name}, a card that does nothing.`;
  return [foes, more, behind, healing, junk].filter((s) => s !== "").join(" ");
}
