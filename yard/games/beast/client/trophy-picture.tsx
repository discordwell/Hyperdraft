// A trophy as the thing it is (skin/trophies.ts), where a page shows it large: in a locker, on a tray. Until the picture is
// there its place holds its sign, the small drawing his shelf has, as a card's holds the card's (pictured.tsx); where the
// page draws no 3D that drawing stands for it. One that lives (trophy-lives.ts) moves there now and then, and does its own
// thing where it is pointed at, and as he takes it.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { cagedHow, flatStance } from "./caged-how.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { idleMoment } from "./skin/queue.ts";
import { trophyPhotos } from "./skin/photo-files.ts";
import { livesOn, trophies } from "./skin/site.tsx";
import type { Living } from "./skin/trophies.ts";
import type { Paint } from "./trophy-lives.ts";
import { lifeOf, useLife } from "./trophy-lives.ts";
import { Poses, posed } from "./trophy-poses.tsx";

/** How large the sign of one that waits is, of its place: as a waiting card's is (pictured.tsx `under`). */
const SIGN = 0.72;
/** How much larger than its picture the canvas is that one moves on, for what leaves the picture as it works. */
const AROUND = 1.6;

/** The longest it waits for an idle moment to be built in, in ms. */
const SOON = 1500;

/** Regression (seen on the page, 2026-12-24): a trophy that waited was an empty black window beside cards that wore their signs. */
export function TrophyPicture(props: { readonly relic: string; readonly side: number; /** How often it has worked, for one that lives. */ readonly works?: number }) {
  return trophyPhotos(props.relic) === null ? <Built {...props} /> : lifeOf(props.relic) === null ? <Photographed relic={props.relic} side={props.side} /> : <PhotographLives {...props} works={props.works ?? 0} />;
}

/** One that is photographed (2026-12-29): its picture, and its small drawing until that is here. */
const Photographed = ({ relic, side }: { readonly relic: string; readonly side: number }) => <Art artKey={`relic/${relic}`} w={side} h={side} fit="contain" style={{ display: "block", width: side, height: side, objectFit: "contain" }} />;

/** One that lives, photographed: it sways a little by itself now and then, and its other photograph is seen while its rule works (trophy-lives.ts). */
function PhotographLives(props: { readonly relic: string; readonly side: number; readonly works: number }) {
  const { relic, side } = props, [met, meet] = useState(0), place = useRef<HTMLSpanElement>(null), paint = useRef<Paint | null>(null), caged = useRef(false);
  const shows = (rest: number, work: number, stance = ""): void => {
    if (place.current !== null) posed(place.current, relic, rest, work, stance);
  };
  paint.current = (rest, work) => (caged.current ? undefined : shows(rest, work));
  const lives = useLife(relic, paint, props.works + met, true);
  useLayoutEffect(() => {
    const at = place.current;
    if (at === null || !lives) return;
    shutIn.set(at, (t) => {
      const { stance, work } = cagedHow(relic, t);
      caged.current = true;
      shows(0, work, flatStance(stance));
      return true;
    });
    return () => void shutIn.delete(at);
  }, [relic, lives]);
  return (
    <span ref={place} data-lives={relic} onPointerEnter={(e) => e.pointerType === "mouse" && meet((n) => n + 1)} style={{ position: "relative", display: "block", width: side, height: side }}>
      <Poses relic={relic} side={side} />
    </span>
  );
}

function Built(props: { readonly relic: string; readonly side: number; readonly works?: number }) {
  const { relic, side } = props;
  const still = useStill(trophies, relic);
  const box = { display: "block", width: side, height: side, objectFit: "contain" } as const;
  const sign = Math.round(side * SIGN);
  if (still === "none") return <Art artKey={`relic/${relic}`} w={side} h={side} fit="contain" style={box} />;
  if (still === "waiting") return <span data-waits={relic} style={{ ...box, display: "grid", placeItems: "center" }}><Art artKey={`relic/${relic}`} w={sign} h={sign} fit="contain" /></span>;
  const picture = <img alt="" draggable={false} data-art={`relic/${relic}`} data-art-status="real" src={still.url} style={box} />;
  return lifeOf(relic) === null ? picture : <Lives relic={relic} side={side} works={props.works ?? 0}>{picture}</Lives>;
}

/** What draws one that lives as it is so many ms after bars began to shut round it, by its place on the page; whether it did. */
const shutIn = new WeakMap<Element, (t: number) => boolean>();
/** Draws whoever lives in `place` as it is `t` ms after its lock went red (caged-how.ts); false where nobody does, or the page draws no 3D. */
export const cagedAt = (place: Element, t: number): boolean => { const its = place.querySelector("[data-lives]"); return its !== null && shutIn.get(its)?.(t) === true; };

/** Its picture, and over that, only while it moves, the thing itself on a canvas. */
function Lives(props: { readonly relic: string; readonly side: number; readonly works: number; readonly children: ReactNode }) {
  const { relic, side } = props;
  const [met, meet] = useState(0);
  const place = useRef<HTMLSpanElement>(null), caged = useRef(false);
  const canvas = useRef<HTMLCanvasElement>(null), picture = useRef<HTMLSpanElement>(null), living = useRef<Living | null>(null), paint = useRef<Paint | null>(null);
  paint.current = (rest, work) => {
    const on = canvas.current, under = picture.current;
    // Behind bars it does what that has it do, and nothing by itself.
    if (on === null || under === null || caged.current) return;
    const moving = rest > 0 || work > 0;
    if (moving) living.current ??= livesOn(relic, on, AROUND);
    const drawn = moving && living.current?.at(rest, work) === true;
    on.style.visibility = drawn ? "" : "hidden";
    under.style.visibility = drawn ? "hidden" : "";
  };
  const lives = useLife(relic, paint, props.works + met, true);
  useLayoutEffect(() => {
    let here = lives;
    // It is built, and drawn once, in an idle moment, and not on the frame it first moves in.
    if (lives) void idleMoment(SOON).then(() => {
      if (here && canvas.current !== null) (living.current ??= livesOn(relic, canvas.current, AROUND))?.at(0, 0);
    });
    return () => {
      here = false;
      living.current?.over();
      living.current = null;
    };
  }, [relic, lives]);
  useLayoutEffect(() => {
    const at = place.current;
    if (at === null || !lives) return;
    shutIn.set(at, (t) => {
      const on = canvas.current, under = picture.current, { stance, work } = cagedHow(relic, t);
      if (on === null || under === null) return false;
      caged.current = true;
      living.current ??= livesOn(relic, on, AROUND);
      const drawn = living.current?.at(0, work, stance) === true;
      on.style.visibility = drawn ? "" : "hidden";
      under.style.visibility = drawn ? "hidden" : "";
      return drawn;
    });
    return () => void shutIn.delete(at);
  }, [relic, lives]);
  const px = Math.min(1024, Math.round(side * AROUND * Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1))), out = (side * (AROUND - 1)) / 2;
  return (
    <span ref={place} data-lives={relic} onPointerEnter={(e) => e.pointerType === "mouse" && meet((n) => n + 1)} style={{ position: "relative", display: "block", width: side, height: side }}>
      <span ref={picture} style={{ display: "block" }}>{props.children}</span>
      <canvas ref={canvas} width={px} height={px} aria-hidden="true" style={{ position: "absolute", left: -out, top: -out, width: side * AROUND, height: side * AROUND, maxWidth: "none", visibility: "hidden", pointerEvents: "none" }} />
    </span>
  );
}
