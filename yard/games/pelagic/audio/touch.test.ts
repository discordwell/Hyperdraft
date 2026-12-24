// Her own hand on the page, heard: how loud and how long each of its sounds is against the hunt's and the music, what it
// says when, and the mix all of it leaves the page through, played by the shell's own player on an offline context.

import { describe, expect, test } from "vitest";
import { OfflineAudioContext, renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { AudioSound, GameShape, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS } from "../../../packages/shell/src/game.ts";
import { RATE, meter } from "../../../packages/shell/src/audio/level.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";
import { AudioPlayer } from "../../../packages/shell/src/audio/player.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { BEDS } from "./beds.ts";
import type { PelagicSound } from "./cues.ts";
import { HANDS, SOUNDS, busOf } from "./cues.ts";
import { PATCHES } from "./patches.ts";
import { MIX, SOUND_TABLE } from "./play.ts";
import type { Held } from "./touch.ts";
import { changed, hand, overTurned, turned } from "./touch.ts";

const take = (id: PelagicSound, v = 0): Promise<Float32Array> => renderPatch(id, PATCHES[id], v, MIX.busPeak[busOf(id)]);
const takes = async (id: PelagicSound): Promise<Float32Array[]> => Promise.all(Array.from({ length: PATCHES[id].variants }, (_, v) => take(id, v)));
const loud = async (id: PelagicSound): Promise<{ readonly peak: number; readonly momentary: number }> => {
  const all = (await takes(id)).map((x) => meter(x));
  return { peak: Math.max(...all.map((m) => m.peak)), momentary: Math.max(...all.map((m) => m.momentary)) };
};
/** The music as it stands under the sounds, LUFS. */
const BED = Math.min(...BEDS.map((b) => b.lufs)) + MIX.gain.music;

// ---- the mix ---------------------------------------------------------------------------------------------------------

/** What leaves the page when these sounds are asked for, each at its time in ms: the shell's own player, its buses, its limiter and its ceiling. */
async function played(sounds: Readonly<Record<string, AudioSound>>, asks: readonly SoundAsk[], seconds: number): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, seconds * RATE, RATE);
  const page = new Proxy(ctx, {
    get: (t, key) => {
      if (key === "state") return "running";
      if (key === "resume") return () => Promise.resolve();
      const v = Reflect.get(t, key, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  }) as unknown as AudioContext;
  const world: AudioWorld = {
    context: () => page,
    take: async (s, v, rate) => {
      const c = new OfflineAudioContext(1, Math.ceil((rate * s.ms) / 1000), rate);
      s.draw(c as unknown as BaseAudioContext, v);
      return c.startRendering() as unknown as Promise<AudioBuffer>;
    },
    loop: () => Promise.reject(new Error("no bed")),
    element: () => null,
  };
  const player = new AudioPlayer<GameShape>({ sounds, beds: {}, bed: () => null, mix: MIX }, world, DEFAULT_SETTINGS);
  player.unlock();
  for (const a of asks) player.onTouch(a);
  await expect.poll(() => player.probe(false).log.map((l) => l.outcome), { timeout: 20_000 }).toEqual(asks.map(() => "played"));
  return new Float32Array((await ctx.startRendering()).getChannelData(0));
}

const rms = (x: Float32Array, from: number, to: number): number => {
  const part = x.subarray(Math.round(from * RATE), Math.round(to * RATE));
  return 10 * Math.log10(part.reduce((e, v) => e + v * v, 0) / part.length);
};
/** A note that is held, standing for the music. */
const note = (hz: number, level: number): AudioSound => ({ bus: "effects", variants: 1, ms: 2500, level, draw: (ctx) => { const o = ctx.createOscillator(); o.frequency.value = hz; o.connect(ctx.destination); o.start(); } });

describe("the mix", () => {
  // The shell took the limiter's own gain off the page (f43a145cac, 2026-12-23), and this mix was built on it: everything
  // came out 15 dB softer, and a blow was bent flat at -26 dBFS.
  test("a sound that is not loud leaves the page as loud as the mix says", async () => {
    const x = await played({ soft: note(500, -20) }, [{ sound: "soft" }], 1);
    const drawn = MIX.busPeak.effects - 20 - MIX.momentaryUnderPeak + MIX.gain.master;
    expect(Math.abs(rms(x, 0.4, 0.8) - drawn)).toBeLessThan(1.5);
  });

  test("a heavy blow presses the music down, lets it up again, and stays under the ceiling", async () => {
    // The blow is felt under 40 Hz and the note is heard at 3 kHz, so the note is read alone.
    const alone = await played({ soft: note(3000, -20) }, [{ sound: "soft" }], 2.4);
    const under = await played({ soft: note(3000, -20), "strike.heavy": { ...SOUND_TABLE["strike.heavy"]!, variants: 1, draw: (ctx) => { const o = ctx.createOscillator(); o.frequency.value = 40; const g = ctx.createGain(); g.gain.setValueAtTime(1, 0); g.gain.linearRampToValueAtTime(0, 0.6); o.connect(g).connect(ctx.destination); o.start(0); o.stop(0.6); } } }, [{ sound: "soft" }, { sound: "strike.heavy", after: 800, real: true }], 2.4);
    const at3k = (x: Float32Array, from: number, to: number): number => {
      let re = 0;
      let im = 0;
      for (let i = Math.round(from * RATE); i < to * RATE; i++) {
        re += x[i]! * Math.cos((2 * Math.PI * 3000 * i) / RATE);
        im += x[i]! * Math.sin((2 * Math.PI * 3000 * i) / RATE);
      }
      return 20 * Math.log10(Math.hypot(re, im) / ((to - from) * RATE));
    };
    const pressed = (from: number, to: number): number => at3k(under, from, to) - at3k(alone, from, to);
    expect(pressed(0.5, 0.7)).toBeCloseTo(0, 1);
    expect(pressed(0.85, 1)).toBeLessThan(-3);
    expect(pressed(1.7, 2)).toBeCloseTo(0, 0);
    expect(under.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(10 ** (MIX.truePeak / 20) + 1e-4);
  });
});

// ---- the sounds --------------------------------------------------------------------------------------------------------

const over: Touched = { kind: "control", id: "settings" };

describe("the sounds of her hand", () => {
  test("lie under every blow, and the pointer's far under a card taken up", async () => {
    const blows = await Promise.all((["strike.light", "strike.mid", "strike.heavy", "blow.light", "blow.heavy", "hit.heavy", "maren.light", "maren.heavy"] as const).map(loud));
    const least = Math.min(...blows.map((b) => b.peak));
    const hands = Object.fromEntries(await Promise.all(HANDS.map(async (id) => [id, await loud(id)] as const)));
    for (const id of HANDS) expect(hands[id]!.peak, id).toBeLessThan(least - 3);
    for (const id of ["ui.over", "ui.sand"] as const) expect(hands[id]!.momentary, id).toBeLessThan(hands["ui.lift"]!.momentary - 10);
  });

  test("weigh what the press does: the turn's end most, the start of a run next, a small button least", async () => {
    const weight = await Promise.all((["ui.end", "ui.start", "ui.go", "ui.press"] as const).map(async (id) => (await loud(id)).momentary));
    expect(weight).toEqual([...weight].sort((a, b) => b - a));
  });

  test("a page goes down longer than it comes back", () => {
    expect(PATCHES["ui.down"].ms).toBeGreaterThan(1.5 * PATCHES["ui.up"].ms);
  });

  test("the pointer's is over in 60 ms, however low it is played, and never the same twice in a row", async () => {
    let clock = 0;
    const h = hand(() => (clock += 1000));
    const things: readonly Touched[] = [over, { kind: "card", id: "4", zone: "hand" }, { kind: "control", id: "endTurn:" }, { kind: "control", id: "follower:3" }];
    for (const on of things) {
      const asks = Array.from({ length: 30 }, () => h.touch("over", on)!), rates = asks.map((a) => a.rate!), sound = asks[0]!.sound as "ui.over" | "ui.sand";
      expect([sound, ...new Set(asks.map((a) => a.sound))]).toEqual(on.zone === "hand" ? ["ui.sand", "ui.sand"] : ["ui.over", "ui.over"]);
      expect(PATCHES[sound].ms / Math.min(...rates)).toBeLessThan(60);
      const heard = rates.map((r, i) => `${i % PATCHES[sound].variants}@${r}`);
      expect(heard.every((x, i) => i === 0 || x !== heard[i - 1])).toBe(true);
      expect(new Set(heard).size).toBe(15);
    }
  });

  test("every take is another drawing", async () => {
    for (const id of HANDS) {
      const all = await takes(id);
      const alike = all.flatMap((a, i) => all.slice(i + 1).map((b) => {
        const dot = (x: Float32Array, y: Float32Array): number => x.reduce((n, v, k) => n + v * y[k]!, 0);
        return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));
      }));
      expect(alike.length, id).toBeGreaterThan(0);
      expect(Math.max(...alike), id).toBeLessThan(0.98);
    }
  });

  test("forty passes of the pointer in twenty seconds stay under the music", async () => {
    for (const id of ["ui.over", "ui.sand"] as const) {
      const x = new Float32Array(20 * RATE);
      const all = await takes(id);
      for (let i = 0; i < 40; i++) x.subarray(Math.round(i * 0.5 * RATE)).set(all[i % all.length]!);
      expect(meter(x).momentary, id).toBeLessThan(BED - 12);
    }
  });

  test("are drawn first, for the first press is hers", () => {
    expect(SOUNDS.slice(0, HANDS.length)).toEqual([...HANDS]);
  });
});

