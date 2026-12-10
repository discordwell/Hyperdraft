// The run page of a map of branching paths, for the plants of `screen.map-shows-ahead`: the contract page's map frame
// (base.ts `BASE_V2_IDS.map`, read by the shell's walker), every stop and path ahead drawn, each stop with its kind's
// word as its label and tooltip. `mapFrame()` is that page as it was read: the check passes it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import { GRID_NAMES } from "../../checks/screen/facts.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

export type MapPage = Mutable<FrameFactsV2>;

/** The contract page's map frame, changed at every size by `change` (a copy of the page each time). */
export function mapFrame(id: string, change: (page: MapPage) => void = () => {}): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("map") as Mutable<BaseFrame<FrameFactsV2>>;
  f.id = id;
  for (const size of GRID_NAMES) change(f.pages[size] as MapPage);
  return f as BaseFrame<FrameFactsV2>;
}
