// Whether a volume holds what is about to be written, with a floor left free above it: a scratch copy of a build, a batch
// of pictures. A volume is read through `Volume`, so a test can give a small made-up one.

import { lstatSync, readdirSync, statfsSync } from "node:fs";
import { join } from "node:path";
import { LIMITS } from "../targets.ts";

export const GiB = 1024 ** 3;
export const MB = 1e6;

export const bytesText = (n: number): string => (Math.abs(n) >= 1e9 ? `${(n / GiB).toFixed(1)} GiB` : Math.abs(n) >= MB ? `${Math.round(n / MB)} MB` : `${Math.round(n / 1000)} kB`);

/** The floor a run keeps free above its plan. */
export const floorBytes = (): number => LIMITS["disk.floor"].value * GiB;

// ---- volumes -------------------------------------------------------------------------------------------------------

export type Volume = { readonly what: string; free(): number };

/** The volume that holds `path`: its space free to this user. */
export function realVolume(path: string): Volume {
  return {
    what: "this volume",
    free: () => {
      const s = statfsSync(path);
      return s.bavail * s.bsize;
    },
  };
}

/** A made-up volume of `bytes`, whose used space is everything under `root`. For tests only. */
export function testVolume(root: string, bytes: number): Volume {
  return { what: `a made-up volume of ${bytesText(bytes)}`, free: () => bytes - duBytes(root) };
}

/**
 * The volume for `path`. `YARD_TEST_VOLUME_BYTES` and `YARD_TEST_VOLUME_ROOT` together make it a made-up volume (a
 * test drives a command through them); otherwise the real one.
 */
export function volumeAt(path: string, env: NodeJS.ProcessEnv = process.env): Volume {
  const bytes = Number(env["YARD_TEST_VOLUME_BYTES"] ?? "");
  const root = env["YARD_TEST_VOLUME_ROOT"];
  return Number.isFinite(bytes) && bytes > 0 && root ? testVolume(root, bytes) : realVolume(path);
}

/** The bytes of the files under `path` (their sizes; links are not followed). */
export function duBytes(path: string): number {
  let st;
  try {
    st = lstatSync(path);
  } catch {
    return 0;
  }
  if (!st.isDirectory()) return st.size;
  let n = 0;
  let names: string[];
  try {
    names = readdirSync(path);
  } catch {
    return 0;
  }
  for (const e of names) n += duBytes(join(path, e));
  return n;
}

export type Fit = { readonly ok: boolean; readonly free: number; readonly need: number; readonly lines: readonly string[] };

/** Whether `volume` holds `bytes` more and the floor above them. */
export function fits(volume: Volume, bytes: number, what: string, floor = floorBytes()): Fit {
  const free = volume.free();
  const need = bytes + floor;
  const ok = free >= need;
  const line = `${what}: ${bytesText(bytes)} and the floor of ${bytesText(floor)} need ${bytesText(need)}; ${volume.what} has ${bytesText(free)} free`;
  return { ok, free, need, lines: [ok ? line : `${line}: refused, ${bytesText(need - free)} short`] };
}
