// The disk plan read again when an art stage launches (DESIGN 2.5 "Disk", 7.2). A run's disk plan was sized when it
// started, before the game had content (the second game's at a guessed picture count, `yard new --pictures`), and the
// art tool's catalog sizes it again only once an agent of the batch runs it. So `advance`, before it prints the launch
// line of an art batch, sizes the plan at the art plan's own count of pictures against the free disk now, by the
// catalog's own rule (tools/art/catalog.ts `diskAt`), and halts with the figure when the volume does not hold it with
// the floor: no agent is started and no picture is generated.
//
// A run with no disk plan (one not started by `yard new`) is not read here: it has nothing to read again.

import { packetFile, artPaths, artPlan, diskAt, diskFigure, loadGame } from "../../tools/art/catalog.ts";
import type { Recipe } from "../../tools/art/packets.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { type Volume, fits, volumeAt } from "./disk.ts";
import type { RunConfig } from "./state.ts";

/** What a reading of the disk at an art stage's launch came to: whether the volume holds the plan, and its lines. */
export type DiskNow = { readonly ok: boolean; readonly lines: readonly string[] };

/** Reads the disk for a game's art batch. Replaceable in a test. */
export type ArtDisk = (game: string, disk: NonNullable<RunConfig["disk"]>) => Promise<DiskNow>;

/**
 * The disk plan at the art plan's figure, against the free disk now. While the content is still the scaffold's, the art
 * plan counts no picture and the run's own plan is read instead. A game that cannot be counted (its pack does not load)
 * is said so and not refused here: the catalog refuses its batch by the same rule.
 */
export async function artDiskNow(game: string, disk: NonNullable<RunConfig["disk"]>, volume?: Volume): Promise<DiskNow> {
  let m: ReturnType<typeof readManifest>;
  let figure: ReturnType<typeof diskFigure>;
  try {
    m = readManifest(game);
    const l = await loadGame(m);
    const style = m.art?.style ?? null;
    const pp = style === null ? null : packetFile(m, style);
    let recipe: Recipe | null = null;
    try {
      recipe = pp === null ? null : l.packet(style!, pp);
    } catch {
      recipe = null; // counted without prompts, as the catalog's --plan does
    }
    figure = diskFigure(artPlan(l, { style, recipe, ...(style !== null && m.art !== undefined ? { paths: artPaths(m, style) } : {}) }), null);
  } catch (e) {
    return { ok: true, lines: [`disk: not read again at the launch: ${game}'s art plan could not be counted (${e instanceof Error ? e.message.split("\n")[0] : String(e)}); its catalog sizes the plan before it writes a job`] };
  }
  const v = volume ?? volumeAt(m.root);
  if (figure !== null) return diskAt(m, figure, v);
  const f = fits(v, disk.total, `${game}'s disk plan from its start (the art plan counts no picture yet: the content is the scaffold's)`, disk.floor);
  return { ok: f.ok, lines: f.lines };
}
