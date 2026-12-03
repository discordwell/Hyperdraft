// A lead card (SPEC §7.1, §4.2 `LeadView`): one field order on every card, so
// a player compares down a column. The hint symbol and the text, never an
// enemy lineup.
//
// owner 2026-12-02, BRIEF §1.4: the map shows whether an encounter is elite
// (the red pencil ring and ELITE); a lead does not show its encounter type
// outright, its text hints at what it needs.

import type { LeadView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { Stamp } from "../shared/ui/Stamp.tsx";

export function LeadCard(props: { readonly lead: LeadView; readonly letter: string; readonly selected: boolean }) {
  const snap = useSnap();
  const obs = snap.obs;
  const l = props.lead;
  const today = obs?.run.day ?? 0;
  const follows = legalOf(obs, "follow");
  const forced = follows.length === 1 && obs !== null && obs.legal.length === 1;
  return (
    <div data-lead-id={l.lead} data-selected={props.selected ? "true" : undefined} className="paper col" style={{ padding: 8, gap: 6, border: props.selected ? "var(--stroke-heavy) solid var(--spot)" : "var(--stroke) solid var(--ink)", height: "100%", overflowY: "auto" }}>
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "nowrap" }}>
        <h3 style={{ outline: l.redPencil ? "var(--stroke) solid var(--spot)" : undefined, borderRadius: l.redPencil ? "50%" : undefined, padding: l.redPencil ? "0 6px" : undefined }}>
          {props.letter} {l.title}
        </h3>
        <span className="row" style={{ gap: 2 }}>
          {l.hints.map((h) => (
            <span key={h} style={{ background: "var(--spot)", color: "var(--on-spot)", borderRadius: "50%", padding: 2 }}>
              <Glyph glyph={{ set: "symbol", name: h }} size={18} title={h} />
            </span>
          ))}
        </span>
      </div>
      {l.redPencil && <span className="display" data-elite="true">ELITE</span>}
      {l.soured && <Stamp text="SOURED" />}
      <div className="type" style={{ fontSize: "var(--fs-md)" }}>
        {l.text}
      </div>
      <div className="display">{l.lastDay === today ? "LAST DAY" : `OPEN TO DAY ${l.lastDay}`}</div>
      <div>
        <span className="display">PAYS </span>
        {l.reward}
      </div>
      <div>
        <span className="display">IF COLD </span>
        {l.cold}
      </div>
      {l.routes.length === 0 ? (
        <ActionButton actionKey={keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === null)}>{forced ? "FOLLOW TODAY" : "FOLLOW"}</ActionButton>
      ) : (
        l.routes.map((r, i) => (
          <ActionButton key={r} actionKey={keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === i)}>
            {r}
          </ActionButton>
        ))
      )}
    </div>
  );
}
