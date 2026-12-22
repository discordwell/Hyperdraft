// Pelagic's title page and its new-run page (packages/shell/src/game.ts `Views.title`, `Views.newRun`): Maren, alive, in
// her water, and beside her the shell's own page whole (app/Title.tsx, app/NewRun.tsx): its words, its controls and their
// order are read from there and never written again here. Both are the one component, so she goes on from page to page. This file says where that page stands and how it is dressed. She is drawn by skin/title.ts, which comes
// after the page, so the buttons are there first; till she has come the page is her water with nobody in it.

import type { FocusEvent, MouseEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { Title as ShellTitle } from "../../../packages/shell/src/app/Title.tsx";
import { NewRun as ShellNewRun } from "../../../packages/shell/src/app/NewRun.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Room, Scene } from "../skin/title.ts";
import { p, water } from "../skin/palette.ts";
import { DEEP, drawing } from "./later.tsx";
import type { Shape } from "./shape.tsx";
import { ART } from "./shape.tsx";

// ---- the name ------------------------------------------------------------------------------------------------------------

type At = readonly [x: number, y: number];
type Stroke = readonly [start: number, middle: number, end: number, line: readonly At[]];
const short = (v: number) => String(Math.round(v * 10) / 10);
/** A stroke along a smooth line, as thick as it says at its start, its middle and its end, and round at both ends. */
function stroke([start, middle, end, line]: Stroke, x: number): string {
  const last = line.length - 1;
  const spine = line.map(([a, b], i) => {
    const [p, q] = [line[Math.max(0, i - 1)]!, line[Math.min(last, i + 1)]!];
    // The way through a point leans to the nearer of the two beside it, so no bend shows where they are not evenly set.
    const [u, v] = [Math.hypot(a - p[0], b - p[1]) || 1e9, Math.hypot(q[0] - a, q[1] - b) || 1e9];
    const [dx, dy] = [(a - p[0]) / u ** 2 + (q[0] - a) / v ** 2, (b - p[1]) / u ** 2 + (q[1] - b) / v ** 2];
    const [len, t] = [Math.hypot(dx, dy), i / last];
    return { x: a + x, y: b, dx: dx / len, dy: dy / len, r: t < 0.45 ? start + (middle - start) * Math.sin((t / 0.9) * Math.PI) : middle + (end - middle) * ((t - 0.45) / 0.55) ** 1.3 };
  });
  const edge = (s: 1 | -1) => spine.map((k) => ({ ...k, x: k.x - s * k.dy * k.r, y: k.y + s * k.dx * k.r }));
  const run = (e: ReturnType<typeof edge>, way: 1 | -1) =>
    e.slice(1).map((b, i) => {
      const a = e[i]!;
      const h = (way * Math.hypot(b.x - a.x, b.y - a.y)) / 2.9;
      return `C${[a.x + h * a.dx, a.y + h * a.dy, b.x - h * b.dx, b.y - h * b.dy, b.x, b.y].map(short).join(" ")}`;
    }).join("");
  const [l, r] = [edge(1), edge(-1).reverse()];
  return `M${short(l[0]!.x)} ${short(l[0]!.y)}${run(l, 1)}A${end} ${end} 0 0 0 ${short(r[0]!.x)} ${short(r[0]!.y)}${run(r, -1)}A${start} ${start} 0 0 0 ${short(l[0]!.x)} ${short(l[0]!.y)}Z`;
}
/** Points round a middle, from one angle to another (degrees, from the right, by the foot), drawn in to `small` of the way out by the end. */
const round = (x: number, y: number, rx: number, ry: number, from: number, to: number, small = 1): At[] => {
  const n = Math.max(2, Math.round(Math.abs(to - from) / 36));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    const k = 1 + (small - 1) * (i / n);
    return [x + rx * k * Math.cos(a), y + ry * k * Math.sin(a)];
  });
};
/** The end of a letter's foot, rolled up as her arms are. */
const rolled = (x: number, r = 52): At[] => round(x, 300 - r, r * 1.08, r, 90, -190, 0.36).slice(1);
/** The letters of the name, each a few strokes: where it starts, and its lines. */
const NAME: readonly (readonly [x: number, ...Stroke[]])[] = [
  [30, [24, 25, 24, [[6, 300], [1, 200], [0, 100], [6, 12]]], [24, 27, 9, [[6, 12], [36, -1], ...round(78, 78, 84, 80, -90, 200, 0.4)]]],
  [262, [13, 27, 8, [...round(88, 84, 88, 84, -48, -180), [0, 150], ...round(80, 218, 80, 82, 180, 90), ...rolled(92)]], [20, 18, 12, [[2, 152], [60, 149], [112, 142]]]],
  [480, [23, 27, 8, [[4, 0], [0, 75], [0, 150], ...round(76, 220, 76, 80, 180, 90), ...rolled(88)]]],
  [668, [25, 24, 23, [[2, 300], [34, 196], [68, 88], [102, 4]]], [23, 24, 25, [[102, 4], [136, 88], [170, 196], [202, 300]]], [13, 16, 18, [[50, 206], [102, 193], [160, 206]]]],
  [930, [13, 29, 9, [...round(112, 150, 112, 150, -50, -270), ...round(112, 222, 84, 78, 90, -200, 0.36).slice(1)]]],
  [1182, [23, 25, 23, [[3, 0], [0, 100], [0, 200], [3, 300]]]],
  [1256, [13, 29, 8, [...round(112, 150, 112, 150, -50, -270), ...round(122, 242, 62, 58, 90, -165, 0.4).slice(1)]]],
];

