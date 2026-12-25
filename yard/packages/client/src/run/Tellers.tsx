// Who may tell the next run on Hard, as the title shows them (TitlePage.tsx) once the game has come: whom it is
// (shared/session/called.ts), their painting, a signature under one who has signed, and what is different the way they tell it.

import { witnessOf } from "@yard/content-noir";
import type { Snapshot } from "../shared/app/store.ts";
import { tellersOf } from "../shared/session/called.ts";
import type { Statement } from "../shared/session/profile.ts";
import { Portrait } from "../shared/ui/Face.tsx";
import type { TitleTeller } from "./TitlePage.tsx";

/** What a witness signed, in one line, or null for one who has not. */
export function statementSaid(s: Statement | undefined): string | null {
  if (s === undefined) return null;
  return `${s.cases} cases, ${s.byHand === 0 ? "none" : s.byHand} by hand, ${s.cards} cards${s.mostly === undefined ? "" : `, mostly ${s.mostly}`}.`;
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

export function titleTellers({ profile, past }: Pick<Snapshot, "profile" | "past">): readonly TitleTeller[] {
  return tellersOf(profile, past.streaks.hard.wins).flatMap((t) => {
    const w = witnessOf(t.tuning);
    if (w === null) return [];
    const kept = statementSaid(profile.signed?.[t.id]);
    return [{ ...t, line: w.deal.face, has: kept === null ? null : `Signed: ${kept}`, face: <><Portrait art={w.face} act={1} />{t.signed && <Signature name={w.name} />}</> }];
  });
}
