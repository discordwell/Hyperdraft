// What lies on the floor of a row (fight/floor.tsx): a phone that rings, one nobody plugs in, a receiver, and letters. In the dots of the figures, as an svg, for there may be a dozen of them.

const L = "#1d1b22", W = "#f4f0e6", W2 = "#cfcabd", S = "#8f949c", S2 = "#6d727a", S3 = "#565a62", R = "#cc4433", R2 = "#8f2a22", H = "#e0705f";

type Rows = readonly string[];
const DESK: Rows = [
  "...LLLLLLLLLLLLL...",
  "..LRHHHHHHHHHHHRL..",
  ".LRHRRRRRRRRRRRRRL.",
  ".LRRRLLLLLLLLLRRRL.",
  ".LrRRL.L...L.LRRrL.",
  "..LLL..L...L..LLL..",
];
const BODY: Rows = [
  "......LLLLLLL......",
  ".....LRRRRRRRL.....",
  "....LRRWWWWWRRL....",
  "...LRRWLWLWLWRRL...",
  "...LRRWWWLWWWRRL...",
  "..LRRRWLWLWLWRRRL..",
  "..LRRRRWWWWWRRRRL..",
  ".LrrrrrrrrrrrrrrrL.",
  "..LLLLLLLLLLLLLLL..",
];
/** As one sees it from behind at somebody's ear: a cup at each end. */
const HAND: Rows = [
  "..LLLL...",
  ".LRHHRL..",
  "LRHRRRRL.",
  "LRRRRRRL.",
  ".LRRRRL..",
  "..LRRL...",
  "..LRRL...",
  "..LRRL...",
  ".LRRRRL..",
  "LRHRRRRL.",
  "LrRRRRrL.",
  ".LrrrrL..",
  "..LLLL...",
];
const INKS: Readonly<Record<string, string>> = { L, W, w: W2, R, r: R2, H, S, s: S2 };
/** Without its colour: nobody has plugged it in. */
const DEAD: Readonly<Record<string, string>> = { ...INKS, R: S, r: S3, H: "#a9aeb5", W: "#c3c3c0" };

export type Drawn = { readonly w: number; readonly h: number; readonly svg: string };
/** The dots of one colour are one path. */
function drawn(rows: Rows, inks = INKS): Drawn {
  const by = new Map<string, string>();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x]!, from = x;
      while (x < row.length && row[x] === c) x++;
      if (c !== ".") by.set(c, `${by.get(c) ?? ""}M${from} ${y}h${x - from}v1H${from}Z`);
    }
  });
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, svg: [...by].map(([c, d]) => `<path d="${d}" fill="${inks[c]}"/>`).join("") };
}

const LETTER = { w: 17, h: 10 } as const;
/** `n` letters, one on the other, each a little out of line; the topmost shows its flap. */
function letters(n: number): Rows {
  const { w, h } = LETTER, up = 4, all = Array.from({ length: h + (n - 1) * up }, () => Array.from({ length: w + 2 }, () => "."));
  for (let i = 0; i < n; i++) {
    const top = (n - 1 - i) * up, left = n === 1 ? 0 : (i * 2) % 3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1, d = Math.min(x, w - 1 - x), flap = i === n - 1 && y > 0 && Math.round(d * 0.62) === y;
      all[top + y]![left + x] = edge ? "L" : flap ? "s" : i === n - 1 ? "W" : "w";
    }
  }
  return all.map((r) => r.join("").replace(/\.+$/, (x) => x));
}
/** The cord of a phone that nobody has plugged in, to its left, with the plug at its end. */
const LOOSE: Rows = [...Array.from({ length: 10 }, () => "........"), "...L.L..", "..LLLLL.", "..LSSSLL", "...LLL.L", "........"];
const beside = (a: Rows, b: Rows): Rows => Array.from({ length: Math.max(a.length, b.length) }, (_, y) => (a[y] ?? ".".repeat(a[0]!.length)) + (b[y] ?? ""));

export type Lies = "phone" | "offhook" | "dead" | "receiver" | `letters ${number}`;
const had = new Map<Lies, Drawn>();
/** So many letters lie on one another at the most. */
export const PILED = 9;
export function onFloor(what: Lies): Drawn {
  const was = had.get(what);
  if (was !== undefined) return was;
  const now = what === "phone" ? drawn([...DESK, ...BODY]) : what === "dead" ? drawn(beside(LOOSE, [...DESK, ...BODY]), DEAD) : what === "offhook" ? drawn(BODY) : what === "receiver" ? drawn(HAND) : drawn(letters(Math.max(1, Math.min(PILED, Number(what.slice(8))))));
  had.set(what, now);
  return now;
}
