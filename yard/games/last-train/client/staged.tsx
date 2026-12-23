// Figures stood in front of a picture that is a place alone: a stop with the run's own train on the line, the carriages the
// Devil takes, the last page's field. They are the figures the fights and the story already draw. Regression (a player's look,
// 2026-12-21): Buck introduced himself in an empty cab, and the Company Town spoke from an empty skyline.
//
// Places are shares of the picture's own box, so a figure keeps its spot on the floor however the window crops the
// picture: the layer is laid as `object-fit: cover` lays the picture under it.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { hasSmall, smallAddress } from "../../../packages/shell/src/art/small.ts";
import { filesOf, standInUrl } from "../../../packages/shell/src/art/resolve.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { art as pictures, aspectOf } from "./art.tsx";
import { Late } from "./iris.tsx";
import { CAR, COUPLING, DECK } from "./layout.tsx";
import type { Model } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { SIZES } from "./sizes.tsx";
import type { DrawnTrain, Seat } from "./road.tsx";
import { BILL, NAILED, OFF_CARS, RIDER_TALL, SUNK } from "./road.tsx";

/** One figure in front of a picture: its feet's middle and its height as shares of the picture, by its art. */
export type Stood = {
  /** The figure's art key as the fights draw it (`engine`, `player`, `enemy/company_town`), one of the story's own (`stoker`, `villain`, `herd`, `ox`), or a fitting's (`relic/bell`). */
  readonly art: string;
  readonly x: number;
  readonly feet: number;
  readonly h: number;
  /** Turned to face the other way. */
  readonly turned?: true;
  /** Leaning, in degrees: a carriage lifted off the rails. */
  readonly tilt?: number;
  /** How much of the place's dark lies over it, 0 to 1: a figure far off or in the dusk. */
  readonly dusk?: number;
  /** How it comes to where it stands, where the page moves (`Moving`): the train slowing for a stop, a carriage let go. */
  readonly goes?: Going;
};
export type Going = "in" | "loose";

/** Words on a thing that was painted bare: their middle and how wide they stand, as shares of the picture, and how far the thing leans, in degrees. */
export type Written = { readonly words: string; readonly x: number; readonly y: number; readonly w: number; readonly leans: number };

/** A scene's picture and who stands in it. */
export type Staging = { readonly picture: string; readonly stood: readonly Stood[]; readonly written?: Written; /** Where a wide window cuts it, 0 its foot to 1 its top (`PAINTED_LOW`). */ readonly low?: number; /** The part of its width a narrow window keeps, 0 its left end to 1 its right (`FOCUS`). */ readonly focus?: number };

/** A picture's width over its height. */
export const PLACE = 1672 / 941;

/** Bright until he is painted: Buck's yokemate, and as the painted scenes have him Buck's own shape in pale grey. */
const PALE = { art: "bright", as: "ox", filter: "saturate(0.12) brightness(2.4)" } as const;

/** A figure's picture and the part of it the figure fills, as shares of the file: its measured alpha box (sizes.tsx). `filter`: what is laid over another's picture drawn in his place. */
type DrawnAs = { readonly key: string; readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly aspect: number; readonly filter?: string };
function drawnAs(art: string): DrawnAs {
  if (art === PALE.art && pictures.picture(`char/${PALE.art}/idle`) === null) return { ...drawnAs(PALE.as), filter: PALE.filter };
  const id = art.startsWith("enemy/") ? art.slice("enemy/".length) : art;
  const key = id.startsWith("relic/") ? id : `char/${id}/idle`;
  const s = SIZES[key.replaceAll("/", ".")];
  if (s === undefined) return { key, left: 0, top: 0, right: 1, bottom: 1, aspect: aspectOf(art) };
  const [l, t, r, b] = s.box;
  return { key, left: l / s.w, top: t / s.h, right: r / s.w, bottom: b / s.h, aspect: (r - l) / (b - t) };
}

