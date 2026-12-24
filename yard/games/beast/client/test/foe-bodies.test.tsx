// What a thing's body does when something is done to it (skin/foe-bodies.ts; 2026-12-22): each kind of body in its own way.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-bodies.test.tsx

import { describe, expect, it } from "vitest";
import { foeFight, thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { countsAt } from "../door.tsx";
import { cageNow, justShut, shutOn } from "../fight.tsx";
import { castKind, makeCast } from "../skin/cast.ts";
import type { FoePose } from "../skin/foe-pose.ts";
import { BURSTS, FLEES, READY, shutAs, stanced } from "../skin/foe-acts.ts";
import type { BodyKind } from "../skin/foe-bodies.ts";
import { BODIES, FLINCH, GIVES, NEXT_DOWN, SETTLES, bodyKind, flinchOf, slamOf } from "../skin/foe-bodies.ts";
import { engine } from "../engine.tsx";
import type { BeastState, Model } from "../shape.tsx";

/** Every kind but stone, which takes no notice of anything, and a person, who does all but one thing as what stands does. */
const KINDS = (Object.keys(BODIES) as BodyKind[]).filter((k) => k !== "stone" && k !== "person");
const kindOf = (key: string): BodyKind => bodyKind(castKind(look.figureArt(thingId(key)))!);

describe("the kinds of body", () => {
  it("are the things' own: wings, wheels, four feet, a heap, arms, a rug, long legs, two feet, and the staff's", () => {
    const by = Object.fromEntries(KINDS.map((k) => [k, Object.keys(READY).filter((key) => kindOf(key) === k)]));
    for (const k of KINDS) expect(by[k], k).not.toEqual([]);
    expect([kindOf("moth"), kindOf("chair"), kindOf("specimen"), kindOf("rats"), kindOf("hands"), kindOf("crawler"), kindOf("fence_walker"), kindOf("white")]).toEqual(["wings", "wheels", "paws", "heap", "arms", "rug", "legs", "stands"]);
    expect(Object.keys(READY).filter((key) => kindOf(key) === "person")).toEqual(["guard", "clerk", "security", "gate_guard", "masked", "director"]);
  });
});

describe("taking a blow", () => {
  const at = (k: BodyKind, ms: number, hard = 0.4): Required<FoePose> => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, ...flinchOf(k, ms, hard) });
  /** How far its body is from how it stands: its place, its lean and its shape, in its own heights and radians. */
  const off = (p: Required<FoePose>): number => Math.abs(p.across) + Math.abs(p.up) + Math.abs(p.tip) + Math.abs(p.tall - 1) + Math.abs(p.wide - 1);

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
  const at = (k: BodyKind, t: number, of = 600): Required<FoePose> => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, ...BODIES[k].bursts(t, of) });
  const way = (p: Required<FoePose>): string => [p.up, p.tip, p.tall, p.wide, p.spin].map((x) => x.toFixed(2)).join(" ");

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
    const f = makeCast("enemy/beast_moth");
    const up = (name: string, ms: number): number => { f.root.position.set(0, 0, 0); f.animate(1, 0, 0, { name, began: 1, at: 0.1, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: { ms, of: 600 } }); return f.root.position.y; };
    expect(f.plays?.(BURSTS)).toBe(true);
    expect(up(BURSTS, 380)).toBeGreaterThan(0.5);
    expect(up(BURSTS, 600 + SETTLES)).toBeCloseTo(0);
  });
});

describe("running into the cage", () => {
  const OF = 600;
  const at = (k: BodyKind, t: number): Required<FoePose> => ({ attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0, hit: 0, flees: 0, seeks: 0, comes: 0, lays: 0, hatches: 0, throws: 0, ...BODIES[k].runs(t, OF) });
  const way = (p: Required<FoePose>): string => [p.up, p.tip, p.tall, p.wide, p.spin].map((x) => x.toFixed(2)).join(" ");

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
    expect(up(FLEES, 180)).toBeGreaterThan(0.03);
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
    const key = "enemy/beast_a2_white", f = makeCast(key);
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
    const key = "enemy/beast_moth";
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
