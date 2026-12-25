// What a first run asks the line for, in which order (shared/app/fetch-ahead.ts, opening-first.ts). Regression (a first
// visit on a line of 130 KB a second, 2026-12-24): the opening's painted pictures came after the fight's page, its stage,
// its people and seven cards nobody saw yet, so each stood blurred, then half drawn, and the first after five dark seconds.

import { noir, noirStory } from "@yard/content-noir";
import { beforeEach, expect, it, vi } from "vitest";
import type { Store } from "../../src/shared/app/store.ts";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";

const asked: string[] = vi.hoisted(() => []);
vi.hoisted(() => Object.assign(globalThis, { __BODIES__: ["char.augie.idle"] }));
/** How long a picture is on its way. */
let onLine: (url: string) => Promise<unknown>;
/** The page's later parts, none of them here yet, each named as it is asked for. */
const freshParts = () => vi.doMock("../../src/shared/app/parts.ts", async () => {
  const { later } = await import("../../src/shared/app/later.tsx");
  const part = (name: string) => later(async () => void asked.push(name));
  return Object.fromEntries(["TITLE_PICTURE", "END_PEOPLE", "FIGHT", "PICTURES", "WIKI", "OPENING", "DRAWINGS", "STAGE", "BETWEEN"].map((n) => [n, part(n)]));
});

/** The browser's word on what the line has brought: ten files of 60 KB, each in so many ms. */
const line = (ms: number) => vi.spyOn(performance, "getEntriesByType").mockReturnValue(Array.from({ length: 10 }, (_, i) => ({ transferSize: 60_000, responseStart: i * ms, responseEnd: (i + 1) * ms })) as unknown as PerformanceEntryList);

const turns = async () => { for (let i = 0; i < 60; i++) await new Promise((r) => setTimeout(r, 0)); };

/** What somebody new begins on such a line, from its press on: what was asked for, in its order. */
async function firstRun(ms: number, begins: (store: Store) => unknown = (store) => store.newRun("regular"), made?: () => Promise<Store>): Promise<readonly string[]> {
  vi.resetModules();
  freshParts();
  asked.length = 0;
  line(ms);
  const { initAssets } = await import("../../src/shared/assets/resolve.ts");
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real: Object.fromEntries(CATALOG.map((r) => r.key.replaceAll("/", ".")).map((k) => [k, `${k}.webp`])), standins: {} }), async () => null);
  const { installFetchAhead } = await import("../../src/shared/app/fetch-ahead.ts");
  const store = made === undefined ? (await import("./store-runs.ts")).testStore().store : await made();
  await begins(store);
  installFetchAhead(store);
  await turns();
  return [...asked];
}
beforeEach(() => {
  onLine = () => Promise.resolve();
  vi.stubGlobal("Image", class { onload = () => {}; decode = () => Promise.resolve(); set src(url: string) { asked.push(url); void onLine(url).then(() => setTimeout(() => this.onload(), 0)); } });
  vi.stubGlobal("fetch", async (url: string) => { asked.push(url); return new Response(new Uint8Array(1)); });
  return () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); };
});

const panels = noirStory.intro.map((p) => p.panel.replaceAll("/", "."));
const at = (list: readonly string[], name: string): number => { const i = list.findIndex((f) => f.includes(name)); return i < 0 ? Infinity : i; };

// The first to run reads the whole client in, longer than five seconds on a busy machine.
it("on a slow line: the opening's code, faces and pictures, all of them before anything of the fight under it", async () => {
  const list = await firstRun(500);
  expect(list[0]).toBe("OPENING");
  const told = Math.max(...panels.map((p) => at(list, p)), at(list, "bust.augie"), at(list, "bg.act.1"));
  expect(told).toBeLessThan(Infinity);
  expect(list.slice(0, told + 1).filter((f) => !/OPENING|panel\.intro|bust\.|bg\.act\.1|char\.augie\.idle/.test(f))).toEqual([]);
  for (const of of ["FIGHT", "STAGE", "bodies/char.augie.idle"]) expect(at(list, of), of).toBeGreaterThan(told);
  expect(at(list, "STAGE")).toBeLessThan(Infinity);
  // The first panel is the first he sees. Regression (2026-12-24): the face of his last words came before it, and black stood for as long.
  expect(at(list, panels[0]!)).toBe(1);
}, 60_000);

/** REGULAR pressed on the title, on a slow line, where the first panel is here when `comes` says so. */
async function pressed(comes: Promise<unknown>) {
  let store: Store | null = null;
  const said: (number | "ends")[] = [];
  onLine = (url) => (url.includes(panels[0]!) ? comes : Promise.resolve());
  const list = await firstRun(500, (s) => s.startRun("regular"), async () => {
    const [{ Store }, { ManualClock }, { onFirstBeat }] = await Promise.all([import("../../src/shared/app/store.ts"), import("../../src/shared/timeline/clock.ts"), import("../../src/shared/app/first-beat.ts")]);
    const it: Store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, newest: onFirstBeat((_, here) => (here(), () => {}), () => it.getSnapshot().profile, () => ({ lacks: (n) => void said.push(n), ends: () => void said.push("ends") })) });
    return (store = it);
  });
  return { list, said, now: () => store!.getSnapshot(), store: store! as Store };
}

it("on a slow line the title stands, the choice lit, until the first panel is here, and nothing else is fetched", async () => {
  let here = () => {};
  const it = await pressed(new Promise<void>((r) => (here = r)));
  expect(it.now()).toMatchObject({ screen: "title", coming: "regular", prologue: null });
  expect(it.list.filter((f) => !/OPENING|panel\.intro\.city/.test(f))).toEqual([]);
  expect(it.said.at(-1)).toBe(1);
  here();
  await turns();
  expect(it.now()).toMatchObject({ coming: null, prologue: {} });
  expect(it.said.at(-1)).toBe("ends");
  expect(at(asked, panels[1]!)).toBeLessThan(at(asked, "FIGHT"));
});

it("and five seconds at the most", async () => {
  const real = setTimeout;
  vi.stubGlobal("setTimeout", (fn: () => void, ms = 0) => real(fn, ms === 5000 ? 20 : ms));
  const it = await pressed(new Promise(() => {}));
  await new Promise((r) => real(r, 40));
  expect(it.now()).toMatchObject({ coming: null, prologue: {} });
});

it("something else pressed meanwhile takes it back", async () => {
  let here = () => {};
  const it = await pressed(new Promise<void>((r) => (here = r)));
  it.store.newRun("hard", { mode: "fixture" });
  here();
  await turns();
  expect(it.now().obs?.run.difficulty).toBe("hard");
});

it("on a fast one: the fight first, which the opening's first beat takes a picture of", async () => {
  const list = await firstRun(5);
  for (const of of ["FIGHT", "STAGE", "bodies/char.augie.idle"]) expect(at(list, of), of).toBeLessThan(at(list, panels[0]!));
  expect(at(list, panels.at(-1)!)).toBeLessThan(Infinity);
});

it("the tutorial: its place, which is all there is to see until the fight's page has come, and with it the hand he is dealt there", async () => {
  const list = await firstRun(500, async (store) => (await import("../../src/run/teach/course.ts")).startLessons(store, "title"));
  expect(list[0]).toMatch(/bg\.case\./);
  // The cards were blank for a second as they were dealt: asked for with the stage's code, 270 KB.
  const cards = list.slice(1, at(list, "FIGHT"));
  expect(cards.length).toBeGreaterThan(2);
  expect(cards.filter((f) => !/card\./.test(f))).toEqual([]);
});
