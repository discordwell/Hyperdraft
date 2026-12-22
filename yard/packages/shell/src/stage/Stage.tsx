// The stage behind the fight's table: a Pixi canvas fed the game's stage scene on every render and the replay's cues as
// they land (`StageProps`, the one contract between the shell's core and its stage). Without WebGL (or with
// `?nowebgl`), the DOM fallback draws the same scene. A game never touches Pixi: it describes the scene and the stage
// table, and this draws them.
//
// Nothing pops in (BRIEF 5.13). The canvas draws a frame or more after the page does (WebGL starts, pictures load), so
// under it the backdrop is drawn in the page from the first frame, and at motion off, where nothing walks in, so are
// the figures, until the canvas has drawn them. The stage tells the page who stands in their place (`onPresent`). A
// canvas that fails later, or whose graphics the browser takes and keeps, gives way to the DOM's drawing while the
// stage stands.
//
// A game's own stage (`StageTable.renderer`, game.ts `Theatre`: a 3D stage) draws only where it may (cinema/available.ts:
// WebGL2, no `?nowebgl`), is given each cue's beats without the game's event it was made from, and gives way to the 2D
// stage when it throws, so the 2D stage is always there to fall back on and the screen checks read it.

import type { ErrorInfo, ReactNode } from "react";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { StageCue, StageProps } from "../game.ts";
import { unavailable } from "../cinema/available.ts";
import { StageApp } from "./app.ts";
import { StageFallback, StageUnder } from "./fallback.tsx";
import { StageMarks } from "./marks.tsx";
import { levelOf } from "./level.ts";
import { stageResolution } from "./resolution.ts";

export function Stage(props: StageProps) {
  const Theatre = props.table.renderer;
  // Read once a stage: WebGL2 does not come or go while a page stands.
  const [drawable] = useState(() => Theatre !== undefined && !unavailable());
  const replay = useMemo(() => beatsOnly(props.replay), [props.replay]);
  return (
    <>
      {Theatre === undefined || !drawable ? (
        <StandardStage {...props} />
      ) : (
        <TheatreFallback fallback={<StandardStage {...props} />}>
          <Theatre {...props} replay={replay} />
        </TheatreFallback>
      )}
      <StageMarks scene={props.scene} />
    </>
  );
}

/** The replay as a game's own stage reads it: each cue's beats and clock, never the game's event (game.ts `StageCue`). */
export function beatsOnly(replay: StageProps["replay"]): StageProps["replay"] {
  return {
    progress: () => replay.progress(),
    setReach: (f) => replay.setReach(f),
    setGoing: (f) => replay.setGoing(f),
    setPlaced: (f) => replay.setPlaced(f),
    subscribe: (fn) => replay.subscribe((d) => fn({ beats: d.beats, at: d.at, dur: d.dur, seq: d.seq, snap: d.snap, replay: d.replay, ...(d.blows === undefined ? {} : { blows: d.blows }) } satisfies StageCue)),
  };
}

/** Draws the 2D stage in place of a game's own stage that threw. */
class TheatreFallback extends Component<{ readonly fallback: ReactNode; readonly children: ReactNode }, { readonly failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { readonly failed: boolean } {
    return { failed: true };
  }
  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.warn("The game's stage threw; drawing the 2D stage", error, info.componentStack);
  }
  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function StandardStage(props: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<StageApp | null>(null);
  const [failed, setFailed] = useState(() => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl"));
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
    if (failed) {
      latest.current.onApi(null);
      return;
    }
    if (canvas.current === null) return;
    const p = latest.current;
    let cancelled = false;
    let unsubscribe = () => {};
    void StageApp.create(canvas.current, { width: wide, height: rect.h, resolution: sized.current.resolution }, { clock: p.clock, replay: p.replay, table: p.table, art: p.art, tokens: p.tokens, frozen: p.frozen, holding: () => latest.current.holding?.() ?? false, level: () => levelOf(latest.current.motion()), onPresent: (ids) => latest.current.onPresent(ids), onFail: () => setFailed(true) }).then((a) => {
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
      l.onApi({ ready: () => a.ready(), probe: () => a.probe(), draw: () => a.draw1() });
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
  }, [rect.w, rect.h, left, right, resolution, props.scene]);

  // The fallback stands every figure in its place at once.
  useLayoutEffect(() => {
    if (failed) latest.current.onPresent(props.scene.figures.map((f) => f.id));
  }, [failed, props.scene]);

  // At motion off nothing walks in: until the canvas has drawn them, the figures stand in the page's drawing.
  const still = levelOf(props.motion()) === "off";

  return (
    <div data-region={props.scene.hidden === true ? undefined : "stage"} aria-hidden="true" style={{ position: "absolute", left: rect.x - left, top: rect.y, width: wide, height: rect.h, overflow: "hidden" }}>
      {failed ? (
        <StageFallback scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} left={left} right={right} />
      ) : (
        <>
          {!drawn && <StageUnder scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} figures={still} left={left} right={right} />}
          <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: wide, height: rect.h, display: "block" }} />
        </>
      )}
    </div>
  );
}
