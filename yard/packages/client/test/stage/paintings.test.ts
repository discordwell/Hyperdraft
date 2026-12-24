// The paintings art top-up 4 added to the fight stage (the owner, 2026-12-07, BRIEF 5.16: "reaction animations for when
// they're being hit ... and the same for attacking"): a contact frame for each figure that paints its attack as a raise,
// Augie's guard and stagger, Big Sal's and the Peacoat's falls, Ashworth's second attack. Each is read from the finals'
// manifest and the files on disk (resolve.ts `morePoses`), and a figure without one moves exactly as it did before: the
// tests below take each new pose out of a manifest and compare every rig sample and mark with a stage that knows none.

import { beforeAll, describe, expect, it } from "vitest";
import { Texture } from "pixi.js";
import type { HowDone } from "@yard/core";
import { noir } from "@yard/content-noir";
import { initAssets, morePoses, resolveAsset } from "../../src/shared/assets/resolve.ts";
import { AUGIE_POSES, artIdOf } from "../../src/shared/assets/catalog.ts";
import { ACT_LEAD, BOSS_LANDS_MS, STAGGER_AT, stopOf } from "../../src/shared/theme/weight.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView, posesOf } from "../../src/stage/actors.ts";
import type { DirectorEnv, Fx, Rig, Who } from "../../src/stage/director.ts";
import { BLEND, CLASS, Director, FALL_MS, RAISE_MS, RECOVER_HOLD, REACH, own } from "../../src/stage/director.ts";
import type { Spot } from "../../src/stage/effects.ts";
import { FxLayer } from "../../src/stage/effects.ts";
import type { Sample } from "../../src/stage/rig.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";

const DEG = Math.PI / 180;

/** The figures art top-up 4 painted a contact frame for (its notes' list), and how each one's blow is thrown. */
const RAISERS: readonly { readonly id: string; readonly role: string; readonly how: HowDone }[] = [
  { id: "hale", role: "boss", how: "club" },
  { id: "yard_bull", role: "minion", how: "club" },
  { id: "flatfoot", role: "minion", how: "club" },
  { id: "benny", role: "elite", how: "club" },
  { id: "benny_lusk", role: "elite", how: "club" },
  { id: "picket_captain", role: "caller", how: "club" },
  { id: "sandhog", role: "honest man", how: "club" },
  { id: "bootlegger", role: "bruiser", how: "bottle" },
  { id: "deep_shift", role: "minion", how: "club" },
  // Art top-up 5's.
  { id: "chorister", role: "support", how: "club" },
  { id: "bookkeeper", role: "rival of a step", how: "club" },
  { id: "professor", role: "elite", how: "club" },
  { id: "penhallow", role: "elite", how: "knife" },
  { id: "dunne", role: "boss", how: "club" },
];

/** The heavies art top-up 4 and 5 painted a fall for (no boss: a boss's defeat painting was there before). */
const FALLERS: readonly string[] = ["big_sal", "peacoat", "bouncer", "picket_captain", "gus", "penhallow", "sandhog"];
/** The figures art top-up 5 painted a recover for: the frame between the hit painting and rest. */
const RECOVERERS: readonly string[] = ["goon", "mugger", "pickpocket"];

/** Each figure's poses in the finals' manifest as art top-up 5 left it (final/B/manifest.json), and the new ones. */
const POSES: Readonly<Record<string, readonly string[]>> = {
  augie: [...AUGIE_POSES, "lips.left", "guard", "stagger"],
  hale: ["idle", "attack1", "attack2", "hit", "defeat", "contact"],
  dunne: ["idle", "attack1", "attack2", "hit", "defeat", "contact"],
  ...Object.fromEntries(RAISERS.filter((r) => r.role !== "boss").map((r) => [r.id, ["idle", "attack", "hit", "contact", ...(FALLERS.includes(r.id) ? ["defeat"] : [])]])),
  big_sal: ["idle", "attack", "hit", "defeat"],
  peacoat: ["idle", "attack", "hit", "defeat"],
  bouncer: ["idle", "attack", "hit", "defeat"],
  gus: ["idle", "attack", "hit", "defeat"],
  ashworth: ["idle", "attack", "hit", "attack2", "defeat"],
  butler: ["idle", "attack", "hit"],
  ...Object.fromEntries(RECOVERERS.map((id) => [id, ["idle", "attack", "hit", "recover"]])),
};

/**
 * The manifest and status sync-art.ts writes, less `drop` from the manifest's list (`listed`) or from the disk (`file`):
 * from the painting the figure is drawn as (catalog.ts ART_OF; every figure its own since art top-up 4).
 */
async function art(drop: { readonly id: string; readonly pose: string; readonly from: "listed" | "file" } | null = null): Promise<void> {
  const char = (id: string, poses: readonly string[]) => ({ height: 0.42, canvas: [600, 800], baseline: 796, anchor: 300, facing: id === "augie" ? "right" : "left", poses });
  const gone = (from: "listed" | "file", id: string, p: string) => drop?.from === from && artIdOf(drop.id) === id && drop.pose === p;
  const listed = (id: string) => POSES[id]!.filter((p) => !gone("listed", id, p));
  const manifest = { stage: { spritePxPerUnit: 1000 }, characters: Object.fromEntries(Object.keys(POSES).map((id) => [id, char(id, listed(id))])), backgrounds: {} };
  const real: Record<string, string> = {};
  for (const [id, poses] of Object.entries(POSES)) for (const p of poses) if (!gone("file", id, p)) real[`char.${id}.${p}`] = `char.${id}.${p}.webp`;
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => manifest);
}

