// A graphics loop's ports (ask delve T7-input-port, 2026-12-11): a play server another session left on the input
// contract spec's port made the second game's input loop fail a spec. The loop takes a span of free ports, and one
// given YARD_GFX_PORT says which port of its span is held instead of failing a spec on it.

import { createServer, type Server } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { PORT_SPAN, freeSpan, loopPort, portFree } from "./ports.ts";

const held: Server[] = [];
afterEach(async () => {
  await Promise.all(held.splice(0).map((s) => new Promise<void>((done) => s.close(() => done()))));
});
const hold = (port: number): Promise<void> =>
  new Promise((done, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(port, "127.0.0.1", () => (held.push(s), done()));
  });

describe("a graphics loop's ports", () => {
  it("skips a span whose seventh port above its first is held, and takes the next free span", async () => {
    const first = (await freeSpan())!;
    const second = (await freeSpan(PORT_SPAN, async () => first + 100))!;
    await hold(first + 7);
    const tried = [first, second];
    const got = await freeSpan(PORT_SPAN, async () => tried.shift() ?? 0, 2);
    expect(got).toBe(second);
    expect(await portFree(first + 7)).toBe(false);
  });

  it("says which port of YARD_GFX_PORT's span is held, and takes it when its span is free", async () => {
    const base = (await freeSpan())!;
    expect(await loopPort({ YARD_GFX_PORT: String(base) })).toEqual({ port: base, said: `serving from YARD_GFX_PORT ${base}` });
    await hold(base + 7);
    const r = await loopPort({ YARD_GFX_PORT: String(base) });
    expect("held" in r && r.held).toMatch(new RegExp(`^port ${base + 7} \\(YARD_GFX_PORT ${base} and 7\\) is held by .+; unset YARD_GFX_PORT and the loop takes free ports, or name another$`));
  });

  it("with no YARD_GFX_PORT, serves from a span it found free", async () => {
    const r = await loopPort({});
    expect("port" in r).toBe(true);
    if ("port" in r) for (let k = 0; k < PORT_SPAN; k++) expect(await portFree(r.port + k)).toBe(true);
  });
});
