// What only a person can say of Last Train for its wiki (packages/wiki/src/entries-own.ts): each word said without the
// others, each foe in a sentence, what cards are about, how a turn goes. Everything the rules know is read from them.
//
// The owner, 2026-12-24, of words written for a player: "I don't know how that's supposed to play. I have no idea what
// this looks like mechanically." So a line says how it plays, the plain fact.

import type { GameState } from "../../../packages/core/src/index.ts";
import type { OwnEntries } from "../../../packages/wiki/src/entries-own.ts";
import type { Address, Row, Side } from "../../../packages/wiki/src/entries.ts";
import { game } from "../content/index.ts";
import { ACT2_FOES } from "../content/foes/act2.ts";
import { ACT3_FOES } from "../content/foes/act3.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, buildOf } from "../content/keys.ts";
import { FOE_CAR } from "../mechanics/train/foe-words/cars.ts";
import { relicRules } from "../mechanics/train/bolted.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { Feeds, Stuff } from "../mechanics/train/feeds.ts";
import { feedsOf } from "../mechanics/train/feeds.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN, flatActs } from "../mechanics/types.ts";
import { eventKinds, events, stops } from "./happenings.ts";

const { herd: HERD } = ACT3_FOES.night_herd.data;

const FOES: OwnEntries["foes"] = {
  heeler: {
    rule: "They take turns: while one bites your back carriage, the other goes for you. The first bite is on turn 2.",
    hint: "Your back carriage is whatever stands last when you end your turn. It needn't be your best one.",
    looks: "dog dogs corgi puppy boot blue heeler",
  },
  brand_hand: {
    rule: "He climbs onto your front carriage, and a carriage with somebody on it does nothing.",
    hint: "There is one of them on each end. Nobody stands in the middle.",
    looks: "goblin torch branding iron coat pole man cowboy",
  },
  brand_hand_rear: {
    rule: "He climbs onto your back carriage, and a carriage with somebody on it does nothing.",
    hint: "There is one of them on each end. Nobody stands in the middle.",
    looks: "goblin torch branding iron coat pole man",
  },
  yard_bull: {
    rule: "He shuts the gate on turn 2 and every third turn after: 1 Drag, so your last carriage does nothing.",
    hint: "Drag eats your train from the back. What stands there is up to you.",
    looks: "minotaur bull lantern guard bouncer",
  },
  fence_rider: {
    rule: "Three small ones, a move apart: every turn one goes for your front carriage, one for you, and one sits back.",
    hint: "None of them has much health. Two riders are better than three hurt ones.",
    looks: "goblin pony little horse pencil lance jockey",
  },
  rustler: {
    rule: "He jumps onto the carriage you coupled last, then hits the one he stands on.",
    hint: "The order you lay your cards in is yours to choose.",
    looks: "thief bandit red scarf crowbar sneaking",
  },
  cow_tipper: {
    rule: "He climbs onto your middle carriage, and two turns later he tips it off the train.",
    hint: "You have two turns. And some carriages do their best work as they go.",
    looks: "strongman ogre big green man striped moustache muscles",
  },
  notice_imp: {
    rule: "He climbs onto your third carriage. Then he bills you 3 for every loaded carriage on one turn, and hits you hard on the next.",
    hint: "Bill, big hit, bill, big hit. You always know which is next.",
    looks: "goblin posters glue paste broom paper imp",
  },
  gandy_dancer: {
    rule: "They take turns: Drag and a hit, a bigger hit, and a beat that makes them both hit 1 harder.",
    hint: "One dancer alone keeps poor time.",
    looks: "ogre big wrench crowbar spike pole worker rail",
  },
  rodeo_clown: {
    rule: "The clowns stand in the way: your carriages hit them before the rider behind them.",
    hint: "Your train can't see past a clown. You can.",
    looks: "clown barrel big shoes",
  },
  bronc_rider: {
    rule: "Every second turn he goes for the carriage that hit hardest in your last pass.",
    hint: "He comes for it on turns 2, 4 and 6. Which carriage hits hardest before that is up to you.",
    looks: "cowboy brown horse bucking",
  },
  brand_inspector: {
    rule: "He climbs onto your front carriage on turn 1 and every third turn after. The turn before he climbs again, he hits the one he stands on.",
    hint: "He is only interested in the front of your train.",
    looks: "detective magnifying glass sherlock coat",
  },
  ramrod: {
    rule: "On turn 2 and every third turn after he hits both ends of your train at once. On turn 3 he whistles for a Fence Rider. While one stands, he hits you twice instead of whistling.",
    hint: "The rider he calls has little health, and leaving it costs you twice.",
    looks: "preacher ram sheep lance boxing glove tall hat",
  },
  milk_train: {
    rule: "Every third turn it delivers one enormous hit.",
    hint: "It keeps to its timetable. Count to three.",
    looks: "milk churn little engine kettle train tank",
  },
  hangman: {
    rule: "Its Hook Car lifts off your back carriage every second turn, and the engine hits 1 harder for each one it holds.",
    hint: "The hook has a third of the engine's health, and it holds on only as long as it stands.",
    looks: "black train gothic locomotive steam engine cathedral boss act 1",
  },
  hook_car: {
    rule: "It takes your back carriage on turns 1, 3 and 5, and keeps each until it falls.",
    hint: "It isn't choosy. It takes whatever is last.",
    looks: "crane hook winch red",
  },
  model_one: {
    rule: "It does one thing: it hits you, 3 harder every turn, and later more than that.",
    hint: "Time is on its side, not on yours.",
    looks: "robot claws boiler arms machine",
  },
  rail_gang: {
    rule: "Drag on one turn, the sledgehammer on the next.",
    hint: "A Highball clears the Drag. The question is on which turn.",
    looks: "workers miners handcar hammers three goblins",
  },
  committee_man: {
    rule: "He goes for your front carriage on odd turns and for you on even ones. The Chair takes the other turns, for your third.",
    hint: "The front and the third are spoken for. Nobody has moved against the second.",
    looks: "gavel hammer judge fat politician monocle",
  },
  chair: {
    rule: "It goes for your third carriage on even turns and for you on odd ones. The Committee Man takes the other turns, for your front.",
    hint: "The front and the third are spoken for. Nobody has moved against the second.",
    looks: "armchair red chair old man seat throne",
  },
  wire_stringer: {
    rule: `It puts The Fence in your train's way, and every hit on The Fence costs you ${ACT2_FOES.fence.data.pricks} health, Block or no Block.`,
    hint: "It is the number of hits that hurts, not their size.",
    looks: "spider reel wire legs metal drum",
  },
  fence: {
    rule: `It never hits. It stands in the way, and each hit on it costs you ${ACT2_FOES.fence.data.pricks} health that no Block stops.`,
    hint: "It is the number of hits that hurts, not their size.",
    looks: "scarecrow coat hat barbed wire gate cloak",
  },
  repo_man: {
    rule: "He climbs onto your third carriage and hits it on turns 2, 4 and 6.",
    hint: "He has papers for number three, whatever it is.",
    looks: "goblin papers tools repossessor letter wrench",
  },
  bailiff: {
    rule: "On turns 1, 3 and 5 he takes 8 money if any of his hit reaches you.",
    hint: "Stop the whole of it and he takes nothing. One point through and he has the 8.",
    looks: "blue coat big policeman purse bag collection",
  },
  slag_ladle: {
    rule: "Each pour sets a carriage alight: it works twice next turn, and then it burns up.",
    hint: "A burning carriage is gone either way. It is worth asking how much you can get out of it first.",
    looks: "gravy boat sauce pot cauldron ladle bowl bucket fire",
  },
  tuba: {
    rule: "It sits on your back carriage, and on turn 3 and every second turn after it hits what it sits on.",
    hint: "It is loud, but it isn't the one keeping time.",
    looks: "tuba horn trumpet music band brass",
  },
  drum: {
    rule: "Every second turn it makes both of them hit 3 harder.",
    hint: "It has less than half the Tuba's health.",
    looks: "drummer band music marching",
  },
  cold_front: {
    rule: "It halves your Heat, and the carriage you coupled last sits out your next pass.",
    hint: "It does that on turns 1, 4 and 7. Half of nothing is nothing.",
    looks: "snowman ice cold umbrella winter snow",
  },
  model_two: {
    rule: "On turn 2 and every third turn after it rolls in from the front, through as many carriages as it takes to stop it.",
    hint: `Your Block meets it first, and then every carriage it goes through takes ${TRAIN_TUNING.hold} off it.`,
    looks: "steamroller rolling pin roller robot",
  },
  auditor: {
    rule: "He charges for every loaded carriage: 3 each, then two turns later 5 each.",
    hint: "He counts carriages. He doesn't ask what they do.",
    looks: "accountant abacus stool ladder beads math",
  },
  turntable: {
    rule: "On turn 2 and every third turn after it turns your train end for end.",
    hint: "Read your train backwards. Does it still work?",
    looks: "gramophone record player phonograph music",
  },
  company_town: {
    rule: "It builds models out of its own health until two stand. And every turn, building or not, it hits you and your back carriage.",
    hint: "Everything it builds, it pays for itself. So who is really hurt when a model falls?",
    looks: "town factory houses hamster wheel bus boss act 2",
  },
  town_model: {
    rule: "It stands in your train's way and hits 2 harder every turn it lives, and later more.",
    hint: "The Town mends one that is only scratched, out of its own health.",
    looks: "carriage cart buggy bone car",
  },
  outrider: {
    rule: "On turns 2, 4 and 6 it shoots your first blue carriage. If you have none, it shoots you.",
    hint: "Each of the three hunts one colour, and always the first of it from the front.",
    looks: "cowboy lasso horse rider rope",
  },
  outrider_white: {
    rule: "On turns 1, 3 and 5 it shoots your first white carriage. If you have none, it shoots you.",
    hint: "Each of the three hunts one colour, and always the first of it from the front.",
    looks: "cowboy lasso horse rider rope",
  },
  outrider_yellow: {
    rule: "On turns 2, 4 and 6 it shoots your first yellow carriage. If you have none, it shoots you.",
    hint: "Each of the three hunts one colour, and always the first of it from the front.",
    looks: "cowboy lasso horse rider rope",
  },
  tie_burner: {
    rule: "On turn 1 and every third turn after he sets your front carriage alight and puts 1 Drag on you. The turn after that he hits you with all he has.",
    hint: "What he sets alight is always the one in front. It needn't be your best one.",
    looks: "welder goggles torch fire mask",
  },
  coyote: {
    rule: `They leap onto your back carriage, and then onto the one that hit hardest. Beat one and the other goes mad: from then on each of its hits does ${ACT3_FOES.coyote.data.mad} more.`,
    hint: "Nobody goes mad if nobody is left.",
    looks: "fox wolf red scarf",
  },
  hound: {
    rule: "Every bite is harder for every hound that still stands. On turn 2 and every third turn after they bite hardest.",
    hint: "One hound fewer makes all the others weaker.",
    looks: "dog greyhound grey dog wolf",
  },
  night_rider: {
    rule: "A hit, then a lullaby in which he hits nobody, and then the big one. Both riders keep the same time.",
    hint: "On turns 2, 5 and 8 they both sing. The turn after, you'll want to be ready.",
    looks: "pyjamas nightcap sleep ghost horse nightgown",
  },
  night_herd: {
    rule: `If the herd falls it stampedes and you lose ${HERD.stampede} health. Beat everybody else, and ${HERD.spared} cows ride with you for the rest of the run.`,
    hint: "Your carriages leave them alone while another foe stands. A hit on every foe doesn't.",
    looks: "cows santa hats sleepy christmas",
  },
  vulture: {
    rule: "It is in the air: a card you play does only half to it. Now and then one carries off the carriage that gained the most Block, and the turn after that it hits hardest.",
    hint: "From your hand you only ruffle it. What else have you got that hits?",
    looks: "bird buzzard knife fork napkin",
  },
  mail_engine: {
    rule: "It hits you every turn and does nothing else. Every second hit is the big one.",
    hint: "It is the plain one. Look at what the other two do for each other.",
    looks: "present gift wrapped train ribbon parcel",
  },
  gun_car: {
    rule: "It hits three times, then twice, so any Strength it is given counts on every shot.",
    hint: "Ask who is giving it the Strength.",
    looks: "cannon gift ribbon gun present",
  },
  mail_van: {
    rule: "It never hits you. On one turn it stops your third carriage, so that it sits out your next pass; on the next it makes every foe 2 stronger.",
    hint: "It is the quiet one of the three, and the other two hit harder for it.",
    looks: "present box parcel gift wagon",
  },
  drover: {
    rule: "They ride in the smoke: you don't see their next move until something hits them that turn.",
    hint: "Their order never changes. Count, and the smoke hides nothing.",
    looks: "three riders skeleton smoke fog horses",
  },
  trestle_foreman: {
    rule: "He hits you every turn, while his two Sawyers cut off your back carriages every second one.",
    hint: "The saws only bite on a train that stands still.",
    looks: "saw sawhorse old man carpenter",
  },
  sawyer: {
    rule: "On turns 1, 3 and 5 it cuts off your back carriage, unless you Highball that turn.",
    hint: "It doesn't cut on even turns. You can save the lever for the odd ones.",
    looks: "beaver wood teeth",
  },
  hangmans_widow: {
    rule: "Her two hooks take turns at your back carriage, and she hits 1 harder for each one they hold.",
    hint: "Something goes from the back every turn. Better you choose what.",
    looks: "lady black dress veil widow feathers woman",
  },
  her_hook: {
    rule: "It takes your back carriage every second turn and keeps it until it falls.",
    hint: "All it holds, it holds only while it stands.",
    looks: "crane spool thread winch red needle",
  },
  devil: {
    rule: "He makes two moves a turn: a hit and 1 Drag on one turn, and on the next he destroys the carriage that hit hardest, hits you and hides behind Block.",
    hint: "He always goes for the best thing you have. Have more than one.",
    looks: "devil satan horse rider boss final act 3",
  },
  devil_aboard: {
    rule: "From his second turn on he destroys the carriage he stands on, climbs onto the next one ahead, and hits you. On your front carriage there is no next one, and he hits you once more instead.",
    hint: "Every carriage between him and the cab is one more turn.",
    looks: "devil satan coat whip boss final second",
  },
};

