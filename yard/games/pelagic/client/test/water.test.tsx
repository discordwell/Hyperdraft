// A fish in the hand: let go over a place it does what the place is for; where it may not, it says why and goes home; and a key
// does the same as a hand. It goes through the water's own take, carry and drop (board/live.ts). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/water.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { placeAt } from "../board/hold.ts";
import { REFUSED, live } from "../board/live.ts";
import type { Pt } from "../board/measure.ts";
import { along, measureOf, nearWay } from "../board/measure.ts";
import { guardSpot, tallOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import type { Model, OrderChoice, PgState } from "../shape.tsx";
import { DROP, KEY } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT, orderOf, putAt, sameOrder } from "../turn.tsx";
import { BOTH, DESK, PHONE, drawn, esc, go, modelOf, playOf, pressed, stateOf, storeOf } from "./page.ts";

const turns = [3, 4].flatMap((seed) => playOf(seed, 300)).flatMap(({ s }) => (engine.observe(s).turn === null || s.spending ? [] : [s]));
const every = (n: number): readonly PgState[] => turns.filter((_, i) => i % n === 0);
const mayOf = (s: PgState, id: number, o: OrderChoice): boolean => engine.observe(s).turn!.choices[id]?.some((c) => c.key !== null && sameOrder(c.order, o)) === true;

beforeEach(() => vi.useFakeTimers());
afterEach(() => (live.leave(), vi.useRealTimers(), vi.unstubAllGlobals()));

/** The water of this turn, still, with every one of hers where she stands; and where its places are. */
function into(s: PgState, box = DESK, change: (b: Board) => Board = (b) => b) {
  const m = modelOf(s), b = change(boardOf(m)!), u = measureOf(layoutFor(m, box)!.stage, box.form === "phone", tallOf(b.hunter)), t = engine.observe(s).turn!;
  live.leave();
  live.show(b, u, (id, o) => mayOf(s, id, o), (id, place) => putAt(t, id, place), true);
  const scene = live.scene!;
  scene.settle();
  const at = { attack: { x: u.zone.cx, y: u.zone.cy }, food: { x: u.food.x - 80, y: u.food.y }, hand: { x: u.food.x - 80, y: u.H + 80 }, clear: { x: u.W - 60, y: u.food.y - 60 } } as const satisfies Record<string, Pt>;
  /** It is taken up, led over these places in turn and let go at the last: what it does then, and what is said of it. */
  const led = (id: number, ...way: readonly Pt[]) => {
    live.take(id, null, { touch: box === PHONE, stuck: false });
    for (const p of way) live.carry(p);
    return { order: live.drop()!.order, said: live.said()?.text ?? null };
  };
  return { m, b, u, t, scene, at, led };
}
const strikesIn = (scene: ReturnType<typeof into>["scene"]) => [...scene.lanes.values()].map((l) => l.way).filter((w) => w.lane.comes && !w.lane.hidden);

