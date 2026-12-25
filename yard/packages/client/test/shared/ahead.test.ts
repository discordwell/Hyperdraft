// What the page fetches before it is asked for (assets/ahead.ts, assets/next.ts), and what a fight no longer fetches at
// all. Regression (the owner's line, 2026-12-22: "stood empty for 15 seconds"): the first press asked for 136 sounds,
// three pieces of music and forty paintings nobody was looking at, all ahead of the place itself.

import { noir, noirStory } from "@yard/content-noir";
import { SCHEMA, callerNow, callerTomorrow, contentHash, initialRun, newRun, observe, seed } from "@yard/core";
import { describe, expect, it, vi } from "vitest";
import { hereOf, stockNext } from "../../src/shared/app/fetch-ahead.ts";
import { Ahead, ahead, AT_ONCE } from "../../src/shared/assets/ahead.ts";
import type { Errand } from "../../src/shared/assets/ahead.ts";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";
import type { Here } from "../../src/shared/assets/next.ts";
import { filesOf, homeAt, nextFrom, receiptHead, smallCard } from "../../src/shared/assets/next.ts";
import { initAssets, resolveAsset, undrawn } from "../../src/shared/assets/resolve.ts";
import { firstTurnState, saveSession, seamState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { ActorView, loadPose, posesOf, poseShape } from "../../src/stage/actors.ts";
import { loadBody, loadFolds } from "../../src/stage/body.ts";
import { hasBody } from "../../src/stage/made.ts";
import { GEO, realArt } from "../stage/art-geometry.ts";
import { testStore } from "./store-runs.ts";

// The build writes the list of bodies into the page (scripts/made-bodies.ts); here Augie has two.
vi.hoisted(() => Object.assign(globalThis, { __BODIES__: ["char.augie.boot", "char.augie.idle"] }));

/** Errands that end when told to, and the order they were started in. */
function errands() {
  const started: string[] = [];
  const ends = new Map<string, () => void>();
  const make = (...names: string[]): Errand[] => names.map((name) => ({ name, go: () => { started.push(name); return new Promise<void>((r) => ends.set(name, r)); } }));
  const end = async (...names: string[]) => { for (const n of names) ends.get(n)!(); await new Promise((r) => setTimeout(r, 0)); };
  return { started, make, end };
}

describe("the page's errands", () => {
  it("fetches a few at a time: the next scene, what is after it, then what is further off", async () => {
    const e = errands();
    const a = new Ahead(() => false);
    let came = () => {};
    void a.hold(new Promise<void>((r) => { came = r; }));
    a.want(e.make("place", "face"), e.make("map"), e.make("body.1", "body.2"));
    came();
    await new Promise((r) => setTimeout(r, 0));
    expect(e.started).toEqual(["place", "face", "body.1"]);
    expect(e.started).toHaveLength(AT_ONCE);
    await e.end("place", "face", "body.1");
    expect(e.started.slice(3)).toEqual(["body.2", "map"]);
  });

  it("starts nothing while the page's own pictures are on their way, and never asks twice", async () => {
    const e = errands();
    const a = new Ahead(() => false);
    let came = () => {};
    void a.hold(new Promise<void>((r) => { came = r; }));
    a.want(e.make("map"), []);
    expect(e.started).toEqual([]);
    came();
    await new Promise((r) => setTimeout(r, 0));
    expect(e.started).toEqual(["map"]);
    await e.end("map");
    a.want(e.make("map"), []);
    expect(e.started).toEqual(["map"]);
  });

  it("holds the music until the scene it plays under is here", async () => {
    const e = errands();
    const a = new Ahead(() => false);
    a.want(e.make("place"), e.make("map"));
    let plays = false;
    void a.settled().then(() => { plays = true; });
    await new Promise((r) => setTimeout(r, 0));
    expect(plays).toBe(false);
    await e.end("place");
    expect(plays).toBe(true);
  });
});

describe("what comes next", () => {
  const title: Here = { screen: "title", profile: NEW_CLIENT_PROFILE, lesson: false, prologue: null, act: 1, encounter: null, deck: [], offered: [], seam: [], dayOff: false, leads: [], reading: null };
  const painted = () => initAssets(noir.content, async () => ({ style: "B", source: "test", real: Object.fromEntries(CATALOG.map((r) => r.key.replaceAll("/", ".")).map((k) => [k, `${k}.webp`])), standins: {} }), async () => null);

  it("from the title: the opening's own place first, then whoever stands in it, then the starter's cards; the map after", async () => {
    await painted();
    const next = nextFrom(noir, title);
    const near = filesOf(next.near, 1);
    expect(near[0]).toContain("bg.case.somebodys_been_in_her_room");
    expect(near).toContain("bodies/char.augie.idle.bin");
    expect(near.filter((f) => f.includes("char.augie.boot"))).toEqual([]);
    expect(near.findIndex((f) => f.includes("person.landlady_word"))).toBeLessThan(near.findIndex((f) => f.includes("card.")));
    // Nobody who is not in the picture yet: 135 KB of a man of the third wave's stood before the first scene.
    for (const f of near) expect(f).not.toMatch(/mugger|person\.landlady\./);
    for (const c of new Set(noir.content.starterDeck)) expect(near.some((f) => f.includes(`card.${c}.`)), c).toBe(true);
    expect(filesOf(next.far, 1).some((f) => f.includes("map.harrow"))).toBe(true);
  });

  it("in a run's last fight: what its end stands on; from that end, the next run's first scene, and no opening, which it goes past", async () => {
    await painted();
    const after = { lost: ["panel/room9.last_page"], won: ["bodies/person.dot.bin"] };
    const at = (screen: string, encounter: Here["encounter"]) => nextFrom(noir, { ...title, screen, encounter, act: 3, after });
    const [last, other] = [noir.content.acts[2]!.boss.fallback, noir.content.acts[0].coldOpens[0]].map((id) => at("encounter", fight(id)).far);
    expect(last).toEqual(expect.arrayContaining([...after.lost, ...after.won]));
    expect(other).toContain(after.lost[0]);
    expect(other).not.toContain(after.won[0]);
    expect(at("over", null).near[0]).toBe(after.won[0]);
    expect(at("room9", null).near[0]).toBe(nextFrom(noir, title).near[0]);
    expect(at("room9", null).far).not.toContain("bg/act/1");
  });

  it("on the board: each lead's picture, and the place behind it", async () => {
    await painted();
    const lead = Object.values(noir.content.leads).find((l) => l.act === 1 && l.target.kind === "case")!;
    const place = noir.content.cases[lead.target.kind === "case" ? lead.target.case : lead.target.routes[0].case]!.place.plate;
    const next = nextFrom(noir, { ...title, screen: "board", leads: [lead.id] });
    expect(next.near).toContain(place);
    expect(next.soon).toContain(place);
  });

  // Regression (130 KB a second and 350 ms away, 2026-12-24): the reward's way out hung there without its tag, and two of
  // the first board's leads without a face, for a second each; the line had brought the pawnshop and three days off, 1.1 MB.
  it("in a fight, and on the page after it: the tag on the open file, and whoever may bring a lead, before the shop and the days off", async () => {
    await painted();
    const first = nextFrom(noir, { ...title, screen: "encounter", encounter: fight(noir.content.acts[0].coldOpens[0]) }), after = nextFrom(noir, { ...title, screen: "reward" });
    expect(first.soon).toContain("office/prop/tag");
    for (const who of ["bust/landlady", "bust/vendor"]) for (const list of [first.far, after.soon]) expect(list, who).toContain(who);
    expect(after.far).toContain("shop/pawnshop");
  });

  // Regression (the same line, 2026-12-24): the card he had taken stood in the next fight's hand without its picture, 12 KB
  // behind 640 KB of days off.
  it("on the board and the page before it: the card he has just taken, before the days off", async () => {
    await painted();
    const lead = Object.values(noir.content.leads).find((l) => l.act === 1 && l.target.kind === "case")!;
    for (const here of [{ screen: "reward" as const }, { screen: "board" as const, leads: [lead.id] }]) {
      const next = nextFrom(noir, { ...title, ...here, deck: ["talk_him_down"] });
      expect(next.soon, here.screen).toContain("small/card/talk_him_down");
      expect(next.far, here.screen).toContain("duty/study");
    }
  });

  // Regression (a stranger on the web, 2026-12-23): the first shop stood for some seconds with six white cards and four
  // white treasures. What it has out is known from the morning.
  it("on the board, and the fight before it: what the shop has out, small, before the fights' paintings", async () => {
    await painted();
    const { store } = testStore();
    const run = { ...initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] }), day: 3 };
    store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }));
    const stock = stockNext(store.currentSession());
    const s = store.currentSession()!;
    const fence = (s.lookDayOff("fence") ?? s.lookClosedDayOff("fence"))?.screen;
    if (fence?.view !== "fence") throw new Error("no shop");
    expect(stock).toEqual([...fence.cards.map((c) => `card/${c.card.card}`), ...fence.relics.map((r) => `relic/${r.relic}`)]);
    const lead = Object.values(noir.content.leads).find((l) => l.act === 1 && l.target.kind === "case")!;
    const next = nextFrom(noir, { ...hereOf(store.getSnapshot()), leads: [lead.id], stock });
    expect(next.soon.slice(0, stock.length)).toEqual(stock.map((k) => (k.startsWith("card/") ? `small/${k}` : k)));
    expect(next.far).toEqual(expect.arrayContaining(stock));
    expect(nextFrom(noir, { ...title, screen: "encounter", encounter: fight(noir.content.acts[0].coldOpens[0]), stock }).far).toContain(stock.at(-1));
  });

  /** The first turn of a case's fight. */
  const fight = (id: string) => {
    const { screen } = observe(noir, firstTurnState(noir, id));
    if (screen.view !== "encounter") throw new Error(`${id} did not start`);
    return screen;
  };

  // Regression (found in the shop's film, 2026-12-23): the store keeps the last fight's names, and every page after it
  // fetched that fight again: no lead's place, no shop and no night.
  it("on the board after a fight: the leads, and nothing of the fight that is over", async () => {
    const snap = testStore().store.getSnapshot();
    const over = fight(noir.content.acts[0].coldOpens[0]);
    expect(hereOf({ ...snap, screen: "encounter", encounter: over }).encounter).toBe(over);
    expect(hereOf({ ...snap, screen: "board", encounter: over }).encounter).toBeNull();
  });

  // Regression (the film of 2026-12-23): the page of what he takes stood over an empty frame until its pictures came.
  it("as a fight's last blow plays: what it offers, and what its close shows", async () => {
    await painted();
    const shown = noirStory.cases.find((c) => c.picture?.passed !== undefined)!;
    const enc = fight(shown.case);
    const offered = ["card/jab", "relic/fathers_flask"];
    const next = nextFrom(noir, { ...title, screen: "encounter", encounter: enc, offered });
    const head = receiptHead(shown.case);
    const frame = [...(head === null ? [] : [head]), shown.picture!.cracked, shown.picture!.passed, ...(shown.picture!.when ?? []).map((w) => w.then), "office/prop/tag"];
    // The cards by their small copies first, which the page is waited for with (app/fetch-ahead.ts `rewardPictures`).
    expect(next.near).toEqual([...offered.map(smallCard), ...offered, ...frame]);
    // Won within seconds of the first load, it stood empty still: what is known of that page goes before the scene's later pictures.
    // Then what the page after that one stands on: the small copies of the office and the map.
    const { soon } = nextFrom(noir, { ...title, screen: "encounter", encounter: enc });
    expect(soon.slice(0, frame.length)).toEqual(frame);
    expect(soon.slice(frame.length)).toEqual([...homeAt(1).office, ...homeAt(1).map]);
  });

  // Regression (the film of 2026-12-23): ACT TWO stood blurred for 1.2 seconds, its painting asked for as it was shown.
  it("the next act's card: with the pictures the act ends on, and first of all between the two acts", async () => {
    await painted();
    const [one, two] = noir.content.acts;
    const card = `bg/act/${two!.act}`;
    expect(nextFrom(noir, { ...title, screen: "encounter", act: one!.act, encounter: fight(one!.boss.fallback) }).far).toContain(card);
    const { store } = testStore();
    store.load(saveSession(noir, seamState(noir, 2, 30)));
    const seam = { phase: "heal", plan: { close: false, closing: null, heal: null, act: two!.act, opening: null, before: null } } as const;
    const here = hereOf({ ...store.getSnapshot(), screen: "board", seam });
    expect(nextFrom(noir, here).near[0]).toBe(card);
  });

  it("on the board: the pictures its days off close on", () => {
    for (const act of [1, 2, 3] as const) {
      const { far } = nextFrom(noir, { ...title, screen: "board", act });
      for (const d of noirStory.daysOff.filter((x) => x.act === act)) expect(far).toContain(d.picture);
    }
  });

  // Regression (a player's report, 2026-12-23): the first picture of a won run's end came up a blur.
  it("in an act's last case: the pictures the act ends on, and in no other case", async () => {
    await painted();
    const at = (act: Here["act"], id: string) => {
      return nextFrom(noir, { ...title, screen: "encounter", act, encounter: fight(id) }).far;
    };
    for (const act of noir.content.acts) {
      const ends = act.ending ?? act.closing ?? [];
      expect(ends.length, `act ${act.act}`).toBeGreaterThan(0);
      const first = ends[0]![0]!.panel.replace(".", "/");
      expect(at(act.act, act.boss.fallback), `act ${act.act}`).toContain(first);
      expect(at(act.act, act.coldOpens[0]), `act ${act.act}`).not.toContain(first);
    }
  });

  // Regression (the scenes' builder, 2026-12-23): on a slow line somebody at his work in the morning came up a blur.
  it("the evening before somebody calls: the painting he is met in, from the fight on, and none on another evening", async () => {
    await painted();
    const { days, list } = noir.content.callers!;
    const run = newRun(noir, { seed: seed(7), difficulty: "regular", profile: NEW_CLIENT_PROFILE }).run;
    const eve = { ...run, day: days[0]! - 1 };
    const at = callerTomorrow(noir, eve)?.at;
    expect(at).toBeDefined();
    expect(callerNow(noir, eve)).toBeNull();
    expect(list.filter((c) => c.on === undefined).map((c) => c.at)).toContain(at);
    expect(nextFrom(noir, { ...title, screen: "encounter", encounter: fight(noir.content.acts[0].coldOpens[0]), tomorrow: at! }).far).toContain(at);
    expect(filesOf([at!], 1)).toHaveLength(1);
    // While he takes what the fight pays, its small copy: the map stood for five seconds after the last card (2026-12-25).
    expect(nextFrom(noir, { ...title, screen: "reward", offered: ["card/jab"], tomorrow: at! }).near.slice(0, 2)).toEqual(["card/jab", `small/${at}`]);
  });

  // Regression (the lead, 2026-12-22): a new fight showed other people than the ones in it until their bodies had come.
  it("on the board: whoever stands in a lead's fight before what is further off, the lead he is reading about first", async () => {
    await painted();
    const [a, b] = Object.values(noir.content.leads).filter((l) => l.act === 1 && l.target.kind === "case");
    const place = (l: typeof a) => noir.content.cases[l!.target.kind === "case" ? l!.target.case : l!.target.routes[0].case]!.place.plate;
    const next = nextFrom(noir, { ...title, screen: "board", leads: [a!.id, b!.id], reading: b!.id });
    expect(next.soon).toContain("bodies/char.augie.idle.bin");
    expect(next.soon[0]).toBe(place(b));
    const e = errands();
    const line = new Ahead(() => false);
    line.want(e.make("map"), e.make("shop"), e.make("body.1", "body.2"));
    await new Promise((r) => setTimeout(r, 0));
    expect(e.started).toEqual(["map", "body.1", "body.2"]);
    await e.end("map", "body.1", "body.2");
    expect(e.started.slice(3)).toEqual(["shop"]);
  });
});

