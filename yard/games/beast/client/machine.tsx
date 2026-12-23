// SCP-261 in a corner of the Deep Cells' corridor (the shop): a big black vending machine with no maker's mark, a small
// keypad and a coin slot at its right (the SCP Wiki's own page), its hatches open and lit so that he sees what he pays
// for. The chute beside them, DISPOSAL, is the Site's and bolted on: it takes a card out of his deck. The sign is its only word.

import type { ReactNode } from "react";
import type { Brush, Pen } from "./skin/brush.tsx";
import { DEEP_CELLS, Painted } from "./skin/brush.tsx";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Exact wording (the coordinator, 2026-12-23, ADDENDUM-282). */
const SIGN = "DISPOSAL";
const { light, signal } = DEEP_CELLS;

/** What its front holds, from the machine's top left corner. */
type Front = {
  /** All the hatches together, and each tray's own; the chute's plate stands in the place after the last. */
  readonly window: Rect;
  readonly hatches: readonly Rect[];
  /** Where the button that takes a card out goes: the chute's flap, under its sign. */
  readonly chute: Rect;
  /** The bright plate beside the coin slot. */
  readonly slot: Rect;
};
type Plan = Front & { readonly u: number; readonly body: Rect; readonly plate: Rect; readonly pad: Rect; readonly drop: Rect; readonly foot: number };

const ACROSS = 3;

function plan(w: number, h: number, n: number): Plan {
  const small = h < 380;
  const u = small ? 0.5 : Math.max(0.6, Math.min(1, h / 800));
  const foot = Math.round(small ? 6 : 26 * u);
  const body: Rect = { x: Math.round(small ? 3 : 14 * u), y: 0, w: Math.round(w - (small ? 6 : 28 * u)), h: h - foot };
  const rows = Math.max(1, Math.ceil((n + 1) / ACROSS));
  const x = body.x + Math.round(small ? 8 : 26 * u), y = Math.round(small ? 9 : 34 * u);
  const window: Rect = { x, y, w: Math.round(w * 0.81), h: Math.round(h * (small ? 0.76 : 0.74)) };
  const gap = Math.round(small ? 7 : 20 * u);
  const cw = (window.w - (ACROSS - 1) * gap) / ACROSS, ch = (window.h - (rows - 1) * gap) / rows;
  const cell = (i: number): Rect => ({ x: Math.round(x + (i % ACROSS) * (cw + gap)), y: Math.round(y + Math.floor(i / ACROSS) * (ch + gap)), w: Math.floor(cw), h: Math.floor(ch) });
  const plate = cell(rows * ACROSS - 1);
  const signH = Math.round(Math.min(plate.h * 0.26, small ? 24 : 58 * u)), rim = Math.round(small ? 5 : 16 * u);
  const right = window.x + window.w + Math.round(small ? 7 : 20 * u);
  const side = body.x + body.w - Math.round(small ? 7 : 22 * u) - right;
  const slotH = Math.round(small ? 24 : 46 * u);
  const slotY = Math.round(y + window.h * 0.62);
  const under = window.y + window.h;
  return {
    u, body, foot, window, plate, hatches: Array.from({ length: n }, (_, i) => cell(i)),
    chute: { x: plate.x + rim, y: plate.y + signH + rim, w: plate.w - 2 * rim, h: plate.h - signH - 2 * rim },
    slot: { x: right, y: slotY, w: side, h: slotH },
    pad: { x: right, y: Math.round(y + window.h * 0.1), w: side, h: Math.round(window.h * 0.44) },
    drop: { x: Math.round(x + cw * 0.5), y: Math.round(under + (body.h - under) * 0.24), w: Math.round(window.w - cw), h: Math.round((body.h - under) * 0.54) },
  };
}

/** Where things go on a machine `w` by `h` that holds `n` trays. */
export function machineInside(w: number, h: number, n = 5): Front {
  const { window, hatches, chute, slot } = plan(w, h, n);
  return { window, hatches, chute, slot };
}

