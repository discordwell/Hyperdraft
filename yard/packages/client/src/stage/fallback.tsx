// The stage without WebGL (SPEC §5.9): the picture behind the whole screen as
// an image (flipped for a reverse shot), the figures as <img> on their
// shadows, Augie in his step's pose at its spot, the enemies idle, the
// bystanders and the waiting figures behind them (darker, a waiting one's rim
// lit while its tell shows; behind the plate's cut foreground, and clipped to the
// opening one is seen through), the rain as a CSS layer where it rains, and the
// shade under the bottom band. It does not move, except the rain (held still
// under reduced motion). Input never waits on it.

import { useMemo } from "react";
import { artManifest, occludersOf, personEntry, resolveAsset } from "../shared/assets/resolve.ts";
import { openingOnScreen } from "../shared/layout/stand.ts";
import { skin } from "../shared/theme/skin.ts";
import { Art } from "../shared/ui/Art.tsx";
import { shadeAt, shadeStops } from "./shade.ts";
import { RAIN_LAYERS, RAIN_SLANT, RAIN_TILE, rainTile } from "./rain-tile.ts";
import type { StageScene } from "./scene.ts";

type Look = { readonly pose?: string; readonly person?: boolean; readonly value?: number; readonly rim?: boolean };

function Figure(props: { readonly id: string; readonly role: string; readonly act: number; readonly x: number; readonly y: number; readonly height: number; readonly slot: number | null; readonly look?: Look; readonly clip?: readonly { readonly x: number; readonly y: number }[] | null }) {
  const { x, y } = props;
  const look = props.look ?? {};
  // The DOM stage draws a left-facing pose ("lips.left") as the pose itself: it has no raster of its own to load.
  const key = look.person === true ? `person/${props.id}` : `char/${props.id}/${(look.pose ?? "idle").replace(/\.left$/, "")}`;
  const real = resolveAsset(key, props.act)?.status === "real";
  const entry = !real ? undefined : look.person === true ? personEntry(props.id) : artManifest()?.characters[props.id];
  const m = artManifest();
  // At the layout's height for it, as on the Pixi stage.
  const h = props.height;
  const shadow = h * (props.role === "swarm" ? 1.4 : 0.42);
  let box: { left: number; top: number; width: number; height: number };
  if (entry !== undefined && m !== null) {
    // A crowded row: the canvas at most 1.6 slots wide (a figure's alpha is about two thirds of its canvas), so
    // neighbours overlap by about a fifth, as the Pixi stage measures exactly.
    const k = Math.min(h / (entry.height * m.spritePxPerUnit), props.slot === null ? Infinity : (props.slot * 1.6) / entry.canvas[0]);
    box = { left: x - entry.anchor * k, top: y - entry.baseline * k, width: entry.canvas[0] * k, height: entry.canvas[1] * k };
  } else {
    const w = Math.min(props.slot === null ? Infinity : props.slot * 1.25, h * (props.role === "swarm" ? 2 : 0.7));
    box = { left: x - w / 2, top: y - h, width: w, height: h };
  }
  const figure = (
    <div data-figure={props.id} style={{ position: "absolute", ...box, filter: figureFilter(look) }}>
      <Art assetKey={key} act={props.act} fit="contain" style={{ objectPosition: "bottom" }} />
    </div>
  );
  // Seen through an opening (ui-v2 D12; the Pixi stage's clip): clipped to it, with no floor under it.
  if (props.clip != null) return <div style={{ position: "absolute", inset: 0, clipPath: polygonCss(props.clip) }}>{figure}</div>;
  return (
    <>
      <div style={{ position: "absolute", left: x - shadow / 2, top: y - shadow * 0.06, width: shadow, height: shadow * 0.12, borderRadius: "50%", background: "var(--stage-shadow)", opacity: "var(--stage-shadow-alpha)" }} />
      {figure}
    </>
  );
}

const polygonCss = (pts: readonly { readonly x: number; readonly y: number }[]): string => `polygon(${pts.map((q) => `${q.x}px ${q.y}px`).join(", ")})`;

/** A bystander's or a waiting figure's value as a CSS filter, and a lit rim as drop shadows in the rim colour. */
function figureFilter(look: Look): string | undefined {
  const parts: string[] = [];
  if (look.value !== undefined && look.value < 1) parts.push(`brightness(${look.value})`);
  if (look.rim === true) for (const [dx, dy] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) parts.push(`drop-shadow(${dx}px ${dy}px 0 var(--stage-rim))`);
  return parts.length === 0 ? undefined : parts.join(" ");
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
      <div style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, transform: s.mirror ? "scaleX(-1)" : undefined }}>
        <Art assetKey={s.plateKey} act={s.act} fit="cover" />
      </div>
      {s.waiting.map((w) => (
        <Figure key={w.key} id={w.id} role={w.role} act={s.act} x={w.feet.x} y={w.feet.y} height={w.height} slot={null} look={{ value: skin.stage.waiting, rim: w.due }} clip={w.clip} />
      ))}
      {s.people.flatMap((p) => (p.drawn === null ? [] : [p])).map((p) => (
        <Figure key={p.key} id={p.drawn!} role="person" act={s.act} x={p.feet.x} y={p.feet.y} height={p.height} slot={null} look={{ person: true, value: skin.stage.bystander }} clip={p.clip} />
      ))}
      {/* The plate's cut foreground over who stands upstage, under every fighter (ui-v2 D15), as the Pixi stage draws it. */}
      {occludersOf(s.plateKey).map((poly, i) => (
        <div key={`occ${i}`} style={{ position: "absolute", inset: 0, clipPath: polygonCss(openingOnScreen(p, poly, s.mirror)) }}>
          <div style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, transform: s.mirror ? "scaleX(-1)" : undefined }}>
            <Art assetKey={s.plateKey} act={s.act} fit="cover" />
          </div>
        </div>
      ))}
      <Figure id="augie" role="augie" act={s.act} x={s.augie.feet.x} y={s.augie.feet.y} height={s.augie.height} slot={null} look={{ pose: s.augie.pose }} />
      {s.enemies.map((e) => (
        <Figure key={e.uid} id={e.id} role={e.role} act={s.act} x={e.feet.x} y={e.feet.y} height={e.height} slot={e.slotWidth} />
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
