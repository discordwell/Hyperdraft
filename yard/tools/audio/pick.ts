// `node tools/audio/pick.ts --game <id> --from <library game>`: the audio picker (DESIGN 7.1: a game's sound is
// "patches chosen from the shared library"). It drafts a game's cue table: for every event kind of the engine, the
// game's own cue where it has one; else the library game's choice for the same kind (its sounds, or its silence); else,
// for a cue the library's code picks, the library's patches of the family the kind names (`hit` -> `hit.*`). What it
// cannot place it lists as needing a cue. It prints the draft as a TypeScript object for the game's
// `audio/table.ts` and writes nothing. The draft is a start, chosen by names; the report (report.ts) is the gate.

import { resolve } from "node:path";
import { ManifestError, readManifest, withoutGame, gameArg } from "../../packages/core/node/manifest.ts";
import { engineEvents } from "./events.ts";
import type { AudioTable } from "./report.ts";
import { loadAudio } from "./report.ts";

export type Picked = { readonly kind: string; readonly cue: readonly string[] | "silent" | null; readonly from: "game" | "library" | "family" | "none" };

/** The family a kind names: its first word, lower case (`cardMoved` -> `card`, `hit` -> `hit`). */
export const familyOf = (kind: string): string => kind.replace(/[A-Z].*$/, "").toLowerCase();

/** Drafts a cue for every event kind: the game's own, the library's, the library's patches of the kind's family, or none. */
export function pickCues(events: readonly string[], game: Pick<AudioTable, "cues"> | null, library: Pick<AudioTable, "cues" | "sounds"> | null): readonly Picked[] {
  return events.map((kind): Picked => {
    const own = game?.cues[kind];
    if (own !== undefined && own !== "picked") return { kind, cue: own, from: "game" };
    if (own === "picked") return { kind, cue: null, from: "game" };
    const lib = library?.cues[kind];
    if (lib !== undefined && lib !== "picked") return { kind, cue: lib, from: "library" };
    const family = Object.keys(library?.sounds ?? {}).filter((s) => s.split(".")[0] === familyOf(kind));
    if (family.length > 0) return { kind, cue: family, from: "family" };
    return { kind, cue: null, from: "none" };
  });
}

export function formatPicks(id: string, from: string | null, picks: readonly Picked[]): string {
  const need = picks.filter((p) => p.from === "none");
  const lines = [`// ${id}'s cue table, drafted by tools/audio/pick.ts from the engine's ${picks.length} event kinds${from === null ? "" : ` and ${from}'s library`}.`];
  lines.push(`// ${need.length} need a cue: ${need.length === 0 ? "none" : need.map((p) => p.kind).join(", ")}.`);
  lines.push("export const cues = {");
  for (const p of picks) {
    const v = p.cue === null ? (p.from === "game" ? '"picked"' : "undefined /* needs a cue, or \"silent\" */") : p.cue === "silent" ? '"silent"' : `[${p.cue.map((s) => JSON.stringify(s)).join(", ")}]`;
    lines.push(`  ${p.kind}: ${v}, // ${p.from === "family" ? "the library's patches of this family: keep the ones it plays" : p.from}`);
  }
  lines.push("};");
  return lines.join("\n");
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const rest = withoutGame(argv);
  const i = rest.indexOf("--from");
  const fromId = i < 0 ? null : (rest[i + 1] ?? null);
  const game = await loadAudio(m);
  const library = fromId === null ? null : await loadAudio(readManifest(fromId));
  if (fromId !== null && library === null) throw new ManifestError(`${fromId} has no audio table to pick from`);
  console.log(formatPicks(m.id, fromId, pickCues(engineEvents(), game, library)));
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (e instanceof ManifestError) {
        console.error(e.message);
        process.exitCode = 2;
      } else throw e;
    },
  );
