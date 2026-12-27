// A thing to wear, shown on him: he is one flat shape and only the piece has its colours, so that one sees at once what it is
// and where it goes. By itself a strap or two sleeves say neither (a player by hand, 2026-12-27). Made of the parts of drawn/.
import { Figure } from "./drawn/body.js";
import { FOUND } from "./drawn/gear.js";
import { hero } from "./drawn/hero.js";
import { blank } from "./drawn/pose.js";
import { Raster } from "./drawn/raster.js";

const W = 132, H = 158, FEET = 148, SHAPE = [184, 178, 166], EDGE = [148, 142, 131];
/** Square, cut about the piece with some of him round it. `data`: rgba. */
export function wornOn(id) {
  const place = FOUND.find(([had]) => had === id)?.[1].place;
  if (place === undefined) return { side: 1, data: new Uint8ClampedArray(4) };
  const r = new Raster(W, H, FEET, { zoom: 1 }), f = new Figure(r), c = blank(), bare = hero(0.6, {}), him = hero(0.6, { [place]: id });
  c.noSign = true;
  c.yaw = place === "head" ? -22 : -12;
  for (const p of [bare, him]) (p.sign = p.aft), (p.after = null);
  f.draw(bare, c);
  const had = [...f.mats], full = new Uint8ClampedArray(W * H * 4);
  r.paint(full, f.draw(him, c));
  const box = { x0: W, x1: 0, y0: H, y1: 0 };
  for (let i = 0; i < W * H; i++) {
    if (full[i * 4 + 3] === 0) continue;
    const v = r.idx[i], x = i % W, y = (i - x) / W;
    if (v !== 0 && !had.includes(f.mats[(v - 1) >> 3])) Object.assign(box, { x0: Math.min(box.x0, x), x1: Math.max(box.x1, x), y0: Math.min(box.y0, y), y1: Math.max(box.y1, y) });
    else full.set(full[i * 4] + full[i * 4 + 1] + full[i * 4 + 2] < 190 ? EDGE : SHAPE, i * 4);
  }
  const side = Math.max(place === "gloves" ? 30 : 42, Math.round(Math.max(box.x1 - box.x0, box.y1 - box.y0) * 1.12) + 9), left = Math.round((box.x0 + box.x1 - side) / 2), top = Math.round((box.y0 + box.y1 - side) / 2), data = new Uint8ClampedArray(side * side * 4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (x + left >= 0 && x + left < W && y + top >= 0 && y + top < H) data.set(full.subarray(((y + top) * W + x + left) * 4, ((y + top) * W + x + left) * 4 + 4), (y * side + x) * 4);
  return { side, data };
}
