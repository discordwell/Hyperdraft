// The skin's models and pages, held to the story and to the packet's own figure rule (T6 r1, the fixer, 2026-12-19).

import * as T from "three";
import { describe, expect, it, vi } from "vitest";
import { story } from "../bible/story.ts";
import { install } from "./pen.ts";

// Every eye the models make, and every tube and small oval laid on the same joint, as the model functions call them.
const made = vi.hoisted(() => ({
  eyes: [] as { joint: object; x: number; y: number; z: number; r: number; own: object[] }[],
  parts: [] as { joint: object; color: string; points: [number, number, number][]; size: number }[],
}));
vi.mock("../skin/sculpt.ts", async (original) => {
  const m = await original<typeof import("../skin/sculpt.ts")>();
  const tube = m.Joint.prototype.tube;
  const oval = m.Joint.prototype.oval;
  m.Joint.prototype.tube = function (this: object, color: string, path: Parameters<typeof tube>[1], ...rest: unknown[]) {
    const line = tube.call(this, color, path, ...(rest as []));
    const points = Array.from({ length: 41 }, (_, i) => line.getPoint(i / 40).toArray() as [number, number, number]);
    made.parts.push({ joint: this, color, points, size: Math.max(...path.map((k) => k[3])) });
    return line;
  };
  m.Joint.prototype.oval = function (this: object, color: string, x: number, y: number, z: number, a: number, b = a, c = a, ...rest: unknown[]) {
    made.parts.push({ joint: this, color, points: [[x, y, z]], size: Math.max(a, b, c) });
    return oval.call(this, color, x, y, z, a, b, c, ...(rest as []));
  };
  return {
    ...m,
    eye: (joint: InstanceType<typeof m.Joint>, x: number, y: number, z: number, r: number, ...rest: unknown[]) => {
      const before = made.parts.length;
      m.eye(joint, x, y, z, r, ...(rest as [string]));
      made.eyes.push({ joint, x, y, z, r, own: made.parts.slice(before) });
    },
  };
});

install();
const { animals, figure } = await import("../skin/figures.ts");
const { bonesOf, bottomPlate, plateKind } = await import("../skin/places.ts");
const { runPage } = await import("../skin/runpage.ts");
const { design } = await import("../skin/screens.ts");

describe("the figures", () => {
  // The packet's figure rule and its Codex brief: a real animal, no lids or brows. Bosun had a dark stroke over his eye
  // that made a frown (the referee's finding 5).
  it("lay no stroke or lid over an eye", () => {
    const over: string[] = [];
    for (const id of animals) {
      made.eyes.length = 0;
      made.parts.length = 0;
      figure(id, "blue");
      for (const e of made.eyes) {
        const above = made.parts.filter((q) => q.joint === e.joint && !e.own.includes(q) && q.size <= e.r * 1.5)
          .filter((q) => q.points.some(([x, y, z]) => Math.abs(x - e.x) <= e.r && y > e.y + 0.8 * e.r && y <= e.y + 1.8 * e.r && z >= e.z - 0.3 * e.r));
        for (const q of above) over.push(`${id}: a ${q.color} part over the eye at (${e.x}, ${e.y}, ${e.z})`);
      }
    }
    expect(over).toEqual([]);
  });
});

describe("Maren", () => {
  it("looks out of two eyes, the near one larger, and out of none with her lids down", async () => {
    // Her den dozes and her ghosts look by these (alive.ts, client/board/skin-cloud.ts); before 2026-12-23 she had none to find.
    const { eyeOf, profile } = await import("../skin/profile.ts");
    const [far, near, ...more] = profile("maren", "blue").eyes();
    expect(more).toEqual([]);
    expect(near!.r).toBeGreaterThan(far!.r);
    expect(eyeOf("maren")).not.toBeNull();
    expect(profile("maren", "blue", false, { shut: 1 }).eyes()).toEqual([]);
  });

  it("has her health in her arms: an eighth of it is one, pale from its end inward by what is gone of it, and curled up once all of it is", async () => {
    const [{ lostOf }, { spent }, { profile }] = await Promise.all([import("../skin/arms.ts"), import("../skin/cephalopods.ts"), import("../skin/profile.ts")]);
    /** How many are curled up, and how many tenths of the next are pale. */
    const at = (hp: number, most = 80): readonly [number, number] => {
      const eight = spent(lostOf(hp, most)).slice(0, 8);
      return [eight.filter(([over]) => over === 1).length, Math.round(10 * (eight.find(([over, tip]) => over === 0 && tip > 0)?.[1] ?? 0))];
    };
    expect([80, 72, 70, 57, 34, 12, 1, 0].map((hp) => at(hp))).toEqual([[0, 0], [0, 8], [1, 0], [2, 3], [4, 6], [6, 8], [7, 9], [8, 0]]);
    // A greatest health that a keepsake raises is still eight eighths.
    expect([100, 50, 25].map((hp) => at(hp, 100))).toEqual([[0, 0], [4, 0], [6, 0]]);
    // What END TURN would take is pale and not curled up; with two left her body is white.
    expect(spent(lostOf(34, 80), lostOf(18, 80)).slice(0, 8).map(([over, tip]) => [over, Math.round(10 * tip)])).toEqual([[1, 10], [1, 10], [1, 10], [1, 10], [0, 10], [0, 10], [0, 2], [0, 0]]);
    expect([5.9, 6].map((n) => spent(n)[8]![2] > 0)).toEqual([false, true]);
    // Whole she is drawn as ever; each part of an arm that goes is another picture.
    const bare = (held: object): string => profile("maren", "blue", false, held).body.replace(/maren-[a-z0-9]+-?/g, "maren");
    expect(bare({ eight: spent(0) })).toBe(bare({ shut: 0 }));
    expect(new Set([0, 0.8, 1, 4, 7].map((n) => bare({ eight: spent(n) }))).size).toBe(5);
  });

  it("has every arm back as it was once her ink comes down, however long it was up", async () => {
    // The one that holds it was made shallower again with every picture and never set back: it lay under her as a black blot (2026-12-23).
    const [{ model }, { rig, sample }] = await Promise.all([import("../skin/figures.ts"), import("../skin/poses.ts")]);
    const her = rig(false), rest = sample("idle", 0);
    model(her, "maren", "blue");
    const sizes = (): readonly number[][] => {
      const all: number[][] = [];
      her.body.traverse((o) => all.push(o.scale.toArray()));
      return all;
    };
    her.hold({ ...rest, inks: 0 });
    const before = sizes();
    for (let i = 0; i < 40; i++) her.hold({ ...rest, inks: 1 });
    her.hold({ ...rest, inks: 0 });
    expect(sizes()).toEqual(before);
  });
});

