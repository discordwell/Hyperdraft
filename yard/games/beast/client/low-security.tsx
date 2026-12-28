// Where the trophies lie (after the first fight, a storeroom of low security; storeroom.tsx): a row of small containment
// cells in the corridor, a lamp in the top of each, the guard's stool beside them with nobody on it.
//
// The owner, 25 December 2026: "The lockers shouldn't have a random key inside of them, it should look more like electronic
// controlled." So each has a lock on the pillar at its left, with a light, a tiny screen (its number, and whether it is
// shut) and a cable into the wall; what shuts it is a grille on a motor in the housing over it, and, round an SCP that is
// left, bars out of the floor. No key, no padlock, no hasp stands here. The picture says all of it; the sign is its only words.

import type { ReactNode } from "react";
import type { Brush, Pen } from "./skin/brush.ts";
import { DEEP_CELLS_SEEN, randomSource } from "./skin/brush.ts";
import { across, bar } from "./skin/cage.ts";
import { Painted } from "./skin/painted.tsx";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const { deep, steel, light } = DEEP_CELLS_SEEN;
const TALL = 1.9;

type Plan = {
  /** The measure everything thin is drawn in: 1 on a desk's full wall. */
  readonly u: number;
  /** A locker's uprights, the pillar at its left with its lock on it, and the housing its grille is rolled up in. */
  readonly post: number;
  readonly pillar: number;
  readonly box: number;
  readonly foot: number;
  readonly sign: Rect;
  readonly inside: readonly Rect[];
  /** Where the stool stands, or null where there is no room for one. */
  readonly stool: Rect | null;
};

function plan(w: number, h: number, n: number): Plan {
  const small = h < 380;
  const u = small ? 0.5 : Math.max(0.6, Math.min(1, h / 800));
  const post = Math.round(small ? 7 : 16 * u);
  const pillar = small ? Math.max(0, Math.min(26, Math.round((w - n * 176) / n - 2 * post))) : Math.round(58 * u);
  const signH = Math.round(small ? 25 : 74 * u);
  const box = Math.round(small ? 9 : 34 * u);
  const foot = Math.round(small ? 7 : 34 * u);
  const room = Math.round(small ? (w > 640 ? 76 : 0) : 178 * u);
  const top = signH + Math.round(small ? 2 : 10 * u) + box;
  const high = h - top - foot;
  const each = Math.min((w - room - n * (pillar + 2 * post)) / n, high / 1.05);
  const wide = n * (each + pillar + 2 * post) + room;
  const left = Math.max(0, (w - wide) / 2);
  const inside = Array.from({ length: n }, (_, i): Rect => ({ x: Math.round(left + i * (each + pillar + 2 * post) + pillar + post), y: top, w: Math.floor(each), h: high }));
  const signW = Math.round(signH * 5.6);
  const middle = left + pillar + (wide - room - pillar) / 2;
  const stoolH = Math.min(high * 0.62, room * TALL);
  return { u, post, pillar, box, foot, sign: { x: Math.round(middle - signW / 2), y: 0, w: signW, h: signH }, inside, stool: room === 0 ? null : { x: left + wide - room, y: h - foot * 0.5 - stoolH, w: room, h: stoolH } };
}

/** The clear inside of each locker, from the wall's top left corner. */
export function lockersInside(w: number, h: number, n: number): readonly Rect[] {
  return plan(w, h, n).inside;
}

/** The narrowest pillar a lock has room on; on a narrower one it is a light in the housing alone. */
const LOCK_LEAST = 14;
/** A lock's own box on the wall, and how far its light reaches past it. */
const lockAt = ({ u, post, pillar, box }: Plan, r: Rect): Rect => {
  if (pillar < LOCK_LEAST) return { x: r.x + r.w - 16, y: r.y - box, w: 14, h: box };
  const w = pillar, h = Math.round(w * 2.2);
  return { x: Math.round(r.x - post - pillar / 2 - w / 2), y: Math.round(r.y + r.h * 0.36 - h / 2), w, h };
};
const reachOf = (w: number): number => Math.round(Math.min(30, Math.max(12, w * 0.6)));

/** How far a grille is wound up, 0 to 1, as its element's transform. */
export const wound = (h: number, up: number): string => `translateY(${-(h + 2) * up}px)`;

