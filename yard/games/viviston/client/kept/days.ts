// Where the numbers of the days stand on the chart of a kept run. Under its sign each of them lay on that, for a ship is painted larger than the place it is given:
// 27 and 28 stood on a mast and on a ship, dark on dark (a player, 2026-12-28).

export type Marked = { readonly id: string; readonly x: number; readonly y: number; /** How wide and how high its sign is painted. */ readonly w: number; readonly h: number; /** The day, where she came there. */ readonly day?: number };
export type Placed = { /** From the middle of its stop. */ readonly dx: number; readonly dy: number; readonly w: number; readonly h: number };
type Box = readonly [x: number, y: number, w: number, h: number];
const over = ([a, b, c, d]: Box, [x, y, w, h]: Box): number => Math.max(0, Math.min(a + c, x + w) - Math.max(a, x)) * Math.max(0, Math.min(b + d, y + h) - Math.max(b, y));

/** Beside its sign, on no other and on no other number, inside of the chart, and off the way where there is room beside that. `px`: how large it is written; `way`: points of all ways. */
export function daysBeside(all: readonly Marked[], way: readonly { readonly x: number; readonly y: number }[], room: { readonly w: number; readonly h: number }, px: number): ReadonlyMap<string, Placed> {
  const signs = all.map((s): Box => [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h]), out = new Map<string, Placed>(), put: Box[] = [];
  for (const s of all) {
    if (s.day === undefined) continue; const w = `${s.day}`.length * 0.56 * px + 6, h = px + 2, right = (s.w + w) / 2 + 1, down = (s.h + h) / 2 + 1; let best: Placed | null = null, least = Infinity;
    for (const far of [0, 0.35 * px, 0.8 * px]) for (const [i, [u, v]] of ([[0, 1], [0, -1], [1, 0], [-1, 0], [0.7, 1], [-0.7, 1], [0.7, -1], [-0.7, -1], [1, 0.6], [-1, 0.6], [1, -0.6], [-1, -0.6]] as const).entries()) {
      const dx = u * right + Math.sign(u) * (Math.abs(u) === 1 ? far : 0), dy = v * down + Math.sign(v) * (Math.abs(v) === 1 ? far : 0), box: Box = [s.x + dx - w / 2, s.y + dy - h / 2, w, h], out_ = w * h - over(box, [0, 0, room.w, room.h]);
      const cost = 40 * out_ + 20 * [...signs, ...put].reduce((n, b) => n + over(box, b), 0) + 6 * way.filter((p) => p.x > box[0] - 2 && p.x < box[0] + w + 2 && p.y > box[1] - 2 && p.y < box[1] + h + 2).length + 0.4 * i + far; if (cost < least) { least = cost; best = { dx, dy, w, h }; }
    }
    out.set(s.id, best!); put.push([s.x + best!.dx - w / 2, s.y + best!.dy - h / 2, w, h]);
  }
  return out;
}
