// Pelagic's title page and its new-run page (packages/shell/src/game.ts `Views.title`, `Views.newRun`): Maren, alive, in
// her water, and beside her the shell's own page whole (app/Title.tsx, app/NewRun.tsx): its words, its controls and their
// order are read from there and never written again here. Both are the one component, so she goes on from page to page. This file says where that page stands and how it is dressed. She is drawn by skin/title.ts, which comes
// after the page, so the buttons are there first; till she has come the page is her water with nobody in it.

import type { FocusEvent, MouseEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { Title as ShellTitle } from "../../../packages/shell/src/app/Title.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useViewport } from "../../../packages/shell/src/app/viewport.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Room, Scene } from "../skin/title.ts";
import { NAME_BOX, drawnName } from "../skin/name.ts";
import { p, water } from "../skin/palette.ts";
import { Begin } from "./begin.tsx";
import { DEEP, drawing } from "./later.tsx";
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

/** The inks she turns, one after another, each time NEW RUN is under the pointer. */
const INKS: readonly Colour[] = ["glow", "heat", "drift"];

const WATER = `linear-gradient(${water.blue.high} 0%, ${water.blue.mid} 34%, ${water.blue.low} 68%, ${p.pupil} 100%)`;

/** The drawn name, handed to the dress as a value: the page before the script keeps a drawing that stands in an attribute, not one in a style's text. */
const DRAWN_NAME = { "--name": `url("data:image/svg+xml,${encodeURIComponent(drawnName()).replace(/'/g, "%27")}")` };

/**
 * The name stands at one height on both pages, whatever stands under it (`top`, in parts of the box), and on a desk how
 * hard stands where NEW RUN did: as far under the name as the title's sentence takes. The bright button is the one he most
 * likely wants: CONTINUE when a run waits, NEW RUN otherwise.
 */
