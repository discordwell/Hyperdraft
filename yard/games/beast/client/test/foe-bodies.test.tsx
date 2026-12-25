// What a thing's body does when something is done to it (skin/foe-bodies.ts; 2026-12-22): each kind of body in its own way.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-bodies.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { foeFight, thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { countsAt } from "../door.tsx";
import { cageNow, justShut, shutOn } from "../fight.tsx";
import { castKind, makeCast } from "../skin/cast.ts";
import type { FoePose } from "../skin/foe-pose.ts";
import { BURSTS, FLEES, READY, type Stance, shutAs, stanced } from "../skin/foe-acts.ts";
import type { BodyKind } from "../skin/foe-bodies.ts";
import { BODIES, FLINCH, GIVES, NEXT_DOWN, SETTLES, bodyKind, flinchOf, slamOf } from "../skin/foe-bodies.ts";
import { engine } from "../engine.tsx";
import type { BeastState, Model } from "../shape.tsx";

/** Every kind but stone, which takes no notice of anything, a person, who does all but one thing as what stands does, and the men and the small fry, whose own parts do it (drill.ts, held below; fodder/). */
const KINDS = (Object.keys(BODIES) as BodyKind[]).filter((k) => k !== "stone" && k !== "person" && k !== "trained" && k !== "small");
const kindOf = (key: string): BodyKind => bodyKind(castKind(look.figureArt(thingId(key)))!);

describe("the kinds of body", () => {
  it("are the things' own: four feet, a heap, all ears, two feet, stone, O5's, and the men's", () => {
    const by = Object.fromEntries(KINDS.map((k) => [k, Object.keys(READY).filter((key) => kindOf(key) === k)]));
    for (const k of KINDS) expect(by[k], k).not.toEqual([]);
    expect([kindOf("vents"), kindOf("kennel_dog"), kindOf("rats"), kindOf("tapper"), kindOf("scp_939"), kindOf("copy")]).toEqual(["paws", "paws", "heap", "stone", "ears", "stands"]);
    expect(Object.keys(READY).filter((key) => kindOf(key) === "person")).toEqual(["director"]);
    for (const key of ["moth", "chair", "guard", "hands", "third_chair", "captain", "security", "clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "white", "patient", "crawler", "big_moth", "storm_arm", "gate_guard"]) expect(kindOf(key), key).toBe("trained");
  });
});

/** All of a pose but the arms of a body of many, and the steps of one who walks. */
type Stood = Required<Omit<FoePose, "grasps" | "steps">>;

describe("taking a blow", () => {
  const at = (k: BodyKind, ms: number, hard = 0.4): Stood => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, own: 0, ...flinchOf(k, ms, hard) });
  /** How far its body is from how it stands: its place, its lean and its shape, in its own heights and radians. */
  const off = (p: Stood): number => Math.abs(p.across) + Math.abs(p.up) + Math.abs(p.tip) + Math.abs(p.tall - 1) + Math.abs(p.wide - 1);

  it("each kind of body is thrown in its own way, is still at it as his hand draws back, and stands again in 300 ms", () => {
    expect(new Set(KINDS.map((k) => { const p = at(k, 80); return [p.across, p.up, p.tip, p.tall, p.wide, p.spin].map((x) => x.toFixed(2)).join(" "); })).size).toBe(KINDS.length);
    for (const k of KINDS) {
      expect(off(at(k, 80)), k).toBeGreaterThan(0.15);
      expect(off(at(k, 180)), k).toBeGreaterThan(0.04);
      expect(off(at(k, FLINCH - 1)), k).toBeLessThan(0.02);
      expect(flinchOf(k, FLINCH, 1), k).toBeNull();
    }
  });

  it("a blow he pays more for throws it further, and its eyes are shut and then wide", () => {
    for (const k of KINDS) {
      expect(off(at(k, 80, 0.9)), k).toBeGreaterThan(1.4 * off(at(k, 80, 0.2)));
      expect([at(k, 60).hit, at(k, 190).eyes > 1.3], k).toEqual([1, true]);
    }
  });

  it("goes the way it was struck over however it stood, and stone does not go", () => {
    const x = (key: string, toward: 1 | -1): number => { const f = makeCast(key); f.root.position.set(0, 0, 0); f.animate(1, 0, 0.6, null, { struck: { ms: 80, toward, hard: 0.4, big: 0.4, flash: false }, walked: null }); return f.root.position.x; };
    expect(x("enemy/beast_guard", 1)).toBeGreaterThan(0.1);
    expect(x("enemy/beast_guard", -1)).toBeLessThan(-0.1);
    expect(kindOf("scp_173")).toBe("stone");
    expect(Math.abs(x(look.figureArt(thingId("scp_173")), 1))).toBeLessThan(0.05);
  });
});

