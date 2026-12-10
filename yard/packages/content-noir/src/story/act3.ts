// Act 3's story between cases, "The Long Night", written to office-and-city.md section 11 from the cases as built
// (act3/*.ts), story bible sections 5, 6 and 8, and run-whole.md (the book's path, Dot's arc, the payoffs). From the
// Ball on, the plants are paid: the homburg on Ashworth, the chalked palms, the lamps, one hand since 1849.

import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, JOE_NAMED } from "../flags.ts";
import { DOT_WILLING, JOE_PUT_DOWN, LEAGUE_KNOWS } from "../act3/flags.ts";
import { LAPEL_LAMP } from "../act2/flags.ts";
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
  add: [{ when: [on(DOT_WILLING)], then: "Dot came down off the dais by herself." }],
} as const;

export const act3Cases: readonly CaseStory[] = [
  // --- The cold open
  {
    case: THE_CIVIC_IMPROVEMENT_BALL, speaker: "augie", knows: ["hill", "press"],
    cracked: [],
    passed: [],
    add: [{ when: [on(LAPEL_LAMP)], then: "The doorman had bowed me in for the brass lamp on my lapel." }],
    hands: "A guest running the other way had one more.",
  },

  // --- The midpoint
  {
    case: THE_READING_ROOM, speaker: "bust/dot", knows: [],
    cracked: ["That's your name next to mine, mister. You'll tell the judge about that."],
    passed: [],
    add: [{ when: [on(JOE_NAMED)], then: "Whistling Joe Mercer was on page nine." }],
  },

  // --- The pool leads' cases
  {
    case: MAN_IN_THE_RAIN, speaker: "bust/tuesday", knows: ["jungle", "rail", "flats"],
    cracked: [],
    swap: [{
      when: [on(JOE_PUT_DOWN)],
      then: { cracked: ["You never said his name, Sloane. His mark stays on my pillar."] },
    }],
    hands: "Tuesday spat in the fire and had one more.",
  },
  {
    case: LAMPLIGHTERS_ROUND, speaker: "bust/yard_man", knows: ["rail", "flats"],
    cracked: ["Last time they lit a new lamp down here, the jungle was empty by spring."],
    passed: [],
    hands: "A yard man under the post had one more.",
  },
  {
    case: STOP_PRESS, speaker: "bust/foreman", knows: ["press", "street"],
    cracked: ["Take them with you. Nobody in that column is dead yet."],
    passed: [],
    add: [{ when: [on(FIRE_UNANSWERED)], then: "Lottie Brandt's name was the fourth slug." }],
    hands: "The foreman, wiping his hands, had one more.",
  },

  // --- The elites (never passed, rule 182)
  {
    case: ASHWORTHS_MIRRORS, speaker: "bust/graves", knows: ["hill", "house"],
    cracked: ["He's downstairs, sir. He's expecting you."],
    hands: "Ashworth, among the pieces, had one more.",
  },
  {
    case: ATHENAEUM_CHOIR, speaker: "bust/vail", knows: ["hill", "press"],
    cracked: ["Take it. Mr. Ashworth has us sing it every year."],
    hands: "A chorister, shaking, had one more.",
  },
  {
    case: EVERY_DEATH, speaker: "augie", knows: ["morgue", "hill"],
    cracked: [],
    hands: "The Recorder, wiping his pen, had one more.",
  },

  // --- The street, the same cracked or passed.
  {
    case: SHELL_GAME_3, speaker: "augie", knows: ["hill", "street"],
    cracked: [],
    hands: "A swell with clean hands had one more.",
  },
  {
    case: COAL_CELLAR_3, speaker: "bust/super", knows: ["flats", "street"],
    cracked: [],
    hands: "He leaned on his shovel and talked.",
  },
  {
    case: TRUCK_3, speaker: "bust/truck_driver", knows: ["docks", "river"],
    cracked: ["A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck."],
    hands: "When his teeth stopped, he talked.",
  },
  {
    case: TWO_DRUNKS_3, speaker: "augie", knows: ["docks"],
    cracked: [],
    hands: "Over the last round, a stevedore talked.",
  },
  {
    case: PADDY_WAGON_3, speaker: "bust/drifter", knows: ["rail", "precinct", "jungle"],
    cracked: [],
    hands: "He had one thing worth a dime.",
  },
  {
    case: DEAD_CART, speaker: "augie", knows: ["docks", "morgue"],
    cracked: [],
    hands: "She pressed a nickel and a rumor on me.",
  },
  {
    case: JUNGLE_COFFEE_3, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    cracked: ["Hold still, Sloane. That's so you come back out."],
    hands: "Tuesday spat in the fire and had one more.",
  },
  {
    case: LAST_CAR, speaker: "bust/motorman", knows: ["street", "hill"],
    cracked: [],
    hands: "At the barn, the motorman had a word.",
  },

  // --- The boss, Under Crown Hill in its two forms.
  { case: THE_LONG_STAIR, ...underCrownHill },
  { case: THE_SPUR, ...underCrownHill },
];

