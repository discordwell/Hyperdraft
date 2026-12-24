// Regression (2026-12-24, the first card of a run on film): his fist and the star on it stopped in the air a hand's width
// before the man, who flew back from nothing. A blow was aimed at the outermost point of whoever it was for, his outstretched
// hand, a toe, a stick; 117 of the 171 people with a body of their own were struck short of it. Here every one of them is struck by the
// detective, and strikes him, through the stage's own aim, in the bodies they are drawn in.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import type { CaseId } from "@yard/core";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { figureCounts } from "../../src/shared/layout/figures.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { SHAPES } from "../../src/shared/assets/shapes.gen.ts";
import { stopOf } from "../../src/shared/theme/weight.ts";
import { ActorView, poseShape } from "../../src/stage/actors.ts";
import { beginsAt, bodyOf, bodyWith, endsAt, hasCome, outlineIn, outlineOf, unpack } from "../../src/stage/body.ts";
import type { DirectorEnv, Rig, Who } from "../../src/stage/director.ts";
import { Director, OVERLAP_PX } from "../../src/stage/director.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";

// The page is built with the names of the bodies there are (shared/assets/known.ts).
await vi.hoisted(async () => {
  const { madeBodies } = await import("../../scripts/made-bodies.ts");
  (globalThis as { __BODIES__?: readonly string[] }).__BODIES__ = madeBodies();
});

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const files = readdirSync(FOLDER).flatMap((f) => (/^char\..+\.bin$/.test(f) ? [f.slice(0, -4)] : []));
/** Whoever fights in a body of his own. */
let people = files.flatMap((f) => /^char\.(.+)\.idle$/.exec(f)?.[1] ?? []).filter((id) => !id.startsWith("augie"));

beforeAll(async () => {
  const real = Object.fromEntries(Object.keys(SHAPES).filter((k) => k.startsWith("char.")).map((k) => [k, `${k}.webp`]));
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => JSON.parse(readFileSync(join(import.meta.dirname, "../../art/manifest.json"), "utf8")));
  for (const file of files) {
    const [, id, ...pose] = file.split(".") as [string, string, ...string[]];
    const art = poseShape(id, pose.join("."), 1);
    if (art === null) continue;
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const read = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    hasCome(file, bodyWith(read, new THREE.Texture(), { x: art.placed?.anchor ?? art.feetX, y: art.placed?.baseline ?? art.bottom }));
  }
  people = people.filter((id) => poseShape(id, "idle", 1) !== null);
}, 60000);

const roleOf = (id: string): string => Object.values(noir.content.enemies).find((e) => e.id === id)?.role ?? "minion";
const aCase = Object.keys(noir.content.cases)[0] as CaseId;

/** One of them and the detective, as large as a fight draws them, `gap` px between their feet. */
function stage(id: string, gap: number): { readonly d: Director; readonly views: Map<Who, ActorView> } {
  const role = roleOf(id);
  const fit = frameFor({ w: 1440, h: 900 });
  if (!fit.ok) throw new Error("no frame");
  const l = encounterLayout(fit.frame, { ...figureCounts(noir.content, aCase, [id]), hand: 5, spendSlots: 2, augie: 0.17, pose: "idle" });
  const views = new Map<Who, ActorView>([["augie", new ActorView()], [1, new ActorView()]]);
  views.get("augie")!.load("augie", "augie", 1, "measures");
  views.get(1)!.load(id, role, 1, "measures");
  views.get("augie")!.stoops();
  const rig = (who: Who): Rig => d.rigs.get(who)!;
  const env: DirectorEnv = {
    playPose: () => "boot",
    attackOf: () => ({ how: "fist" as never, hits: 1 }),
    playTarget: () => 1,
    hasArt: () => true,
    painted: (who, pose) => views.get(who)?.hasArt(pose) === true,
    jointed: (who, pose) => views.get(who)?.acts(pose) === true,
    front: (who, pose, at) => views.get(who)?.front(rig(who), pose, at) ?? null,
    strikes: (who, pose, thing) => views.get(who)?.strikes(rig(who), pose, thing) ?? null,
    endUp: (who, pose) => views.get(who)?.endUp(rig(who), pose) ?? null,
    head: (who, pose) => views.get(who)?.headIn(rig(who), pose) ?? null,
  };
  const d: Director = new Director(env);
  const feet = l.enemyFeet[0]!;
  const scene: StageScene = { width: 1440, height: 900, act: 1, caseId: aCase, plateKey: "bg/case/c", raining: false, picture: l.picture, unit: l.unit, bandTop: l.bottom.y, mirror: false, floor: l.floor, augie: { feet: l.augie.feet, height: l.augie.height, pose: "idle" }, enemies: [{ uid: 1, id, role, feet: { x: l.augie.feet.x + gap, y: feet.y }, height: l.enemyHeights[0]!, slotWidth: 160 }], people: [], waiting: [], look: NO_LOOK, reducedMotion: false };
  d.place(scene, 0);
  return { d, views };
}

