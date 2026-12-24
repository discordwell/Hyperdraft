// When a game's sounds are drawn (src/audio/takes.ts): one of each as the page has a moment to spare, then their other
// takes, and what is asked for at once. Regression (Mothlight, 2026-12-23): 271 takes drawn back to back after the first
// press held a dragged card for up to half a second in the first fight. And what a moment to spare is (src/ui/spare.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AudioSound, GameAudio, GameClient } from "../src/game.ts";
import { folded, unfolded } from "../src/audio/fold.ts";
import { installAudio } from "../src/audio/install.ts";
import { mixOf } from "../src/audio/pick.ts";
import type { DrawnBed } from "../src/audio/player.ts";
import { Takes } from "../src/audio/takes.ts";
import type { Spared } from "../src/ui/spare.ts";
import { sparing } from "../src/ui/spare.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};

/** A page that has a moment to spare only when it is told so, and what it has drawn, in order. */
async function page(more: Partial<GameAudio<TinyShape>> = {}) {
  const tone = (bus: AudioSound["bus"], variants: number): AudioSound => ({ bus, variants, ms: 100, level: 0, draw: () => undefined });
  const sounds = { blow: tone("effects", 3), coin: tone("effects", 2), tick: tone("ui", 2) };
  const drawn: string[] = [], waits: (() => void)[] = [];
  class Busy extends RecordingWorld {
    spare = () => new Promise<void>((go) => waits.push(go));
    override take(sound: AudioSound, variant: number, rate: number) {
      drawn.push(`${Object.entries(sounds).find(([, s]) => s === sound)![0]} ${variant}`);
      return super.take(sound, variant, rate);
    }
    override loop(bed: DrawnBed, rate: number) {
      drawn.push(`a loop of ${bed.seconds} s`);
      return super.loop(bed, rate);
    }
  }
  const world = new Busy();
  const audio: GameAudio<TinyShape> = { sounds, beds: { sea: { seconds: 6, draw: () => undefined }, calm: { seconds: 8, draw: () => undefined } }, bed: () => null, ...more };
  let press: (() => void) | null = null;
  const player = installAudio(testStore({ game: { ...tiny, audio } as GameClient<TinyShape> }).store, world, (fn) => ((press = fn), () => undefined))!;
  press!();
  await flush();
  /** The page has `n` moments to spare, one after the other. */
  const moments = async (n: number) => {
    for (let i = 0; i < n; i++) {
      for (const go of waits.splice(0)) go();
      await flush();
    }
  };
  return { world, player, drawn, moments };
}

describe("a game's sounds", () => {
  it("are drawn one by one, each as the page has a moment to spare: one of every sound, then their others; the interface's first take at once", async () => {
    const p = await page();
    expect(p.drawn).toEqual(["tick 0"]);
    await p.moments(1);
    expect(p.drawn).toEqual(["tick 0", "blow 0"]);
    await p.moments(20);
    expect(p.drawn).toEqual(["tick 0", "blow 0", "coin 0", "blow 1", "coin 1", "tick 1", "blow 2"]);
  });

  it("are drawn at once where one is asked for, and heard by the first of its takes; the others of that sound come next", async () => {
    const p = await page();
    p.world.now = 1;
    p.player.onTouch({ sound: "coin" });
    await flush();
    expect(p.drawn).toEqual(["tick 0", "coin 0"]);
    expect(p.world.started.map((s) => s.drawn)).toEqual([p.world.takes[1]]);
    await p.moments(2);
    expect(p.drawn.slice(2)).toEqual(["coin 1", "blow 0"]);
  });

  it("are each played in their turn, those that are drawn so far", async () => {
    const p = await page();
    const played: number[] = [];
    for (let at = 1; at <= 8; at++) {
      p.world.now = at;
      p.player.onTouch({ sound: "blow" });
      await flush();
      const { drawn } = p.world.started.at(-1)!;
      played.push(drawn !== null && "variant" in drawn ? drawn.variant : -1);
      if (at >= 3) await p.moments(1);
    }
    expect(played).toEqual([0, 0, 0, 1, 2, 0, 1, 2]);
  });
});

