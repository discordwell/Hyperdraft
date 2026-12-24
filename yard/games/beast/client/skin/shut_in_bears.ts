import type { Pt } from "../lines.ts";
import { box, ellipse, flat, poly, stroke } from "../lines.ts";

// The lesson's last picture (2026-12-24). The painting (`whole.panel.together`, 1672 by 941) was made after a drawing that had
// two plain eggs for the Little Bears, and has the eggs. So what shows between the bars from the eggs' tops down is drawn
// again: the doors behind, the floor, and the two bears as their figure is (elites1.ts `littleBear`), paw in paw, a face in
// each of two openings. Regression (a player, 2026-12-24): he had just shut two bears in, and the page showed somebody else.

const INK = "#0a1a1c", DARK = "#0c3b2f", DOOR = "#4a61c2", SHADED = "#2f4bab", LINE = "#0b2f3a", PANE = "#1d4f66", WALL = "#74c2b8", FLOOR = "#89a4cf";
const TEAL = "#45b99a", TEAL_LIT = "#7fd8bb", ROSE = "#d65f86", ROSE_LIT = "#ee8fab", SUN = "#eda933", CREAM = "#fbe9bf", PLUM = "#4c2036", NAVY = "#1c2540", PATCH = "#33579b", CORAL = "#f4857a";

/** The openings between the bars, from the eggs' tops to the lower rail. */
const TOP = 592, FOOT = 861, OPENINGS: readonly Pt[] = [[938, 1072], [1123, 1250], [1301, 1435]];
/** What is behind them, column by column as the painting has it over the eggs. */
const BEHIND: readonly (readonly [from: number, ink: string])[] = [[930, DARK], [1012, DOOR], [1038, LINE], [1041, SHADED], [1044, PANE], [1100, DARK], [1188, SHADED], [1193, LINE], [1196, DOOR], [1280, DARK], [1398, SHADED], [1411, LINE], [1415, WALL], [1440, WALL]];

const inked = (d: string, fill: string, w = 5): string => flat(d, fill) + stroke(d, INK, w);

/** One of them, its seat at 0, 0 and 262 high: it leans its head to `lean` degrees. */
function bear(lean: number): string {
  const ear = (x: number, y: number, r: number, out: string, into: string): string => inked(ellipse(x, y, r, r), out) + inked(ellipse(x, y + 3, r * 0.56, r * 0.56), into, 3.6);
  const button = (x: number, y: number, r: number, ink: string, thread: string): string => inked(ellipse(x, y, r, r), ink, 4) + stroke(`M${x - r * 0.42} ${y - r * 0.42}L${x + r * 0.42} ${y + r * 0.42}M${x + r * 0.42} ${y - r * 0.42}L${x - r * 0.42} ${y + r * 0.42}`, thread, 4);
  const head = "M0 -232C46 -234 84 -208 86 -164C87 -118 48 -92 0 -92C-48 -92 -87 -118 -86 -164C-84 -208 -46 -234 0 -232Z";
  const half = "M0 -232C46 -234 84 -208 86 -164C87 -118 48 -92 0 -92Z";
  const face =
    ear(-68, -218, 29, ROSE, CORAL) + ear(68, -218, 29, SUN, ROSE) + flat(head, TEAL) + flat(half, ROSE) + flat("M-70 -176C-66 -204 -42 -220 -14 -222C-40 -212 -56 -196 -60 -170C-62 -162 -70 -164 -70 -176Z", TEAL_LIT) + flat("M22 -221C48 -216 64 -202 70 -184C56 -202 40 -210 22 -213Z", ROSE_LIT) +
    stroke(head, INK, 5) + stroke("M0 -230V-150M-9 -214H9M-9 -196H9M-9 -178H9", PLUM, 4.4) + button(-40, -160, 16, NAVY, CREAM) + button(42, -162, 20, SUN, PLUM) +
    inked(ellipse(0, -122, 37, 25), CREAM, 4) + flat(ellipse(0, -136, 13, 9), PLUM) + stroke("M-22 -118C-12 -105 12 -105 22 -118M-13 -116V-106M0 -113V-102M13 -116V-106", PLUM, 3.6);
  const sole = (x: number, ink: string, pad: string): string => inked(ellipse(x, -26, 31, 27), ink) + inked(ellipse(x, -23, 18, 16), pad, 3.4);
  return inked("M-52 -96C-66 -56 -58 -10 0 -8C58 -10 66 -56 52 -96Z", TEAL) + inked(ellipse(0, -52, 31, 28), PATCH, 3.6) + stroke("M-13 -64L13 -40M13 -64L-13 -40", CREAM, 5) + sole(-50, SUN, CREAM) + sole(50, ROSE, PLUM) + `<g transform="rotate(${lean} 0 -100)">${face}</g>`;
}

/** What is laid over the painting. */
export function bearsShutIn(): string {
  const behind = BEHIND.slice(1).map(([to], k) => flat(box(BEHIND[k]![0], TOP, to - BEHIND[k]![0], 224), BEHIND[k]![1])).join("");
  const floor = flat(box(930, 816, 510, 50), FLOOR) + stroke("M930 816H1440", INK, 4);
  // The paws that hold each other, in the opening between the two.
  const paws = inked("M1058 768C1088 748 1132 752 1180 772C1196 780 1190 804 1172 802C1130 796 1090 806 1062 808Z", SUN) + inked("M1322 768C1292 746 1240 750 1196 768C1178 776 1182 806 1202 804C1244 798 1290 806 1318 808Z", ROSE) + inked(ellipse(1187, 787, 22, 21), CREAM, 4);
  return `<defs><clipPath id="between-the-bears-bars"><path d="${OPENINGS.map(([a, b]) => poly([[a, TOP], [b, TOP], [b, FOOT], [a, FOOT]])).join("")}"/></clipPath></defs><g clip-path="url(#between-the-bears-bars)">${behind}${floor}${paws}<g data-who="little-bear" transform="translate(1006 862)">${bear(6)}</g><g data-who="little-bear" transform="translate(1366 862)">${bear(-6)}</g></g>`;
}
