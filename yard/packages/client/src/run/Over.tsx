// The end of a run (SPEC §7.8): the result, then the summary from the journal:
// the act and day reached, each case closed with its turns, the deck and the
// relics, and the seed with COPY. AGAIN, FROM THE FOUR DOLLARS starts a new run.

import { useEffect } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { setSpotAct } from "../shared/theme/css.ts";

export function Over() {
  const store = useStore();
  const snap = useSnap();
  const obs = snap.obs;
  useEffect(() => setSpotAct(obs?.run.act ?? 1), [obs?.run.act]);
  if (obs === null || obs.screen.view !== "over") return null;
  const won = obs.screen.result === "won";
  const cases: string[] = [];
  for (const j of snap.journal) if (j.caseName !== null && !cases.includes(j.caseName)) cases.push(j.caseName);
  return (
    <div data-region="over" className="col" style={{ position: "absolute", inset: 0, padding: 32, gap: 12, overflowY: "auto" }}>
      <h1>{won ? "The run is won." : "The run is lost."}</h1>
      {won && <div>Act 1 complete.</div>}
      <div className="display">
        ACT {obs.run.act}, DAY {obs.run.day}
      </div>
      <div>
        <h3>CASES</h3>
        <ul>
          {cases.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3>DECK</h3>
        <div className="small">{obs.run.deck.map((c) => `${c.name}${c.upgraded ? "+" : ""}`).join(", ")}</div>
      </div>
      <div>
        <h3>RELICS</h3>
        <div className="small">{obs.run.relics.map((r) => r.name).join(", ") || "None"}</div>
      </div>
      {snap.seed !== null && (
        <div className="display">
          SEED {snap.seed}{" "}
          <button type="button" onClick={() => void navigator.clipboard?.writeText(String(snap.seed))}>
            COPY
          </button>
        </div>
      )}
      <div className="row">
        <button type="button" data-control="again" onClick={() => store.newRun("regular")}>
          AGAIN, FROM THE FOUR DOLLARS
        </button>
        <button type="button" onClick={() => store.toTitle()}>
          TITLE
        </button>
      </div>
    </div>
  );
}