describe("a take", () => {
  // Regression (2026-12-24, over a whole run): every take stood in the page as it is played for the page's life, 25 MB in one
  // game and 39 MB in another.
  it("is kept folded but for the last played, and laid out again where it is played", async () => {
    const laid: string[] = [], sounds = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`s${i}`, { bus: "effects", variants: 1, ms: 20, level: -i, draw: () => undefined } satisfies AudioSound]));
    class Laying extends RecordingWorld {
      override empty(sound: AudioSound, variant: number, length: number, rate: number) {
        laid.push(Object.keys(sounds).find((id) => sounds[id] === sound)!);
        return super.empty(sound, variant, length, rate);
      }
    }
    const takes = new Takes(sounds, new Laying(), mixOf(undefined), (why) => expect.unreachable(why));
    await takes.drawn();
    expect(laid).toEqual([]);
    const play = (from: number, to: number) => { for (let i = from; i < to; i++) expect(Math.max(...takes.next(`s${i}`)!.buffer.getChannelData(0))).toBeGreaterThan(0); };
    play(0, 30);
    expect(laid).toEqual(Object.keys(sounds));
    play(10, 30);
    expect(laid).toHaveLength(30);
    play(0, 1);
    expect(laid.slice(30)).toEqual(["s0"]);
  });

  it("is heard as it was drawn, to 90 dB under its own peak, however soft it is", async () => {
    for (const peak of [1, 0.001]) {
      const world = new RecordingWorld(), sound: AudioSound = { bus: "effects", variants: 1, ms: 50, level: 0, draw: () => undefined };
      const drawn = await world.take(sound, 0, 48_000), x = drawn.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i]! *= peak;
      const again = unfolded(folded(drawn), world.empty(sound, 0, x.length, 48_000)).getChannelData(0);
      expect(Math.max(...x.map((v, i) => Math.abs(v - again[i]!))) / Math.max(...x.map(Math.abs))).toBeLessThan(10 ** (-90 / 20));
    }
  });

  it("that is drawn because it is asked for is heard from the buffer it was drawn in", async () => {
    const p = await page(), empty = vi.spyOn(p.world, "empty");
    p.world.now = 1;
    p.player.onTouch({ sound: "coin" });
    await flush();
    expect(p.world.started).toHaveLength(1);
    expect(empty).not.toHaveBeenCalled();
  });
});

describe("a loop", () => {
  it("is drawn beforehand as the page has a moment to spare, and at once where the page wants it", async () => {
    const p = await page();
    p.player.setBeds(["sea"], ["calm"]);
    await flush();
    expect(p.drawn).toEqual(["tick 0", "a loop of 6 s"]);
    await p.moments(1);
    expect(p.drawn).toContain("a loop of 8 s");
  });

  it("that the page turns to before that moment came is drawn then, and once", async () => {
    const p = await page();
    p.player.setBeds(["sea"], ["calm"]);
    await flush();
    p.player.setBeds(["calm"]);
    await flush();
    await p.moments(20);
    expect(p.drawn.filter((d) => d.startsWith("a loop"))).toEqual(["a loop of 6 s", "a loop of 8 s"]);
  });
});

describe("a moment to spare", () => {
  const told = new Map<string, (e: Partial<PointerEvent>) => void>();
  const frames: (() => void)[] = [];
  const w = { addEventListener: (what: string, fn: (e: Partial<PointerEvent>) => void) => void told.set(what, fn), requestAnimationFrame: (fn: () => void) => frames.push(fn) };
  /** Whether the wait asked for is over. */
  const waiting = (spare: () => Promise<void>) => {
    let over = false;
    void spare().then(() => (over = true));
    return async () => (await flush(), over);
  };
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("comes as the page is idle, and within 300 ms", async () => {
    const calls: { readonly go: () => void; readonly timeout: number }[] = [];
    const over = waiting(sparing({ ...w, requestIdleCallback: (go: () => void, { timeout }: { timeout: number }) => calls.push({ go, timeout }) } as unknown as Spared));
    expect([await over(), calls.map((c) => c.timeout)]).toEqual([false, [300]]);
    calls[0]!.go();
    expect(await over()).toBe(true);
  });

  it("comes behind a frame in a browser that does not say when it is idle, and in one that draws none within 300 ms", async () => {
    const spare = sparing(w as unknown as Spared);
    for (const drawn of [true, false]) {
      const over = waiting(spare);
      expect(await over()).toBe(false);
      if (drawn) frames.splice(0).forEach((go) => go());
      await vi.advanceTimersByTimeAsync(drawn ? 1 : 299);
      expect(await over(), String(drawn)).toBe(drawn);
      await vi.advanceTimersByTimeAsync(1);
      expect(await over()).toBe(true);
    }
  });

  it("does not come while a finger is down, or a button, and comes once the last is up", async () => {
    const calls: (() => void)[] = [];
    const spare = sparing({ ...w, requestIdleCallback: (go: () => void) => calls.push(go) } as unknown as Spared);
    const idle = () => calls.splice(0).forEach((go) => go());
    const over = waiting(spare);
    told.get("pointerdown")!({ pointerId: 1, button: 0 });
    idle();
    expect(await over(), "one that came down while it waited").toBe(false);
    told.get("pointerdown")!({ pointerId: 2, button: 0 });
    told.get("pointerup")!({ pointerId: 1 });
    await flush();
    idle();
    expect(await over()).toBe(false);
    told.get("pointercancel")!({ pointerId: 2 });
    await flush();
    idle();
    expect(await over()).toBe(true);
    // The second button opens a menu, and its going up is not told.
    told.get("pointerdown")!({ pointerId: 1, button: 2 });
    const next = waiting(spare);
    idle();
    expect(await next()).toBe(true);
  });
});
