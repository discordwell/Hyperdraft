// The fixture `fights.safe-wait` is read on (row LN180; harness unit HV-b): the scaffold's pack, whose dummy hits 6 and
// 3 and never more (a player who waits behind his Guards loses nothing: the scaffold's own fight has a safe place to
// wait), with a dummy that hits 6 harder every turn, as the reference's foes grow (8 of Slay the Spire's 10 bosses): a
// waiter pays for each turn it holds back.

import type { EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";

/** The scaffold with its dummy hitting 6, then 6 more each turn. */
export function growing(game: Game): Game {
  const enemies = Object.fromEntries(
    Object.entries(game.content.enemies).map(([id, e]) => {
      const actions = Array.from({ length: 12 }, (_, i) => ({ id: actionId(`grow_${i}`), name: `Swing ${i + 1}`, effect: [{ op: "attack" as const, amount: 6 + 6 * i, times: 1 }], how: "fist" as const }));
      const pattern = { ...e.pattern, actions, opener: [], then: { kind: "cycle", order: actions.map((a) => a.id) } } as unknown as EnemyDef["pattern"];
      const grown: EnemyDef = { ...e, pattern };
      return [id, grown];
    }),
  );
  return { ...game, content: { ...game.content, enemies } } as Game;
}
