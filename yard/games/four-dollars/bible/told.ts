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
    opening: { by: "landlady", text: "Two fellas went up an hour ago. Said they were her cousins." },
    lines: [],
    close: { by: "landlady", text: "Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly." },
  },
  "a1.night-court": {
    opening: { by: "sergeant", text: "Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way." },
    lines: [],
    close: { by: "june", text: "A gentleman in gray gloves came looking for her, and she ran for the Viaduct." },
  },
  "a1.fulton": {
    opening: { by: "pickpocket", text: "Dot ain't here, mister, and we don't know nothing." },
    lines: [],
    close: { by: "fulton_kid", text: "She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it." },
  },
  "a1.office": {
    lines: [],
  },
  "a1.jungle": {
    opening: { by: "tuesday", text: "That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop in the jungle. Come anyhow." },
    lines: [
      { by: "tuesday", text: "They can tell a cop by his shoes, Sloane." },
      { by: "tuesday", text: "Hers is the third bedroll from the fire." },
    ],
    close: { by: "tuesday", text: "The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours." },
  },
  "a1.wine-cellar": {
    opening: { by: "housekeeper", text: "Our maid went down to the cellar and hasn't come back up. Mr. Ashworth won't have the police in the house." },
    lines: [
      { by: "bridget", text: "I dropped the bottle in the dark when the rats came, and now the door won't open!" },
    ],
    close: { by: "bridget", text: "Would you speak to Fritz Haller for me? I owe him eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead." },
  },
  "a1.letter": {
    opening: { by: "bridget", text: "I'm to bring it to Fritz at the Anchor at closing time, if the butler don't burn it first." },
    lines: [],
    close: { by: "bridget", text: "" },
  },
  "a1.water-tower": {
    opening: { by: "road_kid", text: "Old Tuesday sent me. Somebody's chalking the water tower down the yards, and it ain't our marks. Two fellas who slept under it are gone. Left their boots." },
    lines: [
      { by: "brakeman", text: "Buy me another and maybe I'll remember." },
    ],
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
    close: { by: "doc", text: "That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag." },
  },
  "a1.shakedown": {
    opening: { by: "sal_boy", text: "Two fellas lean on the newsstand man on Ninth every Friday, for money he never borrowed." },
    lines: [],
    close: { by: "vendor", text: "I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring." },
  },
  "a1.smoke": {
    opening: { by: "ida", text: "There's a fire on Tar Street, at the house where Dot's friend Lottie boards. Would you go?" },
    lines: [],
    close: { by: "lottie", text: "You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman." },
  },
  "a1.sorkin": {
    opening: { by: "landlady", text: "The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room." },
    lines: [
      { by: "sorkin", text: "The girl? Never heard of her. The Ragman? Never heard of him." },
    ],
    close: { by: "sorkin", text: "The silver? A charity buys it, and who am I to ask? You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft." },
  },
  "a1.big-sal": {
    opening: { by: "narrator", text: "Big Sal's Back Office" },
    lines: [
      { by: "sal", text: "Sloane. You come to pay, or to borrow?" },
      { by: "sal", text: "Boys." },
    ],
    close: { by: "sal", text: "There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed." },
  },
  "a1.peacoat": {
    opening: { by: "feld", text: "Seen the paper? A fellow in a peacoat beat up one of their reporters under the Viaduct, and laughed the whole time." },
    lines: [
      { by: "peacoat", text: "Twelve bucks and a watch, flatfoot. Want the time?" },
    ],
    close: { by: "peacoat", text: "All right, all right! Some swell in a gray homburg paid me for that reporter's notebook. It was all about bums going missing out of the jungle." },
  },
  "a1.school": {
    opening: { by: "kowalczyk", text: "My Stanley hasn't been home in nine days, Mr. Sloane. He's a good boy. Then I saw him at the fish market, holding another man's wallet." },
    lines: [
      { by: "stanley", text: "Ma sent you, didn't she?" },
      { by: "professor", text: "Class, we have a visitor. Pockets, please." },
      { by: "stanley", text: "You won't tell my ma about the wallets, will you?" },
    ],
    close: { by: "augie", text: "He didn't say a word until his mother's stop." },
  },
  "a1.day9": {
    lines: [
      { by: "road_kid", text: "Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning." },
    ],
  },
  "a1.loft.cage": {
    opening: { by: "ragman", text: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." },
    lines: [],
    close: { by: "ragman", text: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." },
  },
  "a1.loft.vault": {
    opening: { by: "ragman", text: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." },
    lines: [
      { by: "ragman", text: "Reading my tickets, Mr. Sloane? Every one's a debt." },
    ],
    close: { by: "ragman", text: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." },
  },
  "a1.loft.roofs": {
    opening: { by: "ragman", text: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." },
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
    opening: { by: "strand", text: "This is company business, Mr. Sloane. Go home." },
    lines: [
      { by: "shift_boss", text: "That's five of them tapping. There's only four men down there.", hint: { cover: null } },
    ],
    close: { by: "shift_boss", text: "That's all four of them. The company's calling it an act of God, and I told them those props wouldn't hold." },
  },
  "a2.down-nine": {
    opening: { by: "nell", text: "My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives." },
    lines: [
      { by: "miner", text: "Turn that lamp out. They don't like the light down here." },
    ],
    close: { by: "narrator", text: "" },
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
      { by: "dunne", text: "Go on, sit down in Number Nine! I hope you drown down there." },
    ],
    close: { by: "gorski", text: "We're going down to sit in Number Nine until election day. Nobody digs for Hale till then." },
  },
  "a2.gate": {
    opening: { by: "hale", text: "Come on in, Mr. Sloane. The water's fine." },
    lines: [
      { by: "hale", text: "Mr. Ashworth has been very generous to this city." },
    ],
    close: { by: "narrator", text: "" },
  },
  "a2.molly-b": {
    opening: { by: "feld", text: "Those fish crates off the Molly B. clink when they set them down." },
    lines: [
      { by: "the dock boss", text: "It's fish. Keep walking." },
    ],
    close: { by: "stevedore", text: "That's going up to the company store at Number Nine. The miners pay double for it." },
  },
  "a2.steward": {
    opening: { by: "nell", text: "My Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift." },
    lines: [],
    close: { by: "narrator", text: "" },
  },
  "a2.plates": {
    opening: { by: "narrator", text: "Glass Plates" },
    lines: [
      { by: "ostrow", text: "They broke the door. They want my plates." },
      { by: "ostrow", text: "That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he?", dates: [{ event: "first-flood", year: 1889 }] },
    ],
    close: { by: "ostrow", text: "You keep the plates. Those men will be back for them." },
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
    lines: [
      { by: "bouncer", text: "Coat room's closed, pal." },
    ],
    close: { by: "rosa", text: "Take it with you. I never saw it." },
  },
  "a2.furnace": {
    opening: { by: "gorski", text: "Leland Coyle's burning the special police payroll at his bottling plant tonight. The union needs those pages." },
    lines: [
      { by: "coyle", text: "Put every page in the fire, boys." },
    ],
    close: { by: "narrator", text: "" },
  },
  "a2.pour-night": {
    opening: { by: "narrator", text: "Pour Night" },
    lines: [
      { by: "gus", text: "Ten o'clock. I ain't never been late for a pour." },
    ],
    close: { by: "pour_man", text: "We only talked to the union's lawyer. That's all we did." },
  },
  "a2.benny": {
    opening: { by: "benny", text: "Let me buy you a drink at the Gilded Bell tonight, Augie. My treat." },
    lines: [
      { by: "benny", text: "Sit down. Let's talk about your pension." },
      { by: "benny", text: "I got three kids. Don't make me do this." },
    ],
    close: { by: "benny", text: "It was only money, Augie." },
  },
  "a2.policy-writer": {
    opening: { by: "narrator", text: "The Numbers Man" },
    lines: [
      { by: "the numbers man", text: "Play a number, mister. Nickel gets you sixty." },
    ],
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
    opening: { by: "ashworth", text: "Ambrose Hale gave his whole life to this city." },
    lines: [
      { by: "ashworth", text: "Thank you, Mr. Sloane. I'll read every word." },
    ],
    close: { by: "narrator", text: "" },
  },
  "a3.day5": {
    lines: [],
  },
  "a3.discovery": {
    opening: { by: "dot", text: "The judge ordered the Trust to open its books to me. They keep them where they held the ball. Meet me in the reading room at midnight." },
    lines: [
      { by: "dot", text: "They've come to burn the books. Don't let them near the table." },
    ],
    close: { by: "dot", text: "That's your name next to mine, mister. You'll tell the judge about that." },
  },
  "a3.day9": {
    lines: [],
  },
  "a3.mirrors": {
    opening: { by: "sorkin", text: "I sold forty silver hand mirrors to Mr. Ashworth's house. Who needs forty mirrors?" },
    lines: [
      { by: "graves", text: "Mr. Ashworth is not at home, sir." },
    ],
    close: { by: "graves", text: "He's downstairs, sir. He's expecting you." },
  },
  "a3.choir": {
    opening: { by: "feld", text: "The paper says the League's choir has forty voices, but I count forty-one in the picture." },
    lines: [],
    close: { by: "vail", text: "Take it. Mr. Ashworth has us sing it every year." },
  },
  "a3.every-death": {
    opening: { by: "doc", text: "Augie, every October the County Recorder puts the same cause of death on my paupers. His office shuts at six." },
    lines: [
      { by: "penhallow", text: "Mr. Ashworth has signed the October pages himself for eighty-two years.", dates: [{ since: "charter", years: 82 }] },
    ],
    close: { by: "narrator", text: "" },
  },
  "a3.man-in-rain": {
    opening: { by: "road_kid", text: "A man's been standing in the rain under the Viaduct two days now, and it ain't raining anyplace else." },
    lines: [
      { by: "tuesday", text: "That's Whistling Joe. I buried him myself in August." },
    ],
    close: { by: "tuesday", text: "" },
  },
  "a3.lamplighters": {
    opening: { by: "feld", text: "Says here the lamplighters are lighting a new lamp at the rail yards tonight. It's the first new lamp down here in thirty years." },
    lines: [],
    close: { by: "yard_man", text: "Last time they lit a new lamp down here, the jungle was empty by spring." },
  },
  "a3.stop-press": {
    opening: { by: "foreman", text: "Somebody paid to run eleven death notices tomorrow, all for folks from the Flats who never had a dime. I don't like it." },
    lines: [
      { by: "usher", text: "The League has paid for this page, sir. Kindly step back." },
    ],
    close: { by: "foreman", text: "Take them with you. Nobody in that column is dead yet." },
  },
  "a3.rats": {
    opening: { by: "super", text: "The rats are all coming up out of my coal chute at once. Will you come down and look?" },
    lines: [
      { by: "super", text: "I saw something long and white down there this morning. I ain't going back down." },
    ],
    close: { by: "super", text: "" },
  },
  "a3.coffee": {
    opening: { by: "tuesday", text: "Something's been sitting at my fire every night drinking my coffee. I'd like somebody else to have a word with it." },
    lines: [],
    close: { by: "tuesday", text: "Hold still, Sloane. That's so you come back out." },
  },
  "a3.last-car": {
    opening: { by: "motorman", text: "Every night two men in black ride my last car up the Hill and take a passenger off with them at the top. Ride up with me tonight." },
    lines: [],
    close: { by: "motorman", text: "" },
  },
  "a3.truck": {
    opening: { by: "doc", text: "A laundry truck went off Pier Nine before dawn with the driver still in it. He isn't mine yet." },
    lines: [],
    close: { by: "truck_driver", text: "A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck." },
  },
  "a3.house": {
    opening: { by: "narrator", text: "The Ashworth House" },
    lines: [
      { by: "ashworth", text: "Come in, Mr. Sloane. One of those windows is yours." },
    ],
    close: { by: "narrator", text: "" },
  },
  "a3.ending": {
    lines: [
      { by: "augie", text: "I swore to what I'd witnessed, and the court threw out every debt in his books." },
      { by: "ida", text: "What's it say?" },
      { by: "dot", text: "Nothing now, Ma." },
    ],
  },
};
