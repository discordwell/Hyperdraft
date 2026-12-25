// The bodies out of paintings that the people of the Foundation, its task forces and five of the big SCPs stand in (skin/body/foes.ts, worn.ts):
// what can break with nobody seeing it. How they look is looked at on the makers' page (skin/body/try-foes.ts, `?foe=all`);
// no test says anything of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/soldiers.test.ts

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { NEW_PROFILE, newRun, seed, type CaseId } from "../../../../packages/core/src/index.ts";
import { open, overBudget, costsOf, wanting } from "../../../../packages/shell/node/figures.ts";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Act, Told } from "../../../../packages/shell/src/stage/director.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { FALLEN_ROLES } from "../../art/fallen.ts";
import { game } from "../../content/index.ts";
import { roomOf } from "../../mechanics/cage/data.ts";
import { FOES, foeIs, foeNow, foeOf, type Fits, type FoeId } from "../skin/body/foes.ts";
import { stillName } from "../skin/body/foe-still.ts";
import { BONES, worn } from "../skin/body/worn.ts";
import { castKind, makeCast } from "../skin/cast.ts";
import { BURSTS, COMMANDS, COMMANDS_ALL, FLEES, SEAMS, SLAMS, foeActOf, stanced, type Stance } from "../skin/foe-acts.ts";
import { PORTER } from "../skin/names.ts";
import { casting, dressedAs, whoOf } from "../skin/prisoners.ts";
import { engine, foesNext } from "../engine.tsx";
import type { BeastState } from "../shape.tsx";
import { walker } from "./walker.ts";
import { look } from "../art.tsx";

const DIR = join(import.meta.dirname, "../skin/figures/foes"), IDS = Object.keys(FOES) as FoeId[];
const fileOf = (id: FoeId): string => join(DIR, `${id}.glb`);
/** The art key it stands as: its file's name, but the Doorman's, who has the Porter's. */
const artOf = (id: FoeId): string => (id === "a3_gate_one" ? PORTER : `enemy/beast_${id}`);

/** A body's joints as its file has them and what it says of itself, with a shape on them that is not looked at: its own is packed, and its pictures nothing here can read. */
function bonesOf(id: FoeId, without: readonly string[] = []): Figure {
  const { gltf } = open(readFileSync(fileOf(id)));
  type Node = { name?: string; children?: number[]; translation?: [number, number, number]; rotation?: [number, number, number, number]; extras?: { joint?: string } };
  const nodes = (gltf.nodes ?? []) as Node[], says = gltf.scenes![0] as { nodes: number[]; extras: Record<string, unknown> }, all: THREE.Bone[] = [];
  const made = nodes.map((n) => {
    const joint = n.extras?.joint, o = joint === undefined ? new THREE.Group() : new THREE.Bone();
    o.name = joint ?? n.name ?? "";
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    Object.assign(o.userData, n.extras ?? {});
    if (o instanceof THREE.Bone && !without.includes(o.name)) all.push(o);
    return o;
  });
  nodes.forEach((n, i) => n.children?.forEach((c) => made[i]!.add(made[c]!)));
  const scene = new THREE.Group();
  for (const i of says.nodes) scene.add(made[i]!);
  Object.assign(scene.userData, says.extras);
  scene.updateMatrixWorld(true);
  const shape = new THREE.BoxGeometry(0.4, 1.8, 0.3, 3, 3, 3).translate(0, 0.9, 0), n = shape.getAttribute("position").count;
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Array(n * 4).fill(0), 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
  const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
  mesh.name = "figure";
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  return figureOf(scene, []);
}
afterEach(() => IDS.forEach((id) => foeIs(id, null)));

/** Everything one does, from its start to its end: how it stands, and what the stage tells of it. */
const STANCES: readonly Stance[] = ["braced", "shut", "shoves", "sleeps", "holds"];
const GOES: readonly string[] = [FLEES, BURSTS, "follows", "rolls", "rams", "shutsDoor", "walksOut", "answers", "runsOff"];

/** What only one of them does: its rule's stances and acts, and what readies its blows. */
const OWN: Readonly<Partial<Record<FoeId, { readonly so: readonly Stance[]; readonly goes: readonly string[] }>>> = {
  scp_096: { so: ["sobs", "seen", "huddles"], goes: [] },
  director: { so: ["orders", "braced_2", "switches", "tooth_6", "penned"], goes: [COMMANDS, COMMANDS_ALL, "winds", "harder"] },
  a2_scp_106: { so: ["in_wall", "braced_2", "braced_3", "penned"], goes: ["comesUp", "caught", "sinks", "winds"] },
  a3_gate_one: { so: ["bows", "flaps", "winds", "reaches", "key_7", "penned"], goes: [SLAMS, SEAMS, "throws", "feeds"] },
  a3_scp_035: { so: ["braced_2", "braced_3", "sheds", "fell", "penned"], goes: [] },
};

