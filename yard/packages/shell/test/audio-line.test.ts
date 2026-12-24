// The music and the line it comes over (audio/player.ts): a track's file is megabytes long, and what one sees comes first.
// Regression (a game's lead, on a line of 130 KB a second and 350 ms, 2026-12-24): the first press on the title asked for
// three tracks at once, the title's own, which he left 130 ms later and never heard, the map's and the first fight's, and
// the one he stood in came last, thirteen seconds after the press.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioPlayer } from "../src/audio/player.ts";
import type { GameAudio } from "../src/game.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const LOOP = { seconds: 2, draw: () => undefined };
const TABLE: GameAudio<TinyShape> = {
  sounds: {},
  beds: { title: { files: ["title.webm"] }, map: { files: ["map.webm"] }, fight: { files: ["fight.webm"] }, boss: { files: ["boss.webm"] }, hunt: LOOP },
  event: () => null,
  beat: () => null,
  at: () => ({ act: 1, boss: false }),
  bed: () => null,
  loads: "wanted",
};

/** A track's file on its way: begun as its element has an address, here when the test says so. */
type Track = { src: string; networkState: number; readyState: number; error: unknown; currentTime: number; paused: boolean; preload: string };

/** A line that brings nothing until it is told to, a page that waits for the pictures it is told to, and the pictures of the pages ahead. */
class Line extends RecordingWorld {
  pictures = 0;
  /** Those of the page itself, where it waits for others besides. */
  shown = 0;
  readonly tracks = new Map<string, Track>();
  /** The files asked for, in order, each as often as it was: an element made with its address is touched before it asks. */
  readonly asked: string[] = [];
  private ahead: (() => void)[] = [];
  /** Whether pictures of the pages ahead are still to come. */
  private more = false;
  /** The page has waited for no picture for a moment. */
  calm = async (shown?: boolean): Promise<void> => {
    do await new Promise((on) => setTimeout(on, 100));
    while (this.busy(shown));
  };
  busy = (shown?: boolean): boolean => this.shown > 0 || (shown !== true && this.pictures > 0);
  after = (): Promise<void> => (this.more ? new Promise((go) => this.ahead.push(go)) : Promise.resolve());
  /** From now on pictures of the pages ahead are to come, or all of them are here. */
  aheadComes(more: boolean): void {
    this.more = more;
    if (!more) for (const go of this.ahead.splice(0)) go();
  }

  override element(files: readonly string[]): HTMLMediaElement | null {
    const world = this, name = files[0]!;
    let src = name, waiting: { readonly ok: () => void; readonly no: (e: Error) => void } | null = null;
    const el = {
      networkState: 3, readyState: 0, error: null, currentTime: 0, paused: true, loop: true, preload: "auto",
      get src() { return src; },
      set src(url: string) {
        src = url;
        world.asked.push(url);
        el.networkState = 2;
      },
      removeAttribute: () => void (src = ""),
      load: () => {
        waiting?.no(new Error("AbortError"));
        waiting = null;
        Object.assign(el, { networkState: src === "" ? 0 : 2, readyState: 0, paused: true });
      },
      play: () => {
        el.paused = false;
        return el.readyState > 2 ? Promise.resolve() : new Promise<void>((ok, no) => (waiting = { ok, no }));
      },
      pause: () => void (el.paused = true),
      /** Enough of it is here to be heard, and more comes. */
      enough: () => {
        el.readyState = 4;
        waiting?.ok();
        waiting = null;
      },
      /** All of it is. */
      whole: () => {
        el.enough();
        el.networkState = 1;
      },
    };
    this.tracks.set(name, el);
    return el as unknown as HTMLMediaElement;
  }
  /** Which files are on their way now. */
  comes(): readonly string[] {
    return [...this.tracks].flatMap(([name, t]) => (t.networkState === 2 && t.src !== "" ? [name] : []));
  }
  here(name: string, how: "enough" | "whole" = "whole"): Promise<unknown> {
    (this.tracks.get(name) as unknown as Record<"enough" | "whole", () => void>)[how]();
    return after(0);
  }
}

