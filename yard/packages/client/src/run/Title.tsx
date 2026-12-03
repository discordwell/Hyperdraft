// The title (SPEC §7.9): HYPERDRAFT YARD in capitals over the working title,
// CONTINUE when a save loads, NEW RUN, the guided wine cellar (first on the
// very first launch), the wiki, settings and credits.
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin-a.ts";
import { guidedSession } from "./teach/guided.ts";
import { wineCellarExample } from "@yard/content-noir";

export function Title() {
  const store = useStore();
  const snap = useSnap();
  const save = snap.save;
  const firstLaunch = save.kind === "none" && snap.profile.runsPlayed === 0;
  const guided = (
    <button type="button" key="guided" data-control="guided" onClick={() => store.load(guidedSession(store.game, wineCellarExample))}>
      THE WINE CELLAR, GUIDED <span className="small">5 minutes. The rules beside you.</span>
    </button>
  );
  return (
    <div data-region="title" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div className="display small" style={{ letterSpacing: "0.2em" }}>
        {skin.title.brand}
      </div>
      <h1 style={{ fontSize: "var(--fs-title)" }}>{skin.title.name}</h1>
      <div style={{ fontStyle: "italic" }}>{skin.title.place}</div>
      <div className="col" style={{ gap: 8, marginTop: 24, minWidth: 320 }}>
        {firstLaunch && guided}
        {save.kind === "ok" && (
          <button type="button" data-control="continue" onClick={() => store.continueRun()}>
            CONTINUE{" "}
            <span className="small">
              Act {save.envelope.state.run.act}, day {save.envelope.state.run.day}, HP {save.envelope.state.run.hp}
            </span>
          </button>
        )}
        {save.kind === "stale" && <div className="small">This save is from another build.</div>}
        <button type="button" data-control="new-run" onClick={() => store.openNewRun()}>
          NEW RUN
        </button>
        {!firstLaunch && guided}
        <a href={skin.wikiHref} target="_blank" rel="noreferrer" className="display" style={{ color: "var(--paper)", textAlign: "center" }}>
          WIKI
        </a>
        <button type="button" onClick={() => store.openDrawer("settings")}>
          SETTINGS
        </button>
        <button type="button" onClick={() => store.openDrawer("credits")}>
          CREDITS
        </button>
      </div>
    </div>
  );
}
