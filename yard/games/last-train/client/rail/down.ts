// Who fell last comes down beside her as she stops, and is heard to: the stage throws him (stage/director.ts `layDown`) and
// this sees him land, in the very frame. The Heeler takes a boot down with him. It is painted in his face in his struck
// drawing, and he lies in that drawing with it left out (StageFigure.lies `cut`), so from there it is a thing of its own: it
// springs back off him, over and down after him, and stands by his head for as long as he lies there.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { SHADOW_ALPHA } from "../../../../packages/shell/src/stage/light.ts";
import { INK } from "../skin.tsx";
import { thrownTo } from "./lost.ts";
import type { Outlines } from "./outline.ts";
import { BOOT_HEARD, landsHeard, says } from "./says.ts";

/** Whose struck drawing it is on, that drawing's size in px, and in it the boot: its outline, the wheel of its spur, its middle, and how far under that its heel is as it stands. */
const BOOT = {
  art: "enemy/heeler",
  w: 1309,
  h: 616,
  of: [333, 97, 340, 84, 356, 79, 394, 87, 440, 101, 474, 87, 482, 69, 507, 42, 556, 18, 608, 4, 640, 2, 670, 7, 686, 28, 679, 51, 662, 86, 624, 140, 625, 158, 648, 178, 637, 192, 616, 190, 592, 185, 558, 232, 540, 232, 498, 217, 490, 205, 498, 191, 480, 187, 440, 196, 414, 192, 378, 162, 348, 127],
  spur: [639, 200, 37],
  mid: [510, 118],
  heel: 92,
  wide: 330,
} as const;
/** Its sole is level so far round from how it is painted; it goes once more round on its way there. */
const STANDS = (-17 * Math.PI) / 180;
/** How long it is on its way, ms at Normal, how high over where it was, how far clear of him it comes down and how much nearer than he lies, px of his drawing; then it hops once. */
const FLIES = { ms: 610, high: 130, clear: 34, nearer: 34 } as const;
const HOPS = { ms: 170, high: 16, rocks: 0.16 } as const;

type Root = { readonly x: number; readonly y: number; readonly rotation: number };
type Layer = { readonly pivot: { readonly x: number; readonly y: number }; readonly scale: { readonly x: number; readonly y: number } };

/** Whether what is at `y`, one a frame, from the ground under it, has landed: it has come down, and comes no lower. */
export class Lands {
  private last: number | null = null;
  private drops = false;
  at(y: number): boolean {
    const by = this.last === null ? 0 : y - this.last;
    this.last = y;
    if (by > 0.5) this.drops = true;
    else if (this.drops && by <= 0) return (this.drops = false), true;
    return false;
  }
}

