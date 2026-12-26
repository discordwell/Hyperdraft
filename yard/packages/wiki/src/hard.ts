// What every run sets out with, and what the setting Hard changes of a run, in lines said from the tables the game plays
// by: for the page a run is planned from (plan/core.ts) and the manual. Regression (2026-12-22): that page gave
// Regular's numbers and never spoke of Hard, so a Hard run of Delve! planned from it healed 18 after a fight, where the
// game heals 12, and nothing on it said that a foe has more health.

import type { ActNo, Bps, CaseId, EnemyDef, Game } from "@yard/core";
import { andList, capitalize, caseSteps, enemiesOfCase, firstEliteBy, heroHealthWord, initialRun, orList, restOn, seed, sumSaid, wordsOf } from "@yard/core";
import { changesOnHard, healthMet } from "./behaviour.ts";
import { healthSaid, tierSaid } from "./cases.ts";
import { fightHealSaid, healsBetween } from "./heals.ts";
import type { WikiOwn } from "./own.ts";
import { numberWord, shareWords } from "./plan/core-words.ts";

/** A whole in basis points. */
const ALL = 10000;

/** What every run starts with, as a sentence goes on: "70 health (also your maximum), 99 gold and 10 cards: Pick ×3, Lamp and Mattock." */
export function startsWith(game: Game): string {
  const { economy, starterDeck, cards } = game.content;
  const w = wordsOf(game);
  const copies = new Map<string, number>();
  for (const id of starterDeck) copies.set(cards[id]?.name ?? id, (copies.get(cards[id]?.name ?? id) ?? 0) + 1);
  // Every card with its count and the last after "and", so a name with a comma in it stays one card (W1 r2, looker-rules
  // F10: "2 Duck, Hello, Everybody!." read as two cards).
  const deck = andList([...copies].map(([name, n]) => (n === 1 ? name : `${name} ×${n}`)));
  return `${economy.maxHp} ${heroHealthWord(w)} (also your maximum), ${sumSaid(w, economy.startGold)} and ${starterDeck.length} cards: ${deck}.`;
}

/** The junk card Hard puts in the deck, by its name; undefined for a game that has none. */
export const hardJunkName = (game: Game): string | undefined => game.content.cards[game.content.hardJunk]?.name;

/** A share of the health he has lost, as a boss gives it back: "all", "nine tenths", "none". */
export const lostShare = (share: Bps): string => (share >= ALL ? "all" : share === 0 ? "none" : shareWords(share));

/** The acts a boss opens by what it heals into them, those of one share on both settings together, in the acts' order. */
export function healGroups(game: Game): readonly { readonly into: readonly ActNo[]; readonly regular: Bps; readonly hard: Bps }[] {
  const by = new Map<string, { into: ActNo[]; regular: Bps; hard: Bps }>();
  for (const { into, share } of healsBetween(game)) {
    if (share.regular === 0 && share.hard === 0) continue;
    const key = `${share.regular} ${share.hard}`;
    const had = by.get(key);
    if (had === undefined) by.set(key, { into: [into], ...share });
    else had.into.push(into);
  }
  return [...by.values()];
}

/** What he heals on Hard, where that is another number. */
function heals(game: Game): string[] {
  const w = wordsOf(game);
  const [regular, hard] = (["regular", "hard"] as const).map((on) => fightHealSaid(game, on, "nothing"));
  const [slept, sleeps] = (["regular", "hard"] as const).map((on) => restOn(game.content.economy, on));
  const after = [
    ...(hard === regular ? [] : [`After a ${w.fight} you heal ${hard}, not ${regular}.`]),
    ...(sleeps === slept ? [] : [`A ${w.dayOffName.rest} heals ${sleeps! / 100}% of your full health, not ${slept! / 100}%.`]),
  ];
  const groups = healGroups(game);
  const other = groups.filter((g) => g.regular !== g.hard);
  const [only] = groups;
  if (other.length === 0 || only === undefined) return after;
  if (groups.length === 1) return [...after, `After a boss you heal ${lostShare(only.hard)} of the health you have lost, not ${only.regular >= ALL ? "all of it" : lostShare(only.regular)}.`];
  const before = other.map((g, i) => `before ${g.into.length === 1 ? "Act" : "Acts"} ${andList(g.into.map(String))} ${i === 0 ? "you heal " : ""}${lostShare(g.hard)}${i === 0 ? " of the health you have lost" : ""}, not ${lostShare(g.regular)}`);
  return [...after, `${capitalize(before.join("; "))}.`];
}

/** What comes to a lead board on Hard, and when (core run/leads.ts): a game on a map has none of it. */
function board(game: Game): string[] {
  const { map, economy, acts } = game.content;
  if (map !== undefined) return [];
  const { elites, leadLifespan } = economy.hard;
  const { fight } = wordsOf(game);
  const run = initialRun(game, { seed: seed(1), difficulty: "hard" });
  const by = [...new Set(acts.map(({ act }) => firstEliteBy(game, { ...run, act })))].sort((a, b) => a - b);
  return [
    `Each act brings ${numberWord(elites)} hard ${fight}s to the board. The first stays until you take it, and you must by stop ${orList(by.map(String))}.`,
    ...(leadLifespan === 0 ? [] : [`Any other ${fight} is gone from the board ${leadLifespan === 1 ? "a stop" : `${numberWord(leadLifespan)} stops`} sooner.`]),
  ];
}