/** Whether the figures come to their places: a page whose player lets it move says so. Still, everybody stands where he ends. */
export const Moving = createContext(false);
/** Whether this player's settings let a picture move. */
export const moves = (m: Model): boolean => levelOf(m.shell.settings.motion) !== "off";
/** Each way of coming to a place, from where it starts (in the picture's own window) and how long it takes. */
const GOING: Readonly<Record<Going, { readonly from: string; readonly s: number }>> = {
  in: { from: "translateX(55cqw)", s: 2.2 },
  loose: { from: "translateX(-24cqw)", s: 3 },
};
const GOING_CSS = Object.entries(GOING).map(([k, g]) => `@keyframes lt-goes-${k} { from { transform: ${g.from}; } to { transform: none; } }`).join(" ");

const pct = (n: number): string => `${Math.round(n * 1000) / 10}%`;

/** The files a scene is drawn from: its picture, and each of who stands in it. */
export const filesIn = (s: Staging): readonly string[] => [...filesOf(pictures, s.picture), ...s.stood.flatMap((f) => filesOf(pictures, drawnAs(f.art).key))];

/** How wide a figure is for its height, its picture's empty edges left out. */
export const aspectDrawn = (art: string): number => drawnAs(art).aspect;

/** A figure's picture laid so that the figure in it fills the box this stands in. */
export function Filled(props: { readonly art: string }) {
  const d = drawnAs(props.art);
  const pw = d.right - d.left;
  const ph = d.bottom - d.top;
  return (
    <span style={{ position: "absolute", left: pct(-d.left / pw), top: pct(-d.top / ph), width: pct(1 / pw), height: pct(1 / ph), filter: d.filter }}>
      <Art artKey={d.key} w={400} h={400} fit="fill" alt="" />
    </span>
  );
}

function Figure(props: { readonly f: Stood; readonly ratio: number }) {
  const { f, ratio } = props;
  const moving = useContext(Moving);
  const w = (f.h * aspectDrawn(f.art)) / ratio;
  const box: CSSProperties = {
    position: "absolute",
    left: pct(f.x - w / 2),
    top: pct(f.feet - f.h),
    width: pct(w),
    height: pct(f.h),
    ...(f.dusk === undefined ? {} : { filter: `brightness(${1 - f.dusk}) saturate(${1 - f.dusk / 2})` }),
    ...(f.turned === true ? { transform: "scaleX(-1)" } : f.tilt !== undefined ? { transform: `rotate(${f.tilt}deg)` } : {}),
  };
  const stood = (
    <span data-stood={f.art} style={box}>
      <Filled art={f.art} />
    </span>
  );
  if (f.goes === undefined || !moving) return stood;
  return <span style={{ position: "absolute", inset: 0, transformOrigin: `${pct(f.x)} ${pct(f.feet)}`, animation: `lt-goes-${f.goes} ${GOING[f.goes].s}s cubic-bezier(0.16, 0.7, 0.3, 1) both` }}>{stood}</span>;
}

/** A figure alone, filling a box of the page `h` px tall: its picture's own empty edges are left out, so its feet are on the box's foot. */
export function Standing(props: { readonly art: string; readonly h: number | string; readonly turned?: boolean; readonly style?: CSSProperties }) {
  return (
    <span aria-hidden="true" data-stood={props.art} style={{ position: "relative", display: "block", height: props.h, aspectRatio: String(aspectDrawn(props.art)), maxWidth: "100%", ...(props.turned === true ? { transform: "scaleX(-1)" } : {}), ...props.style }}>
      <Filled art={props.art} />
    </span>
  );
}

/** Where a painted scene is cut by a window wider than it, so that whoever speaks in it is seen, head and all: 0 keeps its top, 1 its foot; any other in its middle. */
export const PAINTED_LOW: Readonly<Record<string, number>> = {
  "panel/a1_deal": 0,
  "panel/a2_deal": 0,
  "panel/a1_points": 0,
  "panel/a1_desk": 1,
  "panel/a2_union": 0.3,
  "panel/a3_auction": 0,
  "panel/a1_mid": 0,
  "panel/a1_close": 0.65,
  "panel/a2_mid": 0.35,
  "panel/a2_close": 0.25,
  "panel/act3_open": 0,
  "panel/a3_late": 0.35,
  "panel/a3_end_3": 0.7,
  "panel/a3_end_5": 0,
};
const LOW = 0.5;

