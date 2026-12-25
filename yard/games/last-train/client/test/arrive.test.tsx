// A page the train comes to opens with its painting there (arrive.ts): on the step's own replay the chart stays until the
// picture has come, six seconds at most.
// Regression (a film on a line of 80 KB a second, 2026-12-23): the event The Bum Steer, reached within the first minute,
// opened on a flat grey drawing of a train on bare green in three of three tries, still so after 12 seconds.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { awaited, forgetComing, hasLanded, toCome } from "../../../../packages/shell/src/art/coming.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { MOST_MS, forgetWaits, landOf, lineOf, opensOn, whenHere } from "../arrive.ts";
import { art, figureUrl, finalUrl, pagePicture } from "../art.tsx";
import { client } from "../index.tsx";
import { INTRO } from "../intro.ts";
import { chartFirst, needs, nextPictures } from "../next.ts";
import type { LtObs, Shape } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { RUN, SLOWS, runsAt } from "../sheet/layout.ts";
import { ridersAt } from "../stopnow.ts";
import { encounterOf } from "../table.tsx";
import { redraw } from "./page-at.tsx";

/** A page's clock that a test moves, going by itself for all the page knows. */
class Ticking extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

/** Every picture asked for, to be landed or refused by hand. */
class Picture {
  static readonly asked = new Map<string, Picture[]>();
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private at = "";
  get src(): string {
    return this.at;
  }
  set src(url: string) {
    this.at = url;
    Picture.asked.set(url, [...(Picture.asked.get(url) ?? []), this]);
  }
  decode(): Promise<void> {
    return Promise.resolve();
  }
}
const lands = (url: string): void => Picture.asked.get(url)?.forEach((p) => p.onload?.());
const fails = (url: string): void => Picture.asked.get(url)?.forEach((p) => p.onerror?.());

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("Image", Picture);
  Picture.asked.clear();
  forgetComing();
  forgetWaits();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** A run on the chart with a stop of this kind open, and the key that takes her there; for the shed, at a water stop. */
function beforeA(kind: string): { readonly s: GameState; readonly key: string } {
  if (kind === "shed") {
    const { s, key } = beforeA("water");
    return { s: take(s, key).state, key: "offDuty:study" };
  }
  for (let n = 1; n < 60; n++) {
    let s = newRun(game, { seed: seed(n), difficulty: "regular" });
    for (let i = 0; i < 16; i++) {
      const o = observe(game, s);
      const travels = o.legal.map((l) => l.key).filter((k) => k.startsWith("travel:"));
      const to = travels.find((k) => o.run.map!.stops.some((x) => `travel:${x.id}` === k && x.kind === kind));
      if (to !== undefined) return { s, key: to };
      s = s.screen.screen === "encounter" ? winFight(s).state : take(s, travels[0] ?? (o.legal.find((l) => /^(skip|leave)|:(pass|on)$/.test(l.key)) ?? o.legal[0]!).key).state;
    }
  }
  throw new Error(`no chart with a ${kind} open`);
}

/** A run's page at a state, its clock going by hand. */
function pageAt(s: GameState, motion: "full" | "reduced" = "full") {
  const clock = new Ticking();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "normal", motion });
  store.loadFixture({ inner: s, seam: [] });
  store.settleNow();
  const page = (): string => {
    const { model, shell } = store.getSnapshot();
    const r = client.views.route(model, shell);
    return [r.view, r.view === "service" ? r.service : r.part].filter((x) => x !== undefined).join(":");
  };
  const go = async (ms: number): Promise<void> => {
    for (let t = 0; t < ms; t += 16) {
      clock.advance(16);
      await vi.advanceTimersByTimeAsync(16);
    }
  };
  /** Presses a key with every picture of the page it leads to here but `without`. */
  const press = (key: string, without: readonly (string | null)[]): void => {
    for (const url of [...opensOn(seenAfter(s, key)), ...opensOn(store.getSnapshot().obs!)]) if (!without.includes(url)) hasLanded(url);
    expect(store.press(key)).toBeNull();
  };
  return { store, page, go, press };
}
/** What the page after a step is drawn from. */
function seenAfter(s: GameState, key: string): LtObs {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: take(s, key).state, seam: [] });
  return store.getSnapshot().obs!;
}

