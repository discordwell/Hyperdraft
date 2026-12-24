// The casebook (SPEC §7.10): what he has found out, the newest day first and what he has not looked at yet marked and
// first in its day; beside it whatever is still open, the promises and today's leads. What happened, line by line, is
// the log, a page behind it.

import { useEffect, useState } from "react";
import type { LeadView, Observation, RunView } from "@yard/core";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { Drawer } from "../../shared/ui/Drawer.tsx";
import { Words } from "../../shared/ui/Words.tsx";
import { Face, SpeakerFace } from "../hub/parts.tsx";
import { useCardWords } from "../LeadCard.tsx";

export function Casebook(props: { readonly obs: Observation }) {
  const { run, screen } = props.obs;
  const store = useStore();
  const snap = useSnap();
  const days = store.casebook();
  // Marked as long as it lies open: opening it is what reads it.
  const [fresh] = useState(() => store.unread());
  useEffect(() => store.readCasebook(), [store, days]);
  const leads = screen.view === "board" ? screen.leads : [];
  const promises = run.promises ?? [];
  return (
    <Drawer
      title="CASEBOOK"
      kind="casebook"
      wide
      behind={
        snap.journal.length > 0 && (
          <button type="button" data-control="log" onClick={() => store.openDrawer("log")}>
            LOG
          </button>
        )
      }
    >
      <div className="casebook-pages">
        <div data-casebook-found="true" className="col" style={{ gap: 14 }}>
          {days.length === 0 && (
            <p className="serif">
              <Words text="Nothing yet." />
            </p>
          )}
          {days.map(({ day, notes }) => (
            <section key={day === null ? "before" : `${day.act}.${day.day}`} data-found-day={day === null ? "before" : `${day.act}.${day.day}`}>
              {day !== null && (
                <div className="display" style={{ fontSize: "var(--fs-md)" }}>
                  {day.act === run.act ? "" : `ACT ${day.act} · `}DAY {day.day}
                </div>
              )}
              <ul className="found-list">
                {[...notes.filter((n) => fresh.has(n)), ...notes.filter((n) => !fresh.has(n))].map((n) => (
                  <li key={n} data-new={fresh.has(n) ? "true" : undefined}>
                    {n}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {promises.length + leads.length > 0 && (
          <div className="col" style={{ gap: 14 }}>
            {promises.map((p, i) => (
              <Promised key={i} promise={p} act={run.act} />
            ))}
            {/* Each as its card says it (BUILD-WORDS W5: the same speech, never a longer one). */}
            {leads.map((l) => (
              <CasebookLead key={l.lead} lead={l} act={run.act} />
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}

/** An open lead in the Casebook: its title, and its card's one speech beside the face that says it (VOICE rule 1). */
function CasebookLead(props: { readonly lead: LeadView; readonly act: number }) {
  const words = useCardWords(props.lead.lead);
  return (
    <div data-casebook-lead={props.lead.lead} className="col" style={{ gap: 4 }}>
      <h3 style={{ fontSize: "var(--fs-lg)" }}>{props.lead.title}</h3>
      {words.says.length > 0 && (
        <div className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
          {words.corner !== null && <SpeakerFace speaker={words.corner} act={props.act} className="face notebook-face" />}
          <p className="type" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
            {words.says.join(" ")}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Somebody's promise: who made it, what you answered, what he said would come of it, and whether it has. Kept in the
 * Casebook after it is kept (a player's log, 2026-12-22: 60 gold to Rosa on day 3, and nothing said so afterwards).
 */
function Promised(props: { readonly promise: NonNullable<RunView["promises"]>[number]; readonly act: number }) {
  const { name, by, label, says, open, came } = props.promise;
  return (
    <div data-promise={open ? "open" : "kept"} className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
      <Face art={by} act={props.act} className="face notebook-face" />
      <div className="col" style={{ gap: 4, flex: 1, opacity: open ? 1 : 0.75 }}>
        <h3 style={{ fontSize: "var(--fs-lg)" }}>
          {name} · {open ? "OPEN" : "KEPT"}
        </h3>
        <p className="type" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
          {/[.!?]"?$/.test(label) ? label : `${label}.`} {says}
        </p>
        {came.map((c) => (
          <p key={`${c.act}-${c.day}`} className="type" data-promise-came={`${c.act}-${c.day}`} style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
            Act {c.act}, day {c.day}: {[c.pays === "" ? "" : `you paid ${c.pays}`, c.gets].filter((x) => x !== "").join(", and ")}.
          </p>
        ))}
      </div>
    </div>
  );
}
