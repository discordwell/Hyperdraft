// Mrs. Toth's Furniture (fights.md 12): an eviction on Tar Street. Two movers carry her things to the curb, the least of
// them first, and what is still in the flat when the case closes is what it pays.

import type { Condition, PayWay, RewardGrant } from "@yard/core";
import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, apply, attack, cycle, player, says, step, symbols, together, until, untilRuled } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const NOWAK = enemyId("nowak_cousin");
const ODOM = enemyId("marshal_odom");
const TOTH = personId("mrs_toth");
const CASE = caseId("mrs_toths_furniture");

/** One thing in the flat, and what it is to you: gold, a card to take, or something the case gives. `worth` is for the test players, in health. */
type Thing = { readonly name: string; readonly says: string; readonly gold?: number; readonly card?: true; readonly gives?: RewardGrant; readonly worth: number };
/** In the order they are carried out. */
const THINGS: readonly Thing[] = [
  { name: "Radio", says: "8 gold", gold: 8, worth: 2 },
  { name: "Stove", says: "10 gold", gold: 10, worth: 2 },
  { name: "Trunk", says: "a card", card: true, worth: 3 },
  { name: "Mattress", says: "12 gold sewn in it", gold: 12, worth: 3 },
  { name: "His overcoat", says: "4 max health", gives: { grant: "maxHp", amount: 4 }, worth: 4 },
  { name: "Sewing machine", says: "upgrade a card", gives: { grant: "deck", does: "upgrade", n: 1 }, worth: 5 },
];
const FEE = { min: 4, max: 8 };
const PRICE = 20, HITS = 10;

const inside = { count: "mech", id: "case", of: "things still inside" } as const;
/** What the case pays with the last `n` of them still in the flat. */
const with_ = (n: number): PayWay => {
  const kept = THINGS.slice(THINGS.length - n);
  const gold = kept.reduce((sum, t) => sum + (t.gold ?? 0), 0);
  const gives = kept.flatMap((t) => (t.gives === undefined ? [] : [t.gives]));
  const atLeast: Condition = { cond: "compare", of: inside, atLeast: n };
  return { when: n === 0 ? [] : [atLeast], says: n === 0 ? "An empty flat" : n === 1 ? "1 thing inside" : `${n} things inside`, gold: { min: FEE.min + gold, max: FEE.max + gold }, card: kept.some((t) => t.card === true), ...(gives.length === 0 ? {} : { gives }) };
};

const swings = action("puts_it_down_and_swings", "Puts It Down", [attack(HITS)], "fist");
const carries = until("hit", swings, action("carries_it_out", "Carries It Out", [{ op: "mech", id: "case", ev: "carry", n: 1 }]));
const moves = action("move_along_there", "Move Along There", [attack(8), apply("shaken", 1, player)], "club");

export const mrsToth: Fight = {
  people: [{ id: TOTH, name: "Mrs. Toth" }],
  enemies: [
    { id: NOWAK, name: "Nowak Cousin", acts: [1], role: "bruiser", hp: 26, triggers: [], pattern: untilRuled(carries, swings) },
    { id: ODOM, name: "Marshal Odom", named: true, acts: [1], role: "bruiser", hp: 30, triggers: [], pattern: cycle([], [moves]) },
  ],
  case: {
    id: CASE, name: "Mrs. Toth's Furniture", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("Each cousin carries a thing out a turn. What's still inside when you close is your pay.", "Next out: radio", {
      gold: { price: PRICE },
      rule: { id: "the_movers", movers: NOWAK, things: THINGS.map(({ name, says: is, worth }) => ({ name, says: is, worth })) },
    }),
    place: { plate: "bg/case/mrs_toths_furniture", mirror: false, ways: [] },
    opening: { who: { by: "person", person: TOTH }, says: "Thirty-one years I pay. One month I don't." },
    people: [{ who: TOTH, at: { x: 0.215, lift: 0.04 } }],
    enemies: [slot(NOWAK), slot(NOWAK), slot(ODOM)],
    waves: [],
    scene: { name: "Tar Street", pattern: null },
    beats: [together(step("read_him_his_own_order", "Read the marshal his own order", [symbols(7, "book", "lips")], { at: 0.34, pose: "book" }))],
    optional: { key: stepKey("carry_one_back_in"), name: "Carry one back in", goal: symbols(2, "boot", "key"), reward: [{ op: "mech", id: "case", ev: "back", n: 1 }], does: "the last thing out comes back in, and next time it asks 1 more" },
    rival: null, onClose: [], followUps: [],
    pays: [with_(6), with_(5), with_(4), with_(3), with_(2), with_(1), with_(0)],
  },
  lead: {
    id: leadId("a1_mrs_toths_furniture"), act: 1, kind: "pool", title: "Mrs. Toth's Furniture",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "The marshal's putting Mrs. Toth out on Tar Street. Whatever you keep off the curb, she says, you can have your pick of it.", by: "bust/landlady" },
  where: { district: "flats", spot: [0.05, 0.43] },
  close: {
    speaker: "bust/landlady", knows: ["flats", "laundry"],
    cracked: ["He'd spelled her name wrong on it. Twice. She's still in there."],
    passed: ["Now who's going to carry it all back up?"],
    hands: {},
  },
  comes: { channel: "tag", circles: ["flats", "laundry"] },
};
