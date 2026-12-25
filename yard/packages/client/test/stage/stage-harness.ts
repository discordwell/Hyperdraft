// Runs the stage's driver against the real store and timeline in Node, as the
// page does but without Pixi: the driver subscribes after the store (as the
// stage canvas does), and the scene is re-placed after every clock step, as
// React renders between frames. Tests read the director's rigs at any time.

import type { Delivered } from "../../src/shared/timeline/cue.ts";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { augieOf, rowOf, splitRow } from "../../src/encounter/model.ts";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { figureCounts } from "../../src/shared/layout/figures.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import type { ManualClock } from "../../src/shared/timeline/clock.ts";
import type { Who } from "../../src/stage/director.ts";
import { beat } from "../../src/stage/director.ts";
import { StageDriver } from "../../src/stage/driver.ts";
import type { Sample } from "../../src/stage/rig.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { roomIntentOf, sceneOf } from "../../src/stage/scene.ts";
import { stageEnv } from "../../src/stage/StageCanvas.tsx";
import { stageReach } from "../../src/stage/reach.ts";
import { testStore } from "../shared/store-runs.ts";
import type { GameState } from "@yard/core";
import { parseSpendPayload } from "@yard/core";

export const S1 = { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" } as const;

/** The scene the encounter screen would hand the stage now, at 1440 by 900. */
export function sceneNow(store: Store, reduced = false): StageScene | null {
  const snap = store.getSnapshot();
  const presented = snap.view?.encounter ?? snap.stillEncounter ?? null;
  if (snap.screen !== "encounter" || presented === null || snap.encounter === null || snap.obs === null) return null;
  const fit = frameFor({ w: 1440, h: 900 });
  if (!fit.ok) return null;
  const encounter = snap.encounter;
  const kindOf = (uid: number): string | null => encounter.enemies.find((e) => e.uid === uid)?.enemy ?? snap.knownEnemies.get(uid)?.enemy ?? null;
  const augie = augieOf(encounter, presented);
  const drawnAs = (uid: number): string | null => snap.knownEnemies.get(uid)?.figure ?? kindOf(uid);
  const row = rowOf(presented);
  const { layout, lying } = splitRow(encounterLayout(fit.frame, { ...figureCounts(store.game.content, snap.encounter.case.id, row.map((e) => drawnAs(e.uid))), hand: 5, spendSlots: 2, augie: augie.at, pose: augie.pose, floor: Math.max(0, ...row.map((e) => snap.knownEnemies.get(e.uid)?.floor ?? 0)) }), row);
  return sceneOf({ layout, presented, lying, enc: encounter, act: snap.obs.run.act, content: store.game.content, reducedMotion: reduced, kindOf, drawnAs, known: snap.knownEnemies, pose: augie.pose, faces: augie.faces, step: augie.step, stage: snap.stage, roomIntent: roomIntentOf(snap, encounter), intents: snap.intents });
}

export type Mounted = {
  readonly store: Store;
  readonly clock: ManualClock;
  /** The stage while the encounter screen is up, or null. */
  driver(): StageDriver | null;
  /** Every cue the stage was handed, with its stage start. */
  readonly cues: { readonly d: Delivered; readonly t: number }[];
  /** Advances the clock in frames, re-placing the scene after each. */
  run(ms: number, frame?: number): void;
  /** Runs frames until the replay ends. */
  settle(maxMs?: number): void;
  /** A figure's look at stage time `t` (breathing and sway left out). */
  look(who: Who, t: number): Sample | null;
  now(): number;
};

/**
 * Every frame he goes on with his work, as in the page's draw loop. `prune`: forget what has ended after it, as that does.
 * Leave it off to read the rigs at past times. `painted`: which of art top-up 4's paintings a figure (by its id) has
 * loaded, as app.ts reads them off its views; none without it.
 */
export function mount(opts: { readonly speed?: "normal" | "fast"; readonly reduced?: boolean; readonly prune?: boolean; readonly painted?: (id: string, pose: string) => boolean; /** What the browser keeps. */ readonly storage?: KeyValueStore } = {}): Mounted {
  const { store, clock } = testStore(noir, opts.storage ?? null);
  store.setSettings({ speed: opts.speed ?? "normal" });
  let driver: StageDriver | null = null;
  let unsubscribe = () => {};
  const cues: { d: Delivered; t: number }[] = [];
  const reduced = opts.reduced === true;
  const sync = (): void => {
    const scene = sceneNow(store, reduced);
    if (scene === null) {
      if (driver !== null) {
        unsubscribe();
        stageReach(store).set(null);
        driver = null;
      }
      return;
    }
    if (driver === null) {
      const painted = opts.painted;
      const d: StageDriver = new StageDriver(clock, store.timeline, {
        ...stageEnv(store),
        hasArt: () => false,
        ...(painted === undefined ? {} : { painted: (who: Who, pose: string) => painted(d.director.rigs.get(who)?.id ?? "", pose) }),
      });
      driver = d;
      // As the stage canvas does: the store times each enemy's act by its step out of the row, and a play by Augie's dash.
      stageReach(store).set({ step: (uid, on) => d.director.stepOut(uid, on), dash: (uid, after) => d.director.dash(uid, after), hand: () => null, chest: () => null, wall: () => null, hip: () => null, face: () => null, struck: () => null, walks: () => null, strolls: () => 0, leaves: () => [], foot: () => null, enters: () => undefined });
      const stops = [
        store.timeline.subscribe((cue) => {
          d.onCue(cue);
          if (!cue.snap) cues.push({ d: cue, t: d.time.of(cue).t });
        }),
        store.timeline.onDrop(() => d.director.anew()),
        store.timeline.onBack(() => d.director.stepsBack()),
      ];
      unsubscribe = () => stops.forEach((stop) => stop());
    }
    driver.place(scene);
    driver.director.work(driver.time.now());
    if (opts.prune === true) driver.director.prune(driver.time.now());
  };
  const m: Mounted = {
    store,
    clock,
    driver: () => driver,
    cues,
    run(ms, frame = 16) {
      for (let t = 0; t < ms; t += frame) {
        clock.advance(Math.min(frame, ms - t));
        sync();
      }
    },
    settle(maxMs = 20000) {
      for (let t = 0; t < maxMs && store.getSnapshot().busy; t += 16) m.run(16);
      m.run(16);
    },
    look(who, t) {
      const r = driver?.director.rigs.get(who);
      // Scale 0: a bystander's sway is its idle, drawn on the client's clock, not a move (rig.ts).
      return r === undefined ? null : sample(r, t, { now: 0, reduced, drunk: 0, scale: 0 });
    },
    now() {
      return driver?.time.now() ?? 0;
    },
  };
  sync();
  return m;
}

/** A fight as `state` has it, on the page with every painting there is and every motion but where he wants none, and still. */
export function onStage(state: GameState, opts: Parameters<typeof mount>[0] = {}): Mounted {
  const m = mount({ prune: true, painted: () => true, ...opts });
  if (opts.reduced !== true) m.store.setSettings({ motion: "full" });
  m.store.load(saveSession(noir, state));
  m.run(600);
  return m;
}

/** The S1 fixture on screen and idle, past the 300 ms in which commit buttons wait. */
export function firstEncounter(opts: { readonly speed?: "normal" | "fast"; readonly reduced?: boolean } = {}): Mounted {
  const m = mount(opts);
  m.store.newRun("regular", S1);
  m.settle();
  m.run(400);
  return m;
}

/** Ends turns with nothing spent, each played out, until somebody is about to swing: nobody does on the first (content `Tuning.firstInWait`). */
export function upToASwing(m: Mounted): void {
  for (let i = 0; i < 5; i++) {
    const enemies = m.store.getSnapshot().encounter?.enemies ?? [];
    if (enemies.some((e) => e.justIn !== true && e.intent?.parts.some((p) => p.part === "hit") === true)) return;
    endTurnEmpty(m);
    m.settle();
    // Whoever came in stands in his place, and the row has made room for him.
    m.run(beat.walkMax + 400);
  }
  throw new Error("nobody swings in five turns");
}

export function endTurnEmpty(m: Mounted): void {
  const end = legalOf(m.store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0);
  if (end === undefined) throw new Error("no empty end of turn");
  const r = m.store.press(end.key);
  if (r !== null) throw new Error(`end turn refused: ${r}`);
}