type Cast = { readonly uid: number; readonly id: string; readonly role?: string; readonly x?: number; readonly height?: number };

function scene(cast: readonly Cast[]): StageScene {
  return {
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
    augie: { feet: { x: 400, y: 590 }, height: 340, pose: "idle" },
    enemies: cast.map((c, i) => ({ uid: c.uid, id: c.id, role: c.role ?? "minion", feet: { x: c.x ?? 900 + 160 * i, y: 590 }, height: c.height ?? 340, slotWidth: 160 })),
    people: [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
}

/**
 * A stage whose figures have the paintings the loaded art lists (`painted`, as app.ts reads them off the loaded views,
 * which load `posesOf`), or a stage that knows none (`painted` absent: the stage before art top-up 4).
 */
function stage(cast: readonly Cast[], o: { readonly painted: boolean; readonly how?: HowDone; readonly hits?: number; readonly guards?: boolean; readonly level?: "light" | "lively"; readonly reduced?: boolean; readonly views?: ReadonlyMap<Who, ActorView>; readonly joints?: readonly string[] }): Director {
  let d: Director | null = null;
  const env: DirectorEnv = {
    playPose: () => "book",
    attackOf: () => ({ how: o.how ?? "club", hits: o.hits ?? 1 }),
    playTarget: () => null,
    hasArt: () => true,
    guards: () => o.guards ?? false,
    // Where each painting's head is, as app.ts reads it off the loaded views (actors.ts `headIn`).
    ...(o.views !== undefined ? { head: (who: Who, pose: string) => o.views?.get(who)?.headIn(d!.rigs.get(who)!, pose) ?? null } : {}),
    ...(o.painted
      ? {
          ...(o.joints !== undefined ? { jointed: (_: Who, pose: string) => o.joints!.includes(pose) } : {}),
          painted: (who: Who, pose: string) => {
            const r = d?.rigs.get(who);
            return r !== undefined && posesOf(r.id, r.role).includes(pose);
          },
        }
      : {}),
  };
  d = new Director(env);
  d.level = o.level ?? "light";
  d.reduced = o.reduced ?? false;
  d.place(scene(cast), 0);
  return d;
}

const rig = (d: Director, who: Who): Rig => d.rigs.get(who)!;
const look = (d: Director, who: Who, t: number, reduced = false): Sample => sample(rig(d, who), t, { now: 0, reduced, drunk: 0, idles: false, level: reduced ? "off" : d.level, scale: 1 });

/** Every rig's sample and every mark, every 8 ms over the first two seconds: what the stage draws, as data. */
function record(d: Director): string {
  const out: unknown[] = [];
  for (let t = 0; t <= 2000; t += 8) {
    const figs = [...d.rigs.keys()].map((w) => [w, look(d, w, t, d.reduced)]);
    out.push([t, figs, d.punchAt(t), d.punchDownAt(t)]);
  }
  out.push(d.fx);
  return JSON.stringify(out);
}

/**
 * An enemy's act with one blow on Augie, timed as the store times it (its class's lead, and its step out of the row when
 * its blow cannot reach him from its slot): the wind-up through the lead, the hit on its cue.
 */
function blow(d: Director, uid: number, amount: number, absorbed = 0, at = 0): { readonly t: number; readonly hs: number; readonly dur: number } {
  const r = rig(d, uid);
  const t = at + ACT_LEAD[r.weight] + d.stepOut(uid);
  d.blowAt = t;
  d.actHits = 1;
  d.actStart(uid, at);
  const hs = stopOf(amount, r.weight);
  const dur = 220 + hs;
  d.hit("augie", amount, absorbed, uid, t, dur);
  d.actEnd(uid, t + dur);
  return { t, hs, dur };
}

/** Augie's blow on an enemy that kills it, and its fall in the deaths after. */
function kill(d: Director, uid: number): number {
  d.hit(uid, 12, 0, "augie", 300, 300);
  d.hp(uid, "damage", 0, 300);
  d.defeat(uid, "killed", 600);
  return 600;
}

beforeAll(async () => {
  await art();
});

describe("a raise painter's contact painting", () => {
  it("shows the raise through the wind-up and the contact painting on the frame its damage number shows, held through the hit pause", async () => {
    await art();
    for (const p of RAISERS) {
      const d = stage([{ uid: 1, id: p.id, role: p.role }], { painted: true, how: p.how });
      const raise = p.role === "boss" ? "attack1" : "attack";
      const { t, hs, dur } = blow(d, 1, 12);
      // The raise for the blow's last 220 ms at most (it steps out of the row in its idle first).
      expect(look(d, 1, Math.max(1, t - RAISE_MS + 1)).pose, p.id).toBe(raise);
      expect(look(d, 1, t).pose, p.id).toBe("contact");
      expect(look(d, 1, t + hs - 1).pose, p.id).toBe("contact");
      // Then it recovers: home and in its rest painting by the end of the hit's window.
      expect(look(d, 1, t + dur).pose, p.id).toBe("idle");
      // Not a chop over the painting: it strikes as a blow, and its mark stands at the weapon's end; a thrown bottle's
      // where it lands, on Augie.
      const mark = d.fx.find((f) => f.kind === "impact") as { by?: Who } | undefined;
      expect(mark?.by, p.id).toBe(p.how === "bottle" ? undefined : 1);
      if (p.how !== "bottle") expect(look(d, 1, t - 41).pose, p.id).toBe(raise);
    }
  });

  it("raises a thrown bottle through the wind-up and shows the empty hand from the moment it leaves, before the bottle lands", async () => {
    await art();
    const d = stage([{ uid: 1, id: "bootlegger", role: "bruiser" }], { painted: true, how: "bottle" });
    const { t } = blow(d, 1, 8);
    const bottle = d.fx.find((f) => f.kind === "bottle")!;
    expect(look(d, 1, bottle.t0 - 1).pose).toBe("attack");
    expect(look(d, 1, bottle.t0).pose).toBe("contact");
    expect(bottle.t1).toBe(t);
  });

  it("raises again between two blows of one act and lands each in the contact painting (Hale's Harrow Remembers)", async () => {
    await art();
    const d = stage([{ uid: 1, id: "hale", role: "boss" }], { painted: true, hits: 2 });
    d.actStart(1, 0);
    const lead = ACT_LEAD.boss;
    const hs = stopOf(12, "boss");
    const dur = 220 + hs;
    d.hit("augie", 12, 0, 1, lead, dur);
    d.hit("augie", 12, 0, 1, lead + dur, dur);
    expect(look(d, 1, lead).pose).toBe("contact");
    expect(look(d, 1, lead + hs + 60).pose).toBe("attack2");
    expect(look(d, 1, lead + dur).pose).toBe("contact");
  });

  it("puts the mark of a contact blow where the painting's weapon ends, on its victim when it ends short, and keeps it there", () => {
    // A contact painting reaching 260 px ahead of its feet, its end 500 px up a 800 px canvas, drawn at a third.
    const contact: PoseArt = { texture: Texture.WHITE, top: 0, bottom: 796, left: 40, right: 560, feetX: 300, headLeft: 260, headRight: 360, ends: { left: 296, right: 400 }, width: 600, height: 800, mask: null, placed: null, poseScale: 1, status: "real" };
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
    inner.arts.set("idle", contact).set("contact", contact);
    inner.idle = contact;
    const r = { who: 1, kind: "fighter", side: -1, height: 796 / 3, clip: null } as unknown as Rig;
    const s = { x: 900, y: 590, ground: 590, rotation: 0, skew: 0, body: null, sx: 1, sy: 1, pose: "contact", from: null, ink: false, flash: false, drain: 0, pool: 0, value: 1, rim: 0, alpha: 1, lie: 0 } as Sample;
    const tip = v.tip(s, r)!;
    expect(tip.x).toBeCloseTo(900 - 260 / 3, 3);
    expect(tip.y).toBeCloseTo(590 - 500 / 3, 3);
    // The star's middle is at the tip on its first frame, and stays put as the striker draws back.
    const fx = new FxLayer();
    const augie: Spot = { x: 400, feetY: 590, chestY: 386, headY: 284, front: 460, width: 120, height: 340, side: 1, tip: null };
    const mark: Fx = { kind: "impact", who: "augie", t0: 0, t1: 200, high: 0.62, size: 26, kill: false, toward: -1, by: 1 };
    const starAt = (t: number, striker: Spot) => {
      fx.draw(t, [mark], new Map<Who, Spot>([["augie", augie], [1, striker]]), { width: 1440, height: 900 }, false);
      const fills = (fx as unknown as { lines: { context: { instructions: { action: string; data: { path: { bounds: { minX: number; maxX: number; minY: number; maxY: number } } } }[] } } }).lines.context.instructions.filter((i) => i.action === "fill");
      const b = fills[0]!.data.path.bounds;
      return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
    };
    // Reaching into Augie (his front at 460): the star's middle at the weapon's end, kept there as the striker draws back.
    const near = { x: 440, y: tip.y };
    const striker: Spot = { x: 900, feetY: 590, chestY: 430, headY: 350, front: 860, width: 170, height: 265, side: -1, tip: near };
    const first = starAt(10, striker);
    expect(Math.abs(first.x - near.x)).toBeLessThan(4);
    expect(Math.abs(first.y - near.y)).toBeLessThan(4);
    const later = starAt(90, { ...striker, x: 960, tip: { x: near.x + 60, y: near.y } });
    expect(Math.abs(later.x - first.x)).toBeLessThan(4);
    // From across the room (the weapon ends at 813, Augie's front at 460): on Augie's front at the weapon's height, not
    // in the air (the paintings stage's strips: Benny Lusk's star hung 600 px short of Augie).
    const far = new FxLayer();
    far.draw(10, [{ ...mark }], new Map<Who, Spot>([["augie", augie], [1, { ...striker, tip }]]), { width: 1440, height: 900 }, false);
    const fills = (far as unknown as { lines: { context: { instructions: { action: string; data: { path: { bounds: { minX: number; maxX: number; minY: number; maxY: number } } } }[] } } }).lines.context.instructions.filter((i) => i.action === "fill");
    const b = fills[0]!.data.path.bounds;
    expect(Math.abs((b.minX + b.maxX) / 2 - augie.front)).toBeLessThan(4);
    expect(Math.abs((b.minY + b.maxY) / 2 - tip.y)).toBeLessThan(4);
  });
});

describe("Augie's guard", () => {
  it("shows on a hit Block stops whole and never on one that gets through, whole or in part", async () => {
    await art();
    const blocked = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
    const b = blow(blocked, 9, 7, 7);
    const hold = stopOf(7, "medium", { whole: true }) + CLASS.medium.hold;
    expect(look(blocked, "augie", b.t).pose).toBe("guard");
    expect(look(blocked, "augie", b.t).flash).toBe(false);
    expect(look(blocked, "augie", b.t + hold - 1).pose).toBe("guard");
    expect(look(blocked, "augie", b.t + hold).pose).toBe("idle");
    for (const absorbed of [0, 3]) {
      const open = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
      const h = blow(open, 9, 7, absorbed);
      for (let u = 0; u < 2000; u += 8) expect(look(open, "augie", u).pose, `${absorbed} ${u}`).not.toBe("guard");
      expect(look(open, "augie", h.t).pose).toBe("hurt");
    }
  });

  it("goes up when a Block card is played, and down when the play ends", async () => {
    await art();
    const d = stage([{ uid: 9, id: "goon" }], { painted: true, guards: true });
    d.playCard(3, 0);
    d.block("augie", 5, 140);
    d.playEnd(500);
    expect(look(d, "augie", 0).pose).toBe("guard");
    expect(look(d, "augie", 499).pose).toBe("guard");
    expect(look(d, "augie", 500).pose).toBe("idle");
    // Settling into his guard the whole play, not standing frozen in it.
    for (let u = 17; u < 500; u += 17) expect(Math.abs(look(d, "augie", u).x - look(d, "augie", u - 17).x) + Math.abs(look(d, "augie", u).y - look(d, "augie", u - 17).y), String(u)).toBeGreaterThan(0.05);
    // Another skill keeps its own painting, and he settles in it too (the paintings stage: a read stood still 300 ms).
    const other = stage([{ uid: 9, id: "goon" }], { painted: true, guards: false });
    other.playCard(3, 0);
    other.playEnd(600);
    expect(look(other, "augie", 0).pose).toBe("book");
    for (let u = 17; u < 600; u += 17) expect(Math.abs(look(other, "augie", u).y - look(other, "augie", u - 17).y), String(u)).toBeGreaterThan(0.01);
  });
});

describe("Augie's stagger", () => {
  it("puts him on one knee for a hit of 15 or more that gets through, and in his hurt painting for less", async () => {
    await art();
    for (const [amount, absorbed, want] of [
      [STAGGER_AT, 0, "stagger"],
      [22, 0, "stagger"],
      [STAGGER_AT - 1, 0, "hurt"],
      [20, 6, "hurt"],
    ] as const) {
      const d = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
      const h = blow(d, 9, amount, absorbed);
      expect(look(d, "augie", h.t).pose, `${amount} ${absorbed}`).toBe(want);
    }
  });

  it("is the last frame of a loss: he falls to one knee from where he stood, and the stage closes on him", async () => {
    await art();
    const d = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
    const h = blow(d, 9, 9);
    d.hp("augie", "damage", 0, h.t);
    const end = h.t + h.dur;
    d.encounterEnded("loss", end);
    expect(look(d, "augie", end)).toMatchObject({ pose: "stagger", from: { pose: "hurt", left: 1, fall: true } });
    expect(look(d, "augie", end + FALL_MS / 2).from!.left).toBeGreaterThan(0.5);
    expect(look(d, "augie", end + FALL_MS).from).toBeNull();
    expect(look(d, "augie", end + 1500).pose).toBe("stagger");
    // As drawn: his stagger's head is 507 px up his 815 px canvas and his hurt's 737 (final/B); the fall starts the
    // stagger stretched to the hurt painting's height, within half again.
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt> };
    const hurt: PoseArt = { texture: Texture.WHITE, top: 811 - 737, bottom: 811, left: 200, right: 600, feetX: 360, headLeft: 420, headRight: 500, ends: { left: 400, right: 400 }, width: 737, height: 815, mask: null, placed: null, poseScale: 1, status: "real" };
    const stagger: PoseArt = { ...hurt, top: 811 - 507, headLeft: 440, headRight: 520 };
    inner.arts.set("hurt", hurt).set("stagger", stagger);
    expect(v.returning(look(d, "augie", end), stagger, 1).sy).toBeCloseTo(737 / 507, 2);
    expect(d.fx.some((f) => f.kind === "dust" && f.who === "augie" && f.t0 === end + FALL_MS)).toBe(true);
    expect(d.fx.some((f) => f.kind === "iris")).toBe(true);
    // A blow of 15 or more that kills him keeps him on his knee into the loss.
    const big = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
    const k = blow(big, 9, 18);
    big.hp("augie", "damage", 0, k.t);
    expect(look(big, "augie", k.t + k.dur - 1).pose).toBe("stagger");
    // He sags on through the loss until the ink closes, never frozen on his knee.
    const lost = k.t + k.dur + 200;
    big.encounterEnded("loss", lost);
    for (let u = k.t + 220; u < lost + 300; u += 33) expect(rig(big, "augie").squash.at(u + 33), String(u)).toBeGreaterThan(rig(big, "augie").squash.at(u) + 1e-4);
  });

  it("gets up from one knee into his rest painting from where his head was, with no jump", async () => {
    await art();
    const d = stage([{ uid: 9, id: "goon" }], { painted: true, how: "fist" });
    const h = blow(d, 9, 16);
    // As the Goon turns for home.
    const back = h.t + h.dur;
    expect(look(d, "augie", back - 1).pose).toBe("stagger");
    const s = look(d, "augie", back);
    expect(s).toMatchObject({ pose: "idle", from: { pose: "stagger", left: 1, fall: false } });
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt> };
    const idle: PoseArt = { texture: Texture.WHITE, top: 811 - 790, bottom: 811, left: 200, right: 540, feetX: 360, headLeft: 360, headRight: 430, ends: { left: 400, right: 400 }, width: 737, height: 815, mask: null, placed: null, poseScale: 1, status: "real" };
    const stagger: PoseArt = { ...idle, top: 811 - 507, headLeft: 440, headRight: 520 };
    inner.arts.set("idle", idle).set("stagger", stagger);
    // Starting at two thirds of his height (his knee is at 64%), not a fifth short, which jumped 16% of him in a frame.
    expect(v.returning(s, idle, 1).sy).toBeCloseTo(1 / 1.5, 3);
  });
});

