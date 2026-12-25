// What the player meets next is fetched behind the page (art/ahead.ts): nearest first, a few at a time, only while the page
// itself waits for no picture. Regression (the owner's line, 60 to 90 KB a second, 2026-12-22): the first scene and hand of a
// game stood empty for 14 seconds, every picture asked for as the fight opened.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Fetching } from "../src/art/ahead.ts";
import { AGAIN_MS } from "../src/art/again.ts";
import { Ahead, LANES, comesNext, plainOrder } from "../src/art/ahead.ts";
import { LOOK_MS, QUIET_LOOKS, TURN_MS, askFor, awaited, forgetComing, hasCome, hasLanded, inTurn, quiet } from "../src/art/coming.ts";
import type { CardFace, GameClient, GameShape } from "../src/game.ts";
import { loadFigures } from "../src/stage/actors.ts";

/** A line to fetch over, by hand: what was asked for in order, what was let go, and each picture's landing. */
function line() {
  const asked: string[] = [];
  const letGo: string[] = [];
  const here = new Set<string>();
  const land = new Map<string, (came: boolean) => void>();
  let page: readonly string[] = [];
  return {
    asked,
    letGo,
    here,
    deps: {
      awaited: () => page,
      has: (u: string) => here.has(u),
      get: (u: string): Fetching => {
        asked.push(u);
        return { done: new Promise((r) => land.set(u, r)), cancel: () => letGo.push(u) };
      },
    },
    /** What the page itself waits for from now on. */
    page: (urls: readonly string[]) => {
      page = urls;
    },
    /** The picture on its way lands, or fails. */
    lands: async (u: string, came = true) => {
      if (came) here.add(u);
      land.get(u)!(came);
      await vi.advanceTimersByTimeAsync(0);
    },
  };
}

