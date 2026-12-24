// The last page of a run won, on the water of its last fight: the eye rises and draws back, the rock comes up under Pip's
// feet, and there is what he went out for. The three beacons stand one behind the other with their beams going over each
// other, and out of the dark between the far two comes the ferry (end-ferry.ts), who has his sister aboard.
//
// Measures are the night's own (night.ts): the glass at z 0, five high, the eye five before it, the water at 0 here.

import * as THREE from "three";
import { CALLS, HERS_AT, PIPS } from "../../road/home.ts";
import type { Glow, Maps, Skies } from "../night.ts";
import { BEAM, HORIZON, LIGHT } from "../night.ts";
import { Clay, dice } from "../paint.ts";
import type { Pen } from "../pen.ts";
import { tint } from "../pen.ts";
import type { Arrives, Elsewhere, Lamp, Seen } from "../places.ts";
import { makeShore } from "../shores.ts";
import type { Lay } from "./end-air.ts";
import { along, gone, makeSmoke, makeWake, pace } from "./end-air.ts";
import type { P3 } from "./end-kit.ts";
import { abs, cos, exp, hue, max, mix, PI, ramp, shape, sin, TAU } from "./end-kit.ts";
import { makeFerry } from "./end-ferry.ts";
import { makeRock } from "./end-rock.ts";

/** How far the eye stands from the glass, how high it rises over the water, and in how many ms. */
const EYE = 5, RISE = 1.9, DRAWS = 3000;
const SKIES: Skies = { zenith: "#030a1f", upper: "#0c2a63", haze: "#2f62a8", moon: "#fff3da", at: [-1.24, 1.72], size: 0.42, shine: 1.3, deep: "#030d22", swell: 0.085, stars: 1.1, band: 1, cloud: [0.54, 0.9], fog: 0.3, shore: [0, 1] };
const WARM = tint("#ffc766"), GOLD = tint("#ffdf9c"), WING = tint("#ffb765");

/** What the last fight's own beacon looks like as its page goes (night.ts, light.ts `beaconAt`): its two beams level, to the left and the right. All of it goes over into what it is here. */
const WAS = { up: -0.035, power: 1, back: 1, halo: 3.6, core: 1.25, lamp: 16, road: 1, over: 1, sky: 1.42, color: hue("#ffe6ae"), run: 24, air: hue("#b3a08e"), sea: hue("#20161a") } as const;
const NOW = { color: hue("#ffc561"), sky: 0.8, lamp: 11, over: 0.035, air: hue("#7f9fe6"), sea: hue("#081026") } as const;

/** The beacons, the first act's first: across the glass in shares of its half and how far off, as the last fight saw them and as they stand here; the way each beam goes and how fast, how long, how wide at its end, how steep. */
const TOWERS = [
  { act: 1, from: { x: -0.6 / 4.63, d: 63 }, to: { x: -0.33, d: 60 }, turn: 0, size: 1.15, beam: { at: 1.75, by: 0.16, run: 52, wide: 9, up: 0.13, power: 1.1 }, road: 0.4 },
  { act: 2, from: { x: 0.68 / 4.63, d: 79 }, to: { x: 0.415, d: 34 }, turn: -0.35, size: 1.1, beam: { at: -1.3, by: -0.13, run: 38, wide: 6.5, up: 0.17, power: 0.9 }, road: 0.4 },
  { act: 3, from: { x: 0.06 / 4.63, d: 16 }, to: { x: 0.735, d: 16.5 }, turn: 0.3, size: 1, beam: { at: -1.54, by: 0.11, run: 26, wide: 5, up: 0.12, power: 0.8 }, road: 0.05 },
] as const;

/** On a low screen the page's own button lies where the last one's lamp would be. */
const LOW_X = 0.62;

/** From where it is seen `ms` after it came: how far the eye has drawn back, how high it is on the glass, and the water there. It begins where the fight's water lay, at most as high as a fight has it, and never goes by Pip's feet: on a phone he flies up past the eye. */
export function seenFrom({ ms, free, water }: Pick<Arrives, "ms" | "free" | "water">): { readonly way: number; readonly eye: number; readonly ground: number } {
  const way = ramp(ms, 0, DRAWS), E = 2.5 - 5 * free * 0.715;
  return { way, eye: mix(HORIZON, E, way), ground: mix(Math.min(water, -0.4), E - RISE, way) };
}