describe("the bodies out of paintings", () => {
  it.each(IDS)("%s: his file can stand in the game, his pictures lie beside it, and a build would say so if not", (id) => {
    expect(existsSync(fileOf(id)), `${id}.glb is not there`).toBe(true);
    const glb = readFileSync(fileOf(id)), { men }: Fits = FOES[id];
    expect(wanting(fileOf(id), glb)).toEqual([]);
    expect(overBudget(costsOf(glb))).toEqual([]);
    for (let who = 0; who < (men ?? 1); who++) expect(existsSync(join(DIR, `${stillName(id, who, men)}.webp`)), stillName(id, who, men)).toBe(true);
    const row = (JSON.parse(readFileSync(join(DIR, "needs.json"), "utf8")) as { for: string[]; joints: string[] }[]).find((r) => r.for.includes(`${id}.glb`));
    expect(row?.joints).toEqual(expect.arrayContaining([...BONES]));
  });

  it("whoever lies on a room's floor has his picture", () => {
    for (const role of FALLEN_ROLES) expect(existsSync(join(DIR, `fallen-${role}.webp`)), role).toBe(true);
  });

  it("no file lies there that nobody stands in", () => {
    expect(readdirSync(DIR).filter((f) => f.endsWith(".glb")).map((f) => basename(f, ".glb")).toSorted()).toEqual(IDS.toSorted());
  });

  it("tells which bone a body lacks", () => {
    foeIs("guard", { figure: bonesOf("guard", ["fist1"]), wears: worn });
    expect(() => makeCast("enemy/beast_guard")).toThrow("fist1");
  });

  // Regression (2026-12-24): the Researcher and Site Security were painted with one leg all but straight, and it was wrung by
  // a quarter turn as they stood: the coat came apart at the belt.
  it.each(IDS)("%s: as he stands his legs are as his file has them", (id) => {
    const figure = bonesOf(id), rest = new Map<string, THREE.Quaternion>();
    figure.scene.traverse((o) => { if (o instanceof THREE.Bone) rest.set(o.name, o.getWorldQuaternion(new THREE.Quaternion())); });
    foeIs(id, { figure, wears: worn });
    makeCast(artOf(id)).root.traverse((o) => {
      if (o instanceof THREE.Bone && /^(leg|shin|shoe)/.test(o.name)) expect(THREE.MathUtils.radToDeg(o.quaternion.angleTo(rest.get(o.name)!)), o.name).toBeLessThan(12);
    });
  });

  // Regression (2026-12-24): the ring on the Breacher's ram said nothing of how it swings, so the first frame that swung it
  // had numbers that are none in one bone, and all of him was gone from the fight.
  it.each(IDS)("%s: every bone has a place at every moment of all he does, and his feet stay on the floor", (id) => {
    foeIs(id, { figure: bonesOf(id), wears: worn });
    const key = dressedAs(artOf(id), 1);
    const plays = (as: string, what: string, at: (t: number) => readonly [attack: number, hit: number, act: Act | null, told: Told | null]): void => {
      const f = makeCast(as), home = [f.root.position.clone(), f.root.quaternion.clone(), f.root.scale.clone()] as const, bones: THREE.Object3D[] = [];
      f.root.traverse((o) => { if (o instanceof THREE.Bone) bones.push(o); });
      expect(bones.length, `${what}: he is not in his body`).toBeGreaterThan(BONES.length);
      for (let k = 0; k <= 60; k++) {
        f.root.position.copy(home[0]); f.root.quaternion.copy(home[1]); f.root.scale.copy(home[2]);
        f.animate(1 + k / 60, ...at(k / 60));
        for (const bone of bones) expect(Number.isFinite([...bone.position.toArray(), ...bone.quaternion.toArray()].reduce((a, b) => a + b)), `${what} at ${k}: ${bone.name}`).toBe(true);
        const low = Math.min(...["shoe-1", "shoe1"].map((n) => bones.find((b) => b.name === n)!.position.y));
        expect(low, `${what} at ${k}: an ankle`).toBeGreaterThan(0.03);
      }
    };
    const act = (name: string, at: number, to: number | null): Act => ({ name, began: 1, at, to: to === null ? null : { across: to, up: 0, tall: 1, who: "e2" }, blows: { landed: 0, of: 1, next: 0 } });
    plays(key, "stands", () => [0, 0, null, null]);
    plays(key, "strikes", (t) => [Math.sin(t * 7), 0, null, null]);
    plays(key, "is struck", (t) => [0, 1 - t, null, { struck: { ms: t * 300, hard: 1, toward: 1, flash: false }, walked: null } as unknown as Told]);
    for (const so of [...STANCES, ...(OWN[id]?.so ?? [])]) plays(stanced(key, so), so, () => [0, 0, null, null]);
    for (const name of [...GOES, ...(OWN[id]?.goes ?? [])]) plays(key, name, (t) => name === FLEES || name === BURSTS ? [0, 0, act(name, t, null), { struck: null, walked: { ms: t * 1000, of: 700 } } as unknown as Told] : [0, 0, act(name, t, foeActOf(name)!.aim === "none" ? null : -2), null]);
  });

  // The stage would lift all of one who does not say so with a breath of its own, his shoes too (the Beast did, filmed 2026-12-24).
  it.each(IDS)("%s breathes with his shoes on the floor", (id) => {
    foeIs(id, { figure: bonesOf(id), wears: worn });
    const { root, animate, planted } = makeCast(dressedAs(artOf(id), 0));
    expect(planted).toBe(true);
    const at = (name: string): THREE.Vector3 => { let bone: THREE.Object3D | null = null; root.traverse((o) => { if (o instanceof THREE.Bone && o.name === name) bone = o; }); return bone!.getWorldPosition(new THREE.Vector3()); };
    const seen = Array.from({ length: 120 }, (_, k) => { animate(5 + k / 30, 0, 0); root.updateMatrixWorld(true); return { shoes: [at("shoe1").y, at("shoe-1").y], crown: at("crown") }; });
    const over = (of: readonly number[]): number => Math.max(...of) - Math.min(...of);
    for (const k of [0, 1]) expect(over(seen.map(({ shoes }) => shoes[k]!)), "a shoe goes up and down").toBeLessThan(0.004);
    expect(Math.max(...seen.map(({ crown }) => crown.distanceTo(seen[0]!.crown))), "nothing of him moves").toBeGreaterThan(0.004);
  });
  it("the drawn one is unseen under his body, and seen where there is none", () => {
    const seen = (): number => { let n = 0; makeCast("enemy/beast_guard").root.traverseVisible((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.SkinnedMesh) && o.geometry.getAttribute("position") !== undefined) n++; }); return n; };
    expect(seen()).toBeGreaterThan(5);
    foeIs("guard", { figure: bonesOf("guard"), wears: worn });
    expect(seen()).toBe(0);
    expect(foeNow("guard")).not.toBeNull();
  });
});