describe("out of a cage that bursts", () => {
  const at = (k: BodyKind, t: number, of = 600): Stood => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, own: 0, ...BODIES[k].bursts(t, of) });
  const way = (p: Stood): string => [p.up, p.tip, p.tall, p.wide, p.spin].map((x) => x.toFixed(2)).join(" ");

  it("each kind of body is packed against the bars until they give, comes out in its own way, and stands still soon after", () => {
    expect(new Set(KINDS.map((k) => [240, 340, 440].map((t) => way(at(k, t))).join("|"))).size).toBe(KINDS.length);
    for (const k of KINDS) {
      expect(at(k, GIVES - 30).up, k).toBeLessThan(0.06);
      expect(way(at(k, GIVES - 50)), k).not.toBe(way(at(k, 0)));
      expect(new Set([200, 260, 340, 430, 520].map((t) => way(at(k, t)))).size, k).toBe(5);
      const p = at(k, 600 + SETTLES);
      expect([p.attack, p.across, p.up, Math.sin(p.spin / 2), Math.sin(p.tip / 2), p.tall - 1, p.wide - 1, p.eyes - 1].every((x) => Math.abs(x) < 1e-6), k).toBe(true);
    }
  });

  it("goes higher over the others the further it has to go", () => {
    const high = (k: BodyKind, of: number): number => Math.max(...Array.from({ length: 40 }, (_, i) => at(k, (of * i) / 40, of).up));
    for (const k of KINDS) expect(high(k, 900), k).toBeGreaterThan(high(k, 480));
  });

  it("comes out as the stage takes it there", () => {
    const f = makeCast("enemy/beast_a2_vents");
    const up = (name: string, ms: number): number => { f.root.position.set(0, 0, 0); f.animate(1, 0, 0, { name, began: 1, at: 0.1, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: { ms, of: 600 } }); return f.root.position.y; };
    expect(f.plays?.(BURSTS)).toBe(true);
    expect(up(BURSTS, 380)).toBeGreaterThan(0.5);
    expect(up(BURSTS, 600 + SETTLES)).toBeCloseTo(0);
  });
});

describe("running into the cage", () => {
  const OF = 600;
  const at = (k: BodyKind, t: number): Stood => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, own: 0, ...BODIES[k].runs(t, OF) });
  const way = (p: Stood): string => [p.up, p.tip, p.tall, p.wide, p.spin].map((x) => x.toFixed(2)).join(" ");

  it("each kind of body goes in its own way, frightened to the end, up against the bars, and stands still soon after", () => {
    expect(new Set(KINDS.map((k) => [130, 270, 410].map((t) => way(at(k, t))).join("|"))).size).toBe(KINDS.length);
    for (const k of KINDS) {
      expect(new Set([130, 200, 270, 340, 405].map((t) => way(at(k, t)))).size, k).toBe(5);
      for (const t of [80, 300, OF]) expect(at(k, t).eyes, k).toBeGreaterThan(1.5);
      expect(way(at(k, OF + 60)), k).not.toBe(way(at(k, OF + SETTLES)));
      const p = at(k, OF + SETTLES);
      expect([p.attack, p.across, p.up, Math.sin(p.spin / 2), p.tip, p.tall - 1, p.wide - 1, p.eyes - 1].every((x) => Math.abs(x) < 1e-6), k).toBe(true);
    }
  });

  it("runs as the stage takes it there, and only in fright: one the row moves along stands as it did", () => {
    const f = makeCast("enemy/beast_guard");
    const up = (name: string | null, ms: number): number => { f.root.position.set(0, 0, 0); f.animate(1, 0, 0, name === null ? null : { name, began: 1, at: 0.1, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: { ms, of: OF } }); return f.root.position.y; };
    expect(up(FLEES, 180)).toBeGreaterThan(0.015);
    expect(up(null, 180)).toBe(0);
    expect(up(FLEES, OF + SETTLES)).toBe(0);
  });
});

