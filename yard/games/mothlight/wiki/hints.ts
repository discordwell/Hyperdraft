// What the wiki tells a player beside the rules: how a game goes, what decks win, what beginners get wrong, and what helps
// against each foe (the owner, 2026-12-24: "If it provides gameplay hints I think that's actually good."). It says what
// follows from the numbers in content/ and from counted runs (yard/playtests/readings/mothlight.md); a rule that changes
// takes its line here with it. test/hints.test.ts holds every foe to a line and every name to a card, a relic or a foe.

import type { CardId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";

export type Way = { readonly name: string; readonly cards: readonly CardId[]; readonly says: string };
const way = (name: string, cards: readonly string[], says: string): Way => ({ name, cards: cards.map(cardKey), says });

/** How to play, as one tells a friend. */
export const HOW: readonly string[] = [
  "You are Pip, a moth with a lantern. You sail from stop to stop towards a beacon, fight what is in the way, and beat the boss there to light it. After three beacons you have won.",
  "In a fight you have 3 energy a turn and draw 5 cards. Each card says what it does, and each foe shows what it will do next. Play your cards, then end your turn, and the foes move.",
  "What makes it hard is the last energy. End your turn with exactly 1 left and you gain 2 Flame: every hit you land in this fight does 2 more damage. Win with exactly 1 left and your lantern is lit, and the next fight starts with Flame.",
  "So most turns ask the same thing: play one more card, or keep the energy.",
  "Between fights you take a card if you want one, buy, rest, or make a card better. Your health carries over from fight to fight.",
  "The Eclipse is the last fight of every run. It fights in one of three ways, and the third chart says which from the start.",
];

/** Plans a deck can follow, and the cards each is built on. */
export const WAYS: readonly Way[] = [
  way("The Wick: keep one energy", ["pilot", "trim", "pilotlight", "stump", "spark", "furnace"],
    "End nearly every turn on 1 energy, and Flame grows all fight. Then play cards that hit several times, because each hit takes all your Flame."),
  way("The Wall: hit with your Block", ["shellback", "jetty", "raft", "glass", "wall", "mirror"],
    "Build one large Block, double it or carry it over, and strike with the cards that deal damage equal to it. You are safe while you do it."),
  way("The Ash: burn your own cards", ["kindling", "moult", "ember", "tinder", "sunrise"],
    "Burn the cards you don't need. The deck gets thinner, so the good ones come back sooner, and Live Ember and Daybreak hit harder for each card burned."),
  way("The Brine: make them bleed", ["salt", "buoy", "rust", "prism", "spines", "shark"],
    "Bleeding ignores Block and gets under a hide, but it takes a turn or two. Mark early, then play Rust Water, Urchin Spines or Blood Moon."),
  way("The Wings: many small cards", ["openjar", "foam", "swarm", "dance", "stream", "echo"],
    "Fireflies cost nothing. Play them first, then the cards that count how many you have played, such as Echo Chamber and Slipstream."),
];

/** What beginners get wrong. */
export const WRONG: readonly string[] = [
  "They wait for 1 energy to win on. Take the light when it comes. In our counts, players who let a foe live a turn longer for it won less often.",
  "They spend the last energy on a card that changes nothing. If the foe won't fall and its hit is already blocked, keep the energy: 2 Flame counts in every hit from then on.",
  "They play First Light last. It does 3 more damage for each energy left, so it goes first. Afterglow does 4 more for each card before it, so it goes last.",
  "They keep Block for later. It is gone when your next turn starts, so Block beyond what the foes are about to do is wasted, unless a card keeps it.",
  "They forget that Flame counts in every hit. With 6 Flame, a card that hits three times gains 18 damage and a card that hits once gains 6.",
  "They read the foe's hits and not the sign on End turn. The sign has added up everything, and says what you will lose.",
  "They play on without looking at the mark under a foe. Nearly every foe has one rule, and it is written there.",
  "They sail out of a beacon with a dark lantern. From the second act on, that costs a card of your first hand and gives every foe Flame. Cover the Lamp keeps a light through any win.",
  "They beat the first shape of a boss with no Block up. Some bosses come back as something else, and what comes strikes in the same turn.",
  "They take Soot lightly. It can't be played, a shop can't take it out, and it is a dead card in every hand it comes to.",
];

/** What helps against each foe, by its id without "moth_". */
export const AGAINST: Readonly<Record<string, string>> = {
  // ---- Act 1
  "1_crab": "Each card you play turns it to its next move. Watch the sign over it, and stop on the light one.",
  "1_jelly": "Fell them together, or this one first: it gains 2 Flame for each other foe that falls.",
  "1_gull": "It takes the card in your hand that costs most, so play that one before its Snatch. Fell it and you get the card back.",
  "1_post": "The first card you aim each turn hits it, whoever you aim at. Aim a weak card first.",
  "1_clam": "It takes half from the first two cards of your turn. Play Wing Dust and Cocoon first, and strike from the third card on.",
  "1_sprat": "Each one alive makes the others hit harder. Fell one at a time, or hit them all with one card.",
  "1_puff": "Each hit adds 3 to its blow this turn. Use a few large hits, not many small ones.",
  "1_seal": "Take 22 health in one turn and it loses its move. Its second move is the heavy one.",
  "1_ray": "It hits harder if your last card was an attack. End your turn with a Cocoon.",
  "1_port": "Bring both twins low, then fell them in the same turn. One left standing gets the other up again.",
  "1_star": "Bring both twins low, then fell them in the same turn. One left standing gets the other up again.",
  "1_snuff": "It hits 3 harder for each energy you keep. Keep one at most, and have the Block for it.",
  "1_wright": "When you gain Block, it gains as much, and its third move strikes with all of it. Take its Block down before then.",
  "1_horse": "It takes half on your first turn and on every other turn after. Use those turns for Block and for cards that work later.",
  "1_nest": "Break the eggs before your fourth turn, when they hatch. She gains 2 Flame for each.",
  "1_egg": "It only gains a little Block. It hatches into a Bread Thief as your fourth turn starts.",
  "1_boss": "If you hold exactly 1 energy when he falls, he gets up once with 60 health. Fell him on another number, or have enough left to fell him twice.",
  "1_master": "He hits once for each arm that is up, and each hit of yours sends one under. Many small hits stop most of it.",
  "1_catfish": "He takes half while you hold less than 2 energy. Play your heaviest blow first.",
  // ---- Act 2
  "2_crab": "It takes half until six hits have knocked its crust off. Start with small hits, then strike hard.",
  "2_jelly": "Fell it first. Each turn it stands, every foe gains 2 Flame.",
  "2_gull": "It dives for heavy damage only if your last card was an attack. End with another card, but don't take long: it gains Flame.",
  "2_wax": "It hits half as hard if you end your turn with energy left. Keep 1.",
  "2_leech": "It hits 4 harder for each energy you keep. Spend it all here, or have the Block for one.",
  "2_beadle": "Every fifth card you play hits you for 6, counted on from turn to turn. The mark says how many are left.",
  "2_stone": "Each hit does 4 less. Use large hits, or Bleeding, which gets under its hide.",
  "2_effigy": "It sleeps until it is hit. Fell the others first, and be careful with cards that hit every foe.",
  "2_chorister": "It adds half of your hardest hit on it to its own. Use light hits, or fell it in one turn.",
  "2_ray": "It hits 2 harder for each card left in your hand. Play your hand empty.",
  "2_window": "At half its health it breaks in two, and each half has all that is left. Make the blow that breaks it as large as you can.",
  "2_pane": "Two of them stand where the Rose Window broke. They do nothing in the turn they come, so fell one at once if you can.",
  "2_cantor": "Strike the Precentor alone. When it falls, the others leave.",
  "2_verger": "It locks the first and the last card of your hand until you play two others. Play two cheap ones from the middle first.",
  "2_candle": "It loses 20 health and gains 3 Flame each time it moves. With good Block you can let it burn down, but it hits harder each turn.",
  "2_sexton": "Each turn it takes the last card you played, until it falls. Let that be a card you can spare.",
  "2_boss": "End your turn with a card that isn't an attack. When she falls three Choristers come, so have Block up first.",
  "2_bell": "Each hit adds 2 to its blow this turn. Use a few large hits.",
  "2_organ": "Every fifth card you play hits you for 8. When it falls three Pipe Eels come, so have Block up first.",
  "2_pipe": "Each one alive makes the others hit 2 harder. Cards that hit every foe do best.",
  "2_organist": "Each card you play turns him to his next move. Stop on Rest.",
  "2_ebb": "Hit the two brothers by turns: hit twice running, one takes half. Bring both low before you fell the first.",
  "2_flow": "Hit the two brothers by turns: hit twice running, one takes half. Bring both low before you fell the first.",
  "2_abbot": "He takes half from an attack played right after an attack. Put another card between two attacks.",
  // ---- Act 3
  "3_drop": "Two Droplets join into a Moon Drop when your turn ends. Fell at least one of them before that.",
  "3_jelly": "It leaves two Droplets when it falls. Keep a card that hits every foe for them.",
  "3_crab": "Each hit does 8 less until one of 20 or more cracks its shell. Lead with your largest hit.",
  "3_gull": "At half its health it starts to strike twice. Stop just above half, then fell it in one turn.",
  "3_angler": "It puts a Firefly in your hand each turn and gains 4 Flame if you play it. Leave the Firefly, unless this turn fells it.",
  "3_gloam": "Felled by a hit, it still makes its move. Have Block up, or let Bleeding finish it.",
  "3_urchin": "Each hit from a card pricks you for 3. Use a few large hits, or Bleeding.",
  "3_weight": "Only the first five hits of a turn hurt it. Play your largest first. Bleeding always works.",
  "3_lamprey": "It heals 8 each time you play a card that costs nothing. Leave those cards, or fell it first.",
  "3_ray": "Each hit that hurts you takes 3 of your Flame. Block all of it, above all its double hit.",
  "3_dial": "Each card you play turns it to its next move. Never stop on North.",
  "3_mourner": "Felled by a hit, it still makes its move. Have Block up, or let Bleeding finish it.",
  "3_nautilus": "It takes half from a card if one of the same name has hit it this turn. Strike with different cards.",
  "3_albatross": "Once it has lost 110 health in your turn, nothing more hurts it. Put what is left into Block and the next turn.",
  "3_fallen": "You draw 2 more cards and have 1 energy less each turn. Cheap cards and Fireflies are at their best here.",
  "3_boss": "Hold energy as it falls and the Diamond Ring comes, which pricks you for each hit. Hold none and Totality comes, which takes 5 off each hit. So a small hit costs you 2 health on the one and 5 damage on the other.",
  "3_ring": "Each hit from a card pricks you for 2. Use large hits, or keep Block up while you use small ones.",
  "3_total": "Each hit does 5 less. Use large hits, or Bleeding, which gets under its hide.",
  "3_last": "Half your Flame goes out as each turn starts. Don't save Flame: spend it in the turn you get it.",
  "3_light": "It takes half until ten hits have knocked its crust off. Use your small hits first, and have Block up when it falls.",
  "3_keeper": "At half his health he starts to strike twice. Stop just above half, then fell him in one turn.",
  "3_lit": "Each energy you keep adds 8 to each of its hits. End your turns on 0 here.",
  "3_whale": "Each time it has lost 80 health, every card it swallowed comes back to your hand. Aim for that at the start of a turn, with energy left to play them.",
  "3_rib": "While one Rib stands, the Eclipse takes half. Bring all three low and fell them close together.",
  "3_heart": "It strikes once more for each Rib that has fallen, and takes half until all three have. When it falls, you have won.",
};
