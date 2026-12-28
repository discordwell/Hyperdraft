// What the foes do to the carriages this turn, said at each carriage: the blow's own sign and number stand on the one it
// lands on, and the card of one that will be destroyed is torn. It is read off the turn as it will go (forecast.ts), the
// cards laid among it, so a card laid at the back shows at once whether it takes the blow.
//
// Regression (a player's run, 2026-12-23): four thin yellow corners stood round the carriage a foe went for, and only the
// foe said for how much. A card laid at the back as a buffer took nothing from one who goes for the hardest hitter, and
// that was seen when the carriage in the middle was gone.

import type { CSSProperties } from "react";
import type { IntentView } from "../../../packages/core/src/index.ts";
import type { IntentChip, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { IntentChipView } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import type { FoeHit, TurnAhead } from "../mechanics/train/forecast.ts";
import { chipsBy } from "./ahead.tsx";
import { isTakes } from "./shape.tsx";
import type { TextPx } from "./text.ts";

/** One thing one foe does to one carriage this turn, as its sign: a blow with its number, a boarding or a taking with none. */
export type Struck = { readonly foe: number; readonly flatcar: number; readonly chip: IntentChip };

/** A foe's blows as they come to the carriages: each at the one it is aimed at in full, and one that goes `through` at those behind with what is left of it. */
function blowsOf(hits: readonly FoeHit[], standing: ReadonlyMap<number, number>): readonly { readonly flatcar: number; readonly n: number; readonly times: number }[] {
  const at = new Map<string, { flatcar: number; n: number; times: number }>();
  const lands = (card: number, n: number): void => {
    const flatcar = standing.get(card);
    if (flatcar === undefined || n <= 0) return;
    const was = at.get(`${flatcar}:${n}`);
    if (was === undefined) at.set(`${flatcar}:${n}`, { flatcar, n, times: 1 });
    else was.times++;
  };
  for (const h of hits) {
    if (h.struck === null) continue;
    lands(h.struck, h.amount - h.none);
    let left = h.amount - h.none - h.blocked;
    for (const c of h.cars) {
      if (c.card !== h.struck) lands(c.card, left);
      left -= c.n;
    }
  }
  return [...at.values()];
}

/**
 * Every sign that stands at a carriage, in the order the foes act. `standing`: the flatcar each card of the train stands on,
 * laid or coupled. `chips`: what a foe's move is drawn with, by the foe, and by the move where it is its second of the turn;
 * null for one that stands no more, whose signs went with it.
 * Regression (two walks, 2026-12-23): the turn is shown until it has played out, and the page went blank as a foe who had
 * struck fell in it, and as the blow landed that ended the run: nobody had a place there any more.
 */
export function struckOf(a: TurnAhead | null, standing: ReadonlyMap<number, number>, chips: (foe: number, again: IntentView | null) => readonly IntentChip[] | null): readonly Struck[] {
  if (a === null) return [];
  const there = new Set(standing.values());
  return a.acts.flatMap(({ foe, move, hits, boards, takes, wears }) => {
    const its = chips(foe, move);
    if (its === null) return [];
    const tip = its.find((c) => c.glyph === "car-hit")?.tip ?? "";
    const does = (flatcar: number | null, is: (glyph: string) => boolean): readonly Struck[] => {
      const chip = its.find((c) => is(c.glyph));
      return flatcar === null || !there.has(flatcar) || chip === undefined ? [] : [{ foe, flatcar, chip }];
    };
    return [
      ...does(boards, (g) => g === "board"),
      ...blowsOf(hits, standing).map(({ flatcar, n, times }): Struck => ({ foe, flatcar, chip: { glyph: "car-hit", n, times, tip } })),
      ...does(takes, isTakes),
      // One that stands where the move would have taken it off takes this much of it.
      ...(wears === null || wears.n <= 0 || !there.has(wears.flatcar) ? [] : [{ foe, flatcar: wears.flatcar, chip: { glyph: "car-hit", n: wears.n, times: 1, tip: its.find((c) => isTakes(c.glyph))?.tip ?? "" } }]),
    ];
  });
}

/**
 * A foe's own signs once its blows stand at the carriages they land on, of the cards `aboard`: the sign alone, for whom it
 * goes. A blow that finds no carriage lands on Daisy, and keeps its number over the foe.
 */
export function movedOff<C extends Pick<IntentChip, "glyph" | "n" | "times">>(chips: readonly C[], a: TurnAhead | null, foe: number, aboard: ReadonlySet<number>): readonly C[] {
  // Those of its first move, which is the one its plate shows.
  const act = a?.acts.find((x) => x.foe === foe);
  let lands = act?.hits.filter((h) => h.struck !== null && aboard.has(h.struck)).length ?? 0;
  return chips.map((c) => {
    if (act != null && act.wears !== null && isTakes(c.glyph)) return { ...c, n: null };
    if (c.glyph !== "car-hit" || lands < c.times) return c;
    lands -= c.times;
    return { ...c, n: null, times: 1 };
  });
}

/**
 * A carriage's signs at its foot, side by side where several foes go for it. `card`: on a phone, the small card of a
 * carriage somebody stands on, which hangs under the rail; the signs stand on that then, one over the other; a press on
 * one is its own, and beside it the card's, whose carriage takes a press for it too. Regression (a picture at 844 by 390, 2026-12-23): at the carriage's foot stands what the one aboard
 * means to do, where the sky over him is too low for it, and the blow's sign lay over it. They are as large as the player
 * has the words, as far as the carriage is long; on that small card, as they are drawn.
 * `beside`: the carriage's own number stands on the left half of its foot (ahead.tsx `CarriageWork`), so these take the right.
 */
export function StruckSigns(props: { readonly signs: readonly Struck[]; readonly car: Rect; readonly card: Rect | null; readonly phone: boolean; readonly tx: TextPx; readonly beside: boolean }) {
  const { signs, car, card, phone, beside } = props;
  if (signs.length === 0) return null;
  const u = (phone ? PHONE.u : 1) * (card === null ? chipsBy(signs.map((s) => s.chip), beside ? car.w / 2 : car.w, phone, props.tx) : 1);
  const stands: CSSProperties =
    card === null
      ? { left: car.x + car.w / 2 + (beside ? 2 : 0), top: car.y + car.h, transform: `translate(${beside ? 0 : -50}%, -100%)`, gap: 4 * u }
      : { left: card.x, top: card.y, width: card.w, height: card.h, flexDirection: "column", alignItems: "flex-end", justifyContent: "flex-end", pointerEvents: "none" };
  return (
    <span data-table="" data-struck={signs[0]!.flatcar} data-tip-clear="" style={{ position: "absolute", zIndex: "var(--z-live)", display: "flex", ...stands }}>
      {signs.map((s, i) => (
        <span key={i} style={{ display: "inline-flex", pointerEvents: "auto" }}>
          <IntentChipView chip={s.chip} u={u} />
        </span>
      ))}
    </span>
  );
}

/** A torn card's two halves: the left keeps the jagged edge the right one has lost. */
const EDGE_AT = [[54, 0], [44, 14], [57, 30], [43, 47], [58, 63], [45, 80], [53, 100]] as const;
const EDGE = EDGE_AT.map(([x, y]) => `${x}% ${y}%`).join(", ");
export const TORN = {
  left: { clipPath: `polygon(-20% -20%, 54% -20%, ${EDGE}, 53% 120%, -20% 120%)`, transform: "translate(-3%, 1%) rotate(-5deg)", transformOrigin: "20% 100%" },
  right: { clipPath: `polygon(120% -20%, 54% -20%, ${EDGE}, 53% 120%, 120% 120%)`, transform: "translate(5%, 2%) rotate(7deg)", transformOrigin: "80% 100%" },
} as const;
