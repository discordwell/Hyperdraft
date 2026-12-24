// Act 2's story between cases, "Black Water" (it was "Dry Work"), written to office-and-city.md section 11 from the cases as built
// (act2/*.ts), story bible sections 5 and 8 and run-whole.md. Act 2 never goes to Tuesday's Flats; Rosa, Doc and the
// telephone carry the act. The plants stay planted and unexplained: the payroll twice over, the bearings under Crown
// Hill, the silver signed for the C.I.L., the three Hales.

import { leadId } from "@yard/core";
import { WALT_HOME } from "../act2/flags.ts";
import { BENNYS_ENVELOPE, DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, LAST_CALL_AT_THE_GILDED_BELL, MOLLY_B, POUR_NIGHT, ROSA_HEARS, STEWARD } from "../act2/cases.ts";
import { fightCaseStories, fightLeadStories } from "../act2/fights/index.ts";
import { DOWN_NUMBER_NINE, SECTION_FOUR, SLUICE_GATE_NINE, UNION_HALL_THE_LAST_RALLY } from "../act2/spine.ts";
import { BAG_MAN, PICKET_COFFEE, POLICY_WRITER, RAID_WAGON, RYE_ON_THE_TROLLEY, RYE_UNDER_THE_BREAD, TUNNEL_MOUTH, WAKE_AT_THE_ANCHOR } from "../act2/street.ts";
import { A2_1, A2_10, A2_11, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_5, A2_6, A2_7, A2_MIDPOINT } from "../act2/leads.ts";
import { on } from "./act1.ts";
import type { ActStory, CaseStory, DayOffStory, LeadStory } from "./types.ts";