/** The machine: `children` over its hatches, `slot` on the plate by the coin slot, `chute` over the chute's flap. `n`: how many trays. */
export function Machine(props: { readonly w: number; readonly h: number; readonly n?: number; readonly children: ReactNode; readonly slot: ReactNode; readonly chute: ReactNode }) {
  const { w, h } = props;
  const n = props.n ?? 5;
  const p = plan(w, h, n);
  const at = (r: Rect) => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }) as const;
  return (
    <div data-machine="" style={{ position: "relative", width: w, height: h, flex: "none" }}>
      <Painted w={w} h={h} of={`machine ${n}`} draw={(b, pen) => front(b, pen, p, w, h)} />
      <div data-window="" style={at(p.window)}>{props.children}</div>
      <div data-slot="" style={at(p.slot)}>{props.slot}</div>
      <div data-chute="" style={at(p.chute)}>{props.chute}</div>
    </div>
  );
}

// ---- the paint ----------------------------------------------------------------------------------------------------------------

const BLACK = ["#2a3240", "#141a24", "#0b0f17", "#06090f"] as const;
const WARM = "#ffce86";

function front(b: Brush, pen: Pen, p: Plan, w: number, h: number): void {
  const { u, body } = p;
  // It stands on the floor, on four feet.
  pen.save();
  pen.translate(w / 2, h - 8 * u); pen.scale(w * 0.52, 16 * u);
  const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "#01040af2"); g.addColorStop(0.86, "#01040ad8"); g.addColorStop(1, "#01040a00");
  pen.fillStyle = g; pen.fillRect(-1, -1, 2, 2);
  pen.restore();
  for (const at of [0.04, 0.32, 0.64, 0.92]) b.rect(body.x + body.w * at, body.h - 3 * u, 46 * u, p.foot * 0.8, b.shade(body.h, body.h + p.foot, "#02040a", "#2b3543"));
  // Its case: black paint, a bevel that takes the corridor's light, the sheen down it.
  b.round(body.x - 3 * u, 0, body.w + 6 * u, body.h + 2 * u, 16 * u, "#010308");
  b.round(body.x, 2 * u, body.w, body.h - 2 * u, 14 * u, b.shade(0, body.h, "#59697c", BLACK[0], BLACK[1], "#232c39"));
  b.round(body.x + 6 * u, 9 * u, body.w - 12 * u, body.h - 17 * u, 10 * u, b.shade(0, body.h, ...BLACK));
  b.rect(body.x + 6 * u, 20 * u, 2 * u, body.h - 40 * u, light + "66");
  b.rect(body.x + body.w - 8 * u, 20 * u, 2 * u, body.h - 40 * u, light + "3c");
  b.shape("#ffffff07", [body.x + body.w * 0.1, 9 * u], [body.x + body.w * 0.3, 9 * u], [body.x + body.w * 0.16, body.h - 8 * u], [body.x + 6 * u, body.h - 8 * u], [body.x + 6 * u, body.h * 0.5]);
  for (const r of p.hatches) hatch(b, r, u);
  chute(b, p);
  keypad(b, p);
  drop(b, p);
}

