// A run set down where a look at it needs to be: the parts it holds, its deck, its hand, its coin and its health, in a
// fight or at a stop. It prints the run's state as JSON.
//
//   node games/only-skating/players/plant.ts '{"at":"a1-first-boots","parts":["strongbox"],"deck":["ollie","kickflip"],"hand":["kickflip"],"gold":120}'
//
// A hand that goes round on the first turn, with No Brakes: Pop Shove-It, the other one, Scout Ahead, Kickflip, and then either again.
//
//   node games/only-skating/players/plant.ts '{"at":"a2-ring","parts":["no_brakes"],"deck":["pop_shove_it","pop_shove_it","kickflip","scout","ollie_flip","ollie","brace","five_o","nose_grab"],"fixed":[0,1,2],"hand":["pop_shove_it","pop_shove_it","kickflip","scout","ollie_flip"]}'
//
// `at`: a fight's key; or `study`, `shop`; or `won:<fight>`, the fight just won and its rewards on the table; or `on:<kind>`, standing
// on the map's first stop of that kind (`on:rest`), or `on:row1`, between fights there. `owes`: the Callus's debt, unpaid. `deck` left out is
// the starter's, and a card of `hand` it holds too few of is put in it; `fixed` the places in it that are fixed; `foes` the health each foe stands at; `debts` is the run's own.
// On the page: start a run, put this under `state` in localStorage's `yard.only-skating.save`, load again and CONTINUE.

import { closeCase, makeMap, newRun, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { fightOf, plantHand, read } from "../test/helpers/fight.ts";

type Plant = { readonly at: string; readonly parts?: readonly string[]; readonly deck?: readonly string[]; readonly fixed?: readonly number[]; readonly hand?: readonly string[]; readonly gold?: number; readonly hp?: number; readonly energy?: number; readonly seed?: number; readonly foes?: readonly number[]; readonly owes?: boolean };

export function plant(p: Plant): GameState {
  const n = p.seed ?? 1;
  const won = p.at.startsWith("won:");
  const on = p.at.startsWith("on:") ? p.at.slice(3) : null;
  const key = won ? p.at.slice(4) : on !== null || p.at === "study" || p.at === "shop" ? "a1-first-boots" : p.at;
  const deck: string[] = [...(p.deck ?? STARTER)];
  for (const k of new Set(p.hand)) while (deck.filter((x) => x === k).length < p.hand!.filter((x) => x === k).length) deck.push(k);
  let s = fightOf(game, fight(key), deck, { seed: n, ...(p.parts === undefined ? {} : { parts: p.parts }), ...(p.fixed === undefined ? {} : { fixed: p.fixed }), ...(p.gold === undefined ? {} : { gold: p.gold }), ...(p.hp === undefined ? {} : { hp: p.hp }), ...(p.owes !== true ? {} : { debt: (r) => ({ ...r, blessings: [{ id: "callus", god: "grind", act: 1, debt: 1, awake: false }], owed: [{ id: 1, god: "grind", blessing: "callus", act: 1, from: "stash", road: { his: null, marks: [] } }], nextId: 2 }) }) });
  // A run's map and its place on it, which a fight alone has none of.
  const whole = newRun(game, { seed: seed(n), difficulty: "regular" }).run;
  s.run = { ...whole, relics: s.run.relics, deck: s.run.deck, hp: s.run.hp, gold: s.run.gold, lastEncounter: s.run.lastEncounter, mech: s.run.mech } as typeof s.run;
  if (p.hand !== undefined) s = plantHand(game, s, p.hand, p.energy ?? 3);
  if (p.foes !== undefined) read(game, s).enc.enemies.forEach((e, i) => (e.hp = p.foes![i] ?? e.hp));
  if (won) closeCase({ ...read(game, s), closed: true });
  if (p.at === "study") s.screen = { screen: "study", left: 1 };
  if (p.at === "shop") s.screen = { screen: "fence", stock: rollFenceStock(game, s.run) };
  if (on !== null) {
    const map = makeMap(game, s.run, 1);
    const at = map.stops.find((x) => (on.startsWith("row") ? x.row === Number(on.slice(3)) : x.kind === on))!;
    s.run.map = { ...map, at: at.id, taken: [at.id] };
    s.run.day = at.row + (on.startsWith("row") ? 2 : 1);
    s.screen = { screen: "board" };
  }
  return s;
}

if (process.argv[2] !== undefined) console.log(JSON.stringify(plant(JSON.parse(process.argv[2]) as Plant)));
