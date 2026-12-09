// Act 1's story between cases, word for word as docs/yard/noir/bible/hub/office-and-city.md section 11.5 writes it
// (the model for Acts 2 and 3). Two departures, both dead text: an elite or a boss is never passed (rule 182), so their
// passed hows are left out; and Sorkin's runner is a swap on the cracked how, since the passed how already says the
// Ragman heard.

import type { FlagId } from "@yard/core";
import { leadId } from "@yard/core";
import { LETTER_BURNED, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT, WORD_OUT, JOE_NAMED } from "../flags.ts";
import { WINE_CELLAR } from "../act1/wine-cellar.ts";
import { NIGHT_COURT } from "../act1/boss.ts";
import { ANCHOR, ASHWORTH_STUDY, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, CLEAN_HANDS, GRAY_HOMBURG, NINTH_STREET, SORKIN, TAR_STREET, TWELVE_DOLLARS, WATER_TOWER } from "../act1/cases.ts";
import { FULTON_STREET_AT_DAWN, SOMEBODYS_BEEN_IN_HER_ROOM, SORKINS_VAULT, THE_JUNGLE_UNDER_THE_VIADUCT, THE_LEDGER_CAGE, THE_ROOFS } from "../act1/spine.ts";
import { COAL_CELLAR, JUNGLE_COFFEE, PADDY_WAGON, RAGMANS_CART, SHELL_GAME, TROLLEY_DIPS, TRUCK_OFF_THE_PIER, TWO_DRUNKS } from "../act1/street.ts";
import { A1_1, A1_10, A1_11, A1_1B, A1_3, A1_3B, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B, A1_9, A1_MIDPOINT } from "../act1/leads.ts";
import { IDA_ON_THE_LANDING } from "./channels.ts";
import type { ActStory, CaseStory, DayOffStory, FlagCondition, LeadStory } from "./types.ts";

export const on = (flag: FlagId): FlagCondition => ({ cond: "flag", flag, set: true });

// Story v3 C1's close, for all three forms (STORY.md 5.1, 41 words), landed ahead of the rest of C1 (Her Mark 4a's look,
// finding 1): the old close sold the black book to the Dunne people, and the closing cutscene that follows it burns it.
// The words table's line is the Ragman's, dying on the boards, and his portrait stands beside it (BUILD-WORDS W2).
const ragmanLoft = {
  speaker: "bust/ragman",
  head: "bust/ragman",
  picture: { cracked: "close/ragman" },
  cracked: ["You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper."],
  knows: [],
} as const;

