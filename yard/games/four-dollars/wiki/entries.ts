// What only a person can say of Harrow for its wiki (packages/wiki/src/entries-own.ts): how it is played, a word said
// without another of the game's words in it, what the cards are about, who is who, and what else is true of a case. Tips
// on play are in hints.ts, the exact rules in terms.ts, and every number here is read from the pack.

import type { CaseFacts } from "../../../packages/wiki/src/cases.ts";
import { caseFacts } from "../../../packages/wiki/src/cases.ts";
import { hardMove, moveText } from "../../../packages/wiki/src/behaviour.ts";
import { bridgeCards, bruiserCards, fixerCards, grifterCards, legworkCards, neutralCards, noir, scholarCards } from "../../../packages/content-noir/src/index.ts";
import type { CaseDef, PatternDef } from "../../../packages/core/src/index.ts";
import { cardTextAt, enemiesOfCase, faceSymbols, opsIn } from "../../../packages/core/src/index.ts";
import type { EventEntry, SignEntry, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { noirOwn } from "../../../packages/wiki/src/noir/own.ts";
import { LOOKS, SIGN_LOOKS } from "./looks.ts";
import { DEAD_FROM, HARD_BETWEEN, MISS_FROM, NO_HEAL_FROM, REST, eco, pays, tune } from "./numbers.ts";

const { content } = noir;
const { hunch } = tune, floor = tune.floor!;
const dollars = (n: number): string => `$${n}`;
const range = ([a, b]: readonly [number, number]): string => `${dollars(a)} to ${dollars(b)}`;
const cardPrices = range([eco.cardPrice.common, eco.cardPrice.rare]), relicPrices = range([eco.relicPrice.common, eco.relicPrice.rare]);

const HOW: OwnEntries["how"] = {
  line: "You are a detective, and every fight is a case. You can beat them all, or find out what you came for and leave.",
  turn: [
    { head: "Look what is coming", text: "The signs over somebody's head say what they do when you end your turn, and how hard they hit.", shows: ["e:mugger", "glyph:club", "glyph:shield"] },
    { head: "Play some cards", text: `You have ${tune.draw} cards and ${eco.energy} [[t:energy|energy]]. A card hits, blocks or helps you, and costs the energy in its corner.`, shows: ["c:jab", "c:duck", "glyph:energy"] },
    { head: "Put others on the case", text: `Every card has a symbol at its foot. Lay the card on the case instead of playing it, and its symbol goes on a step that asks for it. That costs no energy, and you may do it with ${tune.spendLimit} cards a turn.`, shows: ["glyph:boot", "glyph:lens", "glyph:lips", "glyph:key", "glyph:book"] },
    { head: "Close the case", text: "When the last step is full you have won, even if they are all still standing. Most cases also close when you have beaten everybody.", shows: ["glyph:pipOn", "glyph:folder"] },
    { head: "Block what hurts", text: "The heart by your health is what you lose if you end your turn now. [[t:block|Block]] stops it, and is gone when your next turn starts.", shows: ["glyph:heart", "glyph:shield"] },
    { head: "Mix your symbols", text: `Put ${hunch.threshold} different symbols on the case in one turn, and you get ${hunch.wilds} more that fits any step.`, shows: ["glyph:wild"] },
  ],
  hard: [
    { head: "Your whole hand goes", text: `What you neither played nor put on the case is discarded as your turn ends, and you draw ${tune.draw} new cards.`, shows: ["glyph:discard"] },
    { head: "More of them come", text: "After a few turns others walk in, and sooner if you have emptied the room. The door shows who is next.", shows: ["glyph:arrive"] },
    { head: "Mind the drinks", text: `Some cards pour you one. Start a turn with ${MISS_FROM} [[t:drunk|Drunk]] and your Attacks may miss. From ${DEAD_FROM} on, your cards may lose their symbols, too.`, shows: ["glyph:drunk", "glyph:miss"] },
    { head: "Leads go cold", text: "A lead has a last day. After it the lead is gone, or comes back harder.", shows: ["glyph:sour"] },
  ],
  run: [
    { head: "One lead a day", text: `Each act has ${eco.daysPerAct} days. You pick a lead on the map, and it takes you to a case. Its card says what the case asks for and what it pays.`, shows: ["map/harrow"] },
    { head: "Or take the day off", text: `${eco.offDutyPerAct} times in an act you can rest and get back ${REST} of your health, study and upgrade ${eco.studyUpgrades} cards, or go to the shop.`, shows: ["glyph:dayOff", "glyph:upgrade", "glyph:coin"] },
    { head: "Win, and take a card", text: `A closed case pays what its lead's card shows: money, and most often one of ${eco.offerSize} cards, if you want one. In Act 1 you get back ${eco.healAfterCase.regular} health for it (${eco.healAfterCase.hard} on Hard), and from Act ${NO_HEAL_FROM} on none.`, shows: ["glyph:coin", "glyph:deck"] },
    { head: "Three bosses", text: `One waits on day ${eco.daysPerAct} of every act. After the first two you get all your health back, or ${HARD_BETWEEN} of what you lost on Hard. Close the third one's case, and you have won.`, shows: ["e:ragman"] },
  ],
};

/** What everybody knows once a fight or two is over: each page opens on its sentence, and the box beside a card leaves it out. */
const KNOWN: Readonly<Record<string, string>> = {
  miss: "This Attack does no damage this turn. The rest of it still works, and you can still lay it on the case.",
  "dead-symbols": "This card shows no symbols this turn, so you can only play it.",
  "once-a-turn": "Once you have played it, you can't draw it again until your next turn.",
  temporary: "You have this card for this fight only. It never goes into your deck.",
  draw: "You take the next card of your pile into your hand.",
  deck: "All the cards you have.",
  "draw-pile": "The cards you have still to draw. When none are left, the ones you have used or thrown away are shuffled into a new pile.",
  discard: "A card goes out of your hand, and nothing on it happens. It comes back once you have drawn all the others.",
  "discard-pile": "The cards you have used or thrown away. They come back once you have drawn all the others.",
  upgrade: "It makes a card better. Each card can be made better once.",
  attack: "A blow, from an Attack card of yours or from one of them.",
  skill: "A card that isn't an Attack. It does what it says, once, when you play it.",
  turn: `You have ${eco.energy} energy and ${tune.draw} new cards. Do what you like with them, then press END TURN.`,
  undo: "It takes back the last thing you did, one press at a time.",
  "enemy-turn": "The cards you laid on the case count first. Then each of them does what the sign over their head says, from left to right.",
  energy: `It pays for the cards you play: each costs the number in its corner. You have ${eco.energy} each turn, and some cards and relics give you more.`,
  hand: `The cards you hold, ${eco.handCap} at the most.`,
  hp: "Your health. At 0 the run is over.",
  case: "Every fight is a case. You close it by putting symbols on what it asks for.",
  victory: "The fight is won: what the case asked for is done or, in most cases, nobody is left standing.",
  intent: "What somebody will do when you end your turn. The sign over their head says it.",
  arrives: "Somebody joins the fight, at the right end of the row.",
  bystander: "Somebody in the picture who isn't in the fight.",
  trait: "Something about one of them that never changes, such as that water can't hurt him.",
  amphibious: "The water in the room doesn't hurt him.",
  "diving-dress": "The water in the room can't reach him.",
  day: "On each day you take one case, or the day off.",
  act: `One of the ${content.acts.length} parts of a run. It has ${eco.daysPerAct} days, and a boss waits on the last.`,
  rest: `A day off that gives you back ${REST} of your full health.`,
  study: `A day off on which you make ${eco.studyUpgrades} of your cards better.`,
  fence: "A day off on which you can buy cards and relics, or have a card taken out of your deck.",
  removal: `The shop takes a card out of your deck for good. It costs $${eco.removal.base} the first time, and more each time after.`,
  relic: "A thing you keep until the run is over. What it says always works.",
  "card-reward": "When you have won a fight you may take one new card for your deck. Take none if none of them helps you.",
  boss: "The fight on the last day of an act. Win it, and the act is over.",
  "follow-up": "A lead you have only because you closed another case.",
  "late-case": "The case on the day before the second boss. You can't pass it by.",
  "split-lead": "A lead you can follow in two ways. Take one, and the other is gone.",
  "street-case": "A small fight you walk into on a day with nothing to follow up and no day off to take.",
  vanishes: "Once its last day is over the lead is gone, and nothing else happens.",
  piece: "One of the things you gather for the last fight: the book, a bell, a candle, a chant or the chalk.",
  gold: `Money for the shop, and for whoever comes to your door to sell. You start with $${eco.startGold}, and an ordinary case pays ${pays("normal")}.`,
  "rare-pity": "Each common card you are offered makes a rare one a little more likely the next time.",
  profile: "What the game remembers from one run to the next.",
};

/** A word said to somebody who knows none of the others. */
const PLAIN: OwnEntries["plain"] = {
  ...KNOWN,
  hard: "From Act 2 on they hit harder and steps ask more. Hard cases, bosses and Act 3 have more health, others come a turn sooner, leads go cold a day sooner, and you heal less. It pays the same.",
  grit: "Every hit does that much more damage, until the fight is over. They can have it, too.",
  exposed: "Every hit on whoever has it does half as much again. It wears off, a turn at a time.",
  shaken: "Whoever has it hits a third less hard. It wears off, a turn at a time.",
  bleeding: "Whoever has it loses that much health as their turn starts, and one less each time. Nothing stops it.",
  block: "It stops damage before you lose health. What is left of it is gone when your next turn starts.",
  boot: "One of the five symbols. Lay the card on the case, and it fills a circle that asks for this one. It stands for brute strength: kicking a door in.",
  lens: "One of the five symbols. Lay the card on the case, and it fills a circle that asks for this one. It stands for looking closely.",
  lips: "One of the five symbols. Lay the card on the case, and it fills a circle that asks for this one. It stands for talking somebody round.",
  key: "One of the five symbols. Lay the card on the case, and it fills a circle that asks for this one. It stands for getting into places.",
  book: "One of the five symbols. Lay the card on the case, and it fills a circle that asks for this one. It stands for knowing things.",
  wild: "A symbol that fits every step, whatever the step asks for.",
  spend: "You lay a card on the case instead of playing it. It costs no energy, it does nothing it says, and its symbol goes on the case when you end your turn.",
  "spend-limit": `How many cards you may lay on the case in one turn. It is ${tune.spendLimit}, and some cards allow you more.`,
  hunch: `Lay cards with ${hunch.threshold} different symbols on the case in one turn, and you get one more symbol that fits any step.`,
  floor: `None of your cards fits? Lay ${floor.minSpent} of them on the case anyway, and you still get one symbol that fits.`,
  step: "One thing you came here to do. Its circles say which symbols it asks for, and how many.",
  beat: "What you can work on now. The next steps open when all of these are done.",
  held: "When all that is left to do is beat somebody, your symbols are not lost. They wait for the next steps.",
  "on-fill": "The sign under a step is what it does the moment it is full: it pays you, sends somebody home, or brings somebody in.",
  "optional-step": "You can leave it. If you fill it as well, it pays you something extra.",
  rewrite: "Somebody changes what a step asks for. The symbols you have put on it stay there.",
  defeat: "This step is done when you have beaten the one it names.",
  passed: "In most cases you have also won when nobody is left standing and nobody more is coming.",
  paired: "Two cards side by side with the same symbol are a pair as you draw them. Some cards do more in a pair.",
  scry: "You look at the next cards you would draw. Then you put them in the order you like, or throw some away.",
  window: "The next cards of your pile that you have seen already. You draw them in that order.",
  fill: "It puts symbols on the case that fit any step, and you need no card for them.",
  both: "You play it, and its symbols go on the case as well.",
  spent: "What comes after this word happens when you lay the card on the case, and not when you play it.",
  pocket: "You keep this card in your hand when your turn ends.",
  exhaust: "The card is gone for the rest of this fight. You have it back in the next one.",
  habit: "You play it once, and it works until the fight is over.",
  junk: "A card you can neither play nor lay on the case. It only takes up room in your hand.",
  drunk: `How much you have had. From ${MISS_FROM} on your attacks may miss, and from ${DEAD_FROM} on your cards may lose their symbols.`,
  drink: "You are a little more drunk after this card. It counts from your next turn on.",
  wave: "People who come in later: on a set turn, when a step brings them, or as soon as the room is empty.",
  tell: "The door shows who comes in next, one turn before they do.",
  "just-in": "Somebody who has only just come in. They do nothing yet when you end this turn.",
  hesitate: "They do nothing at all when you end this turn.",
  "stop-move": "Next to what some of them are about to do stands a symbol or a price. Lay that symbol or that money on them, and they don't do it.",
  scene: "The room does something, too: it burns, or fills with water. It shows you beforehand, as everybody does.",
  rival: "Boxes that somebody else is filling while you work. When they are all full, something happens that you won't like.",
  advance: "They fill more of the red boxes beside the case.",
  flee: "Somebody walks out. That counts as if you had beaten them.",
  incoming: "The health you lose if you end your turn now. What you have blocked is taken off already.",
  "odd-rule": "A rule that holds in this one fight only. You read it as the fight begins.",
  lead: "Something to follow up today. It takes you to a case. Its card shows the symbol that case asks for most, and what it pays.",
  "off-duty": `A day without a case. You rest, study or go to the shop, and you have ${eco.offDutyPerAct} of them in each act, never two days running.`,
  "goes-cold": "Its last day is over. The lead is gone, comes back harder, or changes something later.",
  sours: "You let it wait too long. It is harder now, and gives you fewer cards to choose from.",
  consequence: "If you leave this lead alone, something happens later. The lead says what.",
  midpoint: "The big lead of the act. It comes on day 4 and stays until you follow it.",
  elite: "A harder case with a red ring round it on the map. It pays more money, and one of two relics.",
  "cold-open": "The case you wake up to on the first day of an act. You don't choose it.",
  "hot-tip": "Somebody tells you of a hard case. You can follow it tomorrow, and only then.",
  kit: "What you carry to the last boss. Each thing gives you one more way to get him.",
  favor: "You helped somebody, and they will help you once. Ask them in a fight, on your turn. It costs nothing.",
  flag: "Your notes: everything you have found out in this run.",
};

// ---- the cards ------------------------------------------------------------------------------------------------------

const says = (id: string): string => { const c = content.cards[id as never]!, tc = { game: noir, combat: null }; return `${cardTextAt(tc, c, 0)} ${(c as { readonly type: string }).type === "junk" ? "" : cardTextAt(tc, c, 1)}`; };
const pours = (id: string): boolean => /\bDrink\b|Drunk/.test(says(id));
const FILES: readonly (readonly [group: string, cards: readonly { readonly id: string }[]])[] = [["bruiser", bruiserCards], ["legwork", legworkCards], ["grifter", grifterCards], ["fixer", fixerCards], ["scholar", scholarCards], ["bridges", bridgeCards], ["drinks", neutralCards.filter((c) => pours(c.id))], ["neutral", neutralCards.filter((c) => !pours(c.id))]];
const GROUP_OF = new Map<string, string>([...content.starterDeck.map((id) => [id, "first"] as const), ...FILES.flatMap(([group, cards]) => cards.map((c) => [c.id, group] as const))]);
const GROUPS: OwnEntries["groups"] = [
  { id: "first", name: "What you set out with", chip: "First cards", line: `${new Set(content.starterDeck).size} kinds of card, ${content.starterDeck.length} in all.` },
  { id: "bruiser", name: "The Bruiser", chip: "Boot", line: "Gain Grit, and hit harder every turn. Its symbol is the boot." },
  { id: "legwork", name: "Legwork", chip: "Lens", line: "Look at the cards you are about to draw, and use what you see. Its symbol is the lens." },
  { id: "grifter", name: "The Grifter", chip: "Lips", line: "Make them bleed, hit less hard and take more, and do more to whoever has the most of it. Its symbol is the lips." },
  { id: "fixer", name: "The Fixer", chip: "Key", line: "Pairs of cards with the same symbol, energy, and cards you keep. Its symbol is the key." },
  { id: "scholar", name: "The Scholar", chip: "Book", line: "Four different symbols in one turn, and cards that count the steps you have filled. Its symbol is the book." },
  { id: "bridges", name: "Two symbols", line: "Each has two symbols at its foot and belongs to both of those trades." },
  { id: "drinks", name: "Drinks", line: "Strong and cheap. Each of them leaves you a little drunk." },
  { id: "neutral", name: "Anybody's cards", chip: "Anybody's", line: "They go into every deck." },
  { id: "made", name: "Cards that others give you", chip: "Given", line: "No case and no shop offers these. Somebody hands them to you, or puts them in your deck." },
];
/** What a card does, by its text, as one looks for it. */
const DOES: readonly (readonly [string, RegExp])[] = [
  ["damage", /\bdeals? /i], ["everybody", /all enemies|every enemy/i], ["block", /\bgain[^.]*Block|Block equal/i], ["grit", /\bgain[^.]*Grit|Double your Grit/i], ["energy", /\bgain[^.]*energy/i], ["draw", /\bdraws?\b[^.]*cards?/i],
  ["exposed", /appl(y|ies)[^.]*Exposed/i], ["shaken", /appl(y|ies)[^.]*Shaken/i], ["bleeding", /appl(y|ies)[^.]*Bleeding|Double the target's Bleeding/i], ["stops somebody", /Hesitate|make it flee/i], ["the case", /\bFill \d|spend limit is \d higher|Get a Hunch|\bBoth\b|more wild/i], ["looks ahead", /\bscry\b/i], ["heal", /\bheals?\b/i], ["drink", /\bDrink\b/],
];

/** The words that pair cards, what says so over the ones that give it and over the ones that use it. */
const PAIRS: OwnEntries["pairsBy"] = {
  paired: ["These put more pairs in your hand", "These do more in a pair"],
  hunch: ["These get you a Hunch", "These do more with a Hunch"],
  window: ["These let you see your next cards", "These use the cards you have seen"],
  scry: ["These let you see your next cards", "These answer when you look ahead"],
  bleeding: ["These make somebody bleed", "These do more to somebody who bleeds"],
  shaken: ["These leave somebody Shaken", "These do more to somebody Shaken"],
  exposed: ["These leave somebody Exposed", "These do more to somebody Exposed"],
  drink: ["These are drinks", "These do more when you drink"],
  drunk: ["These make you drunk", "These do more when you are drunk"],
  exhaust: ["These Exhaust cards", "These do more when cards are Exhausted"],
  grit: ["These give Grit", "These do more with Grit"],
  "spend-limit": ["These let you put more cards on the case", "These do more when you put cards on the case"],
  energy: ["These give energy", "These do more with energy left"],
  block: ["These give Block", "These use the Block you have"],
};

// ---- the people -----------------------------------------------------------------------------------------------------

/** What makes somebody another than the rest, where neither their mark nor their moves say it. */
const RULES: Readonly<Record<string, string>> = {
  sewer_rat: "Weak alone, but there are always more of them.",
  mugger: "Every swing gives him 2 Grit, so each one hurts more than the last.",
  goon: "He punches, or he grabs you. A grab leaves you Exposed, and a punch always comes after it.",
  butler: "He never hits you. He rings for a Goon instead.",
  runner: "He never hits you. He is on his way to warn the Ragman.",
  big_sal: "Leave him alone and he takes cover, and gains a lot of Grit at once.",
  peacoat: "Every swing that gets through your Block gives him Grit.",
  professor: "While one of his Pickpockets stands, he takes only half of every hit.",
  ragman: "He hits you once for every Debtor in the room, and he calls them in himself.",
  debtor: "He owes the Ragman. The more of them stand there, the more often the Ragman hits you.",
  major_farrell: "He hits harder for each card you still hold as your turn ends.",
  mr_plumb: "He and Mr. Osgood can't stand each other. The one you leave standing pays you.",
  mr_osgood: "He and Mr. Plumb can't stand each other. The one you leave standing pays you.",
  victor: "A bear. He paws at you, and then he hugs you, which hurts more the more Block you have.",
  arne_skog: "Block does not go away in here, neither yours nor his.",
  duchess: "A dog. She doesn't hit you, she keeps the Gate Bull off you.",
  gate_bull: "He reaches for the man you came to see. Duchess bites him each time he does.",
  big_pat: "The biggest of three brothers. Every other turn they sit down to supper, and it heals them.",
  little_pat: "One of three brothers. Hit one of them at supper, and all three get up angry.",
  francis_mulcahy: "The quickest of three brothers. He goes first and leaves you Exposed for the other two.",
  ray_dolan: "One of two brothers. If you hit only one of them in a turn, the other gains Grit.",
  roy_dolan: "One of two brothers. If you hit only one of them in a turn, the other gains Grit.",
  fingers_farrow: "He takes the card that costs most out of your hand as your turn ends.",
  kid_donnelly: "He has been paid to lose, and not before the third round.",
  great_magnus: "One hit of 18 on him rings the bell.",
  pick_hanratty: "He helps the favorite along, one length a turn.",
  sawyer: "He saws at the pole you are sitting on. It shakes a little more each time.",
  stitch: "He is in the car with you. Grab the wheel, and it hits everybody inside.",
  mrs_abernathy: "She swings her hatchet at whoever holds the glass.",
  cable_street_tough: "They stand in a line. What is left over of a hit goes on into the man behind.",
  cable_street_heavy: "They stand in a line. The first man hits harder for each man behind him.",
  pops_wetzel: "He never hits you. Every turn he burns the top card of your draw pile.",
  captain_royce: "He wants your name on a paper. Sign it, and the blow doesn't come, but the paper stays in your deck. Sign on turn 1 and what lies on his drawer is yours.",
  gravedigger: "He only digs, until you hit him.",
  torpedo: "He sprays the room with three shots, and then he has to reload.",
  picket_captain: "He calls a Miner over, and later he gives everybody Grit.",
  precinct_dick: "He books you: a Bruise lies on top of your draw pile, and you draw it instead of a card.",
  bouncer: "He hits very hard every other turn, and folds his arms in between.",
  diver: "The water can't reach him, and he stands between you and Mayor Hale.",
  dock_boss: "He stacks more crates in the way, and the step in front of you asks for more.",
  raid_sergeant: "He strikes out what Rosa has said, and you have to do that part again.",
  man_at_the_switch: "He puts the light on. That hurts, and it ruins the pictures you are developing.",
  gus: "He pours concrete. The more he has poured, the harder it is to get the men out.",
  benny_lusk: "He offers you drinks and money to go slow.",
  mayor_hale: "He lets the water in. It hits you harder every turn until the gate is closed.",
  the_numbers_man: "He pays you for hitting him, and leaves after a few turns.",
  man_with_a_bag: "One of these bags has the money in it, and you don't know which.",
  mayor_hale_special: "He makes speeches. Everybody who stands there and claps makes them worse, and heals him, until somebody reads them the book.",
  bandsman: "He claps for Mayor Hale, and every clap heals him.",
  committee_lady: "She claps for Mayor Hale, and every clap heals him.",
  well_wisher: "Another one who claps for Mayor Hale. New ones get on at every stop.",
  tax_clerk: "He takes up room in the elevator. When he gets off, somebody else gets on.",
  honest_abe_zucker: "He never hits you. He brings in dead men to vote.",
  repeater: "He votes again every turn he stands there.",
  axe_handle_clerk: "He swings every turn and never takes cover.",
  hale_1889: "The first of three mayors, all of them Hale. When he falls the next one takes his place.",
  hale_1909: "The second of three mayors. If you beat the first one with hits, he takes only half from them. If you filled a step instead, his own asks for more.",
  hale_1929: "The last of three mayors. If you beat the one before with hits, he takes only half from them. If you filled a step instead, his own asks for more.",
  soldier_dace: "Only your first hit each turn hurts him properly. Every later one does 1.",
  sweets_malloy: "He looks after Dace and heals him every turn.",
  breakwater_bootlegger: "You can hit him only while the light is on him, and then he can't swing.",
  breakwater_torpedo: "You can hit him only while the light is on him, and then he can't shoot.",
  captain_nye: "He turns the lamp. You can hit only the man it shines on, and that man can't swing.",
  cyril_voss: "He rings for more men, and he pulls plugs: symbols you used last turn don't count.",
  the_owls_doorman: "You have to knock, and only one knock is right. Every wrong one makes him hit harder.",
  alden_rooke: "He asks questions and hits for each different symbol you answer with.",
  roxy_dick: "It is dark in here. He sees you only once your draw pile is down to the number over his head.",
  roxy_torpedo: "It is dark in here. He sees you only once your draw pile is down to the number over his head.",
  family_doctor: "They all sit quietly until you hit one of them, or until turn 5.",
  voorhees_cousin_1: "They all sit quietly until you hit one of them, or until turn 5.",
  voorhees_cousin_2: "They all sit quietly until you hit one of them, or until turn 5.",
  mrs_voorhees: "They all sit quietly until you hit one of them, or until turn 5.",
  julian_voorhees: "One of them did it, and it is him. He has a gun, and fires when you name him.",
  special: "He has come to beat up the strikers. He comes for you only if you hit him.",
  judges_nephew_1: "He hits harder for each drink you have had.",
  judges_nephew_2: "He hits harder for each drink you have had, and he gets up again after a turn on the floor.",
  ferry_bootlegger: "He sits on the crate and leaves you alone until you hit him.",
  dutchs_torpedo: "Two gangs are at the grave. Hurt one of these, and his whole gang comes for you.",
  narrows_man: "Two gangs are at the grave. Hurt one of these, and his whole gang comes for you.",
  lamplighter: "He chalks your palm if the blow gets through, and you carry a useless card for it.",
  masked_guest: "He never hits you. He rings for a Lamplighter.",
  usher: "He gains Grit nearly every turn, and he gets up again when you have beaten him.",
  chorister: "The voices give everybody Grit.",
  hollow_man: "He has far more health than anybody else, and hardly moves.",
  cart_passenger: "He is lying on the dead cart, and he is not dead.",
  guest_from_below: "It steps out of the dark, and goes back when you fill a step.",
  ashworths_reflection: "It steps out of the mirror when you give Ashworth the time.",
  graves: "He rings for help, and more Faceless Guests come out of the mirrors.",
  vail: "She sings three notes at once, and every Grit the Choristers give her counts in each of them.",
  penhallow: "He writes you into his book. Let the blow through, and a useless card lies on top of your draw pile.",
  ashworth: "The house is on his side, and hits you harder every turn. He comes out from behind the mirror when your first steps are done.",
  janos_sabo: "What lands on him lands on the other one, too. They look the same.",
  lt_strand: "He has come to arrest you. Every turn you hit somebody or leave the case alone, a cuff closes.",
  guest_on_the_stairs: "They come up the stairs for you while Strand has his cuffs out.",
  amos_crale: "He hits harder for each man you have beaten in here.",
  pallbearer: "Beat him, and Amos Crale hits harder.",
  drowned_miner: "He can't be beaten for good. He wants to be paid.",
  ashworth_in_court: "The windows behind him heal him every turn, until you swear the witnesses.",
  ashworth_at_the_top: "The sleepers get up and stand in for him, one after another.",
  matron_pruce: "Play more than three cards in a turn, and you wake her patients.",
  valentine_orr: "He spins the wheel. On red you pay for the card on top of your draw pile, on black you are paid for it.",
  pickpocket: "He is quick on his feet: every other turn he ducks away behind his Block.",
  jungle_buzzard: "He goes home when you have shown him you are no cop.",
  the_new_man: "He is the one you came for. He gains Grit when you make friends with the others.",
  the_road_kid: "He is only here for the coffee. Talk to him before you hit him, and he sits the fight out.",
  the_new_mans_partner: "He is only here for the coffee. Talk to him before you hit him, and he sits the fight out.",
  the_bindle_stiff: "He is only here for the coffee. Talk to him before you hit him, and he sits the fight out.",
  bull_on_the_take: "He can be bought. Pay him, and he doesn't swing this turn.",
  wagon_cop: "He can be bought. Pay him, and he doesn't swing this turn.",
  skeets_marsh: "You need him to talk. He does that only when he is nearly beaten and none of his friends can hear it.",
  visitor: "He stands still when you play more cards in a turn than there are visitors.",
  silk_dunphy: "He never hits you. He plays cards with you, with what is left in your hand.",
  nickels: "He wants the pot back: every blow of his that hurts you knocks $10 out of it.",
  the_butcher: "He wants the pot back: every blow of his that hurts you knocks $10 out of it.",
  deaf_lou: "He is in the car with you. Grab the wheel, and it hits everybody inside.",
  stumpy_regan: "He goes on swinging, even with the glass in his hand.",
  tiny_roarke: "They stand in a line, and he is the biggest of them. Only the one in front hits you.",
  gil_haskett: "He keeps you away from the stove while Pops burns the letter.",
  nowak_cousin: "He carries your pay out of the flat, a piece a turn, until you hit him.",
  marshal_odom: "He has a paper that says he may do this. Read it to him, and the case is over.",
  royces_patrolman: "He does what Captain Royce says, until you have seen what is in the captain's drawer.",
  bookkeeper: "He sends for a Bootlegger.",
  coyle: "He burns the pages you came for, one a turn if you leave them alone.",
  special_deputy: "The Hale of 1889 swears in a new one when he can.",
  court_deputy: "He is there so that you sit down and answer.",
  captain_strake: "He rides in late, and he comes only for you.",
  cousin_otto: "He blames you for the dead man. When he has said it three times, everybody at the grave comes for you.",
  pier_diver: "He is in your way under water, where your energy doesn't come back.",
  caspar_lund_masked: "Your old client, in one of their masks. He gets up again after you have beaten him.",
  big_sal_masked: "You have met him before, without the mask. He gets up again after you have beaten him.",
  man_at_the_fire: "He looks like somebody you know. He answers for Old Tuesday, and the step asks for more.",
  the_wrong_one: "He looks like Janos Sabo, and what lands on one of them lands on both.",
  ezra_lott: "As each turn ends he ties a tag on your newest relic, and it does nothing for the rest of the fight.",
  the_bailiffs_mover: "He came along to carry you out.",
  dedrick_loom: "He hits harder for each of your Exhausted cards that comes back to your hand.",
  night_sorter: "He gets up again when you have beaten him.",
  orderly: "He holds you down for the nurse, and he gets up again when you have beaten him.",
  man_in_gray: "Every third turn he has all his health back, and so have you.",
  window_dummy: "It moves only when you don't look. It steps nearer every turn, and then it has you.",
  dummy_in_the_door: "It stands in the way, and the step in front of you asks for more.",
  man_in_the_glass: "As your first turn ends you change places with him: his health is yours, and yours is his.",
  man_on_the_lid: "He never hits you. He sits on the lid, and takes a card from you every turn.",
  hired_mourner: "He is paid to cry. Give him the symbol over his head, and he hands you your card back.",
  guy_merrill: "He never hits you. He reads your best card out on the air, and you can't play it this turn.",
  tall_man_in_gray_gloves: "He wants your client and not you, until you hit him.",
  lamplighter_after_tuesday: "He swings at the old man beside you and not at you, until you hit him.",
  the_club_barber: "He has the razor, and it cuts deeper for every friend of his who is up.",
  the_man_at_the_gate: "He takes a toll at every gate: a blow, money, or your best card.",
  somebodys_brother: "He is here because of the cases you closed with your fists. Beat him, and his kid brother walks in.",
  somebodys_cousin: "He is here because of the cases you closed with your fists.",
  somebodys_friend: "He is here because of the cases you closed with your fists.",
  the_colonel: "Three of the five at this table are dead, and the dead do the same thing every turn.",
  the_widow: "Three of the five at this table are dead, and the dead do the same thing every turn.",
  the_typist: "Three of the five at this table are dead, and the dead do the same thing every turn.",
  the_banker: "Three of the five at this table are dead, and the dead do the same thing every turn.",
  the_priest: "Three of the five at this table are dead, and the dead do the same thing every turn.",
  nell_asleep: "She sleeps until Ashworth is hurt. Then she gets up and swings for him.",
  doc_asleep: "He sleeps until Ashworth is hurt. Then he gets up and swings for him.",
  rosa_asleep: "She sleeps until Ashworth is hurt. Then she gets up and swings for him.",
  tuesday_asleep: "He sleeps until Ashworth is hurt. Then he gets up and swings for him.",
  ida_asleep: "She sleeps until Ashworth is hurt. Then she gets up and swings for him.",
  perley_hoyt: "The night watchman. He is seventy-one, and you can't hit him.",
  jimmy_zelenko: "He is on your side. When the box doesn't open, he holds one more pin for the next try.",
  striker: "He is on your side. If he falls, you are paid less.",
  mrs_van_alst: "She bids against you, and the lot asks for more. When the bidding is over she comes for you.",
  mr_thorne: "He bids against you, and the lot asks for more. When the bidding is over he comes for you.",
  bishop_carrow: "He was only having a shave. You can't hit him, and with him up you come to less harm.",
  mr_lindauer: "He was only having a shave. Now he hits you, and leaves you Shaken.",
  commissioner_haig: "He was only having a shave. Now he blows his whistle for the police.",
  the_other_sloane: "He looks like you. He plays the next cards of your own draw pile at you.",
};

/** What tells somebody from another of the same name: where one meets them. */
const BESIDE: OwnEntries["beside"] = {
  "v:a_truck_off_pier_nine_act1": "in Act 1", "v:a_truck_off_pier_nine_act3": "in Act 3",
  "e:the_new_man": "in Act 1", "e:man_at_the_fire": "in Act 3", "e:big_sal": "in his back office", "e:big_sal_masked": "in the mask",
  "e:breakwater_bootlegger": "at the breakwater", "e:ferry_bootlegger": "on the ferry", "e:breakwater_torpedo": "at the breakwater", "e:roxy_torpedo": "at the Roxy", "e:roxy_dick": "at the Roxy",
  "e:the_owls_doorman": "at the Owl", "e:ore_car_man": "with the ore car", "e:pale_crawler_act2": "in Act 2", "e:pale_crawler": "in Act 3", "e:pier_diver": "under the pier", "e:diver": "at the sluice gate",
  "e:mayor_hale": "at the sluice gate", "e:mayor_hale_special": "on the Mayor's Special", "e:lamplighter_after_tuesday": "after Old Tuesday", "e:guest_on_the_stairs": "on your stairs", "e:gallery_guest": "in the gallery",
  "e:caspar_lund": "your client", "e:caspar_lund_masked": "in the mask", "e:ashworth": "behind the mirror", "e:ashworth_in_the_chair": "in the barber's chair", "e:ashworth_in_court": "in court", "e:ashworth_at_the_top": "at the top of the incline",
  "e:tuesday_asleep": "asleep", "e:old_tuesday": "on his way home",
};
/** The boss relics that can lie on the road (content `RelicDef.found`); the chances on a page are the plan's, which leaves the road out (plan.ts). */
const SOONER: OwnEntries["relics"] = Object.fromEntries(Object.values(content.relics).filter((r) => r.found === true).map((r) => [r.id, {
  told: ["Once in a while it lies on a hard case's table, or among the relics a morning's visitor gives. The chances on this page do not count that."],
}]));
const FOES: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.entries(RULES).map(([id, rule]) => [id, { rule }]));

// ---- the cases ------------------------------------------------------------------------------------------------------

const facts: ReadonlyMap<string, CaseFacts> = new Map(caseFacts(noir).map((f) => [f.def.id, f]));
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
/** What a case notes in the casebook is said there, and a number of its rules is the manual's. */
const plainly = (s: string): string => s.replace(/,? ?and set \*\w+\*|set \*\w+\*,? ?(and )?/gi, "").replace(/ \(rules? [^)]*\)/g, "").trim();

