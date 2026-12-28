// The beds under a page: a place's loop, the tune over it, a track out of a file (audio/player.ts).

import { expect, it } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import type { AudioSound } from "../src/game.ts";
import type { DrawnBed } from "../src/audio/player.ts";
import { BEDS, flush, loop, onHit, page, tone } from "./sound.ts";

// Two bugs. 2026-12-22: his music stopped on the press that would beat him, a second and more before the blow was seen to
// land. The Beast, 2026-12-24: under the picture that closed an act the next act's bed played already.
it("are those of what the page shows, not of where the run has got to", async () => {
  const p = page({ at: (o) => ({ act: 1, boss: o.foe !== null }), bed: (_, at) => (at.boss ? ["sea", "tune"] : ["sea"]) });
  await p.press();
  p.store.newRun("regular");
  p.strikes();
  await p.go(1500);
  p.strikes();
  expect(p.store.obs()!.foe, "beaten, and not yet seen to be").toBeNull();
  await flush();
  expect(p.beds()).toEqual([BEDS.sea, BEDS.tune]);
  await p.go(3000);
  expect(p.beds()).toEqual([BEDS.sea]);
});

// 2026-12-22: a boss's tune came in wherever the sea under it stood, 32 s into itself, and its opening was never heard.
it("a boss's tune begins at its beginning, however long the sea has played", async () => {
  const p = page({ bed: (at) => (at === "fight" ? ["sea", "tune"] : ["sea"]) });
  await p.press();
  p.world.now += 4;
  p.store.newRun("regular");
  await flush();
  expect(p.began(BEDS.tune)).toEqual([{ at: 4, from: 0 }]);
});

// 2026-12-22: leaving a boss for the title played his tune under the title's for five seconds, as long as its sea took to draw.
it("a tune goes with its page, though the next page's own sea is still being drawn", async () => {
  const calm = loop(8), theme = loop(5);
  let done = (): void => {};
  class Slow extends RecordingWorld {
    override async loop(bed: DrawnBed, rate: number) {
      if (bed === calm) await new Promise<void>((go) => (done = go));
      return super.loop(bed, rate);
    }
  }
  const p = page({ beds: { ...BEDS, calm, theme }, bed: (at) => (at === "fight" ? ["sea", "tune"] : ["calm", "theme"]) }, { world: new Slow() });
  p.store.newRun("regular");
  await p.press();
  p.store.toTitle();
  await flush();
  expect(p.beds()).toEqual([BEDS.sea, theme]);
  done();
  await flush();
  expect(p.beds()).toEqual([theme, calm]);
});

// HOLD FAST, 2026-12-27: whoever skipped the intro stood on a map without a sound for as long as its three minutes of music took to be drawn.
it("a short piece of a place's loop is drawn before it and heard until it is there, over what was heard before and over silence", async () => {
  const first = loop(8), whole = { ...loop(180), meanwhile: "first" }, more = { ...whole }, order: DrawnBed[] = []; let done = (): void => {};
  class Slow extends RecordingWorld {
    override async loop(bed: DrawnBed, rate: number) {
      order.push(bed); if (bed === whole || bed === more) await new Promise<void>((go) => (done = go));
      return super.loop(bed, rate);
    }
  }
  const at = (title: string | null, fight = "whole") => page({ beds: { ...BEDS, first, whole, more }, bed: (on) => (on === "fight" ? fight : title) }, { world: new Slow() });
  for (const title of [null, "sea"]) {
    order.length = 0; const p = at(title); await p.press(); expect(p.beds()).toEqual(title === null ? [] : [BEDS.sea]);
    p.store.newRun("regular"); await p.go(3000); expect(p.beds(), `after ${title}`).toEqual([first]); expect(order.filter((b) => b !== BEDS.sea)).toEqual([first, whole]);
    done(); await p.go(3000); expect(p.beds()).toEqual([whole]);
    // There already, it needs none.
    p.store.toTitle(); await p.go(3000); p.store.newRun("regular"); await flush(); expect(p.beds().filter((b) => b === first)).toEqual([]);
  }
  // Another whole one of the same place, for she has grown: what is heard goes on, and does not go back to the piece.
  const p = at("whole", "more"); await p.press(); done(); await p.go(3000); expect(p.beds()).toEqual([whole]);
  p.store.newRun("regular"); await p.go(3000); expect(p.beds()).toEqual([whole]); done(); await p.go(3000); expect(p.beds()).toEqual([more]);
});

// Pelagic, 2026-12-23: on a slow line the last page's music was gone in 2.6 s and the next still on its way: silence.
it("the last page's music goes on until the next one's file is here", async () => {
  let here = (): void => {};
  class Line extends RecordingWorld {
    override element(files: readonly string[]): HTMLMediaElement | null {
      const el = super.element(files)!, play = el.play.bind(el);
      return Object.assign(el, { play: () => new Promise<void>((ok) => (here = () => void play().then(ok))) });
    }
  }
  const p = page({ bed: (at) => (at === "fight" ? "track" : "sea") }, { world: new Line() });
  await p.press();
  p.store.newRun("regular");
  await p.go(5000);
  expect(p.beds()).toEqual([BEDS.sea]);
  here();
  await flush();
  expect(p.beds()).toEqual(["track.webm"]);
});

// A film, 2026-12-23: with the music at nothing a train's wheels were gone too.
it("the music's volume moves the music, and the sounds' volume a bed that is none", async () => {
  const wheels: DrawnBed = { ...loop(6), bus: "effects" }, p = page({ beds: { ...BEDS, wheels }, bed: () => ["wheels", "tune"] });
  await p.press();
  const whole = p.world.bedLevel(wheels);
  p.store.setSettings({ music: 0 });
  expect([p.world.bedLevel(wheels), p.world.bedLevel(BEDS.tune)]).toEqual([whole, 0]);
  p.store.setSettings({ music: 1, effects: 0 });
  expect(p.world.bedLevel(wheels)).toBe(0);
  expect(p.world.bedLevel(BEDS.tune)).toBeGreaterThan(0);
});

// The lead of Delve!, 2026-12-23: the quiet a game asked for came back by itself after 0.12 s, so none could follow a last blow.
it("the quiet a page asks for lasts as long as it asks, through a blow too", async () => {
  const blow: AudioSound = tone();
  let quiet = 0;
  const p = page({ sounds: { blow }, bed: () => "sea", hush: () => quiet }, { cues: onHit({ beat: "sound", sound: "blow", dip: 9 }) });
  await p.press();
  p.store.newRun("regular");
  await p.go(2000);
  const whole = p.world.bedLevel(BEDS.sea), level = (after: number) => p.world.bedLevel(BEDS.sea, p.world.now + after) / whole;
  quiet = 12;
  p.store.setSettings({ labels: true });
  p.strikes();
  await p.go(3000);
  expect(p.when(blow)).toHaveLength(1);
  expect([level(0), level(60)]).toEqual([expect.closeTo(0.25, 2), expect.closeTo(0.25, 2)]);
  quiet = 0;
  p.store.setSettings({ labels: false });
  expect(level(3)).toBeCloseTo(1, 2);
});