/** PELAGIC in strokes that end rolled up, as her arms do: pale, in the game's own dark line. */
const NAME_BOX = { x: -12, y: -42, w: 1480, h: 384 } as const;
const name = (): string => {
  const d = NAME.map(([x, ...strokes]) => strokes.map((s) => stroke(s, x)).join("")).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Object.values(NAME_BOX).join(" ")}"><linearGradient id="n" x2="0" y2="1"><stop stop-color="${p.foam}"/><stop offset=".55" stop-color="${p.paper}"/><stop offset="1" stop-color="${p.glow}"/></linearGradient><path d="${d}" fill="url(#n)" stroke="${p.ink}" stroke-width="22" stroke-linejoin="round" paint-order="stroke"/></svg>`;
};

// ---- the page ------------------------------------------------------------------------------------------------------------

/** Where the page's words stand in the box and where Maren's head is, as parts of the box; `tall`: how much of its height she takes. */
const PLACES = {
  desk: { words: { left: "62%", right: "2%" }, her: { x: 0.32, y: 0.46, tall: 0.92 } },
  phone: { words: { left: "41%", right: "0%" }, her: { x: 0.185, y: 0.46, tall: 0.82 } },
} as const;

/** The inks she turns, one after another, each time NEW RUN is under the pointer. */
const INKS: readonly Colour[] = ["glow", "heat", "drift"];

const WATER = `linear-gradient(${water.blue.high} 0%, ${water.blue.mid} 34%, ${water.blue.low} 68%, ${p.pupil} 100%)`;

/** The drawn name, handed to the dress as a value: the page before the script keeps a drawing that stands in an attribute, not one in a style's text. */
const DRAWN_NAME = { "--name": `url("data:image/svg+xml,${encodeURIComponent(name()).replace(/'/g, "%27")}")` };

/**
 * The name stands at one height on both pages, whatever stands under it (`top`, in parts of the box), and on a desk how
 * hard stands where NEW RUN did: as far under the name as the title's sentence takes.
 */
