// What a game may ask of the shell's sound beyond a name for an event (game.ts `SoundAsk`, `AudioBed`, `GameAudio`): a
// sound beat of its cue table, played at its own pitch, level and moment; several beds at once, a ground and the tunes
// over it; a drawn loop kept, drawn ahead, joined in step by its layers; a tail laid over a loop's start; a sound as the
// page turns, or what lies over it; a sound that wants to be alone; and sounds that ring out when the next action
// overtakes their replay.

import { describe, expect, it } from "vitest";
import type { AudioMix, AudioSound, Beat, BedHand, CueTable, GameAudio, GameClient, Speed } from "../src/game.ts";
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
const BEDS = { sea: loop(6), calm: loop(8), music: loop(6), drums: { ...loop(6), layerOf: "music" }, theme: loop(5) };

const table = (more: Partial<GameAudio<TinyShape>> = {}): GameAudio<TinyShape> => ({ sounds: SOUNDS, beds: BEDS, bed: () => null, ...more });

const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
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

function page(audio: GameAudio<TinyShape>, cues: CueTable<TinyShape> = tiny.cues, world = new RecordingWorld(), speed: Speed = "normal") {
  const { store, clock } = testStore({ game: { ...tiny, audio, cues } as GameClient<TinyShape>, speed });
  let press: (() => void) | null = null;
  const player = installAudio(store, world, (fn) => ((press = fn), () => undefined))!;
  const play = async (key: string, skips = 0, ms = 50) => {
    expect(store.press(key)).toBeNull();
    for (let i = 0; i < skips; i++) store.skip();
    for (let i = 0; i < 3000 / ms && store.getSnapshot().shell.busy; i++) {
      world.now += ms / 1000;
      clock.advance(ms);
      await flush();
    }
  };
  const hit = () => store.getSnapshot().legal.find((l) => l.action.t === "play" && store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit")!.key;
  return { world, store, clock, player, press: () => press!(), play, hit };
}

const takes = (world: RecordingWorld, sound: AudioSound) => world.started.filter((s) => s.drawn !== null && "sound" in s.drawn && s.drawn.sound === sound);
const beds = (world: RecordingWorld, bed: DrawnBed) => world.started.filter((s) => s.drawn !== null && "bed" in s.drawn && s.drawn.bed === bed);

describe("the page's beds in the game's own hand", () => {
  /** On the title the sea, on every page of a run the music, and after it the calm. */
  const held = async (more: Partial<GameAudio<TinyShape>> = {}, drawn?: Promise<void>) => {
    let hand: BedHand | null = null;
    const world = new RecordingWorld(), loop = world.loop.bind(world);
    if (drawn !== undefined) world.loop = (bed, rate) => (bed === BEDS.music ? drawn.then(() => loop(bed, rate)) : loop(bed, rate));
    const p = page(table({ bed: (kind) => (kind === "title" ? "sea" : "music"), at: () => ({ act: 1, boss: false }), bedHand: (h) => void (hand = h), ...more }), tiny.cues, world);
    return { ...p, hand: hand! as BedHand };
  };

  it("give way under a sound of its own, by what it says, and come back; before the first press nothing happens", async () => {
    const p = await held();
    p.hand.sink(6);
    p.press();
    await flush();
    const whole = p.world.bedLevel(BEDS.sea);
    expect(p.world.bedSank(BEDS.sea)).toBe(1);
    p.hand.sink(6);
    expect(p.world.bedSank(BEDS.sea)).toBeCloseTo(0.5, 2);
    expect(p.world.bedLevel(BEDS.sea)).toBe(whole);
  });

  it("are gone within the time it says, and stay so while the page asks for the same; the next one begins as ever", async () => {
    const p = await held({ soon: () => ["calm"] });
    p.press();
    await flush();
    p.world.now = 3;
    p.hand.end(500);
    expect(beds(p.world, BEDS.sea).map((s) => s.cut!.at)).toEqual([expect.closeTo(3.55, 2)]);
    p.store.setSettings({ music: 0.5 });
    await flush();
    expect(p.world.bedsHeard()).toEqual([]);
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.music]);
    // It is over on this page too; back on the title its own begins again.
    p.hand.end(500);
    expect(p.world.bedsHeard()).toEqual([]);
    p.store.toTitle();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
  });

  it("are over also where the page's own is still being drawn", async () => {
    let done = (): void => undefined;
    const p = await held({}, new Promise((ok) => (done = ok)));
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    p.hand.end(500);
    done();
    await flush();
    expect(p.world.bedsHeard()).toEqual([]);
  });

  it("come with a sound of its own to play, which no cue, page or touch asks for", async () => {
    const p = await held();
    p.press();
    await flush();
    p.hand.play({ sound: "blow" });
    await flush();
    expect(takes(p.world, SOUNDS.blow)).toHaveLength(1);
  });

  it("go on where what ended them is taken back", async () => {
    const p = await held();
    p.press();
    await flush();
    p.hand.again();
    expect(beds(p.world, BEDS.sea)).toHaveLength(1);
    p.hand.end(500);
    p.hand.again();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
  });

  it("have the next one drawn meanwhile", async () => {
    const p = await held({ soon: () => ["calm"] });
    const loop = p.world.loop.bind(p.world), drawn: unknown[] = [];
    p.world.loop = (bed, rate) => (drawn.push(bed), loop(bed, rate));
    p.store.newRun("regular");
    p.hand.end(500);
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual([]);
    expect(drawn).toEqual([BEDS.calm]);
  });
});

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

  // Regression (the lead of Delve!, 2026-12-23): a card that burned tore as well, and a cue table had no way to stop it.
  it("plays in place of the event's own where it says so", async () => {
    const burns: CueTable<TinyShape> = { ...tiny.cues, beats: (cue, at) => [...tiny.cues.beats(cue, at), ...(cue.t === "event" && cue.event.e === "hit" ? [{ beat: "sound", sound: "blow", instead: true } as const] : [])] };
    const p = page(table({ event: (e) => (e.e === "hit" ? "page" : null), beat: () => "page" }), burns);
    p.press();
    await flush();
    p.store.newRun("regular");
    p.player.probe();
    await p.play(p.hit());
    const hit = p.player.probe().log.find((l) => l.sound === "blow")!;
    expect(p.player.probe(false).log).toEqual([]);
    expect([hit.outcome, takes(p.world, SOUNDS.blow).length]).toEqual(["played", 1]);
    expect(takes(p.world, SOUNDS.page).some((s) => Math.abs(s.at - takes(p.world, SOUNDS.blow)[0]!.at) < 0.01)).toBe(false);
  });

  // Regression (the lead of Moult, 2026-12-23): at Fast a sound laid behind a blow came as the next thing had begun.
  it.each([
    ["at Normal", "normal", 0, 40],
    ["at Fast", "fast", 0, 20],
    ["at Normal, hurried by a press", "normal", 1, 10],
    ["at Fast, hurried by a press", "fast", 1, 5],
  ] as const)("comes behind its cue by its delay as the replay plays: %s", async (_how, speed, skips, ms) => {
    const p = page(table({ event: (e) => (e.e === "hit" ? "page" : null) }), struck, new RecordingWorld(), speed);
    p.press();
    await flush();
    p.store.newRun("regular");
    await p.play(p.hit(), skips);
    const [[blow], [own]] = [takes(p.world, SOUNDS.blow), takes(p.world, SOUNDS.page)];
    expect(1000 * (blow!.at - own!.at)).toBeCloseTo(ms, 5);
  });

  // Regression (Last Train, 2026-12-23): its lever's sounds came at Fast in half the time, and its arm goes by the page's clock.
  it.each([
    ["at Normal", "normal", 0],
    ["at Fast", "fast", 0],
    ["at Fast, hurried by a press", "fast", 1],
  ] as const)("comes behind its cue by the page's own clock where it says so: %s", async (_how, speed, skips) => {
    const real: CueTable<TinyShape> = { ...struck, beats: (cue, at) => struck.beats(cue, at).map((b): Beat => (b.beat === "sound" ? { ...b, real: true } : b)) };
    const p = page(table({ event: (e) => (e.e === "hit" ? "page" : null) }), real, new RecordingWorld(), speed);
    p.press();
    await flush();
    p.store.newRun("regular");
    await p.play(p.hit(), skips);
    const [[blow], [own]] = [takes(p.world, SOUNDS.blow), takes(p.world, SOUNDS.page)];
    expect(1000 * (blow!.at - own!.at)).toBeCloseTo(40, 5);
  });

  // Ask of Only Skating's lead (2026-12-23): a swing is loudest as it lands, and only the stage knows how long he is on his way.
  it.each([
    ["at Normal", "normal", 60, 1, false],
    ["at another pitch", "normal", 90, 1.5, false],
    ["at Fast", "fast", 60, 1, false],
    ["at Fast, begun part way where its cue is too short for it", "fast", 115, 1, true],
  ] as const)("lands with the blow: %s", async (_how, speed, lands, rate, partWay) => {
    const swung: CueTable<TinyShape> = {
      ...tiny.cues,
      beats: (cue, at) => (cue.t === "event" && cue.event.e === "played" ? [{ beat: "attack", who: "hero", at: ["foe"], hits: 1, swing: "blow", weight: "medium" }, { beat: "sound", sound: "blow", lands, rate }] : tiny.cues.beats(cue, at)),
    };
    const p = page(table({ event: (e) => (e.e === "hit" ? "page" : null) }), swung, new RecordingWorld(), speed);
    p.press();
    await flush();
    p.store.newRun("regular");
    await p.play(p.hit(), 0, 2);
    const [[swing], [blow]] = [takes(p.world, SOUNDS.blow), takes(p.world, SOUNDS.page)];
    expect(1000 * (swing!.at + (lands / 1000 - swing!.from) / rate)).toBeCloseTo(1000 * blow!.at, 5);
    expect(swing!.from > 0).toBe(partWay);
    expect(swing!.at).toBeLessThan(blow!.at);
  });

  it("rings out when the next action overtakes its replay, whole for a game that asks so, and one that has yet to begin is not heard", async () => {
    for (const ringOn of [false, true]) {
      const late: CueTable<TinyShape> = { ...struck, beats: (cue, at) => struck.beats(cue, at).flatMap((b): Beat[] => (b.beat === "sound" ? [b, { beat: "sound", sound: "page", after: 300 }] : [b])) };
      const p = page(table({ mix: { ringOn } }), late);
      p.press();
      await flush();
      p.store.newRun("regular");
      expect(p.store.press(p.hit())).toBeNull();
      for (let i = 0; i < 100 && takes(p.world, SOUNDS.page).length === 0; i++) {
        p.world.now += 0.01;
        p.clock.advance(10);
        await flush();
      }
      p.world.now += 0.1;
      p.store.settleNow();
      const [[blow], [behind]] = [takes(p.world, SOUNDS.blow), takes(p.world, SOUNDS.page)];
      expect(blow!.at).toBeLessThan(p.world.now);
      // It dies away as a struck thing does, over a second and more, or is let ring whole.
      expect(ringOn ? blow!.cut : blow!.cut!.at - blow!.cut!.from > 1).toBe(ringOn ? null : true);
      expect(behind!.cut!.at).toBeLessThan(behind!.at);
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

  it("are held past their page, as many as the game says, and drawn again after that", async () => {
    const again = async (more: Partial<GameAudio<TinyShape>>) => {
      const drawn: DrawnBed[] = [];
      class Counting extends RecordingWorld {
        override loop(bed: DrawnBed, rate: number) {
          drawn.push(bed);
          return super.loop(bed, rate);
        }
      }
      let bed = "sea";
      const p = page(table({ bed: () => bed, ...more }), tiny.cues, new Counting());
      p.press();
      p.store.newRun("regular");
      await flush();
      for (const next of ["calm", "music", "theme", "sea"]) {
        bed = next;
        p.store.send({ kind: "drawer", drawer: null } as never);
        await flush();
      }
      return drawn;
    };
    expect(await again({})).toEqual([BEDS.sea, BEDS.calm, BEDS.music, BEDS.theme]);
    expect(await again({ loopsKept: 3 })).toEqual([BEDS.sea, BEDS.calm, BEDS.music, BEDS.theme, BEDS.sea]);
    // What is next is held, however many that are.
    expect(await again({ loopsKept: 1, at: () => ({ act: 1, boss: false }), soon: () => ["sea"] })).toEqual([BEDS.sea, BEDS.calm, BEDS.music, BEDS.theme]);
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

  it("join in step the loop they are a layer of, wherever it stands", async () => {
    let both = false;
    const p = page(table({ bed: () => (both ? ["sea", "music", "drums"] : ["sea", "music"]) }));
    p.press();
    await flush();
    p.world.now += 8.5;
    both = true;
    p.store.newRun("regular");
    await flush();
    expect(beds(p.world, BEDS.music)[0]!.from).toBe(0);
    expect(beds(p.world, BEDS.drums)[0]!.from).toBeCloseTo(2.5, 5);
  });

  // Regression (Moult, 2026-12-23): a boss's part came in wherever the ground of the road stood, in the middle of a phrase.
  it("begin at their beginning, one that enters, on the ground's next beat, however slowly the tune before it fades", async () => {
    let boss = false;
    const own: DrawnBed = { ...loop(6), layerOf: "sea", enters: 0.9 };
    const p = page(table({ beds: { ...BEDS, own }, bed: () => (boss ? ["sea", "own"] : ["sea", "music"]), mix: { crossfadeMs: 2600 } }));
    p.press();
    await flush();
    const from = beds(p.world, BEDS.sea)[0]!.at;
    p.world.now += 8.5;
    boss = true;
    p.store.newRun("regular");
    await flush();
    const [it] = beds(p.world, own);
    // Asked for at 8.5 s of the ground's clock, half a second on is 9; the tenth beat is there.
    expect(it!.at - from).toBeCloseTo(9, 5);
    expect(it!.from ?? 0).toBe(0);
  });

  // Regression (a film, 2026-12-23): with the music at nothing a train's wheels were gone too.
  it("are moved by the volume of the sounds, and not by the music's, where they say they are no music", async () => {
    const wheels: DrawnBed = { ...loop(6), bus: "effects" };
    const p = page(table({ beds: { ...BEDS, wheels }, bed: () => ["wheels", "music"] }));
    p.press();
    await flush();
    const whole = p.world.bedLevel(wheels);
    p.store.setSettings({ music: 0 });
    await flush();
    expect([p.world.bedLevel(wheels), p.world.bedLevel(BEDS.music)]).toEqual([whole, 0]);
    p.store.setSettings({ music: 1, effects: 0 });
    await flush();
    expect(p.world.bedLevel(wheels)).toBe(0);
    expect(p.world.bedLevel(BEDS.music)).toBeGreaterThan(0);
  });

  // Regression (the Beast, 2026-12-24): under the picture that closed an act the next act's bed played already.
  it("are chosen by what the page shows of the run, where that is not yet where the run stands", async () => {
    // The run is in its second act; the page still shows the first while a card is picked up.
    const p = page(table({ at: (_, m) => ({ act: m === undefined || m.picked === null ? 2 : 1, boss: false }), bed: (_, { act }) => (act === null ? null : act === 1 ? "sea" : "calm") }));
    const shows = async (msg: { readonly t: "pick"; readonly uid: number } | { readonly t: "drop" }) => {
      p.store.send({ kind: "local", msg: msg as never });
      p.world.now += 10;
      await flush();
      return [beds(p.world, BEDS.sea).length, beds(p.world, BEDS.calm).length];
    };
    p.press();
    p.store.newRun("regular");
    await flush();
    expect([beds(p.world, BEDS.sea).length, beds(p.world, BEDS.calm).length]).toEqual([0, 1]);
    expect(await shows({ t: "pick", uid: 1 })).toEqual([1, 1]);
    expect(await shows({ t: "drop" })).toEqual([1, 2]);
  });

  it("begin elsewhere in themselves each time they are wanted, where they say so, with a layer of theirs in step", async () => {
    let on: readonly string[] = ["sea"];
    const own: DrawnBed = { ...loop(6), layerOf: "sea", enters: 0.5, begins: [0, 4, 2] };
    const over: DrawnBed = { ...loop(6), layerOf: "own", enters: 2 };
    const p = page(table({ beds: { ...BEDS, own, over }, bed: () => on }));
    p.press();
    await flush();
    const wants = async (ids: readonly string[]) => {
      on = ids;
      p.world.now += 10;
      p.store.newRun("regular");
      await flush();
    };
    for (let i = 0; i < 4; i++) {
      await wants(["sea", "own"]);
      await wants(["sea"]);
    }
    expect(beds(p.world, own).map((s) => s.from)).toEqual([0, 4, 2, 0]);
    await wants(["sea", "own"]);
    await wants(["sea", "own", "over"]);
    const [it, layer] = [beds(p.world, own).at(-1)!, beds(p.world, over)[0]!];
    expect(it.from).toBe(4);
    // Its own clock where the layer comes in: a whole number of the layer's beats from its start.
    expect(((layer.at - it.at + 4) / 2) % 1).toBeCloseTo(0, 5);
    expect(layer.from).toBe(0);
  });

  it("wait, a layer drawn first, for the loop it lies on", async () => {
    let done: (() => void) | null = null;
    class Slow extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        return bed === BEDS.music ? new Promise<void>((r) => (done = r)).then(() => super.loop(bed, rate)) : super.loop(bed, rate);
      }
    }
    const p = page(table({ bed: () => ["sea", "music", "drums"] }), tiny.cues, new Slow());
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    p.world.now = 3;
    done!();
    await flush();
    expect([BEDS.music, BEDS.drums].map((b) => beds(p.world, b).map((s) => [s.at, s.from]))).toEqual([[[3, 0]], [[3, 0]]]);
  });

  // Regression (the listener's check, 2026-12-22): a boss's tune as long as the sea under it came in wherever the sea
  // stood, 32 s into itself, and its opening was never heard.
  it("begin at their beginning otherwise, however long the sea has played", async () => {
    const p = page(table({ bed: (at) => (at === "fight" ? ["sea", "music"] : ["sea"]) }));
    p.press();
    await flush();
    p.world.now += 4;
    p.store.newRun("regular");
    await flush();
    expect(beds(p.world, BEDS.music)[0]).toMatchObject({ from: 0, at: 4 });
  });

  // Regression (the same check): leaving a boss for the title played his tune under the title's for five seconds, as
  // long as the title's sea took to draw.
  it("leave with their page while its sea is still being drawn, and the next page's tune waits till they are gone", async () => {
    let done: (() => void) | null = null;
    class Slow extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        return bed === BEDS.calm ? new Promise<void>((r) => (done = r)).then(() => super.loop(bed, rate)) : super.loop(bed, rate);
      }
    }
    const p = page(table({ mix: { crossfadeMs: 2000 }, bed: (at) => (at === "fight" ? ["sea", "music"] : ["calm", "theme"]) }), tiny.cues, new Slow());
    p.store.newRun("regular");
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea, BEDS.music]);
    p.world.now = 10;
    p.store.toTitle();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea, BEDS.theme]);
    expect(beds(p.world, BEDS.theme)[0]).toMatchObject({ from: 0, at: 12 });
    done!();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.theme, BEDS.calm]);
  });

  it("come up sooner than the last page's go, for a game that asks so", async () => {
    const turns = async (mix: AudioMix) => {
      const p = page(table({ mix, bed: (at) => (at === "fight" ? "calm" : "sea") }));
      p.press();
      await flush();
      p.world.now = 10;
      p.store.newRun("regular");
      await flush();
      const whole = p.world.bedLevel(BEDS.calm, 20);
      return { up: [0.3, 0.6, 1].map((s) => p.world.bedLevel(BEDS.calm, 10 + s) / whole), gone: beds(p.world, BEDS.sea)[0]!.cut!.at };
    };
    const [slow, quick] = [await turns({ crossfadeMs: 2000 }), await turns({ crossfadeMs: 2000, riseMs: 600 })];
    [0.15, 0.3, 0.5].forEach((v, i) => expect(slow.up[i]).toBeCloseTo(v, 5));
    [0.5, 1, 1].forEach((v, i) => expect(quick.up[i]).toBeCloseTo(v, 5));
    expect(slow.gone).toBeCloseTo(12.05, 5);
    expect(quick.gone).toBe(slow.gone);
  });

  // Regression (the same check): his music stopped on the press that would beat him or lose to him, a second and more
  // before the blow was seen to land.
  it("sink where they are the ground of a tune, for a game that asks so, and come back when it is gone", async () => {
    const p = page(table({ mix: { groundUnder: 20 }, bed: (at) => (at === "fight" ? ["sea", "music"] : ["sea"]) }));
    p.press();
    await flush();
    const alone = p.world.bedLevel(BEDS.sea);
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedLevel(BEDS.sea)).toBeCloseTo(alone / 10, 5);
    expect(p.world.bedLevel(BEDS.music)).toBeCloseTo(alone, 5);
    p.store.toTitle();
    await flush();
    expect(p.world.bedLevel(BEDS.sea)).toBeCloseTo(alone, 5);
  });

  it("are those of what the page shows, not of where the step has got to", async () => {
    const p = page(table({ at: (o) => ({ act: 1, boss: o.foe !== null }), bed: (_, at) => (at.boss ? ["sea", "music"] : ["sea"]) }));
    p.press();
    p.store.newRun("regular");
    await p.play(p.hit());
    expect(p.store.press(p.hit())).toBeNull();
    expect(p.store.obs()!.foe).toBeNull();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea, BEDS.music]);
    p.store.settleNow();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
  });

  // Regression (the lead of Delve!, 2026-12-23): a dip came back by itself after 0.12 s, so no game could make the quiet
  // that follows a last blow.
  it("stand down for as long as the page asks for quiet, through a blow too, and come back once it asks for none", async () => {
    let quiet = 0;
    const p = page(table({ bed: () => ["sea"], hush: (at, obs, model) => (at === "fight" && obs !== null && model !== null ? quiet : 0) }), struck);
    p.press();
    p.store.newRun("regular");
    await flush();
    p.world.now = 5;
    const level = (after: number) => Math.round(20 * Math.log10(p.world.bedLevel(BEDS.sea, p.world.now + after) / alone)) + 0;
    const alone = p.world.bedLevel(BEDS.sea, 5);
    quiet = 12;
    p.store.setSettings({ labels: true });
    expect([level(0), level(0.4), level(60)]).toEqual([0, -12, -12]);
    p.world.now = 10;
    // A blow asks for 9 dB, and what it asks is there already.
    await p.play(p.hit());
    expect([level(0), level(60)]).toEqual([-12, -12]);
    quiet = 0;
    p.store.setSettings({ labels: false });
    expect([level(0), level(3)]).toEqual([-12, 0]);
    // With no quiet asked for, a blow takes them down and lets them come back.
    p.world.now = 60;
    await p.play(p.hit());
    const blow = takes(p.world, SOUNDS.blow).at(-1)!.at - p.world.now;
    expect([level(blow + 0.1), level(blow + 4)]).toEqual([-9, 0]);
  });

  it("stop for a sound that wants to be alone, and begin again once it is over", async () => {
    const alone: CueTable<TinyShape> = { ...tiny.cues, beats: (cue, at) => [...tiny.cues.beats(cue, at), ...(cue.t === "event" && cue.event.e === "hit" ? [{ beat: "sound", sound: "blow", alone: 9000 } as const] : [])] };
    const p = page(table({ bed: () => ["sea", "music"] }), alone);
    p.press();
    p.store.newRun("regular");
    await flush();
    await p.play(p.hit());
    const [first, second, ...more] = beds(p.world, BEDS.music);
    expect([first!.at, first!.from, second!.from, more.length]).toEqual([0, 0, 0, 0]);
    expect(second!.at).toBeCloseTo(takes(p.world, SOUNDS.blow)[0]!.at + 9, 5);
    expect(beds(p.world, BEDS.sea)).toHaveLength(1);
  });

  // Regression (2026-12-24): a game had this only where it asked for it, and in four that did not the first press, often the
  // first card lifted, stood still for 57 to 228 ms while the machine was asked for its sound.
  it("are drawn before the first press in every game but one that must not, once no picture is awaited, and that press makes no context", async () => {
    let still: () => void = () => undefined;
    const drawn: DrawnBed[] = [];
    class Busy extends RecordingWorld {
      calm = (): Promise<void> => new Promise((go) => (still = go));
      override loop(bed: DrawnBed, rate: number) {
        drawn.push(bed);
        return super.loop(bed, rate);
      }
    }
    for (const early of [true, false]) {
      drawn.length = 0;
      const p = page(table({ sounds: { ...SOUNDS, tick: { ...tone(), bus: "ui" } }, bed: () => ["sea", "music"], ...(early ? {} : { early }) }), tiny.cues, new Busy());
      await flush();
      expect(drawn).toEqual([]);
      still();
      await flush();
      expect(drawn).toEqual(early ? [BEDS.sea, BEDS.music] : []);
      expect([p.world.takes.length, p.world.contexts, p.world.started.length], "and every sound").toEqual([early ? 3 : 0, early ? 1 : 0, 0]);
      p.press();
      await flush();
      expect(drawn).toEqual([BEDS.sea, BEDS.music]);
      expect(p.world.bedsHeard()).toEqual([BEDS.sea, BEDS.music]);
      expect(p.world.contexts).toBe(1);
    }
  });

  // Regression (a game's lead, 2026-12-23): what the first press did froze for 41 to 47 ms while the machine was asked for its sound.
  it("wait with their context asleep until the first press wakes it, and one a browser would warn of is made on that press", async () => {
    for (const waits of [true, false]) {
      const made: AudioContext[] = [];
      class Asleep extends RecordingWorld {
        waits = () => waits;
        override context() {
          made.push(super.context());
          return made.at(-1)!;
        }
      }
      const p = page(table({ bed: () => ["sea"] }), tiny.cues, new Asleep());
      await flush();
      expect(made.map((c) => c.state)).toEqual(waits ? ["suspended"] : []);
      p.press();
      expect(made.map((c) => c.state), "awake within the press").toEqual(["running"]);
      await flush();
      expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
    }
  });

  // Regression (measured, 2026-12-24): on a slow line he presses the title seconds before the script stands, and the story
  // was silent until he pressed again.
  it("wake by themselves on a page he pressed before its sound could hear him, and with his next press where the browser asks for one of its own", async () => {
    for (const lets of [true, false]) {
      class Pressed extends RecordingWorld {
        pressed = () => true;
        override context() {
          const ctx = super.context(), resume = ctx.resume.bind(ctx);
          let press = lets;
          return Object.assign(ctx, { resume: () => (press ? resume() : new Promise<void>(() => (press = true))) });
        }
      }
      const p = page(table({ bed: () => ["sea"] }), tiny.cues, new Pressed());
      await flush();
      expect(p.world.bedsHeard()).toEqual(lets ? [BEDS.sea] : []);
      p.press();
      await flush();
      expect(p.world.bedsHeard()).toEqual([BEDS.sea]);
      expect(p.world.contexts).toBe(1);
    }
  });

  // Regression (Last Train, 2026-12-23): with a loop under its title the first press was heard 430 to 840 ms late.
  it("are drawn once each of the interface's sounds can be heard, before the first press and after it", async () => {
    for (const early of [true, false]) {
      const order: string[] = [];
      class Slow extends RecordingWorld {
        override take(sound: AudioSound, variant: number, rate: number) {
          order.push(sound.bus);
          return super.take(sound, variant, rate);
        }
        override loop(bed: DrawnBed, rate: number) {
          order.push("loop");
          return super.loop(bed, rate);
        }
      }
      const ui = (): AudioSound => ({ ...tone(), bus: "ui", variants: 2 });
      const p = page(table({ sounds: { ...SOUNDS, tick: ui(), knock: ui() }, bed: () => "sea", ...(early ? {} : { early }) }), tiny.cues, new Slow());
      if (!early) p.press();
      await flush();
      expect(order.slice(0, 3), String(early)).toEqual(["ui", "ui", "loop"]);
    }
  });

  it("stand as loud beside each other as the table says", async () => {
    const p = page(table({ beds: { ...BEDS, calm: { ...BEDS.calm, level: -6 } }, bed: (kind) => (kind === "title" ? "sea" : "calm") }));
    p.press();
    await flush();
    p.world.now = 2;
    const sea = p.world.bedLevel(BEDS.sea, 2);
    p.store.newRun("regular");
    await flush();
    const calm = (p.store.game.audio as GameAudio<TinyShape>).beds["calm"] as DrawnBed;
    expect(p.world.bedLevel(calm, 4) / sea).toBeCloseTo(0.5, 2);
  });

  it("have their tail laid over their start, in the buffer they were drawn in, and go round without it", async () => {
    const data = [new Float32Array(14).fill(1), new Float32Array(14).fill(1)];
    const drawn = { numberOfChannels: 2, length: 14, sampleRate: 1, getChannelData: (c: number) => data[c]! } as unknown as AudioBuffer;
    expect(foldTail(drawn, 10)).toBe(drawn);
    expect([...data[1]!.subarray(0, 10)]).toEqual([2, 2, 2, 2, 1, 1, 1, 1, 1, 1]);
    class Long extends RecordingWorld {
      override loop(bed: DrawnBed, rate: number) {
        return super.loop({ ...bed, seconds: bed.seconds + 4 }, rate);
      }
    }
    const p = page(table({ bed: () => "sea" }), tiny.cues, new Long());
    p.press();
    await flush();
    expect(p.world.started.map((s) => s.round)).toEqual([BEDS.sea.seconds]);
  });
});

