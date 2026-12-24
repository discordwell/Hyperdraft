// The tutorial's words on the fight's own screen: what to do, then what came of it, and LEAVE at every moment. The fight
// under them is a real one (course.ts); once its turn is played it takes no more presses. The arrow shows a hand that
// does not know yet how a card is played or spent.

import { useEffect, useRef } from "react";
import type { CardUid } from "@yard/core";
import type { SymbolName } from "../../shared/theme/symbols.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { closedAt } from "../../shared/layout/closed.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { signsOf } from "../../shared/ui/Corner.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import type { EncounterModel } from "../../encounter/model.ts";
import { guideMarks } from "../../encounter/guide.ts";
import { handPlaces } from "../../encounter/hand-places.ts";
import { again, finish, lessonNow, next, onwardOf } from "./course.ts";
import { LeaveTutorial } from "./Leave.tsx";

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

/**
 * Where the words stand, the same in every position: in the stage's open middle, off Augie's side of it, under the case
 * band. Once the case has closed its file lies across the middle with the stamp on it, and they stand under both.
 * Regression (a new player, 2026-12-23): the last words of four positions of six lay under them and could not be read.
 */
export function panelRect(m: Pick<EncounterModel, "layout">, closed: boolean): Rect {
  const l = m.layout;
  if (closed) {
    const { file, stamp } = closedAt(l.backdrop, true);
    const y = file.y + file.h + stamp.letters * 0.35;
    // On a phone they reach as far as the stamp, half of it 2.4 letters long.
    const w = l.phone === true ? stamp.x - 2.5 * stamp.letters - 8 - file.x : PANEL_W * l.u;
    // On a desk off the middle, where a foe who is left stands.
    return { x: l.phone === true ? file.x : l.backdrop.w / 2 - w, y, w, h: l.bottom.y + l.bottom.h - y - 8 };
  }
  if (l.phone === true) {
    // The room between Augie and the first of the foes, under the band and the sign at the door.
    const y = l.caseBand.y + l.caseBand.h + 4;
    return { x: l.backdrop.w * 0.22, y, w: l.backdrop.w * 0.36, h: l.bottom.y - 4 - y };
  }
  const mid = l.midStage;
  return { x: mid.x + 12 * l.u, y: mid.y + 12 * l.u, w: Math.min(PANEL_W * l.u, mid.w - 24 * l.u), h: mid.h - 24 * l.u };
}

/** A line with the symbols in it drawn: `{lips}`. */
function Line(props: { readonly text: string }) {
  return props.text.split(/\{(\w+)\}/).map((t, i) => (i % 2 === 1 ? <Sym key={i} name={t as SymbolName} size={20} label={t} style={{ verticalAlign: "-0.2em" }} /> : t));
}

/**
 * While a lesson waits for NEXT its fight takes no press, and everything in it still explains itself under the pointer.
 * Regression (a player's first half hour, 2026-12-23): a sheet lay over it all, so a sign the turn had just brought
 * could not be asked what it was.
 */
function Rests() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fight = ref.current?.parentElement;
    if (fight == null) return;
    const swallow = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-region=guide]") !== null) return;
      e.stopPropagation();
      e.preventDefault();
    };
    for (const k of PRESSES) fight.addEventListener(k, swallow, true);
    return () => PRESSES.forEach((k) => fight.removeEventListener(k, swallow, true));
  }, []);
  return <span ref={ref} hidden data-region="lesson-rests" />;
}
const PRESSES = ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "dblclick", "contextmenu"] as const;

/** The words of the tutorial over the encounter, and nothing in a run. */
export function EncounterTeach(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const now = lessonNow(store, snap);
  // What came of a turn is said once it has been seen; while it plays out nothing is said, and the board has the page.
  const last = useRef<typeof now>(null);
  if (!snap.busy) last.current = now;
  const said = last.current ?? now;
  const playing = said !== now && now !== null && now.right !== null;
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
  const r = panelRect(m, over && snap.obs?.screen.view !== "encounter");
  const frame = { x: 0, y: 0, w: m.layout.backdrop.w, h: m.layout.bottom.y + m.layout.bottom.h };
  const marks = guideMarks(snap);
  const cardUid = marks?.card ?? marks?.spend[0] ?? null;
  const from = cardUid === null ? null : handPlaces(store).of(m).get(cardUid as CardUid);
  const ti = marks?.target == null ? -1 : m.pv.enemies.findIndex((e) => e.uid === marks.target);
  const to = marks === null ? null : ti >= 0 ? m.layout.enemyPlates[ti] : marks.spend.length > 0 ? m.layout.clip : marks.card !== null ? m.playPoint : null;
  // After the last position the way out is the one button.
  const end = over && said.at + 1 === said.of;
  const phone = m.layout.phone === true;
  const text = right === null ? ((phone ? lesson.taps : undefined) ?? lesson.asks) : right ? lesson.answer : lesson.wrong;
  // On a phone the card he has picked up stands where the words do, with its PLAY and SPEND beside it, and lies over them.
  // Regression (a new player's phone, 2026-12-24): the words lay over PLAY, and nothing in sight played the card.
  const raised = phone && !over && snap.selected !== null;
  return (
    <>
      {over && (snap.obs?.screen.view === "encounter" ? <Rests /> : <div data-region="lesson-over" style={{ position: "absolute", inset: 0, zIndex: "var(--z-preview)" }} />)}
      <div data-region="guide" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, maxHeight: r.h, zIndex: raised ? "calc(var(--z-preview) - 1)" : "var(--z-preview)" }}>
        <aside className="teach-note paper" role="note" aria-live="polite" data-lesson={said.at + 1} data-right={right === null ? undefined : String(right)}>
          <div className="teach-kicker">
            <span>
              TUTORIAL <span className="teach-at">{said.at + 1} OF {said.of}</span>
            </span>
            {!end && (!phone || over) && <LeaveTutorial />}
          </div>
          {!playing && (
            <p>
              <Line text={text} />
            </p>
          )}
          {right !== null && (
            <div className="row teach-row">
              {right === false && (
                <button type="button" className="spot-fill" data-control="lesson-again" onClick={() => again(store)}>
                  AGAIN
                </button>
              )}
              <button type="button" className={right ? "spot-fill" : undefined} data-control="lesson-next" onClick={() => next(store)}>
                {!end ? "NEXT" : onwardOf(store) === "run" ? "BACK TO THE RUN" : "TITLE"}
              </button>
              {end && onwardOf(store) === "run" && (
                <button type="button" data-control="lesson-title" onClick={() => finish(store, "title")}>
                  TITLE
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
      {/* On a phone the way out hangs left of the corner's signs, where no card he picks up comes, until the case closes and its file comes to the middle: then it stands in the words, as at the desk. Regression (a look at a phone, 2026-12-24): the third and the fourth card lay over it. */}
      {!end && phone && !over && (
        <div className="teach-out" style={{ right: `calc(var(--tabs-right) + ${signsOf(snap, true).length} * (var(--tab-w) + var(--tab-gap)))` }}>
          <LeaveTutorial />
        </div>
      )}
      {from != null && to != null && !snap.busy && <Leader from={{ x: from.x + from.w * 0.7, y: from.y + 2 }} to={to} frame={frame} />}
    </>
  );
}
