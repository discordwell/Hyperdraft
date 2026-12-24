// Guests on the backs of hers: where one sits, that it keeps the back it is on until the turn tells it what becomes of it,
// and that what the board says of it before END TURN is what comes. Dropping one is aim.test.tsx's, and guests.browser.ts's
// by a real mouse; that no number lies over another with guests aboard is water.test.tsx's. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/guests.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { cardOf } from "../../mechanics/fall/data.ts";
import { fallOf } from "../../mechanics/state.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board, Fish } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import type { Measure } from "../board/measure.ts";
import { measureOf } from "../board/measure.ts";
import { placeOn, seatOf } from "../board/saddle.ts";
import { Scene } from "../board/scene.ts";
import { restPins } from "../board/pins.ts";
import { restOf } from "../board/stand.ts";
import { stepAside } from "../board/stings.ts";
import { engine } from "../engine.tsx";
import { phonePeek, phonePeekX } from "../hand.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { FIG, mechOf } from "../shape.tsx";
import { figureOf } from "../../skin/roster.ts";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { GUESTS, fallView } from "./held.ts";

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
const stateOf = (w: Water): PgState => ({ inner: w.state, draft: NO_DRAFT, spending: false });
function at(s: PgState): { readonly m: Model; readonly b: Board; readonly u: Measure } {
  const m = modelOf(s);
  return { m, b: boardOf(m)!, u: measureOf(layoutFor(m, DESK)!.stage, false) };
}
const ordered = (s: PgState, key: string): PgState => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const fishOf = (b: Board, w: Water, k: string): Fish => b.fish.find((f) => f.id === w.follower(k).id)!;

/** Every follower of the pack that is no guest: whom a guest may ride. */
const HOSTS = Object.keys(game.content.cards).filter((id) => !GUESTS.includes(id) && cardOf(game, id)?.kind === "follower");

describe("a seat on a back", () => {
  it("is on every animal's body, the first before the second", () => {
    expect(HOSTS.length).toBeGreaterThan(30);
    const faults: string[] = [];
    for (const id of HOSTS) for (const n of [1, 2, 3]) {
      const art = figureOf("follower", id);
      const seats = Array.from({ length: n }, (_, i) => seatOf(art, i, n));
      for (const [i, q] of seats.entries()) {
        if (Math.abs(q.x) > 0.5 || q.y < -0.6 || q.y > 0.3) faults.push(`${id} seat ${i + 1} of ${n}: ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`);
        if (i > 0 && seats[i - 1]!.x - q.x < 0.1) faults.push(`${id}: seats ${i} and ${i + 1} of ${n} are one place`);
      }
    }
    expect(faults).toEqual([]);
  });

  it("goes with the animal: turned over, mirrored or bigger, the guest is as far along its back", () => {
    const art = figureOf("follower", "wreckfish");
    const size = { w: 100, h: 60 };
    const guest = { w: 60, h: 30 };
    const way = (rot: number, f: number, s: number) => {
      const p = placeOn({ x: 300, y: 200, art, size, s, rot, f }, guest, 0, 2, { phone: false });
      return { x: p.x - 300, y: p.y - 200 };
    };
    const a = way(0, 1, 1);
    expect(a.y, "over its middle").toBeLessThan(0);
    expect(way(0, -1, 1).x).toBeCloseTo(-a.x);
    expect(Math.hypot(way(0, 1, 2).x, way(0, 1, 2).y)).toBeCloseTo(2 * Math.hypot(a.x, a.y));
    const quarter = way(Math.PI / 2, 1, 1);
    expect(quarter.x).toBeCloseTo(-a.y);
    expect(quarter.y).toBeCloseTo(a.x);
  });
});

