import type { ActNo, Difficulty, Economy, Game } from "@yard/core";
import { andList, fightHeal } from "@yard/core";

/** What a beaten boss gives back of the health the player has lost, act by act but the last: the act it opens says how much (core `ActDef.healsIn`), else the economy does. */
export const healsBetween = (game: Game): readonly { readonly into: ActNo; readonly share: Economy["bossHealMissing"] }[] =>
  game.content.acts.slice(1).map((a) => ({ into: a.act, share: a.healsIn ?? game.content.economy.bossHealMissing }));

const every = (game: Game): readonly ActNo[] => game.content.acts.map((a) => a.act);
const healsIn = (game: Game, on: Difficulty, acts: readonly ActNo[]): readonly number[] => acts.map((act) => fightHeal(game.content, act)[on]);
const differ = (heals: readonly number[]): boolean => new Set(heals).size > 1;

/** Whether a won fight heals anything on a setting, in any act. */
export const fightsHeal = (game: Game, on: Difficulty): boolean => healsIn(game, on, every(game)).some((n) => n > 0);

/**
 * What a won fight heals on a setting, as a sentence goes on: "12", or by the act where the acts differ (core
 * `ActDef.healAfterCase`), "12 in Act 1, 8 in Act 2 and 6 in Act 3", those alike at the end in one, "3 in Act 1 and nothing from Act 2 on". `none`: the word for no heal. `unit`: what follows
 * the first number.
 */
export function fightHealSaid(game: Game, on: Difficulty, none: string, acts = every(game), unit = ""): string {
  const heals = healsIn(game, on, acts);
  const said = heals.map((n, i) => (n === 0 ? none : `${n}${i === 0 ? unit : ""}`));
  if (!differ(heals)) return said[0]!;
  const last = heals.findLastIndex((n) => n !== heals.at(-1)) + 1;
  return andList(said.slice(0, last + 1).map((s, i) => (i === last && i < heals.length - 1 ? `${s} from Act ${acts[i]!} on` : `${s} in Act ${acts[i]!}`)));
}

/** Hard's heal, as it stands in brackets after Regular's: "12 on Hard", or "on Hard 12 in Act 1, 8 in Act 2 and 6 in Act 3". */
export const healOnHard = (game: Game, none: string, acts = every(game)): string => {
  const said = fightHealSaid(game, "hard", none, acts);
  return differ(healsIn(game, "hard", acts)) ? `on Hard ${said}` : `${said} on Hard`;
};
