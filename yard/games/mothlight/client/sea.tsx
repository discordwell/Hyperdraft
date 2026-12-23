// The sea in 3D (crossing.tsx), as the page reads it: a part of the script of its own, fetched once the title has drawn
// (the shell's cinema/later.tsx). One stage of it lies under every page of the game (views.tsx `behind`). Until it is here
// the title stands on its painted sky and the pages on a painted coast (shore.tsx), and a fight says it is loading.

import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";

const SEA = later(() => import("./crossing.tsx"));

export const Crossing = laterTheatre(SEA, (m) => m.Crossing);

/** Whether the sea itself is drawn behind the page now, so the page paints no coast of its own. */
export function useSea(): boolean {
  const own = useOwnStage(), { it } = useLater(SEA);
  return own && it !== null;
}
