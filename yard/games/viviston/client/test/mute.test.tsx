// The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button". A ruling: every kind of page has it, and S does the same on all of them.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Model, Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { fresh, letGo, update } from "../local.ts";
import { skins } from "../theme.ts";

vi.mock("react-dom", async (own) => ({ ...(await own<object>()), createPortal: (it: unknown) => it }));
vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));
vi.mock("../her-layer.tsx", async (own) => ({ ...(await own<object>()), Her: () => null, under: () => ({ sheet: null }) }));
vi.mock("../water.tsx", () => ({ Water: () => null }));
vi.mock("../greets.tsx", () => ({ Greets: () => null }));
vi.mock("../at-work.tsx", () => ({ AtWork: () => null, Stars: () => null, useLeaves: () => ({ pressed: null, leaves: null, go: () => undefined }) }));

const told: boolean[] = [];
vi.mock("../sound/mouth.ts", async (own) => ({ ...(await own<object>()), keeps: (s: { readonly sound: boolean }) => void told.push(s.sound) }));
const { useSoundKey } = await import("../mute.tsx");
const { Title } = await import("../title.tsx"), { Signs } = await import("../corner.tsx"), { EndPage } = await import("../ending.tsx"), { INTRO, Reader } = await import("../comic/reader.tsx"), { Open } = await import("../handbook/open.tsx"), { turn } = await import("../handbook/way.ts");
const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: Parameters<GameClient<Shape>["slice"]["model"]>[0]): Model => ({ obs: i.obs, newest: i.obs, purse: { blood: 1, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }), update, onStep: (_: unknown, local: unknown) => local, cancel: letGo },
  cues: { panels: () => [], beats: () => [] }, views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;
const opened = (): Store<Shape> => new Store<Shape>({ game, clock: new ManualClock(), storage: memoryStore(), strict: true, randomSeed: () => 7, replayer: fakeReplayer });
const signs = (store: Store<Shape>, page: ReactElement): readonly string[] => [...renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}>{page}</StoreContext.Provider>).matchAll(/<button[^>]*data-control="sound"[^>]*>/g)].map(([it]) => /aria-label="([^"]*)"/.exec(it)?.[1] ?? "");
/** Where the comic hangs is all it asks of the page. */
const comic: typeof signs = (...of) => { vi.stubGlobal("document", { body: null, querySelector: () => null }); try { return signs(...of); } finally { vi.unstubAllGlobals(); } };
beforeEach(() => { vi.stubEnv("SSR", false); });

it.each([["a desk", 1440, 900, "desk"], ["a phone", 844, 390, "phone"], ["a small phone", 667, 331, "phone"]] as const)("every kind of page has the sound's switch, on %s", (_, w, h, form) => {
  Object.assign(globalThis, { innerWidth: w, innerHeight: h });
  const store = opened(), fits = boxFor({ w, h }, form, true); if (!fits.ok) throw new Error("no room"); const { box } = fits, send = (m: Parameters<typeof store.send>[0]): void => void store.send(m), has = () => ({ model: store.getSnapshot().model, send });
  for (const sound of [true, false]) {
    const says = [sound ? "Sound is on" : "Sound is off"]; store.setSettings({ sound });
    expect(signs(store, <Title box={box} {...has()} />), "the title").toEqual(says);
    expect(signs(store, <Signs phone={form === "phone"} {...has()} />), "every page of a run").toEqual(says);
    for (const why of ["tells", "again"] as const) for (const at of [0, INTRO.length - 1]) expect(comic(store, <Reader open={{ pages: INTRO, why, on: "Go on", at, then: () => undefined }} heard={has()} />), `page ${at} of the comic`).toEqual(says);
  }
  // The last page of a run draws the signs itself, and the wiki lies over all of them.
  store.setSettings({ sound: true }); store.newRun("regular"); const { model } = store.getSnapshot(); for (const way of [[null], ["t:stow"]]) { turn(way); expect(comic(store, <Open run={model.obs} over={null} heard={has()} />), `the wiki at ${way}`).toEqual(["Sound is on"]); } turn([]); const page: NonNullable<Model["obs"]>["page"] = { at: "end", won: false, arrived: 0, wounds: [0, 0, 0, 0, 0] };
  expect(signs(store, <EndPage box={box} model={{ ...model, obs: { ...model.obs!, page } }} send={send} />), "the end").toEqual(["Sound is on"]);
});

// Regression (2026-12-27): what happens inside a turn is said by a second player, and that one heard of the settings only with its next sound: what rang as the sound was turned off rang on.
it("the player of what happens in a turn is told at once", () => {
  const Page = (props: Parameters<typeof useSoundKey>[0]): null => { useSoundKey(props); return null; }, store = opened(), shows = (): string => renderToStaticMarkup(<Page model={store.getSnapshot().model} send={() => undefined} />);
  told.length = 0; for (const sound of [true, false, true]) { store.setSettings({ sound }); shows(); }
  expect(told).toEqual([true, false, true]);
});

it("S turns it off and on, and is a letter where one writes", async () => {
  const keyed: ((e: object) => void)[] = []; vi.stubGlobal("HTMLInputElement", class { type = "text"; }); vi.stubGlobal("window", { addEventListener: (what: string, f: (e: object) => void) => { if (what === "keydown") keyed.push(f); } }); vi.resetModules();
  const { hearsKey } = await import("../mute.tsx");
  const store = opened(), off = hearsKey(() => ({ model: store.getSnapshot().model, send: (m) => void store.send(m) })), press = (key: string, more: object = {}): boolean => { for (const f of keyed) f({ key, target: null, repeat: false, ctrlKey: false, metaKey: false, altKey: false, preventDefault: () => undefined, stopPropagation: () => undefined, ...more }); return store.getSnapshot().shell.settings.sound; };
  expect([press("s"), press("S"), press("m"), press("s", { metaKey: true }), press("s", { target: new HTMLInputElement() })]).toEqual([false, true, true, true, true]);
  off(); expect(press("s")).toBe(true); vi.unstubAllGlobals();
});