function hatch(b: Brush, r: Rect, u: number): void {
  const rim = 7 * u, d = 13 * u;
  b.round(r.x - rim, r.y - rim, r.w + 2 * rim, r.h + 2 * rim, 13 * u, "#010308");
  b.round(r.x - rim + 1.5 * u, r.y - rim + 1.5 * u, r.w + 2 * rim - 3 * u, r.h + 2 * rim - 3 * u, 12 * u, b.shade(r.y - rim, r.y + r.h + rim, "#0c1119", "#1a222e", "#566578"));
  const hole = new Path2D();
  hole.roundRect(r.x, r.y, r.w, r.h, 8 * u);
  b.within(hole, () => {
    b.rect(r.x, r.y, r.w, r.h, b.shade(r.y, r.y + r.h, "#f3c27c", "#a9713d", "#5e3a24", "#38221a"));
    b.shape(b.across(r.x, r.x + d, "#140b08", "#7d5230"), [r.x, r.y], [r.x + d, r.y + d], [r.x + d, r.y + r.h - d], [r.x, r.y + r.h]);
    b.shape(b.across(r.x + r.w - d, r.x + r.w, "#7d5230", "#140b08"), [r.x + r.w, r.y], [r.x + r.w - d, r.y + d], [r.x + r.w - d, r.y + r.h - d], [r.x + r.w, r.y + r.h]);
    b.shape(b.shade(r.y + r.h - d, r.y + r.h, "#c18a50", "#ecb877"), [r.x, r.y + r.h], [r.x + d, r.y + r.h - d], [r.x + r.w - d, r.y + r.h - d], [r.x + r.w, r.y + r.h]);
    b.rect(r.x + r.w * 0.08, r.y, r.w * 0.84, 5 * u, "#fffbe8");
    b.glow(r.x + r.w / 2, r.y, r.w * 0.62, r.h * 0.6, WARM + "70");
  });
  b.glow(r.x + r.w / 2, r.y + r.h + 4 * u, r.w * 0.5, 16 * u, WARM + "44");
}

/** The Site's own: a plate of steel bolted over the last hatch, warning paint round the flap, a red lamp under a hood. */
function chute(b: Brush, p: Plan): void {
  const { u, plate: r, chute: c } = p;
  b.rect(r.x - 6 * u, r.y - 6 * u, r.w + 14 * u, r.h + 16 * u, "#01030899");
  b.round(r.x - 4 * u, r.y - 4 * u, r.w + 8 * u, r.h + 8 * u, 5 * u, "#040d16");
  b.round(r.x - 2 * u, r.y - 2 * u, r.w + 4 * u, r.h + 4 * u, 4 * u, b.shade(r.y, r.y + r.h, "#7ba4b4", "#3f6d81", "#244a5d"));
  const head = c.y - r.y;
  const s = Math.min(head * 0.74, r.w * 0.15);
  b.round(r.x + r.w * 0.13, r.y + head * 0.1, r.w * 0.74, head * 0.74, 5 * u, "#04100e");
  b.round(r.x + r.w * 0.13 + 2 * u, r.y + head * 0.1 + 2 * u, r.w * 0.74 - 4 * u, head * 0.74 - 4 * u, 4 * u, b.shade(r.y, c.y, "#c2542f", "#8d3420"));
  b.text(SIGN, r.x + r.w / 2, r.y + head * 0.47 + s * 0.34, s * 0.94, "#fff5d8");
  b.caution(c.x - 7 * u, c.y - 7 * u, c.w + 14 * u, c.h + 14 * u);
  b.rect(c.x, c.y, c.w, c.h, b.shade(c.y, c.y + c.h, "#010307", "#07131d", "#0f2a3b"));
  b.glow(c.x + c.w / 2, c.y + c.h, c.w * 0.5, c.h * 0.5, signal + "30");
  // The flap, fallen open into the dark.
  const lip = c.h * 0.24;
  b.shape(b.shade(c.y + c.h - lip, c.y + c.h, "#2e5a6e", "#82adbd"), [c.x + 14 * u, c.y + c.h - lip], [c.x + c.w - 14 * u, c.y + c.h - lip], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]);
  for (const [px, py] of [[0.03, 0.06], [0.97, 0.06], [0.03, 0.95], [0.97, 0.95]] as const) {
    const x = r.x + r.w * px, y = r.y + r.h * py;
    b.oval(x, y + 1.5 * u, 7 * u, 7 * u, "#04101b"); b.oval(x, y, 5.6 * u, 5.6 * u, "#c3dce4"); b.stroke("#1c3a49", 2 * u, [x - 3 * u, y - 2 * u], [x + 3 * u, y + 2 * u]);
  }
}

