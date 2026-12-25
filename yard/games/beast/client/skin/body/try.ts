// A page for whoever makes him, never a player's: every motion of his at any moment, and each of his faces. In a page
// server, or a build made with `--mode makers`:
//
//   (packages/shell) YARD_GAME=beast node_modules/.bin/vite --port 5243 --strictPort
//   http://localhost:5243/?him                 one motion at a time, with sliders
//   http://localhost:5243/?him=all             all of them, each at five moments (&only=hush,falls and &yaw=60 for a few, and from the side)
//   http://localhost:5243/?him=faces           his face, large, in each of its seven ways
//
// The address keeps what is chosen, so a moment that is wrong can be handed on as a link.

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import type { Act } from "../../../../../packages/shell/src/stage/director.ts";
import { ACTS, WON, actNamed } from "../acts.ts";
import { makeCast, type Figure } from "../cast.ts";
import { MOTIONS, type MotionName } from "../motions.ts";
import type { Room } from "../places.ts";
import { LAMPS } from "../theatre.tsx";
import { FACES, faceAs, type Face, type Mouth } from "./faces.ts";
import { wantBody } from "./files.ts";
import { hasBody, type Heeds } from "./man.ts";

const OWN: Partial<Record<MotionName, string>> = { chase: "act:chase", falls: "act:falls", thumb: "act:thumb", rears: "act:rears", walksOff: "act:walks-off", sits: "act:sits", leans: WON.won_leans, over_there: WON.won_there, wipes: WON.won_wipes, so_tall: WON.won_tall, counts: WON.won_3 };
/** How long each runs, in ms at Normal. */
const LASTS: Partial<Record<MotionName, number>> = { chase: 900, falls: 2400, thumb: 1800, rears: 900, walksOff: 3000, leans: 1600, over_there: 1600, wipes: 1600, so_tall: 1600, counts: 1600 };
const TALKS: ReadonlySet<MotionName> = new Set(["bars", "duck", "gift", "weld", "hug", "read", "dance", "hush", "dare", "selfie", "wave", "empty"]);
const NAMES = Object.keys(MOTIONS) as MotionName[];
const actOf = (motion: MotionName): string => OWN[motion] ?? `beast_${Object.entries(ACTS).find(([, row]) => row.motion === motion)![0]}`;
const ROOM: Room = { cage: [0.55, 1.3], end: 3, wide: 5, others: [{ from: 1.3, to: 1.9, tall: 0.7, who: "e1" }] };
const AT = [0.2, 0.42, 0.5, 0.64, 0.86] as const;

export async function tryHim(): Promise<void> {
  const asked = new URLSearchParams(location.search), page = document.createElement("div"), canvas = document.createElement("canvas");
  page.style.cssText = "position:fixed;inset:0;z-index:99999;background:#1b2a3a;color:#eef3f6;font:14px/1.4 system-ui;overflow:auto";
  document.body.append(page);
  page.append(canvas);
  if (hasBody()) { page.append("His body is on its way."); await wantBody(); page.lastChild!.remove(); }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  light(scene, LAMPS);
  eye.position.z = 10;
  const him = makeCast("hero", true);
  scene.add(him.root);
  if (asked.get("him") === "all") all(renderer, scene, eye, him, asked);
  else if (asked.get("him") === "faces") faces(renderer, scene, eye, him, asked);
  else one(page, renderer, scene, eye, him, asked);
}

const act = (motion: MotionName, at: number, began = 0): Act => {
  const name = actOf(motion), of = TALKS.has(motion) || name.startsWith("act:") ? 0 : 1;
  return { name, began, at, to: { across: 1.6, up: 0, tall: 0.7, who: "e1" }, blows: { landed: at >= 0.5 ? of : 0, of, next: 0 } };
};
/** Has him play a motion from its start to `at`, as a stage would. */
function plays(him: Figure, motion: MotionName, at: number, time = 1): void {
  him.animate(0, 0, 0, null, null, ROOM);
  const ms = LASTS[motion] ?? 640;
  for (let t = 0; t < at; t += 0.02) him.animate(time + (t * ms) / 1000, 0, 0, act(motion, t), null, ROOM);
  him.animate(time + (at * ms) / 1000, 0, 0, act(motion, at), null, ROOM);
}
/** Where all of him stands now: the picture goes with him. */
const across = (him: Figure): number => him.root.getObjectByName("him")?.children[0]?.position.x ?? 0;