describe("the heavies' falls (Big Sal's and the Peacoat's, and art top-up 5's)", () => {
  it("shows the defeat painting at the kill, falling into it, with dust and a heavy's stage shake as it lands", async () => {
    await art();
    for (const id of FALLERS) {
      const d = stage([{ uid: 1, id, role: "elite", height: 400 }], { painted: true });
      const t = kill(d, 1);
      expect(look(d, 1, t - 1).pose, id).toBe("hit");
      expect(look(d, 1, t), id).toMatchObject({ pose: "defeat", from: { pose: "hit", fall: true }, ink: false });
      const land = t + FALL_MS;
      expect(look(d, 1, land).from, id).toBeNull();
      expect(rig(d, 1).squash.at(land), id).toBeCloseTo(0.07, 3);
      expect(d.fx.some((f) => f.kind === "dust" && f.who === 1 && f.t0 === land), id).toBe(true);
      expect(d.punchDownAt(land), id).toBeCloseTo(CLASS.heavy.punch, 3);
      // He lies there in his colours for half a second, then in the dark, as long as the fight goes on.
      expect(look(d, 1, land + 460), id).toMatchObject({ pose: "defeat", ink: false, drain: 0, value: 1 });
      d.prune(60_000);
      expect(look(d, 1, 60_000), id).toMatchObject({ pose: "defeat", ink: false, drain: 0, alpha: 1 });
      expect(look(d, 1, 60_000).value, id).toBeLessThan(0.6);
    }
  });

  // Her Mark 4c (W13): Graves is the butler's painting (catalog.ts ART_OF), which has no fall (`char.butler.defeat`, for
  // the art run): he loads the butler's three paintings and dies in his hit painting, as any figure without a defeat.
  it("kills Graves in the butler's hit painting, the butler's poses his and no fall", async () => {
    await art();
    expect(posesOf("graves", "elite")).toEqual(["idle", "attack", "hit"]);
    expect(resolveAsset("char/graves/hit", 3)).toMatchObject({ status: "real", url: "art/B/char.butler.hit.webp" });
    const d = stage([{ uid: 1, id: "graves", role: "elite" }], { painted: true });
    const t = kill(d, 1);
    expect(look(d, 1, t).pose).toBe("hit");
    expect(look(d, 1, t + FALL_MS).pose).not.toBe("defeat");
  });

  it("changes no kill of a figure without a defeat painting: a Goon, and each heavy without its own", async () => {
    await art();
    const goon = (painted: boolean) => {
      const d = stage([{ uid: 1, id: "goon" }], { painted });
      kill(d, 1);
      return record(d);
    };
    expect(goon(true)).toBe(goon(false));
    for (const id of FALLERS) {
      await art({ id, pose: "defeat", from: "listed" });
      const run = (painted: boolean) => {
        const d = stage([{ uid: 1, id, role: "elite" }], { painted });
        kill(d, 1);
        return record(d);
      };
      expect(run(true), id).toBe(run(false));
      expect(look((() => {
        const d = stage([{ uid: 1, id, role: "elite" }], { painted: true });
        kill(d, 1);
        return d;
      })(), 1, 700).pose, id).toBe("hit");
    }
  });

  it("falls a boss into its defeat painting the same way, and he stays lying there as the light goes off him", async () => {
    // A boss's defeat painting was there before art top-up 4; the fall into it from the hit painting is new.
    await art();
    const d = stage([{ uid: 1, id: "hale", role: "boss" }], { painted: true });
    const t = kill(d, 1);
    // He hangs in his hit painting first.
    expect(look(d, 1, t + BOSS_LANDS_MS / 2).pose).toBe("hit");
    expect(look(d, 1, t + BOSS_LANDS_MS - 200)).toMatchObject({ pose: "defeat", from: { fall: true } });
    expect(look(d, 1, t + 3000)).toMatchObject({ pose: "defeat", ink: false, drain: 0 });
    expect(rig(d, 1).value.at(t + 3000)).toBeLessThan(0.5);
  });

  // Regression (a film of a whole run, 2026-12-24): the biggest fall of an act was half a second of standing still and one cut.
  it("has a boss with a body of his own reel back and go down on his legs, and lie in his painting as the thud sounds", async () => {
    await art();
    const poses = (d: Director, t: number, till: number): string[] => [...new Set(Array.from({ length: Math.ceil(till / 20) }, (_, i) => look(d, 1, t + i * 20).pose))];
    const boss = stage([{ uid: 1, id: "hale", role: "boss" }], { painted: true, joints: ["reels", "goes"] });
    const x = look(boss, 1, 0).x;
    const t = kill(boss, 1);
    expect(poses(boss, t, BOSS_LANDS_MS + 200)).toEqual(["reels", "goes", "defeat"]);
    expect(look(boss, 1, t + BOSS_LANDS_MS - 1).pose).toBe("goes");
    expect(look(boss, 1, t + BOSS_LANDS_MS + 1)).toMatchObject({ pose: "defeat", from: null, ink: false, drain: 0 });
    expect(look(boss, 1, t + BOSS_LANDS_MS).x, "he gave ground").toBeGreaterThan(x + 20);
    // One of a room goes down at once, and goes with the light, in his own colours.
    const one = stage([{ uid: 1, id: "big_sal", role: "elite" }, { uid: 2, id: "goon" }], { painted: true, joints: ["reels", "goes"] });
    const at = kill(one, 1);
    expect(poses(one, at, 600)).toEqual(["goes", "defeat"]);
    for (let ms = 0; ms < 1000; ms += 50) expect(look(one, 1, at + ms)).toMatchObject({ ink: false, drain: 0 });
  });
});

