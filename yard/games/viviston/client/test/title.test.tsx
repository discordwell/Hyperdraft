// The title: three ways to start and one press each, and nothing given up unread (asked for so, 2026-12-24).
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts title

import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, namespaceOf, storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Shelf, keptDrawer } from "../../../../packages/shell/src/kept/shelf.ts";
import type { Past } from "../../../../packages/shell/src/session/past.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Leaves } from "../at-work.tsx";
import type { Model, Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { fresh, letGo, update } from "../local.ts";
import { skins } from "../theme.ts";
import type * as When from "../lesson/when.ts";

/** What each button does as it was drawn last: drawn without a browser a page says it nowhere else. */
const does = vi.hoisted(() => new Map<string, (e: object) => void>());
const heard = vi.hoisted(() => <M extends Record<string, unknown>>(own: M): M => Object.fromEntries(Object.entries(own).map(([name, f]) => [name, !name.startsWith("jsx") ? f : (type: unknown, props: Record<string, unknown>, ...rest: unknown[]) => {
  if (type === "button" && typeof props["data-control"] === "string") does.set(props["data-control"], props["onClick"] as (e: object) => void);
  return (f as (...all: unknown[]) => unknown)(type, props, ...rest);
}])) as M);
vi.mock("react/jsx-dev-runtime", async (own) => heard(await own<Record<string, unknown>>()));
vi.mock("react/jsx-runtime", async (own) => heard(await own<Record<string, unknown>>()));
// Her body, her cranes and the layers behind the page are the window's own.
vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));
vi.mock("../her-layer.tsx", async (own) => ({ ...(await own<object>()), Her: () => null }));
vi.mock("../water.tsx", () => ({ Water: () => null }));
vi.mock("../greets.tsx", () => ({ Greets: () => null }));
/** Which way on was pressed, kept from one drawing of the title to the next: without a browser nothing else keeps it. */
const held: { pressed: string | null } = { pressed: null };
vi.mock("../at-work.tsx", () => ({ AtWork: () => null, Stars: () => null, useLeaves: (): Leaves => ({ pressed: held.pressed, leaves: null, go: (control, _, comes, what) => { if (held.pressed !== null) return; held.pressed = control; const its = comes(); if (its === null) what(); else void its.then(what); } }) }));

/** Whether the pictures of the next page are here; and what lets those come that are on their way. */
const line = { fast: true, comes: () => {} };
vi.mock("../../look/fetched.ts", () => ({ isHere: () => (line.fast ? {} : null), fetched: () => (line.fast ? Promise.resolve({}) : new Promise((done) => { const before = line.comes; line.comes = () => { before(); done({}); }; })) }));

const { Title } = await import("../title.tsx");
let when: typeof When;
const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: Parameters<GameClient<Shape>["slice"]["model"]>[0]): Model => ({ obs: i.obs, newest: i.obs, purse: { blood: 1, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }), update, onStep: (_: unknown, local: unknown) => local, cancel: letGo },
  cues: { panels: () => [], beats: () => [] },
  views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;

