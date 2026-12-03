// The intro card over the stage plate (SPEC §7.2): the case name, "HEAT ON
// TURN n", and on a new run "HARROW, 1931" and "DAY 1". A press skips it.

import type { Intro } from "../shared/app/store.ts";
import { skin } from "../shared/theme/skin-a.ts";

export function IntroCard(props: { readonly intro: Intro }) {
  const i = props.intro;
  return (
    <div data-region="intro" className="col ink" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 8, zIndex: "var(--z-flight)" }}>
      {i.firstOfRun && <div className="display">{skin.title.place.toUpperCase()}</div>}
      <div className="display">DAY {i.day}</div>
      <h1 style={{ fontSize: "var(--fs-title)" }}>{i.caseName}</h1>
      <div className="display spot">HEAT ON TURN {i.heatTurn}</div>
    </div>
  );
}
