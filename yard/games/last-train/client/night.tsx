// The title and the new-run page as the page itself paints them: the land, the moon, the Devil and her train, each in
// the place the stage draws it in (front.ts, rail/lies.ts). It is what stands before the script has come, in small
// copies of the paintings, and where nothing draws a stage.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useParts } from "../../../packages/shell/src/app/context.tsx";
import { awaited, quiet } from "../../../packages/shell/src/art/coming.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TITLE_PLACE, art } from "./art.tsx";
import type { Night, newRunLayout, titleLayout } from "./front.ts";
import { FROM, SKY, airAt, farAt, nearAt } from "./rail/lies.ts";
import { SHADOW } from "./rail/shadow.ts";
import { mayLeave } from "./rail/stands.ts";

/** Whether the stage draws the page's place and its train, going by (scene.tsx): where the page has one. */
export function useStaged(): boolean {
  return useParts().Stage !== null;
}

/** Whether the stage has once stood with all its paintings since the page was opened: from then on the two pages are the stage's from their first frame. */
let stood = false;
/** How long the page's own painting takes to go off the stage's, ms. */
const GOES_MS = 260;
/** What the stage waits for: its canvas, until which the page draws the scene under it (stage/fallback.tsx `StageUnder`; a stage with no canvas has none), and every picture asked for. */
const stageWaits = (): readonly string[] => (document.querySelector('[data-region="stage"]') === null || document.querySelector('[data-stage="under"]') !== null ? ["the stage"] : awaited());

/** Whether the stage found nothing to draw on: a browser with no WebGL has the act's place and the figures as pictures instead (stage/fallback.tsx). */
const undrawn = (): boolean => document.querySelector('[data-stage="fallback"]') !== null;

/**
 * The page's own painting: all there is where no stage draws it, and else over the stage until that stands with its own
 * pictures, then faded off it; and her train, the same one under it, pulls out (rail/stands.ts).
 * Regression (2026-12-23, filmed on a slow line): the painted title that stands before the script gave way to flat bands
 * and boxes, for as long as the stage's pictures took to come.
 * Regression (a look without WebGL, 2026-12-23): it faded there too, off the stage's stand-in, which has neither the land
 * nor the moon nor where he rides. There it stays.
 */
export function PaintedPlace(props: { readonly children: ReactNode }) {
  const staged = useStaged();
  const [over, setOver] = useState<"stands" | "goes" | "gone">(stood ? "gone" : "stands");
  useEffect(() => {
    if (over === "gone") mayLeave();
    if (!staged || over !== "stands") return;
    let here = true;
    void quiet(stageWaits).then(() => {
      if (undrawn()) return;
      stood = true;
      if (here) setOver("goes");
      else mayLeave();
    });
    return () => {
      here = false;
    };
  }, [staged, over]);
  if (!staged) return <>{props.children}</>;
  if (over === "gone") return null;
  return (
    <div data-poster={over} aria-hidden="true" onTransitionEnd={() => setOver("gone")} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity: over === "goes" ? 0 : 1, transition: `opacity ${GOES_MS}ms` }}>
      {props.children}
    </div>
  );
}

/** A picture in its place. */
function Pic(props: { readonly of: string; readonly at: Rect }) {
  const { x, y, w, h } = props.at;
  return art.picture(props.of) === null ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <Art artKey={props.of} w={w} h={h} fit="fill" />
    </div>
  );
}

/** How tall each strip of the land is in its picture, and how wide the picture. Their paint begins 2 px in (rail/land-cuts.ts). */
const STRIP = { far: { w: 2516, h: 72 }, near: { w: 3909, h: 148 }, floor: { w: 3686, h: 575 }, track: { w: 2887, h: 36 } } as const;
const IN = 2;

/** The Devil as a shadow (rail/shadow.ts): his paint gone to plum, and thinned out from his saddle down. */
function Shadow(props: { readonly at: Rect }) {
  const [r, g, b, light] = SHADOW.ink;
  const row = (ink: number) => `${light * 0.2126} ${light * 0.7152} ${light * 0.0722} 0 ${ink}`;
  const fade = `linear-gradient(black ${SHADOW.from * 100}%, transparent ${SHADOW.to * 100}%)`;
  const { x, y, w, h } = props.at;
  return (
    <>
      <svg width={0} height={0} aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="lt-shadow" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${row(r)} ${row(g)} ${row(b)} 0 0 0 1 0`} />
        </filter>
      </svg>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: "url(#lt-shadow)", WebkitMaskImage: fade, maskImage: fade }}>
        <Art artKey="char/devil/idle" w={w} h={h} fit="fill" />
      </div>
    </>
  );
}

type Pictures = ReturnType<typeof titleLayout>["pictures"];

/** The night, with her train on it. `devil`: he rides after it himself, on the new-run page. */
export function Painted(props: { readonly W: number; readonly H: number; readonly l: { readonly rail: number; readonly land: number; readonly night: Night; readonly pictures: Pictures; readonly devil?: ReturnType<typeof newRunLayout>["devil"] } }) {
  const { W, H, l } = props;
  const { rail, land, night, pictures } = l;
  // A build whose land is not all there (rail/land.ts `landFiles`) stands on the act's painted place.
  if (art.picture("land/1-near") === null)
    return (
      <div style={{ position: "absolute", inset: 0 }}>
        <Art artKey={TITLE_PLACE} w={W} h={H} fit="cover" style={{ objectPosition: "50% 0%" }} />
      </div>
    );
  const middle = W / 2;
  const air = airAt(rail, land);
  const strip = (of: keyof typeof STRIP, k: number, y: number, h: number, x = middle - FROM * k): ReactNode => <Pic of={`land/1-${of}`} at={{ x: x - IN * k, y, w: STRIP[of].w * k, h }} />;
  const [far, near] = [farAt(land), nearAt(land)];
  return (
    <>
      <Pic of="land/1-sky" at={{ x: middle - (FROM + IN) * air, y: rail - SKY.h * air, w: SKY.w * air, h: SKY.h * air }} />
      <Pic of="page/moon" at={{ x: night.moon.x - night.moon.r, y: night.moon.y - night.moon.r, w: 2 * night.moon.r, h: 2 * night.moon.r }} />
      {night.rider !== null && <Shadow at={night.rider} />}
      {strip("far", far, rail - STRIP.far.h * far, STRIP.far.h * far)}
      {strip("near", near, rail - STRIP.near.h * near, STRIP.near.h * near)}
      {strip("floor", land, rail, H - rail)}
      {strip("track", land, rail, STRIP.track.h * land, 0)}
      <Pic of="char/player/idle" at={pictures.daisy} />
      <Pic of="char/engine/idle" at={pictures.engine} />
      <Pic of="page/menu_car" at={pictures.car} />
      <Pic of="char/car_caboose/idle" at={pictures.caboose} />
      {l.devil !== undefined && <Pic of="char/devil/idle" at={l.devil} />}
    </>
  );
}
