// Pelagic's title page (packages/shell/src/game.ts `Views.title`): Maren, alive, in her water, and beside her what stands on
// it (front.tsx). There is no new-run page: where the shell would have one (`Views.newRun`) the title stands. This file says
// where the page stands and what she does as it is pointed at. She is drawn by skin/title.ts, which comes after the page; till
// then a picture of her as she comes stands in her place, in the page itself and so before the script.

import type { FocusEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Room, Scene } from "../skin/title.ts";
import { REACH } from "../skin/her.ts";
import her from "../skin/her.webp?inline";
import { drawnName } from "../skin/name.ts";
import { p, water } from "../skin/palette.ts";
import { CONTROL, DRESS, Front } from "./front.tsx";
import { useReady } from "./scenes.tsx";
import type { Shape } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { TRIAL, isTrial } from "./trying.ts";

// ---- the page ------------------------------------------------------------------------------------------------------------

/** Where the page's words stand in the box and where Maren's head is, as parts of the box; `tall`: how much of its height she takes. */
const PLACES = {
  desk: { words: { left: "62%", right: "2%" }, her: { x: 0.32, y: 0.46, tall: 0.92 } },
  phone: { words: { left: "41%", right: "0%" }, her: { x: 0.185, y: 0.46, tall: 0.82 } },
} as const;

/** The ink she turns as a start is pointed at: Hard is Heat. */
const INKS: Readonly<Record<string, Colour>> = { [CONTROL.regular]: "glow", [CONTROL.hard]: "heat", [CONTROL.tutorial]: "drift" };

const WATER = `linear-gradient(${water.blue.high} 0%, ${water.blue.mid} 34%, ${water.blue.low} 68%, ${p.pupil} 100%)`;

/** The drawn name, handed to the dress as a value: the page before the script keeps a drawing that stands in an attribute, not one in a style's text. */
const DRAWN_NAME = { "--name": `url("data:image/svg+xml,${encodeURIComponent(drawnName()).replace(/'/g, "%27")}")` };

const SCENE = `
html { background: ${WATER}; }
body { background: none; }
[data-maren] { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 700ms ease-out; }
[data-maren="comes"], [data-maren="here"] { opacity: 1; }
[data-her-still] { position: absolute; pointer-events: none; background: center / 100% 100% no-repeat; }
/* The living one is under it, and lies as it does till all of her is here. */
:has([data-maren="here"]) [data-her-still] { opacity: 0; transition: opacity 250ms 100ms; }
`;
/**
 * Regression (a stranger, 2026-12-24): the left half of the first page stood empty for five seconds, at 80 KB a second for
 * ten. Her picture is a value of the element's own style, which the page before the script keeps.
 */
const PICTURE = { backgroundImage: `url("${her}")` };

/** Where her head is in the box and how tall she is, in its own px. */
function herPlace({ form, size }: Pick<DesignBox, "form" | "size">): { readonly x: number; readonly y: number; readonly tall: number } {
  const { x, y, tall } = PLACES[form ?? "desk"].her;
  // In a window narrower for its height than most she stands further out, so no arm comes under the words.
  return { x: (x - (form === "phone" ? 0 : Math.max(0, 1.54 - size.w / size.h) * 0.2)) * size.w, y: y * size.h, tall: tall * size.h };
}

/** What his pointer or his keys are on: the control, and its middle in the window. */
type Pointed = { readonly control: string; readonly x: number; readonly y: number };

export function Title(props: ViewProps<Shape>) {
  const { box } = props;
  const store = useStore();
  const { settings } = useSnap().shell;
  const place = PLACES[box.form ?? "desk"];
  const still = levelOf(settings.motion) === "off";
  // She comes in the browser alone: the page is also drawn in Node, before the script (packages/shell/node/early.ts).
  const [browser, setBrowser] = useState(false);
  useEffect(() => setBrowser(true), []);

  // The first run of all opens on the story, whose first picture is ready by then.
  useReady(browser && store.past.last.length === 0 ? ART.intro(1) : null);

  const [pointed, setPointed] = useState<Pointed | null>(null);
  const onControl = (e: PointerEvent | FocusEvent) => {
    const el = e.target instanceof Element ? e.target.closest("[data-control]") : null;
    if (el === null) return setPointed(null);
    const { left, top, width, height } = el.getBoundingClientRect();
    setPointed({ control: el.getAttribute("data-control")!, x: left + width / 2, y: top + height / 2 });
  };
  const gone = () => setPointed(null);
  const ink = pointed === null ? null : (INKS[pointed.control] ?? null);
  const { x, y, tall } = herPlace(box);

  return (
    <>
      <style>{SCENE + DRESS}</style>
      <div data-her-still="" aria-hidden="true" style={{ left: x - REACH.left * tall, top: y - REACH.top * tall, width: (REACH.left + REACH.right) * tall, height: (REACH.top + REACH.bottom) * tall, ...PICTURE }} />
      {browser && <Maren key={String(still)} still={still} box={box} ink={ink} at={pointed} />}
      <div onPointerOver={onControl} onPointerLeave={gone} onFocus={onControl} onBlur={gone} style={{ position: "absolute", top: 0, bottom: 0, ...place.words, ...DRAWN_NAME }}>
        <Front phone={box.form === "phone"} size={box.size} />
      </div>
      {browser && isTrial() && <Trial />}
    </>
  );
}

