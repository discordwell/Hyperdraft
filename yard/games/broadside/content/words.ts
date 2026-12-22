// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads.

import type { EVENTS } from "./events.ts";
import type { Moment } from "./numbers.ts";
import type { DriverWords, FightWords, ItemWords, RoadsideWords } from "../fight/index.ts";
import { K } from "../fight/numbers.ts";
import type { RunWords } from "../rules/run-verbs.ts";
import type { Begin } from "../rules/types.ts";
import type { Phrases } from "../rules/verbs.ts";

const many = (n: number, one: string, more = `${one}s`): string => (n === 1 ? `a ${one}` : `${n} ${more}`);
const nth = (n: number): string => ["", "", "second", "third", "fourth", "fifth", "sixth"][n] ?? `${n}th`;
/** "After a fight", "After every third fight". */
const after = (what: string) => (every: number): string => (every === 1 ? `After ${/^[aeiou]/.test(what) ? "an" : "a"} ${what}` : `After every ${nth(every)} ${what}`);
const when = (what: string) => (every: number): string => (every === 1 ? `When you ${what}` : `Every ${nth(every)} time you ${what}`);

// ---------------------------------------------------------------------------
// The verbs of the run.

/** How the next fight begins, by name, and what that is. */
export const BEGIN_WORDS: Readonly<Record<Begin, { readonly title: string; readonly line: string; /** Beside its picture, on the price tag. */ readonly tag: string }>> = {
  tailed: { title: "Tailed", line: "In the next fight there is one more driver, right behind you", tag: "Next fight: +1 driver behind you" },
  wrongWay: { title: "Wrong way", line: "In the next fight you are in their lane, and they honk half again as hard", tag: "Next fight: honks ×1.5" },
  cold: { title: "Cold engine", line: "In the next fight your top speed is 5", tag: "Next fight: top speed 5" },
  noBrakes: { title: "No brakes", line: "In the next fight only a card at the wheel slows you down", tag: "Next fight: only the wheel slows you" },
  seen: { title: "They saw you", line: "In the next fight everybody is there already, and a quarter tougher", tag: "Next fight: all there at once, +25% hull" },
  deaf: { title: "Ringing ears", line: "In the next fight every driver starts with half its hull", tag: "Next fight: drivers at half hull" },
  late: { title: "Late", line: "Gloria misses her first turn in the last fight", tag: "Last fight: Gloria misses a turn" },
};

/** What a choice promises, by the stop it promises. */
const PROMISES: Readonly<Partial<Record<keyof typeof EVENTS, string>>> = {
  lemonadeTwo: "You'll see them again", tugboatsTwo: "You'll see them again", bagTwo: "You'll see him again", letter: "You'll hear more about it",
  beach: "You'll see her again", newlywedsTwo: "You'll see them again", sea: "You'll see how he likes it", house: "You'll see if it gets there",
};

/** What a price tag at a stop says beside its picture: a number or a name, and at most a few words under it. */
export const TAG_WORDS = {
  hull: "hull", hullMax: "max hull", all: "All", allOf: "your hull repaired", deck: "into your deck", leaves: "leaves your deck", stays: "stays in your deck",
  fight: "A fight now", fightOf: "win it first", oneOf: "1 of 3", cards: (rarity: string | null) => `${rarity === null ? "" : `${rarity} `}cards`, salvage: "cards you left behind, tuned up",
  some: (n: number) => `${n} card${n === 1 ? "" : "s"}`, out: "thrown out", tuned: "tuned up", later: "Later", promise: (id: string) => PROMISES[id as keyof typeof EVENTS] ?? "You'll see them again",
} as const;

export const RUN_WORDS: RunWords = {
  gold: (n) => `Get ${n} coins`,
  pay: (n) => `Pay ${n} coins`,
  heal: (n) => `Repair ${n}`,
  repair: (percent) => (percent === 0 ? "Repairs nothing" : percent === 100 ? "Repair all your hull" : `Repair ${percent}% of your hull`),
  hurt: (n) => `Lose ${n} hull`,
  hullMax: (n) => (n > 0 ? `Get ${n} max hull` : `Lose ${-n} max hull`),
  card: (name, n, up) => (n > 1 ? `${n} ${name} cards go into your deck` : `${name}${up ? ", tuned up," : ""} goes into your deck`),
  lose: (name) => `${name} leaves your deck`,
  stays: (name) => `${name} stays in your deck`,
  salvage: () => "Get back one of three cards you left behind, tuned up",
  next: (how) => BEGIN_WORDS[how].line,
  promise: (id) => PROMISES[id as keyof typeof EVENTS] ?? "You'll see them again",
  remove: (n) => `Throw out ${many(n, "card")}`,
  upgrade: (n) => `Tune up ${many(n, "card")}`,
  copy: (n) => `Copy ${many(n, "card")}`,
  draft: (rarity) => `Take one of three ${rarity === null ? "" : `${rarity} `}cards`,
  artifact: () => "Find a souvenir",
  gain: (name) => `Get the ${name.replace(/^The /, "")}`.replace("Get the His", "Get His").replace("Get the Forty", "Get Forty"),
  fight: (rank) => (rank === "hard" ? "Win a hard fight now" : "Win a fight now"),
  offer: (n) => `Fights offer ${Math.abs(n) === 1 ? "one" : Math.abs(n)} ${n > 0 ? "more" : "less"} card`,
  price: (percent) => `Gas stations cost ${Math.abs(percent)}% ${percent < 0 ? "less" : "more"}`,
  repairs: (percent) => (percent <= -100 ? "Garages cannot repair the hull" : `Garages repair ${Math.abs(percent)}% ${percent < 0 ? "less" : "more"}`),
};

