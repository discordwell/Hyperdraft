// What only a person can say of Mothlight for its wiki (packages/wiki/src/entries-own.ts): how it is played, each word said
// without another of the game's words in it, what the cards are about, what a foe looks like and what makes it another
// than the rest. Tips on play are in hints.ts, the exact rules in terms.ts, and every number here is read from the game.
//
// What the dark water holds stands in events.ts.

import type { CardDef, CaseDef } from "../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { SignEntry, StopEntry } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { ashCards } from "../content/cards/ash.ts";
import { brineCards } from "../content/cards/brine.ts";
import { firstCards } from "../content/cards/first.ts";
import { glowCards } from "../content/cards/glow.ts";
import { guardCards } from "../content/cards/guard.ts";
import { tideCards } from "../content/cards/tide.ts";
import { wingCards } from "../content/cards/wing.ts";
import { GONE, cardKey } from "../content/cards.ts";
import { MONEY, buttons } from "../content/economy.ts";
import { game } from "../content/index.ts";
import { lanterns } from "../content/relics.ts";
import { BED, SALE, road, wreck } from "../content/road.ts";
import type { Trait } from "../mechanics/foes.ts";
import { caseParts } from "./foes.ts";
import { once } from "./once.ts";
import { EVENT_QUESTIONS } from "./questions.ts";
import { WICK_TUNING, flameOf } from "../mechanics/wick.ts";

const { content } = game, { economy: eco, tuning } = content;
const { spark, more, warm, beacon } = WICK_TUNING;
const percent = (bps: number): string => `${bps / 100}%`;
const range = (g: number | { readonly min: number; readonly max: number }): string => (typeof g === "number" ? `${g}` : `${g.min} to ${g.max}`);

const HOW: OwnEntries["how"] = {
  turn: [
    { head: "Look what is coming", text: "The signs over a foe say what it does when you end your turn, and how hard it hits.", shows: ["e:moth_1_seal", "glyph:hit", "glyph:guard"] },
    { head: "Play your cards", text: `You have ${tuning.draw} cards and ${eco.energy} [[t:energy|energy]]. Drag a card onto a foe to hit it. The cards you don't play are gone when your turn ends, and new ones come.`, shows: [`c:${cardKey("beam")}`, `c:${cardKey("wake")}`, "glyph:energy"] },
    { head: "Block the hits", text: "[[t:block|Block]] stops damage before it gets to you. What is left of it is gone when your next turn starts.", shows: [`c:${cardKey("fold")}`, "glyph:guard"] },
    { head: "Keep one energy", text: `End your turn with exactly 1 energy left and you gain ${spark} [[t:grit|Flame]]. From then on every hit you land does ${spark} more damage, until the fight is over.`, shows: ["glyph:energy", "glyph:grit"] },
    { head: "Or play one more card", text: "You ask yourself this every turn. If the foe won't fall and its hit is blocked already, keep the energy.", shows: ["glyph:energy", "glyph:hit"] },
    { head: "Win on one, too", text: `Win a fight with exactly 1 energy left and your [[t:lantern|lantern]] stays lit. Then you start the next fight with ${flameOf(1)} Flame.`, shows: ["glyph:lantern", "glyph:grit"] },
  ],
  hard: [
    { head: "Nearly every foe has a rule", text: "One hits harder for each energy you keep, another takes the first card you aim. The sign at a foe's feet says which.", shows: ["e:moth_1_snuff", "e:moth_1_post"] },
    { head: "Some cards burn", text: "A card that [[t:burn|burns]] is gone for this fight. You have it back in the next one.", shows: [`c:${cardKey("dust")}`, "glyph:exhausted"] },
    { head: "The dark costs you", text: "From Act 2 on, a dark lantern takes a card from your first hand, and every foe starts with Flame.", shows: ["glyph:lantern-out"] },
  ],
  run: [
    { head: "Choose your way", text: "You see every stop of an act from the start, and which boss waits at the end. Dark water hides what it holds, unless your lantern is lit.", shows: ["s:fight", "s:cove", "s:shop", "s:dark"] },
    { head: "Win, and take a card", text: `You get ${MONEY} and one of ${eco.offerSize} cards, or none. The health you lost stays lost until you rest.`, shows: ["glyph:gold", "glyph:deck"] },
    { head: "Light three beacons", text: `A boss waits at each one. When it falls you heal ${eco.bossHealMissing.regular === 10000 ? "all" : percent(eco.bossHealMissing.regular)} you have lost, or ${percent(eco.bossHealMissing.hard)} of it on Hard. Light the third, and you have won.`, shows: ["s:beacon"] },
  ],
};

