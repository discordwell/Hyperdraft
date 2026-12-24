// UNDO between fights (asked for so, 2026-12-24): whatever she chose at a stop goes back until she sets out for the next
// one, but for a choice that showed her something new; on Regular the shell goes on back from there, to where the last act's
// boss fell. Whole runs, each fight won as it opens, with what she does
// between them drawn at random. From yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/goes-back.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cloneState, createLog, finishEndedEncounters, gameForRun } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, openEnvelope, storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { linesOf } from "../../../../packages/shell/src/session/lines.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { stoodAt } from "../../../../packages/shell/src/session/stood.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { game } from "../../content/index.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";

const { engine } = client;
const stateOf = (s: Session<Shape>): DelveState => s["now"].state;
const at = (state: DelveState): Session<Shape> => Session.fixture<Shape>(client, state, engine.profiles.fresh);

function won(s: DelveState): DelveState {
  const state: GameState = cloneState(s.inner);
  if (state.screen.screen !== "encounter") throw new Error("no fight stands here");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: gameForRun(game, state.run), state, log: createLog(false) });
  return { inner: state, row: [] };
}

/** What a step showed her that no page had said: a prize dealt, an act's map, how a gamble fell, a keepsake nobody named, the gold of a block, who drew an arrow. */
function news(key: string, was: DelveState, is: DelveState): readonly string[] {
  const [a, b] = [engine.observe(was), engine.observe(is)];
  const offers = (o: DelveObs): readonly string[] => (o.inner.screen.view === "reward" ? o.inner.screen.choice.options.map((x) => JSON.stringify(x)) : []);
  const met = (s: DelveState) => ((s.inner.run.mech?.[COURSE] ?? {}) as unknown as CourseRun).met?.find((m) => m.stop === s.inner.run.map?.at && m.act === s.inner.run.act);
  const [dug, dig] = [a.event?.dig, b.event?.dig];
  return [
    ...offers(b).filter((o) => !offers(a).includes(o)),
    ...(is.inner.run.act === was.inner.run.act ? [] : ["map"]),
    ...(met(is)?.fell === met(was)?.fell ? [] : ["gamble"]),
    ...is.inner.run.relics.filter((r) => !was.inner.run.relics.includes(r) && !key.includes(r)),
    ...(dug === undefined || dig === undefined ? [] : dig.blocks.filter((x, i) => x.holds?.k !== "between" && dug.blocks[i]!.holds?.k === "between").map(() => "gold")),
    // Where nobody has told her who drew the arrow, a block she looked in with no mark tells her something too.
    ...(dug !== undefined && dug.arrow !== null && dug.arrow.drew === null && dig !== undefined && dig.dug.length > dug.dug.length ? ["arrow"] : []),
  ];
}

type Stood = { readonly key: string; readonly news: readonly string[] };

/** A run's stops, one after another: at each she chooses at random, and before she sets out she takes all of it back that goes back, then does it again. */
function walk(n: number): { readonly taken: Map<string, number>; readonly stood: Stood[] } {
  const taken = new Map<string, number>(), stood: Stood[] = [];
  let x = n * 7919 + 1;
  const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
  let state = engine.newRun({ seed: n * 1009 + 17, difficulty: "hard", variant: null }, engine.profiles.fresh);
  for (let stop = 0; stop < 90 && state.inner.screen.screen !== "over"; stop++) {
    if (state.inner.screen.screen === "encounter") {
      state = won(state);
      continue;
    }
    const s = at(state);
    let steps: { readonly hash: string; readonly obs: DelveObs; readonly key: string }[] = [];
    for (;;) {
      const l = any(s.legal()), before = stateOf(s), hash = stateHash(before), obs = s.obs(), depth = s.undoDepth();
      const action = l.action.t === "inner" ? l.action.action : null;
      const sets = s.copy();
      if (!sets.act(l.key).ok) throw new Error(`${l.key} was refused`);
      const to = stateOf(sets).inner.screen.screen;
      if (action?.t === "travel" || to === "encounter" || to === "over") {
        expect(sets.undoDepth(), l.key).toBe(0);
        break;
      }
      s.act(l.key);
      if (s.undoDepth() === 0) {
        stood.push({ key: l.key, news: news(l.key, before, stateOf(s)) });
        steps = [];
      } else {
        expect(s.undoDepth(), l.key).toBe(depth + 1);
        expect(news(l.key, before, stateOf(s)), l.key).toEqual([]);
        steps.push({ hash, obs, key: l.key });
        const what = action?.t === "mech" ? action.payload.split(":")[0]! : (action?.t ?? l.action.t);
        taken.set(what, (taken.get(what) ?? 0) + 1);
      }
    }
    const end = stateHash(stateOf(s));
    for (const was of [...steps].reverse()) {
      expect(s.undo(), was.key).toBe(true);
      expect(stateHash(stateOf(s)), was.key).toBe(was.hash);
      expect(s.obs(), was.key).toEqual(was.obs);
    }
    expect(s.undo()).toBe(false);
    for (const was of steps) s.act(was.key);
    expect(stateHash(stateOf(s))).toBe(end);
    const out = engine.step(stateOf(s), any(s.legal().filter((l) => stateOf(s).inner.screen.screen !== "board" || (l.action.t === "inner" && l.action.action.t === "travel"))).key as ActionKey);
    if (!out.ok) throw new Error("he cannot set out");
    state = out.state;
  }
  return { taken, stood };
}