const DRESS = `
html { background: ${WATER}; }
body { background: none; }
[data-maren] { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 700ms ease-out; }
[data-maren="here"] { opacity: 1; }
[data-title-words] :is(h1, h2) { flex: none; width: 520px; max-width: 100%; aspect-ratio: ${NAME_BOX.w} / ${NAME_BOX.h}; color: transparent; background: var(--name) center / contain no-repeat; }
[data-title-words] p { text-wrap: balance; text-shadow: 0 1px 6px ${p.ink}; }
[data-title-words="desk"] > * { top: 26% !important; padding-block: 0 !important; justify-content: flex-start !important; }
[data-title-words="phone"] :is(h1, h2) { width: 232px; }
[data-title-words="phone"] > * { top: 19% !important; padding-block: 0 !important; justify-content: flex-start !important; align-items: flex-start !important; }
[data-title-words="phone"] [data-region="title"] { gap: 20px !important; }
[data-title-words="phone"] [data-region="title"] > :last-child { min-width: 200px !important; }
[data-region="new-run"] > :is([aria-label="Difficulty"], .row:last-child) { width: 280px; flex-wrap: nowrap; }
[data-region="new-run"] > :is([aria-label="Difficulty"], .row:last-child) > button { flex: 1; }
[data-title-words="desk"] [aria-label="Difficulty"] { margin-top: 86px; }
[data-title-words="phone"] [data-region="new-run"] p { text-align: left !important; }
[data-title-words] button:where(:not([data-selected])) { background: color-mix(in srgb, var(--ink) 86%, transparent); }
[data-title-words] :is([data-control="new-run"], [data-control="start"]) { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
`;

/** What his pointer or his keys are on: the page it is on, the control, and its middle in the window. */
type Pointed = { readonly page: string; readonly control: string; readonly x: number; readonly y: number };

export function Title(props: ViewProps<Shape>) {
  const { box } = props;
  const store = useStore();
  const { screen, settings } = useSnap().shell;
  const place = PLACES[box.form ?? "desk"];
  const still = levelOf(settings.motion) === "off";
  // She comes in the browser alone: the page is also drawn in Node, before the script (packages/shell/node/early.ts).
  const [browser, setBrowser] = useState(false);
  useEffect(() => setBrowser(true), []);

  const [last, setLast] = useState<Pointed | null>(null);
  const [asked, setAsked] = useState(0);
  const onControl = (e: PointerEvent | FocusEvent) => {
    const el = e.target instanceof Element ? e.target.closest(screen === "title" ? '[data-control="new-run"]' : "[data-control], [data-setting]") : null;
    const control = el?.getAttribute("data-setting") ?? el?.getAttribute("data-control");
    if (el === null || control === null || control === undefined) return setLast(null);
    const { left, top, width, height } = el.getBoundingClientRect();
    if (control === "new-run" && last?.control !== control) setAsked(asked + 1);
    setLast({ page: screen, control, x: left + width / 2, y: top + height / 2 });
  };
  const gone = () => setLast(null);
  const pointed = last?.page === screen ? last : null;

  // How hard, as the shell's page has it: it opens on the last one he started (NewRun.tsx), and a press on either picks it.
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => setPicked(null), [screen]);
  const onPick = (e: MouseEvent) => setPicked((was) => (e.target instanceof Element ? e.target.closest("[data-setting]")?.getAttribute("data-setting") : null) ?? was);
  const hard = (picked ?? `difficulty-${store.lastDifficulty}`) === HARD || pointed?.control === HARD;
  // NEW RUN turns her one ink after another; Hard is Heat, for as long as it is the one picked.
  const ink: Colour | null = screen === "newRun" ? (hard ? "heat" : null) : pointed === null ? null : INKS[(asked - 1) % INKS.length]!;

  return (
    <>
      <style>{DRESS}</style>
      {browser && <Maren key={String(still)} still={still} box={box} ink={ink} at={pointed} />}
      <div data-title-words={box.form ?? "desk"} onPointerOver={onControl} onPointerLeave={gone} onFocus={onControl} onBlur={gone} onClick={onPick} style={{ position: "absolute", top: 0, bottom: 0, ...place.words, ...DRAWN_NAME }}>
        {screen === "newRun" ? <ShellNewRun /> : <ShellTitle />}
      </div>
    </>
  );
}