function keypad(b: Brush, p: Plan): void {
  const { u, pad, slot } = p;
  const x = pad.x + pad.w / 2, wide = Math.min(pad.w * 0.82, pad.h * 0.62);
  const left = x - wide / 2, key = wide / 3.9, step = wide / 3.15;
  b.round(left - 8 * u, pad.y - 8 * u, wide + 16 * u, key + step * 4.2 + 14 * u, 8 * u, "#010308");
  b.round(left - 6 * u, pad.y - 6 * u, wide + 12 * u, key + step * 4.2 + 10 * u, 7 * u, b.shade(pad.y, pad.y + pad.h, "#323d4c", "#161d28"));
  b.round(left, pad.y, wide, key, 3 * u, "#1b0b05");
  b.rect(left + 4 * u, pad.y + 4 * u, wide - 8 * u, key - 8 * u, b.shade(pad.y, pad.y + key, "#5a2409", "#a2470f"));
  for (let k = 0; k < 4; k++) b.rect(left + wide * (0.16 + k * 0.19), pad.y + key * 0.46, wide * 0.1, 3 * u, "#ffb45c");
  b.glow(x, pad.y + key / 2, wide * 0.8, key * 1.2, "#ff973e40");
  for (let k = 0; k < 12; k++) {
    const kx = left + (k % 3) * step + (wide - 2 * step - key) / 2, ky = pad.y + key * 1.28 + Math.floor(k / 3) * step;
    b.round(kx, ky + 2 * u, key, key, 4 * u, "#03060b");
    b.round(kx, ky, key, key - 1 * u, 4 * u, b.shade(ky, ky + key, "#d6d2c0", "#8d897b"));
    b.oval(kx + key / 2, ky + key / 2, key * 0.13, key * 0.13, k === 4 || k === 7 ? "#6b675a55" : "#2c2b28");
  }
  // The plate he pays at: his prize money on it, the slot over it.
  const sy = slot.y - 40 * u;
  b.round(slot.x - 2 * u, sy, slot.w + 4 * u, slot.h + 46 * u, 7 * u, "#010308");
  b.round(slot.x, sy + 2 * u, slot.w, slot.h + 42 * u, 6 * u, b.shade(sy, slot.y + slot.h, "#e3cf9a", "#a8854a", "#5f4522"));
  b.round(x - 24 * u, sy + 10 * u, 48 * u, 22 * u, 5 * u, "#3a2812");
  b.round(x - 17 * u, sy + 18 * u, 34 * u, 6 * u, 3 * u, "#050302");
  b.round(slot.x + 5 * u, slot.y, slot.w - 10 * u, slot.h - 2 * u, 4 * u, "#0d0a08");
}

/** The flap at its foot, where what he buys drops. */
function drop(b: Brush, p: Plan): void {
  const { u, drop: r } = p;
  b.round(r.x - 6 * u, r.y - 6 * u, r.w + 12 * u, r.h + 12 * u, 9 * u, "#010308");
  b.round(r.x - 4 * u, r.y - 4 * u, r.w + 8 * u, r.h + 8 * u, 8 * u, b.shade(r.y, r.y + r.h, "#1b2430", "#6a7a8e"));
  b.round(r.x, r.y, r.w, r.h, 6 * u, "#03050a");
  b.round(r.x + 3 * u, r.y + 3 * u, r.w - 6 * u, r.h * 0.76, 5 * u, b.shade(r.y, r.y + r.h, "#4a586a", "#222c39", "#131a24"));
  b.rect(r.x + 10 * u, r.y + 7 * u, r.w - 20 * u, 2 * u, light + "55");
  b.rect(r.x + 8 * u, r.y + r.h * 0.86, r.w - 16 * u, 3 * u, WARM + "cc");
  b.glow(r.x + r.w / 2, r.y + r.h * 0.88, r.w * 0.5, 14 * u, WARM + "55");
}
