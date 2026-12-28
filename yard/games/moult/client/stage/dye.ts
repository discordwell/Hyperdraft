// Her blue in the colours of the shell she walked out in: every picture of her is painted once, in blue, and what of it is blue goes
// over to a dark and a light of the shell's own; the gold edges, the black lines, her face and her claw's inside stay. The three who
// draw her ask here: the painter with a graphics card (`DYED`), the one without (`dyed`), and the pages, whose pictures are <img>s (`dyeFilter`).

import type { ShellId } from "../../mechanics/shells.ts";

type Rgb = readonly [r: number, g: number, b: number];
/** What the deepest and the palest of her blue become, 0 to 1; and `thin`, the first coat of it, on her for what she has put on since last turn. */
export type Dye = { readonly dark: Rgb; readonly light: Rgb; readonly thin: Rgb };
const hex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as unknown as Rgb;
/** After each boss as he is painted (pictures/book/foe). */
const DYES: Readonly<Record<ShellId, Dye>> = {
  stag: { dark: hex("#2a1710"), light: hex("#a5683a"), thin: hex("#e0a56a") },
  wallfish: { dark: hex("#6b3a1c"), light: hex("#f2dcae"), thin: hex("#d9b08c") },
  hornet: { dark: hex("#3a2208"), light: hex("#f0bb2c"), thin: hex("#f6d778") },
  dor: { dark: hex("#101416"), light: hex("#56695f"), thin: hex("#a9b9a8") },
  "forty-legs": { dark: hex("#3c1712"), light: hex("#d98a6a"), thin: hex("#f0a894") },
};
export const dyeOf = (shell: string | null | undefined): Dye | null => DYES[shell as ShellId] ?? null;

/** From where to where a colour is blue: how much more blue than red there is in it; and its light, from the darkest to the palest there is on her. */
const BLUE = [0.015, 0.1] as const, LIT = [0.08, 0.6] as const, SEES: Rgb = [0.3, 0.5, 0.2];
const ramp = ([from, to]: readonly [number, number], x: number): number => { const k = Math.max(0, Math.min(1, (x - from) / (to - from))); return k * k * (3 - 2 * k); };

/** A colour of hers, 0 to 255, in the shell's. */
export function dyed(c: Rgb, { dark, light }: Dye): Rgb {
  const on = ramp(BLUE, (c[2] - c[0]) / 255), lit = ramp(LIT, (SEES[0] * c[0] + SEES[1] * c[1] + SEES[2] * c[2]) / 255);
  return on === 0 ? c : (c.map((n, i) => n + (255 * (dark[i]! + (light[i]! - dark[i]!) * lit) - n) * on) as unknown as Rgb);
}

const vec = (v: Rgb): string => `vec3(${v.map((n) => n.toFixed(4)).join(", ")})`, span = (s: readonly [number, number]): string => s.map((n) => n.toFixed(4)).join(", ");
/** The same for a shader: `uDark` and `uLight`, the dye, which is on where `uLight` is not black. */
export const DYED = `uniform vec3 uDark; uniform vec3 uLight;
vec3 dyed(vec3 v) {
  if (uLight == vec3(0.0)) return v;
  return mix(v, mix(uDark, uLight, smoothstep(${span(LIT)}, dot(v, ${vec(SEES)}))), smoothstep(${span(BLUE)}, v.b - v.r));
}`;
/** Whether a picture of the stage is of her or of a shell of hers. */
export const isHers = (pic: string): boolean => pic.startsWith("hero/") || (pic.startsWith("cast/") && !pic.startsWith("cast/dor-ball"));

const STEPS = 12, id = (shell: string): string => `m-dye-${shell}`;
/** The dye as a filter of the page, for `filter:`. It stands in the page once somebody has asked for it. */
export function dyeFilter(shell: string | null | undefined): string | undefined {
  const dye = dyeOf(shell);
  if (dye === null || typeof document === "undefined") return undefined;
  if (document.getElementById(id(shell!)) === null) {
    const on = 1 / (BLUE[1] - BLUE[0]), light = `${SEES.join(" ")} 0 0`;
    const table = (i: number): string => Array.from({ length: STEPS + 1 }, (_, k) => (dye.dark[i]! + (dye.light[i]! - dye.dark[i]!) * ramp(LIT, k / STEPS)).toFixed(3)).join(" ");
    const host = document.createElement("div");
    host.innerHTML = `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><filter id="${id(shell!)}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-on} 0 ${on} 0 ${-BLUE[0] * on}" result="blue"/>
      <feColorMatrix in="SourceGraphic" values="${light} ${light} ${light} 0 0 0 1 0"/>
      <feComponentTransfer>${["R", "G", "B"].map((c, i) => `<feFunc${c} type="table" tableValues="${table(i)}"/>`).join("")}</feComponentTransfer>
      <feComposite in2="blue" operator="in" result="over"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="over"/></feMerge></filter></svg>`;
    document.body.append(host.firstElementChild!);
  }
  return `url(#${id(shell!)})`;
}

/** The first coat's darkest beside its palest. */
export const THIN = 0.8;
/** The first coat, 0 to 255, from the darkest there is of it to the palest (paint.ts has the same). */
export const paled = ({ thin }: Dye, lit: number): Rgb => thin.map((n) => 255 * n * (THIN + (1 - THIN) * lit)) as unknown as Rgb;
/** The white over a chip of it (bits.ts `LET_DOWN`), or null for her own. */
export const letDown = (dye: Dye | null): readonly [number, number, number, number] | null => (dye === null ? null : [...dye.thin, 0.66]);
const css = (c: Rgb): string => `rgb(${c.map((n) => Math.round(255 * n)).join(" ")})`;
/** The two colours of the bar of her Shell (ShellBar.tsx): what is hard, what is not yet. */
export const barOf = ({ dark, light, thin }: Dye): readonly [hard: string, pale: string] => [css(light.map((n, i) => 0.6 * n + 0.4 * dark[i]!) as unknown as Rgb), css(thin)];

/** A picture of hers in the shell's colours, for the painter without a graphics card. */
export function dyedPicture(img: CanvasImageSource, w: number, h: number, dye: Dye): HTMLCanvasElement {
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const at = g.getImageData(0, 0, w, h), d = at.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 0 && d[i + 2]! > d[i]!) [d[i], d[i + 1], d[i + 2]] = dyed([d[i]!, d[i + 1]!, d[i + 2]!], dye) as [number, number, number];
  g.putImageData(at, 0, 0);
  return c;
}
