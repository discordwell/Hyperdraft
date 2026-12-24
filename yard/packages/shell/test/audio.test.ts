// The shell plays a game's sound (asks G5-shell-plays, G5-shell-audio-shape): on the fixture game with a table of its
// own, the page's graph (node/audio-world.ts, not the player's own log) starts the table's take for an event by the
// event's own values and for a beat where the event names none, lays the bed the table names for the page and where the
// run stands, obeys the sound settings, starts nothing before the first press, and plays nothing for a game with no
// table it can play.

import { describe, expect, it, vi } from "vitest";
import type { AudioSound, AudioTable, GameAudio, GameClient } from "../src/game.ts";
import { DEFAULT_SETTINGS } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import { soundsOf } from "../src/audio/pick.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const tone = (bus: AudioSound["bus"]): AudioSound => ({ bus, variants: 2, ms: 120, level: -2, draw: () => undefined });
const SOUNDS = { strike: tone("effects"), guard: tone("effects"), card: tone("ui"), fall: tone("effects"), pose: tone("effects") };
const BEDS = { home: { seconds: 2, draw: () => undefined }, fight: { files: ["fight.webm", "fight.m4a"] }, hard: { files: ["hard.webm"] } };

/** The fixture's sound: a hit and a guard by their events, a drawn card and a fall by their beats, a bed by page and setting. */
const TABLE: GameAudio<TinyShape> = {
  sounds: SOUNDS,
  beds: BEDS,
  event: (e) => (e.e === "hit" ? "strike" : e.e === "guard" ? "guard" : null),
  beat: (b) => (b.beat === "card" ? "card" : b.beat === "defeat" ? "fall" : b.beat === "pose" ? "pose" : null),
  // The fixture has one act; its "boss" is the first foe on Hard (16 health, not 12), so the rule is read through `at`.
  at: (o) => ({ act: 1, boss: o.foe !== null && o.foe.maxHp > 12 }),
  bed: (page, at) => (page === "fight" ? (at.boss ? "hard" : "fight") : page === "title" || page === "newRun" ? "home" : null),
};

const heard = { ...tiny, audio: TABLE } as GameClient<TinyShape>;

/** Lets the take drawings and the bed's start settle. */
const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

function page(speed: "normal" | "instant" = "normal") {
  const world = new RecordingWorld();
  const { store, clock } = testStore({ game: heard, speed });
  let press: (() => void) | null = null;
  const player = installAudio(store, world, (fn) => ((press = fn), () => undefined));
  if (player === null) throw new Error("the fixture's table is not heard");
  const run = async (key: string) => {
    const refused = store.press(key);
    if (refused !== null) throw new Error(refused);
    for (let i = 0; i < 60 && store.getSnapshot().shell.busy; i++) {
      clock.advance(50);
      world.now += 0.05;
      await flush();
    }
    await flush();
  };
  return { world, store, player, press: () => press!(), run };
}

const startedOf = (world: RecordingWorld, sound: AudioSound) => world.started.filter((s) => s.drawn !== null && "sound" in s.drawn && s.drawn.sound === sound);