/** What a step does as it fills, without the room's own change (`sceneLines` has it), and a move that is over said as that. */
const filled = (s: string): string => SAID.reduce((x, [from, to]) => x.replace(from, to), plainly(s).replace(/^(When it fills|Once it fills), /, "").replace(/(, | and |^)[A-Z]?[^,“]* does (nothing|“[^”]+”) instead of “[^”]+”/g, "").replace(/^ ?and /, "")).replace(/^\.$/, "");
/** What a rule orders, as one tells it: "apply 3 Exposed to Graves" is "Graves gets 3 Exposed", and a move stands in quotes. */
const SAID: readonly (readonly [RegExp, string])[] = [
  [/(^|, | and )((?:the )?[A-Z][^,“]*?)'s ([A-Z][^,“]*?) becomes Hesitate/g, "$1$2's “$3” doesn't come any more"],
  [/(^|, | and )((?:the )?[A-Z][^,“]*?)'s ([A-Z][^,“]*?) becomes ([A-Z].*?)(?=\.(?:$| Once)|, | and )/g, "$1$2's “$3” becomes “$4”"],
  [/\bmake (.+?) Hesitate(?=,| and |\.(?:$| Once))/g, "$1 hesitates"],
  [/\bapply (\d+) (\w+) to (.+?)(?=,| and |\.(?:$| Once))/g, "$3 gets $1 $2"],
  [/(^|, )([^,]+) hesitates(?:,| and) \2 gets/g, "$1$2 hesitates and gets"],
  [/\bif there is still [^,]+, (.+?); otherwise, \./, "$1."],
  [/\bif ([^,]+) is standing, (.+?)(?:; otherwise, )?\.$/, "$2, if $1 is still standing."],
  [/\bgain one of the cards offered comes upgraded/, "one of the cards you are offered is upgraded"],
  [/\bgain\b/g, "you get"],
  [/ and you get A(?= )/g, " and a"],
  [/^(?=make |take )/, "you "],
  [/\. Once it fills, /, ". Then "],
];
/** "1 Goon arrives, up to 2 Goons", as one says it. */
const comes = (s: string): string => s.replace(/(\d+) ([^,.]+?) arrive(s?), up to (\d+) [^,.(]+?(?= \(| or | and |\.|$)/g, (_, n: string, who: string, one: string, most: string) => `${n} ${who} ${one === "" ? "come" : "comes"} in, up to ${most} at once`);
const SYMBOL = "(?:boot|lens|lips|key|book|any symbol)";
const ON_HARD = new RegExp(`(\\d+) \\((\\d+) on Hard\\) of (${SYMBOL}(?:(?:, | or )${SYMBOL})*)`);
/** "3 (4 on Hard) of boot", as one says it. */
const asked = (s: string): string => s.replace(ON_HARD, "$1 of $3, $2 on Hard").replace(/^Defeat/, "defeat").replace(/, or Defeat/, ", or defeat").replace(DEALT, " of one symbol");
/** Steps whose filling the room's own line tells (`ROOMS`). */
const TOLD_THERE = ["Lot thirty-one", "Close the gate", "Stop the truck"];
const DEALT = / of the symbol it is dealt as the fight opens/;

/** What follows as the open steps fill: the next ones open, which for most of them is all they do. */
function opensNext(b: CaseDef["beats"][number], next: CaseDef["beats"][number] | undefined): string {
  if (next === undefined) return "";
  const then = next.steps.length === 1 ? "the next step opens" : "the next steps open";
  return b.steps.length === 1 ? ` Then ${then}.` : b.any === true ? ` With one of them full, ${then}.` : ` When ${b.steps.length === 2 ? "both" : "all"} are full, ${then}.`;
}

/** The steps of a case, a line for those that are open together, and what one of them does as it fills. */
function stepLines({ def, steps }: CaseFacts): readonly string[] {
  const at = new Map(steps.map((s) => [s.key as string, s]));
  const asking = (b: CaseDef["beats"][number]): string[] => b.steps.map((x) => at.get(x.key)!).map((s) => (s.text === s.name ? `“${s.name}”` : `“${s.name}” (${asked(s.text)})`));
  const lines = def.beats.flatMap((b, i) => {
    const its = b.steps.map((s) => at.get(s.key)!), asks = asking(b);
    const head = def.beats.length === 1 ? "What there is to do" : i === 0 ? "First" : i === def.beats.length - 1 ? "Last" : "Then";
    const does = its.flatMap((s) => {
      const said = (fills: string | null): string => (fills === null || TOLD_THERE.includes(s.name) || /the next wave comes in\.$|nothing else happens\.$/.test(fills) ? "" : filled(fills));
      const does = said(s.onFill), onHard = s.hardOnFill === undefined ? does : said(s.hardOnFill);
      const when = /^Defeat /.test(s.name) ? `you beat ${s.name.slice("Defeat ".length)}` : `“${s.name}” is full`;
      // Who gets up until all is done does so before it fills, and not as it does.
      const tells = (on: string, x: string): string => (/^[^,]* gets up again /.test(x) ? cap(x) : `${on}hen ${when}, ${x}`);
      return [...(does === "" ? [] : [tells("W", does)]), ...(onHard === "" || onHard === does ? [] : [tells("On Hard, w", onHard)])];
    });
    return [`${head}: ${b.any === true ? `any one of ${listed(asks)}` : listed(asks)}.${opensNext(b, def.beats[i + 1])}`, ...does];
  });
  const more = (def.hardBeats ?? []).flatMap(asking), waits = [...def.beats, ...(def.hardBeats ?? [])].some((b) => b.nextTurn !== undefined);
  return [...lines, ...(more.length === 0 ? [] : [`On Hard there is more to do after that: ${listed(more)}.`]), ...(waits ? ["On Hard a step opens only the turn after the one before it is full."] : []), ...(steps.some((s) => DEALT.test(s.text)) ? ["Which symbol each of them asks for is dealt as the fight begins."] : [])];
}

/** What a move of the room does, and Hard's own number after it where it has one: "9 damage to you, 18 on Hard". */
function roomDoes(moves: PatternDef["actions"], { intent, name }: { readonly intent: string; readonly name: string }): string {
  const bare = (x: string): string => x.replace(`${name}: `, "");
  const move = moves.find((a) => moveText(noir, [a], "scene") === intent), hard = move === undefined ? null : hardMove(noir, move, "scene");
  if (hard === null) return bare(intent);
  const was = bare(intent).split(" "), other = bare(hard.intent).split(" ").filter((w, i) => w !== was[i]);
  return `${bare(intent)}, ${other.length === 1 ? other[0]! : bare(hard.intent)} on Hard`;
}

/** What the room itself does: each sentence with what it does, and no word of the turns it does nothing. The sentence of Hard's numbers is left out: `roomDoes` has said them. */
function sceneLines({ scene, def }: CaseFacts): readonly string[] {
  if (scene.behaviour === null || def.scene.pattern === null) return [];
  const { actions } = def.scene.pattern;
  const all = scene.behaviour.sentences.map((s) => s.map((p) => (typeof p === "string" ? p.replace(/: $/, ", ") : roomDoes(actions, p))).join("")).filter((s) => !/^On other turns|^On Hard, |it does nothing\.$/.test(s));
  return all.map((s) => {
    const swap = /^Once the step (“[^”]+”) has filled, (.*) in place of /.exec(s);
    if (swap !== null) return swap[2] === "it does nothing" ? `When ${swap[1]!} is full, that stops.` : `When ${swap[1]!} is full, ${swap[2]!.replace(/^(\d+) damage to you/, `the ${scene.name.replace(/^The /, "")} hits you for $1`).replace(/(, \d+ on Hard)?$/, " instead$1")}.`;
    return `${scene.name}: ${s.replace(/^Turn /, "on turn ").replace(/^[A-Z]/, (c) => c.toLowerCase())}`;
  });
}
/** The rooms whose own rule says it better than their moves do. */
const ROOMS: Readonly<Record<string, readonly string[]>> = {
  sluice_gate_nine: ["Black Water: the water rises every turn and hits you and everybody but the Mayor and his Divers, harder for each box of the red track that is full. When “Close the gate” is full, it drains."],
  both_sides_of_the_street: ["The Truck: it comes on every turn, and hits you and the Strikers for 5 more each time. When “Stop the truck” is full, that stops."],
  too_heavy: ["The River: it comes over the side every turn, and hits you for as much as the boat weighs."],
  ten_cards: ["The Box: it hits you every turn, for 3 on the first and 5 more each time."],
  lot_thirty_one: ["When “Lot thirty-one” is full, nobody bids any more. The two of them come for you, and an Usher comes in every turn, up to 2 at once."],
  the_old_mans_last_box: ["The Merchants' Vault: from turn 3 on somebody sees the light, and 2 Precinct Dicks come in every turn."],
};

/** Why a foe's health is told from the least to the most: a fight gets ready while its lead lies on the desk. */
function growsLine({ def }: CaseFacts): readonly string[] {
  if (def.grows === undefined || def.grows.healthBps[0] === def.grows.healthBps[1]) return [];
  const [first, last] = def.grows.days;
  const grow = def.tier === "normal" || def.grows.everybody === true ? [] : [...enemiesOfCase(noir.content, def)].map((e) => noir.content.enemies[e]!).filter((d) => d.role === "elite" || d.role === "boss").map((d) => d.name);
  const who = grow.length === 0 ? "Everybody here has" : `${listed([...new Set(grow)])} ${grow.length === 1 ? "has" : "have"}`;
  return [last - first === 1 ? `${who} more health from day ${last} on.` : `${who} more health each day you wait, until day ${last}.`];
}

/** The odd rule of a case, a sentence each. */
const oddRule = (id: string): readonly string[] => (noirOwn.caseParts?.(id, noir) ?? []).filter((p) => p.title === "The odd rule").flatMap((p) => p.lines);
const isHouse = (id: string): boolean => id.startsWith("the_ashworth_house");
/** What the room does. */
const roomLines = (f: CaseFacts): readonly string[] => (isHouse(f.def.id) ? ["Every other turn a Faceless Guest steps out of the mirror."] : (ROOMS[f.def.id] ?? sceneLines(f)));
/** What fills the red track, and what comes of it. */
const redTrack = (f: CaseFacts): readonly string[] => (f.rival === null || isHouse(f.def.id) || plainly(f.rival.result) === "" ? [] : [`${cap(f.rival.advancedBy)} fills the red track, ${f.rival.meter} boxes. When it is full, ${plainly(f.rival.result).replace(/^The /, "the ").replace(/"([^"]+)"/g, "“$1”")}.`]);

const fightLines: OwnEntries["fightLines"] = (id) => {
  const f = facts.get(id)!;
  return [
    ...oddRule(id),
    ...stepLines(f),
    ...roomLines(f),
    ...(f.optional === null ? [] : [`You can leave this one: “${f.optional.name}” (${asked(f.optional.text)}). ${cap(filled(f.optional.reward.replace(/([^.!?])$/, "$1.")))}`]),
    ...redTrack(f),
    ...growsLine(f),
  ].map(comes);
};

// ---- a case, step by step -------------------------------------------------------------------------------------------

/** The cases nobody comes to: no foe's page could tell of them, so their events are all there is of them (`toldIn`). */
const nobody = (f: CaseFacts): boolean => enemiesOfCase(content, f.def).size === 0;
/** A room whose steps are open for a turn each, filled or not (mechanics rooms/act2/lines.ts), and what is remembered of one left alone. */
type Lines = { readonly rule?: { readonly id?: string; readonly warns?: Readonly<Record<string, string>> } };

/** What a step does as it fills, with what it does on Hard: said once where the two are the same but for their numbers. Regression (a newcomer, 2026-12-28): the Ball's page had one sentence twice. */
function onBoth(does: string, hard: string): string {
  if (hard === "") return does;
  const a = does.split(/(\d+)/), b = cap(hard).split(/(\d+)/);
  if (a.length !== b.length || a.some((x, i) => i % 2 === 0 && x !== b[i])) return `${does} On Hard, ${hard}`.trim();
  // "(2 of book)" is "(2 of book, 3 on Hard)"; a number anywhere else has the other behind it.
  return a.map((x, i) => (i % 2 === 0 || x === b[i] ? x : `${x}\u0000${b[i]}\u0000`)).join("").replace(/\((\d+)\0(\d+)\0([^()]*)\)/g, "($1$3, $2 on Hard)").replace(/\0(\d+)\0/g, " ($1 on Hard)");
}

/** The name a step has once this one is full, which may turn it into another (the Ball's side door). */
const nameAfter = (by: CaseDef["beats"][number]["steps"][number] | undefined, s: { readonly key: string; readonly name: string }): string =>
  opsIn(by?.onFill ?? []).flatMap((op) => (op.op === "rewriteStep" && op.step.step === "key" && op.step.key === s.key && "name" in op.to ? [op.to.name] : []))[0] ?? s.name;

/** What comes once a step is full: the next ones by their names, or the end of the case. `ends`: the step beside it that closes the case by itself. */
function thenComes(b: CaseDef["beats"][number], next: CaseDef["beats"][number] | undefined, ends: { readonly key: string; readonly name: string } | undefined, key: string): string {
  if (ends !== undefined) return ends.key === key ? "" : `“${ends.name}” closes the case.`;
  const beside = b.any === true ? [] : b.steps.filter((s) => s.key !== key).map((s) => `“${s.name}”`);
  const full = beside.length === 0 ? "" : `Once ${listed(beside)} ${beside.length === 1 ? "is" : "are"} full too, `;
  return cap(`${full}${next === undefined ? "the case closes" : `${listed(next.steps.map((s) => `“${nameAfter(b.steps.find((x) => x.key === key), s)}”`))} ${next.steps.length === 1 ? "opens" : "open"}`}.`);
}

/** Everybody who is there from the first turn. */
function whoStands({ def }: CaseFacts): readonly string[] {
  const n = new Map<string, number>();
  for (const e of def.enemies) if (e.ifFlag === undefined) n.set(content.enemies[e.enemy]!.name, (n.get(content.enemies[e.enemy]!.name) ?? 0) + 1);
  return n.size === 0 ? [] : [`There from the start: ${listed([...n].map(([name, many]) => (many === 1 ? name : `${name} (${many})`)))}.`];
}

/** What a case pays that pays by how it ends, each way by the name it has on the lead. */
const howItPays = ({ def, pays: ways }: CaseFacts): readonly string[] =>
  (def.pays?.length ?? 0) < 2 ? [] : [`What it pays depends on how it ends. ${ways.replace(/ \(rules? .*\)$/, "").split("; ").slice(0, def.pays!.length).join("; ")}.`];

/** A case as an event with a way for each step: what it asks for, what it does as it fills, and what comes then. A press on a step of the fight leads to its own here. */
function caseEntry(f: CaseFacts): EventEntry {
  const { def, steps, optional } = f, at = new Map(steps.map((s) => [s.key as string, s]));
  const { rule } = (def.mech?.["case"] ?? {}) as Lines, turnly = rule?.id === "lines", empty = nobody(f);
  const odd = oddRule(def.id), more = def.hardBeats ?? [];
  const text = [
    ...(empty && odd.length > 0 ? odd : [...odd, ...roomLines(f)]).map((x) => comes(x).replace(/^(The [^:]+): every turn, (\d+) damage to you(, \d+ on Hard)?\./, "$1 hits you for $2 every turn$3.")),
    ...whoStands(f), ...(empty ? [] : redTrack(f)), ...howItPays(f),
  ].join(" ");
  const wayOf = (b: CaseDef["beats"][number], key: string, when: string | null, then: string): Way => {
    const s = at.get(key)!, does = s.onFill === null ? "" : cap(filled(s.onFill)), hard = s.hardOnFill === undefined || s.hardOnFill === s.onFill ? "" : filled(s.hardOnFill);
    const left = rule?.warns?.[key] === undefined ? "" : `Nothing. ${rule.warns[key]!}.`;
    return { id: key, ...(when === null ? {} : { when }), name: s.name, ...(s.text === s.name ? {} : { asks: asked(s.text) }), gives: comes([onBoth(does, hard), left, then].filter((x) => x !== "").join(" ")) || "Nothing, but it doesn't ring any more." };
  };
  /** Whoever goes down and has the case close with him needs nobody's help for it. */
  const endsIt = (b: CaseDef["beats"][number]) => b.steps.map(({ key }) => at.get(key)!).find((s) => /\bthe case closes\b/i.test(s.onFill ?? ""));
  const ways = def.beats.flatMap((b, i) => {
    const next = def.beats[i + 1], hard = next === undefined && more[0] !== undefined ? ` On Hard, ${listed(more[0].steps.map((s) => `“${s.name}”`))} ${more[0].steps.length === 1 ? "opens" : "open"} first.` : "";
    return b.steps.map(({ key }) => wayOf(b, key, turnly ? `Turn ${i + 1}` : null, turnly ? "" : `${thenComes(b, next, endsIt(b), key)}${hard}`));
  });
  const onHard = more.flatMap((b, i) => b.steps.map(({ key }) => wayOf(b, key, "On Hard", thenComes(b, more[i + 1], endsIt(b), key))));
  const leave = optional === null ? [] : [{ id: def.optional!.key, when: "You can leave this one", name: optional.name, asks: asked(optional.text), gives: cap(filled(optional.reward.replace(/^Gain /, "you get ").replace(/([^.!?])$/, "$1."))) }];
  return { id: def.id, name: def.name, kind: empty ? "room" : "case", act: def.act, ...(def.act > 1 ? { waits: { act: def.act } } : {}), ...(empty ? { pic: `bg/case/${def.id}` } : {}), ...(text === "" ? {} : { text }), ways: [...ways, ...onHard, ...leave] };
}
export const rooms: readonly EventEntry[] = [...facts.values()].filter(nobody).map(caseEntry);
/** The cases with people in them: their turns are on the people's pages, and here is what there is to do. */
export const fought: readonly EventEntry[] = [...facts.values()].filter((f) => !nobody(f)).map(caseEntry);

// ---- the days -------------------------------------------------------------------------------------------------------

const stop = (id: string, word: string, name: string, line: string, pic: string): StopEntry => ({ id, word, name, line, pic });
const stops: readonly StopEntry[] = [
  stop("case", "case", "A case", `It pays ${pays("normal")} and one of ${eco.offerSize} cards.`, "glyph:folder"),
  stop("hard", "elite", "A hard case", `It has a red ring on the map. It pays ${pays("elite")}, a better choice of cards, and one of ${eco.eliteRelicOffer} relics.`, "glyph:relic"),
  stop("rest", "rest", "Rest", `A day off. You get back ${REST} of your full health.`, "glyph:heal"),
  stop("study", "study", "Study", `A day off. You upgrade ${eco.studyUpgrades} of your cards.`, "glyph:upgrade"),
  stop("shop", "fence", "The shop", `A day off. ${eco.fence.cards} cards for ${cardPrices}, ${eco.fence.relics} relics for ${relicPrices}, a boss relic for ${dollars(eco.fence.counter!)}, and one card taken out of your deck, for ${dollars(eco.removal.base)} the first time.`, "glyph:coin"),
  stop("boss", "boss", "The boss", `Day ${eco.daysPerAct}, and the end of the act. It pays ${pays("boss")}, a rare card and one of 3 boss relics.`, "glyph:hat"),
];

// ---- the signs ------------------------------------------------------------------------------------------------------

/** Every sign that is a blow says the same: the drawing only shows with what. */
const BLOWS = ["fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "reach", "hatchet"] as const;
const BLOW_NAMES: Readonly<Record<(typeof BLOWS)[number], string>> = { fist: "Punch", knife: "Blade", club: "Club", hook: "Hook", bite: "Bite", bottle: "Bottle", gun: "Shot", flame: "Fire", reach: "Reach", hatchet: "Hatchet" };
/** Signs that stand elsewhere than over a foe, under a head of their own. */
const under = (head: string, all: readonly SignEntry[]): SignEntry[] => all.map((s) => ({ ...s, under: head }));
const signs: readonly SignEntry[] = [
  ...BLOWS.map((sign): SignEntry => ({ sign, name: BLOW_NAMES[sign], line: "It hits you for that much. With a small number behind it, that many times.", to: "t:attack" })),
  { sign: "shield", name: "Block", line: "It gains that much Block. Your hits have to go through it first." },
  { sign: "grit", name: "Grit", line: "Every hit does that much more, for the rest of the fight." },
  { sign: "exposed", name: "Exposed", line: "On you: every hit on you does half as much again. It wears off, a turn at a time." },
  { sign: "shaken", name: "Shaken", line: "On you: your hits do a third less. It wears off, a turn at a time." },
  { sign: "bleeding", name: "Bleeding", line: "On you: you lose that much health as your turn starts, and one less each time." },
  { sign: "junk", name: "Junk", line: "It puts a card you can't use among yours." },
  { sign: "pour", name: "Pours you one", line: "You are that much more drunk." },
  { sign: "hesitate", name: "Hesitates", line: "Nothing happens this turn.", to: "t:hesitate" },
  { sign: "clock", name: "Coming", line: "It does nothing this turn. Its move comes later." },
  { sign: "justIn", name: "Just in", line: "Somebody who has only just come in does nothing yet.", to: "t:just-in" },
  { sign: "goesFirst", name: "Moves early", line: "He makes his move before your cards land.", to: "t:spend-limit" },
  { sign: "arrive", name: "Comes in", line: "Somebody else walks in.", to: "t:arrives" },
  { sign: "rises", name: "Gets up", line: "Whoever lies there gets up. Below a foe you have to beat more than once it says how often, and with how much health.", to: "t:arrives" },
  { sign: "flee", name: "Leaves", line: "Somebody walks out. That counts as beaten.", to: "t:flee" },
  { sign: "heal", name: "Heal", line: "It gets back that much health, or gives it to another." },
  { sign: "advance", name: "Advance", line: "It fills more of the red track beside the case.", to: "t:rival" },
  { sign: "rewrite", name: "Rewrite", line: "It changes what a step asks for.", to: "t:rewrite" },
  { sign: "emptied", name: "Empties circles", line: "It empties that many circles you have filled on a step. The step still asks for as many.", to: "t:step" },
  { sign: "gift", name: "A card for your hand", line: "It puts a card into your hand." },
  { sign: "again", name: "They come back", line: "Each time you clear the room, they come in again.", to: "t:wave" },
  { sign: "water", name: "Cold water", line: "The room itself hits you for that much. Block stops it." },
  { sign: "earth", name: "Falling rock", line: "The room itself hits you for that much. Block stops it." },
  { sign: "tag", name: "A tag", line: "The bailiff's. A relic with a tag on it is off for this fight.", to: "t:relic" },
  { sign: "bribe", name: "Pay him off", line: "Spend any card on him, and he does nothing this turn.", to: "t:stop-move" },
  { sign: "hidden", name: "Hidden", line: "Your Smoked Glasses hide what he will do.", to: "r:smoked_glasses" },
  ...under("On a card", [
    { sign: "sweep", name: "Hits everybody", line: "This Attack would miss, so it hits every enemy instead.", to: "t:miss" },
    { sign: "refused", name: "No more drinks", line: `At ${tune.drunkCap} Drunk you can't play a Drink card.`, to: "t:drink" },
  ]),
  ...under("On the case", [
    { sign: "tick", name: "Done", line: "This step is filled.", to: "t:step" },
    { sign: "pipOn", name: "Filled", line: "A symbol the step has already.", to: "t:step" },
    { sign: "pipGhost", name: "About to fill", line: "The cards you spend put a symbol here when you end your turn.", to: "t:step" },
    { sign: "plus", name: "Together", line: "These steps are open at once. Do them in any order.", to: "t:beat" },
    { sign: "or", name: "Either way", line: "You can fill this step one way or the other.", to: "t:step" },
    { sign: "moon", name: "Counts twice tomorrow", line: "Spend no card this turn, and what you put on the case next turn counts twice.", to: "t:spend" },
    { sign: "next", name: "Next turn", line: "It happens as your next turn starts." },
    { sign: "swap", name: "Changes a move", line: "One of their moves turns into another when this fills.", to: "t:on-fill" },
    { sign: "stove", name: "Into the stove", line: "The card on top of your draw pile is burned." },
    { sign: "wheel", name: "The wheel", line: "Everybody in the car is hurt, you too." },
  ]),
  ...under("Between cases", [
    { sign: "hat", name: "People", line: "How many of them there are." },
    { sign: "owed", name: "Owes you one", line: "Somebody does you a favor in a fight, once, whenever you ask on your turn.", to: "t:favor" },
    { sign: "clue", name: "Clue", line: "What you find out stands in your casebook.", to: "t:flag" },
    { sign: "maxHp", name: "Max health", line: "You can have that much more health from now on.", to: "t:hp" },
    { sign: "pickOne", name: "A card for your deck", line: "Pick a card for your deck.", to: "t:card-reward" },
    { sign: "pickTwo", name: "Two cards", line: "Pick 2 of the cards offered.", to: "t:card-reward" },
    { sign: "copy", name: "A second copy", line: "One more of a card you have, just like it.", to: "t:deck" },
    { sign: "closed", name: "Closed today", line: "You can't go there today.", to: "t:off-duty" },
    { sign: "dayOff", name: "Days off left", line: "Resting, studying and shopping take a whole day each. You can't take a day off two days running.", to: "t:off-duty" },
    { sign: "log", name: "Pages to come", line: "How many more pages you choose a card from." },
  ]),
  ...under("In the corner of the page", [
    { sign: "tab-deck", name: "Your deck", line: "Every card you own.", to: "t:deck" },
    { sign: "tab-map", name: "The map", line: "The city, and the leads that are open. You can look at it at any time.", to: "t:lead" },
    { sign: "tab-rules", name: "The wiki", line: "What you are reading." },
    { sign: "tab-sound", name: "The sound", line: "Off, and on again." },
    { sign: "tab-settings", name: "The menu", line: "How loud it is, speed, how large the words are, and the way out." },
  ]),
];

/** The cards a run can offer: a special one is only ever given. */
const TO_FIND = Object.values(content.cards).filter((c) => (c.rarity as string) !== "special" && content.notOffered?.includes(c.id) !== true).length;

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  wild: "c:see_through_him", drunk: "c:rotgut", miss: "c:ricochet", spend: "c:jab", rival: "c:beat_him_to_it", bleeding: "c:cheap_shot", block: "c:duck", both: "c:inside_job", paired:
  "c:pick_the_lock", step: "c:by_the_book", flee: "c:talk_him_down", "off-duty": "r:late_hours", grit: "c:knuckle_up", exposed: "c:rough_up", drink: "c:shot_of_rye", exhaust: "c:burn_the_letter",
  pocket: "c:ace_in_the_hole", draw: "c:snoop", energy: "c:coffee_royale", hesitate: "c:everybody_freeze", "dead-symbols": "r:hair_of_the_dog", shaken: "c:sweet_talk", scry: "c:canvass", hunch:
  "c:deduce", "spend-limit": "c:fast_talk", "once-a-turn": "c:peephole", window: "c:follow_the_trail", fill: "c:method", spent: "c:shoe_leather", lens: "r:monocle", boot: "r:steel_toes", key:
  "r:dots_way_with_a_lock", book: "r:little_black_book", lips: "r:party_line", wave: "e:nightbird", junk: "e:ragpicker", advance: "e:runner", upgrade: "s:study", case: "s:case", elite: "s:hard",
  fence: "s:shop", rest: "s:rest", study: "s:study", boss: "s:boss",
};

/** Whoever types the name of a case finds the people in it: their pages have its turns and its steps. */
const IN_CASES: Readonly<Record<string, readonly string[]>> = Object.values(content.cases).reduce<Record<string, string[]>>((all, c) => {
  for (const e of enemiesOfCase(content, c)) (all[`e:${e}`] ??= []).push(c.name);
  return all;
}, {});

export const entries: OwnEntries = {
  signLooks: SIGN_LOOKS,
  looks: LOOKS,
  // The corner's five are drawn by the client's frame (shared/wiki/Frame.tsx), not by its table of signs.
  drawn: ["glyph:tab-deck", "glyph:tab-map", "glyph:tab-rules", "glyph:tab-sound", "glyph:tab-settings"],
  say: {
    relic: ["relic", "relics"], upgraded: "Upgraded", money: "dollars",
    acts: content.acts.map((a) => ({ name: a.name, ground: `bg/act/${a.act}` })),
    rarities: { fence: "shop" },
    relicHow: { common: "In hard cases, and in the shop.", uncommon: "In hard cases, and in the shop.", rare: "The same places, less often.", boss: "Bosses leave them, and the shop keeps one under the counter. A few can come sooner, and their pages say so. Most take something, too.", fence: "Only in the shop." },
    helper: { name: "Augie", pic: "bust/augie" },
    examples: ["what is a wild", "how do I sober up", "why did my attack miss", "how do I beat the Ragman", "18 damage", "hatchet", "how do I get HP back"],
  },
  sections: {
    how: { pic: "bust/augie" }, cards: { line: `${TO_FIND} of them to find.`, pic: "c:case_file" }, foes: { pic: "e:ragman" }, relics: { pic: "r:brass_knuckles" }, events: { pic: "panel/doorstep_home" }, words: { pic: "glyph:lens" },
    hints: { line: "None of them wins alone. Take the best card on offer, and mix.", pic: "bust/tuesday" }, plan: { pic: "map/harrow" },
  },
  how: HOW,
  plain: PLAIN,
  known: Object.keys(KNOWN),
  shows: SHOWS,
  wordSigns: { hunch: "wild" },
  first: ["spend", "step", "wild", "block", "hunch", "energy", "grit", "exposed", "drunk"],
  wordGroups: [
    { id: "symbols", name: "The five symbols", words: ["boot", "lens", "lips", "key", "book", "wild"] },
    { id: "case", name: "Working on the case", words: ["case", "step", "spend", "spend-limit", "hunch", "floor", "fill", "beat", "held", "on-fill", "optional-step", "defeat", "passed", "victory", "rewrite", "rival", "advance", "odd-rule"] },
    { id: "wears", name: "On you or on them", words: ["grit", "exposed", "shaken", "bleeding", "block", "hp", "incoming", "trait", "amphibious", "diving-dress"] },
    { id: "cards", name: "On a card", words: ["attack", "skill", "habit", "junk", "paired", "spent", "both", "pocket", "exhaust", "once-a-turn", "scry", "window", "drink", "drunk", "miss", "dead-symbols", "temporary", "upgrade"] },
    { id: "turn", name: "In a turn", words: ["turn", "undo", "energy", "draw", "hand", "discard", "deck", "draw-pile", "discard-pile", "enemy-turn"] },
    { id: "them", name: "What they do", words: ["intent", "stop-move", "hesitate", "wave", "tell", "arrives", "just-in", "flee", "scene", "bystander"] },
    { id: "days", name: "Between cases", words: ["lead", "day", "act", "off-duty", "rest", "study", "fence", "removal", "gold", "relic", "card-reward", "rare-pity", "elite", "boss", "cold-open", "follow-up", "hot-tip", "midpoint", "late-case", "split-lead", "street-case", "goes-cold", "vanishes", "sours", "consequence", "flag", "kit", "piece", "favor", "hard", "profile"] },
  ],
  groups: GROUPS,
  groupOf: (id) => GROUP_OF.get(id) ?? "made",
  signsOn: (id) => faceSymbols(content.cards[id as keyof typeof content.cards]!, 0),
  does: (id) => DOES.filter(([, re]) => re.test(says(id))).map(([what]) => what),
  asks: {
    ...IN_CASES,
    // By the whole name their case has them under.
    "e:fingers_farrow": ["Fingers Farrow"], "e:francis_mulcahy": ["Francis Mulcahy"], "e:ray_dolan": ["Ray Dolan"], "e:roy_dolan": ["Roy Dolan"],
    "t:act": ["how many days"],
    "t:block": ["armour", "armor", "shield", "defence"], "t:grit": ["strength", "more damage"], "t:exposed": ["vulnerable"], "t:shaken": ["weak"], "t:bleeding": ["poison", "bleed"], "t:exhaust": ["exile", "remove from the fight"], "t:pocket": ["retain", "keep a card"], "t:energy": ["mana"], "t:habit": ["power"],
    "t:rest": ["campfire", "heal"], "t:elite": ["hard fight"], "t:fence": ["buy", "pawnshop", "merchant"], "t:gold": ["dollars", "coins", "how much money do I get", "how do I get money"], "t:spend": ["discard for a symbol", "symbol", "put on the case"], "t:step": ["objective", "goal", "circles"], "t:wild": ["diamond", "joker"], "t:scry": ["look at the deck"], "t:rival": ["red boxes", "timer"],
    "s:rest": ["how do I rest"], "s:hard": ["what is a hard case", "hard cases"], "s:boss": ["what is the boss", "what do I get for beating the boss", "what does a boss pay"], "s:shop": ["what is the shop", "where is the shop"],
    "t:boot": ["shoe", "foot", "footprint"], "t:lens": ["magnifying glass", "magnifier", "glass", "loupe", "eye"], "t:lips": ["mouth", "lipstick", "kiss"], "t:key": ["keys", "door key"], "t:book": ["books", "notebook", "open book"],
    "t:on-fill": ["money under a step", "what is the money under a step", "the sign under a step", "what are the signs under a step"],
    "t:favor": ["favor"], "t:incoming": ["broken heart"], "t:undo": ["take back", "how do I undo"],
  },
  beside: BESIDE,
  pairsBy: PAIRS,
  foes: FOES,
  relics: SOONER,
  fightLines,
  toldIn: Object.fromEntries(rooms.map((v) => [v.id, v.id])),
  stops,
  signs,
};