// Her Mark 4b (W13): Act 2's kinds take the stage's fallbacks for the poses their paintings lack (the Deep Shift has no
// fall; the Diver no contact and no fall), and Act 2's Mayor Hale, drawn on Hale's art (catalog.ts ART_OF), moves as Hale.
describe("Act 2's new kinds' paintings", () => {
  it("strikes the Diver's blow as a man's and lets the Diver and the Deep Shift fall in their hit paintings", async () => {
    await art();
    const diver = stage([{ uid: 1, id: "diver", role: "support" }], { painted: true, how: "fist" });
    const { t } = blow(diver, 1, 7);
    expect(look(diver, 1, t).pose).toBe("attack");
    for (const [id, role] of [["diver", "support"], ["deep_shift", "bruiser"]] as const) {
      const d = stage([{ uid: 1, id, role }], { painted: true });
      kill(d, 1);
      expect(look(d, 1, 700).pose, id).toBe("hit");
    }
  });

  it("raises Act 2's Mayor Hale into Hale's contact painting and falls him into Hale's defeat painting", async () => {
    await art();
    const d = stage([{ uid: 1, id: "mayor_hale", role: "boss" }], { painted: true, how: "club" });
    const { t } = blow(d, 1, 12);
    expect(look(d, 1, t).pose).toBe("contact");
    const k = stage([{ uid: 1, id: "mayor_hale", role: "boss" }], { painted: true });
    const at = kill(k, 1);
    expect(look(k, 1, at + BOSS_LANDS_MS - 200)).toMatchObject({ pose: "defeat", from: { fall: true } });
  });
});