describe("a guest aboard", () => {
  const floor = (more: Partial<ConstructorParameters<typeof Water>[0]> = {}): Water => new Water({ hunt: "a3-first-frozen", floor: ["krill", "goatfish", "wreckfish"], hand: ["anglers-mate", "tongue-louse", "cloak-anemone", "remora"], food: 2, ...more });
  /** Krill with two aboard and Goatfish with a Cloak Anemone, each before a strike that kills it. */
  const doomed = (): { readonly w: Water; readonly s: PgState } => {
    const w = floor();
    w.board("krill", "anglers-mate", "tongue-louse").board("goatfish", "cloak-anemone");
    fallOf(w.es)!.followers.find((f) => f.key === "goatfish")!.damage = 3;
    let s = stateOf(w);
    const refs = fallView(engine, s).strikes.map((x) => x.ref);
    for (const [i, k] of ["krill", "goatfish"].entries()) {
      const id = w.follower(k).id;
      s = ordered(s, engine.observe(s).turn!.choices[id]!.find((c) => c.order.kind === "g" && c.order.guards === refs[i])!.key!);
    }
    return { w, s };
  };

  it("is on the board with its host, in the order they came aboard, and nowhere else", () => {
    const w = floor();
    w.board("krill", "anglers-mate", "tongue-louse");
    const { b } = at(stateOf(w));
    expect(fishOf(b, w, "krill").riders.map((g) => [g.name, g.pale, g.goes])).toEqual([["Angler's Mate", false, null], ["Tongue Louse", false, null]]);
    expect(b.fish).toHaveLength(3);
  });

  it("is said to come off a host that will sink, and one that sinks in its place to sink: and so it goes", () => {
    const { w, s } = doomed();
    const { b } = at(s);
    const [krill, goatfish] = [fishOf(b, w, "krill"), fishOf(b, w, "goatfish")];
    expect([krill.dies, krill.riders.map((g) => g.goes)]).toEqual(["hunt", ["off", "off"]]);
    expect([goatfish.dies, goatfish.riders.map((g) => g.goes)]).toEqual([null, ["sinks"]]);
    const next = fallView(engine, ordered(s, engine.observe(s).turn!.end.key)).followers;
    const ids = next.map((f) => f.id);
    expect(ids).not.toContain(krill.id);
    for (const g of krill.riders) expect(ids, `${g.name} swims by itself`).toContain(g.id);
    expect(next.find((f) => f.id === goatfish.id)?.guests).toEqual([]);
    expect(ids).not.toContain(goatfish.riders[0]!.id);
  });

  it("goes where its host goes, on its back, and is held to it while it strikes", () => {
    const w = floor();
    w.board("wreckfish", "remora");
    const s0 = stateOf(w);
    const { b, u } = at(s0);
    const scene = new Scene(b, u, new Map());
    scene.settle();
    const [host, guest] = [scene.actor(FIG.follower(w.follower("wreckfish").id))!, scene.actor(fishOf(b, w, "wreckfish").riders[0]!.fig)!];
    const aboard = (): boolean => Math.abs(guest.x - host.x) < host.w * 0.5 && guest.y < host.y && guest.y > host.y - host.h * 0.9;
    expect(aboard()).toBe(true);
    const from = host.x;
    scene.set(at(ordered(s0, engine.observe(s0).turn!.choices[w.follower("wreckfish").id]!.find((c) => c.order.kind === "s")!.key!)).b);
    for (let i = 0; i < 200; i++) {
      scene.step(0.016);
      expect(aboard(), `after ${i} steps`).toBe(true);
    }
    expect(host.x).toBeGreaterThan(from + 100);
  });

  it("keeps the back it is on till the turn sinks its host, comes off it, and two of one host come to two places", () => {
    const { w, s } = doomed();
    const { m, b, u } = at(s);
    const scene = new Scene(b, u, new Map());
    scene.settle();
    const krill = fishOf(b, w, "krill");
    const two = krill.riders.map((g) => scene.actor(g.fig)!);
    const key = engine.observe(s).turn!.end.key;
    const before = engine.observe(s);
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    const promised = boardOf({ ...m, obs: after, shown: before, shell: { ...m.shell, replayKind: "other" } })!;
    scene.set(promised);
    let rode = 0;
    let hung = 0;
    const say = (c: unknown): void => {
      for (const beat of client.cues.beats(c as never, { view: engine.present(s), obs: after, before, level: "light" })) {
        const ms = beat.beat === "own" ? beat.ms : 120;
        scene.play(beat, ms / 1000);
        for (let i = 0; i < ms; i += 20) {
          scene.step(0.02);
          const gone = scene.actor(krill.fig)?.gone !== false;
          for (const a of two) {
            if (a.on?.host === krill.fig) rode++;
            if (a.hangs !== null) hung++;
            // Never on the back of one that is gone, and never sunk with it.
            expect(gone && a.on?.host === krill.fig, `${a.id} on one that is gone`).toBe(false);
            expect(a.gone, a.id).toBe(false);
          }
        }
      }
    };
    const walk = (blocks: readonly unknown[], within: readonly unknown[]): void => {
      for (const x of blocks as readonly Record<string, unknown>[]) {
        const isBlock = "children" in x;
        say(isBlock ? { t: "block", block: x, edge: "start", within } : { t: "event", event: x, within });
        scene.set({ ...promised });
        if (isBlock) {
          walk(x["children"] as readonly unknown[], [...within, x]);
          say({ t: "block", block: x, edge: "end", within });
        }
      }
    };
    walk(engine.shown(r.log, before, after) as unknown as readonly unknown[], []);
    expect(rode, "steps of the turn they still rode").toBeGreaterThan(20);
    expect(hung, "steps they hung in the water").toBeGreaterThan(0);
    scene.set(at(r.state).b);
    for (let i = 0; i < 200; i++) scene.step(0.02);
    expect(two.map((a) => [a.on, a.hangs])).toEqual([[null, null], [null, null]]);
    expect(Math.hypot(two[0]!.x - two[1]!.x, two[0]!.y - two[1]!.y), "each has a place of its own").toBeGreaterThan(60);
    expect(scene.placed()).toBe(true);
  });
});

