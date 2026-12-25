// What Hard does to a run, said under the pointer on HARD where one begins: what heals, what comes sooner and what has more,
// a line each, read off the numbers the game plays by. The wiki's page on Hard, a click further, has all of it.

import type { Content } from "@yard/core";
import { enemiesOfCase, fightHeal, restOn } from "@yard/core";

const some = (n: number, of: string): string => (n === 1 ? `a ${of}` : `${n} ${of}s`);

export function hardDoes(content: Content): string {
  const { restHeal, hard } = content.economy;
  const rest = restOn(content.economy, "hard");
  const [first] = content.acts;
  const heal = fightHeal(content, first!.act);
  // The first act from which on a closed case heals nothing.
  const none = content.acts.find((_, i, acts) => acts.slice(i).every((a) => fightHeal(content, a.act).hard === 0));
  // From which act on they hit harder, by what each does on Hard in place of what it does on Regular (core `hardEffect`).
  const from = Math.min(...Object.values(content.cases).filter((c) => [...enemiesOfCase(content, c)].some((e) => content.enemies[e]!.pattern.actions.some((a) => a.hardEffect !== undefined))).map((c) => c.act));
  return [
    heal.hard < heal.regular ? `You heal ${heal.hard} after a case, not ${heal.regular}${none === undefined ? "" : `, and nothing from Act ${none.act} on`}.` : null,
    rest === restHeal ? null : `A Rest heals ${rest / 100}% of your HP, not ${restHeal / 100}%.`,
    hard.waveEarlier > 0 ? `Enemies come in ${some(hard.waveEarlier, "turn")} sooner.` : null,
    hard.leadLifespan > 0 ? `Leads go cold ${some(hard.leadLifespan, "day")} sooner.` : null,
    // Not how much: a tenth in Act 1, and from there on each his own.
    hard.eliteBossHp > 10_000 ? "Hard cases and bosses have more HP." : null,
    Number.isFinite(from) ? `From Act ${from} on enemies hit harder.` : null,
  ].filter((x) => x !== null).join("\n");
}
