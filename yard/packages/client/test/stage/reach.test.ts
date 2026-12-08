// A blow reaches the man it hits (the owner, 2026-12-07, BRIEF 5.16: "the same for attacking"; BRIEF 5.4: staging must
// make sense). The second pass's look found every enemy blow from the back of the row landing in the air, 300 to 700 px
// short of Augie, while its mark landed on him (a Goon past the Mugger, the Bookkeeper past the Bouncer, the Sandhog's
// pick beside Dunne, the Yard Bull's club beside the Mugger): the reach was set by class, not by distance. Here every
// enemy that strikes hand to hand, in every act, stands at every place of the act's rows, with the real paintings'
// geometry (art-geometry.json, measured from the finals as actors.ts measures them at load; regenerate it with
// `python3 notes/motion-tools/reach/geometry.py "$YARD_ART_OUT" > packages/client/test/stage/art-geometry.json`).

import { beforeAll, describe, expect, it } from "vitest";
import { Texture } from "pixi.js";
import type { CaseId, Content, EnemyId, HowDone } from "@yard/core";
import { enemiesOfCase } from "@yard/core";
import { noir } from "@yard/content-noir";
import { readFileSync } from "node:fs";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { CAST_FIGURES } from "../../src/assets/cast.ts";
import { encounterLayout, rowFit } from "../../src/shared/layout/encounter.ts";
import { figureCounts } from "../../src/shared/layout/figures.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { ACT_LEAD, windowPause } from "../../src/shared/theme/weight.ts";
import type { AugiePose } from "../../src/shared/theme/poses.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView, posesOf } from "../../src/stage/actors.ts";
import type { DirectorEnv, Rig, Who } from "../../src/stage/director.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";

type Measured = Omit<PoseArt, "texture" | "mask" | "placed" | "poseScale" | "status">;
type Geometry = {
  readonly stage: Record<string, unknown>;
  readonly characters: Record<string, { readonly placed: { readonly height: number; readonly canvas: readonly [number, number]; readonly baseline: number; readonly anchor: number; readonly facing: string }; readonly poses: Record<string, Measured> }>;
};

const GEO = JSON.parse(readFileSync(new URL("./art-geometry.json", import.meta.url), "utf8")) as Geometry;

/** The weapon end lands this far into its victim's body at most (px at 1440 wide), and never short of it. */
const DEEP = 48;

const content: Content = noir.content;

/** The finals' manifest and status as the page reads them, from the measured geometry. */
beforeAll(async () => {
  const characters = Object.fromEntries(Object.entries(GEO.characters).map(([id, c]) => [id, { ...c.placed, poses: Object.keys(c.poses) }]));
  const real: Record<string, string> = {};
  for (const [id, c] of Object.entries(GEO.characters)) for (const p of Object.keys(c.poses)) real[`char.${id}.${p}`] = `char.${id}.${p}.webp`;
  await initAssets(content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => ({ stage: GEO.stage, characters, backgrounds: {} }));
});

/** A view with the figure's real paintings loaded, as actors.ts loads them (Node reads no images). */
function view(id: string, role: string): ActorView {
  const v = new ActorView();
  const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
  const c = GEO.characters[id];
  if (c === undefined) throw new Error(`no geometry for ${id}`);
  for (const pose of posesOf(id, role)) {
    const m = c.poses[pose];
    if (m === undefined) continue;
    const art: PoseArt = { ...m, texture: Texture.WHITE, mask: null, placed: { ...c.placed, poses: Object.keys(c.poses) } as never, poseScale: 1, status: "real" };
    inner.arts.set(pose, art);
    if (pose === "idle") inner.idle = art;
  }
  v.id = id;
  return v;
}

/** How an enemy kind hits, each way it has (content lint: every action that hits names its `how`). */
function hows(kind: string): readonly HowDone[] {
  const def = content.enemies[kind as EnemyId];
  return [...new Set((def?.pattern.actions ?? []).flatMap((a) => (a.how === undefined ? [] : [a.how])))];
}

