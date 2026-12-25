// UNDO between fights (asked for so, 2026-12-24): whatever he chose at a stop goes back until he sets out for the next
// one, but for a choice that showed him something new; on Regular the shell goes on back from there, to where the last act's
// boss fell. Whole runs, each fight won as it opens, with what he does
// between them drawn at random. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/goes-back.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cloneState, createLog, finishEndedEncounters } from "../../../../packages/core/src/index.ts";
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
import { counted } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";

const { engine } = client;
const stateOf = (s: Session<Shape>): BeastState => s["now"].state;
/** The game without what each card of a hand would do, which no stop asks after. */
const plainly = { ...client, engine: { ...engine, observe: counted } } as unknown as typeof client;
const at = (state: BeastState): Session<Shape> => Session.fixture<Shape>(plainly, state, engine.profiles.fresh);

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
function walk(n: number): { readonly taken: Map<string, number>; readonly stood: Stood[] } {
  const taken = new Map<string, number>(), stood: Stood[] = [];
  let x = n * 7919 + 1;
  const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
  let state = engine.newRun({ seed: n * 1009 + 17, difficulty: "hard", variant: null }, engine.profiles.fresh);
  for (let stop = 0; stop < 90 && state.screen.screen !== "over"; stop++) {
    if (state.screen.screen === "encounter") {
      state = won(state);
      continue;
    }
    const s = at(state);
    let steps: { readonly hash: string; readonly key: string }[] = [];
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
        // No page he can go back from has a prize on it that he had not seen.
        for (const o of offered(s.obs())) expect(offered(obs), l.key).toContain(o);
        steps.push({ hash, key: l.key });
        taken.set(l.action.t, (taken.get(l.action.t) ?? 0) + 1);
      }
    }
    const end = stateHash(stateOf(s));
    for (const was of [...steps].reverse()) {
      expect(s.undo(), was.key).toBe(true);
      expect(stateHash(stateOf(s)), was.key).toBe(was.hash);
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

/** Three runs that between them have every kind of choice there is at a stop. */
const RUNS = [2, 10, 20] as const;

describe("UNDO at a stop", () => {
  it("gives back every choice but one that showed him the next prize, and the page, the money, the deck and the offers stand as they did", () => {
    const seen = new Map<string, number>();
    let dealt = 0;
    for (const n of RUNS) {
      const { taken, stood } = walk(n);
      for (const [t, k] of taken) seen.set(t, (seen.get(t) ?? 0) + k);
      for (const { key, before, after } of stood) {
        const next = offered(after).filter((o) => !offered(before).includes(o));
        expect(next.length, key).toBeGreaterThan(0);
        dealt++;
      }
    }
    for (const t of ["takeCard", "skipCard", "takeRelic", "leaveRelic", "buyCard", "buyRelic", "removeCard", "leaveFence", "offDuty", "upgrade", "finishStudy", "mech"]) expect(seen.get(t) ?? 0, t).toBeGreaterThan(0);
    expect(dealt).toBeGreaterThan(RUNS.length);
  });

  // The title says it under REGULAR: "Undo as far back as the last boss."
  it("goes back on Regular to where the last act's boss fell, and no fight else ends the way", () => {
    const fell = new Map<string, number>();
    for (let n = 1; n <= 2; n++) {
      let state = engine.newRun({ seed: n * 1009 + 17, difficulty: "regular", variant: null }, engine.profiles.fresh), x = n * 7919 + 1;
      const any = <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
      const quick = (y: BeastState): BeastState => {
        const weak = cloneState(y);
        weak.run.hp = weak.run.maxHp = 9999;
        if (weak.screen.screen === "encounter") for (const e of weak.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
        return weak;
      };
      for (let fight = 0; fight < 60 && state.screen.screen !== "over"; ) {
        if (state.screen.screen !== "encounter") {
          state = (engine.step(state, any(engine.legal(engine.observe(state))).key) as { state: BeastState }).state;
          continue;
        }
        fight++;
        const { run, enc } = { run: state.run, enc: state.screen.enc }, boss = run.map!.stops.find((q) => q.id === run.map!.at)?.kind === LAST_STOP;
        if (!boss && fight > 2) {
          state = won(state);
          continue;
        }
        const s = at(quick(state));
        // The run's last fights are one stretch of it (BRIEF 5.168): from the Doorman's on, UNDO goes back through where he is
        // asked whether he goes on, and from one fight with SCP-3125 into the other.
        const fighting = (): boolean => stateOf(s).screen.screen === "encounter" || stateOf(s).run.onward !== undefined;
        for (let step = 0; step < 4000 && fighting(); step++) {
          const legal = s.legal(), end = legal.find((l) => l.action.t === "endTurn"), plays = legal.filter((l) => l !== end);
          const goes = legal.find((l) => (l.key as string) === (n === 1 ? "mech:cage:enter" : "mech:cage:leave"));
          s.act((goes ?? (end !== undefined && (plays.length === 0 || step % 6 === 5) ? end : any(plays))).key);
          if (fighting()) expect(s.undoDepth(), enc.caseId).toBeGreaterThan(0);
        }
        const is = stateOf(s).screen, lost = is.screen === "over" && is.result === "lost";
        expect(s.undoDepth() === 0, `${enc.caseId}, ${lost ? "lost" : "won"}`).toBe(boss && !lost);
        if (boss && is.screen !== "over") {
          const was = stateHash(stateOf(s));
          for (let k = 1; k <= 3; k++) {
            s.act(any(s.legal()).key);
            expect(s.undoDepth(), enc.caseId).toBe(k);
          }
          while (s.undo());
          expect(stateHash(stateOf(s)), enc.caseId).toBe(was);
        }
        if (boss && !lost) fell.set(`act ${run.act}`, (fell.get(`act ${run.act}`) ?? 0) + 1);
        state = stateOf(s);
      }
    }
    expect([...fell.keys()].sort()).toEqual(["act 1", "act 2", "act 3"]);
  }, 120_000);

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

  it("is a key of his corner between fights, on Hard only while there is something to take back, and none of it in a fight", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (const [w, h, form] of [[1728, 934, "desk"], [844, 390, "phone"], [667, 331, "phone"]] as const) {
        const sized = boxFor({ w, h }, form, true);
        if (!sized.ok) throw new Error(sized.reason);
        const { box } = sized, store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), idle = difficulty === "regular";
        const undo = (): string | null => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.corner!, { model: store.getSnapshot().model, send: store.send, box })))).match(/<button[^>]*data-control="undo"[^>]*>/)?.[0] ?? null;
        const stands = () => ({ undo: undo() !== null, live: undo()?.includes("disabled") === false });
        const act = (key: string): void => {
          store.send({ kind: "act", key: key as ActionKey });
          store.settleNow();
        };
        const on = (y: BeastState): BeastState => (engine.step(y, engine.legal(engine.observe(y))[0]!.key) as { state: BeastState }).state;
        // The second fight: the first one's card is followed by the trophies, which stand once he has seen them.
        let state = engine.newRun({ seed: 4, difficulty, variant: null }, engine.profiles.fresh);
        for (let fights = 0; state.screen.screen !== "encounter" || fights++ === 0; ) state = state.screen.screen === "encounter" ? won(state) : on(state);
        store.loadFixture(state);
        store.settleNow();
        const at = `${difficulty}, ${w}`;
        expect(undo(), `a fight, ${at}`).toBeNull();
        store.loadFixture(won(state));
        store.settleNow();
        const take = store.getSnapshot().model.legal.find((l) => l.key.startsWith("takeCard"))!.key;
        expect(stands(), at).toEqual({ undo: idle, live: false });
        act(take);
        // Under an open drawer the shell hides it (packages/shell/test/corner.test.tsx).
        expect(stands(), at).toEqual({ undo: true, live: true });
        store.send({ kind: "undo" });
        store.settleNow();
        // A press on it still opens the way, which leads forward from here.
        expect(stands(), at).toEqual({ undo: true, live: true });
      }
  });
});
