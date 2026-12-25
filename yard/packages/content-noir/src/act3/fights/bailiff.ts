// The Bailiff Calls (docs/yard/four-dollars/fights.md, 59): a very polite man with a writ, who takes the newest thing
// first. Each turn another of your relics is off, and if he gets to the last tag he goes, and takes it with him.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, also, always, attack, cycle, defeat, fleeAll, halfStopped, heHesitates, onHard, onTheCase, step, stoppedBy, symbols, together, wave } from "../../dsl.ts";

const CASE = caseId("the_bailiff_calls");
const LOTT = enemyId("ezra_lott");
const MOVER = enemyId("the_bailiffs_mover");
const WRIT = stepKey("read_the_writ");

/** How many tags he came with, the first of them for your first turn. */
const TAGS = 6;
/** What he hits for with nothing in writing, and with tags: this, and so much more for each. */
const HITS = 18;
const WITH_TAGS = { base: 14, per: 4 };
const ON_HARD = { base: 20, per: 8 };

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const tagsAndHits = ({ base, per }: { readonly base: number; readonly per: number }) => [{ op: "tag" as const, of: TAGS }, attack({ base, per, of: { count: "tagged" } })];
const tags = stoppedBy({ gold: 30, more: 15 }, onHard(tagsAndHits(ON_HARD), action("ties_a_tag_on_it", "Ties a Tag on It", tagsAndHits(WITH_TAGS), "club")));
const empty = action("nothing_to_tag", "Has Nothing in Writing", [attack(HITS)], "club");

/** What a Mover hits for. On Hard each comes for a thing of yours first: the Habit you took up last, and he has it until he's down or sent home. */
const CARRIES = 11;
const carries = onTheCase("boot", action("carries_one_out", "Carries One Out", [attack(CARRIES), { op: "mech", id: "case", ev: "habit", n: 1 }], "fist"));

const people: readonly EnemyDef[] = [
  {
    id: LOTT, name: "Ezra Lott", named: true, acts: [3], role: "elite", hp: 130, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([], [tags], [{ when: { swap: "stepFilled", step: WRIT }, from: tags, to: empty }]),
  },
  { id: MOVER, name: "Mover", acts: [3], role: "minion", hp: 46, triggers: [], pattern: also(always("lifts_with_his_knees", "Carries You Out", [attack(CARRIES)], "fist"), carries) },
];

export const bailiff: Fight = {
  kase: {
    id: CASE, name: "The Bailiff Calls", act: 3, tier: "elite", street: false,
    mech: halfStopped(LOTT, {
      says: { line: "As each turn ends, the first one too, he tags your newest relic, and it's off for this fight. Six tags, and he leaves with the last one.", short: "Six tags, and he's gone", sign: { pic: "tag" } },
      rule: { id: "first_tag", who: LOTT, of: TAGS, writ: WRIT },
    }),
    place: { plate: "bg/case/the_bailiff_calls", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(LOTT)],
    waves: [wave([{ ...slot(MOVER), hardAtIt: carries.id }], 3), wave([{ ...slot(MOVER), hardAtIt: carries.id }], 5)],
    scene: { name: "The Landing on Cable Street", pattern: null },
    beats: [
      together(
        step(WRIT, "Read the writ", [symbols(4, "lens", "book")], { at: 0.2, pose: "book", onFill: [{ op: "untag" }] }),
        step("whose_name_is_on_it", "Whose name is on it", [symbols(4, "lips", "key")], { at: 0.28, pose: "lips", onFill: [heHesitates(LOTT), fleeAll(MOVER)] }),
        step("defeat_lott", "Defeat Ezra Lott", [defeat(LOTT)], { at: 0.36, pose: "boot", names: LOTT }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_59_the_bailiff_calls"), act: 3, kind: "elite", title: "The Bailiff Calls", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "There's a man on your landing with a writ for everything you own.",
      by: "bust/super",
      pin: "bust/super",
      story: { channel: "door" },
    },
  ],
  spot: { district: "flats", spot: [0.33, 0.49] },
  story: {
    speaker: "bust/super", head: "bust/ezra_lott", knows: ["flats"],
    cracked: [],
    hands: {},
  },
};
