// A lead as a case folder (SPEC §7.1, §4.2 `LeadView`): the letter on its
// tab, the title, the hint glyph, the text typed on the folder, then the
// facts in one order on every card (OPEN TO DAY, PAYS, IF COLD), so a player
// compares down a column, and FOLLOW or one button per route.
//
// owner 2026-12-02, BRIEF §1.4: the map shows whether an encounter is elite
// (the red pencil ring and ELITE); a lead does not show its encounter type
// outright, its text hints at what it needs (the hint glyph, never a lineup).

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import type { LeadView, Observation } from "@yard/core";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";

export type LeadCardProps = {
  readonly lead: LeadView;
  readonly letter: string;
  readonly obs: Observation;
  /** This lead must be followed today (rules 120, 132). */
  readonly must: boolean;
  readonly arrived: boolean;
  readonly lifting: boolean;
  readonly onFollow: () => void;
  readonly style: CSSProperties;
};

/** The red pencil: a hand-drawn ring around the title, in the spot. */
function Pencil() {
  return (
    <svg className="pencil" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M6 20 C 2 6, 40 1, 72 3 C 97 5, 99 22, 90 33 C 74 40, 24 40, 7 31 C 1 26, 4 13, 18 8" fill="none" stroke="var(--spot)" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The lead text's sizes and leading, largest first: the whole text always shows (SPEC §7.1), so a long text on a
 * narrow card steps down to 11 px, then closes its leading. Regression (2026-12-03, VERIFY-client defect 14): on a
 * six-lead board at 1440 (221 px cards) seven texts overflowed even at 11 px.
 */
const FIT_SIZES = [
  ["var(--fs-md)", ""],
  ["var(--fs-sm)", ""],
  ["var(--fs-xs)", ""],
  ["var(--fs-2xs)", ""],
  ["var(--fs-2xs)", "1.3"],
  ["var(--fs-2xs)", "1.18"],
] as const;

/** Sets the element's font to the largest of FIT_SIZES at which its text fits its box, whenever `key` changes. */
function useFitText(ref: RefObject<HTMLElement | null>, key: string): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    for (let i = 0; i < FIT_SIZES.length; i++) {
      el.style.fontSize = FIT_SIZES[i]![0];
      el.style.lineHeight = FIT_SIZES[i]![1];
      if (el.scrollHeight <= el.clientHeight + 1) {
        el.dataset["fit"] = String(i);
        return;
      }
    }
    el.dataset["fit"] = "overflow";
  }, [ref, key]);
}

export function LeadCard(props: LeadCardProps) {
  const l = props.lead;
  const obs = props.obs;
  const last = l.lastDay === obs.run.day;
  const text = useRef<HTMLDivElement>(null);
  useFitText(text, `${l.text}|${String(props.style.width)}|${String(props.style.height)}|${l.sameCase.length}|${String(l.pushedOutNext)}|${String(props.must)}`);
  return (
    <article
      className="lead"
      data-lead-id={l.lead}
      data-arrived={props.arrived ? "true" : undefined}
      data-lifting={props.lifting ? "true" : undefined}
      aria-label={`Lead ${props.letter}: ${l.title}`}
      style={props.style}
    >
      <div className="lead-tab" aria-hidden="true">
        {props.letter}
      </div>
      <div className="lead-body on-paper" data-soured={l.soured ? "true" : undefined}>
        <div className="lead-head">
          <h3 className="lead-title" data-pencil={l.redPencil ? "true" : undefined}>
            {l.redPencil && <Pencil />}
            {l.title}
          </h3>
          {l.routes.length === 0 && (
            <span className="hint">
              {l.hints.map((h, i) => (
                <span key={i} className="hint-disc" title={`Hint: ${h}`}>
                  <Glyph glyph={{ set: "symbol", name: h }} size={20} title={h} />
                </span>
              ))}
            </span>
          )}
        </div>
        {(l.redPencil || props.must) && (
          <div className="lead-marks">
            {l.redPencil && (
              <span className="tag-elite" data-elite="true">
                ELITE
              </span>
            )}
            {props.must && <span className="tag-must">MUST BE FOLLOWED TODAY</span>}
          </div>
        )}
        {l.soured && <span className="soured-stamp">SOURED</span>}
        <div className="lead-text" ref={text}>
          {l.text}
        </div>
        {l.sameCase.length > 0 && <div className="lead-warn">Leads to the same case as {l.sameCase.join(" and ")}. A case is played once.</div>}
        {l.pushedOutNext && <div className="lead-warn">Pushed off the board tomorrow if the board is still full.</div>}
        <dl className="facts">
          <dt>{last ? "OPEN" : "OPEN TO"}</dt>
          <dd className="last">{last ? <span className="last-day">LAST DAY</span> : `DAY ${l.lastDay}`}</dd>
          <dt>PAYS</dt>
          <dd>{l.reward}</dd>
          <dt>IF COLD</dt>
          <dd>{l.cold}</dd>
        </dl>
        <div className="lead-go">
          {l.routes.length === 0 ? (
            <ActionButton actionKey={keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === null)} onPressed={props.onFollow}>
              {props.must ? "FOLLOW TODAY" : "FOLLOW"}
            </ActionButton>
          ) : (
            l.routes.map((r, i) => (
              <ActionButton key={r} actionKey={keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === i)} onPressed={props.onFollow}>
                {l.hints[i] !== undefined && <Glyph glyph={{ set: "symbol", name: l.hints[i] }} size={20} title={l.hints[i]} />}
                {r}
              </ActionButton>
            ))
          )}
        </div>
      </div>
    </article>
  );
}
