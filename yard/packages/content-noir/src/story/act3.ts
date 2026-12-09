// Act 3's story between cases, "The Long Night", written to office-and-city.md section 11 from the cases as built
// (act3/*.ts), story bible sections 5, 6 and 8, and run-whole.md (the book's path, Dot's arc, the payoffs). From the
// Ball on, the plants are paid: the homburg on Ashworth, the chalked palms, the lamps, one hand since 1849.

import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, LETTER_BURNED, LETTER_FOUND } from "../flags.ts";
import { JOE_PUT_DOWN, LEAGUE_KNOWS } from "../act3/flags.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, LAMPLIGHTERS_ROUND, MAN_IN_THE_RAIN, STOP_PRESS } from "../act3/cases.ts";
import { THE_CIVIC_IMPROVEMENT_BALL, THE_LONG_STAIR, THE_READING_ROOM, THE_SPUR } from "../act3/spine.ts";
import { COAL_CELLAR_3, DEAD_CART, JUNGLE_COFFEE_3, LAST_CAR, PADDY_WAGON_3, SHELL_GAME_3, TRUCK_3, TWO_DRUNKS_3 } from "../act3/street.ts";
import { A3_1, A3_1B, A3_2, A3_2B, A3_3, A3_4, A3_5, A3_6, A3_MIDPOINT } from "../act3/leads.ts";
import { on } from "./act1.ts";
import type { ActStory, CaseStory, DayOffStory, LeadStory } from "./types.ts";

/** The last how of the run, before the ending's panels: the doorstep and the last image are theirs, not the how's. */
const underCrownHill = {
  speaker: "augie",
  knows: [],
  cracked: [],
  picture: { cracked: "close/ashworth_house" },
} as const;

