// The foes whose bodies come out of files (bodies.ts): each file the table names is there, is what a figure needs and costs
// no more than one may (the shell's node/figures.ts), and is fetched before the fight that stands somebody in it.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/bodies.test.tsx

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Quaternion, Vector3 } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { BUDGET, costsOf, overBudget, withSmallPictures } from "../../../../packages/shell/node/figures.ts";
import type { Figure, Strikes } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { figureOf, stand } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, isWeapon, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { PATCHES } from "../../audio/patches.ts";
import { BAILIFF_OF } from "../../content/gods.ts";
import { game } from "../../content/index.ts";
import type { Body, BodyId } from "../bodies.ts";
import { BODIES, STRIKES, WHOSE, bodiesAt, bodiesIn, bodiesOf, hasLegs, standsIn, whoseBody } from "../bodies.ts";
import { LESSON_FOES, fightIn, lesson, steps } from "../lesson.ts";
import { bodiesAhead } from "../sets-ahead.ts";

const fileOf = (id: string): string => join(import.meta.dirname, `../skin/figures/${id}.glb`);
const IDS = Object.keys(BODIES) as BodyId[];
/** The names of a file's nodes. */
const namesIn = (glb: Buffer): readonly string[] => (JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12))) as { nodes: { name?: string }[] }).nodes.map((n) => n.name ?? "");

/** A file's figure without its pictures, which only a browser reads. */
function read(id: BodyId): Promise<Figure> {
  const glb = readFileSync(fileOf(id)), long = glb.readUInt32LE(12), has = JSON.parse(glb.toString("utf8", 20, 20 + long)) as { materials: object[]; images?: unknown; textures?: unknown };
  delete has.images;
  delete has.textures;
  has.materials = has.materials.map(() => ({}));
  glb.write(JSON.stringify(has).padEnd(long), 20);
  return new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(new Uint8Array(glb).buffer, "", ({ scene, animations }) => ok(figureOf(scene, animations)), no));
}