describe("behind the door as it slams", () => {
  it("everything starts at once, frightened, and is down one just after another, before the cell goes", () => {
    for (const k of KINDS) {
      const shut: (t: number, late: number) => FoePose = BODIES[k].shut;
      expect(shut(0, 0), k).toMatchObject({ up: 0, down: 0, eyes: 1 });
      const start = shut(90, 0);
      expect(Math.max(start.up ?? 0, (start.tall ?? 1) - 1), k).toBeGreaterThan(0.05);
      expect(start.eyes, k).toBeGreaterThan(1.2);
      expect(start.spin, k).toBeGreaterThan(1);
      for (const nth of [0, 1, 2]) {
        expect(shut(250 + nth * NEXT_DOWN, nth * NEXT_DOWN).down, k).toBeLessThan(0.01);
        expect(shut(345 + nth * NEXT_DOWN, nth * NEXT_DOWN).down, k).toBe(1);
      }
    }
  });

  // 2026-12-22: a thing sat down on its behind there and sulked.
  it("a thing is still from then on, as tall as it was, near the bars and turned to him, each kind of body its own way, and only one of the staff sits down and sulks", () => {
    const stays = KINDS.map((k) => {
      const [p, later]: readonly FoePose[] = [BODIES[k].shut(700, 0), BODIES[k].shut(5000, 0)];
      expect(later, k).toEqual(p);
      expect(p, k).toMatchObject({ down: 1, eyes: 1, up: 0 });
      expect([p!.across! < 0, p!.spin! < 0, p!.tall! >= 0.9], k).toEqual([true, true, true]);
      return [p!.tall, p!.wide, p!.tip, p!.across].map((x) => (x ?? 0).toFixed(2)).join(" ");
    });
    expect(new Set(stays).size).toBe(KINDS.length);
    const person = BODIES.person.shut(700, 0);
    expect([person.tall! < 0.85, person.eyes! < 0.7]).toEqual([true, true]);
  });

  it("nothing of a thing moves in there but to strike, and it goes on moving once it is out", () => {
    const key = "enemy/beast_a2_copy", f = makeCast(key);
    const limbs = (time: number): string => { f.root.position.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.root.rotation.set(0, 0, 0); f.animate(time, 0, 0); const out: string[] = []; f.root.traverse((x) => void out.push([...x.position.toArray(), x.rotation.x, x.rotation.y, x.rotation.z, ...x.scale.toArray()].map((n) => n.toFixed(4)).join())); return out.join("|"); };
    expect(limbs(1)).not.toBe(limbs(1.4));
    f.becomes!(stanced(key, shutAs(0)));
    for (const t of [1.5, 1.8, 2.4]) limbs(t);
    expect(limbs(3)).toBe(limbs(4.1));
    f.becomes!(key);
    limbs(4.2);
    expect(limbs(5)).not.toBe(limbs(5.4));
  });

  it("one seen shut starts; one that was in there as the page opened is down from the first", () => {
    const key = "enemy/beast_a2_vents";
    const middle = (f: ReturnType<typeof makeCast>, time: number): number => { f.root.position.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.root.rotation.set(0, 0, 0); f.animate(time, 0, 0); return f.root.position.y; };
    const seen = makeCast(key), found = makeCast(stanced(key, shutAs(0)));
    middle(seen, 1);
    expect(seen.becomes!(stanced(key, shutAs(0)))).toBe(true);
    middle(seen, 2);
    expect(middle(seen, 2.12)).toBeGreaterThan(0.2);
    // There from the first, and not up with a start.
    expect(middle(found, 2.12)).toBeCloseTo(middle(found, 3), 4);
    expect(middle(seen, 3)).toBeCloseTo(middle(found, 3), 4);
  });
});

