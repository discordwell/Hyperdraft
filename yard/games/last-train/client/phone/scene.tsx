// The act seam on a phone (the YARD kit, last-train-phone mend r1, 2026-12-20): the shell's ScenePanel (ui/Frame.tsx)
// drawn for a short, wide window, as the desk's is drawn for its own. The picture stands at the left at the share
// `phoneSceneLayout` gives it; the words stand in a column at the right that a finger scrolls where they do not fit;
// CONTINUE stands in its own row under them. A press anywhere in the window goes on, as on the desk; so does CONTINUE,
// which takes the focus as each picture is drawn (Enter and Space). The page contract is the shell's: `scene-over`,
// `scene`, `scene-picture`, the lines as story words (`data-words="story"`, the speaker's "screen"), CONTINUE's
// `scene-continue` and `data-move-on="scene"`.
// Regression (last-train-phone verify r1, seam.mjs in Chromium and WebKit): the shell's phone window centred the words
// in a column that hid what spilled, so a long line ran off its top and bottom, out of reach, and CONTINUE stood over the
// last line (seam-1-3 at 844 by 390: the speaker wholly hidden, the first line cut). A shell ask is in the unit's result.

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import type { MotionLevel, Rect } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../../packages/shell/src/ui/Caption.tsx";
import type { ScenePicture } from "../../../../packages/shell/src/ui/Frame.tsx";
import { inWindow } from "../../../../packages/shell/src/ui/Frame.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { ScrollMore } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { phoneSceneLayout } from "./pages.tsx";

/** How long a picture of a scene takes to come in, by motion level (the shell's ScenePanel's). */
export const SCENE_IN_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 220, lively: 380 };
export const SCENE_KEYFRAMES = "@keyframes yard-scene-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }";

/** The scene's picture `n` of `pictures` in `rect` on a phone, then CONTINUE (`onGo`). */
export function PhoneScenePanel(props: { readonly rect: Rect; readonly pictures: readonly ScenePicture[]; readonly n: number; readonly level: MotionLevel; readonly onGo: () => void }) {
  const go = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLDivElement>(null);
  useEffect(() => {
    go.current?.focus({ preventScroll: true });
    words.current?.scrollTo({ top: 0 });
  }, [props.n]);
  const picture = props.pictures[props.n];
  if (picture === undefined) return null;
  const s = phoneSceneLayout(props.rect, props.pictures.map((p) => p.lines));
  const ms = SCENE_IN_MS[props.level];
  const of = props.pictures.length;
  const r = props.rect;
  return (
    <div data-region="scene-over" onClick={(e) => inWindow(e.target) && props.onGo()} style={{ position: "absolute", inset: 0 }}>
      {ms > 0 && <style>{SCENE_KEYFRAMES}</style>}
      <div key={props.n} data-region="scene" style={{ ...at(r), borderRadius: 12, overflow: "hidden", background: "var(--ground)", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", ...(ms > 0 ? { animation: `yard-scene-in ${ms}ms ease-out both` } : {}) }}>
        <div data-region="scene-picture" style={at(s.picture)}>
          {picture.picture !== null && <Art artKey={picture.picture} w={s.picture.w} h={s.picture.h} fit="cover" />}
          {picture.front}
        </div>
        <div style={{ ...at(s.words), display: "flex", flexDirection: "column" }}>
          <div ref={words} data-scene-words="" style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", display: "flex", flexDirection: "column" }}>
            {/* Centred where they fit; from their first line, scrolling, where they do not. */}
            <div data-scene-lines="" style={{ margin: "auto 0", ["--fs-lg" as string]: `${s.px}px`, ["--fs-sm" as string]: `${s.namePx}px` } as CSSProperties}>
              <Captions lines={picture.lines} words="story" by={{ words: "screen" }} />
            </div>
          </div>
          {/* More below, a press's way down; the press scrolls and does not go on. */}
          <div onClick={(e) => e.stopPropagation()}>
            <ScrollMore list={words} name="scene" />
          </div>
        </div>
        <div className="row" style={{ ...at(s.go), justifyContent: of > 1 ? "space-between" : "flex-end", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
          {of > 1 && (
            <div aria-hidden="true" className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              {Array.from({ length: of }, (_, i) => (
                <span key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i === props.n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
              ))}
            </div>
          )}
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: props.n < of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), props.onGo())}>
            CONTINUE
          </TipButton>
        </div>
      </div>
    </div>
  );
}