/** Many small pictures on one page, each drawn by itself: his fur takes the width of a strand from the size of the picture he is drawn in. */
function sheet(renderer: THREE.WebGLRenderer, wide: number, high: number, across: number, down: number): (k: number, row: number) => void {
  const page = document.createElement("canvas"), dots = renderer.getPixelRatio();
  Object.assign(page, { width: wide * across * dots, height: high * down * dots });
  page.style.cssText = `display:block;width:${wide * across}px`;
  renderer.setSize(wide, high);
  renderer.setClearColor(0x22364a, 1);
  renderer.domElement.replaceWith(page);
  const pen = page.getContext("2d")!;
  return (k, row) => pen.drawImage(renderer.domElement, k * wide * dots, row * high * dots, (wide - 1) * dots, (high - 1) * dots);
}

function all(renderer: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.OrthographicCamera, him: Figure, asked: URLSearchParams): void {
  const only = asked.get("only")?.split(",") ?? null, names = NAMES.filter((n) => only === null || only.includes(n)), wide = 250, high = 250, per = Math.max(1, Math.floor(innerWidth / (wide * AT.length)));
  const holds = renderer.domElement.parentElement!, lays = sheet(renderer, wide, high, AT.length * per, Math.ceil(names.length / per));
  him.root.rotation.y = THREE.MathUtils.degToRad(Number(asked.get("yaw") ?? 0));
  names.forEach((motion, k) => AT.forEach((at, i) => {
    plays(him, motion, at);
    const middle = across(him) * Math.cos(him.root.rotation.y), half = 0.95;
    Object.assign(eye, { left: middle - (half * wide) / high, right: middle + (half * wide) / high, top: half + 0.3, bottom: -half + 0.3 });
    eye.updateProjectionMatrix();
    renderer.render(scene, eye);
    lays((k % per) * AT.length + i, Math.floor(k / per));
  }));
  holds.append(names.map((n, k) => `${Math.floor(k / per) + 1}.${(k % per) + 1} ${n}`).join("   "));
}

/** His face as he makes each of them, as large as the title has it, and looking to either side. */
function faces(renderer: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.OrthographicCamera, him: Figure, asked: URLSearchParams): void {
  const high = Math.floor(innerHeight / 2) - 4, wide = Math.floor(innerWidth / 5), half = Number(asked.get("half") ?? 0.3), holds = renderer.domElement.parentElement!, lays = sheet(renderer, wide, high, 5, 2);
  const shows: Partial<Record<(typeof FACES)[number] | "left" | "right" | "up", Face>> = { ...Object.fromEntries(FACES.map((name) => [name, name === "wink" || name === "blink" ? { ...faceAs("grin"), [name]: 1 } : faceAs(name as Mouth)])), left: { ...faceAs("grin"), aside: -0.6 }, right: { ...faceAs("grin"), aside: 0.6 }, up: { ...faceAs("oh"), up: 0.35 } };
  him.root.rotation.y = THREE.MathUtils.degToRad(Number(asked.get("yaw") ?? 0));
  Object.entries(shows).forEach(([name, face], k) => {
    him.animate(0, 0, 0);
    him.makes?.(face);
    him.root.updateMatrixWorld(true);
    const at = him.face!.getWorldPosition(new THREE.Vector3());
    Object.assign(eye, { left: at.x - (half * wide) / high, right: at.x + (half * wide) / high, top: at.y + half, bottom: at.y - half });
    eye.updateProjectionMatrix();
    renderer.render(scene, eye);
    lays(k % 5, Math.floor(k / 5));
    const words = document.createElement("div");
    words.textContent = name;
    words.style.cssText = `position:absolute;left:${(k % 5) * wide + 8}px;top:${Math.floor(k / 5) * high + 6}px`;
    holds.append(words);
  });
}

