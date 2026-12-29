/** Words cut from glass and leaded, and the plain panes that hang under them: the last page of a match (`Ending.tsx`). */
import { Cartoon, cut, glow, poly, ramp, type Colour } from '../glass/draw';
import { glaze, type Glass } from '../glass/glaze';
import font from '../glass/letters.json';

/** The day falls through a match that was won; a lost one hangs in the night, and one that nobody won between them. `sun`, `moon`: whose turn begins, in the glass of the great disc. */
export type Mood = 'won' | 'lost' | 'none' | 'sun' | 'moon';
const letters = font.letters as unknown as Record<string, [number, string]>, kern = font.kern as Record<string, number>;

const HUES: Record<Mood, { ground: Colour[]; letter: Colour[]; fillet: Colour; bead: Colour; flame: Colour; pane: Colour; bar: Colour }> = {
  won: { ground: ['#e0304a', '#b8142e', '#8a0f28'], letter: ['#fff6cf', '#ffdf72', '#fcb12a'], fillet: '#ffe3a0', bead: '#1d50b8', flame: '#ffc23c', pane: '#e3b45c', bar: '#a3122b' },
  lost: { ground: ['#3b6cb0', '#23498f', '#182c66'], letter: ['#f4fbff', '#c9e4f4', '#8fbfe0'], fillet: '#cfe3f0', bead: '#4a5c7c', flame: '#4e5f85', pane: '#7f9cba', bar: '#23498f' },
  sun: { ground: ['#e07a1c', '#b04a12', '#76290c'], letter: ['#fffef4', '#fff2c0', '#ffdc7a'], fillet: '#ffe9a6', bead: '#a3122b', flame: '#ffc23c', pane: '#e3b45c', bar: '#a3122b' },
  moon: { ground: ['#4d86d6', '#2a55a8', '#1b3476'], letter: ['#f6fbff', '#d6e9fa', '#a5cdf0'], fillet: '#cfe3f0', bead: '#1a2c5c', flame: '#8cc4ff', pane: '#7f9cba', bar: '#23498f' },
  none: { ground: ['#5b9c86', '#3d7d6b', '#2a5a50'], letter: ['#fbfff4', '#dcefd6', '#b9d9b0'], fillet: '#e6efd6', bead: '#4a5c7c', flame: '#8fb8a0', pane: '#a9c4a2', bar: '#2f6456' },
};

/** The path of a letter, moved and made larger or smaller. */
const placed = (d: string, x: number, y: number, s: number) => {
  let n = 0;
  return d.replace(/-?\d*\.?\d+/g, (v) => (Number(v) * s + (n++ % 2 ? y : x)).toFixed(1));
};
const flame = (x: number, y: number, s: number) =>
  `M${x} ${y - 17 * s}C${x + 3 * s} ${y - 8 * s} ${x + 10 * s} ${y - 3 * s} ${x + 9 * s} ${y + 5 * s}C${x + 8 * s} ${y + 13 * s} ${x - 8 * s} ${y + 13 * s} ${x - 9 * s} ${y + 5 * s}C${x - 10 * s} ${y - 2 * s} ${x - 2 * s} ${y - 7 * s} ${x} ${y - 17 * s}Z`;

/** `w` by `h` in units of the layout, `k` pixels in a unit. Under the words nine fires, which burn or have gone out. */
export function words(text: string, mood: Mood, w: number, h: number, k: number): Glass {
  const c = HUES[mood], small = w < 500, rise = h * 0.13, foot = small ? Math.min(24, h * 0.19) : 50, room = small ? Math.min(26, h * 0.2) : 52; // in a low one the letters keep the room
  const a = new Cartoon(w, h, { c: glow(w / 2, h * 0.95, w * 0.52, c.ground), cut: cut.rays(w / 2, h * 1.5, 46, 0, [h * 0.95, h * 1.28]), v: 0.1, sun: [w / 2, h * 0.5] });
  const known = [...text].map((ch) => (letters[ch] ? ch : ' ')), ends: number[] = [];
  let long = 0;
  known.forEach((ch, i) => { long += letters[ch][0] + (kern[(known[i - 1] ?? '') + ch] ?? 0) + (i ? 5 : 0); ends.push(long); });
  const s = Math.min((w - (small ? 44 : 120)) / long, (h - rise - foot - room) / 112), left = (w - long * s) / 2, base = h - foot - room * (small ? 0.54 : 0.5) - (h - rise - foot - room - 112 * s) / 2;
  known.forEach((ch, i) => {
    const [wide, d] = letters[ch], x = left + (ends[i] - wide) * s;
    if (d) a.s(placed(d, x, base, s), (_x, y) => ramp(c.letter, (y - base + 100 * s) / (110 * s)), { cut: cut.bands(0.5 + (i % 3) * 0.16, 46 * s, 3, 40), v: 0.09 });
  });
  const step = Math.min((w - 90) / 9, 74);
  for (let i = 0; i < 9; i++) {
    const x = w / 2 + (i - 4) * step, y = h - foot * 0.72;
    a.s(flame(x, y, foot / 29), c.flame, { v: 0.05 });
  }
  return glaze(a, w * k, h * k, { frame: 'arch', rise: rise * k, unit: (small ? 1.15 : 2.1) * k, came: 3, fillet: small ? 4 : 5, filletColor: c.fillet, bead: c.bead, lead: 1.5 });
}

/** A plain pane to write on, leaded at each of `at`; or the one that is pressed, `key` a small one of them, with no jewel in it. */
export function plain(of: 'pane' | 'bar' | 'key', mood: Mood, w: number, h: number, k: number, at: readonly number[] = []): Glass {
  const c = HUES[mood], a = new Cartoon(w, h, { c: c[of === 'pane' ? of : 'bar'], v: 0.05, cut: (x, y) => at.filter((a) => x > a + (h / 2 - y) * 0.06).length, sun: [w / 2, h * 0.3] });
  if (of === 'bar' && w > 120) { // a jewel at each end, where its word leaves the room
    const r = Math.min(h * 0.17, w * 0.04), end = r * 2.47;
    for (const x of [end, w - end]) a.s(poly([x, h / 2 - r * 1.5], [x + r, h / 2], [x, h / 2 + r * 1.5], [x - r, h / 2]), c.fillet);
  }
  return glaze(a, w * k, h * k, { unit: (w < 500 ? 1.5 : 2.1) * k, came: 2.4, fillet: of === 'pane' ? 3 : 0, filletColor: c.fillet, bead: c.bead });
}
