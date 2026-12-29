// The files the land is drawn from, and how each is cut (art/land.py, art/lands.py). Nothing here draws, so the page can ask what
// to fetch ahead (../arrive.ts) without the drawing's own script (land.ts).

import type { LandId } from "../lands.ts";
import { HOME } from "../lands.ts";
import { CUTS } from "./land-cuts.ts";
import LANDS from "./lands.json" with { type: "json" };

const urls = import.meta.glob<string>("../../../../../art-runs/yard-last-train/final/night-line/land/*.webp", { eager: true, query: "?url", import: "default" });
export type Act = 1 | 2 | 3;
export type Points = readonly (readonly [number, number, number])[];
export type Cuts = {
  torches: Points;
  stacks: Points;
  fires: readonly (readonly [number, number])[];
  strips: Readonly<Record<string, readonly (readonly [number, number])[]>>;
  frames: Readonly<Record<string, readonly [number, number, number, number]>>;
};
export const table: Record<Act, Cuts> = CUTS;
export type Strips = Cuts["strips"];
/**
 * A stretch past the first of its act, or a boss's own land (art/lands.py cuts them and writes lands.json): its sky, its far and
 * near country, its ground and what lies about on that. The track, the poles, the smoke and what stands by the line are its act's.
 */
export type Own = {
  readonly act: Act;
  readonly strips: Strips;
  readonly frames: Cuts["frames"];
  /** Whose track it has: plain on the ground, or the third act's timber trestle over its gap. */
  readonly track: Act;
  /** Moons that stand still in its sky: from the page's middle, over the rail, and how large, px of the sky's picture. */
  readonly moons?: Points;
  /** Fires on its near country, by that strip's px: along, over the rail, and how large. */
  readonly flames?: Points;
  /** Something as tall as the sky goes by in its haze now and then. */
  readonly giant?: boolean;
  /** Its act's mist lies before the far country. */
  readonly mist?: boolean;
  /** Snow falls. */
  readonly snow?: boolean;
  /** Its near country reaches the top of the window, however high that is: a roof stands on it. */
  readonly tall?: boolean;
  /** No poles and no signs stand by the line. */
  readonly bare?: boolean;
};
export const own = LANDS as unknown as Partial<Record<LandId, Own>>;
/** The act whose night a land lies in. */
export const actOf = (land: LandId): Act => own[land]?.act ?? (Number(Object.entries(HOME).find(([, id]) => id === land)?.[0] ?? 1) as Act);

/**
 * A land's pictures by the name each is cut under, or null where the build has not every picture of
 * it. Regression (2026-12-22): a checkout that leaves the art out builds with none, and its page asked for a picture named
 * "undefined"; there its painted place stands alone, as it does while the land is on its way.
 */
export function landFiles(land: LandId, from: Readonly<Record<string, string>> = urls): Readonly<Record<string, string>> | null {
  const mine = own[land], act = actOf(land), base = table[act].strips;
  const names: Readonly<Record<string, string>> = mine === undefined
    ? Object.fromEntries([...Object.keys(base), "sheet"].map((key) => [key, `${act}-${key}`]))
    : {
        ...Object.fromEntries([...Object.keys(mine.strips), "things"].map((key) => [key, `${land}-${key}`])),
        track: `${mine.track}-track`,
        ...Object.fromEntries(["side-track", "line", "sheet", ...(mine.mist === true ? ["mist"] : [])].map((key) => [key, `${act}-${key}`])),
        ...(mine.track === 3 ? { gorge: "3-gorge", rim: "3-rim" } : {}),
      };
  const out: Record<string, string> = {};
  for (const [key, name] of Object.entries(names)) {
    const url = Object.entries(from).find(([path]) => path.endsWith(`/land/${name}.webp`))?.[1];
    if (url === undefined) return null;
    out[key] = url;
  }
  return out;
}
/** The picture of what a fight has in its name. */
export const namedUrl = (name: string): string | undefined => Object.entries(urls).find(([path]) => path.endsWith(`/land/place-${name}.webp`))?.[1];
/** Every file a land is drawn from, for what is fetched ahead (next.ts). */
export const landUrls = (land: LandId): readonly string[] => Object.values(landFiles(land) ?? {});
