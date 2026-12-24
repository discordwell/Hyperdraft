// SCP-1471 in his camera's picture before he meets it (as asked, 2026-12-24): in a run whose Act 2 ends on it, on some of the
// pages between that act's fights, it stands far back in the picture behind the page. It is simply there: no word, sound or
// number says so, nothing on the page answers it, it does not move, and he does not see it.

import { useLayoutEffect, useRef, useState } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { gameAt } from "./acts.ts";
import { look } from "./art.tsx";
import { lastCaseOf } from "./behind.ts";
import { AWAY, SCP_1471, SKULL } from "./from-far.ts";
import type { BeastObs } from "./shape.tsx";
import { chance } from "./skin/lives.ts";
import { stills } from "./skin/site.tsx";

/** The fight an act ends on where the act has it for its boss. */
const ITS_FIGHT = "beast_a2_boss_1471";
/** The stops with no page it can stand behind: every other pays cards for a fight, or is the lockers. */
const NONE: ReadonlySet<string> = new Set(["rest", "shop", LAST_STOP]);
/** The first row it may be seen at, counted from 0: from there on once in two rows. */
const FROM = 1;

/** One time it is seen: `n` counts the pairs of rows from the first, 0 up; `by` picks its place there. */
export type Sighting = { readonly n: number; readonly by: number };

/** Whether it stands in the picture behind this page, or null. Read off the map alone, so UNDO and a save opened again show the same. */
export function sightingOf(o: BeastObs | null): Sighting | null {
  const map = o?.run.map;
  if (o === null || map === undefined || o.screen.view !== "reward" || lastCaseOf(gameAt(o), o)?.id !== ITS_FIGHT) return null;
  const here = map.stops.find((s) => s.id === map.at);
  if (here?.row === undefined || here.row < FROM || NONE.has(here.kind) || (here.kind !== "stores" && o.screen.choice.choice !== "card")) return null;
  const seed = [...map.paths.flat().join()].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7);
  const at = here.row - FROM, n = Math.floor(at / 2);
  // At the first stop of the two by chance, and always where none after it has such a page; else at the second.
  const first = (s: typeof here): boolean => !NONE.has(s.kind) && (chance(seed, n) < 0.5 || map.paths.every(([from, to]) => from !== s.id || NONE.has(map.stops.find((x) => x.id === to)!.kind)));
  const before = at % 2 === 0 ? undefined : map.stops.find((s) => s.been === "taken" && s.row === here.row! - 1);
  return (at % 2 === 0 ? first(here) : before === undefined || !first(before)) ? { n, by: chance(seed, n, 1) } : null;
}

/** How much larger it is each time than the time before: no more than is missed. The last is as far off as its fight begins. */
const NEARER = 1.06, TIMES = 5;
const sizeAt = (n: number): number => NEARER ** (Math.min(n, TIMES - 1) - (TIMES - 1));

/** Where the picture's far end is: how far down it stands there, how tall it is the last time, and how it is drawn so far off (CSS filter). */
export type FarEnd = { readonly foot: number; readonly tall: number; readonly dim: string };
/** In a room just won, by where he stands in it, as in its fight (from-far.ts). */
export const farEndOf = (him: { readonly feet: { readonly y: number }; readonly height: number }): FarEnd => ({ foot: him.feet.y - AWAY.up * him.height, tall: AWAY.tall * him.height, dim: "brightness(0.6) saturate(0.8)" });

/** Air left on every side of it, and beside it where it stands free, in its own heights; and the step its places are tried at. */
const AIR = 0.06, FREE = 0.4, STEP = 4;

/**
 * Where its feet are, in the picture's px: at one of the places along the far end where nothing in `taken` is, over it or
 * behind it, or null with no such place. One free all round goes before a gap that it just fits (as asked, 2026-12-24).
 */
export function standsAt(s: Sighting, end: FarEnd, w: number, taken: readonly Rect[]): { readonly x: number; readonly foot: number; readonly tall: number } | null {
  const tall = end.tall * sizeAt(s.n), air = AIR * tall, left = SKULL.left * tall + air, right = SKULL.right * tall + air;
  const near = taken.filter((r) => r.y < end.foot + air && r.y + r.h > end.foot - tall - air);
  const fits = (x: number, more: number): boolean => near.every((r) => x + right + more <= r.x || x - left - more >= r.x + r.w);
  const all = Array.from({ length: Math.max(0, Math.floor((w - right - left) / STEP)) }, (_, i) => Math.ceil(left) + i * STEP).filter((x) => fits(x, 0));
  const roomy = all.filter((x) => fits(x, FREE * tall)), free = roomy.length > 0 ? roomy : all;
  const x = free[Math.floor(s.by * free.length)];
  return x === undefined ? null : { x, foot: end.foot, tall };
}

/** Its picture there. `comes`: it comes up with the page's shade. `taken`: what stands on the page now, in the picture's px. */
export function InPicture(props: { readonly seen: Sighting; readonly end: FarEnd; readonly w: number; readonly stop: string; readonly taken: (picture: Element) => readonly Rect[]; readonly comes: string | undefined }) {
  const { seen, end, w } = props, still = useStill(stills, look.figureArt(SCP_1471));
  const picture = useRef<HTMLDivElement>(null), late = useRef(still === "waiting"), [at, stand] = useState<ReturnType<typeof standsAt>>(null);
  // Once for a page: it does not move for a card taken from it.
  useLayoutEffect(() => stand(standsAt(seen, end, w, props.taken(picture.current!))), [props.stop, w, end.foot, end.tall]);
  return (
    <div ref={picture} data-far-end={at === null ? "none" : Math.round(at.x)} style={{ position: "absolute", left: 0, top: 0, width: w, height: 0 }}>
      {at !== null && typeof still !== "string" && (
        <div data-far={seen.n} style={{ position: "absolute", left: at.x - at.tall / 2, top: at.foot - at.tall, width: at.tall, height: at.tall, animation: late.current ? "yard-comes 5s ease-in" : props.comes }}>
          <div style={{ position: "absolute", left: "24%", width: "52%", top: "94%", height: "10%", background: "radial-gradient(closest-side, rgb(0 0 0 / 0.6), transparent)" }} />
          <img src={still.url} alt="" draggable={false} style={{ position: "relative", display: "block", width: "100%", height: "100%", filter: end.dim }} />
        </div>
      )}
    </div>
  );
}
