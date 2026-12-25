// When a game's sounds are drawn. Bug (Mothlight, 2026-12-23): 271 takes drawn back to back after the first press held a
// dragged card for up to half a second in the first fight.

import { expect, it, vi } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { evened } from "../src/audio/level.ts";
import { mixOf } from "../src/audio/pick.ts";
import { spread } from "../src/audio/spread.ts";
import { Takes } from "../src/audio/takes.ts";
import type { AudioSound } from "../src/game.ts";
import type { Spared } from "../src/ui/spare.ts";
import { sparing } from "../src/ui/spare.ts";
import { flush, page, tone } from "./sound.ts";

it("they are drawn one by one, each as the page has a moment to spare, and one that is asked for at once", async () => {
  const drawn: AudioSound[] = [], waits: (() => void)[] = [], sounds = { blow: tone("effects", 3), coin: tone("effects", 2) };
  class Busy extends RecordingWorld {
    spare = () => new Promise<void>((go) => waits.push(go));
    override take(sound: AudioSound, variant: number, rate: number) { drawn.push(sound); return super.take(sound, variant, rate); }
  }
  const p = page({ sounds, bed: () => null }, { world: new Busy() });
  await p.press();
  expect(drawn).toEqual([]);
  waits.splice(0).forEach((go) => go());
  await flush();
  expect(drawn).toHaveLength(1);
  p.player.onTouch({ sound: "coin" });
  await flush();
  expect(drawn.at(-1)).toBe(sounds.coin);
  expect(p.when(sounds.coin)).toHaveLength(1);
});

// Last Train's lead, 2026-12-23: one take in three of a sound came 5 dB softer, and the others were heard as harder blows.
it("no take of a sound is heard as a harder blow than its others, and takes that are alike are left alone", () => {
  const all = [-14, -14.2, -19], heard = all.map((loud) => loud + evened(loud, all));
  expect(Math.max(...heard) - Math.min(...heard)).toBeLessThan(2.5);
  expect(evened(-14, [-14, -14])).toBe(0);
});

// Two games' runs, 2026-12-24: every take stood in the page as it is played for the page's life, 25 and 39 MB of them.
it("only the takes played last are kept laid out", async () => {
  const laid: AudioSound[] = [], sounds = Array.from({ length: 60 }, () => tone());
  class Laying extends RecordingWorld {
    override empty(...of: Parameters<RecordingWorld["empty"]>) { laid.push(of[0]); return super.empty(...of); }
  }
  const takes = new Takes(Object.fromEntries(sounds.map((s, i) => [`s${i}`, s])), new Laying(), mixOf(undefined), (why) => expect.unreachable(why));
  await takes.drawn();
  for (const id of [0, 0, ...sounds.keys(), 0]) takes.next(`s${id}`);
  expect(laid).toEqual([...sounds, sounds[0]]);
});

it("a moment to spare never comes under a finger", async () => {
  const told = new Map<string, (e: Partial<PointerEvent>) => void>(), idle: (() => void)[] = [], came = vi.fn();
  const spare = sparing({ addEventListener: (what: string, fn: never) => void told.set(what, fn), requestIdleCallback: (go: () => void) => idle.push(go) } as unknown as Spared);
  const rests = async (): Promise<void> => (idle.splice(0).forEach((go) => go()), flush());
  void spare().then(came);
  told.get("pointerdown")!({ pointerId: 1, button: 0 });
  await rests();
  await rests();
  expect(came).not.toHaveBeenCalled();
  told.get("pointerup")!({ pointerId: 1 });
  await flush();
  await rests();
  expect(came).toHaveBeenCalledTimes(1);
});

// 2026-12-24: a loop that lays its notes while it is rendered was silent from its first note on.
it("a loop drawn over several tasks sounds with the notes it lays afterwards", async () => {
  const did: string[] = [];
  const node = (name: string) => ({ connect: () => void did.push(`${name} connects`), start: () => void did.push(`${name} starts`) });
  let ctx!: BaseAudioContext, out!: AudioNode;
  await spread({ destination: {}, createGain: () => node("the loop"), createOscillator: () => node("a note") } as unknown as BaseAudioContext, (c) => {
    ctx = c;
    out = c.createGain();
    out.connect(c.destination);
  });
  const note = ctx.createOscillator();
  note.connect(out);
  note.start(1);
  expect(did).toEqual(["the loop connects", "a note connects", "a note starts"]);
});
