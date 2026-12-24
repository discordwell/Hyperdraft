// The first page of a run on Hard for whoever has won on Hard: Augie tells it, or somebody he has called before who tells
// it another way. A press on one of them begins it. For anybody else there is nothing to choose, and HARD begins at once.

import type { DealMark } from "@yard/core";
import { dealTable } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Store } from "../shared/app/store.ts";
import { useForm } from "../shared/layout/phone.ts";
import type { Statement } from "../shared/session/profile.ts";
import { Portrait } from "../shared/ui/Face.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { frontChoice } from "./TitlePage.tsx";

/** What a witness signed, in one line, or null for one who has not. */
export function statementSaid(s: Statement | undefined): string | null {
  if (s === undefined) return null;
  return `${s.cases} cases, ${s.byHand === 0 ? "none" : s.byHand} by hand, ${s.cards} cards${s.mostly === undefined ? "" : `, mostly ${s.mostly}`}.`;
}

/** One of the faces: a press tells a run their way again; one never called is a dark outline that says nothing. */
function Filed(props: { readonly mark: DealMark; readonly signed: Statement | undefined }) {
  const store = useStore();
  const { mark } = props;
  const w = witnessOf(mark.deal.tuning);
  const kept = statementSaid(props.signed);
  const tip = useTip({ page: null, title: mark.seen ? (w?.name ?? mark.deal.name) : "Not called yet", line: mark.seen ? `${mark.deal.face}${kept === null ? "" : ` Signed: ${kept}`}` : "" });
  if (w === null) return null;
  return (
    <button type="button" {...tip} className="filed" data-witness={mark.deal.id} data-seen={mark.seen} data-signed={mark.won > 0} disabled={!mark.seen} aria-label={mark.seen ? `Hard, as ${w.name} tells it. ${mark.deal.face}` : "Not called yet"} onClick={() => store.callWitness(mark.deal.tuning)}>
      <span className="filed-face">
        <Portrait art={w.face} act={1} />
      </span>
      {mark.won > 0 && <Signature name={w.name} />}
    </button>
  );
}

/** A name signed in a hurry: a stroke for each letter, tall ones tall. */
function Signature(props: { readonly name: string }) {
  let x = 2;
  const d = [...props.name.toLowerCase()].map((c, i) => {
    if (c === " ") return ((x += 4), "");
    const h = i === 0 || "bdfhklt".includes(c) ? 11 : "gjpqy".includes(c) ? -7 : 5;
    const from = x;
    x += 5;
    return `${from === 2 ? "M2 14" : ""} C${from + 1} ${14 - h} ${from + 3} ${14 - h} ${from + 3} 13 S${from + 4} 15 ${x} 13`;
  });
  return (
    <svg className="filed-signed" viewBox={`0 0 ${x + 4} 22`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d.join("")} q4 -2 4 -4`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/** Everybody who tells the case another way, or nobody where he has yet to win on Hard or to call one of them. */
export function tellersOf(store: Store): readonly DealMark[] {
  const { past, profile } = store.getSnapshot();
  const table = dealTable(store.pageGame);
  if (table === undefined || !(past.streaks.hard.wins > 0 || profile.deals?.open === true)) return [];
  const wall = table.wall(table.opened(profile));
  return wall.some((m) => m.seen) ? wall : [];
}

export function Tellers() {
  const store = useStore();
  const { profile } = useSnap();
  const phone = useForm() === "phone";
  return (
    <div {...(phone ? { className: "col", style: { gap: 14, marginTop: "auto", maxWidth: 400 } } : { className: "front-menu" })}>
      <div className="kicker tellers-ask">Who tells it?</div>
      <button type="button" data-control="teller-augie" onClick={() => store.startRun("hard")} {...(phone ? { className: "spot-fill", style: { padding: "0 16px", fontSize: "var(--fs-xl)", textAlign: "left", borderColor: "var(--spot)" } } : frontChoice(true))}>
        AUGIE SLOANE
      </button>
      <div className="folder" data-region="folder">
        {tellersOf(store).map((m) => (
          <Filed key={m.deal.id} mark={m} signed={profile.signed?.[m.deal.id]} />
        ))}
      </div>
      <button type="button" data-control="back" onClick={() => store.toTitle()} {...(phone ? { style: { alignSelf: "flex-start" } } : frontChoice(false, true))}>
        BACK
      </button>
    </div>
  );
}
