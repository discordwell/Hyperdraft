// Room 9 (SPEC §7.8, story section 12): after a lost run, one panel with no
// spot colour: green walls drawn as paper on ink, a hanging bulb and Strand
// at the desk. One scene plays, the first eligible in order, each once; with
// none eligible, Strand reads back a true line from the dead run. A press
// moves on to the summary.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run.

import { useEffect, useState } from "react";
import type { ClientProfile } from "../shared/session/profile.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { NO_SPOT_ACT } from "../assets/ink.ts";
import { Art } from "../shared/ui/Art.tsx";
import { runAccount } from "./account.ts";
import { Bulb } from "./parts.tsx";
import "./style.ts";

export type Room9Scene = { readonly id: string; readonly title: string; readonly line: string; readonly eligible: (p: ClientProfile) => boolean };

/** Story section 12's scenes, in the order the first eligible one plays. Teaching data, not content (SPEC §17). */
export const ROOM9_SCENES: readonly Room9Scene[] = [
  {
    id: "mayor",
    title: "Stop Telling It With the Mayor In It",
    line: "End it on Dunne, Augie. Everybody likes Dunne for it.",
    // Mayor Hale seen on a stage is not tracked yet; the scene waits for that profile field.
    eligible: () => false,
  },
  { id: "told-different", title: "You Told It Different", line: "'The chandeliers went out.' Last time you said the band stopped.", eligible: (p) => p.deaths.filter((d) => d.act === 3).length === 1 },
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is the witness's signature, so Strand holds out the 1921 pen again (story
  // v3 7.5). A new id, so a profile that saw the old Act 2 scene sees this one once.
  { id: "strands-pen", title: "Where It Says Witness", line: "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'", eligible: (p) => p.deaths.some((d) => d.act === 2) },
  { id: "toe-tag", title: "Toe Tag", line: "Doc lifts a sheet on a John Doe with taped knuckles and chalked palms, writes \"unknown,\" and drinks.", eligible: (p) => p.deaths.filter((d) => d.act === 1).length === 2 },
  { id: "from-the-top", title: "From the Top", line: "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed.", eligible: (p) => p.deaths.length >= 1 },
];

export function room9Scene(p: ClientProfile): Room9Scene | null {
  return ROOM9_SCENES.find((s) => s.eligible(p) && !p.room9Seen.includes(s.id)) ?? null;
}

/**
 * Story section 12's hint when no scene is left: Strand reads back a true line from the dead run, its last case. Not its
 * turn (screen look 3, defect 5, 2026-12-05): the owner, 2026-12-04 (BRIEF 5.4), "I don't want a timer", and no turn
 * number stands anywhere a player looks.
 */
export function readBack(caseName: string | null): string {
  if (caseName === null) return "From the top, Mr. Sloane. Slower this time.";
  return `You say you went down in ${caseName}, Mr. Sloane. From the top. Slower this time.`;
}

/** The room drawn in code: wall seams as paper lines on ink, the bulb, the desk. Real art (`panel/room9`) replaces it by file name. */
function Room() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <rect width="960" height="540" fill="var(--ink)" />
      {[120, 240, 360, 600, 720, 840].map((x) => (
        <line key={x} x1={x} y1={0} x2={x} y2={380} stroke="var(--paper)" strokeWidth={1.5} />
      ))}
      <line x1={0} y1={300} x2={960} y2={300} stroke="var(--paper)" strokeWidth={3} />
      <rect x={250} y={392} width={460} height={34} fill="var(--paper)" />
      <rect x={280} y={426} width={26} height={114} fill="var(--paper)" />
      <rect x={654} y={426} width={26} height={114} fill="var(--paper)" />
      <rect x={560} y={372} width={46} height={22} fill="var(--ink)" stroke="var(--paper)" strokeWidth={2} />
      <path d="M612 380 h12 a6 6 0 0 1 0 10 h-12" fill="none" stroke="var(--paper)" strokeWidth={2} />
    </svg>
  );
}