describe("a page that turns", () => {
  it("makes the sound its table gives the turn, and none before the first press", async () => {
    const turns: string[] = [];
    const p = page(table({ page: (from, to, obs) => (turns.push(`${from} ${to}, ${obs === null ? "no run" : "a run"}`), { sound: "page" }) }));
    p.store.newRun("regular");
    await flush();
    expect(p.player.probe().log).toMatchObject([{ sound: "page", from: "page", outcome: "locked" }]);
    p.press();
    await flush();
    p.store.toTitle();
    await flush();
    expect(turns).toEqual(["title fight, a run", "fight title, no run"]);
    expect(takes(p.world, SOUNDS.page)).toHaveLength(1);
  });

  it("is heard at each of several moments where its table lists them, told the model the page then shows", async () => {
    const models: boolean[] = [];
    const p = page(table({ page: (_, to, __, model) => (models.push(model !== null), to === "title" ? null : [{ sound: "page" }, { sound: "blow", after: 200, real: true }]) }));
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    expect(p.player.probe().log.map((x) => x.sound)).toEqual(["page", "blow"]);
    p.store.toTitle();
    await flush();
    expect(p.player.probe().log).toEqual([]);
    expect(models).toEqual([true, false]);
  });

  it("and so does what lies over it: a panel opened, turned and closed", async () => {
    const turns: string[] = [];
    let over: string | null = null;
    const audio = table({ page: () => null, over: (from, to, obs) => (turns.push(`${from} ${to}, ${obs === null ? "no run" : "a run"}`), null) });
    const world = new RecordingWorld();
    const { store } = testStore({ game: { ...tiny, audio, views: { ...tiny.views, over: () => (over === null ? null : { name: over, view: () => null }) } } as GameClient<TinyShape>, speed: "normal" });
    installAudio(store, world, () => () => undefined);
    store.newRun("regular");
    for (const next of ["scene:1", "scene:2", null]) {
      over = next;
      store.send({ kind: "drawer", drawer: null } as never);
    }
    expect(turns).toEqual(["null scene:1, a run", "scene:1 scene:2, a run", "scene:2 null, a run"]);
  });
});

