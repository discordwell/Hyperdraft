// The intro card over the stage plate (SPEC §7.2, §7.7): the case name in
// display type and "HEAT ON TURN n"; on a new run "HARROW, 1931" and "DAY 1"
// above it; "ON THE BEAT" when the day was walked; on the boss's day its
// name. It holds for the intro beat; a press skips it.

import type { Intro } from "../shared/app/store.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin-a.ts";
import "./style.ts";

export function IntroCard(props: { readonly intro: Intro }) {
  const i = props.intro;
  const store = useStore();
  const snap = useSnap();
  const content = store.game.content;
  const enc = snap.encounter;
  const beat = snap.journal.at(-1)?.t === "walkBeat";
  const boss = enc?.enemies.find((e) => content.enemies[e.enemy]?.role === "boss") ?? null;
  return (
    // A new run's card stands over its first turn (§3.3). A followed lead's card comes before the case is dealt, so it
    // covers the screen in ink until `encounterStarted` cuts to the new case (§3.4), with nothing of the last case behind it.
    <div data-region="intro" data-cover={i.firstOfRun ? undefined : "true"} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", background: i.firstOfRun ? undefined : "var(--ink)" }}>
      <div className="col" style={{ width: "100%", alignItems: "center", gap: 10, padding: "36px 24px 40px", background: "var(--ink)", borderTop: "var(--stroke) solid var(--paper)", borderBottom: "var(--stroke) solid var(--paper)", textAlign: "center" }}>
        <div className="kicker" style={{ fontSize: "var(--fs-md)", letterSpacing: "0.3em" }}>
          {i.firstOfRun ? `${skin.title.place.toUpperCase()} · DAY ${i.day}` : beat ? `ON THE BEAT · DAY ${i.day}` : `DAY ${i.day}`}
        </div>
        <h1 style={{ fontSize: "calc(var(--fs-title) * 1.2)", lineHeight: 0.95, maxWidth: 1100 }}>{i.caseName}</h1>
        {boss !== null && (
          <div className="display" style={{ fontSize: "var(--fs-xl)" }}>
            {boss.cast ?? boss.name}
          </div>
        )}
        <div className="display spot" style={{ fontSize: "var(--fs-xl)", letterSpacing: "0.12em" }}>
          HEAT ON TURN {i.heatTurn}
        </div>
      </div>
    </div>
  );
}