describe("Ashworth's second attack", () => {
  // Her Mark 4c (C10): Ashworth is the last boss. He was painted as an elite, his first blow `char.ashworth.attack` and
  // art top-up 4's reciting one `attack2`; as the boss, and his Reflection drawn on him, the first is his `attack1`
  // (catalog.ts POSE_FILE). Regression: the boss's `attack1` named a file nobody painted, so it drew in code.
  it("takes his two attack paintings by turns from blow to blow, his own and the reciting one", async () => {
    await art();
    for (const id of ["ashworth", "ashworths_reflection"]) {
      const d = stage([{ uid: 1, id, role: "boss" }], { painted: true, how: "knife" });
      const a = blow(d, 1, 10);
      const b = blow(d, 1, 10, 0, 1000);
      const c = blow(d, 1, 10, 0, 2000);
      expect([a, b, c].map((x) => look(d, 1, x.t).pose), id).toEqual(["attack1", "attack2", "attack1"]);
      expect(resolveAsset(`char/${id}/attack1`, 3), id).toMatchObject({ status: "real", url: "art/B/char.ashworth.attack.webp" });
      expect(resolveAsset(`char/${id}/attack2`, 3), id).toMatchObject({ status: "real", url: "art/B/char.ashworth.attack2.webp" });
    }
  });
});

