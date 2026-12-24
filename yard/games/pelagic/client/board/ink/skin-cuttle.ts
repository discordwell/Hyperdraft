// A small cuttlefish in an arm of hers (../../../skin/cuttle.ts): while a card that counts as every card missing is held, one
// stands in each place it would fill, in the colour it would be there. Told where, how large and in what; keeps nothing.

import type { Coat } from "../../../skin/cuttle.ts";
import { COATS, CUTTLE } from "../../../skin/cuttle.ts";
import type { Pt } from "../measure.ts";
import { TAU, clamp } from "../measure.ts";

type G = CanvasRenderingContext2D;
type Cut = { readonly fin: Path2D; readonly body: Path2D; readonly head: Path2D; readonly stripes: Path2D; readonly arms: readonly Path2D[]; readonly pupil: Path2D };
let cut: Cut | null = null;
const cuts = (): Cut => (cut ??= {
  fin: new Path2D(CUTTLE.fin), body: new Path2D(CUTTLE.body), head: new Path2D(CUTTLE.head), pupil: new Path2D(CUTTLE.pupil),
  stripes: new Path2D(CUTTLE.stripes.join("")), arms: CUTTLE.arms.map((d) => new Path2D(d)),
});
const [INK, FOAM] = ["#1d1029", "#fcfff5"];

function drawn(g: G, [skin, stripe]: readonly [string, string], clock: number): void {
  const c = cuts();
  for (const [w, col] of [[21, INK], [12, skin]] as const) {
    g.lineWidth = w;
    g.strokeStyle = col;
    c.arms.forEach((p, i) => {
      g.save();
      g.translate(0, 58);
      g.rotate(0.06 * Math.sin(clock * 3.1 + i * 1.3));
      g.translate(0, -58);
      g.stroke(p);
      g.restore();
    });
  }
  const solid = (p: Path2D, col: string): void => {
    g.lineWidth = 11;
    g.strokeStyle = INK;
    g.stroke(p);
    g.fillStyle = col;
    g.fill(p);
  };
  solid(c.fin, FOAM);
  solid(c.body, skin);
  g.lineWidth = 14;
  g.strokeStyle = stripe;
  g.stroke(c.stripes);
  solid(c.head, skin);
  for (const x of CUTTLE.eyes) {
    g.save();
    g.translate(x, 45);
    g.beginPath();
    g.arc(0, 0, 13, 0, TAU);
    g.fillStyle = FOAM;
    g.lineWidth = 7;
    g.strokeStyle = INK;
    g.stroke();
    g.fill();
    g.lineWidth = 6;
    g.stroke(c.pupil);
    g.restore();
  }
}

/** `high`: how high it stands. `wears`: its coat; `was` the one before it, and `turned` how far the new one has run down over that. */
export function cuttlefish(g: G, at: Pt & { readonly rot: number }, high: number, o: { readonly wears: Coat; readonly was: Coat; readonly turned: number; readonly alpha: number; readonly clock: number }): void {
  if (o.alpha < 0.02) return;
  const turned = clamp(o.turned);
  g.save();
  g.translate(at.x, at.y + high * 0.012 * Math.sin(o.clock * 2.3 + at.x));
  g.rotate(at.rot);
  g.scale(high / 200, high / 200);
  g.globalAlpha = o.alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (turned < 1) drawn(g, COATS[o.was], o.clock);
  if (turned > 0) {
    if (turned < 1) {
      g.beginPath();
      g.rect(-90, -115, 180, 230 * turned);
      g.clip();
    }
    drawn(g, COATS[o.wears], o.clock);
  }
  g.restore();
}