describe("the bodies out of files", () => {
  it("each has its file, with the clips a fight asks for, inside what one may cost", () => {
    for (const id of IDS) {
      expect(existsSync(fileOf(id)), id).toBe(true);
      expect(overBudget(costsOf(readFileSync(fileOf(id)))), id).toEqual([]);
    }
  });

  it("goes to a hand's screen with smaller pictures and the same shapes", async () => {
    for (const id of IDS) {
      const whole = readFileSync(fileOf(id)), small = await withSmallPictures(whole), [a, b] = [costsOf(whole), costsOf(small)];
      expect(b.pictures, id).toEqual(a.pictures.map((wide) => Math.max(512, Math.min(1024, wide / 2))));
      expect({ ...b, pictures: 0, bytes: 0 }, id).toEqual({ ...a, pictures: 0, bytes: 0 });
      expect(b.bytes, id).toBeLessThan(a.bytes);
    }
  });

  it("names only foes, parts and sounds there are", () => {
    for (const [foe, { body, without = [] }] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      if (foe !== "player") expect(game.content.enemies, foe).toHaveProperty(foe);
      for (const part of without) expect(namesIn(readFileSync(fileOf(body))), `${foe} without ${part}`).toContain(part);
    }
    for (const id of IDS) {
      const body: Body = BODIES[id];
      if (body.posed) continue;
      if (body.breaks !== undefined) expect(namesIn(readFileSync(fileOf(id))), id).toContain(body.breaks);
      expect(PATCHES, id).toHaveProperty([body.foot]);
    }
  });

  it("has every joint a figure goes, strikes and falls by in a file that names them", () => {
    const limbs = ["sleeve", "fore", "fist", "leg", "shin", "shoe"].flatMap((j) => [`${j}1`, `${j}-1`]);
    for (const id of IDS.filter((i) => costsOf(readFileSync(fileOf(i))).joints)) expect(namesIn(readFileSync(fileOf(id))), id).toEqual(expect.arrayContaining(["hips", "body", "crown", ...limbs]));
  });

  it("stands every Bailiff there is in the one body, each with his own god's sign on the hook and the rails' own with none", () => {
    const signs = namesIn(readFileSync(fileOf("bailiff"))).filter((n) => n.startsWith("sign-")), all = Object.keys(game.content.enemies).filter((f) => f.includes("bailiff"));
    expect(all).toHaveLength(5);
    for (const foe of all) {
      const wears = whoseBody(`enemy/${foe}`), god = Object.entries(BAILIFF_OF).find(([, f]) => f === foe)?.[0];
      expect(wears?.body, foe).toBe("bailiff");
      expect(signs.filter((sign) => !wears!.without!.includes(sign)), foe).toEqual(god === undefined ? [] : [`sign-${god}`]);
    }
  });

  it("lands every blow of a body that goes by its joints ahead of it, at a height where she is", async () => {
    for (const id of IDS) {
      const body: Body = BODIES[id];
      if (body.posed || !costsOf(readFileSync(fileOf(id))).joints) continue;
      const strikes: Strikes = { ...STRIKES, ...body.strikes }, cast = stand(await read(id), { height: 1, ground: 0, turn: -33, falls: body.falls, goes: body.goes, strikes });
      expect(cast.reach!(null, "blow"), id).toBeGreaterThan(0.5);
      cast.animate(0, 0, 0, null, { struck: null, walked: null, swing: { at: 1, left: 1, by: "blow", held: 0, went: 0.14, gone: 0 } });
      settle(cast.root);
      const ends = meshesOf(cast.root).filter(isWeapon).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, new Vector3()))).toSorted((a, b) => a.x - b.x)[0]!;
      // She is half as high as he is.
      expect(ends.y, id).toBeGreaterThan(0.15);
      expect(ends.y, id).toBeLessThan(0.75);
    }
  });

  it("has the Attendant's scraper over the floor and his coat down to his feet in all he does, with motion and without", async () => {
    const { falls, goes, strikes } = BODIES.attendant, figure = await read("attendant"), told = { struck: null, walked: null }, by = (["club", "polish", "rope"] as const);
    // Where the ends of what he carries and of his coat are: the lowest, and how far the hem is from his nearer foot.
    const seen = (cast: ReturnType<typeof stand>): { readonly low: number; readonly hem: number } => {
      settle(cast.root);
      const at = (name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3());
      const low = Math.min(...meshesOf(cast.root).filter(isWeapon).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, new Vector3()).y)));
      const hems = ["skirt1", "skirt-1"].map((name) => {
        const bone = cast.root.getObjectByName(name)!, tip = new Vector3(...(bone.userData as { tip: [number, number, number] }).tip);
        // Its far end, on the bone's own line: as long as from the hip to the hem.
        return bone.localToWorld(tip.applyQuaternion(rest.get(name)!));
      });
      return { low, hem: Math.max(...hems.map((h) => Math.min(...["shoe1", "shoe-1"].map((s) => h.distanceTo(at(s)))))) };
    };
    const stands = (): ReturnType<typeof stand> => stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
    const rest = new Map(["skirt1", "skirt-1"].map((name) => {
      const bone = figure.scene.getObjectByName(name)!;
      return [name, bone.getWorldQuaternion(new Quaternion()).invert()] as const;
    }));
    // The clock runs, or stands at 0 as it does with motion off.
    for (const runs of [1, 0]) {
      for (const using of by) {
        const cast = stands();
        for (let ms = 0; ms <= 600; ms += 20) {
          const at = Math.min(1, ms / 300), went = 0.3 * Math.max(0, at * 2 - 1) ** 2;
          cast.root.position.x = -went;
          cast.animate(1 + (runs * ms) / 1000 - (1 - runs), 0, 0, null, { ...told, swing: { at, left: 1 - Math.max(0, (ms - 400) / 200), by: "blow", with: using, held: Math.min(1, Math.max(0, (ms - 300) / 100)), went, gone: 0, rises: 0.2 } });
          const { low, hem } = seen(cast);
          expect(low, `${using} ${ms} ${runs}`).toBeGreaterThan(-0.04);
          expect(hem, `${using} ${ms} ${runs}`).toBeLessThan(0.17);
        }
      }
      const cast = stands();
      for (let ms = 0; ms <= 900; ms += 20) {
        cast.animate(1 + (runs * ms) / 1000 - (1 - runs), 0, 0, null, { ...told, felled: { ms, left: 1 } });
        expect(seen(cast).hem, `falls ${ms} ${runs}`).toBeLessThan(0.17);
      }
      // Over to her as fast as he ever comes, and home: his height in a fifth of a second.
      const goer = stands();
      for (let ms = 0; ms <= 800; ms += 20) {
        const over = Math.min(1, ms / 200) - Math.min(1, Math.max(0, (ms - 400) / 200));
        goer.root.position.x = -over;
        goer.animate(1 + (runs * ms) / 1000 - (1 - runs), 0, 0, null, { ...told, ...(ms < 200 ? { steps: { at: ms / 67, of: 3, way: -1 as const } } : ms >= 400 && ms < 600 ? { steps: { at: (ms - 400) / 67, of: 3, way: 1 as const } } : {}) });
        expect(seen(goer).hem, `goes ${ms} ${runs}`).toBeLessThan(0.12);
        // The coil swings on his shoulder and never up before his face.
        const [top, end] = ["hang-rope", "hang-hook"].map((name) => goer.root.getObjectByName(name)!.getWorldPosition(new Vector3()).y);
        expect(top! - end!, `coil ${ms} ${runs}`).toBeGreaterThan(0.15);
      }
    }
  });

  it("knows who steps in later in a fight, and has the next fight's bodies fetched before the rest of the act's", () => {
    expect(bodiesIn("a1_first_boots")).toEqual(["scuff", "trooper"]);
    expect(bodiesIn("a2_larder")).toEqual(["scuff", "brute"]);
    const stop = (id: string, name: string) => ({ id, kind: "fight", name }) as unknown as MapFacts["stops"][number];
    const larder = (game.content.cases as Readonly<Record<string, { readonly name: string }>>)["a2_larder"]!.name;
    expect(bodiesAhead([stop("s", larder)], { s: true }, 2).slice(0, 2)).toEqual(["scuff", "brute"]);
    expect(bodiesAt("larder")).toEqual(["scuff", "brute"]);
    // A debt's Bailiff may step into any of them; from Act 1 on, those of Act 2 come last.
    expect(bodiesAhead([], {}, 1)).toEqual(["scuff", "bailiff", "trooper", "attendant", "brute"]);
    expect(bodiesIn("a3_early")).toEqual(["scuff", "bailiff"]);
  });

  it("knows the bodies of everybody the lesson stands before her, though no first fight has them", () => {
    const foes = ["player", ...steps().flatMap((step) => fightIn(lesson.run(step.state)).enemies.map((e) => e.enemy as string))];
    expect(bodiesOf(foes)).toContain("attendant");
    expect([...new Set([...bodiesIn("a1_first_boots"), ...bodiesOf(LESSON_FOES)])].sort()).toEqual([...bodiesOf(foes)].sort());
  });

  it("has a foe on legs of its own only where his body was here as the fight began", () => {
    standsIn(["brute"]);
    expect([hasLegs("brute"), hasLegs("trooper"), hasLegs("crawler")]).toEqual([true, false, false]);
    standsIn([]);
    expect(hasLegs("brute")).toBe(false);
  });
});