// ---------------------------------------------------------------------------
// The verbs of the fight. "It" is the ship that is honked at.

const times = (n: number): string => (n === 2 ? "twice" : `${n} times`);
const harder = (n: number): string => (n === 2 ? "double" : n === 3 ? "triple" : `${n} times as hard`);

export const FIGHT_WORDS: FightWords = {
  hit: (n, by) => (by === 1 ? `Hits for ${n}` : `Hits for ${n}, ${times(by)}`),
  near: (by) => `Door to door it hits ${harder(by)}`,
  tally: (n) => `${n} more for each ship you passed before it`,
  wait: (n) => `${n} more for each turn it waited here`,
  spill: (n) => `${n} more for each card at the wheel`,
  run: (by) => `Hits for as far as you have driven this turn${by === 1 ? "" : `, ${times(by)}`}`,
  drill: (n) => `Each hit makes all your honks ${n} louder this fight`,
  again: (always) => (always ? "Always honks twice" : "Honks again if both sides honked"),
  push: (n) => `Shoves it ${n}`,
  along: (n) => `Shoves it ${n} the way you are driving`,
  nudge: (n) => `Your small horns shove ${n}`,
  crash: (by) => `If it crashes, that hits ${harder(by)}`,
  pile: (n) => `Each crash it makes adds ${n} for each space to every later crash this fight`,
  spin: (all) => (all ? "Turns every ship you pass right round, and its course too" : "Turns the first ship you pass right round, and its course too"),
  burst: (n) => `Where your drive ends, it shoves every ship within ${K.NEAR} away by ${n}`,
  heavy: (n) => `Stays. Everything you shove goes ${n} farther`,
  save: (by) => `Stays. What your bumpers stop is added to your next honk${by === 1 ? "" : `, ${times(by)}`}`,
  stare: (n) => `Draw ${many(n, "card")} for each driver that aims at you`,
  more: {
    aims: (n, alone) => (alone ? `Hits for ${n} for each driver that aims at you` : `${n} more for each driver that aims at you`),
    loaded: (n, alone) => (alone ? `Hits for ${n} for each card loaded in your ship` : `${n} more for each card loaded in your ship`),
    aboard: (n, alone) => (alone ? `Hits for ${n} for each card loaded in your ship or at the wheel` : `${n} more for each card loaded in your ship or at the wheel`),
    driven: (n, alone) => (alone ? `Hits for ${n} for each space you have driven` : n < 0 ? `${-n} less for each space you have driven before it` : `${n} more for each space you have driven before it`),
    bend: (n, alone) => `${alone ? "Hits for " : ""}${n}${alone ? "" : " more"} for each quarter turn of your course`,
    met: (n) => `${n} more for each time you have passed this ship before`,
    passes: (n) => `${n} more for each time you have passed any ship this fight`,
    duds: (n) => `${n} more for each card you own that cannot be played`,
    wrecks: (n) => `${n} more for each ship wrecked in this fight`,
    bite: () => "Hits it for as much as it would hit you",
    bites: () => "Hits for as much as all drivers that aim at you would hit you",
    speed: (n, alone) => (alone ? `Hits for ${n} for each space it is about to drive` : `${n} more for each space it is about to drive`),
  },
  through: (all) => (all ? "So does it hit every ship behind that one" : "So does it hit the next ship behind that one"),
  hold: (by, alone) => `${alone ? "It keeps" : "This side keeps"} quiet the turn you load it. The next turn everything on this side hits ${harder(by)}`,
  slick: (n) => `Off the back: a ship that touches it cannot steer, slides straight on for ${n} and crashes into what is there`,
  lasts: () => "It stays on the road for the fight",
  halt: () => "It stops there",
  haze: () => "Stays. A burning ship hits you for 1 less for each burn on it",
  glare: (n) => `Where your drive ends, every driver that aims at you burns ${n}`,
  fuel: (n, wide) => `Stays. A crash burns ${wide ? `every ship within ${K.NEAR} of it` : "both ships"} for ${n}`,
  rear: () => "Out of the back, at everything in line behind you",
  sweep: (past) => `Stays. A cone you drive over${past ? " or close past" : ""} does you no harm: what it hits for is added to your next honk`,
  hello: (by, side) => `${side ? "Everything on this side hits" : "Hits"} ${harder(by)} if the ship has no damage yet`,
  witness: (all) => `Stays. Each crash ${all ? "in any turn" : "in the drivers' turn"} is a card more next turn`,
  parts: (n, back) => `If it wrecks a ship, you draw ${n} more next turn${back ? ", and it is loaded again" : ""}`,
  ditch: (all) => (all ? "A ship that crashes misses its turn, and so does what it crashes into" : "A ship that crashes at the edge of the road misses its turn"),
  sling: (n) => `Shoves it ${n} for each quarter turn of your course`,
  hang: (loud) => `Stays. Pass ${K.HANG} ships in one drive and your top speed is 1 higher this fight${loud ? ", and all your honks 1 louder" : ""}`,
  seat: (each) => (each ? "Stays. All your honks are 1 louder this fight for each driver that aims at you where your drive ends" : "Stays. If a driver aims at you where your drive ends, all your honks are 1 louder this fight"),
  fuse: () => "It burns for as much as that",
  blare: (n, hand) => `All your honks are ${n} louder this turn${hand ? " for each card in your hand" : ""}`,
  zone: () => "Every driver goes half as far this turn",
  blind: (by) => `From a side it cannot honk from, it is hit ${harder(by)}`,
  echo: (by) => `Does what the card loaded before it on this side does${by === 1 ? "" : `, ${times(by)}`}`,
  plow: (cards) => `Stays. Crashing into a ship shoves it aside, and you drive on${cards ? ". Each one is a card more next turn" : ""}`,
  litter: (n, all) => `Stays. Each card left in your hand${all ? " or spent at the wheel" : ""} becomes a cone on the road behind you. A cone hits for ${n}`,
  feud: (by) => `Stays. What drivers do to each other hits ${harder(by)}`,
  over: (side) => (side ? "Harm a wreck did not need, from any card on this side, goes to the ship nearest to it" : "Harm a wreck did not need goes to the ship nearest to it"),
  straight: () => "Your course is dead straight",
  about: (keeps) => (keeps ? "Turn round on the spot, as fast as you were" : "Turn round on the spot, and start slowly"),
  decoy: () => "Every driver aims again, at the place where your course ends now",
  recall: (n) => (n === 1 ? "Take back the last card you spent there" : `Take back the last ${n} cards you spent there`),
  renew: () => "If the examiner's item is done or missed, there is a new one",
  bumper: (n) => `Bumper ${n}`,
  grow: (n) => `Grows by ${n} each turn`,
  burn: (n) => `Burn ${n}`,
  kindle: (n) => `${n} more for each ship that is burning`,
  spread: (n) => `So does every ship within ${n} of it`,
  bellows: (by) => `${by === 2 ? "Doubles" : "Triples"} its burn`,
  flash: (by) => `Hits for all the burn on it${by === 1 ? "" : `, ${times(by)}`}`,
  reload: (both) => (both ? "Stays. Whatever honks is loaded again" : "Stays. What honks on this side is loaded again"),
  far: () => "This side reaches twice as far",
  cones: (n, every) => `Off the back: a cone every ${every === 1 ? "space" : `${every} spaces`}. A cone hits for ${n}`,
  tar: (by) => `Stops it. On your next turn you hit it ${harder(by)}`,
  keep: (wide) => (wide ? "Stays. What you leave on the road stays, twice as wide" : "Stays. What you leave on the road stays there"),
  smoke: () => "Off the back: no honk crosses it, and a ship that touches it cannot honk",
  prow: (by) => `On the front. Stays. Crashing into a ship hits ${harder(by)} and costs you nothing`,
  tow: (all) => (all ? "Hooks every ship you pass and tows them to where you end" : "Hooks the first ship you pass and tows it to where you end"),
  mute: (all) => (all ? "It cannot honk this turn" : "The side you hit cannot honk this turn"),
  answer: (by) => `Stays. When this side is hit, it honks back${by === 1 ? "" : `, ${times(by)}`}`,
  once: () => "Once a fight",
  wheel: (words) => `At the wheel: ${words}`,
  top: (n) => `Top speed ${n} higher this fight`,
  skid: () => "End up facing any way you like",
  back: () => "Drive your course, then all the way back",
  draw: (n) => `Draw ${many(n, "card")}`,
  bend: (n) => (n === 1 ? "Steer sharper" : `Steer sharper, ${times(n)}`),
  gas: (n) => (n === 1 ? "Go faster or slower" : `Go faster or slower, ${times(n)}`),
  leak: (n) => `Lose ${n} hull if this is in hand at the end of a turn`,
  loud: (n) => `All your honks are ${n} louder this fight`,
  bumpers: (n) => `Get a bumper all round that stops ${n}`,
  hand: (n) => `Draw ${n} more ${n === 1 ? "card" : "cards"} each turn`,
  sides: (n) => `Your left and right sides hold ${n} more`,
  trunk: (n) => `Your back holds ${n} more`,
  keel: () => "Going fast no longer widens your turns",
  hot: (n) => `Every card that hits also burns ${n}`,
  spark: () => "A burning ship that is wrecked throws its burn on every ship within 4",
  parade: (n) => `Pass 3 ships in one drive and you draw ${n} more next turn`,
  nod: (n) => `Crash into a ship and you draw ${n} more next turn`,
  cruise: (n) => `Drive exactly as far as last turn and your honks are ${n} louder on the way`,
  cup: () => `Drive ${K.SLOW} or less without a crash and you keep the cards in your hand`,
  siphon: (n) => `For each ship that is wrecked you can go faster or slower next turn${n === 1 ? "" : `, ${times(n)}`}`,
  sensor: () => "You stop right before a ship and do not crash, unless you stood right before it already",
  mirror: (n) => `Door to door starts ${n} farther away, for both of you`,
  star: (n) => `Do the examiner's item and all your honks are ${n} louder this fight`,
  hole: (n) => `Every drive loses a cone halfway. A cone hits for ${n}`,
  sign: (n) => `Every third turn, every ship loses ${n} hull for each space it drives, yours too`,
  gather: () => "Drivers who would come later are all there on turn 2",
  porch: (n) => `For each driver within ${K.PORCH} of you when a turn begins, your honks are ${n} louder that turn`,
  signal: (percent) => `Every driver aims at where a hard left would take you, and hits ${percent}% harder`,
  bell: (n) => `The first card at the wheel each turn draws ${n === 1 ? "a card" : `${n} cards`}`,
};

