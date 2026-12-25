// Delve's audio: the cue table against the engine, every sound reached, the mechanic's sounds told apart by ear, the
// beds by place and the credits made from them. The report's own rules (peaks, loudness, licences, hashes) are
// tools/audio/report.ts's, run by `pnpm audio:report --game delve`.

import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { RATE, measure } from "../../../packages/client/tools/audio/loudness.ts";
import { OfflineAudioContext } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { Beat, PageKind } from "../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../packages/shell/src/game.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { engineEvents } from "../../../tools/audio/events.ts";
import { auditCues, builtHere } from "../../../tools/audio/report.ts";
import { EVEN, takesApart } from "../../../tools/audio/takes.ts";
import { foeId } from "../content/foes.ts";
import { RAVENOUS, RISE } from "../content/statuses.ts";
import { nightBeats } from "../client/nights.ts";
import type { DelveEvent } from "../client/shape.tsx";
import type { FoeSign } from "../mechanics/types.ts";
import { COURSE, COURSE_EVENTS, NOISE, NOISE_EVENTS } from "../mechanics/types.ts";
import { BEDS } from "./beds.ts";
import { CREDITS, credits } from "./credits.ts";
import type { DelveSound } from "./cues.ts";
import { MINERS, drawMiners, strokesOf, type MinersId } from "./miners.ts";
import { CUES, PAGE_BEDS, SOUNDS, TIMED, beatSound, bedFor, farSound, fireSound, minersFor, pageSound, soundOf, touchSound } from "./cues.ts";
import { PATCHES } from "./patches.ts";
import { audio } from "./table.ts";

const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const PLAYER = { unit: "player" };
const FOE = { unit: "enemy", uid: 1 };
const card = (from: string, to: string): Beat => ({ beat: "card", uid: 1, from, to });

const sign = (kind: FoeSign["kind"]) => ev({ e: "mech", by: COURSE, ev: "sign", n: 1, about: { own: { foe: 1, kind, on: { block: 0 } } } });

/** What a night at the bunk asks for by its own beats: asleep, at the forge, with a card on the fire. */
const AT_NIGHT = ["hp", "cardUpgraded", "cardRemoved"].flatMap((given) =>
  cuesOf([{ block: "day", label: "", children: [ev({ e: given, delta: 3 }), ev({ e: "day" })] as unknown as DelveEvent[] }])
    .flatMap((cue) => nightBeats(cue, "lively") ?? [])
    .flatMap((b) => (b.beat === "sound" ? [b.sound] : [])),
);

/** One event for every branch of `soundOf`, and one of every kind the table gives a list. */
const EVENTS: readonly GameEvent[] = [
  ev({ e: "cardMoved", card: 1, from: "unseen", to: "hand", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "hand", to: "discard", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "resolving", to: "exhausted", index: 0 }),
  ev({ e: "hit", target: FOE, amount: 6, attack: true, absorbed: 0 }),
  ev({ e: "hit", target: PLAYER, amount: 6, attack: true, absorbed: 0 }),
  ev({ e: "hit", target: PLAYER, amount: 6, attack: true, absorbed: 6 }),
  ev({ e: "hp", unit: PLAYER, delta: 3, after: 30, cause: "heal" }),
  ev({ e: "block", unit: PLAYER, delta: 5, after: 5 }),
  ev({ e: "status", unit: FOE, status: RISE, delta: 2, after: 2 }),
  ev({ e: "status", unit: FOE, status: RAVENOUS, delta: 1, after: 1 }),
  ev({ e: "status", unit: FOE, status: "vulnerable", delta: 1, after: 1 }),
  ...Object.keys(COURSE_EVENTS).map((k) => ev({ e: "mech", by: COURSE, ev: k, n: 1 })),
  ...[0, 1, 2, 7].map((n) => ev({ e: "mech", by: COURSE, ev: "fired", n })),
  sign("frost"),
  ...Object.keys(NOISE_EVENTS).map((k) => ev({ e: "mech", by: NOISE, ev: k, n: 1 })),
  ev({ e: "arrived", enemy: 1, def: foeId("wolf"), hp: 12, cast: null, from: null }),
  ev({ e: "arrived", enemy: 2, def: foeId("stowe"), hp: 600, cast: null, from: null }),
  ev({ e: "defeated", enemy: 1, how: "killed" }),
  ev({ e: "defeated", enemy: 1, how: "fled" }),
  ev({ e: "encounterEnded", result: "victory", way: null, turn: 3 }),
  ev({ e: "runEnded", result: "won" }),
  ev({ e: "runEnded", result: "lost" }),
  ...Object.entries(CUES).flatMap(([kind, cue]) => (Array.isArray(cue) ? [ev({ e: kind })] : [])),
];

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

