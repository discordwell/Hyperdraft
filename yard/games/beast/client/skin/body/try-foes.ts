// A page for whoever makes them, never a player's: every move of whoever comes for him in a body out of a painting (foes.ts),
// each at five moments, in the fights' own light. In a page server, or a build made with `--mode makers`:
//
//   (packages/shell) YARD_GAME=beast node_modules/.bin/vite --port 5242 --strictPort
//   http://localhost:5242/?foe=all             all of them, every move at five moments (&only=runs,caged and &yaw=60 for a few, and from the side)
//   http://localhost:5242/?foe=guard,hands     some of them
//   &rig                                       the ones drawn in code, whose bones the bodies go by
//   http://localhost:5242/?foe=a3_scp_682      anybody else of the cast, by its key behind `enemy/beast_` (or `enemy/`), drawn in code or not
//   &so=cranes,tiny &acts=lays,rams:-3         its own ways to stand, and its own acts (foe-acts.ts; behind the colon how far to its right it goes, in its heights)
//   &as=switches,tooth_3                       ways it stands all the while, in every row
//   &wide=2 &px=260                            for one that is broader than it is high; larger

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import type { Act, Told } from "../../../../../packages/shell/src/stage/director.ts";
import { castKind, makeCast } from "../cast.ts";
import { BURSTS, FLEES, RUNS_OFF, foeActOf, stanced, type Stance } from "../foe-acts.ts";
import { dressedAs } from "../prisoners.ts";
import { LAMPS } from "../theatre.tsx";
import { foeHere } from "./foe-files.ts";
import { FOES, foeIs, foeNow, foeOf, hasFoe, type FoeId } from "./foes.ts";

/** How long the way into the cage takes, ms. */
const WALK = 700;
/** A moment of a move: the stage's clock, how he stands and since when, how far into a blow, and what is told of him. */
type Moment = { readonly time: number; readonly so?: Stance; readonly since?: number; readonly attack?: number; readonly struck?: number; readonly goes?: readonly [name: string, ms: number]; readonly acts?: readonly [name: string, at: number, to: number | null] };
type Five = readonly [number, number, number, number, number];
const five = (at: Five, make: (x: number, k: number) => Moment): readonly Moment[] => at.map(make);
const acts = (name: string, to: number | null, at: Five = [0.12, 0.3, 0.45, 0.62, 0.85]): readonly Moment[] => five(at, (x) => ({ time: 1 + x, acts: [name, x, to] }));
const MOVES: Readonly<Record<string, readonly Moment[]>> = {
  stands: five([0, 1.6, 3.4, 5.2, 7.4], (time) => ({ time })),
  ready: five([0.05, 0.12, 0.2, 0.4, 2], (x) => ({ time: 1 + x, so: "braced", since: 1 })),
  blow: five([-0.8, 0.3, 0.7, 1, 0.5], (attack, k) => ({ time: 1 + k * 0.08, attack })),
  struck: five([10, 60, 110, 180, 260], (struck) => ({ time: 1 + struck / 1000, struck })),
  runs: five([80, 220, 340, 460, 600], (ms) => ({ time: 2 + ms / 1000, goes: [FLEES, ms] })),
  arrives: five([690, 740, 790, 850, 930], (ms) => ({ time: 2 + ms / 1000, goes: [FLEES, ms] })),
  behind: five([0.06, 0.22, 0.36, 0.9, 2.2], (x) => ({ time: 1 + x, so: "shut", since: 1 })),
  caged: five([1.2, 1.5, 1.8, 2.1, 2.6], (time) => ({ time, so: "shut" })),
  shoves: five([1.2, 1.4, 1.6, 1.8, 2], (time) => ({ time, so: "shoves" })),
  sleeps: five([1, 2, 3, 4, 5], (time) => ({ time, so: "sleeps" })),
  bursts: five([120, 260, 380, 500, 640], (ms) => ({ time: 2 + ms / 1000, goes: [BURSTS, ms] })),
  runsOff: acts(RUNS_OFF, null, [0.15, 0.3, 0.42, 0.5, 0.58]),
};
/** The moves of their rules. */
const RULES: Readonly<Partial<Record<FoeId, Readonly<Record<string, readonly Moment[]>>>>> = {
  moth: { follows: acts("follows", null) }, chair: { rolls: acts("rolls", 1) }, third_chair: { rams: acts("rams", -3) },
  guard: { shutsDoor: acts("shutsDoor", -1.8), walksOut: acts("walksOut", -1.8) },
};

