// The blows a card would have hers strike at once, while it is held: her current from whoever strikes to whoever is hit, as
// END TURN's strikes are drawn. Regression (a stranger, 2026-12-23, of a Moray let go twice): "my ghost vanished without a
// question", and "Bosun struck a gannet, not the hunter, and died from it": who dies was marked, and never of what.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { FIG } from "../shape.tsx";
import type { Board } from "./board.ts";
import type { Measure, Pt, Way } from "./measure.ts";
import { along, swimway } from "./measure.ts";
import { struckAt } from "./stand.ts";

type Body = Pt & { readonly w: number; readonly h: number };

/** Each blow's way, in the order they land; null where nobody stands to be hit. `at`: where a figure is, and where one that comes with the card would be. */
export function swiftWays(b: Pick<Board, "swift" | "hunter">, m: Measure, at: (fig: FigureId) => Body | null, comes: ReadonlyMap<number, Pt>): readonly (Way | null)[] {
  return b.swift.map(({ who, foe }) => {
    const from = at(FIG.follower(who)) ?? { ...(comes.get(who) ?? m.wait), w: 90, h: 60 };
    const to = at(foe);
    if (to === null) return null;
    const S = { x: from.x + from.w * 0.46, y: from.y };
    const E = foe === b.hunter?.fig ? struckAt(b, m, to.w * 0.38) : { x: to.x - to.w * 0.46, y: to.y };
    const d = E.x - S.x;
    return d < 40 ? null : swimway(S, { x: S.x + d * 0.42, y: S.y }, { x: E.x - d * 0.3, y: E.y }, E);
  });
}

/** Where on its way what it is for stands, before whoever it hits; and what it takes back, by who strikes. */
export const swiftPins = (way: Way): { readonly n: Pt; readonly back: Pt } => ({ n: along(way, Math.max(way.len * 0.5, way.len - 74)), back: along(way, 44) });
