// What the page fetches before it is asked for (assets/ahead.ts, assets/next.ts), and what a fight no longer fetches at
// all. Regression (the owner's line, 2026-12-22: "stood empty for 15 seconds"): the first press asked for 136 sounds,
// three pieces of music and forty paintings nobody was looking at, all ahead of the place itself.

import { noir, noirStory } from "@yard/content-noir";
import { SCHEMA, contentHash, initialRun, observe, seed } from "@yard/core";
import { describe, expect, it, vi } from "vitest";
import { hereOf, stockNext } from "../../src/shared/app/fetch-ahead.ts";
import { Ahead } from "../../src/shared/assets/ahead.ts";
import type { Errand } from "../../src/shared/assets/ahead.ts";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";
import type { Here } from "../../src/shared/assets/next.ts";
import { filesOf, homeAt, nextFrom, receiptHead, smallCard } from "../../src/shared/assets/next.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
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

