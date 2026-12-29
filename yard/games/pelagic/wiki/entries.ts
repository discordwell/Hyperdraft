// What only a person can say of Pelagic for its wiki (packages/wiki/src/entries-own.ts): how it is played, each word said
// without another of the game's words in it, what the cards are about, what a foe looks like and what makes it another
// than the rest. Tips on play are in hints.ts, the exact rules in content/terms.ts, a hunt's turns and its own rule in
// foes.ts, and every number here is read from the game.

import type { SignEntry } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { game } from "../content/index.ts";
import { kinKey } from "../content/foes.ts";
import { KIT, hunterOf } from "../content/keys.ts";
import { cardOf, faceAt, idOf, wholeCost } from "../mechanics/fall/data.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallCardText, numberWord } from "../mechanics/fall/words.ts";
import type { Build } from "../mechanics/types.ts";
import type { Mark } from "../skin/marks.ts";
import { enemyParts, foe, kinRound, laterOf, ruleSaid, wayOf } from "./foes.ts";
import { once } from "./once.ts";
import { caseParts } from "./run.ts";

const { content } = game, eco = content.economy, t = fallTuning(game);
const cards = Object.values(content.cards);
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const percent = (bps: number): string => `${bps / 100}%`;
/** A card by its name as it stands now. */
const cardName = (id: string): string => content.cards[id as never]!["name"];
const card = (id: string): string => `[[c:${id}|${cardName(id)}]]`;
/** A foe's name as it stands now, and several of them. */
const foeName = (id: string): string => content.enemies[id as never]!["name"];
const several = (id: string): string => (/(fish|squid)$/i.test(foeName(id)) ? foeName(id) : `${foeName(id)}s`);

const HOW: OwnEntries["how"] = {
  turn: [
    { head: "Look what is coming", text: "The strikes of the hunter are drawn before you do anything. Each lands when you end your turn, and takes that much of your health if nobody guards you.", shows: ["e:hunter_a1_tiger", "glyph:strike", "glyph:guard"] },
    { head: "Lay a source", text: `A [[t:source|source]] gives you 1 mana every turn from now on. You lay ${numberWord(t.lays.first)} on your first turn and ${numberWord(t.lays.later)} on each later one.`, shows: ["c:source_glow", "c:source_drift"] },
    { head: "Cast your animals", text: "Mana pays for the cards in your hand. An animal stays beside you for the whole fight, unless it sinks. A [[t:trick|trick]] does what it says once.", shows: ["c:grouper", "c:nip"] },
    { head: "Tell each one what to do", text: "It can strike the hunter, guard you against one strike, eat, or wait. One that came this turn can only guard.", shows: ["glyph:strike", "glyph:guard", "glyph:eat", "glyph:wait"] },
    { head: "Feed them", text: `Whatever sinks leaves food. An animal that you tell to eat takes up to ${t.eat} and grows 1 for each. It stays that big until the fight is over.`, shows: ["glyph:fall", "glyph:eat", "glyph:grown"] },
    { head: "Give away what you can't use", text: `Once a turn you can give Maren cards as [[t:ink|ink]]. It costs no mana. Glow halves a strike, Drift makes a guard, Heat hurts every foe.`, shows: ["glyph:ink", "glyph:glow", "glyph:drift", "glyph:heat"] },
    { head: "End your turn", text: "Yours eat, then they strike, and then the hunter strikes. The page shows before you press what will be left of you and of it. So change your mind as often as you like.", shows: ["glyph:round", "glyph:health", "glyph:life"] },
  ],
  hard: [
    { head: "Who guards does not strike", text: "The hunter often strikes three times in a turn, and each guard stops one strike. You never have animals enough for everything.", shows: ["glyph:guard", "glyph:strike"] },
    { head: "It gets worse by the turn", text: "The beads under its health count the turns. After the last one it [[t:stages|frenzies]], and then it strikes harder every turn.", shows: ["glyph:hunts", "glyph:frenzies"] },
    { head: "An arrow goes past a guard", text: `A strike without the arrow stops at any guard, however small. One with it loses the guard's toughness and ${t.through[0]} more, and the rest hits you.`, shows: ["glyph:through", "glyph:guard"] },
  ],
  run: [
    { head: "Choose your way down", text: "You see every stop of an act from the start, and you pick one in each row. At the bottom is a boss.", shows: ["s:fight", "s:hard", "s:unknown", "s:rest"] },
    { head: "Win, and take a card", text: `A fight pays ${t.catch.normal} [[t:catch|catch]] and one of ${numberWord(eco.offerSize)} cards, or none. The health you lost stays lost, until you stop at a [[t:rest|Rest]].`, shows: ["glyph:catch", "s:rest"] },
    { head: "Three bosses, and you are down", text: `After each of the first two you get back ${percent(eco.bossHealMissing.regular)} of the health you have lost. Beat the third, and you have won.`, shows: ["s:boss", "glyph:health"] },
  ],
};

