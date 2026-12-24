// What the compiler says of a game's page and everything it runs: the pack, the wiki, the shell.

import { execFile } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";

/** The first type error of the files `games/<id>/client` runs, and how many there are; "" for none (about a second). */
export async function typeErrors(yard: string, id: string): Promise<string> {
  const { stdout } = await promisify(execFile)(join(yard, "node_modules/.bin/tsc"), ["-p", `games/${id}/client`, "--noEmit", "--pretty", "false"], { cwd: yard, maxBuffer: 1 << 26 }).catch((e: { readonly stdout?: string }) => ({ stdout: e.stdout ?? "" }));
  const lines = stdout.split("\n").filter((l) => /^\S.*error TS\d+: /.test(l));
  return lines.length === 0 ? "" : `Type error${lines.length === 1 ? "" : `, the first of ${lines.length}`}: ${lines[0]}`;
}
