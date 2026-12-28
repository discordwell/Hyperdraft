// The title's picture (as the owner took it, 2026-12-24: one line down the middle, the video's host on its left, the same
// fellow as a big furry monster on its right): the before-and-after of a video about a hundred days in a cell, alive. One
// hall, and two figures cut out on it in one pose and at one place: left of a thin bright line the lanky young man who went in, with his money and his packed bag, right
// of it what came out, with his money and two guards in a cage. Their eyes, grins, collars and hands lie on each other
// (art/title-line.py), so that nothing but he changes at the line.
//
// The line goes over him once as the page opens and rests a little left of his middle. It follows a pointer that comes
// near it, lazily, and goes back once that has left; pressed, or under a finger, it is dragged, and stays where it is let go. His eyes go with it.
// A press on the cage rattles it, a press on him has him hop. With calm pictures on it stands still, until it is dragged.
//
// All that moves by itself is CSS (title-line-css.ts), for the page before the script has it too; what answers him is
// here, and takes the line over where the CSS has it.

import type { CSSProperties, RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ART } from "./shape.tsx";
import type { Lies } from "./title-lies.ts";
import { CANVAS, ENDS, IRISES, MIDDLE, PIECES, REST, UPRIGHT_CANVAS, canvasOn } from "./title-lies.ts";
import { GAZE, gazeAt } from "./title-line-css.ts";

type Who = "host" | "beast";

/** The files a desk and a phone are sent (skin/title). */
const FILES = {
  desk: { host: ART.titleHost, beast: ART.titleBeast, bag: ART.titleBag, cage: ART.titleCage },
  phone: { host: ART.titleHostSmall, beast: ART.titleBeastSmall, bag: ART.titleBagSmall, cage: ART.titleCageSmall },
} as const;
type Files = (typeof FILES)["desk" | "phone"];

const HANGS = { host: "bag", beast: "cage" } as const;

/** A file's picture in the place the sheet gives it (title-line-css.ts `PLACES`), as wide as a desk of 934 px draws it: its small copy is measured by that. */
const Painted = ({ who, art }: { readonly who: keyof typeof PIECES; readonly art: string }) => <Art artKey={art} w={Math.round(PIECES[who].w * 0.69)} h={Math.round(PIECES[who].h * 0.69)} fit="fill" />;