// 2026-12-24, as asked: "they should be more like MTF task force". A grown man is not squashed, does not swell and is not
// tipped over his feet: his own bones do what a blow, a run and a door do to him.
describe("the men", () => {
  const MEN = ["guard", "hands", "third_chair", "captain", "a2_security", "a2_typewriter", "a2_lab_rat", "a2_specimen", "a3_big_moth", "a3_storm_arm", "a3_gate_guard"].map((k) => `enemy/beast_${k}`);
  type Limbs = { readonly root: THREE.Object3D; readonly at: (name?: { readonly blow?: number; readonly walk?: number }) => void };
  const stood = (key: string): Limbs => {
    const f = makeCast(key);
    let time = 1;
    return { root: f.root, at: ({ blow = 0, walk } = {}) => { time += 0.05; f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, blow, 0, walk === undefined ? null : { name: FLEES, began: 1, at: 0.4, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: walk === undefined ? null : { ms: walk, of: 600 } }); } };
  };
  const box = (root: THREE.Object3D): THREE.Box3 => { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(root, true); };

  it("keep their size and their feet whatever is done to them", () => {
    for (const t of [40, 120, 200, 340, 480, 700, 2000]) for (const p of [BODIES.trained.runs(t, 600), BODIES.trained.bursts(t, 600), BODIES.trained.flinch(Math.min(t, FLINCH - 1), 1), BODIES.trained.shut(t, 0)]) {
      expect([p.tall ?? 1, p.wide ?? 1], `${t}`).toEqual([1, 1]);
      expect(Math.abs(p.tip ?? 0), `${t}`).toBeLessThan(0.16);
    }
  });

  it("stand on the floor in every way they stand, and in the blow", () => {
    for (const key of MEN) {
      const f = stood(key), low: number[] = [];
      f.at();
      const foot = box(f.root).min.y;
      for (let k = 0; k <= 10; k++) { f.at({ blow: k / 10 }); low.push(box(f.root).min.y - foot); }
      expect(Math.min(...low), key).toBeGreaterThan(-0.09);
      expect(Math.max(...low), key).toBeLessThan(0.05);
    }
  });

  it("run on their own legs, one foot and then the other", () => {
    const f = makeCast("enemy/beast_guard"), shape = (t: number): string => { f.root.position.set(0, 0, 0); f.animate(1 + t / 1000, 0, 0, { name: FLEES, began: 1, at: t / 1000, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: { ms: t, of: 700 } }); const b = box(f.root); return `${(b.max.x - b.min.x).toFixed(2)}`; };
    expect(new Set([120, 180, 240, 300, 360, 420, 480].map(shape)).size).toBeGreaterThan(3);
  });
});

// The small fry (2026-12-24; skin/fodder): their bodies leave all of it to their own parts, so one that reads a stance by no name, or by
// another's, would stand there in the fight and do nothing, and nothing else would say so.
describe("the small fry", () => {
  const SMALL = Object.keys(READY).filter((key) => kindOf(key) === "small");
  /** Where every part of it is, all that is drawn many times over with it, again and again in the second after it has come to stand so. */
  const partsOf = (key: string, so: Stance | null, blow = 0): readonly number[] => {
    const f = makeCast(so === null ? key : stanced(key, so)), out: number[] = [];
    for (let k = 1; k <= 60; k++) {
      f.root.position.set(0, 0, 0);
      f.root.rotation.set(0, 0, 0);
      f.root.scale.set(1, 1, 1);
      f.animate(k / 30, blow, 0);
      if (k < 30 || k % 5 !== 0) continue;
      f.root.updateMatrixWorld(true);
      f.root.traverse((x) => { out.push(...x.matrixWorld.elements); if (x instanceof THREE.InstancedMesh) out.push(...x.instanceMatrix.array); });
    }
    return out;
  };
  const far = (a: readonly number[], b: readonly number[]): number => a.reduce((most, x, i) => Math.max(most, Math.abs(x - b[i]!)), 0);

  // Regression (a player by mouse, 2026-12-25): the stage's clock begins again as a cell is shut or the prize page comes, and what a balloon beast had just burst was
  // then timed from seconds ahead: each balloon of it stood over the room some twenty times as large.
  it("have no part that grows as the stage's clock begins again in the middle of what they do", () => {
    const largest = (f: ReturnType<typeof makeCast>): number => {
      let most = 0;
      f.root.updateMatrixWorld(true);
      f.root.traverse((x) => {
        if (!(x instanceof THREE.InstancedMesh) || !x.visible) return;
        const [m, s] = [new THREE.Matrix4(), new THREE.Vector3()];
        for (let k = 0; k < x.count; k++) { x.getMatrixAt(k, m); s.setFromMatrixScale(m.premultiply(x.matrixWorld)); most = Math.max(most, Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)); }
      });
      return most;
    };
    for (const key of SMALL) {
      const f = makeCast(look.figureArt(thingId(key))), act = (at: number): Act => ({ name: "pops", began: 8, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
      const plays = (time: number, does: Act | null): number => { f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, 0, 0, does); return largest(f); };
      const before = Math.max(...Array.from({ length: 30 }, (_, k) => plays(7 + k / 30, null)), ...[0.05, 0.1, 0.15].map((at) => plays(8 + at, act(at))));
      const after = Math.max(...Array.from({ length: 30 }, (_, k) => plays((k + 1) / 30, null)));
      expect(after, key).toBeLessThanOrEqual(2 * before + 0.001);
    }
  });

  it("each stand another way before a blow, in it, in the open cage, against its bars and asleep", () => {
    expect(SMALL).toEqual(expect.arrayContaining(["balloons", "king", "pin", "scout", "scrap"]));
    for (const key of SMALL) {
      const art = look.figureArt(thingId(key)), ready = READY[key]!, plain = partsOf(art, null);
      // A house in the cage stands there as it stood, its lamps lit.
      const caged = key === "hut" ? [] : (["penned", "shoves"] as const);
      for (const so of [...(typeof ready === "string" ? [ready] : Object.values(ready)), ...caged, "sleeps"] as const) expect(far(partsOf(art, so), plain), `${key} ${so}`).toBeGreaterThan(0.03);
      expect(far(partsOf(art, null, 1), plain), `${key} strikes`).toBeGreaterThan(0.03);
    }
  });
});

