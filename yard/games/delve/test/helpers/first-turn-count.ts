// How many of a room's first hands on Hard lose health whatever is laid: the count to mend a room by, too slow and too
// near the deal for a test (test/first-turn.test.ts holds the loose one). More than 4 of 40 is a room to mend.
//   node games/delve/test/helpers/first-turn-count.ts <all | a room's id or name, more after commas> [hands, 40] [rows a hand, 6000]
// A hand's `?` says its rows were not all played: more rows may yet find an answer.

import { game } from "../../content/index.ts";
import { firstHands, leastLost } from "./first-turn.ts";

const [rooms = "all", hands = "40", rows = "6000"] = process.argv.slice(2);
const asked = rooms.toLowerCase().split(",");
for (const c of Object.values(game.content.cases)) {
  if (rooms !== "all" && !asked.includes(c.id) && !asked.includes(c.name.toLowerCase())) continue;
  const lose = firstHands(c, Number(hands)).map((s) => leastLost(s, Number(rows))).filter((l) => l.lost > 0);
  console.log(`act ${c.act}  ${c.name}: ${lose.length} of ${hands} lose health${lose.length === 0 ? "" : `, ${lose.map((l) => `${l.lost}${l.sure ? "" : "?"}`).join(" ")}`}`);
}
