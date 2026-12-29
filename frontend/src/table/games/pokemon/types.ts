/** The board of `src/table/games/pokemon.py`. A Pokémon in play is under the id of the Basic it began as. */
import type { Board, Who } from '../../types';

export type Type = 'Colorless' | 'Fire' | 'Water' | 'Grass' | 'Lightning' | 'Psychic' | 'Darkness' | 'Fighting' | 'Metal' | 'Dragon';

export interface Strike {
  name: string;
  cost: Type[];
  text: string;
  /** As printed: "180+". */
  printed?: string;
  damage: number | string;
  paid?: boolean;
  /** It begins with a question, and nothing has happened before that is answered. */
  asks?: boolean;
  /** The kinds of Energy it still needs, one for each bead. */
  missing?: Type[];
  /** Why it cannot attack at all in this turn of its side's, or in its next one. */
  cannot?: string;
  /** It would do no damage now though it is made for it, and why. */
  nothing?: string;
  /** A second attack may follow at once: `leaves` and `knocks_out` count both. */
  attacks_twice?: boolean;
  /** What it does to the other Active now, with everything counted; `now_most` when a choice or coin still decides. */
  now?: number;
  now_most?: number;
  most?: number | null;
  leaves?: number;
  /** For sure, or if whoever attacks chooses so. No coin is counted on. */
  knocks_out?: boolean;
  weakness?: boolean;
  /** How `now` came to be. */
  made_of?: { from: number; adds: { name: string; n: number }[]; doubled: boolean; resisted: number };
  /** What it puts on the other Active in damage counters, and in any way on the Bench behind it (70: seven of them). */
  counters?: number;
  bench_counters?: number;
  /** It strikes any one of theirs. */
  anywhere?: boolean;
  /** It touches no Pokémon of theirs: no arrow goes to them. */
  harmless?: boolean;
}

export interface Card {
  name: string;
  kind: 'Pokémon' | 'Item' | 'Supporter' | 'Stadium' | 'Tool' | 'Energy';
  text: string;
  art: string;
  type?: Type;
  ace_spec?: boolean;
  same_as?: string;
  /** While you choose from a pile: so many cards of this name lie there. */
  copies_here?: number;
  stage?: 'Basic' | 'Stage 1' | 'Stage 2';
  evolves_from?: string | null;
  prizes?: number;
  weakness?: Type | null;
  resistance?: Type | null;
  ability?: { name: string; text: string };
  attacks?: Strike[];
  hp?: number;
  retreat?: number;
  /** In play only, from here on. */
  side?: Who;
  place?: 'active' | 'bench';
  hp_left?: number;
  printed_hp?: number;
  printed_retreat?: number;
  energy?: { id: string; type: Type }[];
  /** `idle`: why it does nothing for this Pokémon. */
  tool?: (Card & { id: string; idle?: string | null }) | null;
  conditions?: string[];
  notes?: string[];
  under?: { name: string; art: string }[];
  ability_used?: boolean;
  /** Adrena-Brain, while it can still be used: from whom of yours it may take damage counters, and how many at most. */
  gives?: Record<string, number>;
  /** The card of your hand that its Ability attaches: let go on a Pokémon, that card goes there by it. */
  attaches?: string | null;
  /** Yours, and its Ability costs nothing and only finds something: one click on it, and one sees what there is. */
  ability_finds?: boolean;
  /** Yours, in your turn: why its Ability cannot be used now. */
  ability_not?: string;
  /** Who takes its Ability away. */
  silenced_by?: string | null;
  ability_silenced?: boolean;
  /** Confused: what it does to itself instead, on tails. */
  hurts_itself_on_tails?: number;
  /** Knocked Out by the move that is being shown. */
  fallen?: boolean;
  [key: string]: unknown;
}

export interface Side {
  id: string;
  deck: number;
  hand: string[];
  hand_size: number;
  prizes_left: number;
  /** Which they are, once their owner has looked through the deck. */
  prize_cards_known?: string[] | null;
  prizes_taken: number;
  discard: string[];
  active: string | null;
  bench: string[];
  bench_room: number;
  face_down: number;
  energy_attached_this_turn: boolean;
  supporter_played_this_turn: boolean;
  stadium_played_this_turn: boolean;
  /** Scorching Earth burned their Stadium: in this turn of theirs, or in the one that comes, they play none. */
  no_stadium_on_its_turn: boolean;
  retreated_this_turn: boolean;
  [key: string]: unknown;
}