/**
 * Where a window narrower than the picture cuts it: evenly from both sides. Regression (a player's run on a phone,
 * 2026-12-22): Buck, at the cab's right, was cut in half as he said who he was.
 */
const FOCUS = 0.5;

/** The part of a place's picture a box shows, as a share of the picture's width and height, when it is cut as `Front` cuts it. */
export function shownOf(box: Size, low: number): { readonly from: number; readonly w: number; readonly top: number; readonly h: number } {
  const ratio = 1672 / 941;
  const pw = Math.max(box.w, box.h * ratio);
  const ph = pw / ratio;
  return { from: (1 - box.w / pw) / 2, w: box.w / pw, top: low * (1 - box.h / ph), h: box.h / ph };
}

/** What stands in a painting's place until it is here: its small copy, nothing while that is on its way, else its drawing. */
const standsFor = (key: string, url: string | null): string | null => (url === null ? null : smallAddress(url)) ?? (url !== null && hasSmall(url) ? null : standInUrl(pictures, key, { w: 400, h: 400 }));

/** Her number on her ear tag, where the tag is seen large, as before the Devil's desk (art/scenes/losertown.ts `WORDS.tag`): he calls her nine hundred and four. */
const WRITTEN: Readonly<Record<string, Written>> = {
  "panel/a1_mid": { words: "904", x: 0.768, y: 0.376, w: 0.047, leans: 3.5 },
};

/** Such words, tall and narrow as the boards' are. */
function Lettered(props: { readonly on: Written }) {
  const { words, x, y, w, leans } = props.on;
  return (
    <svg data-written={words} viewBox="-50 -35 100 70" style={{ position: "absolute", left: pct(x - w / 2), top: pct(y - 0.35 * w * PLACE), width: pct(w), overflow: "visible" }}>
      <text transform={`skewX(${-leans}) scale(1 1.5)`} y={21} textAnchor="middle" textLength={100} lengthAdjust="spacingAndGlyphs" style={{ fontFamily: "var(--font-body)", fontSize: 60, fontWeight: 700, fontStretch: "83%", fill: INK.plumDeep }}>
        {words}
      </text>
    </svg>
  );
}

/** The figures of a staging in front of its picture, the picture laid again with them: the layer of `ScenePicture.front`. It fills its window, and is cut to it. */
export function Front(props: { readonly s: Staging }) {
  const { stood, picture } = props.s;
  const low = props.s.low ?? LOW;
  const focus = props.s.focus ?? FOCUS;
  const goes = useContext(Moving) && stood.some((f) => f.goes !== undefined);
  return (
    <div aria-hidden="true" data-staged={stood.map((f) => f.art).join(" ")} style={{ position: "absolute", inset: 0, overflow: "hidden", containerType: "size" }}>
      {goes && <style>{GOING_CSS}</style>}
      <div style={{ position: "absolute", left: pct(focus), top: pct(low), transform: `translate(${pct(-focus)}, ${pct(-low)})`, width: `max(100cqw, calc(100cqh * ${PLACE}))`, aspectRatio: String(PLACE) }}>
        {/* The picture again under the figures: they stand in it wherever it is cut. */}
        <Late url={pictures.picture(picture)} under={() => standsFor(picture, pictures.picture(picture))}>
          <Art artKey={picture} w={400} h={400} fit="fill" alt="" />
        </Late>
        {props.s.written !== undefined && <Lettered on={props.s.written} />}
        {stood.map((f, i) => (
          <Figure key={i} f={f} ratio={PLACE} />
        ))}
      </div>
    </div>
  );
}

// ---- the stagings ------------------------------------------------------------------------------------------------------