const PLAIN: OwnEntries["plain"] = {
  play: "Use the card now. It does its upper line once, and you will draw it again later.",
  couple: "Put the card on your train instead. From then on it does its lower line every turn, by itself, and never costs you anything again.",
  lay: "Move a card from your hand onto an empty place on the train. You can still take it back until you end your turn.",
  pass: "Once every turn, just after you draw, your whole train goes to work: each card on it does its lower line, from the front to the back.",
  activate: "A card on your train does its lower line. It costs nothing.",
  repeat: "A card on your train does its lower line again in the same turn.",
  carriage: "One place on your train. It holds one card, and that card works for you every turn.",
  train: "Your engine and everything behind it. You build it anew in every fight, one card at a time.",
  loaded: "There is a card on that place of the train.",
  "sit-out": "A card on your train misses its turn to work.",
  heat: "Steam you save up. Some cards make it, others use it up for something bigger. What you don't use is still there next turn.",
  drag: "The last cards on your train do nothing. With 1, only the last one; with 3, the last three. It stays until you do something about it.",
  highball: "Pull the lever for 1 energy as you end your turn, and your whole train goes to work once more. It leaves you some burnt coal to deal with later.",
  "wide-open": "Pull the lever all the way for 3 energy. Your train catches fire and does the work of two, now and next turn. Then it is gone.",
  alight: "That card on your train is on fire. It works twice each time instead of once, and at the end of your next turn it is gone.",
  "cows-aboard": "Cows riding on a card of your train. Each one makes every damage and every shield number on it 1 bigger.",
  cinder: "A piece of burnt coal among your cards. You can't use it, and if it is still in your hand when your turn ends it burns you for 2.",
  "ash-pan": "Where burnt coal waits. When your cards are shuffled it all goes in with them, and you draw it again.",
  "dead-carriage": "A useless card on a place of your train. It does nothing, but a foe that goes for that place gets it instead of a good one.",
  "knocked-loose": "That card is off your train. You will draw it again and can put it back.",
  uncouple: "Take a card off your train and back into your hand.",
  block: "A shield for this turn. It takes the hits meant for you and for your train, and what is left of it is gone when your next turn starts.",
  energy: "What you spend to use cards. You get 3 every turn, and you can't save them.",
  "extra-card": "Any card you draw after the first five of your turn.",
  upgraded: "The better version of a card, for the rest of the run. It has a plus.",
  exposed: "Every hit on this foe does half as much again.",
  shaken: "This foe's hits do a quarter less.",
  grit: "This foe hits that much harder with every hit, for the rest of the fight.",
  intent: "The signs over a foe say what it will do when you end your turn.",
  aim: "The foe your train shoots at. Press another one to change it, as often as you like, for nothing.",
  "in-the-way": "This foe stands in front of the others. Your train has to get through it first; a card you throw yourself goes past.",
  aboard: "A foe standing on your train. The card under its feet does nothing until you beat it.",
  ahead: "A foe on the track in front of you. Most of that kind stop your last carriages.",
  alongside: "A foe riding beside you. That kind goes for you, or for something on your train.",
  smoke: "You can't see what this foe is about to do until something hits it.",
  "front-carriage": "The first card on your train, right behind the engine.",
  "back-carriage": "The last card on your train. A lot of foes go for this one.",
  "third-carriage": "The third card on your train, counted from the engine.",
  "middle-carriage": "The card halfway along your train.",
  "carriage-ahead": "Ahead is the next card towards the engine, behind is the next one away from it.",
  fitting: "Something for your train that you keep for the whole run. It works by itself.",
  rider: "Somebody who climbs aboard for the rest of the run. Each rider brings one more carriage, and helps you in a way of their own.",
  deck: "All the cards you own.",
  "draw-pile": "The cards you haven't drawn yet. When it is empty, the cards you used are shuffled and become the new one.",
  "discard-pile": "The cards you have used. They come round again.",
  health: "When yours is gone the run is over. It carries over from fight to fight.",
  "next-turn": "It isn't lost. It is waiting for you when your next turn starts.",
  "start-of-turn": "Your shield goes, you get 3 energy and five cards, and your train works once.",
  "end-of-turn": "The cards you put on the train start working, the lever does its part, your hand goes, and then the foes move.",
  hook: "It lifts the last card off your train and keeps it until you beat whoever holds it.",
  colour: "What a card is mostly for: blue hits, white shields or works the train, yellow makes steam, green gives cards and energy, lilac burns, pink is cows.",
  berth: "A bed for one card: it is already on your train when a fight starts.",
  "bill-of-sale": "What the Devil's help costs. When Act 3 starts he takes the card it hangs on, and a place of your train with it.",
  unknown: "You find out what it is when you get there, and then you choose.",
};