export function makeEnd(maps: Maps): Elsewhere {
  const root = new THREE.Group(), ferry = makeFerry(), rock = makeRock(maps.clouds, maps.ripples), smoke = makeSmoke(maps.fog), wake = makeWake(maps.clouds, maps.ripples);
  const shores: ReturnType<typeof makeShore>[] = [];
  const lamps: Lamp[] = TOWERS.map(() => ({ at: new THREE.Vector3(), power: 1, way: new THREE.Vector2(0, 1), beam: 1 }));

  // The moon behind them, the sky over them, and the lantern, which is all that lights the rock's near side.
  const moon = new THREE.DirectionalLight(SKIES.moon, 2.6), sky = new THREE.HemisphereLight(NOW.air, NOW.sea, NOW.sky), lantern = new THREE.PointLight("#ffb75a", 0, 6, 1.7);
  // What falls from the last beacon's lamp on its own iron.
  const lamplight = new THREE.PointLight("#ffd48a", 0, 16, 1.3);
  root.add(moon, moon.target, sky, lantern, lamplight);

  const flare = (color: string, order: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color, fog: false, ...LIGHT })); s.renderOrder = order; root.add(s); return s; };
  const lights = TOWERS.map((t) => ({
    halo: flare("#ffcf7d", 41), core: flare("#fff3d0", 41),
    beams: [0, PI].map((turn) => {
      const shine = { power: 0 };
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 48, 2), new THREE.ShaderMaterial({
        uniforms: { way: { value: new THREE.Vector3(1, 0, 0) }, run: { value: t.beam.run }, narrow: { value: 0.4 }, wide: { value: t.beam.wide }, color: { value: NOW.color.clone() }, power: { value: 0 }, clock: { value: 0 }, clouds: { value: maps.clouds } }, ...BEAM, ...LIGHT, side: THREE.DoubleSide,
      }));
      mesh.frustumCulled = false;
      mesh.renderOrder = 40;
      // In the water a beam is a breath of light: whole, the swell would make lightning of it.
      mesh.onBeforeRender = (renderer) => { mesh.material.uniforms["power"]!.value = shine.power * (renderer.getRenderTarget() === null ? 1 : 0.16); mesh.material.uniformsNeedUpdate = true; };
      root.add(mesh);
      return { mesh, turn, shine };
    }),
  }));

  /** Far land, in ridges under the sky. */
  function ridges() {
    const clay = new Clay(), random = dice(44);
    for (const [x0, x1, d, tall, color] of [[-1.35, -0.5, 110, 0.36, "#16264a"], [-0.95, -0.2, 140, 0.2, "#1d3360"], [-0.22, 0.4, 130, 0.17, "#1d3360"], [0.5, 1.35, 100, 0.3, "#16264a"]] as const) {
      const bumps = Array.from({ length: 5 }, () => [2 + 9 * random(), TAU * random(), random()] as const);
      let last: P3[] | null = null;
      for (let j = 0; j <= 40; j++) {
        const u = j / 40, high = (tall * sin(PI * u) ** 0.7 * (0.72 + 0.28 * bumps.reduce((s, [f, a, w], i) => s + (w * sin(f * (1 + i) * u + a)) / (1 + i), 0)) * d) / EYE, x = (mix(x0, x1, u) * 4.63 * d) / EYE;
        const row: P3[] = [[x, high, EYE - d - 6], [x + 2 * random(), high * 0.45, EYE - d], [x, -0.3, EYE - d + 6]];
        if (last !== null) for (let q = 0; q < 2; q++) clay.add(shape([...last[q]!, ...last[q + 1]!, ...row[q]!, ...row[q]!, ...last[q + 1]!, ...row[q + 1]!]), color, true);
        last = row;
      }
    }
    root.add(clay.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })));
  }

  // Low mist before the far shores, so that each beacon stands a little deeper in the night than the one before it.
  const mists = ([[-0.42, 52, 44, 5, 0.5], [0.3, 44, 34, 3.6, 0.42], [0.62, 26, 20, 2.2, 0.36], [-0.75, 34, 30, 3, 0.36]] as const).map(([x, d, wide, high, power], i) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: maps.fog, transparent: true, depthWrite: false, fog: false, color: hue("#3f68ae"), opacity: power }));
    mesh.renderOrder = 30 + i;
    root.add(mesh);
    return { mesh, x, d, high, power };
  });

  root.add(wake.mesh, rock.root, ferry.root, smoke.mesh);
  const steps: (() => boolean)[] = [
    ...TOWERS.map((t) => () => { const s = makeShore(t.act, dice(1031 + t.act * 77), true); shores.push(s); root.add(s.root); return false; }),
    ferry.grows, rock.grows, () => { ridges(); return false; },
  ];

  /** Where this page has everything: how far the eye has drawn back, how much smaller a low screen has it, the glass, and when. */
  let way = 1, k = 1, half = 4.63, ms = 0, feet = { x: 0, y: 0 }, ground = -1, hers = 0;
  const lay: Lay = (x, z) => [(x * half) / 4.63 / k, EYE - (EYE - z) / k];
  /** Her size here, and where a point of hers is over the water once she is `s` along. */
  const SIZE = 0.73;
  function stands(s: number): { at: P3; turn: number } {
    const [x, z] = lay(...along(s)), [ax, az] = lay(...along(s + 0.6)), [bx, bz] = lay(...along(s - 0.6));
    return { at: [x, 0, z], turn: Math.atan2(-(az - bz), ax - bx) };
  }
  const v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const aboard = (s: number, p: THREE.Vector3): P3 => { const { at, turn } = stands(s); v.copy(p).multiplyScalar(SIZE).applyAxisAngle(UP, turn); return [at[0] + v.x, v.y, at[2] + v.z]; };

  function comes(f: Arrives): Seen {
    [half, k, ms, feet] = [f.half, f.free / 0.5, f.ms, f.feet];
    const seen = seenFrom(f), { eye } = seen;
    ({ way, ground } = seen);
    hers = ramp(ms, HERS_AT, HERS_AT + 260) * (1 + 1.1 * exp(-max(0, ms - HERS_AT - 200) / 380));
    // Her own light goes with her over the water: from her saloon fore and aft, and the lamp at her bow.
    const s = gone(ms / 1000), near = ramp(gone(ms / 1000), 4, 26), glows: Glow[] = [[2.2, 1.15, -2.2], [-2.4, 1.15, -2.2]].map(([x, y, z]) => { const p = aboard(s, v.set(x!, y!, z!).clone()); return { x: p[0], y: p[1] + ground, z: p[2], reach: 3, power: 0.34 * near, color: hue("#ffab4a") }; });
    const bow = aboard(s, ferry.lamp);
    glows.push({ x: bow[0] - 0.3, y: bow[1] + ground, z: bow[2] + 0.8, reach: 3.4, power: 0.75 * hers, color: hue("#ffc470") });
    return {
      ground, glows, pool: mix(1, 0.34, way), hides: ramp(ms, 250, 1350), lifts: ramp(ms, 900, PIPS), dawn: mix(0.6, 0.03, way),
      view: { eye, moon: [mix(-0.98, SKIES.at[0], way), mix(1.36, SKIES.at[1], way) - eye, mix(0.62, SKIES.size * k, way)], skies: way },
    };
  }

  return {
    skies: SKIES, root, back: null, gate: null, air: [9, 105], lamps: [lamps[2]!, lamps[1]!, lamps[0]!], dry: [ferry.small, rock.small], comes, pass() {},
    grows() { if (steps[0]?.() === false) steps.shift(); return steps.length > 0; },
    set({ time, lights: burning }) {
      // The beams go by the page's own clock: as it comes the last one's lie where the fight left them.
      const clock = Number.isFinite(ms) ? ms / 1000 : time;
      TOWERS.forEach((t, i) => {
        const s = shores[i]!, d = 1 / mix(1 / t.from.d, k / t.to.d, way), x = mix(t.from.x, k < 0.9 && i === 2 ? LOW_X : t.to.x, way) * half, { halo, core, beams } = lights[i]!, lamp = lamps[i]!;
        s.root.position.set((x * d) / EYE, 0, EYE - d);
        s.root.scale.setScalar(t.size);
        s.root.rotation.y = t.turn * way;
        s.root.updateMatrix();
        // The needles left of the last beacon stay behind as the rest goes to the right.
        if (s.aside !== undefined) { s.aside.position.set(-25 * way, 0, -3 * way); s.aside.visible = way < 1; }
        lamp.at.copy(s.lamp).applyMatrix4(s.root.matrix);
        // Each calls once as the page comes, and each looks at you as its beam goes by.
        const call = ms < CALLS[i]! ? 0 : exp(-(ms - CALLS[i]!) / 420) * ramp(ms, CALLS[i]!, CALLS[i]! + 120), a = t.beam.at + t.beam.by * clock, went = i === 2 ? way : 1;
        const looks = max(0, cos(a)) ** 24 + 0.4 * max(0, cos(a + PI)) ** 24, size = d / 16;
        s.light(1 + call, 1, 1);
        for (const { mesh, turn, shine } of beams) {
          const facing = cos(a + turn), u = mesh.material.uniforms;
          mesh.position.copy(lamp.at);
          u["way"]!.value.set(sin(a + turn), mix(WAS.up, t.beam.up - (turn === 0 ? 0 : 0.1), went), facing).normalize();
          u["color"]!.value.lerpColors(WAS.color, NOW.color, went);
          u["run"]!.value = mix(WAS.run, t.beam.run, went);
          shine.power = mix(WAS.power, t.beam.power, went) * (turn === 0 ? 1 : mix(WAS.back, 0.5, went)) * (i === 2 ? 1 : ramp(ms, 0, 600)) * (0.6 + 0.5 * facing) * (1 + 0.8 * call);
          u["clock"]!.value = time;
        }
        halo.position.copy(lamp.at).add(v.set(0, 0, 0.5));
        core.position.copy(halo.position);
        halo.scale.setScalar((mix(WAS.halo, 2.6, went) + 2.4 * looks + 4 * call) * size ** 0.72);
        halo.material.opacity = 0.62 + 0.3 * looks;
        core.scale.set((mix(WAS.core, 0.95, went) + 2.6 * looks + 2.2 * call) * size ** 0.72, (mix(WAS.core, 0.95, went) + 0.6 * looks + 1.2 * call) * size ** 0.72, 1);
        lamp.way.set(sin(a), cos(a));
        lamp.power = mix(WAS.road, t.road, went) * (1 + call);
        lamp.beam = mix(WAS.over, NOW.over, went);
        if (i === 2) { lamplight.position.copy(lamp.at).add(v.set(0, -0.35, 0.9)); lamplight.intensity = mix(WAS.lamp, NOW.lamp, went); }
      });

      const go = ms / 1000, s = gone(go), { at, turn } = stands(s), run = pace(go);
      ferry.root.position.set(at[0], 0.03 * sin(time * 1.1) - 0.02, at[2]);
      ferry.root.rotation.set(0.014 * sin(time * 0.9 + 1), turn, 0.012 * sin(time * 0.7) + 0.012 * run);
      ferry.root.scale.setScalar(SIZE);
      ferry.set(time, 1, hers);
      smoke.set(go, time, (was) => aboard(was, ferry.funnel), 1);
      wake.set(go, time, lay, 1);

      // It comes up out of the water as the picture begins to draw back.
      rock.root.position.set(feet.x, mix(-1.1, feet.y - ground, ramp(ms, 0, 1400)), 0);
      rock.set(time);
      for (const { mesh, x, d, high, power } of mists) {
        mesh.position.set((x * half * d) / k / EYE + 1.6 * sin(time * 0.05 + d), high * 0.2, EYE - d / k);
        mesh.material.opacity = power * way;
      }
      moon.position.set(SKIES.at[0] * 5, 7, -9);
      sky.intensity = mix(WAS.sky, NOW.sky, way);
      sky.color.lerpColors(WAS.air, NOW.air, way);
      sky.groundColor.lerpColors(WAS.sea, NOW.sea, way);
      const l = burning[0];
      if (l !== undefined) { lantern.position.set(l.x, l.y - ground, l.z + 0.6); lantern.intensity = 6 * l.power; lantern.color.copy(l.color); }
    },
    /** What the light draws to it: once it is held up moths go up from the lantern in a long turn, and sparks between them. */
    drifts(pen: Pen, lamp, time) {
      const up = ramp(ms, PIPS - 600, PIPS + 1400), call = ms < PIPS ? 0 : exp(-(ms - PIPS) / 380) * ramp(ms, PIPS, PIPS + 120);
      if (call > 0.01) { pen.put("star", lamp.x, lamp.y + 0.03, 1.9 * call, 0.9 * call, 0, GOLD, 0.8 * call, 1, 0, 2.7); pen.put("dot", lamp.x, lamp.y, 2.4, 2.4, 0, WARM, 0.5 * call, 1, 0, 2.4); }
      for (let i = 0; i < 26; i++) {
        const long = 7 + 4 * ((i * 0.618) % 1), u = (time / long + i * 0.3819) % 1, r = (0.1 + 0.62 * u) * (0.6 + 0.6 * ((i * 0.37) % 1)), a = time * (0.7 + 0.5 * ((i * 0.71) % 1)) * (i % 2 === 0 ? 1 : -1) + i * 2.4;
        const x = lamp.x + 0.25 * u + 0.95 * u * u + r * cos(a), y = lamp.y + 0.1 + 2.1 * u ** 1.15 + 0.25 * r * sin(a), shown = up * ramp(u, 0, 0.12) * (1 - ramp(u, 0.6, 1));
        if (shown < 0.02) continue;
        if (i % 3 === 0) pen.put("star", x, y, 0.13, 0.13, 0, GOLD, 0.8 * shown, 1, 0, 2.3);
        else { const beat = 0.35 + 0.65 * abs(sin(time * 11 + i * 1.9)), size = 0.085 + 0.045 * ((i * 0.29) % 1); pen.put("moth", x, y, size, size, 0.5 * sin(a), i % 4 === 1 ? GOLD : WING, 0.85 * shown, 0.45, 0.3 + 0.7 * beat, sin(a) > 0 ? 2.3 : -1.4); }
      }
    },
  };
}