const street = (id: string) => leadId(id);

export const act3Leads: readonly LeadStory[] = [
  // A note under the door in Dot's hand (seams.pictures.md, Act 3's office).
  { lead: A3_MIDPOINT, channel: "door" },
  { lead: A3_1, channel: "chalk", circles: ["jungle", "rail"] },
  // Old Tuesday behind the glass himself; the cobbler holding up the evening paper (seams.pictures.md, Act 3's office).
  { lead: A3_1B, channel: "chalk", circles: ["jungle"], about: ["bust/tuesday"], shows: { glass: "office/glass/tuesday" } },
  { lead: A3_2, channel: "paper", circles: ["hill", "flats"], shows: { glass: "office/glass/cobbler" } },
  { lead: A3_2B, channel: "window", circles: ["rail", "flats"] },
  { lead: A3_3, channel: "phone", circles: ["press"] },
  // Sorkin's pawn ticket under the door; the cobbler with the society page.
  { lead: A3_4, channel: "door", shows: { prop: "pawn_ticket" } },
  { lead: A3_5, channel: "paper", shows: { glass: "office/glass/cobbler" } },
  { lead: A3_6, channel: "tag" },
  // Rosa on the telephone; the super with his lantern behind the glass (seams.pictures.md, Act 3's office).
  { lead: street("street_shell_game_act3"), channel: "door", circles: ["hill", "street"], shows: { ring: "telephone" } },
  { lead: street("street_coal_cellar_act3"), channel: "window", circles: ["flats"], about: ["bust/super"], shows: { glass: "office/glass/super" } },
  { lead: street("street_truck_off_the_pier_act3"), channel: "tag", circles: ["docks", "river"] },
  { lead: street("street_two_drunks_act3"), channel: "cobbler", circles: ["docks"] },
  { lead: street("street_paddy_wagon_act3"), channel: "chalk", circles: ["rail"], about: ["bust/drifter"] },
  { lead: street("street_dead_cart_act3"), channel: "tag", circles: ["docks", "morgue"] },
  { lead: street("street_jungle_coffee_act3"), channel: "chalk", circles: ["jungle"], about: ["bust/tuesday"], shows: { glass: "office/glass/tuesday" } },
  { lead: street("street_last_car_act3"), channel: "cobbler", circles: ["hill", "street"], about: ["bust/motorman"], shows: { glass: "office/glass/motorman" } },
];

// Rest and Study are in the office, every act (story v3 10.1, word for word): the cot and the desk lamp.
export const act3DaysOff: readonly DayOffStory[] = [
  // Pictures with no words (seams.pictures.md, Act 3's office): Augie asleep with the blind down; Dot across from him
  // with the Trust's ledgers; men in gray coats at Rosa's bar, silver coins on the wood.
  { act: 3, kind: "rest", picture: "dayoff/rest.a3", speaker: "augie", knows: [], line: [] },
  { act: 3, kind: "study", picture: "dayoff/study.a3", speaker: "augie", knows: [], line: [] },
  {
    act: 3, kind: "fence", picture: "dayoff/shop.a3", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: [],
    hands: "Rosa poured one more and sold me something.",
  },
];

export const act3Story: ActStory = {
  act: 3,
  beat: [],
  // The lamps come three steps closer, with no words (seams.pictures.md, Act 3's office): the new gas lamp outside the
  // window from the act's first office (the window's own painting), from day 5 the lamps lit the length of Cable
  // Street, from day 9 a brass lamp burning on the landing behind the door's glass, nobody near it.
  days: { 5: { window: "office/window.3.lamps" }, 9: { prop: "landing_lamp", stays: true } },
  hazed: {},
};