/**
 * Two sounds an ear tells apart: half an octave apart in brightness, or one half as long again as the other, or one
 * three times as noisy.
 */
function apart(a: ReturnType<typeof listen>, b: ReturnType<typeof listen>): boolean {
  return Math.abs(Math.log2(a.centroid / b.centroid)) >= 0.5 || Math.max(a.ms, b.ms) / Math.max(10, Math.min(a.ms, b.ms)) >= 1.5 || Math.abs(Math.log10(a.flatness / b.flatness)) >= 0.5;
}

// -------------------------------------------------------------------------------------------------------------------

describe("the cue table", () => {
  test("every engine event kind has a cue, and every sound a cue names has a patch", () => {
    const lines = auditCues(audio, engineEvents());
    expect(lines.filter((l) => l.problems.length > 0)).toEqual([]);
    expect(Object.keys(PATCHES).sort()).toEqual([...SOUNDS].sort());
  });

  test("a listed cue is one sound, and it is what the kind plays", () => {
    for (const [kind, cue] of Object.entries(CUES)) {
      if (!Array.isArray(cue)) continue;
      expect(cue, kind).toHaveLength(1);
      expect(soundOf(ev({ e: kind })), kind).toBe(cue[0]);
    }
  });

  test("every patch is played by some event or beat, a page that turns, her walk, a press, a hand at the stall or a night at the bunk: none is left over", () => {
    // The beats' own (client/beats.tsx, client/nights.ts): a card taken out, and a night at the bunk.
    const played = new Set<string>([...TIMED, "card.remove", ...AT_NIGHT]);
    for (const e of EVENTS) {
      const s = soundOf(e);
      if (s !== null) played.add(s);
    }
    for (const b of [card("hand", "block:2"), card("block:2", "hand"), { beat: "arrive", who: "foe:1", from: "right" }] as const) {
      const s = beatSound(b);
      if (s !== null) played.add(s);
    }
    for (const a of PAGE_KINDS) for (const b of PAGE_KINDS) if (a !== b) played.add(pageSound(a, b) ?? "ui.full");
    // Who comes into a fight is heard by the beats of his own coming (client/blow-sounds.ts `arrivesAs`).
    for (const s of ["foe.arrive", "foe.paw", "foe.boot"] as const) played.add(s);
    // Asked for by the client's own beats: her steps over the map (client/walk.tsx), what is taken at a reward (client/taken.tsx), what the dark hears (client/heard.ts) and the next act as its first page comes (client/beats.tsx).
    for (const s of ["act.deeper", "walk.step", "card.take", "card.pass", "noise.heard", "noise.mark"] as const) played.add(s);
    // Asked for by the client's own beats, as what is paid at a stall gets where it goes (client/stall-times.ts).
    for (const s of ["stall.slot", "stall.coin", "stall.mill"] as const) played.add(s);
    played.add("ui.purse");
    for (const what of ["over", "down", "press", "lift", "back", "refused"] as const) for (const kind of ["card", "control"] as const) played.add(touchSound(what, { kind, id: "settings" }) ?? "ui.full");
    // What comes in on the page after a fight won (client/won.tsx).
    for (const s of ["gold.lands", "ore.lands", "card.laid", "slab.stands"] as const) played.add(s);
    played.add(touchSound("over", { kind: "card", id: "3001", zone: "shop" }) ?? "ui.full");
    for (const id of ["foe:e1", "big:e3"]) played.add(touchSound("over", { kind: "thing", id }) ?? "ui.full");
    // Nobody asks for the night's (client/audio.ts `far`).
    for (const act of [1, 2, 3]) for (let n = 0; n < 4; n++) played.add(farSound("run", { act, boss: false }, n)!);
    // A card's own, by the act she does for it (client/blow-sounds.ts).
    for (const s of ["pat.stone", "grease.rubs"] as const) played.add(s);
    // A blow's own, asked for by the client's beats (client/blow-sounds.ts).
    expect(SOUNDS.filter((s) => !played.has(s) && !/^(swing|wind|body|move|king)\.|^hit\.(light|flung)$|^blow\.deep$/.test(s))).toEqual([]);
  });

  test("a press is heard by what it does where that has a sound of its own, and as a press where it has none", () => {
    for (const id of ["takeCard:pick", "travel:s4", "lay:3@0"]) expect(touchSound("down", { kind: "control", id }), id).toBeNull();
    for (const id of ["start", "new-run", "skipCard", "leave", "work"]) expect(touchSound("down", { kind: "control", id }), id).toBe("ui.press");
  });

  test("one of the King's miners knocks now and then on the map, and on no other page", () => {
    for (const act of [1, 2, 3]) {
      const over = (page: PageKind, at = {}) => Array.from({ length: 12 }, (_, n) => farSound(page, { act, boss: false, ...at }, n)), map = over("run");
      expect(map.filter((s) => s === "far.knock")).toHaveLength(4);
      expect(new Set(map)).toEqual(new Set([...over("reward"), "far.knock"]));
      for (const page of ["title", "newRun", "reward", "rest"] as const) expect(over(page), page).not.toContain("far.knock");
      expect(over("service", { event: true })).toEqual(over("reward"));
    }
  });

  // 2026-12-23: in a fight only the King's miners are heard, for they stop after the last blow; at a stall only the harp.
  test("something is heard far off on the title, the map, a reward and at the bunk, and nothing in a fight or at a stall", () => {
    for (const page of ["title", "newRun", "run", "reward", "rest"] as const) for (const act of [null, 1, 2, 3]) for (let n = 0; n < 5; n++) expect(farSound(page, { act, boss: false }, n), page).toMatch(/^far\./);
    expect(farSound("service", { act: 1, boss: false, event: true }, 0), "an event").toBe("far.owl");
    for (const page of ["fight", "service", "ending"] as const) for (const act of [1, 2, 3]) expect(farSound(page, { act, boss: false }, 0), page).toBeNull();
  });

  // 2026-12-23, as asked: "with a soft tick, a little lower for a big one; the stops on the map answer the same way".
  test("a foe, a stop or a block ticks as the pointer comes to it, a big one lower, and a button does not", () => {
    const over = (kind: "thing" | "control", id: string, big?: boolean) => touchSound("over", { kind, id }, big);
    expect([over("thing", "foe:e1"), over("thing", "block:2"), over("control", "travel:s4"), over("control", "plot-s7")]).toEqual(["ui.over", "ui.over", "ui.over", "ui.over"]);
    expect([over("thing", "big:e3"), over("control", "travel:s9", true)]).toEqual(["ui.over.big", "ui.over.big"]);
    expect([over("control", "work"), over("control", "lay:3@0"), over("control", "leave")]).toEqual([null, null, null]);
  });

  test("a silent kind plays nothing, and the course's narration and the snap are heard through their own events", () => {
    for (const [kind, cue] of Object.entries(CUES)) if (cue === "silent") expect(soundOf(ev({ e: kind })), kind).toBeNull();
    for (const k of ["unfired", "snapped"]) expect(soundOf(ev({ e: "mech", by: COURSE, ev: k, n: 1 })), k).toBeNull();
    expect(soundOf(ev({ e: "mech", by: NOISE, ev: "arrived", n: 1 }))).toBeNull();
  });

  test("a foe's frost is heard as it freezes a block; a sign with no sound of its own is silent", () => {
    expect([sign("frost"), sign("stretch")].map(soundOf)).toEqual(["course.frost", null]);
  });
});

