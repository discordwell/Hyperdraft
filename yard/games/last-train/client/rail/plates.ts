// Block is shown as six upright iron plates on the boiler. The plates and their sparks are pooled when the stage is made.

import { Container, Graphics } from "pixi.js";
import { sentShare } from "../art.tsx";
import { INK } from "../skin.tsx";
import type { Outline, Outlines } from "./outline.ts";
import type { Standing } from "./parts.ts";

const MOST = 6;
const WIDTH = 96;
const HEIGHT = 128;
const CENTERS = [722, 636, 550, 464, 378, 292] as const;
const CENTER_Y = 268;
const DROP_MS = 90;
const DROP_STEP_MS = 45;
const DROP_DURATION_STEP_MS = 13;
const HIT_MS = 160;
const SCRAP_MS = 450;
const QUIET_DROP_MS = 210;
const SPARK_MS = 160;
const PLATE_TURN = [-0.028, 0.018, -0.014, 0.025, -0.02, 0.012] as const;
const PLATE_DY = [1, -2, 2, -1, 3, -2] as const;
const IRON = [0x8295ad, 0x8d9fb6, 0x788ba4, 0x96a7bb, 0x8498b0, 0x90a2b5] as const;
const SPARK_X = 690;
const SPARK_Y = 280;

export const plateCount = (block: number): number => Math.min(MOST, Math.ceil(Math.max(0, block) / 5));

type PlateSet = {
  readonly root: Container;
  readonly plates: readonly Graphics[];
  readonly front: Container;
  readonly frontPlates: readonly Graphics[];
  readonly frontSparks: readonly Graphics[];
};

function plateOf(i: number): Graphics {
  const g = new Graphics();
  g.roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 8).fill({ color: IRON[i]! }).stroke({ color: INK.plum, width: 7, join: "miter" });
  g.moveTo(-WIDTH / 2 + 9, -HEIGHT / 2 + 8).lineTo(WIDTH / 2 - 9, -HEIGHT / 2 + 8).stroke({ color: INK.steel, width: 6, cap: "butt" });
  g.moveTo(-WIDTH / 2 + 8, HEIGHT / 2 - 8).lineTo(WIDTH / 2 - 8, HEIGHT / 2 - 8).stroke({ color: INK.slateDeep, width: 7, cap: "butt" });
  for (const x of [-WIDTH / 2 + 17, WIDTH / 2 - 17]) for (const y of [-HEIGHT / 2 + 18, HEIGHT / 2 - 18]) g.circle(x, y, 7).fill({ color: INK.steel }).stroke({ color: INK.plum, width: 3 });
  g.visible = false;
  return g;
}

function sparkOf(): Graphics {
  const g = new Graphics();
  // Bright through and through: an edge of plum round a thing this thin leaves nothing of it but the edge.
  g.poly([0, 0, 24, -8, 110, 0, 24, 8]).fill({ color: INK.lemon });
  g.poly([8, 0, 26, -4, 74, 0, 26, 4]).fill({ color: INK.white });
  g.visible = false;
  return g;
}