/** A word said to somebody who knows none of the others: each has its own here. */
const PLAIN: OwnEntries["plain"] = {
  "power-and-toughness": "The two numbers of an animal, written 2/3. It does 2 damage, and 3 damage in one turn sinks it.",
  creature: "Anything with two numbers like 2/3: your animals, and the small ones that come with the hunter.",
  follower: "An animal that fights for you. It stays beside you once you have cast it, and every turn you tell it what to do.",
  kin: "The small ones that come with the hunter. They strike you too, and they can step in front of those of yours that strike.",
  hunter: "The big one you fight. When its health is gone you have won, whoever else is still there.",
  floor: `The place beside you where your animals stand. ${cap(numberWord(t.floor))} have room there.`,
  fry: "A small fish, 1/1, that another card brings you. It does nothing special.",
  pup: "An animal that another card brings you, as big as that card says. It does nothing special.",
  ghost: `A 0/${t.ink.ghost} made of ink. It does no damage, but it can guard you.`,
  join: "It comes to your side: cast from your hand, brought by a card, or back again. Many do something each time they join.",
  sink: `It dies. It leaves food behind, as much as the toughness on its card, ${numberWord(t.deathMost)} at most.`,
  grown: "It is that much bigger than it came. An animal has that much more power and toughness, and a hunter strikes that much harder.",
  grow: "From now on every strike of the hunter does that much more damage, until the fight is over.",
  grows: "It gets that much more power and toughness, and keeps it as long as it stays beside you.",
  "the-fall": "The food in the middle. Whatever sinks leaves some there, and your side and the hunter's side both eat from it.",
  drop: "That much food comes to the middle, and anyone can eat it.",
  eat: `You tell an animal to eat, and it does nothing else that turn. It takes up to ${t.eat} food, and for each it has 1 more power and toughness until the fight is over.`,
  "eat-intent": "It will eat that much food when you end your turn, if there is any left. What it eats makes it stronger.",
  gulp: "Each time it strikes, it eats that much food first, and grows 1 for each.",
  vent: `Burn that much food. The hunter loses ${t.vent} health for each, and nothing can block it.`,
  strike: "The animal hits the hunter as your turn ends. After that it is tired, so it can't guard you this turn.",
  "strike-intent": "It takes that much of your health when you end your turn. An animal that you put before it takes it for you.",
  guard: "The animal stands before one strike and takes it for you. It can do that on the turn it comes.",
  rise: "Once a turn you can take it back into your hand and cast it again. It costs 1 less each time, and does again what it does as it joins.",
  act: "Something this animal does when you tell it to. It happens at once, and then the animal is tired.",
  wait: "The animal does nothing this turn.",
  block: "One of the hunter's small ones steps in front of an animal of yours that strikes. They hit each other, and the hunter is not hit.",
  new: "It came this turn. It can guard you at once, but it can't strike or eat yet.",
  tapped: "It has struck, eaten or done its own thing. It can't guard or block until it has rested.",
  quick: "It needn't wait a turn. It can strike, eat or do its own thing the moment it comes.",
  young: `You can cast it small for ${t.young} mana, as a 1/1 that does nothing special. Feed it that much, and it has its whole body and does what its card says.`,
  shoal: "It hits 1 harder for each other animal of yours that strikes this turn.",
  through: `A guard does not stop it whole. The guard takes off its toughness and ${t.through[0]} more, and what is left hits whoever is behind.`,
  shell: "Every hit on it does 1 less.",
  stages: "On turn 1 the hunter only circles, and nothing hurts you. Then it strikes every turn. After some turns it goes wild, and from then on it gets stronger every turn.",
  beckon: "This strike picks its own guard. The smallest of yours that isn't tired has to stand before it.",
  gape: "Whoever this strike sinks leaves no food.",
  tail: "Its tail knocks out everyone of yours who strikes this turn. They can't do anything in your next turn either.",
  swallow: "It swallows the biggest of yours before it strikes. You have it back when the fight is over.",
  trick: "A card that does what it says once. Then it is gone until your cards are shuffled again.",
  source: `It gives you 1 mana of its colour every turn. You lay ${numberWord(t.lays.first)} on your first turn and ${numberWord(t.lays.later)} on each later one.`,
  mana: "What you pay for cards with. Your sources give it every turn, and what you don't spend is gone when your turn ends.",
  glow: "One of the three colours. Its animals are small, and there are many of them. Given away as ink it halves a strike of the hunter, and its small ones do nothing this turn.",
  drift: `One of the three colours. Its animals eat, sink and come back. Given away as ink it makes a ghost that guards you.`,
  heat: `One of the three colours. It does damage that nothing can block. Given away as ink it does ${t.ink.kin} to every small foe and ${t.ink.hunter} to the hunter.`,
  ink: "Once a turn you can give Maren cards from your hand in place of playing them. It costs no mana, and the colour of the card says what happens.",
  "spent-pile": "Where your used cards and the animals that sank lie. When your deck runs out, it is shuffled and is your deck again.",
  stung: "It takes that much damage as its side's next turn starts, and 1 less each turn after that. No guard and no shell helps.",
  dazzled: "One of the small foes does nothing this turn. The hunter itself does half the damage with one of its strikes.",
  practised: "A better form of the same card. You practise one at a Rest, or pay for it in a shop.",
  catch: "The money down here. Fights pay it, and shops take it.",
  keepsake: "A thing you keep for the whole run. It helps you in every fight and costs no mana.",
  foe: "Whoever is against you: the big one you fight, and the small ones that come with it. A card that says foe can go at any of them.",
  size: "Add the two numbers of an animal together. The biggest has the most, the smallest the least. Of two alike, the one that came first is the biggest.",
  copy: "One more of the same animal, which does the same things. It has no card, so once it is away from you it is gone.",
  leave: "It is not beside you any more. It has died, it is back in your hand, or it goes for a moment and comes back at once.",
  "wait-intent": "It does nothing when you end your turn. If it is one of the small ones, it can step in front of one of yours in your next turn.",
  guest: "An animal that you can put on one of yours. The two are then one, with the numbers of both. You can play it by itself too.",
  threads: `Whoever hits it, or is hit by it, takes ${t.threads} damage as the next turn starts, and 1 less each turn after that.`,
  held: "The card is not used up. It stays with Maren and works until the fight is over.",
  "mana-stones": `You have ${numberWord(t.stones[1])} in Act 2 and ${numberWord(t.stones[2])} in Act 3. Each gives you 1 mana every turn, and you choose its colour as a fight starts.`,
  "the-draw": `The cards that come to your hand: ${numberWord(t.hand.opening)} as a fight starts and ${numberWord(t.draw.perTurn)} on each turn after. While your deck has one, there is always something to play and something that pays.`,
  look: "You see the top cards of your deck and take one of them. The others go to the bottom, unless the card says something else.",
  "hand-limit": `Cards that you don't play stay in your hand for the next turn, but no more than ${numberWord(t.hand.limit)}. In Act 3 it is ${numberWord(t.hand.late)}.`,
  round: "Your turn, and what the hunter's side does after it.",
  "the-cleaners": "The shop. You can buy cards here, and things that help you for the whole run. You can also pay to have one of your cards made better.",
  "hard-fight": "A stronger hunter. It pays more than a plain fight, and you get a thing that helps you for the whole run. You can always go down another way.",
  fight: `One hunter to beat. It pays ${t.catch.normal} catch, and you can take one of ${numberWord(eco.offerSize)} cards.`,
  rest: `Here you get back ${percent(eco.restHeal)} of your full health, or you make one of your cards better. You can't do both.`,
  "from-the-whale": "Three things lie here that the dead whale had in her, and you take one. It changes one rule of the game until the run is over.",
  treasure: "Things lie here that help you for the whole run, and you take one of them. Nobody fights you.",
  unknown: "Somebody or something you meet on the way. You choose what to do, and each choice says before what it costs and what it gives.",
  kit: "Those you met on the way down. They come and fight beside you in the last fight.",
  deeds: `Something extra to do in a fight. Each one done pays ${t.deedPays} catch when you win.`,
};
/** A card writes the number where the term has its N. Three signs of the hunter's have the name of an order of hers, and say whose they are. */
const CALLED: OwnEntries["called"] = {
  stung: "Stung", grow: "Grow", grows: "Grows", drop: "Drop food", gulp: "Gulp", vent: "Vent", young: "Young",
  "strike-intent": "Its strike", "eat-intent": "Its meal", "wait-intent": "It waits",
};
const WORD_SIGNS: OwnEntries["wordSigns"] = {
  "power-and-toughness": "biggest", follower: "crowd", hunter: "life", mana: "generic",
  "the-fall": "fall", "mana-stones": "stones", "strike-intent": "strike", "eat-intent": "eat", "wait-intent": "wait", kit: "gang", floor: "crowd", sink: "dies", stages: "frenzies", practised: "practise", round: "round",
  fight: "stop-fight", "hard-fight": "stop-hard", rest: "stop-rest", "from-the-whale": "stop-whale", treasure: "stop-treasure", unknown: "stop-unknown", "the-cleaners": "stop-shop",
};

