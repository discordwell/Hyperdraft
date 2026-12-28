// What Undo takes back between fights: whatever was chosen at a stop, one after another, until she sets out for the next one
// (the owner, 2026-12-24 and 2026-12-26); on Hard but for a choice that showed what nobody could know (client/undo.ts
// `goesBack`). Random runs go through every stop there is, each fight won where it stands, and everything chosen there is
// taken back, compared whole, and chosen again.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { readRunLog, refusalText } from "../../../../packages/protocol/src/index.ts";
import { replayShellRun } from "../../../../packages/shell/node/replay.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { stopOf } from "../../../../packages/shell/src/session/stood.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { won } from "../../test/helpers/stops.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { frame, goesOn, resumed, savedIn, scripted, stateOf, storeAt } from "./page.tsx";

const { engine } = client;
const DIFFICULTIES = ["regular", "hard"] as const;
const profile = { ...engine.profiles.fresh, runsPlayed: 3 };
const begun = (seed: number, difficulty: (typeof DIFFICULTIES)[number]): GameState => engine.newRun({ seed, difficulty, variant: null }, profile);
/** The first `pages` pages of a run between its fights, each fight won where it stands; `on` plays a page. */
function walk(state: GameState, pages: number, on: (s: GameState) => GameState): void {
  for (let n = 0; n < pages && state.screen.screen !== "over"; ) {
    if (state.screen.screen === "encounter") state = won(state);
    else [state, n] = [on(state), n + 1];
  }
}
const over = (page: Store<Shape>): boolean => client.views.over(page.getSnapshot().model) !== null;

/** The deck opened at a Rest to fix a card, by her own choice of what the Rest offers. */
const atRest = (s: GameState["screen"]): boolean => s.screen === "study" && s.then === undefined && s.does === undefined;
/** Where a run stands, for a table of its steps: the page, and what it asks. */
const page = ({ screen: s }: GameState): string => (s.screen === "reward" ? `reward ${s.queue[0]?.choice ?? "none"}` : s.screen === "study" ? (atRest(s) ? "rest fix" : `study ${s.does ?? "upgrade"}`) : s.screen);
const hub = (s: GameState): string => JSON.stringify(((engine.observe(s).screen as { readonly hub?: readonly { readonly key: string }[] }).hub ?? []).map((o) => o.key));
/** Whether a step left the stop for the next one. */
const sets = (before: GameState, after: GameState): boolean => after.run.map !== undefined && after.run.map.at !== null && before.run.map?.at !== after.run.map.at;
/** Whether a step stands on Hard, told by its pages: it left the stop, or showed what nobody could know, as another page of the same reward, the gods come with an offer, an act further on. */
function stands(before: GameState, after: GameState): boolean {
  const [b, a] = [before.screen, after.screen];
  if (before.run.act !== after.run.act || before.run.map?.at !== after.run.map?.at || a.screen === "encounter" || a.screen === "over") return true;
  // At a Rest she saw what the gods offer before she opened the deck. Regression (2026-12-24): a card fixed there stood.
  if (!atRest(b) && hub(after) !== "[]" && hub(before) === "[]") return true;
  return a.screen === "reward" && b.screen === "reward";
}

/** Every kind of choice a stop asks for, by the page it is made on and its action, and what comes of it on Hard. */
const KINDS: Readonly<Record<string, "goes back" | "stands" | "either">> = {
  "fence: buyCard": "goes back",
  "fence: buyRelic": "goes back",
  "fence: removeCard": "goes back",
  "fence: leaveFence": "goes back",
  "board: rest": "goes back",
  "rest fix: upgrade": "goes back",
  "reward thing: takeThing": "goes back",
  "board: take": "goes back",
  "board: walk": "goes back",
  "board: travel": "stands",
  "reward bossRelic: takeRelic": "stands",
  // One that also stands has at times shown the next offer.
  "reward card: takeCard": "either",
  "reward card: skipCard": "either",
  "study upgrade: upgrade": "either",
};

