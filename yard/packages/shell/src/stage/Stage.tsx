// The stage behind the fight's table: a Pixi canvas fed the game's stage scene on every render and the replay's cues as
// they land (`StageProps`, the one contract between the shell's core and its stage). Without WebGL (or with
// `?nowebgl`), the DOM fallback draws the same scene. A game never touches Pixi: it describes the scene and the stage
// table, and this draws them.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { StageProps } from "../game.ts";
import { StageApp } from "./app.ts";
import { StageFallback } from "./fallback.tsx";
import { levelOf } from "./level.ts";
import { stageResolution } from "./resolution.ts";

export function Stage(props: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<StageApp | null>(null);
  const [failed, setFailed] = useState(() => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl"));
  const { rect } = props.scene;
  // Capped (resolution.ts): a bigger buffer made a drag of a big window slow.
  const resolution = stageResolution(globalThis.devicePixelRatio || 1, props.scale);
  // The newest props, for a stage that finishes starting after them and for what it reads every frame.
  const latest = useRef(props);
  latest.current = props;
  const sized = useRef({ resolution });
  sized.current = { resolution };

  useEffect(() => {
    if (failed) {
      latest.current.onApi(null);
      return;
    }
    if (canvas.current === null) return;
    const p = latest.current;
    let cancelled = false;
    let unsubscribe = () => {};
    void StageApp.create(canvas.current, { width: rect.w, height: rect.h, resolution: sized.current.resolution }, { clock: p.clock, replay: p.replay, table: p.table, art: p.art, tokens: p.tokens, frozen: p.frozen, level: () => levelOf(latest.current.motion()) }).then((a) => {
      if (cancelled) {
        a?.destroy();
        return;
      }
      if (a === null) {
        setFailed(true);
        return;
      }
      app.current = a;
      // How far each blow must travel from where the figures stand, so the replay times an attack by it.
      p.replay.setReach((who, at) => a.reachMs(who, at));
      const l = latest.current;
      a.layout(l.scene.rect.w, l.scene.rect.h, sized.current.resolution, l.scene);
      unsubscribe = p.replay.subscribe((d) => a.onCue(d));
      l.onApi({ ready: () => a.ready(), probe: () => a.probe(), draw: () => a.draw1() });
    });
    return () => {
      cancelled = true;
      unsubscribe();
      app.current?.destroy();
      app.current = null;
      p.replay.setReach(null);
      latest.current.onApi(null);
    };
    // The app lives as long as the stage; sizes and scenes go through layout below.
  }, [failed]);

  // Before the browser paints, in the commit that laid the page out (BRIEF 5.13: resizing must not pop in).
  useLayoutEffect(() => {
    app.current?.layout(rect.w, rect.h, resolution, props.scene);
  }, [rect.w, rect.h, resolution, props.scene]);

  return (
    <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
      {failed ? <StageFallback scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} /> : <canvas ref={canvas} style={{ width: rect.w, height: rect.h, display: "block" }} />}
    </div>
  );
}
