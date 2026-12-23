// Riveted Block plates on Daisy's engine. They are part of the engine's own drawing, so they move with the cab and stay
// visible when the stage is held. The page supplies the current count through Running and this module never invents it.

import { Container, Graphics } from "pixi.js";
import { sentShare } from "../art.tsx";
import { INK } from "../skin.tsx";
import type { Outline, Outlines } from "./outline.ts";
import type { Standing } from "./parts.ts";

const MOST = 6;
const PLATE_W = 178;
const PLATE_H = 54;
const GAP = -30;
const LEFT = 310;
const TOP = 292;
const DROP_MS = 90;
const DROP_STEP_MS = 13;
const HIT_MS = 220;
const SCRAP_MS = 450;
const QUIET_DROP_MS = 180;
const PLATE_Y = [0, -4, 2, -2, 4, -1] as const;
const PLATE_TURN = [-0.018, 0.012, -0.01, 0.016, -0.014, 0.008] as const;

/** One plate for each five points of Block, with a sixth plate carrying the thicker look. */
export const plateCount = (block: number): number => Math.min(MOST, Math.ceil(Math.max(0, block) / 5));

type Set = { readonly root: Container; readonly plates: readonly Graphics[]; readonly sparks: readonly Graphics[] };

function makePlate(thick: boolean): Graphics {
  const g = new Graphics();
  const h = thick ? PLATE_H + 10 : PLATE_H;
  g.roundRect(-PLATE_W / 2, -h / 2, PLATE_W, h, 8).fill({ color: INK.steel }).stroke({ color: INK.plum, width: 7 });
  g.moveTo(-PLATE_W / 2 + 17, -h / 2 + 12).lineTo(PLATE_W / 2 - 17, -h / 2 + 12).stroke({ color: INK.boneDim, width: 4 });
  g.moveTo(-PLATE_W / 2 + 17, h / 2 - 12).lineTo(PLATE_W / 2 - 17, h / 2 - 12).stroke({ color: INK.slateDeep, width: 5 });
  for (const x of [-PLATE_W / 2 + 18, PLATE_W / 2 - 18]) for (const y of [-h / 2 + 13, h / 2 - 13]) g.circle(x, y, 5).fill({ color: INK.plum });
  g.visible = false;
  return g;
}

function makeSpark(): Graphics {
  const g = new Graphics();
  g.poly([0, -5, 6, -3, 36, 0, 6, 3]).fill({ color: INK.lemon }).stroke({ color: INK.plum, width: 3 });
  g.visible = false;
  return g;
}

type PlateSet = Set & { readonly front: Container; readonly frontPlates: readonly Graphics[]; readonly frontSparks: readonly Graphics[] };

export class Plates {
  private readonly layers = new WeakMap<Container, Set>();
  private readonly made: PlateSet[] = [];
  readonly front = new Container();
  private readonly outlines: Outlines;
  private painting: Outline | null = null;
  private share = 1;
  private block = 0;
  private previousCount = 0;
  private removedAt = Number.NEGATIVE_INFINITY;
  private droppedAt = 0;
  private hitAt = Number.NEGATIVE_INFINITY;
  private blockedHit = false;
  private partialAt = Number.NEGATIVE_INFINITY;
  private quietRemoved = false;
  private stage = 0;
  private moving = false;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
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

  /** A hit wholly stopped by Block makes the plates jump and throws cut sparks. */
  hit(stage: number, amount: number, blocked: boolean, partial = false): void {
    if (amount <= 0 || (this.block <= 0 && this.previousCount <= 0)) return;
    this.stage = stage;
    if (partial) {
      this.partialAt = stage;
      this.removedAt = stage;
    } else if (blocked) {
      this.hitAt = stage;
      this.blockedHit = true;
    } else {
      // A blow that gets through Block throws every plate clear. The remaining Block is redrawn after the fall.
      this.partialAt = stage;
      this.removedAt = stage;
    }
  }

  /** Block gained on a guard beat starts the staged plate drops at that beat, not at the page fold. */
  guard(stage: number): void {
    this.stage = stage;
    this.droppedAt = stage;
  }

