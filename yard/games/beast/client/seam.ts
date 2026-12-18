// An act's seam (the G2 architect, 2026-12-17; story 8, "the seams"; content `ActDef.closing`, `ActDef.opening`, rule
// 186): the act's closing and the next act's opening, told by the step that ends an act (core run/days.ts `endDay`:
// `actEnded`, then `actStarted`, each with its pictures chosen by the run's flags). The core keeps neither on the state
// (ask G2-seam-state), so the slice keeps the step's (`seamOf`, slice.tsx `onStep`) and the page draws its pictures over
// the page the step came to, before the row's scenes (views.tsx `scenesNow`), each in the window with its lines, as a
// row's scene is drawn (the shell's ScenePanel). A frame opened on that step's state keeps the same seam by `seamAt`.
//
// Each line is named by who says it, as a row's scene names it (views.tsx `scenePictures`): a line the content marks as
// narration carries its speaker's name too, with a capital, so his own lines are his.
//
// The unit run, 2026-12-17.

import type { EndingPanel, EndingSlot, RunState } from "../../../packages/core/src/index.ts";
import { panelsOf } from "../../../packages/core/src/index.ts";
import type { Block, Log } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { gameAt } from "./fixtures.ts";
import type { BeastEvent, BeastObs, Seam } from "./shape.tsx";

const capital = (s: string): string => (s === "" ? s : s[0]!.toUpperCase() + s.slice(1));

/** A cutscene's picture as the page draws a scene's: its picture, and its lines by who says them. */
const pictureOf = (p: EndingPanel): ScenePicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? capital(l.name) : l.name, text: l.says })) });

/**
 * The seam of an act that ended and the act that began, its closing's pictures then its opening's, or null where neither
 * has a picture (nothing to draw).
 */
function seamFrom(ended: number, began: number, name: string, closing: readonly EndingPanel[], opening: readonly EndingPanel[]): Seam | null {
  const panels = [...closing, ...opening];
  return panels.length === 0 ? null : { ended, began, name, closing: closing.length, pictures: panels.map(pictureOf) };
}

/**
 * The act a seam's picture `n` (from 0) belongs to: the act that ended through its closing's pictures, then the act
 * that began. The bar names it as the video's chapter while the picture stands over the page.
 */
export const seamActAt = (seam: Seam, n: number): number => (n < seam.closing ? seam.ended : seam.began);

type Ended = Extract<BeastEvent, { readonly e: "actEnded" }>;
type Started = Extract<BeastEvent, { readonly e: "actStarted" }>;

/** The seam a step's log tells (its `actEnded` and `actStarted` events, in order), or null for a step that ends no act. */
export function seamOf(shown: Log<BeastEvent> | readonly (BeastEvent | Block<BeastEvent>)[]): Seam | null {
  let ended: Ended | null = null;
  let started: Started | null = null;
  const walk = (xs: readonly (BeastEvent | Block<BeastEvent>)[]): void => {
    for (const x of xs) {
      if ("children" in x) walk(x.children);
      else if (x.e === "actEnded" && ended === null) ended = x;
      else if (x.e === "actStarted" && started === null) started = x;
    }
  };
  walk(shown);
  // Narrowed by hand: TypeScript does not follow the assignments inside the closure.
  const e = ended as Ended | null;
  const s = started as Started | null;
  if (e === null && s === null) return null;
  return seamFrom(e?.act ?? s!.act - 1, s?.act ?? e!.act + 1, s?.name ?? "", e?.panels ?? [], s?.panels ?? []);
}

/**
 * The seam that began the act `o` is in, as the step that ended the act before it told it: that act's closing and this
 * act's opening, by the run's flags now (the fixture's game, fixtures.ts `gameAt`). Null in the first act and once the
 * act's first row is behind him (the run's day is the plan's row plus one). For a frame opened on the step's state
 * (shape.tsx `SEAM_TAG`, Msg `seamAt`). `g`: the game the run is on, the fixture's where it carries the flag.
 */
export function seamAt(o: BeastObs | null, g = gameAt(o)): Seam | null {
  if (o === null || o.run.day > 1) return null;
  const acts = g.content.acts;
  const i = acts.findIndex((a) => a.act === o.run.act);
  if (i <= 0) return null;
  const ended = acts[i - 1]!;
  const began = acts[i]!;
  // Only the run's flags and kit are read between fights (core run/flags.ts `runCondition`); the view holds both.
  const run = { flags: o.run.flags, kit: o.run.kit ?? [] } as unknown as RunState;
  const panels = (slots: readonly EndingSlot[] | undefined): EndingPanel[] => panelsOf(g, run, slots ?? []);
  return seamFrom(ended.act, began.act, began.name, panels(ended.closing), panels(began.opening));
}

/**
 * The act the bar's chapter names while a seam's picture stands over the page (the slice's `scene` counts the pictures
 * gone on from), or undefined once the seam is gone through or where none is: the page's own act then.
 */
export function chapterAct(m: { readonly seam?: Seam | null; readonly scene: number }): number | undefined {
  const seam = m.seam ?? null;
  return seam === null || m.scene >= seam.pictures.length ? undefined : seamActAt(seam, m.scene);
}

/** A seam's pictures, in order, each with its lines by who says them, as the page draws a scene's. */
export function seamPictures(seam: Seam | null | undefined): readonly ScenePicture[] {
  return seam?.pictures ?? [];
}
