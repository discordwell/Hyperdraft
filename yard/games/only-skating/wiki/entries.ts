// What only a person can say of Only Skating for its wiki (packages/wiki/src/entries-own.ts): how it is played, each word
// said without another of the game's words in it, what the cards are about, what a foe looks like and what makes it
// another than the rest, and the gods' blessings, which are neither cards nor parts. Tips on play are in hints.ts, the
// words with their rules in terms.ts, and every number here is read from the game.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardTextAt, caseId, enemyId, goldRange } from "../../../packages/core/src/index.ts";
import { moduleRules } from "../../../packages/wiki/src/ask.ts";
import type { EventEntry, EventKind, SignEntry, StopEntry } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { gods } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { wayOf } from "../content/keys.ts";
import { MAP } from "../content/map.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import type { DaemonKey } from "../mechanics/debt/daemons.ts";
import { DAEMONS, DOES as DEEDS, HALF, NAMES, SIZES } from "../mechanics/debt/daemons.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { caseLineOf, cardLineOf, foeLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { DEEP } from "../mechanics/line/deep-pool.ts";
import { keepsBonus, rowOf, spotSays } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { KIND_WORD, numberWord } from "../mechanics/line/words.ts";
import type { Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { caseParts } from "./index.ts";
import { ASKS, PAIR } from "./questions.ts";
import { MORE_SIGNS, SIGN_LOOKS, placeLooks } from "./sign-looks.ts";

const { content } = game, { economy: eco, tuning } = content;
const t = lineTuning(game), d = debtTuning(game);
const closes = [0, 1, 2, 3].map((n) => t.closing.first * t.closing.times ** n);
const spins = t.seven20 + 4 * t.adds.perTrick;

const HOW: OwnEntries["how"] = {
  turn: [
    { head: "Look what is coming", text: "The signs over a foe say what it does once your turn is over, and how hard it hits.", shows: ["e:trooper", "glyph:hit"] },
    { head: "Build a line", text: `You have ${numberWord(tuning.draw)} cards and ${numberWord(eco.energy)} energy. A card you play hits nobody yet. Its points and its symbols go into your line.`, shows: ["c:ollie_180", "c:five_o", "glyph:line"] },
    { head: "Make it bigger", text: `Every symbol in your line multiplies the yellow numbers in your line. The white ones are added after that. Mix the four kinds, or stack one: ${numberWord(4)} spins alone make them ${numberWord(spins)} times as big.`, shows: ["glyph:spin", "glyph:grind", "glyph:hands", "glyph:flip"] },
    { head: "Get your guard up", text: "Block stops their hits until your next turn starts. Play it first, because your turn is over as soon as you land.", shows: ["c:brace", "glyph:guard"] },
    { head: "Land it", text: "Drag the line onto a foe. He takes all of it, and what is left over when he falls goes on to the next one. Then the foes have their turn, and you start a new line.", shows: ["glyph:land", "e:trooper"] },
    { head: "Or ride on", text: "You keep the line for your next turn and make it bigger still. The foes have their turn now, and the line loses a few of its symbols.", shows: ["glyph:ride", "glyph:decay"] },
  ],
  hard: [
    { head: "They close in", text: `For each turn you don't land they hit you once more: ${closes.join(", then ")}. Land, and it starts again at ${closes[0]}.`, shows: ["glyph:closing"] },
    { head: "You can fall off", text: `Get hurt while you ride and it costs you a [[t:grip|Grip]]. With none left you wipe out: ${t.wipeOut.hp} more health gone, and ${numberWord(t.wipeOut.energy)} energy less next turn. Every hand trick gives you a Grip.`, shows: ["glyph:grip", "glyph:wipeout"] },
    { head: "The same card wears out", text: "Play the very same card again in one line and it does half, then a quarter, then nothing. Another card does all it says, one of the same name too.", shows: ["glyph:stale"] },
    { head: "A gift is a debt", text: "The dark gods give you strong things for nothing. After three stops somebody waits on the road to collect. Beat him, or find him beside the act's boss.", shows: ["glyph:debt", "e:skinner"] },
  ],
  run: [
    { head: "Choose your road", text: "Each act is a map. You see every fight, shop and Rest on it, and the boss at its end.", shows: ["s:fight", "s:shop", "s:rest"] },
    { head: "Win, and take a card", text: `You get coin and one of ${numberWord(eco.offerSize)} cards, or none. Your first fight and every hard fight give you a board part as well.`, shows: ["glyph:gold", "glyph:relic"] },
    { head: "Every fight has a place", text: "Most places have a rule of their own, and many pay you for playing along. You read it as the fight opens. Later it is the sign in the top left corner.", shows: ["glyph:at-bell"] },
    { head: "Three acts, and one last fight", text: "Health you lose stays lost. A Rest gives some of it back, and so does beating a boss.", shows: ["glyph:health", "glyph:last"] },
  ],
};

const capital = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** A word said to somebody who knows none of the others. */
const PLAIN: OwnEntries["plain"] = {
  trick: "A card that puts one of the four symbols up. Most of your cards are tricks.",
  plain: "A card with damage and none of the four symbols. Its number is white: it is added to your hit last, and no symbol makes it bigger.",
  line: "All the cards you have played since you last hit somebody, added up. It hits nobody until you say so.",
  bar: `Play ${PAIR.cards[0]} and ${PAIR.cards[1]}: their ${PAIR.points} points hit for ${PAIR.lands}. More symbols up here, and more kinds of them, and you hit harder.`,
  land: "You hit a foe with everything you have built up. That ends your turn.",
  ride: "You end your turn and hit nobody. What you have built stays, and you go on with it next turn.",
  decay: "What a turn without hitting takes off what you have built: a spin, a grind and a hand trick, if you have them. A flip goes instead of one of those.",
  stale: "The same card, played again before you hit, does half. The next time a quarter, then nothing. Another card of the same name counts in full.",
  round: "With the part No Brakes: you play a card, then others, and then that very card again in the same turn. That is once round.",
  style: "A card that stays on the table and helps you for the whole fight.",
  spin: "One of the four symbols. It makes your hit bigger than the others do.",
  grind: "One of the four symbols. Most cards that have it also guard you.",
  hands: "One of the four symbols. Each one saves you from one fall.",
  flip: "One of the four symbols. When you ride on, a flip is lost instead of a better symbol.",
  ultimate: "Four symbols of the same kind.",
  "seven-twenty": "Four spins. It is the biggest step up your hit can get.",
  "god-trick": "What you get for four symbols of one kind: a different thing for each of the four.",
  "last-rail": "What four grinds do when you wait a turn: your guard stays up.",
  "dead-hang": "What four hand tricks do when you wait a turn: the extra hit for waiting doesn't come yet.",
  "four-under": "What four flips do when you wait a turn: you lose no symbols.",
  "hat-trick": "Three different symbols, one of each.",
  "four-by-four": "Four symbols of one kind, and one of each of the others.",
  "emperors-own-groove": "Four of all four symbols, sixteen in all.",
  "eight-by-four": "Eight of all four symbols, thirty-two in all.",
  block: "Your guard. Hits take it before they take your health. It is gone when your next turn starts.",
  grip: "What keeps you on the board. If you get hurt while you wait with your cards out, one is used up. With none, you fall.",
  "wipe-out": "You fall off the board. You lose more health and have less energy next turn, but your cards stay out.",
  "closing-in": "The extra hit you take for every turn you don't hit anybody. It is twice as hard each time.",
  energy: `What you pay for cards with. You get ${numberWord(eco.energy)} every turn, and what is left over is gone.`,
  health: "At 0 the run is over. What you lose in a fight stays lost after it.",
  "most-health": "How much health you can have. Nothing heals you past it.",
  grabbed: "He is holding you. You can hit nobody else, and to wait a turn you have to tear yourself loose.",
  roped: "You can't play one kind of trick on your next turn. Mostly it's grinds.",
  whistled: "You can't wait on your next turn: you have to hit somebody.",
  marked: "Your next hit is a fifth smaller, whenever it comes.",
  heckled: "On your next turn, two cards of the same kind in a row: the second scores nothing.",
  shorthanded: "He has taken a card, so you draw one fewer next turn.",
  framed: "Your best card is stuck to him. It counts only if you hit him.",
  sand: "Your next hit does that much less.",
  lantern: "He hits harder for every gift you have taken from the gods.",
  oath: "He hits harder for every debt you owe.",
  cue: "His hit is doubled, because you didn't land.",
  "up-late": "It hits harder for each turn you waited. Hit it, and that is over.",
  interest: "Every turn one more move stays on her line, and she hits harder for each.",
  yanked: "Its hits do half until your next turn.",
  blessing: "A gift from the dark gods. It is strong, it works at once, and it is not free.",
  debt: "What a gift of the gods costs. Somebody waits on your road to collect it, and if you go round him he waits beside the act's boss.",
  daemon: "Whoever a god sends for a debt. Each god has three: small ones who come in numbers, a middle one and a great one. Beat whoever comes, and you owe nothing.",
  feat: "A landing that sends a god's daemon home. It takes a lot of symbols at once, and more for a bigger one.",
  "the-carver": "One of the four dark gods. Spins are his.",
  "the-scab": "One of the four dark gods. Grinds are his.",
  "the-catch": "One of the four dark gods. Hand tricks are his.",
  "the-kick": "One of the four dark gods. Flips are his.",
  exhaust: "You can use that card once in a fight.",
  pocket: "The card stays in your hand when your turn ends.",
  scry: "You see the next cards you would draw. Throw out the ones you don't want.",
  spot: "The place you fight at. Many have a trick of their own, and it pays if you do it.",
  act: "A run goes through acts. Each has a map of its own, and a boss waits at the end of it.",
  fight: "A stop where somebody stands in your way. Win, and you get coin and a choice of cards.",
  "hard-fight": "A fight with somebody stronger. Win, and you get a board part as well.",
  boss: "The strongest foe of an act, at the end of its map. Beat it to go on.",
  stash: "A stop with nobody in it. You see three things, and you take one.",
  shop: "Wheels sells you cards and board parts here. She takes a card out of your deck too, if you pay her.",
  rest: "A stop with nobody in it. You heal, or you fix a card.",
  coin: "The money of the game. What you don't spend, you keep for the next shop.",
  "draw-pile": `The cards you have still to draw. ${capital(numberWord(tuning.draw))} of them come to your hand every turn.`,
  "discard-pile": "Where a card goes when you have played it, or when your turn ends. They all come back when the draw pile is empty.",
  // Both come late in a run, so they say no more than that they are there (the lead, 2026-12-24).
  "the-crowd": "People who come to watch your last fight. You call one kind of trick for them, and it counts for more.",
  "skate-with-her": "A button that comes up in one late fight, and only if you have earned it.",
};

// ---- the cards ------------------------------------------------------------------------------------------------------

const cardOf = (id: string): CardDef => content.cards[id as never] as CardDef;
/** The kinds a card prints a symbol of. */
const printed = (id: string): readonly Kind[] => ((line) => (line === null ? [] : KINDS.filter((k) => (symbolsAt(line, 0)[k] ?? 0) > 0)))(cardLineOf(game, cardOf(id)));
function groupOf(id: string): string {
  const { type } = cardOf(id), kinds = printed(id);
  if (type === "junk") return "junk";
  if (type === "habit") return "styles";
  return kinds.length === 0 ? "plain" : kinds.length > 1 ? "mixed" : kinds[0]!;
}
const GROUPS: OwnEntries["groups"] = [
  { id: "spin", name: "Spins", line: "The biggest hits. Four of them are worth more than four of any other kind." },
  { id: "grind", name: "Grinds", line: "They guard you, and some turn your guard into a hit." },
  { id: "hands", name: "Hand tricks", chip: "Hands", line: "They keep you on the board, so you can wait and build a bigger line." },
  { id: "flip", name: "Flips", line: "Quick and cheap. They keep your symbols up when you ride on." },
  { id: "mixed", name: "More than one kind", chip: "Mixed", line: "Two symbols or more on one card, for a line with all four kinds." },
  { id: "plain", name: "Plain cards", chip: "Plain", line: "No symbol. They guard you, draw cards, or add damage that nothing multiplies." },
  { id: "styles", name: "Styles", line: "Play one, and it helps you until the fight ends." },
  { id: "junk", name: "Only on Hard", chip: "Junk", line: "It starts in your deck, and nothing takes it out." },
];
const textOf = (id: string): string => { const c = cardOf(id), tc = { game, combat: null }; return `${cardTextAt(tc, c, 0)} ${c.type === "junk" ? "" : cardTextAt(tc, c, 1)}`; };
/** What a card does, by its text, as one looks for it. */
const DOES: readonly (readonly [string, RegExp])[] = [
  ["points", /to the line/], ["damage", /damage|loses? \d+ health|takes \d/], ["block", /\bgain[^.]*Block/i], ["multiplier", /multiplier/], ["draw", /\bdraws?\b/i], ["energy", /gains? [^.]*energy|costs \d less/i], ["grip", /\bGrip\b/],
  ["every foe", /every foe/i], ["coin", /\bcoin\b/], ["wipe out", /wipe out/i], ["when you ride", /\bRide:|ride on|each ride/], ["when you land", /\bLand:|When you land|landing/], ["free", /costs? 0/i],
];

// ---- the foes -------------------------------------------------------------------------------------------------------

const godName = (k: Kind): string => gods[k].name;
/** Where one of the gods' own is met, by his rank. */
const MET = { small: "You meet them in Act 1, and before the bigger ones later.", middle: "He stands on the road in Act 2, and in Act 3 before the great one. In Act 1 he is the one beside the boss.", great: "He stands on the road in Act 3, and beside the boss in Acts 2 and 3." } as const;
/** What each of the gods' own does, and where he is met. */
const GODS_OWN: Readonly<Record<string, string>> = {
  ...Object.fromEntries(KINDS.flatMap((k) => SIZES.map((size): [DaemonKey, string] => ((key) => [key, `${capital(godName(k))} sends ${size === "small" ? "them" : "him"} for a debt. ${DEEDS[key]} ${MET[size]}`])(DAEMONS[k][size])))),
  [HALF]: `${DEEDS[HALF]} They were one pink Two-for-One before you felled him.`,
};
/** What makes a foe another than the rest, where its own first rule does not say it; of a boss and of whoever a fight turns on, how he wants to be fought. */
const RULES: Readonly<Record<string, string>> = {
  receiver: "A daemon princess who has never once touched the ground: the dark gods keep her in Velvet, and everybody who ever chased you is in love with her.",
  marshal: "His Pistol hits harder each time he fires it. It comes the turn after his Whistle, when you can't ride on.",
  knight_captain: "His Great Hammer hits harder each time he swings it.",
  inspector: `A landing under ${foeLineOf(game, enemyId("inspector"))!.habit!.n} only rocks it.`,
  old_no: "It eats time, and time flies when you're skating. So it puts up signs. Each turn one more goes up against the kind of trick you did most, and then it hits you, once more for each that stands.",
  pay_wagon: "You reach it only through its men. Ride on, and it hits you for each trick in your line. When your Block stops all of a man's hit, the Wagon loses health.",
  town_clock: "Each trick you play moves its hand one hour on, and after twelve comes one. The later the hour, the bigger your landing, and the more health you lose as your turn ends. Block doesn't stop that. Land, and the hand drops back to one.",
  giant: "One hammer comes down if you land, the other if you ride on. The one that hits gets heavier and the other lighter. Block stops it.",
  cook: "You can't land on him while a pot hangs before him. Bring your line up to the pot's heat, and land on that: it tips over him.",
  prizefighter: "The more you have landed on him, or have waiting to land, the harder he hits. Block stops it.",
  provost: "He blows his Whistle, and you can't ride on next turn. That is the turn he fires his Pistol.",
  sister: "Her Penance hits harder for every trick that turn.",
  wright: "Takes a trick out of your discard pile. You get it back when this foe falls.",
  attendant: "Ride on while he shows Polish, and he takes the last trick of your line.",
  crater_attendant: "Ride on while he shows Polish, and he takes the last trick of your line. Then he ropes off your grinds.",
  deep_attendant: "Ride on while he shows Polish, and he takes the last two tricks of your line.",
  front_trooper: "He holds the trench, and takes a toll from whoever comes along it.",
  deep_trooper: "The Collector stopped his bayonet charge and put it behind glass. You broke the glass, and he charges on.",
  deep_brute: "The Collector stopped him with his axe in the air. You broke the glass, so he finishes that swing first. Then he needs a turn to pull the axe out of the ground.",
  knight: "Slow. He guards himself, swings his Hammer hard, and needs a turn to come round again.",
  brute: "He grabs you. Then you can land on nobody else until he falls.",
  crawler: "Weak alone. But every one you leave standing brings another.",
  bought: "What he passes on makes your next landing a fifth smaller.",
  privateer: "He charges you coin if you ride on, and takes a card out of your next hand.",
  mummer: "Stand Open hits twice as hard if you ride on.",
  framer: "Ride on while he shows Pull at the Board, and your best trick counts only if you land on him.",
  lord: "You can't land on him until your tricks have left marks on his floor. Each turn every mark costs him a lot of health, and you a little.",
  lord_collection: "A piece of the park hangs over you for each kind of trick. Your first trick of a kind brings its piece down on you, and from your next turn on that kind's points count double, in the line already too.",
  lord_deep: `Each ride takes you a step deeper into the pool. There your landing counts two, three, four times over, and so does his blow. He stays down only if you fell him from step ${DEEP.bottom} or deeper.`,
  no_grind: "Each grind you play costs you health while this sign stands.",
  no_hands: "Each hand trick you play costs you health while this sign stands.",
  no_flip: "Each flip you play costs you health while this sign stands.",
  no_spin: "Each spin you play costs you health while this sign stands.",
  ...GODS_OWN,
};
const SWEEPER = "steel skeleton long blade red rope", DEVIL = "demon devil daemon horns", SOLDIER = "soldier helmet long coat rifle bayonet", SIGN = "round red road sign", COLLECTOR = "skeleton king steel gold green eyes white hood cloak staff cube museum";
const LOOKS: Readonly<Record<string, string>> = {
  trooper: `${SOLDIER} sack`, front_trooper: `${SOLDIER} muddy toll`, deep_trooper: `${SOLDIER} brass museum label dust broken glass case exhibit`, unpaid: `${SOLDIER} sack`, sergeant: `${SOLDIER} sack`,
  provost: "policeman officer black coat peaked cap pistol", marshal: "policeman officer cape black coat peaked cap pistol",
  sister: "nun wide white headdress sword beads bell door shield", wright: "hood two round lenses mechanic cutters wheel censer smoke robe",
  attendant: SWEEPER, crater_attendant: SWEEPER, deep_attendant: SWEEPER, knight: "giant marine knight black power armour big shoulder plates candle wax tower gun hammer", knight_captain: "giant marine knight black power armour big shoulder plates candle wax tower gun hammer", oathless: "marine knight traitor spikes red power armour big shoulder plates gun chainsaw sword papers",
  shrine_walker: "church house on bare legs", pay_wagon: "tank cannon tracks strongbox padlocks", many: "monk hood brown robe worms name tags", handful: "wheel full of worms", bedtime: "tick bug flat round legs", inspector: "big shell fingers", quiet: "tall thin mouth fingers", lost: "long arms ribs bags cards", old_no: "big mouth nails hammers signs",
  no_spin: `${SIGN} arrow`, no_grind: `${SIGN} rail`, no_hands: `${SIGN} hand`, no_flip: `${SIGN} arrow`, brute: "orc ogre big iron jaw meat hook manhole cover", deep_brute: "orc ogre big iron jaw axe brass museum label dust broken glass case exhibit", cook: "orc ogre big iron jaw leather apron propeller cleaver pot lid", crawler: "grub worm maggot woodlouse teeth armour", swarm_mother: "big grub worm maggot woodlouse teeth armour", bought: "floating skater sandbags", privateer: "paper seal pistol", huntsman: "coat of wheels net knife",
  mummer: "steel skeleton two plates press door", seer: "tall thin blue closed helmet spear bandage", critic: "steel skeleton kneeling long gun", framer: "steel skeleton magnet crane junk", lord: COLLECTOR, lord_collection: COLLECTOR, lord_deep: `${COLLECTOR} pool cart`, velvet: "woman black velvet coat high collar horned shadow skateboard", receiver: "ballerina dancer princess demon devil horns tiara tutu black wings toe shoes giant woman", town_clock: "tower clock face iron man sledgehammer", giant: "stone giant statue soldier sitting two hammers gate", prizefighter: "huge old man boxer bent back bandaged fists", skinner: `${DEVIL} red no skin skinless sword knee pads`, hill_bomb: `${DEVIL} red rider iron beast bull wheels`, butchers_bill: `${DEVIL} red giant wings axe whip chain`, weeper: `${DEVIL} green fat one eye bandages rags flies`, good_boy: `${DEVIL} green slug dog collar tongue tail`, old_bellyful: `${DEVIL} green fat mountain antlers open belly bell`, heel: `${DEVIL} white dancer hooves crab claw lilac coat`, seen_it: `${DEVIL} white rider bird legs swan neck whip bored`, too_much: `${DEVIL} white bull head four arms claws mirror silk`, two_for_one: `${DEVIL} pink barrel big mouth many arms hands`, two_for_one_half: `${DEVIL} small blue angry`, fine_print: `${DEVIL} hood scroll paper hands flying fish teeth`, told_you_so: `${DEVIL} giant bird vulture feathers staff boards`,
};
/**
 * Whose blow is another with every trick she plays or every ride, and the gods' daemons, whose blow goes by the act and by what
 * each of them waits for: a list of their turns would say a number that is not so.
 */
const BY_WHAT_SHE_DOES: readonly string[] = ["town_clock", "giant", "old_no", "prizefighter", "lord_deep", ...Object.keys(NAMES)];
const FOES: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.keys(content.enemies).map((id): [string, OwnFoe] => [id, { ...(RULES[id] === undefined ? {} : { rule: RULES[id] }), ...(LOOKS[id] === undefined ? {} : { looks: [LOOKS[id], placeLooks[id]].filter((x) => x !== undefined).join(", ") }), ...(BY_WHAT_SHE_DOES.includes(id) ? { turns: false as const } : {}) }]));
/** The Collector fights in three ways and has one name: each way by its own, as the map and the fight say it. */
const WAYS: OwnEntries["beside"] = { ...Object.fromEntries((["lord", "lord_collection", "lord_deep"] as const).map((id) => [`e:${id}`, wayOf(Object.values(content.cases).find((c) => c.enemies.some((e) => e.enemy === id))!.id)!])), "e:velvet": content.cases[caseId("a4_park")]!.name };