const RUNS = 25;

describe("UNDO at a stop", () => {
  it("gives back every choice but one that showed her something new, and the page, the money, the deck and the offers stand as they did", () => {
    const seen = new Map<string, number>(), shown = new Set<string>();
    for (let n = 1; n <= RUNS; n++) {
      const { taken, stood } = walk(n);
      for (const [t, k] of taken) seen.set(t, (seen.get(t) ?? 0) + k);
      for (const { key, news } of stood) {
        expect(news.length, key).toBeGreaterThan(0);
        for (const x of news) shown.add(x);
      }
    }
    for (const t of ["takeCard", "skipCard", "buyRelic", "removeCard", "tradeCard", "leaveFence", "raise", "sit", "burn", "event", "dig"]) expect(seen.get(t) ?? 0, t).toBeGreaterThan(0);
    for (const x of ["gamble", "gold", "arrow"]) expect([...shown]).toContain(x);
  });

  // The title says it under REGULAR: "Undo as far back as the last boss."
  it("goes back on Regular to where the last act's boss fell, and no fight else ends the way", () => {
    const fell = new Map<string, number>();
    for (let n = 1; n <= 5; n++) {
      let state = engine.newRun({ seed: n * 1009 + 17, difficulty: "regular", variant: null }, engine.profiles.fresh), x = n * 7919 + 1;
      const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
      const quick = (y: DelveState): DelveState => {
        const weak = cloneState(y.inner);
        weak.run.hp = weak.run.maxHp = 9999;
        if (weak.screen.screen === "encounter") for (const e of weak.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
        return { inner: weak, row: y.row };
      };
      for (let fight = 0; fight < 60 && state.inner.screen.screen !== "over"; ) {
        if (state.inner.screen.screen !== "encounter") {
          state = (engine.step(state, any(engine.legal(engine.observe(state))).key) as { state: DelveState }).state;
          continue;
        }
        fight++;
        const run = state.inner.run, id = state.inner.screen.enc.caseId, boss = run.map!.stops.find((q) => q.id === run.map!.at)?.kind === LAST_STOP;
        if (!boss && fight > 2) {
          state = won(state);
          continue;
        }
        const s = at(quick(state)), fights = () => stateOf(s).inner.screen.screen === "encounter";
        for (let step = 0; step < 4000 && fights(); step++) {
          const legal = s.legal(), work = legal.find((l) => l.action.t === "work"), plays = legal.filter((l) => l !== work);
          s.act((work !== undefined && (plays.length === 0 || step % 6 === 5) ? work : any(plays)).key);
          if (fights()) expect(s.undoDepth(), id).toBeGreaterThan(0);
        }
        const is = stateOf(s).inner.screen, lost = is.screen === "over" && is.result === "lost";
        expect(s.undoDepth() === 0, `${id}, ${lost ? "lost" : "won"}`).toBe(boss && !lost);
        if (boss && is.screen !== "over") {
          const was = stateHash(stateOf(s));
          for (let k = 1; k <= 3; k++) {
            s.act(any(s.legal()).key);
            expect(s.undoDepth(), id).toBe(k);
          }
          while (s.undo());
          expect(stateHash(stateOf(s)), id).toBe(was);
        }
        if (boss && !lost) fell.set(`act ${run.act}`, (fell.get(`act ${run.act}`) ?? 0) + 1);
        state = stateOf(s);
      }
    }
    expect([...fell.keys()].sort()).toEqual(["act 1", "act 2", "act 3"]);
  }, 120_000);

  // Regression (2026-12-24): the shell read nothing off a run of hers, so UNDO said "Back to before Leave the shop." and, held, opened a list of one line, "Now".
  it("says of every page of a run where it stood, and the way back has a line for each but the map between two", () => {
    let x = 7;
    const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
    const lines = new Set<string>();
    for (let n = 1; n <= 8; n++) {
      let state = engine.newRun({ seed: n * 1009 + 17, difficulty: "regular", variant: null }, engine.profiles.fresh);
      const moments = [];
      for (let i = 0; i < 120 && state.inner.screen.screen !== "over"; i++) {
        const o = engine.observe(state), place = stoodAt<Shape>(client, o);
        expect(place, o.inner.screen.view).not.toBeNull();
        if (o.event !== undefined) expect(place).toMatchObject({ stop: o.event.name });
        moments.push(place);
        state = state.inner.screen.screen === "encounter" ? won(state) : (engine.step(state, any(engine.legal(o)).key) as { state: DelveState }).state;
      }
      for (const l of linesOf(moments, moments.length - 1)) lines.add(l.says);
    }
    for (const l of ["The start: before you chose your first cards", "The reward: before you chose", "The shop: before you bought anything", "The rest: before you chose"]) expect([...lines]).toContain(l);
    expect([...lines].filter((l) => /the map|undefined/i.test(l))).toEqual([]);
  });

  it("a save made after it loads where it stands", () => {
    const store = memoryStore();
    let state = engine.newRun({ seed: 4, difficulty: "hard", variant: null }, engine.profiles.fresh);
    while (state.inner.screen.screen !== "encounter") state = (engine.step(state, engine.legal(engine.observe(state))[0]!.key) as { state: DelveState }).state;
    const s = new Session<Shape>(client, won(state), { mode: "run", store, profile: engine.profiles.fresh });
    const was = stateHash(stateOf(s));
    s.act(s.legal().find((l) => l.key.startsWith("takeCard"))!.key);
    expect(s.undo()).toBe(true);
    const saved = openEnvelope<Shape>(store.getItem(storageKey(client.ns, KEY.save)), expectOf(client));
    if (saved.kind !== "ok") throw new Error(saved.kind);
    const on = Session.resume<Shape>(client, saved.envelope, { store: null });
    expect(stateHash(stateOf(on))).toBe(was);
    expect(on.undoDepth()).toBe(0);
  });

  it("is a stone under the settings between fights, on Hard only while there is something to take back, and none is there in a fight", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (const [w, h, form] of [[1728, 934, "desk"], [844, 390, "phone"], [667, 331, "phone"]] as const) {
        const sized = boxFor({ w, h }, form, true);
        if (!sized.ok) throw new Error(sized.reason);
        const { box } = sized, store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), idle = difficulty === "regular" ? 5 : 4;
        const corner = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.corner!, { model: store.getSnapshot().model, send: store.send, box }))));
        const stands = () => ({ stones: corner().split('data-region="stone"').length - 1, live: corner().match(/<button[^>]*data-control="undo"[^>]*>/)?.[0].includes("disabled") === false, hidden: corner().includes("visibility:hidden") });
        const act = (key: string): void => {
          store.send({ kind: "act", key: key as ActionKey });
          store.settleNow();
        };
        let state = engine.newRun({ seed: 4, difficulty, variant: null }, engine.profiles.fresh);
        while (state.inner.screen.screen !== "encounter") state = (engine.step(state, engine.legal(engine.observe(state))[0]!.key) as { state: DelveState }).state;
        store.loadFixture(state);
        store.settleNow();
        const at = `${difficulty}, ${w}`;
        expect(stands().stones, `a fight, ${at}`).toBe(4);
        store.loadFixture(won(state));
        store.settleNow();
        const take = store.getSnapshot().model.legal.find((l) => l.key.startsWith("takeCard"))!.key;
        expect(stands(), at).toEqual({ stones: idle, live: false, hidden: false });
        act(take);
        expect(stands(), at).toEqual({ stones: 5, live: true, hidden: false });
        store.openDrawer(DRAWER.deck);
        expect(stands().hidden, `over her deck, ${at}`).toBe(true);
        store.openDrawer(null);
        store.send({ kind: "undo" });
        store.settleNow();
        // On Regular a press on it still opens the way, which leads forward from here.
        expect(stands(), at).toEqual({ stones: idle, live: difficulty === "regular", hidden: false });
      }
  });

  // Regression (a look at the built copy, 2026-12-24): the way back said "Where you were" and nothing else, however far it
  // went, for the shell looked for the page's name beside the chassis's observation, which this game's holds as `inner`.
  it("names every page it leads to: a fight by its foe, a stop by what stands there", () => {
    const said = new Set<string>();
    for (const run of [1, 2]) {
      let state = engine.newRun({ seed: run, difficulty: "regular", variant: null }, engine.profiles.fresh);
      const stood: ReturnType<typeof stoodAt>[] = [];
      let x = run;
      for (let i = 0; i < 160 && state.inner.screen.screen !== "over"; i++) {
        const o = engine.observe(state), legal = engine.legal(o);
        stood.push(stoodAt(client, o));
        state = state.inner.screen.screen === "encounter" ? won(state) : (engine.step(state, legal[(x = (x * 48271) % 2147483647) % legal.length]!.key) as { state: DelveState }).state;
      }
      expect(stood.filter((s) => s === null)).toEqual([]);
      for (const line of linesOf(stood, stood.length - 1)) said.add(line.says);
    }
    for (const line of ["The Badger: from its start", "The reward: before you chose", "The rest: before you chose", "The shop: before you bought anything"]) expect([...said]).toContain(line);
  });
});
