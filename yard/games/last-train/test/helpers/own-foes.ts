// Foes of a test's own in a real fight, written as the acts write theirs (content/foes/rows.ts): for a word or a thing of a
// foe's own that no foe of the game has yet, and for one read alone. Their numbers stand as written, on either difficulty.
//
//   const game = gameOfFoes({ fence: { name: "Fence", role: "regular", hp: 24, data: { at: "ahead", pricks: 2 }, cycle: [move("Hold", null, [block(4)])] } });
//   const { s, hand } = fightWith(game, { foes: "second", hand: ["brace"] });

import type { Game } from "../../../../packages/core/src/index.ts";
import { caseId, enemyId } from "../../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX } from "../../../../harness/scaffold/content/index.ts";
import { enemyOf } from "../../content/foes.ts";
import type { FoeRows } from "../../content/foes/rows.ts";
import { fixture, withContent } from "./train-fixture.ts";

/** The game with these foes, and with `room` of them, in order, in the fixture's fight "second" (all of them, where it does not say). */
export function gameOfFoes(rows: FoeRows, room: readonly string[] = Object.keys(rows), game: Game = fixture): Game {
  const second = caseId(`${SCAFFOLD_PREFIX}second`);
  return withContent(
    (c) => ({
      ...c,
      enemies: { ...c.enemies, ...Object.fromEntries(Object.entries(rows).map(([key, row]) => [key, enemyOf(key, { ...row, act: 1 }, { ...row, act: 1 })])) },
      cases: { ...c.cases, [second]: { ...c.cases[second]!, enemies: room.map((key) => ({ enemy: enemyId(key), cast: null, ownStep: null })) as never } },
    }),
    game,
  );
}
