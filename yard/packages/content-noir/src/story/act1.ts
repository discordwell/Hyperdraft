// Act 1's story between cases, word for word as docs/yard/noir/bible/hub/office-and-city.md section 11.5 writes it
// (the model for Acts 2 and 3). Two departures, both dead text: an elite or a boss is never passed (rule 182), so their
// passed hows are left out; and Sorkin's runner is a swap on the cracked how, since the passed how already says the
// Ragman heard.

import type { FlagId } from "@yard/core";
import { leadId } from "@yard/core";
import { LETTER_BURNED, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT } from "../act1/flags.ts";
import { WINE_CELLAR } from "../act1/wine-cellar.ts";
import { NIGHT_COURT } from "../act1/boss.ts";
import { ANCHOR, ASHWORTH_STUDY, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, CLEAN_HANDS, GRAY_HOMBURG, NINTH_STREET, SORKIN, TAR_STREET, TWELVE_DOLLARS, WATER_TOWER } from "../act1/cases.ts";
import { FULTON_STREET_AT_DAWN, SOMEBODYS_BEEN_IN_HER_ROOM, SORKINS_VAULT, THE_JUNGLE_UNDER_THE_VIADUCT, THE_LEDGER_CAGE, THE_ROOFS } from "../act1/spine.ts";
import { COAL_CELLAR, JUNGLE_COFFEE, PADDY_WAGON, RAGMANS_CART, SHELL_GAME, TROLLEY_DIPS, TRUCK_OFF_THE_PIER, TWO_DRUNKS } from "../act1/street.ts";
import { A1_1, A1_10, A1_11, A1_1B, A1_3, A1_3B, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B, A1_9, A1_MIDPOINT } from "../act1/leads.ts";
import { fightArrivals, fightCloses } from "../act1/fights/index.ts";
import type { ActStory, CaseStory, DayOffStory, FlagCondition, LeadStory } from "./types.ts";

export const on = (flag: FlagId): FlagCondition => ({ cond: "flag", flag, set: true });

// Story v3 C1's close, for all three forms (STORY.md 5.1, 41 words), landed ahead of the rest of C1 (Her Mark 4a's look,
// finding 1): the old close sold the black book to the Dunne people, and the closing cutscene that follows it burns it.
// The words table's line is the Ragman's, dying on the boards, and his portrait stands beside it (BUILD-WORDS W2).
// Each form closes on its own picture (the 4d look, finding 3): close/ragman's open wire cage in the loft is the Cage's;
// on the Roofs Dot was in a pigeon loft, in the Vault behind bars. Until the art run paints `close/ragman.roofs` and
// `close/ragman.vault` (their jobs: games/four-dollars/art/words.ts), those two closes name no picture and show the
// form's own place behind his line, as a close with no found thing does.
const ragmanLoft = (picture: string | null) =>
  ({
    speaker: "bust/ragman",
    head: "bust/ragman",
    ...(picture === null ? {} : { picture: { cracked: picture } }),
    cracked: ["You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper."],
    knows: [],
  }) as const;

