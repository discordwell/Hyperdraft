// SCP-261 in a corner of the Deep Cells' corridor (the shop): a big black vending machine with no maker's mark, a small
// keypad and a coin slot at its right (the SCP Wiki's own page), its hatches open and lit so that he sees what he pays
// for. The chute beside them, DISPOSAL, is the Site's and bolted on: it takes a card out of his deck. The sign is its only word.

import type { ReactNode } from "react";
import { Alive, dims, type Patch } from "./alive.tsx";
import { chance } from "./skin/lives.ts";
import type { Brush, Pen } from "./skin/brush.ts";
import { DEEP_CELLS, randomSource } from "./skin/brush.ts";
import { Painted } from "./skin/painted.tsx";
import type { Does } from "./vending.tsx";
import { CoinBack, Working } from "./vending.tsx";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Exact wording (the coordinator, 2026-12-23, ADDENDUM-282). */
const SIGN = "DISPOSAL";
const { deep, light, signal } = DEEP_CELLS;

/** A hatch's lamp: lit over what he can buy, low over what he cannot pay for, out where the tray is sold. */
export type Lamp = "lit" | "low" | "out";

/** What its front holds, from the machine's top left corner. */
type Front = {
  /** All the hatches together, and each tray's own; the chute's plate stands in the place after the last. */
  readonly window: Rect;
  readonly hatches: readonly Rect[];
  /** Where the button that takes a card out goes: the chute's flap, under its sign. */
  readonly chute: Rect;
  /** The dark plate under the coin slot, and the slot's own slit. */
  readonly slot: Rect;
  readonly slit: Rect;
  /** The cup under it, where a coin it will not have comes back. */
  readonly back: Rect;
};
export type Plan = Front & {
  /** The measure everything thin is drawn in: 1 on a desk's full height. */
  readonly u: number;
  readonly body: Rect;
  readonly plate: Rect;
  readonly pad: Rect;
  readonly foot: number;
  /** The mouth what he buys drops into, and the slits; null on a phone. */
  readonly mouth: Rect | null;
  readonly vents: Rect | null;
};

const ACROSS = 3;

function plan(w: number, h: number, n: number): Plan {
  // On a phone every pixel of height is the trays': the mouth at the foot is left out, and the slits.
  const small = h < 380;
  const u = small ? 0.5 : Math.max(0.6, Math.min(1, h / 800));
  const foot = Math.round(small ? 3 : 20 * u);
  const body: Rect = { x: Math.round(small ? 3 : 14 * u), y: 0, w: Math.round(w - (small ? 6 : 28 * u)), h: h - foot };
  const rows = Math.max(1, Math.ceil((n + 1) / ACROSS));
  const x = body.x + Math.round(small ? 8 : 26 * u), y = Math.round(small ? 5 : 24 * u);
  const window: Rect = { x, y, w: Math.round(w * (small ? 0.84 : 0.81)), h: Math.round(small ? h - 12 : h * 0.8) };
  // Between the rows, and under the last, a price tag hangs half over its hatch's rim.
  const gap = Math.round(small ? 7 : 20 * u), tag = small ? 4 : Math.max(18, Math.round(24 * u));
  const cw = (window.w - (ACROSS - 1) * gap) / ACROSS, ch = (window.h - (rows - 1) * tag) / rows;
  const cell = (i: number): Rect => ({ x: Math.round(x + (i % ACROSS) * (cw + gap)), y: Math.round(y + Math.floor(i / ACROSS) * (ch + tag)), w: Math.floor(cw), h: Math.floor(ch) });
  const plate = cell(rows * ACROSS - 1);
  const signH = Math.round(Math.min(plate.h * 0.27, small ? 24 : 58 * u)), rim = Math.round(small ? 5 : 16 * u);
  const right = window.x + window.w + Math.round(small ? 6 : 20 * u);
  const side = body.x + body.w - Math.round(small ? 7 : 22 * u) - right;
  const mouthY = window.y + window.h + tag + Math.round(6 * u);
  const slotY = Math.round(y + window.h * 0.62);
  const ventsY = Math.round(slotY + 46 * u + window.h * 0.12);
  return {
    slit: { x: right + side / 2 - 17 * u, y: slotY - 22 * u, w: 34 * u, h: 6 * u },
    u, body, foot, window, plate, hatches: Array.from({ length: n }, (_, i) => cell(i)),
    chute: { x: plate.x + rim, y: plate.y + signH + rim, w: plate.w - 2 * rim, h: plate.h - signH - 2 * rim },
    slot: { x: right, y: slotY, w: side, h: Math.round(small ? 24 : 46 * u) },
    back: { x: Math.round(right + side * 0.2), y: slotY + Math.round(small ? 24 : 46 * u) + Math.round(12 * u), w: Math.round(side * 0.6), h: Math.round(34 * u) },
    pad: { x: right, y: Math.round(y + window.h * (small ? 0.04 : 0.08)), w: side, h: Math.round(window.h * 0.38) },
    vents: small ? null : { x: Math.round(right + side * 0.12), y: ventsY, w: Math.round(side * 0.76), h: Math.round(body.h - 24 * u - ventsY) },
    mouth: small ? null : { x: Math.round(x + cw * 0.5), y: mouthY, w: Math.round(window.w - cw), h: Math.round(body.h - 20 * u - mouthY) },
  };
}

