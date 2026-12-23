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
/** The doors at one moment, `t` seconds after they began. */
export type Now = { readonly shut: readonly number[]; readonly tremble: readonly number[]; readonly still: readonly number[]; readonly light: readonly number[] };
export const nowAt = (shuts: boolean, t: number, { still }: Pick<Doors, 'still'>): Now => ({ shut: shutAt(shuts, t), tremble: trembleAt(shuts, t), still: stillAt(shuts, t, still.length), light: lightAt(shuts, t) });

/** Draws them. `px`: how many dots one pixel of the window is. */
export function doors(g: CanvasRenderingContext2D, sheet: CanvasImageSource, { flat, still, upright, lean }: Doors, now: Now, px: number): void {
  // From her head to her tail, so that each lies over the edge of the one before it.
  for (let i = LEAVES - 1; i >= 0; i--) if (now.shut[i]! < 0.999) leaf(i, true);
  for (let i = LEAVES - 1, j = still.length - 1; j >= 0 || i >= 0;) {
    // Over her brow two, then by turns two leaves and what is over the post behind them.
    if (j >= 0 && (j >= still.length - 2 || i < 2 * (j - 1) || i < 0)) { cap(j); j--; } else { leaf(i, false); i--; }
  }
  function cap(j: number): void {
    const { cut: [x, y, w, h], at: [ax, ay] } = still[j]!, out = now.still[j]!; if (out <= 0) return;
    // It slides out of what is beside it: up out of its post, or along her back from under the plate before it.
    const along = j === 0 || j >= still.length - 2;
    g.save(); g.beginPath(); g.rect(ax, ay - 4, w, h + 8); g.clip(); g.drawImage(sheet, x, y, w, h, ax + (along ? w * (1 - out) : 0), ay + (along ? 0 : h * (1 - out)), w, h); g.restore();
  }
  /** One leaf: `stands`, as far as it is still seen from its edge, else its face. Both turn on the same hinge and are as thick as one another at each moment, so that the one becomes the other as it falls. */
  function leaf(i: number, edge: boolean): void {
    const { cut: [x, y, w, h], at: [ax, ay], hinge: [hx, hy], way } = flat[i]!, how = now.shut[i]!, seen = Math.min(1, Math.max(0, (how - 0.12) / 0.38)), face = seen * seen * (3 - 2 * seen);
    const end = [way > 0 ? ax + w : ax, ay + h * (way > 0 ? 0.42 : 0.58)] as const, down = Math.atan2(end[0] - hx, hy - end[1]), up = (way * lean * Math.PI) / 180, turn = up + (down - up) * how, broad = Math.min(1, Math.max(0, how));
    const stands = upright[way > 0 ? 0 : 1]!, [ux, uy, uw, uh] = stands.cut;
    // The middle of the plate as it lies, over the line from its hinge to its tip.
    const mid = (ax + w / 2 - hx) * Math.cos(down) + (ay + h / 2 - hy) * Math.sin(down), thick = 0.52 + 0.48 * broad;
    g.save(); g.translate(0, now.tremble[i]! * px);
    if (edge) { if (face >= 1) return void g.restore(); g.translate(hx, hy); g.rotate(turn); g.translate(mid * broad, 0); g.scale(1 + 0.9 * broad, 1 + 0.16 * broad); g.globalAlpha = how < 0.12 ? 1 : 1 - face ** 3; g.drawImage(sheet, ux, uy, uw, uh, -stands.hinge[0], -stands.hinge[1], uw, uh); }
    else if (face > 0) { g.translate(hx, hy); g.rotate(turn); g.translate(mid * broad, 0); g.scale(thick, 1); g.translate(-mid, 0); g.rotate(-down); g.globalAlpha = face; g.drawImage(sheet, x, y, w, h, ax - hx, ay - hy, w, h); }
    g.restore();
  }
}

/** Light comes from the upper left: so far to the right it falls for each dot it falls down. */
const SLANT = 0.5;
/** What the doors do to the light in her: under each leaf that lies it is darker, and where one has just risen a shaft of light falls in. `bays`: from her tail on, the upper half of each and the lower one. Over what she carries, and behind her hide. */
export function shades(g: CanvasRenderingContext2D, bays: readonly (readonly [Room, Room])[], now: Now): void {
  bays.forEach(([high, low], n) => {
    const [a, b] = [Math.min(1, Math.max(0, now.shut[2 * n]!)), Math.min(1, Math.max(0, now.shut[2 * n + 1]!))], left = high.x - high.wide / 2, right = left + high.wide, top = high.y - high.high / 2 - 30, foot = high.y + high.high / 2, mid = high.x - 15 * SLANT, over = SLANT * (foot - top);
    const under = (first: boolean): void => { g.beginPath(); if (first) { g.moveTo(left, top); g.lineTo(mid, top); g.lineTo(mid + over, foot); g.lineTo(left, foot); } else { g.moveTo(mid, top); g.lineTo(right, top); g.lineTo(right, foot); g.lineTo(mid + over, foot); } g.closePath(); };
    const least = Math.min(a, b), dark = g.createLinearGradient(0, top + 30, 0, foot); dark.addColorStop(0, 'rgba(9,2,13,.62)'); dark.addColorStop(0.45, 'rgba(9,2,13,.34)'); dark.addColorStop(1, 'rgba(9,2,13,.2)'); g.fillStyle = dark;
    if (least > 0) { g.globalAlpha = least; g.fillRect(left, top, right - left, foot - top); }
    if (Math.abs(a - b) > 0.01) { g.globalAlpha = Math.abs(a - b); under(a > b); g.fill(); }
    if (a + b > 0) { g.globalAlpha = (a + b) / 2; g.fillStyle = 'rgba(9,2,13,.2)'; g.fillRect(low.x - low.wide / 2, low.y - low.high / 2, low.wide, low.high); }
    for (const first of [true, false]) { const lit = now.light[2 * n + (first ? 0 : 1)]!; if (lit <= 0) continue; const shaft = g.createLinearGradient(0, top + 20, 0, foot + 8); shaft.addColorStop(0, 'rgba(255,232,222,.52)'); shaft.addColorStop(1, 'rgba(255,214,206,.08)'); g.globalAlpha = lit; g.globalCompositeOperation = 'lighter'; g.fillStyle = shaft; under(first); g.fill(); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1;
  });
}
