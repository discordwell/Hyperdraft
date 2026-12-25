// What Undo takes back between fights: on Hard whatever was chosen at a stop, one after another, until she sets out for the
// next one (client/undo.ts `goesBack`), on Regular that and the way there (the shell's session/way.ts `settles`). Random runs go through every stop the run has, each fight won where
// it stands, and everything chosen there is taken back, compared whole, and chosen again.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { readRunLog, refusalText } from "../../../../packages/protocol/src/index.ts";
import { replayShellRun } from "../../../../packages/shell/node/replay.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { won } from "../../test/helpers/stops.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { rolled } from "../undo.ts";
import { frame, storeAt } from "./page.tsx";

const { engine } = client;
const DIFFICULTIES = ["regular", "hard"] as const;
const profile = { ...engine.profiles.fresh, runsPlayed: 3 };
const begun = (seed: number, difficulty: (typeof DIFFICULTIES)[number]): GameState => engine.newRun({ seed, difficulty, variant: null }, profile);

const at = (state: GameState) => Session.fixture(client, state, profile);
const stateOf = (s: object): GameState => (s as { readonly now: { readonly state: GameState } }).now.state;
/** Where a run stands, for a table of its steps: the page, and what it asks. */
const page = ({ screen: s }: GameState): string => (s.screen === "reward" ? `reward ${s.queue[0]?.choice ?? "none"}` : s.screen === "study" ? (atRest(s) ? "rest fix" : `study ${s.does ?? "upgrade"}`) : s.screen);
/** The deck opened at a Rest to fix a card, by her own choice of what the Rest offers. */
const atRest = (s: GameState["screen"]): boolean => s.screen === "study" && s.then === undefined && s.does === undefined;
const hub = (s: GameState): string => JSON.stringify(((engine.observe(s).screen as { readonly hub?: readonly { readonly key: string }[] }).hub ?? []).map((o) => o.key));

/** Whether a step showed what nobody could know or left the stop, told by its pages: another page of the same reward, the gods come with an offer, a stop or an act further on. */
function stands(before: GameState, after: GameState): boolean {
  const [b, a] = [before.screen, after.screen];
  if (before.run.act !== after.run.act || before.run.map?.at !== after.run.map?.at || a.screen === "encounter" || a.screen === "over") return true;
  // At a Rest she saw what the gods offer before she opened the deck. Regression (2026-12-24): a card fixed there stood.
  if (!atRest(b) && hub(after) !== "[]" && hub(before) === "[]") return true;
  return a.screen === "reward" && !(b.screen === "study" && b.then !== undefined) && b.screen === "reward";
}

/** Every kind of choice a stop asks for, by the page it is made on and its action. */
const KINDS = {
  "a card bought": "fence: buyCard",
  "a part bought": "fence: buyRelic",
  "a card removed": "fence: removeCard",
  "the shop left": "fence: leaveFence",
  "a card taken": "reward card: takeCard",
  "a card skipped": "reward card: skipCard",
  "a boss's part taken": "reward bossRelic: takeRelic",
  "a stash's thing taken": "reward thing: takeThing",
  rested: "board: rest",
  "a card fixed": "study upgrade: upgrade",
  "a card fixed at a Rest": "rest fix: upgrade",
  "a debt taken on": "board: take",
  "a debt walked past": "board: walk",
  "setting out": "board: travel",
} as const;

