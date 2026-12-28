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
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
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

const { Title } = await import("../title.tsx"), { atRest } = await import("../asleep.tsx");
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
  const clock = new ManualClock(), store = new Store<Shape>({ game, clock, storage: kept, strict: true, randomSeed: () => 7, replayer: fakeReplayer, runlog: new RunLogBox({ ns: game.ns, storage: kept, url: null, transport: null, commit: null, now: () => 0, randomId: () => "0000-title-0001", enabled: true }) }), box = boxFor({ w: 1728, h: 934 }, "desk", true);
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
    won: () => { ways(); return drawn.includes('data-control="won"'); },
    ended: () => { ways(); return drawn.includes('data-control="ended"'); },
    marks: () => { ways(); return drawn.match(/data-past-run/g)?.length ?? 0; },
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


// 2026-12-24: of a save that a newer build cannot go back in, the line led to the page the run had ended on, with nothing to undo there.
// Whoever won, and closed the page after the comic and before keeping the run, found nothing of it on the title: it lay in the save, and nobody said so (2026-12-28).
describe("a run that was won", () => {
  /** One that ended, with its save saying that it was won. */
  const won = () => { const { store, kept } = opened(); store.newRun("regular"); for (let i = 0; i < 2000 && store.lastStep()?.ended == null; i++) { const legal = [...store.getSnapshot().model.legal]; store.send({ kind: "act", key: (legal.find((k) => k === "f:end") ?? legal[0]) as never }); } const at = storageKey(namespaceOf("viviston"), KEY.save), save = JSON.parse(kept.getItem(at)!); save.won = true; save.state.place = { ...save.state.place, at: "end", won: true }; kept.setItem(at, JSON.stringify(save)); return kept; };
  it("stands on the title until a new one is begun, and its line leads to its last page, where it can be kept", async () => {
    const kept = won(), t = opened(kept); expect([t.won(), t.lost(), t.ways().some((w) => w.control === "continue")]).toEqual([true, false, false]);
    t.press("won"); await vi.waitFor(() => expect(t.run()?.page).toMatchObject({ at: "end", won: true }), { timeout: 60_000 });
    // Closed there once more it is still to be had, and a new run takes its place.
    expect(opened(kept).won()).toBe(true); const next = opened(kept); next.store.newRun("hard"); expect([opened(kept).won(), opened(kept).ways().some((w) => w.control === "continue")]).toEqual([false, true]);
  }, 300_000);
});

describe("a run that was lost", () => {
  const lost = (difficulty: "regular" | "hard") => { const { store, kept } = opened(); store.newRun(difficulty); for (let i = 0; i < 2000 && store.lastStep()?.ended == null; i++) { const legal = [...store.getSnapshot().model.legal]; store.send({ kind: "act", key: (legal.find((k) => k === "f:end") ?? legal[0]) as never }); store.settleNow(); } expect(store.lastStep()?.ended).toBe("lost"); return kept; };
  it("can be gone back into on Regular, and not on Hard", async () => {
    const t = opened(lost("regular")); expect([t.lost(), opened(lost("hard")).lost()]).toEqual([true, false]);
    t.press("lost"); await vi.waitFor(() => expect(t.run()?.page, "in the fight, and not on its last page").toMatchObject({ at: "fight" }), { timeout: 120_000 });
  });

  // On Hard nothing on the title led back to it, and on Regular only the way into it again: whoever closed the page before keeping it could not keep it any more (2026-12-28).
  it.each(["regular", "hard"] as const)("on %s stands on the title until a new one is begun, and leads to its last page, where it can be kept", async (difficulty) => {
    const kept = lost(difficulty), t = opened(kept); expect(t.ended()).toBe(true);
    t.press("ended"); await vi.waitFor(() => expect(t.run()?.page).toMatchObject({ at: "end", won: false }), { timeout: 60_000 });
    const next = opened(kept); next.store.newRun("hard"); expect(opened(kept).ended()).toBe(false);
  }, 300_000);

  it("is not offered where its way back leads elsewhere in this build", () => {
    const kept = lost("regular"), at = storageKey(namespaceOf("viviston"), KEY.save), save = JSON.parse(kept.getItem(at)!); delete save.undo.near; save.undo.keys = save.undo.keys.slice(1); kept.setItem(at, JSON.stringify(save));
    expect(opened(kept).lost()).toBe(false);
  });
});

// The title is left as it is (the owner, 2026-12-24): only a run that was kept has a mark there.
describe("a run that was kept", () => {
  it("has a mark that opens its page, and one that was only played has none", () => {
    const kept = memoryStore(), ns = namespaceOf("viviston"), at = "2026-12-24T12:00:00.000Z", difficulty = "hard" as const;
    writePast(kept, ns, withRun(NO_PAST, { won: false, difficulty, at, where: null, by: null, run: "run-1" }).past);
    expect(opened(kept).marks()).toBe(0);
    new Shelf(ns, kept).keep([{ t: "head", runId: "run-1", startedAt: at, setup: { difficulty } }, { t: "end", summary: { result: "lost" }, endedAt: at }] as unknown as Parameters<Shelf["keep"]>[0], null);
    const title = opened(kept);
    expect(title.marks()).toBe(1);
    title.press("kept-run-1");
    expect(title.store.getSnapshot().shell.drawer).toBe(keptDrawer("run-1"));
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
    // The other one asks in its turn.
    t.press("new-hard");
    expect([t.run(), t.says("new-regular"), all(kept)]).toEqual([null, "Regular", before]);
    t.press("new-regular"); t.press("new-regular");
    expect(t.run()).toMatchObject({ difficulty: "regular", act: 1, day: 1 });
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

// Regression (2026-12-27, a test player on the live site): who came back to a run without a container found "The page stopped" in place of the title. It asked for the picture of the last one.
describe("her containers on the title", () => {
  it("has no arm at work, and asks for no container's picture, when none is left", () => {
    for (const racks of [8, 12, 20]) for (const parts of [0, 3, racks]) expect(atRest(racks, parts, 0), `${racks} racks, ${parts} parts`).toEqual({ at: {}, one: null });
    expect(atRest(20, 0, 1)).toEqual({ at: {}, one: 0 });
  });
});
