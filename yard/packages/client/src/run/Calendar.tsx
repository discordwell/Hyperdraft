// The board's calendar (SPEC §7.1): 12 day cells. A past day is struck
// through and says what it went on (the case, REST, STUDY or THE FENCE, from
// the journal); today is lit in the spot; each open lead's letter sits on its
// last day, ELITE leads' letters in the spot; day 12 reads BOSS. The off-duty
// tokens sit at the right.

import type { BoardView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { DAYS_PER_ACT } from "../shared/ui/RunBar.tsx";
import { OFF_DUTY_LABEL, daysDone } from "./account.ts";

export const LETTERS = "ABCDEFGH";

export function Calendar(props: { readonly board: BoardView; readonly offDutyPerAct: number; readonly narrow: boolean; readonly turned: boolean }) {
  const snap = useSnap();
  const run = (snap.shown ?? snap.obs)!.run;
  const done = daysDone(snap.journal, run.act);
  const left = props.board.offDutyLeft;
  return (
    <div data-region="calendar" className="cal" data-narrow={props.narrow ? "true" : undefined} aria-label={`Day ${run.day} of ${DAYS_PER_ACT}`}>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => {
        const day = i + 1;
        const today = day === run.day;
        const past = day < run.day;
        const boss = day === DAYS_PER_ACT;
        const leads = props.board.leads.map((l, k) => ({ l, letter: LETTERS[k] ?? "?" })).filter((x) => x.l.lastDay === day);
        const what = done.get(day);
        const label = past ? (what === undefined ? "" : what.kind === "case" ? what.name : OFF_DUTY_LABEL[what.kind]) : today ? "TODAY" : boss ? "BOSS" : "";
        return (
          <div
            key={day}
            className="cal-day"
            data-day={day}
            data-today={today ? "true" : undefined}
            data-past={past ? "true" : undefined}
            data-boss={boss ? "true" : undefined}
            data-turned={today && props.turned ? "true" : undefined}
            title={past && what?.kind === "case" ? what.name : undefined}
          >
            <span className="d">{day}</span>
            {leads.length > 0 && !past && (
              <span className="cal-tags">
                {leads.map((x) => (
                  <span key={x.l.lead} className="cal-tag" data-elite={x.l.redPencil ? "true" : undefined} aria-label={`${x.l.title}: last day ${day}`}>
                    {x.letter}
                  </span>
                ))}
              </span>
            )}
            <span className="what">{label}</span>
          </div>
        );
      })}
      <div className="cal-off" aria-label={`${left} off-duty days left in this act`}>
        <span className="kicker">OFF DUTY</span>
        <span className="tokens">
          {Array.from({ length: props.offDutyPerAct }, (_, i) => (
            <span key={i} className="token" data-left={i < left ? "true" : "false"} />
          ))}
        </span>
        <span className="kicker">{left} LEFT</span>
      </div>
    </div>
  );
}
