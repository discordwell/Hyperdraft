// The arms that she grew on the way are told from the first five by a plate with the arm's name on her lid, over the place where it leaves her: three of four new players never found out which
// one was new, and what the hand in it can do was read only by whoever pointed at that very hand (2026-12-27).
import type { Spot } from "./arms-types.ts";
import { font } from "./ink.ts";

const INK = "#26212c", PAPER = "#fbf0da";
/** No letters smaller than these: they can't be read. */
const LEAST = 11;
/** `foot`: where that arm leaves her. `wide`: so far it is to the next one. */
export function armTag(t: CanvasRenderingContext2D, name: string, foot: Spot, px: number, wide: number): void {
  const lines = name.split(" "); let own = px;
  t.save(); t.font = font(own); const long = Math.max(...lines.map((q) => t.measureText(q).width)), most = wide - 0.7 * px; if (long > most) own *= most / long; if (own < LEAST) return void t.restore(); t.font = font(own);
  const high = 0.94 * own, w = Math.max(...lines.map((q) => t.measureText(q).width)) + 0.7 * px, h = high * lines.length + 0.34 * px, x = foot.x - w / 2, y = foot.y - h - 0.35 * px;
  t.fillStyle = PAPER; t.strokeStyle = INK; t.lineWidth = Math.max(1, 0.1 * px); t.beginPath(); t.rect(x, y, w, h); t.fill(); t.stroke();
  t.fillStyle = INK; t.textAlign = "center"; t.textBaseline = "middle"; lines.forEach((q, i) => t.fillText(q, foot.x, y + 0.17 * px + high * (i + 0.5))); t.restore();
}