/**
 * Strand at the painted desk, in the 960 by 540 panel's pixels: the table's back edge where his bust stands (measured
 * on style B's panel/room9: 605 to 621 of 941 under him, so 348 of 540), the bust's square, and where its hard cut
 * across the chest falls in that square (bust/strand: opaque to row 889 of 1024). Regression (2026-12-03,
 * VERIFY-client-b defect 8): the cut stood 26 px above the table and he floated on the wall.
 */
export const STRAND = { left: 360, size: 230, tableEdge: 348, cut: 889 / 1024 } as const;

/** The bust's top: its cut on the table's back edge. */
export function strandTop(): number {
  return STRAND.tableEdge - STRAND.cut * STRAND.size;
}

export function Room9() {
  const store = useStore();
  const snap = useSnap();
  // Chosen once, as the panel opens: marking it seen must not swap it for the next scene on a re-render.
  const [scene] = useState(() => room9Scene(snap.profile));
  useEffect(() => {
    document.documentElement.dataset["act"] = "none";
    if (scene !== null) store.markRoom9(scene.id);
  }, [scene, store]);
  const fatal = [...runAccount(snap.journal, { startHp: 0, lost: true })].reverse().find((l) => l.kind === "case");
  const line = scene?.line ?? readBack(fatal?.kind === "case" ? fatal.name : null);
  const panel = resolveAsset("panel/room9", NO_SPOT_ACT);
  const drawn = panel === null || panel.status === "drawn";
  return (
    <div data-region="room9" className="run-screen" style={{ display: "block", cursor: "pointer" }} onClick={() => store.dismissRoom9()}>
      <div style={{ position: "absolute", left: "50%", top: 40, width: 960, height: 540, transform: "translateX(-50%)", border: "var(--stroke-heavy) solid var(--paper)", overflow: "hidden" }}>
        {drawn ? (
          <>
            <Room />
            <div style={{ position: "absolute", left: 330, top: 0, width: 300, height: 400 }}>
              <Bulb width={300} height={400} cone="paper" />
            </div>
            <div style={{ position: "absolute", left: 425, top: 250, width: 110, height: 142, overflow: "hidden" }}>
              <Art assetKey="bust/strand" act={NO_SPOT_ACT} />
            </div>
          </>
        ) : (
          <>
            <Art assetKey="panel/room9" act={NO_SPOT_ACT} />
            {/* The painted room is empty (tools/art/scenes.ts: the bulb "over a bare wooden table"); SPEC §7.8 puts Strand
                at the desk, so his bust sits behind the table's back edge, under the bulb, its cut on that edge. */}
            <div data-strand="desk" style={{ position: "absolute", left: STRAND.left, top: strandTop(), width: STRAND.size, height: STRAND.tableEdge - strandTop(), overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: STRAND.size, height: STRAND.size }}>
                <Art assetKey="bust/strand" act={NO_SPOT_ACT} fit="contain" />
              </div>
            </div>
          </>
        )}
        <div className="kicker" style={{ position: "absolute", left: 16, top: 12, background: "var(--ink)", padding: "2px 6px" }}>
          ROOM 9, FOURTH PRECINCT
        </div>
      </div>
      <div className="col" style={{ position: "absolute", left: "50%", top: 600, width: 960, transform: "translateX(-50%)", gap: 10, alignItems: "center", textAlign: "center" }}>
        <h2 style={{ fontSize: "calc(var(--fs-xl) * 1.4)" }}>{scene?.title ?? "Room 9"}</h2>
        <p className="serif" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.35, maxWidth: 820 }}>
          {line}
        </p>
        <button type="button" data-control="room9-next" data-move-on="go-on" onClick={() => store.dismissRoom9()} style={{ marginTop: 8 }}>
          GO ON
        </button>
      </div>
    </div>
  );
}
