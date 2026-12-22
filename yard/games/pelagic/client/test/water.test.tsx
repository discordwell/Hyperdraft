// The water of a fight (board/): where a fish let go goes, who stands where, what covers what, and which turn's numbers are
// on the page. The owner, 2026-12-21: "all the kin should be below the hunter, unless they are defending it ... I simply see
// a single box, I place my guys in the box, and the defenders move to block them ... Move the attacker around in the attack
// zone and the interception line stays." The numbers themselves are held to the engine by after.test.tsx. The states are
// the sim's own fights, and crowds made from them. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/water.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape, Input } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { join } from "../../mechanics/fall/verbs/join.ts";
import { fallOf } from "../../mechanics/state.ts";
import { edit } from "../../test/helpers/fight.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { placeAt } from "../board/hold.ts";
import type { Measure, Pt } from "../board/measure.ts";
import { along, letter, measureOf } from "../board/measure.ts";
import { plateH, restPins } from "../board/pins.ts";
import { Scene } from "../board/scene.ts";
import { guardSpot, restOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Msg, OrderChoice, PgState, Shape } from "../shape.tsx";
import { DROP, FIG, KEY, mechOf } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { orderOf, sameOrder } from "../turn.tsx";

const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** The states of runs the sim's players play, and each END TURN with the state it leads to. */
function playOf(seed: number, bot: BotKind, cap: number): { readonly s: PgState; readonly key: string; readonly next: PgState }[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: { s: PgState; key: string; next: PgState }[] = [];
  let s = start(seed);
  while (out.length < cap) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      const r = engine.step(s, key);
      if (!r.ok) return out;
      out.push({ s, key, next: r.state });
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

const steps = [playOf(1, "greedy", 400), playOf(2, "greedy", 400), playOf(5, "random", 300)].flat();
const turns = steps.map((x) => x.s).filter((s) => !s.spending && engine.observe(s).turn !== null);

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};
const DESK = boxOf(1728, 934, "desk");

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
const modelOf = (s: PgState): Model => storeOf(s).getSnapshot().model;
const htmlOf = (m: Model, store: Store<Shape>, box = DESK): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));

/** The board as the page draws it at a box, with its measures. */
function at(m: Model, box = DESK): { readonly b: Board; readonly u: Measure } {
  return { b: boardOf(m)!, u: measureOf(layoutFor(m, box)!.stage, box.form === "phone") };
}

const FISH = ["grouper", "rockfish", "moray", "krill", "sea_cucumber", "goatfish"].map(idOf);

/** A state with its fish made six, all untapped, and its kin copied up to `kin` of them, each doing what the first does. */
function crowd(s: PgState, kin: number): PgState {
  const full = edit(game, s.inner, (es) => {
    const f = fallOf(es)!;
    for (let i = 0; f.followers.length < 6; i++) join(es, f, { key: FISH[i % FISH.length]!, power: 1 + (i % 3), toughness: 2 + (i % 2) }, { cause: { by: "rule", key: "test" } });
    for (const x of f.followers) Object.assign(x, { isNew: false, tapped: false });
  });
  const inner = structuredClone(full) as unknown as { screen: { enc: { enemies: { uid: number; enemy: string; origin: string }[] } } };
  const all = inner.screen.enc.enemies;
  const some = all.filter((e) => e.enemy.startsWith("kin"));
  let uid = Math.max(...all.map((e) => e.uid)) + 1;
  for (let i = 0; all.length < kin + 1; i++) all.push({ ...structuredClone(some[i % some.length]!), uid, origin: `crowd${uid++}` });
  return { ...s, inner: inner as unknown as PgState["inner"] };
}
const withKin = turns.filter((s) => mechOf(engine.observe(s))!.fall.kin.length > 0);
/** Turns of the sim's made full ones: six fish and six kin. */
const crowds = withKin.filter((_, i) => i % Math.ceil(withKin.length / 7) === 0).map((s) => crowd(s, 6));

