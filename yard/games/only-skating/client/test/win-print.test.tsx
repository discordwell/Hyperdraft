// The picture of a won fight (win-print.tsx). The owner, 2 January 2027: "remember how I wanted skate graphics for when you win a fight?",
// meant of every fight, after it had been built for the last one alone; and it is to show "the whole background [...] plus the beaten enemy".
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { laidOn, winPicture } from "../win-print.tsx";
import { SEEN } from "../win-seen.ts";

const ROOT = join(import.meta.dirname, "../../../../.."), DRAWN = readdirSync(join(ROOT, "art-runs/yard-only-skating/final/vigil/wins")).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5));
const CASES = Object.keys(game.content.cases), keyed = (id: string): string => id.replaceAll("_", "-");

it("is there for every fight, the gods' daemons' too, and each picture is some fight's", () => {
  expect(CASES.filter((id) => winPicture(id) === null)).toEqual([]);
  expect(DRAWN.filter((key) => !CASES.map(keyed).includes(key))).toEqual([]);
});

// Regression (2 January 2027): on a phone lying, a third of the picture's height is cut off, and in 34 of them that took her, or a part of whoever was beaten.
it("shows whoever is beaten and her whole, on a page of any shape", () => {
  const out: string[] = [];
  for (const id of CASES) for (const [w, h] of [[1440, 810], [844, 390], [932, 380], [660, 393], [2560, 1080]] as const) {
    const [from, to] = SEEN[keyed(id)] ?? [Number.NaN, Number.NaN], on = laidOn({ width: 1536, height: 1024 }, w, h, [from, to]);
    if (!(on.y + from * on.h > -1 && on.y + to * on.h < h + 1 && on.y < 1 && on.y + on.h > h - 1)) out.push(`${id} at ${w} by ${h}`);
  }
  expect(out).toEqual([]);
});
