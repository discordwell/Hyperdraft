// A trophy that lives, in the bar (2026-12-25; trophy-lives.ts): its small drawing (art.tsx `TROPHY_DRAWN`), which moves a little by
// itself now and then, and as its rule works does its own thing, larger for as long as that takes.

import { useRef } from "react";
import { trophyDrawn } from "./art.tsx";
import { GLASS } from "./keys.ts";
import { trip } from "./skin/foe-pose.ts";
import { trophyPhotos } from "./skin/photo-files.ts";
import type { Paint } from "./trophy-lives.ts";
import { useLife } from "./trophy-lives.ts";
import { Poses, posed } from "./trophy-poses.tsx";

/** How much larger it is while it works. */
const LARGER = 0.7;

export function TrophySign(props: { readonly relic: string; readonly size: number; readonly works: number }) {
  const { relic, size } = props, box = { w: size, h: size };
  const el = useRef<HTMLSpanElement>(null), paint = useRef<Paint | null>(null);
  const photographed = trophyPhotos(relic) !== null;
  paint.current = (rest, work) => {
    const on = el.current, held = on?.parentElement;
    if (on === null || held == null) return;
    if (photographed) posed(on, relic, rest, work);
    else on.innerHTML = trophyDrawn(relic, box, rest, work);
    held.style.transform = work === 0 ? "" : `scale(${(1 + LARGER * trip(work, 0, 0.12, 0.82, 1)).toFixed(3)})`;
    held.style.zIndex = work === 0 ? "" : "1";
    held.style.background = work === 0 ? "" : GLASS;
  };
  useLife(relic, paint, props.works);
  if (photographed) return <span ref={el} aria-hidden="true" style={{ position: "relative", display: "block", width: size, height: size }}><Poses relic={relic} side={size} /></span>;
  return <span ref={el} data-art={`relic/${relic}`} data-art-status="drawn" aria-hidden="true" style={{ display: "block", width: size, height: size }} dangerouslySetInnerHTML={{ __html: trophyDrawn(relic, box) }} />;
}
