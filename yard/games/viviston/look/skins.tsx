// The hands of a dock are the hands of the people who work there, and each has a skin of its own (asked for so, 2026-12-23).
// They are painted once, in the skin of hers: here the skin in such a picture is given another colour, light for light, and the metal in it stays.
import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { clamp, hash } from './art.ts';
import { fetched } from './fetched.ts';

type Rgb = readonly [number, number, number];
/** In shadow, between, and in the light. `spots`: how many for each 100 by 100 dots of skin, how large, and how much darker. */
type Tone = { readonly ramp: readonly [Rgb, Rgb, Rgb]; readonly spots?: { readonly many: number; readonly r: readonly [number, number]; readonly dark: number } };
const TONES = {
  deep: { ramp: [[36, 20, 20], [98, 60, 46], [158, 110, 86]] },
  freckled: { ramp: [[150, 84, 66], [234, 182, 152], [252, 226, 204]], spots: { many: 46, r: [1.4, 3.2], dark: 0.24 } },
  brown: { ramp: [[70, 40, 28], [150, 98, 66], [206, 154, 114]] },
  pale: { ramp: [[150, 108, 104], [230, 200, 186], [253, 238, 226]] },
  olive: { ramp: [[100, 64, 48], [198, 148, 114], [234, 196, 164]] },
  old: { ramp: [[104, 74, 62], [204, 168, 144], [240, 216, 194]], spots: { many: 1.1, r: [5, 12], dark: 0.15 } },
  umber: { ramp: [[52, 28, 22], [124, 76, 52], [182, 128, 94]] },
} as const satisfies Readonly<Record<string, Tone>>;
export type Skin = keyof typeof TONES;
/** As they stand side by side: nobody is like the next. */
export const SKINS: readonly Skin[] = ['deep', 'freckled', 'brown', 'pale', 'umber', 'old', 'olive'];
/** Whose hand stands first at this dock: at every one it is somebody else's. */
export const firstOf = (act: number, at: string): number => Math.floor(hash(`${act}:${at}`) * SKINS.length);

/** How light the painted skin is in shadow, between, and in the light; and from which redness on it is skin: grey metal is all below, there is hardly a dot between. */
const LIGHT = [0.30, 0.62, 0.82] as const, RED = [40, 56] as const;
/** Blood, and what has dried of it, is as red but far darker than skin, and leans to blue: it keeps its colour in every hand (a drop went brown, 2026-12-23). So much of a dot is blood. */
const bloody = (r: number, g: number, b: number): number => clamp((0.42 - g / Math.max(1, r)) / 0.05) * clamp((b / Math.max(1, g) - 1.2) / 0.06) * clamp(Math.max((130 - r) / 20, (0.2 - g / Math.max(1, r)) * 50));
/** Nor is a container, a wreck or sap in such a hand, though it is as red as skin: olive, yellow and orange have far less blue than green in them (skin at most 0.3 of its red, those from 0.4 on), and a red container has hardly any green. So much of a dot may be skin. */
const fleshy = (r: number, g: number, b: number): number => clamp((0.4 - (g - b) / Math.max(1, r)) / 0.1) * clamp((g / Math.max(1, r) - 0.3) / 0.1);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
function ramp([dark, mid, light]: Tone['ramp'], v: number, i: 0 | 1 | 2): number {
  return v <= LIGHT[0] ? dark[i] * (v / LIGHT[0]) : v <= LIGHT[1] ? mix(dark[i], mid[i], (v - LIGHT[0]) / (LIGHT[1] - LIGHT[0])) : mix(mid[i], light[i], Math.min(1.15, (v - LIGHT[1]) / (LIGHT[2] - LIGHT[1])));
}
function dress(im: HTMLImageElement, tone: Tone): HTMLCanvasElement {
  const w = im.naturalWidth, h = im.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const all = g.getImageData(0, 0, w, h), p = all.data, skin = new Uint8Array(w * h);
  for (let n = 0, i = 0; n < skin.length; n++, i += 4) {
    if (p[i + 3] === 0) continue; const r = p[i]!, gr = p[i + 1]!, b = p[i + 2]!, m = clamp((r - b - RED[0]) / (RED[1] - RED[0])) * (1 - bloody(r, gr, b)) * fleshy(r, gr, b); if (m === 0) continue;
    const v = (0.3 * r + 0.59 * gr + 0.11 * b) / 255; skin[n] = Math.round(m * 255); p[i] = mix(r, ramp(tone.ramp, v, 0), m); p[i + 1] = mix(gr, ramp(tone.ramp, v, 1), m); p[i + 2] = mix(b, ramp(tone.ramp, v, 2), m);
  }
  if (tone.spots !== undefined) {
    // Always the same ones: a small dice of its own.
    let seed = w * 7919 + h; const dice = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, { many, r: [least, most], dark } = tone.spots;
    for (let k = Math.round((many * w * h) / 10000); k > 0; k--) {
      const x = dice() * w, y = dice() * h, r = mix(least, most, dice() ** 2), much = dark * mix(0.5, 1, dice());
      for (let yy = Math.max(0, Math.floor(y - r)); yy <= Math.min(h - 1, y + r); yy++) for (let xx = Math.max(0, Math.floor(x - r)); xx <= Math.min(w - 1, x + r); xx++) {
        const n = yy * w + xx, s = much * clamp((1 - Math.hypot(xx - x, (yy - y) * 1.25) / r) * 2) * (skin[n]! / 255); if (s === 0) continue; p[n * 4] = p[n * 4]! * (1 - 0.55 * s); p[n * 4 + 1] = p[n * 4 + 1]! * (1 - 0.85 * s); p[n * 4 + 2] = p[n * 4 + 2]! * (1 - s);
      }
    }
  }
  g.putImageData(all, 0, 0); return c;
}
const made = new Map<string, string>(), coming = new Map<string, Promise<string>>();
/** This picture in this skin, made once. */
export function dressed(src: string, skin: Skin): Promise<string> {
  /* a hand of hers in ink is hers everywhere */ if (/(part-ink|trade)-/.test(src)) return Promise.resolve(src);
  const key = `${skin} ${src}`; let it = coming.get(key);
  if (it === undefined) { coming.set(key, (it = fetched(src).then((im) => new Promise<string>((done) => dress(im, TONES[skin]).toBlob((b) => { const url = b === null ? src : URL.createObjectURL(b); made.set(key, url); done(url); }))))); }
  return it;
}
/** A painted hand, or a thing in one, in somebody's skin. `data-hers` is the picture as it is painted: once she has the thing, the fingers on it are hers. */
export function InSkin({ src, skin, ...rest }: { readonly src: string; readonly skin: Skin; readonly style?: CSSProperties; readonly 'data-ghost'?: boolean }) {
  const key = `${skin} ${src}`, [, seen] = useState(''), now = /(part-ink|trade)-/.test(src) ? src : made.get(key);
  useEffect(() => { let here = true; void dressed(src, skin).then((url) => { if (here) seen(url); }, () => { made.set(key, src); if (here) seen(key); }); return () => { here = false; }; }, [src, skin, key]);
  return <img {...rest} src={now} hidden={now === undefined} data-hers={src} alt="" decoding="sync" draggable={false} />;
}
