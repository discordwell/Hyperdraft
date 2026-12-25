// Which copy of a tune is heard on a slow line, and when each is asked for. Regression (the live page on a line of 90 KB a
// second, 2026-12-24): the first fight's tune, 2.1 MB, was asked for as the fight opened, so all of the opening and the
// first cards went without music.

import { afterEach, beforeEach, expect, it, vi } from "vitest";

let slow = true;
vi.mock("../../../shell/src/art/line.ts", () => ({ slowLine: () => slow }));

/** Every media element that was given a file, by its tune and which copy it is, and which of them plays. */
let files: { name: string; el: FakeAudio }[] = [];
class FakeAudio {
  paused = true;
  readyState = 0;
  error = null;
  currentTime = 1;
  set src(url: string) { files.push({ name: `${url.includes("/lean/") ? "lean" : "whole"} ${/([a-z-]+?)(?:-[0-9a-f]{8})?\.webm/.exec(url)![1]}`, el: this }); }
  load(): void {}
  addEventListener(): void {}
  pause(): void { this.paused = true; }
  play = async (): Promise<void> => void (this.paused = false);
}
const asked = (): readonly string[] => files.map((f) => f.name);
const plays = (): readonly string[] => files.filter((f) => !f.el.paused).map((f) => f.name);

/** A context whose nodes take whatever is done to them. */
const param = new Proxy({ value: 0 }, { get: (t, k) => (k === "value" ? 0 : () => t), set: () => true });
const node: unknown = new Proxy({}, { get: (_, k) => (k === "connect" ? () => node : k === "disconnect" || k === "start" || k === "stop" ? () => {} : param), set: () => true });
class FakeContext {
  state = "running";
  currentTime = 0;
  destination = node;
  suspend = async (): Promise<void> => {};
  resume = async (): Promise<void> => {};
  constructor() {
    return new Proxy(this, { get: (t, k) => (k in t ? t[k as keyof FakeContext] : () => node) });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  [files, slow] = [[], true];
  const kept = new Map<string, string>();
  const stubs = { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }, document: { images: [], createElement: () => ({ canPlayType: () => "probably" }) }, navigator: {}, Audio: FakeAudio, AudioContext: FakeContext, fetch: async () => ({ ok: true, json: async () => ({ beds: { moil: ["webm", "m4a"], "stay-around": ["webm", "m4a"] } }) }) };
  for (const [name, it] of Object.entries(stubs)) vi.stubGlobal(name, it);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A page that was pressed, with its opening's one picture and its first fight's still to come. */
async function opening() {
  vi.resetModules();
  files = [];
  const { AudioEngine } = await import("../../src/audio/engine.ts"), { ahead } = await import("../../src/shared/assets/ahead.ts"), { openingErrands, openingTold } = await import("../../src/shared/app/opening-first.ts");
  const { DEFAULT_SETTINGS } = await import("../../src/shared/session/save.ts");
  const engine = new AudioEngine(DEFAULT_SETTINGS);
  engine.draw = () => {};
  let fightCame = () => {};
  ahead.want([{ name: "the fight", go: () => new Promise<void>((r) => (fightCame = r)) }], []);
  openingErrands(["a panel"], true);
  engine.unlock();
  const music = async (id: "moil" | "stay-around") => { engine.setBeds({ music: id, ambience: null, rain: false }); await vi.advanceTimersByTimeAsync(3000); };
  return { music, told: async () => { openingTold(); await vi.advanceTimersByTimeAsync(0); }, fight: async () => { fightCame(); await vi.advanceTimersByTimeAsync(200); } };
}

it("on a slow line a tune's lean copy is heard once the opening's pictures are here, and the whole one from its next time on", async () => {
  const page = await opening();
  await page.music("moil");
  expect(asked()).toEqual([]);
  await page.told();
  expect([asked(), plays()]).toEqual([["lean moil"], ["lean moil"]]);
  await page.fight();
  expect([asked(), plays()]).toEqual([["lean moil", "whole moil"], ["lean moil"]]);
  for (const f of files) f.el.readyState = 4;
  await page.music("stay-around");
  await page.music("moil");
  expect(plays()).toEqual(["whole moil"]);
  // The next visit has it.
  const next = await opening();
  await next.music("moil");
  await next.told();
  await next.fight();
  expect(asked()).toEqual(["whole moil"]);
}, 60_000);

it("on a line that is not slow only the whole one is asked for", async () => {
  slow = false;
  const page = await opening();
  await page.music("moil");
  await page.told();
  await page.fight();
  expect([asked(), plays()]).toEqual([["whole moil"], ["whole moil"]]);
}, 60_000);
