// The doors over her back: ten leaves of steel, two over each bay. Open they stand on the posts, shut they are her armour. As a fight begins they fall one after another from her head to her tail, each on the
// edge of the last one, and with the last she settles; it gets darker in her with every one. When it is won they rise from her tail to her head, and the light falls in again (asked for so, 2026-12-23).
// In dots of her picture. Nothing is imported here, for the sounds take their times from here too.

type Cut = { /** where it is on the sheet: left, top, how wide and how high */ readonly cut: readonly [number, number, number, number] };
type Lies = Cut & { /** its left top corner on her */ readonly at: readonly [number, number] };
/** `flat`: the leaves as they lie when they are shut, from her tail on, where each turns, and to which side it falls, 1 towards her head. `still`: what lies between them, from her tail on: the end over her stem, one over each post, and two over her brow. `upright`: a leaf that stands, one that falls towards her head and one that falls towards her tail, and where it turns. `lean`: so many degrees it leans over then. */
export type Doors = { /** a file of `art/` */ readonly picture: string; readonly lean: number; readonly flat: readonly (Lies & { readonly hinge: readonly [number, number]; readonly way: number })[]; readonly still: readonly Lies[]; readonly upright: readonly (Cut & { readonly hinge: readonly [number, number] })[] };
type Room = { readonly x: number; readonly y: number; readonly wide: number; readonly high: number };

const LEAVES = 10;
/** In seconds: from one leaf to the next, and how long one is on its way. Shut from her head to her tail, each strikes at the end of its way. */
export const SHUTS = { each: 0.1, runs: 0.5 } as const;
/** And open from her tail to her head, lighter. */
export const OPENS = { each: 0.07, runs: 0.42 } as const;
/** When the last of them is where it goes, and when nothing moves any more. */
export const lasts = (shuts: boolean): number => { const { each, runs } = shuts ? SHUTS : OPENS; return (LEAVES - 1) * each + runs; };
export const AFTER = 0.9;

