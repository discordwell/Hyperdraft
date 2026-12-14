// The stage's contract (game.ts `Theatre`), read on what `pnpm gfx:input` records of the stage the served game draws
// (gfx/input/stage-contract.spec.ts): a replay draws the same twice; no figure moves without a beat; the 2D stage draws
// where a game's own stage may not (no WebGL2, `?nowebgl`). Pure, with no DOM, so Node and its tests read it.

import type { Rect, StageCueRecord } from "../src/page.ts";

/** One frame of a replay played on a held clock: every figure as the stage drew it, and how many cues had landed. */
export type StageFrame = {
  readonly figures: readonly { readonly id: string; readonly pose: string; readonly x: number; readonly y: number; readonly alpha: number; readonly box: Rect | null }[];
  /** Cues delivered by this frame (the hooks' `cues()` length). */
  readonly cues: number;
  /** The page still playing (`!idle()`). */
  readonly busy: boolean;
};

/** One replay recorded twice from the same save, on one stage. */
export type StageTrack = {
  /** Which stage drew it: the game's own (`theatre`) or the 2D stage. */
  readonly drawn: "theatre" | "2d";
  /** The URL's query it was drawn with. */
  readonly query: string;
  /** The frame's save it started from (its id), and the action pressed. */
  readonly from: string;
  readonly key: string;
  readonly stepMs: number;
  readonly first: readonly StageFrame[];
  readonly second: readonly StageFrame[];
  /** The cues the first replay delivered, in order (`StageFrame.cues` counts into this list). */
  readonly cues: readonly StageCueRecord[];
};

/** What drew where a game's own stage may not. */
export type StageFallbackRead = {
  /** The page opened as it was told: `nowebgl` (`?nowebgl`) or `nowebgl2` (no WebGL2 in the window). */
  readonly how: "nowebgl" | "nowebgl2";
  /** The scene's figures, by the page's plates and the stage's own marks, and those the stage drew. */
  readonly scene: readonly string[];
  readonly drawn: readonly string[];
  /** A 3D canvas on the page (`canvas[data-cinema]`), which must not be there. */
  readonly theatre: boolean;
};

export type StageFault = { readonly code: "screen.stage-replay-differs" | "screen.stage-unbeaten-move" | "screen.stage-moves-at-rest" | "screen.stage-no-fallback" | "screen.stage-no-replay"; readonly at: string; readonly text: string };

/** A box or point moved by more than this many px between two frames is a move. */
const MOVE_PX = 0.75;
/**
 * How long a figure may go on moving after the last cue that named it: a blow's recovery, a fall's going and a walk to
 * a new place all end inside it (director.ts SETTLE_MS is 700; the longest going is under two seconds).
 */
export const MOVE_TAIL_MS = 3000;
/** Frames read after the page reports rest, in which nothing may move. */
export const REST_FRAMES = 25;

const r1 = (n: number): number => Math.round(n * 2) / 2;

/** A figure's drawn place as one comparable string. */
const placeOf = (f: StageFrame["figures"][number]): string => `${r1(f.x)},${r1(f.y)},${f.alpha.toFixed(2)},${f.pose},${f.box === null ? "-" : `${r1(f.box.x)},${r1(f.box.y)},${r1(f.box.w)},${r1(f.box.h)}`}`;

function moved(a: StageFrame["figures"][number], b: StageFrame["figures"][number]): boolean {
  const far = (p: number, q: number): boolean => Math.abs(p - q) > MOVE_PX;
  if (far(a.x, b.x) || far(a.y, b.y)) return true;
  if ((a.box === null) !== (b.box === null)) return false;
  return a.box !== null && b.box !== null && (far(a.box.x, b.box.x) || far(a.box.y, b.box.y));
}

/** The figures a beat names: its own, the ones a blow is at; `relays` for a beat after which the scene may stand anew. */
function named(b: StageCueRecord["beats"][number]): { readonly ids: readonly string[]; readonly relays: boolean } {
  const ids = [...(typeof b.who === "string" ? [b.who] : []), ...(b.at ?? [])];
  return { ids, relays: b.beat === "arrive" || b.beat === "defeat" || b.beat === "cut" };
}