describe("a choice at a stop", () => {
  it.each(DIFFICULTIES)("goes back whole and gives the same again, on %s", (difficulty) => {
    const kinds = new Map<string, Set<string>>();
    for (const seed of [1, 2, 3, 4]) {
      const r = rand(seed * 77 + (difficulty === "hard" ? 1 : 0));
      let state = begun(seed, difficulty), taken: { readonly key: ActionKey; readonly before: GameState }[] = [];
      let s = at(state);
      for (let n = 0; n < 60; ) {
        if (state.screen.screen === "over") break;
        if (state.screen.screen === "encounter") {
          state = won(state);
          [s, taken] = [at(state), []];
          continue;
        }
        n++;
        const l = s.legal()[r.below(s.legal().length)]!, name = s.nameOf(l.key), before = state;
        expect(s.act(l.key).ok).toBe(true);
        const after = stateOf(s), what = `${seed}: ${page(before)}, ${name}`;
        const { action } = l, does = action.t === "offDuty" ? action.what : action.t === "mech" ? (l.key.includes(":walk") ? "walk" : "take") : action.t, kind = `${page(before)}: ${does}`;
        kinds.set(kind, (kinds.get(kind) ?? new Set()).add(s.undoDepth() > 0 ? "goes back" : "stands"));
        expect(s.undoDepth(), what).toBe(difficulty === "hard" && stands(before, after) ? 0 : taken.length + 1);
        if (s.undoDepth() === 0) taken = [];
        else {
          expect(s.undoName(), what).toBe(name);
          taken.push({ key: l.key, before });
          s.undo();
          expect(stateOf(s), what).toEqual(before);
          s.act(l.key);
          expect(stateOf(s), what).toEqual(after);
        }
        state = after;
        // All of the stop, the last first, and all of it once more.
        if (taken.length > 0 && r.chance(0.3)) {
          for (const t of [...taken].reverse()) {
            expect(s.undo()).toBe(true);
            expect(stateOf(s)).toEqual(t.before);
          }
          expect(s.undoDepth()).toBe(0);
          for (const t of taken) expect(s.act(t.key).ok).toBe(true);
          expect(stateOf(s)).toEqual(state);
        }
      }
    }
    // Each kind of choice by its name; one that also stands has at times shown the next offer.
    const how = (kind: string): string => [...(kinds.get(kind) ?? ["never met"])].sort().join(" or ");
    const said = Object.fromEntries(Object.entries(KINDS).map(([name, kind]) => [name, how(kind)]));
    if (difficulty === "regular") return expect(new Set([...kinds.values()].flatMap((is) => [...is]))).toEqual(new Set(["goes back"]));
    expect(said).toMatchObject({ "a card bought": "goes back", "a part bought": "goes back", "a card removed": "goes back", "the shop left": "goes back", rested: "goes back", "a card fixed at a Rest": "goes back", "a stash's thing taken": "goes back", "a debt taken on": "goes back", "a debt walked past": "goes back", "setting out": "stands", "a boss's part taken": "stands" });
    for (const name of ["a card taken", "a card skipped", "a card fixed"] as const) expect(said[name], name).toContain("goes back");
  });

  it("stands where its dice were thrown, and not where nothing was left to chance", () => {
    const r = rand(5);
    const threw = new Map<string, boolean>();
    for (let state = begun(5, "regular"), n = 0; n < 160 && state.screen.screen !== "over"; n++) {
      if (state.screen.screen === "encounter") {
        state = won(state);
        continue;
      }
      const legal = engine.legal(engine.observe(state)), l = legal[r.below(legal.length)]!;
      const take = (from: GameState): GameState | null => ((x) => (x.ok ? x.state : null))(engine.step(from, l.key));
      const after = take(state)!;
      threw.set(`${page(state)} to ${page(after)}`, rolled({ before: state, take }, after));
      state = after;
    }
    expect(threw.get("reward bossRelic to reward card"), [...threw.keys()].join(", ")).toBe(true);
    expect(threw.get("fence to fence")).toBe(false);
  });
});

describe("a scene the map plays after a choice", () => {
  it("is told once, though the choice is taken back and another made", () => {
    const { update, onStep, init } = client.slice;
    const r = rand(2);
    let state = begun(2, "regular"), met = 0;
    for (let n = 0; n < 200 && state.screen.screen !== "over"; n++) {
      if (state.screen.screen === "encounter") {
        state = won(state);
        continue;
      }
      const before = engine.observe(state), legal = engine.legal(before);
      const made = (key: ActionKey) => {
        const x = engine.step(state, key);
        if (!x.ok) throw new Error(x.reason);
        return { key, action: x.action, before, after: engine.observe(x.state), shown: x.log, lines: [], ended: null, state: x.state };
      };
      const skip = legal.find((l) => l.action.t === "skipCard"), take = legal.find((l) => l.action.t === "takeCard");
      const first = skip === undefined ? null : made(skip.key), scenes = first?.after.run.map?.scenes?.length ?? 0;
      if (first !== null && take !== undefined && scenes > 0 && before.run.act === first.after.run.act) {
        met++;
        const came = onStep!(first as never, init());
        expect(came.scene).toBe(0);
        expect(update(came, { t: "scene" }, first.after).scene).toBe(1);
        expect(onStep!(made(take.key) as never, init()).scene).toBe(1);
      }
      state = made(legal[r.below(legal.length)]!.key).state;
    }
    expect(met).toBeGreaterThan(0);
  });

  // Seen in a browser, 2026-12-19: undoing a fight's first play drew the fight's opening scene over the page again, and
  // no card could be dragged until it was gone through once more.
  it("is not played over a fight again as its first play is taken back", () => {
    const told = client.frames.scripted().find((f) => f.tags.includes("scene:0") && !f.tags.some((t) => t.startsWith("seam:")))!.save as GameState;
    const opening = structuredClone(frame("fight"));
    opening.run.map!.scenes = [...told.run.map!.scenes!];
    const store = storeAt(opening), over = () => client.views.over(store.getSnapshot().model) !== null;
    expect(over()).toBe(true);
    for (let i = 0; i < 20 && over(); i++) store.send({ kind: "local", msg: { t: "scene" } });
    const quiet = store.getSnapshot().legal.find((l) => /^Play (Brace|Ollie)$/.test(store.nameOf(l.key)))!;
    expect(store.press(quiet.key)).toBeNull();
    store.settleNow();
    expect(store.send({ kind: "undo" })).toBeNull();
    store.settleNow();
    expect([store.getSnapshot().shell.undoDepth, over()]).toEqual([0, false]);
  });
});

