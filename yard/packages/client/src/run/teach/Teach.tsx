// The teaching on screen (SPEC §11): the guided cellar's panel and its arrow
// in the encounter. It does not block input: the panel sits in the stage's
// open middle, off the one who speaks and off whoever fights. SPEC §11.2's margin notes are gone: on a fight they put 35 to 57 words
// on screens the owner's rule holds to 30 (screen look 3, defect 2), and on the
// board and the reward, read by eye since screen R4 (2026-12-05), every idea a
// note taught (a lead's last day and hint, the days off, the card pick) is the
// tooltip of the symbol it was about.

import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Store } from "../../shared/app/store.ts";
import { CHIP_H } from "../../shared/layout/encounter.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import type { EncounterModel } from "../../encounter/model.ts";
import { guideMarks } from "../../encounter/guide.ts";
import { handPlaces } from "../../encounter/hand-places.ts";
import { GUIDE_BEATS, guideText, nextInWords } from "./guided.ts";
import type { CardUid } from "@yard/core";
import { parseSpendPayload } from "@yard/core";

export { TEACH_CSS } from "./style.ts";

// ---------------------------------------------------------------------------
// The encounter

/** The nearest point of `r`'s edge to `p`. */
function edgePoint(r: Rect, p: { readonly x: number; readonly y: number }): { x: number; y: number } {
  return { x: Math.max(r.x, Math.min(r.x + r.w, p.x)), y: Math.max(r.y, Math.min(r.y + r.h, p.y)) };
}

/** The guided cellar's arrow, from the card to play to its target or the clip, over everything, taking no presses. */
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

/** The widest the guided panel is, at u = 1. */
const PANEL_W = 330;

/** Where the guided panel sits: in the open middle of the stage, under the run bar and the case band, between Augie and the enemies. */
function panelRect(m: EncounterModel): Rect {
  const l = m.layout;
  if (l.phone === true) {
    // The phone's margin is a press wide (encounter-phone.ts): the panel stands at the top right instead, under the bar
    // and over the cellar's rats and their chips, clear of Augie.
    const x = Math.max(l.midStage.x, l.backdrop.w * 0.4);
    const y = l.runBar.y + l.runBar.h + 6;
    const chipsTop = Math.min(...l.chips.map((c) => c.foot - CHIP_H * l.u), l.floor - l.figureH);
    return { x, y, w: l.backdrop.w - 8 - x, h: Math.max(96, chipsTop - 6 - y) };
  }
  const mid = l.midStage;
  const w = Math.min(PANEL_W * l.u, mid.w - 24 * l.u);
  return { x: mid.x + (mid.w - w) / 2, y: mid.y + 12 * l.u, w, h: mid.h - 24 * l.u };
}

/** The encounter's teaching: the guided cellar's panel, and nothing in a run. */
export function EncounterTeach(props: { readonly m: EncounterModel }) {
  const snap = useSnap();
  return snap.mode === "guided" ? <GuidePanel m={props.m} /> : null;
}

/** Names for the caption's enemy labels, as the log says them ("Sewer Rat 2"), the departed included. */
function enemyNames(store: Store): (uid: number) => string {
  return (uid) => store.enemyName(uid);
}

/** The guided cellar's panel (SPEC §11.1): the beat, the next move in words, and what the screen cannot show of it (screen R4). */
function GuidePanel(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const { m } = props;
  const r = panelRect(m);
  const frame = { x: 0, y: 0, w: m.layout.runBar.w, h: m.layout.bottom.y + m.layout.bottom.h };
  const at = snap.guideAt;
  const names = enemyNames(store);
  const marks = guideMarks(snap);
  const a = snap.suggested === null ? undefined : snap.obs?.legal.find((l) => l.key === snap.suggested)?.action;
  const spent = a?.t === "endTurn" ? parseSpendPayload(a.payload)!.spend : [];
  const staged = spent.length > 0 && spent.every((u) => snap.staging.spend.includes(u));
  const text = typeof at === "number" ? guideText(at, staged) : null;
  const next = a === undefined || snap.obs === null ? null : nextInWords(snap.obs, a, snap.staging.spend, names);
  // The arrow: from the card to play to its target, or from the next card to spend to the clip.
  const cardUid = marks?.card ?? marks?.spend[0] ?? null;
  const from = cardUid === null ? null : handPlaces(store).of(m).get(cardUid as CardUid);
  const ti = marks?.target == null ? -1 : m.pv.enemies.findIndex((e) => e.uid === marks.target);
  const to = marks === null ? null : ti >= 0 ? m.layout.enemyPlates[ti] : marks.spend.length > 0 ? m.layout.clip : marks.card !== null ? m.playPoint : null;
  return (
    <>
      <div data-region="guide" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, maxHeight: r.h, overflowY: "auto", zIndex: "var(--z-preview)" }}>
        <aside className="teach-note paper" role="note" aria-live="polite" data-guide-beat={text?.beat ?? "off"}>
          <div className="teach-kicker">TUTORIAL{text !== null ? ` ${text.beat}/${GUIDE_BEATS}` : ""}</div>
          {at === "off" ? (
            <p style={{ margin: "4px 0 0" }} data-guide-off="true">
              You're on your own now. The rats will keep coming.
            </p>
          ) : (
            <>
              {next !== null && (
                <div className="display" data-guide-next="true" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.1, margin: "4px 0" }}>
                  {next}
                </div>
              )}
              {text !== null && <p style={{ margin: 0 }}>{text.look}</p>}
            </>
          )}
        </aside>
      </div>
      {from != null && to != null && !snap.busy && <Leader from={{ x: from.x + from.w * 0.7, y: from.y + 2 }} to={to} frame={frame} />}
    </>
  );
}