export const act2Cases: readonly CaseStory[] = [
  // --- The cold open (story v2 C3): no passed, nobody to fight.
  {
    case: SECTION_FOUR, speaker: "bust/shift_boss", knows: ["cut"],
    picture: { cracked: "close/section_four" },
    cracked: ["That's all four of them. The company's calling it an act of God, and I told them those props wouldn't hold."],
    hands: {},
  },

  // --- The midpoint (story v2 C4): the black glass and the crates, and Walt beside Nell when he came up. Nell, at the
  // cage, hands on one more.
  {
    case: DOWN_NUMBER_NINE, speaker: "bust/nell", knows: ["cut"],
    picture: { cracked: "close/down_number_nine", when: [{ when: [on(WALT_HOME)], then: "close/down_number_nine.walt_home" }] },
    cracked: ["That's not my Walt. He's somebody's, though."],
    passed: ["You came back up by yourself. So I'll leave the lamp lit."],
    swap: [{ when: [on(WALT_HOME)], then: { cracked: ["He knows me. He's asked me twice what month it is."] } }],
    hands: { by: "bust/nell" },
  },

  // --- The late case (story v2 C4, rule 107): Gorski's close; the cave-in's swap and the hands are cut.
  {
    case: UNION_HALL_THE_LAST_RALLY, speaker: "bust/chairman", knows: ["cut", "docks"],
    picture: { cracked: "close/last_rally" },
    cracked: ["We're going down to sit in Number Nine until election day. Nobody digs for Hale till then."],
    passed: ["We're going down to sit in Number Nine until election day. Nobody digs for Hale till then."],
  },

  // --- The pool leads' cases
  {
    case: MOLLY_B, speaker: "bust/stevedore", knows: ["docks", "river"],
    picture: { cracked: "close/molly_b" },
    cracked: ["That's going up to the company store at Number Nine. The miners pay double for it."],
    passed: ["That's going up to the company store at Number Nine. The miners pay double for it."],
    hands: {},
  },
  {
    case: STEWARD, speaker: "bust/nell", knows: ["cut"],
    picture: { cracked: "close/stewards_report" },
    cracked: ["Four reports, and every one is stamped. So they read them."],
    passed: ["You knocked them all down, and not one of them would say his name?"],
  },
  {
    case: GLASS_PLATES, speaker: "bust/ostrow", knows: ["cut", "press", "hill"],
    picture: { cracked: "close/glass_plates" },
    cracked: ["You keep the plates. Those men will be back for them."],
    passed: ["You keep the plates. Those men will be back for them."],
    hands: {},
  },
  {
    case: ROSA_HEARS, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/sergeants_game" },
    cracked: ["That bookkeeper does the payroll for the city's new special police. They get double what strikebreakers get."],
    passed: ["That bookkeeper does the payroll for the city's new special police. They get double what strikebreakers get."],
    hands: {},
  },
  {
    case: HILL_ACCOUNT, speaker: "bust/night_man", knows: ["lantern", "street"],
    picture: { cracked: "close/hill_account" },
    cracked: ["It all goes out again on Monday, to the mayor's campaign."],
    passed: ["It all goes out again on Monday, to the mayor's campaign."],
    hands: {},
  },
  {
    case: LAST_CALL_AT_THE_GILDED_BELL, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/last_call" },
    cracked: ["Take it with you. I never saw it."],
    passed: ["Take it with you. I never saw it."],
    hands: {},
  },

  // --- The elites (never passed, rule 182)
  {
    case: DEACONS_FURNACE, speaker: "bust/chairman", knows: ["docks", "lantern", "cut"],
    picture: { cracked: "close/coyles_furnace" },
    cracked: ["They're still warm. I'll read them out at the hall tonight, with the windows open."],
    hands: {},
  },
  {
    case: POUR_NIGHT, speaker: "bust/pour_man", knows: ["cut", "precinct"],
    picture: { cracked: "close/pour_night" },
    cracked: ["We only talked to the union's lawyer. That's all we did."],
    hands: {},
  },
  {
    case: BENNYS_ENVELOPE, speaker: "bust/benny", knows: ["precinct", "lantern", "street"],
    head: "bust/benny_jaw",
    picture: { cracked: "close/bennys_envelope" },
    cracked: ["It was only money, Augie."],
    hands: {},
  },

  // --- The street, the same cracked or passed.
  {
    case: POLICY_WRITER, speaker: "bust/big_sal", knows: ["lantern", "street"],
    picture: { cracked: "close/numbers_man" },
    cracked: ["That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead."],
    hands: {},
  },
  {
    case: TUNNEL_MOUTH, speaker: "bust/pit_miner", knows: ["cut"],
    picture: { cracked: "close/pit_mouth" },
    cracked: ["Those are company divers. They work the old flooded tunnels."],
    hands: {},
  },
  {
    case: RYE_UNDER_THE_BREAD, speaker: "bust/truck_driver", knows: ["docks", "river"],
    picture: { cracked: "close/truck.a2" },
    cracked: ["I told them it was heavy for bread."],
    hands: {},
  },
  {
    case: WAKE_AT_THE_ANCHOR, speaker: "bust/stevedore", knows: ["docks", "cut"],
    picture: { cracked: "close/wake" },
    cracked: ["They're drinking to him out of Feeney's own bottle. He'd have liked that."],
    passed: ["You had to knock them down before they'd sit down together."],
    hands: {},
  },
  {
    case: RAID_WAGON, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/raid_wagon" },
    cracked: ["I only pour the stuff. I own the place too, but they never asked me that."],
    passed: ["All that over one glass of gin. Come in out of the rain, Sloane, I'll pour you another."],
    hands: {},
  },
  {
    case: BAG_MAN, speaker: "bust/rosa", knows: ["lantern"],
    picture: { cracked: "close/bag_man" },
    cracked: ["That's the one. The other two were carrying newspaper, and they didn't know it either."],
    passed: ["You just started hitting them? One of those men teaches piano, Sloane."],
    hands: {},
  },
  {
    case: PICKET_COFFEE, speaker: "bust/old_sandhog", knows: ["cut"],
    picture: { cracked: "close/picket" },
    cracked: ["It's better than ours. Don't tell the boys."],
    passed: ["You got hit over a cup of coffee. That makes you union."],
    hands: {},
  },
  {
    case: RYE_ON_THE_TROLLEY, speaker: "bust/motorman", knows: ["street", "docks"],
    picture: { cracked: "close/rye_trolley" },
    cracked: ["I smelled it at Cable Street. I figured it was the passengers."],
    passed: ["They're all off my car. Somebody left a suitcase, if you want it."],
    hands: {},
  },

  // --- The new fights, each in its own file (act2/fights/).
  ...fightCaseStories,

  // --- The boss: the act's twist, and nothing after it but the act card.
  {
    case: SLUICE_GATE_NINE, speaker: "bust/striker", knows: [],
    picture: { cracked: "close/sluice_gate" },
    cracked: ["The mayor went past us on the water. We took our hats off before we thought."],
  },
];

