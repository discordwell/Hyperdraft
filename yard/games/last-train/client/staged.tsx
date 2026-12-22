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
import { ART } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";

/** One figure in front of a picture: its feet's middle and its height as shares of the picture, by its art. */
export type Stood = {
  /** The figure's art key as the fights draw it (`engine`, `player`, `enemy/company_town`), or one of the story's own (`stoker`, `villain`, `herd`, `buck`). */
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
export type Staging = { readonly picture: string; readonly stood: readonly Stood[]; /** Where it is cut, for one with somebody high in it (`LOW`). */ readonly low?: number; readonly under?: ReactNode; readonly over?: ReactNode };

/** The pictures' width over height: a place (1672 by 941) and the cab (1672 by 836). */
const PLACE = 1672 / 941;
const CAB = 1672 / 836;

/** The herd's picture, and Buck cut from it: the old grey one at its end (herd.idle, in shares of its box). */
const HERD = { w: 771, h: 369 } as const;
const BUCK_CUT =
  "62.8% 98.8%, 60.7% 98.5%, 60.2% 97.7%, 57.1% 98%, 56.9% 96%, 57.9% 93.8%, 57.8% 92.4%, 58.3% 90.2%, 58.7% 85.6%, 58.6% 79.1%, 57.8% 75.6%, 58% 73.2%, 57.9% 68%, 57.7% 64.8%, 56.6% 62.1%, 56.2% 59.3%, 54.5% 53.7%, 54.5% 51.2%, 55.2% 48%, 54.7% 43.4%, 51.1% 36.7%, 49.3% 34.8%, 47.3% 34.6%, 45.6% 30.4%, 45.3% 27.4%, 45.8% 26.3%, 46% 24.1%, 46.7% 22.6%, 50.8% 21.3%, 52% 18.6%, 53.8% 16.5%, 53.9% 14.4%, 54.9% 12.6%, 56.2% 12.1%, 57.6% 10.4%, 59.1% 10.4%, 61% 12.3%, 61.7% 13.6%, 61.2% 13.8%, 62.3% 15%, 63.6% 15%, 64.7% 13.7%, 64.5% 15.4%, 63.6% 18%, 65.5% 16.7%, 67.4% 16.9%, 69.5% 18.8%, 70.8% 18.8%, 72.1% 17.8%, 72% 19.2%, 70.9% 21.8%, 68% 24.9%, 66% 27%, 64.9% 28.2%, 63.2% 28.6%, 61.8% 27.6%, 62.3% 31.3%, 63.6% 33.6%, 66.4% 35.2%, 68.9% 36.7%, 71.1% 37.5%, 73.7% 37.5%, 77.3% 33.7%, 79.2% 34.3%, 80.5% 33.2%, 82.5% 33.2%, 85.2% 34.3%, 86.6% 33.5%, 89.6% 29.9%, 91.4% 28.9%, 93.6% 29.1%, 95.5% 30.8%, 97% 33.6%, 95.8% 33.3%, 97.1% 35.1%, 98.1% 35.4%, 99.3% 34.4%, 98.1% 38.1%, 96.2% 40%, 94.2% 40.2%, 95% 41.5%, 94.3% 41.9%, 91.4% 41.1%, 88.1% 37%, 85.3% 37.5%, 83% 36.4%, 81.3% 36.4%, 80.7% 37.1%, 81.6% 38.6%, 84.3% 40.2%, 85.1% 42.8%, 82.9% 53.9%, 83.5% 61.5%, 83.1% 67.5%, 83.3% 69.4%, 84.8% 72.9%, 83.3% 80.2%, 83.2% 85.1%, 83.9% 90.2%, 83.3% 91.6%, 83.3% 97.2%, 81.5% 98.5%, 79.1% 98.5%, 78.1% 97.6%, 79.7% 90.5%, 80.6% 83.5%, 80.6% 79.9%, 79.6% 76.2%, 79.4% 71.8%, 78.9% 70.4%, 77.7% 71.6%, 77.5% 75%, 77.3% 77.2%, 76.2% 80.2%, 75.4% 84%, 75.3% 90.5%, 74.5% 91.9%, 74.4% 96.2%, 73.7% 97.4%, 72.6% 98%, 69.4% 97.4%, 69.2% 96.7%, 69.6% 95.1%, 71.3% 90.2%, 71.4% 88.3%, 72.8% 84%, 73.5% 79.7%, 73.5% 77%, 72.6% 72%, 70.9% 72.8%, 68.1% 69.5%, 66.7% 69%, 64.8% 69.6%, 65.2% 76.2%, 64.4% 79.9%, 64.4% 84.6%, 65.3% 89.4%, 65.3% 91.1%, 64.9% 91.9%, 65.3% 95.4%, 65.2% 97%, 64.6% 98%, 62.8% 98.8%";
/** Buck's own box in the herd's picture: where he stands in it, as shares. */
const BUCK = { left: 0.453, right: 0.853, top: 0.104, bottom: 0.988 } as const;

/**
 * A figure's picture and the part of it the figure fills, as shares of the file: its measured alpha box (sizes.tsx), or
 * Buck's part of the herd's.
 */
function drawnAs(art: string): { readonly key: string; readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly aspect: number } {
  if (art === "buck") return { key: "char/herd/idle", ...BUCK, aspect: ((BUCK.right - BUCK.left) * HERD.w) / ((BUCK.bottom - BUCK.top) * HERD.h) };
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
      <span style={{ position: "absolute", left: pct(-d.left / pw), top: pct(-d.top / ph), width: pct(1 / pw), height: pct(1 / ph), ...(f.art === "buck" ? { clipPath: `polygon(${BUCK_CUT})` } : {}) }}>
        <Art artKey={d.key} w={400} h={400} fit="fill" alt="" />
        {f.art === "buck" && (
          // An ox, and not a cow: his belly drawn on.
          <svg viewBox={`0 0 ${HERD.w} ${HERD.h}`} preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <path d="M566 264L597 260L593 277L586 280L572 274Z" style={{ fill: "var(--game-ox-shade)" }} />
            <path d="M596.5 261C596 266 592.5 270 594 279" style={{ fill: "none", stroke: "var(--game-ox-line)", strokeWidth: 4.4 }} />
            <path d="M561 262C569 251 578 239 590 237C600 237 605 245 611 254L609 258C596 263 580 264 561 264Z" style={{ fill: "var(--game-ox-hide)" }} />
            <path d="M553 267C563 263 574 264 586 262.5C597 261 604 258 609.5 255" style={{ fill: "none", stroke: "var(--game-ox-line)", strokeWidth: 4.4, strokeLinecap: "round" }} />
          </svg>
        )}
      </span>
    </span>
  );
}

