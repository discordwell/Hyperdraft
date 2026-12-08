// Act 3's story between cases, "The Long Night", written to office-and-city.md section 11 from the cases as built
// (act3/*.ts), story bible sections 5, 6 and 8, and run-whole.md (the book's path, Dot's arc, the payoffs). From the
// Ball on, the plants are paid: the homburg on Ashworth, the chalked palms, the lamps, one hand since 1849.

import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, JOE_NAMED, LETTER_BURNED, LETTER_FOUND } from "../flags.ts";
import { DOT_WILLING, JOE_PUT_DOWN, LEAGUE_KNOWS, RENT_ROLL_READ } from "../act3/flags.ts";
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
  cracked: ["The black lamp went out, and the door in the mirror shut the way a mouth shuts. Hale was an old man on a cold floor, as old as his posters said."],
  add: [{ when: [on(DOT_WILLING)], then: "Dot came down off the dais by herself." }],
} as const;

export const act3Cases: readonly CaseStory[] = [
  // --- The cold open
  {
    case: THE_CIVIC_IMPROVEMENT_BALL, speaker: "augie", knows: ["hill", "press"],
    opening: ["A Treasury man's subpoena for Mayor Hale, and a charity ball on Crown Hill to serve it at. The band was playing."],
    cracked: ["I served Hale, and the chandeliers went out. The mirror didn't break. It opened, the way a mouth opens, and the band kept playing. Hale folded the subpoena into his sash and smiled at me."],
    passed: ["The ballroom emptied through the French doors, and something went back into the mirror. Hale never took the paper. He stood by the glass and let the band play on."],
    add: [{ when: [on(LAPEL_LAMP)], then: "The doorman had bowed me in for the brass lamp on my lapel." }],
    hands: "A guest running the other way had one more.",
  },

  // --- The midpoint
  {
    case: THE_READING_ROOM, speaker: "bust/dot", knows: [],
    opening: ["The Athenaeum's reading room after hours. Dot at the long table, the book under both hands. The lamps were lighting one by one."],
    cracked: ["By the last lamp we read it: the League's rent roll, in hobo chalk, the names of people nobody looks for. Page eleven was Dot's. She tore it out and kept it. At the door a gentleman offered his arm, and she took it."],
    passed: ["The ushers went out through the stacks. Dot let me read it anyway: the League's rent roll, in hobo chalk. Page eleven was hers. She kept it, and took a gentleman's arm at the door."],
    add: [{ when: [on(JOE_NAMED)], then: "Whistling Joe Mercer was on page nine." }],
  },

  // --- The pool leads' cases
  {
    case: MAN_IN_THE_RAIN, speaker: "bust/tuesday", knows: ["jungle", "rail", "flats"],
    opening: ["Rain under the Viaduct, and only there. Tuesday kept his fire at the end of the block and pointed with his chin."],
    openingBy: { [A3_1B]: ["Tuesday met me at the end of the block, as near as he'd go. The man by the third pier hadn't moved."] },
    cracked: ["I said his name, Joe Mercer, and he walked off into the rain toward Tuesday's fire. Tuesday rubbed out a tally on his pillar. 'That one's square,' he said."],
    swap: [{
      when: [on(JOE_PUT_DOWN)],
      then: { cracked: ["I put him down, and he went the way the rain goes, into the cinders. Tuesday never said the name. He left the tally on his pillar where it was."] },
    }],
    hands: "Tuesday spat in the fire and had one more.",
  },
  {
    case: LAMPLIGHTERS_ROUND, speaker: "augie", knows: ["rail", "flats"],
    opening: ["Dusk at the Kessler yards. A new lamp on an iron post, and the lamplighters coming down the Hill in their livery."],
    openingBy: { [A3_2B]: ["The new lamp stood where the water tower's shadow used to fall. The lamplighters were early."] },
    cracked: ["The new lamp went out and stayed out. The lamplighters climbed back up the Hill in good order, as if they'd meant to. The yard men stood under the dark post a long time."],
    passed: ["The round went back up the Hill in pieces. The new lamp burned on behind me, and nobody at the yards would stand under it."],
    hands: "A yard man under the post had one more.",
  },
  {
    case: STOP_PRESS, speaker: "augie", knows: ["press", "street"],
    opening: ["The *Ledger*'s composing room, the forms locked up, the Hill's copy on the stone. Type reads backwards."],
    cracked: ["I lifted the column out of the form, eleven names in lead. The foreman let me take the slugs. 'Never set the dead early,' he said. 'Not once in thirty years.'"],
    passed: ["The ushers went down the back stairs. I lifted the column anyway, eleven names in lead, and the foreman looked the other way while I did."],
    add: [{ when: [on(FIRE_UNANSWERED)], then: "Lottie Brandt's name was the fourth slug." }],
    hands: "The foreman, wiping his hands, had one more.",
  },

  // --- The elites (never passed, rule 182)
  {
    case: ASHWORTHS_MIRRORS, speaker: "augie", knows: ["hill", "house"],
    opening: ["The top house on Crown Hill, every curtain drawn and every lamp lit. Ashworth answered his own door, in a gray homburg."],
    cracked: ["The mirror broke the way ice breaks, and the room was only a room. Ashworth sat among the pieces in his homburg. 'It showed the rent,' he said. 'It always showed the rent.'"],
    hands: "Ashworth, among the pieces, had one more.",
  },
  {
    case: ATHENAEUM_CHOIR, speaker: "augie", knows: ["hill", "press"],
    opening: ["The Athenaeum rotunda before eight. Forty robes on the risers, and one more at the back."],
    cracked: ["The hymn broke in the middle of a word, and the forty-first voice went out like a lamp. Honoria Vail sat down on the risers and did not sing again."],
    hands: "A chorister, shaking, had one more.",
  },
  {
    case: EVERY_DEATH, speaker: "augie", knows: ["morgue", "hill"],
    opening: ["The County Recorder's office after six. Every death since Harrow was a fort, on shelves to the ceiling."],
    cracked: ["Every October, one hand: Ambrose Hale, since 1849. I struck the Octobers through, one ledger at a time. The Recorder watched me do it and wrote down the time."],
    hands: "The Recorder, wiping his pen, had one more.",
  },

  // --- The street, the same cracked or passed.
  {
    case: SHELL_GAME_3, speaker: "augie", knows: ["hill", "street"],
    opening: ["The Athenaeum steps, a white mask, three shells, and a line of swells waiting to lose."],
    cracked: ["The pea was a chalk pellet. The swells went home with clean hands and didn't know why they'd been scared. I kept the pea."],
    hands: "A swell with clean hands had one more.",
  },
  {
    case: COAL_CELLAR_3, speaker: "bust/super", knows: ["flats", "street"],
    opening: ["The super held the lantern at the top of the stairs again. This time the rats were coming up."],
    cracked: ["The chute stayed shut and the furnace stayed lit. Whatever was long and white went back the way it came, toward the Cut. The super paid me two dollars and didn't want them back."],
    hands: "He leaned on his shovel and talked.",
  },
  {
    case: TRUCK_3, speaker: "augie", knows: ["docks", "river"],
    opening: ["Another truck off Pier Nine, nose first. A laundry truck, riding high."],
    cracked: ["The driver came up with chalk on both palms and no idea who'd hired him. He'd been told to drive up the Hill and wait. I told him to drive anywhere else."],
    hands: "When his teeth stopped, he talked.",
  },
  {
    case: TWO_DRUNKS_3, speaker: "augie", knows: ["docks"],
    opening: ["Outside the Anchor, two ushers in mourning black swinging at each other, and the League buying the crowd's rounds."],
    cracked: ["Both ushers went home on a dray. The crowd drank the rest of the pauper's money to his name, which nobody knew."],
    hands: "Over the last round, a stevedore talked.",
  },
  {
    case: PADDY_WAGON_3, speaker: "bust/drifter", knows: ["rail", "precinct", "jungle"],
    opening: ["The drifter saw me and called me by my old rank. The black wagon had no markings at all."],
    cracked: ["The black wagon went back up the Hill empty. The drifter scrubbed his palm raw in a rain barrel and shook my hand with it."],
    hands: "He had one thing worth a dime.",
  },
  {
    case: DEAD_CART, speaker: "augie", knows: ["docks", "morgue"],
    opening: ["Two streets from the widow, the League's cart, a man in livery driving and a gentleman walking beside."],
    cracked: ["The widow's man went to Doc's cold room under his own name. The gentleman walked on beside an empty cart, back up the Hill."],
    hands: "She pressed a nickel and a rumor on me.",
  },
  {
    case: JUNGLE_COFFEE_3, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    opening: ["Tuesday pointed with his chin at the thing by his fire. It held a cup like it remembered how."],
    cracked: ["The thing at the fire went out like a window going dark. Its bindle held a pair of work boots with nobody's feet in them. Tuesday kept the boots by the fire."],
    hands: "Tuesday spat in the fire and had one more.",
  },
  {
    case: LAST_CAR, speaker: "bust/motorman", knows: ["street", "hill"],
    opening: ["The last car up Crown Hill, two men in black, and one passenger who didn't know yet."],
    cracked: ["The marked man rode back down with me, white as his collar. The motorman rang the bell twice at the bottom, which he never does."],
    hands: "At the barn, the motorman had a word.",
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

export const act3DaysOff: readonly DayOffStory[] = [
  {
    act: 3, kind: "rest", speaker: "bust/doc", knows: ["morgue", "river", "docks"],
    line: ["Doc lent me a slab in the cold room. Nobody looks for a man there."],
    hands: "Doc had a toe tag with news on it.",
  },
  {
    // The Reading Room's night porter was the League's (he fights there as an Usher), so after it a stranger lets him in.
    act: 3, kind: "study", speaker: "augie", knows: [],
    line: ["The night porter let me into the reading room. The lamps lit themselves at six."],
    lineWhen: [{ when: [on(RENT_ROLL_READ)], then: ["A new night porter let me into the reading room. He didn't ask my name."] }],
  },
  {
    act: 3, kind: "fence", speaker: "bust/rosa", knows: ["lantern", "precinct", "docks", "street"],
    line: ["The Hill drinks here now. They tip in silver."],
    hands: "Rosa poured one more and sold me something.",
  },
];

export const act3Story: ActStory = {
  act: 3,
  caption: "A gas lamp outside my window. The Flats never had one.",
  call: { channel: "door", words: ["A Treasury man left a subpoena for Mayor Hale on my desk, and no way in. The Civic Improvement Ball was Saturday."] },
  beat: ["Nothing on the desk. The new lamp outside lit for nobody. I walked the beat."],
  hazed: {},
};