/** The verbs of what the roadside hands over. */
export const ROADSIDE_WORDS: RoadsideWords = {
  coneEach: (hit) => `There is a cone in front of every driver. A cone hits for ${hit}`,
  strange: () => "A card you don't own is in your hand, tuned up, for this fight",
  quiet: () => "No driver can honk on the first turn",
  bull: (by) => `Crashing into a ship hits ${harder(by)} and costs you nothing`,
  cups: (n) => `If you lost no hull last turn, your honks are ${n} louder. Lose any, and it starts over`,
};

/** What each driver does. "You" is the student; it hits its friends just as hard. */
export const DRIVER_WORDS: DriverWords = {
  ahead: (reach, hit) => `Honks ahead at everything in line within ${reach}, for ${hit}`,
  back: (reach, hit, brakes) => `Honks out of its back at everything in line within ${reach}, for ${hit}${brakes ? `, and steps on the brakes. If that hits you, you can drive no more than ${K.SLOW} next turn` : ""}`,
  sides: (reach, hit) => `Honks both ways at every ship it passes within ${reach}, for ${hit}`,
  oneSide: (reach, hit) => `Honks at every ship it passes within ${reach}, for ${hit}: from its left side one turn, from its right side the next`,
  everyOther: () => "Its sides are open every other turn",
  stands: (reach, hit) => `Drives one turn. The next it is parked, and hits every ship within ${reach} for ${hit}`,
  touch: (hit) => `Hits every ship it touches for ${hit}`,
  follows: (hit) => `Follows you wherever you go, and crashes into you for ${hit}. Brake, and it hurts itself: ${K.CRASH} for each space it had left`,
  drops: (hit) => `Drops bottles. One hits any ship that touches it for ${hit}`,
  cover: () => "Takes every honk meant for a ship behind it",
  straight: () => "Never turns",
  heavy: () => "Too heavy to shove, and a crash hurts it half as much",
  left: () => "Is left behind when the ship in front is wrecked",
  lanes: () => "Keeps to the lanes. Where the road ends it drives off, and comes in again at the other end, unless it is the last one left",
  blows: (reach, hit) => `Wrecked, it blows up as soon as whoever is driving has stopped, and hits everything within ${reach} for ${hit}, drivers too`,
  takes: (hit) => `Touches you for ${hit}, and hooks a card: one that stays in that side, or the last one you discarded, or one in your hand. Then it makes for the edge of the road, and there it is gone with your card for this fight. Wreck it before that, and the card is the next you draw`,
  plows: (hit) => `Hits nobody. What is in its way it shoves along for the rest of its drive, ships, wrecks and you. You lose ${hit} for each space left when you can be shoved no farther`,
  copies: (most) => `Drives the way you drive: as far, up to ${most}, and with the same bend. It looks only at you, and what gets in its way it crashes into. That takes ${K.CRASH} off both for each space it had left`,
  on: (hit) => `Never looks up. It goes straight on and crashes into the first thing in its lane, for ${hit}. It takes ${K.CRASH} for each space it had left`,
};

