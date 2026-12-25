/** The leaders' reliefs are made in the browser: no picture that is made out of a card's painting lies here. */
import { expect, it } from 'vitest';
import { carve } from './carve';

/** Every file here that is no code, and where it comes from. A painting of a card, and whatever is made out of one, is fetched or made by the browser
 *  (src/server/pictures.py): it never gets a line here. */
const OURS = [
  './court.webp', './court-phone.webp', './grain.webp', // drawn by scripts/yugioh/court.mjs
  './nib.woff2', // the letters: scripts/yugioh/nib.py
  ...['burn', 'dragon', 'goat', 'monarch', 'warrior'].map((deck) => `./reliefs/figure-${deck}.webp`), // an outline: one colour, and how much of him is there
];

it('holds no picture that is made out of a painting', () => {
  expect(Object.keys(import.meta.glob(['./**/*', '!./**/*.{ts,tsx,css,json}'])).sort()).toEqual([...OURS].sort());
});

it('is light on the side of the sun and dark on the other, whatever colour he has, and is nothing beside him', () => {
  const n = 96, half = n / 2, round = (paint: number) => {
    const px = new Uint8ClampedArray(n * n * 4);
    for (let i = 0; i < n * n; i++) px.set([paint, paint, paint, Math.hypot((i % n) - half, Math.floor(i / n) - half) < 30 ? 255 : 0], i * 4);
    carve(px, n);
    return (x: number, y: number) => { const at = ((half + y) * n + half + x) * 4; return { light: px[at] > 200, much: px[at + 3] }; };
  };
  for (const paint of [20, 235]) {
    const at = round(paint);
    expect(at(-17, -20)).toMatchObject({ light: true }); // the sun stands at the upper left
    expect(at(17, 20)).toMatchObject({ light: false });
    for (const [x, y] of [[-17, -20], [17, 20]]) expect(at(x, y).much).toBeGreaterThan(20);
    expect(at(-44, -44).much).toBe(0);
  }
});