// Only Skating's one song played alike on every page (a player's film of it, 2026-12-23): on the road it comes out of a
// small radio, and opens as a fight begins, without beginning again.
describe("a tune heard from where she is", () => {
  const radio = { from: 300, to: 2500, gain: -6 };
  const heard = (more: Partial<GameAudio<TinyShape>> = {}) => page(table({ bed: (p) => (p === "title" ? ["sea", "music"] : ["sea", "music", "calm"]), heard: (p) => (p === "title" ? radio : null), ...more }));

  it("comes through the band its page gives it, and its ground does not", async () => {
    const p = heard();
    p.press();
    await flush();
    expect(p.world.bedBand(BEDS.music)).toEqual({ from: 300, to: 2500 });
    expect(p.world.bedBand(BEDS.sea)).toEqual({ from: 0, to: Infinity });
    const under = p.world.bedLevel(BEDS.music) / p.world.bedLevel(BEDS.sea);
    expect(20 * Math.log10(under)).toBeCloseTo(-6, 1);
  });

  it("opens as the page turns to one that hears it whole, and goes on where it was", async () => {
    const p = heard();
    p.press();
    await flush();
    p.world.now = 3;
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedBand(BEDS.music, 3).to, "it does not jump").toBe(2500);
    expect(p.world.bedBand(BEDS.music, 3.4).to).toBeGreaterThan(15_000);
    expect(p.world.bedBand(BEDS.music, 3.4).from).toBeLessThan(20);
    expect(p.world.bedLevel(BEDS.music, 3.4)).toBeCloseTo(p.world.bedLevel(BEDS.sea, 3.4), 3);
    expect(beds(p.world, BEDS.music), "begun once").toHaveLength(1);
    expect(p.world.bedBand(BEDS.calm, 3).to, "one that begins with the page is heard as the page hears it").toBeGreaterThan(15_000);
  });

  it("lets one that leaves with its page go out as it was heard", async () => {
    const p = heard({ bed: (at) => (at === "title" ? ["sea", "music"] : ["sea", "calm"]) });
    p.press();
    await flush();
    const at = p.world.started.length;
    p.world.now = 3;
    p.store.newRun("regular");
    await flush();
    expect(p.world.started.length).toBeGreaterThan(at);
    expect(p.world.bandsLaid(), "nothing opened the one going out").toEqual([{ from: 300, to: 2500 }, { from: 10, to: 20_000 }]);
  });

  it("puts nothing in the way for a game that hears every page alike", async () => {
    const p = page(table({ bed: () => ["sea", "music"] }));
    p.press();
    await flush();
    expect(p.world.bedBand(BEDS.music)).toEqual({ from: 0, to: Infinity });
  });
});

describe("something of the place heard by itself (GameAudio.byItself)", () => {
  it("plays what the game asks when it asks, and knows the page that is up and the place it is in; nothing before the first press nor while hidden", async () => {
    let play: ((a: { readonly sound: string }) => void) | null = null, now: (() => { readonly page: string; readonly at: object; readonly busy: boolean }) | null = null;
    const p = page(table({ byItself: (does, is) => void ([play, now] = [does, is]) }));
    play!({ sound: "page" });
    expect(takes(p.world, SOUNDS.page)).toHaveLength(0);
    p.press();
    await flush();
    play!({ sound: "page" });
    await flush();
    expect(takes(p.world, SOUNDS.page)).toHaveLength(1);
    expect(now!()).toEqual({ page: "title", at: { act: null, boss: false }, busy: false });
    p.world.now = 5;
    p.player.shown(false);
    play!({ sound: "page" });
    await flush();
    expect(takes(p.world, SOUNDS.page)).toHaveLength(1);
  });
});
