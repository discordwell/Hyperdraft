// The server a game is shown by: one a game and checkout, whatever it is started with.

import { writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { type Start, servingNow, startServing, stopServing } from "../run/serving.ts";

const SERVER = `import { createServer } from "node:http";
const arg = (n) => process.argv[process.argv.indexOf(n) + 1];
if (process.argv.includes("--broken")) throw new Error("no such pack");
createServer((q, r) => r.end(arg("--says"))).listen(Number(arg("--port")), arg("--host"), function () { console.log("play server: http://127.0.0.1:" + this.address().port + "/ is up"); });`;

let dir = "";
afterEach(() => stopServing(dir));

const start = (says: string, over: Partial<Start> = {}): Start => {
  if (dir === "") {
    dir = join(testDir("yard-serving-"), "game");
    writeFileSync(`${dir}.mjs`, SERVER);
  }
  return { dir, live: false, args: [`${dir}.mjs`, "--says", says], cwd: "/", port: 0, host: "127.0.0.1", ...over };
};
const read = async (url: string): Promise<string> => (await fetch(url)).text();

describe("the server on record", () => {
  it("gives its place and its address to the next one", async () => {
    const built = await startServing(start("built"));
    expect(await read(built.url)).toBe("built");
    const live = await startServing(start("live", { port: Number(new URL(built.url).port), live: true }));
    expect(live.url).toBe(built.url);
    expect(await read(live.url)).toBe("live");
    expect(servingNow(dir)?.pid).toBe(live.pid);
    expect(() => process.kill(built.pid, 0)).toThrow();
  });

  it("takes the next free port when something else holds the one asked for", async () => {
    const other = createServer();
    await new Promise<void>((done) => other.listen(0, "127.0.0.1", done));
    const held = (other.address() as { readonly port: number }).port;
    const s = await startServing(start("beside", { port: held }));
    expect(Number(new URL(s.url).port)).toBeGreaterThan(held);
    expect(await read(s.url)).toBe("beside");
    other.close();
  });

  it("says why a server did not start, and keeps none on record", async () => {
    await expect(startServing(start("x", { args: [`${dir}.mjs`, "--broken"] }))).rejects.toThrow(/no such pack/);
    expect(servingNow(dir)).toBeNull();
  });
});
