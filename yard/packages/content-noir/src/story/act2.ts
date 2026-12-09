// Act 2's story between cases, "Dry Work", written to office-and-city.md section 11 from the cases as built
// (act2/*.ts), story bible sections 5 and 8 and run-whole.md. Act 2 never goes to Tuesday's Flats; Rosa, Doc and the
// telephone carry the act. The plants stay planted and unexplained: the payroll twice over, the bearings under Crown
// Hill, the silver signed for the C.I.L., the three Hales.

import { leadId } from "@yard/core";
import { LETTER_FOUND } from "../flags.ts";
import { CAVE_IN_UNANSWERED, COYLE_ASKING, DUNNE_PAYING } from "../act2/flags.ts";
import { BENNYS_ENVELOPE, DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, MOLLY_B, POUR_NIGHT, ROSA_HEARS, SECTION_FOUR, STEWARD } from "../act2/cases.ts";
import { LAST_CALL_AT_THE_GILDED_BELL, SLUICE_GATE_NINE, UNION_HALL_THURSDAY_NIGHT } from "../act2/spine.ts";
import { BAG_MAN, PICKET_COFFEE, POLICY_WRITER, RAID_WAGON, RYE_ON_THE_TROLLEY, RYE_UNDER_THE_BREAD, TUNNEL_MOUTH, WAKE_AT_THE_ANCHOR } from "../act2/street.ts";
import { A2_1, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_5, A2_6, A2_7, A2_9, A2_MIDPOINT } from "../act2/leads.ts";
import { on } from "./act1.ts";
import type { ActStory, CaseStory, DayOffStory, LeadStory } from "./types.ts";