describe("a guest card tapped on a phone", () => {
  const phone = boxFor({ w: 844, h: 390 }, "phone");
  if (!phone.ok) throw new Error("no phone");
  const w = new Water({ hunt: "a1-biggest", floor: ["wreckfish", "rockfish", "grouper", "lanternfish", "moray", "krill"], hand: ["remora", "nip"], food: 0 });
  const s = stateOf(w);
  const m = modelOf(s);
  const l = layoutFor(m, phone.box)!;
  const u = measureOf(l.stage, true);
  const b = boardOf(m)!;
  const rest = restOf(b, u, new Map());

  it("stands clear of every fish it may ride, since the next tap names one", () => {
    const remora = fallView(engine, s).hand.find((c) => c.aboard.length > 0)!;
    const { w: wide } = phonePeek(l);
    const left = phonePeekX(l, wide, remora) - l.stage.x;
    for (const f of b.fish) {
      const p = rest.figures.get(f.fig)!;
      expect((p.x + p.w / 2) * u.k, f.name).toBeLessThan(left);
    }
    expect(left + wide).toBeLessThanOrEqual(l.stage.w);
  });

  it("has what its host comes to written inside the water's edge", () => {
    const pins = restPins(b, u, rest);
    const f = b.fish.reduce((a, z) => (rest.figures.get(z.fig)!.x < rest.figures.get(a.fig)!.x ? z : a));
    const p = pins.get(`plate:${f.fig}`)!;
    expect(stepAside(u, p, f)).toBe(0);
    expect(stepAside(u, p, { ...f, then: { ...f.plate, power: 12, toughness: 12 } })).toBeGreaterThan(0);
  });
});

describe("a guest held over the Manta", () => {
  const w = new Water({ hunt: "a1-tiger", floor: ["manta", "krill", "fry"], hand: ["pilotfish", "cloak-anemone"] });
  const s = stateOf(w);
  /** Whom each of hers is served by from another's back, and whether that is only to come. */
  const lent = (st: PgState, held: string | null, host = "manta"): readonly unknown[] => {
    const uid = mechOf(engine.observe(st))!.fall.hand.find((h) => h.name === held)?.card;
    const b = boardOf(modelOf(st), held === null ? null : { t: "key", key: `play:${uid}>on=f${w.follower(host).id}` as never })!;
    return b.fish.map((f) => [f.name, ...f.lent.map((x) => `${x.name} ${x.gives.map((g) => g.does).join("+")}${x.comes ? " comes" : ""}`)]);
  };
  it("shows on each of hers what it would have, and on nobody else's plate what it cannot use", () => {
    expect(lent(s, "Pilotfish")).toEqual([["Manta"], ["Krill", "Pilotfish wake comes"], ["Fry", "Pilotfish wake comes"]]);
    // Nobody sinks for a body with no card.
    expect(lent(s, "Cloak Anemone")).toEqual([["Manta"], ["Krill", "Cloak Anemone saves comes"], ["Fry"]]);
    expect(lent(s, "Pilotfish", "krill")).toEqual([["Manta"], ["Krill"], ["Fry"]]);
  });
  it("is seen there once it rides", () => {
    const uid = mechOf(engine.observe(s))!.fall.hand.find((h) => h.name === "Pilotfish")!.card;
    expect(lent(ordered(s, `play:${uid}>on=f${w.follower("manta").id}`), null)).toEqual([["Manta"], ["Krill", "Pilotfish wake"], ["Fry", "Pilotfish wake"]]);
  });
});

describe("a Sting", () => {
  it("is on the fish as the number it will lose, and says who sinks of it: hers as her next turn starts, a foe's as the hunt's does", () => {
    const w = new Water({ hunt: "a2-first-cold", floor: ["wreckfish", "goatfish"], hand: ["nip"], food: 2, stung: 3 });
    const fall = fallOf(w.es)!;
    fall.followers.find((f) => f.key === "wreckfish")!.stung = 2;
    fall.followers.find((f) => f.key === "goatfish")!.stung = 2;
    const s = stateOf(w);
    const { b } = at(s);
    expect(b.hunter!.stings).toEqual({ n: 3, sinks: false });
    expect([fishOf(b, w, "wreckfish").stings, fishOf(b, w, "goatfish").stings]).toEqual([{ n: 2, sinks: false }, { n: 2, sinks: true }]);
    const next = fallView(engine, ordered(s, engine.observe(s).turn!.end.key));
    expect(next.followers.some((f) => f.id === w.follower("goatfish").id)).toBe(false);
    expect(next.followers.find((f) => f.id === w.follower("wreckfish").id)).toMatchObject({ damage: 2, stung: 1 });
  });
});
