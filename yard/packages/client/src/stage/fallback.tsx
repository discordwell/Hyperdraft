// The stage without WebGL (SPEC §5.9): the plate as a background image and the
// sprites as <img> with CSS transforms. Input never waits on the stage.

import { Art } from "../shared/ui/Art.tsx";
import type { StageScene } from "./scene.ts";

export function StageFallback(props: { readonly scene: StageScene }) {
  const s = props.scene;
  const actor = (key: string, x: number, y: number, h: number, flip: boolean) => (
    <div key={key} style={{ position: "absolute", left: x - h * 0.35, top: y - h, width: h * 0.7, height: h, transform: flip ? "scaleX(-1)" : undefined }}>
      <Art assetKey={key} act={s.act} fit="contain" style={{ objectPosition: "bottom" }} />
    </div>
  );
  return (
    <div data-stage="fallback" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Art assetKey={`bg/case/${s.caseId}`} act={s.act} />
      {actor("char/augie/idle", s.augie.feet.x, s.augie.feet.y, s.augie.height, false)}
      {s.enemies.map((e) => actor(`char/${e.id}/idle`, e.feet.x, e.feet.y, e.role === "swarm" ? e.height * 0.5 : e.height, false))}
    </div>
  );
}