/** The rail's row on every act's place (style packet, section 3), as a share of the picture. */
export const RAIL = 0.39;
/** A train's wheels on that rail: every train in a scene stands on it (a player's run, 2026-12-22: they stood in the grass, the only track behind them). */
export const ON_RAIL = RAIL + 0.004;
/** Daisy on the engine's footplate, as the fights stand her (layout.tsx `DECK`, `COW`), for an engine `h` tall with its front at `x`. */
function engineWith(x: number, feet: number, h: number): readonly Stood[] {
  const w = (h * aspectOf(ART.engine)) / PLACE;
  return [
    { art: ART.engine, x: x + w / 2, feet, h },
    { art: ART.hero, x: x + DECK.at * w, feet: feet - h + DECK.floor * h, h: 0.31 * h },
  ];
}

/**
 * A whole train on one line of a picture, its engine's front at `x`, `w` of the picture's width long at most and its
 * engine `h` tall at most: the engine with Daisy on it, a carriage for each of its cars (each its card's car, or bare), the
 * caboose; the riders where they sit, and the Devil's bills nailed on.
 */
export function trainWith(t: DrawnTrain, at: { readonly x: number; readonly w: number; readonly feet: number; readonly h: number }): readonly Stood[] {
  const { cars } = t;
  const full = (at.h * aspectOf(ART.engine)) / PLACE;
  const El = Math.min(full, at.w / (1 + (cars.length + 1) * (CAR + COUPLING)));
  const h = (El * PLACE) / aspectOf(ART.engine);
  const gap = COUPLING * El;
  let x = at.x + El + gap;
  const wagon = (art: string, len: number): Stood => {
    const f = { art, x: x + len / 2, feet: at.feet, h: (len * PLACE) / aspectOf(art) };
    x += len + gap;
    return f;
  };
  const coupled = cars.map((art) => wagon(art, CAR * El));
  const caboose = wagon(ART.caboose, CAR * El);
  const top = (f: Stood) => ({ x: f.x, feet: f.feet - f.h * (1 - SUNK) });
  const seat = (s: Seat) => (s === "back" ? top(caboose) : typeof s === "number" ? top(coupled[s - 1] ?? caboose) : { x: at.x + OFF_CARS[s].x * El, feet: at.feet - OFF_CARS[s].up * h });
  // Whoever sits on the tender or a roof is behind its edge, and drawn before the vehicle under them; the cowcatcher's is in front.
  const ride = t.seated.map(({ key, seat: s }) => ({ s, f: { art: key, ...seat(s), h: RIDER_TALL[key] * h } }));
  const billed = t.bills.flatMap((n) => {
    const car = coupled[n - 1];
    return car === undefined ? [] : [{ art: BILL, x: car.x - NAILED.left * CAR * El, feet: at.feet - NAILED.up * h, h: NAILED.tall * h, tilt: -7 }];
  });
  return [...ride.filter((r) => r.s !== "front").map((r) => r.f), ...engineWith(at.x, at.feet, h), ...coupled, caboose, ...ride.filter((r) => r.s === "front").map((r) => r.f), ...billed];
}

/** A train alone, with no place round it, its wheels on the foot of a box `w` by `h` px. */
export function TrainAlone(props: { readonly train: DrawnTrain; readonly w: number; readonly h: number }) {
  const { w, h } = props;
  const tall = w / PLACE;
  // The riders' heads are half an engine over its stack at the most.
  const stood = trainWith(props.train, { x: 0, w: 1, feet: 1, h: (h * 0.7) / tall });
  return (
    <span aria-hidden="true" data-train-alone="" style={{ position: "relative", display: "block", flex: "none", width: w, height: h }}>
      <span style={{ position: "absolute", left: 0, bottom: 0, width: w, height: tall }}>
        {stood.map((f, i) => (
          <Figure key={i} f={f} ratio={PLACE} />
        ))}
      </span>
    </span>
  );
}

/** A painted scene as a staging of nobody: its picture alone. */
export const painted = (picture: string): Staging => ({ picture, stood: [], low: PAINTED_LOW[picture] ?? LOW, ...(WRITTEN[picture] === undefined ? {} : { written: WRITTEN[picture] }) });
