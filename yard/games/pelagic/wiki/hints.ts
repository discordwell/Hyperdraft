// The hints, in the form every game's wiki reads (packages/wiki/src/hints.ts): how to play, what kinds of deck win, what
// goes wrong at first, what helps against each hunter (./helps.ts), and what goes well with a card or a keepsake (./cards.ts,
// ./keepsakes.ts). The owner, 2026-12-24: "If it provides gameplay hints I think that's actually good."
//
// A hint that is not true is worse than none, and nothing plays them: who changes a rule or a hunter reads its lines here
// again. test/wiki.test.ts holds that each names what the game has. A number stands here only where it is the same on
// Regular and on Hard.

import type { Hints, Pair, Way } from "../../../packages/wiki/src/hints.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { GOOD_WITH } from "./cards.ts";
import { helps } from "./helps.ts";
import { KEEPSAKE_WITH } from "./keepsakes.ts";

/** How to play, as one tells a friend. */
export const PLAY = {
  run: "You are Maren, an octopus, and a gang of fish swims with you. In each fight you meet one hunter, and you win when its health is gone. There are three acts with a boss at the end of each, and Carmine is always the last.",
  turn: "On your turn you draw three cards, lay a source and cast what your mana pays for. On turn 1 you hold six cards and lay two sources. Every source pays again each turn.",
  orders: "Then you give each follower one thing to do: strike the hunter, guard you against a strike, eat, or wait. One that joined this turn can only guard.",
  food: "Whatever sinks leaves food. A follower that eats grows 1 for each food and stays that big for the whole fight, so a small one that you feed early is a big one two turns later.",
  ink: "Once a turn you can also give Maren cards as ink, for no mana. Glow halves a strike of the hunter's and stops its kin for the turn. Drift brings a ghost that guards. Heat does 3 to each kin and 1 to the hunter.",
  plan: "Every strike that is coming is drawn before you end your turn, with what will be left of you and of the hunter. So try your orders out, and change them until you like what you see.",
  hard: "What makes it hard is that you never have enough followers. The hunter often strikes three times in a turn, and whoever guards does not strike. And you can't wait, because the longer a hunter lives the harder it strikes.",
  between: "Between fights you take a card if you want one, buy, rest or practise a card. Your health goes with you, and a won fight heals nothing. Weak cards can stay at home: Act 1 asks for 10 cards, Act 2 for 12 and Act 3 for 14.",
} as const;

const way = (name: string, line: string, cards: readonly string[], keepsakes: readonly string[]): Way => ({ name, lines: [line], cards: cards.map(idOf), relics: keepsakes.map(idOf) });
/** Taken from decks that won on Hard, the test players' and those won by hand (players/run-decks.json `hand-3`), and not from what sounds good. */
export const WAYS = {
  giants: way("Feed a giant",
    "Cast a big Young follower for 1 mana and feed it until it has grown up. Ocean Sunfish is the best of them, because each food makes it grow by 3. Brittle Star and Ventworm bring the food. What nobody eats Ventworm burns, and each food burned takes 3 off the hunter.",
    ["ocean-sunfish", "ventworm", "tripod-fish", "beaked-whale", "giant-oarfish", "what-falls", "brittle-star"], ["sunken-log", "egg-case", "leather-trunk"]),
  sinkers: way("Sink your own",
    "Play followers that are worth something as they sink, and let small ones go every turn, as guards or to your own cards. With King Crab each one hits the hunter, with The Feast each one makes the others grow, and after every fourth a Coelacanth joins free. Immortal Jelly comes back each turn to sink again.",
    ["coelacanth", "immortal-jelly", "the-feast", "king-crab", "herring-ball", "barrel-shrimp", "humboldt-squid"], ["picked-bones", "bit-of-amber", "rib-cage"]),
  sting: way("Sting it and guard",
    "A foe that is Stung 3 takes 3, then 2, then 1, and no kin can step in the way. New Sting adds to what is there, so sting the hunter early and often. Your followers can stay at home and guard meanwhile. Leatherback makes the foes take all that is left at once, and Giant Squid brings every Stung kin over to your side.",
    ["jelly-bloom", "sea-nettle", "giant-squid", "lions-mane", "blanket-octopus", "leatherback", "trailing-threads"], ["jar-of-stings", "loose-spine"]),
  ink: way("Ink every turn",
    "With Vampire Squid on your floor each ink happens twice. With Shape in the Ink a copy of your biggest follower joins each time you ink. Give the ink your spare sources: with the Inkwell one source does what all three colours do.",
    ["vampire-squid", "shape-in-the-ink", "black-water", "flashlight-fish", "feel-around"], ["inkwell", "squirt", "cuttlebone"]),
  swarm: way("All strike together",
    "A follower with Shoal strikes 1 harder for each other that strikes, and Orange Roughy gives Shoal to all of them. Fill your floor with fry and send all six in one turn. With the Sea Glass no kin can block them.",
    ["orange-roughy", "herring-ball", "krill", "the-bloom", "lantern-shark", "comb-jelly"], ["sea-glass", "bright-pebble", "lantern-shard"]),
} as const;

