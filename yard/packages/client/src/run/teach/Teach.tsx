// The teaching on screen (SPEC §11): the guided cellar's panel and its arrow
// in the encounter, and margin notes on the board and on the card reward.
// Neither blocks input: the panel sits in the stage's left margin and a note
// in a run screen's spare row, and only their links take presses. A played
// encounter carries no margin note (screen look 3, defect 2, 2026-12-05): the
// owner's word rule holds every settled screen of a fight to 30 words, and a
// note put 35 to 57 there; what a note said is in the tooltips of what it was
// about.

import type { CSSProperties } from "react";
import { useEffect } from "react";
import { wineCellarExample } from "@yard/content-noir";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Snapshot, Store } from "../../shared/app/store.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { rulePage } from "../../shared/ui/card/keywords.ts";
import { skin } from "../../shared/theme/skin.ts";
import type { EncounterModel } from "../../encounter/model.ts";
import { guideMarks } from "../../encounter/guide.ts";
import { guideText, nextInWords } from "./guided.ts";
import type { NoteAnchor, NoteFacts } from "./notes.ts";
import { dueNote, noteDef, noteTurn } from "./notes.ts";

export { TEACH_CSS } from "./style.ts";

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

/** One margin note on a run screen's spare row: the sentences, then the rules they quote and the example and wiki links (SPEC §11.2). */
export function NoteCard(props: { readonly id: string; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const def = noteDef(props.id);
  if (def === null) return null;
  return (
    <aside className="teach-note paper margin-note" data-note={def.id} role="note" aria-label={`Margin note: ${def.text}`} style={{ fontSize: "var(--fs-xs)", padding: "3px 8px", ...props.style }}>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
        <span style={{ flex: 1 }}>
          {def.text}
          <span className="teach-links" style={{ display: "inline-flex", margin: "0 0 0 10px", fontSize: "var(--fs-xs)" }}>
            <span>
              {def.rules.length === 1 ? "RULE " : "RULES "}
              {def.rules.map((n, i) => (
                <span key={n}>
                  {i > 0 ? ", " : ""}
                  <a href={wiki(rulePage(n))} target="_blank" rel="noreferrer">
                    {n}
                  </a>
                </span>
              ))}
            </span>
            {/* SPEC §11.2's WATCH THE EXAMPLE plays it in a theatre over the stage; here it opens the wiki's page for the
                example, which shows each action with the captions its checks write. */}
            {def.example !== null && (
              <a href={wiki(`examples/${def.example}.html`)} target="_blank" rel="noreferrer" data-note-example={def.example}>
                SEE THE EXAMPLE ↗
              </a>
            )}
          </span>
        </span>
        <button type="button" className="teach-close" data-control="close-note" aria-label="Close the note" onClick={() => store.closeNote()}>
          ×
        </button>
      </div>
    </aside>
  );
}

/**
 * Shows the note due now, at most one new one per turn, and returns the note on screen for this turn.
 * `facts` is null while a replay runs or when the screen has no notes.
 */
export function useMarginNote(facts: NoteFacts | null): { readonly id: string; readonly anchor: NoteAnchor } | null {
  const store = useStore();
  const snap = useSnap();
  const turn = facts === null ? null : noteTurn(facts.obs);
  const on = facts !== null && snap.mode === "run" && snap.settings.marginNotes && !snap.busy;
  const due = on && turn !== null && snap.noteTurn !== turn ? dueNote(facts, new Set(snap.settings.notesSeen)) : null;
  useEffect(() => {
    if (due !== null && turn !== null) store.showNote({ id: due.id, turn, anchor: due.anchor });
  }, [due?.id, turn]);
  const shown = snap.note;
  if (!on || shown === null || shown.turn !== turn) return null;
  return { id: shown.id, anchor: shown.anchor as NoteAnchor };
}

/** The facts a run screen's notes read: nothing but the observation and the profile. */
export function runFacts(snap: Snapshot): NoteFacts | null {
  if (snap.obs === null || snap.busy) return null;
  return { obs: snap.obs };
}

/** A note on a run screen, in the row it is placed in. */
export function RunNote(props: { readonly style?: CSSProperties | undefined }) {
  const note = useMarginNote(runFacts(useSnap()));
  if (note === null) return null;
  return <NoteCard id={note.id} style={props.style} />;
}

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

/** The stage's left margin, where the guided panel sits: beside Augie, above his plate. */
function marginRect(m: EncounterModel): Rect {
  const l = m.layout;
  const bottom = l.playerPlate.y - 8;
  return { x: l.inPlay.x, y: l.inPlay.y, w: l.inPlay.w, h: bottom - l.inPlay.y };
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

/** The guided cellar's panel (SPEC §11.1): the beat, the next move in words, what to look at, and the captions. */
function GuidePanel(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const { m } = props;
  const r = marginRect(m);
  const frame = { x: 0, y: 0, w: m.layout.runBar.w, h: m.layout.bottom.y + m.layout.bottom.h };
  const at = snap.guideAt;
  const names = enemyNames(store);
  const marks = guideMarks(snap);
  const a = snap.suggested === null ? undefined : snap.obs?.legal.find((l) => l.key === snap.suggested)?.action;
  const staged = a?.t === "endTurn" && a.spend.length > 0 && a.spend.every((u) => snap.staging.spend.includes(u));
  const text = typeof at === "number" ? guideText(store.game, wineCellarExample, at, staged, names) : null;
  const next = a === undefined || snap.obs === null ? null : nextInWords(snap.obs, a, snap.staging.spend, names);
  // The arrow: from the card to play to its target, or from the next card to spend to the clip.
  const cardUid = marks?.card ?? marks?.spend[0] ?? null;
  const ci = cardUid === null ? -1 : m.hand.findIndex((h) => h.uid === cardUid);
  const from = ci < 0 ? null : m.layout.handCards[ci];
  const ti = marks?.target == null ? -1 : m.pv.enemies.findIndex((e) => e.uid === marks.target);
  const to = marks === null ? null : ti >= 0 ? m.layout.enemyPlates[ti] : marks.spend.length > 0 ? m.layout.clip : marks.card !== null ? m.playPoint : null;
  return (
    <>
      <div data-region="guide" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, maxHeight: r.h, overflowY: "auto", zIndex: "var(--z-preview)" }}>
        <aside className="teach-note paper" role="note" aria-live="polite" data-guide-beat={text?.beat ?? "off"}>
          <div className="teach-kicker">THE WINE CELLAR, GUIDED{text !== null ? ` · ${text.beat} OF 10` : ""}</div>
          {at === "off" ? (
            <p style={{ margin: "4px 0 0" }} data-guide-off="true">
              You are off the notes now. The rats keep coming.
            </p>
          ) : (
            <>
              {next !== null && (
                <div className="display" data-guide-next="true" style={{ fontSize: "var(--fs-lg)", lineHeight: 1.1, margin: "4px 0" }}>
                  {next}
                </div>
              )}
              {text !== null && <p style={{ margin: 0 }}>{text.look}</p>}
              {text !== null && text.caption.length > 0 && (
                <div data-guide-caption="true" style={{ marginTop: 6, fontSize: "var(--fs-xs)" }}>
                  <div className="teach-kicker">CHECKED</div>
                  <ul className="teach-caption">
                    {text.caption.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
      {from != null && to != null && !snap.busy && <Leader from={{ x: from.x + from.w * 0.7, y: from.y + 2 }} to={to} frame={frame} />}
    </>
  );
}
