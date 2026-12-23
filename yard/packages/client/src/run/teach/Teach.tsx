// The lesson's words on the fight's own screen: what to do, then what came of it, and Skip at every moment. The fight
// under them is a real one (course.ts); once its turn is played it takes no more presses. The arrow shows a hand that
// does not know yet how a card is played or spent.

import { useEffect, useRef } from "react";
import type { CardUid } from "@yard/core";
import { RECORD_NOTICE } from "@yard/protocol";
import type { SymbolName } from "../../shared/theme/symbols.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { CHIP_H } from "../../shared/layout/encounter.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { Sym } from "../../shared/ui/Sym.tsx";
import type { EncounterModel } from "../../encounter/model.ts";
import { guideMarks } from "../../encounter/guide.ts";
import { handPlaces } from "../../encounter/hand-places.ts";
import { again, endsInNewRun, finish, leave, lessonNow, next } from "./course.ts";

export { TEACH_CSS } from "./style.ts";

/** The nearest point of `r`'s edge to `p`. */
function edgePoint(r: Rect, p: { readonly x: number; readonly y: number }): { x: number; y: number } {
  return { x: Math.max(r.x, Math.min(r.x + r.w, p.x)), y: Math.max(r.y, Math.min(r.y + r.h, p.y)) };
}

/** The arrow from the card to play to its target or the clip, over everything, taking no presses. */
function Leader(props: { readonly from: { readonly x: number; readonly y: number }; readonly to: Rect; readonly frame: Rect }) {
  const end = edgePoint(props.to, props.from);
  const f = props.frame;
  const mx = (props.from.x + end.x) / 2;
  const my = Math.min(props.from.y, end.y) - 30;
  const d = `M${props.from.x} ${props.from.y} Q${mx} ${my} ${end.x} ${end.y}`;
  return (
    <svg data-teach-leader="true" width={f.w} height={f.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: "var(--z-flight)", overflow: "visible" }} aria-hidden="true">
      <path d={d} style={{ fill: "none", stroke: "var(--spot)", strokeWidth: 3, strokeDasharray: "6 5" }} />
      <circle cx={end.x} cy={end.y} r={6} style={{ fill: "var(--spot)" }} />
    </svg>
  );
}

/** The widest the words are, at u = 1. */
const PANEL_W = 380;

/** Where the words stand, the same in every position: in the stage's open middle, off Augie's side of it, under the case band. */
function panelRect(m: EncounterModel): Rect {
  const l = m.layout;
  if (l.phone === true) {
    // The phone's margin is a press wide (encounter-phone.ts): the words stand at the top right instead, under the bar and
    // over the foes and their chips, clear of Augie.
    const x = Math.max(l.midStage.x, l.backdrop.w * 0.4);
    const y = l.runBar.y + l.runBar.h + 6;
    const chipsTop = Math.min(...l.chips.map((c) => c.foot - CHIP_H * l.u), l.floor - l.figureH);
    return { x, y, w: l.backdrop.w - 8 - x, h: Math.max(96, chipsTop - 6 - y) };
  }
  const mid = l.midStage;
  return { x: mid.x + 12 * l.u, y: mid.y + 12 * l.u, w: Math.min(PANEL_W * l.u, mid.w - 24 * l.u), h: mid.h - 24 * l.u };
}

/** A line with the symbols in it drawn: `{lips}`. */
function Line(props: { readonly text: string }) {
  return props.text.split(/\{(\w+)\}/).map((t, i) => (i % 2 === 1 ? <Sym key={i} name={t as SymbolName} size={20} label={t} style={{ verticalAlign: "-0.2em" }} /> : t));
}

/** The words of the lesson over the encounter, and nothing in a run. */
export function EncounterTeach(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const now = lessonNow(store, snap);
  // While the turn plays out the words before it stand: what came of it is said once it has been seen.
  const last = useRef<typeof now>(null);
  if (!snap.busy) last.current = now;
  const said = last.current ?? now;
  const over = said !== null && said.right !== null;
  const go = said?.right === false ? again : next;
  // The turn is played: a key goes on, and nothing else of the fight answers one.
  useEffect(() => {
    if (!over) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || store.getSnapshot().drawer !== null || e.key === "Escape" || e.key === "Tab") return;
      e.stopImmediatePropagation();
      if (e.key !== "Enter" && e.key !== " " && e.key.toLowerCase() !== "e") return;
      e.preventDefault();
      go(store);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [over, go, store]);
  if (said === null) return null;
  const { m } = props;
  const { lesson, right } = said;
  const r = panelRect(m);
  const frame = { x: 0, y: 0, w: m.layout.runBar.w, h: m.layout.bottom.y + m.layout.bottom.h };
  const marks = guideMarks(snap);
  const cardUid = marks?.card ?? marks?.spend[0] ?? null;
  const from = cardUid === null ? null : handPlaces(store).of(m).get(cardUid as CardUid);
  const ti = marks?.target == null ? -1 : m.pv.enemies.findIndex((e) => e.uid === marks.target);
  const to = marks === null ? null : ti >= 0 ? m.layout.enemyPlates[ti] : marks.spend.length > 0 ? m.layout.clip : marks.card !== null ? m.playPoint : null;
  // After the last position the ways out are the run and the title.
  const end = over && said.at + 1 === said.of;
  const text = right === null ? lesson.asks : right ? lesson.answer : lesson.wrong;
  return (
    <>
      {over && <div data-region="lesson-over" style={{ position: "absolute", inset: 0, zIndex: "var(--z-preview)" }} />}
      <div data-region="guide" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, maxHeight: r.h, zIndex: "var(--z-preview)" }}>
        <aside className="teach-note paper" role="note" aria-live="polite" data-lesson={said.at + 1} data-right={right === null ? undefined : String(right)}>
          <div className="teach-kicker">
            {said.at + 1} OF {said.of}
            {!end && (
              <button type="button" className="teach-skip" data-control="lesson-skip" onClick={() => leave(store)}>
                SKIP
              </button>
            )}
          </div>
          <p>
            <Line text={text} />
          </p>
          {right !== null && (
            <div className="row teach-row">
              {right === false && (
                <button type="button" className="spot-fill" data-control="lesson-again" onClick={() => again(store)}>
                  AGAIN
                </button>
              )}
              <button type="button" className={right ? "spot-fill" : undefined} data-control="lesson-next" onClick={() => next(store)}>
                {!end ? "NEXT" : endsInNewRun(store) ? "NEW RUN" : "BACK TO THE RUN"}
              </button>
              {end && (
                <button type="button" data-control="lesson-title" onClick={() => finish(store, "title")}>
                  TITLE
                </button>
              )}
            </div>
          )}
          {/* The new-run page says it once (NewRun.tsx), and this way does not come by there. */}
          {end && endsInNewRun(store) && store.recordNotice && (
            <p className="serif teach-small" data-region="record-notice">
              {RECORD_NOTICE}
            </p>
          )}
        </aside>
      </div>
      {from != null && to != null && !snap.busy && <Leader from={{ x: from.x + from.w * 0.7, y: from.y + 2 }} to={to} frame={frame} />}
    </>
  );
}
