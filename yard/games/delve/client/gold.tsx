// The King in gold on the page (2026-12-24; mechanics/course/foes/kinggold.ts). His one number stands on his breastplate
// and nowhere a second time: over his head is only what his move does with it. While she lays cards it is what the turn as
// laid leaves it at when he strikes, so it falls with each card that is too small; while the turn is replayed it is what
// has happened so far.

import { useEffect, useRef } from "react";
import type { FigureId, Intent } from "../../../packages/shell/src/game.ts";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { GOLD } from "../content/act3/index.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { usePace } from "./lively.ts";
import type { CourseView, Model } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { FIELD } from "./skin/gilded.ts";
import type { Placed } from "./table.tsx";
import { foesDid, pageObs } from "./table.tsx";

type FoeSeen = CourseView["foes"][number];
const wearsGold = (f: FoeSeen | undefined): f is FoeSeen & { readonly n: number } => f?.ask === "kinggold" && f.n !== undefined;
const NUMBERED: ReadonlySet<FoeSign["kind"]> = new Set<FoeSign["kind"]>(["chips", "patched", "gilds"]);
const hisNumbers = (signs: readonly FoeSign[], uid: number): readonly FoeSign[] => signs.filter((s) => s.foe === uid && NUMBERED.has(s.kind));

/** The number he strikes with in the turn as laid: before he hangs more gold on after his move. Null for any other foe. */
export function goldAhead(f: FoeSeen | undefined, will: readonly FoeSign[]): number | null {
  if (!wearsGold(f)) return null;
  const his = hisNumbers(will, f.uid), after = his.findIndex((s) => s.kind === "gilds");
  return (after < 0 ? his : his.slice(0, after)).at(-1)?.n ?? f.n;
}

/** The number on his breastplate as the page stands. Null for any other foe. */
export function goldShown(m: Pick<Model, "obs" | "shown" | "view">, f: FoeSeen | undefined): number | null {
  if (!wearsGold(f)) return null;
  const done = foesDid(m), runs = (m.view?.fired ?? 0) > 0 || done.length > 0;
  return runs ? (hisNumbers(done, f.uid).at(-1)?.n ?? f.n) : goldAhead(f, pageObs(m)?.turn?.after.signs ?? []);
}

/** How many of the strokes on his breastplate are filled as the page stands: the hits on him in this Work, as laid or as far as it has run (2026-12-24, as asked). */
export function strokesShown(m: Pick<Model, "obs" | "shown" | "view">, f: FoeSeen | undefined): number {
  if (!wearsGold(f)) return 0;
  const done = foesDid(m), runs = (m.view?.fired ?? 0) > 0 || done.length > 0;
  return (runs ? done : (pageObs(m)?.turn?.after.signs ?? [])).filter((s) => s.foe === f.uid && s.kind === "struck").at(-1)?.n ?? 0;
}

/** His move over his head without the number on his breastplate: a sign for each blow. A blow of another size, as when he is Blinded, keeps its number. */
export const bareBlow = (over: Intent | null, gold: number | null): Intent | null =>
  over === null || gold === null ? over : { ...over, chips: over.chips.flatMap((c) => (c.n === gold ? Array.from({ length: c.times }, () => ({ ...c, n: null, times: 1 })) : [c])) };

/** A stroke under his number, in parts of his height. */
const STROKE = { w: 4.2 / 71, h: 2.4 / 71 } as const;
const GOLD_CSS = `@keyframes delve-gold-falls{0%{transform:translateY(-45%)}100%{transform:none}}@keyframes delve-gold-rises{0%{transform:scale(1.5)}100%{transform:none}}`;

export function Breastplate(props: { readonly figure: FigureId; readonly n: number; readonly struck: number; readonly at: Pick<Placed, "feet" | "height">; /** The least its number is drawn at, in design px. */ readonly least: number }) {
  const { n, struck, at, least } = props, h = at.height, w = Math.max(9, STROKE.w * h), tall = Math.max(5, STROKE.h * h), px = Math.max(least, FIELD.h * h * 0.9), pace = usePace(), was = useRef(n), arrived = useAlong(props.figure);
  const moves = n === was.current || pace <= 0 ? undefined : `${n < was.current ? "delve-gold-falls" : "delve-gold-rises"} ${Math.round(190 * pace)}ms ease-out`;
  useEffect(() => void (was.current = n), [n]);
  return (
    <span data-gold={props.figure} data-gold-n={n} data-gold-struck={struck} role="img" aria-label={`Gold ${n}. Struck ${struck} of ${GOLD.strikes} times`} className="display" style={{ position: "absolute", left: at.feet.x + FIELD.x * h, top: at.feet.y - FIELD.y * h, minWidth: FIELD.w * h, height: Math.max(FIELD.h * h, px * 1.05), boxSizing: "border-box", padding: "0 3px", display: "grid", placeItems: "center", transform: `translate(-50%, -50%) skewY(${FIELD.lean}deg)`, background: INK.coal, color: INK.gold, fontSize: px, lineHeight: 1, pointerEvents: "none", ...arrivedStyle(arrived) }}>
      <style>{GOLD_CSS}</style>
      <span key={n} style={{ display: "block", animation: moves }}>{n}</span>
      <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "100%", padding: `0 2px ${Math.round(tall * 0.5)}px`, display: "flex", justifyContent: "center", gap: Math.max(2, w * 0.3), background: INK.coal }}>
        {Array.from({ length: GOLD.strikes }, (_, i) => (
          <span key={i} style={{ width: w, height: tall, boxSizing: "border-box", border: `${Math.max(1, Math.round(tall / 6))}px solid ${INK.gold}`, background: i < struck ? INK.gold : "transparent" }} />
        ))}
      </span>
    </span>
  );
}