describe("a figure whose manifest lacks a new pose", () => {
  /** Each new pose, and the move that shows it. */
  const MOVES: readonly { readonly id: string; readonly role: string; readonly pose: string; readonly run: (painted: boolean) => Director }[] = [
    ...RAISERS.map((p) => ({
      id: p.id,
      role: p.role,
      pose: "contact",
      run: (painted: boolean) => {
        const d = stage([{ uid: 1, id: p.id, role: p.role }], { painted, how: p.how, hits: p.id === "hale" ? 2 : 1 });
        blow(d, 1, 12);
        return d;
      },
    })),
    {
      id: "augie",
      role: "augie",
      pose: "guard",
      run: (painted) => {
        const d = stage([{ uid: 9, id: "goon" }], { painted, how: "fist", guards: true });
        d.playCard(3, 0);
        d.block("augie", 5, 140);
        d.playEnd(400);
        blow(d, 9, 7, 7, 600);
        return d;
      },
    },
    {
      id: "augie",
      role: "augie",
      pose: "stagger",
      run: (painted) => {
        const d = stage([{ uid: 9, id: "goon" }], { painted, how: "fist" });
        const h = blow(d, 9, 18);
        d.hp("augie", "damage", 0, h.t);
        d.encounterEnded("loss", h.t + h.dur);
        return d;
      },
    },
    // Ashworth's defeat painting was a new pose while he was an elite; the last boss's (Her Mark 4c) is a catalog pose.
    ...FALLERS.map((id) => ({
      id,
      role: "elite",
      pose: "defeat",
      run: (painted: boolean) => {
        const d = stage([{ uid: 1, id, role: "elite" }], { painted });
        kill(d, 1);
        return d;
      },
    })),
    ...RECOVERERS.map((id) => ({
      id,
      role: "minion",
      pose: "recover",
      run: (painted: boolean) => {
        const d = stage([{ uid: 1, id }], { painted });
        d.hit(1, 6, 0, "augie", 300, 300);
        return d;
      },
    })),
    // Ashworth's reciting `attack2` was a new pose while he was an elite; as the last boss (Her Mark 4c) it is a boss's
    // second attack, a catalog pose like any boss's, so no stage goes without it.
  ];

  it("moves exactly as a stage that knows no new painting, with the pose out of the manifest's list or its file off the disk", async () => {
    for (const m of MOVES) {
      await art();
      const all = record(m.run(true));
      const none = record(m.run(false));
      expect(all, `${m.id} ${m.pose} shows`).not.toBe(none);
      for (const from of ["listed", "file"] as const) {
        await art({ id: m.id, pose: m.pose, from });
        expect(morePoses(m.id), `${m.id} ${m.pose} ${from}`).not.toContain(m.pose);
        expect(posesOf(m.id, m.role), `${m.id} ${m.pose} ${from}`).not.toContain(m.pose);
        expect(record(m.run(true)), `${m.id} ${m.pose} ${from}`).toBe(none);
      }
    }
  });

  it("loads the new poses with a figure only where its manifest lists them and their files are on disk", async () => {
    await art();
    expect(posesOf("yard_bull", "minion")).toContain("contact");
    expect(posesOf("benny_lusk", "elite")).toContain("contact");
    expect(posesOf("augie", "augie")).toEqual(expect.arrayContaining(["guard", "stagger", "lips.left"]));
    expect(posesOf("big_sal", "elite")).toContain("defeat");
    expect(posesOf("goon", "minion")).toEqual(["idle", "attack", "hit", "recover"]);
    expect(posesOf("chorister", "support")).toContain("contact");
    expect(posesOf("gus", "elite")).toContain("defeat");
    expect(posesOf("ragpicker", "minion")).toEqual(["idle", "attack", "hit"]);
    await art({ id: "yard_bull", pose: "contact", from: "file" });
    expect(posesOf("yard_bull", "minion")).toEqual(["idle", "attack", "hit"]);
    await initAssets(noir.content, async () => null, async () => null);
    expect(posesOf("augie", "augie")).not.toContain("guard");
    await art();
  });

});

