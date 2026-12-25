// The ports a graphics loop serves from (ports.ts). 2026-12-11: another session's play server stood on one of them, and the input
// loop failed a spec for it.

import { createServer } from "node:net";
import { expect, it } from "vitest";
import { freeSpan, loopPort } from "./ports.ts";

it("a loop serves from ports that are all free, and says which one is held of those it was told to use", async () => {
  const first = (await freeSpan())!, held = createServer();
  await new Promise<void>((done, fail) => held.once("error", fail).listen(first + 7, "127.0.0.1", done));
  try {
    const next = (await freeSpan(undefined, async () => first + 100))!, asked = [first, next];
    expect(await loopPort({}, async () => asked.shift()!)).toMatchObject({ port: next });
    expect(await loopPort({ YARD_GFX_PORT: String(first) })).toEqual({ held: expect.stringContaining(`port ${first + 7} `) });
  } finally {
    await new Promise((done) => held.close(done));
  }
});