// ---- the cards ------------------------------------------------------------------------------------------------------

/** The builds of the pack (content/deck-kinds.ts), as a player asks for them; `wounds` is left for them to find. A card stands under the first of its own. */
const BUILDS: { readonly [K in Exclude<Build, "wounds">]: { readonly name: string; readonly chip?: string; readonly line: string } } = {
  shoal: { name: "Strike together", line: "Many small animals. The more of them strike at once, the harder each one hits." },
  gulp: { name: "Eat and grow", line: "They eat as much as they can, and a big one ends the fight." },
  rise: { name: "Join again", line: "Take an animal back, cast it again for less, and it does once more what it does as it joins." },
  bones: { name: "Let them sink", line: "They are worth something as they sink, or they bring back what has sunk." },
  sting: { name: "Sting", line: "What is stung loses health every turn, and nothing can step in the way." },
  vent: { name: "Burn food", line: `Each food they burn takes ${t.vent} health off the hunter.` },
  ink: { name: "Ink", line: "They do more for every card that you give Maren as ink." },
};
/** All the mana a card asks for: its face tells the colours apart. A source asks for none. */
const worth = (id: string, tier: number): number | undefined => {
  const data = cardOf(game, id);
  return data === null || data.kind === "source" ? undefined : wholeCost(faceAt(data, tier).cost);
};
const KIT_CARDS = new Set(KIT.map((k) => idOf(k)));
const GROUPS: OwnEntries["groups"] = [
  { id: "first", name: "What you set out with", chip: "First cards", line: `${cardName("grouper")}, ${cardName("goatfish")} and a few more, and your first sources.` },
  ...Object.entries(BUILDS).map(([id, b]) => ({ id, ...b })),
  { id: "friends", name: "Friends", line: "No fight and no shop offers them. They come by themselves to the last fight." },
  { id: "bad", name: "In the way", line: "It does nothing for you, but you can give it away as ink." },
];
const groupOf = (id: string): string => {
  const data = cardOf(game, id);
  if (data === null) return "bad";
  // That several cards pay for a strike let through is for the player to find (the owner of his unstated combos, 2026-12-28).
  return KIT_CARDS.has(id) ? "friends" : (data.builds.find((b) => b !== "wounds") ?? "first");
};
const textOf = (id: string): string => [0, 1].map((tier) => fallCardText(game, content.cards[id as never]!, tier) ?? "").join(" ");
/** What a card does, as one looks for it. */
const DOES: readonly (readonly [string, RegExp])[] = [
  ["damage", /\btakes? \d|\bdeals? |\bVent\b|takes damage/], ["draw", /\bdraws?\b/i], ["mana", /\bmana\b/i], ["heal", /\bheals?\b/i], ["food", /\bdrops? |leaves? \d? ?food|leaves food/i], ["grow", /\bgrows?\b/i],
  ["small ones", /\b(fry|pups?|ghosts?|cop(y|ies))\b/i], ["comes back", /comes? back|from your spent pile|spent (follower|card)/i], ["sinks yours", /\bsinks? (a|any|one|your|two|all|another)\b/i],
  ["guard", /\bguards?\b/i], ["ink", /\bink/i], ["sting", /\bSt(ung|ing)\b/], ["dazzle", /\bDazzle/], ["Shoal", /\bShoal\b/], ["Gulp", /\bGulps?\b/i], ["Vent", /\bVent\b/], ["Rise", /\bRise\b/], ["Young", /\bYoung\b/],
];
const COLOUR = { glow: "Glow", drift: "Drift", heat: "Heat" } as const;
const does = (id: string): readonly string[] => [...DOES.filter(([, re]) => re.test(textOf(id))).map(([what]) => what), ...(cardOf(game, id)?.colours ?? []).map((c) => COLOUR[c])];