const ruleOf = new Map(moduleRules(game).map((r) => [r.id, r.text]));
const NUMBER = /\d+|\b(?:one|two|three|four|five|six)\b/g;
const sentences = (x: string): readonly string[] => x.split(/(?<=\.) /);
/** A rule with what Hard changes in it: a number beside the one it takes the place of, and a sentence that is another after them all. */
function withHard(plain: string, hard: string): string {
  const [was, is] = [sentences(plain), sentences(hard)];
  if (was.length !== is.length) return `${plain} On Hard: ${hard}`;
  const others = is.filter((h, i) => h.replace(NUMBER, "#") !== was[i]!.replace(NUMBER, "#"));
  const said = was.map((s, i) => {
    if (others.includes(is[i]!)) return s;
    const numbers = is[i]!.match(NUMBER) ?? [];
    let n = 0;
    return s.replace(NUMBER, (x) => ((y) => (y === x ? x : `${x} (${y} on Hard)`))(numbers[n++]!));
  });
  return [...said, ...(others.length === 0 ? [] : [`On Hard: ${others.join(" ")}`])].join(" ");
}
/** What a fight's place does: its own trick as the wiki has it (index.ts), and what it gives for the kinds it favours. */
function fightLines(id: string): readonly string[] {
  const its = caseLineOf(game, id as never), own = caseParts(id, game).flatMap((p) => p.lines);
  const key = its?.trick, [rule, hard] = key === undefined ? [undefined, undefined] : [spotSays(key, false)?.rule, spotSays(key, true)?.rule];
  const said = own.flatMap((x) => (x.startsWith("On Hard: ") ? [] : [x === rule && hard ? withHard(x, hard) : x]));
  const beside = key === undefined ? undefined : rowOf(key)?.beside;
  if (beside !== undefined) said.push(beside === "always" ? "Two stand there as long as anybody is still to come: as soon as only one is left, the next steps in beside him." : "On Hard the next ones don't wait until nobody else is standing: they come as soon as only one still stands.");
  if (its === null || !keepsBonus(its.trick)) return said;
  if (its.bare === true) return [...said, "Bare floor. The place does nothing here."];
  return [...said, ...its.kinds.map((k) => sentences(ruleOf.get(`line.spot-${k}`)!)[0]!.replace(/^At an? (.+?) spot, (.)/, (_, kind: string, first: string) => `This is a ${kind === "Hands" ? "hand trick" : kind} spot. ${first.toUpperCase()}`))];
}

