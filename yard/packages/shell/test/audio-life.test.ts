// The shell's sound on a phone (audio/player.ts, audio/install.ts; the YARD kit's touch rules, DESIGN 1.1): it plays as
// the page's media past iOS's ringer switch, every file bed's element is made and loaded on the press that unlocks sound
// and played again each time its bed comes back (iOS refuses a media element first played outside a press), a bed the
// browser refused anyway starts on the next press, and sound stops while the page is hidden and comes back with it.

import { afterEach, describe, expect, it, vi } from "vitest";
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
  const { store } = testStore({ game: table === TABLE ? heard : ({ ...tiny, audio: table, views: { ...tiny.views, newRun: () => null } } as GameClient<TinyShape>) });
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

  // Regression (a first visit, filmed 2026-12-23): the first fight stood silent for 4.5 s while its bed came.
  it("fetches the file a page names once its own bed has enough to play through and its pictures are in, and plays that one", async () => {
    let pictures = () => {};
    class Line extends RecordingWorld {
      enough = () => {};
      titleIn = false;
      calm = () => (this.titleIn ? new Promise<void>((ok) => (pictures = ok)) : ((this.titleIn = true), Promise.resolve()));
      override element(files: readonly string[]): HTMLMediaElement | null {
        return Object.assign(super.element(files)!, { readyState: 1, addEventListener: (_: string, fn: () => void) => (this.enough = fn) });
      }
    }
    const world = new Line(), own: GameAudio<TinyShape> = { ...TABLE, loads: "wanted", bed: (page) => (page === "fight" ? "hard" : "fight"), fetches: (page) => (page === "newRun" ? ["hard"] : []) };
    const p = page(world, own);
    p.press();
    await flush();
    expect(p.world.files, "nothing on the title").toEqual(["fight.webm"]);
    p.store.openNewRun();
    await flush();
    expect(p.world.files, "its own file still comes").toEqual(["fight.webm"]);
    Object.assign(world.elements[0]!, { readyState: 4 });
    world.enough();
    await flush();
    expect(p.world.files, "the page's pictures still come").toEqual(["fight.webm"]);
    pictures();
    await flush();
    expect(p.world.files).toEqual(["fight.webm", "hard.webm"]);
    expect(p.el("hard.webm")!.paused).toBe(true);
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    p.store.newRun("regular");
    await flush();
    expect(p.world.files, "asked for once").toEqual(["fight.webm", "hard.webm"]);
    expect(p.world.bedsHeard()).toEqual(["hard.webm"]);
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

  // Regression (2026-12-23): hidden while its track was still coming down the line, a page held the track for broken ("The
  // play() request was interrupted by a call to pause()") and had no music as it showed again.
  it("plays, as the page shows again, a track that was still loading when it was hidden", async () => {
    class Loading extends RecordingWorld {
      override element(files: readonly string[]): HTMLMediaElement | null {
        const el = super.element(files);
        if (el === null) return null;
        const [play, pause] = [el.play.bind(el), el.pause.bind(el)];
        let cut: ((e: Error) => void) | null = null;
        let first = true;
        return Object.assign(el, {
          play: () => {
            const plays = play();
            if (!first) return plays;
            first = false;
            return new Promise<void>((_, no) => void (cut = no));
          },
          pause: () => {
            pause();
            cut?.(new Error("AbortError: The play() request was interrupted by a call to pause()."));
          },
        });
      }
    }
    const p = page(new Loading());
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    p.shown(false);
    await flush();
    p.shown(true);
    await flush();
    expect(p.player.probe().errors).toEqual([]);
    expect(p.el("fight.webm")!.paused).toBe(false);
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
  });
});

