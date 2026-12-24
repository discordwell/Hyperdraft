// Her floor's six places, in the water behind Maren: six hollows of light, each filled by who has it (the lead, 2026-12-24,
// of strangers who counted animals: "sees that the floor has six places and how many are left"). One that is free is clear
// and has its edge; one that is taken is a breath of an edge under its animal; one whose animal is out, at a strike or a
// guard, keeps that one's shape, so that it is not taken for a free one. A ring that closes places fills them with foam
// (skin-own.ts); one she has closed herself has a sign hung in it. All light up while a card, or a ghost out of the ink, has to be told whose place it takes, and swell once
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

const WOOD = { board: "#c9b48a", edge: "#8d7347", grain: "#a98e5f" } as const;
/**
 * The sign that closes a place: a bit of driftwood on two cords, with the bar that says no way in anywhere. One that has hung
 * since the fight before has a cord gone and hangs askew: it is down when this fight is over.
 */
function placard(g: G, x: number, y: number, r: number, down: number, old: boolean, clock: number): void {
  const k = r / 62;
  g.save();
  g.translate(x, y + 6 - r * 0.62);
  g.globalAlpha *= clamp(down * 1.6);
  g.rotate((old ? 0.24 : 0) + 0.035 * Math.sin(clock * 1.3 + x));
  g.scale(k, k * Math.max(0.05, down));
  g.lineCap = "round";
  g.lineJoin = "round";
  // The cords, from a limpet on the rock.
  const cord = (to: number, foot: number): void => {
    g.beginPath();
    g.moveTo(0, -8);
    g.lineTo(to, foot);
    g.strokeStyle = C.ink;
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = C.cream;
    g.lineWidth = 2.6;
    g.stroke();
  };
  cord(-30, 24);
  if (!old) cord(30, 24);
  g.beginPath();
  g.ellipse(0, -9, 9, 6.5, 0, 0, TAU);
  g.fillStyle = C.pearl;
  g.fill();
  g.strokeStyle = C.ink;
  g.lineWidth = 3;
  g.stroke();
  // The board, its ends broken off as driftwood's are.
  g.beginPath();
  g.moveTo(-45, 22);
  g.bezierCurveTo(-20, 17, 16, 23, 44, 19);
  g.lineTo(47, 35);
  g.lineTo(42, 46);
  g.lineTo(46, 66);
  g.bezierCurveTo(16, 71, -18, 65, -43, 69);
  g.lineTo(-47, 52);
  g.lineTo(-42, 40);
  g.closePath();
  g.fillStyle = WOOD.board;
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = WOOD.grain;
  g.lineWidth = 2;
  for (const [a, b] of [[30, 27], [58, 63], [44, 41]] as const) {
    g.beginPath();
    g.moveTo(-50, a);
    g.bezierCurveTo(-16, a + 5, 14, b - 5, 50, b);
    g.stroke();
  }
  g.fillStyle = WOOD.edge;
  g.globalAlpha *= 0.4;
  g.fillRect(-50, 61, 100, 12);
  g.restore();
  g.strokeStyle = C.ink;
  g.lineWidth = 3.6;
  g.stroke();
  g.beginPath();
  g.arc(0, 44, 17, 0, TAU);
  g.fillStyle = C.wine;
  g.fill();
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.moveTo(-9, 44);
  g.lineTo(9, 44);
  g.strokeStyle = C.foam;
  g.lineWidth = 6.4;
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
    // The light goes out of one that has a sign in it.
    const sign = s.signs.get(i);
    look.free += ((f === undefined && !b.floor.signs.includes(i) ? 1 : 0) - look.free) * k;
    look.away += (out - look.away) * k;
    look.calls += ((s.calls || (f === undefined && s.offers.of.includes(i)) ? 1 : 0) - look.calls) * k;
    const shut = clamp(s.foams.get(i)?.next === false ? s.foams.get(i)!.open : 0);
    const alpha = (1 - shut) * (1 - s.down);
    if (alpha < 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    hollow(g, p.x, p.y, wide, look, swell);
    if (sign !== undefined) placard(g, p.x, p.y, wide, sign.open, b.floor.signs.indexOf(i) >= 0 && b.floor.signs.indexOf(i) < b.floor.old, s.calm ? 0 : clock);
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