// ---- the gods and the road ------------------------------------------------------------------------------------------

/** What sends each of a god's three home. */
const asked = (k: Kind): string => SIZES.map((size) => `${NAMES[DAEMONS[k][size]].many}: ${((x) => `${x.charAt(0).toLowerCase()}${x.slice(1)}`)(askWords(k, size))}`).join(" ");
const eventKinds: readonly EventKind[] = KINDS.map((k) => ({ id: k, name: `From ${godName(k)}`, line: `${capital(KIND_WORD[k].many)} are his. What sends his daemons home: ${asked(k)}`, stop: "rest", pic: `glyph:god-${k}` }));
const events: readonly EventEntry[] = blessingsOf(d).map((b) => ({
  id: b.id, name: b.name, kind: b.god, pic: `relic/gift_${b.id}`,
  text: b.says, note: `It is yours for the run. You owe ${godName(b.god)} for it, and his daemon collects in the act you take it in.`,
}));

const pays = (tier: "normal" | "elite" | "boss"): string => (({ lo, hi }) => (lo === hi ? `${lo}` : `${lo} to ${hi}`))(goldRange(eco, tier));
const [under] = MAP.detours!;
const stops: readonly StopEntry[] = [
  { id: "fight", name: "Fight", word: "fight", pic: "glyph:fight", line: `It pays ${pays("normal")} coin and one of ${numberWord(eco.offerSize)} cards. The first of a run gives you a board part as well.`, text: ["A dark figure on the map is somebody you find out about when you get there."] },
  { id: "hard", name: "Hard fight", word: "hard-fight", pic: "glyph:hard", line: `Drawn bigger on the map. It pays ${pays("elite")} coin, one of ${numberWord(eco.eliteRelicOffer)} board parts and one of ${numberWord(eco.offerSize)} cards.` },
  { id: "stash", name: "Stash", word: "stash", pic: "glyph:stash", line: "Three of these, and you take one.", text: ["A rare card.", "Throw one card out of your deck.", "Fix two cards.", "A copy of a card you have.", "120 coin."] },
  { id: "shop", name: "Shop", word: "shop", pic: "glyph:shop", line: `It sells ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} board parts. One card is at half price.` },
  { id: "rest", name: "Rest", word: "rest", pic: "glyph:rest", line: `Heal ${eco.restHeal / 100}% of your health, or fix a card. Not both.`, text: ["The dark gods show you two gifts here. Take what you want of them, or walk on."] },
  { id: "undercity", name: "The undercity", pic: "e:many", line: "A side road under Act 1. Nobody makes you go down.", text: ["Two fights and a Stash, then a ladder back up, or one hard fight more. The fights pay double coin.", `Win the hard one for a board part you get nowhere else: ${under!.holds!.map((h) => `[[r:${h.relic}|${content.relics[h.relic]!.name}]]`).join(", ").replace(/, ([^,]*)$/, " or $1")}.`] },
  { id: "boss", name: "Boss", word: "boss", pic: "glyph:boss", line: `The end of the act. It pays ${pays("boss")} coin, one of ${numberWord(eco.eliteRelicOffer)} board parts and a rare card, and you throw a card out of your deck.`, text: ["You heal before the next act."] },
];