// Regression (Pelagic, 2026-12-23): a file counted as there before it played, so on a slow line the last page's music was
// gone in 2.6 s and the next still on its way: silence.
describe("the last page's music while the next is on its way", () => {
  /** Files that come when they are let: `come` by its name, or `refuse`. */
  class Line extends RecordingWorld {
    readonly come = new Map<string, () => void>();
    readonly refuse = new Map<string, () => void>();
    override element(files: readonly string[]): HTMLMediaElement | null {
      const el = super.element(files), name = files[0]!;
      if (el === null) return null;
      const play = el.play.bind(el);
      return Object.assign(el, { play: () => new Promise<void>((ok, no) => (this.come.set(name, () => void play().then(ok)), this.refuse.set(name, () => no(new Error("NotSupportedError"))))) });
    }
  }
  const started = async () => {
    const world = new Line(), p = page(world);
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    return { ...p, world };
  };

  it("goes on until the next one's file plays, and then gives way to it", async () => {
    const p = await started();
    expect(p.world.bedsHeard()).toEqual([BEDS.home]);
    p.world.come.get("fight.webm")!();
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    // From one file to the next as well.
    p.player.setBeds(["hard"]);
    await flush();
    expect(p.player.probe().beds.filter((b) => b.playing).map((b) => b.id)).toEqual(["fight"]);
    p.world.come.get("hard.webm")!();
    await flush();
    expect(p.player.probe().beds).toEqual([{ id: "hard", playing: true, error: null }]);
  });

  it("goes on past a page left before its own came, to the one after it", async () => {
    const p = await started();
    p.store.toTitle();
    await flush();
    p.world.come.get("fight.webm")!();
    await flush();
    expect(p.world.bedsHeard()).toEqual([BEDS.home]);
    expect(p.world.started.filter((s) => s.loop), "and it never began anew").toHaveLength(1);
  });

  it("ends where the browser will not play the next one's file at all", async () => {
    const p = await started();
    p.world.refuse.get("fight.webm")!();
    await flush();
    expect(p.world.bedsHeard()).toEqual([]);
    expect(p.player.probe().errors).toEqual(["bed fight: Error: NotSupportedError"]);
  });
});

// Regression (2026-12-24, over 130 KB a second): the press that began a run had the title's track of 2 MB on its way beside the
// first page's own, which came half as fast for it.
describe("a track of a page that is gone", () => {
  /** Files that come when they are let; `on`: those on their way. */
  class Line extends RecordingWorld {
    readonly on = new Set<string>();
    readonly come = new Map<string, () => void>();
    override element(files: readonly string[]): HTMLMediaElement | null {
      const el = super.element(files)!, name = files[0]!, play = el.play.bind(el), drop = el.removeAttribute.bind(el);
      return Object.assign(el, {
        play: () => (this.on.add(name), new Promise<void>((ok) => this.come.set(name, () => void play().then(ok)))),
        removeAttribute: (what: string) => (this.on.delete(name), drop(what)),
      });
    }
  }
  const at = async () => {
    const world = new Line(), p = page(world);
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    return { ...p, world };
  };

  it("does not go on coming where nobody has heard it yet, and comes anew once it is wanted again", async () => {
    const p = await at();
    expect([...p.world.on]).toEqual(["fight.webm"]);
    p.player.setBeds(["hard"]);
    await flush();
    expect([...p.world.on]).toEqual(["hard.webm"]);
    p.player.setBeds(["fight"]);
    await flush();
    expect([...p.world.on]).toEqual(["fight.webm"]);
    expect(p.el("fight.webm")!.src).toBe("fight.webm");
    p.world.come.get("fight.webm")!();
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    expect(p.player.probe().errors).toEqual([]);
  });

  it("does not go on coming once it has died away, and stays where the whole of it is there", async () => {
    vi.useFakeTimers();
    const p = await at(), el = p.el("fight.webm")!;
    p.world.come.get("fight.webm")!();
    await flush();
    const leaves = async (networkState: number) => {
      Object.assign(el, { networkState });
      p.player.setBeds(["home"]);
      await flush();
      vi.advanceTimersByTime(20_000);
      const { src } = el;
      p.player.setBeds(["fight"]);
      await flush();
      p.world.come.get("fight.webm")!();
      await flush();
      return src;
    };
    expect(await leaves(1)).toBe("fight.webm");
    expect(await leaves(2)).toBe("");
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    vi.useRealTimers();
  });
});