const FIRST: readonly string[] = ["play", "couple", "carriage", "pass", "block", "energy", "heat", "drag", "highball", "alight", "cinder", "cows-aboard"];

const WORD_GROUPS: OwnEntries["wordGroups"] = [
  { id: "your-turn", name: "Your turn", words: ["play", "couple", "lay", "energy", "block", "deck", "draw-pile", "discard-pile", "extra-card", "next-turn", "start-of-turn", "end-of-turn", "upgraded", "colour"] },
  { id: "your-train", name: "Your train", words: ["train", "carriage", "locomotive", "caboose", "pass", "activate", "repeat", "swap", "loaded", "sit-out", "drag", "cows-aboard", "knocked-loose", "uncouple", "aim"] },
  { id: "fire-and-steam", name: "Fire and steam", words: ["heat", "highball", "wide-open", "alight", "cinder", "ash-pan", "dead-carriage"] },
  { id: "which-carriage", name: "Which carriage", words: ["front-carriage", "back-carriage", "third-carriage", "middle-carriage", "carriage-ahead", "coupled-last", "hit-hardest", "carriage-short"] },
  { id: "foes", name: "Foes", words: ["intent", "health", "grit", "exposed", "shaken", "ahead", "alongside", "aboard", "in-the-way", "smoke", "hook", "model"] },
  { id: "the-run", name: "The run", words: ["map", "fight", "hard-fight", "boss", "pick-up", "rider", "wreck", "water", "shop", "unknown", "fitting", "berth", "money", "bill-of-sale", "hard"] },
];

