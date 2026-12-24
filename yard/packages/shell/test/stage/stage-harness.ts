// Runs the stage's driver against a real replayer in Node, as the page does but without Pixi: the driver subscribes to
// the replayer (as the stage does), the replayer asks the director how far a blow must travel (`setReach`) and how long
// a going runs (`setGoing`) and whether every figure stands in its place (`setPlaced`), and the scene is placed again
// after every clock step, as React renders between frames. Tests read the director's rigs at any time.

import type { CueTable, Delivered, FigureId, Log, MotionSetting, Replayer, Speed } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { DirectorEnv } from "../../src/stage/director.ts";
import { StageDriver } from "../../src/stage/driver.ts";
import type { Sample } from "../../src/stage/rig.ts";
import { sample } from "../../src/stage/rig.ts";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { Cast, FxEvent, FxShape, FxView } from "./fixture.ts";
import { fixtureCues, fixtureEngine, fold, sceneOf, tableEnv, view } from "./fixture.ts";

export type Mounted = {
  readonly clock: ManualClock;
  readonly replayer: Replayer<FxShape>;
  readonly driver: StageDriver;
  /** Every cue the stage was handed, with its stage start. */
  readonly cues: { readonly d: Delivered<FxEvent>; readonly t: number }[];
  /** Plays a step's log as a replay the player did not start. */
  play(log: Log<FxEvent>): void;
  /** Advances the clock in frames, placing the scene after each. */
  run(ms: number, frame?: number): void;
  /** Runs frames until the replay ends. */
  settle(maxMs?: number): void;
  /** A figure's look at stage time `t` (the idles left out). */
  look(who: FigureId, t: number): Sample | null;
  now(): number;
  setMotion(m: MotionSetting): void;
};

/**
 * `prune`: forget what has ended after every frame, as the page's draw loop does; leave it off to read past times.
 * `gone`: figures of the cast not on the stage yet (they arrive later).
 */
export function mount(cast: readonly Cast[], opts: { readonly speed?: Speed; readonly motion?: MotionSetting; readonly prune?: boolean; readonly width?: number; readonly reach?: boolean; readonly gone?: readonly FigureId[]; readonly env?: Partial<DirectorEnv>; readonly hero?: Cast; readonly closeUp?: boolean; readonly stays?: readonly FigureId[]; readonly cues?: CueTable<FxShape> } = {}): Mounted {
  const clock = new ManualClock();
  let motion: MotionSetting = opts.motion ?? "full";
  let v: FxView = { ...view(cast), gone: opts.gone ?? [] };
  const replayer = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: opts.cues ?? fixtureCues, obs: () => v, motion: () => motion, strict: true });
  replayer.reset(v);
  replayer.setSpeed(opts.speed ?? "normal");
  const driver = new StageDriver(clock, replayer, { ...tableEnv(), ...opts.env });
  driver.director.level = motion === "lively" ? "lively" : "light";
  if (opts.reach !== false) replayer.setReach((who, at) => driver.director.reachMs(who, at));
  replayer.setGoing((who, how, kill) => driver.director.goingMs(who, how, kill));
  replayer.setPlaced(() => driver.director.placed(driver.time.now()));
  const cues: { d: Delivered<FxEvent>; t: number }[] = [];
  replayer.subscribe((d) => {
    driver.onCue(d);
    if (!d.snap) cues.push({ d, t: driver.time.of(d).t });
  });
  const reduced = () => motion === "reduced";
  const sync = (): void => {
    driver.place(sceneOf(cast, replayer.view(), { ...(opts.width === undefined ? {} : { width: opts.width }), ...(opts.hero === undefined ? {} : { heroAs: opts.hero }), ...(opts.closeUp === true ? { closeUp: true } : {}), ...(opts.stays === undefined ? {} : { stays: opts.stays }) }), reduced(), replayer.busy());
    if (opts.prune === true) driver.director.prune(driver.time.now());
  };
  sync();
  const m: Mounted = {
    clock,
    replayer,
    driver,
    cues,
    play(log) {
      const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
      v = flat(log).reduce(fold, replayer.view());
      replayer.play({ shown: log, expected: v, kind: "other", panels: [] });
      sync();
    },
    run(ms, frame = 16) {
      for (let t = 0; t < ms; t += frame) {
        clock.advance(Math.min(frame, ms - t));
        sync();
      }
    },
    settle(maxMs = 20000) {
      for (let t = 0; t < maxMs && replayer.busy(); t += 16) m.run(16);
      m.run(16);
    },
    look(who, t) {
      const r = driver.director.rigs.get(who);
      return r === undefined ? null : sample(r, t, { now: 0, reduced: reduced(), scale: 0, idles: false, level: motion === "lively" ? "lively" : reduced() ? "off" : "light" });
    },
    now: () => driver.time.now(),
    setMotion(s) {
      motion = s;
      driver.director.level = s === "lively" ? "lively" : "light";
    },
  };
  return m;
}