// Regression (2026-12-24, one who played a hosted game): two tracks whose files did not come once, the line having broken for a
// moment, were silent for the rest of the visit, and named as of a kind the browser does not play.
describe("a track whose file does not come", () => {
  afterEach(() => vi.useRealTimers());

  /** The first `misses` times it is asked for, a file does not come; as in a browser, an element whose file did not come answers a play the same at once, until it is given its file anew. */
  class Breaks extends RecordingWorld {
    misses = 0;
    readonly asked: string[] = [];
    override element(files: readonly string[]): HTMLMediaElement | null {
      const el = super.element(files)!, play = el.play.bind(el), world = this;
      let src = el.src, error: { readonly code: number } | null = null, came = false;
      const load = () => {
        if (src === "" || came || error !== null) return;
        world.asked.push(src);
        came = --world.misses < 0;
        error = came ? null : { code: 4 };
      };
      return Object.defineProperties(el, {
        src: { get: () => src, set: (to: string) => void ([src, error, came] = [to, null, false]) },
        error: { get: () => error },
        play: { value: () => (load(), came ? play() : Promise.reject(new Error("NotSupportedError: Failed to load because no supported source was found."))) },
      });
    }
  }
  const started = async (misses: number) => {
    vi.useFakeTimers();
    const world = new Breaks(), p = page(world);
    world.misses = misses;
    p.press();
    await flush();
    p.store.newRun("regular");
    await flush();
    return { ...p, world };
  };
  const wait = async (s: number) => {
    vi.advanceTimersByTime(s * 1000);
    await flush();
  };

  it("is asked for again in a while, over the last page's music, and nothing is said of it", async () => {
    const p = await started(2);
    expect(p.world.bedsHeard()).toEqual([BEDS.home]);
    await wait(1);
    expect(p.world.bedsHeard()).toEqual([BEDS.home]);
    await wait(4);
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    expect(p.world.asked).toEqual(["fight.webm", "fight.webm", "fight.webm"]);
    expect(p.player.probe().errors).toEqual([]);
  });

  it("is named once where it never comes, and asked for once more by each press", async () => {
    const p = await started(6);
    for (let i = 0; i < 100; i++) await wait(1);
    expect(p.world.asked).toHaveLength(5);
    expect(p.world.bedsHeard()).toEqual([]);
    p.press();
    await flush();
    expect(p.world.asked).toHaveLength(6);
    expect(p.player.probe().errors).toEqual(["bed fight: its file did not come, asked for 5 times (fight.webm)"]);
    p.press();
    await flush();
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
  });

  it("comes back where it broke off as it played", async () => {
    const p = await started(0), el = p.el("fight.webm")!;
    expect(p.world.bedsHeard()).toEqual(["fight.webm"]);
    p.world.misses = 1;
    el.src = "fight.webm";
    await el.play().catch(() => undefined);
    el.onerror!("");
    await wait(1);
    expect(p.world.asked).toHaveLength(3);
    expect(p.player.probe().beds).toEqual([{ id: "fight", playing: true, error: null }]);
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

// Far sounds (2026-12-23, as asked of Delve!: "Every 8 to 15 s one far sound"): one now and then that nobody asks for, on
// a page that is shown and heard, and never into a replay or over another sound.
describe("a game's far sounds", () => {
  afterEach(() => vi.useRealTimers());
  const FAR: GameAudio<TinyShape> = { ...TABLE, sounds: { strike: tone("effects"), owl: tone("effects") }, far: { every: [8000, 15000], sound: (page) => (page === "fight" ? { sound: "owl" } : null) } };
  /** A fight that nobody touches, its sound unlocked, and how many owls were heard since the last asking. */
  async function fight() {
    vi.useFakeTimers();
    const p = page(new RecordingWorld(), FAR);
    p.store.newRun("regular");
    const owls = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      p.world.now += ms / 1000;
      return p.player.probe().log.filter((e) => e.from === "far" && e.outcome === "played").length;
    };
    return { ...p, owls };
  }
  it("plays one each 8 to 15 seconds from the first press on, and none before it", async () => {
    const p = await fight();
    expect(await p.owls(60_000)).toBe(0);
    p.press();
    expect(await p.owls(7_900)).toBe(0);
    expect(await p.owls(7_200)).toBe(1);
    p.world.ends();
    let n = 0;
    for (let i = 0; i < 300; i++) {
      n += await p.owls(1000);
      p.world.ends();
    }
    expect(n).toBeGreaterThanOrEqual(300 / 16);
    expect(n).toBeLessThanOrEqual(300 / 8);
  });

  it("plays none while the page is hidden, its sound is off, or something else is heard, and one soon after", async () => {
    const p = await fight();
    p.press();
    p.shown(false);
    expect(await p.owls(60_000)).toBe(0);
    p.shown(true);
    expect(await p.owls(1_100)).toBe(1);
    // The owl itself still sounds: no other falls over it.
    expect(await p.owls(60_000)).toBe(0);
    p.world.ends();
    expect(await p.owls(1_100)).toBe(1);
    p.world.ends();
    p.store.setSettings({ sound: false });
    expect(await p.owls(60_000)).toBe(0);
  });

  it("plays none on a page the game names none for", async () => {
    const p = await fight();
    p.press();
    p.store.toTitle();
    expect(await p.owls(60_000)).toBe(0);
  });
});

// Regression (2026-12-24): a sound or a loop the browser could not draw once was silent for the rest of the visit, as a track was
// whose file did not come.
describe("a sound that could not be drawn", () => {
  /** The browser refuses to draw the first `refuses` times it is asked to. */
  class Refuses extends RecordingWorld {
    asked = 0;
    refuses = 0;
    private refused(): boolean {
      return ++this.asked <= this.refuses;
    }
    override take(...a: Parameters<RecordingWorld["take"]>): ReturnType<RecordingWorld["take"]> {
      return this.refused() ? Promise.reject(new Error("no memory")) : super.take(...a);
    }
    override loop(...a: Parameters<RecordingWorld["loop"]>): ReturnType<RecordingWorld["loop"]> {
      return this.refused() ? Promise.reject(new Error("no memory")) : super.loop(...a);
    }
  }
  it("is drawn again on the next press, once a press, and named once", async () => {
    const world = new Refuses();
    world.refuses = 3;
    const p = page(world, { ...TABLE, beds: {}, bed: () => null });
    let rate = 1;
    // Each at a pitch of its own: two at one moment are one.
    const strikes = async () => {
      p.player.onPage({ sound: "strike", rate: (rate += 0.1) });
      await flush();
      return p.player.probe().log.at(-1)!.outcome;
    };
    p.press();
    await flush();
    expect([await strikes(), await strikes(), world.asked]).toEqual(["missing", "missing", 1]);
    p.press();
    await flush();
    expect([await strikes(), world.asked]).toEqual(["missing", 2]);
    p.press();
    await flush();
    p.press();
    await flush();
    expect([await strikes(), world.asked]).toEqual(["played", 4]);
    expect(p.player.probe().errors).toEqual(["strike.0: Error: no memory"]);
  });

  it("nor is a page's loop silent for good", async () => {
    const world = new Refuses(), p = page(world, { ...TABLE, sounds: {} });
    world.refuses = 2;
    p.press();
    await flush();
    expect([world.asked, p.world.bedsHeard()]).toEqual([1, []]);
    p.press();
    await flush();
    expect([world.asked, p.world.bedsHeard()]).toEqual([2, []]);
    p.press();
    await flush();
    expect([world.asked, p.world.bedsHeard()]).toEqual([3, [BEDS.home]]);
    expect(p.player.probe().errors).toEqual(["bed home: Error: no memory"]);
  });
});