/** Waits for what asks again after seconds (assets/retry.ts), with the clock made to run. */
const inTheEnd = async (asked: Promise<unknown>): Promise<void> => {
  let over = false;
  void asked.then(() => (over = true));
  while (!over) {
    await vi.advanceTimersByTimeAsync(1000);
    await new Promise((r) => setImmediate(r));
  }
};

describe("someone with no painting", () => {
  // Regression (the owner's line, 2026-12-22): three men of Act 3 had none yet, and every page fetched the drawings in
  // code before its first scene.
  it("has the drawings fetched for him, and nobody painted does", async () => {
    await initAssets(noir.content, async () => ({ style: "B", source: "test", real: Object.fromEntries(CATALOG.filter((r) => !r.file.startsWith("char.mr_pope.")).map((r) => [r.file, `${r.file}.webp`])), standins: {} }), async () => null);
    const asked: string[] = [];
    vi.stubGlobal("Image", class { onerror = () => {}; set src(url: string) { asked.push(url); queueMicrotask(() => this.onerror()); } });
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      expect(undrawn(resolveAsset("char/mr_pope/idle", 3))).toBe(true);
      await inTheEnd(loadPose("mugger", "idle", 3));
      expect(new Set(asked)).toEqual(new Set(["art/B/char.mugger.idle.webp"]));
      expect(undrawn(resolveAsset("char/mr_pope/idle", 3))).toBe(true);
      await loadPose("mr_pope", "idle", 3);
      expect(asked.at(-1)).toMatch(/^data:image\/svg/);
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});

describe("a fighter in the 3D fight", () => {
  it("asks for the body he stands in first, for the ones he strikes in once the scene stands, and for none nobody made", async () => {
    const asked: string[] = [];
    const turn = () => new Promise((r) => setTimeout(r, 0));
    vi.stubGlobal("Image", class { onerror = () => {}; set src(url: string) { asked.push(url); queueMicrotask(() => this.onerror()); } });
    vi.stubGlobal("fetch", async (url: string) => { asked.push(url); return new Response(null, { status: 404 }); });
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(hasBody("mugger")).toBe(false);
      expect(await loadBody("char.mugger.hurt", { x: 0, y: 0 })).toBeNull();
      expect(asked).toEqual([]);
      let hand = () => {};
      void ahead.hold(new Promise<void>((r) => { hand = r; }));
      ahead.want([], []);
      const blow = loadBody("char.augie.boot", { x: 0, y: 0 });
      void loadBody("char.augie.idle", { x: 0, y: 0 });
      // Regression (a first visit on a slow line, 2026-12-24): the folds of every blow came at once, 440 KB before the opening's next picture.
      for (const file of ["char.augie.boot", "char.augie.idle"]) void loadFolds(file);
      await turn();
      expect(asked).toContain("bodies/char.augie.idle.bin");
      expect(asked.filter((f) => f.includes("boot"))).toEqual([]);
      vi.useFakeTimers({ toFake: ["setTimeout"] });
      hand();
      await inTheEnd(blow);
      expect(asked.filter((f) => f.startsWith("relief/")).slice(0, 1)).toEqual(["relief/char.augie.idle.webp"]);
      expect(asked).toContain("bodies/char.augie.boot.bin");
    } finally {
      vi.useRealTimers();
      said.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("stands by the measures the build took of his paintings, the same the stage takes, and asks for none of them", async () => {
    await realArt(noir.content);
    let same = 0;
    for (const [id, c] of Object.entries(GEO.characters))
      for (const [pose, m] of Object.entries(c.poses)) {
        const art = poseShape(id, pose, 1);
        // One repainted since the test's measures were taken (art-geometry.json) is another picture.
        if (art === null || art.width !== m.width || art.height !== m.height) continue;
        same++;
        for (const k of ["top", "bottom", "left", "right", "feetX"] as const) expect(Math.abs(art[k] - m[k]), `${id} ${pose} ${k}`).toBeLessThan(0.02 * m.width);
      }
    expect(same).toBeGreaterThan(100);
    // No picture can load here: a view that asked for one would answer with its loads.
    expect(new ActorView().load("mugger", "minion", 1, "measures")).toEqual([]);
    expect(posesOf("mugger", "minion")).toContain("idle");
  });
});
