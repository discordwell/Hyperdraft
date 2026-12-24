import { type Cut, type Hangs, type V3, along, mix, step } from './flesh.ts';

// The Doorman's head, cap and collar, unchanged on top of what he has come to be (2026-12-24, after the pages he is painted on):
// a long pale face with a long nose and a thin shut smile, eyes that are only light, ginger hair in waves, and the cap of a
// porter with its gold ring. In heads of ten: his chin at 0, the top of his skull at 10, his face at +z.
const { sin, cos, max, min, abs, exp, PI } = Math;
const TAU = 2 * PI;

const SKIN: V3 = [.88, .53, .35], RED: V3 = [.42, .055, .012], HAIR: V3 = [.50, .115, .022], CLOTH: V3 = [.155, .009, .020], GOLD: V3 = [.78, .42, .085];
const times = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];
/** What is dull, what is skin, and what is gold. */
const DULL: V3 = [-.7, .05, -.5], FLESH: V3 = [-.1, .10, -.5], METAL: V3 = [.72, .14, 0];
const near = (x: number, at: number, wide: number): number => exp(-(((x - at) / wide) ** 2));

/** Cuts his head. `white` is a place of its picture that has no pattern on it. */
export function porter(cut: Cut, white: readonly [number, number, number, number]): void {
  const on: Hangs = [[0, 1]];
  // His face and skull: narrow, with a long jaw.
  const skull = [[-.05, .25, .3, 1.3], [.25, .95, .9, 1.5], [1, 1.45, 1.75, 1.1], [2, 1.9, 2.45, .65], [3.4, 2.38, 3.0, .25], [5, 2.7, 3.25, .05], [6.6, 2.9, 3.4, -.1], [8, 2.85, 3.35, -.25], [9.2, 2.2, 2.6, -.4], [10, .3, .4, -.5]] as const, here: number[] = [];
  cut.sheet(44, 40, (u, v) => {
    const up = 10.05 - 10.1 * u, a = v * TAU, s = sin(a), c = cos(a), end = u === 0 || u === 1 ? 0 : 1;
    along(skull, up, here);
    const x = s * here[0]! * end, front = max(0, c), side = abs(x);
    let z = c * here[1]! * end + here[2]!;
    if (c > 0) {
      const f = front ** .5;
      // A long nose, thin on its bridge; the brows over it; the hollows of the eyes; cheekbones; the two lips and the groove between them; a chin.
      z += f * (1.95 * near(x, 0, .34 + .30 * step(5.8, 3.8, up)) * step(6.4, 4.05, up) * step(3.4, 3.85, up) + .34 * near(up, 6.35, .45) * near(side, 1.25, 1.1) - .62 * near(up, 5.45, .62) * near(side, 1.28, .72) + .32 * near(up, 4.2, .8) * near(side, 2.0, .7));
      z += f * (.13 * near(up, 2.52, .20) + .16 * near(up, 2.02, .24)) * near(x, 0, .9) - f * .14 * near(up, 2.26 + .16 * x * x, .09) * near(x, 0, 1.3) + f * .34 * near(up, .65, .5) * near(x, 0, .8) - f * .16 * near(up, 1.45, .3) * near(x, 0, .9);
    }
    return [x, up, z];
  }, on, { uv: white, coat: FLESH, tint: (_u, _v, p) => {
    const [x, up, z] = p, side = abs(x), front = step(0, 1.2, z), lips = near(up, 2.28, .30) * near(x, 0, 1.0) * front, line = near(up, 2.26 + .16 * side * side, .06) * near(x, 0, 1.2) * front, cheek = near(up, 3.7, .8) * near(side, 1.9, .7) * front, hollow = near(up, 5.45, .5) * near(side, 1.28, .7) * front, stubble = front * near(up, 1.2, 1) * .1, nose = near(up, 3.9, .4) * near(x, 0, .6) * front;
    const k = 1 - .45 * hollow - .7 * line - .28 * step(.5, -.4, up) - stubble;
    return [SKIN[0] * k * (1 + .04 * cheek), SKIN[1] * k * (1 - .20 * cheek - .28 * lips - .14 * nose), SKIN[2] * k * (1 - .22 * cheek - .28 * lips - .16 * nose)];
  } });
  // His neck, and his ears.
  cut.sheet(6, 14, (u, v) => { const y = 1.7 - 5.2 * u, a = v * TAU, r = 1.42 + .3 * step(.5, 1, u); return [sin(a) * r, y, cos(a) * r - .1]; }, on, { uv: white, coat: FLESH, tint: u => times(SKIN, .62 + .1 * u) });
  for (const side of [-1, 1]) cut.cord([[side * 2.5, 5.7, .1, .35], [side * 3.05, 5.6, -.25, .42], [side * 3.15, 4.7, -.2, .36], [side * 2.75, 3.9, .15, .30], [side * 2.5, 4.1, .2, .1]], 9, 6, on, { uv: white, coat: FLESH, tint: () => times(SKIN, .82) });
  // His eyes have no pupils, only light; a lid over each, and a brow that is a little raised.
  for (const side of [-1, 1]) {
    cut.sheet(3, 12, (u, v) => { const a = v * TAU, r = u; return [side * 1.18 + cos(a) * r * .62, 5.42 + sin(a) * r * .215 * (1 - .3 * cos(a) * side) + .06 * cos(a) * side, 2.62 + .26 * (1 - r * r) - .13 * abs(cos(a) * r) * (cos(a) * side > 0 ? 2 : 0)]; }, on, { uv: white, coat: [0, 1.2, -1], tint: () => [.50, .88, 1] });
    cut.cord([[side * .46, 5.50, 2.86, .06], [side * .9, 5.80, 2.98, .17], [side * 1.5, 5.82, 2.86, .18], [side * 2.06, 5.50, 2.42, .06]], 8, 5, on, { uv: white, coat: FLESH, tint: () => times(SKIN, .66) });
    cut.cord([[side * .48, 6.22, 3.12, .10], [side * 1.0, 6.62, 3.24, .23], [side * 1.7, 6.74, 2.92, .20], [side * 2.45, 6.42, 2.18, .05]], 9, 5, on, { uv: white, coat: DULL, tint: () => RED });
  }
  // Ginger hair: a cap of it to the nape, and thick waves out from under the hat.
  cut.sheet(14, 30, (u, v) => { const a = v * TAU, s = sin(a), c = cos(a), up = 9.6 - (c > .2 ? 2.6 + .7 * abs(s) : 6.4 - 3.3 * step(-.2, .35, c)) * u, l = Math.sqrt(max(0, 1 - ((up - 5) / 5.4) ** 2)), wave = .10 * sin(a * 11 + up * 1.7) + .07 * sin(a * 17 - up * 2.3); return [s * (3.35 * min(1, l + .42) + wave), up, c * (3.75 * min(1, l + .42) + wave) - .35]; }, on, { uv: white, coat: DULL, both: true, tint: (u, v) => times(HAIR, .72 + .34 * sin(v * TAU * 14 + u * 5) ** 2) });
  const locks: readonly (readonly (readonly [number, number, number, number])[])[] = [
    [[.6, 8.2, 2.9, .5], [-1.1, 8.5, 3.5, .85], [-2.6, 7.9, 3.0, .85], [-3.5, 6.9, 1.9, .6], [-3.3, 6.0, 1.7, .1]], [[1.2, 8.0, 2.9, .4], [2.3, 8.1, 2.7, .75], [3.3, 7.2, 1.7, .7], [3.4, 6.1, .9, .5], [3.1, 5.2, .9, .08]],
    [[-.3, 8.4, 3.0, .4], [-1.9, 9.0, 3.2, .7], [-3.6, 8.5, 2.2, .75], [-4.2, 7.3, 1.2, .5], [-3.8, 6.4, 1.1, .08]], [[-3.0, 7.8, 0, .5], [-3.8, 6.9, -.6, .8], [-3.6, 5.6, -1.2, .7], [-2.9, 4.4, -1.8, .4], [-2.6, 3.6, -1.7, .06]],
    [[3.0, 7.8, 0, .5], [3.8, 6.8, -.6, .8], [3.6, 5.4, -1.2, .7], [2.9, 4.2, -1.8, .4], [2.6, 3.5, -1.7, .06]], [[-1.4, 6.6, -3, .5], [-1.6, 5.2, -3.7, .8], [-1.2, 3.8, -3.3, .6], [-1.4, 2.9, -2.9, .08]], [[1.4, 6.6, -3, .5], [1.6, 5.2, -3.7, .8], [1.2, 3.8, -3.3, .6], [1.4, 2.9, -2.9, .08]],
  ];
  for (const [n, line] of locks.entries()) cut.cord(line, 13, 8, on, { uv: white, coat: DULL, tint: (u, v) => times(HAIR, .62 + .55 * abs(sin(v * TAU * 1.5 + u * 3 + n))) });
  // The cap: a round low box, gold round both its edges, the ring of a key on its front. It sits a little to one side.
  const cap = (up: number, r: number): ((v: number) => V3) => v => { const a = v * TAU, x = sin(a) * r, z = cos(a) * r - .5; return [x + .35 + .10 * up, 8.3 + up + .13 * x - .07 * z, z]; };
  const wall = [[0, 3.05], [.12, 3.2], [2.9, 3.32], [3.05, 3.2], [3.15, 0]] as const;
  cut.sheet(4, 30, (u, v) => { const [up, r] = wall[4 - Math.round(u * 4)]!; return cap(up, r)(v); }, on, { uv: [0, 0, 1.2, .3], coat: DULL, tint: u => times(CLOTH, u === 0 ? 1.1 : 1) });
  for (const [low, high] of [[-.04, .62], [2.62, 3.12]] as const) cut.sheet(4, 30, (u, v) => cap(mix(high, low, u), 3.26 + .16 * sin(PI * u) + .08)(v), on, { uv: white, coat: METAL, tint: u => times(GOLD, .75 + .4 * sin(PI * u)) });
  for (const r of [.62, .28]) cut.cord(Array.from({ length: 13 }, (_, k) => { const a = k / 12 * TAU; return [.52 + sin(a) * r, 10.0 + cos(a) * r, 3.12 + .06, r === .62 ? .17 : .06] as const; }), 24, 6, on, { uv: white, coat: METAL, tint: () => GOLD });
}
/** His collar, which stays on his shoulders: stiff, high, gold along its edge, open in front by a finger. */
export function collared(cut: Cut, white: readonly [number, number, number, number]): void {
  cut.sheet(8, 26, (u, v) => { const a = .16 + v * (TAU - .32), up = mix(.55, -3.3, u) - .55 * (1 + cos(a)) / 2, r = mix(2.35, 2.75, u) + .25 * step(.3, 0, u); return [sin(a) * r, up, cos(a) * r - .15]; }, [[0, 1]], { uv: white, coat: DULL, both: true, tint: u => times(u < .18 || u > .9 ? GOLD : CLOTH, u < .18 || u > .9 ? .8 : 1.2) }, false);
}