export const act1Cases: readonly CaseStory[] = [
  // --- The cold opens
  {
    case: SOMEBODYS_BEEN_IN_HER_ROOM, speaker: "bust/landlady", knows: ["flats", "laundry", "street"],
    picture: { cracked: "close/dots_room", passed: "close/dots_room.fought" },
    opening: ["Ida gave me the key to Dot's room. The landlady said two cousins had gone up an hour before me. Dot has no cousins."],
    cracked: ["Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly."],
    passed: ["Out my window, the both of them, and one of them limping. Ragman's men, I'd say. And who pays for the glass?"],
    hands: { says: "Here's one for nothing." },
  },
  {
    case: NIGHT_COURT, speaker: "bust/june", knows: ["street", "precinct", "flats"],
    picture: { passed: "close/night_court.fought" },
    opening: ["June Lacey saw Dot run, and the Fourth was holding her for vagrancy. I reached night court before the Ragman's lawyer. Just."],
    cracked: ["A gentleman in gray gloves came looking for her, and she ran for the Viaduct."],
    passed: ["A gentleman in gray gloves, that's who she ran from, and she went toward the Viaduct. Now I'm going, before they come back."],
    hands: {},
  },
  {
    case: FULTON_STREET_AT_DAWN, speaker: "bust/fulton_kid", knows: ["street", "pawn", "flats"],
    picture: { cracked: "close/fulton", passed: "close/fulton.fought" },
    opening: ["Dot ran with a crew of dips off Fulton Street. They split the night's take on a stoop at dawn. One of them had something of hers."],
    cracked: ["She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it."],
    passed: ["She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it."],
    hands: {},
  },

  // --- The midpoint
  {
    case: THE_JUNGLE_UNDER_THE_VIADUCT, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/jungle", when: [{ when: [on(TUESDAY_TAUGHT)], then: "close/jungle.tuesday_taught" }] },
    opening: ["Tuesday's fire under the Viaduct. Every man at it could tell a cop by his shoes."],
    cracked: ["She had a ticket west and never used it. And she drew a mark on my pillar that ain't one of ours."],
    passed: ["She had a ticket west and never used it. And she drew a mark on my pillar that ain't one of ours."],
    hands: {},
  },

  // --- The pool leads' cases
  {
    case: WINE_CELLAR, speaker: "bust/bridget", knows: ["house"],
    picture: { cracked: "close/wine_cellar", passed: "close/wine_cellar.fought" },
    opening: ["Cook let me in the kitchen door. The maid had been down an hour, and the cellar door sticks."],
    openingBy: { [A1_1B]: ["Mrs. Daly pointed at the cellar door with a ladle and went back to her stove."] },
    cracked: ["Would you speak to Fritz Haller for me? I owe him eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead."],
    passed: ["Cook will dock me for that bottle, and I owe Fritz Haller eleven dollars besides. Now he wants a letter out of Mr. Ashworth's study instead."],
  },
  {
    case: ANCHOR, speaker: "bust/haller", knows: ["docks", "street"],
    picture: { cracked: "close/anchor" },
    opening: ["Haller drank at the Anchor on Pier Nine until they closed it around him. Bridget's eleven dollars was my excuse."],
    cracked: ["Take it. I can't read it anyhow."],
    passed: ["All right! It's in my hatband."],
    hands: {},
  },
  {
    case: ASHWORTH_STUDY, speaker: "bust/bridget", knows: ["house", "hill"],
    picture: { cracked: "close/study", passed: "close/study.fought", when: [{ when: [on(LETTER_BURNED)], then: "close/study.letter_burned" }] },
    opening: ["The Alderman dined at the Athenaeum on Thursdays. His housekeeper let me in by the area door and didn't watch."],
    cracked: [],
    passed: [],
    swap: [{ when: [on(LETTER_BURNED)], then: { cracked: [] } }],
    hands: {},
  },
  {
    case: WATER_TOWER, speaker: "bust/brakeman", knows: ["rail", "docks"],
    picture: { cracked: "close/water_tower", passed: "close/water_tower.fought" },
    opening: ["Tuesday wouldn't come within a block of the tower. I found the brakeman instead, and bought him another."],
    openingBy: { [A1_3B]: ["I paid the brakeman's tab at the Anchor. He walked me as far as the yard fence."] },
    cracked: ["Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing."],
    passed: ["Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing."],
  },
  {
    case: GRAY_HOMBURG, speaker: "bust/harbor_cop", knows: ["docks", "river"],
    picture: { cracked: "close/under_the_pier" },
    opening: ["The Packard slept behind a Pier Nine warehouse. New padlock, old door. I brought a hatpin."],
    cracked: ["That's three this month out of the lake with no shoes on."],
    passed: ["That's three this month out of the lake with no shoes on."],
  },
  {
    case: CLEAN_HANDS, speaker: "bust/doc", knows: ["morgue", "river", "docks"],
    picture: { cracked: "close/morgue" },
    opening: ["Doc left the coal door open and his back turned. The floater had a number. I meant to get him a name."],
    cracked: ["That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag."],
    passed: ["That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag."],
    hands: {},
  },
  {
    case: NINTH_STREET, speaker: "bust/vendor", knows: ["street", "press"],
    opening: ["Friday on Ninth. The vendor saw me coming and put his cigar box under the counter."],
    openingBy: { [A1_6B]: ["I bought a paper I didn't want and stood where the hoods would have to walk around me."] },
    cracked: ["I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring."],
    passed: ["I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring."],
    hands: {},
  },
  {
    // No passed: nobody to fight.
    case: TAR_STREET, speaker: "bust/lottie", knows: ["flats", "laundry"],
    picture: { cracked: "close/fire" },
    opening: ["Smoke out of every window of 112. The stairs had gone first. Lottie was still up there."],
    openingBy: { [A1_7B]: ["The fire box was still ringing. No engine. Lottie was in the third-floor back."] },
    cracked: ["You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman."],
    hands: {},
  },
  {
    case: SORKIN, speaker: "bust/sorkin", knows: ["pawn", "street"],
    opening: ["Sorkin's back room was behind a curtain. He saw me coming in the glass of his counter."],
    openingBy: { [A1_8B]: ["I put Ida's pawn ticket on Sorkin's counter. He looked at it like it owed him money."] },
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
    opening: ["Sal sees anybody who owes him. I told his boys at the door I owed him plenty."],
    cracked: ["There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed."],
    hands: { by: "bust/sal_boy", says: "Want a tip? Costs a dollar." },
  },
  {
    case: TWELVE_DOLLARS, speaker: "bust/peacoat", knows: ["street", "jungle", "press"],
    head: "bust/peacoat",
    opening: ["Payday under the Viaduct, a crowd to hide in. The Peacoat sat on the steps, laughing."],
    cracked: ["All right, all right! Some swell in a gray homburg paid me for that reporter's notebook. It was all about bums going missing out of the jungle."],
    hands: {},
  },
  {
    case: CABLE_STREET_SCHOOL, speaker: "augie", knows: ["street", "docks"],
    head: "bust/professor",
    picture: { cracked: "close/school" },
    opening: ["I trailed the class back from the fish market to Cable Street. Stanley was keeping the door."],
    cracked: ["He didn't say a word until his mother's stop."],
    answer: { speaker: "bust/stanley", line: ["You won't tell my ma about the wallets, will you?"] },
    hands: {},
  },

  // --- The street. A street case's how is the same cracked or passed: the street does not care how.
  {
    case: SHELL_GAME, speaker: "augie", knows: ["street"],
    picture: { cracked: "close/shell_game" },
    opening: ["Cable and Ninth. I watched three rounds of the shells before I watched the hands."],
    cracked: [],
    hands: {},
  },
  {
    case: COAL_CELLAR, speaker: "bust/super", knows: ["flats", "street"],
    picture: { cracked: "close/coal_cellar" },
    opening: ["The super held the lantern at the top of the stairs and not one step lower."],
    cracked: [],
    hands: {},
  },
  {
    case: TRUCK_OFF_THE_PIER, speaker: "augie", knows: ["docks", "river"],
    picture: { cracked: "close/truck" },
    opening: ["The cab was going down nose first. The harbor police were still at lunch."],
    cracked: [],
    hands: {},
  },
  {
    case: TWO_DRUNKS, speaker: "augie", knows: ["docks"],
    picture: { cracked: "close/two_drunks" },
    opening: ["Outside the Anchor the crowd made a ring and laid money on it."],
    cracked: [],
    hands: {},
  },
  {
    case: PADDY_WAGON, speaker: "bust/drifter", knows: ["rail", "precinct"],
    opening: ["The drifter saw me from the boxcar and called me by my old rank."],
    cracked: ["I never knew you, Mr. Sloane. I read about you in the paper, when you went up against your captain. Thanks all the same."],
    hands: {},
  },
  {
    case: RAGMANS_CART, speaker: "augie", knows: ["docks", "morgue"],
    picture: { cracked: "close/cart" },
    opening: ["Two streets from the widow, a cart piled with other men's coats."],
    cracked: [],
    hands: {},
  },
  {
    case: JUNGLE_COFFEE, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    picture: { cracked: "close/coffee" },
    opening: ["Tuesday pointed with his chin at a man alone by his own fire."],
    cracked: [],
    hands: {},
  },
  {
    case: TROLLEY_DIPS, speaker: "bust/motorman", knows: ["street", "docks"],
    picture: { cracked: "close/trolley" },
    opening: ["I rode the Cable Street car to the end of the line, standing."],
    cracked: [],
    hands: {},
  },

  // --- The boss, the Ragman's Loft in its three forms: the act's last how, with nothing after it but the act card.
  { case: THE_ROOFS, ...ragmanLoft, opening: ["Somebody had warned the Ragman. He was waiting on the roofs over his loft, in the rain."] },
  { case: SORKINS_VAULT, ...ragmanLoft, opening: ["Sorkin's tickets put the Ragman's vault under his loft. I went in under it."] },
  { case: THE_LEDGER_CAGE, ...ragmanLoft, opening: ["Every debt in the Flats was written down in the Ragman's loft. I went up to read mine."] },
];

