// Which copy of her track a first visit hears (tune.ts). Regression (the live page on a line of 90 KB a second,
// 2026-12-24): the whole track, 2.9 MB, was fetched beside the story and the first fight's bodies, a third of all that
// came before her first hand. No build made out of git holds the track, so nobody here had seen it.

import { beforeEach, expect, it, vi } from "vitest";

let slow = true, story = true;
vi.mock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => slow }));
const WHOLE = { passenger: { files: ["/assets/passenger-1.webm", "/assets/passenger-1.m4a"] } }, LEAN = { passenger: { files: ["/assets/passenger-2.webm"] } };

/** A page opened on this line: which file is heard on each page in turn, and which is fetched beside it. */
async function visit(pages: readonly ("title" | "fight" | "reward" | "run")[], lean: object = LEAN): Promise<readonly string[]> {
  vi.resetModules();
  const { tuneOf } = await import("../tune.ts"), t = tuneOf(WHOLE, lean as typeof LEAN, () => story);
  const file = (id: string | null): string => { const bed = t.beds[id ?? ""]; return bed !== undefined && "files" in bed ? (bed.files[0]!.includes("-2.") ? "lean" : "whole") : "none"; };
  return pages.map((p) => [file(t.plays(p, p === "reward" || p === "run")), ...t.fetches(p).map((id) => `then the ${file(id)}`)].join(", "));
}
beforeEach(() => {
  slow = story = true;
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
});

it("on a slow line the lean copy plays through the first fight, the whole one comes in it, and is heard from the page after it on and on every later visit", async () => {
  expect(await visit(["title", "fight", "reward", "fight"])).toEqual(["lean", "lean, then the whole", "whole", "whole"]);
  expect(await visit(["title", "fight"])).toEqual(["whole", "whole"]);
});

// Regression (the same line): the third picture came five seconds after its press, and then blurred, for the tune came beside it.
it("on a slow line even the lean copy waits for the story's pictures, and on any other the whole one does not", async () => {
  story = false;
  expect(await visit(["title", "fight"])).toEqual(["lean", "none"]);
  slow = false;
  expect(await visit(["title", "fight"])).toEqual(["whole", "whole"]);
});

it("a visit that ends before the first fight does begins with the lean copy again", async () => {
  await visit(["title", "fight"]);
  expect(await visit(["title"])).toEqual(["lean"]);
});

it("a line that is not slow, and a game with no lean copy, play the whole one from the first press on", async () => {
  expect(await visit(["title", "fight", "run"], {})).toEqual(["whole", "whole", "whole"]);
  slow = false;
  expect(await visit(["title", "fight", "run"])).toEqual(["whole", "whole", "whole"]);
});