function one(page: HTMLElement, renderer: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.OrthographicCamera, him: Figure, asked: URLSearchParams): void {
  const so = { motion: (asked.get("motion") ?? "pounce") as MotionName, at: Number(asked.get("at") ?? -1), yaw: Number(asked.get("yaw") ?? 0), pace: Number(asked.get("pace") ?? 1) };
  const desk = document.createElement("div");
  desk.style.cssText = "position:fixed;left:12px;top:12px;width:300px;display:grid;gap:8px;background:#0d1722cc;padding:12px;border-radius:8px";
  page.append(desk);
  const keeps = (): void => {
    const q = new URLSearchParams({ him: "", motion: so.motion, yaw: String(so.yaw), pace: String(so.pace), ...(so.at < 0 ? {} : { at: String(so.at) }) });
    history.replaceState(null, "", `?${q}`);
  };
  const row = (words: string, ...put: HTMLElement[]): void => { const label = document.createElement("label"); label.append(words, document.createElement("br"), ...put); desk.append(label); };
  const press = (words: string, does: () => void): HTMLButtonElement => { const b = document.createElement("button"); b.textContent = words; b.style.cssText = "margin:2px 6px 2px 0;padding:4px 10px"; b.onclick = () => { does(); keeps(); }; return b; };
  const slide = (from: number, to: number, value: number, does: (v: number) => void): HTMLInputElement => { const s = Object.assign(document.createElement("input"), { type: "range", min: String(from), max: String(to), step: "0.005" }); s.value = String(value); s.style.width = "270px"; s.oninput = () => { does(Number(s.value)); keeps(); }; return s; };
  const choice = document.createElement("select"), says = document.createElement("div");
  for (const n of NAMES) choice.append(new Option(`${n}  (${actOf(n).replace("beast_", "")})`, n));
  choice.value = so.motion;
  choice.style.width = "270px";
  let told: Heeds = { aim: null, starts: null, winks: null };
  let afraid = false, sits = false, began = performance.now(), hitAt = Number.NEGATIVE_INFINITY;
  const goes = (by: number): void => { so.motion = NAMES[(NAMES.indexOf(so.motion) + by + NAMES.length) % NAMES.length]!; choice.value = so.motion; began = performance.now(); keeps(); };
  choice.onchange = () => { so.motion = choice.value as MotionName; began = performance.now(); keeps(); };
  row("Motion (left and right arrow)", choice);
  const through = slide(0, 1, Math.max(0, so.at), (v) => { so.at = v; });
  row("Moment: the blow is in the middle", through);
  row("Play", press("Play", () => { so.at = -1; began = performance.now(); }), press("A quarter as fast", () => { so.pace = so.pace === 1 ? 0.25 : 1; }), press("Only stand", () => { so.at = -2; }));
  const heeds = (what: Partial<Heeds>): void => { told = { ...told, ...what }; him.heeds?.(told); };
  row("He aims at", press("Near", () => heeds({ aim: { across: 0.9, up: 0.35 } })), press("Far", () => heeds({ aim: { across: 2.2, up: 0.9 } })), press("Nobody", () => heeds({ aim: null })));
  row("It happens", press("It bursts", () => heeds({ starts: { at: performance.now(), where: { across: 1.4, up: 0.5 } } })), press("A door pays much", () => heeds({ winks: performance.now() })), press("Hit him", () => { hitAt = performance.now(); }));
  row("And", press("Afraid", () => { afraid = !afraid; him.fears?.(afraid); }), press("Back in his cell", () => { sits = !sits; so.at = -2; him.wins?.(sits ? "sits" : null); }));
  desk.append(says);
  addEventListener("keydown", (e) => { if (e.key === "ArrowRight") goes(1); if (e.key === "ArrowLeft") goes(-1); });
  keeps();
  let clock = 1, last = performance.now(), run = 0;
  const draw = (): void => {
    const now = performance.now(), ms = LASTS[so.motion] ?? 640;
    clock += ((now - last) / 1000) * so.pace;
    last = now;
    const [w, h] = [innerWidth, innerHeight], half = 0.85;
    renderer.setSize(w, h, false);
    renderer.domElement.style.cssText = `width:${w}px;height:${h}px;display:block`;
    // The picture goes with him, so that he does not run out of it.
    const middle = across(him) - 0.12;
    Object.assign(eye, { left: middle - (half * w) / h, right: middle + (half * w) / h, top: half + 0.2, bottom: -half + 0.2 });
    eye.updateProjectionMatrix();
    const hit = Math.max(0, 1 - ((now - hitAt) * so.pace) / 330) ** 2, gone = ((now - began) * so.pace) / ms, k = Math.floor(gone / 1.6), at = gone - k * 1.6;
    let playing: Act | null = null;
    if (so.at >= 0) { plays(him, so.motion, so.at, clock); playing = act(so.motion, so.at); }
    else {
      playing = so.at === -2 || at > 1 ? null : act(so.motion, at, k + 1);
      if (k !== run) run = k;
      him.animate(clock, 0, hit, playing, null, ROOM);
    }
    him.root.rotation.y = THREE.MathUtils.degToRad(so.yaw);
    says.textContent = playing === null ? "He stands." : `${playing.name.replace("beast_", "")}, ${playing.at.toFixed(2)} through: ${actNamed(playing.name)?.hand ?? "bare hands"}`;
    renderer.setClearColor(0x22364a, 1);
    renderer.render(scene, eye);
    requestAnimationFrame(draw);
  };
  draw();
}