/** The item on Gloria's clipboard, one a fight. */
export const ITEM_WORDS: ItemWords = {
  spot: () => "End a turn in the parking spot",
  cones: () => "Drive between the two cones",
  line: () => "End a turn at the white line, and don't cross it",
  pass: (who, left) => `Pass the ${who} door to door, with your ${left ? "left" : "right"} side`,
  by: (turn) => `By turn ${turn}`,
};

// ---------------------------------------------------------------------------
// The sentences around the verbs.

export const PHRASES: Phrases = {
  when: {
    gained: () => "",
    stop: after("stop"),
    fightWon: after("fight"),
    hardWon: after("hard fight"),
    cardTaken: when("take a card"),
    cardPassed: when("take no card"),
    cardRemoved: when("throw out a card"),
    cardUpgraded: when("tune up a card"),
    cardCopied: when("copy a card"),
    bought: when("buy something"),
    shop: when("stop for gas"),
    dock: when("stop at a garage"),
    event: when("stop at the roadside"),
    actBegun: () => "When a road begins",
    fightBegun: () => "When a fight begins",
    turnBegun: (every) => (every === 1 ? "Each turn" : `Every ${nth(every)} turn`),
  } satisfies Record<Moment, (every: number) => string>,
  dock: (words) => `Garages can also do this: ${words}`,
  unplayable: "Cannot be played.",
};

