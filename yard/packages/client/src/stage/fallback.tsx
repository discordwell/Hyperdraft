// The stage without WebGL (SPEC §5.9): the plate as a background image and the
// figures as <img> in their idle poses, each standing in its paper pool over an
// ink shadow as on the Pixi stage. It does not move. Input never waits on it.

import { Art } from "../shared/ui/Art.tsx";
import { roleHeight } from "./actors.ts";
import type { StageScene } from "./scene.ts";

function Figure(props: { readonly assetKey: string; readonly act: number; readonly x: number; readonly y: number; readonly h: number; readonly w: number; readonly lit: boolean }) {
  const { x, y, h, w } = props;
  const pool = w * (props.lit ? 0.95 : 0.7);
  return (
    <>
      <div style={{ position: "absolute", left: x - pool / 2, top: y - pool * 0.08, width: pool, height: pool * 0.16, borderRadius: "50%", background: "var(--paper)" }} />
      <div style={{ position: "absolute", left: x - w * 0.21, top: y - w * 0.05, width: w * 0.42, height: w * 0.1, borderRadius: "50%", background: "var(--ink)" }} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h }}>
        <Art assetKey={props.assetKey} act={props.act} fit="contain" style={{ objectPosition: "bottom" }} />
      </div>
    </>
  );
}

export function StageFallback(props: { readonly scene: StageScene }) {
  const s = props.scene;
  return (
    <div data-stage="fallback" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ink)" }}>
      <Art assetKey={`bg/case/${s.caseId}`} act={s.act} />
      <Figure assetKey="char/augie/idle" act={s.act} x={s.augie.feet.x} y={s.augie.feet.y} h={s.augie.height} w={s.augie.height * 0.5} lit />
      {s.enemies.map((e) => {
        const h = e.height * roleHeight(e.role);
        return <Figure key={e.uid} assetKey={`char/${e.id}/idle`} act={s.act} x={e.feet.x} y={e.feet.y} h={h} w={Math.min(e.slotWidth * 0.92, h * (e.role === "swarm" ? 2 : 0.7))} lit={false} />;
      })}
    </div>
  );
}