const WORD_SIGNS: OwnEntries["wordSigns"] = {
  play: "act",
  couple: "couple",
  lay: "couple",
  energy: "energy",
  block: "guard",
  deck: "deck",
  "draw-pile": "draw",
  "discard-pile": "discard",
  upgraded: "upgrade",
  carriage: "flatcar",
  train: "flatcar",
  pass: "whistle",
  drag: "drag",
  "cows-aboard": "cows",
  heat: "heat",
  highball: "highball",
  "wide-open": "fire",
  alight: "light",
  cinder: "cinder",
  "ash-pan": "cinder",
  grit: "grit",
  exposed: "exposed",
  shaken: "shaken",
  ahead: "ahead",
  alongside: "alongside",
  aboard: "aboard",
  "in-the-way": "in-the-way",
  smoke: "unread",
  hook: "hook",
  model: "build",
  "hard-fight": "elite",
  boss: "last",
  water: "water",
  shop: "shop",
  unknown: "unknown",
  fitting: "relic",
  berth: "berth",
  money: "gold",
  health: "health",
  aim: "aim",
  "sit-out": "freeze",
  intent: "hit",
  "back-carriage": "cut",
};

const GROUPS: OwnEntries["groups"] = [
  { id: "firebox", name: "Firebox", line: "Make steam, spend it on something heavy." },
  { id: "works", name: "The Works", line: "Make a carriage work again, and again." },
  { id: "dining", name: "Dining Car", line: "Draw more, and get paid for it." },
  { id: "ash", name: "Ash", line: "Burn the coal before it burns you." },
  { id: "bullbar", name: "Bull Bar", line: "So much Block that it is a weapon." },
  { id: "wreckers", name: "Wreckers", line: "Carriages worth most as they go." },
  { id: "herd", name: "The Herd", line: "Cows aboard make every number bigger." },
  { id: "tools", name: "Tools", line: "Good on any train." },
  { id: "starter", name: "You start with these", chip: "Starters", line: "Five of each." },
  { id: "junk", name: "Dead weight", chip: "Junk", line: "Nobody asked for these." },
];

