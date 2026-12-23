// Figures stood in front of a picture that is a place alone: the first switch, where Buck climbs into the cab, a scene
// the art run has not painted whole (`panel/<id>`), an act's title and the last page with the run's own train on the line,
// and the Cash Cow beside it. They are the figures the fights and the story already draw. Regression (a player's look,
// 2026-12-21): Buck introduced himself in an empty cab, and the Company Town spoke from an empty skyline.
//
// Places are shares of the picture's own box, so a figure keeps its spot on the floor however the window crops the
// picture: the layer is laid as `object-fit: cover` lays the picture under it.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { art as pictures, aspectOf } from "./art.tsx";
import { CAR, COUPLING } from "./layout.tsx";
import type { Model } from "./shape.tsx";
import { ART } from "./shape.tsx";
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
  /** How it comes to where it stands, where the page moves (`Moving`): the train slowing for a stop, a figure it leaves behind, a carriage let go. */
  readonly goes?: Going;
};
export type Going = "in" | "left" | "loose";

/** A scene's picture and who stands in it. */
export type Staging = { readonly picture: string; readonly stood: readonly Stood[]; /** Where it is cut, for one with somebody high in it (`LOW`). */ readonly low?: number; /** The part of its width a narrow window keeps, 0 its left end to 1 its right (`FOCUS`). */ readonly focus?: number; /** A painted scene: shown whole, none of it cut, over itself dimmed where the window is another shape. */ readonly whole?: true };

/** The pictures' width over height: a place (1672 by 941) and the cab (1672 by 836). */
export const PLACE = 1672 / 941;
const CAB = 1672 / 836;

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
  left: { from: "translateX(-34cqw) scale(1.35)", s: 3 },
  loose: { from: "translateX(-24cqw)", s: 3 },
};
const GOING_CSS = Object.entries(GOING).map(([k, g]) => `@keyframes lt-goes-${k} { from { transform: ${g.from}; } to { transform: none; } }`).join(" ");

const pct = (n: number): string => `${Math.round(n * 1000) / 10}%`;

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

/**
 * Where a window wider than the picture cuts it: most of the cut from its sky, so whoever stands low in it keeps his
 * feet. Regression (played at 1728 by 934, 2026-12-21): the cab's floor was cut away with everyone's hooves.
 */
const LOW = 0.78;

/**
 * Where a window narrower than the picture cuts it: evenly from both sides. Regression (a player's run on a phone,
 * 2026-12-22): Buck, at the cab's right, was cut in half as he said who he was.
 */
const FOCUS = 0.5;

/** How a painted scene fills the room its own shape leaves beside or above it: the painting again, spread, dimmed and out of focus. */
const AROUND: CSSProperties = { position: "absolute", inset: -40, filter: "blur(22px) brightness(0.62)" };

/**
 * The figures of a staging in front of its picture, the picture laid again with them: the layer of `ScenePicture.front`.
 * A place fills the window and is cut to it; a painted scene stands in it whole (`Staging.whole`). Regression (2026-12-22,
 * the live build at 1728 by 934 and on a phone): the Devil's lifted hat and the Company Town's roof were cut off, and on
 * a phone Clinker was cut in half at the first switch, as he spoke.
 */