// ---- when each is heard ------------------------------------------------------------------------------------------------

const on = (id: string): Touched => ({ kind: "control", id });
const card: Touched = { kind: "card", id: "4", zone: "hand" };
/** A hand on a clock that a test moves; it says the sound's name alone. */
function handled() {
  const at = { ms: 0 };
  const h = hand(() => at.ms);
  return { at, acted: h.acted, does: (what: Touch, thing: Touched) => h.touch(what, thing)?.sound ?? null };
}

describe("a touch", () => {
  test("is heard by what it does", () => {
    const { does } = handled();
    const presses = ["endTurn:3:s", "start", "undo", "intro-continue", "travel:1a", "settings", "takeCard:pilotfish", "stone:glow", "rules", ""].map((id) => does("press", on(id)));
    expect(presses).toEqual(["ui.end", "ui.start", "ui.undo", "ui.go", "ui.go", "ui.press", "ui.lift", "ui.lift", "ui.open", "ui.press"]);
    expect([does("lift", card), does("back", card), does("refused", card)]).toEqual(["ui.lift", "ui.back", "ui.refused"]);
    // What costs too much is the great fish's to refuse: a card of his, a keepsake, the clean-out.
    expect([does("refused", { kind: "card", id: "2001", zone: "shop" }), ...["keepsake:pumice", "removal"].map((id) => does("refused", { kind: "control", id }))]).toEqual(["ui.teeth", "ui.teeth", "ui.teeth"]);
  });

  test("that lets go of what she carries is heard by what comes of it alone", () => {
    const { does } = handled();
    for (const id of ["play:14:e1", "aim", "aim-stage", "ink:pearl:glow", "order:3:s"]) expect(does("press", on(id)), id).toBeNull();
  });

  // The lead, 2026-12-23: a press was heard only as it was let go.
  test("gives as a button goes down, softly and lower than it answers, and never where a thing is taken up or tells itself", () => {
    const h = hand(() => 0);
    for (const id of ["endTurn:3:s", "undo", "rules", "settings", "travel:1a", "start"]) {
      const [down, up] = [h.touch("down", on(id))!, h.touch("press", on(id))!];
      expect(down.sound, id).toBe("ui.press");
      expect(down.gain!, id).toBeLessThan((up.gain ?? 0) - 5);
      expect(down.rate!, id).toBeLessThan(up.rate ?? 1);
    }
    for (const t of [card, on("follower:3"), on("stone:glow"), on("play:14:e1"), on("order:3:s")]) expect(h.touch("down", t), t.id).toBeNull();
  });

  test("of the pointer is not heard with a card in the air, until it is played or put back", () => {
    const h = handled();
    const passes = () => ((h.at.ms += 1000), h.does("over", over) !== null);
    expect(passes()).toBe(true);
    h.does("lift", card);
    expect(passes()).toBe(false);
    h.acted();
    expect(passes()).toBe(true);
    h.does("lift", card);
    h.does("back", card);
    expect(passes()).toBe(true);
  });

  test("of a card on the deck's page or in one of Maren's arms is heard by where it goes, and what she is offered as it comes and as it lands", () => {
    const { does } = handled();
    for (const zone of ["home", "down", "arms"]) expect(does("press", { ...card, zone }), zone).toBeNull();
    expect(does("press", { ...card, zone: "look" })).toBeNull();
    expect(["drips:0", "drips:5", "drips:12"].map((id) => does("back", on(id)))).toEqual(["mana.0", "mana.5", "mana.9"]);
    expect(["shows:0", "lands:hand", "lands:pool", "lands:draw", "lands:spent"].map((id) => does("back", on(id)))).toEqual(["ui.put", "ui.put", "ui.put", "ui.back", "ui.back"]);
  });

  test("of the pointer is heard now and then in a sweep, and not on the heels of a press", () => {
    const h = handled();
    let heard = 0;
    for (; h.at.ms < 1000; h.at.ms += 10) if (h.does("over", over) !== null) heard++;
    expect(heard).toBeLessThanOrEqual(15);
    h.does("press", on("settings"));
    h.at.ms += 50;
    expect(h.does("over", over)).toBeNull();
  });
});