describe("the mechanic's own sounds", () => {
  test("a block fires in its card's material: wood, then stone (the starter's tier), then metal from salt-iron up", () => {
    expect([0, 1, 2, 3, 9].map(fireSound)).toEqual(["fire.wood", "fire.stone", "fire.metal", "fire.metal", "fire.metal"]);
    expect(soundOf(ev({ e: "mech", by: COURSE, ev: "fired", n: 1 }))).toBe("fire.stone");
  });

  test("laying a card on a block and lifting it off are heard through the shell's card beats, each its own sound", () => {
    expect(beatSound(card("hand", "block:0"))).toBe("row.lay");
    expect(beatSound(card("block:4", "hand"))).toBe("row.lift");
    expect(beatSound(card("block:1", "beside"))).toBe("course.beside");
    expect(beatSound(card("draw", "hand"))).toBe("card.draw");
  });

  // The groups a player hears side by side: the hand, a Work as it fires block by block, and the forge's room between
  // fights. Each sound in a group is told apart from every other in it.
  const NEIGHBOURS: Readonly<Record<string, readonly DelveSound[]>> = {
    "the hand": ["row.lay", "row.lift", "card.draw"],
    "a Work": ["fire.wood", "fire.stone", "fire.metal", "course.dug", "course.quiet", "course.rang", "course.loosed", "course.walled", "course.built", "course.nothing", "course.beside", "course.shied", "course.stoned", "course.flat", "course.broke", "hit.foe", "hit.guarded"],
    "a card of its own": ["pat.stone", "grease.rubs", "fire.wood", "fire.stone", "fire.metal", "swing.pick", "course.toppled", "course.broke", "course.dug", "course.mended", "course.walled", "row.lay", "hit.foe", "guard.up"],
    "between fights": ["forge.raise", "card.gain", "keepsake.take", "kit.take", "ore.pay"],
    "a fight won": ["gold.lands", "ore.lands", "course.dug", "slab.stands", "course.broke", "card.take", "walk.step"],
    "Wren near death": ["hero.breath.in", "hero.breath.out", "hero.lamp"],
    "far off": ["far.owl", "far.drip", "far.stone", "far.knock"],
    "what lives at the stall": ["stall.sways", "stall.cloth", "dog.tag", "dog.tail", "stall.lift", "stall.coin"],
    "the stall": ["stall.lift", "stall.slot", "stall.coin", "stall.mill", "card.gain", "keepsake.take"],
  };
  for (const [group, ids] of Object.entries(NEIGHBOURS))
    test(`each sound of ${group} differs from its neighbours by ear`, async () => {
      const alike: string[] = [];
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) if (!apart(await hear(ids[i]!), await hear(ids[j]!))) alike.push(`${ids[i]} ~ ${ids[j]}`);
      expect(alike).toEqual([]);
    });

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

  test("every sound carries above the bass a small speaker cannot play: a third of its energy over 88 Hz", async () => {
    const lost: string[] = [];
    for (const id of SOUNDS) if ((await hear(id)).above88 < 1 / 3) lost.push(id);
    expect(lost).toEqual([]);
  });
});

