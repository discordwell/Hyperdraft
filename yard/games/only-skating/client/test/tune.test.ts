// Which copy of her track a first visit hears (tune.ts). Regression (the live page on a line of 90 KB a second,
// 2026-12-24): the whole track, 2.9 MB, was fetched beside the story and the first fight's bodies, a third of all that
// came before her first hand. No build made out of git holds the track, so nobody here had seen it.

import { beforeEach, expect, it, vi } from "vitest";

let slow = true, free = true;
vi.mock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => slow }));
const WHOLE = { passenger: { files: ["/assets/passenger-1.webm", "/assets/passenger-1.m4a"] } }, LEAN = { passenger: { files: ["/assets/passenger-2.webm"] } };

/** A page opened on this line: which copy is heard on each page in turn, and which is fetched beside it. */
async function visit(pages: readonly ("title" | "fight" | "reward" | "run")[], lean: object = LEAN): Promise<readonly string[]> {
  vi.resetModules();
  const { tuneOf } = await import("../tune.ts"), t = tuneOf(WHOLE, lean as typeof LEAN, () => free);
  const copy = (id: string | null): string => { const bed = t.beds[id ?? ""]; return bed === undefined ? "none" : "files" in bed ? "whole" : "lean"; };
  return pages.map((p) => [copy(t.plays(p, p === "reward" || p === "run")), ...t.fetches(p).map((id) => `then the ${copy(id)}`)].join(", "));
}
beforeEach(() => {
  slow = free = true;
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
});

it("on a slow line the lean copy plays through the first fight, the whole one comes in it, and is heard from the page after it on and on every later visit", async () => {
  expect(await visit(["title", "fight", "reward", "fight"])).toEqual(["lean", "lean, then the whole", "whole", "whole"]);
  expect(await visit(["title", "fight"])).toEqual(["whole", "whole"]);
});

// Regression (the same line): the third picture came five seconds after its press, and then blurred, for the tune came beside
// it. Asked for right after that picture it held up her body, and with it her first fight; played by the browser out of its
// file it waited behind every body of the fight, and began with her second card.
it("the lean copy is asked for once what she waits for herself is here, and waits for nothing else", async () => {
  vi.resetModules();
  free = false;
  const asked = vi.fn(async () => new Response(new Uint8Array(4))), read = { duration: 52.4 }, played: unknown[] = [];
  vi.stubGlobal("fetch", asked);
  const { tuneOf } = await import("../tune.ts"), bed = tuneOf(WHOLE, LEAN, () => free).beds["passenger.lean"]!;
  if (!("draw" in bed)) throw new Error("it is a file");
  const node = { buffer: null as unknown, connect: () => {}, start: () => void played.push(node.buffer) };
  const drawn = bed.draw({ createBufferSource: () => node, decodeAudioData: async () => read, destination: null } as unknown as BaseAudioContext);
  await new Promise((r) => setTimeout(r, 250));
  expect(asked).not.toHaveBeenCalled();
  free = true;
  await drawn;
  expect(asked.mock.calls).toEqual([["/assets/passenger-2.webm"]]);
  expect(played).toEqual([read]);
  expect(await visit(["title", "fight"])).toEqual(["lean", "lean, then the whole"]);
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