const HARD = "difficulty-hard";

/** How she is drawn, and three with it: asked for as soon as the page stands, before what the game's other pages need (deep.ts), which waits for it. */
const HER = later(() => import("../skin/title.ts"));

/** Her canvas, over the whole window and under the page. One canvas is one life of hers, so a change of `still` is a new one (its key). */
function Maren(props: { readonly still: boolean; readonly box: DesignBox; readonly ink: Colour | null; readonly at: Pointed | null }) {
  const { still, box, ink, at } = props;
  const store = useStore();
  const view = useViewport();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<{ readonly it: Scene; readonly since: number } | null>(null);
  /** A browser that cannot draw her alive shows the flat drawing the game has of her. */
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const c = canvas.current!;
    let made: Scene | null = null;
    let on = true;
    void HER.want().then(() => {
      if (!on) return;
      made = HER.now().it!.meet(c, still);
      setScene({ it: made, since: store.clock.now() });
    }).catch((error: unknown) => {
      console.warn("Maren did not come alive on the title", error);
      if (on) setFlat(true);
    });
    return () => {
      on = false;
      made?.destroy();
    };
  }, [still, store]);

  const { x: middle, y, tall } = PLACES[box.form ?? "desk"].her;
  // In a window narrower for its height than most she stands further out, so no arm comes under the words.
  const x = middle - (box.form === "phone" ? 0 : Math.max(0, 1.54 - box.size.w / box.size.h) * 0.2);
  const room: Omit<Room, "ratio"> = { w: view.w, h: view.h, x: (box.offset.x + x * box.size.w * box.scale) / view.w, y: (box.offset.y + y * box.size.h * box.scale) / view.h, tall: (tall * box.size.h * box.scale) / view.h };
  const latest = useRef(room);
  latest.current = room;
  const turned = useRef(false);

  useEffect(() => {
    if (scene === null || still) return;
    const { it, since } = scene;
    const { clock } = store;
    let sharp = Math.min(2, devicePixelRatio || 1);
    let drawn = "";
    let on = true;
    let [frames, spent, before] = [0, 0, 0];
    const draw = () => {
      const r = { ...latest.current, ratio: sharp };
      const now = JSON.stringify(r);
      if (now !== drawn) it.size(r);
      drawn = now;
      it.draw((clock.now() - since) / 1000);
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
    const { it, since } = scene;
    if (ink === null && !turned.current) return;
    turned.current = true;
    it.turn(ink, still ? 0 : (store.clock.now() - since) / 1000);
  }, [ink, scene, still, store]);

  useEffect(() => scene?.it.heed(at), [at, scene]);

  // Held still, she is drawn again only when the page changes, she turns a colour or she looks elsewhere.
  useEffect(() => {
    if (scene === null || !still) return;
    scene.it.size({ ...latest.current, ratio: Math.min(2, devicePixelRatio || 1) });
    scene.it.draw(0);
  }, [ink, at, scene, still, view, box]);

  if (flat) return <Flat room={room} />;
  return createPortal(<canvas ref={canvas} data-maren={scene === null ? "" : "here"} aria-hidden="true" />, document.body);
}

/** The game's flat drawing of her, in her place on the page, once the part that holds it is here. */
function Flat({ room }: { readonly room: Omit<Room, "ratio"> }) {
  if (useLater(DEEP).it === null) return null;
  const size = { w: room.h * room.tall, h: room.h * room.tall };
  const src = `data:image/svg+xml,${encodeURIComponent(drawing(ART.hero)(size))}`;
  return createPortal(<img data-maren="here" alt="" src={src} style={{ inset: "auto", left: room.x * room.w - size.w / 2, top: (room.h - size.h) / 2, width: size.w, height: size.h }} />, document.body);
}