describe("a choice at a stop", () => {
  it.each(DIFFICULTIES)("goes back whole and gives the same again, on %s", (difficulty) => {
    const kinds = new Map<string, Set<string>>();
    for (const seed of [1, 2, 3, 4]) {
      const r = rand(seed * 77 + (difficulty === "hard" ? 1 : 0));
      let s: Session<Shape>, taken: { readonly key: ActionKey; readonly before: GameState }[] = [], left: GameState | null = null;
      walk(begun(seed, difficulty), 60, (before) => {
        if (before !== left) [s, taken] = [Session.fixture(client, before, profile, (obs) => stopOf(client, obs)), []];
        const l = s.legal()[r.below(s.legal().length)]!, name = s.nameOf(l.key), what = `${seed}: ${page(before)}, ${name}`, { action } = l;
        expect(s.act(l.key).ok).toBe(true);
        const after = stateOf(s), kind = `${page(before)}: ${action.t === "offDuty" ? action.what : action.t === "mech" ? (l.key.includes(":walk") ? "walk" : "take") : action.t}`;
        kinds.set(kind, (kinds.get(kind) ?? new Set()).add(s.undoDepth() > 0 ? "goes back" : "stands"));
        expect(s.undoDepth(), what).toBe((difficulty === "hard" ? stands : sets)(before, after) ? 0 : taken.length + 1);
        if (s.undoDepth() === 0) taken = [];
        else {
          expect(s.undoName(), what).toBe(name);
          taken.push({ key: l.key, before });
          // All of the stop at times, the last first, and all of it once more.
          const all = r.chance(0.3) ? taken : taken.slice(-1);
          for (const t of all.toReversed()) {
            expect(s.undo()).toBe(true);
            expect(stateOf(s), what).toEqual(t.before);
          }
          expect(s.undoDepth()).toBe(taken.length - all.length);
          for (const t of all) expect(s.act(t.key).ok).toBe(true);
          expect(stateOf(s), what).toEqual(after);
        }
        return (left = stateOf(s));
      });
    }
    for (const [kind, on] of Object.entries(KINDS)) {
      const did = [...(kinds.get(kind) ?? [])];
      if (difficulty === "regular") expect(did, kind).toEqual([kind === "board: travel" ? "stands" : "goes back"]);
      else if (on === "either") expect(did, kind).toContain("goes back");
      else expect(did, kind).toEqual([on]);
    }
  });

  // Seen in a browser, 2026-12-19: undoing a fight's first play drew the fight's opening scene over the page again, and
  // no card could be dragged until it was gone through once more.
  it("plays no scene over a fight again as its first play is taken back", () => {
    const told = scripted().find((f) => f.tags.includes("scene:0") && !f.tags.some((t) => t.startsWith("seam:")))!.save as GameState;
    const opening = structuredClone(frame("fight"));
    opening.run.map!.scenes = [...told.run.map!.scenes!];
    const store = storeAt(opening);
    expect(over(store)).toBe(true);
    goesOn(store);
    expect(store.press(store.getSnapshot().legal.find((l) => /^Play (Brace|Ollie)$/.test(store.nameOf(l.key)))!.key)).toBeNull();
    store.settleNow();
    expect(store.send({ kind: "undo" })).toBeNull();
    store.settleNow();
    expect([store.getSnapshot().shell.undoDepth, over(store)]).toEqual([0, false]);
  });
});

describe("a run saved with choices to take back", () => {
  it.each(DIFFICULTIES)("is opened with them by a newer build, one taken back just before it included, on %s", (difficulty) => {
    const r = rand(9);
    let checked = 0;
    walk(begun(3, difficulty), 60, (state) => {
      const storage = savedIn(state, { profile });
      const reload = () => {
        // As a build with another name for its content left it.
        for (const [k, v] of storage.data) storage.data.set(k, v.replaceAll(engine.contentHash(null)!, "an-earlier-build"));
        return resumed(storage);
      };
      const depth = () => page.getSnapshot().shell.undoDepth, goes = (key: ActionKey) => { goesOn(page); expect(page.press(key), key).toBeNull(); page.settleNow(); };
      let page = reload();
      const { legal } = page.getSnapshot();
      goes(legal[r.below(legal.length)]!.key);
      const one = stateOf(page), next = page.getSnapshot().legal.find((l) => l.action.t !== "travel");
      if (depth() !== 1 || next === undefined || checked === 8) return one;
      goes(next.key);
      if (depth() !== 2) return one;
      for (const [left, was] of [[1, one], [0, state]] as const) {
        expect(page.send({ kind: "undo" })).toBeNull();
        page = reload();
        expect([depth(), stateOf(page)]).toEqual([left, was]);
      }
      checked++;
      return one;
    });
    expect(checked).toBeGreaterThan(4);
  });

  // Regression (2026-12-24): a choice made on the map, the page loaded again and the choice taken back played the map's
  // picture once more, over the page and over UNDO.
  it("plays no scene of the map again that she had gone on from", () => {
    const r = rand(4);
    let met = 0;
    walk(begun(4, "regular"), 120, (state) => {
      const legal = engine.legal(engine.observe(state)), l = legal.find((x) => x.action.t !== "travel");
      if (met < 2 && state.screen.screen === "board" && l !== undefined && (engine.observe(state).run.map?.scenes?.length ?? 0) > 0) {
        const storage = savedIn(state, { profile }), first = resumed(storage);
        goesOn(first);
        met++;
        expect(first.press(l.key)).toBeNull();
        const again = resumed(storage);
        expect(again.send({ kind: "undo" })).toBeNull();
        expect(over(again), l.key).toBe(false);
      }
      const x = engine.step(state, legal[r.below(legal.length)]!.key);
      if (!x.ok) throw new Error(x.reason);
      return x.state;
    });
    expect(met).toBeGreaterThan(0);
  });

  it("leaves a record that is played again to the same end", () => {
    let now = 1_700_000_000_000, id = 0, undone = 0;
    const runlog = new RunLogBox({ ns: client.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "abc12345", now: () => (now += 700), randomId: () => `0000-test-${String(++id).padStart(4, "0")}`, enabled: true });
    const s = Session.newRun(client, { seed: 1, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile, runlog }), r = rand(1);
    for (let n = 0; n < 400 && !s.over(); n++) {
      const state = stateOf(s), g = gameForRun(game, state.run);
      if (state.screen.screen === "encounter") s.act(greedyPolicy(r, legalActions(g, state), state, g).key);
      else {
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
    expect(undone).toBeGreaterThan(2);
  });
});
