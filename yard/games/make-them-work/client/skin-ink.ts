// The colours of the pages, for whoever draws one: the skin (skin.tsx) and the build of the wiki (wiki/stills.ts).

import type { Build } from "../fight/cards.ts";

export const INK = { dark: "#1c1c1c", kerb: "#3c3c3c", ground: "#6f6f6f", land: "#8a8a8a", house: "#7c7c7c", water: "#5a666e", wall: "#a9a9a9", glass: "#cfcfcf", line: "#c4c4c4", paper: "#f2f2f2", red: "#b3261e", amber: "#f0b429", moss: "#5f8f57", slate: "#5c7484", plum: "#7d4f78", lawn: "#94bf6a", list: "#ead798", listed: "#f3e6b8", pencil: "#3d3846", biro: "#2a4a94", dusk: "#3f3a63", door: "#5d5750" } as const;
/** What a deck can be built around has a ground of its own, so that cards that want each other are known by it. */
export const GROUNDS: Readonly<Record<Build, string>> = { starter: INK.ground, chores: INK.kerb, people: INK.slate, night: INK.dusk, steps: "#8a6a24", rivals: INK.plum, emails: INK.moss };
