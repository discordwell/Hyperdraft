// The owner's story promises it (world/under.md): "Every fight has a noise. When it is won, it stops, and one hears the birds." Songs came into
// the game on 2 January 2027, and neither the noise nor the bird shares its first moment with one.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Songs } from "../../../packages/shell/src/audio/songs.ts";
import { ACTS, BOSS } from "../audio/where.ts";

const song = (name: string): Songs[string] => ({ files: { webm: name, m4a: name }, cuts: { from: 1, to: 3, strong: 2, cuts: [0, 1, 2].map((i) => ({ samples: 480_000, webm: [i, 1], m4a: [i, 1] })) } });
/** A gain as the page's clock has it: what it is set to, and what it goes to from when on. */
class Gain {
  value = 1;
  private events: { at: number; to: number; tc: number }[] = [];
  private readonly now: () => number;
  constructor(now: () => number) { this.now = now; }
  setValueAtTime(to: number, at: number): void { this.events.push({ at, to, tc: 0 }); }
  setTargetAtTime(to: number, at: number, tc: number): void { this.events.push({ at, to, tc }); }
  linearRampToValueAtTime(to: number, at: number): void { this.events.push({ at, to, tc: 0 }); }
  cancelScheduledValues(from: number): void { this.events = this.events.filter((e) => e.at < from); }
  tick(long: number): void { const e = this.events.filter((x) => x.at <= this.now()).at(-1); if (e !== undefined) this.value = e.tc === 0 ? e.to : e.to + (this.value - e.to) * Math.exp(-long / e.tc); }
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => (vi.useRealTimers(), vi.unstubAllGlobals()));

/** A page whose songs are all here, and how loud each is as `s` seconds go by. */
async function page() {
  vi.resetModules();
  vi.stubGlobal("fetch", async (url: string) => new Response(`${[...ACTS, BOSS].indexOf(url as typeof BOSS)}`.repeat(3)));
  const { songOfPage } = await import("../audio/song.ts"), now = await import("../audio/now.ts");
  const ctx = { currentTime: 0 }, gains: Gain[] = [], plays: { song: string; from: number; till: number }[] = [];
  Object.assign(ctx, {
    createGain: () => { const gain = new Gain(() => ctx.currentTime); gains.push(gain); return { gain, connect: (n: object) => n, disconnect: () => undefined }; },
    decodeAudioData: async (b: ArrayBuffer) => [...ACTS, BOSS][Number(new TextDecoder().decode(b))],
    createBufferSource: () => { const it = { song: "", from: 0, till: Infinity }; return { set buffer(b: string) { it.song = b; }, connect: (n: object) => n, addEventListener: () => undefined, start: (at: number) => void plays.push(Object.assign(it, { from: at })), stop: (at: number) => void (it.till = at) }; },
  });
  const p = songOfPage(Object.fromEntries([...ACTS, BOSS].map((n) => [n, song(n)]))), { bed } = p;
  if (!("live" in bed) || bed.live === undefined) throw new Error("no live bed");
  return {
    ...now, stand: p.stand, begins: () => bed.live!(ctx as unknown as BaseAudioContext, {} as AudioNode, ctx.currentTime),
    /** What is heard meanwhile, every tenth of a second: a song's name, or nothing. */
    async goes(s: number): Promise<readonly string[]> {
      const heard: string[] = [];
      for (let t = 0; t < s * 10; t++) { ctx.currentTime += 0.1; gains[0]!.tick(0.1); await vi.advanceTimersByTimeAsync(100); heard.push(gains[0]!.value < 0.004 ? "" : [...new Set(plays.filter((x) => x.from <= ctx.currentTime && x.till > ctx.currentTime).map((x) => x.song))].join(" and ")); }
      return heard;
    },
    clock: () => ctx.currentTime,
  };
}

test.each([[1, false], [3, true]] as const)("a noise begins alone, and stops for nothing but its bird: in act %i, a boss's: %s", async (act, boss) => {
  const p = await page(), his = ACTS[act - 1]!, over = boss ? BOSS : his;
  p.stand({ at: "open", act, boss: false });
  p.begins();
  expect((await p.goes(8)).at(-1)).toBe(his);
  p.stands({ noise: "mower", badly: 0.1 });
  p.stand({ at: "fight", act, boss });
  expect(new Set((await p.goes(2.5)).slice(8))).toEqual(new Set([""]));
  const fight = await p.goes(12);
  expect([fight.at(-1), fight.some((x) => x.includes(" and "))]).toEqual([over, false]);
  p.stands({ badly: 0.9 });
  expect((await p.goes(6)).at(-1)).toBe(boss ? over : "");
  // It stops, and two seconds later a bird sings.
  p.wins();
  await p.goes(1);
  p.sings(p.clock() + 1);
  p.stand({ at: "open", act, boss: false });
  // The page that goes tells it once more.
  p.wins();
  expect(new Set(await p.goes(4))).toEqual(new Set([""]));
  expect((await p.goes(3.5)).at(-1)).toBe(his);
});
