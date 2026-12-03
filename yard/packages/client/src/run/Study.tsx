// Study (SPEC §7.5): each upgradeable card as a pair, its face and its
// upgraded face, with the changed words underlined, UPGRADE under each, and
// DONE STUDYING.

import type { CardView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";

/** The words of `after` that are not in `before` at the same place: a plain word diff (SPEC §3.2 rule 1 allows it). */
export function changedWords(before: string, after: string): readonly { readonly word: string; readonly changed: boolean }[] {
  const a = before.split(/\s+/);
  return after.split(/\s+/).map((w, i) => ({ word: w, changed: a[i] !== w }));
}

export function Study() {
  const snap = useSnap();
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "study") return null;
  const s = obs.screen;
  const act = obs.run.act;
  const deck = new Map<number, CardView>(obs.run.deck.map((c) => [c.uid, c]));
  const unused = s.left;
  return (
    <div data-region="study" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
      <RunBar style={{ height: 36 }} />
      <h2 style={{ padding: 12 }}>{s.left} UPGRADES LEFT</h2>
      <div className="row" style={{ flex: 1, padding: 12, gap: 24, overflowY: "auto" }}>
        {s.upgrades.map((up) => {
          const now = deck.get(up.uid);
          if (now === undefined) return null;
          return (
            <div key={up.uid} className="col" data-card-uid={up.uid}>
              <div className="row" style={{ flexWrap: "nowrap" }}>
                <CardFace face={now} act={act} />
                <CardFace face={up} act={act} />
              </div>
              <div className="small">
                {changedWords(now.text, up.text).map((w, i) => (
                  <span key={i} style={{ textDecoration: w.changed ? "underline" : undefined, textDecorationColor: "var(--spot)" }}>
                    {w.word}{" "}
                  </span>
                ))}
              </div>
              <ActionButton actionKey={keyOf(obs, "upgrade", (a) => a.card === up.uid)}>UPGRADE</ActionButton>
            </div>
          );
        })}
      </div>
      <div style={{ padding: 12 }}>
        <ActionButton actionKey={keyOf(obs, "finishStudy")}>{unused > 0 ? `DONE. ${unused} UPGRADE${unused === 1 ? "" : "S"} UNUSED.` : "DONE STUDYING"}</ActionButton>
      </div>
    </div>
  );
}
