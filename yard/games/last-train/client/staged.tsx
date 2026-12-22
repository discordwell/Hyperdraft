// Figures stood in front of a story scene's picture, where the picture is a place alone and somebody in it speaks (the
// first switch, where Buck climbs into the cab; the Company Town over its works; the ending's field and the cab with its
// fire going out). They are the figures the fights already draw, so nothing here is new art, and a scene the art run
// paints whole of its own (`panel/<id>`) needs none of this. Regression (a player's look, 2026-12-21): Buck introduced
// himself in an empty cab, and the Company Town spoke from an empty skyline.
//
// Places are shares of the picture's own box, so a figure keeps its spot on the floor however the window crops the
// picture: the layer is laid as `object-fit: cover` lays the picture under it.

import type { CSSProperties, ReactNode } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { aspectOf } from "./art.tsx";
import { CAR, COUPLING } from "./layout.tsx";
import { ART } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";

/** One figure in front of a picture: its feet's middle and its height as shares of the picture, by its art. */
export type Stood = {
  /** The figure's art key as the fights draw it (`engine`, `player`, `enemy/company_town`), or one of the story's own (`stoker`, `villain`, `herd`, `ox`). */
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
};

/** A scene's picture and who stands in it. `under`: what lies between the picture and the figures (a morning sky, the dark of a fire going out). */
export type Staging = { readonly picture: string; readonly stood: readonly Stood[]; /** Where it is cut, for one with somebody high in it (`LOW`). */ readonly low?: number; /** The part of its width a narrow window keeps, 0 its left end to 1 its right (`FOCUS`). */ readonly focus?: number; readonly under?: ReactNode; readonly over?: ReactNode };

/** The pictures' width over height: a place (1672 by 941) and the cab (1672 by 836). */
const PLACE = 1672 / 941;
const CAB = 1672 / 836;

/** A figure's picture and the part of it the figure fills, as shares of the file: its measured alpha box (sizes.tsx). */
function drawnAs(art: string): { readonly key: string; readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly aspect: number } {
  const id = art.startsWith("enemy/") ? art.slice("enemy/".length) : art;
  const s = SIZES[`char.${id}.idle`];
  const key = `char/${id}/idle`;
  if (s === undefined) return { key, left: 0, top: 0, right: 1, bottom: 1, aspect: aspectOf(art) };
  const [l, t, r, b] = s.box;
  return { key, left: l / s.w, top: t / s.h, right: r / s.w, bottom: b / s.h, aspect: (r - l) / (b - t) };
}

const pct = (n: number): string => `${Math.round(n * 1000) / 10}%`;

