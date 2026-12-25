// How much a thing's plate and hover say (plate-signs.ts, table.tsx `hoverSays`): four signs beside its nerve bar and the
// rest behind "+3", and a hover of ten lines at 1728. Regression (two first-time players at the front gate, 2026-12-22): by
// their tenth turn the Doorman's plate held eight small signs, and pointing at him opened some 24 lines.

import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { staysIn } from "../../mechanics/cage/foes/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { asksOf } from "../cage.tsx";
import { engine } from "../engine.tsx";
import { figureLine } from "../fight.tsx";
import { wrap } from "../phone/rect.tsx";
import { movesAhead } from "../../../../packages/wiki/src/behaviour.ts";
import type { BeastObs } from "../shape.tsx";
import { encounterOf, hoverSays } from "../table.tsx";

/** A thing of the pack alone in a room, as the page is given it. */
function alone(d: Pick<EnemyDef, "id">) {
  const { s } = foeFight([{ key: d.id }]);
  const o = engine.observe(s) as BeastObs;
  return { enemy: encounterOf(o)!.enemies[0]!, thing: o.turn!.cage.things[0] };
}

describe("a thing's hover", () => {
  it("is ten lines at most with its name and its last line, whatever the thing and whatever it does next, and says what it does from there", () => {
    let seen = 0;
    // What he asks for, and his slip with it, are his hover's two sentences: his moves are on his page.
    const untold: readonly string[] = ["SCP-049"];
    for (const d of Object.values(game.content.enemies) as EnemyDef[]) {
      const { thing, enemy } = alone(d);
      // A prop (a door, the terminal) has no nerve and no line.
      // One that stays in the cage makes no move, and its hover is the cage's (chained.tsx).
      if (thing === undefined || staysIn(d.id)) continue;
      seen += 1;
      for (const a of d.pattern.actions) {
        const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: { intent: enemy.intent === null ? null : { ...enemy.intent, action: a.id } } });
        expect(wrap(says, 14, 286).lines + 2, `${d.name}, ${a.name}: ${says}`).toBeLessThanOrEqual(10);
      }
      const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: enemy });
      // In the turns it opens with, the sign over its head has its move, and the hover goes on from the one after.
      // One that does nothing on its own turn has none to tell of (SCP-173).
      if (enemy.intent === null) {
        expect(says, d.name).not.toContain("Next: ");
        continue;
      }
      const [now, then] = movesAhead(game, d, enemy.intent.action, 2);
      if (untold.includes(d.name)) expect(says, d.name).not.toMatch(/Next: |After this move|in order/);
      else if (!says.includes("After this move")) expect(says, d.name).toContain(now);
      else if (then !== undefined) expect(says, d.name).toContain(then);
    }
    expect(seen).toBeGreaterThan(40);
  });
});

