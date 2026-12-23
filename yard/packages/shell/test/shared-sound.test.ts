// The sound of a game that has made none of its own (src/audio/shared.ts): nine sounds told by the shell's beats and the
// engine's own events, over one track. That the nine are the first game's own, sample for sample, is tools/audio's test.

import { describe, expect, it } from "vitest";
import type { Beat, GameClient } from "../src/game.ts";
import { playable } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import { SHARED_SOUNDS, bedsOf, sharedAudio, sharedBeat, sharedEvent, sharedTouch } from "../src/audio/shared.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const BUILT = { "../audio/built/song.m4a": "/assets/song.m4a", "../audio/built/song.webm": "/assets/song.webm" };
const audio = sharedAudio<TinyShape>(BUILT);
const heard = { ...tiny, audio } as GameClient<TinyShape>;

const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};

const card = (from: string, to: string): Beat => ({ beat: "card", uid: 1, from, to });
const hit = (blocked: boolean): Beat => ({ beat: "hit", who: "foe", amount: 6, blocked, by: null });
const status = (delta: number): Beat => ({ beat: "status", who: "foe", glyph: "burn", delta });

describe("the shared sounds", () => {
  it("are nine, and each is told by a moment a player sees", () => {
    const told = [
      sharedBeat(card("draw", "hand")),
      sharedBeat(card("hand", "line")),
      sharedBeat(card("hand", "discard")),
      sharedBeat(hit(false)),
      sharedBeat(hit(true)),
      sharedBeat({ beat: "guard", who: "hero", amount: 5 }),
      sharedBeat(status(2)),
      sharedBeat({ beat: "defeat", who: "foe", how: "flee", weight: "medium" }),
      sharedEvent({ e: "encounterEnded", result: "victory" } as never),
    ];
    expect(new Set(told)).toEqual(new Set(Object.keys(SHARED_SOUNDS)));
    expect(told).toHaveLength(9);
  });

  it("tell a card drawn from one put back, by the pile or the place it leaves", () => {
    for (const pile of ["draw", "discard", "exhausted", "deck"]) expect(sharedBeat(card(pile, "hand")), pile).toBe("card.draw");
    expect(sharedBeat(card("lay:2", "hand"))).toBe("card.slide");
    expect(sharedBeat(card("car:2", "discard"))).toBe("card.slide");
    expect(sharedBeat(card("lay:2", "car:2"))).toBe("card.play");
  });

  it("tell a card picked up from one put back, and leave a control's press to what it does", () => {
    const card1 = { kind: "card", id: "1", zone: "hand" } as const;
    const [lift, back] = [sharedTouch("lift", card1), sharedTouch("back", card1)];
    expect([lift?.sound, back?.sound]).toEqual(["card.slide", "card.slide"]);
    expect(lift!.rate).toBeGreaterThan(back!.rate!);
    expect([sharedTouch("over", card1), sharedTouch("press", { kind: "control", id: "deck" }), sharedTouch("lift", { kind: "control", id: "deck" })]).toEqual([null, null, null]);
  });

  it("say nothing for a wind-up, a status running down, or a page turning", () => {
    expect(sharedBeat({ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: "blow", weight: "medium" })).toBeNull();
    expect(sharedBeat(status(-1))).toBeNull();
    expect(sharedBeat({ beat: "cut" })).toBeNull();
  });

  it("read from the engine's events what no beat tells: a card played, and how a fight and a run end", () => {
    const ev = (e: Record<string, unknown>) => sharedEvent(e as { readonly e: string });
    expect(ev({ e: "cardMoved", from: "hand", to: "resolving" })).toBe("card.play");
    expect(ev({ e: "cardMoved", from: "hand", to: "discard" })).toBeNull();
    expect(ev({ e: "runEnded", result: "won" })).toBe("case.closed");
    // A fight lost ends the run, which is heard once: the player goes down.
    expect(ev({ e: "encounterEnded", result: "loss" })).toBeNull();
    expect(ev({ e: "runEnded", result: "lost" })).toBe("case.floor");
    expect(ev({ e: "a game's own" })).toBeNull();
  });
});

describe("a game on the shared sound", () => {
  function page() {
    const world = new RecordingWorld();
    const { store, clock } = testStore({ game: heard, speed: "normal" });
    let press: (() => void) | null = null;
    const player = installAudio(store, world, (fn) => ((press = fn), () => undefined))!;
    const run = async (key: string) => {
      expect(store.press(key)).toBeNull();
      for (let i = 0; i < 60 && store.getSnapshot().shell.busy; i++) {
        clock.advance(50);
        world.now += 0.05;
        await flush();
      }
    };
    return { world, store, player, press: () => press!(), run };
  }

  it("is one the shell plays, its track under every page", async () => {
    expect(playable(audio)).toBe(true);
    const p = page();
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual(["/assets/song.webm"]);
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual(["/assets/song.webm"]);
    expect(p.world.elements).toHaveLength(1);
  });

  it("plays its sounds and no music where the track is not built", async () => {
    expect(bedsOf({})).toEqual({});
    expect(sharedAudio({}).bed("fight", { act: 1, boss: false })).toBeNull();
    expect(playable(sharedAudio({}))).toBe(true);
  });

  it("starts one take when five of one sound land at once", async () => {
    const p = page();
    p.press();
    // Every take drawn, as the page draws them after its first press.
    for (let i = 0; i < 10; i++) await flush();
    for (let seq = 0; seq < 5; seq++) p.player.onCue({ cue: { t: "event", event: { e: "hit" } }, beats: [], at: 0, dur: 0, seq, snap: false, replay: 1 } as never, [{ sound: "hit.attack", from: "beat" }], 0);
    await flush();
    expect(p.player.probe().log.map((l) => l.outcome)).toEqual(["played", "deduped", "deduped", "deduped", "deduped"]);
    expect(p.world.started.filter((s) => !s.loop)).toHaveLength(1);
  });

  it("plays a blow of the game's fight as it lands", async () => {
    const p = page();
    p.press();
    await flush();
    p.store.newRun("regular");
    const play = p.store.getSnapshot().legal.find((l) => l.action.t === "play" && p.store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit");
    await p.run(play!.key);
    expect(p.world.started.filter((s) => s.heard && s.drawn !== null && "sound" in s.drawn && s.drawn.sound === SHARED_SOUNDS["hit.attack"])).toHaveLength(1);
  });
});
