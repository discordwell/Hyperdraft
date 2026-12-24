import { Skin } from "./engraving.ts";
import { forms, random } from "./forms.ts";
import type { Optics } from "./engraving.ts";

export function gift(name: string, o: Optics) {
  const r = forms({ ...o, thickness: 1.35, rim: .18 }), rand = random(124);
  const g = r.pivot(r.root, 0, 0, -109);
  g.scale.set(o.w / 768, o.h / 576, 1);
  if (name === "ink-cloud") {
    for (let j = 0; j < 75; j++) {
      const a = j / 75, b = rand() * a * 183;
      const x = 451 - 329 * a + Math.sin(j) * b, y = 225 + 106 * a + Math.cos(j) * b;
      const d = (.31 + rand()) * (51 * a + 24);
      r.ball(g, [x, y, -j * 1.4], [d * 1.18, d, d], 78 + rand() * 22, 0, .51);
    }
    for (let j = 0; j < 100; j++) {
      const t = rand() * 6.283, d = rand() * 128 + 128, b = rand() ** 3 * 12;
      r.ball(g, [165 + d * Math.cos(t), 278 + d * Math.sin(t), 66], [b, b * .724, b], 64, 0, 0);
    }
  }
  if (name === "hot-jet") {
    r.tube(g, [[197, 0, 0, 145], [208, 91, 0, 90], [232, 188, 0, 78], [245, 218, 0, 65]], 98, 1, 1.52);
    for (let j = 0; j < 52; j++) {
      const k = rand() * 117 - 56;
      r.tube(
        g,
        Array.from(
          { length: 14 },
          (
            _,
            i,
          ) => [
            249 + k * (1 + i * .071) + i * 20 + Math.sin(i * 1.13 + k * .06) * i * 4,
            204 + i * 34,
            4 + j * 1.51,
            rand() * 4.1 + 2,
          ],
        ),
        214,
        Skin.sulphur,
        .18,
        .41,
      );
    }
  }
  if (name === "burst-of-snow") {
    for (let j = 0; j < 517; j++) {
      const a = rand() * 6.283, d = rand() * 335 + 50, k = .66 + rand() ** 3 * 10;
      const x = 321 + d * Math.cos(a), y = 288 + d * Math.sin(a);
      r.ball(g, [x, y, j % 5 ? 75 : 273], [k * (1 + d / 100), k * .58, k], 225, 0, .26, a);
      if (j % 7 === 0) r.light(g, [x, y, 152], k * .851, 1.12);
    }
  }
  return r;
}
