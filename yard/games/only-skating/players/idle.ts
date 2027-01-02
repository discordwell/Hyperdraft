// What a line gains by itself: a line laid on her first turn and then ridden, turn after turn, with nothing played. Every card, part and gift alone, every two of them, cards in both orders, in a deck
// cut so small that it is shuffled every turn and in a larger one, each with no Block and with a wall of it. Told are those whose line goes up by more than `--by` points or symbols a turn, or doubles, with no card played for it: a gift for nothing,
// where a combo is something she does.
//
//   node games/only-skating/players/idle.ts [--by 100] [--times 1.8] [--pairs | --with muscle_memory] [--part 0/8] [--top 60]

import { game } from "../content/index.ts";
import { CARD_KEYS, FIGHTS, PART_KEYS, fight } from "../content/keys.ts";
import { landingUntold } from "../mechanics/line/landing.ts";
import type { BlessingId } from "../mechanics/types.ts";
import { BLESSINGS, barSize } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, holding, lineIn, plantHand, play, read } from "../test/helpers/fight.ts";

const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const by = Number(arg("--by") ?? 100), [nth, of] = (arg("--part") ?? "0/1").split("/").map(Number) as [number, number], TURNS = 5;
type Thing = { readonly is: "card" | "part" | "gift"; readonly key: string };
const things: readonly Thing[] = [
  ...CARD_KEYS.map((key): Thing => ({ is: "card", key })),
  ...PART_KEYS.map((key): Thing => ({ is: "part", key })),
  ...BLESSINGS.map((key): Thing => ({ is: "gift", key })),
];
const BASE = ["kickflip", "three_sixty", "tail_grab", "fifty_fifty", "fifty_fifty"], FILL = Array.from({ length: 16 }, (_, i) => (["ollie", "brace", "kickflip", "fifty_fifty"] as const)[i % 4]!);
/** How many other cards go round: fewer than she draws, so that they are shuffled every turn; and a deck nobody has cut. */
const FILLS = [3, 16];
type Row = { readonly what: string; readonly deck: number; readonly block: number; readonly points: readonly number[]; readonly symbols: readonly number[]; readonly deals: readonly number[] };

function idle(has: readonly Thing[], fill: number, block: number): Row | null {
  const cards = has.filter((x) => x.is === "card").map((x) => x.key), parts = has.filter((x) => x.is === "part").map((x) => x.key), gifts = has.filter((x) => x.is === "gift").map((x) => x.key as BlessingId);
  const laid = [...cards, ...BASE], deck = [...laid, ...FILL.slice(0, fill)];
  let s = fightOf(game, fight("a1-first-boots"), deck, { difficulty: "hard", act: FIGHTS["a1-first-boots"]!.act, parts, gold: 200, debt: holding(gifts, 0), hp: 900_000 });
  s = edit(game, plantHand(game, s, laid, 99), (es) => es.enc.enemies.forEach((e) => void (e.hp = e.maxHp = 1e12)));
  // What sits in play first, then her tricks, then whatever wants something before it.
  for (const pass of [1, 2]) for (const h of [...read(game, s).enc.piles.hand]) {
    void pass;
    const was = s;
    try { s = play(game, s, h.uid as number).state; } catch { try { s = play(game, was, h.uid as number, 1).state; } catch { s = was; } }
    if (s.screen.screen !== "encounter") return null;
  }
  const points: number[] = [], symbols: number[] = [], deals: number[] = [];
  for (let turn = 1; turn <= TURNS && s.screen.screen === "encounter"; turn++) {
    const es = read(game, s), line = lineIn(game, s);
    points.push(line.trickPoints + line.plainPoints); symbols.push(barSize(line.bar)); deals.push(landingUntold(es, line, es.enc.enemies[0]!.uid as number).deals);
    s = edit(game, s, (x) => { x.enc.player.block = block; lineIn(game, x.state).grip = 9; x.run.hp = 900_000; });
    s = endTurn(game, s, "ride").state;
  }
  return { what: has.map((x) => `${x.is}:${x.key}`).join(" + "), deck: deck.length, block, points, symbols, deals };
}
const sets: (readonly Thing[])[] = things.map((x) => [x]);
if (process.argv.includes("--pairs")) for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) { sets.push([things[i]!, things[j]!]); if (things[j]!.is === "card") sets.push([things[j]!, things[i]!]); }
const one = things.find((x) => x.key === arg("--with"));
if (one !== undefined) sets.splice(0, sets.length, ...things.filter((x) => x !== one).flatMap((x) => (x.is === "card" ? [[one, x], [x, one]] : [[one, x]])));
const out: { readonly row: Row; readonly up: number; readonly times: number }[] = [];
let failed = 0;
for (const [i, has] of sets.entries()) {
  if (i % of !== nth) continue;
  for (const fill of FILLS) for (const block of [0, 200]) {
    let row: Row | null = null;
    try { row = idle(has, fill, block); } catch { failed++; }
    if (row === null || row.points.length < TURNS) continue;
    const up = (xs: readonly number[]): number => (xs.at(-1)! - xs[1]!) / (xs.length - 2), least = Math.max(up(row.points), up(row.symbols)), times = Math.min(...row.deals.slice(2).map((n, k) => n / Math.max(1, row.deals[k + 1]!)));
    if (least >= by || times >= Number(arg("--times") ?? 1.8)) out.push({ row, up: least, times });
  }
}
console.log(`${sets.length} sets in all, part ${nth} of ${of}, ${failed} could not be played`);
for (const { row, up, times } of out.sort((a, b) => b.up - a.up || b.times - a.times).slice(0, Number(arg("--top") ?? 80))) console.log(`${up.toFixed(0).padStart(7)} a turn, deals ×${times.toFixed(2)}  ${row.what}  (deck ${row.deck}, Block ${row.block})  points ${row.points.join(" ")}  symbols ${row.symbols.join(" ")}  deals ${row.deals.join(" ")}`);
