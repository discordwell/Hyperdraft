// The states gfx:input opens: frames from the frame files (gfx/frames.ts: the gameplay loop's and the client's own),
// found by their tags, loaded through the hooks as a save. Never a whole game: a test that needs a board, Study or
// Room 9 loads one.

import type { Page } from "@playwright/test";
import type { Action, GameState, Observation } from "@yard/core";
import { contentHash, migrateSave, observe } from "@yard/core";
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

/** Opens a save in the page as loadFrame does, from a frame's save a spec has edited. */
export async function loadState(page: Page, save: GameState, opts: { readonly save?: boolean } = {}): Promise<void> {
  await page.evaluate(([s, o]) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, o), [save as unknown, opts] as const);
}

/**
 * An act's office with every day off open (Rest, Study and the Fence): its first office frame, on day 8 at the latest
 * (before every forced day: rule 132's day 10, or 9 in an act with a late case, and rule 120's last free day), a lead
 * followed this act, a day off left and none yesterday; read as this build's save (migrated, this content's hash), so a
 * spec opens the office it checks whatever the record keeps. Her Mark 4c: the record of 2026-12-10 kept no Act 1 office
 * with a day off open, and its first Act 1 office is Hard's forced day 10.
 */
export function officeWithDaysOff(act: number): GameState {
  const s = migrateSave(frameObs(["screen:office", `act:${act}`], (o) => o.screen.view === "board").save);
  const run = { ...s.run, day: Math.min(s.run.day, 8), offDutyLeft: Math.max(1, s.run.offDutyLeft), actLog: { followed: Math.max(1, s.run.actLog.followed), lastOffDuty: 0 } };
  return { ...s, contentHash: contentHash(noir.content), run };
}

/**
 * A frame's office on a day no day off may be taken yet (rule 109: no lead followed yet this act), made from the first
 * office frame `want` takes by setting its act's log to no lead followed, so a spec does not wait for a record to keep
 * such a board (the record of 2026-12-09, Her Mark 4a, kept four offices, none of them closed).
 */
export function closedDayOffice(tags: readonly string[], want: (o: Observation) => boolean = () => true): GameState {
  const f = frameObs(tags, (o) => o.screen.view === "board" && o.screen.offDutyLeft > 0 && want(o));
  const save = structuredClone(f.save) as GameState;
  save.run.actLog = { ...save.run.actLog, followed: 0, lastOffDuty: 0 };
  return save;
}
