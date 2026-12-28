// Whether a page is heard: what a browser asks for before it lets one, and what a player has said about it.

import { describe, expect, it } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import type { AudioSound } from "../src/game.ts";
import { BEDS, flush, loop, page, tone } from "./sound.ts";

const BLOW = tone();
const GAME = { sounds: { blow: BLOW }, event: (e: { readonly e: string }) => (e.e === "hit" ? "blow" : null), bed: () => "track" } as const;

/** A world whose files play as the test says: `plays` answers for each asking in turn. */
class Files extends RecordingWorld {
  private readonly plays: (own: () => Promise<void>) => Promise<void>;
  private readonly paused: () => void;
  constructor(plays: (own: () => Promise<void>) => Promise<void>, paused: () => void = () => {}) {
    super();
    this.plays = plays;
    this.paused = paused;
  }
  override element(files: readonly string[]): HTMLMediaElement | null {
    const el = super.element(files)!, [play, pause] = [el.play.bind(el), el.pause.bind(el)];
    return Object.assign(el, { play: () => this.plays(play), pause: () => (pause(), this.paused()) });
  }
}

it("nothing is heard before the first press, with the sound off or while the page is hidden; music and blows are otherwise", async () => {
  const p = page(GAME);
  p.store.newRun("regular");
  await flush();
  p.strikes();
  await p.go(1500);
  expect([p.world.started, p.beds()]).toEqual([[], []]);
  await p.press();
  expect(p.beds()).toEqual(["track.webm"]);
  p.store.newRun("regular");
  p.strikes();
  await p.go(1500);
  expect(p.when(BLOW)).toHaveLength(1);
  await p.show(false);
  expect(p.beds()).toEqual([]);
  await p.show(true);
  expect(p.beds()).toEqual(["track.webm"]);
  p.store.setSettings({ sound: false });
  p.store.newRun("regular");
  p.strikes();
  await p.go(1500);
  expect(p.beds()).toEqual([]);
  expect(p.when(BLOW), "no other than the one before").toHaveLength(1);
});

// The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button".
it("off is off at once for all that is heard, and on again it comes in from nothing", async () => {
  const p = page({ ...GAME, bed: () => "sea" });
  await p.press(); await p.go(3000);
  const heard = p.world.bedLevel(BEDS.sea, p.world.now); expect(heard).toBeGreaterThan(0);
  p.store.setSettings({ sound: false }); const off = p.world.now;
  expect(p.world.bedLevel(BEDS.sea, off + 0.03)).toBe(0);
  await p.go(2000); p.store.setSettings({ sound: true }); const on = p.world.now;
  const [first, half, all] = [0.02, 0.25, 0.6].map((t) => p.world.bedLevel(BEDS.sea, on + t)) as [number, number, number];
  expect(first).toBeLessThan(0.1 * heard); expect(half).toBeGreaterThan(first); expect(all).toBeCloseTo(heard, 5);
});

describe("the page's music", () => {
  // 2026-12-23: hidden while its track was still coming down the line, a page held it for broken and had no music again.
  it("is heard as the page shows again, where it was still loading as it was hidden", async () => {
    let cut = (_: Error): void => {}, first = true;
    const p = page(GAME, { world: new Files((own) => (first ? ((first = false), new Promise((_, no) => (cut = no))) : own()), () => cut(new Error("AbortError: The play() request was interrupted by a call to pause()."))) });
    await p.press();
    await p.show(false);
    await p.show(true);
    expect(p.beds()).toEqual(["track.webm"]);
  });

  it("is heard from the next press on, where the browser refused it", async () => {
    let refuses = true;
    const p = page(GAME, { world: new Files((own) => (refuses ? Promise.reject(new Error("NotAllowedError")) : own())) });
    await p.press();
    expect(p.beds()).toEqual([]);
    refuses = false;
    await p.press();
    expect(p.beds()).toEqual(["track.webm"]);
  });

  // 2026-12-24: on a slow line he presses the title seconds before the script stands, and the story was silent until he
  // pressed again.
  it("is heard on a page he pressed before its script stood", async () => {
    const world = Object.assign(new RecordingWorld(), { pressed: () => true });
    page({ bed: () => "sea" }, { world });
    await flush();
    expect(world.bedsHeard()).toEqual([BEDS.sea]);
  });
});

// 2026-12-23 and 24: the first press, often the first card lifted, stood still for 57 to 228 ms while the machine was asked
// for its sound; and with a loop under its title it was heard 430 to 840 ms late.
it("the first press finds the sound made: loops, takes and context, those of the interface first, and once no picture is awaited", async () => {
  const drawn: string[] = [];
  let calm = (): void => {};
  class Busy extends RecordingWorld {
    calm = () => new Promise<void>((go) => (calm = go));
    override take(sound: AudioSound, variant: number, rate: number) { drawn.push(sound.bus); return super.take(sound, variant, rate); }
    override loop(bed: ReturnType<typeof loop>, rate: number) { drawn.push("loop"); return super.loop(bed, rate); }
  }
  const p = page({ sounds: { blow: BLOW, tick: tone("ui"), knock: tone("ui") }, bed: () => "sea" }, { world: new Busy() });
  await flush();
  expect(drawn).toEqual([]);
  calm();
  await flush();
  expect([drawn.slice(0, 3), p.world.contexts, p.world.started]).toEqual([["ui", "ui", "loop"], 1, []]);
  const made = drawn.length;
  await p.press();
  expect([p.beds(), drawn.length, p.world.contexts]).toEqual([[BEDS.sea], made, 1]);
});
