// The crane of a dock: a jointed arm that comes out of the station's closed hull through a round collar. Its joint gives,
// and what it holds hangs askew; or it hangs there as it was left, and the surgeon's craft comes, shut. No wall, no mast,
// no line (asked for so, 2026-12-23). Units: from the lower left corner of the room, x to the right and y down, some 860 across.

import { picture } from "../../fight/foes.ts";
import { closed } from "../closed.ts";
import { painting } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows, Spot } from "../scene.ts";
import { AFTER, clamp, comes, falls, hangs, mix, nearest, nears, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";
import { skinned, worn } from "./worn.ts";

type Tone = readonly [number, number, number];
/** Its metal from the shade to the light, and the paler one of the collar's pads: the colours of the dock (`art/dock`). */
const STEEL: readonly Tone[] = [[17, 23, 26], [42, 54, 58], [82, 101, 104], [131, 150, 149], [186, 199, 192]], PALE: readonly Tone[] = [[38, 34, 28], [92, 84, 68], [150, 140, 115], [196, 186, 156], [226, 218, 192]];
/** The sun stands at the upper left, a little on our side. */
const SUN = { x: -0.5, y: -0.66, z: 0.56 } as const;
const tone = (ramp: readonly Tone[], light: number, dim = 1): string => { const q = clamp(light) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(q)), a = ramp[i]!, b = ramp[i + 1]!; return `rgb(${a.map((v, k) => Math.round(mix(v, b[k]!, q - i) * dim)).join(",")})`; };
/** A round thing across, from one side of its axis (-1) to the other (1), where that other side looks to `nx, ny`. */
function round(g: G, from: Spot, to: Spot, nx: number, ny: number, ramp = STEEL, dim = 1): CanvasGradient {
  const f = g.createLinearGradient(from.x, from.y, to.x, to.y);
  for (let i = 0; i <= 10; i++) { const s = i / 5 - 1, z = Math.sqrt(Math.max(0, 1 - s * s)); f.addColorStop(i / 10, tone(ramp, 0.1 + 0.86 * Math.max(0, (nx * SUN.x + ny * SUN.y) * s + SUN.z * z), dim)); }
  return f;
}
/** Dark only on the side that is turned from the sun: the same shape, a little further from it, under it. */
const DARK = "#0b1012", OFF = 1.5;
const shaded = (g: G, draw: () => void): void => { const m = g.getTransform(), s = Math.hypot(m.a, m.b); g.save(); g.setTransform(m.a, m.b, m.c, m.d, m.e + OFF * s * 0.75, m.f + OFF * s); g.fillStyle = DARK; g.beginPath(); draw(); g.fill(); g.restore(); };
/** Draws in the place of something that lies from `a` towards `b`: there x runs along it, and y down is its lower side. */
function lying(g: G, a: Spot, b: Spot, draw: (long: number, nx: number, ny: number) => void): void { const way = Math.atan2(b.y - a.y, b.x - a.x); g.save(); g.translate(a.x, a.y); g.rotate(way); draw(Math.hypot(b.x - a.x, b.y - a.y), -Math.sin(way), Math.cos(way)); g.restore(); }
/** A smooth thick link from `a` to `b`, so wide at each end. */
const link = (g: G, name: string, a: Spot, b: Spot, ra: number, rb: number): void => lying(g, a, b, (l, nx, ny) => {
  const r = Math.max(ra, rb), shape = (c: G): void => { c.moveTo(0, -ra); c.lineTo(l, -rb); c.arc(l, 0, rb, -Math.PI / 2, Math.PI / 2); c.lineTo(0, ra); c.arc(0, 0, ra, Math.PI / 2, Math.PI * 1.5); c.closePath(); };
  shaded(g, () => shape(g)); g.fillStyle = round(g, { x: 0, y: -r }, { x: 0, y: r }, nx, ny); g.beginPath(); shape(g); g.fill();
  worn(g, name, { x: -ra, y: -r, w: l + ra + rb, h: 2 * r }, shape, (c) => { c.moveTo(0, 1.2 - ra); c.lineTo(l, 1.2 - rb); }, { long: 2.6, scratches: 2, nicks: 8 });
});
/** A sleeve round a link: so far along it, so long. */
const sleeve = (g: G, name: string, a: Spot, b: Spot, at: number, long: number, r: number, ramp = STEEL): void => lying(g, a, b, (_, nx, ny) => {
  const shape = (c: G): void => c.rect(at, -r, long, 2 * r);
  shaded(g, () => shape(g)); g.fillStyle = round(g, { x: 0, y: -r }, { x: 0, y: r }, nx, ny, ramp); g.beginPath(); shape(g); g.fill();
  worn(g, name, { x: at, y: -r, w: long, h: 2 * r }, shape, (c) => { c.moveTo(at, 1 - r); c.lineTo(at + long, 1 - r); }, { scratches: 0, nicks: 3 });
});
/** A ball or a boss, lit from the upper left. */
function ball(g: G, c: Spot, r: number, ramp = STEEL): void {
  const f = g.createRadialGradient(c.x - r * 0.42, c.y - r * 0.5, r * 0.06, c.x - r * 0.1, c.y - r * 0.12, r * 1.12), shape = (h: G): void => { h.moveTo(r, 0); h.arc(0, 0, r, 0, 7); };
  [0.98, 0.8, 0.55, 0.3, 0.1].forEach((v, i) => f.addColorStop(i / 4, tone(ramp, v)));
  shaded(g, () => g.arc(c.x, c.y, r, 0, 7)); g.fillStyle = f; g.beginPath(); g.arc(c.x, c.y, r, 0, 7); g.fill();
  g.save(); g.translate(c.x, c.y); worn(g, `ball${r}`, { x: -r, y: -r, w: 2 * r, h: 2 * r }, shape, (h) => { h.arc(0, 0, r - 1.1, 3.7, 5.5); }, { long: 1, scratches: 0, nicks: 3 }); g.restore();
}
/** The cover of a joint: a flat round plate with a rim. */
function cover(g: G, c: Spot, r: number, turn = 0): void {
  const f = g.createLinearGradient(c.x - r * 0.5, c.y - r * 0.6, c.x + r * 0.5, c.y + r * 0.6); f.addColorStop(0, tone(STEEL, 0.36)); f.addColorStop(1, tone(STEEL, 0.66));
  ball(g, c, r); g.fillStyle = f; g.beginPath(); g.arc(c.x, c.y, r * 0.74, 0, 7); g.fill();
  g.fillStyle = tone(STEEL, 0.16); for (let i = 0; i < 6; i++) { const a = turn + (i / 6) * Math.PI * 2; g.beginPath(); g.arc(c.x + Math.cos(a) * r * 0.55, c.y + Math.sin(a) * r * 0.55, r * 0.075, 0, 7); g.fill(); }
}