/** The title as this browser opens it. `kept`: what it keeps. */
function opened(kept = memoryStore()) {
  held.pressed = null;
  const clock = new ManualClock(), store = new Store<Shape>({ game, clock, storage: kept, strict: true, randomSeed: () => 7, replayer: fakeReplayer }), box = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!box.ok) throw new Error("no desk");
  store.setSettings({ speed: "instant" });
  let drawn = "";
  const ways = (): readonly { readonly control: string; readonly lit: boolean; readonly says: string }[] => {
    does.clear();
    const html = drawn = renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}><Title box={box.box} model={store.getSnapshot().model} send={(m) => void store.send(m)} /></StoreContext.Provider>);
    return [...html.matchAll(/<button[^>]*class="([^"]*hf-start[^"]*)"[^>]*data-control="([^"]+)"[^>]*>(.*?)<\/button>/g)].map(([, worn, control, inside]) => ({ control: control as string, lit: (worn as string).includes("hf-go"), says: (inside as string).replace(/<svg.*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() }));
  };
  return {
    store, kept, ways,
    steels: () => { ways(); return Object.fromEntries([...drawn.matchAll(/data-control="([^"]+)"[^>]*><i class="hf-steel" data-steel="([a-z]+)"/g)].map(([, control, of]) => [control, of])); },
    lost: () => { ways(); return drawn.includes('data-control="lost"'); },
    /** The marks at the top left as they stand, each with what it says where one points at it. */
    marks: () => { ways(); return [...drawn.matchAll(/<(\w+)[^>]*data-past-run="(won|lost)"[^>]*>/g)].map(([whole, tag, how]) => ({ button: tag === "button", won: how === "won", says: /aria-label="([^"]*)"/.exec(whole)?.[1] ?? "" })); },
    before: () => { ways(); return /data-control="kept-more"[^>]*>(.*?)<\/button>/.exec(drawn)?.[1]?.replace(/<!-- -->/g, "") ?? null; },
    keeps: () => { ways(); return drawn.includes("hf-keeps"); },
    lit: () => ways().filter((w) => w.lit).map((w) => w.control),
    says: (control: string) => ways().find((w) => w.control === control)?.says,
    press: (control: string) => { ways(); does.get(control)?.({ detail: 0, clientX: 0, clientY: 0, timeStamp: 0 }); },
    /** The run on the page, or null on the title. */
    run: () => { const { model, shell } = store.getSnapshot(); return shell.screen === "title" ? null : model.obs; },
  };
}
/** What this browser keeps of the game. */
const all = (kept: ReturnType<typeof memoryStore>): Record<string, string> => Object.fromEntries(kept.data);
/** A browser with a run on Hard under way, gone some way. */
function under() {
  const { store, kept } = opened();
  store.newRun("hard");
  const [way] = [...store.getSnapshot().model.legal];
  expect(store.send({ kind: "act", key: way as never })).toBeNull();
  return { kept, obs: store.currentSession()!.obs() };
}

// The page as the script draws it, and not the build.
beforeEach(async () => { vi.stubEnv("SSR", false); held.pressed = null; when = await import("../lesson/when.ts"); });

/** The title as the build writes it into the page, before any script has come. */
function early(): string {
  vi.stubEnv("SSR", true);
  const { store } = opened(), box = boxFor({ w: 1728, h: 934 }, "desk", true); if (!box.ok) throw new Error("no desk");
  return renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}><Title box={box.box} model={store.getSnapshot().model} send={() => null} /></StoreContext.Provider>);
}

describe("the containers that the ways to start are painted on", () => {
  it("are there with the first words: their steel is in the page itself, and nothing of it is fetched", () => {
    const page = early(), sheet = page.slice(page.indexOf("<style>"), page.indexOf("</style>")), used = [...page.matchAll(/class="hf-steel" data-steel="([a-z]+)"/g)].map(([, of]) => of);
    expect(used).toEqual(["blue", "red", "green"]);
    for (const of of [...used, "rust"]) expect(sheet).toMatch(new RegExp(`\\[data-steel="${of}"\\] \\{ --steel: url\\((?:"|&quot;)data:image/webp;base64,`));
  });

  it("have one colour each, so that none is taken for another", () => {
    const { store, kept } = opened(); store.newRun("regular"); const [way] = [...store.getSnapshot().model.legal]; store.send({ kind: "act", key: way as never });
    expect(opened(kept).steels()).toEqual({ continue: "rust", "new-regular": "blue", "new-hard": "red", tutorial: "green" });
  });
});

// 2026-12-24: of a save that a newer build cannot go back in, the line led to the page the run had ended on, with nothing to undo there.
describe("a run that was lost", () => {
  const lost = (difficulty: "regular" | "hard") => { const { store, kept } = opened(); store.newRun(difficulty); for (let i = 0; i < 2000 && store.lastStep()?.ended == null; i++) { const legal = [...store.getSnapshot().model.legal]; store.send({ kind: "act", key: (legal.find((k) => k === "f:end") ?? legal[0]) as never }); store.settleNow(); } expect(store.lastStep()?.ended).toBe("lost"); return kept; };
  it("can be gone back into on Regular, and not on Hard", () => {
    expect([opened(lost("regular")).lost(), opened(lost("hard")).lost()]).toEqual([true, false]);
  });

  it("is not offered where its way back leads elsewhere in this build", () => {
    const kept = lost("regular"), at = storageKey(namespaceOf("viviston"), KEY.save), save = JSON.parse(kept.getItem(at)!); delete save.undo.near; save.undo.keys = save.undo.keys.slice(1); kept.setItem(at, JSON.stringify(save));
    expect(opened(kept).lost()).toBe(false);
  });
});

describe("the runs that were kept", () => {
  const ended = (n: number, won: boolean) => ({ won, difficulty: "hard" as const, at: `2026-12-${String(n).padStart(2, "0")}T12:00:00.000Z`, where: won ? null : "in the Shadow", by: null, run: `run-${n}` });
  /** A browser that has ended `runs`, and kept those of `keeps`. */
  function shelved(runs: readonly { readonly n: number; readonly won: boolean }[], keeps: readonly number[]) {
    const kept = memoryStore(), ns = namespaceOf("viviston");
    let past: Past = NO_PAST;
    for (const { n, won } of runs) past = withRun(past, ended(n, won)).past;
    writePast(kept, ns, past);
    const shelf = new Shelf(ns, kept);
    for (const { n, won } of runs) if (keeps.includes(n)) expect(shelf.keep([{ t: "head", runId: `run-${n}`, startedAt: ended(n, won).at, setup: { difficulty: "hard" } }, { t: "end", summary: { result: won ? "won" : "lost" }, endedAt: ended(n, won).at }] as unknown as Parameters<Shelf["keep"]>[0])).toBe("kept");
    return opened(kept);
  }

  it("have a mark each, the newest last, that opens its page; a run that was not kept has none", () => {
    const at = shelved([{ n: 1, won: false }, { n: 2, won: true }, { n: 3, won: false }], [2, 3]);
    expect(at.marks().map(({ button, won }) => ({ button, won }))).toEqual([{ button: true, won: true }, { button: true, won: false }]);
    expect(at.marks().at(-1)!.says).toMatch(/Lost on Hard\. It ended in the Shadow\./);
    at.press("kept-run-2");
    expect(at.store.getSnapshot().shell.drawer).toBe(keptDrawer("run-2"));
  });

  it("stand as one for those there is no room for", () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ n: i + 1, won: i % 2 === 0 })), at = shelved(many, many.map((r) => r.n));
    expect(at.marks()).toHaveLength(11);
    expect(at.before()).toBe("+4");
  });

  it("leave the title as it is where there are none, whatever was played", () => {
    expect(opened().keeps()).toBe(false);
    expect(shelved([{ n: 1, won: false }, { n: 2, won: true }], []).keeps()).toBe(false);
  });
});