export const act2Cases: readonly CaseStory[] = [
  // --- The cold open
  {
    case: LAST_CALL_AT_THE_GILDED_BELL, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/last_call" },
    opening: ["Rosa's redhead checked coats at the Gilded Bell, and the cops were coming tonight. I got there at a quarter to midnight."],
    cracked: ["Take it with you. I never saw it."],
    passed: ["Take it with you. I never saw it."],
    hands: {},
  },

  // --- The midpoint
  {
    case: UNION_HALL_THURSDAY_NIGHT, speaker: "bust/chairman", knows: ["cut", "docks"],
    picture: { cracked: "close/last_rally" },
    opening: ["Local 12's hall on a Thursday. Dunne's men stood along the walls with their arms folded. Nobody had the floor."],
    cracked: ["We're going down to sit in Number Nine until election day. Nobody digs for Hale till then."],
    passed: ["We're going down to sit in Number Nine until election day. Nobody digs for Hale till then."],
    // With the cave-in unanswered the reports send nobody home (the step's on-fill reads the flag).
    swap: [{
      when: [on(CAVE_IN_UNANSWERED)],
      then: {
        cracked: [],
        passed: [],
      },
    }],
    hands: {},
  },

  // --- The pool leads' cases
  {
    case: MOLLY_B, speaker: "bust/stevedore", knows: ["docks", "river"],
    picture: { cracked: "close/molly_b" },
    opening: ["Pier Nine on a Tuesday, the dock lights out. The *Molly B.* rode low for a boat full of fish."],
    openingBy: { [A2_1B]: ["I followed the fish trucks back to where they loaded: Pier Nine, lights out, and the *Molly B.*"] },
    cracked: ["That's going up to the company store at Number Nine. The miners pay double for it."],
    passed: ["That's going up to the company store at Number Nine. The miners pay double for it."],
    hands: {},
  },
  {
    case: STEWARD, speaker: "augie", knows: ["cut"],
    picture: { cracked: "close/stewards_report" },
    opening: ["Walt Pacek's widow said the site office kept its own hours. So did I."],
    cracked: [],
    passed: [],
  },
  {
    case: GLASS_PLATES, speaker: "bust/ostrow", knows: ["cut", "press", "hill"],
    picture: { cracked: "close/glass_plates" },
    opening: ["Emil Ostrow photographed every heading for the city, on glass. Dunne's men had found his darkroom before I did."],
    cracked: ["You keep the plates. Those men will be back for them."],
    passed: ["You keep the plates. Those men will be back for them."],
    hands: {},
  },
  {
    case: ROSA_HEARS, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/sergeants_game" },
    opening: ["Rosa poured me into the back room's empty chair. The bookkeeper dealt me in like I was money."],
    openingBy: { [A2_3B]: ["The sergeant gave me his chair and a pension's worth of advice. Rosa kept the bottle moving."] },
    cracked: ["The city pays those special police double what strikebreakers get."],
    passed: ["The city pays those special police double what strikebreakers get."],
    hands: {},
  },
  {
    case: HILL_ACCOUNT, speaker: "bust/night_man", knows: ["lantern", "street"],
    picture: { cracked: "close/hill_account" },
    opening: ["The Lantern Row Savings Bank after hours. The night man used to box, and told me so."],
    cracked: ["It all goes out again on Monday, to the mayor's campaign."],
    passed: ["It all goes out again on Monday, to the mayor's campaign."],
    hands: {},
  },
  {
    // No passed: nobody to fight.
    case: SECTION_FOUR, speaker: "bust/shift_boss", knows: ["cut"],
    picture: { cracked: "close/section_four" },
    opening: ["Section Four. The company's guard had a rifle and his orders. The men under the fall had a pipe and a hammer."],
    cracked: ["That's all four of them. The company's calling it an act of God, and I told them those props wouldn't hold."],
    hands: {},
  },

  // --- The elites (never passed, rule 182)
  {
    case: DEACONS_FURNACE, speaker: "augie", knows: ["docks", "lantern", "cut"],
    picture: { cracked: "close/coyles_furnace" },
    opening: ["The Coyle Brothers bottling plant, the furnace door open. The Deacon was reading Lamentations, chapter one."],
    cracked: [],
    hands: {},
  },
  {
    case: POUR_NIGHT, speaker: "bust/pour_man", knows: ["cut", "precinct"],
    picture: { cracked: "close/pour_night" },
    opening: ["Ten o'clock at the Cut. The concrete truck was backing up to the forms. Gus had never once been late."],
    cracked: ["We only talked to the union's lawyer. That's all we did."],
    hands: {},
  },
  {
    case: BENNYS_ENVELOPE, speaker: "bust/benny", knows: ["precinct", "lantern", "street"],
    head: "bust/benny_jaw",
    picture: { cracked: "close/bennys_envelope" },
    opening: ["Benny had the corner table at the Bell and an envelope half out of his pocket. Two men stood behind him."],
    cracked: ["It was only money, Augie."],
    hands: {},
  },

  // --- The street, the same cracked or passed.
  {
    case: POLICY_WRITER, speaker: "bust/big_sal", knows: ["lantern", "street"],
    picture: { cracked: "close/numbers_man" },
    opening: ["The policy writer worked the corner by the barbershop, slips in his hat and a Coyle man at his elbow."],
    cracked: ["That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead."],
    hands: {},
  },
  {
    case: TUNNEL_MOUTH, speaker: "bust/pit_miner", knows: ["cut"],
    picture: { cracked: "close/pit_mouth" },
    opening: ["The tunnel mouth at night, lamps on wires, crates coming up hand over hand."],
    cracked: ["Those are company divers. They work the old flooded tunnels."],
    hands: {},
  },
  {
    case: RYE_UNDER_THE_BREAD, speaker: "augie", knows: ["docks", "river"],
    picture: { cracked: "close/truck.a2" },
    opening: ["The bakery truck was going down nose first and the bread was floating. The rye wasn't."],
    cracked: [],
    hands: {},
  },
  {
    case: WAKE_AT_THE_ANCHOR, speaker: "augie", knows: ["docks", "cut"],
    picture: { cracked: "close/wake" },
    opening: ["The wake had the bootlegger by the collar. Nobody had the dead man's brother by the arm."],
    cracked: [],
    hands: {},
  },
  {
    case: RAID_WAGON, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    picture: { cracked: "close/raid_wagon" },
    opening: ["The wagon's doors were open, and Rosa was halfway to them, telling the dry squad about her rights."],
    cracked: [],
    hands: {},
  },
  {
    case: BAG_MAN, speaker: "augie", knows: ["lantern"],
    picture: { cracked: "close/bag_man" },
    opening: ["Friday on Lantern Row. Two bags, one man carrying both, and the night man waiting under the bell."],
    cracked: [],
    hands: {},
  },
  {
    case: PICKET_COFFEE, speaker: "augie", knows: ["cut"],
    picture: { cracked: "close/picket" },
    opening: ["The old sandhog at the burn barrel didn't look up. The scabs were drinking his coffee."],
    cracked: [],
    hands: {},
  },
  {
    case: RYE_ON_THE_TROLLEY, speaker: "bust/motorman", knows: ["street", "docks"],
    picture: { cracked: "close/rye_trolley" },
    opening: ["The Cable Street car, two men and four suitcases, and every suitcase clinked on the turns."],
    cracked: [],
    hands: {},
  },

  // --- The boss: the act's twist, and nothing after it but the act card.
  {
    case: SLUICE_GATE_NINE, speaker: "augie", knows: [],
    picture: { cracked: "close/sluice_gate" },
    opening: ["Dunne opened Sluice Gate Nine to drown his books. The water was already moving."],
    cracked: [],
  },
];