describe("the Bottom's plates", () => {
  // Story 7.4: before the turn the old bones are "a long, low white ridge with red tufts" that "looks like a ridge of
  // rock"; the turn (*Like the Reef*) is the first time they are ribs. A fight on the Bottom that showed the ribs before
  // it gave the turn away (the referee's finding 1).
  const turn = story.scenes.find((s) => s.key === story.spine.turn?.scene)!;
  const fights = story.scenes.filter((s) => s.act === 3 && s.fight);

  it("show the bones as a far ridge in every fight before the turn, and as ribs from it on", () => {
    expect(fights.filter((s) => s.day < turn.day).length).toBeGreaterThan(0);
    expect(fights.filter((s) => s.day > turn.day).length).toBeGreaterThan(0);
    for (const s of fights) {
      expect([s.key, bonesOf(plateKind(bottomPlate(s.day)))]).toEqual([s.key, s.day < turn.day ? "ridge" : "ribs"]);
    }
  });

  it("show the ribs behind Carmine, whatever his backdrop is called", () => {
    for (const key of ["bg.bottom.boss", "carmine", "bg.carmine"]) expect(bonesOf(plateKind(key))).toBe("ribs");
  });
});

describe("the run page", () => {
  // Story 6.1: the whale's "dark shape below the foot of the page", so a glance says how far is left. It was drawn in
  // the place behind the page, and the page's violet haze covered it (the referee's finding 4).
  it("draws the whale in its own scene, over the haze, below the boss at the foot", () => {
    const f = design(1024, 768);
    const scene = new T.Scene();
    const back = (document.createElement("canvas") as unknown as HTMLCanvasElement).getContext("2d")!;
    runPage(scene, back, f, false);
    const whale = scene.getObjectByName("whale");
    expect(whale).toBeDefined();
    const box = new T.Box3().setFromObject(whale!, true);
    // The scene's y runs up; the page's runs down. The boss stands at 0.826 of the page's height.
    expect(-box.max.y).toBeGreaterThan(f.top + 0.826 * f.h);
    expect(-box.max.y).toBeLessThan(f.top + f.h);
    expect(box.min.x).toBeGreaterThan(f.left);
    expect(box.max.x).toBeLessThan(f.left + f.w);
  });
});

const { makeCast, subjectOf } = await import("../skin/cast.ts");
const { makeWorld } = await import("../skin/seabed.ts");
const { animalOf, figureOf } = await import("../skin/roster.ts");
const { game } = await import("../content/index.ts");
const { FIGHT_SPECS } = await import("../content/fights.ts");
const { FIGHTS, hunterOf } = await import("../content/keys.ts");
const { cardOf, idOf } = await import("../mechanics/fall/data.ts");

