// A blow's number, where it lands: on the body, on a flat jagged star, larger for a harder blow; on a door's shape where Block took all of it.
// One right after another on the same body stands beside it, and where many come at once they stand all round it.

import type { Rect } from "../../../packages/shell/src/game.ts";
import type { NumberDrawn, NumberLook, NumberOf } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { INK } from "./skin.tsx";
import { nightNow, tallOf } from "./told.ts";

const MS = { lands: 90, stands: 560, goes: 130 } as const;
/** How far up the body the middle of a number is, over the name on its plate, and how large it stands, on a desk. */
const UP = 0.56, NAME = 24, BOX = 132;
/** Where one stands from the middle, in its own widths: the first three side by side, and those that come while these still stand round them, smaller. */
const PLACES = [[0, 0], [0.52, -0.2], [1.04, -0.4], [-0.5, 0.1], [0.2, 0.52], [-0.3, -0.5], [0.72, 0.36], [0.3, -0.76], [-0.46, 0.62]] as const, MANY = 0.74;

/** A jagged star, no two of its points alike. */
const HIT = Array.from({ length: 22 }, (_, i) => { const a = (i * Math.PI) / 11, r = i % 2 === 0 ? 39 + ((i * 5) % 7) * 1.6 : 27; return `${i === 0 ? "M" : "L"}${(50 + r * Math.sin(a) * 1.08).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`; }).join("") + "Z";
const DOOR = "M22 18H78V50C78 68 66 78 50 86C34 78 22 68 22 50Z";
const LOOK: Readonly<Record<NumberOf, { readonly d: string; readonly fill: string; readonly ink: string; readonly sign: string }>> = {
  hit: { d: HIT, fill: INK.red, ink: INK.snow, sign: "" },
  blocked: { d: DOOR, fill: INK.shade, ink: INK.ink, sign: "" },
  guard: { d: DOOR, fill: INK.snow, ink: INK.ink, sign: "+" },
  heal: { d: HIT, fill: INK.ice, ink: INK.ink, sign: "+" },
};

function Draw({ of, n, w, h, age, left, still }: NumberDrawn) {
  const k = LOOK[of], hard = of === "hit" ? 0.62 + 0.38 * Math.min(1, n / 22) : 0.6;
  const size = still ? hard : age < MS.lands ? hard * (1.7 - (0.7 * age) / MS.lands) : left < MS.goes ? hard * Math.max(0, left / MS.goes) : hard;
  return (
    <svg width={w} height={h} viewBox="0 0 100 100" aria-hidden="true" style={{ display: "block", overflow: "visible", transform: `scale(${size.toFixed(3)}) rotate(${of === "hit" ? -5 : 0}deg)` }}>
      <path d={k.d} fill={INK.ink} transform="translate(3 5)" /><path d={k.d} fill={k.fill} stroke={INK.ink} strokeWidth="3.500" strokeLinejoin="round" />
      <text x="50" y="65" textAnchor="middle" className="display" fontSize="44" fill={k.ink} style={{ fontFamily: "var(--font-display)" }}>{k.sign}{n}</text>
    </svg>
  );
}

export const numbers: NumberLook = {
  stands: MS.lands + MS.stands + MS.goes,
  place: ({ who, at }, taken) => {
    const u = nightNow().held.w / 210, w = BOX * u, its = taken.filter((t) => t.who === who), y = at.y - (NAME * u + UP * tallOf(who));
    const boxes = PLACES.map(([dx, dy], i) => { const side = i < 3 ? w : w * MANY; return { x: at.x + dx * w - side / 2, y: y + dy * w - side / 2, w: side, h: side }; });
    const on = (b: Rect) => its.findIndex((t) => Math.abs(t.x - b.x) < 1 && Math.abs(t.y - b.y) < 1);
    // The first free one, else that of the one that has stood longest.
    return boxes.find((b) => on(b) < 0) ?? boxes.reduce((a, b) => (on(b) < on(a) ? b : a));
  },
  Draw,
};