export const act1Cases: readonly CaseStory[] = [
  // --- The cold opens
  {
    case: SOMEBODYS_BEEN_IN_HER_ROOM, speaker: "bust/landlady", knows: ["flats", "laundry", "street"],
    picture: { cracked: "close/dots_room", passed: "close/dots_room.fought" },
    cracked: ["Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly."],
    passed: ["Out my window, the both of them, and one of them limping. Ragman's men, I'd say. And who pays for the glass?"],
    hands: { says: "Here's one for nothing." },
  },
  {
    case: NIGHT_COURT, speaker: "bust/june", knows: ["street", "precinct", "flats"],
    picture: { passed: "close/night_court.fought" },
    cracked: ["A gentleman in gray gloves came looking for her, and she ran for the Viaduct."],
    passed: ["A gentleman in gray gloves, that's who she ran from, and she went toward the Viaduct. Now I'm going, before they come back."],
    hands: {},
  },
  {
    case: FULTON_STREET_AT_DAWN, speaker: "bust/fulton_kid", knows: ["street", "pawn", "flats"],
    picture: { cracked: "close/fulton", passed: "close/fulton.fought" },
    cracked: ["She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it."],
    passed: ["She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it."],
    hands: {},
  },

  // --- The midpoint
  {
    case: THE_JUNGLE_UNDER_THE_VIADUCT, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/jungle", when: [{ when: [on(TUESDAY_TAUGHT)], then: "close/jungle.tuesday_taught" }] },
    cracked: ["The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours."],
    passed: ["The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours."],
    hands: {},
  },

  // --- The pool leads' cases
  {
    case: WINE_CELLAR, speaker: "bust/bridget", knows: ["house"],
    picture: { cracked: "close/wine_cellar", passed: "close/wine_cellar.fought" },
    cracked: ["Would you speak to Fritz Haller for me? I owe him eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead."],
    passed: ["Cook will dock me for that bottle, and I owe Fritz Haller eleven dollars besides. Now he wants a letter out of Mr. Ashworth's study instead."],
  },
  {
    case: ANCHOR, speaker: "bust/haller", knows: ["docks", "street"],
    picture: { cracked: "close/anchor" },
    cracked: ["Take it. I can't read it anyhow."],
    passed: ["All right! It's in my hatband."],
    hands: {},
  },
  {
    case: ASHWORTH_STUDY, speaker: "bust/bridget", knows: ["house", "hill"],
    picture: { cracked: "close/study", passed: "close/study.fought", when: [{ when: [on(LETTER_BURNED)], then: "close/study.letter_burned" }] },
    cracked: ["You keep that, sir. If Fritz wants it so badly, he can ask you for it."],
    passed: ["Cook wants to know who's to serve at dinner, now you've laid out the butler."],
    swap: [{ when: [on(LETTER_BURNED)], then: { cracked: ["He burned it? Then I still owe Fritz eleven dollars."] } }],
    hands: {},
  },
  {
    case: WATER_TOWER, speaker: "bust/brakeman", knows: ["rail", "docks"],
    picture: { cracked: "close/water_tower", passed: "close/water_tower.fought" },
    cracked: ["Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing."],
    passed: ["Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing."],
  },
  {
    case: GRAY_HOMBURG, speaker: "bust/harbor_cop", knows: ["docks", "river"],
    picture: { cracked: "close/under_the_pier" },
    cracked: ["That's three this month out of the lake with no shoes on."],
    passed: ["That's three this month out of the lake with no shoes on."],
  },
  {
    case: CLEAN_HANDS, speaker: "bust/doc", knows: ["morgue", "river", "docks"],
    picture: { cracked: "close/morgue" },
    cracked: ["That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag."],
    passed: ["That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag."],
    hands: {},
  },
  {
    case: NINTH_STREET, speaker: "bust/vendor", knows: ["street", "press"],
    cracked: ["I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring."],
    passed: ["I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring."],
    hands: {},
  },
  {
    // No passed: only the steps close it.
    case: TAR_STREET, speaker: "bust/lottie", knows: ["flats", "laundry"],
    picture: { cracked: "close/fire" },
    cracked: ["You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman."],
    hands: {},
  },
  {
    case: SORKIN, speaker: "bust/sorkin", knows: ["pawn", "street"],
    cracked: ["The silver? A charity buys it, and who am I to ask? You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft."],
    passed: ["Look at my back room, Mr. Sloane! All right, the Ragman keeps a vault under his loft. And you think he didn't hear all that?"],
    swap: [{
      when: [on(RAGMAN_WARNED)],
      then: {
        cracked: ["The silver? A charity buys it, and who am I to ask? You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft.", "And the boy who went out the back while you read? Where do you think he's running?"],
        passed: ["Look at my back room, Mr. Sloane! All right, the Ragman keeps a vault under his loft. And you think he didn't hear all that?"],
      },
    }],
    hands: {},
  },

  // --- The elites (never passed, rule 182)
  {
    case: BIG_SAL_OFFICE, speaker: "bust/big_sal", knows: ["street", "flats"],
    head: "bust/big_sal",
    picture: { cracked: "close/sal" },
    cracked: ["There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed."],
    hands: { by: "bust/sal_boy", says: "Want a tip? Costs a dollar." },
  },
  {
    case: TWELVE_DOLLARS, speaker: "bust/peacoat", knows: ["street", "jungle", "press"],
    head: "bust/peacoat",
    cracked: ["All right, all right! Some swell in a gray homburg paid me for that reporter's notebook. It was all about bums going missing out of the jungle."],
    hands: {},
  },
  {
    case: CABLE_STREET_SCHOOL, speaker: "augie", knows: ["street", "docks"],
    head: "bust/professor",
    picture: { cracked: "close/school" },
    cracked: ["He didn't say a word until his mother's stop."],
    answer: { speaker: "bust/stanley", line: ["You won't tell my ma about the wallets, will you?"] },
    hands: {},
  },

  // --- The street. A street case's how is the same cracked or passed: the street does not care how.
  {
    case: SHELL_GAME, speaker: "bust/cobbler", knows: ["street"],
    picture: { cracked: "close/shell_game" },
    cracked: ["There was never a pea? I've been picking the left one all summer."],
    passed: ["You knocked him cold, and I still don't know which shell it was."],
    hands: {},
  },
  {
    case: COAL_CELLAR, speaker: "bust/super", knows: ["flats", "street"],
    picture: { cracked: "close/coal_cellar" },
    cracked: ["There's heat on the fifth floor! Here's your dollar. I'd shake your hand, but I know where it's been."],
    passed: ["You ran them all off, so I went down and lit it myself. Here's your dollar anyhow."],
    hands: {},
  },
  {
    case: TRUCK_OFF_THE_PIER, speaker: "bust/truck_driver", knows: ["docks", "river"],
    picture: { cracked: "close/truck" },
    cracked: ["I can't swim. I told them that when they gave me the harbor route."],
    hands: {},
  },
  {
    case: TWO_DRUNKS, speaker: "bust/stevedore", knows: ["docks"],
    picture: { cracked: "close/two_drunks" },
    cracked: ["They're buying each other drinks. It turns out neither one ever met the girl."],
    passed: ["You put them both on the ground, and they got up friends. Neither one ever met the girl."],
    hands: {},
  },
  {
    case: PADDY_WAGON, speaker: "bust/drifter", knows: ["rail", "precinct"],
    cracked: ["I never knew you, Mr. Sloane. I read about you in the paper, when you went up against your captain. Thanks all the same."],
    hands: {},
  },
  {
    case: RAGMANS_CART, speaker: "bust/doc", knows: ["docks", "morgue"],
    picture: { cracked: "close/cart" },
    cracked: ["She's burying him in it, Augie. She wants to sew the button on first."],
    passed: ["There's blood on it that isn't his, Augie. She says she'll get it out."],
    hands: {},
  },
  {
    case: JUNGLE_COFFEE, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/coffee" },
    cracked: ["He says he was saving it for the boys. He ain't said which boys."],
    passed: ["He'd have poured you a cup, Sloane, if you'd let him stand up."],
    hands: {},
  },
  {
    case: TROLLEY_DIPS, speaker: "bust/motorman", knows: ["street", "docks"],
    picture: { cracked: "close/trolley" },
    cracked: ["Everybody got his wallet back. That's bad for business, mister. Mine."],
    passed: ["That was a friend of mine you put off my car. He had my quarter on him."],
    hands: {},
  },

  // --- The boss, the Ragman's Loft in its three forms: the act's last how, with nothing after it but the act card.
  { case: THE_ROOFS, ...ragmanLoft(null) },
  { case: SORKINS_VAULT, ...ragmanLoft(null) },
  { case: THE_LEDGER_CAGE, ...ragmanLoft("close/ragman") },
  ...fightCloses,
];

