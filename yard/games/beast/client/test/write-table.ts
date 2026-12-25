// Writes the measured tables of the 3D cast anew: skin/reach.ts (`CAST_REACH`, `CAST_RIGHT`) and skin/cast-drawn.ts. The tests
// that hold a table against the figures (look.test.tsx, whole-row.test.tsx) write it instead when they are told to. After a
// figure has changed or a new one has come, from yard/, one file after the other, since both write into reach.ts:
//   MEASURES=write node_modules/.bin/vitest run --no-file-parallelism --config games/beast/client/vitest.config.ts test/look.test.tsx test/whole-row.test.tsx
// The outlines have a command of their own (the head of skin/outlines.ts).

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Whether the tables are to be written, not held against the figures. */
export const WRITES = process.env["MEASURES"] === "write";

const KEY = /^[a-z_]\w*$/i;
/** A row's value as the tables have it: a number, a list of them, or a line of named ones. */
const said = (it: unknown): string => (Array.isArray(it) ? `[${it.join(", ")}]` : typeof it === "object" && it !== null ? `{ ${Object.entries(it).map(([k, v]) => `${KEY.test(k) ? k : JSON.stringify(k)}: ${said(v)}`).join(", ")} }` : String(it));

/** Has the table `name` of skin/`file` hold these rows and no others, by their keys' order. */
export function writeTable(file: string, name: string, rows: Readonly<Record<string, unknown>>): void {
  const path = join(import.meta.dirname, "../skin", file), text = readFileSync(path, "utf8"), says = text.indexOf(`export const ${name}:`), from = text.indexOf(" = {\n", says), to = text.indexOf("\n};", from);
  if (says < 0 || from < 0 || to < 0) throw new Error(`${file} has no table ${name}`);
  const lines = Object.keys(rows).sort().map((key) => `  ${JSON.stringify(key)}: ${said(rows[key])},`);
  writeFileSync(path, `${text.slice(0, from)} = {\n${lines.join("\n")}${text.slice(to)}`);
}
