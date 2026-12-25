// Which paintings have a body (public/bodies), for the page: the build writes the list into it, so whoever makes a body adds
// its files and no list. And the outline each waits in until his body has come (src/stage/outline.ts).

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { unpack } from "../src/stage/body-file.ts";
import { pack, traced } from "../src/stage/outline.ts";
import { heldBodies } from "./held.ts";

const FOLDER = fileURLToPath(new URL("../public/bodies/", import.meta.url));

/** Every body in the folder. */
export const bodyFiles = (): string[] => readdirSync(FOLDER).filter((f) => f.endsWith(".bin")).map((f) => f.slice(0, -4)).sort();

/** Those the page may show: not the ones held back (held.ts). */
export const madeBodies = (): string[] => {
  const held = heldBodies(FOLDER);
  return bodyFiles().filter((f) => !held.includes(f));
};

/** The outline of every body somebody stands in: a fighter's rest, or the one of somebody who stands by. */
export async function bodyOutlines(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const name of madeBodies().filter((f) => f.endsWith(".idle") || f.startsWith("person."))) {
    const b = readFileSync(`${FOLDER}${name}.bin`);
    const { head, mesh } = await unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
    out[name] = pack(traced(mesh.at, mesh.index, head.w, head.h));
  }
  return out;
}
