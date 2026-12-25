// Delve's audio: the cue table against the engine, every sound reached, the mechanic's sounds told apart by ear, the
// beds by place and the credits made from them. The report's own rules (peaks, loudness, licences, hashes) are
// tools/audio/report.ts's, run by `pnpm audio:report --game delve`.

import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { RATE, measure } from "../../../packages/client/tools/audio/loudness.ts";
import { engineEvents } from "../../../tools/audio/events.ts";
import { auditCues, builtHere } from "../../../tools/audio/report.ts";
import { EVEN, takesApart } from "../../../tools/audio/takes.ts";
import { BEDS } from "./beds.ts";
import type { DelveSound } from "./cues.ts";
import { SOUNDS, bedFor, touchSound } from "./cues.ts";
import { PATCHES } from "./patches.ts";
import { audio } from "./table.ts";

// ---- what each sound measures as, for the tests that listen -------------------------------------------------------

/** The power spectrum of `x`, zero-padded to a power of two, by an in-place radix-2 FFT. */
function power(x: Float32Array): { readonly p: Float64Array; readonly hz: number } {
  let n = 1;
  while (n < x.length) n <<= 1;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let i = 0; i < x.length; i++) re[i] = x[i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (x.length - 1)));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(a * k);
        const wi = Math.sin(a * k);
        const xr = re[i + k + len / 2]! * wr - im[i + k + len / 2]! * wi;
        const xi = re[i + k + len / 2]! * wi + im[i + k + len / 2]! * wr;
        re[i + k + len / 2] = re[i + k]! - xr;
        im[i + k + len / 2] = im[i + k]! - xi;
        re[i + k] = re[i + k]! + xr;
        im[i + k] = im[i + k]! + xi;
      }
  }
  const p = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) p[k] = re[k]! ** 2 + im[k]! ** 2;
  return { p, hz: RATE / n };
}

/**
 * What an ear tells two short sounds apart by: brightness (the spectral centroid), length (the last 10 ms still within
 * 30 dB of the peak) and noisiness (the spectral flatness from 100 Hz to 8 kHz: a ring is near 0, a rasp near 1). Also
 * the share of the sound's energy above 88 Hz, the part a laptop's or a phone's speaker plays, and the most of it that
 * lies in any one semitone: a note has nearly half of itself in one, and air has next to nothing in each.
 */
function listen(x: Float32Array): { readonly centroid: number; readonly ms: number; readonly flatness: number; readonly above88: number; readonly note: number } {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const block = RATE / 100;
  let last = 0;
  for (let i = 0; i < x.length; i += block) {
    let m = 0;
    for (let j = i; j < Math.min(x.length, i + block); j++) m = Math.max(m, Math.abs(x[j]!));
    if (m > peak * 10 ** (-30 / 20)) last = i + block;
  }
  const { p, hz } = power(x);
  let sum = 0;
  let moment = 0;
  let above = 0;
  let logs = 0;
  let mid = 0;
  let count = 0;
  const semitones = new Map<number, number>();
  for (let k = 1; k < p.length; k++) {
    const f = k * hz;
    sum += p[k]!;
    moment += p[k]! * f;
    if (f > 88) above += p[k]!;
    const semitone = Math.round(12 * Math.log2(f / 440));
    semitones.set(semitone, (semitones.get(semitone) ?? 0) + p[k]!);
    if (f > 100 && f < 8000) {
      logs += Math.log(p[k]! + 1e-20);
      mid += p[k]! + 1e-20;
      count++;
    }
  }
  return { centroid: moment / sum, ms: (last / RATE) * 1000, flatness: Math.exp(logs / count) / (mid / count), above88: above / sum, note: Math.max(...semitones.values()) / sum };
}

const heard = new Map<string, ReturnType<typeof listen>>();
async function hear(id: DelveSound): Promise<ReturnType<typeof listen>> {
  const got = heard.get(id) ?? listen(await audio.render(id, 0));
  heard.set(id, got);
  return got;
}

// -------------------------------------------------------------------------------------------------------------------

describe("the cue table", () => {
  test("every engine event kind has a cue, and every sound a cue names has a patch", () => {
    const lines = auditCues(audio, engineEvents());
    expect(lines.filter((l) => l.problems.length > 0)).toEqual([]);
    expect(Object.keys(PATCHES).sort()).toEqual([...SOUNDS].sort());
  });

  // 2026-12-23, as asked: "with a soft tick, a little lower for a big one; the stops on the map answer the same way".
  test("a foe, a stop or a block ticks as the pointer comes to it, a big one lower, and a button does not", () => {
    const over = (kind: "thing" | "control", id: string, big?: boolean) => touchSound("over", { kind, id }, big);
    expect([over("thing", "foe:e1"), over("thing", "block:2"), over("control", "travel:s4"), over("control", "plot-s7")]).toEqual(["ui.over", "ui.over", "ui.over", "ui.over"]);
    expect([over("thing", "big:e3"), over("control", "travel:s9", true)]).toEqual(["ui.over.big", "ui.over.big"]);
    expect([over("control", "work"), over("control", "lay:3@0"), over("control", "leave")]).toEqual([null, null, null]);
  });
});

