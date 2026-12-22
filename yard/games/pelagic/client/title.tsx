// Pelagic's title page (packages/shell/src/game.ts `Views.title`): Maren, alive, in her water, and beside her the shell's
// own title page whole (app/Title.tsx): its words, its controls and their order are read from there and never written
// again here. This file says where that page stands and how it is dressed. She is drawn by skin/title.ts, which comes
// after the page, so the buttons are there first; till she has come the page is her water with nobody in it.

import type { FocusEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { Title as ShellTitle } from "../../../packages/shell/src/app/Title.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Room, Scene } from "../skin/title.ts";
import type { Shape } from "./shape.tsx";

/** Where the page's words stand in the box and where Maren's head is, as parts of the box; `tall`: how much of its height she takes. */
const PLACES = {
  desk: { words: { left: "62%", right: "2%" }, her: { x: 0.32, y: 0.46, tall: 0.92 } },
  phone: { words: { left: "41%", right: "0%" }, her: { x: 0.2, y: 0.46, tall: 0.86 } },
} as const;

/** The inks she turns, one after another, each time NEW RUN is under the pointer. */
const INKS: readonly Colour[] = ["glow", "heat", "drift"];

const WATER = "linear-gradient(#6fae74 0%, #2f7f69 34%, #1a4f4b 68%, #1a2238 100%)";

const DRESS = `
html { background: ${WATER}; }
body { background: none; }
[data-maren] { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 700ms ease-out; }
[data-maren="here"] { opacity: 1; }
[data-title-words] h1 { font-size: 76px !important; }
[data-title-words] button { background: color-mix(in srgb, var(--ink) 86%, transparent); }
[data-title-words] [data-control="new-run"] { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
`;

export function Title(props: ViewProps<Shape>) {
  const { box } = props;
  const place = PLACES[box.form ?? "desk"];
  const [near, setNear] = useState(false);
  const onNewRun = (e: PointerEvent | FocusEvent) => setNear(e.target instanceof Element && e.target.closest('[data-control="new-run"]') !== null);
  const gone = () => setNear(false);
  return (
    <>
      <style>{DRESS}</style>
      <Maren box={box} near={near} />
      <div data-title-words="" onPointerOver={onNewRun} onPointerLeave={gone} onFocus={onNewRun} onBlur={gone} style={{ position: "absolute", top: 0, bottom: 0, ...place.words }}>
        <ShellTitle />
      </div>
    </>
  );
}

/** Her canvas, over the whole window and under the page. */
function Maren(props: { readonly box: DesignBox; readonly near: boolean }) {
  const { box, near } = props;
  const store = useStore();
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const view = useViewport();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<{ readonly it: Scene; readonly since: number } | null>(null);
  // Built in the browser alone: the page is also drawn in Node, before the script (packages/shell/node/early.ts).
  const [here, setHere] = useState(false);
  useEffect(() => setHere(true), []);

  useEffect(() => {
    const c = canvas.current;
    if (!here || c === null) return;
    let made: Scene | null = null;
    let on = true;
    void import("../skin/title.ts").then(({ meet }) => {
      if (!on) return;
      made = meet(c, still);
      setScene({ it: made, since: store.clock.now() });
    }).catch((error: unknown) => console.warn("Maren did not come to the title", error));
    return () => {
      on = false;
      made?.destroy();
      setScene(null);
    };
  }, [here, still, store]);

  const { x, y, tall } = PLACES[box.form ?? "desk"].her;
  const room: Omit<Room, "ratio"> = { w: view.w, h: view.h, x: (box.offset.x + x * box.size.w * box.scale) / view.w, y: (box.offset.y + y * box.size.h * box.scale) / view.h, tall: (tall * box.size.h * box.scale) / view.h };
  const latest = useRef(room);
  latest.current = room;
  const asked = useRef(0);

  useEffect(() => {
    if (scene === null) return;
    const { it, since } = scene;
    const { clock } = store;
    const seconds = () => (still ? 0 : (clock.now() - since) / 1000);
    let sharp = Math.min(2, devicePixelRatio || 1);
    let drawn = "";
    let on = true;
    let [frames, spent, before] = [0, 0, 0];
    const draw = () => {
      const r = { ...latest.current, ratio: sharp };
      const now = JSON.stringify(r);
      if (now !== drawn) it.size(r);
      drawn = now;
      it.draw(seconds());
    };
    draw();
    if (still) return;
    clock.loop(() => {
      if (!on) return false;
      // A machine that cannot keep up with a dense screen draws her at fewer dots, never fewer than the page has.
      const at = clock.now();
      if (at - before < 200) [frames, spent] = [frames + 1, spent + at - before];
      before = at;
      if (frames === 45) {
        if (spent / frames > 21 && sharp > 1) sharp = Math.max(1, sharp * 0.75);
        [frames, spent] = [0, 0];
      }
      draw();
      return true;
    });
    return () => {
      on = false;
    };
  }, [scene, still, store]);

  useEffect(() => {
    if (scene === null) return;
    const { it, since } = scene;
    const t = still ? 0 : (store.clock.now() - since) / 1000;
    if (near) it.turn(INKS[asked.current++ % INKS.length]!, t);
    else if (asked.current > 0) it.turn(null, t);
    if (still) {
      it.size({ ...latest.current, ratio: Math.min(2, devicePixelRatio || 1) });
      it.draw(t);
    }
  }, [near, scene, still, store, view, box]);

  return here ? createPortal(<canvas ref={canvas} data-maren={scene === null ? "" : "here"} aria-hidden="true" />, document.body) : null;
}
