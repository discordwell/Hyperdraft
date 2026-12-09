// The frames the graphics loop draws of a game on the shell (page.ts `FrameRecord`: `{ id, tags, save }`, the save as
// the game's engine writes it and its session loads it, null for the title as the page opens). A game gives scripted
// frames, which need no player (game.ts `FrameSource.scripted`); the page hands them over (`__yard.frames()`), so no
// game module runs in Node. The loops keep them as JSON lines in `loops/.cache/<id>/frames.jsonl` (loops/client.ts).
// A frame of an encounter is tagged `case:<id>` (page.ts `encounterTag`), so a reader and the wiring check find it.
// Copied from the first game's client (packages/client/gfx/frames.ts), whose frames are recorded play in its own file.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { FrameRecord } from "../src/page.ts";

export type Frame = FrameRecord;

/** The yard/ folder. */
export const YARD = fileURLToPath(new URL("../../../", import.meta.url));

const isFrame = (f: unknown): f is Frame => {
  const x = f as Partial<Frame> | null;
  return typeof x === "object" && x !== null && typeof x.id === "string" && Array.isArray(x.tags) && x.tags.every((t) => typeof t === "string") && "save" in x;
};

/** Checks a list of frames: each one a frame, no id twice. */
export function checkFrames(frames: readonly unknown[], from: string): Frame[] {
  const seen = new Set<string>();
  return frames.map((f, i) => {
    if (!isFrame(f)) throw new Error(`${from}:${i + 1}: not a frame (id, tags, save)`);
    if (seen.has(f.id)) throw new Error(`frame ${f.id} is in ${from} twice`);
    seen.add(f.id);
    return f;
  });
}

/** Every frame of the files, in order; an id twice is an error. */
export function readFrames(paths: readonly string[]): Frame[] {
  const all = paths.flatMap((p) =>
    readFileSync(p, "utf8")
      .split("\n")
      .filter((l) => l.trim() !== "")
      .map((l) => JSON.parse(l) as unknown),
  );
  return checkFrames(all, paths.join(" and "));
}

export function writeFrames(path: string, frames: readonly Frame[]): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
}

type FramesPage = { evaluate<R>(fn: () => R | Promise<R>): Promise<R> };

/** The game's scripted frames, as the page gives them (`__yard.frames()`, page.ts ShellHooks): checked, never run here. */
export async function pageFrames(page: FramesPage): Promise<Frame[]> {
  const raw = await page.evaluate(() => (window as unknown as { __yard: { frames(): readonly unknown[] } }).__yard.frames());
  return checkFrames(raw, "__yard.frames()");
}

/**
 * Whether a frame carries every tag asked for. A tag ending in `:` matches any value (`page:` is every frame with a
 * page tag); `!tag` is a frame without it.
 */
export function hasTags(f: Frame, want: readonly string[]): boolean {
  return want.every((w) => {
    const not = w.startsWith("!");
    const t = not ? w.slice(1) : w;
    const has = t.endsWith(":") ? f.tags.some((x) => x.startsWith(t)) : f.tags.includes(t);
    return has !== not;
  });
}

/** A frame's value for a tag's name (`page` of `page:newRun`), or null. */
export function tagValue(f: Frame, name: string): string | null {
  const t = f.tags.find((x) => x.startsWith(`${name}:`));
  return t === undefined ? null : t.slice(name.length + 1);
}
