// The water as a step is told in it (board/scene.ts over beats.tsx's beats, on the shell's own clock): a chain, however
// long, ends on the true board; whoever goes stands until it is told, and whoever comes waits until it is. The steps are
// the sim's own fights, and a fight of the whole deck of each starter's late cards. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/motion.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { cues } from "../beats.tsx";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import type { Pt, Way } from "../board/measure.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import type { Spots } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { FIG, mechOf } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";

const DESK: DesignBox = (() => {
  const b = boxFor({ w: 1728, h: 934 }, "desk");
  if (!b.ok) throw new Error("no desk");
  return b.box;
})();
function modelOf(s: PgState): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store.getSnapshot().model;
}

type Told = { readonly key: ActionKey; readonly before: PgState; readonly after: PgState };
/** The steps of a run's fights that tell something: a card, an ink, an Act, END TURN. */
function steps(seed: number, bot: BotKind, cap: number): Told[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: Told[] = [];
  let s: PgState = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let n = 0; n < cap;) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      const r = engine.step(s, key);
      if (!r.ok) return out;
      if (/^(play|endTurn|mech)/.test(key) && engine.observe(s).screen.view === "encounter" && engine.observe(r.state).screen.view === "encounter") out.push({ key, before: s, after: r.state });
      s = r.state;
      n++;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}
/** A Nip that sinks a kin: the sampled fights need not have one. */
function nipped(): Told {
  const water = new Water({ hunt: "a1-shark", hand: ["nip"], floor: ["fry"], kin: ["kin-squid-1"] });
  water.s.mana = { glow: 1, drift: 1, heat: 1, any: 0 };
  const before: PgState = { inner: water.state, draft: NO_DRAFT, spending: false };
  const key = `play:1:e${mechOf(engine.observe(before))!.fall.kin[0]!.uid}` as unknown as ActionKey;
  const r = engine.step(before, key);
  if (!r.ok) throw new Error(r.reason);
  return { key, before, after: r.state };
}
const told = [...steps(3, "greedy", 260), ...steps(5, "random", 200)];

/** Plays a step in the water as the stage does, a frame at a time; `each` sees every frame. Then what stands there is held to the board. */
function tell(t: Told, speed: number, each: (s: Scene, b: Board) => void = () => {}): { readonly s: Scene; readonly b: Board } | null {
  const m = modelOf(t.before);
  const was = boardOf(m);
  const now = boardOf(modelOf(t.after));
  if (was === null || now === null) return null;
  const r = engine.step(t.before, t.key);
  if (!r.ok) throw new Error(t.key);
  const [before, after] = [engine.observe(t.before), engine.observe(t.after)];
  const { cues: laid, total } = layoutReplay<Shape>(engine.present(t.before), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "lively", reach: () => 0 } }, "normal");
  const s = new Scene(was, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  s.settle();
  let on = true;
  s.telling = () => on;
  const ends = t.key.startsWith("endTurn");
  s.set(ends ? { ...was, playing: true, planning: false } : now);
  let next = 0;
  for (let at = 0; at <= total; at += 16 * speed) {
    for (; next < laid.length && laid[next]!.at <= at; next++) for (const b of laid[next]!.beats) s.play(b, laid[next]!.dur / speed / 1000);
    s.step(0.016);
    each(s, now);
  }
  on = false;
  if (ends) s.set(now);
  for (let i = 0; i < 90; i++) s.step(0.016);
  return { s, b: now };
}

const figures = (b: Board): string[] => ["hero", ...(b.hunter === null ? [] : [b.hunter.fig]), ...b.fish.flatMap((f) => [f.fig, ...f.riders.map((g) => g.fig)]), ...b.kin.map((k) => k.fig)].sort();

