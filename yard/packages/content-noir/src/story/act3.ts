// Act 3's story between cases, "The Long Night", written to office-and-city.md section 11 from the cases as built
// (act3/*.ts), story bible sections 5, 6 and 8, and run-whole.md (the book's path, Dot's arc, the payoffs). From the
// Ball on, the plants are paid: the homburg on Ashworth, the chalked palms, the lamps, one hand since 1849.

import { leadId } from "@yard/core";
import { FIRE_UNANSWERED } from "../act1/flags.ts";
import { JOE_PUT_DOWN } from "../act3/flags.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, LAMPLIGHTERS_ROUND, MAN_IN_THE_RAIN, STOP_PRESS } from "../act3/cases.ts";
import { THE_CIVIC_IMPROVEMENT_BALL, THE_READING_ROOM } from "../act3/spine.ts";
import { fightCaseStories, fightLeadStories } from "../act3/fights/index.ts";
import { houseCases } from "../act3/house.ts";
import { COAL_CELLAR_3, DEAD_CART, JUNGLE_COFFEE_3, LAST_CAR, PADDY_WAGON_3, SHELL_GAME_3, TRUCK_3, TWO_DRUNKS_3 } from "../act3/street.ts";
import { A3_1, A3_1B, A3_2, A3_2B, A3_3, A3_4, A3_5, A3_6, A3_7, A3_MIDPOINT } from "../act3/leads.ts";
import { on } from "./act1.ts";
import type { ActStory, CaseStory, DayOffStory, LeadStory } from "./types.ts";

/** The last how of the run, before the ending's panels: the doorstep and the last image are theirs, not the how's. */
const underCrownHill = {
  speaker: "bust/ashworth",
  knows: [],
  cracked: ["I find I'm overdrawn, Mr. Sloane."],
  picture: { cracked: "close/ashworth_house" },
} as const;