describe("a run saved with choices to take back", () => {
  it.each(DIFFICULTIES.flatMap((d) => [[d, "a reload"], [d, "a newer build"]] as const))("on %s is opened with them after %s, one taken back just before it included", (difficulty, after) => {
    const store = memoryStore(), expects = expectOf(client);
    let state = begun(3, difficulty), checked = 0;
    const r = rand(9);
    for (let n = 0; n < 200 && checked < 12 && state.screen.screen !== "over"; n++) {
      if (state.screen.screen === "encounter") {
        state = won(state);
        continue;
      }
      const variant = engine.variantOf(state), raw = { v: 2, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(variant), variant, state, profile, kept: null, rec: null, undo: null };
      const env = openEnvelope<never>(JSON.stringify(raw), expects as never);
      if (env.kind !== "ok") throw new Error(env.kind);
      writeSlot(store, env.envelope);
      const reload = () => {
        // As a build with another name for its content left it.
        if (after === "a newer build") for (const [k, v] of store.data) store.data.set(k, v.replaceAll(engine.contentHash(variant)!, "an-earlier-build"));
        const slot = readSlot(store, expects as never);
        if (slot.kind !== "ok") throw new Error(slot.kind);
        return Session.resume(client, slot.envelope as never, { store });
      };
      let s = reload();
      const pick = () => s.act(s.legal()[r.below(s.legal().length)]!.key);
      pick();
      const one = stateOf(s), depth = s.undoDepth();
      if (depth === 1 && s.legal().some((l) => l.action.t !== "travel")) {
        s.act(s.legal().find((l) => l.action.t !== "travel")!.key);
        if (s.undoDepth() === 2) {
          s.undo();
          s = reload();
          expect(stateOf(s)).toEqual(one);
          expect(s.undoDepth()).toBe(1);
          s.undo();
          s = reload();
          expect(stateOf(s)).toEqual(state);
          expect(s.undoDepth()).toBe(0);
          checked++;
        }
      }
      state = one;
    }
    expect(checked).toBeGreaterThan(4);
  });

  // Regression (2026-12-24): a choice made on the map, the page loaded again and the choice taken back played the map's
  // picture once more, over the page and over UNDO.
  it("plays no scene of the map again that she had gone on from", () => {
    const r = rand(4);
    let state = begun(4, "regular"), met = 0;
    for (let n = 0; n < 300 && met < 2 && state.screen.screen !== "over"; n++) {
      if (state.screen.screen === "encounter") {
        state = won(state);
        continue;
      }
      const scenes = engine.observe(state).run.map?.scenes?.length ?? 0;
      const store = memoryStore(), variant = engine.variantOf(state);
      writeSlot(store, { v: 2, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(variant), variant, state, profile, kept: null, rec: null, undo: null } as never);
      const opened = () => {
        const page = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: store, replayer: fakeReplayer });
        page.setSettings({ speed: "instant" });
        page.send({ kind: "continue" });
        page.settleNow();
        return page;
      };
      const page = opened(), over = (p: Store<Shape>) => client.views.over(p.getSnapshot().model) !== null;
      for (let i = 0; i < scenes; i++) page.send({ kind: "local", msg: { t: "scene" } });
      const l = page.getSnapshot().legal.find((x) => x.action.t !== "travel");
      if (scenes > 0 && state.screen.screen === "board" && l !== undefined && !over(page)) {
        met++;
        expect(page.press(l.key)).toBeNull();
        const again = opened();
        expect(again.send({ kind: "undo" })).toBeNull();
        expect(over(again), l.key).toBe(false);
      }
      const legal = engine.legal(engine.observe(state)), x = engine.step(state, legal[r.below(legal.length)]!.key);
      if (!x.ok) throw new Error(x.reason);
      state = x.state;
    }
    expect(met).toBeGreaterThan(0);
  });

  it("leaves a record that is played again to the same end", () => {
    let undone = 0;
    for (const seed of [1, 2, 3]) {
      let now = 1_700_000_000_000, id = 0;
      const box = new RunLogBox({ ns: client.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "abc12345", now: () => (now += 700), randomId: () => `0000-test-${String(++id).padStart(4, "0")}`, enabled: true });
      const s = Session.newRun(client, { seed, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile, runlog: box });
      const r = rand(seed);
      for (let n = 0; n < 400 && !s.over(); n++) {
        const state = stateOf(s);
        if (state.screen.screen === "encounter") {
          const g = gameForRun(game, state.run);
          s.act(greedyPolicy(r, legalActions(g, state), state, g).key);
        } else {
          s.act(s.legal()[r.below(s.legal().length)]!.key);
          while (s.undoDepth() > 0 && r.chance(0.4)) undone += s.undo() ? 1 : 0;
        }
      }
      if (!s.over()) s.abandon();
      const { log, problems } = readRunLog(s.recordLines()!.map((x) => `${JSON.stringify(x)}\n`).join(""));
      expect(problems).toEqual([]);
      const again = replayShellRun(client as never, log, null);
      if (!again.ok) throw new Error(refusalText(again.refusal));
      expect(again.run.final).toEqual(stateOf(s));
    }
    expect(undone).toBeGreaterThan(5);
  });
});