describe("a step told in the water", () => {
  it("ends on the true board, at its own pace and hurried, whoever came or went by the way", () => {
    let came = 0;
    let went = 0;
    for (const t of told) for (const speed of [1, 4]) {
      const seen = new Set<string>();
      const end = tell(t, speed, (s) => s.actors.forEach((a) => !a.out && !a.gone && seen.add(a.id)));
      if (end === null) continue;
      const { s, b } = end;
      const stand = [...s.actors.values()].filter((a) => !a.gone && a.fade > 0.5 && !a.out).map((a) => a.id).sort();
      expect(stand, `${t.key} at ${speed}`).toEqual(figures(b));
      expect(s.pearls.filter((p) => !p.gone).length, `${t.key} at ${speed}: the food on the seabed`).toBe(b.food.now);
      const was = figures(boardOf(modelOf(t.before))!);
      came += figures(b).filter((x) => !was.includes(x)).length;
      went += was.filter((x) => !figures(b).includes(x)).length;
      for (const x of figures(b)) expect(seen.has(x), `${t.key}: ${x} is seen`).toBe(true);
    }
    expect(came).toBeGreaterThan(20);
    expect(went).toBeGreaterThan(20);
  });

  it("has whoever a card sinks stand until it is told", () => {
    // Regression (2026-12-22): the board after a card is there at once, so a kin the card killed was gone before the card reached it.
    let sunk = 0;
    for (const t of [nipped(), ...told.filter((x) => x.key.startsWith("play"))]) {
      const was = boardOf(modelOf(t.before));
      const now = boardOf(modelOf(t.after));
      if (was === null || now === null) continue;
      const goes = was.kin.filter((k) => !now.kin.some((q) => q.uid === k.uid));
      if (goes.length === 0) continue;
      const first = new Map<string, boolean>();
      tell(t, 1, (s) => goes.forEach((k) => first.has(k.fig) || first.set(k.fig, s.actor(k.fig)?.gone === false)));
      for (const k of goes) expect(first.get(k.fig), `${t.key}: ${k.name}`).toBe(true), sunk++;
    }
    expect(sunk).toBeGreaterThan(0);
  });
});

/** Whether two ways cross. */
function cross(a: Way, b: Way): boolean {
  const side = (u: Pt, v: Pt, w: Pt): number => (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x);
  return a.pts.some((q, i) => i > 0 && b.pts.some((z, j) => j > 0 && side(a.pts[i - 1]!, q, b.pts[j - 1]!) * side(a.pts[i - 1]!, q, z) < 0 && side(b.pts[j - 1]!, z, a.pts[i - 1]!) * side(b.pts[j - 1]!, z, q) < 0));
}

describe("two or three that attack", () => {
  it("have no held one's line cross a free one's current, wherever each was let go", () => {
    // Regression (2026-12-22): the kin that hold stand apart from each other, so one's line could run down through the current of the fish beside its catch.
    const turns = told.filter((x) => x.key.startsWith("endTurn"));
    const boards = turns.flatMap((t) => {
      const could = boardOf(modelOf({ ...t.before, draft: null }))!.fish.filter((f) => !f.fresh && !f.tapped).slice(0, 3);
      const m = modelOf({ ...t.before, draft: { orders: could.map((f) => ({ follower: f.id, kind: "s" as const })), spend: [] } });
      return could.length < 3 ? [] : [{ m, b: boardOf(m)! }];
    });
    const kin = boards.flatMap((x) => x.b.kin).find((k) => k.holds !== null)!;
    const { m, b } = boards[0]!;
    const out = b.fish.filter((f) => f.order.kind === "s");
    let pairs = 0;
    for (const held of [1, 2]) for (let i = 0; i < 24; i++) {
      const spots: Spots = new Map(out.map((f, j) => [f.id, { x: (0.13 + i * 0.618 + j * 0.37) % 1, y: (0.41 + i * 0.414 + j * 0.29) % 1, side: 1, at: j + 1 }]));
      const holding = out.slice(0, held).map((f, j) => ({ ...kin, uid: 90 + j, fig: FIG.foe(90 + j), holds: { ...kin.holds!, fish: f.id } }));
      const s = new Scene({ ...b, kin: holding, fish: b.fish.map((f) => (out.includes(f) ? { ...f, strike: { n: 5, at: "h" as const } } : f)) }, measureOf(layoutFor(m, DESK)!.stage, false), spots);
      s.settle();
      for (let k = 0; k < 90; k++) s.step(0.016);
      for (const [id, run] of s.runs) for (const stop of s.stops.values()) if (run.way !== null && stop.way !== null && stop.fish !== id) {
        pairs++;
        expect(cross(run.way, stop.way), `${held} held, places ${i}`).toBe(false);
      }
    }
    expect(pairs).toBeGreaterThan(20);
  });
});