describe("a fish let go", () => {
  // Regressions (Pelagic's screen, 2026-12-22, and play, 2026-12-24): one that may not act there went home without a word; one led
  // over a strike to a place that refused it stood guard against that strike; one led over the food into clear water ate.
  it("takes the order of the place it is over; where it may not, it says why and keeps the order it had, as it does in clear water, whatever it passed", () => {
    const met = new Map<string, number>(), count = (what: string) => met.set(what, (met.get(what) ?? 0) + 1);
    const tired = new Water({ hunt: "a1-shark", floor: ["rockfish", "grouper"], food: 2 });
    tired.follower("rockfish").tapped = true;
    for (const s of [stateOf(tired), ...every(12)]) for (const box of BOTH) {
      const { b, u, t, scene, at, led } = into(s, box), guards = strikesIn(scene).map((w): readonly [OrderChoice, Pt] => [{ kind: "g", guards: w.lane.ref }, guardSpot(w, 0, 1, u)]);
      for (const f of b.fish) {
        const idle = f.fresh ? "new" : f.tapped ? "tired" : null;
        for (const [place, p] of [[{ kind: "s" }, at.attack], [{ kind: "w" }, u.wait], [{ kind: "e" }, at.food], ...guards] as const satisfies readonly (readonly [OrderChoice, Pt])[]) {
          const has = f.order, may = sameOrder(has, place) || mayOf(s, f.id, place), where = `${f.name} at ${DROP.place(place)} on a ${box.form}`;
          // Where two strikes cross in the very place, one that is on the other holds it.
          if (place.kind === "g" && has.kind === "g" && !sameOrder(has, place) && guards.some(([o]) => sameOrder(o, has)) && nearWay([...scene.lanes.values()].find((l) => l.way.lane.ref === has.guards)!.way.way, p) <= 6) continue;
          const why = may || place.kind === "w" ? null : place.kind === "e" && !f.view.eats ? "never" : idle ?? (place.kind === "e" ? (b.food.now > 0 ? "taken" : "empty") : null);
          expect(led(f.id, p), where).toEqual({ order: may ? putAt(t, f.id, place) : has, said: why === null ? null : REFUSED[why] });
          count(may ? place.kind : why ?? "stays");
          if (guards[0] !== undefined && why !== null) expect(led(f.id, guards[0][1], p), `${where}, by way of a strike`).toEqual({ order: has, said: REFUSED[why] });
          if (box === PHONE && may) expect(led(f.id, p, at.clear), `${where}, then in clear water`).toEqual({ order: has, said: null });
        }
      }
    }
    for (const what of ["s", "w", "e", "g", "never", "new", "tired", "empty"]) expect(met.get(what) ?? 0, what).toBeGreaterThan(0);
  });

  // Regression (two strangers, one at a desk and one on a phone, 2026-12-27): a new one let go a little over the edge of the food went home without a word,
  // where one that had been there a turn would have eaten.
  it("is told why, new, wherever one that is not new would strike or eat", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish"], food: 4 });
    w.follower("rockfish").isNew = true;
    for (const box of BOTH) {
      const { u, led } = into(stateOf(w), box), met = { s: 0, e: 0 };
      for (let x = u.bed.l + 20; x < u.bed.r + 60; x += 40) for (let y = 20; y < u.H; y += 16) {
        const { kind } = led(w.follower("grouper").id, { x, y }).order;
        if (kind !== "s" && kind !== "e") continue;
        met[kind]++;
        expect(led(w.follower("rockfish").id, { x, y }).said, `at ${x}, ${y} on a ${box.form}, where another ${kind === "s" ? "strikes" : "eats"}`).toBe(REFUSED.new);
      }
      expect([met.s > 20, met.e > 20]).toEqual([true, true]);
    }
  });

  // Regression (Auntie Glim's five strikes and two of her kin's, 2026-12-23): put on the fourth it guarded the third.
  it("guards the strike it is put on, however close they lie and whichever it guarded before", () => {
    const w = new Water({ hunt: "boss-2", floor: ["grouper^9", "rockfish", "moray", "krill", "sea-cucumber", "goatfish"], health: 90, food: 4 });
    const s: PgState = { ...stateOf(w), draft: { ...NO_DRAFT, orders: [{ follower: w.follower("grouper").id, kind: "s" }] } };
    for (const box of BOTH) {
      const { b, u, scene } = into(s, box), ways = [...scene.lanes.values()].map((l) => l.way), f = b.fish.find((x) => x.order.kind === "w")!;
      scene.may = () => true;
      expect(ways.length).toBeGreaterThan(4);
      for (const from of ways) for (const to of ways)
        expect(placeAt(scene, guardSpot(to, 0, 1, u), f, { kind: "g", guards: from.lane.ref })?.order, `from ${from.lane.ref} to ${to.lane.ref}`).toEqual({ kind: "g", guards: to.lane.ref });
    }
  });

  // Regression (a run played in a browser, 2026-12-25): with three of hers before one strike the place lit for the fourth lay on
  // the strike beside it, and one let go there guarded that one.
  it("guards the strike whose lit place it is let go on, however many stand there already", () => {
    const s = stateOf(new Water({ hunt: "a1-tiger", floor: Array<string>(6).fill("rockfish") }).end()), seen = new Set<number>();
    for (const box of BOTH) for (const { way: { lane: { ref } } } of into(s, box).scene.lanes.values()) for (let there = 0; there < 6; there++) {
      const { b, u, scene } = into(s, box, (q) => ({ ...q, fish: q.fish.map((x, i) => (i < there ? { ...x, order: { kind: "g", guards: ref } } : x)) })), f = b.fish.at(-1)!;
      scene.may = () => true;
      expect(placeAt(scene, guardSpot(scene.lanes.get(ref)!.way, there, there + 1, u), f, null)?.order, `${there} before ${ref} on a ${box.form}`).toEqual({ kind: "g", guards: ref });
      seen.add(scene.lanes.size);
    }
    expect(Math.min(...seen)).toBeGreaterThan(1);
  });

  // Regression (played by finger, 2026-12-27): the fish is held over the finger, and its numbers lay on the shield, lit under them.
  it("guards on a phone where its numbers are on the shield, brought there out of the attack", () => {
    let met = 0;
    for (const s of every(3)) {
      const { b, u, scene, at, led } = into(s, PHONE), [way, ...more] = strikesIn(scene);
      if (way === undefined || more.length > 0) continue;
      const g: OrderChoice = { kind: "g", guards: way.lane.ref }, q = guardSpot(way, 0, 1, u), p = { x: q.x, y: q.y - 56 };
      const f = b.fish.find((x) => mayOf(s, x.id, g) && mayOf(s, x.id, { kind: "s" }));
      if (f === undefined || p.y < u.zone.b + 12) continue;
      met++;
      expect(led(f.id, at.attack, p).order, `${f.name} before ${way.lane.ref}`).toEqual(g);
    }
    expect(met).toBeGreaterThan(0);
  });

  // Regression (the Man o' War, played by finger, 2026-12-27): the shield of a strike lay half under the body before it, and whoever was
  // let go on the shield went to strike that body, three times out of four.
  it("guards where it is let go on a shield that lies half under a body, and strikes the body over its middle", () => {
    const s = stateOf(new Water({ hunt: "boss-1d", floor: Array<string>(6).fill("rockfish") }).end());
    let half = 0;
    for (const box of BOTH) for (const { way: { lane: { ref } } } of into(s, box).scene.lanes.values()) for (let there = 0; there < 4; there++) {
      const { b, u, scene } = into(s, box, (q) => ({ ...q, fish: q.fish.map((x, i) => (i < there ? { ...x, order: { kind: "g", guards: ref } } : x)) })), f = b.fish.at(-1)!;
      scene.may = () => true;
      const q = guardSpot(scene.lanes.get(ref)!.way, there, there + 1, u);
      const bodies = b.kin.filter((k) => k.part).map((k) => ({ k, a: scene.actor(k.fig)! })), at = (p: Pt) => placeAt(scene, p, f, { kind: "s" })?.order;
      if (bodies.some(({ a }) => Math.abs(q.x - a.x) < a.w / 2 && Math.abs(q.y - a.y) < a.h / 2)) half++;
      expect(at(q), `${there} before ${ref} on a ${box.form}`).toEqual({ kind: "g", guards: ref });
      for (const { k, a } of bodies) expect(at(a), `over ${k.name} on a ${box.form}`).toEqual({ kind: "s", at: k.uid });
    }
    expect(half).toBeGreaterThan(0);
  });

  // Regressions: a new one led to the hand said nothing there (a stranger, 2026-12-23), nor did one with no Rise (2026-12-24); on a
  // hunt's first turn he led two fry into the strikes of the next, and nothing said a word (a stranger, 2026-12-24).
  it("says why it may not go to the hand, and that a strike comes only next turn", () => {
    const w = new Water({ hunt: "a1-first-stragglers", floor: ["moray", "rockfish"], food: 3 });
    w.follower("moray").tapped = true;
    const { at, led } = into(stateOf(w)), [moray, rockfish] = ["moray", "rockfish"].map((k) => w.follower(k).id) as [number, number];
    expect([led(rockfish, at.hand).said, led(moray, at.hand).said, led(moray, at.food, at.hand).said]).toEqual([REFUSED.stays, "It is tired this turn", "It is tired this turn"]);
    const first = turns.find((s) => { const { scene, b } = into(s); return scene.lanes.size === 0 && scene.next.size > 0 && b.fish.length > 0; })!, { b, scene, led: leads } = into(first), [next] = scene.next.values();
    expect(leads(b.fish[0]!.id, along(next!.way, next!.way.len * 0.6)).said).toBe(REFUSED.ahead);
  });

  // Regression (a stranger, 2026-12-23): "Nothing to eat yet: what dies leaves food" stood on through two more cards.
  it("is told why while it is still held there, no longer than it is there, and after it is let go till the next press", () => {
    const window = new EventTarget();
    vi.stubGlobal("window", window);
    const w = new Water({ hunt: "a1-shark", floor: ["grouper"], food: 0 }), { u, at } = into(stateOf(w)), said = () => live.said()?.text ?? null;
    live.take(w.follower("grouper").id, null, { touch: false, stuck: false });
    live.carry(at.food);
    expect(said()).toBeNull();
    vi.advanceTimersByTime(500);
    expect(said()).toBe(REFUSED.empty);
    live.carry(u.wait);
    expect(said()).toBeNull();
    live.carry(at.food);
    live.drop();
    expect(said()).toBe(REFUSED.empty);
    window.dispatchEvent(new Event("pointerdown"));
    expect(said()).toBeNull();
  });

  // Regression (2026-12-22): met on its way, a stirring fish swam home from under the pointer, and the press took up nothing.
  it("was there to be taken: one that stirs by itself stays under the pointer that meets it", () => {
    const { scene } = into(stateOf(new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish"] })), DESK, (b) => ({ ...b, turn: 1 }));
    for (let i = 0; i < 60 * 12 && !(scene.nudge.id !== null && scene.nudge.k > 0.35); i++) scene.step(1 / 60);
    const a = scene.actor(`f${scene.nudge.id}`)!, pointer = { x: a.x, y: a.y };
    scene.hover = scene.nudge.id;
    for (let i = 0; i < 60; i++) {
      scene.step(1 / 60);
      expect([Math.abs(a.x - pointer.x) < a.w * 0.5, Math.abs(a.y - pointer.y) < a.h * 0.5]).toEqual([true, true]);
    }
  });
});

describe("a fish taken up by its number", () => {
  const picked = (m: Model, id: number): Model => ({ ...m, local: { ...m.local, pick: id } });

  // Regression (2026-12-24): no letter that was refused said why.
  it("takes the order of each place by the place's letter, a guard round every strike in turn, and is told why where it may not", () => {
    const met = { given: 0, refused: 0 };
    // With one strike alone G pressed again sent the same order, and the engine refused it (2026-12-28).
    for (const s of [stateOf(new Water({ hunt: "boss-1b", floor: ["grouper^3", "rockfish"], hand: ["krill"], food: 3 }).cast("krill")), stateOf(new Water({ hunt: "a1-shark", floor: ["rockfish"] })), ...every(20)]) {
      const { m, b, t } = into(s);
      for (const [i, f] of b.fish.entries()) {
        expect(pressed(String(i + 1), m)).toEqual({ kind: "local", msg: { t: "pick", follower: f.id } });
        for (const [letter, kind] of [["a", "s"], ["w", "w"], ["e", "e"]] as const) {
          live.hush();
          const sent = pressed(letter, picked(m, f.id)), to = putAt(t, f.id, { kind });
          if (sameOrder(orderOf(t.draft, f.id), to)) continue;
          if (mayOf(s, f.id, to)) expect([sent, met.given++ >= 0]).toEqual([{ kind: "act", key: KEY.order(f.id, to) }, true]);
          else expect([sent, live.said() !== null, met.refused++ >= 0], `${f.name} by ${letter}`).toEqual([null, true, true]);
        }
        const strikes = t.choices[f.id]!.flatMap((c) => (c.key !== null && c.order.kind === "g" ? [c.order.guards] : [])), met_ = new Set<unknown>();
        for (let q = s, n = 0; n <= strikes.length && strikes.length > 0; n++) {
          const sent = pressed("g", picked(modelOf(q), f.id));
          if (sent?.kind !== "act") break;
          q = go(q, sent.key);
          met_.add(orderOf(q.draft!, f.id).guards);
        }
        expect(strikes.filter((x) => !met_.has(x) && orderOf(t.draft, f.id).guards !== x), f.name).toEqual([]);
      }
    }
    expect([met.given > 20, met.refused > 5]).toEqual([true, true]);
  });

  it("finds on the page every place it may go as a control that sends its order, and none it may not", () => {
    let offered = 0;
    for (const s of every(24)) for (const id of Object.keys(engine.observe(s).turn!.choices).map(Number)) {
      const store = storeOf(s), t = engine.observe(s).turn!;
      store.send({ kind: "local", msg: { t: "pick", follower: id } });
      const html = drawn(store);
      for (const c of t.choices[id]!) {
        // One that strikes or eats and guards besides is put at each in turn, and keeps the one it had (turn.tsx `putAt`).
        if (c.order.kind !== "g" && c.order.guards !== undefined) continue;
        const to = putAt(t, id, c.order), there = html.includes(`data-action-key="${esc(KEY.order(id, to))}"`);
        expect(there, KEY.order(id, c.order)).toBe(c.key !== null && !sameOrder(to, orderOf(t.draft, id)));
        if (there) offered++;
      }
    }
    expect(offered).toBeGreaterThan(20);
  });
});