  frameAt(stage: number, moving: boolean, engine: Standing): void {
    this.stage = stage;
    this.moving = moving;
    for (const set of this.made) {
      if (this.painting === null) {
        set.front.visible = false;
        continue;
      }
      set.front.position.set(engine.x - this.painting.art.feetX * this.share, engine.y - this.painting.art.bottom * this.share);
      set.front.scale.set(this.share);
      set.front.rotation = engine.turn;
    }
  }

  clear(): void {
    this.block = 0;
    this.previousCount = 0;
    this.removedAt = Number.NEGATIVE_INFINITY;
    this.droppedAt = 0;
    this.hitAt = Number.NEGATIVE_INFINITY;
    this.partialAt = Number.NEGATIVE_INFINITY;
    this.blockedHit = false;
    this.quietRemoved = false;
    for (const set of this.made) {
      set.root.visible = false;
      set.front.visible = false;
      for (const p of set.plates) p.visible = false;
      for (const p of set.frontPlates) p.visible = false;
      for (const s of set.sparks) s.visible = false;
      for (const s of set.frontSparks) s.visible = false;
    }
  }

  /** End a skipped replay while leaving the current Block plates standing. */
  snap(): void {
    this.previousCount = plateCount(this.block);
    this.removedAt = Number.NEGATIVE_INFINITY;
    this.droppedAt = Number.NEGATIVE_INFINITY;
    this.hitAt = Number.NEGATIVE_INFINITY;
    this.partialAt = Number.NEGATIVE_INFINITY;
    this.blockedHit = false;
    this.quietRemoved = false;
    for (const set of this.made) {
      set.front.visible = false;
      for (const p of set.frontPlates) p.visible = false;
      for (const s of set.frontSparks) s.visible = false;
    }
  }

