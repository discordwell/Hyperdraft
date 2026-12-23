// A place's picture behind a page (skin/stops/), or an Unknown's (skin/unknowns/), alive where it has parts that move and the
// page moves (skin/alive.ts), and still with motion off or on a page that is held. Where it only lies dim behind another
// page it is still, too: one that lived holds as it is, and goes on from there. What of it is a thing of its own can be
// taken out of it (homing.tsx). A place she is at is heard, too (murmur.ts).

import type { CSSProperties } from "react";
import { memo, useRef } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { MotionLevel } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { HEARD_AT, type PlaceKind } from "../audio/murmurs.ts";
import { DEEP } from "./later.tsx";
import { useMurmurs } from "./murmur.ts";

/** The kind of place a picture is of, where it is one that is heard: `stop/shop-1` a shop, `met/a1-net` an Unknown. */
function kindOf(art: string): PlaceKind | null {
  const kind = art.startsWith("met/") ? "unknown" : /^stop\/([a-z]+)/.exec(art)?.[1] ?? "";
  return Object.hasOwn(HEARD_AT, kind) ? (kind as PlaceKind) : null;
}

/** `level`: how much it moves; `lit`: she is at it, and it does not only lie behind another page. */
export const Place = memo(function Place(props: { readonly art: string; readonly w: number; readonly h: number; readonly level: MotionLevel; readonly lit: boolean }) {
  const { art, w, h, level, lit } = props;
  const { it } = useLater(DEEP);
  const name = art.slice(art.indexOf("/") + 1), met = art.startsWith("met/");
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