describe("with no run under way", () => {
  it("one press on Regular or Hard is the run", () => {
    for (const on of ["regular", "hard"] as const) {
      const t = opened();
      expect(t.ways().map((w) => w.control)).toEqual(["new-regular", "new-hard", "tutorial"]);
      t.press(`new-${on}`);
      expect(t.run()?.difficulty).toBe(on);
    }
  });

  it("keeps the light on the one that was pressed until its run is there, and takes no second press", async () => {
    line.fast = false; const t = opened();
    expect(t.lit()).toEqual(["tutorial"]);
    t.press("new-regular"); t.press("new-hard");
    expect([t.lit(), t.run()]).toEqual([["new-regular"], null]);
    line.fast = true; line.comes();
    await vi.waitFor(() => expect(t.run()?.difficulty).toBe("regular"));
  });

  it("lights the tutorial for whoever never opened it, and after that what was begun last", () => {
    expect(opened().lit()).toEqual(["tutorial"]);
    when.begin(); expect(when.lies()).toBe(true); when.leave("skipped"); expect(when.lies()).toBe(false);
    const t = opened();
    expect(t.lit()).toEqual(["new-regular"]);
    t.kept.setItem(storageKey(game.ns, KEY.last), JSON.stringify({ difficulty: "hard" }));
    expect(opened(t.kept).lit()).toEqual(["new-hard"]);
  });
});

describe("with a run under way", () => {
  it("has Continue first and lit, and it goes on with that run", async () => {
    const { kept, obs } = under(), t = opened(kept);
    expect(t.ways().map((w) => w.control)).toEqual(["continue", "new-regular", "new-hard", "tutorial"]);
    expect(t.lit()).toEqual(["continue"]);
    t.press("continue");
    await vi.waitFor(() => expect(t.run()).toEqual(obs), { timeout: 120_000 });
  });

  it("says on the button itself what is given up, and gives it up at the second press only", () => {
    const { kept, obs } = under(), t = opened(kept), before = all(kept);
    t.press("new-regular");
    expect(t.run()).toBeNull();
    expect(t.says("new-regular")).toBe(`Start Regular Give up Hard, act ${obs.act}, day ${obs.day}`);
    expect(t.says("new-hard")).toBe("Hard");
    expect(all(kept)).toEqual(before);
    t.press("new-regular");
    expect(t.run()).toMatchObject({ difficulty: "regular", act: 1, day: 1 });
  });

  it("is turned back by the other button, which asks in its turn, and by Escape", () => {
    const { kept } = under(), t = opened(kept), before = all(kept);
    t.press("new-regular"); t.press("new-hard");
    expect([t.says("new-regular"), t.says("new-hard")]).toEqual(["Regular", expect.stringMatching(/^Start Hard Give up Hard, /)]);
    t.store.send({ kind: "cancel" });
    expect([t.says("new-regular"), t.says("new-hard")]).toEqual(["Regular", "Hard"]);
    expect([t.run(), all(kept)]).toEqual([null, before]);
  });

  it("opens the tutorial at one press, also before the rest of the script is here, and the run stays as it is", async () => {
    const { kept, obs } = under(), t = opened(kept), before = all(kept);
    t.press("tutorial"); await vi.waitFor(() => expect(when.lies()).toBe(true), { timeout: 120_000 });
    expect(t.run()).toBeNull();
    when.leave("skipped"); held.pressed = null;
    expect([when.lies(), all(kept)]).toEqual([false, before]);
    t.press("continue");
    await vi.waitFor(() => expect(t.run()).toEqual(obs), { timeout: 120_000 });
  });
});
