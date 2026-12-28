// How the arm looks that Maren loses at the end of Act 2: out of her and over the water into the beaten one, drawn taut as
// that goes down, off her with its cut end after it, and rolled up in its grip from then on, in the hunt and on the page
// after it (stilled.tsx). Her own arm's hand is ink/skin-arms.ts's; what is where is parting.ts's.

import type { Act } from "../../skin/palette.ts";
import { hers, outline } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import { limb } from "./ink/skin-arms.ts";
import type { Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth, swimway } from "./measure.ts";
import type { Grip } from "./parting.ts";
import { gripOn, homeBy, outBy, pulledBy, restsIn, sinceBlow } from "./parting.ts";
import type { Scene } from "./scene.ts";
import { heldBy } from "./skin-holdfast.ts";
import type { G } from "./skin-paint.ts";
import { outOf, unrolled } from "./skin-works.ts";
import { animal } from "./stand.ts";
import { armRoot } from "./works.ts";

const N = 46;
/** How thick it is on her and where it stays. */
const THICK = 1.12;

/** The end it came off by. */
function cut(g: G, act: Act, pts: readonly Pt[]): void {
  const [a, b] = [pts[0]!, pts[2]!];
  g.save();
  g.translate(a.x, a.y);
  g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  for (const [k, c] of [[1.28, outline[act]], [1, hers.pale], [0.45, hers.ring]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, 6.2 * k, 13 * k, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Where it stays, held by the one with this drawing: Mother Holdfast has an arm of hers round it. */
export function paintKept(g: G, act: Act, art: string, grip: Grip, clock: number, calm: boolean): void {
  if (animal(art) === "holdfast") return heldBy(g, grip, grip.rot, calm ? null : clock, outline[act], 1);
  const pts = restsIn(grip, calm ? 0 : clock, N);
  limb(g, act, pts, { up: 1, clock: calm ? 0 : clock, side: 1, thick: THICK });
  cut(g, act, pts);
}

/** `over`: what of it is before her, and all of it once it is off her. */
export function paintParting(g: G, s: Scene, act: Act, over: boolean): void {
  const { parting: p } = s.boss, foe = s.board.hunter, H = foe === null ? undefined : s.actor(foe.fig), M = s.actor(FIG.hero);
  if (p === null || H === undefined || M === undefined) return;
  const t = sinceBlow(s, p), grip = gripOn(H.art, H), clock = s.calm ? 0 : s.clock;
  if (t < 0.01 || outBy(t) < 0.01) return;
  const pull = pulledBy(t), root = p.torn ?? armRoot(M), dx = grip.x - root.x;
  // Up and over whoever is between them; and the harder it is pulled the straighter it is.
  const top = lerp(Math.min(root.y, grip.y) - 0.1 * Math.abs(dx), lerp(root.y, grip.y, 0.5) + 10, smooth(0, 0.7, pull));
  const way = swimway(root, { x: root.x + dx * 0.3, y: lerp(top, lerp(root.y, grip.y, 0.3), pull) }, { x: grip.x - dx * 0.24, y: lerp(top, lerp(root.y, grip.y, 0.76), pull) }, grip);
  if (p.torn === null) {
    const pts = unrolled(way, outBy(t), clock * (1 - pull) * 0.6), from = over ? outOf(M, pts) : 0;
    if (from >= 0) limb(g, act, pts, { up: 1, clock, side: -1, alpha: smooth(0, 0.12, outBy(t)), thick: lerp(1.35, 1.05, pull), from });
    return;
  }
  if (!over) return;
  const rest = restsIn(grip, clock, N);
  const pts = rest.map((q, i): Pt => {
    const u = i / N, k = homeBy(t, u), a = along(way, u * way.len), slack = Math.sin(Math.PI * clamp(k)) * 46 * Math.sin(u * 9 - t * 16);
    return { x: lerp(a.x, q.x, k) - a.dy * slack, y: lerp(a.y, q.y, k) + a.dx * slack };
  });
  limb(g, act, pts, { up: 1, clock, side: 1, thick: lerp(1.05, THICK, homeBy(t, 0)) });
  cut(g, act, pts);
}