/** Every fish given an order, by turns among those it may take. */
function spread(s: PgState, by: number): PgState {
  let q = s;
  for (const [i, f] of mechOf(engine.observe(s))!.fall.followers.entries()) {
    const ways = (engine.observe(q).turn!.choices[f.id] ?? []).filter((c) => c.key !== null);
    const r = engine.step(q, ways[(i * by) % ways.length]!.key!);
    if (r.ok) q = r.state;
  }
  return q;
}

const doing = (b: Board, fig: string): string => b.fish.find((f) => f.fig === fig)?.order.kind ?? b.kin.find((k) => k.fig === fig)?.does ?? "";

describe("a fish let go", () => {
  it("takes the order of the place it is over, and no order the engine refuses it", () => {
    const met = new Map<string, number>();
    let refused = 0;
    for (const s of turns.filter((_, i) => i % 7 === 0)) {
      const m = modelOf(s);
      const { b, u } = at(m);
      const t = engine.observe(s).turn!;
      const scene = new Scene(b, u, new Map());
      scene.may = (fish, o) => (t.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, o));
      scene.settle();
      for (const f of b.fish) {
        const places: (readonly [OrderChoice, Pt])[] = [
          [{ kind: "s" }, { x: u.zone.cx, y: u.zone.cy }],
          [{ kind: "w" }, u.wait],
          [{ kind: "e" }, { x: u.food.x - 80, y: u.food.y }],
          [{ kind: "e" }, { x: u.food.x + 80, y: u.food.y }],
          ...[...scene.lanes.values()].filter((l) => !l.way.lane.hidden && l.way.lane.comes).map((l): readonly [OrderChoice, Pt] => [{ kind: "g", guards: l.way.lane.ref }, guardSpot(l.way, 0, 1, u)]),
        ];
        for (const [order, p] of places) {
          const got = placeAt(scene, p, f, f.order);
          const may = sameOrder(f.order, order) || scene.may(f.id, order);
          if (may) {
            expect(got?.order, `${f.name} at ${DROP.place(order)}`).toEqual(order);
            met.set(order.kind, (met.get(order.kind) ?? 0) + 1);
          } else {
            refused++;
            // No order it may not take; over the seabed, the one thing it can do there.
            if (got !== null) expect(sameOrder(got.order, f.order) || scene.may(f.id, got.order), `${f.name} at ${DROP.place(order)}`).toBe(true);
          }
        }
      }
    }
    for (const k of ["s", "w", "e", "g"]) expect(met.get(k) ?? 0, k).toBeGreaterThan(20);
    expect(refused).toBeGreaterThan(20);
  });

  it("is not lost by reaching for it: one that stirs on its own on a first turn stays under the pointer that meets it", () => {
    // Regression (2026-12-22): met on its way, a stirring fish swam home from under the pointer, and the press took up nothing.
    let met = 0;
    for (const s of turns.filter((_, i) => i % 9 === 0)) {
      const { b, u } = at(modelOf(s));
      const waits = b.fish.filter((f) => f.order.kind === "w");
      if (waits.length === 0 || waits.length !== b.fish.length || waits.some((f) => f.pulled !== null)) continue;
      const scene = new Scene({ ...b, turn: 1 }, u, new Map());
      scene.settle();
      for (let i = 0; i < 60 * 12; i++) {
        scene.step(1 / 60);
        if (scene.nudge.id !== null && scene.nudge.k > 0.35) break;
      }
      const f = waits.find((x) => x.id === scene.nudge.id);
      if (f === undefined) continue;
      const a = scene.actor(f.fig)!;
      const pointer = { x: a.x, y: a.y };
      scene.hover = f.id;
      for (let i = 0; i < 60; i++) {
        scene.step(1 / 60);
        expect(Math.abs(a.x - pointer.x), `${f.name} across`).toBeLessThan(a.w * 0.5);
        expect(Math.abs(a.y - pointer.y), `${f.name} down`).toBeLessThan(a.h * 0.5);
      }
      met++;
    }
    expect(met).toBeGreaterThan(3);
  });

  it("is given by a letter too: its number takes it up, and each place's letter puts it there, a guard round every strike in turn", () => {
    let given = 0;
    for (const s of turns.filter((_, i) => i % 9 === 0)) {
      const m = modelOf(s);
      const t = engine.observe(s).turn!;
      const fish = mechOf(m.obs)!.fall.followers;
      const press = (key: string, model: Model): Input<Msg> | null => {
        let sent: Input<Msg> | null = null;
        fightKeys!({ key, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, model, (x) => void (sent = x));
        return sent;
      };
      fish.forEach((f, i) => {
        expect(press(String(i + 1), m)).toEqual({ kind: "local", msg: { t: "pick", follower: f.id } });
        const picked: Model = { ...m, local: { ...m.local, pick: f.id } };
        for (const [letter_, kind] of [["a", "s"], ["w", "w"], ["e", "e"], ["r", "r"], ["g", "g"]] as const) {
          const ways = t.choices[f.id]!.filter((c) => c.order.kind === kind && c.key !== null);
          const got = press(letter_, picked);
          if (ways.length === 0) expect(got).toBeNull();
          else {
            expect(ways.map((c) => c.key)).toContain((got as unknown as { key: string }).key);
            given++;
          }
        }
        // G again and again meets every strike it may guard.
        const guards = t.choices[f.id]!.filter((c) => c.order.kind === "g" && c.key !== null).map((c) => c.key as string);
        const seen = new Set<string>();
        let q = s;
        for (let n = 0; n < guards.length; n++) {
          const key = (press("g", { ...modelOf(q), local: { ...m.local, pick: f.id } }) as unknown as { key: string }).key;
          seen.add(key);
          const r = engine.step(q, key as never);
          if (r.ok) q = r.state;
        }
        expect([...seen].sort()).toEqual([...guards].sort());
      });
    }
    expect(given).toBeGreaterThan(40);
  });
});

