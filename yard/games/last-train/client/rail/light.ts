// The light a fire throws on the land, and the dark round it. One sheet of points lies over the land behind the train:
// each frame every point is lit by the fires near it, and the night between them is drawn a little deeper, so a train
// alight is the brightest thing on the screen and what it passes is seen by it. Nothing of it lies over the train.

import { Container, Geometry, GlProgram, Mesh, Shader } from "pixi.js";
import { DRAW, NIGHT } from "../skin.tsx";
import type { Going } from "./parts.ts";
import { SHOVED } from "./parts.ts";
import { shares } from "./ink.ts";

const COLS = 56;
/** The rows of the sheet, in px from the rail at the train's largest size: the sky over it, the ground under. */
const ROWS = [-420, -210, -120, -60, -14, 6, 30, 70, 130, 230, 380] as const;

const VERTEX = `#version 300 es
in vec2 aPosition;
in vec4 aLight;
out vec4 vLight;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vLight = aLight;
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vLight;
out vec4 finalColor;
void main() { finalColor = vLight; }`;

type Lamp = { x: number; up: number; power: number; reach: number };

export class Light {
  readonly root = new Container();
  private readonly at = new Float32Array((COLS + 1) * ROWS.length * 2);
  private readonly ink = new Float32Array((COLS + 1) * ROWS.length * 4);
  private readonly geometry: Geometry;
  private readonly shader: Shader;
  private readonly lamps: Lamp[] = Array.from({ length: 24 }, () => ({ x: 0, up: 0, power: 0, reach: 1 }));
  private lit = 0;

  constructor() {
    const n = COLS + 1;
    const index: number[] = [];
    for (let r = 0; r < ROWS.length - 1; r++)
      for (let c = 0; c < COLS; c++) {
        const a = r * n + c;
        index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    this.geometry = new Geometry({ attributes: { aPosition: { buffer: this.at, format: "float32x2" }, aLight: { buffer: this.ink, format: "float32x4" } }, indexBuffer: new Uint16Array(index) });
    this.shader = new Shader({ glProgram: GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: "train-light" }), resources: {} });
    this.root.addChild(new Mesh({ geometry: this.geometry as never, shader: this.shader as never }));
    this.root.visible = false;
  }

  /** A fire at `x`, `up` px over the rail, this frame: how strong it is, and how far along the line it reaches. */
  shine(x: number, up: number, power: number, reach: number): void {
    const l = this.lamps[this.lit];
    if (l === undefined || power <= 0) return;
    this.lit++;
    l.x = x;
    l.up = up;
    l.power = power;
    l.reach = reach;
  }

  /** Draws this frame's fires, the night round them `dark` deeper (0 to 1), and forgets them. */
  draw(g: Going, dark: number): void {
    const n = this.lit;
    this.lit = 0;
    this.root.visible = n > 0 || dark > 0.004;
    if (!this.root.visible) return;
    const lamp = shares(DRAW.lamp);
    const night = shares(NIGHT[g.act].foot).map((v) => v * 0.42);
    const [left, right] = [g.view.left - SHOVED, g.view.right + SHOVED];
    let i = 0;
    let j = 0;
    for (const row of ROWS) {
      const y = g.rail + row * g.scale;
      // The sky takes little of it, the bed under the wheels the most, the open ground less the further it lies.
      const falls = row < 0 ? 0.3 * Math.exp(row / 90) : Math.exp(-row / 120);
      for (let c = 0; c <= COLS; c++) {
        const x = left + ((right - left) * c) / COLS;
        let sum = 0;
        for (let k = 0; k < n; k++) {
          const l = this.lamps[k]!;
          const dx = (x - l.x) / (l.reach * (1 + Math.max(0, row) / 160));
          sum += l.power * Math.exp(-dx * dx);
        }
        const power = Math.min(1.25, sum) * falls;
        const veil = dark * Math.max(0, 1 - 1.15 * power);
        this.at[i++] = x;
        this.at[i++] = row === ROWS[0] ? 0 : row === ROWS[ROWS.length - 1] ? Math.max(y, g.view.height) : y;
        this.ink[j++] = lamp[0]! * power * 0.4 + night[0]! * veil;
        this.ink[j++] = lamp[1]! * power * 0.36 + night[1]! * veil;
        this.ink[j++] = lamp[2]! * power * 0.24 + night[2]! * veil;
        this.ink[j++] = veil;
      }
    }
    this.geometry.getBuffer("aPosition").update();
    this.geometry.getBuffer("aLight").update();
  }

  destroy(): void {
    this.root.destroy({ children: true });
    this.geometry.destroy(true);
    this.shader.destroy();
  }
}