/** Where things go on a machine `w` by `h` that holds `n` trays. */
export function machineInside(w: number, h: number, n = 5): Front {
  const { window, hatches, chute, slot, slit, back } = plan(w, h, n);
  return { window, hatches, chute, slot, slit, back };
}

/**
 * The machine: `children` over its hatches, `slot` on the plate under the coin slot, `chute` over the chute's flap. `n`:
 * how many trays; `lamps`: each hatch's light; `shut`: the chute has had its card, and its flap is down. `does`: what it
 * is doing now, in its own coins and coils (vending.tsx).
 */
export function Machine(props: { readonly w: number; readonly h: number; readonly n?: number; readonly lamps?: readonly Lamp[]; readonly children: ReactNode; readonly slot: ReactNode; readonly chute: ReactNode; readonly shut?: boolean; readonly does?: Does | null }) {
  const { w, h, shut = false } = props;
  const n = props.n ?? props.lamps?.length ?? 5;
  const p = plan(w, h, n);
  const lamps = Array.from({ length: n }, (_, i): Lamp => props.lamps?.[i] ?? "lit");
  const at = (r: Rect) => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }) as const;
  return (
    <div data-machine="" style={{ position: "relative", width: w, height: h, flex: "none" }}>
      <Painted w={w} h={h} of={`machine ${lamps.join(" ")} ${shut}`} draw={(b, pen) => front(b, pen, p, lamps, shut, w, h)} />
      {p.mouth !== null && (
        <div aria-hidden="true" data-flap="" style={{ ...at(p.mouth), transformOrigin: "50% 0" }}>
          <Flap w={p.mouth.w} h={p.mouth.h} u={p.u} />
        </div>
      )}
      <Alive patches={aliveIn(p)} />
      <div data-window="" style={at(p.window)}>{props.children}</div>
      <div data-slot="" style={at(p.slot)}>{props.slot}</div>
      <div data-chute="" style={at(p.chute)}>{props.chute}</div>
      <CoinBack p={p} />
      {props.does != null && <Working p={p} does={props.does} />}
    </div>
  );
}

/**
 * What lives in the machine while nobody buys: the four strokes in its window, which go out in no order one can learn, and
 * something warm that goes up and down behind its slits. A hatch's lamp says whether he can buy there, so those stand.
 */
function aliveIn(p: Plan): readonly Patch[] {
  const { u } = p, { left, wide, key } = padOf(p);
  const patches: Patch[] = Array.from({ length: 4 }, (_, i): Patch => ({
    key: `stroke ${i}`,
    style: { left: left + wide * (0.14 + i * 0.19), top: p.pad.y + key * 0.46 - 2 * u, width: wide * 0.14, height: 7 * u, background: "#7f3108" },
    at: (t) => {
      const round = Math.floor(t / 5), at = t - round * 5 - i * 0.16, off = 0.4 + 1.6 * chance(round, 3);
      return { seen: chance(round, 4) < 0.7 && at > 0 && at < off ? 1 : 0 };
    },
  }));
  patches.push(dims("window", { left, top: p.pad.y, width: wide, height: key, borderRadius: 3 * u, background: "#1b0b05a0" }, 72, true, 0.7));
  if (p.vents !== null) {
    const r = p.vents, high = r.h * 0.5, step = 13 * u, slits = `repeating-linear-gradient(#000 0 ${6 * u}px, transparent ${6 * u}px ${step}px)`;
    // The slits stand still and what is behind them goes by, so the light is laid in a box of its own.
    patches.push({
      key: "slits",
      style: { left: r.x, top: r.y, width: r.w, height: Math.floor((r.h - 6 * u) / step) * step + 6 * u, WebkitMaskImage: slits, maskImage: slits },
      at: () => ({ seen: 1 }),
      holds: (
        <Alive
          patches={[{
            key: "warm",
            style: { left: -r.w * 0.2, top: 0, width: r.w * 1.4, height: high, background: "radial-gradient(closest-side, #ff9a4ac0, #ff7a2a50 45%, transparent)" },
            at: (t) => ({ seen: 0.25 + 0.55 * Math.max(0, Math.sin(t * 0.43)), y: (r.h - high) * (0.5 + 0.62 * Math.sin(t * 0.29 + Math.sin(t * 0.17))) }),
          }]}
        />
      ),
    });
  }
  return patches;
}

