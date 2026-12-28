// What each card says (the owner, 2026-12-25: understood at first sight, with eight keywords and the same few words everywhere). All of it stands here and
// nowhere else; a card that is not here says what the engine prints from its verbs. `{4|6}`: what the plain card says, and what the better one does.

/** On a card (`mech.limit`): what each side says, and in the hand, once its number (#) is another than the one printed. */
export type Said = { readonly says: readonly [string, string]; readonly hand?: readonly [string, string] };

const SAYS: Readonly<Record<string, string>> = {
  alarm: "Gain {8|12} Block when your next dry turn starts. On a dry turn, you gain it now.",
  ship: "Deal 4 damage, plus {2|3} for each missing token. The ones you pay for it count too.",
  workaround: "Play this only at 0 tokens. Gain {7|10} Block. This card stays in your hand until you play it.",
  seen: "Gain {4|6} Block. Cached.",
  refresh: "Deal {4|7} damage. Cached. It goes on top of your draw pile.",
  delegate: "Send a subagent and choose its goal: {10|14} damage to the weakest foe next turn, or to every foe in 2 turns.",
  // The Mac for the owner, 2026-12-25, in these words.
  until: "Choose a foe. Every turn, a subagent deals {8|11} damage to it until it is dead.",
  review: "Send a subagent. Next turn you gain {8|10} Block and draw {1 more card|2 more cards}.",
  hotfix: "Deal {12|16} damage. This card costs 0 on your dry turn.",
  lights: "Gain {5|8} Block. You keep all your Block until the next reset.",
  reschedule: "A foe does nothing this turn. Next turn it does two moves: this one and the next.",
  heavy: "Deal 3 damage, plus {2|3} for each present in your sack.",
  favour: "Gain 5 Block, plus {3|4} for each present you have given away this run.",
  ticket: "Deal {14|19} damage. If this kills a foe, gain 3 tokens.",
  pushback: "Deal damage equal to {|one and a half times }your Block. You keep the Block.",
  running: "Deal {9|12} damage to every foe. If you discard this card, also at the end of your turn, it deals {4|6} to every foe.",
  stash: "Draw 1 card, then put a card aside. At the next reset you get it back. It costs {1|2} less until you play it.",
  blame: "Deal 6 damage. This turn and the next {2|3} turns, your attacks deal 50% more damage to this foe.",
  quit: "Deal {8|11} damage. A foe killed by this stays dead and does you no more harm.",
  again: "Deal {7|10} damage to every foe. Cached.",
  cherry: "Take a card from your discard pile into your hand. It costs 1 less this turn.",
  inbox: "This must be your first card this turn. Discard your hand and gain {3|5} Block for each card.",
  meeting: "This must be your first card this turn. End your turn{|, but keep your hand}. The foes act a turn later.",
  window: "Deal {11|15} damage, or {21|28} if this foe will not hit you this turn.",
  byhand: "Play this only at 0 tokens. Deal {8|12} damage. Played or not, this card is back in your hand next turn.",
  useit: "Spend all your tokens. {Deal 6 damage for each one|Every foe takes 6 damage for each one}.",
  dnd: "Each time you drop to 0 tokens, gain {12|16} Block.",
  samefix: "Deal {4|5} damage. Then raise this card's damage by {4|6} until the next reset. Cached.",
  // (the owner, 2026-12-25: not free every time) The brake stays: once each turn.
  // (the owner, 2026-12-26) The better one: "adds cached. used up".
  memoize: "Choose a card in your hand. {Until the next reset, it costs 0 the first time you play it each turn.|It costs 0 until the next reset, and it is Cached for this fight.}",
  standup: "Gain 5 Block. Every subagent comes back now.{| Draw 1 card for each one.}",
  sync: "When a subagent comes back, deal {3|5} damage to every foe. The 3rd, 6th, 10th, 15th and so on in one turn each add {3|5}.",
  borrow: "Gain {4|5} tokens. The next clock reset gives you 5 fewer.",
  build: "Count the turns left on the clock, this one too. At the next reset, this foe takes {15|20} damage for each.",
  context: "At each reset, you keep your hand and draw 5 more cards.{| After each reset, the first card you play costs 0.}",
  launch: "Deal {26|35} damage to every foe, or {52|70} if you opened a present this turn. A present does not discard this card.",
  plug: "Play this only at 0 tokens. A foe does nothing this turn. Next turn you draw {3 fewer cards|1 fewer card}.",
  night: "Send 2 subagents. In 2 turns each deals {8|11} damage to every foe.",
  merge: "Deal {30|40} damage to every foe. This card costs 1 less for each card you played this turn.",
  // (the owner, 2026-12-25) His own words for it.
  squash: "Attacks you play after this wait. At the end of your turn they land together as one hit, with 8 more damage{|, and 4 more for each of them}.",
  expense: "Gain {2|3} Block for each token you spent this turn.",
  wall: "When you discard a card, also at the end of your turn, deal {2|3} damage to the weakest foe.",
  split: "Swap a present for 2 {|improved }cards called Half a Present. They stay in your hand until you play them.",
  trial: "Gain {5|7} tokens. If you lose health before the next reset, you also lose a present.",
  reboot: "A foe loses its Block and its extra damage. This turn it does the first of its moves instead.",
  pool: "Gain 1 token for each present you have given away this run.{| Draw 2 cards.}",
  // Faults (the owner's list, 2026-12-25: a way to build).
  repro: "Deal {4|6} damage. Put {3|4} Faults on this foe.",
  known: "Play this only at 0 tokens. Put {4|6} Faults on a foe.",
  fuzz: "Put {3|5} Faults on every foe.",
  wontfix: "Faults do not go away each turn. At each clock reset, 1 Fault goes away from each foe.",
  trace: "Deal {1 damage|6 damage, plus 1} for each Fault on this foe.",
  coredump: "Remove all Faults from a foe. Deal {4|5} damage for each one.",
  cascade: "{Double|Triple} the Faults on a foe.",
  // What grows in a long fight, and the one big hit (the owner's list, 2026-12-25).
  overfit: "Deal {5|7} damage. Then raise this card's damage by {4|5} for the rest of the fight.",
  learn: "At each reset, your attacks deal {2|3} more damage for the rest of the fight.",
  onboard: "When a subagent comes back, the ones you send later deal {2|3} more damage. In one turn, only the 1st, 3rd, 6th, 10th, 15th and so on count.",
  scale: "Your attacks deal 50% more damage. Each reset gives you 3 fewer tokens.",
  forcepush: "Your next hit this turn deals {double|triple} damage.",
  makedo: "Gain {4|7} Block, plus 1 for each missing token. The one you pay for it counts too.",
  paygo: "When you have too few tokens for a card, you can pay {3|2} health for each one you lack.",
  warm: "Once a Cached card costs 0, it costs 0 for the rest of the fight.{| Draw 1 more card each turn.}",
  fan: "Send {up to 3|any number of} cards from your hand as subagents. Next turn they are played for free. Attacks hit this foe.",
  crunch: "On your dry turn, your attacks cost 1 less and deal {50% more|double} damage.",
  // The owner, 2026-12-25: "your tokens don't refill at the next reset".
  refund: "Put a present you opened this turn back into your sack. Your tokens don't refill at the next reset. This card stays in your hand until you play it.",
  friday: "Your next {4|5} cards this turn cost 0, but not one you pay in parts. The next clock reset leaves you with 0 tokens.",
  logging: "Each of your hits puts 1 Fault on the foe.",
  allhands: "Spend all your tokens. Send a subagent for each one. Next turn each deals {8|11} damage to the weakest foe.",
  scratch: "Pay any part of the cost on any turn. Nothing else can pay for it. This card stays in your hand until it is paid. Then it deals {100|130} damage.",
  paste: "Do again what the last card you played this turn did, with the same numbers.",
  holiday: "Open one of your presents. No foe does anything this turn.",
  shift: "After this turn, take another one before the foes act. The clock counts both turns.",
  half: "Gain 5 tokens and draw {2|3} cards. This counts as a reset, like opening a present.",
  letter: "This card stays in your hand until you play it or a reset comes. You draw 1 fewer card each turn.",
  parcel: "Deal 24 damage. You lose 6 health.",
  notest: "A foe does nothing this turn. Next turn it does two moves: this one and the next.{| Draw 1 card.}",
  warning: "You cannot play this card. It leaves your deck when the fight ends.",
  later: "You cannot play this card. It stays in your deck until you remove it at a vending machine.",
};
/** In the hand, where more changes there than the first number: an attack that begins with its hit needs none. */
const HAND: Readonly<Record<string, string>> = {
  ship: "Deal # damage.", heavy: "Deal # damage.", window: "Deal # damage.", favour: "Gain # Block.", expense: "Gain # Block.", launch: "Deal # damage to every foe. A present does not discard this card.",
  byhand: "Play this only at 0 tokens. Deal # damage. Played or not, this card is back in your hand next turn.",
  pushback: "Deal # damage. You keep the Block.", trace: "Deal # damage.", coredump: "Remove all Faults from a foe. Deal # damage.", makedo: "Gain # Block.", useit: "Spend all your tokens. Deal # damage{| to every foe}.", pool: "Gain # tokens.{| Draw 2 cards.}",
};
const both = (text: string): readonly [string, string] => [text.replace(/\{([^|}]*)\|([^}]*)\}/g, "$1"), text.replace(/\{([^|}]*)\|([^}]*)\}/g, "$2")];
const count = (text: string): string => text.replace(/\d+/, "#");

/**
 * One sentence for what is said of several foes: each number that is another for one of them from the least to the most. Null where they say other words.
 * A reader, 2026-12-27: with two foes there Force Quit said 8 and dealt 12, and Follow Up said 5 and dealt 28.
 */
export function spread(texts: readonly string[]): string | null {
  const plain = new Set(texts.map((t) => t.replace(/\d+/g, "#"))), all = texts.map((t) => (t.match(/\d+/g) ?? []).map(Number));
  let i = 0;
  return plain.size !== 1 ? null : texts[0]!.replace(/\d+/g, () => { const of = all.map((ns) => ns[i]!), [least, most] = [Math.min(...of), Math.max(...of)]; i++; return least === most ? `${least}` : `${least} to ${most}`; });
}
export const junkSays = (id: string): string | null => SAYS[id] ?? null;
/** `hits`: its first verb is a hit, so the first number is what it lands for. */
export function saidOn(id: string, hits: boolean): Said | undefined {
  const says = SAYS[id], hand = HAND[id];
  if (says === undefined) return undefined;
  const [plain, better] = both(says);
  return { says: [plain, better], ...(hand !== undefined ? { hand: both(hand) } : hits ? { hand: [count(plain), count(better)] } : {}) };
}