/** Who speaks at a stop, what they say, and what each choice is called. Prices and gains are said by their verbs. */
type StopWords<E extends keyof typeof EVENTS> = { readonly who: string; readonly says: string; readonly choices: Readonly<Record<(typeof EVENTS)[E]["choices"][number]["id"], string>> };
export const EVENT_WORDS: { readonly [E in keyof typeof EVENTS]: StopWords<E> } = {
  armchair: { who: "Jo", says: "Pull over. That's a perfectly good chair.", choices: { roof: "Tie it to the roof", sell: "Sell it to the other ship" } },
  junkyard: { who: "Moose", says: "That's off the old flagship. Can I press it? Just once.", choices: { press: "Let her press it", buy: "Buy it for her", take: "Just take it" } },
  parking: { who: "Mr. Pell", says: "While we're stopped, we might practice parking.", choices: { slowly: "Take all morning over it", shove: "Shove the shiny ships along", sidewalk: "Park on the sidewalk" } },
  yardSale: { who: "A woman in a lawn chair", says: "The torpedoes are ten coins, but you have to take the skis.", choices: { torpedoes: "Take the torpedoes and the skis", sell: "Put something of yours on the table" } },
  roundabout: { who: "The wife", says: "Which one's the way out? He won't ask.", choices: { lead: "Lead them out", around: "Go around with them a few times" } },
  lemonade: { who: "The girl", says: "It's ten coins a cup. Or it's fifty and you own half.", choices: { cup: "Buy a cup", half: "Buy half", wash: "Wash the cups for them" } },
  tugboats: { who: "Jo", says: "Don't you dare honk.", choices: { wait: "Wait for all six", wall: "Go around the back, along the wall" } },
  bag: { who: "Hitchhiker", says: "Hold this for me, would you? I'll get it back from you later.", choices: { trunk: "Put it in the trunk", look: "Look inside" } },
  envelope: { who: "Sal", says: "Give this to Mr. Pell. Don't say who it's from.", choices: { lap: "Put it in his lap", tell: "Tell her he's right there" } },

  ride: { who: "Hitchhiker", says: "Is anybody sitting up front?", choices: { front: "Squeeze him in up front", roof: "Put him on the roof" } },
  carwash: { who: "Jo", says: "My window doesn't close.", choices: { wash: "Pay for the wash", twice: "Go through twice", sneak: "Stick to the ship in front and don't pay" } },
  breakdown: { who: "One of four men", says: "Do you know anything about engines?", choices: { yes: "Say yes", no: "Say no, and stand there with them", sell: "Sell them a piece of yours" } },
  dog: { who: "Moose", says: "He's better at it than we are.", choices: { honk: "Honk back at him for a while", wait: "Wait for his owner", take: "Leave a note and take the dog" } },

  witness: { who: "Officer Dunn", says: "You were right there. Which one of them did it?", choices: { point: "Point at one", own: "Say you did it" } },
  insurance: { who: "The insurance man", says: "Insurance? It covers fire and flood. It doesn't cover driving.", choices: { buy: "Buy some", fire: "Set fire to something first, then buy some", week: "Tell him about your week" } },
  jam: { who: "A man with tongs", says: "We've been here since Thursday. That's my wife. We met on Friday.", choices: { chair: "Pull up a chair", armor: "Sell him some armor for the grill", honk: "Honk until something moves" } },
  roadwork: { who: "The foreman", says: "This is a twelve-man job.", choices: { dig: "Get in and dig", watch: "Stand and watch with the others", cone: "Take one of their cones" } },
  drivethrough: { who: "The speaker", says: "That's forty-two large fries. Please drive up to the window.", choices: { fries: "Pay for the fries", steal: "Take the bag for the ship behind you" } },
  oldTicket: { who: "Officer Dunn", says: "I've been trying to give Gloria this ticket for thirty years. You might catch her.", choices: { take: "Take it", lunch: "Have lunch with him" } },
  newlyweds: { who: "The bride", says: "We got married this morning, and we've been trying to merge ever since.", choices: { let: "Let them in", first: "Go first" } },
  break: { who: "Wes", says: "I've got a fifteen-minute break. How far can you get in fifteen minutes?", choices: { far: "Find out", watch: "Watch the gas station for him" } },
  postcard: { who: "Jo", says: "It's for my sister. I haven't said who's driving.", choices: { stamp: "Buy her a stamp", race: "Tell her we'll be there before it is" } },
  lemonadeTwo: { who: "The girl", says: "You still own half. Do you want it in coins or in lemonade?", choices: { coins: "In coins", lemonade: "In lemonade" } },
  tugboatsTwo: { who: "Moose", says: "That's the little one!", choices: { rope: "Take the rope", push: "Let all six of them push" } },
  bagTwo: { who: "Hitchhiker", says: "You've still got my bag. People usually sell it.", choices: { give: "Give it back", ask: "Ask him what's in it" } },
  letter: { who: "Mr. Pell", says: "It says I have kind hands. I think it's from the bank.", choices: { sal: "Tell him it's from Sal", bank: "Agree that it's from the bank" } },

  whiteShip: { who: "Gloria", says: "I'm admiring the view, darling. Drive on.", choices: { gas: "Leave some gas and don't say anything", ornament: "Take her hood ornament" } },
  parkingLot: { who: "Jo", says: "She was the same with the bathroom.", choices: { four: "Park across four of them", one: "Park nicely in one and have a rest" } },
  shed: { who: "Mr. Pell", says: "I taught all of these. That one's a baker now.", choices: { read: "Let him read for a while", papers: "Take the papers home for him", tear: "Find yours and tear it up" } },
  microphone: { who: "Jo", says: "Is this on? Gloria, it's Jo. You need to sweep this road.", choices: { jo: "Let her finish", moose: "Let Moose honk into it", take: "Take the microphone" } },
  telescope: { who: "Moose", says: "Are they all coming here?", choices: { lights: "Leave your lights on so they can follow", look: "Put some coins in and look around" } },
  beach: { who: "Moose", says: "Quick, put it on her windshield!", choices: { windshield: "Put the ticket on her windshield", picnic: "Eat her picnic" } },
  newlywedsTwo: { who: "The groom", says: "You're the one who let us in! Do you need a toaster? We got four.", choices: { toaster: "Take a toaster", open: "Help them open the rest" } },
  sea: { who: "Wes", says: "I thought it'd be about the size of a parking lot.", choices: { drive: "Let him drive for a bit", stay: "Stay until the sun's down" } },
  house: { who: "Jo", says: "She got the good cups out.", choices: { tea: "Sit down and have some tea", cups: "Take the good cups" } },
};

