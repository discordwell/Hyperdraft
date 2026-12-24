// The 2D stage's canvas: Pixi, fed the game's stage scene on every render and the replay's cues as they land. Fetched
// behind the title (Stage.tsx `CANVAS`), with Pixi and the renderer a browser with WebGL runs, so a fight waits for no
// more of them once this file is here.
//
// The canvas draws a frame or more after the page does (WebGL starts, pictures load), so under it the backdrop is drawn
// in the page from the first frame, and at motion off, where nothing walks in, so are the figures, until the canvas has
// drawn them. The stage tells the page who stands in their place (`onPresent`). A canvas that fails, or whose graphics
// the browser takes and keeps, gives way to the DOM's drawing while the stage stands.

import "pixi.js/browser";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { StageProps } from "../game.ts";
import { StageApp } from "./app.ts";
import { StageUnder } from "./fallback.tsx";
import { levelOf } from "./level.ts";
import { StageBox, StageInPage, standsAtOnce } from "./Stage.tsx";
import { stageResolution } from "./resolution.ts";

/** Named here so that it comes with the canvas: Pixi fetches its renderer by itself otherwise, as the first fight opens. */
export { WebGLRenderer } from "pixi.js";
export { loadFigures } from "./actors.ts";

export function CanvasStage(props: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<StageApp | null>(null);
  const [failed, setFailed] = useState(false);
  // Whether the canvas has drawn the scene, its pictures landed: the page's own drawing under it goes then.
  const [drawn, setDrawn] = useState(false);
  const { rect } = props.scene;
  const left = props.bleed?.left ?? 0;
  const right = props.bleed?.right ?? 0;
  const wide = left + rect.w + right;
  // Capped (resolution.ts): a bigger buffer made a drag of a big window slow.
  const resolution = stageResolution(globalThis.devicePixelRatio || 1, props.scale, props.form ?? "desk");
  // The newest props, for a stage that finishes starting after them and for what it reads every frame.
  const latest = useRef(props);
  latest.current = props;
  const sized = useRef({ resolution });
  sized.current = { resolution };

  useEffect(() => {
    if (failed || canvas.current === null) return;
    const p = latest.current;
    let cancelled = false;
    let unsubscribe = () => {};
    void StageApp.create(canvas.current, { width: wide, height: rect.h, resolution: sized.current.resolution }, { clock: p.clock, replay: p.replay, table: p.table, art: p.art, tokens: p.tokens, frozen: p.frozen, holding: () => latest.current.holding?.() ?? false, under: () => latest.current.under === true, clears: () => latest.current.clears === true, jump: () => latest.current.jump ?? null, stands: p.stands?.() === true, level: () => levelOf(latest.current.motion()), onPresent: (ids) => latest.current.onPresent(ids), ...(p.onAway === undefined ? {} : { onAway: (away) => latest.current.onAway?.(away) }), onFail: () => setFailed(true) }).then((a) => {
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
      // How long each figure's going runs, so a cut waits until the felled have gone.
      p.replay.setGoing((who, how, kill) => a.goingMs(who, how, kill));
      // Whether every figure stands in its place, so the page rests only once the last walk has ended.
      p.replay.setPlaced(() => a.placed());
      const l = latest.current;
      const b = l.bleed ?? { left: 0, right: 0 };
      a.layout(b.left + l.scene.rect.w + b.right, l.scene.rect.h, sized.current.resolution, l.scene, b);
      unsubscribe = p.replay.subscribe((d) => a.onCue(d));
      l.onApi({ ready: () => a.ready(), stands: () => a.stands(), probe: () => a.probe(), draw: () => a.draw1() });
      void a.ready().then(() => {
        if (!cancelled) setDrawn(true);
      });
    });
    return () => {
      cancelled = true;
      unsubscribe();
      app.current?.destroy();
      app.current = null;
      p.replay.setReach(null);
      p.replay.setGoing(null);
      p.replay.setPlaced(null);
      latest.current.onApi(null);
    };
    // The app lives as long as the stage; sizes and scenes go through layout below.
  }, [failed]);

  // Before the browser paints, in the commit that laid the page out (BRIEF 5.13: resizing must not pop in).
  useLayoutEffect(() => {
    app.current?.layout(wide, rect.h, resolution, props.scene, { left, right });
  }, [rect.w, rect.h, left, right, resolution, props.scene, props.under, props.clears, props.jump]);

  // Where nobody walks in the figures stand in the page's drawing until the canvas has drawn them.
  const still = standsAtOnce(props);

  if (failed) return <StageInPage {...props} />;
  return (
    <StageBox scene={props.scene} bleed={props.bleed}>
      {!drawn && <StageUnder scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} figures={still} left={left} right={right} />}
      <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: wide, height: rect.h, display: "block" }} />
    </StageBox>
  );
}
