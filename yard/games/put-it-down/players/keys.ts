// What one key more does: each of them added to the first ten, on two hard floors as high as they come and on the lift, and what tuning one of the first ten
// does. The player is a wider one than in fights.ts: a key is worth what can be done with it, and half of them want two others first.
// `node games/put-it-down/players/keys.ts [deals] [keys, with commas]`. The last lines go into worth.ts. A tuned key is asked for by its `+`.

import { book } from "../content/index.ts";
import { CARDS } from "../fight/cards.ts";
import { LOST, fight, near } from "./fights.ts";

const ON = [["party", 10], ["meeting", 11], ["lift", 13]] as const;
const deals = Number(process.argv[2] ?? 12);
const all = Object.keys(CARDS).filter((id) => CARDS[id]!.build !== "curse");
const said = process.argv[3]?.split(",") ?? all.map((id) => (CARDS[id]!.rarity === "starter" ? `${id}+` : id));

type Row = { readonly won: readonly number[]; readonly rungs: number; readonly turns: number; readonly worth: number };
/** In rungs: what a floor cost, a turn at half a rung, and one that was lost what it counts in fights.ts. */
function row(deck: readonly string[]): Row {
  const runs = ON.map(([group, floor]) => Array.from({ length: deals }, (_, i) => fight(group, deck, near(12, 9), i + 1, floor)));
  const flat = runs.flat(), won = flat.filter((x) => x.won);
  const mean = (g: (x: (typeof flat)[number]) => number): number => won.reduce((n, x) => n + g(x), 0) / Math.max(1, won.length);
  return {
    won: runs.map((of) => (100 * of.filter((x) => x.won).length) / deals), rungs: mean((x) => book.numbers.health - x.left), turns: mean((x) => x.turns),
    worth: flat.reduce((n, x) => n - (x.won ? book.numbers.health - x.left + x.turns / 2 : LOST), 0) / flat.length,
  };
}
const say = (name: string, r: Row, more: number): void => console.log(name.padEnd(10), ON.map(([g], i) => `${g} ${Math.round(r.won[i]!)}%`.padEnd(13)).join(""), `${r.rungs.toFixed(1)} rungs ${r.turns.toFixed(1)} turns ${more >= 0 ? "+" : ""}${more.toFixed(1)}`);

const ten = row(book.starter);
say("first ten", ten, 0);
const worth: Record<string, number> = {};
for (const id of said) {
  const tuned = id.endsWith("+"), plain = id.replace("+", "");
  const r = row(tuned && book.starter.includes(plain) ? book.starter.with(book.starter.indexOf(plain), id) : [...book.starter, id]);
  worth[id] = Math.round(10 * (r.worth - ten.worth)) / 10;
  say(id, r, r.worth - ten.worth);
}
console.log(JSON.stringify(worth));