/** A word said to somebody who knows none of the others. */
const PLAIN: OwnEntries["plain"] = {
  energy: `What you pay for cards with. You get ${eco.energy} every turn. What you don't use is gone, but exactly 1 left over makes you hit harder.`,
  wick: `Your own small light. It catches when you end your turn with exactly 1 energy, and every hit you land does ${spark} more damage from then on.`,
  "wick-catches": "The moment you have exactly 1 energy, because you paid for a card or got some back. Some cards do something every time.",
  "spend-all-but-1": "The card takes your energy until 1 is left, and does more for each one it took.",
  grit: "Every hit you land does that much more damage, for the rest of the fight. On a foe, its hits do more.",
  hit: "One blow. An attack can be one hit or several, and what makes you hit harder counts in each of them.",
  block: "It stops damage before you lose health. What is left of it is gone when your next turn starts.",
  exposed: "Every hit on it does half as much again. It wears off, a turn at a time.",
  shaken: "Its hits do a third less. It wears off, a turn at a time.",
  bleeding: "It loses that much health at the start of its turn, and one less each time. Nothing stops it.",
  mark: "Something bad that a card leaves on a foe: it takes more damage, hits for less, or loses health every turn.",
  lantern: `It stays lit when you win a fight with exactly 1 energy left. Then every hit in your next fight does ${flameOf(1)} more damage, from the start.`,
  light: `One for each fight in a row that you won with exactly 1 energy left. The more there are, the harder you hit as the next fight starts.`,
  burn: "The card is gone for the rest of this fight. You have it back in the next one.",
  stays: "You keep this card in your hand when your turn ends, and you still draw as many new ones.",
  firefly: "A small card that costs nothing and hits once. Other cards put it in your hand, and it is gone when your turn ends.",
  "next-turn": "You set it now, and it happens as your next turn starts.",
  "happens-twice": "You pay for the card once, and it does everything it says two times.",
  "costs-nothing": "You pay no energy for it.",
  "loses-its-move": "The foe does nothing at all in its next turn.",
  power: "You play it once, and it works until the fight is over.",
  junk: "A card you can't play. It only takes up room in your hand.",
  soot: "A card you can't play. It stays in your deck, and no shop takes it out.",
  shadow: "A card you can't play. It is gone when the fight is over.",
  attack: "A card that hits. Drag it onto the foe you want to hurt.",
  skill: "A card that hits nobody as you play it. It protects you, gets you more cards, or changes something in the fight.",
  "played-this-turn": "Every card you have used since your turn began, the free ones too. Each turn counts from 0 again.",
  "start-of-turn": "You can pay for cards again and get new ones. What protected you last turn is gone.",
  "end-of-turn": "You press End turn. Then every foe does what the sign over its head shows.",
  intent: "The sign over a foe's head. It shows what that foe will do when you end your turn, and how hard it hits.",
  hand: "The cards in front of you. These are the ones you can play now.",
  "draw-pile": "The cards you haven't had yet in this fight. When there are none left, the ones you have used are shuffled and come round again.",
  "discard-pile": "Where a card lies once you have used it. It comes back when you run out of new ones.",
  deck: "All the cards you own. You go into every fight with all of them.",
  upgrade: "The same card, made better for good. It then has a + after its name.",
  relic: "A thing you own that works by itself in every fight, until the run is over.",
  health: "How much you can still take. At 0 the run is over.",
  buttons: "The money here. You win it in fights, and buy cards and other things with it.",
  chart: "The map of where you can sail. You choose the way, one stop at a time.",
  fight: "You against whoever is there. You win when all of them are gone.",
  "hard-fight": "Somebody much stronger is waiting there. Beat them and you get something that helps you for the rest of the run.",
  cove: "A quiet place where nobody attacks you. Get some health back, or make one card better.",
  shop: "You can buy cards and other things there, or pay to get rid of a card.",
  wreck: "A sunken ship, and nobody to fight. Take one thing from it.",
  "dark-water": "You don't know what is there until you arrive, unless your light is on.",
  beacon: "The last stop of each map. A boss is waiting there, the strongest foe you have met so far.",
  hard: "The harder way to play. Foes are tougher, and you get less health back.",
};
const WORD_SIGNS: OwnEntries["wordSigns"] = { fight: "fights", "happens-twice": "twice", "start-of-turn": "turn", "end-of-turn": "turn", intent: "foe" };

// ---- the cards ------------------------------------------------------------------------------------------------------

const FILES: readonly (readonly [group: string, cards: readonly { readonly id: string }[]])[] = [["wick", glowCards], ["wall", guardCards], ["ash", ashCards], ["brine", brineCards], ["tide", tideCards], ["wings", wingCards], ["first", firstCards.filter((c) => c.rarity === "starter")]];
const GROUP_OF = new Map(FILES.flatMap(([group, cards]) => cards.map((c) => [c.id, group] as const)));
const GROUPS: OwnEntries["groups"] = [
  { id: "first", name: "What you set out with", chip: "First cards", line: "Four kinds of card, ten in all." },
  { id: "wick", name: "The Wick", line: "Keep one energy, light your lantern, and hit harder all fight." },
  { id: "wall", name: "The Wall", line: "Put up a lot of Block at once, and hit with it." },
  { id: "ash", name: "The Ash", line: "Burn your own cards. Others do more for each one burned." },
  { id: "brine", name: "The Brine", line: "Make them bleed, and leave other marks on them." },
  { id: "tide", name: "The Tide", line: "Set it now, and it happens next turn." },
  { id: "wings", name: "The Wings", line: "Many small cards in one turn, and cards that count them." },
  { id: "made", name: "Cards that others make", chip: "Made", line: "No fight and no shop offers these. They come into your hand or your deck by themselves." },
];
/** What a card of the game's own mechanic does, by its text, as one looks for it. */
const DOES: readonly (readonly [string, RegExp])[] = [
  ["damage", /\bdeals? |hits every foe|foes take the damage/i], ["every foe", /every foe/i], ["block", /\bgain[^.]*Block|double your Block/i], ["flame", /\bgain[^.]*Flame/i], ["energy", /\bgain[^.]*energy|for 1 energy|energy left, gain 1\b/i],
  ["draw", /\bdraws?\b/i], ["bleeding", /apply[^.]*Bleeding|(doubl|tripl)e its Bleeding/i], ["twice", /happens? twice/i], ["exposed", /Exposed/], ["shaken", /Shaken/], ["burn", /\bburn (a|up|the|your)\b/i], ["fireflies", /Firefl/], ["next turn", /next turn/i], ["lantern", /lantern/i], ["stops a foe", /loses its next move|No foe moves/],
];
const textOf = (id: string): string => { const c = content.cards[id as never] as CardDef; return `${cardTextAt({ game, combat: null }, c, 0)} ${c.type === "junk" ? "" : cardTextAt({ game, combat: null }, c, 1)}`; };