/** So long after the first began this leaf began, or 0 and more before it does: below 0 it still waits. `i`: from her tail on. */
const since = (shuts: boolean, i: number, t: number): number => t - (shuts ? (LEAVES - 1 - i) * SHUTS.each : i * OPENS.each);
const clamp = (v: number): number => Math.min(1, Math.max(0, v)), smooth = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };
const HANGS = 3.4, all = (shuts: boolean, of: (i: number) => number): readonly number[] => Array.from({ length: LEAVES }, (_, i) => of(i));
/** How far each leaf is shut, from her tail on: 0 it stands, 1 it lies. It hangs over, starts slowly and falls the last third, springs up once by a hair, and lies. Open it is quick at first, and quivers as it stands. */
export const shutAt = (shuts: boolean, t: number): readonly number[] => all(shuts, (i) => {
  const s = since(shuts, i, t);
  if (shuts) { const u = clamp(s / SHUTS.runs), back = s - SHUTS.runs; return u < 1 ? (Math.cosh(HANGS * u) - 1) / (Math.cosh(HANGS) - 1) : back < 0.11 ? 1 - 0.035 * Math.sin((Math.PI * back) / 0.11) : 1; }
  const u = clamp(s / OPENS.runs), over = s - OPENS.runs; return u < 1 ? (1 - u) ** 2.4 : over < 0.5 ? -0.03 * Math.exp(-over * 8) * Math.sin(over * 21) : 0;
});
/** The leaf that was struck by the one that fell on its edge trembles, and that one too: how many pixels each is out of its place. */
export const trembleAt = (shuts: boolean, t: number): readonly number[] => all(shuts, (i) => {
  if (!shuts) return 0; const struck = (at: number, much: number): number => (at < 0 || at > 0.4 ? 0 : much * Math.exp(-at * 15) * Math.sin(at * 64));
  const own = since(true, i, t) - SHUTS.runs; return struck(own, 0.9) + struck(own - SHUTS.each, 1.9) + struck(own - 2 * SHUTS.each, 0.7);
});
/** As the last one closes the line all of her settles, once: so many pixels lower. */
export const settles = (t: number): number => { const at = t - lasts(true); return at < 0 || at > AFTER ? 0 : 2.8 * (at / 0.07) * Math.exp(1 - at / 0.07); };
/** How far what lies between the leaves is out, from her tail on: that over a post comes up as the first of its two leaves begins to fall, the two over her brow come out of her head at once, and the end over her stem last of all. */
export const stillAt = (shuts: boolean, t: number, many: number): readonly number[] => Array.from({ length: many }, (_, j) => {
  const i = Math.min(LEAVES - 1, Math.max(0, 2 * (j - 1))), brow = many - 1 - j, wait = j === 0 ? 0.16 : brow === 0 ? 0 : brow === 1 ? 0.07 : 0.04;
  return shuts ? smooth((since(true, i, t) - wait) / 0.3) : 1 - smooth((since(false, i, t) - 0.12 + (brow === 0 ? 0 : 0.04)) / 0.24);
});
/** How much light falls in under each leaf that has just risen: it is bright for a moment, and then as it always is. */
export const lightAt = (shuts: boolean, t: number): readonly number[] => all(shuts, (i) => { if (shuts) return 0; const s = since(false, i, t); return s <= 0 ? 0 : smooth(s / 0.3) * (1 - smooth((s - 0.34) / 0.95)); });
/** A blunt blow knocks the leaf in that it meets, and by less the one that lies against it: in at once, and both spring back past where they lay and settle, the slower the heavier it was (asked for so, 2026-12-23). `leaf`: from her tail on. `t`: seconds since. */
export const knocksFor = (harm: number): number => 0.38 + 0.022 * Math.min(20, harm);
export const knockedAt = (leaf: number, harm: number, t: number): readonly number[] => {
  const u = t / knocksFor(harm), deep = 0.075 + 0.0085 * Math.min(20, harm), IN = 0.08, way = u <= 0 || u >= 1 ? 0 : u < IN ? Math.sin((Math.PI / 2) * (u / IN)) : Math.exp(-4.4 * (u - IN)) * Math.cos(8 * (u - IN)) * (1 - smooth((u - 0.8) / 0.2));
  return all(true, (i) => (i === leaf ? deep * way : /* the other one over the same bay */ i === (leaf ^ 1) ? 0.4 * deep * way : 0));
};
/** The two leaves over a bay rise for what she swallows and fall shut behind it, while all the others lie: `t` seconds after they began, and it is inside after `lead` (asked for so, 2026-12-24). Added to how far they are shut. */
export const GULPS = 1.4;
export const gulpedAt = (leaf: number, t: number, lead: number): readonly number[] => { const u = t / lead, out = -0.94 * smooth((u - 0.1) / 0.32) * (1 - smooth((u - 1) / 0.28) ** 2); return all(true, (i) => (i === leaf || i === (leaf ^ 1) ? out : 0)); };
/** So long after the leaves beside it stand an arm over her back comes up, and it takes so long. */
const COMES = { after: 0.1, runs: 0.42 } as const;
/** How far an arm that stands there has come up, `t` seconds after they began to rise: not at all as long as a leaf beside it is on its way. */
export const grownAt = (t: number, x: number, { flat }: Pick<Doors, 'flat'>): number => { const off = flat.map(({ hinge }) => Math.abs(hinge[0] - x)), near = Math.min(...off) + 30, last = off.reduce((a, d, i) => (d <= near ? i : a), 0); return smooth((t - last * OPENS.each - OPENS.runs - COMES.after) / COMES.runs); };
/** The doors at one moment, `t` seconds after they began. `knocked`: how much farther in than shut a leaf is. */
export type Now = { readonly knocked?: readonly number[]; readonly shut: readonly number[]; readonly tremble: readonly number[]; readonly still: readonly number[]; readonly light: readonly number[] };
export const nowAt = (shuts: boolean, t: number, { still }: Pick<Doors, 'still'>): Now => ({ shut: shutAt(shuts, t), tremble: trembleAt(shuts, t), still: stillAt(shuts, t, still.length), light: lightAt(shuts, t) });