const PLANS: OwnEntries["plans"] = [
  { name: "Firebox", group: "firebox", text: ["Make [[t:heat|steam]] at the front of the train and spend it at the back, all in one [[t:pass|pass]].", "Steam with nothing to spend it on does nothing at all."], begins: ["c:coal_shovel", "c:bellows", "c:steam_hammer"] },
  { name: "The Works", group: "works", text: ["Carriages that make other carriages [[t:repeat|work again]], and carriages that grow each time somebody does.", "Where a card stands matters more here than anywhere."], begins: ["c:trip_hammer", "c:ratchet", "c:double_shift"] },
  { name: "The Herd", group: "herd", text: ["Every [[t:cows-aboard|cow aboard]] makes every number on that carriage 1 bigger. Give them to one that strikes often.", "If that carriage goes, the cows move next door."], begins: ["c:cowhand", "c:cattle_car", "c:buckshot"] },
  { name: "Ash", group: "ash", text: ["Pull the [[t:highball|lever]] all the time, and burn the [[t:cinder|coal]] it leaves before it burns you.", "Without something that burns it, the coal fills your hand."], begins: ["c:slag_shot", "c:clinkers_rake", "c:ash_hopper"] },
  { name: "Bull Bar", group: "bullbar", text: ["Pile up so much [[t:block|Block]] that you can throw it at somebody.", "Foes hit harder every turn. A wall that only stands there loses."], begins: ["c:cowcatcher", "c:bull_bar", "c:cow_tipping"] },
  { name: "Wreckers", group: "wreckers", text: ["Carriages that go off as they are [[t:knocked-loose|destroyed]], whoever does it. You, for instance.", "The card comes round again, but you pay to lay it again."], begins: ["c:powder_car", "c:kerosene", "c:scrap_heap"] },
  { name: "Dining Car", group: "dining", text: ["Draw more than your five cards, and get something for [[t:extra-card|every extra one]].", "A full hand still needs energy."], begins: ["c:mail_car", "c:milk_run", "c:whistle_stop"] },
];

const MISTAKES: OwnEntries["mistakes"] = [
  { head: "Throwing every card", text: "A [[c:headbutt|Headbutt]] hits for 6 once, or for 2 every time your train works. Two turns later they are even, and the one on the train is still going.", pic: "c:headbutt" },
  { head: "Steam behind the hammer", text: "Your train works from the front to the back. [[t:heat|Heat]] made behind the card that spends it comes a turn too late.", pic: "c:coal_shovel" },
  { head: "Pulling the lever every turn", text: "A [[t:highball|Highball]] drops a [[t:cinder|Cinder]] into your [[t:ash-pan|ash pan]] for every carriage that worked in it. They come back when you shuffle, and each one you draw takes the place of a card.", pic: "c:cinder" },
  { head: "Wide open too early", text: "It burns the whole train by the end of your next turn. It is for ending a fight, or for a train you can spare.", pic: "c:rolling_blaze" },
  { head: "Blocking only for yourself", text: "Your [[t:block|Block]] guards the train too. If any of a hit gets past it, the whole carriage is gone.", pic: "c:brace" },
  { head: "Waiting", text: "Nearly every foe hits harder with each move it makes. Sitting behind Block only puts it off.", pic: "c:buffer_stop" },
  { head: "Never moving the sight", text: "Your train shoots at the weakest foe until you say otherwise. Press another one, whenever you like, for nothing.", pic: "c:semaphore" },
  { head: "Leaving a foe on board", text: "The carriage under its feet does nothing, not even in a Highball, until you beat it.", pic: "c:get_off_my_train" },
  { head: "Riding past a Pick-up", text: "There are two in every act. Each brings one more carriage for the rest of the run, up to eight.", pic: "s:pick-up" },
  { head: "Free to play, not to lay", text: "A card that costs 0 to play still costs 1 to put on the train.", pic: "c:handful_of_coal" },
];

