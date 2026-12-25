// What is kept and what goes back: UNDO, saves, a run kept and a run looked back at (KEPT.md B27, R20, R23 to R25).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/saves.test.tsx

import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { type CardId, caseId, cloneState, createLog, dealOnEntry, dealsOf, ensureMap, finishEndedEncounters, flagId, type GameEvent, type GameState, LAST_STOP, NEW_PROFILE, newRun, seed, type StopId } from "../../../../packages/core/src/index.ts";
import { startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { sendOf, Store } from "../../../../packages/shell/src/app/store.ts";
import { type ActionKey, type DesignBox, type Difficulty, type GameShape, KEY, type Log, type LogEntry, type MotionSetting, openEnvelope, type Speed, storageKey, type ViewProps } from "../../../../packages/shell/src/game.ts";
import { keptIn } from "../../../../packages/shell/src/kept/shelf.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { expectOf, Session } from "../../../../packages/shell/src/session/session.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { endedRun } from "../../../../packages/shell/test/ended-run.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { PREFIX, trophyId } from "../../content/keys.ts";
import { kindId, type KindKey, STARTER } from "../../mechanics/cage/cards.ts";
import { families } from "../../mechanics/cage/ops/index.ts";
import { CAGE, type CageRun, type CageState, type TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER, gameOf } from "../acts.ts";
import { comesInDark } from "../all-along.ts";
import { look } from "../art.tsx";
import { lastCaseOf } from "../behind.ts";
import { DRESS } from "../dress.tsx";
import { counted, engine, goesOn } from "../engine.tsx";
import { Book, historyOf, keepPlan, NO_HISTORY, PastPlan, readHistory, readPlans, writeHistory } from "../history.tsx";
import client, { clientWith } from "../index.tsx";
import { KEY_FACE } from "../keys.ts";
import { rules, toldOf } from "../lookback.worker.ts";
import { deskPlanGeometry } from "../plan-lies.ts";
import { stageScene } from "../room-behind.tsx";
import { tapeTimes } from "../run-tape.ts";
import { type BeastEvent, type BeastObs, type BeastState, type CageView, HERO, type History, type KeptPlan, type Shape, VIDEOS_KEPT } from "../shape.tsx";
import { ALL_ALONG } from "../skin/room-acts.ts";
import { slice } from "../slice.tsx";
import { endingLines, route } from "../views.tsx";
import oneLastFight from "./one-last-fight.json";
import { finished, script } from "./scripted.ts";


// UNDO between fights (asked for so, 2026-12-24): whatever he chose at a stop goes back until he sets out for the next
// one, but for a choice that showed him something new; on Regular the shell goes on back from there, to where the last act's
// boss fell. Whole runs, each fight won as it opens, with what he does
describe("UNDO between fights", () => {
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
});

// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`; engine.tsx `goesOn`).
// Regression (the harness's reader, 2026-12-22): every new build refused the run its player was in the middle of, and the
// first step of a new run was written over it.
describe("saves", () => {
  const EARLIER = "an-earlier-build";
  const now = expectOf(client);

  /** The slot as a build with other content left it: a run one step in, the first step still there to undo. */
  function left(variant: string | null, change: (s: GameState) => GameState = (s) => s): string {
    const fresh = engine.newRun({ seed: 7, difficulty: "hard", variant }, engine.profiles.fresh);
    const old = (s: GameState): GameState => change({ ...s, contentHash: EARLIER });
    const key = engine.legal(engine.observe(fresh))[0]!.key;
    const r = engine.step(fresh, key);
    if (!r.ok) throw new Error(r.reason);
    return JSON.stringify({ v: 2, game: client.ns, schema: engine.schema, contentHash: EARLIER, variant, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(fresh), keys: [key] } });
  }

  describe("a run an earlier build saved", () => {
    it.each([null, ...dealsOf(game).slice(0, 2).map((d) => d.tuning)])("is opened where it stands, with its undo and its deal (%s)", (variant) => {
      const o = openEnvelope<Shape>(left(variant), now);
      if (o.kind !== "ok") throw new Error(`it did not open: ${o.kind === "stale" ? o.why : "no save"}`);
      const state = o.envelope.state as GameState;
      expect(state.run).toEqual((JSON.parse(left(variant)) as { state: GameState }).state.run);
      expect(engine.variantOf(state)).toBe(variant);
      expect(engine.legal(engine.observe(state)).length).toBeGreaterThan(0);
      expect(o.envelope.undo?.keys).toHaveLength(1);
    });

    it("is refused when it holds a card this build has not, or a deal it has not", () => {
      const gone = left(null, (s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
      expect(openEnvelope(gone, now).kind).toBe("stale");
      expect(goesOn((JSON.parse(left(null, (s) => ({ ...s, run: { ...s.run, tuning: "a-deal-gone" as never } }))) as { state: GameState }).state)).toBeNull();
    });

    // What a newer rule reads may not be in an older fight: core starts it anew (`continueRetired`), and refuses the run where
    // that does not help, for shown it would stop the page at the next press.
    it("goes on in the middle of a fight that lacks what the cage keeps now, and is refused in one that cannot be played on", () => {
      const fight = { ...foeFight([{ key: "fence_walker", in: true }, "monitor"], ["duck"], { bars: 4 }).s, contentHash: EARLIER } as GameState;
      expect(goesOn(fight)).not.toBeNull();
      // The list of the turn's doors and bursts, which nothing on the page reads: the burst at the turn's end writes one down.
      const older = (marks: unknown): GameState => {
        const s = structuredClone(fight) as unknown as { screen: { enc: { mech: Record<string, { marks?: unknown }> } } };
        if (marks === undefined) delete s.screen.enc.mech[CAGE]!.marks;
        else s.screen.enc.mech[CAGE]!.marks = marks;
        return s as unknown as GameState;
      };
      expect(goesOn(older(undefined))).toEqual(goesOn(fight));
      expect(goesOn(older(null))).toBeNull();
    });

    // Regression (the harness's reader, 2026-12-22): 127 of 144 runs of that morning's build lacked `fam.build.off`, which
    // core does not fill, for it lies inside what the cage keeps. Every field of every family, one gone at a time.
    it("goes on in a fight that lacks a field one of the cage's word families keeps now", () => {
      const fight = { ...foeFight(["monitor", "monitor"], ["duck", "duck"], { bars: 4 }).s, contentHash: EARLIER } as GameState;
      const fam = Object.fromEntries(families().map((f) => [f.id, f.fresh()])) as unknown as Record<string, Record<string, unknown>>;
      const holding = (kept: object): GameState => {
        const s = structuredClone(fight) as unknown as { screen: { enc: { mech: Record<string, { fam?: object }> } } };
        s.screen.enc.mech[CAGE]!.fam = kept;
        return s as unknown as GameState;
      };
      const whole = goesOn(holding(fam));
      expect(whole).not.toBeNull();
      const fields = Object.entries(fam).flatMap(([id, kept]) => Object.keys(kept ?? {}).map((k) => [id, k] as const));
      expect(fields).toContainEqual(["build", "off"]);
      for (const [id, k] of fields) expect(goesOn(holding({ ...fam, [id]: Object.fromEntries(Object.entries(fam[id]!).filter(([x]) => x !== k)) })), `${id}.${k}`).toEqual(whole);
    });

    // BRIEF 5.168: "two separate fights". The three saves are of a run of the build before that (one-last-fight.json): at the
    // open door, with SCP-3125, and in the script on the fourth of its turns with one limb come and the second just in.
    it("goes on in the fight it belongs to where its last three were one, and is asked where it stood at the open door", () => {
      const at = (key: "door" | "part" | "script") => goesOn(structuredClone(oneLastFight)[key] as unknown as GameState)!;
      const [first, again] = BOSSES_LATER.cases.last;
      expect(engine.legal(engine.observe(at("door"))).map((l) => l.key as string).sort()).toEqual(["mech:cage:enter", "mech:cage:leave"]);
      for (const [key, id, turn] of [["part", first, 1], ["script", again, 4]] as const) {
        const s = at(key), was = (oneLastFight[key] as unknown as GameState).screen, is = s.screen;
        if (was.screen !== "encounter" || is.screen !== "encounter") throw new Error("not in a fight");
        const { screen } = engine.observe(s);
        expect(screen).toMatchObject({ view: "encounter", case: { id }, mech: { [CAGE]: { gate: { turn } } } });
        expect([is.enc.piles, is.enc.enemies.map((e) => [e.uid, e.hp])]).toEqual([was.enc.piles, was.enc.enemies.map((e) => [e.uid, e.hp])]);
        // It is played to its end from there.
        let t = structuredClone(s);
        for (let n = 0; n < 9 && t.screen.screen === "encounter" && t.screen.enc.caseId === id; n++) {
          t.run.hp = t.run.maxHp = 9999;
          const r = engine.step(t, engine.legal(engine.observe(t)).find((l) => (l.key as string).startsWith("endTurn:"))!.key);
          if (!r.ok) throw new Error(r.reason);
          t = structuredClone(r.state);
          if (key === "part") break;
        }
        if (key === "script") expect(t.screen).toEqual({ screen: "over", result: "won" });
      }
    });
  });
});

// Beast's client engine on the cage (engine.tsx, turn.tsx, slice.tsx; the T7 architect's unit "engine", round 10,
// 2026-12-15): what the shell, the readers of runs and the sim's players lean on. Both ends of the turn are the pack's
// own keys; each end's offer is what its press does, on a shut, on a short cage held and on a short cage burst; a card's
// preview is the cage after the play; the owner's soft lock (LN152, LN155, LN156) on the cage; a new run opens on a cold
// open; a run's keys replay to the same state, each step's fold ending on its view; his block's days and the heads in
// his cells; the fallen on a fight's floor; and the rest page.
describe("the run's keys", () => {
  // ---- helpers -------------------------------------------------------------------------------------------------------------

  const encOf = (s: GameState) => {
    if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
    return s.screen.enc;
  };
  const cageOf = (s: GameState): CageState => encOf(s).mech![CAGE] as unknown as CageState;

  /** A fight of the pack (a case by its key) on a seed and a difficulty, its first hand made of `hand` (an example's opening position). */
  function fightOf(key: string, deck: readonly KindKey[], hand: readonly KindKey[], seed = 4, difficulty: Difficulty = "regular", relics: readonly TrophyKey[] = [], hp = 70): BeastState {
    const s = cloneState(encounterState(asItWas(game), { caseId: caseId(`${PREFIX}${key}`), difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: relics.map(trophyId), flags: [], hp }, seed));
    const p = encOf(s).piles;
    const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
    p.hand = [];
    for (const k of hand) {
      const uid = unseen.find((u) => s.run.deck[u]!.card === kindId(k));
      if (uid === undefined) throw new Error(`no ${k} left in the deck`);
      unseen.splice(unseen.indexOf(uid), 1);
      p.hand.push({ uid, paired: false });
    }
    p.unseen = unseen;
    // SCP-173's room is these tests' big thing and two small ones: its third moth (2026-12-22) stays out.
    if (key === "room_173") encOf(s).enemies.splice(3);
    // The two chairs' room is their plain END TURN over a full cage. Its Site Security would shut the door himself at once
    // (2026-12-23), so he asks nothing here.
    if (key === "chairs") for (const [uid, foe] of Object.entries(cageOf(s).foes ?? {})) if (foe.ask === "guard") delete (cageOf(s).foes as Record<string, unknown>)[uid];
    return s;
  }

  const card = (s: BeastState, k: KindKey, n = 0): number => encOf(s).piles.hand.map((h) => h.uid as number).filter((u) => s.run.deck[u as never]!.card === kindId(k))[n]!;
  const playKey = (s: BeastState, k: KindKey, at: number | null = null): ActionKey => (at === null ? `play:${card(s, k)}` : `play:${card(s, k)}:e${at}`) as ActionKey;

  type Act = { readonly key: ActionKey; readonly from: BeastState; readonly state: BeastState; readonly before: BeastObs; readonly after: BeastObs; readonly log: Log<BeastEvent>; readonly shown: Log<BeastEvent> };

  function act(s: BeastState, key: ActionKey): Act {
    const before = engine.observe(s);
    if (!engine.legal(before).some((l) => l.key === key)) throw new Error(`${key} is not offered: ${engine.legal(before).map((l) => l.key).join(" ")}`);
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
    const after = engine.observe(r.state);
    return { key, from: s, state: r.state, before, after, log: r.log, shown: engine.shown(r.log, before, after) };
  }

  const events = (log: Log<BeastEvent>): GameEvent[] => log.flatMap((x: LogEntry<BeastEvent>): GameEvent[] => ("children" in x ? events(x.children) : [x as GameEvent]));

  // ---- both ends of the turn are the pack's own keys -----------------------------------------------------------------------

  // ---- each end's offer is what its press does -------------------------------------------------------------------------------

  // ---- a card's preview -----------------------------------------------------------------------------------------------------

  describe("a play that shows a move", () => {
    // Regression (2026-12-24): on Hard a look at a hiding thing's move was free, and so was one at what the field would take.
    it("can't be taken back once it found a hiding thing, or the field took one card of several at random", () => {
      const takesBack = (f: { readonly s: GameState }, key: string): boolean => engine.undoable({ t: "play" } as never, act(f.s as BeastState, key as ActionKey).log, f.s as BeastState);
      const quiet = foeFight(["beast_a2_balloons", "security"], ["surprise", "surprise"], { room: "a2_quiet_room" });
      const { screen } = engine.observe(quiet.s as BeastState);
      const seen = screen.view === "encounter" ? (screen.mech![CAGE] as unknown as CageView).things : [];
      const [open, hides] = [false, true].map((h) => seen.find((t) => t.marks.some((m) => m.id === "hiding") === h)!.uid);
      expect([open, hides].map((uid) => takesBack(quiet, `play:${quiet.hand[0]}:e${uid}`))).toEqual([true, false]);
      const found = act(quiet.s as BeastState, `play:${quiet.hand[0]}:e${hides}` as ActionKey).state;
      expect(takesBack({ s: found }, `play:${quiet.hand[1]}:e${hides}`), "it is found already").toBe(true);
      // The Grey Man's field takes a card as every second one is done: out of two it is a roll, and the last one is no news.
      const grey = (n: number) => {
        const f = foeFight(["grey"], Array.from({ length: n }, () => "duck" as const));
        return { f, s: act(f.s as BeastState, `play:${f.hand[0]}` as ActionKey).state };
      };
      expect([4, 3].map(grey).map(({ f, s }) => takesBack({ s }, `play:${f.hand[1]}`))).toEqual([false, true]);
    });
  });

  describe("a choice from the hand (Give It Away's topdeck)", () => {
    it("leaves no turn while it waits, and a draw card's preview shows nothing of what it would draw", () => {
      const s0 = fightOf("chairs", [...STARTER, "give_away"], ["give_away", "surprise", "duck", "put_up_bars", "hello"]);
      const before = engine.observe(s0).turn!.previews[playKey(s0, "give_away")]!;
      expect(before).toMatchObject({ bars: 0, push: 0, block: 0, runsIn: [] });
      const pick = (o: BeastObs) => engine.legal(o).find((l) => l.action.t === "chooseCard")!.key;
      const given = act(s0, playKey(s0, "give_away"));
      const a = act(given.state, pick(given.after));
      expect(a.after.screen.view === "encounter" && a.after.screen.pending?.choice).toBe("topdeck");
      expect(a.after.turn).toBeNull();
      expect(engine.legal(a.after).some((l) => l.action.t === "endTurn")).toBe(false);
      expect(act(a.state, pick(a.after)).after.turn).not.toBeNull();
    });
  });

  // ---- the owner's soft lock, on the cage (LN152, LN153, LN155, LN156) ------------------------------------------------------------

  // ---- a save ------------------------------------------------------------------------------------------------------------------

  // ---- a new run, and a run's keys ---------------------------------------------------------------------------------------------

  /** A run played by the sim's player through this engine from a new run, holding the door the first time the pack offers it, until `enough` holds or it ends. */
  type Run = { readonly start: BeastState; readonly keys: readonly ActionKey[]; readonly steps: readonly Act[]; readonly done: boolean };
  function playRun(seed: number, difficulty: Difficulty, enough: (keys: readonly ActionKey[], s: BeastState) => boolean, cap = 800): Run {
    const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" }));
    const start = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
    let s = start;
    const keys: ActionKey[] = [];
    const steps: Act[] = [];
    while (steps.length < cap) {
      const offered = engine.legal(engine.observe(s)).map((l) => l.key);
      const held = keys.includes("endTurn:hold" as ActionKey);
      const next = !held && offered.includes("endTurn:hold" as ActionKey) ? ["endTurn:hold" as ActionKey] : player.next(s);
      for (const key of next) {
        const a = act(s, key);
        keys.push(key);
        steps.push(a);
        s = a.state;
        if (enough(keys, s)) return { start, keys, steps, done: true };
        if (engine.ended(a.log) !== null) return { start, keys, steps, done: false };
      }
    }
    return { start, keys, steps, done: false };
  }

  describe("a run's keys", () => {
    it("replay to the same state: plays, both ends, a stop of the Site's plan and a reward, each step's fold ending on its view", () => {
      const has = (keys: readonly ActionKey[], s: BeastState) =>
        keys.some((k) => k.startsWith("play:")) &&
        keys.includes("endTurn:press" as ActionKey) &&
        keys.includes("endTurn:hold" as ActionKey) &&
        keys.some((k) => k.startsWith("travel")) &&
        keys.some((k) => /^(takeCard|skipCard|takeRelic|leaveRelic)/.test(k)) &&
        s.screen.screen !== "over";
      let run: Run | null = null;
      for (const seed of [2, 3, 5, 7, 11, 13, 17, 19]) {
        const r = playRun(seed, "regular", has);
        if (r.done) {
          run = r;
          break;
        }
      }
      if (run === null) throw new Error("no seed's run had plays, both ends, a stop and a reward");
      const fresh = engine.newRun({ seed: run.start.run.seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
      expect(fresh).toEqual(run.start);
      const again = run.keys.reduce((s, k) => {
        const r = engine.step(s, k);
        if (!r.ok) throw new Error(`${k} was refused on replay: ${r.reason}`);
        return r.state;
      }, fresh);
      expect(again).toEqual(run.steps.at(-1)!.state);
      for (const a of run.steps) {
        const folded = events(a.shown).reduce((v, e) => engine.fold(v, e), engine.present(a.from));
        expect([a.key, engine.differ(folded, engine.present(a.state))]).toEqual([a.key, null]);
      }
      // On the reward page after a won fight: the fight just won, and his cells counted once.
      const reward = run.steps.find((a) => a.after.screen.view === "reward" && a.from.screen.screen === "encounter")!;
      expect(reward.after.wonLast).toBe(reward.state.run.lastEncounter!.case);
      const cells = (reward.state.run.mech![CAGE] as unknown as CageRun).cells;
      expect(reward.after.inCells).toBe(cells.reduce((n, c) => n + c.heads, 0));
      expect(reward.after.inCells).toBeGreaterThan(0);
      expect(reward.after.turn).toBeNull();
    });
  });
});

// KEEP THIS RUN on the Beast's endings (the owner, 2026-12-24: "we should store run histories locally but only on demand"):
// it stands on the last page of a lost run and on the end card of a won one, he walked from the open door or came out of
// SCP-3125's room; one press keeps the run and the same place opens it; it has the look of his other keys, for the white face
// is the next run's alone; and where the browser has no room, its place is the file's.
describe("KEEP THIS RUN", () => {
  const state = (how: "lost" | "won"): BeastState => finished(how) as BeastState;
  const hard = (s: BeastState): BeastState => ({ ...s, run: { ...s.run, difficulty: "hard" } });
  /** Won with SCP-3125 shut in its room, whose pages are other ones than those of a run that walked away from the open door. */
  const shutIn = (s: BeastState): BeastState => ({ ...s, run: { ...s.run, flags: [...s.run.flags, flagId("beast_a3_script_won")] } });
  const SIZES = [[1728, 934], [844, 390], [667, 331]] as const;

  type Page = Awaited<ReturnType<typeof mounted>>;
  /** The last page of its ending, gone through to it. */
  async function pageOf(store: Store<Shape>, [w, h]: readonly [number, number]) {
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk", true);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    store.send({ kind: "local", msg: { t: "scene", to: 99 } });
    return mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  }
  /** The one key of this name that can be pressed, and what it stands in. */
  function one(page: Page, control: string) {
    const all = page.pressable().filter((k) => k.attrs.get("data-control") === control);
    expect(all.length, control).toBe(1);
    return all[0]!;
  }
  const none = (page: Page, control: string) => expect(page.pressable().filter((k) => k.attrs.get("data-control") === control).length, control).toBe(0);

  const ENDS = [
    ["a lost run", "lost", () => endedRun(client, state("lost"), "lost")],
    ["a won run that walked away", "won", () => endedRun(client, state("won"), "won")],
    ["a won run out of SCP-3125's room", "won", () => endedRun(client, shutIn(state("won")), "won")],
    ["a won run on Hard", "won", () => endedRun(client, hard(state("won")), "won", { difficulty: "hard" })],
  ] as const;

  describe("keep this run", () => {
    for (const [name, result, made] of ENDS)
      for (const size of SIZES)
        it(`${name}, ${size[0]} by ${size[1]}: one press keeps it, and the same place opens it`, async () => {
          const store = made(), page = await pageOf(store, size), key = one(page, "keep-run"), place = key.parentNode!, by = size[1] < 500 ? "touch" : "mouse";
          expect(key.textContent).toBe("KEEP THIS RUN");
          // In one row with the other ways on.
          expect(place.parentNode === one(page, "again").parentNode).toBe(true);
          expect(key.style["background"]).toBe(KEY_FACE.background);
          await page.pressOn(key, by);
          expect(store.shelf.runs()).toMatchObject([{ result }]);
          none(page, "keep-run");
          const opens = one(page, "kept-open");
          expect(opens.parentNode === place).toBe(true);
          expect(opens.textContent).toBe("OPEN THIS RUN");
          await page.pressOn(opens, by);
          expect(keptIn(store.getSnapshot().model.shell.drawer ?? "")).toBe(store.shelf.runs()[0]!.runId);
        });

    // His mark opens it from the title as well, which a phone's title had no room for beside a saved run's button (2026-12-25).
    for (const [w, h] of SIZES)
      it(`a run kept is opened from the title too, with another one begun or none, ${w} by ${h}`, async () => {
        // The line on the title lets its next frame go as the page goes.
        vi.stubGlobal("cancelAnimationFrame", () => undefined);
        const store = endedRun(client, state("lost"), "lost"), b = boxFor({ w, h }, h < 500 ? "phone" : "desk", true);
        if (!b.ok) throw new Error("no box");
        store.shelf.keep(store.endedRun()!.lines);
        const mark = `kept-${store.shelf.runs()[0]!.runId}`;
        for (const begun of [false, true]) {
          if (begun) store.newRun("regular", { seed: 5, intro: false });
          store.toTitle();
          store.settleNow();
          const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
          await page.pressOn(one(page, mark), h < 500 ? "touch" : "mouse");
          expect(keptIn(store.getSnapshot().model.shell.drawer ?? "")).toBe(store.shelf.runs()[0]!.runId);
          await page.away();
        }
      });

    it("with no room in the browser says so once, and the key is the file's", async () => {
      for (const size of SIZES) {
        const storage = memoryStore(), store = endedRun(client, state("lost"), "lost", { storage }), set = storage.setItem;
        storage.setItem = (k, v) => { if (v.includes('"t":"end"')) throw new DOMException("full", "QuotaExceededError"); set(k, v); };
        const page = await pageOf(store, size), key = one(page, "keep-run"), place = key.parentNode!;
        await page.pressOn(key, "mouse");
        expect(store.shelf.runs()).toEqual([]);
        expect(one(page, "kept-file").closest('[data-region="keep-refused"]')!.parentNode === place).toBe(true);
        expect(page.of("p").filter((a) => a["role"] === "status")).toHaveLength(1);
        await page.away();
      }
    });
  });
});

// Past videos and the Site's book (the G2 history unit, 2026-12-17; screens.json "Run history and compendium"): what a
// device keeps across runs, as the slice moves it on with each step and as a later page reads it back; and the two
// drawers that draw it, with no stop or path attribute on a past plan (screen.map-shows-ahead reads those as the act's
describe("the runs before", () => {
  /** The observation a finished run ended on. */
  const lostObs = (): BeastObs => engine.observe(finished("lost"));

  /** A store on `storage`, the shell's own, its replays instant. */
  function storeOn(storage: ReturnType<typeof memoryStore> | null): Store<Shape> {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    return store;
  }

  /** A drawer's markup on the title, over a device holding `history`, with `video` open where given. */
  function drawn(view: ComponentType<ViewProps<Shape>>, history: History, video: number | null = null, size = { w: 1024, h: 768 }): string {
    const store = storeOn(null);
    store.toTitle();
    store.send({ kind: "local", msg: { t: "history", history } });
    if (video !== null) store.send({ kind: "local", msg: { t: "video", n: video } });
    const b = boxFor(size);
    if (!b.ok) throw new Error(`no box at ${size.w} by ${size.h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(view, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
  }

  /** The page contract's attributes the map's checks read as the act's map ahead (page.ts ATTR). */
  const MAP_AHEAD = /data-(stop|stop-kind|stop-been|path|path-shut|stop-lifted|stop-mark|mark-of|mark-n)=/;

  describe("a run's end", () => {
    it("is kept on the device by the slice, as the run is played, and read back on another page", () => {
      const storage = memoryStore();
      const store = storeOn(storage);
      store.newRun("regular", { seed: 7 });
      store.closeIntro();
      // A browser's first run opens the lesson over it, a fight of its own that no video is made of; the run waits under it.
      store.endCoached();
      expect(store.sessionMode()).toBe("run");
      // The run's first fight begins as the lesson ends, and no press is taken until it has.
      store.settleNow();
      for (let i = 0; i < 60 && store.obs()?.screen.view !== "over"; i++) {
        expect(store.press("endTurn:press")).toBeNull();
        store.settleNow();
      }
      expect(store.obs()?.screen.view).toBe("over");
      const kept = [...storage.data.entries()].find(([k]) => k.endsWith("device"));
      expect(kept).toBeDefined();
      const h = readHistory(JSON.parse(kept![1]));
      expect(h.videos.map((v) => [v.n, v.result, v.difficulty])).toEqual([[1, "lost", "regular"]]);
      expect(h.videos[0]!.plans.map((p) => p.act)).toEqual([1]);
      // Another page on this device, at the title: the history is read in.
      const next = storeOn(storage);
      next.toTitle();
      expect(next.getSnapshot().model.history).toEqual(h);
    });
  });

  describe("what a device stored", () => {
    const good = (): History => historyOf([finished("lost"), finished("won")]);

    it("reads as none where it is not a history", () => {
      for (const raw of [null, undefined, 3, "videos", [], { videos: "x", book: 2 }]) expect(readHistory(raw)).toBe(NO_HISTORY);
    });

    // Regressions (the G2 verifier's breaks read-uncapped and read-any-been, 2026-12-17): a stored history read with every
    // video it held, and a stored stop with any `been`, passed every test and check.
    it("reads at most the videos a device keeps, the newest, and drops a plan whose stop was neither taken nor passed", () => {
      const h = good();
      const raw = JSON.parse(JSON.stringify(writeHistory(h))) as { videos: { n: number; plans: { map: { stops: Record<string, unknown>[] } }[] }[]; book: unknown[] };
      const many = Array.from({ length: VIDEOS_KEPT + 3 }, (_, i) => ({ ...structuredClone(raw.videos[0]!), n: i + 1 }));
      const read = readHistory({ ...raw, videos: many });
      expect(read.videos.map((v) => v.n)).toEqual(many.slice(-VIDEOS_KEPT).map((v) => v.n));
      const odd = structuredClone(raw.videos[0]!);
      odd.plans[0]!.map.stops[0]!["been"] = "skipped";
      expect(readHistory({ ...raw, videos: [odd] })).toEqual(readHistory({ ...raw, videos: [] }));
      expect(readPlans([{ act: 1, map: odd.plans[0]!.map }])).toEqual([]);
    });
  });

  describe("the drawers", () => {
    const h = (): History => {
      const lost = finished("lost");
      const plan2: KeptPlan = { ...keepPlan(engine.observe(lost))!, act: 2 };
      return historyOf([lost, { state: finished("won"), plans: [keepPlan(engine.observe(lost))!, plan2] }]);
    };

    it("draw a past plan with his chalk down every corridor he walked, a tally on every door he shut, his arrow by a hard room walked past", () => {
      const p1 = keepPlan(lostObs())!;
      // A route walked up the plan past the last hard room's row, every room below it walked past, the hard rooms among them
      // leaving something.
      const hardTop = Math.max(...p1.map.stops.filter((s) => s.kind === "hard").map((s) => s.row ?? 0));
      const route = [p1.map.at!];
      while ((p1.map.stops.find((s) => s.id === route.at(-1))!.row ?? 0) <= hardTop) route.push(p1.map.paths.filter(([a]) => a === route.at(-1)).map(([, b]) => b)[0]!);
      const top = Math.max(...route.map((id) => p1.map.stops.find((s) => s.id === id)!.row ?? 0));
      const stops = p1.map.stops.map((s) => (route.includes(s.id) ? { ...s, been: "taken" as const } : (s.row ?? 0) <= top ? { ...s, been: "passed" as const, ...(s.kind === "hard" ? { left: { says: "Walked past." } } : {}) } : s));
      const plan: KeptPlan = { act: 1, map: { ...p1.map, at: route.at(-1)!, stops } };
      const store = storeOn(null);
      store.toTitle();
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan, result: "lost", last: true, geometry: deskPlanGeometry(12, { w: 1300, h: 700 }, { side: 4 }) })));
      const walked = plan.map.paths.filter(([a, b]) => route.includes(a) && route.includes(b)).map(([a, b]) => `${a}>${b}`);
      expect([...html.matchAll(/data-past-walked="([^"]+)"/g)].map((m) => m[1]!.replaceAll("&gt;", ">")).sort()).toEqual([...walked].sort());
      // Every room of the route but the one the video ends in has his tally on its door.
      expect([...html.matchAll(/data-past-door="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(route.slice(0, -1).sort());
      const left = stops.filter((s) => s.left !== undefined).map((s) => s.id);
      // Regression (the G2 verifier's break past-left-gone, 2026-12-17): no hard room was walked past on this route, so the
      // arrow went undrawn with every test passing. The route leaves at least one.
      expect(left.length).toBeGreaterThan(0);
      expect([...html.matchAll(/data-past-left="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(left.sort());
      expect(html).toMatch(/data-tip-line="[^"]*The video ends here\."/);
      expect(html).not.toMatch(MAP_AHEAD);
    });

    it("draw a kind an older build kept and this one has no thing for as nothing", () => {
      const html = drawn(Book, { videos: [], book: ["beast_moth", "beast_gone"] });
      expect([...html.matchAll(/data-book-page="([^"]+)"/g)].map((m) => m[1])).toEqual(["beast_moth"]);
    });
  });
});

// "Why did I lose?" on this game's own fights (packages/lookback, 2026-12-24): a fight lost by one planted blunder, bars
// kept in the hand while the cage bursts, is told as that turn and that card; and every kind of step the engine names on
// the page has its words.
describe("a lost fight looked back at", () => {
  const client = clientWith(DRESS);
  const on = lostOnPurpose(rules);

  /** Act 1's fights with ten health left, the first deck with a bar more, on one shuffle after another. */
  function* fights(): Generator<GameState> {
    const deck = [...STARTER, "steel_bars" as const].map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 }));
    for (const seed of [77, 78, 79, 80])
      for (const c of Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss")) yield encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 10 }, seed);
  }

  describe("a lost fight looked back at", () => {
    it("names the turn the bars stayed in the hand while the cage burst, counts both ways and shows them", async () => {
      const p = on.planted(fights(), "kept", (card) => /bars/i.test(card)), all = await on.told(p.fight), t = all.at(-1)!;
      expect(t.end).toBe("found");
      expect(t.lines.length).toBeLessThanOrEqual(4);
      expect(t.lines[0]).toContain(`Turn ${p.turn.n}. `);
      expect(t.lines.slice(0, 2).join(" ")).toContain(p.card);
      const { state, ways } = t.show!;
      expect(state).toEqual(startOf(turnsOf(rules, p.fight)!.find((x) => x.n === p.turn.n)!));
      expect(ways).toHaveLength(2);
    });
  });

  // Every kind of step the engine gives a name on the page that the shared words cannot turn into what was done.
  describe("the words for a step", () => {
    it.each([
      ["End turn: shut the door on two", "shut the door on two"],
      ["End turn: hold the door (take 28)", "held the door for 28 health"],
      ["End turn: hold the door", "held the door"],
      ["End turn: the cage bursts (3 get out)", "let the cage burst"],
      ["End turn: the bars give (it hits for 15)", "let the bars give"],
      ["End turn: the bars hold (3 break)", "ended the turn"],
      ["Put in the box Louder!+", "put Louder!+ in the box"],
      ["Put on top Louder!", "put Louder! on top of the draw pile"],
      ["Scry: keep Double Take, Creepy Mask; discard Duck", "kept Double Take, Creepy Mask on top of the draw pile, in this order"],
      ["Scry: discard Duck", "discarded Duck"],
    ])("%s", (name, did) => expect(toldOf(name)!.did).toBe(did));
  });

  it("a run lost before an update can still be asked about after it", () => {
    const fight = lostBeforeAnUpdate(client, (keys) => keys.find((k) => /^endTurn/.test(k)));
    expect(fight).toMatchObject({ lost: true, whole: true });
  });
});

// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two
// seconds and halts at the first cage, and SHOOT IT AGAIN goes on from there." (Asked for in these words, 2026-12-23;
// rewind.tsx, run-tape.ts.)
describe("the rewind", () => {
  const DESK = boxOf(1728, 934), PHONE = boxOf(844, 390, "phone");
  function boxOf(w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox {
    const b = boxFor({ w, h }, form, true);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box;
  }
  const frames = script(null).frames;
  /** A frame's run, with one cell in his block. */
  function saved(id: string): GameState {
    const state = structuredClone(frames.find((x) => x.id === id)!.save) as GameState;
    const mech = { ...state.run.mech, [CAGE]: { ...(state.run.mech?.[CAGE] as object), cells: [{ heads: 1, kinds: ["beast_moth"], classes: [], row: 1, hundred: false }] } } as NonNullable<typeof state.run.mech>;
    return { ...state, run: { ...state.run, mech } };
  }

  /** A fight's state played on, with one health left, until something fells him. */
  function fell(state: GameState, settings: { readonly speed: Speed; readonly motion?: MotionSetting } = { speed: "normal", motion: "full" }): Store<Shape> {
    state.run.hp = 1;
    const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings(settings);
    store.loadFixture(state as Shape["state"]);
    store.settleNow();
    for (let i = 0; i < 20 && store.obs()!.screen.view === "encounter"; i++) {
      const legal = store.obs()!.legal, end = legal.find((l) => l.key === "endTurn:press") ?? legal[0]!;
      expect(store.send({ kind: "act", key: end.key as never })).toBeNull();
      store.settleNow();
    }
    expect(store.obs()!.screen).toMatchObject({ view: "over", result: "lost" });
    return store;
  }
  const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
  const pageOf = (store: Store<Shape>, box = DESK): string =>
    renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  const controls = (markup: string): readonly string[] => [...markup.slice(markup.indexOf('data-region="scene"')).matchAll(/data-control="([^"]+)"/g)].map((x) => x[1]!);

  const stop = (row: number, kind: string, name?: string, been: "taken" | "passed" = "taken") => ({ id: `${row}${been}`, kind, row, col: 0, been, ...(name === undefined ? {} : { name }) });
  const plan = (act: number, ...stops: ReturnType<typeof stop>[]): KeptPlan => ({ act, map: { stops, paths: [], kinds: {}, at: null } });

  describe("how the tape runs", () => {
    it("takes two seconds for a whole run at Normal, less for a short one, and a third of that at Fast", () => {
      expect(tapeTimes(34, "normal").runs).toBe(2000);
      expect(tapeTimes(3, "normal").runs).toBeLessThan(1000);
      for (const n of [0, 3, 34]) expect(tapeTimes(n, "fast").runs).toBeCloseTo(tapeTimes(n, "normal").runs / 3);
    });
  });

  describe("a lost run's ending", () => {
    const LOST = "encounter-beast_a3_dogs";

    // Regression (2026-12-24): at the largest text the last lines of his report lay under the ways on, at every size of page.
    const picturesOf = (box: typeof DESK) => {
      const store = fell(saved(LOST), { speed: "instant" });
      return (text: TextSize) => {
        store.setSettings({ text });
        const page = pageOf(store, box);
        return { page, h: Number(/data-region="scene-picture" style="[^"]*height:([\d.]+)px/.exec(page)![1]) };
      };
    };

    // Regression (2026-12-23): a run opens in one of three rooms, and every tape halted in the one a player's first run opens
    // in. SHOOT IT AGAIN then goes on in the next of them.
    for (const [name, box] of [["desk", DESK], ["phone", PHONE]] as const)
      it(`halts in the very room that run opened in: ${name}`, () => {
        const { coldOpens } = game.content.acts[0], rooms = new Set<string>();
        for (const room of coldOpens) {
          const profile = { ...NEW_PROFILE, runsPlayed: 1, coldOpensSeen: coldOpens.filter((c) => c !== room) };
          const run = client.engine.newRun({ seed: 7, difficulty: "regular", variant: null }, profile);
          expect(run.screen).toMatchObject({ screen: "encounter", enc: { caseId: room } });
          const store = fell(structuredClone(run) as GameState, { speed: "instant" });
          const { quiet, ...halted } = stageScene(modelOf(store), box, "ending")!;
          expect(quiet).toEqual({ alive: [HERO] });
          store.loadFixture(run);
          const opens = stageScene(modelOf(store), box)!;
          // He is alone there: who runs in, who waits and who lies dead on the floor is another in every run. And he sits on that floor, till the next run has him up.
          expect(JSON.parse(JSON.stringify({ ...opens, figures: opens.figures.filter((f) => f.id === HERO), won: "sits" }))).toEqual(JSON.parse(JSON.stringify(halted)));
          rooms.add(halted.backdrop);
        }
        expect(rooms.size).toBe(coldOpens.length);
      });

    it("halts there in a later act too, by the plan of the first", () => {
      const m = modelOf(fell(saved(LOST), { speed: "instant" })), { coldOpens } = game.content.acts[0];
      const halts = (first: string) => stageScene({ ...m, plans: [plan(1, stop(0, "open", first))] }, DESK, "ending")!.backdrop;
      expect(coldOpens.map((c) => halts(game.content.cases[c]!.name))).toEqual(coldOpens.map((c) => look.backdrop(c)));
    });

    it("says every word it said and has every way on it had, on both its pages, at the desk and on a phone", () => {
      for (const box of [DESK, PHONE]) {
        const store = fell(saved(LOST));
        const page = pageOf(store, box);
        for (const l of endingLines(false)) expect(page).toContain(l.text);
        expect(controls(page)).toEqual(["ending-continue", "again"]);
        expect(store.send({ kind: "local", msg: { t: "scene" } })).toBeNull();
        const next = controls(pageOf(store, box));
        expect(next.at(-1)).toBe("again");
        expect(next).toContain("to-title");
      }
    });

    // As asked, 2026-12-23: a press on the place where SHOOT IT AGAIN is about to stand counts from the blow that felled him on, and never before it.
    it("offers SHOOT IT AGAIN from the blow that felled him on", () => {
      const store = fell(saved(LOST)), m = modelOf(store), ahead = client.views.ahead!, health = (hp: number) => ({ ...m, view: { ...m.view!, hp } });
      expect(ahead(health(1))).toBeNull();
      expect(ahead(health(0))).toBe("again");
      expect(ahead(m)).toBe("again");
      for (const box of [DESK, PHONE]) expect(controls(pageOf(store, box))).toContain("again");
      expect(ahead({ ...health(0), lost: null }), "a run that goes on").toBeNull();
    });

    it("leaves a won run's ending alone", () => {
      const m = modelOf(fell(saved(LOST)));
      const won = { ...m, lost: null, obs: { ...m.obs!, screen: { ...m.obs!.screen, result: "won" } } as BeastObs, shown: { ...m.shown!, screen: { ...m.shown!.screen, result: "won" } } as BeastObs };
      expect(route(won)).toEqual({ view: "ending" });
      expect(stageScene(won, DESK, "ending")).toBeNull();
    });
  });
});

// How the Grey Man comes in (client/lamps.tsx): the dark, three steps nearer that nobody sees, his name, then the fight.
describe("what stays all along", () => {
  /** Act 1 as a run starts it, on the first seed from 11 on that has him behind its last door: the act has other bosses too. */
  function hisAct() {
    for (let n = 11; n < 60; n++) {
      const state = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
      delete state.run.map;
      const g = gameOf(state), map = ensureMap({ game: g, state, log: createLog(false) });
      if (lastCaseOf(g, client.engine.observe(state as BeastState) as BeastObs)?.id === "beast_boss") return { state, g, map };
    }
    throw new Error("no seed from 11 to 59 ends Act 1 on the Grey Man");
  }

  /** Act 1 walked to its last door. */
  function beforeHim(): GameState {
    const { state, g, map } = hisAct(), { run } = state;
    const at = (id: StopId) => map.stops.find((s) => s.id === id);
    const way = [map.stops.reduce((a, b) => (b.row < a.row ? b : a))];
    for (let next = at(way[0]!.to[0]!); next !== undefined; next = next.to.map(at).find((s) => s !== undefined)) way.push(next);
    for (const s of way.slice(0, -1)) {
      map.at = s.id;
      map.taken.push(s.id);
      if (g.content.map!.kinds[s.kind]?.dealt !== undefined && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, run, map, s)! };
      for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
    }
    run.day = way.at(-1)!.row + 1;
    state.screen = { screen: "board" };
    return state;
  }

  const e = client.engine;
  const from = beforeHim() as BeastState;
  const stepped = e.step(from, e.legal(e.observe(from)).find((l) => (l.key as string).startsWith("travel:"))!.key);
  if (!stepped.ok) throw new Error(stepped.reason);
  const [before, obs] = [e.observe(from), e.observe(stepped.state)];

  const { out, first, second, third, blink, ends } = ALL_ALONG;

  describe("the Grey Man was there all along", () => {
    // Regression (seen on film, 2026-12-24): "-6 HEALTH" stood under END TURN and the cage's plate shone in the black room, a
    // second and a half before he was seen.
    it.each([["desk", 1728, 934], ["phone", 712, 300]] as const)("shows no number of the fight in the dark: %s", (form, w, h) => {
      const clock = new ManualClock(), { box } = boxFor({ w, h }, form, true) as { box: DesignBox };
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "normal" });
      store.loadFixture(structuredClone(from) as Shape["state"]);
      store.settleNow();
      expect(store.send({ kind: "act", key: store.obs()!.legal.find((l) => l.key.startsWith("travel:"))!.key as never })).toBeNull();
      const numbers = (): readonly boolean[] => {
        const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
        return [page.includes('data-region="cage"'), /HEALTH</.test(page)];
      };
      let dark = 0;
      for (let t = 0; t < 400 && store.getSnapshot().model.shown !== null; t++) {
        if (comesInDark(store.getSnapshot().model)) {
          dark++;
          expect(numbers()).toEqual([false, false]);
        }
        clock.advance(50);
      }
      expect(dark).toBeGreaterThan(10);
      store.settleNow();
      expect(numbers()).toEqual([true, true]);
    });
  });
});
