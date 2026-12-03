// The stage without WebGL (SPEC §5.9): the picture behind the whole screen as
// an image, the figures as <img> in their idle poses on their shadows, the
// rain as a CSS layer where it rains, and the shade under the bottom band. It
// does not move, except the rain (held still under reduced motion). Input
// never waits on it.

import { useMemo } from "react";
import { artManifest, resolveAsset } from "../shared/assets/resolve.ts";
import { STAGE } from "../shared/layout/encounter.ts";
import { Art } from "../shared/ui/Art.tsx";
import { heightShare } from "./actors.ts";
import { shadeAt, shadeStops } from "./shade.ts";
import { RAIN_LAYERS, RAIN_SLANT, RAIN_TILE, rainTile } from "./rain.ts";
import type { StageScene } from "./scene.ts";

function Figure(props: { readonly id: string; readonly role: string; readonly act: number; readonly x: number; readonly y: number; readonly unit: number; readonly slot: number | null; readonly ceiling: number }) {
  const { x, y } = props;
  const key = `char/${props.id}/idle`;
  const entry = resolveAsset(key, props.act)?.status === "real" ? artManifest()?.characters[props.id] : undefined;
  const m = artManifest();
  const share = heightShare(props.id, props.role);
  const tall = share * (STAGE.feet - STAGE.head) * props.unit;
  // Under the ceiling, as on the Pixi stage: a figure taller than the stage can show is drawn smaller, whole.
  const fit = Math.min(1, (y - props.ceiling) / tall);
  const unit = props.unit * fit;
  const h = tall * fit;
  const shadow = h * (props.role === "swarm" ? 1.4 : 0.42);
  let box: { left: number; top: number; width: number; height: number };
  if (entry !== undefined && m !== null) {
    // A crowded row: the canvas at most 1.6 slots wide (a figure's alpha is about two thirds of its canvas), so
    // neighbours overlap by about a fifth, as the Pixi stage measures exactly.
    const k = Math.min(unit / m.spritePxPerUnit, props.slot === null ? Infinity : (props.slot * 1.6) / entry.canvas[0]);
    box = { left: x - entry.anchor * k, top: y - entry.baseline * k, width: entry.canvas[0] * k, height: entry.canvas[1] * k };
  } else {
    const w = Math.min(props.slot === null ? Infinity : props.slot * 1.25, h * (props.role === "swarm" ? 2 : 0.7));
    box = { left: x - w / 2, top: y - h, width: w, height: h };
  }
  return (
    <>
      <div style={{ position: "absolute", left: x - shadow / 2, top: y - shadow * 0.06, width: shadow, height: shadow * 0.12, borderRadius: "50%", background: "var(--stage-shadow)", opacity: "var(--stage-shadow-alpha)" }} />
      <div style={{ position: "absolute", ...box }}>
        <Art assetKey={key} act={props.act} fit="contain" style={{ objectPosition: "bottom" }} />
      </div>
    </>
  );
}

/** The rain's two tiles as data URLs, drawn once. */
function useRainTiles(on: boolean): readonly string[] {
  return useMemo(() => (on && typeof document !== "undefined" ? RAIN_LAYERS.map((l) => rainTile(l).toDataURL()) : []), [on]);
}

/** One rain cycle: each tile falls its own height along the slant, the near one twice as often as the far. */
const RAIN_CSS = `
@keyframes stage-rain { from { background-position: 0 0, 0 0; } to { background-position: ${RAIN_TILE * RAIN_SLANT}px ${RAIN_TILE}px, ${2 * RAIN_TILE * RAIN_SLANT}px ${2 * RAIN_TILE}px; } }
[data-stage-rain] { animation: stage-rain 640ms linear infinite; }
.enc-reduced [data-stage-rain] { animation: none; }
`;

export function StageFallback(props: { readonly scene: StageScene }) {
  const s = props.scene;
  const p = s.picture;
  const tiles = useRainTiles(s.raining);
  const st = shadeStops(s);
  const shade = (y: number) => `color-mix(in srgb, var(--stage-shade) ${Math.round(shadeAt(y, st) * 100)}%, transparent) ${Math.round(y - st.top)}px`;
  return (
    <div data-stage="fallback" data-raining={s.raining ? "true" : undefined} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ink)" }}>
      <div style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h }}>
        <Art assetKey={s.plateKey} act={s.act} fit="cover" />
      </div>
      <Figure id="augie" role="augie" act={s.act} x={s.augie.feet.x} y={s.augie.feet.y} unit={s.unit} slot={null} ceiling={-Infinity} />
      {s.enemies.map((e) => (
        <Figure key={e.uid} id={e.id} role={e.role} act={s.act} x={e.feet.x} y={e.feet.y} unit={s.unit} slot={e.slotWidth} ceiling={s.ceiling} />
      ))}
      {tiles.length > 0 && (
        <>
          <style>{RAIN_CSS}</style>
          <div
            data-stage-rain="true"
            style={{ position: "absolute", left: 0, top: 0, width: s.width, height: Math.min(s.height, p.y + p.h), backgroundImage: tiles.map((t) => `url(${t})`).join(", "), backgroundSize: `${RAIN_TILE}px ${RAIN_TILE}px`, mixBlendMode: "screen", pointerEvents: "none" }}
          />
        </>
      )}
      <div style={{ position: "absolute", left: 0, top: st.top, width: s.width, height: s.height - st.top, background: `linear-gradient(to bottom, ${[st.top, (st.top + st.full) / 2, st.full, st.edge].map(shade).join(", ")})` }} />
    </div>
  );
}