/** Stands one as he is at a moment of a move, having come there as a stage would have him: sixty pictures a second. */
function stood(bare: string, m: Moment, as: readonly Stance[]): THREE.Object3D {
  const key = stanced(bare, ...as), { root, animate, becomes } = makeCast(m.since === undefined ? stanced(key, m.so ?? null) : key), home = { at: root.position.clone(), turn: root.quaternion.clone(), size: root.scale.clone() };
  const act = (name: string, at: number, to: number | null): Act => ({ name, began: 0, at, to: to === null ? null : { across: to, up: 0, tall: 1, who: "e2" }, blows: { landed: at < 0.5 ? 0 : 1, of: 1, next: 0 } });
  const draw = (time: number): void => {
    root.position.copy(home.at);
    root.quaternion.copy(home.turn);
    root.scale.copy(home.size);
    const left = (m.time - time) * 1000;
    let [does, told]: [Act | null, Told | null] = [null, null];
    if (m.since !== undefined && time >= m.since) becomes?.(stanced(key, m.so ?? null));
    if (m.goes !== undefined && m.goes[1] - left >= 0) [does, told] = [act(m.goes[0], (m.goes[1] - left) / WALK, null), { struck: null, walked: { ms: m.goes[1] - left, of: WALK } }];
    if (m.struck !== undefined && m.struck - left >= 0) told = { struck: { ms: m.struck - left, hard: 0.5, toward: 1, flash: false }, walked: null } as unknown as Told;
    if (m.acts !== undefined) { const at = m.acts[1] - left / foeActOf(m.acts[0])!.ms; if (at >= 0) does = act(m.acts[0], at, m.acts[2]); }
    animate(time, left < 1 ? (m.attack ?? 0) : 0, 0, does, told);
  };
  if (m.time > 0) for (let time = Math.max(0.001, m.time - 1.6); time < m.time - 0.001; time += 1 / 60) draw(time);
  draw(m.time);
  root.position.x = 0;
  return root;
}

/** The key it has on the stage, or null for a name the cast does not know. */
const keyOf = (id: string): string | null => [`enemy/beast_${id}`, `enemy/${id === "a3_gate_one" ? "villain" : id}`].find((key) => castKind(key) !== null) ?? null;

export async function tryFoes(): Promise<void> {
  const asked = new URLSearchParams(location.search), page = document.createElement("div"), canvas = document.createElement("canvas");
  page.style.cssText = "position:fixed;inset:0;z-index:99999;background:#14263a;color:#eef3f6;font:13px/1.4 system-ui;overflow:auto";
  document.body.append(page);
  const want = asked.get("foe")!, listed = (name: string): readonly string[] => asked.get(name)?.split(",").filter((one) => one !== "") ?? [];
  const isFoe = (id: string): id is FoeId => Object.hasOwn(FOES, id) && hasFoe(id as FoeId);
  const as = listed("as") as readonly Stance[], bodyOf = (id: string): FoeId | null => { const key = keyOf(id), kind = key === null ? null : castKind(key), foe = kind === null ? null : foeOf(kind); return foe !== null && hasFoe(foe) ? foe : null; };
  const ids = want === "all" || want === "" ? Object.keys(FOES).filter(isFoe) : want.split(",").filter((id) => keyOf(id) !== null), files = [...new Set(ids.flatMap((id) => bodyOf(id) ?? []))];
  await Promise.all(files.map(foeHere));
  if (asked.has("rig")) for (const id of files) foeIs(id, null);
  const own = Object.fromEntries([
    ...listed("so").map((so) => [so, five([0.05, 0.2, 0.6, 1.6, 3], (x) => ({ time: 1 + x, so: so as Stance, since: 1 }))] as const),
    ...listed("acts").map((one) => { const [name, to] = one.split(":") as [string, string?]; return [name, acts(name, to === undefined ? null : Number(to))] as const; }),
  ]);
  const only = asked.has("only") ? [...listed("only"), ...Object.keys(own)] : null, rows = ids.flatMap((id) => Object.entries({ ...MOVES, ...(isFoe(id) ? RULES[id] : {}), ...own }).filter(([name]) => only === null || only.includes(name)).map(([name, at]) => ({ id, name, at })));
  const high = Number(asked.get("px") ?? 150), wide = Math.round(high * 1.12 * Number(asked.get("wide") ?? 1)), per = Math.max(1, Math.floor(innerWidth / (wide * 5))), w = wide * 5 * per, h = high * Math.ceil(rows.length / per), half = 0.68;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), eye = new THREE.OrthographicCamera((-half * wide) / high, (half * wide) / high, half + 0.14, -half + 0.14, 0.01, 50);
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  renderer.setScissorTest(true);
  light(scene, LAMPS);
  eye.position.z = 10;
  rows.forEach(({ id, at }, r) => at.forEach((m, k) => {
    const one = stood(dressedAs(keyOf(id)!, k), m, as), x = ((r % per) * 5 + k) * wide, y = h - (Math.floor(r / per) + 1) * high;
    one.rotation.y += THREE.MathUtils.degToRad(Number(asked.get("yaw") ?? 0));
    scene.add(one);
    renderer.setViewport(x, y, wide, high);
    renderer.setScissor(x, y, wide - 1, high - 1);
    renderer.setClearColor(k % 2 ? 0x20364b : 0x1b3044, 1);
    renderer.render(scene, eye);
    scene.remove(one);
  }));
  const names = document.createElement("div");
  names.textContent = rows.map(({ id, name }, r) => `${Math.floor(r / per) + 1}.${(r % per) + 1} ${id} ${name}`).join("   ");
  page.append(canvas, names);
  page.dataset["ready"] = String(rows.length);
  if (files.some((id) => foeNow(id) === null) && !asked.has("rig")) names.prepend("Some of them have no body here. ");
}