describe("the shell's sound", () => {
  it("starts no sound before the player's first press, and says so", async () => {
    const p = page();
    p.store.newRun("regular");
    await p.run(p.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key);
    // What it will come out of is made ready before that press, and sleeps (GameAudio.early).
    expect(p.world.started).toEqual([]);
    const log = p.player.probe().log;
    expect(log.length).toBeGreaterThan(0);
    expect(log.every((l) => l.outcome === "locked")).toBe(true);
  });

  it("plays the table's take for an event by its own values, and for a beat where the event names none", async () => {
    const p = page();
    p.press();
    await flush();
    p.store.newRun("regular");
    const hit = p.store.getSnapshot().legal.find((l) => l.action.t === "play" && p.store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit");
    await p.run(hit!.key);
    // The hit is the event's (a hit beat is there too, and adds nothing); the card's pose is the beat's.
    expect(startedOf(p.world, SOUNDS.strike).map((s) => s.heard)).toEqual([true]);
    expect(startedOf(p.world, SOUNDS.pose).length).toBe(1);
    await p.run("draw");
    expect(startedOf(p.world, SOUNDS.card).map((s) => s.heard)).toEqual([true]);
    const log = p.player.probe().log;
    expect(log.find((l) => l.sound === "strike")).toMatchObject({ from: "event", outcome: "played", bus: "effects" });
    expect(log.find((l) => l.sound === "card")).toMatchObject({ from: "beat", outcome: "played", bus: "ui" });
  });

  it("lays the bed the table names for the page and for where the run stands, and crossfades to the next", async () => {
    const p = page();
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.home]);
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    p.store.toTitle();
    p.store.newRun("hard");
    await flush();
    expect(p.player.probe().wants).toBe("hard");
    expect(p.world.bedsHeard()).toEqual(["hard.webm"]);
  });

  it("counts no fault when a bed's start is cut short by the bed that takes its place", async () => {
    vi.useFakeTimers();
    try {
      // A browser's media element: play() waits for the file, and a pause() before it plays rejects the play.
      class Interrupting extends RecordingWorld {
        override element(files: readonly string[]): HTMLMediaElement | null {
          const el = super.element(files);
          if (el === null) return null;
          let reject: ((e: Error) => void) | null = null;
          return Object.assign(el, {
            play: () => new Promise<void>((_, no) => void (reject = no)),
            pause: () => reject?.(new Error("AbortError: The play() request was interrupted by a call to pause().")),
          });
        }
      }
      const world = new Interrupting();
      const { store } = testStore({ game: heard });
      let press: (() => void) | null = null;
      const player = installAudio(store, world, (fn) => ((press = fn), () => undefined))!;
      store.newRun("regular");
      press!();
      await flush();
      expect(player.probe().wants).toBe("fight");
      store.toTitle();
      await flush();
      vi.advanceTimersByTime(2000);
      await flush();
      expect(player.probe().wants).toBe("home");
      expect(player.probe().errors).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("waits for the first press to lay the page's bed", async () => {
    const p = page();
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual([]);
    expect(p.player.probe()).toMatchObject({ context: "none", wants: "fight", bed: null });
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
  });

  it("is silent with sound off, and plays nothing of a step shown at its end", async () => {
    const off = page();
    off.press();
    off.store.setSettings({ sound: false });
    off.store.newRun("regular");
    await flush();
    expect(off.world.bedsHeard()).toEqual([]);
    await off.run(off.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key);
    expect(off.world.started.filter((s) => s.heard && !s.loop)).toEqual([]);
    expect(off.player.probe().log.every((l) => l.outcome === "off")).toBe(true);

    const instant = page("instant");
    instant.press();
    instant.store.newRun("regular");
    await instant.run(instant.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key);
    expect(instant.world.started.filter((s) => !s.loop)).toEqual([]);
    expect(instant.player.probe().log.every((l) => l.outcome === "snap")).toBe(true);
  });

  it("plays nothing for a game with no table, or with the first shape, which names sounds and no way to make them", () => {
    const world = new RecordingWorld();
    const none = testStore({ game: { ...tiny, audio: null } as GameClient<TinyShape> }).store;
    expect(installAudio(none, world, () => () => undefined)).toBeNull();
    const first: AudioTable = { beds: { fight: "x" }, sound: () => "x" };
    const old = testStore({ game: { ...tiny, audio: first } as GameClient<TinyShape> }).store;
    expect(installAudio(old, world, () => () => undefined)).toBeNull();
    expect(world.contexts).toBe(0);
  });

  it("asks each beat's sound once a cue, and the event's alone where it names one", () => {
    const d = (beats: never[] | readonly { beat: string }[], event: unknown) => ({ cue: { t: "event", event, within: [] }, beats, at: 0, dur: 0, seq: 0, snap: false, replay: 0 }) as never;
    expect(soundsOf(TABLE, d([{ beat: "hit" }, { beat: "pose" }], { e: "hit" }))).toEqual([{ sound: "strike", from: "event" }]);
    expect(soundsOf(TABLE, d([{ beat: "card" }, { beat: "card" }, { beat: "defeat" }], { e: "drew" }))).toEqual([
      { sound: "card", from: "beat" },
      { sound: "fall", from: "beat" },
    ]);
  });

  it("reads the volumes as stored, and keeps a stored number out of range as the default", async () => {
    const { parseSettings } = await import("../src/session/save.ts");
    expect(parseSettings({ sound: false, music: 0.35, effects: 2 })).toMatchObject({ sound: false, music: 0.35, effects: DEFAULT_SETTINGS.effects });
  });
});