export class Plates {
  private readonly set: PlateSet;
  readonly front = new Container();
  private readonly outlines: Outlines;
  private painting: Outline | null = null;
  private share = 1;
  private block = 0;
  private previousCount = 0;
  private removedAt = Number.NEGATIVE_INFINITY;
  private droppedAt = Number.NEGATIVE_INFINITY;
  private hitAt = Number.NEGATIVE_INFINITY;
  private blockedHit = false;
  private partialAt = Number.NEGATIVE_INFINITY;
  private quietRemoved = false;
  private stage = 0;
  private moving = false;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    const root = new Container();
    const plates = Array.from({ length: MOST }, (_, i) => root.addChild(plateOf(i)));
    const front = new Container();
    const frontPlates = Array.from({ length: MOST }, (_, i) => front.addChild(plateOf(i)));
    const frontSparks = Array.from({ length: 8 }, () => front.addChild(sparkOf()));
    this.front.addChild(front);
    this.set = { root, plates, front, frontPlates, frontSparks };
  }

  setBlock(block: number, quiet = false): void {
    const n = Math.max(0, Math.round(block));
    if (n === this.block) return;
    const before = plateCount(this.block);
    const after = plateCount(n);
    this.previousCount = before;
    this.block = n;
    if (after > before) {
      this.droppedAt = this.stage;
      this.quietRemoved = false;
    }
    if (after < before) {
      this.removedAt = this.stage;
      this.quietRemoved = quiet;
    }
  }

  hit(stage: number, amount: number, blocked: boolean, partial = false): void {
    if (amount <= 0 || (this.block <= 0 && this.previousCount <= 0)) return;
    this.stage = stage;
    this.hitAt = stage;
    this.blockedHit = true;
    if (partial || !blocked) {
      this.partialAt = stage;
      this.removedAt = stage;
      this.quietRemoved = false;
    }
  }

  guard(stage: number): void {
    this.stage = stage;
    this.droppedAt = stage;
  }

  frameAt(stage: number, moving: boolean, engine: Standing): void {
    this.stage = stage;
    this.moving = moving;
    if (this.painting === null) this.painting = this.outlines.of(engine.art);
    if (this.painting === null) {
      this.set.root.visible = false;
      this.set.front.visible = false;
      return;
    }
    this.share = sentShare(engine.art, "idle", engine.w);
    // The outline is of the picture as it was sent; the plates are placed in the painting's own pixels.
    const { feetX, bottom, width } = this.painting.art;
    const px = engine.x - (feetX / width) * engine.w;
    const py = engine.y - (bottom / width) * engine.w;
    this.set.front.position.set(px, py);
    this.set.front.scale.set(this.share);
    this.set.front.rotation = engine.turn;
    this.updateShapes();
  }

  clear(): void {
    this.block = 0;
    this.previousCount = 0;
    this.removedAt = Number.NEGATIVE_INFINITY;
    this.droppedAt = Number.NEGATIVE_INFINITY;
    this.hitAt = Number.NEGATIVE_INFINITY;
    this.partialAt = Number.NEGATIVE_INFINITY;
    this.blockedHit = false;
    this.quietRemoved = false;
    this.set.root.visible = false;
    this.set.front.visible = false;
    for (const p of [...this.set.plates, ...this.set.frontPlates]) p.visible = false;
    for (const s of this.set.frontSparks) s.visible = false;
  }

  snap(): void {
    this.previousCount = plateCount(this.block);
    this.removedAt = Number.NEGATIVE_INFINITY;
    this.droppedAt = Number.NEGATIVE_INFINITY;
    this.hitAt = Number.NEGATIVE_INFINITY;
    this.partialAt = Number.NEGATIVE_INFINITY;
    this.blockedHit = false;
    this.quietRemoved = false;
    this.set.front.visible = false;
    for (const p of this.set.frontPlates) p.visible = false;
    for (const s of this.set.frontSparks) s.visible = false;
  }

  dress(layer: Container, at?: { readonly art: string; readonly pose: string; readonly w: number }): void {
    if (this.set.root.parent !== layer) layer.addChild(this.set.root);
    if (at !== undefined) {
      // The layer is in the sent picture's pixels, from its top left corner.
      this.set.root.scale.set(sentShare(at.art, at.pose, at.w));
      this.painting = this.outlines.of(at.art) ?? this.painting;
    }
    if (this.painting === null) {
      this.set.root.visible = false;
      this.set.front.visible = false;
      return;
    }
    this.updateShapes();
  }

  private updateShapes(): void {
    const count = plateCount(this.block);
    const partialAge = this.stage - this.partialAt;
    const partial = this.moving && partialAge >= 0 && partialAge < SCRAP_MS;
    const quietAge = this.stage - this.removedAt;
    const loose = this.moving && !this.quietRemoved && quietAge >= 0 && quietAge < SCRAP_MS;
    const standing = !partial && (count > 0 || (this.moving && this.quietRemoved && quietAge >= 0 && quietAge < QUIET_DROP_MS));
    const impact = this.moving && this.blockedHit && this.stage - this.hitAt >= 0 && this.stage - this.hitAt < HIT_MS;
    const effects = partial || loose || impact;
    this.set.root.visible = standing;
    this.set.front.visible = standing || effects;
    const impactAge = this.stage - this.hitAt;
    for (let i = 0; i < MOST; i++) {
      const plate = this.set.plates[i]!;
      const frontPlate = this.set.frontPlates[i]!;
      plate.visible = false;
      plate.alpha = frontPlate.alpha = 1;
      const shown = i < count;
      if (partial) {
        const was = Math.max(this.previousCount, count);
        plate.visible = false;
        if (i >= was) {
          frontPlate.visible = false;
          continue;
        }
        const u = Math.max(0, Math.min(1, partialAge / SCRAP_MS));
        const final = u > 0.87 ? (1 - u) / 0.13 : 1;
        const side = i % 2 === 0 ? -1 : 1;
        frontPlate.visible = true;
        frontPlate.position.set(CENTERS[i]! + side * 70 * u, CENTER_Y - 100 * u + 360 * u * u);
        frontPlate.rotation = PLATE_TURN[i]! + side * 1.8 * u;
        frontPlate.scale.set(final * (1 + 0.6 * u));
        continue;
      }
      if (this.quietRemoved && !shown && i < this.previousCount && this.moving) {
        const u = Math.max(0, Math.min(1, quietAge / QUIET_DROP_MS));
        frontPlate.visible = quietAge >= 0 && quietAge < QUIET_DROP_MS * 0.9;
        frontPlate.position.set(CENTERS[i]!, CENTER_Y + 175 * u * u);
        frontPlate.rotation = PLATE_TURN[i]! * u;
        frontPlate.scale.set(1);
        continue;
      }
      if (!shown && i < this.previousCount && this.moving) {
        const age = this.stage - this.removedAt - (i - count) * 22;
        const u = Math.max(0, Math.min(1, age / SCRAP_MS));
        const final = u > 0.87 ? (1 - u) / 0.13 : 1;
        const side = i % 2 === 0 ? 1 : -1;
        frontPlate.visible = age >= 0 && age < SCRAP_MS;
        frontPlate.position.set(CENTERS[i]! + side * 70 * u, CENTER_Y + 280 * u * u);
        frontPlate.rotation = PLATE_TURN[i]! + side * 1.2 * u;
        frontPlate.scale.set(final * (1 + 0.6 * u));
        continue;
      }
      if (i >= count) {
        frontPlate.visible = false;
        continue;
      }
      const age = this.stage - this.droppedAt - i * DROP_STEP_MS;
      const dropDuration = Math.max(25, DROP_MS - i * DROP_DURATION_STEP_MS);
      const u = this.moving ? Math.max(0, Math.min(1, age / dropDuration)) : 1;
      const falling = i >= this.previousCount && age < dropDuration;
      const drop = falling ? -90 * (1 - u) + (u > 0.78 ? Math.sin(((u - 0.78) / 0.22) * Math.PI) * 6 : 0) : 0;
      const first = impact ? -16 * Math.sin((impactAge / HIT_MS) * Math.PI) : 0;
      const second = impact && impactAge > 72 ? -4 * Math.sin(((impactAge - 72) / (HIT_MS - 72)) * Math.PI) : 0;
      plate.visible = standing;
      plate.position.set(CENTERS[i]!, CENTER_Y + PLATE_DY[i]! + drop + first + second);
      plate.rotation = PLATE_TURN[i]! + (impact ? (i % 2 === 0 ? 1 : -1) * 0.08 * Math.sin((impactAge / HIT_MS) * Math.PI) : 0);
      plate.scale.set(1);
      frontPlate.visible = false;
    }
    const sparkAge = this.stage - this.hitAt;
    const sparksOn = this.moving && this.blockedHit && sparkAge >= 0 && sparkAge < SPARK_MS;
    const fan = [-2.95, -2.6, -2.2, -1.8, -1.35, -0.95, -0.55, -0.2] as const;
    for (let i = 0; i < this.set.frontSparks.length; i++) {
      const spark = this.set.frontSparks[i]!;
      spark.visible = sparksOn;
      spark.alpha = 1;
      if (!sparksOn) continue;
      const u = Math.max(0, Math.min(1, sparkAge / SPARK_MS));
      const d = 50 + 230 * u;
      spark.position.set(SPARK_X + Math.cos(fan[i]!) * d, SPARK_Y + Math.sin(fan[i]!) * d);
      spark.rotation = fan[i]!;
      spark.scale.set(2.2 * (1 - 0.8 * u));
    }
    if (!sparksOn && sparkAge >= SPARK_MS) this.blockedHit = false;
  }

  destroy(): void {
    this.set.root.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