/** The words that pair cards, with what says so over the ones that give it and over the ones that use it. */
const PAIRS: OwnEntries["pairsBy"] = {
  stung: ["These sting a foe", "These do more to a foe that is stung"],
  dazzled: ["These dazzle a foe", "These do more to a foe that is dazzled"],
  vent: ["These burn food", "These do something when food burns"],
  ink: ["These help you to ink", "These do something each time you ink"],
  sink: ["These sink animals of yours", "These do something when one sinks"],
  drop: ["These leave food", "These use food"],
  "the-fall": ["These leave food", "These use food"],
  join: ["These bring animals to your side", "These do something when one joins"],
  "spent-pile": ["These put cards on the spent pile", "These bring something back from there"],
  grows: ["These make an animal grow", "These use one that has grown"],
};

// ---- the foes -------------------------------------------------------------------------------------------------------

const AIMS: OwnEntries["aims"] = { biggest: "your biggest animal", smallest: "your smallest animal", strikers: "whoever strikes", guards: "whoever guards", food: "the food", floor: "the places beside you", hand: "your hand", deck: "your draw pile", ink: "your ink" };
/** What a hunter's own rule has its eye on. */
const AIM_OF_FOE: Readonly<Record<string, readonly string[]>> = {
  hunter_a1_humpback: ["floor"], hunter_a1_thresher: ["strikers"], hunter_a2_first_lamp: ["ink"], hunter_a2_first_teeth: ["strikers"], hunter_a2_cookies: ["biggest"], hunter_a2_swallower: ["biggest"], hunter_a2_phronima: ["smallest"],
  hunter_a3_first_slime: ["strikers", "guards"], hunter_a3_first_frozen: ["guards"], hunter_a3_rattails: ["food"], hunter_a3_carrier: ["biggest"], hunter_a3_brisinga: ["strikers"],
  hunter_boss_1c: ["hand"], hunter_boss_2: ["strikers"], hunter_boss_3: ["smallest"], hunter_boss_3b: ["food"], hunter_boss_3c: ["deck"], kin_cookie_2: ["biggest"],
};
const AIM_OF_SIGN: Readonly<Record<string, string>> = { beckon: "smallest", swallow: "biggest", tail: "strikers", eat: "food" };