const HOW: OwnEntries["how"] = {
  turn: [
    { head: "Look what is coming", text: "The signs over a foe say what it does when you end your turn: whom it hits, and for how much.", shows: ["glyph:hit", "glyph:car-hit", "e:yard_bull"] },
    { head: "Throw a card", text: "You have five cards and 3 [[t:energy|energy]]. Pull one onto a foe and it does its upper line, [[t:play|Play]], once.", shows: ["c:headbutt", "glyph:act"] },
    { head: "Or put it on the train", text: "Put it on an empty [[t:carriage|carriage]]. Now it does its lower line, [[t:couple|Couple]], every turn, for nothing.", shows: ["c:headbutt", "glyph:couple"] },
    { head: "End your turn", text: "What you put on the train works once, straight away. Then the foes move.", shows: ["glyph:flatcar"] },
    { head: "The train goes to work", text: "Every turn begins with a [[t:pass|pass]]: each carriage does its lower line, from the front to the back.", shows: ["glyph:whistle"] },
    { head: "Or pull the lever", text: "For 1 energy the whole train goes once more before the foes move: a [[t:highball|Highball]]. It drops burnt coal into your [[t:ash-pan|ash pan]], a [[t:cinder|Cinder]] for every carriage that worked, and it comes back when you shuffle.", shows: ["glyph:highball", "c:cinder"] },
  ],
  hard: [
    { head: "They want your train", text: "Foes go for the first carriage, the last, the best. Your [[t:block|Block]] guards them all.", shows: ["glyph:car-hit"] },
    { head: "They slow you down", text: "[[t:drag|Drag]] stops your last carriages. A Highball shakes it off.", shows: ["glyph:drag"] },
    { head: "They get stronger", text: "Most hit harder with every move. A long fight is a lost one.", shows: ["glyph:grit"] },
  ],
  run: [
    { head: "Take the line you like", text: "The map shows what every stop of the act is, but for the question marks. You take one stop a day.", shows: ["s:fight", "s:shop", "s:water", "s:unknown"] },
    { head: "Win, and take a card", text: "You heal a little, get some money, and take one of three cards. Or none.", shows: ["glyph:gold", "glyph:deck"] },
    { head: "Three acts, three bosses", text: "Each act ends with a boss. After it you heal all you have lost. Beat the third, and you have won the run.", shows: ["glyph:last"] },
  ],
};

const LOOKS: OwnEntries["looks"] = {
  "r:big_stack": "chimney funnel smokestack",
  "r:brass_boiler": "gas bottle cylinder yellow",
  "r:pressure_gauge": "dial clock meter",
  "r:spark_arrestor": "cage flame grid",
  "r:asbestos_gloves": "gloves hands",
  "r:coal_scuttle": "coal bucket",
  "r:loose_screw": "screw bolt",
  "r:dinner_triangle": "triangle bell",
  "r:fire_bucket": "bucket water",
  "r:nose_ring": "bull nose ring",
  "r:crash_helmet": "helmet hat cow",
  "r:salt_lick": "pink cow salt statue",
  "r:sand_dome": "palm tree beach sand",
  "r:hay_bale": "hay present gift",
  "r:turnstile": "playground slide",
  "r:ticket_roll": "toilet paper tickets green",
  "r:cab_lantern": "lamp lantern light",
  "r:brass_bell": "bell cowbell front",
  "r:swing_coupling": "hook spanner arm",
  "r:flying_switch": "paper plane arrow wing",
  "r:bigger_whistle": "whistle pipes organ",
  "r:ash_pan": "grill brazier tray",
  "r:calf_bell": "small bell pink bow rattle",
  "r:steam_dome": "kettle coffee pot dome",
  "r:time_clock": "cuckoo clock cow",
  "r:clinkers_cap": "jester hat cap striped",
  "r:shock_absorber": "spring stool cushion",
  "r:horn_caps": "boxing gloves horns blue",
  "r:salvage_hook": "hook pulley",
  "r:iron_couplings": "rings wedding two",
  "r:old_flatcar": "wooden cart carriage more",
  "r:cow_magnet": "magnet horseshoe",
  "r:grease_gun": "gun oil",
  "r:superheater": "radiator blue cape",
  "r:mailbag": "bag letters udder post",
  "r:fireproof_paint": "paint tin pot brush",
  "r:open_gate": "gate fence cow shape",
  "r:fourth_stomach": "hot water bottle dog tags second chance",
  "r:first_class_berth": "bed bunk sleeper",
  "r:long_siding": "track rails boxcars",
  "r:straight_through_firebox": "barbecue grill fire",
  "r:company_time": "alarm clock red",
  "r:gravity_yard": "playground slide",
  "r:devils_own_coal": "ring box diamond coal",
  "r:express_ticket": "ticket",
  "r:herd_bull": "three headed bull statue pink",
};

