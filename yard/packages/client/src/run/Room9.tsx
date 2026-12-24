// Room 9 (SPEC §7.8, story section 12): after a lost run, one panel with no
// spot colour: green walls, a hanging bulb, a bare table. One scene plays, the
// first eligible in order, each once; with none eligible, Strand reads back a
// true line from the dead run. Two buttons stand under it (the owner, 2026-12-22, on wanting the next run the moment one
// ends): AGAIN, FROM THE TOP begins it at once, as hard and by the same witness, and THE STATEMENT opens the summary.
// The words build
// (BUILD-WORDS W10, 2026-12-09; act3.read.md Part 3): no heading over the line;
// the panel's corner names the room; each scene is one thing on the table, its
// own painting (the coffee, a blank toe tag, the statement and the pen, the
// statement face down, its last page in Strand's hands); Strand's face beside
// his line (VOICE.md rule 1).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { witnessOf } from "@yard/content-noir";
import { useFrameNow } from "../shared/layout/phone.ts";
import { WIDE } from "../shared/layout/screens.ts";
import type { ClientProfile } from "../shared/session/profile.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { NO_SPOT_ACT } from "../assets/ink.ts";
import { Art } from "../shared/ui/Art.tsx";
import { PersonFace } from "../shared/ui/Face.tsx";
import { Bulb } from "./parts.tsx";
import "./style.ts";

/** The painting's panel, in its own px (desk draws it at this size; a phone scales it to cover the screen). */
const PANEL = { w: 960, h: 540 } as const;

/** The thing on the table each scene shows, its painting `panel/room9.<thing>` (W13). */
export type Room9Thing = "coffee" | "tag" | "statement" | "face_down" | "last_page";

export type Room9Scene = { readonly id: string; readonly line: string; readonly thing: Room9Thing; readonly eligible: (p: ClientProfile) => boolean };

/**
 * Story section 12's scenes, in the order the first eligible one plays. Teaching data, not content (SPEC §17). The
 * mayor's scene is cut with its words (the table, 2026-12-09; it never played: Hale seen on a stage was not tracked).
 */
export const ROOM9_SCENES: readonly Room9Scene[] = [
  { id: "told-different", line: "A man walked into a mirror? Tell it again, and leave the mirror out.", thing: "face_down", eligible: (p) => p.deaths.filter((d) => d.act === 3).length === 1 },
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is the witness's signature, so Strand holds out the 1921 pen again (story
  // v3 7.5). A new id, so a profile that saw the old Act 2 scene sees this one once.
  { id: "strands-pen", line: "Sign it where it says witness.", thing: "statement", eligible: (p) => p.deaths.some((d) => d.act === 2) },
  { id: "toe-tag", line: "The morgue sent this up. It's off a John Doe with tape on his knuckles, like yours.", thing: "tag", eligible: (p) => p.deaths.filter((d) => d.act === 1).length === 2 },
  { id: "from-the-top", line: "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top.", thing: "coffee", eligible: (p) => p.deaths.length >= 1 },
];

export function room9Scene(p: ClientProfile): Room9Scene | null {
  return ROOM9_SCENES.find((s) => s.eligible(p) && !p.room9Seen.includes(s.id)) ?? null;
}

/**
 * Story section 12's hint when no scene is left and nothing in the run is proved (run/hindsight.ts): Strand reads back
 * from the statement's last page (the summary's struck tile marks the case that ended it). Not its turn (screen look 3, defect 5,
 * 2026-12-05): the owner, 2026-12-04 (BRIEF 5.4), "I don't want a timer", and no turn number stands anywhere a player
 * looks.
 */
