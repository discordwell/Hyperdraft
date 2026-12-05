// The states gfx:input opens: frames from the frame file (gfx/frames.ts), found by their tags, loaded through the hooks
// as a save. Never a whole game: a test that needs a board, Study or Room 9 loads one.

import type { Page } from "@playwright/test";
import type { Action, GameState, Observation } from "@yard/core";
import { observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "../frames.ts";
import { FIXTURE_FRAMES, framesPath, hasTags, readFrames } from "../frames.ts";

let frames: readonly Frame[] | null = null;

/** The first frame carrying every tag (frames.ts hasTags), or its id. */
export function frame(tags: readonly string[]): Frame {
  if (frames === null) {
    const path = framesPath(process.env["YARD_FRAMES"]);
    frames = readFrames(path);
    if (path === FIXTURE_FRAMES && frames.length === 0) throw new Error("no frames: run pnpm gfx (it writes the client's own)");
  }
  const f = frames.find((x) => (tags.length === 1 && x.id === tags[0]) || hasTags(x, tags));
  if (tags.length === 0) return frames[0]!;
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")}`);
  return f;
}

/** Opens a frame's save in the page; with `save`, as a run the player continues (written to the slot). */
export async function loadFrame(page: Page, tags: readonly string[], opts: { readonly save?: boolean } = {}): Promise<GameState> {
  const f = frame(tags);
  await page.evaluate(([s, o]) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, o), [f.save as unknown, opts] as const);
  return f.save;
}

/** The first frame carrying every tag whose save has a legal action `want` takes. */
export function frameWhere(tags: readonly string[], want: (a: Action) => boolean): Frame {
  frame(tags);
  const f = frames!.find((x) => hasTags(x, tags) && observe(noir, x.save).legal.some((l) => want(l.action)));
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")} with that action`);
  return f;
}

/** The first frame carrying every tag whose observation `want` takes. */
export function frameObs(tags: readonly string[], want: (o: Observation) => boolean): Frame {
  frame(tags);
  const f = frames!.find((x) => hasTags(x, tags) && want(observe(noir, x.save)));
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")} like that`);
  return f;
}

/** Every frame of the file. */
export function allFrames(): readonly Frame[] {
  frame([]);
  return frames!;
}