export const DOCK_WORDS: Readonly<Record<string, string>> = { repair: "Repair", refit: "Tune up", overhaul: "Overhaul" };

export const END_WORDS = { won: "You passed.", lost: (name: string) => `Towed. It was ${name.replace(/^The /, "the ")}.` } as const;

/** What the buttons say. */
export const BUTTONS = {
  pass: (pays: { readonly gold: number; readonly hull: number } | null) => (pays ? `Take none: get ${pays.gold} coins, repair ${pays.hull}` : "Take none"),
  decline: (n: number) => (n > 1 ? "Take none" : "Leave it"),
  leave: "Drive on",
  back: "Go back",
  remove: "Throw out a card",
  on: "Drive on",
} as const;

// ---------------------------------------------------------------------------
// What the page says around the rules. Short: a button is a word or two, and what it means is under the pointer.

/** A thing's name and the line under it when it is pointed at. */
export type Tip = { readonly title: string; readonly line: string };

export const TITLE_WORDS = {
  hook: "You're taking your driving test in a battleship.",
  go: "Continue",
  fresh: "Take the test",
  regular: { title: "Regular", line: "Drivers honk softer. Between two roads all your hull is repaired." },
  hard: { title: "Hard", line: "Drivers honk as hard as they can. Between two roads three quarters of the damage is repaired." },
  /** A new test would end the saved one: the press must be made twice. */
  sure: "Give up the test you are taking?",
  yes: "Give it up",
  no: "Keep it",
} as const;

