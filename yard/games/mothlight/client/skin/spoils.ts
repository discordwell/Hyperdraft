// What a fight pays, as things: four buttons, no two of them alike, and a heart. Each is drawn in every turn it has as it
// tumbles, a row of pictures to one of them, by `node export-panels.mjs spoils` (stills.ts); the page plays the row
// (../spoils.ts). Lit as they are seen: Pip's lantern from the left, the moon behind.

import * as THREE from "three";
import { CELL, KINDS, TURNS } from "../spoils.ts";

const { PI, sin, cos } = Math;

type Look = { readonly face: string; readonly rim: string; readonly thick: number; readonly holes: 2 | 4; readonly metal: number; readonly rough: number; readonly coat: number };
/** Shell, horn, brass and a sailor's blue one. */
const LOOKS: readonly Look[] = [
  { face: "#f2b9a4", rim: "#ffd9c6", thick: 0.17, holes: 4, metal: 0, rough: 0.34, coat: 1 },
  { face: "#5c3b2e", rim: "#8d5f45", thick: 0.2, holes: 4, metal: 0, rough: 0.42, coat: 0.7 },
  { face: "#f0b850", rim: "#ffd37a", thick: 0.15, holes: 4, metal: 1, rough: 0.3, coat: 0 },
  { face: "#3f7f9d", rim: "#8cc7d8", thick: 0.19, holes: 2, metal: 0, rough: 0.3, coat: 1 },
];

function button({ face, rim, thick, holes, metal, rough, coat }: Look): THREE.Object3D {
  const all = new THREE.Group(), paint = (color: string) => new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.18, side: THREE.DoubleSide });
  const plate = new THREE.Shape().absarc(0, 0, 0.72, 0, PI * 2, false), at = holes === 4 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1.25, 0], [-1.25, 0]];
  for (const [x, y] of at) plate.holes.push(new THREE.Path().absarc(x! * 0.2, y! * 0.2, 0.105, 0, PI * 2, true) as THREE.Path);
  // The plate lies lower than the rim, on both sides alike.
  const body = new THREE.ExtrudeGeometry(plate, { depth: thick * 0.7, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 48 }).translate(0, 0, -thick * 0.35);
  const ring = new THREE.LatheGeometry(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * PI * 2; return new THREE.Vector2(0.84 + 0.155 * cos(a), thick * 0.92 * sin(a)); }), 96).rotateX(PI / 2);
  const groove = new THREE.TorusGeometry(0.5, 0.028, 10, 80);
  all.add(new THREE.Mesh(body, paint(face)), new THREE.Mesh(ring, paint(rim)));
  for (const side of [1, -1]) { const g = new THREE.Mesh(groove, paint(rim)); g.position.z = side * (thick * 0.35 + 0.03); all.add(g); }
  return all;
}

/** A ball pressed into a heart: fuller above than below. */
function heart(): THREE.Object3D {
  const shape = new THREE.SphereGeometry(1, 96, 72), at = shape.getAttribute("position");
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), side = Math.abs(x);
    at.setXYZ(i, x * 0.92, y * 1.02 + side * Math.sqrt((2 - side) / 1.7) * 0.86 - 0.36, at.getZ(i) * (0.62 + y * 0.2));
  }
  shape.scale(0.8, 0.8, 0.8).translate(0, 0.17, 0).computeVertexNormals();
  return new THREE.Mesh(shape, new THREE.MeshPhysicalMaterial({ color: "#e8324a", emissive: "#6a0614", emissiveIntensity: 0.9, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1 }));
}

/** What is mirrored in them: a night with a lamp to the left, and the moon over it. */
function around(renderer: THREE.WebGLRenderer): THREE.Texture {
  const room = new THREE.Scene(), panel = (color: string, power: number, at: readonly [number, number, number], size: number) => {
    const it = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    it.position.set(...at);
    it.lookAt(0, 0, 0);
    room.add(it);
  };
  room.background = new THREE.Color("#0c1a2c");
  panel("#ffc47a", 9, [-5, 1.5, 4], 3.4);
  panel("#bcd6ff", 6, [2, 6, -1], 3.6);
  panel("#5f8fc0", 1.6, [6, 0, 2], 5);
  return new THREE.PMREMGenerator(renderer).fromScene(room, 0.02).texture;
}

/** The sheet: a row to a kind, half a turn in each, for they look the same from behind. */
export function drawSpoils(): string {
  const size = CELL * 2, canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size, false);
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 0.1, 50), sheet = document.createElement("canvas"), pen = sheet.getContext("2d")!;
  camera.position.z = 6.7;
  scene.environment = around(renderer);
  scene.environmentIntensity = 0.75;
  const lamp = new THREE.DirectionalLight("#ffcf8a", 2.6), moon = new THREE.DirectionalLight("#bcd6ff", 1.7);
  lamp.position.set(-3, 1.2, 4);
  moon.position.set(1.5, 5, -2.5);
  scene.add(lamp, moon);
  [sheet.width, sheet.height] = [CELL * TURNS, CELL * KINDS];
  pen.imageSmoothingQuality = "high";
  [...LOOKS.map(button), heart()].forEach((thing, row) => {
    const turned = new THREE.Group(), own = row === LOOKS.length;
    turned.add(thing);
    scene.add(turned);
    for (let i = 0; i < TURNS; i++) {
      const a = (i / TURNS) * PI;
      // A button goes over its own edge, a little askew; a heart turns upright.
      if (own) thing.rotation.set(0, a, 0);
      else { thing.rotation.set(a, 0, 0); turned.rotation.set(0.05, 0.22, -0.34); }
      if (own) turned.rotation.set(0.08, 0, 0.1);
      renderer.render(scene, camera);
      pen.drawImage(canvas, i * CELL, row * CELL, CELL, CELL);
    }
    scene.remove(turned);
  });
  renderer.dispose();
  return sheet.toDataURL("image/webp", 0.7);
}