/** The words that pair cards, what says so over the ones that give it and over the ones that use it. */
const PAIRS: OwnEntries["pairsBy"] = {
  "wick-catches": ["These come to 1 energy more often", "These answer each time you come to 1 energy"],
  "next-turn": ["These set something for next turn", "These count what you have set for next turn"],
  firefly: ["These give you Fireflies", "These do more with Fireflies"],
  "costs-nothing": ["These can cost nothing", "These answer a card that costs nothing"],
  light: ["These light your lantern", "These use the light in your lantern"],
  bleeding: ["These make a foe bleed", "These do more to a foe that bleeds"],
  mark: ["These put marks on a foe", "These count the marks on a foe"],
  block: ["These give Block", "These use the Block you have"],
  burn: ["These burn cards", "These do more when cards burn"],
  energy: ["These give energy", "These do more with energy left"],
};
type Side = readonly [gives: string, uses: string, isGiver: (c: CardDef, says: string) => boolean, isUser: (c: CardDef, says: string) => boolean];
/** What no word of the game pairs: Flame with cards that hit many times, small cards with those that count them. */
const SIDES: readonly Side[] = [
  ["These give Flame", "These hit many times, and Flame counts every time", (_, says) => /\bgain[^.]*Flame/i.test(says), (_, says) => /damage twice|Block twice|damage, (and again|once) for each|Fireflies in your hand/.test(says)],
  ["These cost nothing, so you play more of them", "These count the cards you play", (c, says) => c.type !== "junk" && c.base.cost === 0 && c.rarity !== "special" && !/Spend all/.test(says), (_, says) => /for each card you (play|played)/.test(says)],
];
const pool = Object.values(content.cards).filter((c) => c.type !== "junk" && !GONE.includes(c.id));
const goesToo: OwnEntries["goesToo"] = (to) => {
  const card = pool.find((c) => to === `c:${c.id}`);
  if (card === undefined) return [];
  return SIDES.flatMap(([gives, uses, isGiver, isUser]) => {
    const [giver, user] = [isGiver, isUser].map((is) => is(card, textOf(card.id)));
    if (giver === user) return [];
    // One of a card's own kind goes with it first.
    const others = pool.filter((c) => c !== card && (giver ? isUser : isGiver)(c, textOf(c.id))).sort((a, b) => Number(GROUP_OF.get(b.id) === GROUP_OF.get(card.id)) - Number(GROUP_OF.get(a.id) === GROUP_OF.get(card.id)));
    return [{ head: giver ? uses : gives, with: others.map((c) => `c:${c.id}` as const) }];
  });
};

// ---- the foes -------------------------------------------------------------------------------------------------------

const traitsOf = (id: string): readonly Trait[] => ((content.enemies[id as never] as { readonly mech?: { readonly foes?: unknown } }).mech?.foes as readonly Trait[] | undefined) ?? [];

