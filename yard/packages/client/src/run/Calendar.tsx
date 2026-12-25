// The board's calendar (SPEC §7.1), read by eye (screen R4, 2026-12-05): 12
// day cells and no words. A past day is struck through and shows what it went
// on, the case's picture or the day off's symbol, its name the tooltip; today
// is lit in the spot; each open lead's picture stands small on its last day,
// an elite's in the red pencil's ring; day 12 holds the boss's face, and in an
// act with a late case (rule 107: Act 2's Last Rally) day 11 holds that case's
// picture, its name under the pointer (Her Mark 4b, W13). The days off left are
// pips on the off-duty row, not here.

import type { AheadPerson, BoardView, CaseId, Content } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { DAYS_PER_ACT } from "../shared/ui/RunBar.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { DayDone, OffDutyKind } from "./account.ts";
import { OFF_DUTY_LABEL, daysDone } from "./account.ts";
import { CasePicture, leadCases } from "./LeadCard.tsx";
import { aheadSentence } from "./rule-ahead.ts";
import { EnemyFace } from "../shared/ui/Face.tsx";
import { Fact } from "./parts.tsx";

/** The symbol a day off is drawn with, on the calendar and its tile: Rest's heal, Study's upgrade, the Fence's coin. */
export const OFF_DUTY_SYM = { rest: "heal", study: "upgrade", fence: "coin" } as const satisfies { readonly [K in OffDutyKind]: string };
/** The page of the game's wiki that says what each day off does. */
export const OFF_DUTY_PAGE = { rest: "t:rest", study: "t:study", fence: "t:fence" } as const satisfies { readonly [K in OffDutyKind]: string };

/**
 * A case's id from the name the journal keeps (the title of the lead followed into it, else the case's own:
 * Session.caseTitle), or null (an old save's case no content has).
 */
export function caseNamed(content: Content, name: string): CaseId | null {
  const own = Object.values(content.cases).find((c) => c.name === name)?.id as CaseId | undefined;
  if (own !== undefined) return own;
  const lead = Object.values(content.leads).find((l) => l.title === name);
  if (lead === undefined) return null;
  return lead.target.kind === "case" ? lead.target.case : (lead.target.routes[0]?.case ?? null);
}

/** Who waits on the last day: his face where the act has dealt him one, else the case itself. */
function BossDay(props: { readonly boss: AheadPerson | undefined; readonly act: number; readonly today: boolean }) {
  const { boss } = props;
  const words = { page: boss === undefined || boss.who === null ? "t:boss" : `e:${boss.who.enemy}`, title: boss?.title ?? "The boss", line: "" };
  const tip = useTip(words);
  if (boss === undefined || boss.who === null) return <Fact sym="folder" tone={props.today ? "ink" : "paper"} size={24} tip={words} data={{ what: "boss" }} />;
  return (
    <span {...tip} data-what="boss" role="img" aria-label={words.title} style={{ display: "inline-flex" }}>
      <EnemyFace enemy={boss.who.enemy} act={props.act} size={24} ring="var(--mark)" />
    </span>
  );
}

/** A small picture with its words as a tooltip: a past day's case, or a lead on its last day. */
function Thumb(props: { readonly content: Content; readonly caseId: CaseId; readonly act: number; readonly title: string; readonly line: string; readonly elite?: boolean; readonly data?: Record<string, string> }) {
  const tip = useTip({ title: props.title, line: props.line, page: props.elite === true ? "t:elite" : "t:lead" });
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <span {...tip} {...data} className="cal-thumb" data-elite={props.elite === true ? "true" : undefined} role="img" aria-label={`${props.title}: ${props.line}`}>
      <CasePicture content={props.content} caseId={props.caseId} act={props.act} />
    </span>
  );
}

function PastDay(props: { readonly day: number; readonly what: DayDone | undefined; readonly content: Content; readonly act: number }) {
  const w = props.what;
  if (w === undefined) return null;
  if (w.kind !== "case") {
    const name = OFF_DUTY_LABEL[w.kind];
    return <Fact sym={OFF_DUTY_SYM[w.kind]} tone="paper" size={22} tip={{ page: OFF_DUTY_PAGE[w.kind], title: `Day ${props.day}: ${name}`, line: "" }} data={{ what: w.kind }} />;
  }
  const id = caseNamed(props.content, w.name);
  if (id === null) return <Fact sym="tick" tone="paper" size={22} tip={{ page: "t:case", title: `Day ${props.day}`, line: w.name }} data={{ what: "case" }} />;
  return <Thumb content={props.content} caseId={id} act={props.act} title={`Day ${props.day}`} line={w.name} data={{ what: "case" }} />;
}

export function Calendar(props: { readonly board: BoardView; readonly content: Content; readonly narrow: boolean; readonly turned: boolean }) {
  const snap = useSnap();
  const run = (snap.shown ?? snap.obs)!.run;
  const done = daysDone(snap.journal, run.act);
  // Rule 107: the act's late case, fixed on the day before the boss's.
  const late = props.board.ahead?.days.find((d) => d.kind === "late")?.case ?? null;
  const lateName = late === null ? null : (props.content.cases[late]?.name ?? null);
  return (
    <div data-region="calendar" className="cal" data-narrow={props.narrow ? "true" : undefined} aria-label={`Day ${run.day} of ${DAYS_PER_ACT}`}>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => {
        const day = i + 1;
        const today = day === run.day;
        const past = day < run.day;
        const boss = day === DAYS_PER_ACT;
        const lateDay = late !== null && lateName !== null && day === DAYS_PER_ACT - 1;
        const leads = past ? [] : props.board.leads.filter((l) => l.lastDay === day);
        return (
          <div
            key={day}
            className="cal-day"
            data-day={day}
            data-today={today ? "true" : undefined}
            data-past={past ? "true" : undefined}
            data-boss={boss ? "true" : undefined}
            data-late-case={lateDay ? late : undefined}
            data-turned={today && props.turned ? "true" : undefined}
          >
            <span className="d">{day}</span>
            {past && <PastDay day={day} what={done.get(day)} content={props.content} act={run.act} />}
            {leads.length > 0 && (
              <span className="cal-tags">
                {leads.map((l) => {
                  const def = props.content.leads[l.lead];
                  const c = def === undefined ? undefined : leadCases(def)[0];
                  return c === undefined ? null : (
                    <Thumb key={l.lead} content={props.content} caseId={c} act={run.act} title={l.title} line={today ? "Today is its last day." : `Its last day is day ${day}.`} elite={l.redPencil} data={{ "cal-lead": l.lead }} />
                  );
                })}
              </span>
            )}
            {boss && !past && leads.length === 0 && <BossDay boss={props.board.ahead?.people.boss} act={run.act} today={today} />}
            {lateDay && !past && leads.length === 0 && <span className="cal-tags"><Thumb content={props.content} caseId={late} act={run.act} title={lateName} line={aheadSentence(props.content, late, run.difficulty).trim()} data={{ what: "late-case" }} /></span>}
          </div>
        );
      })}
    </div>
  );
}