describe("the page", () => {
  test("goes down with one water and comes back with another, and leaves a hunt's beginning and a run's end to their own", () => {
    expect([turned("title", "fight"), turned("run", "service"), turned("run", "rest")].map((a) => a?.sound)).toEqual(Array(3).fill("ui.down"));
    expect([turned("reward", "run"), turned("fight", "reward"), turned("rest", "run"), turned("run", "title")].map((a) => a?.sound)).toEqual(Array(4).fill("ui.up"));
    expect([turned("run", "fight"), turned("fight", "ending")]).toEqual([null, null]);
    for (const from of PAGE_KINDS) for (const to of PAGE_KINDS) if (from !== to && to !== "ending" && !(from === "run" && to === "fight")) expect(turned(from, to), `${from} to ${to}`).not.toBeNull();
  });

  test("each picture of the story comes in with its own, and the last one goes down to the slope; an act's begins with its own sound", () => {
    expect([turned("title", "run", true), overTurned("intro:0", "intro:1"), overTurned("intro:1", "intro:2")].map((a) => a?.sound)).toEqual(["ui.whale", "ui.hollis", "ui.pack"]);
    expect([overTurned("scene:2", "scene:3"), overTurned("intro:2", null), overTurned("scene:2", null), overTurned(null, "scene:2")].map((a) => a?.sound)).toEqual(["ui.picture", "ui.slope", "ui.slope", undefined]);
    expect(turned("title", "run")?.sound).toBe("ui.slope");
  });

  const HELD: Held = { drawer: null, list: false, fish: null, arms: 0, asks: null, turn: 2, orders: new Map([[3, "w>"], [5, "w>"]]), home: "11 12", undo: 1 };
  const change = (more: Partial<Held>, was: Partial<Held> = {}) => changed({ ...HELD, ...was }, { ...HELD, ...more })?.sound ?? null;

  test("a drawer opens and closes, and the shop's list", () => {
    expect([change({ drawer: "map" }), change({}, { drawer: "map" }), change({ list: true }), change({}, { list: true })]).toEqual(["ui.open", "ui.close", "ui.open", "ui.close"]);
  });

  test("a fish is taken up and put in its place, and its order taken back is UNDO's alone", () => {
    const sent = new Map([...HELD.orders, [3, "s>"]] as const);
    expect(change({ fish: 3 })).toBe("ui.lift");
    expect(change({ orders: sent, undo: 2 })).toBe("ui.put");
    expect(change({ undo: 0 }, { orders: sent })).toBeNull();
    // A new turn's orders, and those of a fish that has just joined, are nobody's hand.
    expect(change({ orders: sent, turn: 3 })).toBeNull();
    expect(change({ orders: new Map([...HELD.orders, [7, "w>"]] as const) })).toBeNull();
  });

  test("the pointer passes over a place unheard with a fish in the hand, until it is put there", () => {
    const at = { ms: 0 };
    const h = hand(() => at.ms);
    const passes = () => ((at.ms += 1000), h.touch("over", on("plan")) !== null);
    h.changed(HELD, { ...HELD, fish: 3 });
    expect(passes()).toBe(false);
    h.changed({ ...HELD, fish: 3 }, HELD);
    expect(passes()).toBe(true);
    h.touch("lift", on("follower:3"));
    expect(passes()).toBe(false);
    h.changed(HELD, { ...HELD, orders: new Map([...HELD.orders, [3, "s>"]] as const) });
    expect(passes()).toBe(true);
  });

  test("a card moved on the deck's page is heard; one that goes home for a card just taken has its cue", () => {
    expect(change({ drawer: "gang", home: "11" }, { drawer: "gang" })).toBe("ui.put");
    expect(change({ home: "11" })).toBeNull();
  });

  test("nothing that stays as it was is heard", () => {
    expect(change({})).toBeNull();
  });
});