const DRESS = `
html { background: ${WATER}; }
body { background: none; }
[data-maren] { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 700ms ease-out; }
[data-maren="here"] { opacity: 1; }
[data-title-words] :is(h1, h2) { flex: none; width: 520px; max-width: 100%; aspect-ratio: ${NAME_BOX.w} / ${NAME_BOX.h}; color: transparent; background: var(--name) center / contain no-repeat; }
[data-title-words] p { text-wrap: balance; text-shadow: 0 1px 6px ${p.ink}; }
[data-title-words="desk"] > * { top: 26% !important; padding-block: 0 !important; justify-content: flex-start !important; }
[data-title-words="phone"] :is(h1, h2) { width: min(232px, 28vw); }
[data-title-words="phone"] > * { top: 19% !important; padding-block: 0 !important; justify-content: flex-start !important; align-items: flex-start !important; }
[data-title-words="phone"] [data-region="title"] { gap: 12px !important; }
[data-title-words="phone"] [data-region="title"] > :last-child { flex: none !important; display: grid !important; grid-template-columns: auto auto; width: 184px; min-width: 0 !important; }
[data-title-words="phone"] [data-region="title"] > :last-child > button { padding-inline: 4px; font-size: 16px; }
[data-title-words="phone"] [data-region="title"] > :last-child > button:is([data-move-on], [data-control="lesson"]) { grid-column: 1 / -1; font-size: 18px; }
[data-title-words="phone"] [data-region="goes-on"] { font-size: 14px; }
[data-title-words] :is([data-region="last-runs"], [data-region="past"]:not(:has([data-region="streak"]))) { display: none !important; }
[data-region="runs-told"] { margin: 10px auto 0; display: grid; grid-template-columns: auto auto; gap: 2px 12px; font-size: 18px; line-height: 1.3; text-align: left; text-shadow: 0 1px 6px ${p.ink}; }
[data-region="runs-told"] dt { grid-column: 1 / -1; text-align: center; font-size: 16px; opacity: .85; }
[data-region="runs-told"] dd { margin: 0; display: contents; }
[data-region="runs-told"] b { text-align: right; font-variant-numeric: tabular-nums; }
/* It takes no part in how wide the buttons over it are: a long name pushed them past the page's edge. */
[data-title-words="phone"] [data-region="runs-told"] { grid-column: 1 / -1; width: 0; min-width: 100%; margin: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 0 7px; font-size: 15px; line-height: 1.2; white-space: nowrap; }
[data-title-words="phone"] [data-region="runs-told"] dt { font-size: 15px; }
[data-region="new-run"] > :is([aria-label="Difficulty"], [data-tip-clear]) { width: 280px; flex-wrap: nowrap; }
[data-region="new-run"] > :is([aria-label="Difficulty"], [data-tip-clear]) > button { flex: 1; }
[data-title-words="desk"] [aria-label="Difficulty"] { margin-top: 86px; }
[data-title-words="phone"] [data-region="new-run"] > :is([aria-label="Difficulty"], [data-tip-clear]) { width: 330px; }
[data-title-words="phone"] [data-region="new-run"] p { text-align: left !important; }
[data-title-words] button:where(:not([data-selected])) { background: color-mix(in srgb, var(--ink) 86%, transparent); }
[data-title-words] [data-control="story"] { position: absolute; left: 0; right: 0; top: calc(100% + 18px); width: fit-content; margin-inline: auto; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; border: none; background: none; color: var(--paper); text-shadow: 0 1px 6px ${p.ink}; }
[data-title-words="phone"] [data-control="story"] { left: calc(100% + 12px); right: auto; top: -8px; gap: 3px; font-size: 17px; white-space: nowrap; }
[data-bubble] { position: relative; flex: none; box-sizing: border-box; overflow: hidden; border: 3px solid ${p.foam}; border-radius: 50%; outline: 3px solid var(--ink); background: color-mix(in srgb, ${p.glass} 30%, transparent); transition: scale 150ms cubic-bezier(.3,1.5,.5,1); }
[data-bubble]::after { content: ""; position: absolute; left: 14%; top: 12%; width: 26%; height: 15%; border-radius: 50%; background: #fff; opacity: .75; rotate: -38deg; }
[data-control="story"]:is(:hover, :focus-visible) [data-bubble] { scale: 1.08; }
/* It is in RULES, where one who looks for it finds it. On the title nobody knew what it was (a stranger, 2026-12-23). */
[data-region="page-rules"] [data-control="plan"] { display: none; }
body:has([data-region="new-run"] [data-control="story"]) [data-region="page-rules"] [data-control="story"] { display: none; }
[data-title-words] :is([data-control="continue"]:not([data-control="new-run"] ~ *), [data-control="new-run"]:not([data-control="continue"] ~ *), [data-control="start"]) { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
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

  // START turns to the story, whose first picture is ready by then.
  useReady(screen === "newRun" ? ART.intro(1) : null);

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
        {screen === "newRun" ? <Begin /> : <ShellTitle more={<LastRuns phone={box.form === "phone"} />} />}
      </div>
      {browser && isTrial() && <Trial />}
    </>
  );
}

const HARD = "difficulty-hard";

/** The bosses to open directly, where the address asks for them (trying.ts). */
function Trial() {
  const { it } = useLater(TRIAL);
  useEffect(() => void TRIAL.want(), []);
  return it === null ? null : <it.Bosses />;
}

/** How many of the last runs are told, and what the ones that nothing ended are said to have come to. */
const TOLD = { desk: 3, phone: 1 } as const;
/**
 * What the last runs came to, the newest first: how deep, and who ended it. The shell's marks for them, a lone cross under
 * NEW RUN, said it only to one who pointed at them (the owner's Mac, 2026-12-23), and are not drawn here.
 */
function LastRuns({ phone }: { readonly phone: boolean }) {
  const runs = useStore().past.last.filter((r) => r.where !== null).slice(0, TOLD[phone ? "phone" : "desk"]);
  if (runs.length === 0) return null;
  return (
    <dl data-region="runs-told">
      <dt>{runs.length === 1 ? "Last run" : "Last runs"}</dt>
      {runs.map((r, i) => (
        <dd key={i}>
          <b>{r.where!.replace(/^(at|in) /, "")}</b> {r.won ? "won" : r.left === true ? "given up" : (r.by ?? "lost")}
        </dd>
      ))}
    </dl>
  );
}

/** How she is drawn, and three with it: asked for as soon as the page stands, before what the game's other pages need (deep.ts), which waits for it. */
const HER = later(() => import("../skin/title.ts"));
/** How long one is on the page where a run begins before he is taken to stay there, in ms. */
const STAYS = 800;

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
    const meet = () => void HER.want().then(() => {
      if (!on) return;
      made = HER.now().it!.meet(c, still);
      setScene({ it: made, since: store.clock.now() });
    }).catch((error: unknown) => {
      console.warn("Maren did not come alive on the title", error);
      if (on) setFlat(true);
    });
    // One who is past the title as soon as the script stands pressed NEW RUN before it, and most likely START: she is asked for
    // only if he stays, since what draws her would come before all that he waits for (84 KB, a second of a slow line).
    let asks = setTimeout(() => {
      const screen = () => store.getSnapshot().shell.screen;
      if (screen() === "title" || HER.now().it !== null) meet();
      else asks = setTimeout(() => screen() !== "game" && meet(), STAYS);
    }, 0);
    return () => {
      clearTimeout(asks);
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
