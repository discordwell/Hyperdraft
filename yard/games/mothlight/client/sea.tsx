// The sea in 3D (crossing.tsx), as the page reads it: a part of the script of its own, fetched once the title has drawn
// (the shell's cinema/later.tsx). One stage of it lies under every page of the game (views.tsx `behind`). Until it is here
// the title stands on its painted sky and the pages on a painted coast (shore.tsx), and a fight says it is loading.

import { useEffect, useState, useSyncExternalStore } from "react";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";
import { homeStands, onHome, onSeaDrawn, seaDrawn } from "./drawn.ts";

const SEA = later(() => import("./crossing.tsx"));

export const Crossing = laterTheatre(SEA, (m) => m.Crossing);

/** Whether the sea itself is drawn behind the page now, so the page paints no coast of its own. Its script comes some while before its first picture does. */
export function useSea(): boolean {
  const own = useOwnStage(), { it } = useLater(SEA), drawn = useSyncExternalStore(onSeaDrawn, seaDrawn, seaDrawn);
  return own && it !== null && drawn;
}

/** How long the painting takes to go off the sea (road/skin/look.ts `road-goes`), in ms. */
const GOES_MS = 950;
/** Whether the last page of a run won stands on the sea now: `home`; and `late`: it opened on its painting, which is going off it. */
export function useHome(): { readonly home: boolean; readonly late: boolean } {
  const sea = useSea(), stands = useSyncExternalStore(onHome, homeStands, () => false), home = sea && stands, [painted, goes] = useState(!home), late = home && painted;
  useEffect(() => {
    if (!late) return;
    const gone = setTimeout(() => goes(false), GOES_MS);
    return () => clearTimeout(gone);
  }, [late]);
  return { home, late };
}