// ---- a player's own words -------------------------------------------------------------------------------------------

/** Words a player looks for a thing by, beside the ones the ask box knows (questions.ts `ASKS`). */
const ALSO_ASKED: Readonly<Record<string, readonly string[]>> = {
  "e:receiver": ["who came out of Velvet", "the ballerina", "why does everybody clap", "what do the hands with the tens mean", "ten ten ten ten"],
  "t:block": ["defence"], "t:exhaust": ["exhaust", "one use"], "t:pocket": ["keep a card"], "t:rest": ["heal"], "t:stash": ["event"], "t:bar": ["multiplier"], "t:land": ["attack", "hit"], "t:ride": ["wait"],
  "t:closing-in": ["extra hit", "2 4 8 16"], "t:blessing": ["dark gods"],
};
/** The ask box's too, but for the page the wiki has no entry of. */
const ASKED = Object.fromEntries([...new Set([...Object.keys(ASKS), ...Object.keys(ALSO_ASKED)])].flatMap((k) => (k === "u:line.mix" ? [] : [[k, [...new Set([...(ASKS[k] ?? []), ...(ALSO_ASKED[k] ?? [])])]]])));

// ---- the signs ------------------------------------------------------------------------------------------------------

const signs: readonly SignEntry[] = [
  { sign: "hit", name: "Hit", line: "It hits you for that much. With a small number behind it, that many times." },
  { sign: "hit_coin", name: "Hit, and takes coin", line: "It hits you for that much. Whatever your Block doesn't stop costs you as much coin, too." },
  { sign: "cue", name: "Hit, twice if you ride", line: "It hits you for that much, or twice as much if you ride on this turn." },
  { sign: "penance", name: "Hit for each trick", line: "It hits you that much for every trick this turn.", to: "t:trick" },
  { sign: "grows", name: "Next turn", line: "How hard the hit beside it will be next turn." },
  { sign: "aim", name: "Aim", line: "The hit beside it misses if you take that much health off him first." },
  { sign: "armour", name: "Block", line: "It guards itself, or the one beside it. Your landing has to go through that first.", to: "t:block" },
  { sign: "mend", name: "Heals", line: "It heals that much, itself or its friends." },
  { sign: "arrive", name: "Comes in", line: "That many more foes come in. Each waits a turn before it does anything." },
  { sign: "flee", name: "Leaves", line: "It walks out of the fight." },
  { sign: "spares", name: "Doesn't hit you", line: "It does nothing when you end your turn. A number says for how many turns." },
  { sign: "seized", name: "Takes a trick", line: "Ride on, and it takes the last trick off your line. A number says how many." },
  { sign: "kept", name: "Keeps a card", line: "It takes the top trick of your discard pile. You get it back when it falls." },
  { sign: "whistle", name: "Whistle", line: "You can't ride on next turn.", to: "t:whistled" },
  { sign: "roped", name: "Rope", line: "One kind of trick is roped off next turn, mostly grinds. On somebody who stands at the back: no landing reaches him yet.", to: "t:roped" },
  { sign: "grabbed", name: "Grabs you", line: "Block doesn't stop it. You can land on no other foe until he falls, and to ride on you have to tear loose.", to: "t:grabbed" },
  { sign: "marked", name: "Throws you off balance", line: "Your next landing is a fifth smaller.", to: "t:marked" },
  { sign: "heckled", name: "Has seen it before", line: "Next turn, a trick of the same kind as the one before it scores nothing.", to: "t:heckled" },
  { sign: "shorthanded", name: "Takes a card", line: "You draw that many cards fewer next turn, but always one.", to: "t:shorthanded" },
  { sign: "framed", name: "Pulls a trick off you", line: "If you ride on, your best trick counts only when you land on him.", to: "t:framed" },
  { sign: "fee", name: "Fee", line: "It costs you that much coin if you ride on, or health if you can't pay." },
  { sign: "collect", name: "Collects", line: "It takes the Block you have left, and wears it." },
  { sign: "no-guard", name: "Takes it all", line: "Ride on, and it takes all your Block before it hits." },
  { sign: "cleared", name: "Eats the place", line: "The place gives you no bonus any more in this fight.", to: "t:spot" },
  { sign: "sand", name: "Sand", line: "Your next landing does that much less.", to: "t:sand" },
  { sign: "sign", name: "Sign here", line: "It puts a card in your hand." },
  { sign: "letter", name: "Bad news", line: "He says you'll get hurt. Ride on without losing any health, and he leaves." },
  { sign: "first", name: "At the front", line: "Only the one at the front hits you. The rest wait behind him." },
  ...KINDS.map((k): SignEntry => ({ sign: `no-${k}`, name: `No ${KIND_WORD[k].many}`, line: `Every ${KIND_WORD[k].one} you play costs you that much health while it stands there.`, to: `e:no_${k}` })),
  ...KINDS.map((k): SignEntry => ({ sign: `net-${k}`, name: `His net, over ${KIND_WORD[k].many}`, line: `Next turn every ${KIND_WORD[k].one} you play costs you health, and Block doesn't stop it.`, to: "e:huntsman" })),
  ...KINDS.map((k): SignEntry => ({ sign: k, name: capital(KIND_WORD[k].one), line: `Over one of the Collector's daemons: play no ${KIND_WORD[k].many} this turn, and he does nothing. Over a Bought Skater: end your turn on a ${KIND_WORD[k].one}, and he does nothing.`, to: `t:${k}` })),
  { sign: "god-spin", name: capital(godName("spin")), line: "A debt to the Carver, or one of his daemons.", to: "t:the-carver" },
  { sign: "god-grind", name: capital(godName("grind")), line: "A debt to the Scab, or one of his daemons.", to: "t:the-scab" },
  { sign: "god-hands", name: capital(godName("hands")), line: "A debt to the Catch, or one of his daemons.", to: "t:the-catch" },
  { sign: "god-flip", name: capital(godName("flip")), line: "A debt to the Kick, or one of his daemons.", to: "t:the-kick" },
  ...MORE_SIGNS,
];

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  land: "c:big_spin", line: "c:ollie_180", grip: "c:white_knuckles", spin: "c:three_sixty", ride: "c:let_it_ride", "wipe-out": "c:drop_in", bar: "c:powerslide", "closing-in": "c:hangtime", blessing:
  "c:say_your_prayers", debt: "c:pay_them_back", daemon: "c:say_yes", health: "c:take_the_hit", trick: "c:slow_grind", style: "c:sparks", roped: "e:attendant", coin: "c:lunch_money", block:
  "c:brace", energy: "c:energy_drink", grind: "c:five_o", hands: "c:nose_grab", flip: "c:kickflip", "seven-twenty": "c:blur", "up-late": "e:bedtime", exhaust: "c:duck", scry: "c:long_game", spot:
  "c:when_in_rome", stale: "c:primo", round: "r:no_brakes", "draw-pile": "c:sticky_feet", fight: "s:fight", "hard-fight": "s:hard", boss: "s:boss", rest: "s:rest", shop: "s:shop", stash: "s:stash",
};

