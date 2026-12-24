// Her floor's six places, in the water behind Maren: six hollows of light, each filled by who has it (the lead, 2026-12-24,
// of strangers who counted animals: "sees that the floor has six places and how many are left"). One that is free is clear
// and has its edge; one that is taken is a breath of an edge under its animal; one whose animal is out, at a strike or a
// guard, keeps that one's shape, so that it is not taken for a free one. A ring that closes places fills them with foam
// (skin-own.ts). All light up while a card, or a ghost out of the ink, has to be told whose place it takes, and swell once
// as the open water refuses one. No number and no word.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import type { Fish } from "./board.ts";
import { drawFlat } from "./cast.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { TAKES, WATER } from "./skin-paint.ts";
import { berth, fishSize, hollowOf, placesOfSix } from "./stand.ts";

/** How a place looks now: how clear it lies, how much of its animal's shape it keeps, how much it calls. */
type Look = { free: number; away: number; calls: number };
type Seen = { at: number; readonly six: Look[] };
const seen = new WeakMap<Scene, Seen>();
/** How fast one look goes over into another, in parts a second; and how long the answer of a full floor lasts, in seconds. */
const EASE = 7;
const ANSWER = 0.62;

function hollow(g: G, x: number, y: number, r: number, look: Look, swell: number): void {
  const edge = clamp(lerp(0.3, 0.62, look.free) + 0.6 * look.calls + 0.3 * swell);
  g.save();
  g.translate(x, y + 6);
  g.scale(1 + 0.09 * swell, 0.72 * (1 + 0.09 * swell));
  const light = 0.05 + 0.2 * look.free + 0.13 * look.calls + 0.25 * swell;
  const f = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
  f.addColorStop(0, `rgba(252,255,245,${light})`);
  f.addColorStop(1, "rgba(252,255,245,0)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.globalAlpha *= edge;
  // Green is where what is held may go, here as in every other place (skin-paint.ts `pool`).
  g.strokeStyle = look.calls > 0.5 ? TAKES : C.foam;
  g.lineWidth = 2 + look.free + 2 * look.calls + 1.5 * swell;
  g.beginPath();
  g.arc(0, 0, r - 2, 0, TAU);
  g.stroke();
  // The glint of a clear one.
  g.globalAlpha *= look.free;
  g.lineWidth = 3;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, r * 0.78, 3.5, 4.3);
  g.stroke();
  g.restore();
}

/** Under the animals. `at`: when the open water last refused a card that wants a place (`Scene.refused`). */
export function paintSix(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock } = s;
  if (b.hunter === null || s.down > 0.98) return;
  let was = seen.get(s);
  if (was === undefined) seen.set(s, (was = { at: clock - 9, six: Array.from({ length: 6 }, () => ({ free: 0, away: 0, calls: 0 })) }));
  const k = s.calm ? 1 : clamp((clock - was.at) * EASE);
  was.at = clock;
  const whose = new Map<number, Fish>();
  const six = placesOfSix(s.spots, b.fish);
  for (const f of b.fish) if (six.has(f.id)) whose.set(six.get(f.id)!, f);
  const wide = hollowOf(m);
  const since = clock - s.refused;
  const swell = since < 0 || since > ANSWER ? 0 : s.calm ? 1 : Math.sin((Math.PI * since) / ANSWER);
  was.six.forEach((look, i) => {
    const f = whose.get(i);
    const p = berth(i, m);
    const a = f === undefined ? undefined : s.actor(f.fig);
    // Pale at the heap's edge is one that would go, and its place is the newcomer's by then.
    const out = f === undefined || a === undefined || (f.dies === "now" && f.room) ? 0 : smooth(50, 120, Math.hypot(a.x - p.x, a.y - p.y));
    look.free += ((f === undefined ? 1 : 0) - look.free) * k;
    look.away += (out - look.away) * k;
    look.calls += ((s.calls ? 1 : 0) - look.calls) * k;
    const shut = clamp(s.foams.get(i)?.next === false ? s.foams.get(i)!.open : 0);
    const alpha = (1 - shut) * (1 - s.down);
    if (alpha < 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    hollow(g, p.x, p.y, wide, look, swell);
    if (f !== undefined && look.away > 0.02) {
      const size = fishSize(f);
      drawFlat(g, { art: f.art, x: p.x, y: p.y, h: size.h * Math.min(0.8, (wide * 1.7) / size.w), rot: 0, f: 1, roll: 0 }, act, 0.34 * look.away, WATER.pale);
    }
    g.restore();
    // One that is out can be let go on where it is, as on its place.
    if (a !== undefined && look.away * look.calls > 0.02) {
      g.save();
      g.globalAlpha *= alpha * look.away * look.calls;
      hollow(g, a.x, a.y - 6, Math.max(wide, a.w * 0.56), look, swell);
      g.restore();
    }
  });
}