const looks = (n: number) => vi.advanceTimersByTimeAsync(LOOK_MS * n);

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the pictures that come next", () => {
  // Regression (measured on a line of 130 KB a second and 350 ms, 2026-12-24): they came one at a time, and the line stood
  // idle for the way there and back before each, half of all its time.
  it("come a few at a time, nearest first, passing over one that is here", async () => {
    const l = line();
    l.here.add("b");
    new Ahead(l.deps).next(() => ["a", null, "b", "c", "a", "d", "e", "f"]);
    await looks(QUIET_LOOKS);
    expect(l.asked).toEqual(["a", "c", "d"]);
    expect(l.asked).toHaveLength(LANES);
    await looks(5);
    expect(l.asked).toHaveLength(LANES);
    await l.lands("c");
    expect(l.asked).toEqual(["a", "c", "d", "e"]);
    for (const u of ["a", "d", "e", "f"]) await l.lands(u);
    await looks(1);
    expect(l.asked).toEqual(["a", "c", "d", "e", "f"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("wait while the page waits for a picture of its own, and until it has been quiet a moment", async () => {
    const l = line();
    l.page(["hand"]);
    new Ahead(l.deps).next(() => ["a"]);
    await looks(20);
    expect(l.asked).toEqual([]);
    l.page([]);
    await looks(QUIET_LOOKS - 1);
    expect(l.asked).toEqual([]);
    await looks(1);
    expect(l.asked).toEqual(["a"]);
  });

  it("give the line back to the page at once, and are asked for again after", async () => {
    const l = line();
    new Ahead(l.deps).next(() => ["a", "b"]);
    await looks(QUIET_LOOKS);
    l.page(["hand"]);
    await looks(1);
    expect(l.letGo).toEqual(["a", "b"]);
    await looks(10);
    expect(l.asked).toEqual(["a", "b"]);
    l.page([]);
    await looks(QUIET_LOOKS);
    expect(l.asked).toEqual(["a", "b", "a", "b"]);
  });

  it("do not let go of the very picture the page now waits for, and give it the line", async () => {
    const l = line();
    new Ahead(l.deps).next(() => ["a", "b"]);
    await looks(QUIET_LOOKS);
    l.page(["a"]);
    await looks(10);
    expect(l.letGo).toEqual(["b"]);
    expect(l.asked).toEqual(["a", "b"]);
    // It lands for both: the next is asked for once the page waits for nothing.
    l.page([]);
    await l.lands("a");
    expect(l.asked).toEqual(["a", "b", "b"]);
  });

  // Regression (2026-12-24): the stage's 250 KB were asked for as the story's first picture was, and that came three seconds later.
  it("come up to those named first, whoever waits for them has the line then, and the others follow", async () => {
    const l = line(), a = new Ahead(l.deps), said = vi.fn();
    let story: readonly string[] = ["road", "door"];
    a.next(() => ["hero", "road", "door", "card"]);
    void a.first(() => story).then(said);
    await looks(QUIET_LOOKS);
    expect(l.asked).toEqual(["road", "door"]);
    await l.lands("road");
    await looks(5);
    expect([l.asked, said.mock.calls.length]).toEqual([["road", "door"], 0]);
    await l.lands("door");
    await looks(1);
    expect(said).toHaveBeenCalledOnce();
    await looks(QUIET_LOOKS);
    expect(l.asked).toEqual(["road", "door", "hero", "card"]);
    // He skips it: there is none left to come. Nor is one that is not in the order, or does not come.
    story = ["gate"];
    a.next(() => ["gate", "lost"]);
    const skips = a.first(() => story);
    story = [];
    await Promise.all([looks(1), skips, a.first(() => ["elsewhere"])]);
  });

  // Regression (measured on the owner's line, 2026-12-24): the picture of the story's third page was let go as he went on to
  // the second, whose own was still on its way, and was fetched twice.
  it("of the story are not let go while the page waits for the one before them, and are for anything else", async () => {
    const l = line(), a = new Ahead(l.deps);
    a.next(() => ["lift", "road", "hero"]);
    void a.first(() => ["lift", "road"]);
    await looks(QUIET_LOOKS);
    l.page(["lift"]);
    await looks(5);
    expect([l.asked, l.letGo]).toEqual([["lift", "road"], []]);
    // A part of the script, or a picture of the page he has skipped to.
    l.page(["lift", "bus"]);
    await looks(1);
    expect(l.letGo).toEqual(["road"]);
  });

  it("follow the run: a new order counts from the next picture", async () => {
    const l = line();
    const a = new Ahead(l.deps);
    a.next(() => ["act1.a", "act1.b"]);
    await looks(QUIET_LOOKS);
    a.next(() => ["act2.a", "act1.b"]);
    await l.lands("act1.a");
    expect(l.asked).toEqual(["act1.a", "act1.b", "act2.a"]);
  });

  it("ask again for one that does not come, each time later, pass it over after the third, and stop looking when every other is here", async () => {
    const l = line();
    const a = new Ahead(l.deps);
    a.next(() => ["gone"]);
    await looks(QUIET_LOOKS);
    for (const [n, ms] of AGAIN_MS.slice(0, 3).entries()) {
      expect(l.asked).toEqual(Array.from({ length: n + 1 }, () => "gone"));
      await l.lands("gone", false);
      await vi.advanceTimersByTimeAsync(ms - 1);
      expect(l.asked).toHaveLength(n + 1);
      await vi.advanceTimersByTimeAsync(1);
    }
    a.next(() => ["gone", "b"]);
    await looks(QUIET_LOOKS);
    await l.lands("b");
    await looks(5);
    expect(l.asked).toEqual(["gone", "gone", "gone", "b"]);
    expect(vi.getTimerCount()).toBe(0);
    // The run moves on: it looks again.
    a.next(() => ["gone", "b", "c"]);
    await looks(QUIET_LOOKS);
    expect(l.asked).toEqual(["gone", "gone", "gone", "b", "c"]);
    a.stop();
    expect(l.letGo).toEqual(["c"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  // Regression (2026-12-23): each one that did not come was passed over at once for the next, so a line down for a second
  // or two went through the whole order, and nothing was fetched ahead for the rest of the visit.
  it("go on where they were once the line is back", async () => {
    const l = line();
    new Ahead(l.deps).next(() => ["a", "b", "c", "d"]);
    await looks(QUIET_LOOKS);
    // All that were on their way are lost with it, and it is one rest.
    for (const ms of [AGAIN_MS[0]!, AGAIN_MS[1]!]) {
      for (const u of ["a", "b", "c"]) await l.lands(u, false);
      await vi.advanceTimersByTimeAsync(ms);
    }
    for (const u of ["a", "b", "c", "d"]) await l.lands(u);
    expect(l.asked).toEqual(["a", "b", "c", "a", "b", "c", "a", "b", "c", "d"]);
  });
});

describe("what the page waits for", () => {
  it("counts a picture asked for until each who asked has it, and every image of the page still on its way", () => {
    vi.stubGlobal("Image", class {});
    vi.stubGlobal("document", { images: [{ complete: false, src: "https://here/hand.webp" }, { complete: true, src: "https://here/face.webp" }, { complete: false, src: "" }] });
    const one = askFor("stage.webp");
    const two = askFor("stage.webp");
    expect(awaited()).toEqual(["stage.webp", "https://here/hand.webp"]);
    one();
    one();
    expect(awaited()).toContain("stage.webp");
    two();
    expect(awaited()).toEqual(["https://here/hand.webp"]);
  });

  it("never waits for a drawing, a picture that landed before, or anything where no picture loads", () => {
    expect(hasCome("a.webp")).toBe(true);
    vi.stubGlobal("Image", class {});
    expect(hasCome("a.webp")).toBe(false);
    expect(hasCome("data:image/svg+xml,x")).toBe(true);
    hasLanded("a.webp");
    expect(hasCome("a.webp")).toBe(true);
    askFor("a.webp");
    expect(awaited()).toEqual([]);
  });

  it("is quiet once nothing was waited for a few looks in a row", async () => {
    let waits = ["a"];
    let calm = false;
    void quiet(() => waits).then(() => {
      calm = true;
    });
    await looks(10);
    expect(calm).toBe(false);
    waits = [];
    await looks(QUIET_LOOKS - 1);
    expect(calm).toBe(false);
    await looks(1);
    expect(calm).toBe(true);
  });
});

describe("the figures the next pages may stand", () => {
  // Regression (Last Train, a film on a line of 80 KB a second, 2026-12-23): every pose of an act's foes was asked for at
  // once as a run began, all of them waited for by the page as this saw it, and nothing here was fetched for 27 seconds: the
  // first stop opened without its painting.
  it("are readied each as its picture comes, and are neither asked for nor waited for before that", () => {
    const asked: string[] = [];
    vi.stubGlobal(
      "Image",
      class {
        set src(url: string) {
          asked.push(url);
        }
      },
    );
    loadFigures({ art: { picture: () => null, figure: (a, p) => `${a}.${p}.webp`, standIn: () => () => "" }, stage: { poses: () => ["idle", "hit"] } }, ["eel", "ram"]);
    expect([asked, awaited()]).toEqual([[], []]);
    hasLanded("ram.idle.webp");
    expect(asked).toEqual(["ram.idle.webp"]);
  });
});

// Regression (a film at 80 KB a second, 2026-12-23): 600 KB of the land behind a train, asked for as the page came, shared the
// line with the painting of the stop just gone to, and that page opened without it.
describe("a picture the page stands without", () => {
  beforeEach(() => vi.stubGlobal("Image", class {}));

  it("is fetched for itself only once it is here, and the page never waits for it", () => {
    const then = vi.fn();
    inTurn("land", then);
    expect(then).not.toHaveBeenCalled();
    expect(awaited()).toEqual([]);
    hasLanded("land");
    expect(then).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(TURN_MS);
    expect(then).toHaveBeenCalledTimes(1);
    inTurn("land", then);
    expect(then).toHaveBeenCalledTimes(2);
  });

  it("is fetched out of its turn only once nothing has landed for long, and not at all once it is given up", () => {
    const [then, not] = [vi.fn(), vi.fn()];
    inTurn("land", then);
    inTurn("land", not)();
    vi.advanceTimersByTime(TURN_MS - 1);
    hasLanded("cab");
    vi.advanceTimersByTime(TURN_MS - 1);
    expect(then).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(then).toHaveBeenCalledTimes(1);
    hasLanded("land");
    expect(then).toHaveBeenCalledTimes(1);
    expect(not).not.toHaveBeenCalled();
  });

  // Regression (a first visit measured, 2026-12-24): the wiki's files, asked for behind a title, let go a painting that had all but come.
  it("leaves room between two for what is asked for though nobody waits for it yet", async () => {
    const l = line(), ahead = new Ahead(l.deps), said: string[] = [];
    await ahead.between().then(() => said.push("none on its way"));
    ahead.next(() => ["painting", "foe", "card", "trophy"]);
    await looks(QUIET_LOOKS);
    void ahead.between().then(() => said.push("the three are here"));
    await looks(3);
    for (const u of ["painting", "foe"]) await l.lands(u);
    // None is begun behind them.
    expect([l.asked, said]).toEqual([["painting", "foe", "card"], ["none on its way"]]);
    await l.lands("card");
    expect([l.asked, l.letGo, said]).toEqual([["painting", "foe", "card"], [], ["none on its way", "the three are here"]]);
    l.page(["the wiki"]);
    await looks(QUIET_LOOKS + 1);
    expect(l.asked).toHaveLength(3);
    l.page([]);
    await looks(QUIET_LOOKS + 1);
    expect(l.asked).toEqual(["painting", "foe", "card", "trophy"]);
  });

  // The music of a page further on waits for this (audio/player.ts): it is megabytes long.
  it("has nothing left once the whole list is here, and says so to who waits for that: not before there is a list, nor between two of it", async () => {
    const l = line(), ahead = new Ahead(l.deps), said: string[] = [];
    void ahead.done().then(() => said.push("asked before the list stood"));
    await looks(20);
    expect(said).toEqual([]);
    const urls = ["painting", "foe", "card", "trophy"];
    ahead.next(() => urls);
    await looks(QUIET_LOOKS);
    void ahead.done().then(() => said.push("asked as it came"));
    for (const u of ["painting", "foe", "card"]) await l.lands(u);
    await looks(5);
    expect([l.asked, said]).toEqual([urls, []]);
    await l.lands("trophy");
    expect(said).toEqual(["asked before the list stood", "asked as it came"]);
    await looks(5);
    await ahead.done().then(() => said.push("asked after it"));
    // The run moves on, and there is more.
    ahead.next(() => ["boss"]);
    void ahead.done().then(() => said.push("asked for the next"));
    await looks(QUIET_LOOKS);
    expect(said).toHaveLength(3);
    await l.lands("boss", false);
    ahead.stop();
    await looks(0);
    expect(said).toHaveLength(4);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("lets go of who waits for the end of a list where the page is left before there was one", async () => {
    const ahead = new Ahead(line().deps), said = vi.fn();
    void ahead.done().then(said);
    ahead.stop();
    await looks(0);
    expect(said).toHaveBeenCalledOnce();
  });

  it("is not over while the nearest of it alone are here", async () => {
    const l = line(), ahead = new Ahead(l.deps), said = vi.fn();
    void ahead.first(() => ["story"]);
    ahead.next(() => ["story", "card"]);
    void ahead.done().then(said);
    await looks(QUIET_LOOKS);
    await l.lands("story");
    await looks(QUIET_LOOKS + 2);
    expect(l.asked).toEqual(["story", "card"]);
    expect(said).not.toHaveBeenCalled();
    await l.lands("card");
    expect(said).toHaveBeenCalledOnce();
  });

  it("holds nobody up once the one on its way is let go", async () => {
    const l = line(), ahead = new Ahead(l.deps), said = vi.fn();
    ahead.next(() => ["painting"]);
    await looks(QUIET_LOOKS);
    void ahead.between().then(said);
    l.page(["a card he took"]);
    await looks(1);
    expect(l.letGo).toEqual(["painting"]);
    expect(said).toHaveBeenCalledOnce();
  });
});

describe("a game that gives no order of its own", () => {
  const game = {
    words: { intro: { who: "", doing: "", screens: [{ picture: "panel/road", lines: [] }] } },
    art: { picture: (k: string) => (k === "relic/none" ? null : `${k}.webp`), figure: (a: string, p: string) => `${a}.${p}.webp`, standIn: () => () => "" },
    stage: { poses: () => ["idle", "hit"] },
    wiki: { cardFace: (id: string) => (id === "plain" ? null : ({ art: `card/${id}` } as CardFace)) },
    engine: { profiles: { fresh: null }, newRun: () => ["jab"], observe: (deck: readonly string[]) => holds(...deck) },
  } as unknown as GameClient<GameShape>;
  const holds = (...deck: readonly string[]) => ({ run: { deck: deck.map((card) => ({ card })) } });

  // Regression (a first visit measured, 2026-12-24): the cards came in the wiki's order, and the first hand's among the last.
  it("has its introduction's before a run, then the cards he begins with or carries, then its cards', trophies' and foes' by its wiki's pages", () => {
    const pages = ["t:burn", "c:ram", "c:plain", "r:bell", "r:none", "e:eel", "u:hand"];
    const things = ["card/ram.webp", "relic/bell.webp", null, "enemy/eel.idle.webp", "enemy/eel.hit.webp"];
    expect(plainOrder(game, null, pages)).toEqual(["panel/road.webp", "card/jab.webp", ...things]);
    expect(plainOrder(game, holds("jab", "kick", "jab", "plain"), pages)).toEqual(["card/jab.webp", "card/kick.webp", ...things]);
    expect(plainOrder(game, {}, pages)).toEqual(things);
  });

  it("has the title's and the new-run page's before any of them, and none of those once a run is on, as a game with an order of its own", () => {
    const [near, intro, card] = [["https://here/hero.webp"], "panel/road.webp", "card/ram.webp"];
    expect(comesNext(game, null, ["c:ram"], near)).toEqual([...near, intro, "card/jab.webp", card]);
    expect(comesNext(game, {}, ["c:ram"], near)).toEqual([card]);
    // The story he is about to see comes before the game's own, on a title and in a run it stands over.
    expect(comesNext(game, null, ["c:ram"], near, [intro])).toEqual([...near, intro, intro, "card/jab.webp", card]);
    expect(comesNext(game, {}, ["c:ram"], near, ["panel/door.webp"])).toEqual(["panel/door.webp", card]);
    const own = { ...game, nextPictures: (obs: unknown) => [obs === null ? "deck.webp" : "offer.webp"] };
    expect(comesNext(own, null, ["c:ram"], near)).toEqual([...near, "deck.webp"]);
    expect(comesNext(own, {}, ["c:ram"], near)).toEqual(["offer.webp"]);
  });
});