export const READ_BACK = "Your statement stops here. Take it from the top, slower this time.";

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
  const [proved] = useState(() => store.readBack());
  const line = scene?.line ?? proved ?? READ_BACK;
  // While a scene plays, what he can prove stands under it.
  const under = scene === null ? null : proved;
  // The scene's own painting when it is on disk; else the bare room with Strand at the desk, as before the words build.
  const thingKey = `panel/room9.${scene?.thing ?? "last_page"}`;
  const thing = resolveAsset(thingKey, NO_SPOT_ACT);
  const own = thing !== null && thing.status === "real";
  const panel = resolveAsset("panel/room9", NO_SPOT_ACT);
  const drawn = !own && (panel === null || panel.status === "drawn");
  // On a phone the painting covers the screen and the line stands over its foot (the YARD kit, DESIGN 1.1); on desk the
  // painting is a 960 by 540 panel with the line under it, larger with a page past 1440.
  const frame = useFrameNow();
  const phone = frame?.form === "phone";
  const cover = frame === null ? 1 : Math.max(frame.size.w / PANEL.w, frame.size.h / PANEL.h);
  const grown = frame === null ? 1 : Math.max(1, frame.size.w / WIDE.w);
  const panelStyle: CSSProperties = phone && frame !== null
    ? { position: "absolute", left: (frame.size.w - PANEL.w * cover) / 2, top: (frame.size.h - PANEL.h * cover) / 2, width: PANEL.w, height: PANEL.h, transform: `scale(${cover})`, transformOrigin: "0 0", overflow: "hidden" }
    : { position: "absolute", left: "50%", top: 40, width: PANEL.w, height: PANEL.h, transform: `translateX(-50%) scale(${grown})`, transformOrigin: "50% 0", border: "var(--stroke-heavy) solid var(--paper)", overflow: "hidden" };
  const run = snap.obs?.run;
  const teller = witnessOf(run?.tuning?.name);
  const next = (
    <div className="room9-next">
      <button type="button" data-control="statement" data-move-on="statement" onClick={() => store.dismissRoom9()}>
        THE STATEMENT
      </button>
      <span className="room9-again">
        <button type="button" className="spot-fill btn-big" data-control="again" data-move-on="again" onClick={() => store.again()}>
          AGAIN, FROM THE TOP
        </button>
        <span className="serif small" data-region="again-on">
          on {run?.difficulty === "hard" ? "Hard" : "Regular"}
          {teller === null ? "" : `, the way ${teller.name} tells it`}
        </span>
      </span>
    </div>
  );
  const kicker = (
    <div className="kicker" style={{ position: "absolute", left: phone ? 12 : 16, top: 12, background: "var(--ink)", padding: "2px 6px" }}>
      ROOM 9, FOURTH PRECINCT
    </div>
  );
  return (
    <div data-region="room9" className="run-screen" style={{ display: "block" }}>
      <div style={panelStyle}>
        {own ? (
          <Art assetKey={thingKey} act={NO_SPOT_ACT} />
        ) : drawn ? (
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
        {!phone && kicker}
      </div>
      {phone && kicker}
      {phone ? (
        <div className="row" style={{ position: "absolute", left: 12, right: 12, bottom: 12, gap: 12, alignItems: "center", flexWrap: "nowrap", padding: "8px 12px", background: "var(--ink)", border: "var(--stroke-hair) solid var(--paper)" }}>
          <div data-room9-line={scene?.id ?? "read-back"} className="row" style={{ flex: 1, minWidth: 0, gap: 12, alignItems: "center", flexWrap: "nowrap" }}>
            <PersonFace person="strand" act={NO_SPOT_ACT} size={44} ring="var(--paper)" />
            <p className="serif" data-words="story" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "left" }}>
              {line}
              {under !== null && <span className="room9-proved">{under}</span>}
            </p>
          </div>
          {next}
        </div>
      ) : (
        <div className="col" style={{ position: "absolute", left: "50%", top: 60 + PANEL.h * grown, width: 960, transform: "translateX(-50%)", gap: 10, alignItems: "center", textAlign: "center" }}>
          <div data-room9-line={scene?.id ?? "read-back"} className="row" style={{ gap: 14, alignItems: "center", flexWrap: "nowrap", maxWidth: 880 }}>
            <PersonFace person="strand" act={NO_SPOT_ACT} size={64} ring="var(--paper)" />
            <p className="serif" data-words="story" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.35, textAlign: "left" }}>
              {line}
              {under !== null && <span className="room9-proved">{under}</span>}
            </p>
          </div>
          {next}
        </div>
      )}
    </div>
  );
}
