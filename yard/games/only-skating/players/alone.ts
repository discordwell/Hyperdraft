// What everybody does by himself: each fight's first turns, once with nothing played and the turn ridden, and once with one small trick landed on the first who can be
// reached, each turn from full health with no Block. Whoever does nothing to her in the first row does nothing unless she does something, and wants a move of his own
// (docs/yard/only-skating/level.md, "What stands", 1).
//
//   node games/only-skating/players/alone.ts [--regular] [--turns 4] [--act 3] [--fight a1-under-last]

import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { edit, endTurn, fightOf, read } from "../test/helpers/fight.ts";
import { tricksFor, viewOf } from "../test/helpers/spots.ts";

const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const difficulty = process.argv.includes("--regular") ? "regular" : "hard", turns = Number(arg("--turns") ?? 4), FULL = 900_000;

for (const key of FIGHT_KEYS.filter((k) => (arg("--act") === undefined || FIGHTS[k]!.act === Number(arg("--act"))) && (arg("--fight") ?? k) === k)) {
  console.log(`${key} ${game.content.cases[fight(key)]!.name}`);
  for (const how of ["rides on", "lands one"] as const) {
    const told: string[] = [];
    let s = fightOf(game, fight(key), STARTER, { difficulty, act: FIGHTS[key]!.act, gold: 300 });
    for (let turn = 1; turn <= turns && s.screen.screen === "encounter"; turn++) {
      s = edit(game, s, (es) => void (es.run.hp = es.run.maxHp = FULL));
      const who = read(game, s).enc.enemies.map((e) => {
        const def = game.content.enemies[e.enemy]!;
        return `${def.name}: ${e.justIn === true ? "just in" : (def.pattern.actions.find((a) => a.id === e.intent?.action)?.name ?? "nothing")}`;
      });
      const at = how === "rides on" ? s : tricksFor(s, [[10, "spin"]]), view = viewOf(at), next = endTurn(game, at, how === "rides on" ? "ride" : (view.lands[0]?.payload ?? (view.thing == null ? "ride" : "thing"))).state;
      told.push(`${FULL - next.run.hp} (${who.join(", ")})`);
      s = next;
    }
    console.log(`  ${how}: ${told.join(" | ")}`);
  }
}