describe("three prisoners in a room", () => {
  const men = (figures: readonly { readonly art: string }[]): readonly number[] => figures.map((f) => whoOf(f.art));
  it("are three men, whoever comes in is another, and each stays who he is as the others go", () => {
    const cast = casting(), at = (...ids: string[]) => cast([{ id: "hero", art: "hero" }, ...ids.map((id) => ({ id, art: id === "e2" ? "enemy/beast_captain" : "enemy/beast_moth+braced" }))]).slice(1);
    expect(men(at("e1", "e2", "e4"))).toEqual([0, 0, 1]);
    expect(at("e1")[0]!.art).toBe("enemy/beast_moth+braced");
    expect(men(at("e1", "e4", "e7"))).toEqual([0, 1, 2]);
    expect(men(at("e4", "e7"))).toEqual([1, 2]);
    expect(men(at("e4", "e7", "e9"))).toEqual([1, 2, 0]);
  });
});

describe("whose bodies are fetched", () => {
  it("are those of the room he is in, then of the rooms he can go to next, and of no other", () => {
    const bot = walker();
    let state = newRun(game, { seed: seed(70_001), difficulty: "regular", profile: NEW_PROFILE }) as BeastState, met = 0;
    for (let k = 0; k < 300 && met < 4; k++) {
      const obs = engine.observe(state), next = foesNext(obs), { map } = state.run, { screen } = state;
      const inside = (id: string | null | undefined): readonly string[] => (id == null ? [] : roomOf(game, game.content.cases[id as CaseId]!));
      const here = [...new Set(inside(screen.screen === "encounter" ? (screen.enc.caseId as string) : null))];
      expect(next.slice(0, here.length)).toEqual(here);
      if (map !== undefined && map !== null) {
        const at = map.stops.find((s) => s.id === map.at), ahead = map.stops.filter((s) => (at === undefined ? s.row === 0 : at.to.includes(s.id)));
        const more = ahead.flatMap((s) => inside((map.dealt?.[s.id] ?? s.case) as string | null));
        expect(new Set(next)).toEqual(new Set([...here, ...more]));
      }
      if (here.length > 0) met++;
      const went = engine.step(state, bot.decide(obs, publicModel(game, state)).key as never);
      if (!went.ok) break;
      state = went.state;
    }
    expect(met).toBeGreaterThan(0);
  });

  it("are asked for by the files of those who stand there", () => {
    const kinds = roomOf(game, game.content.cases["beast_third_chair" as never]!).map((e) => foeOf(castKind(look.figureArt(e)) ?? ""));
    expect(new Set(kinds)).toEqual(new Set(["hands", "third_chair", "captain", "guard"]));
  });
});
