// What a game gives the harness's wiki (packages/wiki): its glossary, the
// player's text of each numbered rule, and its "how this game differs" page.
// The wiki's code is the same for every YARD game; only this data changes.
//
// The glossary is two-layered. CANONICAL is the genre's shared vocabulary,
// the behaviours a player of any Slay-the-Spire-style deckbuilder already
// knows. A game's term names its own word for a behaviour and, where the
// behaviour is one of these, maps onto it, so the wiki can say "this is your
// familiar Strength". A term that maps onto nothing is the game's own.

/**
 * The genre's shared behaviours, each under the name players know it by and in a few words. A behaviour is here when
 * it works the same way across the genre's games (Slay the Spire and the games that follow it), so a game's word for it
 * can say "familiar as": the card verbs, the common statuses, the card kinds and the run's places. A game maps a term
 * onto one only when its behaviour matches the line; a near miss is the game's own word.
 */
export const CANONICAL = {
  // Cards and piles
  draw: { name: "Draw", line: "take cards from your draw pile into your hand" },
  discard: { name: "Discard", line: "move a card from your hand to your discard pile" },
  exhaust: { name: "Exhaust", line: "a card removed from your deck for the rest of the fight" },
  retain: { name: "Retain", line: "a card that stays in your hand when your turn ends" },
  innate: { name: "Innate", line: "a card always in your opening hand" },
  ethereal: { name: "Ethereal", line: "a card exhausted if it is still in your hand when your turn ends" },
  unplayable: { name: "Unplayable", line: "a card that cannot be played" },
  scry: { name: "Scry", line: "look at the top of your draw pile and reorder or discard it" },
  upgrade: { name: "Upgrade", line: "a card's better version, once per card" },
  temporary: { name: "Temporary card", line: "a card added for one fight only" },
  xCost: { name: "X cost", line: "a card that spends all your energy, its effect growing with what it spent" },
  hand: { name: "Hand", line: "the cards you can play this turn" },
  energy: { name: "Energy", line: "what you pay to play cards; refills each turn" },
  // Card kinds
  attackCard: { name: "Attack", line: "a card that deals damage, changed by attack bonuses and penalties" },
  skillCard: { name: "Skill", line: "a card that does something other than attack" },
  power: { name: "Power", line: "a card that stays in play for the rest of the fight" },
  curse: { name: "Curse", line: "an unplayable card that clogs your deck" },
  statusCard: { name: "Status card", line: "an unplayable card an enemy puts in your deck for one fight" },
  // Defence and statuses
  block: { name: "Block", line: "absorbs damage until your next turn" },
  attackBonus: { name: "Strength", line: "a lasting bonus to every hit of your attacks" },
  blockBonus: { name: "Dexterity", line: "a lasting bonus to the Block your cards give" },
  takeMore: { name: "Vulnerable", line: "takes more attack damage" },
  dealLess: { name: "Weak", line: "deals less attack damage" },
  blockLess: { name: "Frail", line: "gains less Block from cards" },
  damageOverTime: { name: "Poison", line: "lose HP each turn, then it drops by 1" },
  thorns: { name: "Thorns", line: "deals damage back to whoever attacks it" },
  artifact: { name: "Artifact", line: "stops the next debuff applied to its owner" },
  intangible: { name: "Intangible", line: "every hit or loss of HP is reduced to 1" },
  maxHp: { name: "Max HP", line: "the most HP you can have; healing never goes past it" },
  // Enemies
  intent: { name: "Intent", line: "what an enemy will do next, shown before it acts" },
  elite: { name: "Elite", line: "a harder fight with a better reward" },
  boss: { name: "Boss", line: "the fight that ends an act" },
  // The run
  map: { name: "Map", line: "the paths you choose between fights" },
  event: { name: "Event", line: "a story stop with a choice instead of a fight" },
  relic: { name: "Relic", line: "a passive item kept for the whole run" },
  potion: { name: "Potion", line: "a one-use item you carry between fights" },
  gold: { name: "Gold", line: "money for the shop" },
  shop: { name: "Shop", line: "buy cards and relics, or pay to remove a card" },
  cardRemoval: { name: "Card removal", line: "take a card out of your deck for good" },
  restSite: { name: "Rest site", line: "a stop to heal or upgrade instead of fighting" },
  rest: { name: "Rest", line: "heal at a rest site instead of fighting" },
  smith: { name: "Smith", line: "upgrade a card at a rest site instead of healing" },
} as const satisfies Readonly<Record<string, { readonly name: string; readonly line: string }>>;

export type CanonicalId = keyof typeof CANONICAL;

/**
 * A word of the glossary: `status` (stacks on a fighter), `keyword` (a word card text uses), `symbol` (drawn as a
 * glyph), or `term` (a thing of the game the rules name).
 */
export type WikiTermKind = "status" | "keyword" | "symbol" | "term";

export type WikiTerm = {
  /** Its anchor on the glossary page: lower case, hyphens. */
  readonly id: string;
  /** As the glossary heads it: "Block", "Fill", "the Floor" is "Floor". */
  readonly name: string;
  readonly kind: WikiTermKind;
  /** The definition, one or two short sentences: what it does, never how it came to be. */
  readonly short: string;
  /**
   * Every word that counts as the term in text, as written (the name is one when left out). A form whose first letter
   * is upper case matches only so; a lower-case form matches either case of its first letter. A trailing `?` makes the
   * letter before it optional ("waves?").
   */
  readonly forms?: readonly string[];
  /** The genre behaviour it is, or left out: the game's own. */
  readonly canonical?: CanonicalId;
  /** The numbered rules that give it in full, the defining one first. */
  readonly rules: readonly number[];
  /** The name of the game's glyph that draws it, for a symbol or a status. */
  readonly glyph?: string;
};

/** One item of the "how this game differs" page: a title, a few sentences, and the rules that give it in full. */
export type WikiDiffer = { readonly title: string; readonly text: string; readonly rules: readonly number[] };

/**
 * A person of the story that no case lists, such as the one you play: an id the game's art knows, the name, other
 * names a sentence may call them by ("Augie"), and one line on who they are.
 */
export type WikiPerson = { readonly id: string; readonly name: string; readonly also: readonly string[]; readonly line: string };

export type WikiData = {
  /** The game's name as the wiki shows it. */
  readonly title: string;
  /** One line under the title of the wiki's front page. */
  readonly tagline: string;
  readonly terms: readonly WikiTerm[];
  /** The player's text of each numbered rule in force, by number: the result only, precise and concise. */
  readonly rules: Readonly<Record<number, string>>;
  /** Titles for the rule sections, by section id, where the player's differ from the design's. */
  readonly sectionTitles: Readonly<Record<string, string>>;
  /** The story's people no case lists, first on the people page. */
  readonly people: readonly WikiPerson[];
  /** "How this game differs": what is standard, in a line each, then what is different and how it changes play. */
  readonly differ: { readonly lede: string; readonly standard: readonly string[]; readonly different: readonly WikiDiffer[] };
};
