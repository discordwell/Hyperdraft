// Room 9 (SPEC §7.8, story section 12): after a lost run, one panel with no
// spot colour, green walls drawn as paper on ink, a hanging bulb and Strand at
// the desk. One scene plays, the first eligible in order, each once. A press
// moves on to the summary.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run.

import { useEffect, useState } from "react";
import type { ClientProfile } from "../shared/session/profile.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";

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
  { id: "another-dollar", title: "Another Dollar", line: "Ida leaves another dollar at the desk, since it's taking longer than four.", eligible: (p) => p.deaths.some((d) => d.act === 2) },
  { id: "toe-tag", title: "Toe Tag", line: "Doc lifts a sheet on a John Doe with taped knuckles and chalked palms, writes \"unknown,\" and drinks.", eligible: (p) => p.deaths.filter((d) => d.act === 1).length === 2 },
  { id: "from-the-top", title: "From the Top", line: "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from the four dollars.", eligible: (p) => p.deaths.length >= 1 },
];

export function room9Scene(p: ClientProfile): Room9Scene | null {
  return ROOM9_SCENES.find((s) => s.eligible(p) && !p.room9Seen.includes(s.id)) ?? null;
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
  const last = snap.journal.at(-1)?.lines.at(-1) ?? "That isn't how it went.";
  return (
    <div data-region="room9" className="col ink" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 16, border: "var(--stroke-heavy) solid var(--paper)" }} onClick={() => store.dismissRoom9()}>
      <div className="display">ROOM 9</div>
      <div style={{ width: 160, height: 160 }}>
        <Art assetKey="bust/strand" act={1} />
      </div>
      <h2>{scene?.title ?? "Room 9"}</h2>
      <p style={{ maxWidth: 640, textAlign: "center", fontSize: "var(--fs-lg)" }}>{scene?.line ?? last}</p>
      <button type="button" data-control="room9-next" onClick={() => store.dismissRoom9()}>
        GO ON
      </button>
    </div>
  );
}
