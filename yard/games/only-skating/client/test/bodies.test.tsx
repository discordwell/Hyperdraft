// The foes whose bodies come out of files (bodies.ts): each file the table names is there, is what a figure needs and costs
// no more than one may (the shell's node/figures.ts), and is fetched before the fight that stands somebody in it.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/bodies.test.tsx

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bone, Object3D } from "three";
import { Box3, Group, Quaternion, Texture, TextureLoader, Vector3 } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it, vi } from "vitest";
import { BUDGET, costsOf, overBudget, withSmallPictures } from "../../../../packages/shell/node/figures.ts";
import { firstCopy } from "../../../../packages/shell/node/first-copy.ts";
import type { Blow } from "../../../../packages/shell/src/cinema/figure/blows.ts";
import { BLOWS as ROWS } from "../../../../packages/shell/src/cinema/figure/blows.ts";
import { liesAfter } from "../../../../packages/shell/src/cinema/figure/falls.ts";
import type { Figure, Strikes } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { figureOf, stand } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, holderOf, isWeapon, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { GETS_UP_MS } from "../../../../packages/shell/src/stage/timing.ts";
import { blowPause } from "../../../../packages/shell/src/stage/weight.ts";
import { lay, reachOf as groundReach } from "../../../../packages/shell/src/cinema/ground.ts";
import type { Cast } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { PATCHES } from "../../audio/patches.ts";
import { BAILIFF_OF } from "../../content/gods.ts";
import { game } from "../../content/index.ts";
import type { Body, BodyId } from "../bodies.ts";
import { BODIES, STRIKES, WHOSE, bodiesAt, bodiesIn, bodiesOf, hangsInAir, hasLegs, standsIn, whoseBody } from "../bodies.ts";
import { LESSON_FOES, fightIn, lesson, steps } from "../lesson.ts";
import { bodiesAhead } from "../sets-ahead.ts";
import { FOES, reachOf } from "../../art/spans/reach.ts";
import { REACHES } from "../reaches.ts";
import type { Told } from "../../../../packages/shell/src/stage/director.ts";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { DRAWN_SHARE, FEET_DROP } from "../shape.tsx";
import type { LayoutOf } from "../shape.tsx";
import { OVER_HEAD, phoneLayoutOf } from "../phone/table.ts";
import { BOOT } from "../skin/below/names.ts";
import { BOSS_GOES } from "../skin/plays.ts";
import { groundOf, layoutOf, placeIn, weightOf } from "../table.tsx";

