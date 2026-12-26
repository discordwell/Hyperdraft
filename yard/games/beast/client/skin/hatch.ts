import * as THREE from "three";
import { paintedTexture } from "../../../../packages/shell/src/cinema/painted-texture.ts";
import { hatchNow, roomNow } from "./whole-now.ts";

// The inner hatch of SCP-3125's room, in its side wall (2026-12-25): round, of steel, with a wheel; shut until Ruth comes in by it
// (room-acts.ts `RUTH`), and then open, the lit airlock behind it. It hangs where she comes from (whole-now.ts `Room3125.hatch`).

const PX = 512, MID = PX / 2;
/** How far off the wall is, for what is given in the stage's own measure (five high at the figures). */
const WALL = 10.8 / 5;

function disc(pen: CanvasRenderingContext2D, r: number, fill: string | CanvasGradient): void {
  pen.beginPath();
  pen.arc(MID, MID, r, 0, 2 * Math.PI);
  pen.fillStyle = fill;
  pen.fill();
}
const plate = (paint: (pen: CanvasRenderingContext2D) => void, more: THREE.MeshBasicMaterialParameters = {}): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> => {
  const map = paintedTexture(PX, PX, paint);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...more }));
};

/** The airlock behind it: ring behind ring to a lamp at its end. */
const airlock = (pen: CanvasRenderingContext2D): void => {
  for (const [k, r] of [214, 176, 142, 112, 86].entries()) {
    const g = pen.createLinearGradient(0, MID - r, 0, MID + r), light = 1 - k * 0.02;
    g.addColorStop(0, `rgb(${Math.round((86 + k * 34) * light)} ${Math.round((62 + k * 27) * light)} ${Math.round((40 + k * 18) * light)})`);
    g.addColorStop(1, `rgb(${Math.round((150 + k * 22) * light)} ${Math.round((104 + k * 24) * light)} ${Math.round((58 + k * 22) * light)})`);
    disc(pen, r, g);
    pen.lineWidth = 5;
    pen.strokeStyle = "#2c1d1377";
    pen.stroke();
  }
  const lamp = pen.createRadialGradient(MID, MID - 30, 4, MID, MID - 30, 190);
  lamp.addColorStop(0, "#fff6da"); lamp.addColorStop(0.18, "#ffe2a4cc"); lamp.addColorStop(1, "#ffb95c00");
  disc(pen, 214, lamp);
};
/** What is let into the wall round it: a ring with ten bolts, and the seat of the hatch. */
const frame = (pen: CanvasRenderingContext2D): void => {
  const g = pen.createLinearGradient(60, 20, 420, 500);
  g.addColorStop(0, "#8ea6b8"); g.addColorStop(0.45, "#3d5266"); g.addColorStop(1, "#1a2838");
  pen.beginPath();
  pen.arc(MID, MID, 250, 0, 2 * Math.PI);
  pen.arc(MID, MID, 208, 0, 2 * Math.PI, true);
  pen.fillStyle = g;
  pen.fill();
  pen.lineWidth = 4;
  pen.strokeStyle = "#0a131f"; pen.stroke();
  for (let k = 0; k < 10; k++) {
    const a = ((k + 0.5) * Math.PI) / 5, x = MID + Math.cos(a) * 229, y = MID + Math.sin(a) * 229;
    pen.beginPath(); pen.arc(x, y, 9, 0, 2 * Math.PI); pen.fillStyle = "#101c2b"; pen.fill();
    pen.beginPath(); pen.arc(x - 2, y - 2, 6, 0, 2 * Math.PI); pen.fillStyle = "#b5c9d6"; pen.fill();
  }
};
/** The hatch itself: a dished plate, five ribs, and the wheel in its middle. */
const door = (pen: CanvasRenderingContext2D): void => {
  const g = pen.createRadialGradient(MID - 60, MID - 70, 20, MID, MID, 214);
  g.addColorStop(0, "#7d95a8"); g.addColorStop(0.6, "#43586c"); g.addColorStop(1, "#22303f");
  disc(pen, 212, g);
  pen.lineWidth = 7; pen.strokeStyle = "#0c1622"; pen.stroke();
  pen.beginPath(); pen.arc(MID, MID, 176, 0, 2 * Math.PI); pen.lineWidth = 5; pen.strokeStyle = "#9db4c455"; pen.stroke();
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * Math.PI) / 5 - Math.PI / 2;
    pen.lineWidth = 17; pen.strokeStyle = "#1a2736";
    pen.beginPath(); pen.moveTo(MID + Math.cos(a) * 84, MID + Math.sin(a) * 84); pen.lineTo(MID + Math.cos(a) * 200, MID + Math.sin(a) * 200); pen.stroke();
    pen.lineWidth = 7; pen.strokeStyle = "#8fa6b7";
    pen.stroke();
  }
};
const wheel = (pen: CanvasRenderingContext2D): void => {
  for (const [w, ink] of [[25, "#0b1420"], [15, "#c8553d"], [5, "#f0a184"]] as const) {
    pen.lineWidth = w; pen.strokeStyle = ink;
    pen.beginPath(); pen.arc(MID, MID, 82, 0, 2 * Math.PI); pen.stroke();
    for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5; pen.beginPath(); pen.moveTo(MID, MID); pen.lineTo(MID + Math.cos(a) * 82, MID + Math.sin(a) * 82); pen.stroke(); }
  }
  disc(pen, 21, "#0b1420"); disc(pen, 14, "#d8dfe6");
};
/** Its light on the floor before it. */
const spill = (pen: CanvasRenderingContext2D): void => {
  const g = pen.createRadialGradient(MID, 40, 10, MID, 90, 250);
  g.addColorStop(0, "#ffcf86cc"); g.addColorStop(0.5, "#ff9f4a44"); g.addColorStop(1, "#ff9f4a00");
  pen.fillStyle = g;
  pen.fillRect(0, 0, PX, PX);
};

export function hatchWay() {
  const root = new THREE.Group(), behind = plate(airlock), ring = plate(frame), swings = new THREE.Group(), leaf = plate(door, { side: THREE.DoubleSide }), turns = plate(wheel), light = plate(spill, { blending: THREE.AdditiveBlending });
  // It hangs on its right side.
  swings.position.x = 0.83;
  leaf.position.x = turns.position.x = -0.83;
  turns.position.z = 0.02;
  swings.add(leaf, turns);
  light.position.set(0, -1.75, 0.01);
  light.scale.set(1.7, 0.95, 1);
  ring.position.z = 0.01;
  swings.position.z = 0.03;
  root.add(behind, light, ring, swings);
  [behind, light, ring, leaf, turns].forEach((x, k) => { x.renderOrder = 1 + k; });
  root.position.z = -5.78;
  return {
    root,
    animate(): void {
      const { hatch } = roomNow(), open = hatchNow();
      root.visible = hatch !== null;
      if (hatch === null) return;
      root.position.x = hatch.x * WALL;
      root.position.y = hatch.y * WALL;
      // Wider than it is seen: it is in a wall that goes away from us.
      root.scale.set(hatch.w * WALL / 0.83, hatch.h * WALL / 0.83, 1);
      behind.visible = light.visible = open > 0;
      light.material.opacity = open;
      turns.rotation.z = 5 * Math.min(1, open * 3);
      swings.rotation.y = 1.95 * Math.max(0, open * 1.12 - 0.12);
    },
  };
}
