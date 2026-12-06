// Rest has no view of its own (SPEC §7.6): Doc's morgue plays over the board
// for the 1.2 s rest beat, a bust under a hanging bulb, while the heal rises
// in the run bar. The heal is the step's own `hp` event; a press skips it.
// Read by eye (screen R4, 2026-12-05): Doc's line is the story, the heal a
// heart and its number; THE MORGUE went, the picture says it.

import { useSnap } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { healOf } from "./account.ts";
import { Bulb, Fact } from "./parts.tsx";

/** Story bible part 2 §7, Doc Hennessy's line. */
const DOC = "Third floater this month with no name and clean fingernails. You'd think the river did manicures.";

export function Rest() {
  const snap = useSnap();
  const heal = healOf(snap.lastEvents);
  const act = snap.obs?.run.act ?? 1;
  return (
    <div data-region="rest" className="col" style={{ position: "absolute", left: "50%", top: "50%", width: 560, height: 380, transform: "translate(-50%, -50%)", zIndex: "var(--z-flight)", background: "var(--ink)", border: "var(--stroke) solid var(--paper)", overflow: "hidden", gap: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300 }}>
        <Bulb width={560} height={300} cone="spot" />
      </div>
      <div style={{ position: "absolute", left: 200, top: 140, width: 160, height: 160, border: "var(--stroke) solid var(--ink)" }}>
        <Art assetKey="bust/doc" act={act} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 80, background: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px" }}>
        <span className="serif" style={{ fontStyle: "italic", fontSize: "var(--fs-sm)", maxWidth: 380 }}>
          “{DOC}”
        </span>
        <span className="rise" data-rest-heal={heal}>
          <Fact sym="heal" n={`+${heal}`} tone="spot" size={36} tip={heal > 0 ? { title: `Heal ${heal}`, line: "A day at Doc's." } : { title: "Full HP", line: "A day at Doc's, at full HP already." }} />
        </span>
      </div>
    </div>
  );
}