/** As thick as this a leaf is that is seen from its edge, for how broad it lies; and so far on its way it turns its face. */
const THIN = 0.52, TURNS = [0.05, 0.2] as const;
/** Draws them. `px`: how many dots one pixel of the window is. */
export function doors(g: CanvasRenderingContext2D, sheet: CanvasImageSource, { flat, still, upright, lean }: Doors, now: Now, px: number): void {
  // From her head to her tail, so that each lies over the edge of the one before it.
  for (let i = LEAVES - 1, j = still.length - 1; j >= 0 || i >= 0;) {
    // Over her brow two, then by turns two leaves and what is over the post behind them.
    if (j >= 0 && (j >= still.length - 2 || i < 2 * (j - 1) || i < 0)) { cap(j); j--; } else { leaf(i, false); leaf(i, true); i--; }
  }
  function cap(j: number): void {
    const { cut: [x, y, w, h], at: [ax, ay] } = still[j]!, out = now.still[j]!; if (out <= 0) return;
    // It unfolds out of what is beside it, never cut off: up from the foot of its post, or along her back out of the plate before it.
    const along = j === 0 || j >= still.length - 2, [cx, cy] = [ax + w * (along ? 1 : 0.4), ay + h * (along ? 0.4 : 1)];
    g.save(); g.globalAlpha = Math.min(1, 5 * out); g.translate(cx, cy); g.scale(along ? out : 0.8 + 0.2 * out, along ? 0.7 + 0.3 * out : out); g.drawImage(sheet, x, y, w, h, ax - cx, ay - cy, w, h); g.restore();
  }
  /** One leaf: `edge`, as it is seen from its edge, else its face. Both turn on the same hinge and are as long and as thick as one another at each moment. The face is whole from the start, under the edge that goes, so nothing is ever seen through a leaf. */
  function leaf(i: number, edge: boolean): void {
    const how = now.shut[i]! + (now.knocked?.[i] ?? 0), gone = smooth((how - TURNS[0]) / (TURNS[1] - TURNS[0])); if (edge ? gone >= 1 : how <= TURNS[0]) return;
    const { cut: [x, y, w, h], at: [ax, ay], hinge: [hx, hy], way } = flat[i]!, end = [way > 0 ? ax + w : ax, ay + h * (way > 0 ? 0.42 : 0.58)] as const, down = Math.atan2(end[0] - hx, hy - end[1]), up = (way * lean * Math.PI) / 180, broad = Math.sin((Math.PI / 2) * clamp(how));
    const stands = upright[way > 0 ? 0 : 1]!, [ux, uy, uw, uh] = stands.cut, /* so long is what stands, for the length of what lies */ short = stands.hinge[1] / Math.hypot(end[0] - hx, end[1] - hy);
    // The middle of the plate as it lies, over the line from its hinge to its tip.
    const mid = (ax + w / 2 - hx) * Math.cos(down) + (ay + h / 2 - hy) * Math.sin(down), thick = THIN + (1 - THIN) * broad, long = short + (1 - short) * broad;
    g.save(); g.translate(hx, hy + now.tremble[i]! * px); g.rotate(up + (down - up) * how); g.translate(mid * broad, 0);
    if (edge) { g.globalAlpha = 1 - gone; g.scale(thick / THIN, long / short); g.drawImage(sheet, ux, uy, uw, uh, -stands.hinge[0], -stands.hinge[1], uw, uh); }
    else { g.scale(thick, long); g.translate(-mid, 0); g.rotate(-down); g.drawImage(sheet, x, y, w, h, ax - hx, ay - hy, w, h); }
    g.restore();
  }
}

