// The wiki's data for Mothlight, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `foldsFrom`: what waits in Act 2 is a surprise too, since its boss comes back as something else when it falls. Its
//   foes and fights stand folded away until a reader asks, as Act 3's do in every wiki.
// - `comesBack`: and what each of those bosses turns into. The wiki in the game has a shape's page once it has stood in
//   front of the player, and says on the boss's own page what it turns into once every shape has.
// - `own.enemyParts`: the moves of a foe whose next one hangs on what you do, by its rule (foes.ts).

import type { ComesBack, PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { game } from "../content/index.ts";
import type { Trait } from "../mechanics/foes.ts";
import { enemyParts } from "./foes.ts";

const comesBack: ComesBack = {
  trait: "returns",
  as: Object.fromEntries(
    Object.values(game.content.enemies).flatMap((foe) =>
      ((foe.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? []).flatMap((t) => (t.is === "returns" ? [[foe.id, t.then.flatMap((rise) => ("held" in rise ? [...rise.held, ...rise.spent] : rise))]] : [])),
    ),
  ),
};

export const wikiData: PackWikiData = { foldsFrom: 2, comesBack, own: { enemyParts } };