/** What a foe has its eye on, by its rules. */
const AIM_OF: Readonly<Partial<Record<Trait["is"], string>>> = { drinks: "energy", thief: "hand", locks: "hand", buries: "hand", tolls: "hand", swallows: "hand", eats: "flame", dims: "flame" };
const HALF = "only half the damage";
/** A rule of the pack's own said to somebody who has not met it, where its mark is too short for that. */
const PLAINLY: { readonly [K in Trait["is"]]?: (t: Extract<Trait, { readonly is: K }>) => string } = {
  shut: (t) => `The first ${t.n} cards you play each turn do ${HALF} to it.`,
  tide: () => `Every other turn it takes ${HALF}, starting with your first.`,
  fog: (t) => `While you hold less than ${t.n} energy, it takes ${HALF}.`,
  crust: (t) => `It takes ${HALF} until ${t.n} hits have knocked its crust off.`,
  calls: () => `It takes ${HALF} if the last card that hit anybody hit it, too.`,
  withdraws: () => `An attack you play right after another attack does ${HALF} to it.`,
  learns: () => `It takes ${HALF} from a card if one of the same name has hit it already this turn.`,
  caged: (t) => `It takes ${HALF} while a ${t.name} stands.`,
  thief: () => "It takes the card that costs most out of your hand. Beat it, and you have the card back.",
  dial: () => "Its moves stand in a ring, and every card you play turns it to the next one.",
  guard: () => "The first card you aim each turn hits it, whoever you aim at.",
  nails: () => "When you gain Block, it gains as much. Later it strikes with all of it.",
  echoes: () => "Half of the hardest hit a card gave it this turn comes back in its own blow.",
  flinches: (t) => `Take ${t.n} health off it in one turn, and it does nothing that turn.`,
  rings: (t) => `From your second turn on, every foe gains ${t.n} Flame each turn.`,
  answers: () => "Your last card chooses its move: one after an attack, another after anything else.",
};
const plainly = (t: Trait): string | undefined => (PLAINLY[t.is] as ((t: Trait) => string) | undefined)?.(t);
/** What makes a foe another than the rest, where its marks don't say it. */
const RULES: Readonly<Record<string, string>> = {
  moth_1_ray: "Your last card chooses its move. After an attack it strikes much harder.",
  moth_1_nest: "She sits by her eggs. Each foe that falls beside her gives her more Flame.",
  moth_2_gull: "Your last card chooses its move. After an attack it dives at you.",
  moth_2_boss: "Your last card chooses her move. After an attack it is one heavy blow.",
  moth_2_pane: "Half of the Rose Window. Two of them stand where it broke, each with the health it had left.",
  moth_3_boss: "It isn't over when it falls. What comes then hangs on whether you still hold energy.",
  moth_3_rib: "One of the three that guard the heart. While any of them stands, the heart takes only half the damage.",
  moth_3_crab: `Each hit does ${traitsOf("moth_3_crab").flatMap((t) => (t.is === "hide" ? [t.n] : []))[0]} less, until one of ${traitsOf("moth_3_crab").flatMap((t) => (t.is === "hide" ? [t.cracks] : []))[0]} or more cracks its shell.`,
};
/** What each sign looks like, for whoever saw one and does not know its name. */
const SIGN_LOOKS: Readonly<Record<string, string>> = {
  grit: "fire with a drop inside", exposed: "eye with a clock hand", shaken: "two wavy lines", bleeding: "drop of blood", energy: "candle on a dish", lantern: "lantern with a flame", guard: "a plain shield", hit: "sword slanting up", hesitate: "pause in a circle",
  habit: "two arrows round a diamond", junk: "card with a black blot", exhausted: "crossed out card on fire", twice: "two cards", turn: "hourglass with sand", later: "arrow out of a card", foe: "horned mask", draw: "card with an arrow down", discard: "card with an arrow up", deck: "two tall cards",
  upgrade: "arrow up from a line", relic: "five-pointed star", health: "a heart", gold: "button with four holes", map: "folded map", fights: "two crossed swords", elite: "two crossed bones", rest: "bed with a z", unknown: "question mark", last: "flag on a pole",
  "foe-dial": "compass needle", "foe-mourns": "crying face in a veil", "foe-thief": "fish hook", "foe-guard": "shield with an arrow", "foe-shut": "shell on a card", "foe-flinches": "broken sword", "foe-answers": "two arrows opposite ways", "foe-twin": "two linked rings", "foe-nails": "nail in a board",
  "goes-under": "arrow down into waves", "foe-tide": "horse standing still", "foe-rights": "rocking bowl with an arrow", "foe-arms": "tentacle with a lamp", "foe-fog": "face in fog", "foe-rings": "ringing bell", "foe-fears": "closed eye with lashes", "foe-asleep": "two z sleeping", "foe-tolls": "bell with a clapper", "foe-leads": "small crown", "foe-splits": "cracked in two halves",
  "foe-locks": "closed padlock", "foe-calls": "music notes", "foe-withdraws": "turtle in its shell", "foe-joins": "three drops together", "foe-cornered": "two slanted lines pulled apart", "foe-baits": "fishing rod with a ball", "foe-last": "man with sword on rock", "foe-heavy": "ship's anchor", "foe-mends": "heart with a plus",
  "foe-eats": "flame in a toothed mouth", "foe-learns": "snail shell", "foe-falls": "big drop and two small", "foe-swallows": "arrow into a mouth", "foe-hatches": "cracked egg", "foe-burns": "burning candle with wax", "foe-buries": "card in a grave", "foe-wing": "one bird's wing", "foe-pulls": "moon over waves",
  "foe-crust": "hexagon in a hexagon", "foe-shoal": "two fish", "foe-swells": "sword and an arrow up", "foe-drinks": "flame over a cup", "foe-counts": "metronome with a hand", "foe-hide": "fish scales in rows", "foe-spines": "spiky star", "foe-wave": "big wave curling", "foe-down": "man lying down", "foe-planks": "planks falling in the water",
  "foe-drawn": "closed shell dome", "foe-hushed": "music note crossed out", "foe-belly": "card in a circle", "foe-aloft": "bird over a shadow", "foe-rising": "arrow up to a line", "foe-new": "clock face with hands", "foe-next": "two people one behind", "foe-returns": "arrow up out of water",
  "lantern-out": "lantern with no flame", arrive: "arrow right to a line", flee: "arrow left to a line", beacon: "lighthouse with rays", win: "cup with two handles", book: "open book", dig: "arrow down to a line", prize: "present with a bow", left: "curved arrow to a post",
  waits: "two people side by side", act: "dot with four rays", "foe-echoes": "arrow and sound waves", "foe-dims": "flame crossed out", "foe-caged": "heart behind ribs",
};
const LOOKS: Readonly<Record<string, string>> = {
  moth_1_boss: "red black buoy round gold crown", moth_1_catfish: "blue catfish whiskers", moth_1_clam: "clam shell gold coin", moth_1_crab: "red blue crab with a bottle cap", moth_1_egg: "speckled egg in a nest", moth_1_gull: "white seagull with bread", moth_1_horse: "blue horse white mane wave", moth_1_jelly: "teal jellyfish bell",
  moth_1_master: "octopus captain cap lamps many arms", moth_1_nest: "black seagull on a nest", moth_1_port: "red fish lantern chain", moth_1_star: "green fish lantern chain", moth_1_post: "red post with a rope", moth_1_puff: "red pufferfish bellows", moth_1_ray: "dark blue manta ray", moth_1_seal: "teal seal in a captain's hat", moth_1_snuff: "red cloak candle snuffer", moth_1_sprat: "small silver red fish", moth_1_wright: "hammerhead shark hammer apron",
  moth_2_abbot: "turtle with candles and a bishop's hat", moth_2_beadle: "heron in a three-cornered hat with a staff", moth_2_bell: "cracked gold bell", moth_2_boss: "blue woman in a bell hood halo", moth_2_candle: "big melting candle with a face", moth_2_cantor: "heron conductor in a blue robe", moth_2_chorister: "small ghost child with a ruff", moth_2_crab: "blue crab covered in barnacles", moth_2_ebb: "penguin with a blue candle", moth_2_flow: "penguin with a red candle", moth_2_effigy: "stone statue of a knight lying down",
  moth_2_gull: "white blue seagull with a halo", moth_2_jelly: "blue jellyfish bell", moth_2_leech: "blue leech on a stone basin", moth_2_organist: "old man white hair keyboard", moth_2_organ: "pipe organ with a face", moth_2_pane: "half a stained glass window", moth_2_pipe: "eel in an organ pipe", moth_2_ray: "manta ray with organ pipes", moth_2_sexton: "small dark digger with a bell", moth_2_stone: "stone gargoyle wings", moth_2_verger: "seahorse with keys and locks", moth_2_wax: "melting wax hooded robe", moth_2_window: "round stained glass window eye legs",
  moth_3_albatross: "big white bird black wings", moth_3_angler: "purple anglerfish lamp", moth_3_boss: "black sun eye spines", moth_3_crab: "black purple crab with a pearl", moth_3_dial: "compass with an eye", moth_3_drop: "drop with a face", moth_3_fallen: "fallen moon face", moth_3_gloam: "dark hooded cloak", moth_3_gull: "purple night heron", moth_3_heart: "hanging heart eye tentacles", moth_3_jelly: "purple moon jellyfish", moth_3_keeper: "purple crab eye", moth_3_lamprey: "purple eel with holes", moth_3_last: "dark bat wings hands",
  moth_3_light: "crab carrying a lighthouse", moth_3_lit: "crab with a sun for an eye", moth_3_mourner: "woman in a purple veil", moth_3_nautilus: "nautilus spiral shell", moth_3_ray: "manta ray with an eclipse", moth_3_rib: "rib bone arch", moth_3_ring: "ring sun diamond", moth_3_total: "black sun", moth_3_urchin: "black sea urchin spikes", moth_3_weight: "anchor with an eye", moth_3_whale: "dark blue gold whale",
};
const FOES: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.keys(content.enemies).map((id): [string, OwnFoe] => {
  const rule = RULES[id] ?? traitsOf(id).map(plainly).find((x) => x !== undefined), looks = LOOKS[id], aims = [...new Set(traitsOf(id).flatMap((t) => AIM_OF[t.is] ?? []))];
  return [id, { ...(rule === undefined ? {} : { rule }), ...(looks === undefined ? {} : { looks }), ...(aims.length === 0 ? {} : { aims }) }];
}));

