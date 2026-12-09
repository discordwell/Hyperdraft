// Act 1's story between cases, word for word as docs/yard/noir/bible/hub/office-and-city.md section 11.5 writes it
// (the model for Acts 2 and 3). Two departures, both dead text: an elite or a boss is never passed (rule 182), so their
// passed hows are left out; and Sorkin's runner is a swap on the cracked how, since the passed how already says the
// Ragman heard.

import type { FlagId } from "@yard/core";
import { leadId } from "@yard/core";
import { CUFFLINK, LETTER_BURNED, MARK_COPIED, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT, WORD_OUT, JOE_NAMED } from "../flags.ts";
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
const ragmanLoft = {
  speaker: "augie",
  cracked: ["Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist."],
  knows: [],
} as const;

export const act1Cases: readonly CaseStory[] = [
  // --- The cold opens
  {
    case: SOMEBODYS_BEEN_IN_HER_ROOM, speaker: "bust/landlady", knows: ["flats", "laundry", "street"],
    opening: ["Ida gave me the key to Dot's room. The landlady said two cousins had gone up an hour before me. Dot has no cousins."],
    cracked: ["The cousins were the Ragman's, and they left by the window with nothing. Under the floorboard Dot had kept a train schedule, one line underlined. The landlady watched me read it. 'She paid on time,' she said. 'Mostly.'"],
    passed: ["The cousins left by the window, one of them limping. The landlady swept up the glass and talked while she swept. Dot paid on time, mostly, and kept odd hours."],
    hands: "She had one more thing, for free.",
  },
  {
    case: NIGHT_COURT, speaker: "bust/june", knows: ["street", "precinct", "flats"],
    opening: ["June Lacey saw Dot run, and the Fourth was holding her for vagrancy. I reached night court before the Ragman's lawyer. Just."],
    cracked: ["June told it twice, the same both times. Dot ran from a gentleman in gray gloves, not from the Ragman's boys. She ran toward the Viaduct."],
    passed: ["The lawyer's men went out the side door and June went out the front. On the steps she told it fast: a gentleman in gray gloves, and Dot running for the Viaduct."],
    hands: "June knew one more thing.",
  },
  {
    case: FULTON_STREET_AT_DAWN, speaker: "augie", knows: ["street", "pawn", "flats"],
    opening: ["Dot ran with a crew of dips off Fulton Street. They split the night's take on a stoop at dawn. One of them had something of hers."],
    cracked: ["The kid with her scarf talked to keep his teeth. Dot had lifted a little black book off a gentleman slumming on Fulton. Since then every fence in Harrow wanted it."],
    passed: ["The crew ran and left the kid with her scarf in the gutter. He talked to keep his teeth: a little black book, off a gentleman slumming on Fulton."],
    hands: "He had one more thing to trade.",
  },

  // --- The midpoint
  {
    case: THE_JUNGLE_UNDER_THE_VIADUCT, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    opening: ["Tuesday's fire under the Viaduct. Every man at it could tell a cop by his shoes."],
    cracked: ["Dot's bedroll held a cigarette tin of lockpicks and a train ticket west, never used. Tuesday walked me out past the bulls. 'She drew a mark on my pillar,' he said. 'One I never taught her.'"],
    passed: ["The bulls carried their own out. Tuesday found her bedroll himself: lockpicks in a cigarette tin, a train ticket west, never used. He didn't thank me. He poured me coffee."],
    add: [{ when: [on(TUESDAY_TAUGHT)], then: "Then he taught me the rest of the marks." }],
    hands: "Tuesday spat in the fire and had one more.",
  },

  // --- The pool leads' cases
  {
    case: WINE_CELLAR, speaker: "bust/bridget", knows: ["house"],
    opening: ["Cook let me in the kitchen door. The maid had been down an hour, and the cellar door sticks."],
    openingBy: { [A1_1B]: ["Mrs. Daly pointed at the cellar door with a ladle and went back to her stove."] },
    cracked: ["Bridget held my sleeve all the way up. She owed Fritz Haller eleven dollars, and Haller didn't want money now. He wanted a letter out of the Alderman's study. The butler had orders to burn it tonight."],
    passed: ["I carried Bridget up past the dead rats. No bottle, and Cook docked her for it. On the stairs she told me the rest: Fritz Haller, eleven dollars, and a letter the butler would burn tonight."],
  },
  {
    case: ANCHOR, speaker: "bust/haller", knows: ["docks", "street"],
    opening: ["Haller drank at the Anchor on Pier Nine until they closed it around him. Bridget's eleven dollars was my excuse."],
    cracked: ["Haller had the letter already, folded small in his hatband. He couldn't read it. I could. Ashworth's hand, about silver going up the Hill every Friday."],
    passed: ["His friends went home early, carried. Haller gave up the letter from his hatband before I asked twice. Ashworth's hand, about silver going up the Hill."],
    hands: "Haller sold me one more thing for a beer.",
  },
  {
    case: ASHWORTH_STUDY, speaker: "bust/housekeeper", knows: ["house", "hill"],
    opening: ["The Alderman dined at the Athenaeum on Thursdays. His housekeeper let me in by the area door and didn't watch."],
    cracked: ["The letter was in the cabinet, in Ashworth's own hand, about silver going up the Hill. The housekeeper let me out the way I came. 'You were never here,' she said again."],
    passed: ["The footman and the driver left by the kitchen. The butler stood at his fire with nothing to burn. The letter was in the cabinet: Ashworth's hand, silver going up the Hill."],
    swap: [{ when: [on(LETTER_BURNED)], then: { cracked: ["The butler got the letter into the fire first. I read the ash. The paper was Ashworth's, and so was the hand. The housekeeper let me out. 'You were never here.'"] } }],
    add: [{ when: [on(CUFFLINK)], then: "I kept a cufflink off his desk: a little brass lamp." }],
    hands: "At the area door she said one more thing.",
  },
  {
    case: WATER_TOWER, speaker: "bust/brakeman", knows: ["rail", "docks"],
    opening: ["Tuesday wouldn't come within a block of the tower. I found the brakeman instead, and bought him another."],
    openingBy: { [A1_3B]: ["I paid the brakeman's tab at the Anchor. He walked me as far as the yard fence."] },
    cracked: ["By matchlight the mark was a door with a man in it. The brakeman sobered up enough to say the rest: a Packard at two in the morning, a gray homburg chalking the tower. City plate. It slept behind a Pier Nine warehouse."],
    passed: ["The bulls went back to their office with their lanterns broken. At the fence the brakeman said the rest: a Packard at two in the morning, a gray homburg chalking. City plate. It slept on Pier Nine."],
    add: [{ when: [on(MARK_COPIED)], then: "The mark went into my notebook." }],
  },
  {
    case: GRAY_HOMBURG, speaker: "augie", knows: ["docks", "river"],
    opening: ["The Packard slept behind a Pier Nine warehouse. New padlock, old door. I brought a hatpin."],
    cracked: ["The crates held silver: plate, hand mirrors, a candlestick with the parish filed off. The bill of lading said C.I.L., by hand. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms."],
    passed: ["The Packard's driver went off the pier and came up somewhere else. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms."],
  },
  {
    case: CLEAN_HANDS, speaker: "bust/doc", knows: ["morgue", "river", "docks"],
    opening: ["Doc left the coal door open and his back turned. The floater had a number. I meant to get him a name."],
    cracked: ["The coat lining held a harmonica reed and nothing else. Doc knew the reed. Whistling Joe Mercer, who played for nickels under the Viaduct. Doc wrote the name on the tag and drank to it."],
    passed: ["The pickers left without the coat. Doc held up a harmonica reed from the lining and knew it: Whistling Joe Mercer. He wrote the name on the tag and drank to it."],
    hands: "Doc poured two and told me one more thing.",
  },
  {
    case: NINTH_STREET, speaker: "bust/vendor", knows: ["street", "press"],
    opening: ["Friday on Ninth. The vendor saw me coming and put his cigar box under the counter."],
    openingBy: { [A1_6B]: ["I bought a paper I didn't want and stood where the hoods would have to walk around me."] },
    cracked: ["The vendor got his week back and counted it twice. He didn't want me next Friday. He wanted to watch them go, and he had."],
    passed: ["The hoods left Ninth holding their arms, and the collector held his. The vendor counted his week twice and gave me a paper for nothing."],
    hands: "He folded the paper with a page turned down.",
  },
  {
    // No passed: nobody to fight.
    case: TAR_STREET, speaker: "bust/lottie", knows: ["flats", "laundry"],
    opening: ["Smoke out of every window of 112. The stairs had gone first. Lottie was still up there."],
    openingBy: { [A1_7B]: ["The fire box was still ringing. No engine. Lottie was in the third-floor back."] },
    cracked: ["Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman."],
    hands: "Wrapped in my coat, she told me one more thing.",
  },
  {
    case: SORKIN, speaker: "bust/sorkin", knows: ["pawn", "street"],
    opening: ["Sorkin's back room was behind a curtain. He saw me coming in the glass of his counter."],
    openingBy: { [A1_8B]: ["I put Ida's pawn ticket on Sorkin's counter. He looked at it like it owed him money."] },
    cracked: ["Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft."],
    passed: ["The back room was kindling, and Sorkin was under his desk. His tickets put the Ragman's vault under the loft. The noise carried uptown. The Ragman would know I was coming."],
    swap: [{
      when: [on(RAGMAN_WARNED)],
      then: {
        cracked: ["Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft.", "His runner was out the back before I turned a page."],
        passed: ["The back room was kindling, and Sorkin was under his desk. His tickets put the Ragman's vault under the loft. The noise carried uptown. The Ragman would know I was coming."],
      },
    }],
    hands: "Sorkin had heard of one thing, for a dollar.",
  },

  // --- The elites (never passed, rule 182)
  {
    case: BIG_SAL_OFFICE, speaker: "augie", knows: ["street", "flats"],
    opening: ["Sal sees anybody who owes him. I told his boys at the door I owed him plenty."],
    cracked: ["Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it."],
    hands: "One of Sal's boys had something to sell.",
  },
  {
    case: TWELVE_DOLLARS, speaker: "augie", knows: ["street", "jungle", "press"],
    opening: ["Payday under the Viaduct, a crowd to hide in. The Peacoat sat on the steps, laughing."],
    cracked: ["The Peacoat stopped laughing long enough. A gentleman in a gray homburg had paid him for the clerk's notes, a story about men who go missing from the jungle. I took the notes back to the *Ledger*."],
    hands: "The clerk, bandaged, gave me a tip for them.",
  },
  {
    case: CABLE_STREET_SCHOOL, speaker: "bust/stanley", knows: ["street", "docks"],
    opening: ["I trailed the class back from the fish market to Cable Street. Stanley was keeping the door."],
    cracked: ["Stanley walked out of the school with his hands in his own pockets. I rode the trolley home with him. He didn't say a word until his mother's stop."],
    hands: "At the door Stanley found his voice.",
  },

  // --- The street. A street case's how is the same cracked or passed: the street does not care how.
  {
    case: SHELL_GAME, speaker: "augie", knows: ["street"],
    opening: ["Cable and Ninth. I watched three rounds of the shells before I watched the hands."],
    cracked: ["The crowd got its money back and didn't thank me. The shell man kept his hands. I kept the pea."],
    hands: "A man in the crowd owed me now.",
  },
  {
    case: COAL_CELLAR, speaker: "bust/super", knows: ["flats", "street"],
    opening: ["The super held the lantern at the top of the stairs and not one step lower."],
    cracked: ["The furnace caught on the second match. The super paid me the dollar and looked like he wanted it back."],
    hands: "He leaned on his shovel and talked.",
  },
  {
    case: TRUCK_OFF_THE_PIER, speaker: "augie", knows: ["docks", "river"],
    opening: ["The cab was going down nose first. The harbor police were still at lunch."],
    cracked: ["The driver came up blue and swearing about his bread. I sat on the pier with him until his teeth stopped."],
    hands: "When his teeth stopped, he talked.",
  },
  {
    case: TWO_DRUNKS, speaker: "augie", knows: ["docks"],
    opening: ["Outside the Anchor the crowd made a ring and laid money on it."],
    cracked: ["Both stevedores woke up friends. Neither had met Rosie. They bought me a beer to prove it."],
    hands: "Over the beer, one of them talked.",
  },
  {
    case: PADDY_WAGON, speaker: "bust/drifter", knows: ["rail", "precinct"],
    opening: ["The drifter saw me from the boxcar and called me by my old rank."],
    cracked: ["The wagon went back empty. The drifter had never been at the Fourth; he'd read my name in the paper, at the trial. He thanked me anyway."],
    hands: "He had one thing worth a dime.",
  },
  {
    case: RAGMANS_CART, speaker: "augie", knows: ["docks", "morgue"],
    opening: ["Two streets from the widow, a cart piled with other men's coats."],
    cracked: ["The widow got the good coat back, still warm from the picker. She'd bury him in it Thursday."],
    hands: "She pressed a nickel and a rumor on me.",
  },
  {
    case: JUNGLE_COFFEE, speaker: "bust/tuesday", knows: ["jungle", "rail"],
    opening: ["Tuesday pointed with his chin at a man alone by his own fire."],
    cracked: ["The new man shared his fire after that, and his name, which was Carl. The coffee came back. Tuesday said nothing, which is his thanks."],
    hands: "Tuesday spat in the fire and had one more.",
  },
  {
    case: TROLLEY_DIPS, speaker: "bust/motorman", knows: ["street", "docks"],
    opening: ["I rode the Cable Street car to the end of the line, standing."],
    cracked: ["The dips got off at the car barn, and so did I. The motorman looked back for the first time in a year."],
    hands: "At the barn, the motorman had a word.",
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
  { act: 1, kind: "rest", speaker: "augie", knows: [], line: ["I slept on the cot under the map, with my shoes on."] },
  { act: 1, kind: "study", speaker: "augie", knows: [], line: ["A pot of coffee, the notebook, and the lamp until two."] },
  {
    act: 1, kind: "fence", speaker: "bust/sorkin", knows: ["pawn", "street"],
    line: ["Front counter's for buying, Mr. Sloane. I never heard of anybody."],
    lineWhen: [{ when: [on(SORKIN_TICKETS)], then: ["Front counter only, Mr. Sloane. The back room's closed for repairs."] }],
    hands: "Wrapping the parcel, Sorkin mentioned something.",
  },
];

export const act1Story: ActStory = {
  act: 1,
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is Ida's carbon. Story v3 7.1 and 10.4, word for word.
  caption: "Cable Street. Ida's carbon on the blotter, my name on it.",
  call: { channel: "ida", words: [`${IDA_ON_THE_LANDING} 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'`] },
  beat: ["Nothing new on the desk, nobody on the stairs. I walked the beat."],
  // R8 (story v3 10.2, word for word): the day's own passage, its lead-in its own.
  days: { 9: { channel: "chalk", words: ["Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her."], chalk: "cage" } },
  hazed: {
    lantern_row: "The Row didn't know the Pruitt girl. Not yet.",
    cut: "A hole in the ground with the city's money in it.",
    crown_hill: "The Hill doesn't open its gates to Cable Street.",
  },
};