const street = (id: string) => leadId(id);

export const act1Leads: readonly LeadStory[] = [
  {
    lead: A1_MIDPOINT, channel: "chalk",
    arrives: ["Old Tuesday climbed my stairs, which he never does. A red-haired girl had slept four nights in the jungle under the Viaduct. The jungle wouldn't want me. He'd come anyway."],
  },
  { lead: A1_1, channel: "phone", circles: ["house"], what: ["The Ashworths' maid went down for the Alderman's wine an hour ago and hadn't come up. Cook said the rats were bad."] },
  { lead: A1_1B, channel: "phone", circles: ["house"], what: ["Mrs. Daly, who cooks for the Ashworths, could hear the maid down in the cellar, and the rats. She wasn't going down after either."] },
  { lead: A1_3, channel: "chalk", circles: ["jungle", "rail"], what: ["Somebody was chalking marks on the Kessler yards' water tower. Not hobo marks. Two men who slept under it were gone, boots left behind."] },
  { lead: A1_3B, channel: "cobbler", circles: ["rail", "docks"], about: ["bust/brakeman"], what: ["The night brakeman at the Kessler yards was drinking to a pair of empty boots under the water tower. He'd seen something."] },
  { lead: A1_6, channel: "door", circles: ["street"], about: ["bust/vendor"], what: ["Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday."] },
  { lead: A1_6B, channel: "paper", circles: ["street", "press"], about: ["bust/vendor"], what: ["The newsstand man on Ninth left a leg at the Marne. Two hoods took his week out of a cigar box every Friday."] },
  { lead: A1_7, channel: "ida", circles: ["flats", "laundry"], about: ["bust/lottie"], what: ["Smoke over Tar Street. Number 112, where Lottie Brandt boards, Dot's last friend. The fire company was out front, haggling."] },
  { lead: A1_7B, channel: "window", circles: ["flats"], about: ["bust/lottie"], what: ["The fire box on Tar Street had rung ten minutes and no engine came. Lottie Brandt was in the third-floor back."] },
  { lead: A1_8, channel: "door", circles: ["pawn", "street"], about: ["bust/sorkin"], what: ["Abe Sorkin had written a pawn ticket for every deal since 1903. The Ragman's people sold through him. Somebody had been in his back room."] },
  { lead: A1_8B, channel: "cobbler", circles: ["pawn", "laundry"], about: ["bust/sorkin", "bust/ida"], what: ["Ida pawned her wedding band at Sorkin's for the Ragman's interest. 'He gave me a paper,' she said. 'I made my mark. Who reads?'"] },
  {
    lead: A1_9, channel: "door",
    arrives: ["A card in my door: SEE SAL. Everybody on Tar Street owed Big Sal. He kept the Ragman's books himself, behind two of his boys."],
    add: [{ when: [on(WORD_OUT)], then: "Sal had heard a precinct man was asking." }],
    soured: ["Sal heard I was coming and doubled the boys at his door."],
  },
  {
    lead: A1_10, channel: "paper",
    arrives: ["The *Ledger*'s night clerk got his head opened under the Viaduct for twelve dollars and his notes. A man in a peacoat laughed the whole time."],
    add: [{ when: [on(JOE_NAMED)], then: "The notes were about men like Joe Mercer." }],
    soured: ["The Peacoat signed on a coal boat, jumped ship, and came back. He'd heard."],
  },
  {
    lead: A1_11, channel: "door",
    arrives: ["Mrs. Kowalczyk on my landing in her church hat. Her Stanley, nineteen, a bantamweight, hadn't been home in nine days. She'd seen him at the fish market holding a man's wallet."],
    soured: ["The Professor moved his school one cellar over and doubled the lookouts."],
  },
  { lead: street("street_shell_game_act1"), channel: "door", circles: ["street"], what: ["A shell game on Cable and Ninth drew a crowd that never won. The shell man's friend carried a pipe."] },
  { lead: street("street_coal_cellar_act1"), channel: "window", circles: ["flats"], about: ["bust/super"], what: ["The super at 40 Tar Street couldn't light the furnace for the rats. The tenants were burning their chairs."] },
  { lead: street("street_truck_off_the_pier_act1"), channel: "phone", circles: ["docks", "river"], what: ["A bakery truck went off Pier Nine before dawn with the driver in the cab. The harbor police were coming after lunch."] },
  { lead: street("street_two_drunks_act1"), channel: "cobbler", circles: ["docks"], what: ["Two stevedores were swinging at each other outside the Anchor, over a woman neither had met. The crowd was betting."] },
  { lead: street("street_paddy_wagon_act1"), channel: "chalk", circles: ["rail", "precinct"], about: ["bust/drifter"], what: ["A yard bull had a drifter against a boxcar at the Kessler yards. The drifter said he knew me from the Fourth."] },
  { lead: street("street_ragmans_cart_act1"), channel: "tag", circles: ["docks", "morgue"], what: ["A picker lifted a dead man's burial coat off a bench on Pier Nine. His widow wanted it back."] },
  { lead: street("street_jungle_coffee_act1"), channel: "chalk", circles: ["jungle"], what: ["A new man in the jungle wouldn't share his fire or his name, and the coffee had gone short."] },
  { lead: street("street_trolley_dips_act1"), channel: "cobbler", circles: ["street"], about: ["bust/motorman"], what: ["Two dips worked the Cable Street trolley at the shift change. The motorman got a quarter not to look."] },
];

export const act1DaysOff: readonly DayOffStory[] = [
  { act: 1, kind: "rest", speaker: "augie", knows: [], line: [] },
  { act: 1, kind: "study", speaker: "augie", knows: [], line: [] },
  {
    act: 1, kind: "fence", speaker: "bust/sorkin", knows: ["pawn", "street"],
    line: [],
    lineWhen: [{ when: [on(SORKIN_TICKETS)], then: [] }],
    hands: {},
  },
];

export const act1Story: ActStory = {
  act: 1,
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is Ida's carbon. Story v3 7.1 and 10.4, word for word.
  caption: "Cable Street. Ida's carbon on the blotter, my name on it.",
  call: { channel: "ida", words: [`${IDA_ON_THE_LANDING} 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'`] },
  beat: [],
  // R8 (story v3 10.2, word for word): the day's own passage, its lead-in its own.
  days: { 9: { channel: "chalk", words: ["Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning."], chalk: "cage" } },
  hazed: {
  },
};
