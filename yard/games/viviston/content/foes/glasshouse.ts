// The Glasshouse, one of the bosses of act 2: nine panes of glass, and whoever lives behind them throws all the same (asked for so, 2026-12-24).

import { type Act, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { row, strewn } from "./common.ts";

export const PANES = 9;
export const PANE = 27;
/** What the pane that is hit next still stands: all of it, or, once it is cracked, what is left. */
export const paneLeft = (hull: number): number => (hull <= 0 ? 0 : ((hull - 1) % PANE) + 1);
/** Each pane, from the bow and the top on: 1 whole, 0.5 cracked, 0 gone. The first that is still there is hit next. */
export const panes = (hull: number): readonly number[] => { const gone = PANES - Math.ceil(Math.max(0, hull) / PANE); return Array.from({ length: PANES }, (_, i) => (i < gone ? 0 : i === gone && paneLeft(hull) < PANE ? 0.5 : 1)); };

/**
 * How do you share out a turn's hits? A pane takes whatever comes until it breaks, and what is over is lost; as the turn ends a cracked one is whole
 * again. So a great hand does no more than what is just enough, many small ones do nothing unless they are enough together, and all that they squeeze in
 * a turn is one pane. Whoever wants more than that throws, and it brings what there is to throw: whoever lives in a glass house throws its planters, one
 * more each turn. One alone breaks no pane, two in the same turn do, or one and a few hands. A hand that takes one out of the air has it to throw in the next
 * turn, unless it stops a blade with it, for that breaks it; and held still, the ship throws none.
 * Counted on Hard, 2026-12-24: a pane of 18 asks nothing, the first hands alone lost 3 of 43 fights; and with three bays cut a turn, 20 of 51 who go by looks were ended.
 */
export const glasshouse = foe({
  act: 2, hull: PANES * PANE, tally: true, pull: 20, wreck: 18, parts: CARRIES.glasshouse, frees: "obuya",
  n: { of: PANES, pane: PANE, pot: 9, pots: 1, most: 5, cut: 9, bays: 2 },
  text: /* asked for so, 2026-12-23: after it one knows what happens in a turn */ "Its {of:word} panes break one by one, each when it's hit for {pane} in one turn. If a pane only cracks, it's whole again next turn, caught or not. Every turn it throws one more planter, up to {most:word}: grab them, and throw them back.", lobs: "Planter",
  plan: (_f, turn, roll, n): readonly Act[] => {
    const pots = strewn(roll, Math.min(n.most, n.pots - 1 + turn), n.pot, "lob").map((a): Act => ({ ...a, blunt: true }));
    return turn === 1 ? pots : [...pots, ...row(roll, n.bays, n.cut)];
  },
  on: {
    hurts: (_c, f, _n, x) => Math.min(x, paneLeft(f.hull)),
    night: (c, f) => { const short = PANE - paneLeft(f.hull); if (f.hull > 0 && short > 0) c.mendFoe(f, short); },
  },
});