// ---- what the rules know, as the wiki asks for it -----------------------------------------------------------------------

const isCard = (id: string): id is CardKey => (CARD_KEYS as readonly string[]).includes(id);
const actsOf = (id: CardKey) => flatActs([...KINDS[id].played[0], ...KINDS[id].coupled[0]]);

/** The two halves of a card, as its face has them: "Play: … Couple: …", "Play or couple: …". */
function sides(text: string): readonly Side[] {
  const both = text.match(/^(Play or couple|Play for \d+, or couple for \d+): ([\s\S]*)$/);
  if (both !== null) return [{ side: both[1]!, text: both[2]! }];
  const two = text.match(/^Play: ([\s\S]*?) ?Couple(?: for (\d+))?: ([\s\S]*)$/);
  if (two === null) return [{ text }];
  return [{ side: "Play", text: two[1]! }, { side: "Couple", ...(two[2] === undefined ? {} : { cost: two[2] }), text: two[3]! }];
}

/** What a card does, by the words a player looks for it with. */
function does(id: string): readonly string[] {
  if (!isCard(id)) return [];
  const acts = actsOf(id);
  const has = (...what: readonly string[]): boolean => acts.some((a) => what.includes(a.do));
  const all = acts.some((a) => a.do === "hit" && "to" in a && a.to === "all");
  return Object.entries({
    damage: has("hit"), "every foe": all, block: has("block"), "makes heat": has("heat"), draw: has("draw"), energy: has("energy"), cows: has("cows"), "activates again": has("activate", "swap"),
    "makes cinders": has("throw"), "burns cinders": has("burn"), "weakens foes": has("flag", "rattle"),
  }).flatMap(([what, yes]) => (yes ? [what] : []));
}

/** What a thing makes or uses, and what then goes with it. */
const STUFF: Readonly<Record<Stuff, { readonly makes: string; readonly uses: string }>> = {
  heat: { makes: "It makes Heat. These use it", uses: "It uses Heat. These make it" },
  cinders: { makes: "It makes Cinders. These burn them", uses: "It burns Cinders. These make them" },
  wrecks: { makes: "It takes a carriage off. These gain by that", uses: "It gains when a carriage goes. These take one off" },
  repeats: { makes: "It makes a carriage work again. These grow by it", uses: "It grows with every repeat. These make them" },
  block: { makes: "It gains Block. These use it", uses: "It uses your Block. These gain it" },
  cows: { makes: "It puts cows aboard. These are better for it", uses: "It is better for cows aboard. These bring them" },
  draws: { makes: "It draws cards. These gain by that", uses: "It gains by extra cards. These draw them" },
};
const FEEDS: ReadonlyMap<Address, Feeds> = new Map<Address, Feeds>([
  ...CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter").map((k) => [`c:${k}`, feedsOf([...KINDS[k].played[0], ...KINDS[k].coupled[0]])] as const),
  ...Object.values(game.content.relics).map((r) => [`r:${r.id}`, feedsOf(relicRules(r))] as const),
]);
const groupAt = (to: Address): string | undefined => (to.startsWith("c:") && isCard(to.slice(2)) ? buildOf(to.slice(2) as CardKey) : undefined);

/** What goes with a card or a fitting: those that use what it makes, then those that make what it uses, its own kind of train first. */
function goes(to: Address): readonly Row[] {
  const mine = FEEDS.get(to);
  if (mine === undefined) return [];
  const near = (x: Address): number => (groupAt(x) === undefined ? 1 : groupAt(x) === groupAt(to) ? 0 : 2);
  const row = (head: string, side: "makes" | "uses", s: Stuff): Row => ({ head, with: [...FEEDS].filter(([x, f]) => x !== to && f[side].includes(s)).map(([x]) => x).sort((a, b) => near(a) - near(b)).slice(0, 5) });
  return [...mine.makes.map((s) => row(STUFF[s].makes, "uses", s)), ...mine.uses.map((s) => row(STUFF[s].uses, "makes", s))].filter((r) => r.with.length > 0).slice(0, 3);
}

const AIMS = {
  front: "your front carriage", back: "your back carriage", third: "your third carriage", middle: "your middle carriage", newest: "the one you coupled last", best: "the one that hit hardest",
  blue: "your first blue one", white: "your first white one", yellow: "your first yellow one", money: "your money", heat: "your Heat", all: "every loaded carriage", order: "the order of your train",
} as const;
const AT: Readonly<Record<string, keyof typeof AIMS>> = {
  [FOE_CAR.front]: "front", [FOE_CAR.rear]: "back", [FOE_CAR.third]: "third", [FOE_CAR.middle]: "middle", [FOE_CAR.newest]: "newest", [FOE_CAR.hardest]: "best", [FOE_CAR.blue]: "blue", [FOE_CAR.white]: "white", [FOE_CAR.yellow]: "yellow",
};
const BY_SIGN: Readonly<Record<string, keyof typeof AIMS>> = { pull: "best", cut: "back", hook: "back", rob: "money", halve: "heat", turn: "order" };

