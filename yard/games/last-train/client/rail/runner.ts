// A dog at the gallop: its own painted drawing, cut into a body and four legs (art/runners.py), each bent as one sheet of
// paint, so no joint shows (gallop.ts says how). The far legs run behind the body, the near ones over it. The pale rim
// goes under all of it, piece by piece, where the shell would draw it round the drawing (actors.ts `keyline`).

import { Container, Mesh, MeshGeometry, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import type { Move } from "./gallop.ts";
import { beatOf, body, limb } from "./gallop.ts";
import CUTS from "./runner-cuts.json" with { type: "json" };

const ORDER = ["farHind", "farFore", "body", "nearHind", "nearFore"] as const;

/** A piece of the sheet as a net of `cols` by `rows`, moved point by point. */
class Piece {
  readonly mesh: Mesh<MeshGeometry>;
  private readonly rest: Float32Array;
  private readonly now: Float32Array;

  constructor(sheet: Texture, cut: readonly number[], cols: number, rows: number) {
    const [sx, sy, w, h, left, top] = cut as readonly [number, number, number, number, number, number];
    const count = (cols + 1) * (rows + 1);
    this.rest = new Float32Array(count * 2);
    const uvs = new Float32Array(count * 2);
    const indices: number[] = [];
    for (let i = 0; i < count; ++i) {
      const [u, v] = [(i % (cols + 1)) / cols, Math.floor(i / (cols + 1)) / rows];
      this.rest.set([left + w * u, top + h * v], i * 2);
      uvs.set([(sx + w * u) / sheet.width, (sy + h * v) / sheet.height], i * 2);
      if (u < 1 && v < 1) indices.push(i, i + 1, i + cols + 1, i + 1, i + cols + 2, i + cols + 1);
    }
    this.now = this.rest.slice();
    this.mesh = new Mesh({ geometry: new MeshGeometry({ positions: this.now, uvs, indices: new Uint32Array(indices) }), texture: sheet });
  }

  lay(move: Move): void {
    const to = { x: 0, y: 0 };
    for (let i = 0; i < this.rest.length; i += 2) {
      move(this.rest[i]!, this.rest[i + 1]!, to);
      this.now[i] = to.x;
      this.now[i + 1] = to.y;
    }
    this.mesh.geometry.getBuffer("aPosition").update();
  }
}

/** The heeler, laid in his painting's px; the call puts him where he is in his bound. */
export function runner(sheet: Texture, group: Container, salt: number): (stride: number, rush: number) => void {
  const cuts = CUTS.heeler.cuts;
  const lay = (kind: "rim" | "paint", tint: string) =>
    ORDER.map((name) => {
      const piece = name === "body" ? new Piece(sheet, cuts[name][kind], 40, 22) : new Piece(sheet, cuts[name][kind], 14, 18);
      piece.mesh.tint = tint;
      group.addChild(piece.mesh);
      return [name, piece] as const;
    });
  const pieces = [...lay("rim", INK.steel), ...lay("paint", DRAW.white)];
  return (stride, rush) => {
    const u = beatOf(stride, salt);
    const back = body(u, rush);
    const moves = Object.fromEntries(ORDER.map((name) => [name, name === "body" ? back : limb(name, u, rush, back)]));
    for (const [name, piece] of pieces) piece.lay(moves[name]!);
  };
}
