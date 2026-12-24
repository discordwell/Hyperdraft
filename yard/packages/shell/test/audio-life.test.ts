// The shell's sound on a phone (audio/player.ts, audio/install.ts; the YARD kit's touch rules, DESIGN 1.1): it plays as
// the page's media past iOS's ringer switch, every file bed's element is made and loaded on the press that unlocks sound
// and played again each time its bed comes back (iOS refuses a media element first played outside a press), a bed the
// browser refused anyway starts on the next press, and sound stops while the page is hidden and comes back with it.

import { describe, expect, it } from "vitest";
import type { AudioSound, GameAudio, GameClient } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import { playThroughRinger } from "../src/audio/player.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const tone = (bus: AudioSound["bus"]): AudioSound => ({ bus, variants: 1, ms: 80, level: -2, draw: () => undefined });
const BEDS = { home: { seconds: 2, draw: () => undefined }, fight: { files: ["fight.webm"] }, hard: { files: ["hard.webm"] } };
const TABLE: GameAudio<TinyShape> = {
  sounds: { strike: tone("effects") },
  beds: BEDS,
  event: (e) => (e.e === "hit" ? "strike" : null),
  beat: () => null,
  at: (o) => ({ act: 1, boss: o.foe !== null && o.foe.maxHp > 12 }),
  bed: (page, at) => (page === "fight" ? (at.boss ? "hard" : "fight") : page === "title" || page === "newRun" ? "home" : null),
};
const heard = { ...tiny, audio: TABLE } as GameClient<TinyShape>;

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

type El = HTMLMediaElement & { readonly loads: number };

function page(world = new RecordingWorld(), table: GameAudio<TinyShape> = TABLE) {
  const { store } = testStore({ game: table === TABLE ? heard : ({ ...tiny, audio: table } as GameClient<TinyShape>) });
  let press: (() => void) | null = null;
  let show: ((on: boolean) => void) | null = null;
  const player = installAudio(
    store,
    world,
    (fn) => ((press = fn), () => undefined),
    (fn) => ((show = fn), () => undefined),
  );
  if (player === null) throw new Error("the table is not heard");
  return { world, store, player, press: () => press!(), shown: (on: boolean) => show!(on), el: (src: string) => world.elements[world.files.indexOf(src)] as El | undefined };
}

describe("the shell's sound on a phone", () => {
  it("plays as the page's media where the browser names an audio session, and changes nothing where it names none", () => {
    const nav = { audioSession: { type: "auto" } };
    playThroughRinger(nav);
    expect(nav.audioSession.type).toBe("playback");
    expect(() => playThroughRinger({})).not.toThrow();
    expect(() => playThroughRinger(undefined)).not.toThrow();
    const refusing = {
      audioSession: {
        get type() {
          return "auto";
        },
        set type(_: string) {
          throw new Error("refused");
        },
      },
    };
    expect(() => playThroughRinger(refusing)).not.toThrow();
  });

  it("makes and loads every file bed's element on the unlocking press, and plays the same one each time its bed comes back", async () => {
    const p = page();
    p.press();
    await flush();
    // On the title: the home bed is drawn; both file beds' elements were made and loaded inside the press.
    expect([...p.world.files].sort()).toEqual(["fight.webm", "hard.webm"]);
    expect(p.el("fight.webm")!.loads).toBe(1);
    expect(p.el("fight.webm")!.src, "and no file is asked for before its bed is wanted").toBe("");
    expect(p.el("hard.webm")!.loads).toBe(1);
    p.store.newRun("regular");
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    expect(p.el("fight.webm")!.paused).toBe(false);
    p.store.toTitle();
    p.store.newRun("regular");
    await flush();
    expect(p.world.elements).toHaveLength(2);
    expect(p.world.bedsHeard()).toContain("fight.webm");
    expect(p.player.probe().errors).toEqual([]);
  });

  // A game whose beds load as they are wanted (ADDENDUM-15 item 2, 2026-12-20): the page fetches a bed's file when its
  // bed is first wanted, and no other; the element is kept and played again when its bed comes back.
  it("makes a bed's element only when its bed is wanted, for a game whose beds load so", async () => {
    const p = page(new RecordingWorld(), { ...TABLE, loads: "wanted" });
    p.press();
    await flush();
    expect(p.world.elements).toEqual([]);
    p.store.newRun("regular");
    await flush();
    expect(p.world.files).toEqual(["fight.webm"]);
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    p.store.toTitle();
    p.store.newRun("regular");
    await flush();
    expect(p.world.files).toEqual(["fight.webm"]);
    expect(p.world.bedsHeard()).toContain("fight.webm");
    expect(p.player.probe().errors).toEqual([]);
  });

  it("starts on the next press a file bed the browser refused outside one", async () => {
    let refuse = true;
    class Refusing extends RecordingWorld {
      override element(files: readonly string[]): HTMLMediaElement | null {
        const el = super.element(files);
        if (el === null) return null;
        const play = el.play.bind(el);
        return Object.assign(el, { play: () => (refuse ? Promise.reject(new Error("NotAllowedError")) : play()) });
      }
    }
    const p = page(new Refusing());
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    expect(p.player.probe().errors).toHaveLength(1);
    expect(p.el("fight.webm")!.paused).toBe(true);
    refuse = false;
    p.press();
    await flush();
    expect(p.el("fight.webm")!.paused).toBe(false);
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
  });

  it("stops while the page is hidden and comes back when it shows, a bed wanted meanwhile included", async () => {
    const p = page();
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    expect(p.player.probe().context).toBe("running");
    p.shown(false);
    await flush();
    expect(p.player.probe().context).toBe("suspended");
    expect(p.el("fight.webm")!.paused).toBe(true);
    p.shown(true);
    await flush();
    expect(p.player.probe().context).toBe("running");
    expect(p.el("fight.webm")!.paused).toBe(false);
    // Hidden on the title; the run starts meanwhile (a replay settling): its bed waits for the page to show.
    p.store.toTitle();
    await flush();
    p.shown(false);
    p.store.newRun("hard");
    await flush();
    expect(p.player.probe().wants).toBe("hard");
    expect(p.el("hard.webm")!.paused).toBe(true);
    p.shown(true);
    await flush();
    expect(p.el("hard.webm")!.paused).toBe(false);
    expect(p.world.bedsHeard()).toEqual(["hard.webm"]);
  });
});

describe("a track and the page's pictures", () => {
  // Regression (the kit, 2026-12-22): on the owner's line, 80 KB a second, the press that opened a page of paintings also
  // started a track of 2.5 MB beside them, and the paintings came at half the speed.
  it("asks for a track's file once the page waits for no picture, and plays one it has at once", async () => {
    let still: () => void = () => undefined;
    class Busy extends RecordingWorld {
      calm = (): Promise<void> => new Promise((go) => (still = go));
    }
    const p = page(new Busy());
    p.store.newRun("regular", { seed: 1, mode: "fixture" });
    p.press();
    await flush();
    const fight = p.el("fight.webm")!;
    // Regression (2026-12-22): with its file on it, Chrome read 100 KB of each track before the first fight's pictures.
    expect(fight.src, "nothing of the track is asked for yet").toBe("");
    expect(fight.loads, "and the press has touched it, so it may play outside one").toBeGreaterThan(0);
    expect(fight.paused).toBe(true);
    still();
    await flush();
    expect(fight.src).toBe("fight.webm");
    expect(fight.paused).toBe(false);
    p.shown(false);
    p.shown(true);
    await flush();
    expect(fight.paused, "it waits for nothing again").toBe(false);
  });
});
