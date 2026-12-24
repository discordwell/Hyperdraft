// UNDO at a stop (goes-back.ts; asked for so, 2026-12-24): whatever he chose there goes back until he sets out for the next
// one, and on Hard a choice stands that showed him something new. Whole runs, each fight won as it opens, with what he does
// between them drawn at random. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/goes-back.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, finishEndedEncounters } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, openEnvelope, storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { gameOf } from "../acts.ts";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";

const { engine } = client;
const stateOf = (s: Session<Shape>): BeastState => s["state"];
const at = (state: BeastState): Session<Shape> => Session.fixture<Shape>(client, state, engine.profiles.fresh);

function won(s: GameState): BeastState {
  const state = cloneState(s);
  if (state.screen.screen !== "encounter") throw new Error("no fight stands here");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: gameOf(state), state, log: createLog(false) });
  return state;
}

/** What is on offer on a page: the cards and trophies of its choice. */
const offered = (o: BeastObs): readonly string[] => (o.screen.view === "reward" ? o.screen.choice.options.map((x) => JSON.stringify(x)) : []);

type Stood = { readonly key: string; readonly before: BeastObs; readonly after: BeastObs };

/** A run's stops, one after another: at each he chooses at random, and before he sets out he takes all of it back that goes back, then does it again. */
function walk(n: number, difficulty: Difficulty): { readonly taken: Map<string, number>; readonly stood: Stood[] } {
  const taken = new Map<string, number>(), stood: Stood[] = [];
  let x = n * 7919 + 1;
  const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
  let state = engine.newRun({ seed: n * 1009 + 17, difficulty, variant: null }, engine.profiles.fresh);
  for (let stop = 0; stop < 90 && state.screen.screen !== "over"; stop++) {
    if (state.screen.screen === "encounter") {
      state = won(state);
      continue;
    }
    const s = at(state);
    let steps: { readonly hash: string; readonly obs: BeastObs; readonly key: string }[] = [];
    for (;;) {
      const l = any(s.legal()), hash = stateHash(stateOf(s)), obs = s.obs(), depth = s.undoDepth();
      const sets = s.copy();
      if (!sets.act(l.key).ok) throw new Error(`${l.key} was refused`);
      const to = stateOf(sets).screen.screen;
      if (l.action.t === "travel" || to === "encounter" || to === "over") {
        expect(sets.undoDepth(), l.key).toBe(0);
        break;
      }
      s.act(l.key);
      if (s.undoDepth() === 0) {
        stood.push({ key: l.key, before: obs, after: s.obs() });
        steps = [];
      } else {
        expect(s.undoDepth(), l.key).toBe(depth + 1);
        // On Hard no page he can go back from has a prize on it that he had not seen.
        if (difficulty === "hard") for (const o of offered(s.obs())) expect(offered(obs), l.key).toContain(o);
        steps.push({ hash, obs, key: l.key });
        taken.set(l.action.t, (taken.get(l.action.t) ?? 0) + 1);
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
    const out = engine.step(stateOf(s), any(s.legal().filter((l) => l.action.t === "travel" || stateOf(s).screen.screen !== "board")).key as ActionKey);
    if (!out.ok) throw new Error("he cannot set out");
    state = out.state;
  }
  return { taken, stood };
}

const RUNS = 25;

describe("UNDO at a stop", () => {
  it("on Regular gives back every choice of every stop, and the page, the money, the deck and the offers stand as they did", () => {
    const seen = new Map<string, number>();
    for (let n = 1; n <= RUNS; n++) {
      const { taken, stood } = walk(n, "regular");
      expect(stood.map((x) => x.key)).toEqual([]);
      for (const [t, k] of taken) seen.set(t, (seen.get(t) ?? 0) + k);
    }
    for (const t of ["takeCard", "skipCard", "takeRelic", "leaveRelic", "buyCard", "buyRelic", "removeCard", "leaveFence", "offDuty", "upgrade", "finishStudy", "mech"]) expect(seen.get(t) ?? 0, t).toBeGreaterThan(0);
  });

  it("on Hard lets a choice stand that showed him the next prize, and no other", () => {
    let dealt = 0;
    for (let n = 1; n <= RUNS; n++)
      for (const { key, before, after } of walk(n, "hard").stood) {
        const next = offered(after).filter((o) => !offered(before).includes(o));
        expect(next.length, key).toBeGreaterThan(0);
        dealt++;
      }
    expect(dealt).toBeGreaterThan(RUNS);
  });

  it("a save made after it loads where it stands, and the run's record has no line of what was taken back", () => {
    const store = memoryStore();
    const runlog = new RunLogBox({ ns: client.ns, storage: store, url: null, transport: null, commit: null, now: () => 0, randomId: () => "1", enabled: true });
    const s = Session.newRun<Shape>(client, { seed: 4, difficulty: "hard", variant: null }, { mode: "run", store, runlog, profile: engine.profiles.fresh });
    const was = stateHash(stateOf(s)), first = s.legal()[0]!.key;
    s.act(first);
    expect(s.undo()).toBe(true);
    const saved = openEnvelope<Shape>(store.getItem(storageKey(client.ns, KEY.save)), expectOf(client));
    if (saved.kind !== "ok") throw new Error(saved.kind);
    const on = Session.resume<Shape>(client, saved.envelope, { store: null });
    expect(stateHash(stateOf(on))).toBe(was);
    expect(on.undoDepth()).toBe(0);
    const lines = JSON.stringify(saved.envelope.rec);
    expect(lines).toContain(`"undo":["${first}"]`);
    expect(lines).not.toContain(`"key":"${first}"`);
  });

  it("is a key of his corner between fights while there is something to take back, and none of it in a fight", () => {
    for (const [w, h, form] of [[1728, 934, "desk"], [844, 390, "phone"], [667, 331, "phone"]] as const) {
      const sized = boxFor({ w, h }, form, true);
      if (!sized.ok) throw new Error(sized.reason);
      const { box } = sized, store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      const corner = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.corner!, { model: store.getSnapshot().model, send: store.send, box }))));
      const stands = () => ({ undo: corner().includes('data-control="undo"'), back: store.getSnapshot().model.shell.back === true });
      const act = (key: string): void => {
        store.send({ kind: "act", key: key as ActionKey });
        store.settleNow();
      };
      let state = engine.newRun({ seed: 4, difficulty: "regular", variant: null }, engine.profiles.fresh);
      while (state.screen.screen !== "encounter") state = (engine.step(state, engine.legal(engine.observe(state))[0]!.key) as { state: BeastState }).state;
      store.loadFixture(state);
      store.settleNow();
      expect(stands(), `a fight, ${w}`).toEqual({ undo: false, back: false });
      store.loadFixture(won(state));
      store.settleNow();
      const take = store.getSnapshot().model.legal.find((l) => l.key.startsWith("takeCard"))!.key;
      expect(stands(), `${w}`).toEqual({ undo: false, back: false });
      act(take);
      expect(stands(), `${w}`).toEqual({ undo: true, back: false });
      store.openDrawer(DRAWER.deck);
      expect(stands().undo, `under an open drawer, ${w}`).toBe(false);
      store.openDrawer(null);
      store.send({ kind: "undo" });
      store.settleNow();
      expect(stands(), `${w}`).toEqual({ undo: false, back: true });
      act(take);
      expect(stands().back, `${w}`).toBe(false);
    }
  });
});