const street = (id: string) => leadId(id);

export const act1Leads: readonly LeadStory[] = [
  // Old Tuesday himself behind the door's glass, chalk on the frame (first-run.new.md 37).
  { lead: A1_MIDPOINT, channel: "chalk", shows: { prop: "chalk", glass: "office/glass/tuesday" } },
  { lead: A1_1, channel: "phone", circles: ["house"] },
  { lead: A1_1B, channel: "phone", circles: ["house"] },
  { lead: A1_3, channel: "chalk", circles: ["jungle", "rail"] },
  { lead: A1_3B, channel: "cobbler", circles: ["rail", "docks"], about: ["bust/brakeman"] },
  { lead: A1_6, channel: "door", circles: ["street"], about: ["bust/vendor"] },
  { lead: A1_6B, channel: "paper", circles: ["street", "press"], about: ["bust/vendor"] },
  { lead: A1_7, channel: "ida", circles: ["flats", "laundry"], about: ["bust/lottie"] },
  { lead: A1_7B, channel: "window", circles: ["flats"], about: ["bust/lottie"] },
  { lead: A1_8, channel: "door", circles: ["pawn", "street"], about: ["bust/sorkin"] },
  { lead: A1_8B, channel: "cobbler", circles: ["pawn", "laundry"], about: ["bust/sorkin", "bust/ida"] },
  // Sal's card stuck in the door frame, printed and pencilled (first-run.new.md 16; its words set in code, W11).
  { lead: A1_9, channel: "door", shows: { prop: "sal_card" } },
  // The cobbler behind the glass holding up the evening paper (first-run.new.md 52; its masthead set in code, W11).
  { lead: A1_10, channel: "paper", shows: { glass: "office/glass/cobbler" } },
  // A woman in a church hat behind the door's glass (first-run.new.md 72).
  { lead: A1_11, channel: "door", shows: { glass: "office/glass/kowalczyk" } },
  { lead: street("street_shell_game_act1"), channel: "door", circles: ["street"] },
  { lead: street("street_coal_cellar_act1"), channel: "window", circles: ["flats"], about: ["bust/super"] },
  { lead: street("street_truck_off_the_pier_act1"), channel: "phone", circles: ["docks", "river"] },
  { lead: street("street_two_drunks_act1"), channel: "cobbler", circles: ["docks"] },
  { lead: street("street_paddy_wagon_act1"), channel: "chalk", circles: ["rail", "precinct"], about: ["bust/drifter"] },
  { lead: street("street_ragmans_cart_act1"), channel: "tag", circles: ["docks", "morgue"] },
  { lead: street("street_jungle_coffee_act1"), channel: "chalk", circles: ["jungle"] },
  { lead: street("street_trolley_dips_act1"), channel: "cobbler", circles: ["street"], about: ["bust/motorman"] },
  ...fightArrivals,
];

