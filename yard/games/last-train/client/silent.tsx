// A picture of a scene nobody speaks in, on a desk and on a phone alike: the picture fills the scene's whole window, with
// the way on over its corner, and no room kept for lines (the owner, 2026-12-23: a story is best invisible). The page's
// contract is the shell's `ScenePanel` (ui/Frame.tsx): `scene-over`, `scene`, `scene-picture`, a press anywhere goes on, and
// CONTINUE takes the focus as each picture is drawn.

import { useEffect, useRef } from "react";
import type { MotionLevel, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { inWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { SCENE_IN_MS, SCENE_KEYFRAMES } from "./phone/scene.tsx";

/** The scene's picture `n` of `of`, alone in `rect`, and CONTINUE (`onGo`) on it. */
export function SilentPicture(props: { readonly rect: Rect; readonly picture: ScenePicture; readonly n: number; readonly of: number; readonly level: MotionLevel; readonly onGo: () => void }) {
  const { rect: r, picture, n, of } = props;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  const ms = SCENE_IN_MS[props.level];
  return (
    <div data-region="scene-over" onClick={(e) => inWindow(e.target) && props.onGo()} style={{ position: "absolute", inset: 0 }}>
      {ms > 0 && <style>{SCENE_KEYFRAMES}</style>}
      <div key={n} data-region="scene" style={{ ...at(r), borderRadius: 12, overflow: "hidden", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", ...(ms > 0 ? { animation: `yard-scene-in ${ms}ms ease-out both` } : {}) }}>
        <div data-region="scene-picture" style={{ position: "absolute", inset: 0 }}>
          {picture.picture !== null && <Art artKey={picture.picture} w={r.w} h={r.h} fit="cover" />}
          {picture.front}
        </div>
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: n < of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" style={{ position: "absolute", right: 14, bottom: 14 }} onClick={(e) => (e.stopPropagation(), props.onGo())}>
          CONTINUE
        </TipButton>
      </div>
    </div>
  );
}
