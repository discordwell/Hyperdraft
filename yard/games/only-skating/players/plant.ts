// A run set down where a look at it needs to be: the parts it holds, its deck, its hand, its coin and its health, in a
// fight or at a stop. It prints the run's state as JSON.
//
//   node games/only-skating/players/plant.ts '{"at":"a1-first-boots","parts":["strongbox"],"deck":["ollie","kickflip"],"hand":["kickflip"],"gold":120}'
//
// `at`: a fight's key; or `study`, `shop`; or `won:<fight>`, the fight just won and its rewards on the table. `deck` left out is
// the starter's, and a card of `hand` it holds too few of is put in it; `fixed` the places in it that are fixed; `foes` the health each foe stands at; `debts` is the run's own.
// On the page: start a run, put this under `state` in localStorage's `yard.only-skating.save`, load again and CONTINUE.

import { closeCase, newRun, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { fightOf, read } from "../test/helpers/fight.ts";
import { plantHand } from "../test/helpers/fixture.ts";

type Plant = { readonly at: string; readonly parts?: readonly string[]; readonly deck?: readonly string[]; readonly fixed?: readonly number[]; readonly hand?: readonly string[]; readonly gold?: number; readonly hp?: number; readonly energy?: number; readonly seed?: number; readonly foes?: readonly number[] };

export function plant(p: Plant): GameState {
  const n = p.seed ?? 1;
  const won = p.at.startsWith("won:");
  const key = won ? p.at.slice(4) : p.at === "study" || p.at === "shop" ? "a1-first-boots" : p.at;
  const deck: string[] = [...(p.deck ?? STARTER)];
  for (const k of new Set(p.hand)) while (deck.filter((x) => x === k).length < p.hand!.filter((x) => x === k).length) deck.push(k);
  let s = fightOf(game, fight(key), deck, { seed: n, ...(p.parts === undefined ? {} : { parts: p.parts }), ...(p.fixed === undefined ? {} : { fixed: p.fixed }), ...(p.gold === undefined ? {} : { gold: p.gold }), ...(p.hp === undefined ? {} : { hp: p.hp }) });
  // A run's map and its place on it, which a fight alone has none of.
  const whole = newRun(game, { seed: seed(n), difficulty: "regular" }).run;
  s.run = { ...whole, relics: s.run.relics, deck: s.run.deck, hp: s.run.hp, gold: s.run.gold, lastEncounter: s.run.lastEncounter } as typeof s.run;
  if (p.hand !== undefined) s = plantHand(game, s, p.hand, p.energy ?? 3);
  if (p.foes !== undefined) read(game, s).enc.enemies.forEach((e, i) => (e.hp = p.foes![i] ?? e.hp));
  if (won) closeCase({ ...read(game, s), closed: true });
  if (p.at === "study") s.screen = { screen: "study", left: 1 };
  if (p.at === "shop") s.screen = { screen: "fence", stock: rollFenceStock(game, s.run) };
  return s;
}

if (process.argv[2] !== undefined) console.log(JSON.stringify(plant(JSON.parse(process.argv[2]) as Plant)));