/** What makes a foe another than the rest, where its own rule is too short for somebody who has not met it, or it has none. */
const RULES: Readonly<Record<string, string>> = {
  hunter_a1_first_stragglers: `It does not hunt alone. ${several("kin_squid_1")} come to it, and they eat your food and grow.`,
  hunter_a1_first_threads: `Its ${several("kin_thread_1")} step in front of those of yours that strike, and whoever touches one is stung.`,
  hunter_a1_long: `Some of its strikes sting whoever guards. ${several("kin_thread_1")} come to it, too, and they sting whatever they touch.`,
  hunter_a1_biggest: `More and more ${several("kin_squid_1")} come to it, and they eat your food and grow.`,
  hunter_a1_thresher: "Every other turn its tail is up. Whoever of yours strikes then can't do anything in your next turn.",
  hunter_a1_humpback: "Every turn you have room for one animal less beside you, down to three.",
  hunter_a2_first_lamp: "Every card that you give away as ink lights a lamp, and each lamp strikes you once next turn.",
  hunter_a2_first_teeth: "Each animal that strikes it is hit back, 1 harder for each that strikes this turn.",
  hunter_a2_red: `While two ${several("kin_drawn_2")} stand beside it, your strikes, your tricks and your Vents all miss it.`,
  hunter_a3_goosebeak: "It has no time. Hold out until it has to go up for air, and you have won.",
  hunter_a3_phantom: "It strikes you once for each of its arms. One more comes down after a turn in which you gave no ink.",
  hunter_boss_1: "One of his strikes is with his sword. The first guard of yours that lives through it keeps the sword, and he goes wild.",
  hunter_boss_1b: "His pack bites whoever has lost health this turn: you, him, or both.",
  hunter_boss_1d: "Four animals in one. You choose which of them each of yours strikes, and with each one that falls the others strike harder.",
  hunter_boss_2: "Each animal of yours that hurts her with a strike stays in her mouth, and is of no use to you there.",
  hunter_boss_2b: "Each strike of hers that gets to you leaves an arm round you. For every arm, she and your animals all strike 1 harder.",
};
/** The kin by what they are; one that is not here is told by its turns. */
const KIN_RULES: Readonly<Record<string, string>> = {
  kin_thread: "Whatever hits it is stung, and so is whatever it hits.", kin_tentacle: "Whatever hits it is stung, and so is whatever it hits.",
  kin_cookie: "It bites your biggest animal, which stays that much smaller until it leaves your floor.",
  kin_silky: `It strikes whoever has lost health this turn: you, ${foeName("hunter_boss_1b")}, or both.`,
  kin_sponge: "It never strikes. The crab holds it in front of the biggest of yours that strikes.",
  kin_waver: "It strikes every turn, and it grows each time.",
  kin_brood: "It never strikes. Every turn it makes the others strike harder, for good.",
};
const kinTurns = (id: string): string | undefined => {
  const round = kinRound(id)?.turns;
  if (round === undefined) return undefined;
  if (round.every((x) => x.strikes !== null)) return "It strikes every turn.";
  const waits = round.some((x) => x.strikes === null && x.eats === 0 && x.grows === 0), eats = round.some((x) => x.eats > 0);
  return `It strikes${waits && eats ? ", waits and eats by turns" : eats ? " and eats by turns" : " every other turn"}.${waits ? " While it waits it can step in front of those of yours that strike." : ""}${eats ? " Every food makes it bigger." : ""}`;
};
const ruleOf = (id: string): string | undefined => RULES[id] ?? ruleSaid(id) ?? KIN_RULES[id.replace(/_\d$/, "")] ?? kinTurns(id);

