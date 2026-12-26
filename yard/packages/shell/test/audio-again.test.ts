// What did not come once is asked for again (audio/player.ts, audio/takes.ts). Bug (one who played a hosted game, 2026-12-24):
// two tracks whose files did not come, the line having broken for a moment, were silent for the rest of the visit; so was a
// sound or a loop the browser could not draw once.

import { afterEach, expect, it, vi } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { BEDS, page, tone } from "./sound.ts";

/** A browser for which nothing goes until `works`. As in a real one, an element whose file did not come says no to every play, until it is given its file anew. */
class Breaks extends RecordingWorld {
  works = false;
  override element(files: readonly string[]): HTMLMediaElement | null {
    const el = super.element(files)!, play = el.play.bind(el);
    let src = el.src, broke = false;
    return Object.defineProperties(el, {
      src: { get: () => src, set: (to: string) => void ([src, broke] = [to, false]) },
      error: { get: () => (broke ? { code: 4 } : null) },
      play: { value: () => ((broke ||= !this.works) ? Promise.reject(new Error("NotSupportedError")) : play()) },
    });
  }
  override take(...a: Parameters<RecordingWorld["take"]>): ReturnType<RecordingWorld["take"]> {
    return this.works ? super.take(...a) : Promise.reject(new Error("no memory"));
  }
  override loop(...a: Parameters<RecordingWorld["loop"]>): ReturnType<RecordingWorld["loop"]> {
    return this.works ? super.loop(...a) : Promise.reject(new Error("no memory"));
  }
}
afterEach(() => void vi.useRealTimers());

it("a track comes a few seconds later by itself, and no fault is named", async () => {
  vi.useFakeTimers();
  const world = new Breaks(), p = page({ bed: () => "track" }, { world });
  await p.press();
  expect(p.beds()).toEqual([]);
  world.works = true;
  await vi.advanceTimersByTimeAsync(5000);
  expect(p.beds()).toEqual(["track.webm"]);
  expect(p.player.probe().errors).toEqual([]);
});

it("a sound and a loop are drawn again on the player's next press", async () => {
  const blow = tone(), world = new Breaks(), p = page({ sounds: { blow }, bed: () => "sea" }, { world });
  const heard = async () => {
    await p.press();
    p.player.onTouch({ sound: "blow" });
    await p.go(1000);
    return [p.when(blow).length, p.beds()];
  };
  expect(await heard()).toEqual([0, []]);
  world.works = true;
  expect(await heard()).toEqual([1, [BEDS.sea]]);
});