describe("the page once a door has shut", () => {
  // The price was told only as the next turn was dealt, a second and a half after the door.
  it("has what the cell pays and its cards on the cell, and the cage's own light out", () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "guard", in: true }, "chair"], ["duck"], { bars: 40 });
    const { cage } = engine.observe(f.s as unknown as BeastState).turn!;
    expect(cage.pays).toMatchObject({ at: 2, shut: [] });
    expect(cage.offer).toMatchObject({ on: "cage" });
    const after = shutOn(cage, 0);
    expect(after.pays).toEqual({ at: 0, rungs: [{ least: 1, most: 1 }], shut: [4] });
    expect(after.offer).toEqual({ ...cage.offer, on: 0 });
  });

  // Regression (2026-12-22): the price went off the cage's tag as he set out for the door, half a second before it slammed.
  it("still says on the cage what it stands at until the door slams, and then counts its cell up to that, a price a thing", () => {
    const f = foeFight(["moth", "guard", "chair", "hands", "clerk"].map((key, i) => (i < 4 ? { key, in: true as const } : key)), ["duck"], { bars: 60 });
    const obs = engine.observe(f.s as unknown as BeastState);
    const view = { encounter: { enemies: obs.screen.view === "encounter" ? obs.screen.enemies : [] } };
    const at = (caged: readonly number[]) => ({ obs, shown: obs, view: { encounter: { ...view.encounter, caged } }, told: { ran: [], burst: false, shut: 16 } }) as unknown as Model;
    expect(cageNow(at([]))!.pays).toEqual(obs.turn!.cage.pays);
    expect(cageNow(at([]))!.push).toBe(0);
    // Its bars stand until the cell has them (filmed 2026-12-23: they flew out over him while he was on his way).
    expect(cageNow(at([]))!.bars).toBe(obs.turn!.cage.bars);
    expect(justShut(at([]))).toBeNull();
    const shut = at(f.things.slice(0, 4));
    expect(cageNow(shut)!.pays).toMatchObject({ at: 0, shut: [16] });
    expect(cageNow(shut)!.bars).toBe(obs.turn!.cage.bars - 16);
    expect(justShut(shut)).toEqual({ heads: 4, prices: [1, 4, 9, 16] });
  });

  it("counts every price by the moment the things in it go down, however many, and slams harder on more of them", () => {
    for (const of of [1, 2, 4, 5, 9]) {
      const at = Array.from({ length: of }, (_, i) => countsAt(i, of));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(new Set(at).size).toBe(of);
      expect(at[0]).toBeGreaterThan(0);
      expect(at.at(-1)).toBe(countsAt(0, 1));
    }
    expect([1, 2, 3, 4, 5, 8].map(slamOf)).toEqual([0, 0.25, 0.5, 0.75, 1, 1]);
  });
});