/** Tests passed one after another on one difficulty: "I want to try streaking on these runs" (the owner, 2026-12-22). */
export const ROW_WORDS = {
  now: (n: number) => `${n} in a row`,
  best: (n: number) => `Best ${n}`,
  /** Under the question whether to give up the test that is on. */
  ends: (n: number) => `Your ${n} in a row end with it.`,
} as const;

export const BAR_WORDS = {
  hull: { title: "Hull", line: "At 0 you are towed and the test is over. Garages repair it." },
  gold: { title: "Coins", line: "Gas stations take them, and some people at the roadside." },
  deck: { title: "Your deck", line: "Every card you own." },
  chart: { title: "The map", line: "Every stop on this road." },
  artifacts: { title: "Souvenirs", line: "What you have picked up." },
} as const satisfies Record<string, Tip>;

export const UNDO_WORDS = {
  word: "Undo",
  /** Why there is nothing to undo, on the button itself. */
  yet: "Nothing to undo",
  kept: "You saw something new",
  can: { title: "Undo", line: "Takes back the last thing you did." },
} as const;

export const CHART_WORDS = {
  /** Under the pointer, by the kind of stop. */
  kinds: {
    fight: "Other drivers, for coins and a card.",
    hard: "Tougher drivers, for more coins, a card and a souvenir.",
    shop: "Buy cards and souvenirs, or throw out a card.",
    dock: "Repair the hull, or tune up a card.",
    unknown: "Somebody is at the roadside. Now and then it is a fight or a gas station.",
    find: "A gift shop: a souvenir, for nothing.",
    boss: "The end of this road.",
  },
  /** Over what a hard fight pays, where that is told exactly. */
  tougher: "Tougher drivers.",
  gold: (lo: number, hi: number) => `${lo} to ${hi} coins`,
  cards: (n: number) => (n === 1 ? "one card" : `one of ${n} cards`),
  artifact: "a souvenir",
  pays: (list: readonly string[]) => `Pays ${list.join(", ")}.`,
  far: "You can no longer get there.",
} as const;

export const OFFER_WORDS = {
  title: { opening: "Take one with you", fight: "Won", hard: "Won", boss: "Won", find: "The gift shop", event: null },
  card: "Take a card",
  artifact: "Take a souvenir",
  /** Over each half of a page that offers both. */
  half: { cards: "One card", artifacts: "One souvenir" },
  // These words were asked for, 2026-12-22.
  crew: (n: number) => `Your crew repairs ${n}`,
} as const;

export const PICK_WORDS = {
  title: { remove: "Throw out a card", upgrade: "Tune up a card", copy: "Copy a card" },
  /** The button that does it, by what is being done. */
  doIt: { remove: "Throw out", upgrade: "Tune up", copy: "Copy" },
  left: (n: number) => `${n} to go`,
  none: "Pick one to see it",
} as const;

export const SHOP_WORDS = { title: "Gas Station", sale: "Half price", poor: (n: number) => `${n} coins short`, removed: "Done here" } as const;

export const DOCK_PAGE = { title: "Big Sal's Garage", says: "One job, then you drive.", mends: (n: number) => `+${n}`, whole: "Nothing to repair" } as const;

export const PILE_WORDS = {
  deck: "Your deck",
  draw: "To draw",
  gone: "Discarded",
  artifacts: "Souvenirs",
  chart: "The map",
  close: "Close",
  empty: "Empty",
  /** The draw pile is shown sorted, never in its order. */
  shuffled: "Shown sorted, not in the order you will draw them",
  sort: { build: "Kind", cost: "Cost", name: "Name", taken: "Oldest" },
  upgrade: "Tuned up",
  most: "Tuned up",
  tap: "Tap a card to see it",
} as const;

export const CARD_WORDS = {
  rarity: { starter: "Starting card", common: "Common", uncommon: "Uncommon", rare: "Rare", curse: "Ticket" },
  upgraded: (text: string) => `Tuned up: ${text}`,
  /** What it gives at the wheel, whatever else it says. */
  wheel: { turn: "At the wheel: steer sharper.", thrust: "At the wheel: go faster or slower." },
  costs: (n: number) => `Costs ${n}.`,
} as const;

