// The frame file, the contract between the two loops (loops/README.md): JSON lines, each one frame,
// {"id": string, "tags": string[], "save": <a GameState exactly as the engine writes it and the session loads it>}.
// `pnpm game:frames` writes it; the graphics loop reads it and changes nothing in it.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { GameState } from "@yard/core";

export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: GameState };

/** The yard/ folder. */
export const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** Where `pnpm game:frames` writes the frame file. */
export const GAME_FRAMES = `${YARD}loops/frames.jsonl`;

/** The client's own frames (fixture-frames.ts) until the gameplay loop's exist. */
export const FIXTURE_FRAMES = fileURLToPath(new URL("out/fixture-frames.jsonl", import.meta.url));

export function readFrames(path: string): Frame[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l, i) => {
      const f = JSON.parse(l) as Partial<Frame>;
      if (typeof f.id !== "string" || !Array.isArray(f.tags) || typeof f.save !== "object" || f.save === null) throw new Error(`${path}:${i + 1}: not a frame (id, tags, save)`);
      return f as Frame;
    });
}

/** The frame file gfx reads: the one named, else the gameplay loop's, else the client's own. */
export function framesPath(named: string | undefined): string {
  if (named !== undefined) return named;
  return existsSync(GAME_FRAMES) ? GAME_FRAMES : FIXTURE_FRAMES;
}

/**
 * Whether a frame carries every tag asked for. A tag ending in `:` matches any value (`case:` is every frame with a
 * case); `!tag` is a frame without it.
 */
export function hasTags(f: Frame, want: readonly string[]): boolean {
  return want.every((w) => {
    const not = w.startsWith("!");
    const t = not ? w.slice(1) : w;
    const has = t.endsWith(":") ? f.tags.some((x) => x.startsWith(t)) : f.tags.includes(t);
    return has !== not;
  });
}

/** A frame's value for a tag's name (`case` of `case:wine_cellar`), or null. */
export function tagValue(f: Frame, name: string): string | null {
  const t = f.tags.find((x) => x.startsWith(`${name}:`));
  return t === undefined ? null : t.slice(name.length + 1);
}