/** Each page the chart leads to, with one picture it is nothing without (`what`: which, where a page has several). */
const PAGES: readonly (readonly [kind: string, page: string, of: (o: LtObs) => string | null, what?: string])[] = [
  ["unknown", "run:stop", (o) => finalUrl(`panel.${(o.road!.stop!.key === "deal" ? `a${o.inner.run.act}_deal` : o.road!.stop!.key!).replace("-", "_")}`)],
  ["pickup", "run:stop", (o) => figureUrl(ridersAt(o.road!.stop!)[0]!, "idle")],
  ["shop", "service:fence", () => figureUrl("trader", "idle")],
  ["find", "run:stop", () => figureUrl("car_caboose", "idle")],
  ["shed", "service:study", () => pagePicture("shed") ?? null],
  ["fight", "fight", (o) => figureUrl(ART.foe(String(encounterOf(o)!.enemies[0]!.enemy)), "idle")],
  // Regression (a first visit filmed on a phone and a slow line, 2026-12-24): she stood still for 4.7 s under a picture of the chart, till the hand and the land were here.
  ["fight", "fight", (o) => art.picture(`card/${String(encounterOf(o)!.hand[0]!.card)}`), "the hand a fight deals her"],
  ["fight", "fight", (o) => landOf(o.inner.run.act).find((url) => url!.includes("-near")) ?? null, "the land a fight goes by"],
];

describe("a page the chart leads to", () => {
  for (const [kind, name, of, what] of PAGES) {
    it(`waits where she is for ${what ?? `what a ${kind} opens on`}, and opens as it has come`, async () => {
      const { s, key } = beforeA(kind);
      const picture = of(seenAfter(s, key))!;
      expect(opensOn(seenAfter(s, key))).toContain(picture);
      const p = pageAt(s);
      // The shed is entered from the station, every other page from the chart.
      const from = kind === "shed" ? "service:station" : "run";
      expect(p.page()).toBe(from);
      p.press(key, [picture]);
      await p.go(4000);
      expect(p.page()).toBe(from);
      expect(p.store.getSnapshot().shell.busy).toBe(true);
      lands(picture);
      await p.go(100);
      expect(p.page()).toBe(name);
    });
  }

  it("opens at the limit where its picture does not come, which is asked for again and leaves her free to go on", async () => {
    const { s, key } = beforeA("unknown");
    const picture = PAGES[0]![2](seenAfter(s, key))!;
    const p = pageAt(s);
    p.press(key, [picture]);
    await p.go(100);
    fails(picture);
    await p.go(MOST_MS - 500);
    expect(p.page()).toBe("run");
    await p.go(600);
    expect(p.page()).toBe("run:stop");
    expect(Picture.asked.get(picture)!.length).toBeGreaterThan(1);
    // The way past is there to be pressed (once what a page led to does not take the last press for its own), and takes her
    // back to the chart at once.
    await p.go(400);
    const past = p.store.getSnapshot().legal.map((l) => l.key).find((k) => k.endsWith(":on"))!;
    expect(p.store.press(past)).toBeNull();
    await p.go(200);
    expect(p.page()).toBe("run");
  });

  it("is not a frame later where everything is here, with the motion on or off", async () => {
    const { s, key } = beforeA("unknown");
    for (const [motion, ms] of [["full", RUN.all + 32], ["reduced", 32]] as const) {
      const p = pageAt(s, motion);
      p.press(key, []);
      if (motion === "full") {
        await p.go(RUN.all - 32);
        expect(p.page()).toBe("run");
      }
      await p.go(motion === "full" ? 64 : ms);
      expect(p.page()).toBe("run:stop");
    }
  });

  it("waits with the motion off too", async () => {
    const { s, key } = beforeA("unknown");
    const picture = PAGES[0]![2](seenAfter(s, key))!;
    const p = pageAt(s, "reduced");
    p.press(key, [picture]);
    await p.go(2000);
    expect(p.page()).toBe("run");
    lands(picture);
    await p.go(100);
    expect(p.page()).toBe("run:stop");
  });
});

