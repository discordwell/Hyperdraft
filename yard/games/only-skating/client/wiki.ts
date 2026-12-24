// What Only Skating gives the wiki every game has (packages/shell/src/game.ts `WikiParts`), beside its dress (skin-wiki.tsx).

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardTextAt, tierMark, topTier } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { ART } from "./shape.tsx";
import { CUT_OUTS, cutOut } from "./art.tsx";
import { faceOf } from "./table.tsx";

const CARDS = game.content.cards as Readonly<Record<string, CardDef | undefined>>;

/** A card as it is printed, with no run's parts on it, and what it becomes. Null for an id the game lacks. */
export function cardFace(id: string): CardFace | null {
  const def = CARDS[id];
  if (def === undefined) return null;
  const junk = def.type === "junk";
  const at = (tier: number) => ({ cost: junk ? null : (tier > 0 ? def.upgraded : def.base).cost, text: cardTextAt({ game, combat: null }, def, tier) });
  const from = at(0), to = junk || topTier(game) === 0 ? null : at(1);
  return faceOf({ card: def.id, name: def.name, type: def.type, rarity: def.rarity, ...from, symbols: [], upgraded: false, tier: 0, tierMark: tierMark(game, def, 0), upgrade: to === null ? null : { from, to } }, 0);
}

/** A foe's picture on his page: himself as he is cut out close; a sign, which nobody cut out, as it stands in a fight. */
export const foePicture = (foe: string): string => (CUT_OUTS.includes(cutOut(foe)) ? cutOut(foe) : ART.foe(foe));