/** What else is true of a fight: who comes when these have fallen, and what the dark adds to its numbers. */
const fightLines: OwnEntries["fightLines"] = (id) => {
  const fight = content.cases[id as never] as CaseDef, dark = (fight.mech?.["foes"] as { readonly dark?: number } | undefined)?.dark ?? 0;
  return [
    ...caseParts(id).filter((p) => p.title === "More to come").flatMap((p) => p.lines),
    ...(dark === 0 ? [] : [`The numbers are for a dark lantern: every foe starts with ${dark} Flame. With your lantern lit, each of their hits does ${dark} less.`]),
  ];
};

// ---- the road -------------------------------------------------------------------------------------------------------

const WRECK_PAYS = wreck.answers.flatMap((a) => a.does).find((d) => d.do === "gold")!.n;
const [least, dear] = [eco.gold.normal, eco.gold.elite].map(range);
/** What a stop pays, heals and asks, under what events.ts says of it. */
const stop = (id: string, name: string, ...text: readonly string[]): StopEntry => ({ id, name, line: "", text });
const stops: readonly StopEntry[] = [
  stop("fight", "Fight", `It pays ${least} ${MONEY} and one of ${eco.offerSize} cards.`, "The later in an act you come to a fight, the more health most foes have."),
  stop("hard", "Hard fight", `It pays ${dear} ${MONEY}, a better choice of cards, and one of ${eco.eliteRelicOffer} relics.`),
  stop("dark", "Dark water", "It is a choice, or foes that lie in wait and pay more than a fight does."),
  stop("cove", "Cove", `Resting heals ${percent(eco.restHeal)} of your health. A warm bed heals you as well, for ${BED.asks} ${MONEY} for each ${BED.for} health.`, "There is a cove before every beacon."),
  stop("shop", "Shop", `It sells ${eco.fence.cards} cards and ${eco.fence.relics} relics, and takes a card out of your deck for ${buttons(eco.removal.base)} the first time. It buys the lights in your lantern, too, for ${SALE.each} each.`),
  stop("wreck", "Wreck", `You choose one of two relics, or ${WRECK_PAYS} ${MONEY}.`),
  stop("beacon", "Beacon", `Its boss pays ${range(eco.gold.boss)} ${MONEY}, a rare card, and one of three relics that only bosses leave.`),
];

