// What a game may ask of the shell's sound beyond a name for an event (game.ts `SoundAsk`, `AudioBed`, `GameAudio`): a
// sound beat of its cue table, played at its own pitch, level and moment; several beds at once;
// a drawn loop kept, drawn ahead, joined in step and heard under until the next is drawn; a tail laid over a loop's start; a sound as
// the page turns; and sounds that ring out when the next action overtakes their replay.

import { describe, expect, it } from "vitest";
import type { AudioSound, Beat, CueTable, GameAudio, GameClient } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import { foldTail } from "../src/audio/player.ts";
import type { DrawnBed } from "../src/audio/player.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const tone = (ms = 120): AudioSound => ({ bus: "effects", variants: 1, ms, level: -2, draw: () => undefined });
const SOUNDS = { blow: tone(), page: tone() };
const loop = (seconds: number): DrawnBed => ({ seconds, draw: () => undefined });
const BEDS = { sea: loop(8), calm: loop(8), music: loop(6), drums: loop(6) };

const table = (more: Partial<GameAudio<TinyShape>> = {}): GameAudio<TinyShape> => ({ sounds: SOUNDS, beds: BEDS, bed: () => null, ...more });

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

/** The fixture's cues, with a sound beat wherever a hit lands. */
const struck: CueTable<TinyShape> = {
  ...tiny.cues,
  beats: (cue, at) => {
    const seen = tiny.cues.beats(cue, at);
    const blow: Beat = { beat: "sound", sound: "blow", rate: 1.5, gain: -6, after: 40, dip: 9 };
    return cue.t === "event" && cue.event.e === "hit" ? [...seen, blow] : seen;
  },
};

