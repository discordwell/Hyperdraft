// What Only Skating gives the wiki every game has (packages/shell/src/game.ts `WikiParts`), beside its dress (skin-wiki.tsx).

import { CUT_OUTS, cutOut } from "./art.tsx";
import { ART } from "./shape.tsx";

/** A foe's picture on his page: himself as he is cut out close; a sign, which nobody cut out, as it stands in a fight. */
export const foePicture = (foe: string): string => (CUT_OUTS.includes(cutOut(foe)) ? cutOut(foe) : ART.foe(foe));
