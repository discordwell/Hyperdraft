// A drawing's lines as a hand draws them. A drawing (station-cuts.ts) is written with straight lines; here every point of
// it is moved a little by one slow field over the whole drawing, so that what meets goes on meeting, and the second
// stroke of an ink line by one more, so that the line is now thicker, now thinner.

type Pt = readonly [number, number];

/** How a line is cut before it is bent: a piece for each so many units, and none under the least. */
const PIECE = 62;
const LEAST = 24;

/** Slow waves in five directions, about -1 to 1: the same at every call. */
function field(wave: number, seed: number): (p: Pt) => number {
  let n = seed;
  const next = (): number => (n = (n * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 5 }, () => {
    const turn = next() * 2 * Math.PI;
    const k = (2 * Math.PI) / (wave * (0.8 + 0.7 * next()));
    return [Math.cos(turn) * k, Math.sin(turn) * k, next() * 2 * Math.PI] as const;
  });
  return ([x, y]) => waves.reduce((sum, [a, b, c]) => sum + Math.sin(x * a + y * b + c), 0) * 0.32;
}
const SLOW = [field(150, 7919), field(150, 104729)] as const;
const QUICK = [field(70, 15485863), field(70, 32452843)] as const;

const say = (p: Pt): string => `${Math.round(p[0] * 10) / 10} ${Math.round(p[1] * 10) / 10}`;

/** A path's data bent: `far` px at the most by the slow field, `more` by the quick one. Knows M, L, l, H, V, Q, C and Z. */
export function bent(d: string, far: number, more = 0): string {
  const to = (p: Pt): Pt => [p[0] + SLOW[0](p) * far + (more === 0 ? 0 : QUICK[0](p) * more), p[1] + SLOW[1](p) * far + (more === 0 ? 0 : QUICK[1](p) * more)];
  const line = (a: Pt, b: Pt): string => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long < LEAST) return `L${say(to(b))}`;
    const n = Math.max(1, Math.round(long / PIECE));
    const on = (u: number): Pt => to([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    return Array.from({ length: n }, (_, i) => {
      const [p, m, q] = [on(i / n), on((i + 0.5) / n), on((i + 1) / n)];
      return `Q${say([2 * m[0] - (p[0] + q[0]) / 2, 2 * m[1] - (p[1] + q[1]) / 2])} ${say(q)}`;
    }).join("");
  };
  let at: Pt = [0, 0];
  let start: Pt = at;
  let out = "";
  for (const [, letter, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (rest!.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const go = (p: Pt): void => {
      out += line(at, p);
      at = p;
    };
    if (letter === "Z") {
      out += `${Math.hypot(at[0] - start[0], at[1] - start[1]) < LEAST ? "" : line(at, start)}Z`;
      at = start;
    } else if (letter === "H") for (const x of n) go([x, at[1]]);
    else if (letter === "V") for (const y of n) go([at[0], y]);
    else if (letter === "Q" || letter === "C") {
      const each = letter === "Q" ? 4 : 6;
      for (let i = 0; i < n.length; i += each) {
        const ps = Array.from({ length: each / 2 }, (_, k): Pt => [n[i + 2 * k]!, n[i + 2 * k + 1]!]);
        out += letter + ps.map((p) => say(to(p))).join(" ");
        at = ps.at(-1)!;
      }
    } else if (letter === "L") for (let i = 0; i < n.length; i += 2) go([n[i]!, n[i + 1]!]);
    else if (letter === "l") for (let i = 0; i < n.length; i += 2) go([at[0] + n[i]!, at[1] + n[i + 1]!]);
    else if (letter === "M") {
      at = start = [n[0]!, n[1]!];
      out += `M${say(to(at))}`;
    } else throw new Error(`a path with ${letter} is not bent yet: ${d}`);
  }
  return out;
}

/** The paths of a drawing bent, `far` at the most; what is moved by itself is an ink line's second stroke (`transform`). Its circles, its words and its light stay as they are. */
export const byHand = (of: string, far: number): string => of.replace(/(<path d=")([^"]+)("[^>]*>)/g, (_, a: string, d: string, z: string) => a + bent(d, far, z.includes("transform=") ? 1.2 : 0) + z);
