// Which copy of her track is heard (packages/shell/src/art/lean.ts). On a slow line the whole one took a third of what the
// first minute brings, from the story's pictures and the bodies of the first fight: there the lean copy plays until that
// fight is over, and the whole one, which came while she fought, comes out of the radio on the page after it. Even the
// lean one waits for the story's pictures: beside it the third of them came five seconds after its press.

import type { AudioBed, PageKind } from "../../../packages/shell/src/game.ts";
import { hasWhole, leanFirst } from "../../../packages/shell/src/art/lean.ts";

type Beds = Readonly<Record<string, AudioBed>>;
const LEAN = ".lean";

/** The beds of both copies, and which of them a page plays and fetches. `calm`: a page that hears the track through the radio, or not at all yet, where one may go over into the other. `story`: whether every picture of the story still before her is here. */
export function tuneOf(whole: Beds, lean: Beds, story: () => boolean): { readonly beds: Beds; readonly plays: (page: PageKind, calm: boolean) => string | null; readonly fetches: (page: PageKind) => readonly string[] } {
  const id = Object.keys(whole)[0] ?? null, bed = id === null ? undefined : whole[id], small = id === null ? undefined : lean[id];
  const file = bed !== undefined && "files" in bed ? bed.files[0] : undefined;
  /** Null until the track is first wanted: by then the page's own script has told how fast the line is. */
  let first: boolean | null = null, fought = false, over = false;
  return {
    beds: { ...whole, ...(small === undefined ? {} : { [id + LEAN]: small }) },
    plays(page, calm) {
      if (id === null || file === undefined) return id;
      first ??= small !== undefined && leanFirst(file);
      if (page === "fight") fought = true;
      else if (fought && calm && !over) {
        over = true;
        first = false;
        hasWhole(file);
      }
      if (first && page === "fight" && !story()) return null;
      return first ? id + LEAN : id;
    },
    fetches: (page) => (first === true && page === "fight" && story() && id !== null ? [id] : []),
  };
}