// ---- the signs ------------------------------------------------------------------------------------------------------

/** What a foe is about to do. */
const MOVES: readonly SignEntry[] = [
  { sign: "hit", name: "Hit", line: "It hits you for that much. With a small number behind it, that many times.", to: "t:hit" },
  { sign: "guard", name: "Block", line: "It gains that much Block. Your hits have to go through it first." },
  { sign: "grit", name: "Flame", line: "Each of its hits does that much more, for the rest of the fight." },
  { sign: "exposed", name: "Exposed", line: "On you: every hit on you does half as much again. It wears off, a turn at a time." },
  { sign: "shaken", name: "Shaken", line: "On you: your hits do a third less. It wears off, a turn at a time." },
  { sign: "bleeding", name: "Bleeding", line: "On you: you lose that much health as your turn starts, and one less each time." },
  { sign: "junk", name: "Junk", line: "It puts a card you can't play among yours." },
  { sign: "hesitate", name: "Loses its move", line: "It does nothing when you end your turn." },
  { sign: "goes-under", name: "Falls first", line: "It falls before it can act, so its move never comes." },
];
/** A mark that says something of this turn only, or that several foes have with a number of their own. */
const MARKS: readonly (readonly [mark: string, name: string, line: string])[] = [
  ["crust", "Crust", "It takes only half the damage until so many hits have knocked its crust off."],
  ["shoal", "Shoal", "Hits harder for each other of its kind that still stands."],
  ["swells", "Swells", "Each hit on it from your cards makes its own blow harder this turn."],
  ["drinks", "Drinks light", "Hits harder for each energy you end your turn with."],
  ["counts", "Counts", "So many more cards, and it hits you."],
  ["hide", "Hide", "Each hit does that much less to it."],
  ["spines", "Spines", "Each hit from a card you play costs you that much health."],
  ["wave", "All wave", "It takes half this turn, and all of it next turn."],
  ["down", "Down", "It has fallen, but it still makes this move."],
  ["planks", "Planks", "It hits 1 harder for every 2 Block it has."],
  ["drawn", "Drawn in", "Your last card was an attack, so the next one does half if it is an attack, too."],
  ["hushed", "Silent", "The other one has fallen, and it has lost its rule."],
  ["belly", "In its belly", "So many of your cards. It hits harder for each."],
  ["aloft", "In the air", "Nothing more hurts it this turn."],
  ["rising", "Rising", "It has only just come. Until your next hand only Bleeding hurts it."],
  ["new", "Just in", "It makes no move this turn. The one it shows is for the next."],
  ["next", "More to come", "When everybody here has fallen, somebody else comes."],
  ["returns", "Comes back", "It isn't over when this one falls."],
];
/** The foes whose name may stand in the open: none that a boss rises as (index.ts `comesBack`). */
function keyOfSigns(rises: ReadonlySet<string>): readonly SignEntry[] {
  const said = new Set(MARKS.map(([id]) => id));
  const foes = Object.values(content.enemies).filter((d) => !rises.has(d.id));
  const by = new Map<string, { readonly name: string; readonly says: string; readonly foes: string[] }>();
  for (const d of foes) for (const t of d.traits ?? []) {
    const had = by.get(t.id), rule = traitsOf(d.id).find((x) => x.is === t.id);
    if (had === undefined) by.set(t.id, { name: t.name, says: (rule === undefined ? undefined : plainly(rule)) ?? t.says, foes: [d.id] }); else had.foes.push(d.id);
  }
  const one = (id: string): Pick<SignEntry, "to"> => (by.get(id)?.foes.length === 1 ? { to: `e:${by.get(id)!.foes[0]!}` } : {});
  return [
    ...MOVES,
    ...[...by].filter(([id]) => !said.has(id)).map(([id, t]): SignEntry => ({ sign: `foe-${id}`, name: t.name, line: t.says, ...one(id) })),
    ...MARKS.map(([id, name, line]): SignEntry => ({ sign: `foe-${id}`, name, line, ...one(id) })),
  ];
}
const RISES = new Set(Object.keys(content.enemies).flatMap((id) => traitsOf(id)).flatMap((t) => (t.is === "returns" ? t.then.flatMap((rise) => ("held" in rise ? [...rise.held, ...rise.spent] : rise)) : [])).map(String));