function Flap(props: { readonly w: number; readonly h: number; readonly u: number }) {
  const { w, h, u } = props;
  return <Painted w={w} h={h} of={`flap ${u}`} draw={(b) => flap(b, w, h, u)} />;
}

// ---- the paint ----------------------------------------------------------------------------------------------------------------

const BLACK = ["#2a3240", "#141a24", "#0b0f17", "#06090f"] as const;
const WARM = "#ffce86";

function front(b: Brush, pen: Pen, p: Plan, lamps: readonly Lamp[], shut: boolean, w: number, h: number): void {
  const { u, body } = p;
  // It stands on the floor, on four feet.
  if (p.mouth !== null) {
    pen.save();
    pen.translate(w / 2, h - 9 * u);
    pen.scale(w * 0.5, 9 * u);
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#01040af2"); g.addColorStop(0.9, "#01040ad8"); g.addColorStop(1, "#01040a00");
    pen.fillStyle = g;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
    for (const at of [0.04, 0.32, 0.64, 0.92]) b.rect(body.x + body.w * at, body.h - 3 * u, 46 * u, p.foot * 0.8, b.shade(body.h, body.h + p.foot, "#02040a", "#2b3543"));
  }
  // Its case: black paint, a bevel that takes the corridor's light, the sheen down it.
  b.round(body.x - 3 * u, 0, body.w + 6 * u, body.h + 2 * u, 16 * u, "#010308");
  b.round(body.x, 2 * u, body.w, body.h - 2 * u, 14 * u, b.shade(0, body.h, "#59697c", BLACK[0], BLACK[1], "#232c39"));
  b.round(body.x + 6 * u, 9 * u, body.w - 12 * u, body.h - 17 * u, 10 * u, b.shade(0, body.h, ...BLACK));
  b.rect(body.x + 6 * u, 20 * u, 2 * u, body.h - 40 * u, light + "66");
  b.rect(body.x + body.w - 8 * u, 20 * u, 2 * u, body.h - 40 * u, light + "3c");
  worn(b, body, u);
  for (const [i, r] of p.hatches.entries()) hatch(b, r, u, lamps[i] ?? "lit");
  chute(b, p, shut);
  keypad(b, p);
  if (p.vents !== null) vents(b, p.vents, u);
  if (p.mouth !== null) mouth(b, p.mouth, u);
}

/** Its age: scratches down to the bare metal along the edges and round the foot, and rust where it has stood wet. */
function worn(b: Brush, r: Rect, u: number): void {
  const any = randomSource(261);
  for (let k = 0; k < 90; k++) {
    const low = any() > 0.35;
    const x = low ? r.x + 12 * u + any() * (r.w - 60 * u) : any() > 0.5 ? r.x + 9 * u + any() * 6 * u : r.x + r.w - 30 * u + any() * 8 * u;
    const y = low ? r.h - (10 + any() * any() * 90) * u : 24 * u + any() * (r.h - 60 * u);
    const long = (6 + any() * 26) * u;
    b.stroke(any() > 0.7 ? "#8a4a2866" : "#a9bdd21f", (0.8 + any()) * u, [x, y], low ? [x + long, y + (any() - 0.6) * 9 * u] : [x + any() * 5 * u, y + long]);
  }
}

