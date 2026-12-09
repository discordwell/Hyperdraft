// X4c check: `mechanic.contract` on the second game, on the scratch arm (games/x4cwon with the told-comes arm on), and
// on planted copies of each, run as the gate runs it without `yard check` (which writes a verdict under yard/runs).
// Each plant is one fault in a module or a foe of the game, of a kind X4c's members open.
//
//   node notes/x4c-check-tools/gate.ts [name-substring ...]     (from yard/, with games/x4cwon in place)

import type { Ctx, Plan } from "../../harness/checks/types.ts";
import check from "../../harness/checks/mechanic/contract.check.ts";
import type { EncSim, Game, Json, Mechanic } from "../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, enemyId } from "../../packages/core/src/index.ts";
import { plan as delvePlan } from "../../games/delve/bible/plan.ts";
import { game as delve } from "../../games/delve/content/index.ts";
import { plan as wonPlan } from "../../games/x4cwon/bible/plan.ts";
import { game as wonPack } from "../../games/x4cwon/content/index.ts";
import { applySets } from "../../games/x4cwon/players/forks.ts";

const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx = (gameId: string, p: Plan): Ctx => ({ gameId, plan: p, root: YARD, stamp, workers: 1, plant: null });
const won = applySets(wonPack, { "tuning.mech.noise.wonFight": "comes" }, "told-comes");

const withRisk = (g: Game, risk: Mechanic): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } });
const withDefining = (g: Game, defining: Mechanic): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining } } });
const noiseOf = (g: Game): Mechanic => g.rules.mechanics.risk!;
const courseOf = (g: Game): Mechanic => g.rules.mechanics.defining;
/** A say that brings a wolf in every time the room would end, with the bound `most`. */
const always = (g: Game, most: number): Mechanic => ({
  ...noiseOf(g),
  cleared: { most, say: (es: EncSim) => void addEnemy(es, enemyId("delve_wolf"), { origin: arrivalOrigin(es, enemyId("delve_wolf")), cast: null, ownStep: null, from: null }) },
});
/** Stowe's mend, renamed to point at `who`. */
function stoweMends(g: Game, target: Json): Game {
  const id = "delve_stowe" as never;
  const stowe = g.content.enemies[id]!;
  const re = (x: unknown): unknown => (Array.isArray(x) ? x.map(re) : x !== null && typeof x === "object" ? ((x as { op?: string }).op === "mend" ? { ...(x as object), target } : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, re(v)]))) : x);
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [id]: re(stowe) as typeof stowe } } };
}

export const PLANTS: Readonly<Record<string, readonly [string, Plan, () => Game]>> = {
  "delve: a tier word empty at the top tier": ["delve", delvePlan, () => withDefining(delve, { ...courseOf(delve), tierWord: (t: number) => (t >= 4 ? "" : courseOf(delve).tierWord!(t)) })],
  "delve: a tier word for tiers 0 to 3 only (throws above)": ["delve", delvePlan, () => withDefining(delve, { ...courseOf(delve), tierWord: (t: number) => ["bare", "slate", "bluesilver", "salt-iron"][t]! })],
  "delve: Stowe's mend names an enemy the game lacks": ["delve", delvePlan, () => stoweMends(delve, { sel: "named", enemy: "delve_nobody" })],
  "arm: a say that always brings a wolf, bound 3 (the engine bounds it: should pass)": ["x4cwon", wonPlan, () => withRisk(won, always(won, 3))],
  "arm: a say that always brings a wolf, bound 99": ["x4cwon", wonPlan, () => withRisk(won, always(won, 99))],
  "arm: a say that always brings a wolf, bound 0": ["x4cwon", wonPlan, () => withRisk(won, always(won, 0))],
  "arm: a say that always brings a wolf, a bound that reads 3 at the check and 50 in play": [
    "x4cwon",
    wonPlan,
    () => {
      let reads = 0;
      const n = always(won, 3);
      return withRisk(won, { ...n, cleared: { get most() { return reads++ < 1 ? 3 : 50; }, say: n.cleared!.say } as never });
    },
  ],
  "arm: the say writes the course's state (L62)": [
    "x4cwon",
    wonPlan,
    () => withRisk(won, { ...noiseOf(won), cleared: { most: 1, say: (es, s, heard) => { noiseOf(won).cleared!.say(es, s, heard); (es.enc.mech!["course"] as { dug: number }).dug += 1; } } }),
  ],
  "arm: the say writes the course's state only when it brings someone in (L62)": [
    "x4cwon",
    wonPlan,
    () =>
      withRisk(won, {
        ...noiseOf(won),
        cleared: {
          most: 1,
          say: (es, s, heard) => {
            const before = es.enc.enemies.length;
            noiseOf(won).cleared!.say(es, s, heard);
            if (es.enc.enemies.length > before) (es.enc.mech!["course"] as { dug: number }).dug += 1;
          },
        },
      }),
  ],
  "arm: cleared.say is not a function": ["x4cwon", wonPlan, () => withRisk(won, { ...noiseOf(won), cleared: { most: 1, say: 3 as never } })],
};

export async function gate(id: string, p: Plan, g: Game): Promise<string> {
  const v = await check.run(g, ctx(id, p));
  return `${v.state}${v.faults === undefined ? "" : ` ${v.faults.map((f) => `${f.code}${f.row === null ? "" : `/${f.row}`}`).join(", ")}`}`;
}

if (import.meta.main) {
  console.log(`delve: ${await gate("delve", delvePlan, delve)}`);
  console.log(`the scratch arm, cancels: ${await gate("x4cwon", wonPlan, wonPack)}`);
  console.log(`the scratch arm, told-comes: ${await gate("x4cwon", wonPlan, won)}`);
  const only = process.argv.slice(2);
  for (const [name, [id, p, make]] of Object.entries(PLANTS)) {
    if (only.length > 0 && !only.some((o) => name.includes(o))) continue;
    let out: string;
    try {
      out = await gate(id, p, make());
    } catch (e) {
      out = `THREW ${String(e).slice(0, 200)}`;
    }
    console.log(`${out.startsWith("pass") ? "GREEN " : "caught"}  ${name}: ${out.slice(0, 300)}`);
  }
}
