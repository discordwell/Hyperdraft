// One page laid over another: it slides over what is there, and slides off again the way it came. The page under it stays
// until the one that comes has come, however slowly this machine draws it. One that has a place in the page under it (a
// shop's sign on the map, the desk's lamp, the cot) comes up out of that place, and goes back into it.

import type { AnimationEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { paced, usePace } from "../shared/app/pace.ts";

/**
 * Where a page comes out of, and how. `room`: it is there small, in the place of its sign, and grows to the page. `light`:
 * a circle of light opens from the lamp over it. `place`: what is seen of it begins as the thing itself, which it draws
 * where it stands.
 */
export type Out = { readonly of: () => Element | null; readonly as: "room" | "light" | "place" };

/** A page by its `key`: two with one key are one page, whose content changes where it lies. */
export type Page = { readonly key: string; readonly shows: ReactNode; readonly out?: Out };

/** How long a page takes out of its place, and back into it, in ms at Normal. */
export const GROWS = { comes: 240, goes: 160 } as const;

/** The two ends of its way, the first in its place; from the right where that is nowhere to be seen. */
function wayOut(el: HTMLElement, out: Out): Keyframe[] {
  const of = out.of()?.getBoundingClientRect();
  const page = el.getBoundingClientRect();
  const [W, H] = [el.offsetWidth, el.offsetHeight];
  const k = page.width / W || 1;
  if (of === undefined || of.width === 0 || W === 0) return [{ transform: "translate(100%, 0)" }, { transform: "none" }];
  const s = { x: (of.left - page.left) / k, y: (of.top - page.top) / k, w: of.width / k, h: of.height / k };
  if (out.as === "place") return [{ clipPath: `inset(${s.y}px ${W - s.x - s.w}px ${H - s.y - s.h}px ${s.x}px)` }, { clipPath: "inset(0px 0px 0px 0px)" }];
  const at = { x: s.x + s.w / 2, y: s.y + s.h * (out.as === "light" ? 0.4 : 0.5) };
  if (out.as === "light") {
    const far = Math.hypot(Math.max(at.x, W - at.x), Math.max(at.y, H - at.y));
    return [{ clipPath: `circle(0px at ${at.x}px ${at.y}px)` }, { clipPath: `circle(${far}px at ${at.x}px ${at.y}px)` }];
  }
  const by = Math.max(s.w / W, s.h / H);
  const [dx, dy] = [(W - s.w / by) / 2, (H - s.h / by) / 2];
  return [{ transform: `translate(${at.x - W / 2}px, ${at.y - H / 2}px) scale(${by})`, clipPath: `inset(${dy}px ${dx}px)` }, { transform: "none", clipPath: "inset(0px 0px)" }];
}

/**
 * `page` over what lies behind, or nothing; `leaves`: when it goes for good it slides off, or into its place, and is not
 * simply gone. `moves` is told while one is on its way out of its place or back, and that it is there.
 */
export function Laid(props: { readonly page: Page | null; readonly leaves?: boolean; readonly moves?: (how: "comes" | "leaves" | null) => void }) {
  const { page, leaves = true } = props;
  const pace = usePace();
  const [now, setNow] = useState<{ readonly page: Page | null; readonly under: Page | null }>({ page, under: null });
  const seen = now.page?.key === page?.key ? now : { page, under: pace === 0 || (page === null && !leaves) ? null : now.page };
  if (seen !== now) setNow(seen);
  const { under } = seen;
  const moved = (e: AnimationEvent) => {
    if (e.target === e.currentTarget) setNow((n) => ({ ...n, under: null }));
  };
  const grown = useRef<HTMLDivElement>(null);
  const way = useRef<Animation | null>(null);
  const comes = page?.out === undefined ? null : page.key;
  const goes = page === null && under?.out !== undefined ? under.key : null;
  const tell = useRef(props.moves);
  tell.current = props.moves;
  useLayoutEffect(() => {
    const el = grown.current;
    const out = (page ?? under)?.out;
    if (el === null || out === undefined || pace === 0) {
      way.current = null;
      tell.current?.(null);
      return;
    }
    const there = way.current;
    if (goes !== null && there !== null) {
      // He turns back before it has come: from where it is.
      there.updatePlaybackRate(-GROWS.comes / GROWS.goes);
      there.play();
    } else {
      way.current = el.animate(wayOut(el, out), { duration: paced(goes === null ? GROWS.comes : GROWS.goes), direction: goes === null ? "normal" : "reverse", easing: "cubic-bezier(0.16, 0.8, 0.3, 1)", fill: "both" });
    }
    tell.current?.(goes === null ? "comes" : "leaves");
    const mine = way.current!;
    mine.onfinish = () => {
      // Another page has set out since.
      if (way.current !== mine) return;
      if (goes === null) mine.cancel();
      // What it came over, or what has gone back into its place.
      setNow((n) => ({ ...n, under: null }));
      way.current = null;
      tell.current?.(null);
    };
  }, [comes, goes]);
  return (
    <>
      {under !== null && (
        <div key={under.key} ref={goes === null ? undefined : grown} className="laid" data-laid={page !== null ? "under" : goes === null ? "leaves" : "shrinks"} aria-hidden="true" inert onAnimationEnd={page === null && goes === null ? moved : undefined}>
          {under.shows}
        </div>
      )}
      {page !== null && (
        <div key={page.key} ref={comes === null ? undefined : grown} className="laid" data-laid={comes === null ? "comes" : "grows"} onAnimationEnd={moved}>
          {page.shows}
        </div>
      )}
    </>
  );
}