/** The figures an act's cases can stand in a row: each kind it brings by its own painting, the Debtor by each of his. */
function actRows(act: number): { readonly figures: readonly { readonly kind: string; readonly id: string }[]; readonly spots: readonly { readonly x: number; readonly pose: AugiePose }[]; readonly most: number } {
  const kinds = new Set<string>();
  const spots: { x: number; pose: AugiePose }[] = [];
  let most = 1;
  for (const def of Object.values(content.cases)) {
    if (def.act !== act) continue;
    for (const k of enemiesOfCase(content, def)) kinds.add(k);
    most = Math.max(most, def.enemies.length + Math.max(0, ...def.waves.map((w) => w.enemies.length)));
    for (const b of def.beats) for (const s of b.steps) if (typeof s.at === "number" || s.at.lift === 0) spots.push({ x: typeof s.at === "number" ? s.at : s.at.x, pose: s.pose });
  }
  spots.sort((a, b) => a.x - b.x);
  const figures = [...kinds].flatMap((kind) => (kind === "debtor" ? [kind, ...CAST_FIGURES].map((id) => ({ kind, id })) : [{ kind, id: kind }]));
  return { figures, spots: [spots[0]!, spots[spots.length - 1]!], most };
}

/** The stage as the encounter screen hands it: Augie at `spot` in its pose, `n` of the figure across the row. */
function stageRow(id: string, kind: string, n: number, spot: { readonly x: number; readonly pose: AugiePose }): { readonly scene: StageScene; readonly role: string } {
  const fit = frameFor({ w: 1440, h: 900 });
  if (!fit.ok) throw new Error("no frame");
  const role = content.enemies[kind as EnemyId]?.role ?? "minion";
  const anyCase = Object.values(content.cases).find((c) => new Set<string>(enemiesOfCase(content, c)).has(kind))!;
  const counts = figureCounts(content, anyCase.id as CaseId, Array.from({ length: n }, () => id));
  const l = encounterLayout(fit.frame, { ...counts, hand: 5, spendSlots: 2, augie: spot.x, pose: spot.pose });
  const scene: StageScene = {
    width: 1440,
    height: 900,
    act: 1,
    caseId: anyCase.id,
    plateKey: "bg/case/c",
    raining: false,
    picture: l.picture,
    unit: l.unit,
    bandTop: l.bottom.y,
    mirror: false,
    floor: l.floor,
    augie: { feet: l.augie.feet, height: l.augie.height, pose: spot.pose },
    enemies: l.enemyFeet.map((feet, i) => ({ uid: i + 1, id, role, feet, height: l.enemyHeights[i]!, slotWidth: l.enemySlots[i]!.w })),
    people: [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
  return { scene, role };
}

/**
 * One blow of the `i`th figure of the row on Augie, timed as the store times it (its act's lead and its step out), read
 * on the frame its number shows: how far its painting's weapon end stops short of Augie's body (negative: into it).
 */
function blowAt(id: string, kind: string, how: HowDone, n: number, i: number, spot: { readonly x: number; readonly pose: AugiePose }, level: "light" | "lively") {
  const { scene, role } = stageRow(id, kind, n, spot);
  const views = new Map<Who, ActorView>([["augie", view("augie", "augie")]]);
  scene.enemies.forEach((e) => views.set(e.uid, view(id, role)));
  let d: Director | null = null;
  const rigOf = (who: Who): Rig => d!.rigs.get(who)!;
  const env: DirectorEnv = {
    playPose: () => "book",
    attackOf: () => ({ how, hits: 1 }),
    playTarget: () => null,
    hasArt: () => true,
    painted: (who, pose) => views.get(who)?.hasArt(pose) === true,
    front: (who, pose) => views.get(who)?.front(rigOf(who), pose) ?? null,
    endUp: (who, pose) => views.get(who)?.endUp(rigOf(who), pose) ?? null,
    head: (who, pose) => views.get(who)?.headIn(rigOf(who), pose) ?? null,
  };
  d = new Director(env);
  d.level = level;
  d.place(scene, 0);
  // The row's fit as the stage measures it (app.ts), before anything moves.
  const k = rowFit([...d.rigs.values()].filter((r) => r.who !== "augie").map((r) => views.get(r.who)!.rowFigure(r)!));
  d.fitRow(k, 0);
  for (const e of scene.enemies) views.get(e.uid)!.rowK = k;
  const uid = i + 1;
  const r = rigOf(uid);
  // As the store times the act: its class's lead and the steps out of the row the stage asks for (stage/reach.ts).
  const lead = ACT_LEAD[r.weight] + ((d as { stepOut?: (uid: number) => number }).stepOut?.(uid) ?? 0);
  d.blowAt = lead;
  d.actHits = 1;
  d.actStart(uid, 0);
  d.hit("augie", 7, 0, uid, lead, 220 + windowPause(7, r.weight));
  const opts = { now: 0, reduced: false, drunk: 0, idles: false, level, scale: 1 } as const;
  const sa = sample(r, lead, opts);
  const sv = sample(rigOf("augie"), lead, opts);
  const tip = views.get(uid)!.tip(sa, r)!;
  const body = views.get("augie")!.box(sv, rigOf("augie"))!;
  const front = body.x + body.w;
  // An enemy standing left of Augie has its back to him (nothing is mirrored): it strikes the way it faces.
  const behind = r.slot.final() <= rigOf("augie").slot.final();
  return { short: tip.x - front, pose: sa.pose, lead, weight: r.weight, approach: r.approach, slot: r.slot.final(), behind, step: lead - ACT_LEAD[r.weight] };
}

const ACTS = [1, 2, 3] as const;

describe("a blow reaches the man it hits", () => {
  it("lands every hand-to-hand blow's weapon end in Augie's body on its number's frame, from every place of every act's rows", () => {
    const misses: string[] = [];
    let checked = 0;
    for (const act of ACTS) {
      const { figures, spots, most } = actRows(act);
      for (const { kind, id } of figures) {
        const how = hows(kind).find((h) => h !== "gun" && h !== "bottle");
        if (how === undefined || GEO.characters[id] === undefined) continue;
        for (const level of ["light", "lively"] as const)
          for (const spot of spots)
            for (let n = 1; n <= most; n++)
              for (let i = 0; i < n; i++) {
                const b = blowAt(id, kind, how, n, i, spot, level);
                if (b.behind) continue;
                checked++;
                if (process.env["YARD_REACH_LOG"] !== undefined) console.log(`step ${act} ${b.weight} ${level} ${Math.round(b.approach)} ${b.step}`);
                if (b.short > 0 || b.short < -DEEP) misses.push(`act ${act} ${id} ${i + 1} of ${n}, Augie at ${spot.x} (${spot.pose}), ${level}: ${b.pose} ends ${Math.round(b.short)} px ${b.short > 0 ? "short of" : "into"} him`);
              }
      }
    }
    if (process.env["YARD_REACH_LOG"] !== undefined) console.log(`${misses.length} of ${checked} miss\n${misses.join("\n")}`);
    expect(checked).toBeGreaterThan(500);
    expect(misses.slice(0, 20), `${misses.length} of ${checked} miss`).toEqual([]);
  });

  it("leaves a shot, a thrown bottle and a call where they stand", () => {
    for (const kind of ["torpedo", "coyle", "jungle_buzzard", "bootlegger"]) {
      const how = hows(kind)[0]!;
      const b = blowAt(kind, kind, how, 3, 2, { x: 0.2, pose: "idle" }, "light");
      expect(b.approach, kind).toBe(0);
      expect(b.lead, kind).toBe(ACT_LEAD[b.weight]);
    }
  });
});