const street = (id: string) => leadId(id);

export const act2Leads: readonly LeadStory[] = [
  // Nell at the door's glass in her husband's pit coat (story v2 C4; act2.pictures.md: every Act 2 arrival she brings).
  { lead: A2_MIDPOINT, channel: "door", shows: { glass: "office/glass/nell" } },
  { lead: A2_1, channel: "cobbler", circles: ["docks"] },
  { lead: A2_1B, channel: "paper", circles: ["docks", "cut"] },
  { lead: A2_2, channel: "door", circles: ["cut"], shows: { glass: "office/glass/nell" } },
  { lead: A2_3, channel: "rosa", circles: ["lantern", "precinct"] },
  { lead: A2_3B, channel: "phone", circles: ["precinct", "lantern"] },
  { lead: A2_4, channel: "phone", circles: ["lantern", "hill"] },
  // Story v2 C3: Rosa on the telephone.
  { lead: A2_10, channel: "rosa", circles: ["lantern", "precinct"] },
  { lead: A2_11, channel: "door", circles: ["cut"] },
  { lead: A2_5, channel: "phone" },
  { lead: A2_6, channel: "door" },
  { lead: A2_7, channel: "phone" },
  { lead: street("street_policy_writer_act2"), channel: "paper", circles: ["lantern", "street"] },
  { lead: street("street_tunnel_mouth_act2"), channel: "door", circles: ["cut"] },
  { lead: street("street_rye_under_the_bread_act2"), channel: "tag", circles: ["docks", "river"] },
  { lead: street("street_wake_at_the_anchor_act2"), channel: "cobbler", circles: ["docks", "cut"] },
  { lead: street("street_raid_wagon_act2"), channel: "phone", circles: ["precinct", "street"], about: ["bust/rosa"] },
  { lead: street("street_bag_man_act2"), channel: "rosa", circles: ["lantern"] },
  { lead: street("street_picket_coffee_act2"), channel: "door", circles: ["cut"] },
  { lead: street("street_rye_on_the_trolley_act2"), channel: "cobbler", circles: ["street"], about: ["bust/motorman"] },
  ...fightLeadStories,
];

// Rest and Study are in the office, every act (story v3 10.1, word for word): the cot and the desk lamp.
export const act2DaysOff: readonly DayOffStory[] = [
  // Pictures with no words (seams.pictures.md, Act 2's office): Doc at six sewing Augie's arm; Dot across the desk with
  // the colliery's safety reports; Rosa behind her bar at the Gilded Bell, pouring.
  { act: 2, kind: "rest", picture: "dayoff/rest.a2", speaker: "augie", knows: [], line: [] },
  { act: 2, kind: "study", picture: "dayoff/study.a2", speaker: "augie", knows: [], line: [] },
  {
    act: 2, kind: "fence", picture: "dayoff/shop.a2", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: [],
    hands: {},
  },
];

export const act2Story: ActStory = {
  act: 2,
  beat: [],
  // The office's days (seams.pictures.md, Act 2's office; story v2 C4 and C6): day 5, Doc's toe tag under the door (its
  // words set in code, W11); day 7, a gray kid glove across Ida's paper on the blotter, over its witness line, there to
  // the act's end; day 10, the union's handbill under the door (its words set in code). No words are spoken.
  days: { 5: { prop: "tag" }, 7: { prop: "glove", stays: true }, 10: { prop: "handbill" } },
};
