// Act 2's story between cases, "Dry Work", written to office-and-city.md section 11 from the cases as built
// (act2/*.ts), story bible sections 5 and 8 and run-whole.md. Act 2 never goes to Tuesday's Flats; Rosa, Doc and the
// telephone carry the act. The plants stay planted and unexplained: the payroll twice over, the bearings under Crown
// Hill, the silver signed for the C.I.L., the three Hales.

import { leadId } from "@yard/core";
import { LETTER_FOUND } from "../flags.ts";
import { CAVE_IN_UNANSWERED, COYLE_ASKING, DUNNE_PAYING, LAPEL_LAMP } from "../act2/flags.ts";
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
    opening: ["Rosa's redhead checked coats at the Gilded Bell, and the cops were coming tonight. I got there at a quarter to midnight."],
    cracked: ["Dot went out through the coat room with a little black book held to her chest. In the alley Rosa lit my cigarette. 'Lifted it back out of a coat tonight,' she said. 'Whose, I didn't see.'"],
    passed: ["The raid took the Bell apart and never found the coat-check girl. Benny Lusk watched from the front door and arrested nobody. In the alley Rosa lit my cigarette. 'Your redhead had a little black book,' she said."],
    hands: "Rosa had heard one more thing.",
  },

  // --- The midpoint
  {
    case: UNION_HALL_THURSDAY_NIGHT, speaker: "bust/chairman", knows: ["cut", "docks"],
    opening: ["Local 12's hall on a Thursday. Dunne's men stood along the walls with their arms folded. Nobody had the floor."],
    cracked: ["I read the buried safety reports into the microphone, one a minute. The sandhogs put on their caps and went home. The chairman walked me out under the three Hales. 'Family resemblance,' he said."],
    passed: ["Dunne's men went out the back doors the hard way. The vote went to the floor, and the floor walked out. Under the three Hales, the chairman shook my hand like it might go off."],
    // With the cave-in unanswered the reports send nobody home (the step's on-fill reads the flag).
    swap: [{
      when: [on(CAVE_IN_UNANSWERED)],
      then: {
        cracked: ["I read the buried safety reports into the microphone, one a minute. Section Four's shift sat in the back and wouldn't stand for anybody. The chairman walked me out under the three Hales. 'Family resemblance,' he said."],
        passed: ["Dunne's men went out the back doors the hard way. The vote went to the floor, and the floor walked out. Under the three Hales, the chairman shook my hand like it might go off."],
      },
    }],
    add: [{ when: [on(LAPEL_LAMP)], then: "A brass lamp pin from under the seats went in my pocket." }],
    hands: "The chairman had one more thing for me.",
  },

  // --- The pool leads' cases
  {
    case: MOLLY_B, speaker: "augie", knows: ["docks", "river"],
    opening: ["Pier Nine on a Tuesday, the dock lights out. The *Molly B.* rode low for a boat full of fish."],
    openingBy: { [A2_1B]: ["I followed the fish trucks back to where they loaded: Pier Nine, lights out, and the *Molly B.*"] },
    cracked: ["Under the fish the crates held Canadian rye, packed in straw. Every lid was stenciled CROWN LINE, by hand. Coyle's rye was riding the city's subway before the city did."],
    passed: ["The dock boss went into the lake and his boys went in after him. The crates stayed on the pier: rye under the fish, every lid stenciled CROWN LINE."],
    hands: "A stevedore who'd watched from the crane had one more.",
  },
  {
    case: STEWARD, speaker: "augie", knows: ["cut"],
    opening: ["Walt Pacek's widow said the site office kept its own hours. So did I."],
    cracked: ["Pacek's survey was in the drafting table, under the payroll. The tunnel bent under Crown Hill, to no station. The city's inspector had photographed every heading on glass, and Dunne's men were asking where he kept the plates."],
    passed: ["The men walked off and Dunne's gunman went down the ladder the fast way. Pacek's survey was in the drafting table: the tunnel bent under Crown Hill, to no station. Pinned to it, a receipt for the city inspector's glass plates."],
  },
  {
    case: GLASS_PLATES, speaker: "bust/ostrow", knows: ["cut", "press", "hill"],
    opening: ["Emil Ostrow photographed every heading for the city, on glass. Dunne's men had found his darkroom before I did."],
    cracked: ["Ostrow wrapped the dry plates in his undershirt and gave them to me. The bearings ran under Crown Hill, the same as Pacek's survey. 'The city paid for every one,' he said. 'Nobody at City Hall ever looked.'"],
    passed: ["The man with the kerosene never struck his match. Ostrow's plates came through wet and whole, and he gave them to me in his undershirt. The bearings ran under Crown Hill."],
    hands: "Ostrow, packing up his trays, told me one more.",
  },
  {
    case: ROSA_HEARS, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    opening: ["Rosa poured me into the back room's empty chair. The bookkeeper dealt me in like I was money."],
    openingBy: { [A2_3B]: ["The sergeant gave me his chair and a pension's worth of advice. Rosa kept the bottle moving."] },
    cracked: ["On his fifth drink the bookkeeper gave up the dig's payroll figure like a coat: twice what the digging cost. Rosa wiped the table after. 'Somebody's paying for a tunnel twice,' she said. 'Once for the hole.'"],
    passed: ["Coyle's boys left by the peephole door, and the bookkeeper left under the table. He'd said a number on the way down: twice what the dig cost. Rosa poured me the last of his bottle."],
    hands: "Rosa topped me up and had one more.",
  },
  {
    case: HILL_ACCOUNT, speaker: "augie", knows: ["lantern", "street"],
    opening: ["The Lantern Row Savings Bank after hours. The night man used to box, and told me so."],
    cracked: ["Every Friday's silver was signed for in one careful hand: C. Ashworth, for the C.I.L. The Civic Improvement League. Rich men who like the old lamps. I copied the signature and left the silver where it was."],
    passed: ["The night man went ten rounds again, short. I left with the deposit books under my coat. Every Friday's silver, signed for in one careful hand: C. Ashworth, for the C.I.L."],
    hands: "The night man, sitting up, sold me one more.",
  },
  {
    // No passed: nobody to fight.
    case: SECTION_FOUR, speaker: "bust/shift_boss", knows: ["cut"],
    opening: ["Section Four. The company's guard had a rifle and his orders. The men under the fall had a pipe and a hammer."],
    cracked: ["We brought all four up by their tapping. The shift boss counted them twice and sat down in the mud. 'Company said act of God,' he said. 'God don't shore with green timber.'"],
    hands: "The shift boss, still sitting, told me one more.",
  },

  // --- The elites (never passed, rule 182)
  {
    case: DEACONS_FURNACE, speaker: "augie", knows: ["docks", "lantern", "cut"],
    opening: ["The Coyle Brothers bottling plant, the furnace door open. The Deacon was reading Lamentations, chapter one."],
    cracked: ["Coyle went down quoting Jeremiah. The pages that hadn't burned were the dig's, in his own hand: rye down the Crown Line, money back up the Hill. I beat out my sleeve and kept them."],
    hands: "Coyle's stoker, hands up, had one more.",
  },
  {
    case: POUR_NIGHT, speaker: "augie", knows: ["cut", "precinct"],
    opening: ["Ten o'clock at the Cut. The concrete truck was backing up to the forms. Gus had never once been late."],
    cracked: ["The three men came out of the forms gray to the knees and shaking. Gus went down in his own wet concrete. One of the three walked me to the gate and wouldn't let go of my hand."],
    hands: "At the gate, one of the three had one more.",
  },
  {
    case: BENNYS_ENVELOPE, speaker: "bust/benny", knows: ["precinct", "lantern", "street"],
    opening: ["Benny had the corner table at the Bell and an envelope half out of his pocket. Two men stood behind him."],
    cracked: ["Benny sat on the Bell's floor holding his jaw. The envelope had my name on it in his hand. I left it on the table. 'Three kids, Augie,' he said. I knew. I'd stood up at two christenings."],
    hands: "Benny, from the floor, had one more thing.",
  },

  // --- The street, the same cracked or passed.
  {
    case: POLICY_WRITER, speaker: "augie", knows: ["lantern", "street"],
    opening: ["The policy writer worked the corner by the barbershop, slips in his hat and a Coyle man at his elbow."],
    cracked: ["Every slip in his hat carried the same number. The Row got its nickels back. The policy writer got a head start."],
    hands: "A barber in his doorway had one more.",
  },
  {
    case: TUNNEL_MOUTH, speaker: "augie", knows: ["cut"],
    opening: ["The tunnel mouth at night, lamps on wires, crates coming up hand over hand."],
    cracked: ["The timber gate came down like a church door. The crates stayed in the tunnel, and so did the men who carried them, until morning."],
    hands: "A sandhog off the night shift had one more.",
  },
  {
    case: RYE_UNDER_THE_BREAD, speaker: "augie", knows: ["docks", "river"],
    opening: ["The bakery truck was going down nose first and the bread was floating. The rye wasn't."],
    cracked: ["The driver came up blue and asked after his cases before his breath. I let him think they were on the bottom."],
    hands: "When his teeth stopped, he talked.",
  },
  {
    case: WAKE_AT_THE_ANCHOR, speaker: "augie", knows: ["docks", "cut"],
    opening: ["The wake had the bootlegger by the collar. Nobody had the dead man's brother by the arm."],
    cracked: ["Nobody swung. Feeney paid for the coffin and the brother let him live. They drank to the dead man together, which is the Anchor's idea of justice."],
    hands: "Over the last round, the brother talked.",
  },
  {
    case: RAID_WAGON, speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    opening: ["The wagon's doors were open, and Rosa was halfway to them, telling the dry squad about her rights."],
    cracked: ["The wagon went back to the Fourth with nobody in it. Rosa fixed her waves in its mirror. 'I only pour it,' she said. 'You I'd pour for free.'"],
    hands: "Rosa, dry again, had one more.",
  },
  {
    case: BAG_MAN, speaker: "augie", knows: ["lantern"],
    opening: ["Friday on Lantern Row. Two bags, one man carrying both, and the night man waiting under the bell."],
    cracked: ["The right bag held Friday's take and a deposit slip for the Lantern Row Savings Bank. The night man never got it. Neither did Coyle."],
    hands: "A shoeshine boy under the bell had one more.",
  },
  {
    case: PICKET_COFFEE, speaker: "augie", knows: ["cut"],
    opening: ["The old sandhog at the burn barrel didn't look up. The scabs were drinking his coffee."],
    cracked: ["The scabs' wagon went back empty and the coffee came back hot. The old sandhog poured me the first cup, which on a picket line is a speech."],
    hands: "Over the second cup, the old man talked.",
  },
  {
    case: RYE_ON_THE_TROLLEY, speaker: "bust/motorman", knows: ["street", "docks"],
    opening: ["The Cable Street car, two men and four suitcases, and every suitcase clinked on the turns."],
    cracked: ["The suitcases went off the back platform at Ninth into a coal cart. The dry agents boarded at the barn and found two men with nothing to carry. The motorman winked."],
    hands: "At the barn, the motorman had a word.",
  },

  // --- The boss: the act's twist, and nothing after it but the act card.
  {
    case: SLUICE_GATE_NINE, speaker: "augie", knows: [],
    opening: ["Dunne opened Sluice Gate Nine to drown his books. The water was already moving."],
    cracked: ["Dunne went under with his valve key. His payroll book said it plain: the dig's money came from City Hall, and the tunnel bent under Crown Hill to no station. Dot had walked up the Hill to sell the book back."],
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
  { act: 2, kind: "rest", speaker: "augie", knows: [], line: ["Rain on the glass all night. Doc came up at six and sewed what he could."] },
  { act: 2, kind: "study", speaker: "augie", knows: [], line: ["Dot brought the colliery's safety reports. We read them under the lamp till two."] },
  {
    act: 2, kind: "fence", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: ["I sell drinks and I sell what I hear. Only one of them's watered."],
    hands: "Rosa poured one more and sold me something.",
  },
];

export const act2Story: ActStory = {
  act: 2,
  caption: "Rain on Cable Street. Coyle's car across the way, motor running.",
  call: { channel: "phone", words: ["The telephone, after midnight. Rosa Quill at the Gilded Bell: 'Your redhead checks coats here. The cops come tonight.'"] },
  beat: ["Nothing new on the desk but the rain. I walked the beat."],
  // R8 (story v3 10.2, word for word; speech in single quotes inside a narrated line, as stage 1 ruled). Days 5 and
  // 10 are C6's and C4's.
  days: { 7: { channel: "phone", words: ["The telephone. A voice that gave no name: 'The Hill remembers its witnesses, Mr. Sloane.'"] } },
  hazed: { crown_hill: "The Hill's gates were shut, and its lamps unlit." },
};