describe("the page with a fish picked up", () => {
  it("offers every place it may go as a control that sends its order, and nothing it may not", () => {
    let offered = 0;
    for (const s of turns.filter((_, i) => i % 11 === 0)) {
      const store = storeOf(s);
      const t = engine.observe(s).turn!;
      for (const id of Object.keys(t.choices).map(Number)) {
        store.send({ kind: "local", msg: { t: "pick", follower: id } });
        const html = htmlOf(store.getSnapshot().model, store);
        const now = orderOf(t.draft, id);
        for (const c of t.choices[id]!) {
          const drawn = html.includes(`data-action-key="${KEY.order(id, c.order).replace(">", "&gt;")}"`);
          // The hand's band, where a fish is told to rise, is not drawn yet: the key R tells it.
          if (c.order.kind !== "r") expect(drawn, `${id} ${KEY.order(id, c.order)}`).toBe(c.key !== null && !sameOrder(c.order, now));
          if (drawn) offered++;
        }
        store.send({ kind: "local", msg: { t: "pick", follower: null } });
      }
    }
    expect(offered).toBeGreaterThan(50);
  });
});

describe("where everyone stands", () => {
  it("keeps every kin below its hunter's life, but one that defends, which stands before him in the attackers' water", () => {
    let defends = 0;
    for (const s of [...withKin.filter((_, i) => i % 5 === 0), ...crowds].flatMap((q) => [q, spread(q, 0), spread(q, 1), spread(q, 3)])) {
      const { b, u } = at(modelOf(s));
      const rest = restOf(b, u, new Map());
      for (const k of b.kin) {
        const p = rest.figures.get(k.fig)!;
        if (k.holds === null) expect(p.y - p.h / 2, `${k.name} waits below`).toBeGreaterThan(u.hunterBar.y - 30);
        else {
          defends++;
          expect(p.x, `${k.name} defends before him`).toBeLessThan(u.hunter.x - 120);
          expect(p.x).toBeGreaterThan(rest.figures.get(FIG.follower(k.holds.fish))!.x);
          expect(p.y).toBeLessThan(u.zone.b + 30);
        }
      }
    }
    expect(defends).toBeGreaterThan(10);
  });

  it("crosses no defender's line with another in a crowd, six attackers against five defenders among them", () => {
    // A line runs straight from the kin to its catch once everyone rests: two cross only where their ends change order.
    let lines = 0;
    let most = 0;
    for (const s of crowds) for (const by of [0, 1]) {
      let q = s;
      for (const f of mechOf(engine.observe(s))!.fall.followers) {
        const c = engine.observe(q).turn!.choices[f.id]!.find((x) => x.order.kind === "s" && x.key !== null);
        const r = c === undefined ? null : engine.step(q, c.key!);
        if (r !== null && r.ok) q = r.state;
      }
      const { b, u } = at(modelOf(q));
      const spots = new Map(b.fish.map((f, i) => [f.id, { x: ((i * 7 + by * 3) % 5) / 4, y: ((i * 3 + by) % 6) / 5, side: 1 as const, at: i }]));
      const rest = restOf(b, u, spots);
      const held = b.kin.filter((k) => k.holds !== null).map((k) => ({ a: rest.figures.get(FIG.follower(k.holds!.fish))!, z: rest.figures.get(k.fig)! }));
      if (b.fish.filter((f) => f.order.kind === "s").length < 4) continue;
      most = Math.max(most, held.length);
      for (let i = 0; i < held.length; i++) for (let j = i + 1; j < held.length; j++) {
        lines++;
        expect(Math.sign(held[i]!.a.y - held[j]!.a.y), "in the same order at both ends").toBe(Math.sign(held[i]!.z.y - held[j]!.z.y));
      }
    }
    expect(lines).toBeGreaterThan(3);
    expect(most).toBeGreaterThanOrEqual(2);
  });

  it("lets nothing cover a number: every creature's, both lives, the food and each strike's stand clear of one another, six fish and six kin, at every size of both forms", () => {
    type R = { readonly what: string; readonly l: number; readonly t: number; readonly r: number; readonly b: number };
    const faults: string[] = [];
    let read = 0;
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const box = boxOf(w, h, form);
      for (const [n, s] of crowds.flatMap((q) => [q, spread(q, 1), spread(q, 2)]).entries()) {
        const { b, u } = at(modelOf(s), box);
        const rest = restOf(b, u, new Map());
        // Everyone is in the water, whole or nearly.
        for (const [id, p] of rest.figures) if (p.x - p.w * 0.25 < 0 || p.x + p.w * 0.25 > u.W || p.y - p.h * 0.3 < 0 || p.y + p.h * 0.4 > u.H) faults.push(`${form} ${w}x${h} crowd ${n}: ${id} (${doing(b, id)}) stands out of the water`);
        const pins = restPins(b, u, rest);
        const px = letter(u, 20, 13);
        const rects: R[] = [];
        const add = (what: string, p: Pt, wide: number, high: number): void => void rects.push({ what, l: p.x * u.k - wide / 2, r: p.x * u.k + wide / 2, t: p.y * u.k - high / 2, b: p.y * u.k + high / 2 });
        for (const f of b.fish) add(f.fig, pins.get(`plate:${f.fig}`)!, px * (`${f.plate.power}/${f.plate.toughness}`.length * 0.56 + 0.9), plateH(u) * u.k);
        for (const k of b.kin) add(k.fig, pins.get(`plate:${k.fig}`)!, px * (`${k.plate.power}/${k.plate.toughness}`.length * 0.56 + 0.9), plateH(u) * u.k);
        const life = letter(u, 27, 15);
        for (const [what, p] of [["hero", u.marenBar], ["hunter", u.hunterBar]] as const) add(what, p, Math.max(320 * u.k, life * 9.4), life * 1.5);
        const lane = restOf(b, u, new Map()).ways.get("h");
        if (lane !== undefined) add("the hunter's strike", along(lane.way, 46), px * 2.4, px * 1.6);
        read += rects.length;
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i]!;
          const z = rects[j]!;
          // A pixel or two of edge on edge hides no figure of either.
          if (a.l < z.r - 4 && z.l < a.r - 4 && a.t < z.b - 4 && z.t < a.b - 4) faults.push(`${form} ${w}x${h} crowd ${n}: ${a.what} (${doing(b, a.what)}) and ${z.what} (${doing(b, z.what)}) by ${Math.round(Math.min(a.r, z.r) - Math.max(a.l, z.l))} by ${Math.round(Math.min(a.b, z.b) - Math.max(a.t, z.t))}`);
        }
      }
    }
    expect(read).toBeGreaterThan(500);
    expect(faults).toEqual([]);
  });
});