describe("a run gone on with at a stop", () => {
  it("opens under a closed iris until the stop's picture is here, and with none where it is", () => {
    const { s, key } = beforeA("unknown");
    const { store } = pageAt(take(s, key).state);
    const drawn = (): string => redraw(store, { w: 1728, h: 934 }, "desk").markup;
    expect(drawn()).toContain('data-iris="shut"');
    for (const url of opensOn(store.getSnapshot().obs!)) hasLanded(url);
    expect(drawn()).not.toContain("data-iris");
  });
});

describe("what a page is nothing without", () => {
  it("is Buck's cab with everyone in it as a run begins, and is fetched with the cards he holds out before anything else", () => {
    const start = pageAt(newRun(game, { seed: seed(3), difficulty: "regular" })).store.getSnapshot();
    const cab = [art.picture("panel/home_cab"), ...["stoker", "player", "ox"].map((id) => figureUrl(id, "idle"))];
    expect(opensOn(start.obs!)).toEqual(expect.arrayContaining(cab));
    const held = start.legal.flatMap((l) => /:buck:(?!pass)(\w+)$/.exec(l.key)?.[1] ?? []).map((k) => art.picture(`card/${k}`));
    expect(held).toHaveLength(3);
    const list = nextPictures(start.obs).filter((u) => u !== null);
    expect(new Set(list.slice(0, 7))).toEqual(new Set([...cab, ...held]));
    // The control that leads to it fills till then, and the page it is on stays itself (`GameClient.needs`).
    expect(new Set(needs("over:scene:1", start.obs))).toEqual(new Set([...cab, ...held]));
    expect(needs("intro", null)![0]).toBe(art.picture(INTRO.screens![0]!.picture));
    for (const page of ["run", "fight", "title", "over:deck"]) expect(needs(page, start.obs), page).toBeNull();
  });

  // Regression (a first visit filmed on a slow line, 2026-12-24): the wiki and two pictures of blows had the line while
  // Buck's cards were read, and the first fight waited for its hand and its land.
  it("is, of the first fight, fetched while Buck's cards are read, right after the cab, and before anything else asks", async () => {
    const { obs } = pageAt(newRun(game, { seed: seed(3), difficulty: "regular" })).store.getSnapshot(), o = obs!;
    const cab = opensOn(o);
    for (const url of cab) hasLanded(url);
    const stops = chartFirst(o), order: string[] = [];
    // Nothing else is begun meanwhile, and the page itself waits for none of it.
    expect(awaited().length).toBeGreaterThan(20);
    expect(toCome().filter((url) => !url.includes("card."))).toEqual([]);
    while (awaited().length > 0) for (const url of awaited()) if (Picture.asked.has(url)) (order.push(url), lands(url));
    const at = (url: string | null): number => (expect(order, String(url)).toContain(url), order.indexOf(url!));
    const [line, hand, land] = [lineOf(1), o.inner.run.deck.map((c) => art.picture(`card/${String(c.card)}`)), landOf(1)].map((all) => all.filter((url) => !cab.includes(url!)).map(at)) as [number[], number[], number[]];
    expect(Math.max(...line)).toBeLessThan(Math.min(...hand));
    expect(Math.max(...hand)).toBeLessThan(Math.min(...land));
    stops();
  });

  it("goes on from one picture of the story to the next once that is here, a second press asking for nothing more", async () => {
    let gone = 0;
    whenHere(["next.webp"], () => void gone++);
    whenHere(["next.webp"], () => void gone++);
    await vi.advanceTimersByTimeAsync(1000);
    expect(gone).toBe(0);
    lands("next.webp");
    await vi.advanceTimersByTimeAsync(100);
    expect(gone).toBe(1);
    whenHere(["next.webp"], () => void gone++);
    expect(gone).toBe(2);
  });
});

describe("her run on the chart", () => {
  it("slows where the page waits and rolls on, never back and never there", () => {
    const at = Array.from({ length: 400 }, (_, i) => runsAt(i * 16, SLOWS));
    for (let i = 1; i < at.length; i++) expect(at[i]!).toBeGreaterThanOrEqual(at[i - 1]!);
    expect(at.at(-1)!).toBeLessThan(RUN.end);
    expect(at.at(-1)! - at[100]!).toBeGreaterThan(10);
    expect(runsAt(5000, null)).toBe(RUN.all);
  });
});