const street = (id: string) => leadId(id);

export const act2Leads: readonly LeadStory[] = [
  {
    lead: A2_MIDPOINT, channel: "door",
    arrives: ["A union handbill under the door, in two languages. Local 12 voted Thursday night on walking out. Dunne's men would line the walls, and the men in the seats knew their faces."],
  },
  { lead: A2_1, channel: "cobbler", circles: ["docks"], what: ["The *Molly B.* tied up at Pier Nine Tuesday nights with Canadian fish that didn't smell like fish. Coyle's boys unloaded her in the dark."] },
  { lead: A2_1B, channel: "paper", circles: ["docks", "cut"], what: ["Three Coyle Brothers fish trucks drove past the fish market every Tuesday night and into the Crown Line dig. Sandhogs don't eat that much fish."] },
  { lead: A2_2, channel: "door", circles: ["cut"], what: ["Walt Pacek, Local 12's steward, filed a safety report on the Crown Line and vanished that week. It said the tunnel ran the wrong way."] },
  { lead: A2_3, channel: "rosa", circles: ["lantern", "precinct"], what: ["Coyle's bookkeeper played stud tonight in the Bell's back room against a precinct sergeant. He played worse the more he drank. The house was pouring."] },
  { lead: A2_3B, channel: "phone", circles: ["precinct", "lantern"], what: ["A precinct sergeant had lost his pension to Coyle's bookkeeper, one Thursday at a time, in the Bell's back room. Tonight he wasn't playing."] },
  {
    lead: A2_4, channel: "phone", circles: ["lantern", "hill"],
    what: ["Coyle's money went out every Friday to an account his bookkeepers called the Hill, paid in silver. The Lantern Row Savings Bank cleared it."],
    add: [{ when: [on(LETTER_FOUND)], then: "Ashworth's letter, still in my coat, said silver up the Hill too." }],
  },
  { lead: A2_9, channel: "paper", circles: ["cut"], what: ["Section Four of the Crown Line caved in on four men. The company called it an act of God. Under it, somebody was still tapping."] },
  {
    lead: A2_5, channel: "phone",
    arrives: ["The telephone after hours, a Treasury man who wouldn't give his name. Leland Coyle was burning his books tonight at the bottling plant, reading Lamentations to the men who fed the furnace."],
    add: [{ when: [on(COYLE_ASKING)], then: "Coyle's people had been asking who I worked for." }],
    soured: ["Coyle heard. He doubled his choir and fed the furnace faster."],
  },
  {
    lead: A2_6, channel: "door",
    arrives: ["A note under the door in a sandhog's block capitals. Gus Vukovich poured footings at ten tonight. Three men on his roster had talked to the Treasury."],
    add: [{ when: [on(DUNNE_PAYING)], then: "Dunne had put fifty dollars on my head." }],
    soured: ["Gus heard, and moved the pour up an hour. The truck was already turning."],
  },
  {
    lead: A2_7, channel: "phone",
    arrives: ["Benny Lusk telephoned, friendly as a bill. A drink at the Gilded Bell tonight, his treat, about my pension. Benny never talked pensions without two men standing behind him."],
    soured: ["Benny brought four men instead of two, and a squad car."],
  },
  { lead: street("street_policy_writer_act2"), channel: "paper", circles: ["lantern", "street"], what: ["A policy writer on Lantern Row paid sixty to one on the number, and nobody on the Row had ever collected."] },
  { lead: street("street_tunnel_mouth_act2"), channel: "door", circles: ["cut"], what: ["Crates came up out of the Crown Line dig every night, carried by men who weren't sandhogs. Nobody ever dropped the timber gate."] },
  { lead: street("street_rye_under_the_bread_act2"), channel: "tag", circles: ["docks", "river"], what: ["A bakery truck went off Pier Nine before dawn, too heavy for bread, the driver still in the cab. The back of it clinked."] },
  { lead: street("street_wake_at_the_anchor_act2"), channel: "cobbler", circles: ["docks", "cut"], what: ["A sandhog died of bathtub gin, and his wake at the Anchor had found the man who sold it. The whole room was standing rounds."] },
  { lead: street("street_raid_wagon_act2"), channel: "phone", circles: ["precinct", "street"], about: ["bust/rosa"], what: ["The dry squad had Rosa Quill against their wagon on Lantern Row, in the rain. She said she only poured the stuff."] },
  { lead: street("street_bag_man_act2"), channel: "rosa", circles: ["lantern"], what: ["Coyle's bag man walked Friday's money down Lantern Row, and the Bell's night man waited under the bell sign. Only one bag was money."] },
  { lead: street("street_picket_coffee_act2"), channel: "door", circles: ["cut"], what: ["Scabs took the strikers' coffee off the picket line at the Cut, while the old sandhog at the burn barrel watched."] },
  { lead: street("street_rye_on_the_trolley_act2"), channel: "cobbler", circles: ["street"], about: ["bust/motorman"], what: ["Two men rode the Cable Street trolley with suitcases that clinked. The dry agents boarded at the car barn, end of the line."] },
];

// Rest and Study are in the office, every act (story v3 10.1, word for word): the cot and the desk lamp.
export const act2DaysOff: readonly DayOffStory[] = [
  { act: 2, kind: "rest", speaker: "augie", knows: [], line: [] },
  { act: 2, kind: "study", speaker: "augie", knows: [], line: [] },
  {
    act: 2, kind: "fence", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: [],
    hands: {},
  },
];

export const act2Story: ActStory = {
  act: 2,
  caption: "Rain on Cable Street. Coyle's car across the way, motor running.",
  call: { channel: "phone", words: ["The telephone, after midnight. Rosa Quill at the Gilded Bell: 'Your redhead checks coats here. The cops come tonight.'"] },
  beat: [],
  // R8 (story v3 10.2, word for word; speech in single quotes inside a narrated line, as stage 1 ruled). Days 5 and
  // 10 are C6's and C4's.
  days: { 7: { channel: "phone", words: ["The telephone. A voice that gave no name: 'The Hill remembers its witnesses, Mr. Sloane.'"] } },
  hazed: {  },
};
