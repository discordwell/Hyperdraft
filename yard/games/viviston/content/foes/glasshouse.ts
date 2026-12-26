// The Shieldwall, one of the bosses of act 2: the bows of nine beaten ships side by side, and whoever stands behind them throws iron. The rule is that of 2026-12-24,
// when it was a glass house: its ids and the names in here are still those (`pane`, `glass`, `pots`).

import { type Act, type C, foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { row, strewn } from "./common.ts";

export const PANES = 9;
export const PANE = 27;
/** So many panes stand in a row. */
export const ROW = 3;
/** What the plate that is hit next still stands: all of it, or, once it is bent, what is left. */
export const paneLeft = (hull: number): number => (hull <= 0 ? 0 : ((hull - 1) % PANE) + 1);
/** Each pane, from the bow and the top on: 1 whole, 0.5 cracked, 0 gone. The first that is still there is hit next. */
export const panes = (hull: number): readonly number[] => { const gone = PANES - Math.ceil(Math.max(0, hull) / PANE); return Array.from({ length: PANES }, (_, i) => (i < gone ? 0 : i === gone && paneLeft(hull) < PANE ? 0.5 : 1)); };

/** So many rows of panes that still stand, whole or not. */
const rowsLeft = (hull: number): number => Math.ceil(Math.max(0, hull) / (ROW * PANE));
/** Whether the pane that is hit next is the last of its row, with another row behind it: on Hard the glass of the row comes down when it breaks. */
export const lastOfRow = (hull: number): boolean => rowsLeft(hull) > 1 && Math.ceil(hull / PANE) % ROW === 1;
/** What each bay gets of a row that comes down. */
export const glassOn = (c: Pick<C, "s">, f: Pick<SeenFoe, "weak">, fall: number): number => Math.max(0, Math.round(fall * c.s.hits) - f.weak);

/**
 * How do you share out a turn's hits? A pane takes whatever comes until it breaks, and what is over is lost; as the turn ends a cracked one is whole
 * again. So a great hand does no more than what is just enough, many small ones do nothing unless they are enough together, and all that they squeeze in
 * a turn is one pane. Whoever wants more than that throws, and it brings what there is to throw: lumps of iron, one
 * more each turn. One alone breaks no pane, two in the same turn do, or one and a few hands. A hand that takes one out of the air has it to throw in the next
 * turn, unless it stops a blade with it, for that breaks it; and held still, the ship throws none.
 * Counted on Hard, 2026-12-24: a pane of 18 asks nothing, the first hands alone lost 3 of 43 fights; and with three bays cut a turn, 20 of 51 who go by looks were ended.
 * On Hard a row of panes is all that goes in a turn, and its glass comes down on her whole side in the next: when is she ready for the last pane of a row? It broke in three
 * turns there, held from the second on, and had asked nothing. It does nothing else in the turn in which its glass falls, and begins again with one planter: so a fight that is
 * longer for it costs who goes by looks no more than before (counted, asked for so, 2026-12-24).
 */
export const glasshouse = foe({
  act: 2, hull: PANES * PANE, tally: true, pull: 20, wreck: 18, parts: CARRIES.glasshouse, frees: "obuya",
  n: { of: PANES, pane: PANE, pot: 9, pots: 1, most: 5, cut: 9, bays: 2, row: ROW, fall: 0 },
  text: /* asked for so, 2026-12-23: after it one knows what happens in a turn */ "Its {of:word} plates break one by one, each when it's hit for {pane} in one turn. If a plate only bends, it's welded whole again by next turn, caught or not. Every turn it throws one more lump of iron, up to {most:word}: grab them, and throw them back.", lobs: "Iron",
  hard: {
    // Whoever met it for the first time was ended by the glass on top of the blades: it asks the same of her, and each of them takes less (asked for so, 2026-12-25).
    pieces: PANES / ROW, pull: 19, n: { fall: 8, cut: 5.5, pot: 10 },
    text: "Its {of:word} plates break one by one, each when it's hit for {pane} in one turn. If a plate only bends, it's welded whole again by next turn. No more than a row of {row:word} breaks in a turn. The turn after, that row falls on every bay, caught or not, and then it starts again with one lump of iron. Every turn it throws one more, up to {most:word}: grab them, and throw them back.",
  },
  plan: (f, turn, roll, n): readonly Act[] => {
    const nth = turn - Number(f.memo["fell"] ?? 0), pots = strewn(roll, Math.min(n.most, n.pots - 1 + nth), n.pot, "lob").map((a): Act => ({ ...a, blunt: true }));
    return nth === 1 ? pots : [...pots, ...row(roll, n.bays, n.cut)];
  },
  on: {
    hurts: (_c, f, _n, x) => Math.min(x, paneLeft(f.hull)),
    // The glass is on its way from the moment the row is gone, and what is on its way is all that a ship does in that turn (`aim`).
    hurt: (c, f, n, x) => {
      if (n.fall === 0 || f.hull <= 0 || rowsLeft(f.hull) === rowsLeft(f.hull + x)) return;
      c.memo(f, "fell", c.s.turn + 1);
      c.setActs(f, [...f.acts, ...Array.from({ length: c.s.wounds.length }, (_, rib): Act => ({ t: "shot", rib, n: glassOn(c, f, n.fall), in: 1, always: true }))]);
    },
    night: (c, f) => { const short = PANE - paneLeft(f.hull); if (f.hull > 0 && short > 0) c.mendFoe(f, short); },
  },
});