describe("the mechanic's own sounds", () => {

  // 2026-12-23, as asked: "Near death it is breath and lamp, no heart".
  test("near death one hears air and no note: a breath in, a longer one out, a little flame, all well under any blow", async () => {
    const loud = async (id: DelveSound) => measure(await audio.render(id, 0));
    const into = await hear("hero.breath.in"), out = await hear("hero.breath.out"), lamp = await hear("hero.lamp");
    for (const x of [into, out, lamp]) expect(x.note).toBeLessThan(0.2);
    expect(out.ms).toBeGreaterThan(into.ms * 1.2);
    // The one out begins half a second after the one in (client/skin/hurt.ts `STEP`): about 1.1 s in all.
    expect(into.ms).toBeLessThan(500);
    expect(Math.abs(500 + out.ms - 1100)).toBeLessThan(100);
    const blows = await Promise.all((["hit.foe", "hit.wren", "hit.guarded", "hit.light", "hit.flung", "blow.deep", "course.broke"] as const).map(loud));
    const breaths = [await loud("hero.breath.in"), await loud("hero.breath.out")], flame = await loud("hero.lamp");
    for (const blow of blows) for (const breath of breaths) {
      expect(blow.peak - breath.peak).toBeGreaterThan(15);
      expect(blow.momentary - breath.momentary).toBeGreaterThan(3);
      expect(breath.momentary - flame.momentary).toBeGreaterThan(4);
    }
  });

  // Regression (2026-12-23): one take in three of who shakes himself by the seam was 5 dB softer than its brothers.
  test("the takes of a sound are as loud as each other", async () => {
    const uneven: string[] = [];
    for (const id of SOUNDS) if ((await takesApart(id, PATCHES[id])) > EVEN) uneven.push(id);
    expect(uneven, "node tools/audio/takes.ts --game delve").toEqual([]);
  });
});

describe("the beds", () => {
  const ACTS = [1, 2, 3] as const;

  // 2026-12-23, as asked: the map, the stall and the fight sounded alike.
  test("the harp plays at a stall, and an event keeps its act's bed", () => {
    for (const act of ACTS) expect([bedFor("service", { act, boss: false }), bedFor("service", { act, boss: false, event: true })]).toEqual(["home", bedFor("run", { act, boss: false })]);
  });

  test("every bed is CC0 with its page, the file the page lists, a pinned hash and its length", () => {
    expect(new Set(BEDS.map((b) => b.id)).size).toBe(BEDS.length);
    expect(new Set(BEDS.map((b) => b.file)).size).toBe(BEDS.length);
    for (const b of BEDS) {
      expect(b.licence, b.id).toMatch(/^CC0\b/);
      expect(b.evidence, b.id).toBe(b.page.page);
      expect(b.source, b.id).toBe(b.page.file);
      expect(b.evidence, b.id).toMatch(/^https:\/\/opengameart\.org\/content\/[\w-]+$/);
      expect(b.sha256, b.id).toMatch(/^[0-9a-f]{64}$/);
      expect(b.seconds, b.id).toBeGreaterThan(30);
    }
  });

  // Regression (2026-12-23, from a film of the game): the music sank away at every turn-round, in a fight too: the meadow's by
  // 49 dB and the stair's by 38, where each track fades out and begins softly.
  test("no bed falls 10 dB under its own middle level as it turns round, but the harp, whose every phrase ends that low", () => {
    const [run, hop] = [RATE, RATE / 10];
    /** The level of each second of `x`, a tenth of a second apart, dB. */
    const levels = (x: Float32Array): number[] => Array.from({ length: Math.floor((x.length - run) / hop) + 1 }, (_, i) => 10 * Math.log10(x.subarray(i * hop, i * hop + run).reduce((a, v) => a + v * v, 0) / run + 1e-12));
    // The beds are built and not kept in git, so a checkout with none has none to hear.
    for (const b of BEDS.filter((x) => x.id !== "home" && builtHere(audio, x))) {
      const raw = execFileSync("ffmpeg", ["-v", "error", "-i", join(audio.bedDir!, `${b.file}.webm`), "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 1 << 30 });
      const x = new Float32Array(new Uint8Array(raw).buffer), span = 12 * RATE, turned = new Float32Array(2 * span);
      turned.set(x.subarray(-span), 0);
      turned.set(x.subarray(0, span), span);
      const middle = levels(x).sort((p, q) => p - q)[Math.floor((x.length - run) / hop / 2)]!;
      expect(Math.min(...levels(turned)) - middle, b.id).toBeGreaterThan(-10);
    }
  });
});
