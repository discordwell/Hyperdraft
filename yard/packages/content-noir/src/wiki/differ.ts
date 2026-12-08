// "How this game differs", for a player who knows Slay-the-Spire-style deckbuilders and wants to play well on a first
// run without reading every rule. Owner, 2026-12-06: "you should just describe the primary mechanics and the way that
// it's different from a standard roguelike deck builder ... I should be able to get as much information so I can
// conceivably streak never-seen-before games without having to spend forever."

import type { WikiData } from "@yard/core";

export const differ: WikiData["differ"] = {
  lede: "Four Dollars is a roguelike deckbuilder: you play Augie Sloane, an ex-cop working as a detective in Harrow, 1931. If you have played one, most of it is familiar; this page is the part that is not.",
  standard: [
    "Each turn you have 3 energy and draw 5 cards. Play cards for their text, then end your turn.",
    "Enemies show their intents before they act. Block absorbs damage until your next turn.",
    "Statuses work as you expect under new names: Grit is Strength, Exposed is Vulnerable, Shaken is Weak but cuts a third, Bleeding is Poison.",
    "Exhaust, upgrades, temporary cards and Habits (Powers) work as usual; Junk is a Curse; Pocket is Retain.",
    "After a fight: gold, a card from 3 or skip, and sometimes a relic. HP carries over. Three acts, each ending in a boss. Die and the run is over.",
    "The Fence is the shop. Rest heals. Elites are harder fights for better rewards.",
  ],
  different: [
    {
      title: "Every card has two uses",
      text: "Play a card for its text, paying energy, or keep it, and as your turn ends spend it for the symbols it shows, for free. Never both, unless the card says Both. You spend up to 2 cards a turn.",
      rules: [10, 22, 23],
    },
    {
      title: "You win by closing the case",
      text: "Every fight is a case: a row of steps, each asking for symbols, such as 2 of lens or book. Fill the last step and the fight ends at once, with enemies still standing. An ordinary case also closes when no enemy and no wave is left.",
      rules: [30, 32, 39, 181],
    },
    {
      title: "Steps come in beats",
      text: "Steps are grouped in beats. Only the open beat takes symbols; the next opens when all its steps fill. Symbols are placed for you, to finish the most steps. Symbols that fit nothing are lost, unless the open beat only waits on a Defeat: then they are held for the next beat.",
      rules: [183, 27, 28],
    },
    {
      title: "Five symbols, and wilds",
      text: "Boot, lens, lips, key and book. Most cards show 1 or 2. A wild counts as any one. Spend cards showing 4 different symbols in a turn for a free wild (a Hunch), all 5 for two.",
      rules: [1, 2, 26],
    },
    {
      title: "The Floor",
      text: "If you spend 2 cards and none of their symbols fits an open step, you still get 1 wild on the case. A bad hand always moves the case a little.",
      rules: [29],
    },
    {
      title: "Enemies come in waves",
      text: "A case's enemies come in waves on set turns. The turn before a wave, the screen shows who comes and from where: the tell. Clear the room and the next wave comes at once. One who comes in during your turn is just in: it sits out the enemy turn that follows and shows its move for the turn after. Elites and bosses never run out: their last wave comes again.",
      rules: [176, 179, 180, 54, 182],
    },
    {
      title: "Kills pay nothing",
      text: "Defeated enemies give no reward; only closing the case pays.",
      rules: [59, 35],
    },
    {
      title: "The room acts too",
      text: "Every case has a Scene, the room itself, with an intent of its own: fire, cold water, more enemies arriving. You cannot target it.",
      rules: [49, 51],
    },
    {
      title: "Pairs and the window",
      text: "Your hand is a row. A card you draw that shares a symbol with the card to its left makes both Paired, which turns on their Paired: text. The cards on top of your draw pile that you have seen are your window. Scry reveals all its cards at once; you arrange them and your window in any order, discarding any. Scry stacks: a second scry can move or discard what the first kept. If your draw pile runs short, your discard pile is shuffled in below.",
      rules: [91, 94, 85, 86, 87, 90],
    },
    {
      title: "Drinking",
      text: "Drink cards are strong now and cost later. Each adds Drunk. As your next turn starts, from 3 Drunk each Attack card you draw may miss, and from 4 any card you draw may have dead symbols; the cards show it before you act. Drunk drops by 1 a turn and clears after each fight. At 10 you refuse another.",
      rules: [80, 165, 167, 168, 83],
    },
    {
      title: "Twelve days and a lead board",
      text: "There is no map. An act is 12 days: day 1 is a fixed case, day 12 the boss. Each other day you follow one lead from the board or go off duty: Rest, Study (upgrade 2 cards) or the Fence, at most 4 times an act, never before you have followed a lead in the act, and never two days running. Leads expire: when one goes cold it vanishes, sours into a harder case, or has a consequence for a later case.",
      rules: [106, 108, 109, 110, 118],
    },
    {
      title: "Elites are a choice",
      text: "Each act offers 2 elite leads, marked in red pencil. Take them for 30 gold and a choice of 2 relics, or let them go cold. On Hard there are 3, and the first must be followed.",
      rules: [121, 112, 100, 132],
    },
    {
      title: "Choices are remembered",
      text: "Flags record what happened, such as a letter burned, and change later cases. Each lead shows what it reads before you choose it.",
      rules: [103, 105],
    },
  ],
};