const fileOf = (id: string): string => join(import.meta.dirname, `../skin/figures/${id}.glb`);
const IDS = Object.keys(BODIES) as BodyId[], BLOWS: Readonly<Record<string, Blow>> = ROWS;
type Felled = NonNullable<Told["felled"]>;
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

  it("goes to a hand's screen with no picture wider than 1024, and the same shapes", async () => {
    for (const id of IDS) {
      const whole = readFileSync(fileOf(id)), small = await withSmallPictures(whole), [a, b] = [costsOf(whole), costsOf(small)];
      expect(b.pictures, id).toEqual(a.pictures.map((wide) => Math.min(1024, wide)));
      expect({ ...b, pictures: 0, bytes: 0 }, id).toEqual({ ...a, pictures: 0, bytes: 0 });
      expect(b.bytes, id).toBeLessThanOrEqual(a.bytes);
    }
  });

  it("comes over a slow line in a first copy that is fit to stand in his place", { timeout: 60_000 }, async () => {
    // Regression: the bodies of a new player's first fight, 1.7 MB, came over a line of 75 KB a second a quarter of a minute after she stood in it.
    let first = 0;
    for (const id of IDS) {
      const whole = readFileSync(fileOf(id)), copy = await firstCopy(whole), [a, b] = [costsOf(whole), costsOf(copy)];
      expect(b, id).toMatchObject({ materials: a.materials, bones: a.bones, clips: a.clips });
      expect(namesIn(copy), id).toEqual(namesIn(whole));
      expect(b.triangles / a.triangles, id).toBeGreaterThan(0.45);
      expect(b.bytes, id).toBeLessThan(620_000);
      if (bodiesOf(["player", "trooper"]).includes(id)) first += b.bytes;
    }
    expect(first).toBeLessThan(800_000);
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
      for (const sound of [body.foot, body.plate, body.lies]) if (sound !== undefined && sound !== null) expect(PATCHES, id).toHaveProperty([sound]);
    }
  });

  it("has every joint a figure goes, strikes and falls by in a file that names them", () => {
    const limbs = ["sleeve", "fore", "fist", "leg", "shin", "shoe"].flatMap((j) => [`${j}1`, `${j}-1`]);
    expect(namesIn(readFileSync(fileOf("crawler")))).toEqual(expect.arrayContaining(["crown", "weapon", "stone", ...Array.from({ length: 8 }, (_, i) => `ring${i + 2}`), ...Array.from({ length: 10 }, (_, i) => `foot${i}`)]));
    for (const id of IDS.filter((i) => i !== "crawler" && costsOf(readFileSync(fileOf(i))).joints)) expect(namesIn(readFileSync(fileOf(id))), id).toEqual(expect.arrayContaining(["hips", "body", "crown", ...limbs]));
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
      if (body.posed || id === "crawler" || !costsOf(readFileSync(fileOf(id))).joints) continue;
      const strikes: Strikes = { ...STRIKES, ...body.strikes }, cast = stand(await read(id), { height: 1, ground: 0, turn: -33, falls: body.falls, goes: body.goes, strikes });
      expect(cast.reach!(null, "blow"), id).toBeGreaterThan(0.4);
      cast.animate(0, 0, 0, null, { struck: null, walked: null, swing: { at: 1, left: 1, by: "blow", held: 0, went: 0.14, gone: 0 } });
      settle(cast.root);
      const weapons = meshesOf(cast.root).filter(isWeapon), all = weapons.length > 0 ? weapons : meshesOf(cast.root);
      // Whoever has nothing in his hand strikes with it.
      const ends = all.flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => weapons.length > 0 || /^(fist|curl|thumb)/.test(holderOf(m, i))).map((i) => cornerOf(m, i, new Vector3()))).toSorted((a, b) => a.x - b.x)[0]!;
      // She is half as high as he is.
      expect(ends.y, id).toBeGreaterThan(0.15);
      expect(ends.y, id).toBeLessThan(0.75);
    }
  });

  // Regression (2026-12-23): the badge stood where the figure drawn in code ended, and lay across the head of every body out of a file, the tip of the Mummer's tuft and half of the troopers' helmets.
  // Regression (2026-12-24): under the signs at a phone's corner it lay on his face.
  it("stands what hangs over a foe's head over all of his body, or beside his head where a phone has no room there, as he stands, breathes and guards himself", async () => {
    const figures = new Map<BodyId, Figure>(), cases = game.content.cases as unknown as Readonly<Record<string, { readonly act: number; readonly enemies: readonly { readonly enemy: string }[] }>>;
    const boxes = [["desk", { size: { w: 1728, h: 934 }, form: "desk" }, layoutOf], ["phone", { size: { w: 844, h: 390 }, form: "phone" }, phoneLayoutOf]] as unknown as readonly (readonly [string, DesignBox, LayoutOf])[];
    /** How wide the badge is to either side of him, and how much one of a kind may stand under it by, in his heights. */
    const BADGE = 0.2;
    for (const [foe, as] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      const body: Body = BODIES[as.body];
      if (body.posed) continue;
      const figure = figures.get(as.body) ?? (await read(as.body)), ground = FEET_DROP - 0.53 / DRAWN_SHARE, strikes: Strikes = { ...STRIKES, ...body.strikes, ...as.strikes };
      figures.set(as.body, figure);
      // The top of him near the middle, over his soles, as a share of the height he is drawn at: three of a kind, each through his breath and his guard.
      const left = new Map<number, number>(); // How far he reaches to the left of his middle there, by hundredths of that height.
      const right = new Map<number, number>(); // And to the right of it.
      const tops = [0, 1, 2].map(() => {
        const cast = stand(figure, { height: as.tall / DRAWN_SHARE, ground, turn: -33, falls: body.falls, goes: body.goes, looks: body.looks, without: as.without, strikes });
        const near = meshesOf(cast.root).map((m) => [m, Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / 5) }, (_, i) => i * 5)] as const), at = new Vector3();
        let top = 0;
        const look = (): void => {
          settle(cast.root);
          for (const [mesh, corners] of near) for (const i of corners) if (Math.abs(cornerOf(mesh, i, at).x) < BADGE) {
            top = Math.max(top, at.y - ground);
            const high = Math.floor((at.y - ground) * 100);
            left.set(high, Math.max(left.get(high) ?? 0, -at.x));
            right.set(high, Math.max(right.get(high) ?? 0, at.x));
          }
        };
        for (let t = 0; t < 4; t += 0.8) (cast.animate(1 + t, 0, 0, null, { struck: null, walked: null }), look());
        // And in every stance by which he tells what he will do.
        for (const ready of new Set(Object.keys({ ...body.strikes, ...as.strikes }).filter((how) => BLOWS[strikes[how]!]!.waits !== undefined))) (cast.animate(4, 0, 0, null, { struck: null, walked: null, ready }), cast.animate(5, 0, 0, null, { struck: null, walked: null, ready }), look());
        const stood = top;
        (cast.animate(6, 0, 0, null, { struck: null, walked: null, swing: { at: 1, left: 1, by: "blow", with: "guard", held: 1 } }), look());
        if (strikes["guard"] === "bow") expect(top, `${foe} bows`).toBe(stood);
        return stood;
      });
      const fight = Object.entries(cases).find(([, c]) => c.enemies.some((e) => e.enemy === foe)), foes = fight === undefined ? [{ enemy: foe }] : fight[1].enemies;
      for (const [name, box, of] of boxes) {
        const laid = of(box, foes.map((e, uid) => ({ uid, enemy: e.enemy })), fight === undefined ? undefined : placeIn({ case: { id: fight[0] } } as unknown as Parameters<typeof placeIn>[0]));
        for (const [i, f] of laid.foes.entries()) if (foes[i]!.enemy === foe) {
          const drawn = f.height * DRAWN_SHARE, soles = f.feet.y - FEET_DROP * drawn;
          if (f.intent.starts === true) {
            const head = Math.max(...[...right].filter(([high]) => (high / 100) * drawn > soles - f.intent.y).map(([, x]) => x));
            expect(f.intent.x - OVER_HEAD.half, `${foe}'s head on a ${name}`).toBeGreaterThanOrEqual(f.feet.x + head * drawn - 2);
          } else if (f.intent.ends !== true || f.intent.y <= soles - Math.max(...tops) * drawn + 2) expect(f.intent.y, `${foe} on a ${name}`).toBeLessThanOrEqual(soles - Math.max(...tops) * drawn + 2);
          else {
            const head = Math.max(...[...left].filter(([high]) => (high / 100) * drawn > soles - f.intent.y).map(([, x]) => x));
            expect(f.intent.x + OVER_HEAD.half, `${foe}'s head on a ${name}`).toBeLessThanOrEqual(f.feet.x - head * drawn + 2);
          }
        }
      }
    }
  });

  it("has the Crawler run with its feet holding the ground, its teeth on her board as it bites and still there for the next bite, no two of them alike, and on its back as it lies, each leg limp in its own way", async () => {
    const { falls, goes } = BODIES.crawler, figure = await read("crawler"), told = { struck: null, walked: null };
    const stood = (): Cast => stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: STRIKES }), at = (cast: Cast, name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3());
    const [one, two] = [stood(), stood()], feet = Array.from({ length: 10 }, (_, i) => `foot${i}`);
    // Going, whichever foot is on the ground stays where it is while the body goes on over it.
    const all = 3, was = new Map<string, number>();
    let held = 0, slid = 0;
    for (let gone = 0.4; gone < all - 0.4; gone += 0.02) {
      one!.root.position.x = -gone;
      one!.animate(5 + gone, 0, 0, null, { ...told, steps: { at: gone, of: all, way: -1, gone, all } });
      settle(one!.root);
      for (const name of feet) {
        const p = at(one!, name), down = p.y < 0.045, before = was.get(name);
        if (down && before !== undefined) (held++, (slid = Math.max(slid, Math.abs(p.x - before))));
        if (down) was.set(name, p.x);
        else was.delete(name);
      }
    }
    one!.root.position.x = 0;
    expect(held).toBeGreaterThan(300);
    expect(slid).toBeLessThan(0.012);
    // Thrown at one who stands as high as it does, its teeth come up to her, and stay there from one bite to the next.
    const bite = (swing: object): number => {
      one!.animate(9, 0, 0, null, { ...told, swing: { at: 1, left: 1, by: "bite", held: 0, went: 0.14, gone: 0, rises: 1, ...swing } });
      settle(one!.root);
      return at(one!, "weapon").y;
    };
    expect(bite({ at: 0 })).toBeLessThan(0.4);
    for (const y of [bite({}), bite({ at: 0.5, again: true }), bite({ again: true })]) (expect(y).toBeGreaterThan(0.95), expect(y).toBeLessThan(1.45));
    // Where they stand they are never the same.
    const poses = [2, 3.3, 4.9, 6.1].map((t) => [one!, two!].map((cast) => (cast.animate(t, 0, 0, null, told), settle(cast.root), at(cast, "feeltip-1").z - at(cast, "feel-1").z))).map(([a, b]) => a! - b!);
    expect(Math.max(...poses) - Math.min(...poses)).toBeGreaterThan(0.03);
    // It lies on its plates, nothing of it in the floor, its feet over its belly and no two of them alike.
    one!.animate(12, 0, 0, null, told);
    settle(one!.root);
    const plate = at(one!, "crown").y;
    for (let ms = 0; ms <= 1500; ms += 30) one!.animate(12 + ms / 1000, 0, 0, null, { ...told, felled: { ms, left: 1 } });
    settle(one!.root);
    const lowest = Math.min(...meshesOf(one!.root).flatMap((m) => Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / 3) }, (_, i) => cornerOf(m, i * 3, new Vector3()).y)));
    expect(plate).toBeGreaterThan(0.1);
    expect(lowest).toBeGreaterThan(-0.05);
    // And what it held lies on the floor beside it (2026-12-24: it hung in the air there, as high as the back it lies on had lifted all of it).
    const chunk = Math.min(...meshesOf(one!.root).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => holderOf(m, i) === "stone").map((i) => cornerOf(m, i, new Vector3()).y)));
    expect(Math.abs(chunk)).toBeLessThan(0.03);
    expect(at(one!, "foot4").y).toBeGreaterThan(at(one!, "ring6").y - 0.05);
    const turned = feet.map((name) => one!.root.getObjectByName(name)!.getWorldQuaternion(new Quaternion()));
    turned.forEach((a, i) => turned.slice(i + 1).forEach((b) => expect(a.angleTo(b)).toBeGreaterThan(0.05)));
  });

  it("has the Crawler call the others as it backs away from its bite, come up out of the ground to its place, and the Gorged one stand as high as it is to with the rings behind its neck apart", async () => {
    const { falls, goes, comes, flees } = BODIES.crawler, figure = await read("crawler"), told = { struck: null, walked: null };
    const stood = (swells?: number): Cast => stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: STRIKES, ...(swells === undefined ? {} : { swells }) }), at = (cast: Cast, name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3());
    // On the way home from the bite that calls, and for a moment there, its head is up and its mouth open; from any other it goes on all its feet.
    const [calls, bites] = ["order", "bite"].map((by) => {
      const cast = stood();
      for (const left of [1, 0.6, 0.2]) cast.animate(3 + 0.1 * (1 - left), 0, 0, null, { ...told, swing: { at: 1, left, by: "bite", with: by, held: 1, went: 0.14, gone: 0, rises: 1 } });
      const steps = (gone: number) => (cast.animate(3.2 + gone, 0, 0, null, { ...told, steps: { at: gone, of: 2, way: 1, gone, all: 2 } }), settle(cast.root), at(cast, "crown").y);
      const goes = [steps(0.4), steps(1.9)] as const;
      return [...goes, ...[5.3, 6.2].map((time) => (cast.animate(time, 0, 0, null, told), settle(cast.root), at(cast, "crown").y))];
    });
    for (const k of [0, 1, 2]) expect(calls![k], String(k)).toBeGreaterThan(bites![k]! + 0.12);
    expect(calls![3]).toBeLessThan(calls![2]! - 0.12);
    // It comes from behind its place, small, and stands there as it always does once it is out.
    const cast = stood();
    expect(cast.plays!(comes.pose)).toBe("goes");
    const out = [0, 0.5, 1].map((of) => (cast.animate(6, 0, 0, { name: comes.pose, at: of } as never, told), settle(cast.root), { z: cast.root.position.z, size: cast.root.scale.x, crown: at(cast, "crown").y }));
    expect(out[0]!.z).toBeLessThan(-0.5);
    expect(out[0]!.size).toBeLessThan(0.6);
    expect(out[1]!.crown).toBeGreaterThan(out[2]!.crown);
    expect([out[2]!.z, out[2]!.size]).toEqual([0, 1].map((x) => expect.closeTo(x, 5)));
    // And the way it came it goes, down in it at the last.
    expect(cast.plays!(flees.pose)).toBe("goes");
    const goesIn = [0, 0.5, 1].map((of) => (cast.animate(7, 0, 0, { name: flees.pose, at: of } as never, told), settle(cast.root), { z: cast.root.position.z, y: cast.root.position.y, size: cast.root.scale.x }));
    expect([goesIn[0]!.z, goesIn[0]!.size]).toEqual([0, 1].map((x) => expect.closeTo(x, 5)));
    expect(goesIn[2]!.z).toBeLessThan(-0.5);
    expect(goesIn[2]!.y).toBeLessThan(goesIn[0]!.y - 0.2);
    // It eats with its mouth wide and its head up, and a small blow, by which the stage bends it little, is seen on it.
    expect(cast.plays!("eats")).toBe(true);
    const crownAt = (hit: number, act: { name: string; at: number } | null): number => (cast.animate(8, 0, hit, act as never, { ...told, struck: hit === 0 ? null : { ms: 10, big: 0.3, hard: 0.3, toward: 1 } } as never), settle(cast.root), at(cast, "crown").y);
    expect(crownAt(0, { name: "eats", at: 0.2 })).toBeGreaterThan(crownAt(0, null) + 0.1);
    expect(crownAt(0.35, null)).toBeGreaterThan(crownAt(0, null) + 0.04);
    // Swollen it is no higher, but its head is a smaller part of it, and there is more way between its rings.
    const [thin, full] = [stood(), stood(WHOSE["swarm_mother"]!.swells)].map((one) => {
      one!.animate(0, 0, 0, null, told);
      settle(one!.root);
      const high = Math.max(...meshesOf(one!.root).flatMap((m) => Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / 3) }, (_, i) => cornerOf(m, i * 3, new Vector3()).y)));
      return { high, apart: at(one!, "ring6").distanceTo(at(one!, "ring7")) / at(one!, "crown").distanceTo(at(one!, "ring2")) };
    });
    expect(Math.abs(full!.high - thin!.high)).toBeLessThan(0.12);
    expect(full!.apart).toBeGreaterThan(1.3 * thin!.apart);
  });

  it("stands each in a room as wide as his file has him (art/spans/bodies.test.ts writes reaches.ts)", async () => {
    const files = new Map<string, Figure>();
    for (const foe of FOES) {
      const { body } = WHOSE[foe]!, figure = files.get(body) ?? (await read(body)), is = reachOf(foe, figure), said = REACHES[foe]!;
      files.set(body, figure);
      // Those of a kind differ a little, one after another.
      for (const side of ["left", "right"] as const) expect(Math.abs(is[side] - said[side]), `${foe}, ${side}: ${is[side]}, not ${said[side]}`).toBeLessThan(0.12);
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
          expect(hem, `${using} ${ms} ${runs}`).toBeLessThan(0.18);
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

  it("has the Mummer's boards wide open before his cue and shut on her as it lands, wider where her line rides, his tuft on the floor in his bow, and all of him in a heap as he falls", async () => {
    const { falls, goes, strikes } = BODIES.mummer, figure = await read("mummer"), told = { struck: null, walked: null };
    const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } }), tipOf = (name: string): Vector3 => {
      const bone = cast.root.getObjectByName(name)!, held = meshesOf(cast.root).find((m) => m.name === `${name}-held`)!, from = bone.getWorldPosition(new Vector3());
      return Array.from({ length: held.geometry.getAttribute("position").count }, (_, i) => cornerOf(held, i, new Vector3())).reduce((far, p) => (p.distanceTo(from) > far.distanceTo(from) ? p : far), from);
    };
    /** How far the ends of the two are apart as he is so far into a blow. */
    const gap = (using: string, at: number): number => {
      cast.animate(1, 0, 0, null, { ...told, swing: { at, left: 1, by: "blow", with: using, held: 0, went: 0, gone: 0 } });
      settle(cast.root);
      return tipOf("weapon").distanceTo(tipOf("second"));
    };
    expect(gap("cue", 0.5)).toBeGreaterThan(0.45);
    expect(gap("cueRiding", 0.5)).toBeGreaterThan(gap("cue", 0.5) + 0.03);
    expect(gap("club", 0.5)).toBeLessThan(gap("cue", 0.5) - 0.25);
    for (const using of ["cue", "cueRiding", "club"]) expect(gap(using, 1), using).toBeLessThan(0.12);
    // Told that it is his cue he makes next, he stands with them open; with them shut for the slap; and as ever for a bow.
    const ready = (next: string | undefined): number => {
      for (let t = 0; t < 1; t += 0.1) cast.animate(20 + t, 0, 0, null, { ...told, ...(next === undefined ? {} : { ready: next }) });
      settle(cast.root);
      return tipOf("weapon").distanceTo(tipOf("second"));
    };
    expect(ready("cue")).toBeGreaterThan(ready(undefined) + 0.15);
    expect(ready("club")).toBeLessThan(ready(undefined) - 0.1);
    expect(ready("guard")).toBeCloseTo(ready(undefined), 1);
    const topOfHim = (): number => {
      settle(cast.root);
      return Math.max(...meshesOf(cast.root).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, new Vector3()).y)));
    };
    const tuft = (): number => (settle(cast.root), cast.root.getObjectByName("hang-tuft")!.getWorldPosition(new Vector3()).y);
    cast.animate(1, 0, 0, null, { ...told, swing: { at: 1, left: 1, by: "blow", with: "guard", held: 1 } });
    expect(tuft()).toBeLessThan(0.25);
    for (const ms of [0, 100, 200, 300, 480, 2000]) cast.animate(2 + ms / 1000, 0, 0, null, { ...told, felled: { ms, left: 1 } });
    expect(topOfHim()).toBeLessThan(0.62);
  });

  // Regression (2026-12-23): in his kick he laid both boards through his own neck and hood, as the Bailiff does his pole past his; and all the way home from her his cloak's front stood up before him, black inside.
  it("keeps the Mummer's boards out of his hood in every blow of his, and his cloak down before him as he goes home", async () => {
    const { falls, goes, strikes } = BODIES.mummer, figure = await read("mummer"), told = { struck: null, walked: null };
    const stood = (): Cast => stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
    /** Twenty points from a joint to the end its file gives it. */
    const along = (cast: Cast, name: string): readonly Vector3[] => {
      const bone = cast.root.getObjectByName(name)!, tip = new Vector3(...(bone.userData as { tip: [number, number, number] }).tip), rest = figure.scene.getObjectByName(name)!.getWorldQuaternion(new Quaternion()).invert();
      const from = bone.getWorldPosition(new Vector3()), to = bone.localToWorld(tip.applyQuaternion(rest));
      return Array.from({ length: 20 }, (_, i) => from.clone().lerp(to, i / 19));
    };
    for (const using of Object.keys(strikes)) {
      const cast = stood();
      for (let at = 0; at <= 1.001; at += 0.1) {
        cast.animate(1, 0, 0, null, { ...told, swing: { at, left: 1, by: "blow", with: using, held: 0, went: 0, gone: 0 } });
        settle(cast.root);
        const hood = along(cast, "crown");
        for (const board of ["weapon", "second"]) expect(Math.min(...along(cast, board).flatMap((p) => hood.map((h) => h.distanceTo(p)))), `${using} ${at.toFixed(1)} ${board}`).toBeGreaterThan(0.05);
      }
    }
    const cast = stood();
    for (let ms = 0; ms <= 450; ms += 10) {
      cast.root.position.x = (2.3 * ms) / 450;
      cast.animate(1 + ms / 1000, 0, 0, null, { ...told, steps: { at: (ms / 450) * 4, of: 4, way: 1 } });
      settle(cast.root);
      const down = ["skirt1", "skirt-1"].map((name) => along(cast, name)).map((strip) => strip[0]!.y - strip.at(-1)!.y);
      expect(Math.max(...down), `home ${ms}`).toBeGreaterThan(0.16);
    }
  });

  // Regression (2026-12-24, filmed in the Last Park): as Velvet glided home from her offer the back of her coat swung out before her through both legs, and they ended at the knee.
  it("has the back of a coat stay behind its wearer's legs all the way home", async () => {
    const told = { struck: null, walked: null }, front = new Vector3(Math.sin((-33 * Math.PI) / 180), 0, Math.cos((-33 * Math.PI) / 180));
    for (const id of ["velvet", "lord", "critic"] as const) {
      const { falls, goes, strikes } = BODIES[id], cast = stand(await read(id), { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
      const back = meshesOf(cast.root).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => ({ m, i })).filter(({ i }) => holderOf(m, i) === "skirtb"));
      const before = (): number => (settle(cast.root), Math.max(...back.map(({ m, i }) => cornerOf(m, i, new Vector3()).sub(cast.root.position).dot(front))));
      cast.animate(0, 0, 0, null, told);
      const stood = before();
      for (let ms = 0; ms <= 300; ms += 10) {
        cast.root.position.x = (1.2 * ms) / 300;
        cast.animate(1 + ms / 1000, 0, 0, null, told);
        expect(before() - stood, `${id} at ${ms}`).toBeLessThan(0.05);
      }
    }
  });

  // Regression (2026-12-24, filmed in the Larder): the Greedygut went to her and home with both feet off the floor over his shadow through
  // every stride, the Trooper too, and those with knees at the end of each.
  it("has a foot on the floor at every moment of a walk, whoever has feet", async () => {
    for (const id of IDS) {
      const row: Body = BODIES[id];
      if (row.posed || row.foot === null || row.goes === "scuttles" || row.goes === "hauls") continue;
      const cast = stand(await read(id), { height: 1, ground: 0, turn: -33, falls: row.falls, goes: row.goes, strikes: { ...STRIKES, ...row.strikes } }), told = { struck: null, walked: null };
      const low = (): number => Math.min(...meshesOf(cast.root).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, new Vector3()).y)));
      cast.animate(0, 0, 0, null, told);
      for (const way of [-1, 1] as const) for (let at = 0; at < 3; at += 0.23) {
        cast.animate(1 + at, 0, 0, null, { ...told, steps: { at, of: 3, way } });
        settle(cast.root);
        expect(low(), `${id} ${way} at ${at}`).toBeLessThan(0.01);
      }
    }
  });

  it("has one Mummer at a time do her trick after her, back as he stood soon after, and none of it once he is struck or where nothing moves", async () => {
    const { falls, goes, strikes } = BODIES.mummer, figure = await read("mummer"), stood = (): Cast => stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes }, copies: () => "hop" });
    const [one, two] = [stood(), stood()];
    const ankles = (cast: Cast): number => (settle(cast.root), Math.min(...["shoe1", "shoe-1"].map((name) => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3()).y)));
    for (const cast of [one!, two!]) cast.animate(0, 0, 0, null, { struck: null, walked: null });
    const stands = [ankles(one!), ankles(two!)], solesOf = (cast: Cast): number => ankles(cast) - stands[cast === one ? 0 : 1]!;
    /** How high each of the two gets off the floor at her trick number `n`; `struck`: from when on he is, ms after hers began. */
    const hops = (n: number, clock: (ms: number) => number, struck = Number.POSITIVE_INFINITY): readonly number[] => {
      const most = [0, 0], began = n * 10_000;
      for (let ms = -900; ms <= 1500; ms += 30) [one!, two!].forEach((cast, i) => {
        cast.animate(clock(began + ms), 0, ms >= struck ? 0.5 : 0, null, { struck: null, walked: null, ...(ms >= 0 && ms < 1000 ? { saw: { name: "ollie", began, ms } } : {}) });
        if (ms > 0 && ms % 60 === 0) most[i] = Math.max(most[i]!, solesOf(cast));
      });
      expect(Math.max(solesOf(one!), solesOf(two!))).toBeLessThan(0.02);
      return most;
    };
    const s = (ms: number): number => ms / 1000;
    const first = hops(1, s), second = hops(2, s);
    expect(first.filter((up) => up > 0.03)).toHaveLength(1);
    expect(second.filter((up) => up > 0.03)).toHaveLength(1);
    expect(first.findIndex((up) => up > 0.03)).not.toBe(second.findIndex((up) => up > 0.03));
    for (const up of [...hops(3, s, 700), ...hops(4, () => 0)]) expect(up).toBeLessThan(0.02);
  });

  // Regression (2026-12-23, seen by his maker): he went from lying to standing in a jump, and lay with his boots and his arm in the floor.
  it("has the Oathless Knight lie on the floor with all of him, and get up again along his sword without a jump", async () => {
    const { falls, goes, strikes } = BODIES.oathless, cast = stand(await read("oathless"), { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } }), told = { struck: null, walked: null };
    const bones: Bone[] = [];
    cast.root.traverse((o) => { if ((o as Bone).isBone && !o.name.startsWith("hang")) bones.push(o as Bone); });
    // He stands somewhere on the stage, not in the middle of all there is.
    const [x, floor] = [4, 1.7];
    cast.root.position.set(x, floor, -2);
    // Every joint of him, and the lowest corner of all he is: at every picture of his fall, as he lies, as he gets up and as he stands again.
    const seen = (time: number, felled?: Felled): readonly Vector3[] => {
      cast.animate(time, 0, 0, null, { ...told, ...(felled === undefined ? {} : { felled }) });
      settle(cast.root);
      return bones.map((b) => b.getWorldPosition(new Vector3()));
    };
    const low = (): number => Math.min(...meshesOf(cast.root).flatMap((m) => Array.from({ length: Math.ceil(m.geometry.getAttribute("position").count / 5) }, (_, i) => cornerOf(m, i * 5, new Vector3()).y))) - floor;
    const long = cast.rises!, frame = 0.016, most = { falls: 0, rises: 0 }, lows: number[] = [];
    let was = seen(1), time = 1;
    const goesOn = (part: keyof typeof most, felled?: Felled): void => {
      const now = seen(time += frame, felled);
      most[part] = Math.max(most[part], ...now.map((p, i) => p.distanceTo(was[i]!)));
      was = now;
    };
    // His sword too, while it falls out of his hand: its point went an eighth of his height into the floor.
    for (let ms = 0; ms <= 1200; ms += 16) {
      goesOn("falls", { ms, left: 1 });
      if (ms % 48 === 0) lows.push(low());
    }
    expect(Math.min(...lows), "he falls").toBeGreaterThan(-0.045);
    expect(low(), "he lies").toBeGreaterThan(-0.045);
    for (let ms = 0; ms < long; ms += 16) {
      goesOn("rises", { ms: 1200 + ms, left: 1 - ms / long, up: ms / long });
      if (ms % 64 === 0) lows.push(low());
    }
    goesOn("rises");
    expect(most.rises).toBeLessThan(most.falls);
    expect(Math.min(...lows), "he gets up").toBeGreaterThan(-0.045);
  });

  it("has the Picture Framer tell his three moves by how he has his frame, over the floor and in his hand, with a trick of hers in it wherever it goes, until he falls", async () => {
    const load = vi.spyOn(TextureLoader.prototype, "load").mockImplementation((_, then) => {
      const map = new Texture({ width: 640, height: 320 } as HTMLImageElement);
      then?.(map);
      return map as ReturnType<TextureLoader["load"]>;
    });
    try {
      const { falls, goes, strikes } = BODIES.framer, figure = await read("framer"), moves = ["straighten", "nail", "frames"] as const;
      for (const runs of [1, 0]) {
        const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
        let time = 1;
        const goesOn = (told: Partial<Told>): unknown => cast.animate(runs === 0 ? 0 : (time += 0.02), 0, 0, null, { struck: null, walked: null, ...told });
        const frame = (): readonly Vector3[] => {
          settle(cast.root);
          return meshesOf(cast.root).filter((m) => m.name !== "picture" && m.name !== "pane").flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => holderOf(m, i).startsWith("second")).map((i) => cornerOf(m, i, new Vector3())));
        };
        const picture = (of: "picture" | "pane" = "picture"): readonly Vector3[] => meshesOf(cast.root).filter((m) => m.name === of).flatMap((m) => Array.from({ length: 4 }, (_, i) => cornerOf(m, i, new Vector3())));
        const at = (name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3());
        const stood = new Map<string, readonly Vector3[]>();
        for (const shows of [undefined, "a trick of hers"]) {
          for (const next of moves) {
            for (let i = 0; i < 40; i++) goesOn({ ready: next, ...(shows === undefined ? {} : { shows, mood: { pane: 1 } }) });
            const bars = frame(), hung = picture(), what = `${next}, ${shows ?? "nothing in it"}, ${runs}`;
            expect(Math.min(...bars.map((p) => p.y)), what).toBeGreaterThan(-0.045);
            expect(Math.min(...bars.map((p) => p.distanceTo(at("fist1")))), what).toBeLessThan(0.1);
            // Her trick, and over it the glass he has of her Block.
            expect(hung, what).toHaveLength(shows === undefined ? 0 : 4);
            expect(picture("pane"), what).toEqual(hung);
            // All of it is behind the bars, and it fills the most of what is between them.
            for (const k of ["x", "y"] as const) {
              const [from, to] = [Math.min(...bars.map((p) => p[k])), Math.max(...bars.map((p) => p[k]))];
              for (const p of hung) {
                expect(p[k], `${what} ${k}`).toBeGreaterThan(from - 0.01);
                expect(p[k], `${what} ${k}`).toBeLessThan(to + 0.01);
              }
              if (hung.length > 0) expect(Math.max(...hung.map((p) => p[k])) - Math.min(...hung.map((p) => p[k])), `${what} ${k}`).toBeGreaterThan(0.75 * (to - from));
            }
            if (shows === undefined) stood.set(next, [at("fist-1"), at("second-top"), at("second-low")]);
          }
        }
        for (const a of moves) for (const b of moves) if (a < b) {
          expect(Math.max(...stood.get(a)!.map((p, i) => p.distanceTo(stood.get(b)![i]!))), `${a} and ${b}`).toBeGreaterThan(0.12);
        }
        // Down with him: the trick is hers again, he lies, and the top bar comes to the floor after him.
        const down = new Map<number, { readonly hips: number; readonly top: number; readonly low: number; readonly high: number }>();
        for (let ms = 0; ms <= 1200; ms += 20) {
          goesOn({ shows: "a trick of hers", mood: { pane: 1 }, felled: { ms, left: 1 } });
          expect([...picture(), ...picture("pane")], `falls ${ms}`).toEqual([]);
          const bars = frame();
          down.set(ms, { hips: at("hips").y, top: at("second-top").y, low: Math.min(...bars.map((p) => p.y)), high: Math.max(...bars.map((p) => p.y)) });
        }
        const lies = down.get(340)!, end = down.get(1200)!;
        expect(lies.hips - end.hips).toBeLessThan(0.02);
        expect(lies.top - end.top).toBeGreaterThan(0.1);
        expect(Math.min(...[...down.values()].map((d) => d.low))).toBeGreaterThan(-0.045);
        expect(end.high).toBeLessThan(0.35);
      }
    } finally {
      load.mockRestore();
    }
  });

  it("has the Cook tell his moves by how he has his lid, clap it down over her wherever she stands, and sit down as he falls, the lid flat on the floor last of all", async () => {
    const { falls, goes, strikes } = BODIES.cook, figure = await read("cook");
    for (const runs of [1, 0]) {
      const stood = () => {
        const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
        let time = 1;
        return { cast, goesOn: (told: Partial<Told>): unknown => cast.animate(runs === 0 ? 0 : (time += 0.02), 0, 0, null, { struck: null, walked: null, ...told }) };
      };
      const cornersOf = (cast: Cast, of: (holder: string) => boolean): readonly Vector3[] => {
        settle(cast.root);
        return meshesOf(cast.root).flatMap((m) => Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / 3) }, (_, i) => 3 * i).filter((i) => of(holderOf(m, i))).map((i) => cornerOf(m, i, new Vector3())));
      };
      const lidOf = (cast: Cast): readonly Vector3[] => cornersOf(cast, (holder) => holder === "second");
      const middle = (all: readonly Vector3[]): Vector3 => all.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(all.length), high = (all: readonly Vector3[]): number => Math.max(...all.map((p) => p.y)) - Math.min(...all.map((p) => p.y));
      const face = (cast: Cast): readonly number[] => ["face-jaw", "face-brow1", "face-grin1"].flatMap((name) => { const o = cast.root.getObjectByName(name)!; return [...o.position.toArray(), ...o.quaternion.toArray()]; }), apart = (a: readonly number[], b: readonly number[]): number => Math.max(...a.map((x, i) => Math.abs(x - b[i]!)));
      // Before each of them his lid is somewhere else, and he is never in the middle of another.
      const { cast, goesOn } = stood(), before = [undefined, "grab", "flame"].map((ready) => {
        for (let i = 0; i < 40; i++) goesOn(ready === undefined ? {} : { ready });
        return middle(lidOf(cast));
      });
      for (const [i, a] of before.entries()) for (const b of before.slice(i + 1)) expect(a.distanceTo(b), `${runs}`).toBeGreaterThan(0.15);
      // What he strikes with ends on her, on the ground or up on a step; his lid lies over her as it does.
      for (const [rises, tall] of [[0, 0.7], [0.1, 0.52], [0.3, 0.52], [0.42, 0.42]] as const) for (const using of ["knife", "grab"]) {
        const { cast, goesOn } = stood();
        goesOn({ swing: { at: 1, left: 1, held: 0.1, by: "blow", with: using, rises, tall } });
        const end = (cast.tip!(new Vector3())!.y - rises) / tall, what = `${using} at ${rises}, ${runs}`;
        expect(end, what).toBeGreaterThan(0.24);
        expect(end, what).toBeLessThan(1.05);
        if (using === "grab") expect(high(lidOf(cast)), what).toBeLessThan(0.24);
      }
      // Fire comes out from under the lid, not out of his apron.
      const boils = stood();
      boils.goesOn({ swing: { at: 0.9, left: 1, by: "blow", with: "flame" } });
      settle(boils.cast.root);
      expect(boils.cast.muzzle!.getWorldPosition(new Vector3()).distanceTo(middle(lidOf(boils.cast))), `${runs}`).toBeLessThan(0.1);
      // Regression (filmed 2026-12-24): the blow that felled him lifted him off the road, and he stood on nothing while his knees gave.
      expect(boils.cast.falls!.stays).toBe(true);
      // What he knows of the fight is in his face, and Block on him takes none of it.
      const plain = stood(), grim = stood();
      plain.goesOn({});
      grim.goesOn({ mood: { grim: 1, pane: 1 } });
      expect(apart(face(plain.cast), face(grim.cast)), `${runs}`).toBeGreaterThan(0.02);
      const down = stood(), lids = new Map<number, readonly Vector3[]>();
      for (let ms = 0; ms <= 1600; ms += 20) {
        down.goesOn({ felled: { ms, left: 1 } });
        expect(Math.min(...cornersOf(down.cast, () => true).map((p) => p.y)), `falls ${ms}, ${runs}`).toBeGreaterThan(-0.075);
        lids.set(ms, lidOf(down.cast));
      }
      expect(high(lids.get(900)!), `${runs}`).toBeGreaterThan(0.25);
      expect(high(lids.get(1200)!), `${runs}`).toBeLessThan(0.12);
      expect(down.cast.root.getObjectByName("hips")!.getWorldPosition(new Vector3()).y).toBeLessThan(0.25);
    }
  });

  it("has the Critic tell his three moves by how he has his quill, his other fist on his hip; turn his face away once, and only as it comes to be so; and go over backwards in one piece, his quill standing on by itself, then across him", async () => {
    const { falls, goes, strikes } = BODIES.critic, figure = await read("critic");
    for (const runs of [1, 0]) {
      const stood = () => {
        const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, strikes: { ...STRIKES, ...strikes } });
        let time = 1;
        return { cast, goesOn: (told: Partial<Told>): unknown => cast.animate(runs === 0 ? 0 : (time += 0.02), 0, 0, null, { struck: null, walked: null, ...told }) };
      };
      const cornersOf = (cast: Cast, joint: string): readonly Vector3[] => {
        settle(cast.root);
        return meshesOf(cast.root).flatMap((m) => Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / 3) }, (_, i) => 3 * i).filter((i) => holderOf(m, i) === joint).map((i) => cornerOf(m, i, new Vector3())));
      };
      const middle = (all: readonly Vector3[]): Vector3 => all.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(all.length), high = (all: readonly Vector3[]): number => Math.max(...all.map((p) => p.y)) - Math.min(...all.map((p) => p.y));
      const at = (cast: Cast, name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3());
      let stands: Quaternion | undefined;
      const { cast, goesOn } = stood(), quills = [undefined, "knife", "reach", "guard"].map((ready) => {
        for (let i = 0; i < 40; i++) goesOn(ready === undefined ? {} : { ready });
        settle(cast.root);
        expect(at(cast, "fist1").distanceTo(at(cast, "hips")), `${ready}, ${runs}`).toBeLessThan(0.24);
        // From its edge a quill is a stick: whichever way he has it, the side of it is to us that is as he only stands.
        const lies = cast.root.getObjectByName("weapon")!.getWorldQuaternion(new Quaternion());
        stands ??= lies.clone().invert();
        expect(new Vector3(0, 0, 1).applyQuaternion(lies.multiply(stands)).z, `${ready}, ${runs}`).toBeGreaterThan(0.95);
        return cornersOf(cast, "weapon").toSorted((a, b) => a.distanceTo(at(cast, "fist-1")) - b.distanceTo(at(cast, "fist-1"))).at(-1)!;
      });
      for (const [i, a] of quills.entries()) for (const b of quills.slice(i + 1)) expect(a.distanceTo(b), `${runs}`).toBeGreaterThan(0.25);
      // Her first landing had no star: with time going by he has his face away from it for a moment, and then no more.
      const bored = stood(), faces = (): number => { settle(bored.cast.root); return new Vector3(0, 0, 1).applyQuaternion(bored.cast.root.getObjectByName("crown")!.getWorldQuaternion(new Quaternion())).x; };
      for (let i = 0; i < 40; i++) bored.goesOn({ mood: {} });
      const was = faces(), away = Array.from({ length: 200 }, () => (bored.goesOn({ mood: { enough: 1 } }), Math.abs(faces() - was)));
      if (runs === 1) expect(Math.max(...away)).toBeGreaterThan(0.6);
      else expect(Math.max(...away)).toBeLessThan(0.01);
      expect(away.at(-1)!).toBeLessThan(0.05);
      // One he finds so as he steps in is no news to him.
      const late = stood();
      late.goesOn({ mood: { enough: 1 } });
      const first = at(late.cast, "crown").x;
      for (let i = 0; i < 40; i++) late.goesOn({ mood: { enough: 1 } });
      expect(Math.abs(at(late.cast, "crown").x - first)).toBeLessThan(0.02);
      const down = stood();
      const falling = (ms: number): void => { for (const k of [0.25, 0.5, 0.75, 1]) down.goesOn({ felled: { ms: ms * k, left: 1 } }); };
      falling(700);
      expect(high(cornersOf(down.cast, "weapon")), `his quill stands, ${runs}`).toBeGreaterThan(0.8);
      expect(at(down.cast, "crown").y, `and he goes over, ${runs}`).toBeLessThan(0.75);
      falling(2000);
      expect(high(cornersOf(down.cast, "weapon")), `his quill lies, ${runs}`).toBeLessThan(0.4);
      expect(middle(cornersOf(down.cast, "hang-hat")).distanceTo(at(down.cast, "crown")), `his hat is off, ${runs}`).toBeGreaterThan(0.2);
      expect(at(down.cast, "crown").y, `${runs}`).toBeLessThan(0.3);
    }
  });

  it("has Lord Alabaster tell his moves by how he has his rod and where he looks, go down on it whole where he gets up again, and break it last where he does not", async () => {
    const { falls, goes, idles, strikes } = BODIES.lord, figure = await read("lord"), joint = (cast: Cast, name: string): Object3D => cast.root.getObjectByName(name)!;
    const at = (cast: Cast, name: string): Vector3 => joint(cast, name).getWorldPosition(new Vector3()), turn = (cast: Cast, name: string): Quaternion => joint(cast, name).quaternion.clone();
    for (const runs of [1, 0]) {
      const stood = () => {
        const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, idles, strikes: { ...STRIKES, ...strikes } });
        let time = 1;
        return { cast, goesOn: (told: Partial<Told>): void => { cast.animate(runs === 0 ? 0 : (time += 0.02), 0, 0, null, { struck: null, walked: null, ...told }); settle(cast.root); } };
      };
      // The carved hand is somewhere else before each of them.
      const { cast, goesOn } = stood(), eyes = new Map<string, number>(), before = ["reach", "order", "carts", "pieces"].map((ready) => {
        for (let i = 0; i < 40; i++) goesOn({ ready });
        const hand = at(cast, "weapon-far"), looks = turn(cast, "face-eye1");
        let far = 0;
        for (let i = 0; i < 400; i++) { goesOn({ ready }); far = Math.max(far, looks.angleTo(turn(cast, "face-eye1"))); }
        eyes.set(ready, far);
        return hand;
      });
      for (const [i, a] of before.entries()) for (const b of before.slice(i + 1)) expect(a.distanceTo(b), `${runs}`).toBeGreaterThan(0.12);
      // Now and then he has an eye on his floor, and never while he is about to strike her himself.
      expect(eyes.get("reach"), `${runs}`).toBeLessThan(0.01);
      for (const calm of ["order", "carts", "pieces"]) if (runs === 1) expect(eyes.get(calm), calm).toBeGreaterThan(0.1);
      const breaks = (back: boolean): readonly (readonly [ms: number, bent: number])[] => {
        const down = stood();
        down.goesOn({});
        const whole = turn(down.cast, "weapon-far"), train = at(down.cast, "hang-train").distanceTo(at(down.cast, "fist1"));
        const all = Array.from({ length: 80 }, (_, i) => {
          down.goesOn({ felled: { ms: i * 20, left: 1, ...(back ? { back: true as const } : {}) } });
          return [i * 20, whole.angleTo(turn(down.cast, "weapon-far"))] as const;
        });
        if (back) expect(at(down.cast, "hang-train").distanceTo(at(down.cast, "fist1")), "he keeps his train").toBeLessThan(train + 0.1);
        return all;
      };
      expect(Math.max(...breaks(true).map(([, bent]) => bent)), `${runs}`).toBeLessThan(0.02);
      const last = breaks(false), first = last.find(([, bent]) => bent > 0.05)!;
      expect(last.at(-1)![1], `${runs}`).toBeGreaterThan(0.3);
      // Last of all, and well before the page turns (BOSS_GOES).
      expect(first[0]).toBeGreaterThan(750);
      expect(first[0]).toBeLessThan(1100);
    }
  });

  it("has an Unbending tell his three moves by how he stands, bring the bells of his hammer over on her, and go over backwards in one piece, his hammer dropping out of his open hand last of all", async () => {
    for (const foe of ["knight", "knight_captain"]) {
      const { body } = WHOSE[foe]!, { falls, goes, hurt, strikes } = BODIES[body as "knight" | "captain"], figure = await read(body);
      for (const runs of [1, 0]) {
        const stood = () => {
          const cast = stand(figure, { height: 1, ground: 0, turn: -33, falls, goes, hurt, strikes: { ...STRIKES, ...strikes } });
          let time = 1;
          return { cast, goesOn: (told: Partial<Told>): void => { cast.animate(runs === 0 ? 0 : (time += 0.02), 0, 0, null, { struck: null, walked: null, ...told }); settle(cast.root); } };
        };
        const at = (cast: Cast, name: string): Vector3 => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3()), turn = (cast: Cast, name: string): Quaternion => cast.root.getObjectByName(name)!.getWorldQuaternion(new Quaternion());
        /** How many corners of what he carries are inside his planks, a hand's breadth in: they are nearly a box in their own joint's axes (the captain's great bell is a few corners inside it as he only stands; the shaft was nearly six hundred). */
        const inPlanks = (cast: Cast): number => {
          const back = cast.root.getObjectByName("body")!.matrixWorld.clone().invert(), planks = new Box3(), all = meshesOf(cast.root), p = new Vector3();
          const each = (which: (name: string) => boolean, does: () => void): void => { for (const m of all) for (let i = 0; i < m.geometry.getAttribute("position").count; i++) if (which(holderOf(m, i))) { cornerOf(m, i, p).applyMatrix4(back); does(); } };
          each((n) => n === "body", () => planks.expandByPoint(p));
          planks.expandByScalar(-0.03);
          let n = 0;
          each((n) => n === "weapon", () => { if (planks.containsPoint(p)) n++; });
          return n;
        };
        /** How many corners of what he carries are where his head or what is on it is, to a fiftieth of his height. */
        const onCrown = (cast: Cast): number => {
          const all = meshesOf(cast.root), p = new Vector3(), at = (which: RegExp): readonly string[] => all.flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => which.test(holderOf(m, i))).map((i) => cornerOf(m, i, p).toArray().map((x) => Math.round(x * 50)).join()));
          const head = new Set(at(/^(crown|hang-ring|face)/));
          return at(/^weapon$/).filter((x) => head.has(x)).length;
        };
        /** The middle of the two bells his hammer is made of, by their clappers. */
        const bells = (cast: Cast): Vector3 => at(cast, "hang-clap1").add(at(cast, "hang-clap-1")).multiplyScalar(0.5);
        const { cast, goesOn } = stood(), before = [undefined, "club", "wall", "turn"].map((ready) => {
          for (let i = 0; i < 40; i++) goesOn(ready === undefined ? {} : { ready });
          // Regression (seen 2026-12-24): as he waited with his hammer up, its shaft went in at his planks and came out between his legs.
          expect(inPlanks(cast), `${foe} has it before him, ${ready}, ${runs}`).toBeLessThan(60);
          return [bells(cast), at(cast, "fist1"), at(cast, "crown")];
        });
        for (const [i, a] of before.entries()) for (const b of before.slice(i + 1)) expect(Math.max(...a.map((p, k) => p.distanceTo(b[k]!))), `${foe}, ${runs}`).toBeGreaterThan(0.12);
        // Regression (filmed 2026-12-24): as the captain kicked, the ring on his head stood in the mouth of his hammer's bell.
        for (const k of [0.3, 0.6, 1]) {
          goesOn({ swing: { at: k, left: 1, by: "blow", with: BOOT, held: 0, went: 0, gone: 0 } });
          expect(onCrown(cast), `${foe}'s hammer is clear of his head as he kicks, ${k}, ${runs}`).toBe(0);
        }
        const strikes1 = stood();
        for (const k of [0.2, 0.4, 0.6, 0.8, 1]) strikes1.goesOn({ swing: { at: k, left: 1, by: "blow", with: "club", held: 0, went: 0, gone: 0 } });
        expect(at(strikes1.cast, "fist-1").x - bells(strikes1.cast).x, `${foe} strikes with the bells, ${runs}`).toBeGreaterThan(0.4);
        const down = stood();
        down.goesOn({});
        const neck = turn(down.cast, "crown").angleTo(turn(down.cast, "body")), held = bells(down.cast).distanceTo(at(down.cast, "fist-1")), shut = down.cast.root.getObjectByName("curl1b-1")!.quaternion.clone();
        const falling = (from: number, to: number): void => { for (let ms = from; ms <= to; ms += 20) down.goesOn({ felled: { ms, left: 1 } }); };
        falling(0, 880);
        expect(at(down.cast, "crown").y, `${foe} lies, ${runs}`).toBeLessThan(0.3);
        expect(turn(down.cast, "crown").angleTo(turn(down.cast, "body")), "his bell is set down on him").toBeCloseTo(neck, 1);
        expect(Math.abs(bells(down.cast).distanceTo(at(down.cast, "fist-1")) - held), `${foe} has it in his hand still, ${runs}`).toBeLessThan(0.03);
        const over = bells(down.cast).y;
        falling(900, 2000);
        expect(over - bells(down.cast).y, `${foe}'s hammer drops, ${runs}`).toBeGreaterThan(0.15);
        expect(bells(down.cast).y, `${foe}'s hammer lies, ${runs}`).toBeLessThan(0.2);
        expect(down.cast.root.getObjectByName("curl1b-1")!.quaternion.angleTo(shut), `his hand is open, ${runs}`).toBeGreaterThan(0.3);
        // Tripped, he keeps hold of it and comes up again with it.
        const trips = stood();
        for (let ms = 0; ms <= 1400; ms += 20) trips.goesOn({ felled: { ms, left: 1, back: true } });
        expect(at(trips.cast, "crown").y, `${foe} is over, ${runs}`).toBeLessThan(0.3);
        expect(Math.abs(bells(trips.cast).distanceTo(at(trips.cast, "fist-1")) - held), `${foe} keeps it, ${runs}`).toBeLessThan(0.03);
      }
    }
  });

  // Regression (filmed 2026-12-24): the page after Suet's fight came up while his lid still stood on its rim, and it was heard to fall there.
  it("has a boss's fall over before the page goes on, after the hardest blow there is, which holds him the longest", () => {
    const bosses = Object.entries(WHOSE).filter(([foe]) => foe !== "player" && weightOf(foe) === "boss");
    expect(bosses.map(([foe]) => foe)).toContain("cook");
    for (const [foe, row] of bosses) {
      const body: Body = BODIES[row!.body];
      if (body.posed) continue;
      expect(blowPause({ amount: 999, by: "small", blocked: false, force: 1 }) + liesAfter(body.falls), foe).toBeLessThanOrEqual(BOSS_GOES.ms - 100);
    }
  });

  // Regression (filmed 2026-12-23): soldiers and Sergeants lay a fifth of their height under the front edge of the floor.
  it("lies on the ground it is laid on with all it wears and holds, whichever body it is, none of it under that and none of it in the air", { timeout: 60_000 }, async () => {
    for (const [key, row] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      const body: Body = BODIES[row.body];
      if (body.posed) continue;
      const cast = stand(await read(row.body), { height: row.tall, ground: 0, turn: -33, falls: body.falls, goes: body.goes, coat: row.coat, without: row.without, swells: row.swells, strikes: { ...STRIKES, ...body.strikes } });
      const group = new Group(), line = 1.7;
      group.add(cast.root);
      group.scale.setScalar(2);
      for (const ms of [120, 240, 360, 480, 600, 5000]) {
        group.position.set(4, line, -2);
        cast.animate(1 + ms / 1000, 0, 0, null, { struck: null, walked: null, felled: { ms, left: 1 } });
        lay(group, line, 1);
        settle(group);
        const low = (Math.min(...meshesOf(cast.root).flatMap((m) => Array.from({ length: Math.ceil(m.geometry.getAttribute("position").count / 3) }, (_, i) => cornerOf(m, i * 3, new Vector3()).y))) - line) / 2 / row.tall;
        expect(low, `${key}, ${ms} ms`).toBeGreaterThan(-0.015);
        if (ms > 600) expect(low, `${key} lies`).toBeLessThan(0.03);
      }
    }
  });

  // Regression (filmed 2026-12-24): his train and his broken rod went a twentieth of his height into the floor, so that he was laid that far over it, on nothing.
  // Regression (filmed 2026-12-24): where he keeps it over his arm, to get up again, the end of his train stood up on its edge, a quarter of his height over the floor, and swung round him so.
  it("lets Lord Alabaster go down on his knees and hands with his train and his rod on the floor, for good and to get up again", async () => {
    const row = WHOSE["lord"]!, body = BODIES[row.body] as Extract<Body, { readonly falls: unknown }>;
    for (const back of [false, true]) {
      const { root, animate } = stand(await read(row.body), { height: 1, ground: 0, turn: -33, falls: body.falls, goes: body.goes, strikes: { ...STRIKES, ...body.strikes } });
      for (const ms of [120, 300, 450, 600, 800, 1000, 1400, 5000]) {
        animate(1 + ms / 1000, 0, 0, null, { struck: null, walked: null, felled: { ms, left: 1, ...(back ? { back: true, again: true } : {}) } });
        expect(groundReach(root)!.low, `${back ? "to get up again" : "for good"}, ${ms} ms`).toBeGreaterThan(-0.03);
        const ends = meshesOf(root).flatMap((m) => Array.from({ length: Math.ceil(m.geometry.getAttribute("position").count / 3) }, (_, i) => i * 3).flatMap((i) => (/^hang-trainl/.test(holderOf(m, i)) ? [cornerOf(m, i, new Vector3()).y] : [])));
        if (ms > 500) expect(Math.max(...ends), `the end of his train, ${ms} ms`).toBeLessThan(0.06);
      }
    }
  });

  // Regression (2026-12-24): the hand he had behind him went down to the floor before him the long way round, up and over his head.
  it("brings a free hand down to the floor and not up over the head first, whoever falls on his hands and however he stood", async () => {
    for (const [key, row] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      const body: Body = BODIES[row.body];
      if (body.posed || body.falls !== "lets") continue;
      const strikes = { ...STRIKES, ...body.strikes }, of = (cast: Cast, name: string): number => cast.root.getObjectByName(name)!.getWorldPosition(new Vector3()).y, high = (cast: Cast): number => of(cast, "fist1") - of(cast, "sleeve1");
      for (const ready of [undefined, ...Object.keys(body.strikes ?? {})]) for (const back of [false, true]) {
        const cast = stand(await read(row.body), { height: 1, ground: 0, turn: -33, falls: body.falls, goes: body.goes, strikes }), told = { struck: null, walked: null, ...(ready === undefined ? {} : { ready }) };
        for (let i = 0; i < 40; i++) cast.animate(1 + i * 0.02, 0, 0, null, told);
        settle(cast.root);
        const stood = high(cast);
        for (let ms = 20; ms <= 900; ms += 40) {
          cast.animate(1.8 + ms / 1000, 0, 0, null, { ...told, felled: { ms, left: 1, ...(back ? { back: true, again: true } : {}) } });
          settle(cast.root);
          expect(high(cast) - stood, `${key} out of ${ready ?? "rest"}, ${ms} ms`).toBeLessThan(0.05);
        }
      }
    }
  });

  it("has the ground it lies on under everybody of every fight, on a desk and on a phone", () => {
    const cases = game.content.cases as unknown as Readonly<Record<string, { readonly enemies: readonly { readonly enemy: string }[] }>>;
    const boxes = [[{ size: { w: 1728, h: 934 }, form: "desk" }, layoutOf], [{ size: { w: 844, h: 390 }, form: "phone" }, phoneLayoutOf]] as unknown as readonly (readonly [DesignBox, LayoutOf])[];
    for (const [box, of] of boxes) for (const [id, { enemies }] of Object.entries(cases)) {
      const place = placeIn({ case: { id } } as unknown as Parameters<typeof placeIn>[0]), laid = of(box, enemies.map((e, uid) => ({ uid, enemy: e.enemy })), place), { floor, raised } = groundOf(laid, place);
      for (const [i, f] of laid.foes.entries()) {
        const x = f.feet.x - laid.stage.x, y = f.feet.y - laid.stage.y, tops = [floor, ...raised.filter((r) => x > r.from && x < r.to).map((r) => r.top)];
        // One who hangs in the air has it under her, further down.
        const far = Math.min(...tops.map((top) => (hangsInAir(enemies[i]!.enemy) && top > y ? 0 : Math.abs(top - y))));
        expect(far / laid.stage.h, `${enemies[i]!.enemy} in ${id}, ${box.form}`).toBeLessThan(0.05);
      }
    }
  });

  // Regression (2026-12-23, seen on film): where he stood off the middle of the stage, the Oathless Knight's legs were drawn up out of sight from the moment he went over until he stood again.
  it("keeps every body whole as it falls, lies and gets up again, and does all of it alike wherever on the stage it stands", async () => {
    for (const id of IDS) {
      const row: Body = BODIES[id];
      if (row.posed) continue;
      const stands = async (at: Vector3) => {
        const cast = stand(await read(id), { height: 1, ground: 0, turn: -33, falls: row.falls, goes: row.goes, strikes: { ...STRIKES, ...row.strikes } }), bones: Bone[] = [];
        cast.root.traverse((o) => { if ((o as Bone).isBone) bones.push(o as Bone); });
        cast.root.position.copy(at);
        return { cast, bones, at };
      };
      const both = [await stands(new Vector3()), await stands(new Vector3(4, 1.7, -2))], long = both[0]!.cast.rises ?? GETS_UP_MS, steps = 12;
      const pictures = [undefined, ...Array.from({ length: 15 }, (_, i): Felled => ({ ms: i * 80, left: 1 })), ...Array.from({ length: steps }, (_, i): Felled => ({ ms: 1200 + (long * i) / steps, left: 1 - i / steps, up: i / steps })), undefined];
      const sizes: number[][] = [];
      pictures.forEach((felled, n) => {
        const [here, there] = both.map(({ cast, bones, at }) => {
          cast.animate(1 + n * 0.08, 0, 0, null, { struck: null, walked: null, ...(felled === undefined ? {} : { felled }) });
          settle(cast.root);
          for (const m of meshesOf(cast.root)) for (let o: Object3D | null = m; o !== null; o = o.parent) expect(o.visible, `${id}: ${m.name}, picture ${n}`).toBe(true);
          sizes.push(bones.map((b) => b.getWorldScale(new Vector3()).x));
          return bones.map((b) => b.getWorldPosition(new Vector3()).sub(at));
        }) as [Vector3[], Vector3[]];
        const off = here.map((p, i) => p.distanceTo(there[i]!)), worst = off.indexOf(Math.max(...off));
        expect(off[worst], `${id}: ${both[0]!.bones[worst]!.name}, picture ${n}`).toBeLessThan(0.002);
        // All but the cords that hang on an apron he sits in: that is drawn in with them on it.
        sizes.at(-1)!.forEach((size, i) => /^hang-cord/.test(both[0]!.bones[i]!.name) || expect(size, `${id}: ${both[0]!.bones[i]!.name}, picture ${n}`).toBeCloseTo(sizes[0]![i]!, 3));
      });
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
    expect(bodiesAhead([], {}, 1)).toEqual(["scuff", "bailiff", "trooper", "captain", "attendant", "knight", "grimshaw", "brute", "crawler", "cook"]);
    expect(bodiesIn("a3_early")).toEqual(["scuff", "bailiff"]);
  });

  it("has the Bailiff's body here where somebody in the fight can have her sign for one", () => {
    // A run gone on with has seen no map, and what the fight waits for is all that is fetched before its stage is built.
    expect(bodiesIn("a3_oath")).toEqual(["scuff", "oathless", "bailiff"]);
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