describe("the shadow", () => {
  // The fix stage's "left" (notes/motion.notes.md): the shadow's widening toward a lunge was never built.
  it("stretches the way a figure leans, toward a blow, and lies as before under one standing straight", () => {
    const idle: PoseArt = { texture: Texture.WHITE, top: 0, bottom: 340, left: 0, right: 180, feetX: 90, headLeft: 60, headRight: 120, ends: { left: 170, right: 170 }, width: 180, height: 340, mask: null, placed: null, poseScale: 1, status: "real" };
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null; shadow: { position: { x: number }; scale: { x: number } } };
    inner.arts.set("idle", idle);
    inner.idle = idle;
    const r = { who: 1, kind: "fighter", side: -1, height: 340, clip: null } as unknown as Rig;
    const at = (skew: number): Sample => ({ x: 900, y: 590, ground: 590, rotation: 0, skew, body: null, sx: 1, sy: 1, pose: "idle", from: null, ink: false, flash: false, drain: 0, pool: 0, value: 1, rim: 0, alpha: 1, lie: 0 });
    v.draw(r, at(0), { flash: null, ink: null }, 0);
    const rest = { x: inner.shadow.position.x, w: inner.shadow.scale.x };
    expect(rest.x).toBe(900);
    v.draw(r, at(-6 * DEG), { flash: null, ink: null }, 0);
    expect(inner.shadow.position.x).toBeLessThan(rest.x - 10);
    expect(inner.shadow.scale.x / rest.w).toBeCloseTo(1.25, 3);
    // Its back edge stays under the feet.
    expect(inner.shadow.position.x + inner.shadow.scale.x * 200).toBeCloseTo(rest.x + rest.w * 200, 3);
  });
});

/**
 * The Goon's, the Mugger's and the Pickpocket's paintings as final/B draws them (art top-up 5), in texture px, read the
 * way actors.ts reads each at load (the alpha's top, left and right, its head's left and right): top, left, right, head
 * left, head right. The anchor and the baseline are the manifest's.
 */
const DRAWN: Readonly<Record<string, { readonly anchor: number; readonly baseline: number; readonly canvas: readonly [number, number]; readonly poses: Readonly<Record<string, readonly [number, number, number, number, number]>> }>> = {
  goon: { anchor: 300, baseline: 794, canvas: [710, 798], poses: { idle: [3.1, 127.8, 508.1, 249.4, 411.5], attack: [137.2, 3.1, 576.7, 3.1, 436.4], hit: [24.9, 174.6, 707.6, 180.8, 685.8], recover: [28.1, 134.0, 601.6, 268.1, 486.3] } },
  mugger: { anchor: 265, baseline: 803, canvas: [621, 807], poses: { idle: [12.6, 34.7, 422.4, 53.6, 233.3], attack: [198.6, 3.2, 602.1, 261.6, 431.9], hit: [3.2, 132.4, 617.9, 245.9, 491.8], recover: [37.8, 113.5, 476.0, 129.2, 349.9] } },
  pickpocket: { anchor: 260, baseline: 794, canvas: [601, 798], poses: { idle: [3.1, 53.0, 464.5, 59.2, 374.1], attack: [190.1, 43.6, 598.5, 168.3, 508.1], hit: [96.6, 3.1, 476.9, 34.3, 470.7], recover: [49.9, 59.2, 470.7, 205.7, 402.1] } },
};

/** A figure's view with its paintings measured as `DRAWN` has them. */
function drawnView(id: string): ActorView {
  const g = DRAWN[id]!;
  const v = new ActorView();
  const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
  for (const [pose, [top, left, right, headLeft, headRight]] of Object.entries(g.poses))
    inner.arts.set(pose, { texture: Texture.WHITE, top, bottom: g.baseline, left, right, feetX: g.anchor, headLeft, headRight, ends: { left: 400, right: 400 }, width: g.canvas[0], height: g.canvas[1], mask: null, placed: null, poseScale: 1, status: "real" });
  inner.idle = inner.arts.get("idle")!;
  return v;
}