function Figure(props: { readonly f: Stood; readonly ratio: number }) {
  const { f, ratio } = props;
  const d = drawnAs(f.art);
  const w = (f.h * d.aspect) / ratio;
  const pw = d.right - d.left;
  const ph = d.bottom - d.top;
  const box: CSSProperties = {
    position: "absolute",
    left: pct(f.x - w / 2),
    top: pct(f.feet - f.h),
    width: pct(w),
    height: pct(f.h),
    ...(f.dusk === undefined ? {} : { filter: `brightness(${1 - f.dusk}) saturate(${1 - f.dusk / 2})` }),
    ...(f.turned === true ? { transform: "scaleX(-1)" } : f.tilt !== undefined ? { transform: `rotate(${f.tilt}deg)` } : {}),
  };
  // The file laid so that the figure in it fills the figure's own box.
  return (
    <span data-stood={f.art} style={box}>
      <span style={{ position: "absolute", left: pct(-d.left / pw), top: pct(-d.top / ph), width: pct(1 / pw), height: pct(1 / ph) }}>
        <Art artKey={d.key} w={400} h={400} fit="fill" alt="" />
      </span>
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

/** The figures of a staging in front of its picture, the picture laid again with them (cover): the layer of `ScenePicture.front`. */
export function Front(props: { readonly s: Staging }) {
  const ratio = props.s.picture === "panel/home_cab" ? CAB : PLACE;
  const low = props.s.low ?? LOW;
  const focus = props.s.focus ?? FOCUS;
  return (
    <div aria-hidden="true" data-staged={props.s.stood.map((f) => f.art).join(" ")} style={{ position: "absolute", inset: 0, overflow: "hidden", containerType: "size" }}>
      <div style={{ position: "absolute", left: pct(focus), top: pct(low), transform: `translate(${pct(-focus)}, ${pct(-low)})`, width: `max(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: String(ratio) }}>
        {/* The picture again under the figures: they stand in it wherever it is cut, and a light laid over it mixes with it. */}
        <span style={{ position: "absolute", inset: 0 }}>
          <Art artKey={props.s.picture} w={400} h={400} fit="fill" alt="" />
        </span>
        {props.s.under}
        {props.s.stood.map((f, i) => (
          <Figure key={i} f={f} ratio={ratio} />
        ))}
        {props.s.over}
      </div>
    </div>
  );
}

// ---- the stagings ------------------------------------------------------------------------------------------------------

/** The rail's row on every act's place (style packet, section 3), as a share of the picture. */
const RAIL = 0.39;
/** Daisy on the engine's footplate, as the fights stand her (layout.tsx `DECK`, `COW`), for an engine `h` tall with its front at `x`. */
function engineWith(x: number, feet: number, h: number): readonly Stood[] {
  const w = (h * aspectOf(ART.engine)) / PLACE;
  return [
    { art: ART.engine, x: x + w / 2, feet, h },
    { art: ART.hero, x: x + ((0.51 + 0.745) / 2) * w, feet: feet - h + 0.6 * h, h: 0.31 * h },
  ];
}

const tint = (background: string, more: CSSProperties = {}): ReactNode => <span style={{ position: "absolute", inset: 0, background, ...more }} />;

/** A morning over the line: the Devil's sky painted out from the horizon up, the field and the rails as they are. */
const MORNING = (
  <>
    {tint("linear-gradient(180deg, var(--game-morning-high) 0%, var(--game-morning-low) 36%, transparent 38.6%)")}
    {tint("var(--game-morning-light)", { mixBlendMode: "soft-light", opacity: 0.55 })}
  </>
);

/** The cab with its fire going out: the whole place darker, and what is left of the glow low in the firebox's mouth. */
const EMBERS = (
  <>
    {tint("var(--game-fire-out)", { mixBlendMode: "multiply" })}
    <span style={{ position: "absolute", left: "13.4%", top: "52%", width: "12.6%", height: "40%", borderRadius: "50%", background: "var(--game-fire-dark)", opacity: 0.86 }} />
    <span style={{ position: "absolute", left: "15%", top: "80%", width: "9%", height: "10%", borderRadius: "50%", background: "radial-gradient(closest-side, var(--game-heat), var(--game-ember) 55%, transparent)", opacity: 0.8 }} />
  </>
);

/** Who stands in each scene, by its key; a scene with none here is its picture alone. */
export const STAGINGS: Readonly<Record<string, Staging>> = {
  // Buck climbs into the cab: Clinker at the fire, Daisy at the throttle.
  "a1-switch": { picture: "panel/home_cab", focus: 0.94, stood: [{ art: "stoker", x: 0.29, feet: 0.95, h: 0.42, turned: true }, { art: ART.hero, x: 0.525, feet: 0.95, h: 0.42 }, { art: "ox", x: 0.815, feet: 0.965, h: 0.52 }] },
  // The hook lifts the last carriage away with Buck in it.
  "a1-late": { picture: "bg/low_country/line", stood: [...engineWith(0.02, RAIL + 0.32, 0.3), { art: "enemy/hook_car", x: 0.86, feet: RAIL + 0.32, h: 0.36 }, { art: "car_empty", x: 0.655, feet: 0.63, h: 0.065, tilt: -9 }, { art: "ox", x: 0.64, feet: 0.575, h: 0.17, tilt: -9 }] },
  "a2-open": { picture: "bg/steerworks/flats", stood: [{ art: "enemy/company_town", x: 0.68, feet: 0.86, h: 0.66 }, ...engineWith(0.03, 0.8, 0.22)] },
  "a2-late": { picture: "bg/steerworks/flats", stood: [{ art: "enemy/company_town", x: 0.67, feet: 0.88, h: 0.72 }, { art: "ox", x: 0.17, feet: 0.9, h: 0.36, turned: true }] },
  // He sits his horse on the ridge and watches his town go dark.
  "a2-close": { picture: "bg/steerworks/flats", low: 0.6, stood: [{ art: "enemy/company_town", x: 0.3, feet: 0.84, h: 0.56, dusk: 0.62 }, { art: "enemy/devil_rider", x: 0.8, feet: RAIL + 0.03, h: 0.24, dusk: 0.45 }, { art: "stoker", x: 0.62, feet: 0.89, h: 0.3 }] },
  "a3-mid": { picture: "bg/over_the_moon/trestles", stood: [{ art: "herd", x: 0.62, feet: RAIL + 0.01, h: 0.1, dusk: 0.35 }, { art: "herd", x: 0.77, feet: RAIL + 0.01, h: 0.11, dusk: 0.3 }, { art: "herd", x: 0.92, feet: RAIL + 0.01, h: 0.1, dusk: 0.35 }, ...engineWith(0.04, 0.84, 0.28), { art: "ox", x: 0.7, feet: 0.92, h: 0.34, turned: true }] },
  "a3-late": { picture: "bg/over_the_moon/trestles", low: 0.42, stood: [{ art: "enemy/devil_rider", x: 0.78, feet: RAIL + 0.03, h: 0.29, dusk: 0.4 }, ...engineWith(0.05, 0.82, 0.32), { art: "stoker", x: 0.66, feet: 0.84, h: 0.3 }] },
  // ---- the ending (bible a3-end), a picture a line ----
  "a3-end-1": { picture: "bg/over_the_moon/trestles", stood: [{ art: "herd", x: 0.84, feet: 0.8, h: 0.24, turned: true }, { art: "herd", x: 0.66, feet: 0.9, h: 0.27, turned: true }, ...engineWith(0.03, 0.8, 0.32)] },
  "a3-end-2": { picture: "bg/low_country/line", under: MORNING, stood: engineWith(0.2, 0.74, 0.34) },
  "a3-end-3": { picture: "bg/low_country/line", under: MORNING, stood: [...engineWith(0.05, 0.62, 0.24), { art: "herd", x: 0.6, feet: 0.74, h: 0.24 }, { art: "herd", x: 0.86, feet: 0.8, h: 0.27 }, { art: "ox", x: 0.68, feet: 0.94, h: 0.34 }] },
  "a3-end-4": { picture: "panel/home_cab", under: EMBERS, stood: [{ art: "stoker", x: 0.36, feet: 0.95, h: 0.42, turned: true }, { art: ART.hero, x: 0.62, feet: 0.95, h: 0.42 }] },
  "a3-end-5": { picture: "bg/over_the_moon/trestles", stood: [{ art: "villain", x: 0.5, feet: 0.95, h: 0.62 }] },
};

/**
 * A whole train on one line of a picture, its engine's front at `x`, `w` of the picture's width long at most and its
 * engine `h` tall at most: the engine with Daisy on it, a carriage for each of `cars` (each its card's car, or bare), the
 * caboose.
 */
function trainWith(cars: readonly string[], at: { readonly x: number; readonly w: number; readonly feet: number; readonly h: number }): readonly Stood[] {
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
  return [...engineWith(at.x, at.feet, h), ...cars.map((art) => wagon(art, CAR * El)), wagon(ART.caboose, CAR * El)];
}

/**
 * The Cash Cow's pitch, under what she sells: she and her handcar keep up beside the run's own train on the act's line.
 * Regression (a player's run, 2026-12-22): she was a line of words over a page more than half empty.
 */
export const shopStaging = (picture: string, cars: readonly string[]): Staging => ({ picture, low: 0.36, focus: 0.5, stood: [...trainWith(cars, { x: 0.03, w: 0.94, feet: RAIL + 0.004, h: 0.15 }), { art: "trader", x: 0.5, feet: 0.615, h: 0.25 }] });

/** An act's title: the run's own train on that act's line, on its way in. Regression (a player's run, 2026-12-22): it was a field with no train in it. */
export const actStaging = (picture: string, cars: readonly string[]): Staging => ({ picture, low: 0.1, focus: 0, stood: trainWith(cars, { x: 0.03, w: 0.94, feet: RAIL + 0.004, h: 0.27 }) });

/**
 * The run's last page: the train the run built, at rest in the field with its fire out, and a cow of the herd for each
 * carriage the damned climbed aboard with. A run's end looks back at the run. Regression (a player's run, 2026-12-22): it
 * was a row of bare carriages, whatever he had put on them.
 */
export function atRest(cars: readonly string[]): Staging {
  const n = cars.length;
  const herd: Stood[] = Array.from({ length: Math.max(1, Math.ceil((n - 2) / 2)) }, (_, i) => ({ art: "herd", x: 0.88 - i * 0.2, feet: 0.8 + (i % 2) * 0.07, h: 0.2 + (i % 2) * 0.03, ...(i % 2 === 1 ? { turned: true as const } : {}) }));
  const train = trainWith(cars, { x: 0.03, w: 0.94, feet: RAIL + 0.004, h: 0.3 }).filter((f) => f.art !== ART.hero);
  return { picture: "bg/low_country/line", under: MORNING, low: 0.4, stood: [...train, ...herd, { art: ART.hero, x: 0.16, feet: 0.93, h: 0.3 }] };
}

/**
 * Where a window wider than a painted scene cuts it, by the scene: from the sky more than from the ground, where its
 * people stand low; a scene not here is cut a little more from the sky than from the ground.
 */
const PAINTED: Readonly<Record<string, number>> = { a3_end_5: 0.12 };
const PAINTED_LOW = 0.6;

/** A painted scene as a staging of nobody: its picture, cut where its people are whole. */
export const painted = (picture: string): Staging => ({ picture, stood: [], low: PAINTED[picture.replace(/^panel\//, "")] ?? PAINTED_LOW });

/** The staging of a panel's scene, or null: by the scene's key (content/seams.ts names each panel `scene/<key>`). */
export const stagingOf = (panel: string): Staging | null => STAGINGS[panel.replace(/^(scene|panel)\//, "")] ?? null;
