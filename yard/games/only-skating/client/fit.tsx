// What a part offered would do for the deck she holds (mechanics/line/fit.ts), under its words where she chooses one: her
// deck as a strip of small cards, those it works with lit in their kind's colour and counted, and for a part that goes by
// her coin, her debts or how few cards she has, what it would do as she stands.

import type { ReactNode } from "react";
import { game } from "../content/index.ts";
import type { Fit } from "../mechanics/line/fit.ts";
import { fitOf, heldOf } from "../mechanics/line/fit.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { SkateObs } from "./shape.tsx";
import { KIND_INK } from "./skin.tsx";

/** What each part would do for her run as a page shows it. */
export function fitsOf(o: Pick<SkateObs, "run" | "gods">): (relic: string) => Fit | null {
  const blessings = o.gods.places.filter((p) => p.blessing !== null).length;
  const held = heldOf(o.run.deck, { coin: o.run.gold, debts: o.gods.owed.length, blessings });
  const t = lineTuning(game);
  return (relic) => fitOf(relic, held, t);
}

/** The words a reader who sees no strip is given. */
export const fitSaid = (f: Fit): string => [f.each.length === 0 ? "" : `${f.lit} of your ${f.each.length} cards.`, f.now === null ? "" : `Now: ${f.now}.`].filter((s) => s !== "").join(" ");

const PIP = { desk: { w: 9, h: 13, gap: 3 }, phone: { w: 5, h: 8, gap: 2 } } as const;

/** The strip, and what the part would do now; nothing for a part that goes by neither. */
export function FitStrip(props: { readonly fit: Fit | null; readonly phone?: boolean; readonly left?: boolean }): ReactNode {
  const { fit } = props;
  if (fit === null) return null;
  const pip = props.phone === true ? PIP.phone : PIP.desk;
  const side = props.left === true ? "flex-start" : "center";
  return (
    <span data-fit={`${fit.lit}/${fit.each.length}`} role="img" aria-label={fitSaid(fit)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: side, columnGap: 10, rowGap: 4, maxWidth: "100%" }}>
      {fit.each.length > 0 && (
        <>
          <span style={{ display: "flex", flexWrap: "wrap", justifyContent: side, gap: pip.gap, minWidth: 0 }}>
            {fit.each.map((c, i) => (
              <span key={i} style={{ width: pip.w, height: pip.h, boxSizing: "border-box", borderRadius: 2, ...(c.lit ? { background: c.kind === null ? "var(--paper)" : KIND_INK[c.kind] } : { border: "1px solid currentColor", opacity: 0.35 }) }} />
            ))}
          </span>
          <span className="display" style={{ fontSize: props.phone === true ? "var(--fs-sm)" : "var(--fs-md)", whiteSpace: "nowrap" }}>
            {fit.lit} of {fit.each.length}
          </span>
        </>
      )}
      {fit.now !== null && (
        <span className="display" style={{ fontSize: props.phone === true ? "var(--fs-sm)" : "var(--fs-md)", whiteSpace: "nowrap" }}>
          Now: {fit.now}
        </span>
      )}
    </span>
  );
}
