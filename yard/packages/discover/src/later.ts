// The horizon. An act's own fights say what wins that act. A build that only has to last through them need not grow,
// and the owner's rule is that an act is judged by the build that leaves it (BRIEF 5.2). With no later act to play,
// the stand-in is the same fights with every enemy's HP and every hit on the player times K: longer fights against
// harder hits, where what grows over a fight pays and what only just holds the act's hits no longer does.
// Two readings, both in the lab:
//   mechanics  for each thing cards do (a tag read from card data), the shell with the best cards that do it, as the
//              act stands and under stress: which mechanics gain when fights are longer (audit-players method F);
//   builds     the build search again under stress, started from the first search's best builds and the mechanics
//              that gained most.

import type { Game } from "@yard/core";
import type { Lab } from "./arms.ts";
import { add, describe } from "./arms.ts";
import type { Bounds, Scored } from "./search.ts";
import { searchBuilds, within } from "./search.ts";
import type { Summary, Value } from "./stages.ts";
import { COPIES, summary } from "./stages.ts";
import type { Est } from "./stats.ts";
import { paired } from "./stats.ts";
import { cardTags, tagCounts } from "./tags.ts";
import type { Build, Gauntlet } from "./types.ts";

export type MechanicRow = {
  readonly tag: string;
  readonly cards: readonly string[];
  /** The shell with these cards against the shell: as the act stands, and with every enemy's HP times the stress. */
  readonly now: Est;
  readonly later: Est;
  /** Damage a turn the cards add, under stress. */
  readonly dealtLater: Est;
};

export type LaterBuild = { readonly build: Build; readonly text: string; readonly tags: Readonly<Record<string, number>>; readonly now: Summary; readonly later: Summary; readonly reachedBy: readonly string[] };

export type LaterReport = {
  readonly stress: number;
  readonly mechanics: readonly MechanicRow[];
  /** The strongest builds under stress, on held-out fights, each also read as the act stands. */
  readonly builds: readonly LaterBuild[];
  /** The first search's best build, read the same two ways. */
  readonly first: LaterBuild;
  readonly searched: number;
};

export type LaterInput = {
  readonly lab: Lab;
  readonly game: Game;
  readonly start: Build;
  readonly shell: Build;
  readonly first: Build;
  readonly firstBest: readonly Build[];
  readonly weak: readonly Value[];
  readonly relics: Readonly<Record<string, number>>;
  readonly bounds: readonly { readonly label: string; readonly bounds: Bounds }[];
  readonly stress: number;
  readonly quick: Gauntlet;
  readonly confirm: Gauntlet;
  readonly generations: number;
  readonly population: number;
  readonly children: number;
  readonly seed: number;
  readonly log: (line: string) => void;
};

/** Cards of a mechanic's package: the best by their value in the shell. */
const PACKAGE = 2;

export async function laterStage(x: LaterInput): Promise<LaterReport> {
  const { lab, game, shell, stress } = x;
  const at = { stress, hits: stress };
  const ranked = [...x.weak].sort((a, b) => b.est.mean - a.est.mean);
  const byTag = new Map<string, string[]>();
  for (const v of ranked) for (const t of cardTags(game, v.card, false)) byTag.set(t, [...(byTag.get(t) ?? []), v.card]);
  const tags = [...byTag].filter(([, cards]) => cards.length >= PACKAGE);
  const packed = (cards: readonly string[]): Build => cards.reduce((b, c) => add(b, c, COPIES), shell);
  const [shellNow, shellLater, shellDealt] = await Promise.all([lab.values(shell), lab.values(shell, at), lab.values(shell, at, "dealt")]);
  const mechanics: MechanicRow[] = await Promise.all(
    tags.map(async ([tag, cards]): Promise<MechanicRow> => {
      const pack = cards.slice(0, PACKAGE);
      const b = packed(pack);
      return { tag, cards: pack, now: paired(await lab.values(b), shellNow), later: paired(await lab.values(b, at), shellLater), dealtLater: paired(await lab.values(b, at, "dealt"), shellDealt) };
    }),
  );
  mechanics.sort((a, b) => b.later.mean - a.later.mean);
  x.log(`later: ${mechanics.length} mechanics read as the act stands and with enemy HP and hits times ${stress}; most gained: ${mechanics.slice(0, 4).map((m) => `${m.tag} ${m.later.mean.toFixed(1)}`).join(", ")}`);

  // The search again, under stress: from the first search's best, each leading mechanic's package, and their pairs.
  const all = x.bounds.map((b) => b.bounds);
  const lead = mechanics.slice(0, 4);
  const seeds: Build[] = [...x.firstBest, shell, ...lead.map((m) => m.cards.reduce((b, c) => add(b, c, COPIES), x.start))];
  for (let i = 0; i < lead.length; i++) for (let k = i + 1; k < lead.length; k++) seeds.push([...new Set([...lead[i]!.cards, ...lead[k]!.cards])].reduce((b, c) => add(b, c, COPIES), x.start));
  // A search under stress is its own lab: every arm it plays is at the stress.
  const stressed = lab.under(stress, stress);
  // A card's worth a copy under stress, the same for each copy: what its mechanic's package gained, else its value in
  // the shell as the act stands.
  const prior: Record<string, number> = {};
  for (const m of mechanics) for (const c of m.cards) prior[c] = Math.max(prior[c] ?? -Infinity, m.later.mean / PACKAGE);
  for (const v of x.weak) prior[v.card] ??= v.est.mean / COPIES;
  const { builds: searched }: { builds: readonly Scored[] } = await searchBuilds(stressed, {
    start: x.start,
    bounds: all,
    cards: Object.fromEntries(Object.entries(prior).map(([c, v]) => [c, [v]])),
    relics: x.relics,
    seeds,
    population: x.population,
    generations: x.generations,
    children: x.children,
    seed: x.seed + 1,
    quick: x.quick,
    full: lab.gauntlet,
    log: (line) => x.log(`later ${line}`),
  });
  const read = async (b: Build): Promise<LaterBuild> => ({
    build: b,
    text: describe(b),
    tags: Object.fromEntries(tagCounts(game, b.deck)),
    now: await summary(lab, b, x.confirm),
    later: await summary(stressed, b, x.confirm),
    reachedBy: x.bounds.filter((y) => within(x.start, b, y.bounds)).map((y) => y.label),
  });
  const builds = await Promise.all(searched.slice(0, 4).map((s) => read(s.build)));
  builds.sort((a, b) => b.later.value.mean - a.later.value.mean);
  return { stress, mechanics, builds, first: await read(x.first), searched: searched.length };
}