export const FIGHT_PAGE = {
  end: { title: "End turn", line: "You drive and honk. Then they do." },
  draw: { title: "To draw", line: "What you will draw. When it runs out, the discarded cards are shuffled back in." },
  gone: { title: "Discarded", line: "Cards you have played or let go." },
} as const;

/** What the fight's board says beside its pictures and numbers. */
export const BOARD_WORDS = {
  side: { port: "Left side", starboard: "Right side", bow: "Front", stern: "Back", helm: "Wheel" },
  turn: (n: number) => `Turn ${n}`,
  /** From a turn on, drivers hit harder each turn. */
  louder: (n: number) => `They hit +${n}`,
  /** Why a hit counts for more, after its "×2". */
  close: "door to door",
  aims: "aims at you",
  tar: "stopped",
  burn: (n: number) => `Takes ${n} when it sets off, then 1 less each turn`,
  /** What stands for the rest of the fight. */
  signs: { drill: (n: number) => `Your honks hit ${n} harder`, pile: (n: number) => `Crashes hit ${n} harder for each space`, skin: (n: number) => `Bumpers all round: they stop ${n}`, saved: (n: number) => `Your next honk hits ${n} harder` },
  /** Hits that no card made. */
  from: { small: "Your small horns", ram: "Crash", crash: "Crash", mine: "Cones and bottles", fire: "Fire", spark: "Fire" },
} as const;

export const END_PAGE = {
  again: "Again",
  title: "Title",
  act: (act: string) => `Reached ${act}`,
  stops: "stops",
  fights: "fights won",
  hard: "hard fights won",
  bosses: "bosses beaten",
  turns: "turns",
  hullLost: "hull lost",
  gold: "coins earned",
  taken: "cards taken",
  removed: "thrown out",
  upgraded: "tuned up",
} as const;

/** What a step did, a line each, for the log and for a screen reader. */
export const LOG_WORDS = {
  gold: (n: number) => (n < 0 ? `Paid ${-n} coins.` : `Got ${n} coins.`),
  hull: (n: number) => (n < 0 ? `Lost ${-n} hull.` : `Repaired ${n}.`),
  hullMax: (n: number) => (n < 0 ? `Lost ${-n} max hull.` : `Got ${n} max hull.`),
  added: (name: string) => `Added ${name}.`,
  removed: (name: string) => `${name} left your deck.`,
  upgraded: (name: string) => `Tuned up ${name}.`,
  artifact: (name: string) => `Got ${name}.`,
  spoke: (name: string) => `${name} worked.`,
  fight: (name: string) => `Fighting ${name}.`,
  won: (name: string) => `Beat ${name}.`,
} as const;

/** The words of the rules, each with what it means: marked wherever a sentence uses one. */
export const TERM_WORDS = {
  hull: { name: "Hull", forms: ["hull"], short: "What the ship can take. At 0 you are towed and the test is over." },
  upgrade: { name: "Tune up", forms: ["[Tt]une[sd]? up"], short: "A card can be tuned up once. Hold a right click on it, or press it long, to see what it becomes." },
  "hard-fight": { name: "Hard fight", forms: ["hard fights?"], short: "Tougher drivers. It pays more coins and a souvenir." },
  dock: { name: "Garage", forms: ["[Gg]arages?"], short: "A stop where you repair the hull or tune up a card." },
  wheel: { name: "The wheel", forms: ["the wheel"], short: "Any card can go to the wheel instead of a side. It buys a sharper turn or more speed, for this turn." },
  bumper: { name: "Bumper", forms: ["[Bb]umper"], short: "Stops that much harm to its side of the ship. It stays until it is used up." },
  burn: { name: "Burn", forms: ["[Bb]urns?"], short: "A ship loses that much hull before it drives, and then burns 1 less." },
  crash: { name: "Crash", forms: ["crash(?:es)?", "[Cc]rashing"], short: `A ship that is shoved and cannot go on takes ${K.CRASH} for each space that was left, and so does the ship it hit, which is shoved on by the rest. If you drive into one, it takes as much as you have driven, and you take ${K.RECOIL} and are thrown ${K.BACK} spaces back.` },
  shove: { name: "Shove", forms: ["[Ss]hoves?"], short: "Moves a ship away from you, and the course it had planned moves with it." },
  aims: { name: "Aims at you", forms: ["[Aa]ims? at you"], short: "Its honk would hit you where your drive ends. Until then you hit it double." },
  "door-to-door": { name: "Door to door", forms: ["[Dd]oor to door"], short: "So near that a honk hits double. If it has a gun on that side, it honks back." },
  stays: { name: "Stays", forms: ["Stays"], short: "It is not used up by honking. It keeps its place in that side." },
} as const satisfies Record<string, { readonly name: string; readonly forms: readonly string[]; readonly short: string }>;
