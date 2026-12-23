// What a case told him (story/found.ts), in the hand of his notebook: on its receipt in the order he found it, and in the
// casebook by the day. A step that was never filled leaves its question on the receipt, struck: whoever wins with his
// fists learns less.

import type { JournalEntry } from "../shared/session/journal.ts";
import type { Finding } from "../shared/session/found.ts";
import { foundByDay } from "../shared/session/found.ts";

export function FoundList(props: { readonly findings: readonly Finding[] }) {
  return (
    <ul className="found-list" data-found="true">
      {props.findings.map((f, i) => ("text" in f ? <li key={i}>{f.text}</li> : <li key={i} data-unanswered="true"><s>{f.asked}</s></li>))}
    </ul>
  );
}

/** The run's findings, the newest day first, as the casebook's lines are. */
export function FoundInRun(props: { readonly journal: readonly JournalEntry[] }) {
  const days = foundByDay(props.journal);
  if (days.length === 0) return null;
  return (
    <div data-casebook-found="true" className="col" style={{ gap: 12, marginTop: 18 }}>
      {[...days].reverse().map((d) => (
        <section key={`${d.act}.${d.day}`} data-found-day={`${d.act}.${d.day}`}>
          <div className="display" style={{ fontSize: "var(--fs-md)" }}>
            ACT {d.act} · DAY {d.day}
          </div>
          <FoundList findings={d.texts.map((text) => ({ text }))} />
        </section>
      ))}
    </div>
  );
}