describe("the beds", () => {
  const ACTS = [1, 2, 3] as const;
  const RUN_PAGES: readonly PageKind[] = ["run", "fight", "reward"];

  test("each act's place has its own bed, on every page of the run, and every boss's fight the bosses' bed", () => {
    const byAct = ACTS.map((act) => new Set(RUN_PAGES.map((page) => bedFor(page, { act, boss: false }))));
    expect(byAct.map((s) => [...s])).toEqual([["meadow"], ["stair"], ["old-country"]]);
    for (const act of ACTS) expect(bedFor("fight", { act, boss: true })).toBe("boss");
  });

  test("home plays on the title, a new run and a rest; the ending on the ending", () => {
    for (const page of ["title", "newRun", "rest"] as const) for (const act of [null, 1, 3]) expect(bedFor(page, { act, boss: false })).toBe("home");
    expect(bedFor("ending", { act: 3, boss: false })).toBe("ending");
  });

  // 2026-12-23, as asked: the map, the stall and the fight sounded alike.
  test("the harp plays at a stall, and an event keeps its act's bed", () => {
    for (const act of ACTS) expect([bedFor("service", { act, boss: false }), bedFor("service", { act, boss: false, event: true })]).toEqual(["home", bedFor("run", { act, boss: false })]);
  });

  test("the King's miners hammer under a fight, nearer in a harder one, and nowhere else", () => {
    for (const act of ACTS) {
      expect([minersFor("fight", { act, boss: false }), minersFor("fight", { act, boss: false, hard: true }), minersFor("fight", { act, boss: true })]).toEqual(["miners.far", "miners.near", null]);
      for (const page of PAGE_KINDS) if (page !== "fight") expect(minersFor(page, { act, boss: false }), page).toBeNull();
    }
  });

  test("the far miners strike seldom and softly, the near ones oftener and louder, and every stroke rings out inside the loop", async () => {
    const heard = async (id: MinersId) => {
      const ctx = new OfflineAudioContext(2, MINERS.rate * (MINERS.seconds + MINERS.tail), MINERS.rate);
      drawMiners(ctx as unknown as BaseAudioContext, id);
      const x = (await ctx.startRendering()).getChannelData(0), level = (at: number, long: number) => 10 * Math.log10(x.subarray(Math.round(at * MINERS.rate), Math.round((at + long) * MINERS.rate)).reduce((n, v) => n + v * v, 0) / (long * MINERS.rate) + 1e-12);
      return { strokes: strokesOf(id).map((at) => level(at - 0.05, 0.4)), end: level(MINERS.seconds + MINERS.tail - 0.2, 0.2) };
    };
    const far = await heard("miners.far"), near = await heard("miners.near"), mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    expect(far.strokes.length).toBeLessThanOrEqual(12);
    expect(near.strokes.length).toBeGreaterThan(far.strokes.length);
    expect(mean(near.strokes) - mean(far.strokes)).toBeGreaterThan(2);
    expect(Math.max(far.end, near.end)).toBeLessThan(-80);
  });

  test("every bed plays somewhere, and the shell's table names only the pages whose bed no act changes", () => {
    const used = new Set(PAGE_KINDS.flatMap((page) => [null, ...ACTS].flatMap((act) => [false, true].map((boss) => bedFor(page, { act, boss })))));
    expect(BEDS.map((b) => b.id).filter((id) => !used.has(id))).toEqual([]);
    for (const [page, bed] of Object.entries(PAGE_BEDS)) for (const act of ACTS) expect(bedFor(page as PageKind, { act, boss: false }), page).toBe(bed);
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

  test("a track that fades out is a loop whose end lies six seconds under its beginning", () => {
    expect(BEDS.flatMap((b) => (b.cut.kind === "loop" ? [[b.id, b.cut.xfade, b.cut.seconds === b.seconds]] : []))).toEqual([["meadow", 6, true], ["stair", 6, true], ["ending", 6, true]]);
  });
});

describe("the credits", () => {
  test("are made from the beds: every bed's title, author and licence, with the page that states the licence", () => {
    for (const b of BEDS) expect(CREDITS.find((c) => c.page === b.evidence)?.line, b.id).toBe(`"${b.title}" by ${b.author}. CC0, given to the public domain.`);
    const changed = credits([{ ...BEDS[0]!, title: "A New Title" }]);
    expect(changed.some((c) => c.line.startsWith('"A New Title" by'))).toBe(true);
  });

  // The first game's build wrote the day's date into its credits and its audio manifest on every run, so its tree was
  // never clean after a build (the G5 brief's trap). Delve's credits are made in memory from the beds and carry none.
  test("carry no date, so making them twice gives the same words", () => {
    const text = CREDITS.map((c) => `${c.line} ${c.page ?? ""}`).join("\n");
    expect(text).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b|\b(19|20)\d{2}\b/);
    expect(credits(BEDS)).toEqual(CREDITS);
  });
});
