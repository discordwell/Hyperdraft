// Written by write-told.ts beside it, from the game as the story checks read it: each scene's lines, the words table's,
// beside the face that says each one. Do not edit by hand: run `node games/four-dollars/bible/write-told.ts` from yard/.

import type { Line } from "../../../packages/lint/src/story/types.ts";

export type Told = { readonly opening?: Line; readonly lines: readonly Line[]; readonly close?: Line };

export const told: Readonly<Record<string, Told>> = {
  "a1.intro": {
    opening: { by: "augie", text: "Ten years ago the Ragman took nine-year-old Dot Pruitt for her mother's debt, and I signed the paper as witness.", dates: [{ since: "dot-went-on-account", years: 10 },{ person: "dot", age: 9, year: 1921 }] },
    lines: [
      { by: "ida", text: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" },
      { by: "ida", text: "That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?", dates: [{ person: "dot", age: 9, year: 1921 }] },
      { by: "ida", text: "I put my X on that paper, and a policeman signed it for me." },
      { by: "augie", text: "I read her all of it but my name." },
    ],
  },
  "a1.call": {
    lines: [],
  },
  "a1.room": {
    opening: { by: "narrator", text: "Somebody's Been in Her Room" },
    lines: [],
    close: { by: "landlady", text: "Ragman's men, the both of them." },
  },
  "a1.night-court": {
    opening: { by: "sergeant", text: "This girl saw Dot Pruitt run, and the Ragman's lawyer is on his way." },
    lines: [],
    close: { by: "june", text: "A gentleman in gray gloves came looking for her, and she ran for the Viaduct." },
  },
  "a1.fulton": {
    opening: { by: "narrator", text: "Fulton Street at Dawn" },
    lines: [],
    close: { by: "fulton_kid", text: "Dot picked the Ragman's book of debts right off his wrist, and now every fence in town is after it." },
  },
  "a1.office": {
    lines: [],
  },
  "a1.jungle": {
    opening: { by: "tuesday", text: "That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop there." },
    lines: [],
    close: { by: "tuesday", text: "She drew a mark on my pillar, and it ain't one of ours." },
  },
  "a1.wine-cellar": {
    opening: { by: "housekeeper", text: "Our maid went down to the cellar and hasn't come back up. Mr. Ashworth won't have the police in the house." },
    lines: [],
    close: { by: "bridget", text: "I owe Fritz Haller eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead." },
  },
  "a1.letter": {
    opening: { by: "bridget", text: "I'm to bring it to Fritz at the Anchor at closing time, if the butler don't burn it first." },
    lines: [],
    close: { by: "bridget", text: "" },
  },
  "a1.water-tower": {
    opening: { by: "road_kid", text: "Somebody's chalking the water tower down the yards, and it ain't our marks. Two fellas who slept under it are gone." },
    lines: [],
    close: { by: "brakeman", text: "Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing." },
  },
  "a1.gray-homburg": {
    opening: { by: "narrator", text: "The Packard on Pier Nine" },
    lines: [],
    close: { by: "harbor_cop", text: "That's three this month out of the lake with no shoes on." },
  },
  "a1.clean-hands": {
    opening: { by: "doc", text: "I've got your man from under the pier, Augie. He's got no name, and there's chalk ground into both his palms. The Ragman's people keep asking for his coat." },
    lines: [],
    close: { by: "doc", text: "That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct." },
  },
  "a1.shakedown": {
    opening: { by: "sal_boy", text: "Two of the Ragman's fellas lean on the newsstand man on Ninth every Friday, for money he never borrowed." },
    lines: [],
    close: { by: "vendor", text: "" },
  },
  "a1.smoke": {
    opening: { by: "ida", text: "There's a fire on Tar Street, at the house where Dot's friend Lottie boards. Would you go?" },
    lines: [],
    close: { by: "lottie", text: "It wasn't the Ragman that Dot was scared of, mister. It was some gentleman." },
  },
  "a1.sorkin": {
    opening: { by: "landlady", text: "The Ragman's people pawn at Abe Sorkin's, and they're in his back room tonight." },
    lines: [],
    close: { by: "sorkin", text: "A charity buys the silver. And the Ragman keeps a vault under his loft." },
  },
  "a1.big-sal": {
    opening: { by: "narrator", text: "Big Sal's Back Office" },
    lines: [],
    close: { by: "sal", text: "There's your Pruitt. Look who witnessed it." },
  },
  "a1.peacoat": {
    opening: { by: "feld", text: "A fellow in a peacoat beat up a reporter under the Viaduct, for twelve dollars and a watch." },
    lines: [],
    close: { by: "peacoat", text: "Some swell in a gray homburg paid me for that reporter's notebook. It was all about bums going missing out of the jungle." },
  },
  "a1.school": {
    opening: { by: "kowalczyk", text: "My Stanley hasn't been home in nine days, Mr. Sloane. I saw him at the fish market, holding another man's wallet." },
    lines: [],
    close: { by: "narrator", text: "" },
  },
  "a1.day9": {
    lines: [
      { by: "road_kid", text: "The Ragman's men grabbed the girl you're after, down at the yards this morning." },
    ],
  },
  "a1.loft.cage": {
    opening: { by: "narrator", text: "The Ragman's Loft" },
    lines: [],
    close: { by: "ragman", text: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." },
  },
  "a1.loft.vault": {
    opening: { by: "narrator", text: "The Ragman's Vault" },
    lines: [],
    close: { by: "ragman", text: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." },
  },
  "a1.loft.roofs": {
    opening: { by: "narrator", text: "The Roofs" },
    lines: [],
    close: { by: "ragman", text: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." },
  },
  "a1.close": {
    lines: [
      { by: "augie", text: "I signed the Ragman's papers for two years and never read one." },
    ],
  },
  "a2.open": {
    lines: [
      { by: "ida", text: "Keep it, Mr. Sloane. I won't have it in the house." },
      { by: "dot", text: "Half the miners at Number Nine signed one of these, mister. They're still paying on them." },
    ],
  },
  "a2.call": {
    lines: [],
  },
  "a2.office": {
    lines: [],
  },
  "a2.section-four": {
    opening: { by: "narrator", text: "Section Four" },
    lines: [
      { by: "shift_boss", text: "That's five of them tapping. There's only four men down there.", hint: { cover: null } },
    ],
    close: { by: "shift_boss", text: "That's all four of them. The company's calling it an act of God." },
  },
  "a2.down-nine": {
    opening: { by: "nell", text: "My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives." },
    lines: [],
    close: { by: "nell", text: "That's not my Walt." },
  },
  "a2.day5": {
    lines: [],
  },
  "a2.day7": {
    lines: [],
  },
  "a2.day9": {
    lines: [],
  },
  "a2.day10": {
    lines: [],
  },
  "a2.rally": {
    opening: { by: "dunne", text: "That's a company man, boys. Throw him out." },
    lines: [
      { by: "dunne", text: "Sit down in Number Nine, then. Gate Nine's mine to open." },
      { by: "dunne", text: "Sit down in Number Nine, then. Gate Nine's mine to open." },
    ],
    close: { by: "gorski", text: "We're going down to sit in Number Nine until election day. Nobody digs for Hale till then." },
  },
  "a2.gate": {
    opening: { by: "narrator", text: "Sluice Gate Nine" },
    lines: [
      { by: "hale", text: "Mr. Ashworth has been very generous to this city." },
      { by: "hale", text: "Mr. Ashworth has been very generous to this city." },
    ],
    close: { by: "striker", text: "" },
  },
  "a2.molly-b": {
    opening: { by: "feld", text: "Those fish crates off the Molly B. clink when they set them down." },
    lines: [],
    close: { by: "stevedore", text: "That whisky's going up to the company store at Number Nine. The miners pay double for it." },
  },
  "a2.steward": {
    opening: { by: "nell", text: "My Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift." },
    lines: [],
    close: { by: "nell", text: "Four reports, and every one is stamped. So they read them." },
  },
  "a2.plates": {
    opening: { by: "narrator", text: "Glass Plates" },
    lines: [
      { by: "ostrow", text: "That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he?", dates: [{ event: "first-flood", year: 1889 }] },
    ],
    close: { by: "ostrow", text: "" },
  },
  "a2.rosa": {
    opening: { by: "rosa", text: "I've got a bookkeeper in my back room who talks after his fourth drink. Want to hear him?" },
    lines: [],
    close: { by: "rosa", text: "That bookkeeper does the payroll for the city's new special police. They get double what strikebreakers get." },
  },
  "a2.hill-account": {
    opening: { by: "dot", text: "Every Friday the company banks its silver at the Lantern Row Savings Bank, for somebody up on Crown Hill. I want to know who." },
    lines: [],
    close: { by: "night_man", text: "It all goes out again on Monday, to the mayor's campaign." },
  },
  "a2.last-call": {
    opening: { by: "rosa", text: "Sloane? The cops are raiding me at midnight. Come take a briefcase out of my coat room before they do." },
    lines: [],
    close: { by: "rosa", text: "" },
  },
  "a2.furnace": {
    opening: { by: "gorski", text: "Leland Coyle's burning the special police payroll at his bottling plant tonight. The union needs those pages." },
    lines: [],
    close: { by: "gorski", text: "" },
  },
  "a2.pour-night": {
    opening: { by: "narrator", text: "Pour Night" },
    lines: [],
    close: { by: "pour_man", text: "We only talked to the union's lawyer. That's all we did." },
  },
  "a2.benny": {
    opening: { by: "benny", text: "It's Benny Lusk, from the precinct. Let me buy you a drink at the Gilded Bell tonight, Augie." },
    lines: [],
    close: { by: "benny", text: "" },
  },
  "a2.policy-writer": {
    opening: { by: "narrator", text: "The Numbers Man" },
    lines: [],
    close: { by: "sal", text: "That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead." },
  },
  "a2.pit-mouth": {
    opening: { by: "narrator", text: "The Pit Mouth" },
    lines: [],
    close: { by: "pit_miner", text: "Those are company divers. They work the old flooded tunnels." },
  },
  "a2.close": {
    lines: [],
  },
  "a3.open": {
    lines: [
      { by: "dot", text: "We can sue the Ashworth Trust over Ma's paper. You're the witness." },
    ],
  },
  "a3.call": {
    lines: [],
  },
  "a3.office": {
    lines: [],
  },
  "a3.ball": {
    opening: { by: "dot", text: "The League's giving a ball for the late mayor, and Ashworth's making the speech. Come and hand him his papers." },
    lines: [],
    close: { by: "ashworth", text: "Thank you, Mr. Sloane. I've been served before. I simply outlive the paper." },
  },
  "a3.day5": {
    lines: [],
  },
  "a3.discovery": {
    opening: { by: "dot", text: "The judge ordered the Trust to open its books to me. Meet me in the reading room at midnight." },
    lines: [],
    close: { by: "dot", text: "That's your name next to mine, mister. You'll tell the judge about that." },
  },
  "a3.day9": {
    lines: [],
  },
  "a3.mirrors": {
    opening: { by: "sorkin", text: "I sold forty silver hand mirrors to Mr. Ashworth's house. Who needs forty mirrors?" },
    lines: [],
    close: { by: "graves", text: "" },
  },
  "a3.choir": {
    opening: { by: "feld", text: "The paper says the League's choir has forty voices, but I count forty-one in the picture." },
    lines: [],
    close: { by: "vail", text: "Take it. Mr. Ashworth has us sing it every year." },
  },
  "a3.every-death": {
    opening: { by: "doc", text: "Augie, every October the County Recorder puts the same cause of death on all my paupers." },
    lines: [
      { by: "penhallow", text: "Mr. Ashworth has signed the October pages himself for eighty-two years.", dates: [{ since: "charter", years: 82 }] },
    ],
    close: { by: "doc", text: "" },
  },
  "a3.man-in-rain": {
    opening: { by: "road_kid", text: "A man's been standing in the rain under the Viaduct two days now, and it ain't raining anyplace else." },
    lines: [
      { by: "tuesday", text: "That's Whistling Joe. I buried him myself in August." },
    ],
    close: { by: "tuesday", text: "You said his name, and he came to the fire. Nobody'd said it since August." },
  },
  "a3.lamplighters": {
    opening: { by: "feld", text: "They're lighting a new lamp at the rail yards tonight. It's the first new lamp down here in thirty years." },
    lines: [],
    close: { by: "yard_man", text: "Last time they lit a new lamp down here, the jungle was empty by spring." },
  },
  "a3.stop-press": {
    opening: { by: "foreman", text: "The League paid to run eleven death notices tomorrow, all for folks from the Flats who never had a dime." },
    lines: [],
    close: { by: "foreman", text: "Nobody in that column is dead yet." },
  },
  "a3.rats": {
    opening: { by: "super", text: "The rats are all coming up out of my coal chute at once. Will you come down and look?" },
    lines: [],
    close: { by: "super", text: "" },
  },
  "a3.coffee": {
    opening: { by: "tuesday", text: "Something's been sitting at my fire every night, drinking my coffee." },
    lines: [],
    close: { by: "tuesday", text: "" },
  },
  "a3.last-car": {
    opening: { by: "motorman", text: "Every night two men in black ride my last car up the Hill and take a passenger off with them at the top." },
    lines: [],
    close: { by: "motorman", text: "That's the first one I've brought back down in a month." },
  },
  "a3.truck": {
    opening: { by: "doc", text: "A laundry truck went off Pier Nine before dawn with the driver still in it." },
    lines: [],
    close: { by: "truck_driver", text: "A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck." },
  },
  "a3.house": {
    opening: { by: "narrator", text: "The Ashworth House" },
    lines: [
      { by: "ashworth", text: "Come in, Mr. Sloane. One of those windows is yours." },
    ],
    close: { by: "ashworth", text: "I find I'm overdrawn, Mr. Sloane." },
  },
  "a3.ending": {
    lines: [
      { by: "augie", text: "I swore to what I'd witnessed, and the court threw out every debt in his books." },
      { by: "ida", text: "What's it say?" },
      { by: "dot", text: "Nothing now, Ma." },
    ],
  },
};
