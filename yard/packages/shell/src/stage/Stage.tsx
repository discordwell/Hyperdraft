// The stage behind the fight's table: a Pixi canvas fed the game's stage scene on every render and the replay's cues as
// they land (canvas.tsx; `StageProps`, the one contract between the shell's core and its stage). Without WebGL (or with
// `?nowebgl`), the DOM fallback draws the same scene. A game never touches Pixi: it describes the scene and the stage
// table, and this draws them.
//
// Pixi comes behind the title (`CANVAS`): until it is here the page draws the stage as it does under the canvas, so no
// frame is empty and nothing pops in (BRIEF 5.13), and where it will not come, the DOM fallback draws the fight.
//
// A game's own stage (`StageTable.renderer`, game.ts `Theatre`: a 3D stage) draws only where it may (cinema/available.ts:
// WebGL2, no `?nowebgl`; or anywhere, where it says it draws flat: `StageTable.drawsFlat`), is given each cue's beats without
// the game's event it was made from, and gives way to the 2D stage when it throws or will not come (cinema/later.tsx), so the
// 2D stage is always there to fall back on and the screen checks read it.

import type { ErrorInfo, ReactNode } from "react";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { StageCue, StageProps, StageScene, StageTable } from "../game.ts";
import type { ShellParts } from "../app/context.tsx";
import type { Later } from "../app/later.ts";
import { behind, later, useLater, useLostPart } from "../app/later.ts";
import { stageGaveUp, unavailable } from "../cinema/available.ts";
import { StageFallback, StageUnder } from "./fallback.tsx";
import { levelOf } from "./level.ts";

/** The 2D stage's canvas, with Pixi. */
export const CANVAS = later(() => import("./canvas.tsx"));

/** Whether the page draws its fights itself, with no canvas: in Node, and on a page opened with `?nowebgl`. */
const inPage = (): boolean => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl");

/** What this table's fights are drawn with and the title is not, or null where the page has it all, and for a game no page of which has a stage. */
export function stagePart(table: StageTable): Later<unknown> | null {
  if (table.pages?.length === 0) return null;
  if (table.renderer !== undefined && (table.drawsFlat === true || !unavailable())) return table.renderer.part ?? null;
  return inPage() ? null : CANVAS;
}

export function Stage(props: StageProps) {
  const Theatre = props.table.renderer;
  // Read once a stage: WebGL2 does not come or go while a page stands.
  const [able] = useState(() => Theatre !== undefined && (props.table.drawsFlat === true ? typeof location !== "undefined" : !unavailable()));
  const drawable = !useLostPart(Theatre?.part ?? null) && able;
  const replay = useMemo(() => beatsOnly(props.replay), [props.replay]);
  if (Theatre === undefined || !drawable) return <StandardStage {...props} />;
  return (
    <TheatreFallback fallback={<StandardStage {...props} />}>
      <Theatre {...props} replay={replay} />
    </TheatreFallback>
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
    stageGaveUp();
  }
  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Loads the pictures of figures the canvas will stand (`ShellParts.load`), once the canvas is here to keep them. */
export const loadFigures: NonNullable<ShellParts["load"]> = (game, figures) => {
  if (stagePart(game.stage) !== CANVAS) return;
  void CANVAS.want().then(() => CANVAS.now().it?.loadFigures(game, figures));
};

/** Whether everyone stands in their place in the page's first picture. */
export const standsAtOnce = (props: Pick<StageProps, "motion" | "jump">): boolean => levelOf(props.motion()) === "off" || (props.jump ?? null) !== null;

/** The 2D stage: its canvas once it is here, the page's own drawing of the scene until then and where it will not come. */
export function StandardStage(props: StageProps) {
  const [alone] = useState(inPage);
  const canvas = useLater(CANVAS);
  // After the pictures the page draws; a page that needs it sooner asks for it itself (app/App.tsx). Regression (a first visit
  // measured, 2026-12-24): a title with its stage on it asked for the canvas's ten scripts ahead of its own pictures.
  useEffect(() => {
    if (!alone) void behind([CANVAS]);
  }, [alone]);
  if (alone || canvas.lost) return <StageInPage {...props} />;
  if (canvas.it !== null) return <canvas.it.CanvasStage {...props} />;
  // At motion off nothing walks in, and nobody does on a page one came back to: the figures stand in their places from the first frame.
  return (
    <StageBox scene={props.scene} bleed={props.bleed}>
      <StageUnder scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} figures={standsAtOnce(props)} {...props.bleed} />
    </StageBox>
  );
}

/** Where the stage stands on the page: the scene's box, and what it bleeds past its sides (`StageProps.bleed`). */
export function StageBox(props: { readonly scene: StageScene; readonly bleed: StageProps["bleed"]; readonly children: ReactNode }) {
  const { rect, hidden } = props.scene;
  const { left, right } = props.bleed ?? { left: 0, right: 0 };
  return (
    <div data-region={hidden === true ? undefined : "stage"} aria-hidden="true" style={{ position: "absolute", left: rect.x - left, top: rect.y, width: left + rect.w + right, height: rect.h, overflow: "hidden" }}>
      {props.children}
    </div>
  );
}

/** The scene drawn by the page alone, for a fight no canvas draws: every figure in its place at once. */
export function StageInPage(props: StageProps) {
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => latest.current.onApi(null), []);
  useLayoutEffect(() => latest.current.onPresent(props.scene.figures.map((f) => f.id)), [props.scene]);
  return (
    <StageBox scene={props.scene} bleed={props.bleed}>
      <StageFallback scene={props.scene} table={props.table} art={props.art} tokens={props.tokens} {...props.bleed} />
    </StageBox>
  );
}
