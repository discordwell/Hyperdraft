/** The words of the last page, built of blocks that come down one after another: gold for who has won, cracked stone for who has lost. */
import { hash } from './scene/vox.js';

/** Six blocks high. */
const LETTERS: Record<string, string> = {
  A: '.###. #...# #...# ##### #...# #...#', B: '####. #...# ####. #...# #...# ####.', C: '.#### #.... #.... #.... #.... .####', D: '####. #...# #...# #...# #...# ####.',
  E: '##### #.... ####. #.... #.... #####', F: '##### #.... ####. #.... #.... #....', G: '.#### #.... #..## #...# #...# .####', H: '#...# #...# ##### #...# #...# #...#',
  I: '### .#. .#. .#. .#. ###', J: '..### ...#. ...#. ...#. #..#. .##..', K: '#...# #..#. ###.. #..#. #...# #...#', L: '#.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #...# #...# #...#', N: '#...# ##..# #.#.# #..## #...# #...#', O: '.###. #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #....',
  Q: '.###. #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #..#. #...#', S: '.#### #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# .#.#. ..#..', W: '#...# #...# #...# #.#.# ##.## #...#', X: '#...# .#.#. ..#.. ..#.. .#.#. #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#..', Z: '##### ...#. ..#.. .#... #.... #####', ' ': '.. .. .. .. .. ..', "'": '# # . . . .', '-': '... ... ... ### ... ...', '.': '. . . . . #',
};
const HIGH = 6;

export interface Built { cells: { x: number; y: number }[]; wide: number; high: number }
/** Where its blocks stand; a tall page has one word over the other. Null: a name the blocks have no letters for. */
export function builtOf(text: string, tall: boolean): Built | null {
  const lines = tall ? text.toUpperCase().split(' ') : [text.toUpperCase()], cells: Built['cells'] = [];
  if (![...lines.join('')].every((c) => LETTERS[c])) return null;
  const wides = lines.map((line) => [...line].reduce((sum, c) => sum + LETTERS[c].indexOf(' ') + 1, -1)), wide = Math.max(...wides);
  lines.forEach((line, n) => {
    let x = (wide - wides[n]) / 2;
    for (const c of line) {
      const rows = LETTERS[c].split(' ');
      rows.forEach((row, y) => [...row].forEach((b, i) => { if (b === '#') cells.push({ x: x + i, y: y + n * (HIGH + 1.4) }); }));
      x += rows[0].length + 1;
    }
  });
  return { cells: cells.sort((a, b) => b.y - a.y || a.x - b.x), wide, high: HIGH + (lines.length - 1) * (HIGH + 1.4) };
}

export type Mood = 'won' | 'lost' | 'none';
/** The front of a block and its upper side: eight by eight squares, as in the pictures of the game itself. */
const STUFFS: Record<Mood, { plain: string[]; light: string; dark: string; edge: string; top: string[] }> = {
  won: { plain: ['#f7c52c', '#f2b820', '#ffd64a', '#f7c52c'], light: '#fff0a0', dark: '#c98a14', edge: '#a56a0e', top: ['#ffe98a', '#ffe071', '#fff3b0'] },
  lost: { plain: ['#b4b1c9', '#a9a6bf', '#c0bdd3', '#b4b1c9'], light: '#e4e2ef', dark: '#7f7c9e', edge: '#625f82', top: ['#e4e2ef', '#d6d3e4', '#efedf6'] },
  none: { plain: ['#dcb57c', '#d3aa70', '#e4c08a', '#dcb57c'], light: '#f6dcaa', dark: '#a87a49', edge: '#8a6138', top: ['#f6dcaa', '#eccf9a', '#fbe6bd'] },
};
const CRACKS = ['...#....', '..#.....', '..##....', '....#...', '...#.#..', '..#...#.', '.#......', '........'];
const TOP = 3, N = 8, KINDS = 6;
const INK = '#231a33';

function facesOf(mood: Mood): HTMLCanvasElement | null {
  const c = document.createElement('canvas'), stuff = STUFFS[mood];
  [c.width, c.height] = [N * KINDS, N + TOP];
  const g = c.getContext('2d');
  if (!g) return null;
  const dot = (x: number, y: number, ink: string) => { g.fillStyle = ink; g.fillRect(x, y, 1, 1); };
  for (let k = 0; k < KINDS; k++) for (let x = 0; x < N; x++) {
    for (let y = 0; y < TOP; y++) dot(k * N + x, y, stuff.top[Math.floor(hash(x, y, k, 71) * 3)]);
    for (let y = 0; y < N; y++) {
      const rim = y === 0 || x === 0 ? stuff.light : y === N - 1 || x === N - 1 ? stuff.dark : stuff.plain[Math.floor(hash(x, y, k, 72) * 4)];
      const crack = mood === 'lost' && k % 2 === 1 && CRACKS[k === 3 ? N - 1 - y : y][k === 5 ? N - 1 - x : x] === '#';
      dot(k * N + x, TOP + y, crack ? '#3c3858' : (y === N - 1 && x === N - 1) ? stuff.edge : rim);
    }
  }
  return c;
}

/** Ms from the first block to the last one that lies. */
export const BUILT = 560;
const FALLS = 190;

/** A painter of the words at a time, ms from their coming. `b`: pixels of a block, a multiple of eight where the screen is fine enough. `lamps`: where light falls on them at night, in blocks. */
export function builder({ cells, wide, high }: Built, mood: Mood, b: number, night: boolean, lamps: readonly (readonly [number, number])[]): ((g: CanvasRenderingContext2D, t: number) => void) | null {
  const faces = facesOf(mood), top = (b * TOP) / N, rim = b / N, w = wide * b + 2 * rim;
  if (!faces) return null;
  const blocks = cells.map((c, i) => ({ ...c, kind: Math.floor(hash(i, 3, cells.length) * KINDS), from: (c.x / wide) * 230 + (high - 1 - c.y) * (80 / high) + hash(i, 9) * 40 }));
  return (g, t) => {
    const { width, height } = g.canvas, above = height - high * b - rim;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, width, height);
    g.imageSmoothingEnabled = false;
    const at = blocks.map((c) => { const k = Math.min(1, Math.max(0, (t - c.from) / FALLS)); return { ...c, in: t >= c.from, X: Math.round(rim + c.x * b), Y: Math.round(above + c.y * b - (1 - k * k) * b * 5) }; }).filter((c) => c.in);
    g.fillStyle = INK;
    for (const c of at) g.fillRect(c.X - rim, c.Y - top - rim, b + 2 * rim, b + top + 2 * rim);
    for (const c of at) g.drawImage(faces, c.kind * N, 0, N, TOP, c.X, c.Y - top, b, top);
    for (const c of at) g.drawImage(faces, c.kind * N, TOP, N, N, c.X, c.Y, b, b);
    if (!night) return;
    g.globalCompositeOperation = 'source-atop';
    const dark = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 20; i++) { // dark, but where a torch stands
      const near = Math.max(0, ...lamps.map(([x]) => 1 - Math.abs((i / 20) * wide - x) / (high * 2.4)));
      dark.addColorStop(i / 20, `rgb(36 20 78 / ${(0.26 * (1 - near)).toFixed(2)})`);
    }
    g.fillStyle = dark;
    g.fillRect(0, 0, width, height);
  };
}