const starts = new Set(lanterns.map((r) => r.id as string));

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  lantern: "c:moth_keeper", grit: "c:moth_pilot", burn: "c:moth_dust", "wick-catches": "c:moth_spark", wick: "r:moth_wick", block: "c:moth_fold", exposed: "c:moth_prism", mark: "c:moth_buoy", stays:
  "c:moth_mirror", "costs-nothing": "c:moth_groundswell", energy: "c:moth_feed", "spend-all-but-1": "c:moth_pour", "loses-its-move": "c:moth_hush", "happens-twice": "c:moth_twins", "next-turn":
  "c:moth_wave", shaken: "c:moth_squid", bleeding: "c:moth_salt", hit: "c:moth_swoop", firefly: "c:moth_openjar", "played-this-turn": "c:moth_comet", light: "r:moth_star", shadow: "c:moth_shadow",
  junk: "c:moth_shadow", "draw-pile": "c:moth_soundings", upgrade: "r:moth_reading", deck: "r:moth_chart", intent: "e:moth_1_seal", health: "s:cove", buttons: "s:shop", cove: "s:cove", "dark-water":
  "s:dark", beacon: "s:beacon", shop: "s:shop", wreck: "s:wreck", "hard-fight": "s:hard", fight: "s:fight",
};

export const entries: OwnEntries = {
  say: {
    relic: ["relic", "relics"], upgraded: "Upgraded", money: MONEY,
    acts: content.acts.map((a, i) => ({ name: a.name, ground: i === 0 ? "panel/sea" : `panel/sea-${i + 1}` })),
    relicHow: { common: "In hard fights, wrecks and shops.", uncommon: "In hard fights, wrecks and shops.", rare: "The same places, less often.", boss: "Only a boss leaves them. Most take something, too." },
    helper: { name: "Pip", pic: "panel/pip" },
    examples: ["what does Flame do", "how do I keep Block", "crab", "why did my lantern go out", "11 damage", "how do I heal"],
  },
  sections: {
    how: { pic: "panel/pip" }, cards: { pic: `c:${cardKey("shark")}` }, foes: { pic: "e:moth_1_master" }, relics: { pic: "r:moth_jar" }, events: { pic: "panel/dark-cat" }, words: { pic: "glyph:lantern" },
    hints: { line: "None of them wins alone. Take the best card on offer, and mix.", pic: "panel/harbour" }, plan: { pic: "glyph:map" },
  },
  without: Object.fromEntries(GONE.map((id) => [`c:${id}`, "only a saved run still holds it"])),
  how: HOW,
  plain: PLAIN,
  shows: SHOWS,
  first: ["energy", "wick", "grit", "block", "lantern", "burn", "bleeding"],
  wordGroups: [
    { id: "energy", name: "Energy and light", words: ["energy", "wick", "wick-catches", "spend-all-but-1", "costs-nothing", "lantern", "light"] },
    { id: "wears", name: "On you or on a foe", words: ["grit", "block", "exposed", "shaken", "bleeding", "mark", "loses-its-move", "health"] },
    { id: "cards", name: "On a card", words: ["burn", "stays", "next-turn", "happens-twice", "played-this-turn", "hit", "attack", "skill", "power", "firefly", "junk", "shadow", "soot"] },
    { id: "fight", name: "In a fight", words: ["start-of-turn", "end-of-turn", "intent", "hand", "draw-pile", "discard-pile"] },
    { id: "map", name: "Between fights", words: ["chart", "fight", "hard-fight", "dark-water", "cove", "shop", "wreck", "beacon", "deck", "upgrade", "relic", "buttons", "hard"] },
  ],
  wordSigns: WORD_SIGNS,
  signLooks: SIGN_LOOKS,
  groups: GROUPS,
  groupOf: (id) => GROUP_OF.get(id) ?? "made",
  does: (id) => DOES.filter(([, re]) => re.test(textOf(id))).map(([what]) => what),
  asks: {
    "t:block": ["armour", "armor", "shield", "defence"], "t:grit": ["strength", "more damage", "fire"], "t:exposed": ["vulnerable"], "t:shaken": ["weak"], "t:bleeding": ["poison", "bleed"], "t:burn": ["exhaust", "exile"], "t:stays": ["retain", "keep a card"], "t:energy": ["mana"],
    "t:cove": ["campfire", "rest", "heal"], "t:hard-fight": ["elite"], "t:beacon": ["boss"], "t:dark-water": ["event", "question mark", "ambush"], "t:wreck": ["treasure", "chest"], "t:buttons": ["money", "gold", "coins"], "t:chart": ["map"], "t:lantern": ["streak"],
    ...Object.fromEntries([...starts].map((id) => [`r:${id}`, ["starting lantern", "first relic"]])),
  },
  pairsBy: PAIRS,
  goesToo,
  foes: FOES,
  aims: { energy: "the energy you keep", hand: "your cards", flame: "your Flame" },
  fightLines,
  stops,
  once,
  questions: [
    { id: "first-lantern", on: "t:relic", q: "Which lantern do I choose at the start?", a: "Any of them can win. [r:moth_flint] helps in every fight, whatever is in your deck. [r:moth_storm] and [r:moth_bullseye] work when you keep 1 energy, and [r:moth_coal] needs cards that burn.", also: ["which starting lantern is best", "best first relic", "what do I pick at the start"] },
    { id: "take-card", on: "t:deck", q: "Should I take a card after every fight?", a: "You may leave all of them. At first nearly any card is better than the ones you set out with. Later, take one only if you would rather draw it than what you have.", also: ["can I skip a card", "how many cards should I have", "is a small deck better"] },
    { id: "cant-play", on: "t:energy", q: "Why can't I play this card?", a: "It costs more energy than you have left, or it is a [[t:shadow|Shadow]] or a [[t:soot|Soot]], which nobody can play. A card that spends all but 1 energy needs 2 or more. A foe can lock a card, too: the sign at its feet says how to open it.", also: ["card is grey", "card won't play", "not enough energy"] },
    { id: "less-damage", on: "t:hit", q: "Why did my card do less damage than it says?", a: "The foe had Block, or you were [[t:shaken|Shaken]], or the foe has a rule that takes part of a hit away. The sign at its feet says which rule.", also: ["why did I do no damage", "my attack only did half", "why is my damage so low"] },
    { id: "two-numbers", on: "t:intent", q: "What do the numbers over a foe mean?", a: "The large one is how hard a hit is. A small one behind it is how many times it hits: 4 and a small 3 is 4 damage, three times.", also: ["what is the number above the enemy", "how much will it hit me for", "what do the signs over a foe mean"] },
    { id: "which-first", on: "t:intent", q: "Which foe do I hit first?", a: "One you can beat this turn, because a beaten foe doesn't move. Look at the signs at their feet before you do: some foes still do something as they fall, or when another one does.", also: ["who should I attack first", "kill the small one or the big one"] },
    { id: "unplayed", on: "t:hand", q: "Do I lose the cards I don't play?", a: "No. They go to the discard pile with the ones you played, and come back once the draw pile is empty.", also: ["what happens to cards left in my hand", "do I have to play all my cards", "why are my cards gone"] },
    { id: "shadow-from", on: "t:shadow", q: "Where does this Shadow come from?", a: "A foe put it among your cards, or a card of yours did, such as [c:moth_wisp]. It is out of your deck when the fight is over.", also: ["what is this black card", "why is there a card I can't play"] },
    { id: "run-long", on: "t:chart", q: "How long is a run?", a: `There are ${content.acts.length} charts. On each you sail to ${road.rows} stops and then to the beacon, where the boss waits. You can leave at any time and go on later from where you were.`, also: ["how many acts are there", "how many levels", "is my game saved"] },
    { id: "which-boss", on: "t:beacon", q: "Can I see which boss is coming?", a: "Yes. The chart shows it from the first stop of the act, so you can choose your cards for it.", also: ["who is the boss", "what boss waits at the beacon"] },
    { id: "rest-upgrade", on: "t:cove", q: "Do I rest, or make a card better?", a: "If you would live through the next fights as you are, make a card better: it stays so to the end of the run. A warm bed heals you for buttons, and you still have the choice after it.", also: ["should I upgrade or heal", "what is best at a cove"] },
    { id: "hard-worth", on: "t:hard-fight", q: "Is a hard fight worth it?", a: "It is how you come by most relics: you choose one of two. Go while you have most of your health, and best with a cove soon after it.", also: ["should I fight elites", "why would I take a hard fight"] },
    { id: "keep-or-play", on: "t:wick", q: "Should I play one more card, or keep the energy?", a: `If the foe won't fall this turn and its hit is blocked, keep it. ${spark} Flame counts in every hit you land from then on.`, also: ["is it worth ending on one energy", "when do I keep one energy"] },
    { id: "heal-how", on: "t:health", q: "How do I heal?", a: `Rest at a [[s:cove|cove]] for ${percent(eco.restHeal)} of your health, or pay for the warm bed there. A win that puts your lantern out heals ${warm} for each light in it.`, also: ["get health back", "where can I heal"] },
    { id: "lantern-more", on: "t:lantern", q: "What do more lights give?", a: `Each fight in a row won with 1 energy left starts the next with ${more} Flame more. At a beacon each light gives you ${beacon} max health.`, also: ["how do I get more flame at the start", "winning streak"] },
    ...Object.entries(EVENT_QUESTIONS).flatMap(([on, qs]) => qs.map((q) => ({ ...q, on: on as `v:${string}` }))),
  ],
  signs: keyOfSigns(RISES),
};
