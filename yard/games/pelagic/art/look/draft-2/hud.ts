import type { Brush, Place } from "./water.ts";
import {
  at,
  chip,
  dot,
  ink,
  type Intent,
  intent,
  lime,
  paper,
  path,
  rings,
  rule,
  type Source,
  source,
  type Status,
  symbol,
  ticket,
  whorl,
  word,
} from "./print.ts";
import { keepsake, keepsakes } from "./keepsakes.ts";
import { card, type Pictures, pool } from "./cards.ts";
import type { stage } from "./stage.ts";
import { design } from "./tableaux.ts";

type Plate = { hp: number; full: number; hero?: boolean; power?: number; guard?: number; status?: Status[] };
export function plate(c: Brush, p: Plate, x: number, y: number, k = 1) {
  at(c, x, y, k);
  const width = p.hero ? 113 : p.power ? 98 : 79;
  ticket(c, width, 30, paper, 5, .86);
  const a = width * .5;
  if (p.power) {
    symbol(c, "Strike", -a + 13, -4, 18);
    word(c, String(p.power), -a + 27, -4, 17);
    rule(c, -a + 37, -11, -a + 37, 3, .93);
  }
  word(c, p.hp + "/" + p.full, p.power ? 18 : 0, -4, 17.5);
  c.fillStyle = p.hero ? ink : "#c4c1c1";
  c.fillRect(-a + 7, 6, width - 14, 5);
  c.fillStyle = p.hero ? lime : ink;
  c.fillRect(-a + 8, 7, (width - 16) * p.hp / p.full, 3);
  if (p.guard) {
    at(c, -a - 15, -4, .86);
    path(c, "M0 -19Q10 -13 19 -14C18 7 13 16 0 22C-13 16 -18 7 -19 -14Q-10 -13 0 -19Z", paper, 2);
    word(c, String(p.guard), 0, 0, 20);
    c.restore();
  }
  p.status?.forEach((v, i) => chip(c, v, 28 * (i - (p.status!.length - 1) / 2), 29, 24));
  c.restore();
}
export function turn(c: Brush, x: number, y: number, k: number, lit: boolean) {
  at(c, x, y, k);
  dot(c, 0, 0, 66, paper, 2.4);
  dot(c, 0, 0, 61, lit ? lime : ink, 1.55);
  dot(c, 0, 0, 56, paper, 1.3);
  rings(c, 54, 80);
  whorl(c, 0, -2, 49);
  at(c, 0, 1);
  ticket(c, 135, 33, paper, 9, 2);
  word(c, "End turn", 0, 0, 21.5);
  c.restore();
  c.restore();
}
export function heading(c: Brush, p: Place, w: number) {
  const act = p === "blue" || p === "route" ? 0 : p === "sparks" ? 1 : 2;
  const b = Math.min(1, w / 1230);
  at(c, w / 2, 0, b);
  const end = (w / b) / 2 - 26;
  for (const s of [-1, 1]) {
    rule(c, s * 131, 26, s * (end - 290), 26, 1.5);
    for (const x of [142, end - 294]) dot(c, x * s, 26, 4, ink, 1, paper);
  }
  path(c, "M-160 -4H160V25L137 32L119 56H25L0 68L-25 56H-119L-137 32L-160 25Z", paper, 2.1);

  word(c, ["The Blue", "The Sparks", "The Bottom"][act]!, 0, 26, 28);
  for (const s of [-1, 1]) {
    dot(c, 113 * s, 26, 5.4, ink);
    dot(c, 113 * s, 26, 2.94, lime);
  }
  at(c, -end + 139, 27);
  ticket(c, 283, 48, paper, 10, 1.9);
  symbol(c, "Heart", -112, -1, 28);
  word(c, "24 / 30", -54, 0, 22);
  rule(c, 3, -14, 3, 14);
  symbol(c, "Catch", 28, -1, 27);
  word(c, "16 catch", 88, -1, 20);
  c.restore();
  at(c, end - 139, 27);
  ticket(c, 283, 48, paper, 10, 1.9);
  word(c, "Keepsakes", -78, -1, 19, "italic");
  rule(c, -17, -15, -17, 15);
  const held = act === 0 ? 3 : act === 1 ? 4 : 5;
  for (let i = 0; i < held; i++) {
    keepsake(c, keepsakes[[0, 1, 3, 4, 5][i]!]!, 59 + (i - (held - 1) / 2) * (142 / held), 0, Math.min(41, 146 / held));
  }
  c.restore();
  c.restore();
}

