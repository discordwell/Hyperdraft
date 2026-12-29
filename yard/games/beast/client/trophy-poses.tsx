// The two photographs of a trophy that lives (2026-12-29; trophy-lives.ts), one over the other: as it stands, and as it is while its rule works.
// By itself it sways now and then on its foot; the eyes of SCP-131 shut for a moment, and the cat beckons. In the bar they are small, and large in a locker.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { leap, swell, trip } from "./skin/foe-pose.ts";
import { trophyPhotos } from "./skin/photo-files.ts";

/** From when to when of its work, or of what it does by itself, it is seen in the other. */
const WORKS = [0.1, 0.84] as const;
/** Who is seen in the other by himself too: both eyes of SCP-131 shut and open, and the cat's paw down twice. The rest sway. */
const BY_ITSELF: Readonly<Record<string, readonly (readonly [from: number, to: number])[] | undefined>> = { clipboard: [[0.4, 0.55]], donation_box: [[0.16, 0.36], [0.56, 0.76]] };

/** Has both of them in `place` stand as they are at these two numbers, as `stance` has them turned and moved beside that. */
export function posed(place: HTMLElement, relic: string, rest: number, work: number, stance = ""): void {
  const [still, works] = place.querySelectorAll<HTMLElement>("[data-pose]"), at = BY_ITSELF[relic.replace(/^beast_/, "")];
  if (still === undefined) return;
  const other = works !== undefined && ((work > WORKS[0] && work < WORKS[1]) || (at ?? []).some(([from, to]) => rest > from && rest < to));
  const sways = rest > 0 && at === undefined ? 3.4 * Math.sin(rest * Math.PI * 4) * Math.sin(rest * Math.PI) : 0, hops = work > 0 && stance === "" ? leap(work, 0, 0.3, 0.09) : 0, wide = 1 + 0.08 * swell(work, 0, WORKS[0], 0.3);
  const moved = `${stance} translateY(${(-100 * hops).toFixed(2)}%) rotate(${sways.toFixed(2)}deg) scale(${wide.toFixed(3)}, ${(2 - wide + 0.06 * trip(work, 0.1, 0.3, 0.7, 0.9)).toFixed(3)})`;
  still.style.visibility = other ? "hidden" : "";
  if (works !== undefined) works.style.visibility = other ? "" : "hidden";
  for (const it of [still, works]) if (it !== undefined) it.style.transform = rest === 0 && work === 0 && stance === "" ? "" : moved;
}

/** Both of them, `side` px large; the other one is asked for with the first, so it is there when it is wanted. */
export function Poses({ relic, side }: { readonly relic: string; readonly side: number }) {
  const works = trophyPhotos(relic)?.works ?? null, box = { width: side, height: side, objectFit: "contain", transformOrigin: "50% 100%" } as const;
  return (
    <>
      <span data-pose="" style={{ ...box, display: "block" }}><Art artKey={`relic/${relic}`} w={side} h={side} fit="contain" style={{ display: "block", width: side, height: side, objectFit: "contain" }} /></span>
      {works === null ? null : <img data-pose="" alt="" aria-hidden="true" draggable={false} src={works} style={{ ...box, position: "absolute", left: 0, top: 0, visibility: "hidden" }} />}
    </>
  );
}