/** Whom she meets and does not fight, or not yet: who they are, and what they do for her. */
const MEET = "Who you meet";
const PEOPLE: OwnEntries["pages"] = [
  {
    id: "scuff", name: "Scuff", under: MEET, pic: "person/player", looks: "skater woman board", asks: ["who am I", "my character", "the player"],
    text: ["The skater you play.", "The Collector has the Deep End, the oldest pool there is. She is on her way to skate it.", "What she takes from the dark gods shows on her body for the rest of the run."],
  },
  {
    id: "wheels", name: "Wheels", under: MEET, pic: "person/mentor", looks: "woman wooden legs wheels cart", asks: ["shopkeeper", "seller", "who runs the shop", "the cart"],
    text: ["She runs the cart. Every shop on the map is hers, and she sells you cards and board parts for coin.", "After your first fight you choose one of three board parts from it, for nothing.", "Win a run on Hard, and she has three boards for the next one."],
  },
  {
    id: "velvet", name: "Velvet", under: MEET, pic: "e:velvet", looks: "woman purple coat floating skateboard", asks: ["who sells the gifts", "the saleswoman"],
    text: ["She sells for the dark gods. You see two of their gifts at each Rest, and you can take them or walk on.", "A gift is yours for the run, and you owe the god it comes from. After three stops his daemon is on your road.", "She sells to everybody who stands in your way, too."],
  },
  {
    id: "collector", name: "The Collector", under: MEET, pic: "e:lord", looks: COLLECTOR, asks: ["the villain", "the bad guy", "the last boss", "who is the lord", "the collector", "the skeleton king"],
    text: ["He collects everything: the best places to skate, streets, stairs, and whole battles, stopped in the middle with the soldiers still in them. It all stands in his dome behind red ropes, and nobody may touch it. The Deep End is in there.", "He never comes in person. What you fight is a surrogate, and when one is beaten he can send the next.", "On the map his men come behind you: every place you've skated is roped off and shut.", "You fight him at the end of Act 3, in one of three ways: [[e:lord|The Clean Floor]], [[e:lord_collection|The Collection]] or [[e:lord_deep|The Deep End]]. The map shows which. The last fight comes after him."],
  },
];
/** The sign a word has on the game's pages, where the word does not name it itself. */
const WORD_SIGNS: OwnEntries["wordSigns"] = { bar: "times", block: "guard", coin: "gold", "draw-pile": "draw", "discard-pile": "discard", "hard-fight": "hard", "the-crowd": "crowd", spot: "at-flight", "up-late": "up_late", "dead-hang": "held", "skate-with-her": "skate" };