const LOOKS: Readonly<Record<string, string>> = {
  hunter_a1_first_stragglers: "red squid", hunter_a1_first_threads: "jellyfish long threads", hunter_a1_first_fangs: "long silver fish sail on its back fangs", hunter_a1_barracudinas: "thin silver fish standing upright", hunter_a1_tiger: "striped shark", hunter_a1_gannets: "white birds diving",
  hunter_a1_mackerel: "long black silver fish", hunter_a1_thresher: "shark long tail", hunter_a1_humpback: "big whale bubbles", hunter_a1_long: "chain of lights siphonophore", hunter_a1_shark: "long blue shark", hunter_a1_biggest: "big red squid",
  hunter_boss_1: "swordfish sword", hunter_boss_1b: "shark long pale fins", hunter_boss_1c: "sea lion", hunter_a2_first_lamp: "black fish with a lamp", hunter_a2_first_teeth: "thin fish long teeth", hunter_a2_first_cold: "pale squid",
  hunter_a2_seal: "grey seal black nose", hunter_a2_oarfish: "silver ribbon red crest sea serpent", hunter_a2_cookies: "small shark green belly", hunter_a2_blackfish: "black whale round head pilot whale", hunter_a2_fangtooth: "small brown fish huge teeth", hunter_a2_red: "black fish red light under its eye",
  hunter_a2_giant: "giant squid big eye long arms", hunter_a2_swallower: "thin black fish huge belly", hunter_a2_phronima: "clear shrimp claws glass barrel", hunter_boss_2: "anglerfish lamp huge mouth", hunter_boss_2b: "huge octopus", hunter_boss_1d: "jellyfish with a sail bubble", hunter_boss_2c: "big squid flashing arms", hunter_boss_2d: "long glowing tube pyrosome", kin_mouth: "jellyfish mouth", kin_tentacle: "jellyfish tentacle", kin_brood: "jellyfish brood", hunter_a3_first_slime: "knot of eels slime",
  hunter_a3_first_shells: "giant woodlouse", hunter_a3_first_frozen: "white squid", hunter_a3_rattails: "grey fish thin tail big head", hunter_a3_lizardfish: "eyes and teeth in the mud", hunter_a3_wavers: "white crab hairy arms", hunter_a3_carrier: "crab on long legs sponge",
  hunter_a3_unfed: "giant isopod woodlouse", hunter_a3_spider: "sea spider long legs", hunter_a3_brisinga: "orange starfish many arms", hunter_a3_goosebeak: "whale with a beak scars", hunter_a3_phantom: "dark red jellyfish four ribbons", hunter_boss_3: "red octopus", hunter_boss_3b: "red octopus", hunter_boss_3c: "red octopus",
  kin_squid: "small squid", kin_thread: "thread jellyfish", kin_light: "little light", kin_drawn: "small fish with lights", kin_hagfish: "eel slime", kin_isopod: "woodlouse", kin_cookie: "small shark", kin_pack: "white squid", kin_barrel: "glass barrel", kin_waver: "small crab", kin_sponge: "sponge", kin_silky: "grey shark", kin_gannet: "white bird",
};
const FOES: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.keys(content.enemies).filter((id) => foe(id) !== null).map((id): [string, OwnFoe] => {
  const rule = ruleOf(id), looks = LOOKS[id] ?? LOOKS[id.replace(/_\d$/, "")], aims = AIM_OF_FOE[id];
  return [id, { ...(rule === undefined ? {} : { rule }), ...(looks === undefined ? {} : { looks }), ...(aims === undefined ? {} : { aims }) }];
}));

/** What the table of its turns shows, or the list of its fights, or the line that says what makes it another than the rest. */
const TABLED = /^(Turn \d+\. |The numbers count what |Every light strike has Through\.|On Hard each strike is |In this act it comes with )/;
const lineIs: OwnEntries["lineIs"] = (line, id) => {
  if (enemyParts(id).some((p) => p.title === "Who it is" && p.lines.includes(line))) return "told";
  return TABLED.test(line) || line === ruleSaid(id) ? "tabled" : undefined;
};
/** What a boss turns into waits behind a press. */
const later: OwnEntries["later"] = (line, id) => laterOf(id, false) !== null && (line === laterOf(id, false) || /^(On|From) the turn |^On Hard that is at |^He rises with /.test(line));

// ---- the fights ------------------------------------------------------------------------------------------------------

const linesOf = (id: string): readonly string[] => caseParts(game, id).flatMap((p) => p.lines);
/** The deeds that most fights have are told once, under their word; a fight says the ones that few have. */
const USUAL = new Set(Object.keys(content.cases).flatMap(linesOf).filter((line, _, all) => 2 * all.filter((x) => x === line).length > Object.keys(content.cases).length));
const fightLines: OwnEntries["fightLines"] = (id) => linesOf(id).filter((x) => !USUAL.has(x));

// ---- the signs -------------------------------------------------------------------------------------------------------

const SIGNS: readonly SignEntry[] = [
  { sign: "strike", name: "Strike", line: "It takes that much of your health when you end your turn, if nobody guards you against it.", to: "t:strike-intent" },
  { sign: "through", name: "Through", line: `A guard does not stop this strike whole. It loses the guard's toughness and ${t.through[0]} more, and the rest hits you.`, to: "t:through" },
  { sign: "beckon", name: "Beckon", line: "Your smallest animal that is not tired has to stand before this strike.", to: "t:beckon" },
  { sign: "gape", name: "Gape", line: "Whoever this strike sinks leaves no food.", to: "t:gape" },
  { sign: "stung", name: "Stung", line: "It takes that much damage as its side's next turn starts, and 1 less each turn after that.", to: "t:stung" },
  { sign: "grow", name: "Grow", line: "From now on its strikes do that much more damage.", to: "t:grow" },
  { sign: "eat", name: "Eat", line: "It eats that much food, if any is left, and gets stronger by it.", to: "t:eat-intent" },
  { sign: "fall", name: "Food", line: "It stirs up that much food, and anyone can eat it.", to: "t:the-fall" },
  { sign: "tail", name: "Tail", line: "Everyone of yours who strikes this turn can't do anything in your next turn.", to: "t:tail" },
  { sign: "swallow", name: "Swallow", line: "It swallows your biggest animal before it strikes.", to: "t:swallow" },
  { sign: "wait", name: "Wait", line: "It does nothing when you end your turn.", to: "t:wait-intent" },
  { sign: "air", name: "Up for air", line: "It goes up to breathe, and you have won." },
];

