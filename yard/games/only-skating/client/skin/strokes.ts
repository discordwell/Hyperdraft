// The tracks her wheels leave on Lord Alabaster's floor, a stroke a trick (spots/pool.ts; painted: cutouts/pool.ts).

/** What her two wheels leave of a trick, run along from 0 to 1: how far across (-1 to 1) and how far up (0 to 1). */
export const TRACK = {
  arch: (t) => [t*2-1, Math.sin(Math.PI*t)*(1-.35*(t*2-1))],
  ess: (t) => [t*2-1, t+.3*Math.sin(t*2*Math.PI)],
  ring: (t) => [Math.cos(t*5.6-2.2), .5+.5*Math.sin(t*5.6-2.2)],
  slash: (t) => [t*2-1, t*t],
  swoop: (t) => (t<.72 ? [-1+t/.72*1.75, .3*(t/.72)**2.4] : [.75+.25*Math.sin((t-.72)/.28*Math.PI/2), .3+(t-.72)/.28*.7]),
  turn: (t) => (t<.5 ? [-1+1.15*Math.sqrt(t*2), (t*2)**1.5] : [.15+.85*(t*2-1), 1-.8*(t*2-1)**.7]),
} satisfies Record<string, (t: number) => readonly [number, number]>;
/**
 * Every trick's own stroke, in the order she does them: its shape, where across the picture, its foot from the middle, half
 * its width (less than nothing: the other way round) and its height. The first dozen lie where nobody stands, up the far
 * wall and over the flat between the plates and the LAND buttons; the rest go where they can. As many as the floor has
 * room for (mechanics/line/spots-bosses.ts `FLOOR_HOLDS`).
 */
export const STROKES: readonly (readonly [keyof typeof TRACK, number, number, number, number])[] = [
  ['arch', .632, -72, 72, 92], ['ess', .338, -85, 62, 90], ['slash', .627, -190, 88, 72], ['ring', .957, -42, 48, 82],
  ['swoop', .335, -205, -84, 88], ['turn', .782, -66, 60, 88], ['slash', .955, -205, -66, 74], ['arch', .507, -74, -66, 104],
  ['ess', .705, -70, -68, 84], ['swoop', .57, -78, 62, 88], ['slash', .468, -200, -62, 66], ['arch', .885, -66, 66, 104],
  ['swoop', .768, -196, -74, 74], ['ring', .55, -170, 58, 62], ['arch', .7, -182, 74, 70], ['turn', .6, -30, 62, 84],
  ['slash', .83, -78, 70, 90], ['ess', .6, -150, 84, 52], ['ring', .665, -30, 44, 70], ['swoop', .925, -120, 70, 80],
  ['arch', .37, -60, 56, 84], ['slash', .74, -100, 90, 60], ['turn', .535, -120, 74, 70], ['arch', .81, -170, -84, 72],
];
/** Half a wheel's track, half the way between the two, and how many pieces one is laid in. */
export const WHEEL = 7.5, AXLE = 13, PIECES = 14;
