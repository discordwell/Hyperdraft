// `yard film` on a page whose times are known (film/check.html). After the press a box jumps in at 100 ms, another slides
// from 400 to 900, a tone of 440 Hz sounds at 500 for 200, and at 1200 nothing answers for 120. The page also tries to send
// something by every way there is, and nothing of it may leave the browser.

import { execFile } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { type Server, createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, expect, it } from "vitest";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const NAME = "zz-film-test";
const OUT = join(YARD, "loops/.cache", NAME);
let server: Server;
const asked: string[] = [];

type Moment = {
  readonly jumps: readonly { readonly ms: number }[];
  readonly movements: readonly { readonly from: number; readonly to: number }[];
  readonly sounds: readonly object[];
  readonly frames: { readonly longOnes: readonly { readonly ms: number }[] };
};

beforeAll(async () => {
  const page = readFileSync(join(YARD, "harness/film/check.html"));
  server = createServer((q, r) => {
    asked.push(q.method!);
    r.setHeader("content-type", "text/html");
    r.end(q.url === "/" ? page : "");
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
});
afterAll(() => {
  server.close();
  rmSync(OUT, { recursive: true, force: true });
});

/** Not spawnSync: the page is served from this process. */
const film = (...args: readonly string[]): Promise<string> =>
  new Promise((ok, no) => execFile(process.execPath, [join(YARD, "harness/bin/yard.ts"), "film", ...args], { encoding: "utf8" }, (e, out, err) => (e === null ? ok(out) : no(new Error(`${out}${err}`)))));

it("says when a page moved and sounded after a press, and lets nothing out", { timeout: 170_000 }, async () => {
  await film("start", NAME, `http://127.0.0.1:${(server.address() as AddressInfo).port}/`, "--plain", "--fresh");
  await film("moment", NAME, "press", 'click("Press me")', "--for", "1800");
  await film("stop", NAME);
  const m = JSON.parse(readFileSync(join(OUT, "film/press.json"), "utf8")) as Moment;
  const near = (ms: number, more: number) => expect.toSatisfy((x: number) => Math.abs(x - ms) <= more, `within ${more} ms of ${ms}`) as number;

  expect(m.jumps.map((j) => j.ms)).toEqual([near(120, 50)]);
  expect(m.movements.at(-1)).toMatchObject({ from: near(430, 60), to: near(920, 60) });
  expect(m.sounds).toEqual([expect.objectContaining({ ms: near(505, 40), hz: 440, length: 200 })]);
  expect(m.frames.longOnes[0]).toMatchObject({ ms: near(1315, 60) });
  expect(new Set(asked)).toEqual(new Set(["GET"]));
});