describe("while END TURN plays", () => {
  it("the page keeps the numbers that were promised, the lives falling toward them, and the next turn's come when it has ended", () => {
    // Regression (the undo check, 2026-12-21): on END TURN the marks switched at once to the next turn's forecast while this
    // turn still played for four seconds, so nobody could check a promise.
    let checked = 0;
    for (const { s, key, next } of steps) {
      if (!key.startsWith("endTurn:")) continue;
      const was = engine.observe(s);
      const now = engine.observe(next);
      if (now.screen.view !== "encounter") continue;
      const m = modelOf(s);
      const playing: Model = { ...m, obs: now, shown: was, shell: { ...m.shell, busy: true, replayKind: "other" } };
      const held = boardOf(playing)!;
      const before = boardOf(m)!;
      expect(held.playing).toBe(true);
      expect(held.planning).toBe(false);
      expect({ maren: held.maren, food: held.food, fish: held.fish, lanes: held.lanes }).toEqual({ maren: before.maren, food: before.food, fish: before.fish, lanes: before.lanes });
      // What was promised is what the next turn opens on, unless a dark strike did more.
      if (!before.doubt && was.plan?.outcome != null) expect(now.run.hp).toBe(before.maren.after);
      const after = boardOf({ ...playing, shown: null, shell: { ...m.shell, replayKind: null } })!;
      expect(after.turn).toBe(now.screen.turn);
      expect(after.maren.hp === held.maren.after || before.doubt || m.view !== null).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
  });

  it("the scene plays every turn of the sim's fights to its end with nobody left between places, and nobody who died left standing", () => {
    let played = 0;
    for (const { s, key, next } of steps) {
      if (!key.startsWith("endTurn:") || engine.observe(next).screen.view !== "encounter") continue;
      const m = modelOf(s);
      const { b, u } = at(m);
      const scene = new Scene(b, u, new Map());
      scene.settle();
      const before = engine.observe(s);
      const r = engine.step(s, key as never);
      if (!r.ok) throw new Error(r.reason);
      const after = engine.observe(r.state);
      const promised = boardOf({ ...m, obs: after, shown: before, shell: { ...m.shell, replayKind: "other" } })!;
      scene.set(promised);
      const walk = (blocks: readonly unknown[], within: readonly unknown[]): void => {
        for (const x of blocks as readonly Record<string, unknown>[]) {
          const isBlock = "children" in x;
          const cue = isBlock ? { t: "block", block: x, edge: "start", within } : { t: "event", event: x, within };
          const say = (c: unknown): void => {
            for (const beat of client.cues.beats(c as never, { view: engine.present(s), obs: after, before, level: "light" })) {
              const ms = beat.beat === "own" ? beat.ms : 120;
              scene.play(beat, ms / 1000);
              for (let i = 0; i < ms; i += 20) scene.step(0.02);
            }
          };
          say(cue);
          // The page draws the turn again as each event folds in. Regression (2026-12-22): each time, the dead came back.
          scene.set({ ...promised });
          if (isBlock) {
            walk(x["children"] as readonly unknown[], [...within, x]);
            say({ t: "block", block: x, edge: "end", within });
          }
        }
      };
      walk(engine.shown(r.log, before, after) as unknown as readonly unknown[], []);
      for (let i = 0; i < 60; i++) scene.step(0.02);
      const here = new Set([...scene.actors.values()].filter((a) => !a.gone).map((a) => a.id));
      const f = mechOf(after)!.fall;
      for (const x of b.fish) expect(here.has(x.fig), `${key}: ${x.name}`).toBe(f.followers.some((q) => q.id === x.id));
      for (const x of b.kin) expect(here.has(x.fig), `${key}: ${x.name}`).toBe(f.kin.some((q) => q.uid === x.uid));
      scene.set(boardOf(modelOf(next))!);
      for (let i = 0; i < 150; i++) scene.step(0.02);
      expect(scene.placed(), `${key}: all in their places for the next turn`).toBe(true);
      for (const a of scene.actors.values()) expect(Number.isFinite(a.x + a.y + a.rot + a.s), a.id).toBe(true);
      played++;
      if (played >= 40) break;
    }
    expect(played).toBeGreaterThan(15);
  });
});
