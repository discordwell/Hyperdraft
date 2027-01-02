// The picture of a won fight (win-print.tsx). The owner, 2 January 2027: "remember how I wanted skate graphics for when you win a fight?",
// meant of every fight, after it had been built for the last one alone.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { FIGHTS, FIGHT_KEYS } from "../../content/keys.ts";
import { winPicture } from "../win-print.tsx";

const ROOT = join(import.meta.dirname, "../../../../.."), DRAWN = readdirSync(join(ROOT, "art-runs/yard-only-skating/final/vigil/wins")).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5));
/** The acts whose pictures are still being painted. */
const WAITS: ReadonlySet<number> = new Set([2, 3, 4]);

it("is there for every fight, and each picture is some fight's", () => {
  const cases = Object.keys((JSON.parse(readFileSync(join(import.meta.dirname, "../../art/painted/wins.json"), "utf8")) as { wins: object }).wins);
  expect(FIGHT_KEYS.filter((key) => winPicture(key) === null && !WAITS.has(FIGHTS[key]!.act))).toEqual([]);
  expect(DRAWN.filter((key) => !cases.includes(key) || winPicture(key.replaceAll("-", "_")) === null)).toEqual([]);
});
