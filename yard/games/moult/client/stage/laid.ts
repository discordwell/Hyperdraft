// How far she is painted, for the painter without WebGL (flat.ts): what paint.ts asks of a graphics card for every dot of every
// frame is worked out here once for each state she comes to stand in. From the feet up her plates have their colour, as many as
// she has Shell; what she has put on since last turn is pale; above, she is a pen's drawing on the leaf.

import type { Made } from "./company.ts";
import type { Dye } from "./dye.ts";
import { dyed, paled } from "./dye.ts";
import { imageOf } from "./fetched.ts";
import { PICTURES } from "./pictures.ts";

/** How high a picture is worked out, px: about as high as she stands. */
const HIGH = 460;
/** So many states are kept. */
const KEPT = 24;
/** The leaf bare (manner.ts SKIN), and the pen. */
const LEAF = [236, 223, 196] as const, INK = [92, 55, 32] as const;

const ramp = (from: number, to: number, x: number): number => { const k = Math.max(0, Math.min(1, (x - from) / (to - from))); return k * k * (3 - 2 * k); };

/** Her picture (0) or a limb of it as far as it is painted, or null where the picture is drawn as it is. `again`: a picture has come. */
export function layer(again: () => void): (pic: string, part: number, made: Made | undefined, dye: Dye | null) => HTMLCanvasElement | null {
  const dots = new Map<string, Uint8ClampedArray | null>(), done = new Map<string, HTMLCanvasElement>();
  /** A picture's own dots, w by h. */
  function read(url: string, w: number, h: number): Uint8ClampedArray | null {
    const had = dots.get(url);
    if (had !== undefined) return had;
    dots.set(url, null);
    const img = imageOf(url);
    void img.decode().then(() => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, w, h);
      dots.set(url, g.getImageData(0, 0, w, h).data);
      again();
    }, () => undefined);
    return null;
  }

  return (pic, part, made, dye) => {
    const def = PICTURES[pic];
    if (def?.order === undefined || made === undefined) return null;
    // Plate by plate: a step finer than this is not seen.
    const [laid, blue, gold, would] = [made.done, ...made.hard, made.would].map((n) => Math.round(n * 60) / 60) as [number, number, number, number];
    const key = [pic, part, laid, blue, gold, would, dye?.light.join() ?? ""].join("|"), had = done.get(key);
    if (had !== undefined) return had;
    const h = HIGH, w = Math.round((HIGH * def.w) / def.h);
    const own = read(part === 0 ? def.url : def.arm![part - 1]!.url, w, h), order = read(def.order, w, h), pen = def.pen === undefined ? undefined : read(def.pen, w, h);
    if (own === null || order === null || pen === null) return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!, to = g.createImageData(w, h), out = to.data, half = pic === "hero/out" || pic === "hero/free";
    const under = (far: number, plate: number): boolean => far >= 0.995 || (far > 0.001 && plate <= far + 0.004);
    for (let i = 0; i < own.length; i += 4) {
      const a = own[i + 3]!;
      if (a === 0) continue;
      const r = own[i]! / 255, gr = own[i + 1]! / 255, b = own[i + 2]! / 255, plate = order[i + 1]! / 255;
      const light = 0.65 * Math.max(r, gr, b) + 0.35 * (0.3 * r + 0.59 * gr + 0.11 * b);
      const has = half ? order[i]! <= 127 : under(laid, plate), asked = !has && would > laid && under(would, plate);
      const line = pen === undefined ? ramp(0.27, 0.18, light) : 1 - pen[i]! / 255;
      let is: readonly [number, number, number];
      if (has && (half || (under(blue, plate) && under(gold, plate)))) is = dye === null ? [own[i]!, own[i + 1]!, own[i + 2]!] : dyed([own[i]!, own[i + 1]!, own[i + 2]!], dye);
      else if (has || asked) {
        const shell = ramp(-0.03, 0.05, b - r), gilt = ramp(0.4, 0.54, (r - b) / Math.max(r, 0.05)) * ramp(0.42, 0.55, light), lit = ramp(0.12, 0.5, 0.3 * r + 0.5 * gr + 0.2 * b);
        const thin = dye === null ? [102 + 79 * lit, 140 + 67 * lit, 201 + 34 * lit] : paled(dye, lit), on = Math.max(shell, gilt), drawn = 0.85 * Math.max(line, 0.6 * gilt);
        const pale = [0, 1, 2].map((k) => { const skin = 0.5 * own[i + k]! + 0.5 * LEAF[k]!, blued = (0.75 * thin[k]! + 0.25 * LEAF[k]!) * (1 - drawn) + INK[k]! * drawn; return skin + (blued - skin) * on; }) as [number, number, number];
        // The blue is hard and its edges are not gold yet.
        is = asked ? (pale.map((v, k) => 0.62 * v + 0.38 * LEAF[k]!) as [number, number, number]) : under(blue, plate) ? ((at, to) => [0, 1, 2].map((k) => at[k]! + (to[k]! - at[k]!) * gilt) as [number, number, number])(dye === null ? [own[i]!, own[i + 1]!, own[i + 2]!] : dyed([own[i]!, own[i + 1]!, own[i + 2]!], dye), dye === null ? [41, 51, 107] : dye.dark.map((n) => 255 * n)) : pale;
      } else is = [0, 1, 2].map((k) => LEAF[k]! + (INK[k]! - LEAF[k]!) * line) as [number, number, number];
      out[i] = is[0];
      out[i + 1] = is[1];
      out[i + 2] = is[2];
      out[i + 3] = a;
    }
    g.putImageData(to, 0, 0);
    if (done.size >= KEPT) done.delete(done.keys().next().value!);
    done.set(key, c);
    return c;
  };
}