// A day off's close is a picture with no words (first-run.new.md 40 and 97; act1.read.md 83): the desk at two with the
// coffee pot; Augie asleep on the cot under the map, his shoes on; Sorkin's long glass counter, the back room's curtain
// nailed shut once the run has read his tickets.
export const act1DaysOff: readonly DayOffStory[] = [
  { act: 1, kind: "rest", picture: "dayoff/cot", speaker: "augie", knows: [], line: [] },
  { act: 1, kind: "study", picture: "dayoff/desk", speaker: "augie", knows: [], line: [] },
  {
    act: 1, kind: "fence", picture: "dayoff/counter", pictureWhen: [{ when: [on(SORKIN_TICKETS)], then: "dayoff/counter.nailed" }], speaker: "bust/sorkin", knows: ["pawn", "street"],
    line: [],
    lineWhen: [{ when: [on(SORKIN_TICKETS)], then: [] }],
    hands: {},
  },
];

export const act1Story: ActStory = {
  act: 1,
  beat: [],
  // Day 9 (the plan's Act 1, act1.read.md 84): the road kid from Tuesday's fire at the door's glass, his face beside his
  // one line, the only line the office speaks in Act 1; a cage in yellow chalk on the door frame from that morning on.
  days: { 9: { speaker: "bust/road_kid", words: ["Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning."], glass: "office/glass/road_kid", prop: "chalk_cage", stays: true } },
};
