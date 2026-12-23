// What moves in a painting of the road while nobody presses anything: a few of its stars, the light broken on its water,
// the flicker of its lamps and its fires, sparks and dust. Each lies where the painting has it (skin/pictures/lives.ts), over the paint,
// and only its opacity or its place changes, so the page paints nothing anew for it. With motion off there is none.

import type { Lives } from "./skin/pictures/lives.ts";
import { TONGUES, livingStyle } from "./skin/living.ts";

const W = 1728, H = 898;
/** How many at the most, on a desk and on a phone. */
const MOST = { stars: [10, 5], glints: [26, 14], groups: [5, 3], fires: [3, 2], lamps: [6, 4], motes: [9, 5] } as const;

/** The same small roll every time: a painting is as it was when it is come back to. */
const roll = (i: number, k: number): number => Math.abs(Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1;
const some = <T>(all: readonly T[], most: number): readonly T[] => (all.length <= most ? all : Array.from({ length: most }, (_, i) => all[Math.floor(((i + 0.5) * all.length) / most)]!));

type Part = NonNullable<Lives["part"]>;
/** How bright the painting is at a place, 0 to 255. */
function lightAt(paint: CanvasRenderingContext2D, [left, top, wide]: Part, x: number, y: number): number {
  const k = paint.canvas.width / wide, [r, g, b] = paint.getImageData(Math.max(0, Math.min(paint.canvas.width - 1, Math.round((x - left) * k))), Math.max(0, Math.min(paint.canvas.height - 1, Math.round((y - top) * k))), 1, 1).data;
  return 0.3 * r! + 0.6 * g! + 0.1 * b!;
}

/** The layer over `painting`, or null where nothing in it moves. `few`: a phone's share. */
export function livingOver(painting: HTMLCanvasElement, lives: Lives, few: boolean): HTMLElement | null {
  const paint = painting.getContext("2d"), of = few ? 1 : 0, part: Part = lives.part ?? [0, 0, W, H], [left, top, wide, high] = part;
  if (paint === null) return null;
  const layer = document.createElement("div");
  layer.className = "road-living";
  const at = (what: string, x: number, y: number, w: number, h: number, wave: readonly [number, number], into: HTMLElement = layer): HTMLElement => {
    const el = document.createElement("i");
    el.className = `road-${what}`;
    Object.assign(el.style, { left: `${(100 * (x - left - w / 2)) / wide}%`, top: `${(100 * (y - top - h / 2)) / high}%`, width: `${(100 * w) / wide}%`, height: `${(100 * h) / high}%` });
    if (wave[0] > 0) Object.assign(el.style, { animationDuration: `${wave[0].toFixed(1)}s`, animationDelay: `${(-wave[0] * wave[1]).toFixed(1)}s` });
    into.append(el);
    return el;
  };
  // A star behind the cliff and light under a rock are painted over: only what still shines moves.
  const seen = (x: number, y: number, by: number): boolean => { const here = lightAt(paint, part, x, y); return here > Math.max(lightAt(paint, part, x, y - by), lightAt(paint, part, x, y + by)) + 9; };
  some(lives.stars.filter(s => seen(s.x, s.y, 7)), MOST.stars[of]).forEach((s, i) => at("star", s.x, s.y, 11, 11, [6 + 6 * roll(i, 1), roll(i, 2)]));
  const glints = some(lives.glints.filter(g => g.w > 6 && seen(g.x, g.y + g.h / 2, 5 + g.h)), MOST.glints[of]), groups = MOST.groups[of];
  for (let n = 0; n < groups && glints.length > 0; n++) {
    const wave = document.createElement("i");
    wave.className = "road-glints";
    Object.assign(wave.style, { animationDuration: `${(3.6 + 2.6 * roll(n, 3)).toFixed(1)}s`, animationDelay: `${(-6 * roll(n, 4)).toFixed(1)}s` });
    layer.append(wave);
    glints.forEach((g, i) => { if (i % groups === n) at("glint", g.x, g.y + g.h / 2, g.w * 0.8, g.h + 0.6, [0, 0], wave).style.background = g.color; });
  }
  const fires = [...lives.fires].sort((a, b) => b.h - a.h).filter(fire => fire.h >= 24).slice(0, MOST.fires[of]);
  fires.forEach((fire, i) => {
    at("lick", fire.x, fire.y - fire.h / 2, fire.h, fire.h, [1.9 + roll(i, 5), roll(i, 6)]).innerHTML = TONGUES;
    if (i === 0) at("flicker", fire.x, fire.y - fire.h * 0.45, fire.h * 4.4, fire.h * 4.4, [4.7, 0.3]);
  });
  some(lives.motes, MOST.motes[of]).forEach((mote, i) => {
    const el = at("mote", mote.x, mote.y, 5.5, 5.5, [4.5 + 4 * roll(i, 8), roll(i, 9)]);
    el.style.background = mote.color;
    el.style.setProperty("--x", `${Math.round((roll(i, 10) - 0.5) * 50)}px`);
  });
  lives.lamps.slice(0, MOST.lamps[of]).forEach((lamp, i) => at("flicker", lamp.x, lamp.y - lamp.h / 2, lamp.h * 7, lamp.h * 7, [4.2 + 2.4 * roll(i, 11), roll(i, 12)]));
  if (layer.childElementCount === 0) return null;
  const style = document.createElement("style");
  style.textContent = livingStyle;
  layer.prepend(style);
  return layer;
}
