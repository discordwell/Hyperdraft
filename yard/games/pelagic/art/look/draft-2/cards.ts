import { type Brush } from "./water.ts";
import { at, dot, ink, lime, paper, path, pearl, rule, type Source, source, symbol, word } from "./print.ts";

export type Card = {
  id: string;
  name: string;
  kind: string;
  cost: Source[];
  stats?: [number, number];
  rules: string[];
  rarity: 0 | 1 | 2;
};
export const pool: Card[] = [
  {
    id: "lanternfish",
    name: "Lanternfish",
    kind: "Follower, shelf fish",
    cost: ["Glow"],
    stats: [2, 3],
    rules: ["When it joins,", "gain 1 catch."],
    rarity: 0,
  },
  {
    id: "ink-cloud",
    name: "Ink Cloud",
    kind: "Trick",
    cost: ["Glow", "Glow"],
    rules: ["Hide a follower", "until your next turn."],
    rarity: 1,
  },
  {
    id: "gulper",
    name: "Gulper",
    kind: "Follower, deep fish",
    cost: ["Drift", "Glow"],
    stats: [5, 4],
    rules: ["When it joins,", "deal 2 damage."],
    rarity: 2,
  },
  {
    id: "burst-of-snow",
    name: "Burst of Snow",
    kind: "Gift of the Sparks",
    cost: ["Drift"],
    rules: ["Give your gang", "3 Block."],
    rarity: 0,
  },
  {
    id: "hairy-crab",
    name: "Hairy Crab",
    kind: "Follower, shell and legs",
    cost: ["Heat", "Glow"],
    stats: [3, 6],
    rules: ["Warm your gang", "when it joins."],
    rarity: 1,
  },
  {
    id: "hot-jet",
    name: "Hot Jet",
    kind: "Gift of the Bottom",
    cost: ["Heat"],
    rules: ["Deal 4 damage.", "Ready a source."],
    rarity: 2,
  },
];
export type Pictures = Map<string, HTMLCanvasElement>;
// A small architectural plate, 160 by 218. Scale the type and the cuts together.
export function card(
  c: Brush,
  copies: Pictures,
  item: Card,
  x: number,
  y: number,
  s = 1,
  roll = 0,
  resting = false,
) {
  at(c, x, y, s, roll);
  c.translate(-80, -109);
  path(c, "M1 9L9 1H151L159 9V209L151 217H9L1 209Z", paper, 2.3);

  const arch = "M10 104V61C10 29 46 10 80 10C114 10 150 29 150 61V104Z";
  c.save();
  c.clip(new Path2D(arch));
  if (resting) c.globalAlpha = .75;
  c.drawImage(copies.get(item.id)!, 9, 6, 142, 106.5);
  c.restore();
  path(c, arch, "", 1.7);
  for (let i = 0; i < item.cost.length; i++) source(c, item.cost[i]!, 18, 21 + i * 25, 26, true);
  path(c, "M5 102H155V128H5Z", ink, 0);
  word(c, item.name, 80, 114, 18.8, "bold", paper, 143);
  if (!resting) {
    word(c, item.kind, 80, 139, 12.8, "italic", ink, 141);
    rule(c, 21, 149, 139, 149, .79);
    dot(c, 80, 149, 2, ink);
    item.rules.forEach((t, i) => word(c, t, 80, 161 + i * 15, 13.7, "normal", ink, 145));
  } else c.translate(0, -53);
  const stats = item.stats;
  for (let j = 0; j < 2; j++) {
    const u = j ? 139 : 21;
    rule(c, u, 200, 80, 200, .82);
    if (stats) {
      at(c, u, 198);
      dot(c, 0, 0, 14.25, paper, 1.55);
      word(c, String(stats[j]), 0, -.7, 18);
      c.restore();
      symbol(c, j ? "Heart" : "Strike", j ? 115 : 45, 199, 16);
    } else path(c, `M${u - 4} 200l4 -3 4 3 -4 3Z`, ink, 0);
  }
  dot(c, 80, 200, 8, paper, .8);
  dot(c, 80, 200, 5.74, [paper, pearl, lime][item.rarity], 1.5);
  if (item.rarity > 0) dot(c, 78, 197.78, 1.84, "#fffef5");
  if (item.rarity === 2) {
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, u = Math.cos(a), v = Math.sin(a), d = i % 3 === 0 ? 14.1 : 11;
      rule(c, 80 + 8.7 * u, 200 + 8.7 * v, 80 + d * u, 200 + d * v, i % 3 === 0 ? 1.12 : .64);
    }
  }
  c.restore();
}