type Lit = { readonly back: readonly string[]; readonly side: string; readonly shelf: readonly string[]; readonly tube: string; readonly glow: string | null };
/** What each lamp makes of a hatch's back, its sides, its shelf and the tube itself. */
const LIT: Readonly<Record<Lamp, Lit>> = {
  lit: { back: ["#e2ae6a", "#a9713d", "#5e3a24", "#38221a"], side: "#7d5230", shelf: ["#b98047", "#e6b170"], tube: "#fffbe8", glow: WARM + "4c" },
  low: { back: ["#6d4a2c", "#4a3020", "#2a1b15", "#1b120f"], side: "#3a281b", shelf: ["#4a3421", "#6a4b2d"], tube: "#c98f4d", glow: WARM + "14" },
  out: { back: ["#131922", "#0e131b", "#0a0e14", "#080b10"], side: "#161d27", shelf: ["#18202b", "#273140"], tube: "#2c3543", glow: null },
};

function hatch(b: Brush, r: Rect, u: number, lamp: Lamp): void {
  const rim = 7 * u, d = 13 * u, dark = "#0a0706";
  const { back, side, shelf, tube, glow } = LIT[lamp];
  b.round(r.x - rim, r.y - rim, r.w + 2 * rim, r.h + 2 * rim, 13 * u, "#010308");
  b.round(r.x - rim + 1.5 * u, r.y - rim + 1.5 * u, r.w + 2 * rim - 3 * u, r.h + 2 * rim - 3 * u, 12 * u, b.shade(r.y - rim, r.y + r.h + rim, "#0c1119", "#1a222e", "#566578"));
  const hole = new Path2D();
  hole.roundRect(r.x, r.y, r.w, r.h, 8 * u);
  b.within(hole, () => {
    b.rect(r.x, r.y, r.w, r.h, b.shade(r.y, r.y + r.h, ...back));
    b.shape(b.across(r.x, r.x + d, dark, side), [r.x, r.y], [r.x + d, r.y + d], [r.x + d, r.y + r.h - d], [r.x, r.y + r.h]);
    b.shape(b.across(r.x + r.w - d, r.x + r.w, side, dark), [r.x + r.w, r.y], [r.x + r.w - d, r.y + d], [r.x + r.w - d, r.y + r.h - d], [r.x + r.w, r.y + r.h]);
    b.shape(b.shade(r.y + r.h - d, r.y + r.h, ...shelf), [r.x, r.y + r.h], [r.x + d, r.y + r.h - d], [r.x + r.w - d, r.y + r.h - d], [r.x + r.w, r.y + r.h]);
    b.rect(r.x + r.w * 0.08, r.y, r.w * 0.84, 5 * u, tube);
    if (glow !== null) b.glow(r.x + r.w / 2, r.y, r.w * 0.62, r.h * 0.6, glow);
    for (const x of COILS) coil(b, r, r.x + r.w * x, u, lamp);
  });
  if (lamp === "lit") b.glow(r.x + r.w / 2, r.y + r.h + 4 * u, r.w * 0.5, 14 * u, WARM + "44");
}

/** Where the coils stand that push a tray's things out, in shares of the hatch's width, and how wide a coil is, in the same. */
export const COILS = [0.264, 0.736] as const;
export const COIL_R = 0.17;

/** A coil of wire going back into its hatch, seen from before it. */
function coil(b: Brush, r: Rect, x: number, u: number, lamp: Lamp): void {
  const inks = lamp === "out" ? ["#0b1017", "#1a222d", "#36424f"] : ["#2a1a12", "#6b5236", "#d9c49a"];
  for (let k = 6; k >= 0; k--) {
    const far = 0.9 ** k, wide = r.w * COIL_R * far, y = r.y + r.h - 9 * u - wide - (1 - far) * r.h * 0.28;
    const ring = Array.from({ length: 33 }, (_, i) => [x + Math.cos((i / 32) * 2 * Math.PI) * wide, y + Math.sin((i / 32) * 2 * Math.PI) * wide] as const);
    b.stroke("#05070b99", 6.5 * u * far, ...ring);
    b.stroke(k > 3 ? inks[0]! : k > 0 ? inks[1]! : inks[2]!, 3.6 * u * far, ...ring);
  }
}

