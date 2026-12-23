// What a wiki that leaves the last act out keeps off its site (pack.ts `PackWikiData.lastAct`): the foes first met in
// that act and its fights have no page and are named on none. The site is built on the game without them (`shownGame`);
// an example fought there is played on the real game and told with its foe called "The foe" (`disguised`); and the
// build's own check (checks.ts `checkLeftOut`) reads every file of the site for their names (`names`). A wiki that holds
// its last act folded away instead may tell its examples so too (examples.ts `ExampleStyle.unnamed`).

import type { ActionDef, CaseDef, CaseId, EnemyDef, EnemyId, Game } from "@yard/core";
import { enemiesOfCase, wordsOf } from "@yard/core";
import { hiddenAct, spoilerFoe } from "./ask.ts";

/** What is left out: the act, its own foes and fights, and the names no page may say. */
export type LeftOut = { readonly act: number; readonly foes: ReadonlySet<EnemyId>; readonly fights: ReadonlySet<CaseId>; readonly names: readonly string[] };

/** The last act's own foes and fights; null for a game of one act, which has none to leave out. */
export function leftOutOf(game: Game): LeftOut | null {
  const act = hiddenAct(game);
  if (act === 0) return null;
  const foes = Object.values(game.content.enemies);
  const fights = Object.values(game.content.cases);
  const outFoes = foes.filter((d) => spoilerFoe(game, d));
  const outFights = fights.filter((c) => c.act === act);
  // A name a shown foe or fight has too is no secret.
  const shown = new Set([...foes.filter((d) => !outFoes.includes(d)), ...fights.filter((c) => !outFights.includes(c))].map((x) => x.name));
  const names = [...new Set([...outFoes, ...outFights].map((x) => x.name))].filter((n) => !shown.has(n));
  return { act, foes: new Set(outFoes.map((d) => d.id)), fights: new Set(outFights.map((c) => c.id)), names };
}

/** The game as the site shows it: without the foes and the fights left out. */
export function shownGame(game: Game, out: LeftOut): Game {
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).filter(([, d]) => !out.foes.has(d.id)));
  const cases = Object.fromEntries(Object.entries(game.content.cases).filter(([, c]) => !out.fights.has(c.id)));
  return { ...game, content: { ...game.content, enemies, cases } as Game["content"] };
}

/**
 * The game an example of a left-out fight is told in: the same foes and moves under no name of their own. A foe alone is
 * "The foe"; where the fight holds more than one of them each is "Foe", numbered as twins are. The fight says only its act.
 */
export function disguised(game: Game, out: LeftOut, fight: CaseId): Game {
  const c = game.content.cases[fight];
  if (c === undefined || !out.fights.has(fight)) return game;
  const slots = [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].filter((s) => out.foes.has(s.enemy));
  const alone = slots.length <= 1 && [...enemiesOfCase(game.content, c)].filter((e) => out.foes.has(e)).length <= 1;
  const name = alone ? "The foe" : "Foe";
  const move = (a: ActionDef): ActionDef => ({ ...a, name: "Its move" });
  const foe = (d: EnemyDef): EnemyDef => (out.foes.has(d.id) ? { ...d, name, pattern: { ...d.pattern, actions: d.pattern.actions.map(move) as unknown as EnemyDef["pattern"]["actions"] } } : d);
  const told = (x: CaseDef): CaseDef => (out.fights.has(x.id) ? { ...x, name: `A ${wordsOf(game).fight} in Act ${out.act}, against ${alone ? "a foe" : "foes"} not named here` } : x);
  return {
    ...game,
    // A foe alone has no number, whatever the game's log gives its own.
    words: { ...wordsOf(game), foeNumbers: "twins" },
    content: {
      ...game.content,
      enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, d]) => [id, foe(d)])),
      cases: Object.fromEntries(Object.entries(game.content.cases).map(([id, x]) => [id, told(x)])),
    } as Game["content"],
  };
}

/** A line told of a disguised fight, its foe in lower case but where a sentence opens: "Headbutt hits the foe for 6." */
export const midSentence = (line: string): string => line.replace(/(?<=[^.!?“"\s] )The foe\b/g, "the foe");

/** A left-out name as a reader would spot it: in any case, its article dropped, a plural too. */
export function nameSpotter(name: string): RegExp {
  const bare = name.replace(/^The /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${bare}s?(?![\\p{L}\\p{N}])`, "iu");
}
