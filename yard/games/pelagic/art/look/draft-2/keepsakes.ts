import { at, dot, ink, paper, path, rule, whorl } from "./print.ts";
import type { Brush } from "./water.ts";

export const keepsakes = ["Bottle", "Shell", "Stone", "Tooth", "Bill chip", "Dark lure", "Red flash"] as const;
export function keepsake(c: Brush, key: typeof keepsakes[number], x: number, y: number, size: number) {
  at(c, x, y, size / 100);
  switch (key) {
    case "Bottle": {
      c.rotate(.36);
      const body =
        "M-10 -35L-10 -17C-10 -10 -26 -9 -26 6L-26 37Q-26 46 0 46Q26 46 26 37L26 6C26 -9 10 -10 10 -17L10 -35Z";
      path(c, body, "#c2c9c590", 2.4);
      c.save();
      c.clip(new Path2D(body));
      for (let i = 0; i < 36; i++) {
        const y1 = 6 + i;
        path(c, `M-27 ${y1}q5 3 9 3M26 ${y1}q-4 3 ${-8 - i * .11} 4`, "", .42);
      }
      for (let i = 0; i < 13; i++) {
        path(c, `M${6 + i * .45} -30q-1 17 3 19Q${16 + i * .88} -6 ${15 + i * .84} 5`, "", .38);
      }
      path(c, "M-21 1Q0 -4 20 1V38Q0 46 -21 38Z", "#86889339", .76);
      path(c, "M-22 35C-10 31 10 31 23 35Q21 42 0 41Q-19 42 -22 35Z", "#9c9aa3", 1);
      path(c, "M-23 36Q0 41 23 36M-16 38Q0 42 16 38M-16 -6Q0 -10 17 -5", "", .77, paper);
      path(c, "M-7 -32L-4 -32 -5 -16C-5 -9 -17 -7 -17 3L-18 22L-21 29L-22 3C-22 -9 -7 -10 -7 -18Z", "#fffef5", 0);
      path(c, "M-15 5V18M-15 20V27M11 3V24M-19 33V34", "", 1.36, "#fffef5");
      for (let i = 0; i < 7; i++) dot(c, Math.sin(i * 9) * 6, 5 + i * 3, 1 + Math.cos(i * 7) * .67, "", .51, paper);
      c.restore();
      path(c, "M-14 -42Q0 -47 14 -42V-34Q0 -29 -14 -34Z", "#bdbec2", 2);
      path(c, "M-14 -42Q0 -38 14 -42M-9 -35V-40M7 -36V-40", "", 1.3);
      path(c, "M-12 -42Q0 -45 12 -42M-6 -36V-39", "", 1.5, paper);
      break;
    }
    case "Shell":
      path(c, "M31 24Q-3 57 -33 20C-59 -11 -15 -58 20 -32Q44 -18 37 24Z", "#d5d1c7", 3);
      whorl(c, 0, 0, 38);
      break;
    case "Stone":
      path(c, "M-40 11L-21 -19L12 -30L39 -6L32 17L-3 32L-27 27Z", "#a29ea8", 4);
      path(c, "M-38 11L-10 9L9 -27M-10 9L0 29M-10 9L36 -6", "", 2);
      for (let j = 0; j < 7; j++) rule(c, 7 + 4 * j, 8 - 1.2 * j, 1 + 4 * j, 27 - 1.6 * j, 1.1);
      break;
    case "Tooth":
      path(c, "M-37 -21Q-24 -42 -4 -30L21 -37L30 -12L19 -2Q25 21 -4 43Q4 5 -37 -21Z", paper, 4);
      path(c, "M-31 -19Q5 -10 27 -17M-14 -9Q12 7 1 34", "", 2);
      break;
    case "Bill chip":
      path(c, "M-34 30L-16 4L40 -37L-4 28L-19 25L-27 38Z", paper, 4);
      for (let i = 0; i < 5; i++) rule(c, -20 + i * 4, 18 + i, 32, -26, 1);
      break;
    case "Dark lure":
      path(c, "M-22 10Q-33 -50 10 -32Q33 -24 31 13", "", 6);
      dot(c, 26, 19, 16, "#77737e", 3);
      path(c, "M18 24L29 11L24 21L34 16", "", 2, paper);
      break;
    case "Red flash":
      path(c, "M-36 15L-19 -28L8 -14L30 -32L21 3L33 18L-12 33Z", "#be3638", 3);
      for (let i = 0; i < 7; i++) rule(c, -29 + i * 8, 10, -15 + i * 6, -13 + i * 2, 2, paper);
      break;
  }
  c.restore();
}
