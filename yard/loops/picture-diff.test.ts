// The difference between two takes of a game's pictures (picture-diff.ts), on pictures drawn here.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../packages/tmp/src/test.ts";
import type { Picture } from "./picture-diff.ts";
import { clean, diffPictures, diffTakes, encodePng } from "./picture-diff.ts";

/** A dark table with a lit card at `x`. */
function table(x: number): Picture {
  const [width, height] = [120, 90], rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) for (let i = 0; i < width; i++) rgba.set(i >= x && i < x + 30 && y >= 20 && y < 60 ? [220, 200 - ((i - x) % 7) * 9, 120 + ((y - 20) % 5) * 11, 255] : [20 + ((i * 2 + y) % 4), 24, 30, 255], (y * width + i) * 4);
  return { width, height, rgba };
}
const card = table(40), moved = table(42), root = testDir("yard-takes-");
/** A folder of a take: these pictures, and which of them did not hold still. */
function take(name: string, pictures: Readonly<Record<string, Picture>>, unsteady: readonly string[] = []): string {
  const dir = join(root, name);
  mkdirSync(dir);
  for (const [f, p] of Object.entries(pictures)) writeFileSync(join(dir, `${f}.png`), encodePng(p));
  writeFileSync(join(dir, "take.json"), JSON.stringify({ unsteady: unsteady.map((f) => `${f}.png`) }));
  return dir;
}

it("a card that moved by two pixels is found, where it stands and by how much", () => {
  expect(diffPictures(card, table(40))).toEqual({ same: true });
  expect(diffPictures(card, moved)).toMatchObject({ same: false, box: { x0: 40, y0: 20, x1: 71, y1: 59 }, shift: { dx: 2, dy: 0 } });
});

it("two takes are alike when every picture is, but for one that did not hold still", () => {
  const was = take("was", { hand: card, map: card }), told = (d: ReturnType<typeof diffTakes>) => [clean(d), d.differ.map((x) => x.file), d.onlyA, d.unjudged];
  expect(told(diffTakes(was, take("same", { hand: card, map: card })))).toEqual([true, [], [], []]);
  expect(told(diffTakes(was, take("other", { hand: moved })))).toEqual([false, ["hand.png"], ["map.png"], []]);
  expect(told(diffTakes(was, take("breathing", { hand: moved, map: card }, ["hand"])))).toEqual([true, [], [], ["hand.png"]]);
});
