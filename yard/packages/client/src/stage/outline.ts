// The outline somebody waits in until his body has come: a dark shape cut from his own body, so on a slow line the first
// seconds of a fight show the people who are in it and nobody else. The build traces one from every body that stands
// (scripts/made-bodies.ts) and writes them into the page, a hundred or two bytes each (scripts/first-scene.ts).

declare const __OUTLINES__: Readonly<Record<string, string>> | undefined;
/** The packed outline of each body somebody stands in, by its painting's name, as the build traced them: at first those a new run opens on. */
const OUTLINES: Record<string, string> = typeof __OUTLINES__ === "undefined" ? {} : { ...__OUTLINES__ };
/** The others', once they have come (shared/assets/rest.ts). */
export const addOutlines = (more: Readonly<Record<string, string>>): void => void Object.assign(OUTLINES, more);

/** The outline of whoever stands in a painting, and the gaps in it; none where he has no body. */
export const outlineOf = (file: string): readonly Loop[] => (OUTLINES[file] === undefined ? [] : unpackLoops(OUTLINES[file]));

/** A closed line, in his painting's pixels from its top left, x then y. */
export type Loop = readonly (readonly [number, number])[];

/** One step of a packed line, in the painting's pixels. */
export const GRAIN = 2;
/** The longest step one letter holds, either way. */
const FAR = 44;
/** The letters: 89 in a row that a string needs no escape for. */
const letter = (v: number): string => String.fromCharCode(v + FAR + (v + FAR < 57 ? 35 : 36));
const step = (c: number): number => (c < 92 ? c - 35 : c - 36) - FAR;

/** Lines whose corners lie on the grain, as text: each corner a letter across and a letter down from the one before. */
export function pack(loops: readonly Loop[]): string {
  return loops
    .map((l) => {
      let [x, y] = [0, 0];
      let out = "";
      for (const [px, py] of [...l, l[0]!]) {
        let [dx, dy] = [Math.round(px / GRAIN) - x, Math.round(py / GRAIN) - y];
        [x, y] = [x + dx, y + dy];
        for (let k = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / FAR)); k > 0; k--) {
          const [ax, ay] = [Math.round(dx / k), Math.round(dy / k)];
          out += letter(ax) + letter(ay);
          [dx, dy] = [dx - ax, dy - ay];
        }
      }
      return out;
    })
    .join(" ");
}

/** The lines `pack` wrote; what is on the way from the corner of the painting to a line's first point is not on the line. */
export function unpackLoops(text: string): Loop[] {
  return text.split(" ").map((l) => {
    const all: [number, number][] = [];
    let [x, y] = [0, 0];
    for (let i = 0; i < l.length; i += 2) {
      x += step(l.charCodeAt(i));
      y += step(l.charCodeAt(i + 1));
      all.push([x * GRAIN, y * GRAIN]);
    }
    const [ex, ey] = all[all.length - 1]!;
    return all.slice(all.findIndex(([ax, ay]) => ax === ex && ay === ey), -1);
  });
}

/** The least a line encloses to be kept, as a share of the largest. */
const LEAST = 0.004;
/** How far a dropped corner may lie from the line, in grains. */
const SLACK = 1.1;

/** The lines round everything a mesh covers, seen from the front: his outline and the gaps in it. */
export function traced(at: Float32Array, index: Uint16Array, wide: number, high: number): Loop[] {
  // A border of one empty cell, so a line at the painting's edge still closes.
  const w = Math.ceil(wide / GRAIN) + 4;
  const h = Math.ceil(high / GRAIN) + 4;
  const on = new Uint8Array(w * h);
  for (let i = 0; i < index.length; i += 3) {
    const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap((k) => [at[index[i + k]! * 3]! / GRAIN + 2, at[index[i + k]! * 3 + 1]! / GRAIN + 2]) as [number, number, number, number, number, number];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0) continue;
    for (let y = Math.max(1, Math.floor(Math.min(ay, by, cy))); y <= Math.min(h - 2, Math.ceil(Math.max(ay, by, cy))); y++)
      for (let x = Math.max(1, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(w - 2, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        const u = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
        const v = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
        if (u >= -0.02 && v >= -0.02 && u + v <= 1.02) on[y * w + x] = 1;
      }
  }
  // Every edge between a covered cell and an empty one, the covered cell on its right, by the corner it starts at.
  const from = new Map<number, number[]>();
  const edge = (x0: number, y0: number, x1: number, y1: number) => {
    const k = y0 * w + x0;
    from.set(k, [...(from.get(k) ?? []), y1 * w + x1]);
  };
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      if (on[y * w + x] === 0) continue;
      if (on[(y - 1) * w + x] === 0) edge(x, y, x + 1, y);
      if (on[y * w + x + 1] === 0) edge(x + 1, y, x + 1, y + 1);
      if (on[(y + 1) * w + x] === 0) edge(x + 1, y + 1, x, y + 1);
      if (on[y * w + x - 1] === 0) edge(x, y + 1, x, y);
    }
  const loops: { readonly line: Loop; readonly size: number }[] = [];
  while (from.size > 0) {
    const start = from.keys().next().value!;
    const line: [number, number][] = [];
    let k = start;
    do {
      line.push([k % w, Math.floor(k / w)]);
      const next = from.get(k)!;
      const to = next.pop()!;
      if (next.length === 0) from.delete(k);
      k = to;
    } while (k !== start);
    const size = Math.abs(line.reduce((s, [x, y], i) => s + x * line[(i + 1) % line.length]![1] - line[(i + 1) % line.length]![0] * y, 0)) / 2;
    loops.push({ line: thinned(line).map(([x, y]) => [(x - 2) * GRAIN, (y - 2) * GRAIN] as const), size });
  }
  loops.sort((a, b) => b.size - a.size);
  return loops.filter((l) => l.size > loops[0]!.size * LEAST && l.line.length > 2).map((l) => l.line);
}

/** A closed line with every corner dropped that lies within the slack of the line without it. */
function thinned(line: readonly (readonly [number, number])[]): Loop {
  const far = (a: number, b: number): readonly [number, number] => {
    const [ax, ay] = line[a]!;
    const [bx, by] = line[b % line.length]!;
    const long = Math.hypot(bx - ax, by - ay);
    let best: readonly [number, number] = [0, a];
    for (let i = a + 1; i < b; i++) {
      const [x, y] = line[i]!;
      const d = long === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long;
      if (d > best[0]) best = [d, i];
    }
    return best;
  };
  const keep = (a: number, b: number): number[] => {
    const [d, i] = far(a, b);
    return d <= SLACK ? [] : [...keep(a, i), i, ...keep(i, b)];
  };
  const [, half] = far(0, line.length);
  return [0, ...keep(0, half), half, ...keep(half, line.length)].map((i) => line[i]!);
}