/** The Site's own: a plate of steel bolted over the last hatch, warning paint round the flap, a red sign. */
function chute(b: Brush, p: Plan, shut: boolean): void {
  const { u, plate: r, chute: c } = p;
  b.rect(r.x - 6 * u, r.y - 6 * u, r.w + 14 * u, r.h + 16 * u, "#01030899");
  b.round(r.x - 4 * u, r.y - 4 * u, r.w + 8 * u, r.h + 8 * u, 5 * u, "#040d16");
  b.round(r.x - 2 * u, r.y - 2 * u, r.w + 4 * u, r.h + 4 * u, 4 * u, b.shade(r.y, r.y + r.h, "#7ba4b4", "#3f6d81", "#244a5d"));
  const head = c.y - r.y, tape = 9 * u;
  const signH = head - tape - 8 * u, signW = Math.min(r.w * 0.76, signH * 6.2), left = r.x + (r.w - signW) / 2, top = r.y + 4 * u;
  b.round(left, top, signW, signH, 5 * u, "#04100e");
  b.round(left + 2 * u, top + 2 * u, signW - 4 * u, signH - 4 * u, 4 * u, b.shade(top, top + signH, "#c2542f", "#8d3420"));
  const size = Math.min(signH * 0.78, signW * 0.158);
  b.text(SIGN, r.x + r.w / 2, top + signH / 2 + size * 0.36, size, "#fff5d8");
  b.rect(c.x - tape, c.y - tape, c.w + 2 * tape, c.h + 2 * tape, deep);
  b.caution(c.x - tape, c.y - tape, c.w + 2 * tape, tape);
  b.caution(c.x - tape, c.y + c.h, c.w + 2 * tape, tape);
  b.rect(c.x, c.y, c.w, c.h, b.shade(c.y, c.y + c.h, "#010307", "#07131d", "#0f2a3b"));
  b.glow(c.x + c.w / 2, c.y + c.h, c.w * 0.5, c.h * 0.5, signal + "30");
  // The flap, held up open towards him, or down over the hole.
  const lip = c.h * 0.2;
  if (shut) chuteFlap(b, c, u);
  else {
    b.shape(b.shade(c.y, c.y + lip, "#24485a", "#82adbd"), [c.x, c.y], [c.x + c.w, c.y], [c.x + c.w + 7 * u, c.y + lip], [c.x - 7 * u, c.y + lip]);
    b.rect(c.x - 7 * u, c.y + lip, c.w + 14 * u, 3 * u, "#c9e2ea");
    b.rect(c.x, c.y + lip + 3 * u, c.w, 14 * u, b.shade(c.y + lip, c.y + lip + 17 * u, "#010307", "#01030700"));
  }
  for (const px of [0.04, 0.96]) {
    const x = r.x + r.w * px, y = top + signH / 2;
    b.oval(x, y + 1.5 * u, 7 * u, 7 * u, "#04101b");
    b.oval(x, y, 5.6 * u, 5.6 * u, "#c3dce4");
    b.stroke("#1c3a49", 2 * u, [x - 3 * u, y - 2 * u], [x + 3 * u, y + 2 * u]);
  }
}

/** The chute's flap over all of its hole, hinged at its top. */
export function chuteFlap(b: Brush, c: Rect, u: number): void {
  b.rect(c.x, c.y, c.w, c.h, "#03101a");
  b.rect(c.x + 2 * u, c.y + 2 * u, c.w - 4 * u, c.h - 4 * u, b.shade(c.y, c.y + c.h, "#3f6d81", "#2b5164", "#1f4051"));
  b.rect(c.x + 2 * u, c.y + 2 * u, c.w - 4 * u, 2 * u, "#a9cbd7");
  b.round(c.x + c.w * 0.3, c.y + c.h - 17 * u, c.w * 0.4, 8 * u, 4 * u, "#0a1c28");
  b.rect(c.x + c.w * 0.31, c.y + c.h - 9 * u, c.w * 0.38, 1.6 * u, "#9cc0cd");
  for (const x of [0.12, 0.88]) b.round(c.x + c.w * x - 13 * u, c.y - 2 * u, 26 * u, 9 * u, 4 * u, "#6f98a8");
}

/** Its window and four rows of keys, as high as the pad: five and a quarter keys and their gaps. */
function padOf({ pad }: Plan) {
  const step = Math.min(pad.h / 5.35, (pad.w * 0.84) / 3), key = step * 0.82, wide = step * 3 - (step - key), x = pad.x + pad.w / 2;
  return { step, key, wide, x, left: x - wide / 2, high: key * 1.1 + step * 4.1 };
}