  dress(layer: Container, at?: { readonly art: string; readonly pose: string; readonly w: number }): void {
    let set = this.layers.get(layer) as PlateSet | undefined;
    if (set === undefined) {
      const root = new Container();
      const plates = Array.from({ length: MOST }, (_, i) => root.addChild(makePlate(i === MOST - 1)));
      const sparks = Array.from({ length: 8 }, () => root.addChild(makeSpark()));
      const front = new Container();
      const frontPlates = Array.from({ length: MOST }, (_, i) => front.addChild(makePlate(i === MOST - 1)));
      const frontSparks = Array.from({ length: 8 }, () => front.addChild(makeSpark()));
      this.front.addChild(front);
      layer.addChild(root);
      set = { root, plates, sparks, front, frontPlates, frontSparks };
      this.layers.set(layer, set);
      this.made.push(set);
    }
    if (at !== undefined) {
      this.share = sentShare(at.art, at.pose, at.w);
      set.root.scale.set(this.share);
      this.painting = this.outlines.of(at.art) ?? this.painting;
    }
    const count = plateCount(this.block);
    const thick = this.block > 30;
    const partialAge = this.stage - this.partialAt;
    const partial = this.moving && partialAge >= 0 && partialAge < SCRAP_MS;
    const quietAge = this.stage - this.removedAt;
    const looseAge = this.stage - this.removedAt;
    const loose = this.moving && !this.quietRemoved && looseAge >= 0 && looseAge < SCRAP_MS;
    set.root.visible = !partial && (count > 0 || (this.moving && quietAge >= 0 && quietAge < (this.quietRemoved ? QUIET_DROP_MS : SCRAP_MS)));
    set.front.visible = partial || loose || (this.moving && this.blockedHit && this.stage - this.hitAt < HIT_MS);
    for (let i = 0; i < set.plates.length; i++) {
      const plate = set.plates[i]!;
      const frontPlate = set.frontPlates[i]!;
      const shown = i < count;
      if (partial) {
        const was = Math.max(this.previousCount, count);
        if (i >= was) {
          plate.visible = false;
          frontPlate.visible = false;
          continue;
        }
        const u = Math.max(0, Math.min(1, partialAge / SCRAP_MS));
        const side = i % 2 === 0 ? -1 : 1;
        plate.visible = true;
        frontPlate.visible = true;
        frontPlate.position.set(LEFT + i * (PLATE_W + GAP) + side * 66 * u, TOP - 100 * u + 360 * u * u);
        frontPlate.rotation = PLATE_TURN[i]! + side * 1.8 * u;
        plate.visible = false;
        frontPlate.alpha = 1 - 0.9 * u;
        frontPlate.scale.set(1, thick ? 1.1 : 1);
        continue;
      }
      frontPlate.visible = false;
      if (this.quietRemoved && !shown && i < this.previousCount && this.moving) {
        const age = this.stage - this.removedAt;
        frontPlate.visible = false;
        plate.visible = age >= 0 && age < QUIET_DROP_MS;
        if (plate.visible) {
          const u = Math.max(0, Math.min(1, age / QUIET_DROP_MS));
          plate.position.set(LEFT + i * (PLATE_W + GAP), TOP + 70 * u * u);
          plate.rotation = PLATE_TURN[i]! * u;
          plate.alpha = 1 - u;
        }
        continue;
      }
      if (!shown && i < this.previousCount && this.moving) {
        const age = this.stage - this.removedAt - (i - count) * 22;
        const u = Math.max(0, Math.min(1, age / SCRAP_MS));
        frontPlate.visible = age >= 0 && age < SCRAP_MS;
        plate.visible = false;
        if (frontPlate.visible) {
          frontPlate.position.set(LEFT + i * (PLATE_W + GAP) + 44 * u, TOP + PLATE_Y[i]! + 280 * u * u);
          frontPlate.rotation = PLATE_TURN[i]! + (i % 2 === 0 ? 1 : -1) * 1.2 * u;
          frontPlate.alpha = 1 - 0.8 * u;
          frontPlate.scale.set(1, thick ? 1.1 : 1);
        }
        continue;
      }
      if (i >= count) {
        plate.visible = false;
        continue;
      }
      plate.visible = true;
      plate.alpha = 1;
      plate.position.set(LEFT + i * (PLATE_W + GAP), TOP + PLATE_Y[i]!);
      plate.rotation = PLATE_TURN[i]!;
      const age = this.stage - this.droppedAt - i * 45;
      const dropDuration = Math.max(25, DROP_MS - i * DROP_STEP_MS);
      const u = this.moving ? Math.max(0, Math.min(1, age / dropDuration)) : 1;
      const newPlate = i >= this.previousCount;
      const dropBounce = newPlate ? (u < 0.78 ? -90 * (1 - u / 0.78) : Math.sin(Math.min(1, (u - 0.78) / 0.22) * Math.PI) * 5) : 0;
      const impactAge = this.stage - this.hitAt;
      const hitBounce = this.moving && this.blockedHit && impactAge >= 0 && impactAge < HIT_MS ? -16 * Math.sin((impactAge / HIT_MS) * Math.PI) : 0;
      plate.y = TOP + PLATE_Y[i]! + dropBounce + hitBounce;
      plate.rotation = PLATE_TURN[i]! + (hitBounce === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * 0.035 * Math.sin((impactAge / HIT_MS) * Math.PI));
      plate.scale.set(1, thick ? 1.1 : 1);
      plate.alpha = u < 0.12 ? u / 0.12 : 1;
    }
    const sparkAge = this.stage - this.hitAt;
    const sparksOn = this.moving && this.blockedHit && sparkAge >= 0 && sparkAge < HIT_MS;
    for (let i = 0; i < set.sparks.length; i++) {
      const spark = set.sparks[i]!;
      const frontSpark = set.frontSparks[i]!;
      spark.visible = false;
      frontSpark.visible = sparksOn;
      if (!sparksOn) continue;
      const u = sparkAge / HIT_MS;
      const side = i % 2 === 0 ? 1 : -1;
      frontSpark.position.set(LEFT + (i % MOST) * (PLATE_W + GAP) + side * 55 * u, TOP - 12 - 36 * u * u);
      frontSpark.rotation = side * u * 2.5;
      frontSpark.scale.set(0.65 + 0.45 * (1 - u));
      frontSpark.alpha = 1 - u;
    }
    if (sparkAge >= HIT_MS) this.blockedHit = false;
    if (partial) for (const spark of set.frontSparks) spark.visible = false;
  }

  destroy(): void {
    for (const set of this.made) set.root.destroy({ children: true });
    this.front.destroy({ children: true });
    this.made.length = 0;
  }
}