export const act3Cases: readonly CaseStory[] = [
  // --- The cold open
  {
    case: THE_CIVIC_IMPROVEMENT_BALL, speaker: "bust/ashworth", knows: ["hill", "press"],
    picture: { cracked: "close/ball" },
    cracked: ["Thank you, Mr. Sloane. I've been served before. I simply outlive the paper."],
    passed: ["You have broken several of my ushers, Mr. Sloane. I'll put them on your account."],
    hands: {},
  },

  // --- The midpoint
  {
    case: THE_READING_ROOM, speaker: "bust/dot", knows: [],
    picture: { cracked: "close/reading_room" },
    cracked: ["That's your name next to mine, mister. You'll tell the judge about that."],
    passed: ["Nobody left to say quiet, mister. Hold the lamp."],
  },

  // --- The pool leads' cases
  {
    case: MAN_IN_THE_RAIN, speaker: "bust/tuesday", knows: ["jungle", "rail", "flats"],
    picture: { cracked: "close/man_in_the_rain", when: [{ when: [on(JOE_PUT_DOWN)], then: "close/man_in_the_rain.gone" }] },
    cracked: ["You said his name, and he came to the fire. Nobody'd said it since August."],
    swap: [{
      when: [on(JOE_PUT_DOWN)],
      then: { cracked: ["You never said his name, Sloane. His mark stays on my pillar."] },
    }],
    hands: {},
  },
  {
    case: LAMPLIGHTERS_ROUND, speaker: "bust/yard_man", knows: ["rail", "flats"],
    picture: { cracked: "close/new_lamp" },
    cracked: ["Last time they lit a new lamp down here, the jungle was empty by spring."],
    passed: ["They all went down, and not one of them hollered. Did you notice that?"],
    hands: {},
  },
  {
    case: STOP_PRESS, speaker: "bust/foreman", knows: ["press", "street"],
    picture: { cracked: "close/stop_press", when: [{ when: [on(FIRE_UNANSWERED)], then: "close/stop_press.fire_unanswered" }] },
    cracked: ["Take them with you. Nobody in that column is dead yet."],
    passed: ["They paid for that page in advance. I'm going to run it blank."],
    hands: {},
  },

  // --- The elites (never passed, rule 182)
  {
    case: ASHWORTHS_MIRRORS, speaker: "bust/graves", knows: ["hill", "house"],
    head: "bust/graves",
    picture: { cracked: "close/ashworths_mirrors" },
    cracked: ["He's downstairs, sir. He's expecting you."],
    hands: {},
  },
  {
    case: ATHENAEUM_CHOIR, speaker: "bust/vail", knows: ["hill", "press"],
    head: "bust/vail",
    picture: { cracked: "close/athenaeum_choir" },
    cracked: ["Take it. Mr. Ashworth has us sing it every year."],
    hands: {},
  },
  {
    case: EVERY_DEATH, speaker: "bust/doc", knows: ["morgue", "hill"],
    picture: { cracked: "close/every_death" },
    cracked: ["Leave the October books with me, Augie. I'm going to write in what they died of."],
    hands: {},
  },

  // --- The street, the same cracked or passed.
  {
    case: SHELL_GAME_3, speaker: "bust/rosa", knows: ["hill", "street"],
    picture: { cracked: "close/split_pea" },
    cracked: ["There was a pea after all? Every one of my swells swore there wasn't."],
    passed: ["You flattened them. My swells are still scrubbing at that chalk."],
    hands: {},
  },
  {
    case: COAL_CELLAR_3, speaker: "bust/super", knows: ["flats", "street"],
    picture: { cracked: "close/coal_cellar.a3" },
    cracked: ["It's lit. That long white thing, did you see it? No. Don't tell me."],
    passed: ["It's quiet down there now. I'm moving to my sister's all the same."],
    hands: {},
  },
  {
    case: TRUCK_3, speaker: "bust/truck_driver", knows: ["docks", "river"],
    picture: { cracked: "close/truck.a3" },
    cracked: ["A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck."],
    hands: {},
  },
  {
    case: TWO_DRUNKS_3, speaker: "bust/stevedore", knows: ["docks"],
    picture: { cracked: "close/ushers" },
    cracked: ["They said they'd buried a nobody. I asked them his name, and they had it written down."],
    passed: ["They bought me four drinks before you knocked them flat. I feel bad about it."],
    hands: {},
  },
  {
    case: PADDY_WAGON_3, speaker: "bust/drifter", knows: ["rail", "precinct", "jungle"],
    picture: { cracked: "close/paddy_wagon.a3" },
    cracked: ["I've washed it twice, Mr. Sloane. It comes back white."],
    passed: ["Did you see who drove that wagon off, Mr. Sloane? I didn't either."],
    hands: {},
  },
  {
    case: DEAD_CART, speaker: "bust/doc", knows: ["docks", "morgue"],
    picture: { cracked: "close/dead_cart.a3" },
    cracked: ["I offered to write his name on it, Augie. She's doing it herself."],
    passed: ["She walked past every man you put down, Augie, and went straight to him."],
    hands: {},
  },
  {
    case: JUNGLE_COFFEE_3, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/coffee.a3" },
    cracked: ["Hold still, Sloane. That's so you come back out."],
    hands: {},
  },
  {
    case: LAST_CAR, speaker: "bust/motorman", knows: ["street", "hill"],
    picture: { cracked: "close/last_car" },
    cracked: ["That's the first one I've brought back down in a month."],
    passed: ["Who's going to take these fellows off my car? It's the end of the line."],
    hands: {},
  },

  // --- The boss, the Ashworth House in each of its ten forms (story v2 C10): one close, his gloves and homburg in the dust.
  ...houseCases.map((c) => ({ case: c.id, ...underCrownHill })),

  // --- The new fights (act3/fights/)
  ...fightCaseStories,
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
  { lead: A3_7, channel: "phone", circles: ["hill"] },
  // Rosa on the telephone; the super with his lantern behind the glass (seams.pictures.md, Act 3's office).
  { lead: street("street_shell_game_act3"), channel: "door", circles: ["hill", "street"], shows: { ring: "telephone" } },
  { lead: street("street_coal_cellar_act3"), channel: "window", circles: ["flats"], about: ["bust/super"], shows: { glass: "office/glass/super" } },
  { lead: street("street_truck_off_the_pier_act3"), channel: "tag", circles: ["docks", "river"] },
  { lead: street("street_two_drunks_act3"), channel: "cobbler", circles: ["docks"] },
  { lead: street("street_paddy_wagon_act3"), channel: "chalk", circles: ["rail"], about: ["bust/drifter"] },
  { lead: street("street_dead_cart_act3"), channel: "tag", circles: ["docks", "morgue"] },
  { lead: street("street_jungle_coffee_act3"), channel: "chalk", circles: ["jungle"], about: ["bust/tuesday"], shows: { glass: "office/glass/tuesday" } },
  { lead: street("street_last_car_act3"), channel: "cobbler", circles: ["hill", "street"], about: ["bust/motorman"], shows: { glass: "office/glass/motorman" } },

  // --- The new fights' (act3/fights/)
  ...fightLeadStories,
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
    hands: {},
  },
];

export const act3Story: ActStory = {
  act: 3,
  beat: [],
  // The lamps come three steps closer, with no words (seams.pictures.md, Act 3's office): the new gas lamp outside the
  // window from the act's first office (the window's own painting), from day 5 the lamps lit the length of Cable
  // Street, from day 9 a brass lamp burning on the landing behind the door's glass, nobody near it.
  days: { 5: { window: "office/window.3.lamps" }, 9: { prop: "landing_lamp", stays: true } },
};
