// What a small face was cut from, as one number: its painting and the window over it (`faces.mjs`, `test/people.test.ts`).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { FACES } from "./people.ts";

export function cutFrom(id: string): string { const { file, round } = FACES[id]!; return createHash("sha256").update(readFileSync(new URL(`./art/${file}.webp`, import.meta.url))).update(JSON.stringify(round)).digest("hex").slice(0, 16); }
