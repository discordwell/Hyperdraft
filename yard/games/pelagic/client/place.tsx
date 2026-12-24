// A place's picture behind a page (skin/stops/), or an Unknown's (skin/unknowns/), alive where it has parts that move and the
// page moves (skin/alive.ts), and still with motion off or on a page that is held. Where it only lies dim behind another
// page it is still, too: one that lived holds as it is, and goes on from there. What of it is a thing of its own can be
// taken out of it (homing.tsx). A place she is at is heard, too (murmur.ts).

import type { CSSProperties } from "react";
import { memo, useEffect, useRef } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { MotionLevel } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { HEARD_AT, type PlaceKind } from "../audio/murmurs.ts";
import { DRAWINGS } from "./later.tsx";
import { useMurmurs } from "./murmur.ts";
import { fewByFew, inTurn, picturesIn } from "./ready.ts";

/** The kind of place a picture is of, where it is one that is heard: `stop/shop-1` a shop, `met/a1-net` an Unknown. */
function kindOf(art: string): PlaceKind | null {
  const kind = art.startsWith("met/") ? "unknown" : /^stop\/([a-z]+)/.exec(art)?.[1] ?? "";
  return Object.hasOwn(HEARD_AT, kind) ? (kind as PlaceKind) : null;
}

/** The key of a place's still picture with her in it as she is now (flat.tsx `drawing`). */
export const withHer = (art: string, lost: number): string => (lost > 0 && /^(met|stop)\//.test(art) ? `${art}~${lost}` : art);
const nameOf = (art: string): string => art.slice(art.indexOf("/") + 1);
/** The places held ready, by all their pictures hang on. */
const ready = new Map<string, readonly HTMLImageElement[]>();
/** Holds the places (`arts`) she can go to from this page ready, alive at `level` and `w` by `h`, so that one stands whole as she comes. */
export function usePlacesReady(arts: readonly string[], w: number, h: number, level: MotionLevel, lost: number): void {
  const { it } = useLater(DRAWINGS);
  const all = [...new Set(arts)].join(" ");
  useEffect(() => {
    if (it === null || level === "off" || all === "") return;
    const keyOf = (art: string): string => `${art} ${w} ${h} ${level} ${lost}`, asked = all.split(" ");
    for (const old of ready.keys()) if (!asked.some((art) => keyOf(art) === old)) ready.delete(old);
    return inTurn(asked.filter((art) => !ready.has(keyOf(art))).map((art) => () => {
      const alive = it.stopAlive(nameOf(art), { w, h }, level, lost);
      return alive === null ? [] : fewByFew(picturesIn(alive.html), (all) => ready.set(keyOf(art), all));
    }));
  }, [all, w, h, level, lost, it]);
}

/**
 * `level`: how much it moves; `lit`: she is at it, and it does not only lie behind another page; `lost`: how much of her arms
 * is without strength (`lostNow`); `deed`: the way of an Unknown it answers, and `pace` how fast (answer.tsx).
 */
export const Place = memo(function Place(props: { readonly art: string; readonly w: number; readonly h: number; readonly level: MotionLevel; readonly lit: boolean; readonly lost: number; readonly deed?: number | undefined; readonly pace?: number }) {
  const { art, w, h, level, lit, lost, deed, pace = 1 } = props;
  const { it } = useLater(DRAWINGS);
  const name = nameOf(art), met = art.startsWith("met/");
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined, here = lit && !frozen;
  useMurmurs(here ? kindOf(art) : null);
  const lived = useRef("");
  if (here) lived.current = art;
  const all = frozen || lived.current !== art || level === "off" || it === null ? null : met ? it.unknownAlive(name, level, lost) : it.stopAlive(name, { w, h }, level, lost);
  if (all === null) return <Art artKey={withHer(art, lost)} w={w} h={h} {...(met ? { style: { objectPosition: "left center" } } : { fit: "cover" })} />;
  const k = Math.max(w / all.w, h / all.h);
  // An Unknown's story is told on the left of its picture (skin/unknowns/frame.ts).
  const lies: CSSProperties = { position: "absolute", left: 0, top: 0, width: all.w, height: all.h, transformOrigin: "0 0", transform: `translate(${met ? 0 : (w - all.w * k) / 2}px, ${(h - all.h * k) / 2}px) scale(${k})`, ...(deed === undefined ? {} : { ["--deed" as string]: pace }) };
  return (
    <>
      {!here && <style>{`[data-art="${art}"] *{animation-play-state:paused!important}`}</style>}
      <div data-art={art} data-art-status="drawn" data-deed={deed} aria-hidden="true" style={lies} dangerouslySetInnerHTML={{ __html: all.html }} />
    </>
  );
});
