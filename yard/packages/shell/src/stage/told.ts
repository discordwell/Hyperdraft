// Who stands in their place, as the page was last told (game.ts `StageProps.onPresent`), for either stage: a figure's
// plate, its health and its intent fade in from then, on the page's own clock (ui/presence.ts). And how far those are from
// theirs who go from one place to another (`StageProps.onAway`).

import type { Away, Clock, FigureId, StageProps } from "../game.ts";
import { ARRIVE_FADE_MS } from "../ui/presence.ts";

/** A frame or two of the page's after the tell, for React to draw the parts it fades in. */
const TELL_FRAMES_MS = 34;

export class Told {
  private ids = "";
  /** When, on the page's clock, the page was last told a figure came to stand. */
  private at = Number.NEGATIVE_INFINITY;
  private readonly clock: Pick<Clock, "now">;
  private readonly onPresent: (ids: readonly FigureId[]) => void;
  /** Whether any was on its way at the last word of it. */
  private any = false;

  constructor(clock: Pick<Clock, "now">, onPresent: (ids: readonly FigureId[]) => void) {
    this.clock = clock;
    this.onPresent = onPresent;
  }

  /** Tells the page how far each on its way still is from its place, and once more when the last has come to it. */
  carry(away: ReadonlyMap<FigureId, Away>, onAway: StageProps["onAway"]): void {
    if (away.size > 0 || this.any) onAway?.(away);
    this.any = away.size > 0;
  }

  /** Tells the page who stands in their place now, where that is news to it. */
  tell(ids: readonly FigureId[]): boolean {
    const key = ids.join("|");
    if (key === this.ids) return false;
    const was = new Set(this.ids === "" ? [] : this.ids.split("|"));
    if (ids.some((id) => !was.has(id))) this.at = this.clock.now();
    this.ids = key;
    this.onPresent(ids);
    return true;
  }

  /**
   * Whether the page has been told that these stand, and the parts of the last to come have had their fade since: the
   * page is at rest only then. Regression (ask T7-rest-bare, the second game's slice, 2026-12-11): in 2 of 14 Works on
   * Hard at 1024 the page reported rest with the walked foes' plates, health and intents at opacity 0, and they came up
   * 0.2 s later: the stage tells the page who stands only as it draws a frame, and the page's fade runs on the page's
   * own clock from then. Again on the 3D stage, which had no such rule of its own (gfx/input/rest.spec.ts, 2026-12-22).
   */
  shown(ids: readonly FigureId[]): boolean {
    return !this.tell(ids) && this.clock.now() - this.at >= ARRIVE_FADE_MS + TELL_FRAMES_MS;
  }
}
