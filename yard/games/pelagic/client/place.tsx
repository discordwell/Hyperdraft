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
import { DEEP } from "./later.tsx";
import { useMurmurs } from "./murmur.ts";
import { read } from "./ready.ts";

/** The kind of place a picture is of, where it is one that is heard: `stop/shop-1` a shop, `met/a1-net` an Unknown. */
function kindOf(art: string): PlaceKind | null {
  const kind = art.startsWith("met/") ? "unknown" : /^stop\/([a-z]+)/.exec(art)?.[1] ?? "";
  return Object.hasOwn(HEARD_AT, kind) ? (kind as PlaceKind) : null;
}

const nameOf = (art: string): string => art.slice(art.indexOf("/") + 1);
/** The places held ready, by all their pictures hang on. */
const ready = new Map<string, readonly HTMLImageElement[]>();
/** When the first is made: the page she is on has come by then. And how long after one the next is, so that no frame has two to make. */
const READY_AFTER = 900, BETWEEN = 250;
/** Holds the places (`arts`) she can go to from this page ready, alive at `level` and `w` by `h`, so that one stands whole as she comes. */
export function usePlacesReady(arts: readonly string[], w: number, h: number, level: MotionLevel): void {
  const { it } = useLater(DEEP);
  const all = [...new Set(arts)].join(" ");
  useEffect(() => {
    if (it === null || level === "off" || all === "") return;
    const keyOf = (art: string): string => `${art} ${w} ${h} ${level}`, left = all.split(" ");
    for (const old of ready.keys()) if (!left.some((art) => keyOf(art) === old)) ready.delete(old);
    let due: ReturnType<typeof setTimeout>;
    const next = (): void => {
      const art = left.shift();
      if (art === undefined) return;
      const alive = ready.has(keyOf(art)) ? null : it.stopAlive(nameOf(art), { w, h }, level);
      if (alive !== null) ready.set(keyOf(art), read(it.picturesIn(alive.html)));
      due = setTimeout(next, BETWEEN);
    };
    due = setTimeout(next, READY_AFTER);
    return () => clearTimeout(due);
  }, [all, w, h, level, it]);
}

/** `level`: how much it moves; `lit`: she is at it, and it does not only lie behind another page. */
export const Place = memo(function Place(props: { readonly art: string; readonly w: number; readonly h: number; readonly level: MotionLevel; readonly lit: boolean }) {
  const { art, w, h, level, lit } = props;
  const { it } = useLater(DEEP);
  const name = nameOf(art), met = art.startsWith("met/");
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined, here = lit && !frozen;
  useMurmurs(here ? kindOf(art) : null);
  const lived = useRef("");
  if (here) lived.current = art;
  const all = frozen || lived.current !== art || level === "off" || it === null ? null : met ? it.unknownAlive(name, level) : it.stopAlive(name, { w, h }, level);
  if (all === null) return <Art artKey={art} w={w} h={h} {...(met ? { style: { objectPosition: "left center" } } : { fit: "cover" })} />;
  const k = Math.max(w / all.w, h / all.h);
  // An Unknown's story is told on the left of its picture (skin/unknowns/frame.ts).
  const lies: CSSProperties = { position: "absolute", left: 0, top: 0, width: all.w, height: all.h, transformOrigin: "0 0", transform: `translate(${met ? 0 : (w - all.w * k) / 2}px, ${(h - all.h * k) / 2}px) scale(${k})` };
  return (
    <>
      {!here && <style>{`[data-art="${art}"] *{animation-play-state:paused!important}`}</style>}
      <div data-art={art} data-art-status="drawn" aria-hidden="true" style={lies} dangerouslySetInnerHTML={{ __html: all.html }} />
    </>
  );
});