/** Her picture in the light that comes down to her, on the page of a phone held upright, in the room its words leave (the shell's app/Upright.tsx). */
export function UprightMaren() {
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(74% 44% at 50% 44%, ${water.blue.high}, ${water.blue.mid} 46%, transparent)` }} />
      <div style={{ position: "absolute", inset: "2% 14px", background: "center / contain no-repeat", ...PICTURE }} />
    </>
  );
}

/** The bosses to open directly, where the address asks for them (trying.ts). */
function Trial() {
  const { it } = useLater(TRIAL);
  useEffect(() => void TRIAL.want(), []);
  return it === null ? null : <it.Bosses />;
}

/** How she is drawn, and three with it: asked for as soon as the page stands, before what the game's other pages need (deep.ts), which waits for it. */
const HER = later(() => import("../skin/title.ts"));

/** Her canvas, over the whole window and under the page. One canvas is one life of hers, so a change of `still` is a new one (its key). */
function Maren(props: { readonly still: boolean; readonly box: DesignBox; readonly ink: Colour | null; readonly at: Pointed | null }) {
  const { still, box, ink, at } = props;
  const store = useStore();
  const view = useViewport();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  /** Since when she moves: till all of her is here she lies as her picture does. */
  const [since, setSince] = useState<number | null>(null);

  useEffect(() => {
    const c = canvas.current!;
    let made: Scene | null = null;
    let on = true;
    const meet = () => void HER.want().then(() => {
      if (!on) return;
      setScene((made = HER.now().it!.meet(c, still)));
    }).catch((error: unknown) => console.warn("Maren did not come alive on the title", error));
    // One whose run begins as the script stands pressed for it before: what draws her would come before all that he waits for
    // (84 KB, a second of a slow line).
    const asks = setTimeout(() => store.getSnapshot().shell.screen !== "game" && meet(), 0);
    return () => {
      clearTimeout(asks);
      on = false;
      made?.destroy();
    };
  }, [still, store]);

  const { x, y, tall } = herPlace(box);
  const room: Omit<Room, "ratio"> = { w: view.w, h: view.h, x: (box.offset.x + x * box.scale) / view.w, y: (box.offset.y + y * box.scale) / view.h, tall: (tall * box.scale) / view.h };
  const latest = useRef(room);
  latest.current = room;
  const began = useRef(since);
  began.current = since;
  /** How long she has been moving, in seconds. */
  const lived = () => (still || began.current === null ? 0 : (store.clock.now() - began.current) / 1000);
  const turned = useRef(false);

  useEffect(() => {
    if (scene === null || still) return;
    const { clock } = store;
    let sharp = Math.min(2, devicePixelRatio || 1);
    let drawn = "";
    let on = true;
    let [frames, spent, before] = [0, 0, 0];
    const draw = () => {
      const r = { ...latest.current, ratio: sharp };
      const now = JSON.stringify(r);
      if (now !== drawn) scene.size(r);
      drawn = now;
      scene.draw(lived());
    };
    draw();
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
    if (ink === null && !turned.current) return;
    turned.current = true;
    scene.turn(ink, lived());
  }, [ink, scene, still, store]);

  useEffect(() => scene?.heed(at), [at, scene]);

  // Held still, she is drawn again only when the page changes, she turns a colour or she looks elsewhere.
  useEffect(() => {
    if (scene === null || !still) return;
    scene.size({ ...latest.current, ratio: Math.min(2, devicePixelRatio || 1) });
    scene.draw(0);
  }, [ink, at, scene, still, view, box]);

  return createPortal(<canvas ref={canvas} data-maren={scene === null ? "" : since === null ? "comes" : "here"} onTransitionEnd={() => setSince((at) => at ?? store.clock.now())} aria-hidden="true" />, document.body);
}
