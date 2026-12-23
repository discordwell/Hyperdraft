import type { EncounterModel } from "./model.ts";
import type { BossPhase } from "./fx/fx.ts";

/** How wide a letter of the display face is, in parts of its height. */
const WIDE = 0.5;

/**
 * A boss comes as his fight opens: the room is dark but for Augie, his three steps shake it, the light comes and he walks
 * in, and his name stands on the free wall. Any press goes on to the cards (it ends the replay). It takes no press itself.
 */
export function BossComes(props: { readonly m: EncounterModel; readonly uid: number; readonly phase: BossPhase }) {
  const { m, phase } = props;
  const l = m.layout;
  const { w, h } = l.backdrop;
  const { feet, height } = l.augie;
  const seat = m.pv.enemies.findIndex((e) => e.uid === props.uid);
  const name = m.enemyName(props.uid);
  // On the wall left of him, and over Augie's hat.
  const right = (l.enemySlots[seat]?.x ?? w) - 12;
  const letters = Math.min(110 * Math.min(1, h / 768, w / 1024), (right - 24) / (WIDE * name.length));
  const y = Math.min(0.18 * h, feet.y - height - 10 - letters / 2);
  return (
    <div className="boss-comes" data-region="boss-comes" data-phase={phase} style={{ position: "absolute", left: l.backdrop.x, top: l.backdrop.y, width: w, height: h, pointerEvents: "none", overflow: "hidden" }}>
      {/* The page's own dark (theme/css.ts `.dark`), which lay over the way in. */}
      <div className="boss-dark" style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse ${0.5 * height}px ${0.66 * height}px at ${feet.x}px ${feet.y - 0.5 * height}px, transparent 0 80%, var(--ink) 100%)`, filter: "brightness(0.18) saturate(0.4)" }} />
      {phase === "name" && (
        <h1 className="boss-name" aria-live="polite" style={{ position: "absolute", left: 24, width: right - 24, top: y - letters / 2, fontSize: letters }}>
          {name}
        </h1>
      )}
    </div>
  );
}