/**
 * Where a window wider than the picture cuts it: most of the cut from its sky, so whoever stands low in it keeps his
 * feet. Regression (played at 1728 by 934, 2026-12-21): the cab's floor was cut away with everyone's hooves.
 */
const LOW = 0.78;

/** The figures of a staging in front of its picture, the picture laid again with them (cover): the layer of `ScenePicture.front`. */
export function Front(props: { readonly s: Staging }) {
  const ratio = props.s.picture === "panel/home_cab" ? CAB : PLACE;
  const low = props.s.low ?? LOW;
  return (
    <div aria-hidden="true" data-staged={props.s.stood.map((f) => f.art).join(" ")} style={{ position: "absolute", inset: 0, overflow: "hidden", containerType: "size" }}>
      <div style={{ position: "absolute", left: "50%", top: pct(low), transform: `translate(-50%, ${pct(-low)})`, width: `max(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: String(ratio) }}>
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
  "a1-switch": { picture: "panel/home_cab", stood: [{ art: "stoker", x: 0.33, feet: 0.95, h: 0.42, turned: true }, { art: ART.hero, x: 0.57, feet: 0.95, h: 0.42 }, { art: "buck", x: 0.83, feet: 0.965, h: 0.56 }] },
  // The hook lifts the last carriage away with Buck in it.
  "a1-late": { picture: "bg/low_country/line", stood: [...engineWith(0.02, RAIL + 0.32, 0.3), { art: "enemy/hook_car", x: 0.86, feet: RAIL + 0.32, h: 0.36 }, { art: "car_empty", x: 0.655, feet: 0.63, h: 0.065, tilt: -9 }, { art: "buck", x: 0.64, feet: 0.575, h: 0.17, tilt: -9 }] },
  "a2-open": { picture: "bg/steerworks/flats", stood: [{ art: "enemy/company_town", x: 0.68, feet: 0.86, h: 0.66 }, ...engineWith(0.03, 0.8, 0.22)] },
  "a2-late": { picture: "bg/steerworks/flats", stood: [{ art: "enemy/company_town", x: 0.67, feet: 0.88, h: 0.72 }, { art: "buck", x: 0.17, feet: 0.9, h: 0.36, turned: true }] },
  // He sits his horse on the ridge and watches his town go dark.
  "a2-close": { picture: "bg/steerworks/flats", low: 0.6, stood: [{ art: "enemy/company_town", x: 0.3, feet: 0.84, h: 0.56, dusk: 0.62 }, { art: "enemy/devil_rider", x: 0.8, feet: RAIL + 0.03, h: 0.24, dusk: 0.45 }, { art: "stoker", x: 0.62, feet: 0.89, h: 0.3 }] },
  "a3-mid": { picture: "bg/over_the_moon/trestles", stood: [{ art: "herd", x: 0.62, feet: RAIL + 0.01, h: 0.1, dusk: 0.35 }, { art: "herd", x: 0.77, feet: RAIL + 0.01, h: 0.11, dusk: 0.3 }, { art: "herd", x: 0.92, feet: RAIL + 0.01, h: 0.1, dusk: 0.35 }, ...engineWith(0.04, 0.84, 0.28), { art: "buck", x: 0.7, feet: 0.92, h: 0.34, turned: true }] },
  "a3-late": { picture: "bg/over_the_moon/trestles", low: 0.42, stood: [{ art: "enemy/devil_rider", x: 0.78, feet: RAIL + 0.03, h: 0.29, dusk: 0.4 }, ...engineWith(0.05, 0.82, 0.32), { art: "stoker", x: 0.66, feet: 0.84, h: 0.3 }] },
  // ---- the ending (bible a3-end), a picture a line ----
  "a3-end-1": { picture: "bg/over_the_moon/trestles", stood: [{ art: "herd", x: 0.84, feet: 0.8, h: 0.24, turned: true }, { art: "herd", x: 0.66, feet: 0.9, h: 0.27, turned: true }, ...engineWith(0.03, 0.8, 0.32)] },
  "a3-end-2": { picture: "bg/low_country/line", under: MORNING, stood: engineWith(0.2, 0.74, 0.34) },
  "a3-end-3": { picture: "bg/low_country/line", under: MORNING, stood: [...engineWith(0.05, 0.62, 0.24), { art: "herd", x: 0.6, feet: 0.74, h: 0.24 }, { art: "herd", x: 0.86, feet: 0.8, h: 0.27 }, { art: "buck", x: 0.68, feet: 0.94, h: 0.34 }] },
  "a3-end-4": { picture: "panel/home_cab", under: EMBERS, stood: [{ art: "stoker", x: 0.36, feet: 0.95, h: 0.42, turned: true }, { art: ART.hero, x: 0.62, feet: 0.95, h: 0.42 }] },
  "a3-end-5": { picture: "bg/over_the_moon/trestles", stood: [{ art: "villain", x: 0.5, feet: 0.95, h: 0.62 }] },
};

/**
 * The run's last page: the train a run built, at rest in the field with its fire out, as long as it was, and a cow of the
 * herd for each carriage the damned climbed aboard with. A run's end looks back at the run.
 */
export function atRest(carriages: number): Staging {
  const n = Math.max(3, Math.min(10, carriages));
  // The whole train fits the picture: the engine and tender, a carriage 0.42 as long each, and the caboose.
  const w = 0.94 / (1 + (n + 1) * 0.43);
  const h = (w * PLACE) / aspectOf(ART.engine);
  const feet = 0.62;
  const car = 0.42 * w;
  const cars: Stood[] = Array.from({ length: n + 1 }, (_, i) => {
    const art = i === n ? ART.caboose : ART.empty;
    return { art, x: 0.03 + w + 0.43 * w * i + car / 2, feet, h: (car * PLACE) / aspectOf(art) };
  });
  const herd: Stood[] = Array.from({ length: Math.max(1, Math.ceil((n - 2) / 2)) }, (_, i) => ({ art: "herd", x: 0.88 - i * 0.2, feet: 0.8 + (i % 2) * 0.07, h: 0.2 + (i % 2) * 0.03, ...(i % 2 === 1 ? { turned: true as const } : {}) }));
  return { picture: "bg/low_country/line", under: MORNING, stood: [{ art: ART.engine, x: 0.03 + w / 2, feet, h }, ...cars, ...herd, { art: ART.hero, x: 0.16, feet: 0.93, h: 0.3 }] };
}

/** The staging of a panel's scene, or null: by the scene's key (content/seams.ts names each panel `scene/<key>`). */
export const stagingOf = (panel: string): Staging | null => STAGINGS[panel.replace(/^(scene|panel)\//, "")] ?? null;