export const act3Cases: readonly CaseStory[] = [
  // --- The cold open
  {
    case: THE_CIVIC_IMPROVEMENT_BALL, speaker: "augie", knows: ["hill", "press"],
    picture: { cracked: "close/ball" },
    opening: ["A Treasury man's subpoena for Mayor Hale, and a charity ball on Crown Hill to serve it at. The band was playing."],
    cracked: [],
    passed: [],
    hands: {},
  },

  // --- The midpoint
  {
    case: THE_READING_ROOM, speaker: "bust/dot", knows: [],
    picture: { cracked: "close/reading_room" },
    opening: ["The Athenaeum's reading room after hours. Dot at the long table, the book under both hands. The lamps were lighting one by one."],
    cracked: ["That's your name next to mine, mister. You'll tell the judge about that."],
    passed: [],
  },

  // --- The pool leads' cases
  {
    case: MAN_IN_THE_RAIN, speaker: "bust/tuesday", knows: ["jungle", "rail", "flats"],
    picture: { cracked: "close/man_in_the_rain", when: [{ when: [on(JOE_PUT_DOWN)], then: "close/man_in_the_rain.gone" }] },
    opening: ["Rain under the Viaduct, and only there. Tuesday kept his fire at the end of the block and pointed with his chin."],
    openingBy: { [A3_1B]: ["Tuesday met me at the end of the block, as near as he'd go. The man by the third pier hadn't moved."] },
    cracked: [],
    swap: [{
      when: [on(JOE_PUT_DOWN)],
      then: { cracked: ["You never said his name, Sloane. His mark stays on my pillar."] },
    }],
    hands: {},
  },
  {
    case: LAMPLIGHTERS_ROUND, speaker: "bust/yard_man", knows: ["rail", "flats"],
    picture: { cracked: "close/new_lamp" },
    opening: ["Dusk at the Kessler yards. A new lamp on an iron post, and the lamplighters coming down the Hill in their livery."],
    openingBy: { [A3_2B]: ["The new lamp stood where the water tower's shadow used to fall. The lamplighters were early."] },
    cracked: ["Last time they lit a new lamp down here, the jungle was empty by spring."],
    passed: [],
    hands: {},
  },
  {
    case: STOP_PRESS, speaker: "bust/foreman", knows: ["press", "street"],
    picture: { cracked: "close/stop_press", when: [{ when: [on(FIRE_UNANSWERED)], then: "close/stop_press.fire_unanswered" }] },
    opening: ["The *Ledger*'s composing room, the forms locked up, the Hill's copy on the stone. Type reads backwards."],
    cracked: ["Take them with you. Nobody in that column is dead yet."],
    passed: [],
    hands: {},
  },

  // --- The elites (never passed, rule 182)
  {
    case: ASHWORTHS_MIRRORS, speaker: "bust/graves", knows: ["hill", "house"],
    head: "bust/graves",
    picture: { cracked: "close/ashworths_mirrors" },
    opening: ["The top house on Crown Hill, every curtain drawn and every lamp lit. Ashworth answered his own door, in a gray homburg."],
    cracked: ["He's downstairs, sir. He's expecting you."],
    hands: {},
  },
  {
    case: ATHENAEUM_CHOIR, speaker: "bust/vail", knows: ["hill", "press"],
    head: "bust/vail",
    picture: { cracked: "close/athenaeum_choir" },
    opening: ["The Athenaeum rotunda before eight. Forty robes on the risers, and one more at the back."],
    cracked: ["Take it. Mr. Ashworth has us sing it every year."],
    hands: {},
  },
  {
    case: EVERY_DEATH, speaker: "augie", knows: ["morgue", "hill"],
    picture: { cracked: "close/every_death" },
    opening: ["The County Recorder's office after six. Every death since Harrow was a fort, on shelves to the ceiling."],
    cracked: [],
    hands: {},
  },

  // --- The street, the same cracked or passed.
  {
    case: SHELL_GAME_3, speaker: "augie", knows: ["hill", "street"],
    picture: { cracked: "close/split_pea" },
    opening: ["The Athenaeum steps, a white mask, three shells, and a line of swells waiting to lose."],
    cracked: [],
    hands: {},
  },
  {
    case: COAL_CELLAR_3, speaker: "bust/super", knows: ["flats", "street"],
    picture: { cracked: "close/coal_cellar.a3" },
    opening: ["The super held the lantern at the top of the stairs again. This time the rats were coming up."],
    cracked: [],
    hands: {},
  },
  {
    case: TRUCK_3, speaker: "bust/truck_driver", knows: ["docks", "river"],
    picture: { cracked: "close/truck.a3" },
    opening: ["Another truck off Pier Nine, nose first. A laundry truck, riding high."],
    cracked: ["A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck."],
    hands: {},
  },
  {
    case: TWO_DRUNKS_3, speaker: "augie", knows: ["docks"],
    picture: { cracked: "close/ushers" },
    opening: ["Outside the Anchor, two ushers in mourning black swinging at each other, and the League buying the crowd's rounds."],
    cracked: [],
    hands: {},
  },
  {
    case: PADDY_WAGON_3, speaker: "bust/drifter", knows: ["rail", "precinct", "jungle"],
    picture: { cracked: "close/paddy_wagon.a3" },
    opening: ["The drifter saw me and called me by my old rank. The black wagon had no markings at all."],
    cracked: [],
    hands: {},
  },
  {
    case: DEAD_CART, speaker: "augie", knows: ["docks", "morgue"],
    picture: { cracked: "close/dead_cart.a3" },
    opening: ["Two streets from the widow, the League's cart, a man in livery driving and a gentleman walking beside."],
    cracked: [],
    hands: {},
  },
  {
    case: JUNGLE_COFFEE_3, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/coffee.a3" },
    opening: ["Tuesday pointed with his chin at the thing by his fire. It held a cup like it remembered how."],
    cracked: ["Hold still, Sloane. That's so you come back out."],
    hands: {},
  },
  {
    case: LAST_CAR, speaker: "bust/motorman", knows: ["street", "hill"],
    picture: { cracked: "close/last_car" },
    opening: ["The last car up Crown Hill, two men in black, and one passenger who didn't know yet."],
    cracked: [],
    hands: {},
  },

  // --- The boss, Under Crown Hill in its two forms.
  { case: THE_LONG_STAIR, ...underCrownHill, opening: ["Under Crown Hill, at the foot of the League's stair. Hale waited by the mirror, and Dot stood on the dais in a League coat."] },
  { case: THE_SPUR, ...underCrownHill, opening: ["Pacek's tunnel ran to no station. I walked it to the end and found the station, and Dot on its dais."] },
];

const street = (id: string) => leadId(id);

