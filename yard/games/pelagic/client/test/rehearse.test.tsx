// The turn as the water plays it over while it is only planned (board/rehearse.ts), and as it plays for good
// (board/scene.ts): what moves is what the engine says will happen, in its order (the owner, 2026-12-21: "I want to make
// the mechanic something that a human will infer, without text, simply from how the visual elements work"). The states are
// the sim's own fights. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/rehearse.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import type { Measure } from "../board/measure.ts";
import { measureOf } from "../board/measure.ts";
import { homeward, metIn, runOf, scoreOf, swellsOf } from "../board/rehearse.ts";
import { Scene } from "../board/scene.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { layoutFor } from "../table.tsx";

const begin = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

function playOf(seed: number, bot: BotKind, cap: number): PgState[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: PgState[] = [];
  let s = begin(seed);
  while (out.length < cap) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      out.push(s);
      const r = engine.step(s, key);
      if (!r.ok) return out;
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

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
/** The same turn with every fish that may sent to attack: whom a kin holds is planned now, not carried from the turn before (engine.tsx `safely`). */
function sent(s: PgState): PgState {
  let q = s;
  for (const id of Object.keys(engine.observe(s).turn!.choices).map(Number)) {
    const c = engine.observe(q).turn?.choices[id]?.find((x) => x.order.kind === "s" && x.key !== null);
    const r = c === undefined ? null : engine.step(q, c.key!);
    if (r !== null && r.ok) q = r.state;
  }
  return q;
}

type Turn = { readonly b: Board; readonly u: Measure };
const turnsOf = (states: readonly PgState[]): Turn[] =>
  states
    .filter((s) => !s.spending && engine.observe(s).turn !== null)
    .flatMap((s, i) => (i % 4 === 0 ? [s, sent(s)] : [s]))
    .flatMap((s) => {
      const m = modelOf(s);
      const b = boardOf(m);
      // While her stones wait for their colours nothing is promised, and nothing is played over.
      return b === null || b.outcome === null ? [] : [{ b, u: measureOf(layoutFor(m, DESK)!.stage, false) }];
    });
/** The turns of a run at random and of the greedy player's, one run after another until what the tests are of has been met often enough: which runs meet a kin that dies as it holds one moves with every card and hunt of the pack. */
const boards: readonly Turn[] = (() => {
  const out = turnsOf(playOf(5, "random", 260));
  const met = (what: (b: Board) => boolean): number => out.filter(({ b }) => what(b)).length;
  const enough = (): boolean => met((b) => b.kin.some((k) => k.holds !== null && k.dies === "end")) > 5 && met((b) => b.verdict !== "wins" && b.kin.some((k) => k.holds !== null && b.lanes.some((l) => l.foe === k.uid && l.comes))) > 2 && met((b) => b.fish.filter((f) => f.order.kind === "e" && f.ate > 0).length > 1) > 5;
  for (let seed = 1; seed <= 16 && (seed <= 3 || !enough()); seed++) out.push(...turnsOf(playOf(seed, "greedy", 420)));
  return out;
})();

describe("the rehearsal of a planned turn", () => {
  it("runs each strike that will come, once and in the order the hunt acts, and none that will not", () => {
    let many = 0;
    let gone = 0;
    for (const { b } of boards) {
      const s = scoreOf(b);
      // A fight won in the hunt's own turn (a Spiny Shell sinks the hunter on her guard) sees the strikes that came before.
      const comes = b.lanes.filter((l) => l.comes && !l.hidden);
      expect(new Set(s.strikes.map((x) => x.ref))).toEqual(new Set(comes.map((l) => l.ref)));
      // Where the stones wait there is no telling yet.
      if (b.outcome === null) continue;
      const order = b.outcome.after.hunt.map((h) => h.ref).filter((ref) => s.strikes.some((x) => x.ref === ref));
      expect([...s.strikes].sort((x, y) => x.at - y.at).map((x) => x.ref)).toEqual([...order, ...s.strikes.map((x) => x.ref).filter((f) => !order.includes(f))]);
      for (const l of comes) {
        const met = metIn(s, 0, s.total, () => 1).filter((q) => q.kind === "strike" && q.ref === l.ref);
        expect(met.length).toBe(1);
      }
      for (const l of b.lanes) if (!comes.includes(l)) {
        gone++;
        for (let t = 0; t < s.total; t += 0.1) expect(swellsOf(s, l.ref, t)).toEqual([]);
      }
      if (comes.length > 1) many++;
    }
    expect(many).toBeGreaterThan(8);
    expect(gone).toBeGreaterThan(8);
  });

  it("lets every strike of hers run first, and a kin that holds one go home before its own", () => {
    let home = 0;
    for (const { b } of boards) {
      const s = scoreOf(b);
      const first = Math.min(...s.strikes.map((x) => x.at), Infinity);
      // A fight won by one strike is over before the rest of hers.
      for (const f of b.fish) if (f.strike !== null && b.verdict !== "wins") {
        const seen = Array.from({ length: 80 }, (_, i) => (i / 80) * s.total).filter((t) => runOf(s, f.id, t).length > 0);
        expect(seen.length).toBeGreaterThan(0);
        expect(Math.max(...seen)).toBeLessThan(first);
      }
      for (const x of s.strikes) {
        const holds = b.kin.some((k) => k.uid === x.foe && k.holds !== null);
        expect(homeward(s, x.foe, x.at)).toBe(holds ? 1 : null);
        if (holds) home++;
      }
    }
    expect(home).toBeGreaterThan(0);
  });

  it("throws whoever the turn kills harder than whoever lives through it, and moves no one while the turn plays or motion is off", () => {
    let dead = 0;
    let lives = 0;
    // Not where the hunter falls: its kin go with it, whatever they held.
    for (const { b, u } of boards.filter(({ b }) => b.hunter?.dies !== true && b.fish.some((f) => f.order.kind === "s" || f.order.kind === "g"))) {
      // A fry that joins as the turn ends and strikes at once (a practised Lantern Shark's) is met by a kin and is not in the water yet.
      const held = b.kin.filter((k) => b.fish.some((f) => f.id === k.holds?.fish));
      if (held.length === 0) continue;
      const scene = new Scene(b, u, new Map());
      scene.settle();
      // How far back each of them is thrown over one whole rehearsal.
      const most = new Map<string, number>();
      for (let t = 0; t < 9; t += 0.016) {
        scene.step(0.016);
        if (scene.clock > 1) for (const k of held) most.set(k.fig, Math.max(most.get(k.fig) ?? 0, scene.actor(k.fig)!.v["x"] ?? 0));
      }
      for (const k of held) {
        if (k.dies !== null) expect(most.get(k.fig)!, `${k.name} dies`).toBeGreaterThan(200), dead++;
        else expect(most.get(k.fig)!, `${k.name} lives`).toBeLessThan(200), lives++;
      }
      const calm = new Scene(b, u, new Map());
      calm.calm = true;
      calm.settle();
      const was = [...calm.actors.values()].map((a) => [a.x, a.y]);
      for (let t = 0; t < 4; t += 0.05) calm.step(0.05);
      expect([...calm.actors.values()].map((a) => [a.x, a.y])).toEqual(was);
    }
    expect(dead).toBeGreaterThan(0);
    expect(lives).toBeGreaterThan(0);
  });
});

describe("the turn as it plays", () => {
  it("sinks whoever dies from where it was struck, for good, and lets no food fall out of the mouth that has it", () => {
    // Regression (the films of 2026-12-22): the dead swam back to their places before they sank, and what a fish ate
    // dropped from its mouth as it bit.
    let died = 0;
    let ate = 0;
    for (const { b, u } of boards) {
      const pair = b.kin.find((k) => k.holds !== null && k.dies === "end");
      const eater = b.fish.find((f) => f.order.kind === "e" && f.ate > 0);
      if (pair === undefined && eater === undefined) continue;
      const scene = new Scene(b, u, new Map());
      scene.settle();
      scene.set({ ...b, playing: true, planning: false });
      const run = (secs: number, each: () => void = () => {}): void => {
        for (let t = 0; t < secs; t += 0.016) {
          scene.step(0.016);
          each();
        }
      };
      if (eater !== undefined) {
        // Each mouth's food, before anyone bites: it is that mouth's till it is eaten, however many eat before it.
        const eaters = b.fish.filter((f) => f.order.kind === "e" && f.ate > 0);
        const meals = eaters.map((f) => ({ f, a: scene.actor(f.fig)!, meal: scene.pearls.filter((p) => p.of === f.fig) }));
        // What drops only as the turn plays (a Wreckfish that grows up as it eats) is not on the floor yet.
        const lies = scene.pearls.length;
        expect(meals.reduce((n, q) => n + q.meal.length, 0)).toBe(Math.min(lies, meals.reduce((n, q) => n + q.f.ate, 0)));
        for (const { f, meal } of meals) {
          scene.play({ beat: "own", move: "eat", who: f.fig, n: f.ate, ms: 210 }, 0.21);
          // A mouthful every 0.09 s: a meal of four ends as the next beat has begun.
          run(Math.max(0.21, 0.09 * meal.length), () => {
            for (const q of meals) for (const p of q.meal) if (!p.gone) {
              expect(p.of, `${q.f.name}'s food stays its own`).toBe(q.f.fig);
              expect(Math.hypot(p.x - q.a.x, p.y - q.a.y), "at its mouth").toBeLessThan(q.a.w * 0.75);
            }
          });
          expect(meal.filter((p) => !p.gone)).toEqual([]);
        }
        if (eaters.length > 1) ate++;
      }
      if (pair !== undefined) {
        const fish = FIG.follower(pair.holds!.fish);
        scene.play({ beat: "own", move: "lunge", who: fish, to: pair.fig, ms: 380 }, 0.38);
        run(0.38);
        scene.play({ beat: "own", move: "land", who: fish, to: pair.fig, n: 1, ms: 340 }, 0.34);
        const a = scene.actor(pair.fig)!;
        const at = { x: a.x, y: a.y };
        run(0.6, () => expect(Math.hypot(a.x - at.x, a.y - at.y), `${pair.name} hangs where it was struck`).toBeLessThan(130));
        scene.play({ beat: "own", move: "die", who: pair.fig, ms: 90 }, 0.09);
        run(0.7);
        expect(a.gone).toBe(true);
        expect(a.y).toBeGreaterThan(at.y + 60);
        died++;
      }
    }
    // Maren goes down and stays down (2026-12-22: she floated up again before the page turned). When her end is over the
    // page goes on, though her own are at her side and not in their places (2026-12-23: it waited 2.5 s for them).
    const { b, u } = boards.find((x) => x.b.fish.length > 0)!;
    const scene = new Scene(b, u, new Map());
    scene.settle();
    scene.set({ ...b, playing: true, planning: false });
    scene.play({ beat: "own", move: "lost", who: FIG.hero, ms: 2800 }, 2.8);
    const her = scene.actor(FIG.hero)!;
    let low = her.y;
    for (let t = 0; t < 2.6; t += 0.016) {
      scene.step(0.016);
      expect(her.y).toBeGreaterThan(low - 20);
      low = Math.max(low, her.y);
    }
    expect(low).toBeGreaterThan(u.maren.y + 80);
    expect(scene.placed()).toBe(true);
    expect(died).toBeGreaterThan(0);
    expect(ate, "turns with two that eat").toBeGreaterThan(0);
  });
});