/** The largest move of a figure's head (actors.ts `crown`) from one 60 Hz frame to the next over [t0, t1], on the canvas and against its feet. */
function headSteps(d: Director, who: Who, v: ActorView, t0: number, t1: number): { readonly head: number; readonly onFeet: number } {
  let head = 0;
  let onFeet = 0;
  let was: { x: number; y: number; fx: number; fy: number } | null = null;
  for (let t = t0; t <= t1; t += 1000 / 60) {
    const s = look(d, who, t);
    const c = v.crown(s, rig(d, who))!;
    const now = { x: c.x, y: c.y, fx: s.x, fy: s.y };
    if (was !== null) {
      head = Math.max(head, Math.hypot(now.x - was.x, now.y - was.y));
      onFeet = Math.max(onFeet, Math.hypot(now.x - now.fx - (was.x - was.fx), now.y - now.fy - (was.y - was.fy)));
    }
    was = now;
  }
  return { head, onFeet };
}

// The owner, 2026-12-07 (BRIEF 5.16): "reaction animations for when they're being hit ... and the same for attacking".
// Art top-up 5 painted the frame between the hit painting and rest for the three Act 1 regulars; before it the hit
// painting cut back to rest, and the head moved 13 to 47 px in one frame (60 a second) on the way back.
describe("art top-up 5's recover paintings", () => {
  it("brings a hit figure back through its recover painting to rest, each change blended, the head never more than 6 px in a frame", async () => {
    await art();
    for (const id of RECOVERERS) {
      const v = drawnView(id);
      const d = stage([{ uid: 1, id }], { painted: true, views: new Map<Who, ActorView>([[1, v]]) });
      const t = 300;
      d.hit(1, 6, 0, "augie", t, 300);
      const hs = stopOf(6, "medium");
      const back = t + hs + CLASS.medium.hold;
      expect(look(d, 1, back - 1).pose, id).toBe("hit");
      expect(look(d, 1, back), id).toMatchObject({ pose: "recover", from: { pose: "hit", left: 1 } });
      const cut = rig(d, 1).pose.cutAt(back + 1)!;
      const rest = back + cut.blend! + RECOVER_HOLD;
      expect(look(d, 1, rest - 1).pose, id).toBe("recover");
      expect(look(d, 1, rest - 1).from, id).toBeNull();
      expect(look(d, 1, rest), id).toMatchObject({ pose: "idle", from: { pose: "recover", left: 1 } });
      const end = rig(d, 1).pose.settledAt();
      expect(look(d, 1, end).from, id).toBeNull();
      // Its feet are back as it comes into its rest painting: one move.
      expect(rig(d, 1).knock.at(rest), id).toBeLessThan(0.5);
      // From the hit painting's last frame until it stands (the cut into the hit painting is a cut by design, and its
      // spring back after the hit pause a fast start by design).
      const steps = headSteps(d, 1, v, back - 1000 / 60, end + 100);
      expect(steps.head, id).toBeLessThan(6);
      expect(steps.onFeet, id).toBeLessThan(6);
    }
  });

  it("goes straight back to rest from the hit painting without one, still blended, and holds a killed figure's hit painting", async () => {
    await art({ id: "goon", pose: "recover", from: "file" });
    const v = drawnView("goon");
    const d = stage([{ uid: 1, id: "goon" }], { painted: true, views: new Map<Who, ActorView>([[1, v]]) });
    d.hit(1, 6, 0, "augie", 300, 300);
    const back = 300 + stopOf(6, "medium") + CLASS.medium.hold;
    expect(look(d, 1, back)).toMatchObject({ pose: "idle", from: { pose: "hit", left: 1 } });
    for (let u = 300; u < 2000; u += 8) expect(look(d, 1, u).pose, String(u)).not.toBe("recover");
    await art();
    const killed = stage([{ uid: 1, id: "goon" }], { painted: true, views: new Map<Who, ActorView>([[1, drawnView("goon")]]) });
    kill(killed, 1);
    for (let u = 300; u < 600; u += 8) expect(look(killed, 1, u).pose, String(u)).toBe("hit");
  });

  it("brings a striker home into its rest painting as one move, its head never more than 6 px in a frame against its feet", async () => {
    // Before, the step home took 150 ms, fast first, with the painting's 180 ms return: 20 to 30 px of head in a frame.
    await art();
    for (const id of RECOVERERS) {
      const v = drawnView(id);
      // Within reach of Augie: it strikes from its slot (one stepped out of the row walks home, below).
      const x = 400 + 0.3 * 340 + 0.25 * 340 - 24 + REACH * CLASS.medium.reach * own({ who: 1 }, 9);
      const d = stage([{ uid: 1, id, x }], { painted: true, how: "fist", views: new Map<Who, ActorView>([[1, v]]) });
      const { t, hs, dur } = blow(d, 1, 7);
      const ms = rig(d, 1).pose.cutAt(t + dur)!.blend!;
      expect(ms, id).toBeGreaterThan(BLEND.min);
      expect(look(d, 1, t + dur), id).toMatchObject({ pose: "idle", from: { pose: "attack", left: 1 } });
      // The feet come home over the painting's blend: neither ends before the other.
      expect(rig(d, 1).lunge.at(t + dur + ms * 0.5), id).toBeGreaterThan(1);
      expect(rig(d, 1).lunge.at(t + dur + ms), id).toBeCloseTo(0, 3);
      // From the blow's painting's last frame (its follow-through is the blow's, fast by design) until it stands.
      const steps = headSteps(d, 1, v, t + dur - 1000 / 60, t + dur + ms + 100);
      expect(steps.onFeet, id).toBeLessThan(6);
      expect(steps.head, id).toBeLessThan(10);
    }
  });
});
