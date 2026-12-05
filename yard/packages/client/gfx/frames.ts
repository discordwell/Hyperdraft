// The frame files the graphics loop draws (loops/README.md): JSON lines, each one frame,
// {"id": string, "tags": string[], "save": <a GameState exactly as the engine writes it and the session loads it>}.
//   - loops/frames.jsonl, which `pnpm game:frames` records from real play: the contract between the loops. Required.
//   - gfx/out/client-frames.jsonl, the client's own curated states (client-frames.ts): the reference states, three
//     on staged games (geometry tests, not moments of play), and the scripted examples the specs loaded.
// The graphics loop reads them and changes nothing in them.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { GameState } from "@yard/core";

export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: GameState };

/** The yard/ folder. */
export const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** Where `pnpm game:frames` writes the frame file. */
export const GAME_FRAMES = `${YARD}loops/frames.jsonl`;

/** The client's own frames (client-frames.ts writes them). */
export const CLIENT_FRAMES = fileURLToPath(new URL("out/client-frames.jsonl", import.meta.url));

function readFile(path: string): Frame[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l, i) => {
      const f = JSON.parse(l) as Partial<Frame>;
      if (typeof f.id !== "string" || !Array.isArray(f.tags) || typeof f.save !== "object" || f.save === null) throw new Error(`${path}:${i + 1}: not a frame (id, tags, save)`);
      return f as Frame;
    });
}

/**
 * The files gfx draws: the one named (`--frames`, `YARD_FRAMES`) alone, else the gameplay loop's and the client's own.
 * Throws when the gameplay loop's is missing: the graphics loop draws what play recorded and never plays itself.
 */
export function framePaths(named: string | undefined): readonly string[] {
  if (named !== undefined) return [named];
  if (!existsSync(GAME_FRAMES)) throw new Error(`no ${GAME_FRAMES}: run \`pnpm game:frames\` first (the gameplay loop records the frames the graphics loop draws)`);
  return [GAME_FRAMES, CLIENT_FRAMES];
}

/** Every frame of the files, in order; an id twice is an error. */
export function readFrames(paths: readonly string[]): Frame[] {
  const out = paths.flatMap(readFile);
  const seen = new Set<string>();
  for (const f of out) {
    if (seen.has(f.id)) throw new Error(`frame ${f.id} is in the frame files twice`);
    seen.add(f.id);
  }
  return out;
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