/** How many of the fights' steps ask for more there (core content `SymbolsGoal.hardCount`), and how much more. */
function steps(game: Game, fights: readonly CaseId[]): string[] {
  const w = wordsOf(game);
  const all = fights.flatMap((id) => caseSteps(game.content.cases[id]!));
  const more = all.flatMap((s) => s.goals.flatMap((g) => (g.goal === "symbols" && g.hardCount !== undefined && g.hardCount !== g.count ? [g.hardCount - g.count] : [])));
  if (more.length === 0) return [];
  const [least, most] = [Math.min(...more), Math.max(...more)];
  return [`${more.length} of the ${all.length} steps ask for ${least === most ? least : `${least} to ${most}`} more ${most === 1 ? "symbol" : "symbols"}, as each ${w.fight}'s own page says.`];
}

/** How many of the fights bring in more foes there (core content `CaseDef.hardWaves`). */
function joined(game: Game, fights: readonly CaseId[]): string[] {
  const { fight } = wordsOf(game);
  const more = fights.map((id) => (game.content.cases[id]!.hardWaves ?? []).flatMap((w) => w.enemies).length).filter((n) => n > 0);
  const [least, most] = [Math.min(...more), Math.max(...more)];
  return more.length === 0 ? [] : [`${more.length} of the ${fights.length} ${fight}s bring in ${least === most ? numberWord(least) : `${numberWord(least)} to ${numberWord(most)}`} more ${most === 1 ? "foe" : "foes"}, as each ${fight}'s own page says.`];
}

const percent = (p: number): number => Math.round(100 * p);
const span = (all: readonly number[]): string => {
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return least === most ? `${least}%` : `${least}% to ${most}%`;
};

/** How much more health the foes have, and how many of them do more besides. */
function foes(game: Game, fights: readonly CaseId[], own: Pick<WikiOwn, "enemyParts"> | undefined): string[] {
  const { cases, enemies, economy } = game.content;
  const met = new Set(fights.flatMap((id) => [...enemiesOfCase(game.content, cases[id]!)]));
  const all = Object.values(enemies).filter((e) => met.has(e.id));
  const more = (e: EnemyDef): number => percent(healthMet(game, e, "hard")[0] / healthMet(game, e, "regular")[0] - 1);
  const big = all.filter((e) => e.role === "elite" || e.role === "boss");
  const rest = all.filter((e) => !big.includes(e));
  const health = healthSaid(game);
  const share = economy.hard.eliteBossHp - ALL;
  const [stronger, others] = [all.filter((e) => more(e) > 0), rest.filter((e) => more(e) > 0)];
  // Where the setting's own table alone adds to the big ones, their share is said once and the others apart.
  const byTable = share > 0 && big.length > 0 && big.every((e) => more(e) > 0 && e.hardBaseHp === undefined);
  const grown = byTable
    ? [
        `Bosses and the big foe of each ${game.content.map === undefined ? `hard ${wordsOf(game).fight}` : tierSaid(game, "elite", false)} have ${shareWords(share)} more ${health}.${others.length === 0 ? " No other foe has more." : ` ${others.length === rest.length ? "Every other foe has" : `${others.length} of the other ${rest.length} foes have`} ${span(others.map(more))} more.`}`,
      ]
    : stronger.length === 0
      ? []
      : [`${stronger.length === all.length ? "Every foe has" : `${stronger.length} of the ${all.length} foes have`} ${span(stronger.map(more))} more ${health}.`];
  const changed = all.filter((e) => changesOnHard(game, e, own?.enemyParts?.(e.id))).length;
  const said = [...grown, ...(changed === 0 ? [] : [`${changed === all.length ? "Every foe's moves or rules" : `The moves or rules of ${changed} ${changed === 1 ? "foe" : "foes"}`} change too.`])];
  return said.length === 0 ? [] : [...said, "A foe's own page says what it has and does on Hard."];
}

/** Whether Hard starts on some of the first act's first fights alone (core `ActDef.coldOpensHard`): they then come as often as Hard has it, and no other chance moves. */
const startsApart = ({ content: { acts: [first] } }: Game): boolean => first.coldOpensHard !== undefined && first.coldOpensHard.length < first.coldOpens.length;

/** What Hard makes of how often a first fight comes, beside its chance on Regular; undefined for any fight whose chance is the same. */
export function firstOnHard(game: Game, id: CaseId): string | undefined {
  const [first] = game.content.acts;
  if (!startsApart(game) || !first.coldOpens.includes(id)) return undefined;
  return first.coldOpensHard!.includes(id) ? "On Hard it comes more often." : "On Hard it never comes.";
}

/**
 * What Hard changes of a run, a line each, after what stays: the plan's numbers are Regular's. `fights`: those a run may
 * meet, whose foes are counted. `own`: the game's own parts of a foe's page, which may say more of Hard. `joins`: its own
 * words for who comes in there alone.
 */
export function onHard(game: Game, fights: readonly CaseId[], own?: Pick<WikiOwn, "enemyParts">, joins?: string): readonly string[] {
  const junk = hardJunkName(game);
  const { waveEarlier } = game.content.economy.hard;
  return [
    game.content.map === undefined ? "What a stop gives, and how often, is as on Regular. What comes to the board is not, and the map here is Regular's." : `The map and every chance on this page are the same as on Regular${startsApart(game) ? `, except for Act ${game.content.acts[0].act}'s first fights: Hard has its own` : ""}.`,
    ...board(game),
    ...(junk === undefined ? [] : [`Your deck also holds ${junk}.`]),
    ...heals(game),
    ...foes(game, fights, own),
    ...(joins === undefined ? joined(game, fights) : [joins]),
    ...steps(game, fights),
    ...(waveEarlier === 0 ? [] : [`Whoever joins a ${wordsOf(game).fight} later comes ${waveEarlier === 1 ? "a turn" : `${numberWord(waveEarlier)} turns`} sooner.`]),
  ];
}
