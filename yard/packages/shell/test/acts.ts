import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** Whether a file of the tests takes `act` from React, or a test's helper it brings in does. */
export function acts(file: string, read: Set<string> = new Set()): boolean {
  if (read.has(file)) return false;
  read.add(file);
  const text = readFileSync(file, "utf8");
  if (/^import \{[^}]*\bact\b[^}]*\} from "react";/m.test(text)) return true;
  return [...text.matchAll(/ from "(\.[^"]+\.tsx?)"/g)].map((m) => resolve(dirname(file), m[1]!)).some((f) => f.includes("/test/") && acts(f, read));
}
