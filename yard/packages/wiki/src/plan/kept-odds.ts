// How likely a run meets each thing takes the longest of all that a build of a wiki works out (half a minute and more for a
// run of 31 stops), and it changes with the plan alone. So it is kept on this machine, under what the plan says and the code
// it is worked out by, and a build whose rules are what they were reads it (the Mac, 2026-12-28). Node only: load.ts turns it on.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Chance } from "./chance.ts";
import { keepChances } from "./chance.ts";
import type { RunPlan } from "./plan.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

/** Beside the other things a build keeps (packages/shell/node/pictures.ts `buildCache`). */
function place(): string {
  const given = process.env["YARD_AUDIO_CACHE"];
  return join(given !== undefined && given !== "" ? resolve(given) : join(homedir(), ".cache/yard-build"), "odds");
}

let code: string | undefined;
const codeHere = (): string => (code ??= readdirSync(HERE).filter((f) => f.endsWith(".ts")).sort().map((f) => readFileSync(join(HERE, f), "utf8")).join("\n"));
const fileOf = (plan: RunPlan): string => join(place(), `${createHash("sha256").update(codeHere()).update(JSON.stringify(plan)).digest("hex").slice(0, 32)}.json`);

/** Things no draw tells apart share one chance: it is written once, and they name it. */
type Kept = { readonly chances: readonly Chance[]; readonly of: readonly (readonly [id: string, at: number])[] };

/** What cannot be read or written is worked out as if nothing were kept. */
function quietly<T>(f: () => T): T | undefined {
  try {
    return f();
  } catch {
    return undefined;
  }
}

export function keepOddsOnDisk(): void {
  keepChances({
    get: (plan) => quietly(() => {
      const at = fileOf(plan);
      if (!existsSync(at)) return undefined;
      const { chances, of } = JSON.parse(readFileSync(at, "utf8")) as Kept;
      return new Map(of.map(([id, i]) => [id, chances[i]!]));
    }),
    set: (plan, all) => void quietly(() => {
      const chances = [...new Set(all.values())], at = fileOf(plan), kept: Kept = { chances, of: [...all].map(([id, c]) => [id, chances.indexOf(c)]) };
      mkdirSync(dirname(at), { recursive: true });
      // Whole or not at all: another build may be reading.
      writeFileSync(`${at}.${process.pid}`, JSON.stringify(kept));
      renameSync(`${at}.${process.pid}`, at);
    }),
  });
}
