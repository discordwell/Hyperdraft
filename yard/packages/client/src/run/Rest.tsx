// Rest has no view of its own (SPEC §7.6): Doc's morgue plays over the board
// while the `day "offDuty"` replay runs, with the heal rising in the run bar.

import { useSnap } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";

export function Rest() {
  const snap = useSnap();
  return (
    <div data-region="rest" className="col ink" style={{ position: "absolute", inset: "20% 30%", alignItems: "center", justifyContent: "center", gap: 8, border: "var(--stroke) solid var(--paper)", zIndex: "var(--z-flight)" }}>
      <div style={{ width: 120, height: 120 }}>
        <Art assetKey="bust/doc" act={snap.obs?.run.act ?? 1} />
      </div>
      <div className="display">THE MORGUE</div>
      <div className="display">HP {snap.view?.hp ?? 0}</div>
    </div>
  );
}
