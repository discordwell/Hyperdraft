import { at, chip, dot, ink, intent, paper, path, rule, source, whorl, word } from "./print.ts";
import { plate, turn } from "./hud.ts";
import { keepsake, keepsakes } from "./keepsakes.ts";
import { card, type Pictures, pool } from "./cards.ts";
import type { Brush } from "./water.ts";

export function sheet(c: Brush, art: Pictures) {
  c.fillStyle = "#dfdcd6";
  c.fillRect(0, 0, 1920, 1080);
  path(c, "M32 55L55 32H1865L1888 55V1025L1865 1048H55L32 1025Z", paper, 2.4);
  c.strokeStyle = ink;
  c.lineWidth = 1;

  whorl(c, 108, 102, 47);
  word(c, "Pelagic", 290, 104, 67);
  word(c, "Marks of the deep", 1630, 98, 39, "italic");
  rule(c, 78, 155, 1842, 155, 2);

  rule(c, 884, 189, 884, 1009);
  function heading(x: number, y: number, w: number, t: string) {
    word(c, t, x, y, 26, "bold");
    for (const s of [-1, 1]) {
      rule(c, x + s * 107, y, x + s * w, y);
      dot(c, x + s * 106, y, 2.6);
    }
  }
  heading(466, 202, 382, "Sources");
  word(c, "Ready", 149, 263, 22, "italic");
  word(c, "Used", 149, 331, 22, "italic");
  (["Glow", "Drift", "Heat"] as const).forEach((v, i) => {
    const x = 310 + i * 206;
    source(c, v, x, 263, 60, true);
    source(c, v, x, 331, 60, false);
    word(c, v, x, 382, 22);
  });
  heading(466, 435, 382, "Intents");
  (["Strike", "Guard", "Rise", "Sting", "Unknown"] as const).forEach((v, i) => {
    const x = 159 + 154 * i;
    intent(c, v, 5 - i, x, 497, 1.37);
    word(c, v, x, 553, 21, "normal");
  });
  heading(466, 613, 382, "Status");
  (["Stung", "Slimed", "Inked", "Hidden", "Cold", "Warm", "Resting"] as const).forEach((v, i) => {
    const x = 136 + 110 * i;
    chip(c, v, x, 678, 56);
    word(c, v, x, 734, 21, "normal");
  });
  heading(466, 797, 382, "Health");
  const p = [{ hp: 24, full: 30, hero: true }, { hp: 7, full: 9, guard: 5, power: 4 }, { hp: 16, full: 24 }];
  p.forEach((v, i) => {
    const x = [198, 484, 746][i]!;
    plate(c, v, x, 888, 1.45);
    word(c, ["Maren", "Follower", "Foe"][i]!, x, 963, 23, "italic");
  });
  heading(1380, 202, 451, "Cards");
  for (let i = 0; i < 3; i++) {
    const x = 1071 + i * 308;
    card(c, art, pool[i]!, x, 444, 1.77);
    word(c, ["Common", "Uncommon", "Rare"][i]!, x, 667, 22, "italic");
  }
  heading(1286, 741, 347, "Keepsakes");
  keepsakes.forEach((v, i) => {
    const x = 988 + 98 * i;
    keepsake(c, v, x, 860, 91);
    word(c, v, x, 955, 19, "normal", ink, 97);
  });
  turn(c, 1741, 858, 1.36, true);
}
