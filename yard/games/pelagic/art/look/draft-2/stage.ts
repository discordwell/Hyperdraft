import * as T from "three";
import { batch } from "./batch.ts";
import { camera, figure, release } from "./figures.ts";
import { glowLayer, plankton, radiance, snow } from "./glow.ts";
import { canvas, silt, type Spark, theme, water } from "./water.ts";
import { placeForms } from "./places.ts";
import { gift } from "./gifts.ts";
import type { Tableau } from "./tableaux.ts";
import type { Light, Optics } from "./engraving.ts";

function project(lights: Light[], h: number) {
  return lights.map(({ target, power }): Spark => {
    const p = target.getWorldPosition(new T.Vector3());
    return [p.x, h - p.y, target.getWorldScale(new T.Vector3()).length() / Math.sqrt(3), power];
  });
}
export function stage(gl: T.WebGLRenderer, tab: Tableau, mask = false) {
  const { camera: { w, h }, place, cast, solo, card } = tab;
  const optics: Optics = {
    ...theme(place),
    w,
    h,
    calm: !solo && !card,
    thickness: solo ? 3.7 : card ? 2.37 : Math.max(2.29, 2.11 * w / 1440),
    mask,
    fog: 0,
    dir: 1,
    rim: 1,
    flash: 1,
  };
  // Only the occupied strip needs live, multisampled geometry.
  const top = tab.fight ? Math.floor((place === "boss" ? .145 : .239) * h) : 0;
  const height = tab.fight ? Math.ceil(.689 * h) - top : h;
  const liveOptics = { ...optics, outlineOnly: !!tab.fight, offset: h - height - top, crop: height };
  gl.setScissorTest(false);
  gl.setSize(w, h);
  gl.setClearColor(0, mask ? 1 : 0);
  const view = camera(w, h), stage = new T.Scene(), actors = cast.map((a) => figure(a, liveOptics, solo));
  for (const a of actors) {
    if (tab.fight) batch(a.r);
    stage.add(a.holder);
  }
  const ground = canvas(w, h), drift = canvas(w, h);
  const lights: Spark[] = [...tab.lights];
  const flakes = plankton(place, w, h);
  if (!solo && !mask) {
    const back = new T.Scene();
    water(ground, place);
    const terrain = placeForms(place, optics, ground, !!card, tab.sand);
    back.add(terrain.root);
    const lamps = [...terrain.lights];
    for (const a of tab.distance) {
      const p = figure(a, optics);
      back.add(p.holder);
      lamps.push(...p.r.lights);
    }
    if (card) {
      const g = gift(card, optics);
      back.add(g.root);
      lamps.push(...g.lights);
    }
    gl.render(back, view);
    lights.push(...project(lamps, h));
    radiance(ground, lights, place, true);
    ground.drawImage(gl.domElement, 0, 0);
    radiance(ground, lights, place, false);
    if (place === "bottom" || place === "boss") {
      silt(ground, w * .205, h * .367, w * .244, h * .018);
      silt(ground, w * .795, h * .369, w * .232, h * .018);
      if (!card) {
        if (place === "boss") silt(ground, w * .745, h * .747, w * .51, h * .071);
        else silt(ground, w * .571, h * .372, w * .325, h * .032);
      }
    }

    for (const [x, y, r] of tab.lights) {
      if (place === "blue") continue;
      ground.fillStyle = "#f2ffb8";
      ground.beginPath();
      ground.arc(x, y, r * .653, 0, 6.284);
      ground.fill();
    }
    release(back);
  }
  if (mask) {
    ground.fillStyle = "#000";
    ground.fillRect(0, 0, w, h);
    stage.background = new T.Color(0);
  }
  gl.setSize(w, height);
  view.top = h - top;
  view.bottom = h - height - top;
  view.updateProjectionMatrix();
  const veil = glowLayer(w, h, place, lights, solo);
  const sources = actors.flatMap((a) => a.r.lights);
  if (!mask && (solo || card) && sources.length) {
    const pins = project(sources, h);
    radiance(ground, pins, place, true, true);
    radiance(ground, pins, place, false, true);
  }
  // Distant emitters stay put. Find the dominant one per animal once.
  function nearest({ actor, box }: typeof actors[number], sources: Spark[]) {
    let strength = 0;
    const point = new T.Vector3();
    for (const [x, y, radius, power] of sources) {
      const distance = Math.hypot(actor.x - x, (box.top + box.bottom) / 2 - y);
      const reach = Math.min(h * 1.24, radius * power * 59);
      if (reach > 0 && 1 - distance / reach > strength) {
        strength = 1 - distance / reach;
        point.set(x, h - y, reach);
      }
    }
    return { strength, point };
  }
  const fixed = actors.map((a) => nearest(a, lights));
  function frame(t: number) {
    for (const a of actors) a.r.update(t);
    const projected = project(sources, h);
    if (!mask) {
      actors.forEach((a, i) => {
        const base = fixed[i]!, active = projected.length ? nearest(a, projected) : base;
        a.r.beacon.copy(active.strength > base.strength ? active.point : base.point);
      });
    }
    gl.render(stage, view);
    if (!mask) {
      if (!solo) {
        drift.clearRect(0, 0, w, h);
        snow(drift, flakes, t, place);
      }
      veil.pulse(t, projected);
    }
  }
  frame(0);
  const planes = solo || (card && place !== "bottom")
    ? [ground.canvas, drift.canvas, gl.domElement, veil.canvas]
    : [ground.canvas, drift.canvas, veil.canvas, gl.domElement];
  function flatten() {
    const output = canvas(w, h);
    for (const layer of planes) {
      if (layer === gl.domElement) output.drawImage(layer, 0, top);
      else {
        output.globalAlpha = Number(layer.style.opacity || 1);
        output.drawImage(layer, 0, 0, w, h);
        output.globalAlpha = 1;
      }
    }
    return output.canvas;
  }
  return {
    planes,
    ground,
    top,
    frame,
    flatten,
    actors,
    dispose() {
      release(stage);
    },
  };
}