type Actor = ReturnType<typeof stage>["actors"][number];
function blocking(c: Brush, from: Actor, to: Actor) {
  const a = from.box.right - 9, b = to.box.left + 6;
  const u = from.box.top + (from.box.bottom - from.box.top) * .29;
  const v = to.box.top + (to.box.bottom - to.box.top) * .38;
  const x = (a + b) / 2, y = (u + v) * .5 - 14;
  const line = `M${a} ${u} Q${x} ${y - 14} ${b} ${v}`;
  path(c, line, "", 4, paper);
  path(c, line, "", 1.7, ink);
  dot(c, a, u, 4, paper, 1.6);
  dot(c, b, v, 4, paper, 1.6);
  dot(c, x, y, 14, paper, 1.7);
  symbol(c, "Block", x, y, 22);
}

export function hud(c: Brush, place: Place, actors: Actor[], art: Pictures) {
  const { width: w, height: h, scale, left, top } = design(c.canvas.width, c.canvas.height);
  const blue = place === "blue", sparks = place === "sparks", boss = place === "boss";
  if (blue) blocking(c, actors[1]!, actors[3]!);
  at(c, left, top, scale);
  heading(c, place, w);
  const k = Math.min(1, h / 856);
  let rank = 0;
  for (const { actor: a, box } of actors) {
    const x = (a.x - left) / scale, y = (box.bottom - top) / scale + 23 * k;
    let p: Plate, int: Intent | undefined, amt = 0;
    switch (a.id) {
      case "maren":
        p = { hero: true, hp: 24, full: 30, status: blue ? [] : [sparks ? "Hidden" : "Warm"] };
        break;
      case "bosun":
        p = { hp: 7, full: 9, power: 4, guard: blue ? 5 : 0 };
        break;
      case "whisk":
        p = { hp: 3, full: 3, power: 2, status: blue ? ["Resting"] : [] };
        break;
      case "rank":
        p = { hp: rank === 0 ? 8 : 6, full: 8, status: a.cold ? ["Cold"] : [] };
        int = blue ? "Strike" : "Guard";
        amt = blue ? (rank++ === 0 ? 5 : 3) : 4;
        break;
      case "gulper":
        p = { hp: 14, full: 18 };
        int = "Strike";
        amt = 7;
        break;
      case "lamp":
        p = { hp: 5, full: 6 };
        int = "Sting";
        amt = 2;
        break;
      case "isopod":
        p = { hp: 17, full: 24, guard: 4 };
        int = "Strike";
        amt = 8;
        break;
      default:
        p = { hp: 54, full: 68 };
        int = "Strike";
        amt = 12;
    }
    plate(c, p, x, y, k);
    if (int) {
      const ceiling = (box.top - top) / scale - 31 * k;
      const pin = Math.min(ceiling, h * .392);
      if (ceiling - pin > 7) rule(c, x, pin + 16 * k, x, ceiling + 18 * k, 1, ink);
      intent(c, int, amt, x, pin, k);
    }
  }
  const cost: Source[] = blue
    ? ["Glow", "Glow", "Glow"]
    : sparks
    ? ["Glow", "Glow", "Drift", "Drift"]
    : ["Glow", "Drift", "Heat"];
  const s = Math.min((w * .642) / 822, h * .238 / 218);
  const deck = blue ? [0, 1, 3, 2, 0] : sparks ? [3, 0, 2, 1, 3] : [4, 5, 1, 0, 2];
  deck.forEach((v, j) => {
    const i = j - 2;
    card(c, art, pool[v]!, w / 2 + i * 165 * s, h - 63 * s + 1.16 * i * i, s, i * .017, true);
  });
  const dock = w * .091;
  const d = Math.min(48, (dock * 1.8) / cost.length);
  at(c, dock, h - 83 * k, k);
  ticket(c, d * cost.length + 18, 88, paper, 10, 1.8);
  word(c, "Sources", 0, -26, 17.6, "italic");
  cost.forEach((v, j) => source(c, v, (j - (cost.length - 1) / 2) * d, 10, d - 1, boss ? false : j < 2));
  c.restore();
  turn(c, w - dock, h - 83 * k, k, boss);
  c.restore();
}
