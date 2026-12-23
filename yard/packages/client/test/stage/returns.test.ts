// Two leftovers of the second pass's look (notes/motion.notes.md, "Left, worst first" 3 and 4), on the real paintings'
// geometry (art-geometry.ts): Augie getting up from one knee into a step that faces the other way turned and rose in one
// cut, 34 px of head in a frame; the Mugger's attack painting back to his idle sheared the idle 19 degrees on its first
// frame (his head proxy, the alpha's top, is the pipe he holds up). The owner, 2026-12-07 (BRIEF 5.16): "reaction
// animations for when they're being hit ... and the same for attacking"; BRIEF 5.13: nothing pops.

import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { ActorView } from "../../src/stage/actors.ts";
import type { DirectorEnv, Rig, Who } from "../../src/stage/director.ts";
import { Director } from "../../src/stage/director.ts";
import type { Sample } from "../../src/stage/rig.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { GEO, realArt, realView } from "./art-geometry.ts";

const DEG = Math.PI / 180;
const FRAME = 1000 / 60;

beforeAll(async () => {
  await realArt(noir.content);
});

/** Augie at 400 in `pose`, and `id` at 900, both 340 px tall, with their real paintings. */
function stage(id: string, role: string, pose: string): { readonly d: Director; readonly views: ReadonlyMap<Who, ActorView> } {
  const views = new Map<Who, ActorView>([
    ["augie", realView("augie", "augie")],
    [1, realView(id, role)],
  ]);
  let d: Director | null = null;
  const rigOf = (who: Who): Rig => d!.rigs.get(who)!;
  const env: DirectorEnv = {
    playPose: () => "book",
    attackOf: () => ({ how: "fist", hits: 1 }),
    playTarget: () => null,
    hasArt: () => true,
    painted: (who, p) => views.get(who)?.hasArt(p) === true,
    front: (who, p) => views.get(who)?.front(rigOf(who), p) ?? null,
    endUp: (who, p) => views.get(who)?.endUp(rigOf(who), p) ?? null,
    head: (who, p) => views.get(who)?.headIn(rigOf(who), p) ?? null,
  };
  d = new Director(env);
  const scene: StageScene = {
    width: 1440,
    height: 900,
    act: 1,
    caseId: "c",
    plateKey: "bg/case/c",
    raining: false,
    picture: { x: 0, y: 0, w: 1440, h: 810 },
    unit: 810,
    bandTop: 654,
    mirror: false,
    floor: 590,
    augie: { feet: { x: 400, y: 590 }, height: 340, pose },
    enemies: [{ uid: 1, id, role, feet: { x: 900, y: 590 }, height: 340, slotWidth: 160 }],
    people: [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
  d.place(scene, 0);
  return { d, views };
}

const look = (d: Director, who: Who, t: number): Sample => sample(d.rigs.get(who)!, t, { now: 0, reduced: false, drunk: 0, idles: false, level: "light", scale: 1 });

/** The largest move of a figure's head as drawn (actors.ts `crown`) from one 60 Hz frame to the next over [t0, t1]. */
function headStep(d: Director, who: Who, v: ActorView, t0: number, t1: number): number {
  let most = 0;
  let was: { x: number; y: number } | null = null;
  for (let t = t0; t <= t1; t += FRAME) {
    const c = v.crown(look(d, who, t), d.rigs.get(who)!)!;
    if (was !== null) most = Math.max(most, Math.hypot(c.x - was.x, c.y - was.y));
    was = c;
  }
  return most;
}

describe("the second pass's leftovers", () => {
  it("brings Augie up from one knee facing as he knelt, then turns him into a step that faces the other way", () => {
    for (const pose of Object.keys(GEO.characters["augie"]!.poses).filter((p) => p.endsWith(".left"))) {
      const { d, views } = stage("goon", "minion", pose);
      // A blow of 16 that gets through puts him on one knee (his stagger).
      d.hit("augie", 16, 0, 1, 300, 360);
      expect(look(d, "augie", 301).pose, pose).toBe("stagger");
      const a = d.rigs.get("augie")!;
      const settled = a.pose.settledAt();
      // He is up in the step's own painting's right-facing twin before he faces left.
      const shown = new Set<string>();
      for (let t = 300; t <= settled + 50; t += FRAME) shown.add(look(d, "augie", t).pose);
      // At a door he waits with his eyes on it, and puts his shoulder or his foot to it only as a symbol lands.
      const waits = pose.replace(/^(boot|force)(?=\.)/, "look");
      expect([...shown], pose).toEqual(["stagger", waits.slice(0, -".left".length), waits]);
      // His head moves a few pixels a frame all the way (the cut into the stagger is a cut by design).
      expect(headStep(d, "augie", views.get("augie")!, 300 + FRAME, settled + 100), pose).toBeLessThan(12);
    }
  });

  it("shears no painting more than a man's lean into a blow on its way back to rest, and slides it the rest of the way", () => {
    // Every enemy's blow painting back to its idle (the Mugger's attack 19 degrees, Benny's 18, the Mack's 17).
    for (const [id, c] of Object.entries(GEO.characters)) {
      if (id === "augie" || c.poses["attack"] === undefined || c.poses["idle"] === undefined) continue;
      const { d, views } = stage(id, "minion", "idle");
      const r = d.rigs.get(1)!;
      // Straight from its attack painting to its idle, blended as after a blow (director.ts `hit`).
      r.pose.cut(100, "attack").cut(400, "idle", 300);
      const s = look(d, 1, 400);
      const back = views.get(1)!.returning(s, (views.get(1) as unknown as { arts: Map<string, never> }).arts.get("idle")!, d.rigs.get(1)!.height / Math.max(1, c.poses["idle"]!.bottom - c.poses["idle"]!.top));
      expect(Math.abs(back.lean), id).toBeLessThanOrEqual(8 * DEG + 1e-9);
      // Its head stands over where the attack painting had it on the first frame back (its height as near as a quarter's
      // stretch takes it).
      const was = views.get(1)!.crown({ ...s, pose: "attack", from: null }, r)!;
      const now = views.get(1)!.crown(s, r)!;
      expect(Math.abs(now.x - was.x), id).toBeLessThan(1);
      // And comes home a few pixels a frame.
      expect(headStep(d, 1, views.get(1)!, 400, 800), id).toBeLessThan(12);
    }
  });

  // Regression (the fight filmed, 2026-12-23): one whose blow is painted stood still and then had struck, for only a blow
  // done by the joints had a wind-up.
  it("draws a man back for a blow that is painted, until it lands", () => {
    const { d, views } = stage("goon", "minion", "idle");
    d.blowAt = 240;
    d.actStart(1, 0);
    const winds = (t: number) => views.get(1)!.stance(d.rigs.get(1)!, look(d, 1, t), () => true)!.winds;
    expect(winds(120)).toMatchObject({ pose: "attack" });
    expect(winds(230)!.at).toBeGreaterThan(winds(120)!.at);
    d.hit("augie", 4, 0, 1, 240, 300);
    expect(winds(241)).toBeNull();
  });
});
