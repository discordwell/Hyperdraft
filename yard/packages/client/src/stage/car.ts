// The open car a whole fight is had in (`ActLook.inCar`): its side stands before everybody, so they are in it from the
// waist down. It is as wide as the picture says and as tall as they are, faces right, and its nose is out of the picture.

import * as THREE from "three";
import { standsAt } from "./standing.ts";

/** Where it stands: the canvas, the line their feet are on and how tall the detective is, in pixels. */
export type CarPlace = { readonly width: number; readonly height: number; readonly floor: number; readonly tall: number };

const PAINT = 0x7d2430, DARK = 0x0d1c26, LEATHER = 0xc48d50, CREAM = 0xf0ddb4, CHROME = 0xd9dee2, RUBBER = 0x15131a;

/** Parts of it as shares: across of the canvas, up of his height. */
const TAIL = 0.3, NOSE = 1.04, TOP = 0.43, SILL = 0.07, WHEEL = 0.17;
const DOORS = [0.53, 0.755] as const;
const WHEELS = [0.4, 0.985] as const;

export class Car {
  readonly root = new THREE.Group();
  readonly key: string;
  private readonly wheels: THREE.Group[] = [];

  constructor(at: CarPlace) {
    this.key = Car.keyOf(at);
    const unit = 5 / at.height;
    const x = (share: number): number => (share - 0.5) * at.width * unit;
    const y = (share: number): number => (at.height / 2 - at.floor + share * at.tall) * unit;
    const h = at.tall * unit;
    const put = (shape: THREE.Shape, color: number, z: number, deep = 0.05, rough = 0.4): THREE.Mesh => {
      const g = new THREE.ExtrudeGeometry(shape, { depth: deep * h, bevelEnabled: true, bevelThickness: 0.02 * h, bevelSize: 0.012 * h, bevelSegments: 3, curveSegments: 20 });
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.15 }));
      m.position.z = z * h;
      this.root.add(m);
      return m;
    };
    const bar = (from: number, to: number, low: number, high: number): THREE.Shape => {
      const s = new THREE.Shape();
      s.moveTo(x(from), y(low)).lineTo(x(to), y(low)).lineTo(x(to), y(high)).lineTo(x(from), y(high));
      return s;
    };

    // The side: a tail that curves up to the padded edge they lean on, then straight to a nose nobody sees.
    const side = new THREE.Shape();
    side.moveTo(x(TAIL + 0.012), y(SILL)).lineTo(x(NOSE), y(SILL)).lineTo(x(NOSE), y(TOP)).lineTo(x(TAIL + 0.05), y(TOP));
    side.bezierCurveTo(x(TAIL + 0.012), y(TOP), x(TAIL), y(TOP - 0.1), x(TAIL), y(TOP - 0.2));
    side.bezierCurveTo(x(TAIL), y(SILL + 0.08), x(TAIL + 0.004), y(SILL + 0.02), x(TAIL + 0.012), y(SILL));
    put(side, PAINT, 0);
    put(bar(TAIL + 0.036, NOSE, TOP - 0.022, TOP + 0.012), LEATHER, 0.02, 0.07, 0.7);
    put(bar(TAIL + 0.008, NOSE, TOP - 0.115, TOP - 0.1), CREAM, 0.05, 0.02);
    for (const d of DOORS) {
      put(bar(d, d + 0.0016, SILL + 0.02, TOP - 0.03), DARK, 0.055, 0.01);
      put(bar(d - 0.034, d - 0.01, TOP - 0.17, TOP - 0.152), CHROME, 0.06, 0.03, 0.2);
    }
    // The running board, and a dark under the whole of it.
    put(bar(WHEELS[0] + 0.07, WHEELS[1] - 0.06, SILL - 0.045, SILL - 0.015), DARK, 0.06, 0.1, 0.7);
    put(bar(TAIL + 0.03, NOSE, -0.02, SILL), 0x07070d, -0.06, 0.01, 1);

    for (const w of WHEELS) {
      const mud = new THREE.Shape();
      const r = WHEEL * h, cx = x(w), cy = y(WHEEL - 0.02);
      mud.absarc(cx, cy, r * 1.34, 0.02, Math.PI - 0.06, false);
      mud.absarc(cx, cy, r * 1.1, Math.PI - 0.06, 0.02, true);
      put(mud, DARK, 0.07, 0.1, 0.3);
      this.root.add(this.wheel(cx, cy, r, 0.11 * h));
    }

    // The steering wheel, before whoever sits at it.
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105 * h, 0.012 * h, 10, 36), new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.35 }));
    rim.position.set(x(0.9), y(TOP + 0.12), -0.02 * h);
    rim.rotation.set(0.25, -1.05, 0.1);
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.011 * h, 0.014 * h, 0.26 * h, 10), new THREE.MeshStandardMaterial({ color: CHROME, roughness: 0.25, metalness: 0.4 }));
    column.position.set(x(0.9) + 0.06 * h, y(TOP + 0.03), -0.03 * h);
    column.rotation.z = 0.55;
    this.root.add(rim, column);
  }

  static keyOf = (at: CarPlace): string => `${at.width},${at.height},${at.floor},${at.tall}`;

  private wheel(cx: number, cy: number, r: number, z: number): THREE.Group {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.4 });
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, r * 0.17, 14, 44), new THREE.MeshStandardMaterial({ color: RUBBER, roughness: 0.85 })));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.64, r * 0.035, 8, 40), steel));
    for (let i = 0; i < 12; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.022, r * 0.022, r * 0.6, 6), steel);
      const a = (i / 12) * Math.PI * 2;
      spoke.position.set(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, 0);
      spoke.rotation.z = a - Math.PI / 2;
      g.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(r * 0.15, 18, 12), new THREE.MeshStandardMaterial({ color: CHROME, roughness: 0.2, metalness: 0.4 }));
    g.add(hub);
    g.position.set(cx, cy, z);
    this.wheels.push(g);
    return g;
  }

  /** Stands it `rank` places forward, before everybody; it rides on `seconds`. */
  show(rank: number, seconds: number): void {
    this.root.position.set(0, 0.006 * Math.sin(seconds * 7) + 0.004 * Math.sin(seconds * 11.3), standsAt(rank));
    this.root.traverse((o) => { o.renderOrder = 10 + rank; });
    for (const w of this.wheels) w.rotation.z = -seconds * 5;
  }

  destroy(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      (o.geometry as THREE.BufferGeometry).dispose();
      (o.material as THREE.Material).dispose();
    });
  }
}