/** What each sign's drawing (skin/marks.ts) looks like to somebody who does not know its name, and never what it does. A new sign that has a word needs its line here. */
const SIGN_LOOKS: Partial<Record<Mark, string>> = {
  strike: "a white fin, two claws", through: "an arrow through a shield", beckon: "a curled tentacle", gape: "jaws with sharp pointed teeth", stung: "a hooked stinger, a drop", tail: "a shark's tail fin", swallow: "a fish in a circle", eat: "open mouth, pacman, two dots", frenzies: "an angry face with teeth",
  guard: "a shield", act: "a lightning bolt", wait: "a closed, sleeping eye, eyelashes", new: "a smiley under three rays", tapped: "a ball over a bowl", rise: "a card with a fish", dazzled: "a sparkle, short sun rays", grown: "a fish inside a fish",
  grow: "a thick arrow pointing up", dies: "an arrow pointing down, waves", air: "arrow pointing up, waves, bubbles", fall: "three dots, bubbles, a line", ink: "a cloud", life: "a battery, a short bar", crowd: "three small fish", biggest: "big fish beside small fish", catch: "one fish with an eye",
  glow: "green pearl, circle with rings", drift: "purple pearl, circle with bubbles", heat: "yellow pearl, circle with volcano", generic: "a plain pearl, a circle", source: "a pot, bucket, ball above", stones: "a cut gem, a crystal",
  round: "a spiral, a swirl", practise: "a card with a plus", keepsake: "a bottle with a label", gang: "three cards side by side", hidden: "a thick question mark",
  "stop-fight": "two eyes", "stop-hard": "two eyes between curved lines", "stop-shop": "a shrimp with feelers", "stop-rest": "a tent, house or cave", "stop-whale": "a whale's tail", "stop-treasure": "a pearl in a shell", "stop-unknown": "a question mark",
};

const ACT_PLACES = ["blue", "sparks", "bottom"] as const;
const actOf = (id: string): number => Number(/_(\d)$/.exec(id)?.[1]);

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  ink: "c:black_water", "the-fall": "c:scraps", drop: "c:scraps", young: "c:ocean_sunfish", stung: "c:mauve_stinger", gulp: "c:sea_cucumber", vent: "c:spout", strike: "c:grouper", rise:
  "c:lanternfish", shoal: "c:krill", dazzled: "c:viperfish", join: "c:goatfish", eat: "c:basket_star", guard: "c:rockfish", act: "c:yeti_crab", floor: "c:bristlemouth", sink: "c:old_bones", grows:
  "c:sea_cucumber", source: "c:source_glow", quick: "r:ships_bell", held: "c:false_bottom", mana: "c:source_heat", "spent-pile": "c:old_bones", follower: "c:grouper", "power-and-toughness":
  "c:grouper", fry: "c:spawning_run", pup: "c:vent_skate", copy: "c:shape_in_the_ink", guest: "c:pilotfish", trick: "c:nip", glow: "c:source_glow", drift: "c:source_drift", heat: "c:source_heat",
  look: "c:goatfish", keepsake: "r:tide_table", kit: "c:kit_first", block: "e:kin_thread_1", threads: "e:kin_thread_1", through: "e:hunter_boss_1", stages: "e:hunter_a1_tiger", grow:
  "e:hunter_a1_tiger", "eat-intent": "e:hunter_a1_tiger", "strike-intent": "e:hunter_a1_shark", "wait-intent": "e:kin_squid_1", kin: "e:kin_squid_1", hunter: "e:hunter_a1_first_stragglers", tapped:
  "e:hunter_a1_thresher", tail: "e:hunter_a1_thresher",
};