/** The smoke over a foe lifts once something hits it in the turn: here, over all of them (mechanics/train/foes.ts `smoked`). */
function unhidden(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const { enc } = s.screen;
  const train = enc.mech?.[TRAIN] as unknown as TrainState | undefined;
  if (train === undefined) return s;
  const hit: TrainState = { ...train, turn: { ...train.turn, hitFoes: enc.enemies.map((e) => e.uid as unknown as number) } };
  return { ...s, screen: { ...s.screen, enc: { ...enc, mech: { ...enc.mech, [TRAIN]: hit as unknown as NonNullable<typeof enc.mech>[string] } } } };
}

/** The place each act's foes stand in, by its art key (client/scene.tsx `BACKDROPS`). */
const GROUND: Readonly<Record<number, string>> = { 1: "bg/low_country/line", 2: "bg/steerworks/flats", 3: "bg/over_the_moon/trestles" };

const WHAT = { relic: ["fitting", "fittings"], upgraded: "Upgraded", money: "money", other: "to the train" } as const;

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  alight: "c:powder_car", cinder: "c:cinder", carriage: "c:coal_shovel", lay: "c:rivet_gun", drag: "e:yard_bull", highball: "c:open_her_up", heat: "c:coal_shovel", repeat: "c:trip_hammer", block:
  "c:brace", "knocked-loose": "c:dead_mans_switch", intent: "e:heeler", activate: "c:stokers_pride", "wide-open": "c:runaway_boiler", "cows-aboard": "c:cowhand", aboard: "e:rustler", aim:
  "c:semaphore", hook: "e:hook_car", exposed: "c:cattle_prod", pass: "c:bellows", "sit-out": "c:emergency_brake", "next-turn": "c:handful_of_coal", uncouple: "c:cut_loose", "in-the-way":
  "e:rodeo_clown", grit: "c:raise_the_steaks", "dead-carriage": "c:cinder", energy: "c:well_done", couple: "c:headbutt", boss: "e:hangman", shaken: "c:steam_whistle", swap: "c:coupling_rod", loaded:
  "c:perpetual_mootion", upgraded: "c:tune_up", "front-carriage": "c:ratchet", "back-carriage": "c:buffer_stop", "extra-card": "c:milk_run", money: "c:train_robbery", water: "s:water", shop: "s:shop",
  fight: "s:fight", "hard-fight": "s:hard-fight", unknown: "s:unknown", "pick-up": "s:pick-up", wreck: "s:wreck", "bill-of-sale": "v:deal",
};

export const entries: OwnEntries = {
  say: {
    ...WHAT,
    acts: game.content.acts.map((a) => ({ name: (a as { readonly name?: string }).name ?? `Act ${a.act}`, ground: GROUND[a.act]! })),
    rarities: { fence: "shop" },
    relicHow: { common: "In hard fights, wrecks and shops.", uncommon: "In hard fights and shops, and under a wreck.", rare: "The same places, less often.", boss: "Only a boss has them. Most take something, too.", fence: "Only in shops." },
    helper: { name: "Clinker", pic: "char/stoker/idle" },
    examples: ["why did my carriage burn", "a name, a number, a word", "snowman", "most carriages", "16 damage", "what does Drag do", "beaver"],
  },
  sections: {
    how: { pic: "char/player/idle" },
    cards: { pic: "c:cowhand" },
    foes: { pic: "e:yard_bull" },
    relics: { name: "Fittings", pic: "r:nose_ring" },
    events: { name: "Events", line: "Where the line can stop, and what you find there.", pic: "char/villain/idle" },
    words: { pic: "glyph:heat" },
    hints: { line: "Most good trains are about one of these, with a little of another.", pic: "char/stoker/idle" },
    plan: { pic: "glyph:flatcar" },
  },
  how: HOW,
  plain: PLAIN,
  shows: SHOWS,
  first: FIRST,
  wordGroups: WORD_GROUPS,
  wordSigns: WORD_SIGNS,
  groups: GROUPS,
  groupOf: (id) => (isCard(id) ? buildOf(id) : "junk"),
  sides,
  does,
  goes,
  without: { "c:boxcar": "an empty boxcar is no card of a deck: it stands on the train at the start of some fights" },
  looks: LOOKS,
  foes: FOES,
  unhidden,
  aims: AIMS,
  aimOf: ({ sign, at }) => (at === undefined ? BY_SIGN[sign] : AT[at]),
  later: (line) => /the fight isn't over|the fight goes on/.test(line),
  events,
  eventKinds,
  stops,
  questionsOn: { "u:train.cars": "t:carriage", "u:train.end": "t:fight" },
  beside: { "e:brand_hand": "at the front", "e:brand_hand_rear": "at the back" },
  plans: PLANS,
  mistakes: MISTAKES,
};