export const act3Leads: readonly LeadStory[] = [
  {
    lead: A3_MIDPOINT, channel: "door",
    arrives: ["The Athenaeum's night porter came up my stairs with his cap in his hands. Dot had sent word: the library, after hours, alone. She had something she couldn't read and couldn't burn."],
  },
  { lead: A3_1, channel: "chalk", circles: ["jungle", "rail"], what: ["A man had stood two days in the rain under the Kessler Viaduct, where the jungle used to be. He didn't eat or sit."] },
  { lead: A3_1B, channel: "chalk", circles: ["jungle"], about: ["bust/tuesday"], what: ["Old Tuesday had stopped sleeping under the Viaduct. A man he'd buried in August stood by the third pier and wouldn't say his name."] },
  { lead: A3_2, channel: "paper", circles: ["hill", "flats"], what: ["The lamplighters climbed Crown Hill at dusk, forty-one lamps in order since 1849. Tonight they'd added a stop at the Kessler yards."] },
  { lead: A3_2B, channel: "window", circles: ["rail", "flats"], what: ["The gas company had no account for a new lamp at the Kessler yards. It went up all the same, to be lit at dusk."] },
  {
    lead: A3_3, channel: "phone", circles: ["press"],
    what: ["The *Ledger*'s composing room had set tomorrow's obituaries a day early: eleven paupers, all dead of the same thing, all in October."],
    add: [{ when: [on(FIRE_UNANSWERED)], then: "One of the eleven was Lottie Brandt." }],
  },
  {
    lead: A3_4, channel: "door",
    arrives: ["A pawn ticket under my door in Abe Sorkin's hand: forty silver hand mirrors, delivered over six years to Alderman Ashworth on Crown Hill. Ashworth had let his staff go Monday."],
    add: [
      { when: [on(LETTER_FOUND)], then: "His letter about the silver was still in my coat." },
      { when: [on(LETTER_BURNED)], then: "His papers had burned. He had nothing left to fear." },
    ],
    soured: ["Ashworth drew his curtains tighter, and his guests came early."],
  },
  {
    lead: A3_5, channel: "paper",
    arrives: ["The *Ledger*'s society page printed forty names for the League choir. Its photographer counted forty-one voices and hadn't been back to the paper since. The rotunda locked at eight."],
    add: [{ when: [on(LEAGUE_KNOWS)], then: "The League knew my face by then." }],
    soured: ["The choir moved its rehearsal up an hour. The doors were already locked."],
  },
  {
    lead: A3_6, channel: "tag",
    arrives: ["Doc sent a toe tag up with a boy, and a note. The County Recorder wrote the same cause of death on paupers every October, in the same hand. The office closed at six."],
    soured: ["The Recorder kept his lamps lit past six now, and his door locked."],
  },
  { lead: street("street_shell_game_act3"), channel: "door", circles: ["hill", "street"], what: ["A gentleman in a white mask ran a shell game on the Athenaeum steps. The swells who lost went home with chalk on their palms."] },
  { lead: street("street_coal_cellar_act3"), channel: "window", circles: ["flats"], about: ["bust/super"], what: ["The rats at 40 Tar Street poured up out of the coal chute all at once, like the cellar was on fire. It wasn't."] },
  { lead: street("street_truck_off_the_pier_act3"), channel: "tag", circles: ["docks", "river"], what: ["A laundry truck went off Pier Nine before dawn, the driver still in the cab. It was bound up the Hill with no linen aboard."] },
  { lead: street("street_two_drunks_act3"), channel: "cobbler", circles: ["docks"], what: ["Two League ushers drank a pauper's burial money at the Anchor. Now they were swinging at each other in the street."] },
  { lead: street("street_paddy_wagon_act3"), channel: "chalk", circles: ["rail"], about: ["bust/drifter"], what: ["A drifter off the morning freight had chalk on his palm, and a black wagon was backing up to him at the Kessler yards."] },
  { lead: street("street_dead_cart_act3"), channel: "tag", circles: ["docks", "morgue"], what: ["A widow on Pier Nine said a cart came for her husband before the morgue wagon could. The League paid a dollar a body."] },
  { lead: street("street_jungle_coffee_act3"), channel: "chalk", circles: ["jungle"], about: ["bust/tuesday"], what: ["Something sat at Tuesday's fire under the Viaduct every night now, drinking the coffee. It had no face, just a window."] },
  { lead: street("street_last_car_act3"), channel: "cobbler", circles: ["hill", "street"], about: ["bust/motorman"], what: ["The last trolley up Crown Hill ran empty but for whoever two men in black picked at the bottom. That passenger never rode back down."] },
];

// Rest and Study are in the office, every act (story v3 10.1, word for word): the cot and the desk lamp.
export const act3DaysOff: readonly DayOffStory[] = [
  { act: 3, kind: "rest", speaker: "augie", knows: [], line: [] },
  { act: 3, kind: "study", speaker: "augie", knows: [], line: [] },
  {
    act: 3, kind: "fence", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: [],
    hands: {},
  },
];

export const act3Story: ActStory = {
  act: 3,
  caption: "A gas lamp outside my window. The Flats never had one.",
  // C11 (story v3 7.3, word for word): the call is the lamp outside the window, after Act 3's opening cutscene.
  call: { channel: "window", words: ["The lamp outside my window lit itself at dusk. Nobody climbed the pole."] },
  beat: [],
  // R8 (story v3 10.2 and BUILD C11, word for word).
  days: { 9: { channel: "cobbler", words: ["Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up."] } },
  hazed: {},
};
