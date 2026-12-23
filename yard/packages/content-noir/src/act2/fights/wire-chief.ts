// The Wire Chief (docs/yard/four-dollars/fights.md, 34): a man who listens to every line in Harrow. What you pitched last
// turn he has heard, so it counts for nothing in this one, and each turn he rings somebody else to come and see you. Get
// round him and you hear what he hears; beat him and the callers hang up.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import { action, allEnemies, always, apply, cycle, defeat, says, step, symbols, together, wave } from "../../dsl.ts";
import { FLATFOOT, PRECINCT_DICK, TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const WIRE_CHIEF = caseId("the_wire_chief");
const VOSS = enemyId("cyril_voss");

/** The calls you hear while you have his headset on, one of which you may take. */
const OVERHEARD = 3;
/** How many stand in the vault at once, himself among them. */
const HOLDS = 5;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const quiet = action("the_lines_hum", "The Lines Hum", []);
/** Whoever he rings next, over and over. */
const rung = [FLATFOOT, TORPEDO, PRECINCT_DICK, FLATFOOT, TORPEDO, PRECINCT_DICK, TORPEDO].map((who) => wave([slot(who)], null));

const people: readonly EnemyDef[] = [
  // He never swings.
  { id: VOSS, name: "Cyril Voss", acts: [2], role: "elite", hp: 80, named: true, triggers: [], pattern: always("rings_somebody", "Rings Somebody", [{ op: "call", upTo: HOLDS }]) },
];

export const wireChief: Fight = {
  kase: {
    id: WIRE_CHIEF, name: "The Wire Chief", act: 2, tier: "elite", street: false,
    mech: says("A symbol you spent last turn is dead this turn.", "Last turn's symbols are dead", { rule: { id: "heard", by: VOSS, calls: OVERHEARD } }),
    place: { plate: "bg/case/the_wire_chief", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: VOSS }, says: "Say something new. I've heard the rest." },
    people: [],
    enemies: [slot(PRECINCT_DICK), slot(TORPEDO), slot(VOSS)],
    waves: rung as [ReturnType<typeof wave>, ...ReturnType<typeof wave>[]],
    // The longer you are on the line, the more of them know where you are.
    scene: { name: "The Cable Vault", pattern: cycle([quiet, quiet], [action("they_all_know", "They All Know Where You Are", [apply("grit", 1, allEnemies)])]) },
    beats: [
      together(
        step("your_own_line", "Your own line", [symbols(6, "lens", "key"), defeat(VOSS)], { at: 0.36, pose: "key", subject: { thing: "the brass board", at: 0.51 } }),
        step("tell_him_something_new", "Tell him something new", [symbols(7, "lips", "book", "boot"), defeat(VOSS)], { at: 0.3, pose: "lips", names: VOSS }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake, { op: "if", cond: { cond: "compare", of: { count: "mech", id: "case", of: "on the line" }, atLeast: 1 }, then: [{ op: "reward", grant: { grant: "nextLead", from: OVERHEARD } }], else: [] }], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_34_the_wire_chief"), act: 2, kind: "elite", title: "The Wire Chief", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: WIRE_CHIEF }, reads: [] },
      says: "Don't say a name on this line. There's a man under the exchange who writes them down.",
      by: "bust/dot",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "lantern_row", spot: [0.61, 0.45] },
  story: {
    speaker: "bust/dot", head: "bust/cyril_voss", knows: ["hill", "precinct"],
    cracked: ["Listen. No click. I haven't heard that since I was hired."],
    hands: {},
  },
};