/** One of the two, whole, on his side of the line. The rounds of his eyes and his lids are cut off the same file: `beast-off` holds the whole of it, moved. `free`: nothing hangs from his hand. */
function Side({ who, files, free = false }: { readonly who: Who; readonly files: Files; readonly free?: boolean }) {
  const hangs = HANGS[who];
  const off = (
    <div className="beast-off">
      <Painted who={who} art={files[who]} />
    </div>
  );
  return (
    <div className="beast-side" data-side={who} data-breathes="">
      <div data-breathes="">
        <div className="beast-hop">
          <div className="beast-body" data-breathes="">
            {!free && (
              <div className="beast-hangs" data-breathes="">
                <div className="beast-kick">
                  <div className="beast-held">
                    <Painted who={hangs} art={files[hangs]} />
                  </div>
                </div>
              </div>
            )}
            <div className="beast-self">
              <Painted who={who} art={files[who]} />
            </div>
            {IRISES.map((_, k) => (
              <div key={k} className={`beast-eye beast-eye-${k}`}>
                <div className="beast-iris" data-breathes="">
                  <div className="beast-round">{off}</div>
                </div>
              </div>
            ))}
            <div className="beast-lids" data-breathes="">
              {off}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The warning lamp over the door at the hall's end, from the picture's middle, in heights of it. */
const LAMP = { across: 0.0355, down: 0.4435, wide: 0.066 } as const;

/** Once the line has gone over him it rests there, however often the title is come back to. */
let opened = false;

export type TitlePictureProps = {
  readonly w: number;
  readonly h: number;
  readonly phone: boolean;
  /** Calm pictures: nothing moves by itself. (The page before the script is drawn on a held clock, and moves; on a page held for a photograph every animation is at its end, the shell's theme/css.ts.) */
  readonly calm: boolean;
  readonly line: RefObject<HTMLDivElement | null>;
};

/** The hall, and the two of him over it. */
export function TitlePicture({ w, h, phone, calm, line }: TitlePictureProps) {
  const opens = useMemo(() => !calm && !opened, []);
  useEffect(() => () => void (opened = true), []);
  const moves = calm ? {} : { "data-moves": "" };
  return (
    <>
      <Art artKey={ART.title} w={w} h={h} fit="cover" />
      <div className="beast-lamp" data-breathes="" {...moves} style={{ left: `calc(50% + ${Math.round((LAMP.across - LAMP.wide / 2) * h)}px)`, top: `${(LAMP.down - LAMP.wide / 2) * 100}%`, width: Math.round(LAMP.wide * h), height: Math.round(LAMP.wide * h) }} />
      <Him box={line} files={phone ? FILES.phone : FILES.desk} style={canvasOn(h, phone)} data={{ ...moves, ...(opens ? { "data-opens": "" } : {}) }} />
    </>
  );
}

function Him({ box, files, style, data }: { /** Absent: nobody drags the line, and it has no knob. */ readonly box?: RefObject<HTMLDivElement | null>; readonly files: Files; readonly style: CSSProperties; readonly data: Readonly<Record<string, string>> }) {
  return (
    <div ref={box} className="beast-line" data-line="" {...data} style={style}>
      <Side who="host" files={files} />
      <Side who="beast" files={files} />
      <div className="beast-rule" data-breathes="">
        {box !== undefined && (
          <i className="beast-knob">
            <svg viewBox="0 0 46 46">
              <path d="M18 14.5 9.5 23 18 31.5ZM28 14.5 36.5 23 28 31.5Z" fill="#fff" />
            </svg>
          </i>
        )}
      </div>
    </div>
  );
}

/** Him by himself, `h` high, his middle at the left edge of what he stands in and his feet at its foot: on a video's thumbnail (video-thumbs.tsx). */
export function HimAlone({ h, phone }: { readonly h: number; readonly phone: boolean }) {
  const u = h / CANVAS.h;
  return (
    <div className="beast-line" style={{ left: -MIDDLE * u, width: CANVAS.w * u, "--cut": "0%" } as CSSProperties}>
      <Side who="beast" files={phone ? FILES.phone : FILES.desk} free />
    </div>
  );
}

/**
 * The picture of a phone held upright (the shell's app/Upright.tsx, which writes the name over it and the ask to turn under
 * it): the title's hall and both of him in it, one still frame, laid by rules alone.
 */
export function UprightCover() {
  return (
    <>
      <div data-soft="" style={{ position: "absolute", inset: 0 }}>
        <Art artKey={ART.title} w={400} h={400} fit="cover" />
      </div>
      {/* The line through him ends with the picture, and goes through no word. */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Him files={FILES.phone} style={UPRIGHT_CANVAS} data={{}} />
      </div>
    </>
  );
}

/** How the line goes after what it goes to, as a spring that never swings: the higher, the sooner. */
const PULL = { near: 4.6, home: 2.4, held: 26 } as const;
/** How near the line a pointer has to come before it goes with it, in shares of the canvas; and how long after the pointer has left it sets out for its rest, ms. */
const NEAR = 0.11, HOME_AFTER = 1400;
/** A press that goes no further than this, in px, is one on what stands there. */
const PRESS = 6;
/** The cage as a pendulum: its own time, how soon it rests, and what a press gives it, in degrees a second. */
const SWING = { pull: 26, rests: 1.5, press: 52, line: 34 } as const;

const share = (x: number): number => x / CANVAS.w;
const within = (x: number): number => Math.max(share(ENDS.least), Math.min(share(ENDS.most), x));

/** What the page hears of a press: on the cage or on him. */
export type Pressed = "cage" | "him";

/** Moves the line of `box` by what is done on `hold`, the part of the page he may be reached in. */
function takeLine(box: HTMLElement, hold: HTMLElement, still: boolean, onPress: (what: Pressed) => void): () => void {
  let x = share(REST), v = 0, to = x, home = x, pull: number = PULL.home;
  let swing = 0, swings = 0, looks = 0, looksTo = 0;
  let mode: "free" | "near" | "held" = "free";
  let frame = 0, last = 0, leaves: ReturnType<typeof setTimeout> | undefined;
  let taken = false, from: { readonly x: number; readonly y: number; readonly id: number } | null = null, dragged = false;

  const where = (e: { readonly clientX: number; readonly clientY: number }) => {
    const r = box.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  /** Where the line is on the page now, whoever moves it. */
  const seen = (): number => {
    const r = box.getBoundingClientRect(), at = box.querySelector(".beast-rule")!.getBoundingClientRect();
    return (at.left - r.left) / r.width;
  };
  const draw = () => {
    const s = box.style;
    s.setProperty("--cut", `${(x * 100).toFixed(3)}%`);
    s.setProperty("--gaze", `${(gazeAt(x * CANVAS.w) * 100).toFixed(2)}%`);
    s.setProperty("--looks", `${(looks * 100).toFixed(2)}%`);
    s.setProperty("--swing", `${swing.toFixed(2)}deg`);
  };
  /** From the CSS, once, where that has it. */
  const take = () => {
    if (taken) return;
    taken = true;
    x = seen();
    draw();
    box.removeAttribute("data-opens");
  };
  const step = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const was = x;
    // Of the spring's two ways to be worked out, the one that holds at any length of a frame.
    const e = Math.exp(-pull * dt), off = x - to, c = v + pull * off;
    x = to + (off + c * dt) * e;
    v = (v - pull * c * dt) * e;
    // The line goes through what hangs from his hand, and pushes it.
    const hangs = share(1358);
    if ((was - hangs) * (x - hangs) < 0) swings += Math.max(-1, Math.min(1, v * 0.8)) * SWING.line;
    swings += (-SWING.pull * swing - SWING.rests * swings) * dt;
    swing += swings * dt;
    looks += (looksTo - looks) * (1 - Math.exp(-6 * dt));
    draw();
    const rests = Math.abs(to - x) < 0.0004 && Math.abs(v) < 0.002 && Math.abs(swing) < 0.03 && Math.abs(swings) < 0.2 && Math.abs(looksTo - looks) < 0.002;
    frame = rests ? 0 : requestAnimationFrame(step);
  };
  const go = () => {
    take();
    if (frame !== 0) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const goes = (x1: number, how: number) => {
    to = within(x1);
    pull = how;
    go();
  };
  const goHome = () => {
    mode = "free";
    looksTo = 0;
    goes(home, PULL.home);
  };

  const move = (e: PointerEvent) => {
    const p = where(e);
    if (mode === "held") {
      if (from !== null && !dragged && Math.hypot(e.clientX - from.x, e.clientY - from.y) > PRESS) {
        dragged = true;
        hold.setAttribute("data-dragged", "");
      }
      if (dragged) goes(p.x, PULL.held);
      return;
    }
    if (still || e.pointerType === "touch") return;
    clearTimeout(leaves);
    if (mode === "free" && Math.abs(p.x - (taken ? x : seen())) > NEAR) return;
    mode = "near";
    looksTo = Math.max(-1, Math.min(1, (p.y - 0.16) * 1.6)) * GAZE.up;
    goes(p.x, PULL.near);
  };
  const leave = () => {
    clearTimeout(leaves);
    if (mode === "near") leaves = setTimeout(goHome, HOME_AFTER);
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    clearTimeout(leaves);
    from = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragged = false;
    mode = "held";
    hold.setPointerCapture(e.pointerId);
  };
  const up = (e: PointerEvent) => {
    if (mode !== "held") return;
    const was = dragged;
    from = null;
    dragged = false;
    hold.removeAttribute("data-dragged");
    mode = "free";
    if (was) {
      home = to;
      return;
    }
    if (e.type !== "pointerup") return;
    const p = where(e), on = { x: p.x * CANVAS.w, y: p.y * CANVAS.h }, now = taken ? x : seen();
    const what = p.x > now && inside(on, PIECES.cage) ? "cage" : inside(on, { x: 300, y: 40, w: 760, h: 1240 }) ? "him" : null;
    if (what === null) return;
    onPress(what);
    if (still) return;
    if (what === "cage") {
      swings += SWING.press * (on.x < 1358 ? 1 : -1);
      go();
    } else for (const el of box.querySelectorAll(".beast-hop")) el.animate([{ transform: "none" }, { transform: "scale(1.03, .955)", offset: 0.18 }, { transform: "translateY(-3.4%) scale(.985, 1.03)", offset: 0.48 }, { transform: "scale(1.02, .975)", offset: 0.78 }, { transform: "none" }], { duration: 460, easing: "ease-out" });
  };
  const inside = (p: { readonly x: number; readonly y: number }, r: Lies): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

  hold.addEventListener("pointermove", move);
  hold.addEventListener("pointerleave", leave);
  hold.addEventListener("pointerdown", down);
  hold.addEventListener("pointerup", up);
  hold.addEventListener("pointercancel", up);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(leaves);
    hold.removeEventListener("pointermove", move);
    hold.removeEventListener("pointerleave", leave);
    hold.removeEventListener("pointerdown", down);
    hold.removeEventListener("pointerup", up);
    hold.removeEventListener("pointercancel", up);
  };
}

/** The part of the page the line is moved in, over the picture and under the words and the ways to begin. `still`: calm pictures or a held clock, where it goes with nothing but a hand that drags it. */
export function LineHold({ h, phone, still, line, onPress }: { readonly h: number; readonly phone: boolean; readonly still: boolean; readonly line: RefObject<HTMLDivElement | null>; readonly onPress: (what: Pressed) => void }) {
  const hold = useRef<HTMLDivElement>(null), told = useRef(onPress);
  told.current = onPress;
  useEffect(() => (line.current === null || hold.current === null ? undefined : takeLine(line.current, hold.current, still, (what) => told.current(what))), [still]);
  return <div ref={hold} className="beast-hold" data-region="line" aria-hidden="true" style={canvasOn(h, phone)} />;
}