/** The end of the station that is seen: a closed round body from beyond the left edge, `END` its last plate; and where the arm comes out. */
const END = 92, MID = -158, HIGH = 146, DOME = 44, OUT = { x: 126, y: -176 };
const JOINT = { x: 336, y: -236 }, OUTER = 214, HELD = { w: 116, grab: 34 } as const;
function hull(g: G, left: number): void {
  const x0 = Math.min(left - 60, -460), shape = (c: G): void => { c.moveTo(x0, MID - HIGH); c.lineTo(END - 50, MID - HIGH); c.bezierCurveTo(END + DOME * 0.7, MID - HIGH, END + DOME, MID - HIGH * 0.62, END + DOME, MID); c.bezierCurveTo(END + DOME, MID + HIGH * 0.62, END + DOME * 0.7, MID + HIGH, END - 50, MID + HIGH); c.lineTo(x0, MID + HIGH); c.closePath(); };
  shaded(g, () => shape(g)); g.fillStyle = round(g, { x: 0, y: MID - HIGH }, { x: 0, y: MID + HIGH }, 0, 1, STEEL, 0.8); g.beginPath(); shape(g); g.fill();
  g.save(); g.beginPath(); shape(g); g.clip();
  // The end is turned from the sun.
  const turns = g.createLinearGradient(END - 90, 0, END + DOME, 0); turns.addColorStop(0, "rgba(10,14,16,0)"); turns.addColorStop(1, "rgba(10,14,16,.66)"); g.fillStyle = turns; g.fillRect(END - 90, MID - HIGH, 200, 2 * HIGH);
  // Where its plates meet: bent round it, dark, with the light on the far lip, which is lost in the shade.
  const lip = g.createLinearGradient(0, MID - HIGH, 0, MID + HIGH * 0.4); lip.addColorStop(0, "rgba(206,220,216,.5)"); lip.addColorStop(1, "rgba(206,220,216,0)");
  const meets = g.createLinearGradient(0, MID - HIGH, 0, MID + HIGH); meets.addColorStop(0, "rgba(9,13,15,.2)"); meets.addColorStop(0.5, "rgba(9,13,15,.75)"); meets.addColorStop(1, "rgba(9,13,15,.4)");
  for (let x = END - 74; x > x0 - 40; x -= 128) for (const [off, color] of [[0, meets], [1.8, lip]] as const) { g.lineWidth = 1.7; g.strokeStyle = color; g.beginPath(); g.ellipse(x + off, MID, 26, HIGH, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  // A pale band runs round it, as the collars of the dock have.
  g.globalAlpha *= 0.6; g.lineWidth = 17; g.strokeStyle = round(g, { x: 0, y: MID - HIGH }, { x: 0, y: MID + HIGH }, 0, 1, PALE, 0.9); g.beginPath(); g.ellipse(END - 50, MID, 26, HIGH, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.restore();
  worn(g, "hull", { x: x0, y: MID - HIGH, w: END + DOME - x0, h: 2 * HIGH }, shape, (c) => { c.moveTo(x0, MID - HIGH + 1.4); c.lineTo(END - 50, MID - HIGH + 1.4); c.bezierCurveTo(END + DOME * 0.5, MID - HIGH + 1.4, END + DOME * 0.86, MID - HIGH * 0.76, END + DOME * 0.94, MID - HIGH * 0.42); }, { long: 2.2, scratches: 5, nicks: 12 });
  // The collar stands out from it, and throws its shadow down over the end.
  g.save(); g.beginPath(); shape(g); g.clip(); g.fillStyle = "rgba(6,9,11,.2)"; for (const [n, grow] of [[8, 0], [13, 3], [19, 5], [26, 6]] as const) { g.beginPath(); g.ellipse(OUT.x - 13 + n * 0.55, OUT.y + n, 31 + grow, 68 + grow, 0, 0, 7); g.fill(); } g.restore();
}
/** The round collar the arm comes out of: a thick ring, seen a little from the side, with its pads. */
function collar(g: G): void {
  const { x, y } = OUT, ring = (dx: number, rx: number, ry: number, fill: string | CanvasGradient): void => { g.fillStyle = fill; g.beginPath(); g.ellipse(x + dx, y, rx, ry, 0, 0, 7); g.fill(); };
  const step = g.createLinearGradient(x - 30, y - 50, x + 10, y + 60); step.addColorStop(0, tone(STEEL, 0.9)); step.addColorStop(0.35, tone(STEEL, 0.3)); step.addColorStop(1, DARK);
  const lit = round(g, { x: x - 30, y: y - 66 }, { x: x + 30, y: y + 66 }, 0.4, 0.9);
  shaded(g, () => g.ellipse(x - 15, y, 29, 67, 0, 0, 7)); ring(-15, 29, 67, lit); ring(-2.4, 28.4, 64, step); ring(-1, 28, 63, lit);
  worn(g, "collar", { x: x - 46, y: y - 68, w: 76, h: 136 }, (c) => { c.ellipse(x - 15, y, 29, 67, 0, 0, 7); c.ellipse(x - 1, y, 28, 63, 0, 0, 7); }, (c) => { c.ellipse(x - 15, y, 28, 66, 0, 3.5, 4.9); }, { long: 1, nicks: 7 });
  ring(3, 20, 49, "#0a0f11"); ring(6, 17, 44, "#151d20");
  for (let i = 0; i < 6; i++) { const a = 0.35 + (i / 6) * Math.PI * 2, px = x - 1 + Math.cos(a) * 24, py = y + Math.sin(a) * 56; g.save(); g.translate(px, py); g.rotate(Math.atan2(Math.sin(a) * 2.2, Math.cos(a))); const pad = (c: G): void => { c.roundRect(-3.8, -6.8, 7.6, 13.6, 1.6); }; shaded(g, () => pad(g)); g.fillStyle = tone(STEEL, clamp(0.5 - 0.16 * Math.cos(a) - 0.24 * Math.sin(a))); g.beginPath(); pad(g); g.fill(); g.restore(); }
}
const along = (o: Spot, a: number, far: number): Spot => ({ x: o.x + Math.cos(a) * far, y: o.y + Math.sin(a) * far });

/** A finger of the grab: from the hub out, down, and in again. `open` 0 to 1. */
function finger(g: G, side: number, open: number, wide: number, long: number): void {
  const out = side * wide * mix(1, 1.25, open), tip = side * wide * mix(0.9, 0.62, open);
  const lit = side > 0 ? 0 : 0.12;
  for (const [w, o, color] of [[10, 1.5, DARK], [10, 0, tone(STEEL, 0.24 + lit)], [6.6, -1, tone(STEEL, 0.42 + lit)], [2.2, -2.4, tone(STEEL, 0.66 + lit)]] as const) { g.lineWidth = w; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(side * 8 + o, 2 + o); g.quadraticCurveTo(out + o, 4 + o, out + o, long * 0.5); g.lineTo(tip + o, long); g.stroke(); }
}

/** The dock and its crane at this moment of its breaking (`AFTER`: broken), and where the end of its arm is. `holds`: the container's picture. */
function broken(g: G, t: number, now: number, left: number, holds: HTMLImageElement | null): { readonly box: Spot; readonly tip: Spot } {
  const base = Math.atan2(JOINT.y - OUT.y, JOINT.x - OUT.x), down = falls(AT.gives, AT.hung, t, 1.9);
  // It falls a little further than it stays, and is thrown back.
  const jerk = t < AT.hung ? down : rings(AT.hung, 520, t, 2), a = base + 0.014 * down + 0.02 * jerk, joint = along(OUT, a, Math.hypot(JOINT.x - OUT.x, JOINT.y - OUT.y)), b = mix(0.06, 0.62, down) + 0.05 * jerk, tip = along(joint, b, OUTER);
  hull(g, left);
  // What hangs from it is left behind as it falls, and swings back and out, twice, less each time.
  const late = AT.hung - 40, swing = -0.28 * (t < late ? falls(AT.gives, late, t, 1.6) : rings(late, 1000, t, 2)) + 0.012 * Math.sin(now * 0.9) * soft(AT.hung, AT.hung + 1200, t), askew = 0.2 * comes(AT.hung, AT.hung + 130, t);
  const turn = holds === null ? swing : swing + askew, h = HELD.w * 0.76, mid = { x: tip.x - Math.sin(turn) * (HELD.grab + h / 2), y: tip.y + Math.cos(turn) * (HELD.grab + h / 2) };
  collar(g);
  // It comes out of the opening: what is further in is not seen.
  g.save(); g.beginPath(); g.ellipse(OUT.x + 6, OUT.y, 17, 44, 0, 0, 7); g.rect(OUT.x + 6, -900, 1200, 1800); g.clip(); link(g, "inner", along(OUT, a, -30), joint, 25, 20); g.restore(); sleeve(g, "band", OUT, joint, 46, 15, 28, PALE); sleeve(g, "ring", OUT, joint, 150, 12, 24);
  link(g, "outer", joint, tip, 18, 12); sleeve(g, "ring2", joint, tip, 44, 11, 20); sleeve(g, "band2", joint, tip, 168, 10, 15.5, PALE);
  // The joint: whole, and then without its cover, and open to the dark inside.
  ball(g, joint, 31);
  const flies = t - AT.gives, lies = { x: joint.x + 1, y: joint.y };
  if (flies < 0) cover(g, lies, 25);
  else {
    g.fillStyle = "#080c0e"; g.beginPath(); g.arc(joint.x, joint.y, 22, 0, 7); g.fill(); g.lineWidth = 1.2; g.strokeStyle = tone(STEEL, 0.7); g.beginPath(); g.arc(joint.x, joint.y, 22, 0.5, 1.9); g.stroke();
    // What should have held it is torn through, and turned with the outer link.
    g.save(); g.translate(joint.x, joint.y); g.rotate(b); g.fillStyle = tone(STEEL, 0.34); g.beginPath(); g.moveTo(20, -8); g.lineTo(3, -6); g.lineTo(8, -1); g.lineTo(-2, 3); g.lineTo(6, 8); g.lineTo(20, 8); g.closePath(); g.fill(); g.restore();
    if (flies < 1500) {
      const q = comes(0, 1500, flies); g.save(); g.globalAlpha = 1 - soft(1000, 1500, flies); g.translate(lies.x + 150 * q, lies.y - 88 * q); g.rotate(-0.5 + 1.2 * q); g.scale(1, Math.max(0.16, Math.abs(Math.cos(q * 5.2)))); cover(g, { x: 0, y: 0 }, 25, q * 3); g.restore();
    }
  }
  // The grab: a hub, and three fingers of plain metal round what it holds.
  g.save(); g.translate(tip.x, tip.y); g.rotate(turn);
  const open = holds === null ? 1 : 0, wide = holds === null ? 26 : 30, long = holds === null ? 46 : HELD.grab + 20;
  if (holds !== null) { finger(g, -1, open, wide, long); finger(g, 1, open, wide, long); painting(g, holds, 0, HELD.grab + h / 2, h, h, 0); }
  else { finger(g, -1, open, wide, long); finger(g, 1, open, wide, long); }
  finger(g, 0.12, open, wide, long * 0.96); g.restore();
  ball(g, tip, 16);
  return { box: mid, tip };
}

/** Makes what it is made of, a little in every picture. */
export const fitted = (): boolean => skinned((g) => { broken(g, 0, 0, 0, null); });
const unit = (at: Place): number => Math.min(at.k, (at.room.bottom - at.room.top) / 312, (at.room.right - at.room.left) / 860);
export const crane = (what: Extract<Happens, { readonly is: "crane" }>): Shows => (at, t, behind) => {
  const { room, k } = at, u = unit(at), floor = room.bottom - 16 * u, gives = what.does === "gives";
  behind.save(); behind.translate(room.left, floor); behind.scale(u, u); behind.globalAlpha = soft(0, 160, t);
  const { box, tip } = broken(behind, gives ? t : AFTER, at.now, -room.left / u, gives ? picture(`box/${3}`) : null);
  behind.restore();
  if (gives) {
    // Nobody has asked her yet: her hand stops half way.
    const x = room.left + box.x * u, y = floor + (box.y - HELD.w * 0.38) * u, arm = nearest(at, room.left + tip.x * u), hang = hangs(at, arm), root = at.roots[arm];
    if (hang === null || root == null) return [];
    return [passes(hang, { arm, x: mix(root.x, x, 0.56), y: mix(root.y, y, 0.6), size: 17 * clamp(u / k, 0.6), shut: 0, on: { x, y, r: 30 * u } }, soft(AT.hung + 30, AT.half, t))];
  }
  const craft = closed("clinic"), to = { x: room.left + 712 * u, y: room.bottom - 176 * u }, him = nears({ x: room.right + 60 * u, y: room.bottom - 60 * u }, to, t, 600), high = 150 * u;
  behind.save(); behind.globalAlpha = soft(0, 120, t);
  painting(behind, craft, him.x, him.y + 3 * u * Math.sin(at.now * 0.55) * soft(700, 1900, t), high * him.size, high, 0, him.dark); behind.restore();
  const arm = nearest(at, to.x), hang = hangs(at, arm), root = at.roots[arm];
  if (hang === null || root == null) return [];
  const shuts: Palm = { ...hang, size: 11, shut: 0.95 }, up: Palm = { ...shuts, x: root.x - 22 * k, y: mix(root.y, hang.y, 0.42) };
  return [t < AT.closes ? passes(hang, shuts, soft(AT.closes - 160, AT.closes, t)) : passes(shuts, up, comes(AT.closes, AT.closes + 380, t))];
};