export const entries: OwnEntries = {
  say: {
    relic: ["keepsake", "keepsakes"], upgraded: "Practised", money: "catch",
    acts: content.acts.map((a, i) => ({ name: a.name, ground: `bg.${ACT_PLACES[i]!}.fight` })),
    relicHow: { common: "From hard fights, Treasures and shops.", uncommon: "From hard fights, Treasures and shops.", rare: "The same places, less often.", boss: "Only a boss leaves them." },
    helper: { name: cardName("grouper"), pic: "c:grouper" },
    examples: ["what does Through mean", "can I ink with a source", "shark", "how do I get food", "what is ink for", "how do I heal"],
  },
  sections: {
    how: { pic: "c:goatfish" }, cards: { pic: "c:lanternfish" }, foes: { pic: "e:hunter_a1_tiger" }, relics: { name: "Keepsakes", pic: "r:tide_table" }, events: { pic: "stop/treasure-1" }, words: { pic: "glyph:ink" },
    hints: { line: "Each of these has won on Hard. Take the best card on offer, and see which one it becomes.", pic: "c:ocean_sunfish" }, plan: { pic: "map/act1" },
  },
  how: HOW,
  plain: PLAIN,
  called: CALLED,
  shows: SHOWS,
  first: ["power-and-toughness", "source", "follower", "strike", "guard", "eat", "ink", "through", "stages"],
  wordGroups: [
    { id: "side", name: "Your animals", words: ["follower", "power-and-toughness", "strike", "guard", "eat", "wait", "act", "floor", "new", "tapped", "join", "sink", "leave", "grows", "size", "creature"] },
    { id: "mana", name: "Mana and cards", words: ["source", "mana", "glow", "drift", "heat", "ink", "trick", "held", "mana-stones", "the-draw", "look", "hand-limit", "spent-pile", "practised"] },
    { id: "card", name: "On a card", words: ["the-fall", "drop", "gulp", "gulps", "vent", "shoal", "rise", "young", "guest", "quick", "through", "fry", "pup", "ghost", "copy"] },
    { id: "hunt", name: "The hunter's side", words: ["hunter", "kin", "foe", "stages", "strike-intent", "eat-intent", "wait-intent", "grow", "block", "beckon", "gape", "tail", "swallow", "threads", "shell"] },
    { id: "wears", name: "On an animal or a foe", words: ["grown", "stung", "dazzled", "round"] },
    { id: "map", name: "On the way down", words: ["fight", "hard-fight", "rest", "from-the-whale", "treasure", "unknown", "the-cleaners", "catch", "keepsake", "deeds", "kit"] },
  ],
  wordSigns: WORD_SIGNS,
  groups: GROUPS,
  groupOf,
  does,
  worth,
  pairsBy: PAIRS,
  without: Object.fromEntries([
    ...cards.filter((c) => content.enemies[c.id as never] !== undefined).map((c) => [`c:${c.id}`, "a small one of the hunter's that joined her: its page as a foe tells it"]),
    ...Object.keys(content.enemies).filter((id) => foe(id) === null).map((id) => [`e:${id}`, "no hunt of this act brings it"]),
  ]),
  once,
  // Its back half stands in the fight as a foe of its own, and the page of the whole tells of both.
  moved: { [`e:${idOf(kinKey("kin-half", 2))}` as const]: `e:${idOf(hunterOf("boss-2d"))}` },
  asks: {
    "t:power-and-toughness": ["attack and health", "two numbers", "2/3"], "t:source": ["land", "energy"], "t:mana": ["energy"], "t:follower": ["creature", "minion", "fish"], "t:tapped": ["tapped", "exhausted"], "t:new": ["summoning sickness"], "t:quick": ["haste"], "t:through": ["trample", "arrow"], "t:fry": ["token"],
    "t:stung": ["poison"], "t:dazzled": ["stun"], "t:guard": ["block", "defend"], "t:stages": ["beads", "enrage", "frenzy"], "t:sink": ["die", "dies", "death"], "t:join": ["enters", "summon"], "t:rise": ["bounce", "return to hand"], "t:spent-pile": ["discard pile", "graveyard"], "t:trick": ["spell"], "t:catch": ["money", "gold", "coins"],
    "t:hard-fight": ["elite"], "t:rest": ["campfire", "heal"], "t:the-cleaners": ["shop", "store", "buy"], "t:keepsake": ["relic"], "t:practised": ["upgrade", "upgraded"], "t:strike-intent": ["heavy", "light", "heavy strike", "light strike"], "t:unknown": ["event", "question mark"], "t:treasure": ["chest"], "t:the-fall": ["food", "heap"],
  },
  beside: Object.fromEntries(Object.keys(content.enemies).flatMap((id): [string, string][] => {
    const way = wayOf(id);
    // The way he comes is named after him: beside his name stands the rest of it.
    if (way !== null) return [[`e:${id}`, way.replace(`${foeName(id)} `, "")]];
    return foe(id) === null || !id.startsWith("kin_") ? [] : [[`e:${id}`, content.acts[actOf(id) - 1]!.name]];
  })),
  foes: FOES,
  aims: AIMS,
  aimOf: ({ sign }) => AIM_OF_SIGN[sign],
  lineIs,
  later,
  fightLines,
  questions: [
    { id: "heal-how", on: "t:rest", q: "How do I heal?", a: `A [[t:rest|Rest]] heals ${percent(eco.restHeal)} of your health. If you pass the cards after a fight you get back ${t.pass.heal}. Between two acts you get back ${percent(eco.bossHealMissing.regular)} of what you have lost.`, also: ["get health back", "where can I heal", "does a won fight heal"] },
    { id: "food-how", on: "t:the-fall", q: "How do I get food?", a: `Something has to sink, on your side or on the hunter's. Some cards leave food as well: ${card("scraps")} is one you start with.`, also: ["where does food come from", "there is no food"] },
    { id: "strike-first-turn", on: "t:new", q: "Why can't my animal strike?", a: "It came this turn, or it is tired. One that came this turn can guard you, and it can strike from your next turn on.", also: ["can't attack", "why can I only guard"] },
  ],
  signs: SIGNS,
  signLooks: SIGN_LOOKS,
};
