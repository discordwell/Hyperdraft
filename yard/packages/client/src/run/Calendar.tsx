// The board's calendar (SPEC §7.1): 12 day cells, today lit, each open lead's
// letter on its last day, day 12 reading BOSS, past days saying what was done
// (from the journal), and the off-duty tokens.

import type { BoardView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { DAYS_PER_ACT } from "../shared/ui/RunBar.tsx";

export const LETTERS = "ABCDEF";

function pastLabel(t: string, caseName: string | null, name: string): string {
  if (t === "offDuty") return name.toUpperCase();
  if (t === "walkBeat") return "BEAT";
  if (caseName !== null) return caseName.split(" ").slice(0, 2).join(" ").toUpperCase();
  return "";
}

export function Calendar(props: { readonly board: BoardView; readonly offDutyPerAct: number }) {
  const snap = useSnap();
  const run = snap.obs!.run;
  const done = new Map<number, string>();
  for (const j of snap.journal) {
    if (j.act !== run.act) continue;
    if (j.t === "follow" || j.t === "offDuty" || j.t === "walkBeat") done.set(j.day, pastLabel(j.t, null, j.name.replace(/^follow /, "")));
    else if (j.caseName !== null && !done.has(j.day)) done.set(j.day, pastLabel(j.t, j.caseName, ""));
  }
  return (
    <div data-region="calendar" className="row" style={{ gap: 4, alignItems: "stretch", flexWrap: "nowrap" }}>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => {
        const day = i + 1;
        const letters = props.board.leads.map((l, k) => (l.lastDay === day ? LETTERS[k] : "")).join("");
        const today = day === run.day;
        return (
          <div key={day} data-day={day} data-today={today ? "true" : undefined} className="col display" style={{ flex: 1, minWidth: 0, padding: 2, border: "var(--stroke-hair) solid var(--paper)", background: today ? "var(--spot)" : undefined, color: today ? "var(--on-spot)" : undefined }}>
            <span>{day}</span>
            <span className="small">{day === DAYS_PER_ACT ? "BOSS" : day < run.day ? (done.get(day) ?? "") : today ? "TODAY" : letters}</span>
          </div>
        );
      })}
      <div className="col display" style={{ padding: 4 }} aria-label={`${props.board.offDutyLeft} off-duty days left in this act`}>
        OFF DUTY
        <span>
          {Array.from({ length: props.offDutyPerAct }, (_, i) => (i < props.board.offDutyLeft ? "◻" : "✕")).join(" ")}
        </span>
      </div>
    </div>
  );
}