export function Front(props: { readonly s: Staging }) {
  const ratio = props.s.picture === "panel/home_cab" ? CAB : PLACE;
  const whole = props.s.whole === true;
  const low = whole ? 0.5 : (props.s.low ?? LOW);
  const focus = whole ? 0.5 : (props.s.focus ?? FOCUS);
  const goes = useContext(Moving) && props.s.stood.some((f) => f.goes !== undefined);
  return (
    <div aria-hidden="true" data-staged={props.s.stood.map((f) => f.art).join(" ")} {...(whole ? { "data-whole": "" } : {})} style={{ position: "absolute", inset: 0, overflow: "hidden", containerType: "size" }}>
      {goes && <style>{GOING_CSS}</style>}
      {whole && (
        <span style={AROUND}>
          <Art artKey={props.s.picture} w={400} h={400} fit="cover" alt="" />
        </span>
      )}
      <div style={{ position: "absolute", left: pct(focus), top: pct(low), transform: `translate(${pct(-focus)}, ${pct(-low)})`, width: `${whole ? "min" : "max"}(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: String(ratio) }}>
        {/* The picture again under the figures: they stand in it wherever it is cut. */}
        <span style={{ position: "absolute", inset: 0 }}>
          <Art artKey={props.s.picture} w={400} h={400} fit="fill" alt="" />
        </span>
        {props.s.stood.map((f, i) => (
          <Figure key={i} f={f} ratio={ratio} />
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
    { art: ART.hero, x: x + ((0.51 + 0.745) / 2) * w, feet: feet - h + 0.6 * h, h: 0.31 * h },
  ];
}

/** Who stands in each scene the art run has not painted whole, by its key; a scene with none here is its picture alone. */
export const STAGINGS: Readonly<Record<string, Staging>> = {
  // Buck climbs into the cab: Clinker at the fire, Daisy at the throttle.
  "a1-switch": { picture: "panel/home_cab", whole: true, stood: [{ art: "stoker", x: 0.29, feet: 0.95, h: 0.42, turned: true }, { art: ART.hero, x: 0.525, feet: 0.95, h: 0.42 }, { art: "ox", x: 0.815, feet: 0.965, h: 0.52 }] },
};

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

/**
 * The Cash Cow's pitch, under what she sells: she and her handcar keep up beside the run's own train on the act's line.
 * Regression (a player's run, 2026-12-22): she was a line of words over a page more than half empty.
 */
export const shopStaging = (picture: string, train: DrawnTrain): Staging => ({ picture, low: 0.36, focus: 0.5, stood: [...trainWith(train, { x: 0.03, w: 0.94, feet: ON_RAIL, h: 0.15 }), { art: "trader", x: 0.5, feet: 0.615, h: 0.25 }] });

/** Where fittings lie: the run's train waits on the act's line, inside the part of the picture's width that `train` gives and `train.h` of it tall, over the siding they were left on (find.tsx). */
export const findStaging = (picture: string, train: DrawnTrain, low: number, at: { readonly h: number; readonly x: number; readonly w: number }): Staging => ({ picture, low, focus: 0.5, stood: trainWith(train, { x: at.x + 0.04 * at.w, w: 0.92 * at.w, feet: ON_RAIL, h: at.h }) });

/** The rail's row in the last page's field. */
const FIELD_RAIL = 0.551;

/** An act's title: the run's own train on that act's line, on its way in. Regression (a player's run, 2026-12-22): it was a field with no train in it. */
export const actStaging = (picture: string, train: DrawnTrain): Staging => ({ picture, low: 0.1, focus: 0, stood: trainWith(train, { x: 0.03, w: 0.94, feet: ON_RAIL, h: 0.27 }) });

/**
 * The run's last page: the train the run built, at rest in the field with its fire out, and a cow of the herd for each
 * carriage the damned climbed aboard with. A run's end looks back at the run. Regression (a player's run, 2026-12-22): it
 * was a row of bare carriages, whatever he had put on them.
 */
export function atRest(cars: readonly string[]): Staging {
  const herd: Stood[] = Array.from({ length: Math.min(4, Math.max(1, Math.ceil((cars.length - 2) / 2))) }, (_, i) => ({ art: "herd", x: 0.86 - i * 0.17, feet: 0.7 + (i % 2) * 0.07, h: 0.16 + (i % 2) * 0.03, ...(i % 2 === 1 ? { turned: true as const } : {}) }));
  const train = trainWith({ cars, bills: [], seated: [] }, { x: 0.03, w: 0.94, feet: FIELD_RAIL, h: 0.3 }).filter((f) => f.art !== ART.hero);
  return { picture: "panel/last_field", low: 0.5, stood: [...train, ...herd, { art: "ox", x: 0.36, feet: 0.86, h: 0.27 }, { art: ART.hero, x: 0.16, feet: 0.9, h: 0.26 }] };
}

/** A painted scene as a staging of nobody: its picture, whole. */
export const painted = (picture: string): Staging => ({ picture, whole: true, stood: [] });

/** The staging of a panel's scene, or null: by the scene's key (content/seams.ts names each panel `scene/<key>`). */
export const stagingOf = (panel: string): Staging | null => STAGINGS[panel.replace(/^(scene|panel)\//, "")] ?? null;