/** The first frame where the two replays drew a figure differently, or null when they drew the same. */
export function replayDiffers(t: StageTrack): string | null {
  const n = Math.max(t.first.length, t.second.length);
  for (let i = 0; i < n; i++) {
    const a = t.first[i];
    const b = t.second[i];
    if (a === undefined || b === undefined) return `the second replay ran ${b === undefined ? "fewer" : "more"} frames (${t.first.length} against ${t.second.length})`;
    const as = new Map(a.figures.map((f) => [f.id, placeOf(f)]));
    const bs = new Map(b.figures.map((f) => [f.id, placeOf(f)]));
    for (const id of new Set([...as.keys(), ...bs.keys()]))
      if (as.get(id) !== bs.get(id)) return `frame ${i} (${i * t.stepMs} ms): ${id} drawn at ${as.get(id) ?? "nothing"} the first time and ${bs.get(id) ?? "nothing"} the second`;
  }
  return null;
}

/**
 * Every move of a figure no cue of the replay accounts for: a figure moves only after a cue that names it (or one after
 * which the scene stands anew: an arrival, a fall, a cut) and within `MOVE_TAIL_MS` of the last one, and nothing moves
 * once the page rests.
 */
export function unbeatenMoves(t: StageTrack): readonly StageFault[] {
  const out: StageFault[] = [];
  const lastNamed = new Map<string, number>();
  let lastRelay: number | null = null;
  let landed = 0;
  let restAt: number | null = null;
  for (let i = 1; i < t.first.length; i++) {
    const prev = t.first[i - 1]!;
    const now = t.first[i]!;
    for (; landed < now.cues && landed < t.cues.length; landed++)
      for (const b of t.cues[landed]!.beats) {
        const n = named(b);
        for (const id of n.ids) lastNamed.set(id, i);
        if (n.relays) lastRelay = i;
      }
    if (!now.busy && restAt === null) restAt = i;
    if (now.busy) restAt = null;
    const before = new Map(prev.figures.map((f) => [f.id, f]));
    for (const f of now.figures) {
      const p = before.get(f.id);
      if (p === undefined || !moved(p, f)) continue;
      const at = `${t.query === "" ? "" : `${t.query} `}frame ${i} (${i * t.stepMs} ms)`;
      if (restAt !== null && i - restAt > 1) {
        out.push({ code: "screen.stage-moves-at-rest", at, text: `${f.id} moved from ${r1(p.x)},${r1(p.y)} to ${r1(f.x)},${r1(f.y)} ${i - restAt} frames after the page came to rest` });
        continue;
      }
      const since = Math.max(lastNamed.get(f.id) ?? -Infinity, lastRelay ?? -Infinity);
      if ((i - since) * t.stepMs > MOVE_TAIL_MS)
        out.push({ code: "screen.stage-unbeaten-move", at, text: since === -Infinity ? `${f.id} moved from ${r1(p.x)},${r1(p.y)} to ${r1(f.x)},${r1(f.y)} though no cue of the replay named it` : `${f.id} moved ${(i - since) * t.stepMs} ms after the last cue that named it` });
    }
  }
  return out;
}

/** Where the 2D stage did not draw a game's scene in place of the game's own stage. */
export function fallbackFaults(f: StageFallbackRead): StageFault | null {
  const missing = f.scene.filter((id) => !f.drawn.includes(id));
  const how = f.how === "nowebgl" ? "opened with ?nowebgl" : "with no WebGL2";
  if (f.theatre) return { code: "screen.stage-no-fallback", at: f.how, text: `${how}, the page drew the game's 3D stage: it may draw only where WebGL2 is there` };
  if (f.scene.length === 0) return { code: "screen.stage-no-fallback", at: f.how, text: `${how}, the fight's page stood no figure` };
  if (missing.length > 0) return { code: "screen.stage-no-fallback", at: f.how, text: `${how}, the 2D stage drew no ${missing.join(", ")}` };
  return null;
}