/** What beginners get wrong: the first sentence says what they do, the rest what to do instead. */
export const MISTAKES = {
  price: "You ink every turn, and then the ink asks for more cards than you want to give. The first ink of a fight takes one card, the second two, the third three. That is its price. But every card you give does its own work, so two cards do two things, and they can be of two colours.",
  dead: "You keep cards that you can't pay for, and sources you can't lay. Ink them. Any card is ink, a source too, and it costs no mana. A card without a colour does what any colour does, as you choose, so even Silt is worth a ghost or a burn.",
  through: "You put a guard before a strike, and some of it reaches you all the same. The arrow beside a strike means Through. Such a strike loses the guard's toughness and 1 more, and the rest goes on. A strike without the arrow stops at any guard, so give it your smallest.",
  kin: "You try to send a follower at one of the hunter's kin. Your strikers all go for the hunter. You sink a kin with a guard that stands before its strike and hits back, with a trick, or with Heat ink. A kin that struck last turn is tired and can't block, and one that Glow ink Dazzles does nothing this turn.",
  food: "You leave the food where it is. Eat early, while the strikes are still weak. A follower told to eat takes up to 2 food and grows 1 for each, and it keeps that for the whole fight. Yours eat before the hunt does, so what you eat it can't have.",
  young: "You cast a Young follower small and wait for what its card says. Small, it is a 1/1 that does nothing of its own. Once it has eaten what its card asks for, it joins again with its whole body, and then it does what the card says.",
  floor: "You cast one follower too many, and one you had fed is gone. Your floor has six places. When all are taken, the new one goes where you let it go, on one of yours, and that one sinks. So let it go on a ghost or on your smallest, and look first at what that one guards.",
  orders: "You end the turn without looking at who does what. Your followers keep the orders of the last turn. Only one that can't do the same again, or would now sink of it, comes home and waits. The strikes are new every turn, so look at each of them again.",
  won: "You end the turn the moment YOU WIN stands there. Yours eat first, then they strike. If that ends the fight, nothing strikes you any more, and your guards can strike as well. But if the hunter's last health goes only later, its strikes come first. The price stands beside YOU WIN, so guard before you end the turn.",
  waiting: "You guard with everybody and wait for a better turn. It doesn't come. When the beads under its health are full the hunter frenzies. Then no guard stops a strike whole any more just by being there, and the strikes get stronger every turn. Let a small strike through now and then, and strike with whoever that sets free.",
} as const;

// ---- what goes well with a card and a keepsake -------------------------------------------------------------------------------

const NAMES = Object.entries(NAMED_CARDS).map(([key, c]) => [key, c.name] as const).sort((a, b) => b[1].length - a[1].length);
/** The cards a line names, in the order it names them. A name may stand in a longer one, so those are looked for first. */
function namedIn(line: string): readonly string[] {
  let rest = line;
  return NAMES.flatMap(([key, name]) => {
    const at = rest.search(new RegExp(`\\b${name}\\b`));
    if (at < 0) return [];
    rest = rest.replaceAll(name, "·".repeat(name.length));
    return [[at, key] as const];
  }).sort((a, b) => a[0] - b[0]).map(([, key]) => key);
}

export const hints: Hints = {
  play: Object.values(PLAY),
  ways: Object.values(WAYS),
  mistakes: Object.values(MISTAKES),
  helps,
  pairs: Object.fromEntries([
    ...Object.entries(GOOD_WITH).map(([key, line]): [string, Pair] => [idOf(key), { cards: namedIn(line).filter((k) => k !== key).map(idOf), line }]),
    ...Object.entries(KEEPSAKE_WITH).map(([key, cards]): [string, Pair] => [idOf(key), { cards: cards.map(idOf) }]),
  ]),
};
