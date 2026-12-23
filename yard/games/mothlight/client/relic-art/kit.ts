// The parts every relic is drawn from, so that all of them, and those to come, look like things from one shelf: solid
// colour in three clean tones, the moon's thin edge on the upper left, shadow at the lower right, no outline. A picture is
// 200 by 200 with nothing behind it; what stands, stands on y 186. It has to read at 24 px on the string of lights, so: one big
// shape, one idea, few lines, none under 3 wide.

import { fires, stuff } from "../skin-sprites.ts";

export type Tone = { readonly light: string; readonly base: string; readonly dark: string };
export type Fire = keyof typeof fires;

export type Pen = {
  /** A thing with a body: a path in three tones. `lit` is how deep the moon's edge reaches in, `shade` the shadow. */
  solid(d: string, tone: Tone, o?: { readonly lit?: number; readonly shade?: number }): string;
  /** Glass: you see through it, its edge catches the light. */
  glass(d: string, o?: { readonly tint?: string; readonly fill?: number; readonly shine?: string }): string;
  fill(d: string, color: string, opacity?: number): string;
  line(d: string, color: string, width: number, opacity?: number): string;
  /** A bar or a wire with a body: a line in three tones. */
  bar(d: string, tone: Tone, width: number): string;
  /** Light with no edge. */
  glow(x: number, y: number, r: number, color: string, opacity?: number): string;
  /** A flame standing on x, y. */
  flame(x: number, y: number, tall: number, fire: Fire): string;
  /** Only what falls inside the path. */
  inside(d: string, body: string): string;
  at(x: number, y: number, body: string, o?: { readonly turn?: number; readonly size?: number }): string;
};

export const oval = (x: number, y: number, rx: number, ry: number = rx): string => `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
export const slab = (x: number, y: number, w: number, h: number, r = 3): string => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** Draws a picture with a pen and gives its svg. */
export function drawn(paint: (p: Pen) => string): string {
  const defs: string[] = [];
  const def = (body: (id: string) => string): string => {
    const id = `r${defs.length}`;
    defs.push(body(id));
    return id;
  };
  const clip = (d: string, move = ""): string => def((id) => `<clipPath id="${id}"><path d="${d}"${move}/></clipPath>`);
  const shift = (x: number, y: number): string => ` transform="translate(${x} ${y})"`;
  const ramp = (from: string, to: string): string => def((id) => `<linearGradient id="${id}" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="${from}"/><stop offset=".75" stop-color="${to}"/></linearGradient>`);
  const pen: Pen = {
    solid(d, tone, o = {}) {
      const lit = o.lit ?? 3, shade = o.shade ?? 8;
      const whole = clip(d), body = clip(d, shift(lit, lit * 0.8));
      return `<g clip-path="url(#${whole})"><path d="${d}" fill="${stuff.rim}"/><path d="${d}"${shift(lit, lit * 0.8)} fill="${tone.dark}"/><g clip-path="url(#${body})"><path d="${d}"${shift(-shade, -shade * 0.55)} fill="url(#${ramp(tone.light, tone.base)})"/></g></g>`;
    },
    glass(d, o = {}) {
      const tint = o.tint ?? stuff.glass;
      const whole = clip(d);
      return `<path d="${d}" fill="${tint}" fill-opacity="${o.fill ?? 0.16}"/><g clip-path="url(#${whole})"><path d="${d}" fill="none" stroke="${tint}" stroke-width="13" stroke-opacity=".3"/><path d="${d}" fill="none" stroke="${stuff.rim}" stroke-width="5" stroke-opacity=".9"/>${o.shine === undefined ? "" : `<path d="${o.shine}" fill="${stuff.rim}" fill-opacity=".42"/>`}</g>`;
    },
    fill: (d, color, opacity = 1) => `<path d="${d}" fill="${color}"${opacity === 1 ? "" : ` fill-opacity="${opacity}"`}/>`,
    line: (d, color, width, opacity = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity === 1 ? "" : ` stroke-opacity="${opacity}"`}/>`,
    bar: (d, tone, width) => pen.line(d, tone.dark, width) + `<g${shift(-width * 0.12, -width * 0.12)}>${pen.line(d, tone.base, width * 0.72)}</g><g${shift(-width * 0.24, -width * 0.24)}>${pen.line(d, tone.light, width * 0.3)}</g>`,
    glow(x, y, r, color, opacity = 0.7) {
      const id = def((i) => `<radialGradient id="${i}"><stop stop-color="${color}" stop-opacity="${opacity}"/><stop offset=".45" stop-color="${color}" stop-opacity="${opacity * 0.34}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
    },
    flame(x, y, tall, fire) {
      const f = fires[fire];
      const tongue = "M0 0C-27 -2 -32 -29 -19 -47C-13 -56 -10 -62 -11 -73C-4 -69 1 -64 3 -57C8 -66 8 -83 0 -100C21 -87 34 -61 30 -36C28 -13 17 0 0 0Z";
      const k = tall / 100;
      return `<g transform="translate(${x} ${y}) scale(${k})">${pen.fill(tongue, f.edge)}<g transform="translate(0 -2) scale(.76 .74)">${pen.fill(tongue, f.body)}</g><g transform="translate(1 -3) scale(.42 .42)">${pen.fill(tongue, f.heart)}</g></g>`;
    },
    inside: (d, body) => `<g clip-path="url(#${clip(d)})">${body}</g>`,
    at: (x, y, body, o = {}) => `<g transform="translate(${x} ${y})${o.turn === undefined ? "" : ` rotate(${o.turn})`}${o.size === undefined ? "" : ` scale(${o.size})`}">${body}</g>`,
  };
  const body = paint(pen);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${defs.join("")}</defs>${body}</svg>`;
}
