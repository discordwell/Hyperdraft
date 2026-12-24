// A kept run as a file: its lines as they are stored (shelf.ts), saved by the browser to where the player says.

import type { KeptRun } from "./shelf.ts";

/** The file's name: the game, the day the run ended, and how. */
export const fileName = (game: string, run: Pick<KeptRun, "endedAt" | "startedAt" | "result">): string => `${[game, (run.endedAt ?? run.startedAt ?? "").slice(0, 10), run.result].filter((x) => x !== "").join("-")}.jsonl`;

/** How long the browser has to read the file, in ms, before the page lets go of it. */
const READS_MS = 60_000;

export function saveFile(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/x-ndjson" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), READS_MS);
}
