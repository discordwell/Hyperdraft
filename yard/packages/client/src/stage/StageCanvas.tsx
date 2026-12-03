// The stage region (SPEC §5.9): a Pixi canvas the size of the stage rectangle,
// fed the scene on every render and the timeline's cues as they land. Pixi
// runs only on the encounter screen; without WebGL the DOM fallback draws.

import { useEffect, useRef, useState } from "react";
import { useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { StageApp } from "./app.ts";
import { StageFallback } from "./fallback.tsx";
import type { StageScene } from "./scene.ts";

export function StageCanvas(props: { readonly rect: Rect; readonly scale: number; readonly scene: StageScene }) {
  const store = useStore();
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<StageApp | null>(null);
  const scene = useRef(props.scene);
  scene.current = props.scene;
  const [failed, setFailed] = useState(() => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl"));
  const resolution = (globalThis.devicePixelRatio || 1) * props.scale;

  useEffect(() => {
    if (failed || canvas.current === null) return;
    let cancelled = false;
    let unsubscribe = () => {};
    void StageApp.create(canvas.current, { width: props.rect.w, height: props.rect.h, resolution }, store.clock).then((a) => {
      if (cancelled) {
        a?.destroy();
        return;
      }
      if (a === null) {
        setFailed(true);
        return;
      }
      app.current = a;
      a.update(scene.current);
      unsubscribe = store.timeline.subscribe((d) => a.onCue(d));
    });
    return () => {
      cancelled = true;
      unsubscribe();
      app.current?.destroy();
      app.current = null;
    };
    // The app lives as long as the encounter screen; size changes go through resize below.
  }, [failed]);

  useEffect(() => {
    app.current?.resize(props.rect.w, props.rect.h, resolution);
  }, [props.rect.w, props.rect.h, resolution]);

  useEffect(() => {
    app.current?.update(props.scene);
  }, [props.scene]);

  return (
    <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: props.rect.x, top: props.rect.y, width: props.rect.w, height: props.rect.h, overflow: "hidden" }}>
      {failed ? <StageFallback scene={props.scene} /> : <canvas ref={canvas} style={{ width: props.rect.w, height: props.rect.h, display: "block" }} />}
    </div>
  );
}