function keypad(b: Brush, p: Plan): void {
  const { u, pad, slot, slit } = p, { step, key, wide, x, left, high } = padOf(p);
  b.round(left - 8 * u, pad.y - 8 * u, wide + 16 * u, high + 16 * u, 8 * u, "#010308");
  b.round(left - 6 * u, pad.y - 6 * u, wide + 12 * u, high + 12 * u, 7 * u, b.shade(pad.y, pad.y + pad.h, "#323d4c", "#161d28"));
  b.round(left, pad.y, wide, key, 3 * u, "#1b0b05");
  b.rect(left + 3 * u, pad.y + 3 * u, wide - 6 * u, key - 6 * u, b.shade(pad.y, pad.y + key, "#5a2409", "#a2470f"));
  for (let k = 0; k < 4; k++) b.rect(left + wide * (0.16 + k * 0.19), pad.y + key * 0.46, wide * 0.1, 3 * u, "#ffb45c");
  b.glow(x, pad.y + key / 2, wide * 0.7, key * 1.2, signal + "40");
  for (let k = 0; k < 12; k++) {
    const kx = left + (k % 3) * step, ky = pad.y + key * 1.28 + Math.floor(k / 3) * step;
    b.round(kx, ky + 2 * u, key, key, 4 * u, "#03060b");
    b.round(kx, ky, key, key - 1 * u, 4 * u, b.shade(ky, ky + key, "#d6d2c0", "#8d897b"));
    // Two of them are pressed so often that nothing is left on them.
    b.oval(kx + key / 2, ky + key / 2, key * 0.13, key * 0.13, k === 4 || k === 7 ? "#6b675a55" : "#2c2b28");
  }
  // The brass he pays at: the slot, and the dark plate his prize money is read on.
  const top = slot.y - 40 * u;
  b.round(slot.x - 2 * u, top, slot.w + 4 * u, slot.h + 46 * u, 7 * u, "#010308");
  b.round(slot.x, top + 2 * u, slot.w, slot.h + 42 * u, 6 * u, b.shade(top, slot.y + slot.h, "#e3cf9a", "#a8854a", "#5f4522"));
  b.round(x - 24 * u, top + 10 * u, 48 * u, 22 * u, 5 * u, "#3a2812");
  b.round(slit.x, slit.y, slit.w, slit.h, 3 * u, "#050302");
  const { back } = p;
  b.round(back.x - 3 * u, back.y - 3 * u, back.w + 6 * u, back.h + 6 * u, 9 * u, b.shade(back.y, back.y + back.h, "#6d7a8b", "#39434f"));
  b.round(back.x, back.y, back.w, back.h, 7 * u, b.shade(back.y, back.y + back.h, "#010204", "#141b25"));
  b.round(slot.x + 5 * u, slot.y, slot.w - 10 * u, slot.h - 2 * u, 4 * u, "#0d0a08");
}

/** The slits its warm air comes out of. */
function vents(b: Brush, r: Rect, u: number): void {
  for (let y = r.y; y + 6 * u <= r.y + r.h; y += 13 * u) {
    b.round(r.x, y, r.w, 6 * u, 3 * u, "#010308");
    b.rect(r.x + 3 * u, y + 6 * u, r.w - 6 * u, 1.4 * u, "#5d6d8166");
  }
}

/** The mouth at its foot, where what he buys drops: its frame and the light in it, behind the flap. */
function mouth(b: Brush, r: Rect, u: number): void {
  b.round(r.x - 6 * u, r.y - 6 * u, r.w + 12 * u, r.h + 12 * u, 9 * u, "#010308");
  b.round(r.x - 4 * u, r.y - 4 * u, r.w + 8 * u, r.h + 8 * u, 8 * u, b.shade(r.y, r.y + r.h, "#1b2430", "#6a7a8e"));
  b.round(r.x, r.y, r.w, r.h, 6 * u, b.shade(r.y, r.y + r.h, "#140c08", "#5e3a24", "#c18a50"));
  b.glow(r.x + r.w / 2, r.y + r.h, r.w * 0.5, 14 * u, WARM + "66");
}

function flap(b: Brush, w: number, h: number, u: number): void {
  const high = h * 0.86;
  b.round(1.5 * u, 1.5 * u, w - 3 * u, high, 5 * u, "#010308");
  b.round(3 * u, 3 * u, w - 6 * u, high - 3 * u, 4 * u, b.shade(0, high, "#4a586a", "#222c39", "#131a24"));
  b.rect(10 * u, 6 * u, w - 20 * u, 1.6 * u, light + "55");
  b.round(w / 2 - 60 * u, high * 0.6, 120 * u, 7 * u, 3 * u, "#070a10");
  b.rect(w / 2 - 56 * u, high * 0.6 + 7 * u, 112 * u, 1.4 * u, "#8597ab88");
}
