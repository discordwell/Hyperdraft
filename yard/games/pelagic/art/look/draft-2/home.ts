import type { Brush } from "./water.ts";
import { at, dot, ink, lime, paper, path, rule, ticket, whorl, word } from "./print.ts";
import { design } from "./tableaux.ts";

const letters = [
  "M0 0H45C93 0 94 57 40 57H29V85Q29 95 45 96V100H0V96Q11 95 11 85V15Q11 4 0 4ZM29 6V51H39C68 51 69 6 40 6Z",
  "M0 0H69L71 26H68Q62 6 48 6H29V45H41Q53 45 54 30H58V68H54Q53 51 41 51H29V86Q29 94 39 94H50Q65 94 72 73H76L70 100H0V96Q11 95 11 85V15Q11 4 0 4Z",
  "M0 0H44V4Q29 4 29 14V84Q29 94 40 94Q64 94 70 70H74L68 100H0V96Q11 95 11 85V15Q11 4 0 4Z",
  "M-3 100V96Q7 95 12 84L44 -3H48L82 87Q85 94 94 96V100H52V96Q65 95 61 83L55 68H24L19 83Q15 95 29 96V100ZM26 62H53L39 26Z",
  "M86 0L87 32H83C72 -5 21 -9 21 51C21 100 53 103 67 91V68Q67 58 55 57V53H95V57Q85 58 85 69V93C37 120 1 92 1 52C1 12 35 -11 70 2Q82 7 83 0Z",
  "M0 0H42V4Q30 4 30 15V86Q30 96 42 96V100H0V96Q12 95 12 85V15Q12 4 0 4Z",
  "M84 2L87 33H83C71 -8 22 -6 22 51C22 96 58 112 84 73L89 76C67 124 2 105 2 52C2 10 37 -13 70 3Q79 7 81 2Z",
];
// Letter outlines, counters and cuts are all in cap-height units.
export function title(c: Brush, x: number, y: number, s: number) {
  at(c, x, y, s);
  const starts = [-304, -220, -138, -57, 37, 143, 197];
  letters.forEach((d, i) => {
    const k = i === 0 ? 1.19 : 1;
    at(c, starts[i]!, i === 0 ? -62 : -43, k);
    const p = new Path2D(d);
    c.save();
    c.translate(2.8, 4);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke(p);
    c.restore();
    c.strokeStyle = paper;
    c.lineWidth = 5;
    c.stroke(p);
    c.fillStyle = ink;
    c.fill(p, "evenodd");
    c.save();
    c.clip(p, "evenodd");
    for (let j = -41; j < 100; j += 2.64) rule(c, -4, j, 94, j + 48, .72, "#a5a2a5");
    c.lineWidth = 3.45;
    c.strokeStyle = ink;
    c.stroke(p);
    c.restore();
    c.restore();
  });
  for (const t of [-1, 1]) {
    c.save();
    c.scale(t, 1);
    path(c, "M20 88H278Q307 88 308 68Q308 55 320 58Q330 63 322 72Q315 77 315 69", "", 2.1);
    path(c, "M34 93H259L277 89M76 -78H256L268 -82H287", "", 1.23);
    path(c, "M13 -77Q55 -99 103 -86Q50 -93 13 -77", ink, 0);
    dot(c, 40, 88, 4, paper, 1.5);
    dot(c, 303, -82, 3.4);
    c.restore();
  }
  dot(c, 0, -80, 19, paper, 1.28);
  whorl(c, 0, -80, 15);
  dot(c, 0, 88, 8, lime, 2);
  dot(c, 0, 88, 3, paper);
  c.restore();
}
export function home(c: Brush) {
  const w = c.canvas.width, h = c.canvas.height, d = design(w, h);
  title(c, w * .297, h * .211, Math.min(.000754 * w, .00131 * h));
  const k = Math.min(d.scale, d.width * d.scale / 1240);
  for (let i = 0; i < 4; i++) {
    at(c, w * .493, h * .46 + i * 69 * k, k);
    ticket(c, 221, 55, paper, 14, 2.3);

    for (const a of [-1, 1]) {
      path(c, `M${a * 99} 0l${-a * 12} -4v8Z`, ink, 0);
      dot(c, a * 83, 0, 4.3, i === 0 ? lime : paper, 1.35);
    }
    word(c, ["New run", "Continue", "Wiki", "Settings"][i]!, 0, -.5, 25);
    c.restore();
  }
}