const after = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms);

/** A player whose first press was made on a page that wants `bed`. */
async function page(bed: string, soon: readonly string[] = [], fetched: readonly string[] = [], table = TABLE) {
  const world = new Line();
  const player = new AudioPlayer<TinyShape>(table, world, testStore({ game: tiny }).store.getSnapshot().shell.settings);
  const at = (id: string, next: readonly string[] = [], files: readonly string[] = []) => player.setBeds([id], next, null, files);
  at(bed, soon, fetched);
  player.unlock();
  await after(0);
  return { world, player, at, heard: () => player.probe().beds.filter((b) => b.playing).map((b) => b.id) };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("a track whose page is left", () => {
  it("before it was heard is let go, and is not heard on the next page", async () => {
    const p = await page("title");
    await after(150);
    expect(p.world.comes()).toEqual(["title.webm"]);
    p.at("map");
    expect(p.world.comes()).toEqual([]);
    await after(150);
    expect(p.world.comes()).toEqual(["map.webm"]);
    await p.world.here("map.webm");
    expect(p.heard()).toEqual(["map"]);
    expect(p.player.probe().errors).toEqual([]);
  });

  it("goes on until the next is heard where it is heard itself, and is there at once when one comes back", async () => {
    const p = await page("title");
    await after(150);
    await p.world.here("title.webm");
    p.at("map");
    await after(150);
    expect(p.heard()).toEqual(["title"]);
    await p.world.here("map.webm");
    expect(p.heard()).toEqual(["map"]);
    p.at("title");
    await after(0);
    expect(p.heard()).toEqual(["title"]);
    expect(p.world.asked).toEqual(["title.webm", "map.webm"]);
  });
});

describe("the track one stands in", () => {
  it("gives the line to the pictures of the next page that has the same one, and is asked for again after them", async () => {
    const p = await page("title");
    await after(150);
    expect(p.world.comes()).toEqual(["title.webm"]);
    // The page of the press came with pictures of its own.
    p.world.pictures = 3;
    p.at("title");
    await after(150);
    expect(p.world.comes()).toEqual([]);
    await after(5000);
    expect(p.world.comes()).toEqual([]);
    p.world.pictures = 0;
    await after(150);
    expect(p.world.comes()).toEqual(["title.webm"]);
    await p.world.here("title.webm", "enough");
    expect(p.heard()).toEqual(["title"]);
    expect(p.player.probe().errors).toEqual([]);
  });

  it("goes on through any page once it is heard", async () => {
    const p = await page("title");
    await after(150);
    await p.world.here("title.webm", "enough");
    p.world.pictures = 3;
    p.at("title");
    await after(1000);
    expect(p.world.comes()).toEqual(["title.webm"]);
    expect(p.heard()).toEqual(["title"]);
  });

  it("does not stop for a picture that never comes", async () => {
    const p = await page("title");
    p.world.pictures = 1;
    // What the page waits its longest for (player.ts `LONGEST_HUSH`).
    p.world.calm = () => new Promise((go) => setTimeout(go, 20_000));
    p.at("map");
    await after(20_500);
    expect(p.world.comes()).toEqual(["map.webm"]);
    await after(5000);
    expect(p.world.asked).toEqual(["map.webm"]);
  });
});

describe("a small tune that says what comes before it", () => {
  // Regression (a first visit filmed on a line of 130 KB a second, 2026-12-24): the pictures of a story's next pages and of
  // the page after it had the line before its tune, and nothing was heard but wheels until 27 s after the page was opened.
  it("comes after that and after what the page shows, beside what is only fetched ahead", async () => {
    let first = (): void => {};
    const before = new Promise<void>((on) => (first = on));
    const p = await page("home", [], [], { ...TABLE, beds: { ...TABLE.beds, home: { files: ["home.webm"], after: () => before } } });
    p.world.pictures = 5;
    p.world.shown = 1;
    await after(1000);
    first();
    await after(1000);
    expect(p.world.comes(), "a picture of the page is on its way").toEqual([]);
    p.world.shown = 0;
    await after(150);
    expect(p.world.comes()).toEqual(["home.webm"]);
    // A page that shows more has the line back.
    p.world.shown = 1;
    await after(150);
    expect(p.world.comes()).toEqual([]);
    p.world.shown = 0;
    await after(150);
    await p.world.here("home.webm", "enough");
    expect(p.heard()).toEqual(["home"]);
    expect(p.player.probe().errors).toEqual([]);
  });

  it("does not wait for good for what never comes", async () => {
    const p = await page("home", [], [], { ...TABLE, beds: { ...TABLE.beds, home: { files: ["home.webm"], after: () => new Promise(() => {}) } } });
    await after(20_200);
    expect(p.world.comes()).toEqual(["home.webm"]);
  });
});

describe("the track of a page further on", () => {
  it("is fetched once this page's is heard and wholly here and no picture of the pages ahead is still to come, one at a time", async () => {
    const p = await page("title", [], ["fight", "boss"]);
    p.world.aheadComes(true);
    await after(150);
    expect(p.world.comes()).toEqual(["title.webm"]);
    await p.world.here("title.webm", "enough");
    await after(1000);
    expect(p.world.comes(), "the rest of its own still comes").toEqual(["title.webm"]);
    await p.world.here("title.webm");
    await after(1000);
    expect(p.world.comes(), "the pictures go first").toEqual([]);
    p.world.aheadComes(false);
    await after(300);
    expect(p.world.comes()).toEqual(["fight.webm"]);
    await after(1000);
    expect(p.world.comes()).toEqual(["fight.webm"]);
    await p.world.here("fight.webm");
    await after(300);
    expect(p.world.comes()).toEqual(["boss.webm"]);
    expect(p.world.asked).toEqual(["title.webm", "fight.webm", "boss.webm"]);
    expect(p.heard()).toEqual(["title"]);
  });

  it("gives the line back to the page's pictures, and is let go once no page ahead wants it", async () => {
    const p = await page("title", [], ["fight"]);
    await after(150);
    await p.world.here("title.webm");
    await after(300);
    expect(p.world.comes()).toEqual(["fight.webm"]);
    p.world.pictures = 1;
    await after(150);
    expect(p.world.comes()).toEqual([]);
    p.world.pictures = 0;
    await after(300);
    expect(p.world.comes()).toEqual(["fight.webm"]);
    p.at("title");
    await after(150);
    expect(p.world.comes()).toEqual([]);
  });

  it("is the page's own as he comes to it: after its pictures, before anything else", async () => {
    const p = await page("title", [], ["fight", "boss"]);
    await after(150);
    await p.world.here("title.webm");
    await after(300);
    p.world.pictures = 2;
    p.at("fight", [], ["boss"]);
    await after(150);
    expect(p.world.comes()).toEqual([]);
    p.world.pictures = 0;
    await after(150);
    expect(p.world.comes()).toEqual(["fight.webm"]);
    await p.world.here("fight.webm");
    expect(p.heard()).toEqual(["fight"]);
  });

  // A loop that is kept whole may come from a file too, which only the game that fetches it knows.
  it("waits the same where the page keeps it as a loop, in a game whose music is files", async () => {
    const drawn: string[] = [];
    const table = { ...TABLE, beds: { ...TABLE.beds, hunt: { ...LOOP, draw: () => void drawn.push("hunt") } } };
    const loops = vi.spyOn(Line.prototype, "loop");
    const p = await page("map", ["hunt"], [], table);
    p.world.aheadComes(true);
    await after(150);
    await p.world.here("map.webm", "enough");
    await after(1000);
    expect(loops).not.toHaveBeenCalled();
    await p.world.here("map.webm");
    await after(1000);
    expect(loops).not.toHaveBeenCalled();
    p.world.aheadComes(false);
    await after(300);
    expect(loops).toHaveBeenCalledOnce();
    loops.mockRestore();
  });
});