describe("the client stage", () => {
  it("builds the live cast facing the other row, including fry and both names of the hero", () => {
    const keys = new Set(["hero", "maren", figureOf("follower","fry")]);
    for (const card of Object.values(game.content.cards)) {
      if (cardOf(game,card.id)?.kind !== "follower") continue;
      const key = figureOf("follower",card.id);
      expect(subjectOf(key)?.flip, card.id).toBe(false);
      keys.add(key);
    }
    for (const id of Object.keys(game.content.enemies)) {
      const key = figureOf("foe",id);
      expect(subjectOf(key)?.flip,id).toBe(true);
      keys.add(key);
    }
    for (const key of keys) {
      const actor = makeCast(key);
      actor.animate(0,0,0);
      const bounds = new T.Box3().setFromObject(actor.root,true);
      expect(bounds.max.y-bounds.min.y,key).toBeCloseTo(1);
      actor.animate(1,.6,.3);
    }
  });

  it("keeps each new hunter and Rockfish intact through its poses and returns to its resting shape", () => {
    for (const id of ["rockfish", "jelly", "thread", "siphonophore", "lancetfish", "blue_shark",
      "biggest", "bigfin", "fangtooth", "sea_spider", "dragonfish", "loosejaw", "daggertooth", "hagfish_knot",
      "giant_isopod", "unfed", "little_light", "lightfish", "long_legs", "pack_leader",
      "rattails", "mud_lizardfish", "mop_crab", "waver", "carrier_crab", "sponge", "brisinga", "goosebeak", "phantom_jelly"] as const) {
      const actor = figure(id);
      const bounds = () => new T.Box3().setFromObject(actor.root, true);
      const rest = bounds();
      for (const pose of ["attack", "hit", "recover", "defeat", "leave"] as const) {
        if (id === "rockfish" && pose === "leave") continue;
        actor.pose(pose);
        const b = bounds();
        expect(b.isEmpty(), id + " " + pose).toBe(false);
        expect([...b.min, ...b.max].every(Number.isFinite)).toBe(true);
        expect(b.equals(rest), id + " " + pose).toBe(false);
      }
      actor.pose("idle");
      expect(bounds().equals(rest), id).toBe(true);
    }
  });

  // The Dragonfish and the Loosejaw both stood as the Gulper, the Giant Isopod as its own kin, and the Little Lights as her
  // Lanternfish (the lead's sheet of every foe, 2026-12-22).
  it("gives every hunter and each kind of kin a body that no other foe and none of her fish has", () => {
    const wearers = new Map<string, Set<string>>();
    // A boss that is not drawn yet, and a kin that comes with nobody else, stand there as the animal nearest them.
    const undrawn = FIGHTS.filter((f) => f.undrawn).flatMap((f) => [hunterOf(f.key), ...Object.values(FIGHT_SPECS[f.key]!.kin).flat()].map(idOf));
    const isUndrawn = (id: string): boolean => undrawn.some((u) => id === u || id.startsWith(`${u}_`));
    for (const { id, name } of Object.values(game.content.enemies)) {
      if (isUndrawn(id)) continue;
      const body = animalOf("foe", id);
      wearers.set(body, (wearers.get(body) ?? new Set()).add(name));
    }
    for (const card of Object.values(game.content.cards)) {
      // A foe that has come over to her keeps its body: a kin by its name, and the squid left behind in the cold.
      if (cardOf(game, card.id)?.kind !== "follower" || /^kit.deserter/.test(card.id) || isUndrawn(card.id)) continue;
      const body = animalOf("follower", card.id);
      if (wearers.has(body)) wearers.get(body)!.add(card.name);
    }
    expect([...wearers].filter(([, names]) => names.size > 1).map(([body, names]) => `${body}: ${[...names].join(", ")}`)).toEqual([]);
  });

  it("skips idle flashes and brings them back on the first lit frame", () => {
    const group = new T.Group();
    const flash = new T.Sprite(new T.SpriteMaterial({
      blending: T.AdditiveBlending, transparent: true, depthWrite: false,
    }));
    const shade = new T.Sprite(new T.SpriteMaterial({ transparent: true, opacity: 0 }));
    group.add(flash, shade, makeCast("maren").root);
    for (const opacity of [0, .35, 1, 0, .01]) {
      flash.material.opacity = opacity;
      group.updateMatrixWorld();
      expect(flash.material.visible).toBe(opacity > 0);
      expect(shade.material.visible).toBe(true);
    }
  });

  it("announces a missing model once and still puts it on stage", () => {
    const warn = vi.spyOn(console,"warn").mockImplementation(() => {});
    try {
      for (let i=0; i<2; i++) expect(makeCast("no-such-animal").root.children.length).toBeGreaterThan(0);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("gives the ground perspective, separates the forms and always returns to the same view", () => {
    for (const key of ["blue.fight", "sparks.fight", "bottom.fight", "bottom.ribs", "bottom.carmine"]) {
      const world = makeWorld("bg."+key);
      const {root} = world;
      const forms = root.children.filter(m => m.name !== "shafts" && m.name !== "pool");
      expect(new Set(forms.map(f => f.position.z)).size,key).toBeGreaterThan(2);
      for (const f of forms) {
        const bounds = new T.Box3().setFromObject(f,true);
        expect(bounds.max.z-bounds.min.z,key).toBeGreaterThan(0);
      }
      const pool = new T.Box3().setFromObject(root.getObjectByName("pool")!,true);
      expect(pool.max.z-pool.min.z).toBeGreaterThan(1);
      const view = (t: number) => {
        world.animate(t);
        root.updateMatrixWorld();
        return forms.map(m => m.matrixWorld.toArray());
      };
      const rest = view(0);
      expect(view(1.5)).not.toEqual(rest);
      expect(view(0)).toEqual(rest);
      if (key === "bottom.carmine") expect(root.getObjectByName("whale")).toBeDefined();
    }
  });
});
