// "How this game differs", for a player who knows Slay-the-Spire-style deckbuilders and wants to play well on a first
// run without reading every rule. Owner, 2026-12-06: "you should just describe the primary mechanics and the way that
// it's different from a standard roguelike deck builder ... I should be able to get as much information so I can
// conceivably streak never-seen-before games without having to spend forever."

import type { WikiData } from "@yard/core";

export const differ: WikiData["differ"] = {
  lede: "Harrow, 1931 is a roguelike deckbuilder. You play Augie Sloane, an ex-cop working as a private detective. If you've played a deckbuilder before, most of it will be familiar. This page is about what's different.",
  standard: [
    "Each turn you have 3 energy and draw 5 cards. Play cards for their text, then end your turn.",
    "Enemies show their intents before they act. Block absorbs damage until your next turn.",
    "After a case: money, a card from 3 or skip, and sometimes a relic. HP carries over. Three acts, each ending in a boss. Die and the run is over.",
    "The shop sells cards and relics, and rest heals. Leads ringed in red are elites: harder cases that pay better.",
  ],
  different: [
    {
      title: "Every card has two uses",
      text: "Play a card for its text, which costs energy, or spend it for its symbols, which is free and happens as your turn ends. A card can't do both unless it says Both. You spend up to 2 cards a turn.",
      rules: [10, 22, 23],
    },
    {
      title: "You win by closing the case",
      text: "Every fight is a case, with a row of steps that each ask for certain symbols. Fill the last step and the case closes at once, even with enemies still standing. Most cases also close when every enemy is beaten and none are left to come. Once only the last steps of an elite's or a boss's case are open, putting its man down closes it.",
      rules: [30, 32, 39, 181, 194],
    },
    {
      title: "Steps open in order",
      text: "Only the open steps take symbols, and the next ones open when those are all filled. Symbols are placed for you, to fill the most steps. Symbols that fit nothing are lost, unless the open steps wait only on an enemy to be beaten. Then they are saved for the next steps.",
      rules: [183, 27, 28],
    },
    {
      title: "Five symbols, and wilds",
      text: "Boot, lens, lips, key and book. Most cards show 1 or 2. A wild counts as any one. Spend 4 different symbols in a turn and you get a wild, called a Hunch. Spend all 5 and you get 2.",
      rules: [1, 2, 26],
    },
    {
      title: "A bad hand",
      text: "If you spend 2 cards and none of their symbols fits an open step, you still get 1 wild on the case. A bad hand always moves the case a little.",
      rules: [29],
    },
    {
      title: "Enemies come in waves",
      text: "A case's enemies come in waves on set turns. The turn before a wave, the screen shows who is coming and from where. If you clear the room, the next wave comes in at once. An enemy that comes in during your turn skips the next enemy turn. Elites and bosses never run out: each time you clear the room, their last wave comes back, stronger each time if you have filled no step since it last came.",
      rules: [176, 179, 180, 54, 182],
    },
    {
      title: "Kills pay nothing",
      text: "Defeated enemies give no reward; only closing the case pays.",
      rules: [59, 35],
    },
    {
      title: "The room acts too",
      text: "The room itself acts too, with an intent of its own: fire, cold water, more enemies arriving. You can't target it.",
      rules: [49, 51],
    },
    {
      title: "Pairs and the window",
      text: "Your hand is a row. When a card you draw shares a symbol with the card to its left, both are Paired, and their text after \"Paired:\" works. Your window is the cards you have seen on top of your draw pile, and you draw them first. A scry turns up more, and you put them and your window in any order or discard them. A second scry can move or discard what the first kept. When your draw pile runs short, your discard pile is shuffled in under it.",
      rules: [91, 94, 85, 86, 87, 90],
    },
    {
      title: "Drinking",
      text: "Drink cards help now and hurt later. Each adds Drunk. As your next turn starts, from 3 Drunk each Attack card you draw may miss, and from 4 any card you draw may lose its symbols. The cards show it before you act. Drunk drops by 1 a turn and clears after each case. At 10 you can't play another Drink card.",
      rules: [80, 165, 167, 168, 83],
    },
    {
      title: "Twelve days and a map of leads",
      text: "An act is 12 days. Day 1 is a fixed case, and day 12 is the boss. On each other day you follow one lead from the map, or take a day off to rest, study (upgrade 2 cards) or shop. You get at most 4 days off an act, none before your first lead of the act, and never two in a row. A lead that goes cold vanishes, sours into a harder case, or changes a later case.",
      rules: [106, 108, 109, 110, 118],
    },
    {
      title: "Elites are a choice",
      text: "Each act offers 2 elite leads, ringed in red pencil. Take them for money and a choice of 2 relics, or let them go cold. On Hard there are 3, and the first must be followed.",
      rules: [121, 112, 100, 132],
    },
    {
      title: "Choices are remembered",
      text: "Your Casebook records what happened, such as a burned letter, and that changes later cases. Before you follow a lead, it shows what in the Casebook it depends on.",
      rules: [103, 105],
    },
  ],
};
