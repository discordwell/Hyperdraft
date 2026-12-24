// What lies there of one whose fall leaves a picture of its own (the Great Tor comes apart, the Badger is under his own earth):
// for the room it was felled in (rock.ts) and the pictures of a run (cut.ts). Any other lies as it fell.

import { grave } from "./badger-falls.ts";
import { plain } from "./cast.ts";
import { APART, remains } from "./tor.ts";
import type { Raster } from "./voxels.ts";

const LEFT: Readonly<Record<string, (k: string) => Raster>> = { [APART]: remains, "enemy/delve_badger": grave };
/** The picture, `k` cells to one of the figure's own; null for one that lies as it fell. */
export const remainsOf = (art: string, k: number): Raster | null => LEFT[plain(art)]?.(String(k)) ?? null;