export const entries: OwnEntries = {
  say: {
    relic: ["board part", "board parts"], upgraded: "Fixed", money: "coin",
    // The pool at noon is too light for white words: the third stands in the Collector's hall.
    acts: content.acts.map((a, i) => ({ name: a.name, ground: ["bg/city/stair", "bg/front/trench", "bg/dome/hall", "bg/park/last"][i]! })),
    rarities: { fence: "shop" },
    relicHow: { common: "After your first fight, after a hard fight, and in shops.", uncommon: "The same places, a little less often.", rare: "The same places, seldom.", fence: "Only in shops.", boss: "A boss leaves them. Most take something, too. Now and then a hard fight has one." },
    helper: { name: "Wheels", pic: "person/mentor" },
    examples: ["why did my line do nothing", "when should I land", "skeleton with a long blade", "how do I stop wiping out", "720", "how do I get more coin"],
  },
  sections: {
    how: { pic: "thing/kerb_help" }, cards: { pic: "c:three_sixty" }, foes: { pic: "e:knight" }, relics: { name: "Board parts", short: "Parts", pic: "r:gods_wheels" }, events: { name: "Blessings and stops", short: "Blessings", line: "What the gods give you, what they want for it, and where you can stop.", stopsLast: true, pic: "relic/gift" }, words: { pic: "glyph:spin" },
    hints: { line: "Decks that win often mix two of these.", pic: "person/mentor" }, plan: { pic: "thing/kerb_book" },
  },
  how: HOW,
  plain: PLAIN,
  known: ["act", "fight", "hard-fight", "boss", "stash", "shop", "rest", "coin", "health", "energy"],
  shows: SHOWS,
  wordSigns: WORD_SIGNS,
  pages: PEOPLE,
  first: ["line", "land", "ride", "bar", "grip", "closing-in", "block"],
  wordGroups: [
    { id: "line", name: "Your line", words: ["line", "trick", "bar", "land", "ride", "decay", "stale", "round", "style"] },
    { id: "kinds", name: "The four kinds", words: ["spin", "grind", "hands", "flip"] },
    { id: "staying", name: "Staying on the board", words: ["block", "grip", "wipe-out", "closing-in", "energy", "health", "most-health"] },
    { id: "many", name: "Many symbols at once", words: ["ultimate", "seven-twenty", "god-trick", "last-rail", "dead-hang", "four-under", "hat-trick", "four-by-four", "emperors-own-groove", "eight-by-four"] },
    { id: "foes", name: "What foes do to you", words: ["grabbed", "roped", "whistled", "marked", "heckled", "shorthanded", "framed", "sand", "cue", "yanked", "up-late", "lantern", "oath", "interest"] },
    { id: "gods", name: "The dark gods", words: ["blessing", "debt", "daemon", "feat", "the-carver", "the-scab", "the-catch", "the-kick"] },
    { id: "cards", name: "On a card", words: ["exhaust", "pocket", "scry", "draw-pile", "discard-pile"] },
    { id: "map", name: "On the map", words: ["act", "spot", "fight", "hard-fight", "stash", "shop", "rest", "boss", "coin", "the-crowd", "skate-with-her"] },
  ],
  groups: GROUPS,
  groupOf,
  does: (id) => DOES.filter(([, re]) => re.test(textOf(id))).map(([what]) => what),
  // The owner, 2026-12-28 (BRIEF 5.237): what goes with what is hers to find out, so no piece's page has a row of it.
  goes: () => [],
  asks: ASKED,
  foes: FOES,
  beside: WAYS,
  unsaid: ["receiver"],
  everyday: ["v:more", "v:again"],
  fightLines,
  // What the hour does is told with its fight, which stands on the same page.
  lineIs: (line, id) => (id === "town_clock" && line.startsWith("Strikes the Hour: ") ? "tabled" : undefined),
  events, eventKinds, stops,
  signs, signLooks: SIGN_LOOKS,
};