export interface Lay {
  many: number;
  each?: number;
  /** Energy cards that are laid on Pokémon, one on each press: these. */
  energy?: Type;
  cards?: string[];
  put?: Record<string, number>;
  /** Several to be chosen, `least` of them or more: what can be, by the option that stands for it, in the order the rules take those alike. */
  of?: Record<string, string[]>;
  least?: number;
  /** All of them are alike: the rules ask how many, and take that as one answer. */
  counted?: boolean;
  /** So many are chosen already: the rules take one answer after another. */
  got?: number;
  /** What that does with one, "Take {}". */
  does?: string;
  /** The damage their Active takes when so many are chosen; or each that is chosen. */
  harm?: number[];
  hits?: Record<string, number>;
}

export interface Question {
  words: string;
  where: 'play' | 'hand' | 'deck' | 'discard' | 'energy' | 'words';
  options: string[];
  /** Chosen already, by the answers before this one. */
  picked: string[];
  source: string | null;
  option_words: string[] | null;
  may_stop: string | null;
  /** It comes again for each of `many` like things to lay down: damage counters of `each`, or Energy. `put`: where the counters
   * of this attack lie already. */
  lay: Lay | null;
  looked_at: string[];
  /** Adrena-Brain asks from whom: as `Card.gives`. */
  gives?: Record<string, number> | null;
  /** These answers cannot be taken back: something hidden is shown after them, or the other side moves. A match begun before 24 December 2026 does not say. */
  final?: string[];
}

export interface PokemonBoard extends Board {
  active: Who | null;
  whose_turn: Who | null;
  phase: string;
  second_attack: boolean;
  stadium: string | null;
  ask: Question | null;
  foe_is_asked: string | null;
  you: Side;
  foe: Side;
  cards: Record<string, Card>;
}

/** One thing inside a step (`Pokemon.beats`). `on` and `by` are Pokémon in play. */
export interface PkBeat {
  kind: 'strike' | 'flip' | 'damage' | 'counters' | 'poison' | 'burn' | 'recoil' | 'heal' | 'status' | 'shrug' | 'well' | 'ko'
    | 'first' | 'look' | 'find' | 'recover' | 'discard' | 'draw' | 'prize' | 'mulligan' | 'nothing' | 'volley';
  seat?: Who;
  on?: string;
  by?: string;
  /** Of a strike: the attack's name, and all it hits. Of a volley (the page's own: damage counters that you have laid out, as they leave): whom, and what each gets. */
  name?: string;
  at?: string[];
  ns?: number[];
  n?: number;
  left?: number;
  weak?: boolean;
  /** Of damage that does nothing: the Pokémon in play that lets none of it through. */
  held?: string;
  type?: Type;
  heads?: boolean;
  why?: string;
  status?: string;
  prizes?: number;
  /** Of Prize cards taken: the last one is among them, and the match with it. */
  last?: boolean;
  arts?: string[];
  names?: string[];
  /** Of cards they take or throw away: the card or the Ability that asked for it. */
  asked_by?: string;
  /** Only the other side has to do with it: it goes by small, on their side of the court (`aside.ts`). */
  aside?: boolean;
  /** Of damage counters that an attack or an Ability put on the other side: whose. They fall like any blow. */
  struck_by?: string;
  /** Of a search that finds nothing: which pile. */
  where?: 'deck' | 'discard';
  /** And what for: "Arven: take a Tool". Of a card that is looked at: it was the only kind there is, and has been taken. */
  sought?: string;
  /** Evolution: for whom the deck held none, when it had one for another. Told to whoever attacks alone. */
  lacks?: string;
  /** Of the last hand of a side that had no Basic Pokémon: so many cards the other side draws for that. */
  more?: number;
  /** Of cards off the top of the deck: none of them could be taken. */
  missed?: boolean;
}