export class Down {
  readonly root = new Container();
  private readonly shadow = new Graphics();
  private readonly boot = new Sprite(Texture.EMPTY);
  private readonly outlines: Outlines;
  private who: FigureId | null = null;
  /** He is on his way down, and has yet to be heard to land. */
  private lands: Lands | null = null;
  /** The boot: from when it is on its way, and where it was then; null for one that stands there. */
  private flies: { readonly at: number; from: { readonly x: number; readonly y: number; readonly turn: number } | null; heard: boolean } | null = null;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.root.addChild(this.shadow, this.boot);
    this.root.visible = false;
    this.shadow.ellipse(0, 0, 100, 100).fill({ color: INK.plumDeep, alpha: SHADOW_ALPHA });
  }

  /** Who lies on the page now: `falls` where he is only now thrown, by the stage's time `t`. */
  place(f: StageFigure | null, falls: boolean, t: number): readonly Promise<void>[] {
    if (f === null || f.id !== this.who) {
      this.who = f?.id ?? null;
      this.root.visible = false;
      this.lands = f !== null && falls ? new Lands() : null;
      this.flies = f?.art === BOOT.art && falls ? { at: t, from: null, heard: false } : null;
    }
    return f?.art === BOOT.art ? [this.outlines.load(BOOT.art, "hit")] : [];
  }

  /** He lies there, and it stands there. */
  snap(): void {
    this.lands = this.flies = null;
  }

  /** `f` as he is drawn this frame: `root` where he stands, `layer` his drawing on it, `w` px wide, `ground` the row under him, which is on its way too. */
  draw(f: StageFigure, root: Root, layer: Layer, w: number, ground: number, t: number, moving: boolean): void {
    if (f.id !== this.who) return;
    if (!moving) this.snap();
    const px = w / BOOT.w;
    const mirrored = f.faces === "right";
    const [cos, sin] = [Math.cos(root.rotation), Math.sin(root.rotation)];
    /** A point of his drawing on the stage. */
    const on = (x: number, y: number): { readonly x: number; readonly y: number } => {
      const [dx, dy] = [((mirrored ? BOOT.w - x : x) * px - layer.pivot.x) * layer.scale.x, (y * px - layer.pivot.y) * layer.scale.y];
      return { x: root.x + dx * cos - dy * sin, y: root.y + dx * sin + dy * cos };
    };
    const middle = on(BOOT.w / 2, BOOT.h / 2);
    if (this.lands?.at(middle.y - ground) === true) {
      this.lands = null;
      says(landsHeard(f.art.slice("enemy/".length)));
    }
    if (f.art !== BOOT.art || f.lies === undefined) return;
    this.cut(this.outlines.of(BOOT.art, "hit")?.art ?? null);
    const k = layer.scale.y * px;
    // By his head, on the side the page has room.
    const stands = { x: middle.x - ((mirrored ? f.lies.to : -f.lies.from) * BOOT.h + FLIES.clear + BOOT.wide / 2) * k, y: f.feet.y + FLIES.nearer * k };
    const rests = { x: stands.x, y: stands.y - BOOT.heel * k, turn: mirrored ? -STANDS : STANDS };
    let at = rests, near = 1;
    const fly = this.flies;
    if (fly !== null) {
      fly.from ??= { ...on(BOOT.mid[0], BOOT.mid[1]), turn: root.rotation };
      const { from } = fly;
      const u = Math.max(0, t - fly.at) / FLIES.ms;
      const once = (mirrored ? 1 : -1) * 2 * Math.PI;
      if (u < 1) {
        at = { x: from.x + (rests.x - from.x) * u, y: from.y + thrownTo(u, FLIES.high * k, rests.y - from.y), turn: from.turn + (rests.turn + once - from.turn) * u };
        near = Math.max(0.35, 1 - (rests.y - at.y) / (3 * BOOT.wide * k));
      } else {
        if (!fly.heard) says(BOOT_HEARD);
        fly.heard = true;
        const v = (t - fly.at - FLIES.ms) / HOPS.ms;
        if (v >= 1) this.flies = null;
        else at = { x: rests.x, y: rests.y - HOPS.high * k * 4 * v * (1 - v), turn: rests.turn + (mirrored ? 1 : -1) * HOPS.rocks * Math.sin(Math.PI * v) * (1 - v) };
      }
    }
    this.root.visible = true;
    this.boot.position.set(at.x, at.y);
    this.boot.rotation = at.turn;
    // The page may have a smaller copy of his drawing than was painted.
    this.boot.scale.set((mirrored ? -1 : 1) * (k / this.size), k / this.size);
    this.shadow.position.set(at.x, stands.y - 3 * k);
    this.shadow.scale.set((0.46 * BOOT.wide * k * near) / 100, (17 * k * near) / 100);
  }

  /** How many px of the cut one of the painting's is. */
  private size = 1;
  private from: PoseArt | null = null;
  /** The boot off his struck drawing, once that is in. */
  private cut(art: PoseArt | null): void {
    if (art === null || art === this.from) return;
    this.from = art;
    this.size = art.texture.width / BOOT.w;
    const [left, top, right, bottom] = [BOOT.of.reduce<number>((n, v, i) => (i % 2 === 0 ? Math.min(n, v) : n), BOOT.w) - 4, 0, 690, 242].map((v) => Math.round(v * this.size)) as [number, number, number, number];
    const c = document.createElement("canvas");
    [c.width, c.height] = [right - left, bottom - top];
    const g = c.getContext("2d");
    if (g === null) return;
    g.setTransform(this.size, 0, 0, this.size, -left, -top);
    g.beginPath();
    for (let i = 0; i < BOOT.of.length; i += 2) g.lineTo(BOOT.of[i]!, BOOT.of[i + 1]!);
    g.closePath();
    g.moveTo(BOOT.spur[0] + BOOT.spur[2], BOOT.spur[1]);
    g.arc(...BOOT.spur, 0, 2 * Math.PI);
    g.clip();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(art.texture.source.resource as HTMLCanvasElement, -left, -top);
    if (this.boot.texture !== Texture.EMPTY) this.boot.texture.destroy(true);
    this.boot.texture = Texture.from(c);
    this.boot.anchor.set((BOOT.mid[0] * this.size - left) / c.width, (BOOT.mid[1] * this.size - top) / c.height);
  }

  destroy(): void {
    if (this.boot.texture !== Texture.EMPTY) this.boot.texture.destroy(true);
    this.root.destroy({ children: true });
  }
}