/** The lamp of the one he points at, and its lock's light, wake: the lamp catches as a tube does. Nothing wakes once he has chosen. */
const WAKES = `
[data-wakes] { opacity: 0; transition: opacity 180ms ease-out; }
[data-rests] [data-locker]:focus-within [data-wakes] { opacity: 1; animation: beast-tube 170ms steps(1) 1; }
@media (hover: hover) { [data-rests] [data-locker]:hover [data-wakes] { opacity: 1; animation: beast-tube 170ms steps(1) 1; } }
@keyframes beast-tube { 0% { opacity: 0.55; } 22% { opacity: 0.1; } 44% { opacity: 0.8; } 66% { opacity: 0.4; } 100% { opacity: 1; } }`;

/**
 * The wall of lockers under its sign, one for each child, each child inside its own, open, its lock green. `scps`: which of
 * them hold an SCP, and so have bars in their floor. `rests`: he has not chosen yet. What moves of it is moved by
 * storeroom.tsx, which finds each part by its name here: `data-grille`, `data-bars`, `data-bar`, `data-lock`, `data-dark`, `data-alarm`.
 */
export function Lockers(props: { readonly sign: string; readonly w: number; readonly h: number; readonly rests: boolean; readonly scps: readonly boolean[]; readonly children: readonly ReactNode[] }) {
  const { w, h } = props;
  const n = props.children.length;
  const p = plan(w, h, n);
  // Where the one painting has the row of them and the stool, for what looks for a free place beside them (in-picture.tsx).
  const from = (p.inside[0]?.x ?? 0) - p.post - p.pillar, to = p.inside.reduce((x, r) => Math.max(x, r.x + r.w + p.post), 0);
  return (
    <div data-lockers="" {...(props.rests ? { "data-rests": "" } : {})} style={{ position: "relative", width: w, height: h, flex: "none" }}>
      <style>{WAKES}</style>
      <Painted w={w} h={h} of={`lockers ${n} ${props.sign}`} draw={(b, pen) => wall(b, pen, p, h, props.sign)} />
      {[{ x: from, y: 0, w: to - from, h }, ...(p.stool === null ? [] : [p.stool])].map((r, i) => <i key={`drawn ${i}`} aria-hidden="true" data-drawn="" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none" }} />)}
      {p.inside.map((r, i) => (
        <div key={i} data-locker={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
          <span aria-hidden="true" data-wakes="" style={{ ...OVER, background: `radial-gradient(ellipse 62% 78% at 50% 0, ${light}70, ${light}24 55%, transparent), linear-gradient(#eaffff, #eaffff) 50% 0 / 66% ${Math.max(3, 7 * p.u)}px no-repeat` }} />
          {props.children[i]}
          <Lock at={lockAt(p, r)} from={r} u={p.u} n={i + 1} />
          <span aria-hidden="true" data-dark="" style={{ ...OVER, opacity: 0, background: "linear-gradient(#020912d9, #020912a6)" }} />
          <span aria-hidden="true" data-alarm="" style={{ ...OVER, opacity: 0, background: "radial-gradient(ellipse 70% 80% at 50% 0, #ff303088, #ff30301f 60%, transparent)" }} />
          <span aria-hidden="true" data-grille="" style={{ ...OVER, overflow: "hidden" }}>
            <span style={{ ...OVER, transform: wound(r.h, 1) }}>
              <Painted w={r.w} h={r.h} of={`grille ${p.u}`} draw={(b) => grille(b, r.w, r.h, p.u)} />
            </span>
          </span>
          {props.scps[i] === true && <Bars w={r.w} h={r.h} />}
        </div>
      ))}
    </div>
  );
}

const OVER = { position: "absolute", inset: 0, pointerEvents: "none" } as const;

/** What of a lock is lit, over the box painted on its pillar: shut in red and open in green, one of the two at a time. */
function Lock(props: { readonly at: Rect; readonly from: Rect; readonly u: number; readonly n: number }) {
  const { at, from, u, n } = props;
  const reach = reachOf(at.w), w = at.w + 2 * reach, h = at.h + 2 * reach;
  return (
    <span aria-hidden="true" data-lock={n} style={{ position: "absolute", left: at.x - from.x - reach, top: at.y - from.y - reach, width: w, height: h, pointerEvents: "none" }}>
      {([["open", GREEN, 1], ["shut", RED, 0]] as const).map(([so, ink, there]) => (
        <span key={so} data-lit={so} style={{ ...OVER, opacity: there }}>
          <Painted w={w} h={h} of={`lock ${so} ${n} ${u}`} draw={(b) => lit(b, { x: reach, y: reach, w: at.w, h: at.h }, n, so === "shut", ink)} />
        </span>
      ))}
      <span data-wakes="" style={{ ...OVER, background: `radial-gradient(circle at 50% ${reach + at.h * 0.16}px, ${GREEN}8c, transparent ${reach}px)` }} />
    </span>
  );
}

/** Where the bars of a cell stand, of its width: never one before the middle, so what is behind them is seen. */
const STAND = { wide: [0.065, 0.235, 0.405, 0.595, 0.765, 0.935], narrow: [0.08, 0.36, 0.64, 0.92] } as const;

/** The bars in the floor of a locker that holds an SCP: the steel of his cage (skin/cage.ts), each under the floor until it is sent up. */
function Bars(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props;
  const wide = Math.max(7, Math.min(17, w * 0.045)), at = w < 260 ? STAND.narrow : STAND.wide;
  return (
    <svg aria-hidden="true" data-bars="" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ ...OVER, overflow: "hidden", visibility: "hidden" }}>
      {[0.07, 0.85].map((y) => (
        <g key={y} data-rail="" dangerouslySetInnerHTML={{ __html: across([-4, h * y], [w + 4, h * y], wide * 0.8) }} />
      ))}
      {at.map((x) => (
        <g key={x} data-bar={Math.abs(x - 0.5)} dangerouslySetInnerHTML={{ __html: bar(x * w, -6, h + 40, wide) }} />
      ))}
    </svg>
  );
}

// ---- the paint ----------------------------------------------------------------------------------------------------------------

const GREEN = "#6dff94", RED = "#ff4545";

/** A digit as such a screen shows one: seven strokes, those that are lit. */
const STROKES: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>> = (() => {
  const a = [0, 0, 1, 0] as const, b = [1, 0, 1, 1] as const, c = [1, 1, 1, 2] as const, d = [0, 2, 1, 2] as const, e = [0, 1, 0, 2] as const, f = [0, 0, 0, 1] as const, g = [0, 1, 1, 1] as const;
  return { "0": [a, b, c, d, e, f], "1": [b, c], "2": [a, b, g, e, d], "3": [a, b, g, c, d], "4": [f, g, b, c], "5": [a, f, g, c, d], "6": [a, f, g, e, d, c], "7": [a, b, c], "8": [a, b, c, d, e, f, g], "9": [a, b, c, d, f, g] };
})();
function digits(b: Brush, said: string, x: number, y: number, w: number, h: number, thick: number, ink: string): void {
  const each = w / (said.length * 1.45 - 0.45);
  for (const [i, k] of [...said].entries()) for (const [x0, y0, x1, y1] of STROKES[k] ?? []) b.stroke(ink, thick, [x + (i * 1.45 + x0) * each, y + (y0 * h) / 2], [x + (i * 1.45 + x1) * each, y + (y1 * h) / 2]);
}

/** The parts of a lock, in its own box: its light, its screen, and the slot a card goes in. */
const parts = ({ x, y, w, h }: Rect) => ({ lamp: { x: x + w / 2, y: y + h * 0.16, r: w * 0.13 }, screen: { x: x + w * 0.15, y: y + h * 0.3, w: w * 0.7, h: h * 0.36 }, slot: { x: x + w * 0.2, y: y + h * 0.78, w: w * 0.6, h: Math.max(1.5, h * 0.028) } });

/** What of it is lit: the light, the locker's number, and under it a cell with its bars down or with none. */
function lit(b: Brush, r: Rect, n: number, shut: boolean, ink: string): void {
  if (r.h < 20) {
    b.glow(r.x + r.w / 2, r.y + r.h / 2, 13, 13, `${ink}99`);
    return b.oval(r.x + r.w / 2, r.y + r.h / 2, 3, 3, ink);
  }
  const { lamp, screen } = parts(r);
  b.glow(lamp.x, lamp.y, reachOf(r.w), reachOf(r.w), `${ink}8c`);
  b.oval(lamp.x, lamp.y, lamp.r, lamp.r, ink);
  b.oval(lamp.x - lamp.r * 0.25, lamp.y - lamp.r * 0.3, lamp.r * 0.45, lamp.r * 0.38, "#ffffffcc");
  b.glow(screen.x + screen.w / 2, screen.y + screen.h / 2, screen.w * 0.8, screen.h * 0.8, `${ink}40`);
  const thick = Math.max(1.4, r.w * 0.045);
  digits(b, String(n).padStart(2, "0"), screen.x + screen.w * 0.24, screen.y + screen.h * 0.14, screen.w * 0.52, screen.h * 0.36, thick, ink);
  const c = { x: screen.x + screen.w * 0.2, y: screen.y + screen.h * 0.66, w: screen.w * 0.6, h: screen.h * 0.22 }, fine = Math.max(1, thick * 0.7);
  for (const y of [c.y, c.y + c.h]) b.stroke(ink, fine, [c.x, y], [c.x + c.w, y]);
  for (const at of shut ? [0.08, 0.36, 0.64, 0.92] : [0.08, 0.92]) b.stroke(ink, fine, [c.x + c.w * at, c.y], [c.x + c.w * at, c.y + c.h]);
}

/** A lock on its pillar, dark: its box, screwed on, its screen of black glass, the slot, and its cable, which goes into the wall under it. */
function lockBox(b: Brush, r: Rect, u: number): void {
  if (r.h < 20) return;
  const { x, y, w, h } = r, { lamp, screen, slot } = parts(r), e = Math.max(1, w * 0.035);
  // The cable: out of its foot, a turn, and into a gland in the pillar; and the pipe that brings the grille's motor its own.
  const gland = { x: x + w * 0.36, y: y + h * 1.5 }, from = x + w * 0.62;
  const way: [number, number][] = Array.from({ length: 21 }, (_, i) => { const t = i / 20, k = 1 - t; return [k ** 3 * from + 3 * k * k * t * (from + w * 0.2) + 3 * k * t * t * (gland.x + w * 0.26) + t ** 3 * gland.x, k ** 3 * (y + h) + 3 * k * k * t * (y + h * 1.34) + 3 * k * t * t * (y + h * 1.36) + t ** 3 * gland.y]; });
  b.round(gland.x - w * 0.16, gland.y - w * 0.1, w * 0.32, w * 0.3, w * 0.05, "#04101b");
  b.round(gland.x - w * 0.13, gland.y - w * 0.07, w * 0.26, w * 0.24, w * 0.04, b.shade(gland.y - w * 0.07, gland.y + w * 0.17, "#7fa9b9", "#2c5569"));
  for (const [ink, thick, off] of [["#01060c", 0.17, 0], ["#1c2b38", 0.12, -0.01], ["#5f8395", 0.03, -0.035]] as const) b.stroke(ink, w * thick, ...way.map(([px, py]): [number, number] => [px + w * off, py]));
  b.oval(gland.x, gland.y - w * 0.01, w * 0.1, w * 0.06, "#01060c");
  // The box.
  b.round(x - e, y - e, w + 2 * e, h + 2.6 * e, w * 0.13, "#020912");
  b.round(x, y, w, h, w * 0.11, b.shade(y, y + h, "#8fb6c5", "#4a7b90", "#2c566b", "#1c3f52"));
  b.round(x + 1.6 * e, y + 1.6 * e, w - 3.2 * e, h - 3.2 * e, w * 0.08, b.shade(y, y + h, "#1d3f52", "#12293a", "#0c1f2d"));
  for (const [sx, sy] of [[0.13, 0.065], [0.87, 0.065], [0.13, 0.935], [0.87, 0.935]] as const) { b.oval(x + w * sx, y + h * sy, w * 0.045, w * 0.045, "#7fa3b2"); b.stroke("#0a1c2a", Math.max(0.8, w * 0.018), [x + w * (sx - 0.03), y + h * sy - w * 0.02], [x + w * (sx + 0.03), y + h * sy + w * 0.02]); }
  b.oval(lamp.x, lamp.y, lamp.r * 1.6, lamp.r * 1.6, "#040d16");
  b.oval(lamp.x, lamp.y, lamp.r * 1.3, lamp.r * 1.3, b.shade(lamp.y - lamp.r, lamp.y + lamp.r, "#24475a", "#6d99ab"));
  b.oval(lamp.x, lamp.y, lamp.r, lamp.r, "#0b1a22");
  b.round(screen.x - e, screen.y - e, screen.w + 2 * e, screen.h + 2 * e, e * 1.6, "#5f8ea2");
  b.round(screen.x, screen.y, screen.w, screen.h, e, "#020a0f");
  b.shape("#ffffff12", [screen.x, screen.y], [screen.x + screen.w * 0.6, screen.y], [screen.x + screen.w * 0.25, screen.y + screen.h], [screen.x, screen.y + screen.h]);
  b.round(slot.x - e, slot.y - 1.6 * e, slot.w + 2 * e, slot.h + 3.2 * e, e, "#3b6a7f");
  b.rect(slot.x, slot.y, slot.w, slot.h, "#01060c");
  if (u > 0.5) for (let k = 0; k < 4; k++) b.oval(x + w * (0.32 + k * 0.12), y + h * 0.875, w * 0.018, w * 0.018, "#01060c");
}

/** The grille a motor lets down over a locker's front: rods close together on three chains, and a heavy foot in warning paint. What is behind it is seen. */
function grille(b: Brush, w: number, h: number, u: number): void {
  const rows = Math.max(7, 15 * u), foot = 32 * u, thick = Math.max(1.6, 4.6 * u);
  b.rect(0, 0, w, h, "#04101b66");
  for (let y = h - foot - rows * 0.5; y > -rows; y -= rows) {
    b.rect(0, y - thick * 0.5, w, thick * 1.5, "#020c18cc");
    b.rect(0, y - thick * 0.6, w, thick, b.shade(y - thick * 0.6, y + thick * 0.4, "#a9cfdc", "#477c92", "#12303f"));
  }
  for (const at of [0.055, 0.5, 0.945]) {
    const wide = 13 * u, x = w * at - wide / 2;
    b.rect(x - 1.4 * u, 0, wide + 2.8 * u, h - foot, "#020c18cc");
    b.rect(x, 0, wide, h - foot, b.across(x, x + wide, "#1a3b4d", "#7faabb", "#3d6c81", "#12293a"));
    for (let y = h - foot - rows; y > -rows; y -= rows) { b.rect(x, y, wide, 1.6 * u, "#04101b"); b.oval(x + wide / 2, y + rows * 0.5, 2 * u, 2 * u, "#04101b"); }
  }
  b.rect(0, h - foot, w, foot, b.shade(h - foot, h, "#7fb0c2", "#2c5b70", "#0f2a3a"));
  b.rect(0, h - foot, w, 2 * u, "#d6f6ff88");
  b.caution(0, h - 21 * u, w, 13 * u);
  b.rect(0, h - 2 * u, w, 2 * u, "#020c18");
}

/** Wire in diamonds, a mesh `gap` wide, over the box given. */
function wire(b: Brush, box: Rect, gap: number, thick: number, dark: string, lit: string): void {
  for (const [dx, ink] of [[thick * 0.6, dark], [0, lit]] as const)
    for (let at = -box.h; at < box.w; at += gap) {
      b.stroke(ink, thick, [box.x + at + dx, box.y], [box.x + at + box.h + dx, box.y + box.h]);
      b.stroke(ink, thick, [box.x + at + box.h + dx, box.y], [box.x + at + dx, box.y + box.h]);
    }
}

function wall(b: Brush, pen: Pen, p: Plan, h: number, words: string): void {
  const { u } = p;
  const floor = h - p.foot * 0.55;
  const first = p.inside[0], last = p.inside.at(-1);
  if (first === undefined || last === undefined) return;
  const left = first.x - p.post, right = last.x + last.w + p.post;
  // The floor under it: its own dark, and what the lamps inside throw out on it.
  b.within(new Path2D(`M0 ${floor - 30 * u}H9999V${h}H0Z`), () => {
    pen.save();
    pen.translate((left + right) / 2, floor);
    pen.scale((right - left) * 0.56, 26 * u);
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#02060cee"); g.addColorStop(0.8, "#02060ccc"); g.addColorStop(1, "#02060c00");
    pen.fillStyle = g; pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  });
  for (const r of p.inside) if (p.pillar > 0) pillar(b, p, r, floor);
  for (const r of p.inside) locker(b, p, r, floor);
  for (const r of p.inside) lockBox(b, lockAt(p, r), u);
  sign(b, p.sign, first.y - p.box, words);
  if (p.stool !== null) stool(b, p.stool);
  else cap(b, right - 34, first.y - p.box - 1, 0.42);
}

/** The pillar between two lockers: a steel plate set back between their uprights, riveted, warning paint at its foot, and the pipe that goes up it from the lock into the housing. */
function pillar(b: Brush, p: Plan, r: Rect, floor: number): void {
  const { u, post, box } = p;
  const x = r.x - post - p.pillar, y = r.y - box, w = p.pillar, at = lockAt(p, r);
  b.rect(x - 2 * u, y + 5 * u, w + 4 * u, floor - y - 5 * u, "#030b15");
  b.rect(x, y + 7 * u, w, floor - y - 7 * u, b.shade(y, floor, "#2a5469", "#1b3f53", "#143243", "#0a1f2e"));
  b.rect(x, y + 7 * u, w, floor - y - 7 * u, b.across(x, x + w, "#020912b0", "#02091200", "#02091200", "#020912b0"));
  b.rect(x, y + 7 * u, w, 2 * u, "#c6f4ff55");
  const seam = r.y + r.h * 0.76;
  b.rect(x, seam, w, 2.4 * u, "#030b15"); b.rect(x, seam + 2.4 * u, w, 1.4 * u, "#9ad4e644");
  if (w < LOCK_LEAST) return;
  for (const py of [y + 24 * u, seam - 14 * u, seam + 18 * u, floor - 40 * u]) for (const px of [x + 9 * u, x + w - 9 * u]) { b.oval(px, py + 1 * u, 3.4 * u, 3.4 * u, "#030b15"); b.oval(px, py, 2.8 * u, 2.8 * u, "#86b3c3"); }
  b.caution(x, floor - 22 * u, w, 13 * u);
  // The pipe.
  const px = x + w * 0.5, wide = Math.max(3, 9 * u);
  b.rect(px - wide / 2 - u, y + 7 * u, wide + 2 * u, at.y - y, "#030b15");
  b.rect(px - wide / 2, y + 7 * u, wide, at.y - y, b.across(px - wide / 2, px + wide / 2, "#254c60", "#a9d3e0", "#4b8299", "#0f2a3a"));
  for (const sy of [0.3, 0.72]) { const cy = y + (at.y - y) * sy; b.round(px - wide * 1.3, cy, wide * 2.6, 8 * u, 2 * u, "#04101b"); b.round(px - wide * 1.2, cy + u, wide * 2.4, 6 * u, 2 * u, "#5b93a9"); }
}

function locker(b: Brush, p: Plan, r: Rect, floor: number): void {
  const { u, post, box } = p;
  const x = r.x - post, y = r.y - box, w = r.w + 2 * post;
  b.rect(x - 2 * u, y - 2 * u, w + 4 * u, floor - y + 2 * u, "#030b15");
  // Its inside: the back in the lamp's light, wire on it, and the two sides going in.
  const back: Rect = { x: r.x, y: r.y, w: r.w, h: r.h };
  b.rect(back.x, back.y, back.w, back.h, b.shade(back.y, back.y + back.h, "#3d7f97", steel, "#0f2f43", "#081b2b"));
  const path = new Path2D();
  path.rect(back.x, back.y, back.w, back.h);
  b.within(path, () => {
    wire(b, back, 30 * u, 1.6 * u, "#04101d66", "#7fb9ca30");
    b.glow(back.x + back.w / 2, back.y, back.w * 0.62, back.h * 0.62, light + "5c");
    b.glow(back.x + back.w / 2, back.y + back.h, back.w * 0.6, back.h * 0.16, light + "26");
  });
  const deepIn = Math.min(16 * u, r.w * 0.05);
  b.shape(b.across(r.x, r.x + deepIn, "#02080f", "#0d2839"), [r.x, r.y], [r.x + deepIn, r.y + deepIn], [r.x + deepIn, r.y + r.h - deepIn], [r.x, r.y + r.h]);
  b.shape(b.across(r.x + r.w - deepIn, r.x + r.w, "#0d2839", "#02080f"), [r.x + r.w, r.y], [r.x + r.w - deepIn, r.y + deepIn], [r.x + r.w - deepIn, r.y + r.h - deepIn], [r.x + r.w, r.y + r.h]);
  b.shape("#17394b", [r.x, r.y + r.h], [r.x + deepIn, r.y + r.h - deepIn], [r.x + r.w - deepIn, r.y + r.h - deepIn], [r.x + r.w, r.y + r.h]);
  // The lamp under the housing.
  b.rect(r.x + r.w * 0.18, r.y, r.w * 0.64, 5 * u, "#e9ffff");
  b.glow(r.x + r.w / 2, r.y + 3 * u, r.w * 0.5, 34 * u, light + "60");
  // The uprights, the foot, and the housing with the grille rolled up in it, its motor at the right.
  for (const px of [x, r.x + r.w]) {
    b.rect(px, y, post, floor - y, b.across(px, px + post, "#0b1f2e", "#4b8299", steel, "#081622"));
    b.rect(px + post * 0.24, y, 1.5 * u, floor - y, "#c6f4ff44");
  }
  b.rect(x, r.y + r.h, w, floor - r.y - r.h, b.shade(r.y + r.h, floor, "#3a6d83", "#123044", "#050f1a"));
  b.rect(x, r.y + r.h, w, 2 * u, "#bdeeff55");
  b.rect(x, y, w, box, b.shade(y, y + box, "#5b93a9", steel, "#0e2a3b", "#050f1a"));
  b.rect(x, y, w, 2 * u, "#d4f8ff66");
  b.rect(r.x, r.y - 4 * u, r.w, 4 * u, "#02070e");
  for (const px of [x + post, x + w - post]) b.oval(px, y + box * 0.42, 3 * u, 3 * u, "#a9d3e0");
  if (box > 16) {
    const mw = 62 * u, mx = x + w - post - 14 * u - mw, my = y + box * 0.2, mh = box * 0.52;
    b.round(mx - 2 * u, my - 2 * u, mw + 4 * u, mh + 5 * u, 6 * u, "#030b15");
    b.round(mx, my, mw, mh, 5 * u, b.shade(my, my + mh, "#9cc4d2", "#4b8299", "#173a4e"));
    for (let k = 1; k < 7; k++) b.rect(mx + mw * 0.12 + k * 6.4 * u, my + 1.5 * u, 2 * u, mh - 3 * u, "#0a1c2a99");
    b.round(mx - 9 * u, my + mh * 0.2, 9 * u, mh * 0.6, 2 * u, "#2c5569");
  }
  worn(b, { x, y: r.y + r.h, w, h: floor - r.y - r.h }, u, x);
  worn(b, { x, y, w, h: box }, u, x + 7);
}

/** Years of trolleys and boots: short bright scratches and a little rust, the same at every drawing. */
export function worn(b: Brush, r: Rect, u: number, seed: number): void {
  const any = randomSource(Math.round(seed) + 29);
  for (let k = 0; k < r.w / (26 * u); k++) {
    const x = r.x + any() * r.w, y = r.y + r.h * (0.25 + any() * 0.6), long = (5 + any() * 16) * u;
    b.stroke(any() > 0.72 ? "#6b391f88" : "#d6f6ff33", 1.3 * u, [x, y], [Math.min(r.x + r.w, x + long), y + (any() - 0.5) * 4 * u]);
  }
}

/** Where the enamel has gone from the sign's edge: a chip's outline, once round about its own middle. */
const CHIP = "M-9 1C-8-5-4-4-2-7 1-8 3-4 7-4 10-1 7 2 8 4 4 7 1 4-2 6-5 7-7 4-9 1Z";

/** Enamel on steel, hung over the lockers: bottle green inside a cream line, chipped at its edge. */
export function sign(b: Brush, r: Rect, top: number, words: string): void {
  const { x, y, w, h } = r;
  const s = h / 74;
  for (const at of [x + w * 0.12, x + w * 0.88]) b.rect(at - 4 * s, y + h - 4 * s, 8 * s, top - y - h + 6 * s, "#0a1c2a");
  b.round(x, y, w, h - 2 * s, 9 * s, "#04100e");
  b.round(x + 2 * s, y + 2 * s, w - 4 * s, h - 7 * s, 8 * s, b.shade(y, y + h, "#2f8b74", "#176051", "#0e4a40"));
  b.round(x + 8 * s, y + 8 * s, w - 16 * s, h - 19 * s, 4 * s, "#f2ecd2");
  b.round(x + 11 * s, y + 11 * s, w - 22 * s, h - 25 * s, 3 * s, b.shade(y, y + h, "#25806b", "#15594c"));
  b.text(words, x + w / 2, y + h * 0.63, Math.min(41, 520 / words.length) * s, "#fff5d8");
  b.shape("#ffffff1c", [x + w * 0.1, y + 3 * s], [x + w * 0.34, y + 3 * s], [x + w * 0.27, y + h - 6 * s], [x + w * 0.03, y + h - 6 * s]);
  for (const [cx, cy, size] of [[0.024, 0.93, 1], [0.972, 0.07, 0.9], [0.6, 0.97, 0.6]] as const) {
    b.form("#0c2622", CHIP, x + w * cx, y + (h - 6 * s) * cy, size * s, ["#f2ecd2", 1.6]);
    b.form("#7a3f20", CHIP, x + w * cx + s, y + (h - 6 * s) * cy, size * s * 0.62);
  }
  for (const at of [0.045, 0.955]) { b.oval(x + w * at, y + h * 0.46, 5 * s, 5 * s, "#08231e"); b.oval(x + w * at - s, y + h * 0.46 - s, 3.4 * s, 3.4 * s, "#cfe6dd"); }
}

/** The guard's stool with his cap on it, and nobody. */
function stool(b: Brush, r: Rect): void {
  const s = r.w / 178;
  const x = r.x + r.w * 0.53, foot = r.y + r.h - 6 * s, seat = foot - 210 * s;
  b.oval(x, foot, 80 * s, 13 * s, "#02060ccc");
  b.glow(x, seat + 20 * s, 84 * s, 150 * s, light + "2c");
  for (const [side, near] of [[-1, false], [1, false], [-0.45, true], [0.45, true]] as const) {
    const wide = (near ? 11 : 8) * s;
    const top: [number, number] = [x + side * 34 * s, seat + 8 * s], end: [number, number] = [x + side * 70 * s, foot - (near ? 0 : 10) * s];
    b.stroke(near ? "#24485a" : "#163344", wide + 2 * s, top, end);
    b.stroke(near ? "#5d94aa" : "#2b5a70", wide, top, end);
    b.stroke("#cdf4ff77", 2 * s, [top[0] - 2 * s, top[1]], [end[0] - 2 * s, end[1]]);
  }
  for (const [ink, wide] of [["#2c5163", 8.5], ["#7fb0c2", 6]] as const) {
    const ring: [number, number][] = Array.from({ length: 33 }, (_, i) => [x + Math.cos((i / 32) * Math.PI * 2) * 56 * s, foot - 78 * s + Math.sin((i / 32) * Math.PI * 2) * 11 * s]);
    b.stroke(ink, wide * s, ...ring);
  }
  // The seat, worn hollow.
  b.oval(x, seat + 10 * s, 63.5 * s, 18 * s, "#32150f");
  b.oval(x, seat + 8 * s, 63 * s, 17 * s, b.shade(seat - 9 * s, seat + 25 * s, "#8a4a35", "#4a2118"));
  b.oval(x, seat, 63 * s, 16 * s, b.shade(seat - 16 * s, seat + 16 * s, "#d07f55", "#9a5039"));
  b.oval(x, seat + 1 * s, 44 * s, 9 * s, "#7c3c2c88");
  b.oval(x + 4 * s, seat, 54 * s, 10 * s, "#1a0c0a99");
  cap(b, x, seat, s);
}

/** A guard's cap, laid down on `y`: its crown, its band, its badge and its peak. */
function cap(b: Brush, x: number, y: number, s: number): void {
  const edge = ["#1c2f52", 2.4] as const;
  b.form("#3a5788", "M-43-8C-48-20-54-28-50-36-44-50-20-58 4-60 26-61 48-52 54-40 56-31 46-20 43-8Z", x, y, s, edge);
  b.form("#5d82b8", "M-48-36C-42-49-20-56 4-58 26-59 46-51 52-40 40-46 24-49 4-48-18-47-36-43-48-36Z", x, y, s);
  b.form("#131f3c", "M-43-24C-18-31 20-31 44-24L42-6C20-12-18-12-41-6Z", x, y, s);
  b.form("#22365c", "M-42-9C-20-13 6-12 20-7 6-2-12 6-34 9-52 11-70 9-74 4-70-2-56-6-42-9Z", x, y, s, edge);
  b.form("#7f9fcc", "M-70 3C-56-3-30-9-6-9-26-5-48 3-70 3Z", x, y, s);
  b.form("#ffd77c", "M0-41C5-37 9-37 12-37 12-26 8-19 0-15-8-19-12-26-12-37-9-37-5-37 0-41Z", x - 4 * s, y - 4 * s, s, ["#b07f2c", 1.8]);
}
