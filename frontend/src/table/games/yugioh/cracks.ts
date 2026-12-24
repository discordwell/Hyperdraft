/** Cracks in the floor: wide where the blow fell and thin at their ends. */
import type { Court, Point } from './layout';

/** One of them: which way it runs, how wide it is where it begins, and how many pieces long. */
export interface Ray {
  a: number;
  wide: number;
  steps: number;
}

/** All of them as one path on the page. `holds`: the floor there, seen from the water, can break. */
export function cracks(court: Court, { x: cx, z: cz }: { x: number; z: number }, rays: readonly Ray[], holds: (z: number) => boolean, seed = 7): string {
  let n = seed;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, out: string[] = [];
  const walk = (x: number, z: number, a: number, wide: number, left: number) => {
    const line: Point[] = [[x, z]], all = left;
    for (; left > 0; left--) {
      const bend = a + (left % 2 ? 1 : -1) * (0.2 + rnd() * 0.45), far = 34 + rnd() * 74; // stone breaks in straight pieces, this way and that
      x += Math.cos(bend) * far;
      z += Math.sin(bend) * far * 0.8;
      if (!holds(z)) break;
      line.push([x, z]);
      if (left > 2 && rnd() < 0.34) walk(x, z, a + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6), wide * 0.5 * (left / all), Math.ceil(left * 0.5));
    }
    if (line.length < 2) return;
    const sides = [1, -1].map((side) => line.map(([px, pz], i): Point => {
      const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, bz - az) || 1;
      const half = (wide / 2) * (1 - i / (line.length - 1)) * (0.7 + rnd() * 0.6) * side;
      return court.project(px - ((bz - az) / long) * half, 0, pz + ((bx - ax) / long) * half);
    }));
    out.push(`M${[...sides[0], ...sides[1].reverse()].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`);
  };
  for (const { a, wide, steps } of rays) walk(cx, cz, a, wide, steps);
  return out.join('');
}