/** How far inside `v`'s own body what `a` strikes with ends as the blow at `t` lands, both as they are drawn then: below 0, short of it. */
function inside(d: Director, views: Map<Who, ActorView>, a: Who, v: Who, t: number): number {
  const look = (who: Who) => sample(d.rigs.get(who)!, t, { now: 0, reduced: false, drunk: 0, idles: false, level: "light", scale: 1 });
  const [ra, rv, sa, sv] = [d.rigs.get(a)!, d.rigs.get(v)!, look(a), look(v)];
  const tip = views.get(a)!.tip(sa, ra);
  if (tip === null) return Number.NaN;
  const up = sv.y - tip.y;
  const begins = sv.x + rv.side * views.get(v)!.front(rv, sv.pose, up / sv.sy)! * sv.sx + Math.sin(sv.skew) * up;
  return (tip.x - begins) * ra.side;
}

describe("his fist meets the man it is for", () => {
  it("is in the body of everyone he strikes, near by and across the room, with either fist and as he fells him, and no deeper than his sleeve", () => {
    const off: string[] = [];
    for (const id of people)
      for (const [x, points, fells, fist] of [[420, 6, null, 0], [880, 6, null, 1], [420, 9, "foe", 1], [600, 24, "last", 0], [600, 3, null, 1]] as const) {
        const { d, views } = stage(id, x);
        const a = d.rigs.get("augie")!;
        a.blows = fist;
        const blow = 150 + d.dash(1);
        d.blowAt = blow;
        d.blowOn = 1;
        d.playCard(7, 0);
        d.hit(1, points, 0, "augie", blow, 220 + stopOf(points, "medium"), fells);
        if (fells !== null) d.hp(1, "damage", 0, blow);
        // What lies on the floor he strikes with his fist straight down, between his feet.
        if (a.pose.at(blow) === "low") continue;
        const deep = inside(d, views, "augie", 1, blow);
        if (!(deep >= 4) || deep > OVERLAP_PX + 14) off.push(`${id} at ${x}, ${points} points${fells === null ? "" : ", felled"}: ${Math.round(deep)}`);
      }
    expect(people.length).toBeGreaterThan(150);
    expect(off).toEqual([]);
  });

  it("and theirs is in his", () => {
    const off: string[] = [];
    for (const id of people) {
      const { d, views } = stage(id, 600);
      if (d.rigs.get(1)!.weight === "small") continue;
      const blow = 400 + d.stepOut(1);
      d.blowAt = blow;
      d.actHits = 1;
      d.actStart(1, 0);
      d.hit("augie", 7, 0, 1, blow, 300);
      const deep = inside(d, views, 1, "augie", blow);
      if (!(deep >= 4) || deep > OVERLAP_PX + 14) off.push(`${id}: ${Math.round(deep)}`);
    }
    expect(off).toEqual([]);
  });
});

describe("where somebody's body begins", () => {
  // A trunk 100 wide and 400 tall, an arm held out at 300, a stick on the floor before him.
  const box = (x0: number, x1: number, y0: number, y1: number): number[] => [x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1];
  const o = outlineOf(new Float32Array([...box(0, 100, 0, 400), ...box(-120, 0, 290, 310), ...box(-180, 0, 0, 8)]), null, 4);
  it("is his trunk and not the arm or the stick before it", () => {
    for (const up of [4, 200, 300, 390]) expect(beginsAt(o, up, -1)).toBeCloseTo(0, -1);
    expect(beginsAt(o, 300, 1)).toBeCloseTo(100, -1);
  });
  it("is there for a fist over his head too", () => {
    expect(beginsAt(o, 700, -1)).toBeCloseTo(0, -1);
  });
  it("ends with whatever is furthest out between two heights", () => {
    expect(endsAt(o, 250, 350, -1)).toBeCloseTo(-120, -1);
    expect(endsAt(o, 100, 200, -1)).toBeCloseTo(0, -1);
    expect(endsAt(o, 500, 600, -1)).toBeNull();
  });
  it("is found in the body somebody is drawn in", () => {
    const rag = outlineIn(bodyOf("char.ragpicker.idle")!, "hit", -1);
    expect(beginsAt(rag, 0.74 * bodyOf("char.ragpicker.idle")!.tall, -1)).not.toBeNull();
  });
});