function page(audio: GameAudio<TinyShape>, cues: CueTable<TinyShape> = tiny.cues, world = new RecordingWorld()) {
  const { store, clock } = testStore({ game: { ...tiny, audio, cues } as GameClient<TinyShape>, speed: "normal" });
  let press: (() => void) | null = null;
  const player = installAudio(store, world, (fn) => ((press = fn), () => undefined))!;
  const play = async (key: string) => {
    expect(store.press(key)).toBeNull();
    for (let i = 0; i < 60 && store.getSnapshot().shell.busy; i++) {
      clock.advance(50);
      world.now += 0.05;
      await flush();
    }
  };
  const hit = () => store.getSnapshot().legal.find((l) => l.action.t === "play" && store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit")!.key;
  return { world, store, clock, player, press: () => press!(), play, hit };
}

const takes = (world: RecordingWorld, sound: AudioSound) => world.started.filter((s) => s.drawn !== null && "sound" in s.drawn && s.drawn.sound === sound);
const beds = (world: RecordingWorld, bed: DrawnBed) => world.started.filter((s) => s.drawn !== null && "bed" in s.drawn && s.drawn.bed === bed);

describe("a sound a cue table asks for", () => {
  it("plays at its own pitch and moment, beside the event's own", async () => {
    const p = page(table({ event: (e) => (e.e === "hit" ? "page" : null) }), struck);
    p.press();
    await flush();
    p.store.newRun("regular");
    await p.play(p.hit());
    const [blow] = takes(p.world, SOUNDS.blow);
    const [own] = takes(p.world, SOUNDS.page);
    expect(blow).toMatchObject({ rate: 1.5, heard: true });
    expect(blow!.at - own!.at).toBeCloseTo(0.04, 5);
    expect(p.player.probe().log.find((l) => l.sound === "blow")).toMatchObject({ from: "beat", outcome: "played", rate: 1.5, gain: -6 });
  });

  it("rings out when the next action overtakes its replay, for a game that asks so, and is cut for one that does not", async () => {
    for (const ringOn of [false, true]) {
      const world = new RecordingWorld();
      const p = page(table({ mix: { ringOn } }), struck, world);
      p.press();
      await flush();
      let cut = 0;
      const skip = p.player.skip.bind(p.player);
      p.player.skip = () => (cut++, skip());
      p.store.newRun("regular");
      expect(p.store.press(p.hit())).toBeNull();
      p.store.settleNow();
      expect(cut).toBe(ringOn ? 0 : 1);
    }
  });
});

describe("the beds a page plays", () => {
  it("sound together, each coming and going on its own, and a drawn loop is drawn once", async () => {
    const drawn: DrawnBed[] = [];
    class Counting extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        drawn.push(bed);
        return super.loop(bed, rate);
      }
    }
    const p = page(table({ bed: (at) => (at === "fight" ? ["sea", "music"] : ["sea"]) }), tiny.cues, new Counting());
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    for (let i = 0; i < 2; i++) {
      p.store.newRun("regular");
      await flush();
      expect(p.world.bedsHeard()).toEqual([BEDS.sea, BEDS.music]);
      p.store.toTitle();
      await flush();
      expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    }
    expect(beds(p.world, BEDS.sea)).toHaveLength(1);
    expect(beds(p.world, BEDS.music)).toHaveLength(2);
    expect(drawn).toEqual([BEDS.sea, BEDS.music]);
  });

  it("are drawn before their page where the table says they are coming, one at a time and after the page's own", async () => {
    const drawn: DrawnBed[] = [];
    const done: (() => void)[] = [];
    class Slow extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        drawn.push(bed);
        return new Promise<void>((r) => done.push(r)).then(() => super.loop(bed, rate));
      }
    }
    const p = page(table({ at: () => ({ act: 1, boss: false }), bed: () => "sea", soon: () => ["sea", "music", "drums"] }), tiny.cues, new Slow());
    p.press();
    p.store.newRun("regular");
    await flush();
    expect(drawn).toEqual([BEDS.sea]);
    done[0]!();
    await flush();
    expect(drawn).toEqual([BEDS.sea, BEDS.music]);
    done[1]!();
    await flush();
    expect(drawn).toEqual([BEDS.sea, BEDS.music, BEDS.drums]);
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
  });

  it("go on under a loop still being drawn", async () => {
    let done: (() => void) | null = null;
    class Slow extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        return bed === BEDS.calm ? new Promise<void>((r) => (done = r)).then(() => super.loop(bed, rate)) : super.loop(bed, rate);
      }
    }
    const p = page(table({ bed: (at) => (at === "fight" ? "calm" : "sea") }), tiny.cues, new Slow());
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    done!();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.calm]);
  });

  it("join a loop as long as theirs in step", async () => {
    let both = false;
    const p = page(table({ bed: () => (both ? ["music", "drums"] : ["music"]) }));
    p.press();
    await flush();
    p.world.now += 8.5;
    both = true;
    p.store.newRun("regular");
    await flush();
    const [first] = beds(p.world, BEDS.music);
    const [second] = beds(p.world, BEDS.drums);
    expect(first!.from).toBe(0);
    expect(second!.from).toBeCloseTo((second!.at - first!.at) % BEDS.music.seconds, 5);
    expect(second!.from).toBeCloseTo(2.5, 5);
  });

  it("have their tail laid over their start", () => {
    const buffer = (channels: number, length: number, sampleRate: number, fill = 0) => {
      const data = Array.from({ length: channels }, () => new Float32Array(length).fill(fill));
      return { numberOfChannels: channels, length, sampleRate, getChannelData: (c: number) => data[c]! } as unknown as AudioBuffer;
    };
    const folded = foldTail(buffer(2, 14, 1, 1), 10, (c, l, r) => buffer(c, l, r));
    expect(folded.length).toBe(10);
    expect([...folded.getChannelData(1)]).toEqual([2, 2, 2, 2, 1, 1, 1, 1, 1, 1]);
  });
});

describe("a page that turns", () => {
  it("makes the sound its table gives the turn, and none before the first press", async () => {
    const turns: string[] = [];
    const p = page(table({ page: (from, to) => (turns.push(`${from} ${to}`), { sound: "page" }) }));
    p.store.newRun("regular");
    await flush();
    expect(p.player.probe().log).toMatchObject([{ sound: "page", from: "page", outcome: "locked" }]);
    p.press();
    await flush();
    p.store.toTitle();
    await flush();
    expect(turns).toEqual(["title fight", "fight title"]);
    expect(takes(p.world, SOUNDS.page)).toHaveLength(1);
  });
});
