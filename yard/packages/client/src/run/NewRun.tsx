// NEW RUN, then REGULAR or HARD (SPEC §7.9). HARD notes where its rules are.
// The seed is the client's to pick; the test hooks take seeds (§14). With a
// run in progress, the screen says the new run replaces it (the save has one
// slot, §3.5).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (the line under NEW RUN says so).

import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin-a.ts";
import { TitleBackdrop } from "./Title.tsx";

/** The wiki's difficulty page, beside the wiki's index (a theme token). */
export const DIFFICULTY_HREF = `${skin.wikiHref.replace(/index\.html$/, "")}mechanics/difficulty.html`;

export function NewRun() {
  const store = useStore();
  const snap = useSnap();
  const env = snap.save.kind === "ok" && snap.save.envelope.state.screen.screen !== "over" ? snap.save.envelope : null;
  const option = { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, padding: "12px 18px", textAlign: "left", fontSize: "calc(var(--fs-xl) * 1.3)" } as const;
  return (
    <TitleBackdrop region="new-run">
      <div className="kicker" style={{ letterSpacing: "0.3em", fontSize: "var(--fs-md)" }}>
        {skin.title.brand}
      </div>
      <h1 style={{ fontSize: "var(--fs-title)", lineHeight: 0.95, marginTop: 8 }}>NEW RUN</h1>
      <p className="serif" style={{ fontSize: "var(--fs-md)", lineHeight: 1.5, margin: "16px 0 0", maxWidth: 400 }}>
        Day 1 of Act 1, with the starting deck and {store.game.content.economy.startGold} gold. A death starts the whole run again.
      </p>
      <div className="col" style={{ gap: 14, marginTop: "auto", maxWidth: 400 }}>
        {env !== null && (
          <p className="serif" data-region="replaces" style={{ margin: 0, fontSize: "var(--fs-sm)", borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 10 }}>
            This replaces the run in progress: Act {env.state.run.act}, day {env.state.run.day}, HP {env.state.run.hp} of {env.state.run.maxHp}.
          </p>
        )}
        <button type="button" data-control="regular" className="spot-fill" style={{ ...option, borderColor: "var(--spot)" }} onClick={() => store.newRun("regular")}>
          REGULAR
        </button>
        <button type="button" data-control="hard" style={option} onClick={() => store.newRun("hard")}>
          HARD
          <span className="serif" style={{ textTransform: "none", fontSize: "var(--fs-sm)", letterSpacing: 0 }}>
            The rules are on the wiki's difficulty page.
          </span>
        </button>
        <a href={DIFFICULTY_HREF} target="_blank" rel="noreferrer" className="link" style={{ fontSize: "var(--fs-md)" }}>
          THE DIFFICULTY PAGE
        </a>
        <button type="button" data-control="back" onClick={() => store.toTitle()} style={{ alignSelf: "flex-start" }}>
          BACK
        </button>
      </div>
    </TitleBackdrop>
  );
}