/** Light comes from the upper left: so far to the right it falls for each dot it falls down. And so soft is the edge of it. */
const SLANT = 0.5, SOFT = 16;
/** What the doors do to the light in her: under each leaf that lies it is darker, and where one has just risen a shaft of light falls in. `hers`: the picture of what she carries; the light makes that brighter and leaves what is empty dark. `bays`: from her tail on, the upper half of each and the lower one. Over what she carries, and behind her hide. */
export function shades(g: CanvasRenderingContext2D, hers: CanvasImageSource, bays: readonly (readonly [Room, Room])[], now: Now): void {
  bays.forEach(([high, low], n) => {
    const left = high.x - high.wide / 2, top = high.y - high.high / 2, foot = top + high.high, over = SLANT * high.high, [a, b] = [clamp(now.shut[2 * n]!), clamp(now.shut[2 * n + 1]!)], [p, q] = [now.light[2 * n]!, now.light[2 * n + 1]!];
    /** What is under the leaf by her tail, and what is under the other one: the line between them is as steep as the light, and soft. */
    const halves = (css: string, first: number, second: number): CanvasGradient => { const long = Math.hypot(1, SLANT), [nx, ny] = [SOFT / long, (-SLANT * SOFT) / long], [mx, my] = [high.x, top + high.high / 2], s = g.createLinearGradient(mx - nx, my - ny, mx + nx, my + ny); s.addColorStop(0, `rgba(${css},${first})`); s.addColorStop(1, `rgba(${css},${second})`); return s; };
    const down = (css: string, stops: readonly number[]): CanvasGradient => { const s = g.createLinearGradient(0, top, 0, foot); stops.forEach((v, i) => s.addColorStop(i / (stops.length - 1), `rgba(${css},${v})`)); return s; };
    const fill = (css: string | CanvasGradient, how: GlobalCompositeOperation = 'source-over', much = 1): void => { g.globalCompositeOperation = how; g.globalAlpha = much; g.fillStyle = css; g.fillRect(left, top, high.wide, high.high); };
    g.save(); g.beginPath(); g.rect(left, top, high.wide, high.high); g.clip();
    if (p + q > 0) {
      const all = (much: number): void => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = much; g.drawImage(hers, 0, 0, g.canvas.width, g.canvas.height); g.restore(); };
      all(1); g.globalCompositeOperation = 'lighter'; all(0.6); fill(halves('0,0,0', p, q), 'destination-in'); fill(down('0,0,0', [0, 0.25, 0.75]), 'destination-out');
      // What is in the air is seen in it a little.
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const wide = high.wide * 0.42, far = wide / (1 + SLANT * SLANT);
      for (const [x, lit] of [[left - over * 0.2, p], [high.x - over * 0.2, q]] as const) { const beam = g.createLinearGradient(x, top, x + far, top - SLANT * far); for (const [at, v] of [[0, 0], [0.3, 0.16], [0.7, 0.12], [1, 0]] as const) beam.addColorStop(at, `rgba(255,226,216,${v * lit})`); g.fillStyle = beam; g.beginPath(); g.moveTo(x, top); g.lineTo(x + wide, top); g.lineTo(x + wide + over, foot); g.lineTo(x + over, foot); g.fill(); }
    }
    const least = Math.min(a, b); if (least > 0) fill(down('9,2,13', [0.62, 0.36, 0.2]), 'source-over', least);
    if (Math.abs(a - b) > 0.01) fill(halves('9,2,13', 0.42 * (a - least), 0.42 * (b - least)));
    g.restore();
    if (a + b > 0) { g.globalAlpha = (a + b) / 2; g.fillStyle = 'rgba(9,2,13,.2)'; g.fillRect(low.x - low.wide / 2, low.y - low.high / 2, low.wide, low.high); g.globalAlpha = 1; }
  });
}
