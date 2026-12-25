// The music and the line it comes over (audio/player.ts): a track's file is megabytes long, and what one sees comes first.
// Bug (a game's lead, on a line of 130 KB a second, 2026-12-24): the first press on the title asked for three tracks at
// once, and the one he stood in came last, thirteen seconds after the press.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { AudioPlayer } from "../src/audio/player.ts";
import type { GameAudio } from "../src/game.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const track = (name: string, more: object = {}) => ({ files: [name], ...more });
const TABLE: GameAudio<TinyShape> = { sounds: {}, beds: { title: track("title"), map: track("map"), fight: track("fight"), boss: track("boss") }, event: () => null, beat: () => null, at: () => ({ act: 1, boss: false }), bed: () => null, loads: "wanted" };

/** A line over which a track comes once the test says so, and a page that waits for so many pictures. */
class Line extends RecordingWorld {
  pictures = 0;
  readonly tracks = new Map<string, { readonly on: () => boolean; readonly here: () => void }>();
  calm = async (): Promise<void> => {
    do await new Promise((on) => setTimeout(on, 100));
    while (this.busy());
  };
  busy = (): boolean => this.pictures > 0;
  after = (): Promise<void> => Promise.resolve();
  override element(files: readonly string[]): HTMLMediaElement | null {
    let src = files[0]!, waiting: { readonly ok: () => void; readonly no: (e: Error) => void } | null = null;
    const el = {
      networkState: 3, readyState: 0, error: null, currentTime: 0, paused: true, loop: true, preload: "auto",
      get src() { return src; },
      set src(url: string) { src = url; el.networkState = 2; },
      removeAttribute: () => void (src = ""),
      load: () => {
        waiting?.no(new Error("AbortError"));
        waiting = null;
        Object.assign(el, { networkState: src === "" ? 0 : 2, readyState: 0, paused: true });
      },
      play: () => {
        el.paused = false;
        return el.readyState > 2 ? Promise.resolve() : new Promise<void>((ok, no) => (waiting = { ok, no }));
      },
      pause: () => void (el.paused = true),
    };
    this.tracks.set(src, { on: () => el.networkState === 2 && src !== "", here: () => (Object.assign(el, { readyState: 4, networkState: 1 }), waiting?.ok(), void (waiting = null)) });
    return el as unknown as HTMLMediaElement;
  }
  /** Which tracks are on their way now. */
  coming = (): readonly string[] => [...this.tracks].flatMap(([name, t]) => (t.on() ? [name] : []));
}
const after = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms);

/** A page he has pressed once; `on(bed, ahead)`: it turns to one with this music, and those of the pages ahead. */
async function page(bed: string, ahead: readonly string[] = [], table = TABLE) {
  const world = new Line(), player = new AudioPlayer<TinyShape>(table, world, testStore({ game: tiny }).store.getSnapshot().shell.settings);
  const on = (id: string, next: readonly string[] = []): void => player.setBeds([id], [], null, next);
  on(bed, ahead);
  player.unlock();
  await after(150);
  return { world, on, here: async (name: string) => (world.tracks.get(name)!.here(), after(300)), heard: () => player.probe().beds.filter((b) => b.playing).map((b) => b.id) };
}
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("the track one stands in comes alone; one left before it was heard is let go; those of the pages ahead come after it, one at a time", async () => {
  const p = await page("title", ["fight"]);
  expect(p.world.coming()).toEqual(["title"]);
  p.on("map", ["fight", "boss"]);
  await after(150);
  expect(p.world.coming()).toEqual(["map"]);
  await p.here("map");
  expect(p.heard()).toEqual(["map"]);
  expect(p.world.coming()).toEqual(["fight"]);
  await p.here("fight");
  expect(p.world.coming()).toEqual(["boss"]);
});

it("a page's pictures have the line first, and the track that was on its way comes after them", async () => {
  const p = await page("title");
  p.world.pictures = 3;
  p.on("title");
  await after(5000);
  expect(p.world.coming()).toEqual([]);
  p.world.pictures = 0;
  await after(150);
  expect(p.world.coming()).toEqual(["title"]);
  await p.here("title");
  expect(p.heard()).toEqual(["title"]);
});

it("no track waits for good for what never comes", async () => {
  const p = await page("tune", [], { ...TABLE, beds: { tune: track("tune", { after: () => new Promise(() => {}) }) } });
  expect(p.world.coming()).toEqual([]);
  await after(20_500);
  expect(p.world.coming()).toEqual(["tune"]);
});
