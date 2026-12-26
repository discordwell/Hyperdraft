// The states gfx:input opens: frames from the frame files (gfx/frames.ts: the gameplay loop's and the client's own),
// found by their tags, loaded through the hooks as a save. Never a whole game: a test that needs a board, Study or
// Room 9 loads one.

import type { Page } from "@playwright/test";
import type { GameState, Observation } from "@yard/core";
import { observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "../frames.ts";
import { framePaths, hasTags, readFrames } from "../frames.ts";

let frames: readonly Frame[] | null = null;

/** The first frame carrying every tag (frames.ts hasTags), or its id. */
export function frame(tags: readonly string[]): Frame {
  frames ??= readFrames(framePaths(process.env["YARD_FRAMES"]));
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

/** One state of each kind of page of a run. */
export function pages(): { readonly kind: string; readonly id: string }[] {
  const wants: Readonly<Record<string, (o: Observation) => boolean>> = {
    case: (o) => o.screen.view === "encounter" && o.screen.pending === null,
    "card reward": (o) => o.screen.view === "reward" && o.screen.choice.choice === "card",
    "boss's relics": (o) => o.screen.view === "reward" && o.screen.choice.choice === "bossRelic",
    "a thing to keep": (o) => o.screen.view === "reward" && o.screen.choice.choice === "thing",
    fence: (o) => o.screen.view === "fence",
    study: (o) => o.screen.view === "study",
    morning: (o) => o.screen.view === "board",
    caller: (o) => o.screen.view === "board" && o.screen.caller !== undefined,
    "at the door": (o) => o.screen.view === "board" && o.screen.door !== undefined,
  };
  return Object.entries(wants).flatMap(([kind, want]) => {
    const f = allFrames().find((x) => want(observe(noir, x.save)));
    return f === undefined ? [] : [{ kind, id: f.id }];
  });
}
