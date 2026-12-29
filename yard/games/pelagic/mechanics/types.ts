// Pelagic's shapes: what a card, a hunt and a fight are made of (the rules: docs/yard/pelagic/anew/rules.md). Everything
// here is plain JSON where it stands in the save: `enc.mech.fall` for a fight, `run.mech.fall` for the run.
//
// Four pieces carry the game (mechanics/fall/):
//   queue.ts   one thing at a time: an event is finished before the next begins, and those who hear it answer in order;
//   ledger.ts  one table of counts, of this turn, the last and the fight; the queue fills it, no card keeps a counter;
//   lines.ts   a card's rule as data, `WHEN [WHOM] [if COND] [once]: DO; DO`, compiled once: a card is content, never code;
//   a cause on every event: the reason beside a number, the log, the search for loops and the deck page's lines read it.
//
// A static ("All followers have Shoal") is read where it is used, from the floor as it stands then; nothing is stamped
// on a follower as it joins. Growth alone is stored, as a number.

import type { Json, Tuning } from "../../../packages/core/src/index.ts";
import type { Family } from "../bible/story.ts";

/** The module's id, as the plan names it. The ink is its own rule now (section 8): a cloud makes followers and marks. */
export const FALL = "fall";

/** A value at each tier the game has: index 0 is the plain card, index 1 the practised one. */
export type ByTier<T> = readonly [T, T];

// ---- colours and mana --------------------------------------------------------------------------------------------

export type Colour = "glow" | "drift" | "heat";
export const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];
export const COLOUR_WORD: Readonly<Record<Colour, string>> = { glow: "Glow", drift: "Drift", heat: "Heat" };
export type Pips = Readonly<Partial<Record<Colour, number>>>;
/** A cost: a generic part any mana pays, and a coloured part only that colour pays. */
export type ManaCost = { readonly generic: number; readonly pips: Pips };
/** Unspent mana this turn by colour; `any` is mana of any colour, spent after the colour itself. */
export type ManaPool = { glow: number; drift: number; heat: number; any: number };

// ---- a card: `mech.fall` on its definition ----------------------------------------------------------------------------

export type CardKind = "source" | "follower" | "trick";
export type Keyword =
  | { readonly kw: "shoal" | "through" | "quick" | "rise" | "guest" }
  | { readonly kw: "gulp" | "young"; readonly n: number };
export type KeywordName = Keyword["kw"];

/** The eight ways to build a deck. Offers read it; no page ever says it. */
export type Build = "wounds" | "shoal" | "gulp" | "vent" | "rise" | "bones" | "sting" | "ink";

/**
 * What a card asks before she lets go of it (rules 3): `of` a foe, a kin, one of hers, any creature, a card in the spent
 * pile, a card in her hand, one of her laid sources, an empty place on her floor, or a card she left at home; how many at least and at most. `that`: an expression of the
 * lines' language with `it` the thing asked about ("cost(it)<cost(me)", "follower(it)"). With `least` 0 the card may be
 * let go with nothing named. Named things are read in the lines as `aim` (the first), `aims` (all) and `picked` (how many).
 */
export type AskOf = "foe" | "kin" | "mine" | "any" | "spent" | "hand" | "sources" | "place" | "home";
export type Ask = { readonly of: AskOf; readonly least: number; readonly most: number | "any"; readonly that?: string };

/** A card's face at one tier. `rule`: its lines (mechanics/fall/lines.ts says the language); `text`: the same in words. */
export type Face = {
  readonly cost: ManaCost;
  /** A follower's printed power and toughness. */
  readonly body?: { readonly power: number; readonly toughness: number };
  readonly keywords: readonly Keyword[];
  readonly rule: readonly string[];
  readonly text: string;
  /** Asked as the card is let go: by a trick, by a source as it is laid, by a follower for what it does as it joins. */
  readonly ask?: Ask;
  /** Asked by a follower's Act. */
  readonly actAsk?: Ask;
  /** What a follower's Act does, in a word or two, for its button: "sink another". */
  readonly act?: string;
};
export type FallCard = {
  readonly kind: CardKind;
  readonly colours: readonly Colour[];
  readonly faces: ByTier<Face>;
  /** `rested`: it gives no mana the turn it is laid. `basic`: a plain source, which follows the deck by itself. */
  readonly source?: { readonly rested?: true; readonly basic?: true };
  readonly builds: readonly Build[];
  /** A card a build starts with: one of the three on an Act 1 page is one. */
  readonly starts?: true;
};
/** The one operation on every card's face: `{ op: "mech", id: "fall", ev: PLAY, n: 0 }`. The module does the whole card. */
export const PLAY = "play";

/** A keepsake: a relic's `mech.fall`. Its lines are the cards' own; `fight:`, `won:` and `run:` lines are read outside a turn. */
export type Keepsake = { readonly rule: readonly string[]; readonly text: string };

// ---- how a card is played, and what she does by herself: the module's own texts (core `play.how`, `mech` in a fight) -----
//
//   play.how        [WAY;]THING.THING…     WAY: `young` (cast for 1, to be grown), `on=f3` (a guest, aboard follower 3)
//   act             act:f4[>e2][:THING.THING…]  follower 4's own Act, at foe 2
//   ink             ink:c12.c15h…[;in=f3.f4]  cards of the hand; one of no colour is followed by the colour she picks, g d h; `in`: whose places the ghosts take that find none free
//   stones          stones:glow.heat       turn 1 of a fight, before anything else: her mana stones' colours
//   THING           f<follower id>, c<card uid> (hand or spent pile), s<a laid source's card uid>
//
// A foe is never named in `how`: it is core's `target`, as every aimed card's is. A set of foes is never asked.

export type Way = { readonly way: "whole" } | { readonly way: "young" } | { readonly way: "guest"; readonly host: number };
/** `p`: one of the six places on her floor, by its number in the order they are taken (client/board/stand.ts `SIX`). */
export type Thing = { readonly t: "f" | "c" | "s" | "p"; readonly id: number };
/**
 * `place`: the follower whose place it takes on a full floor, where it must name one. `least`: whoever makes room for one
 * that comes by itself goes, as every play had it before she was asked (2026-12-24): only a play kept from then says so
 * (client/earlier.ts), and nothing lists it.
 */
export type How = { readonly way: Way; readonly things: readonly Thing[]; readonly place?: number; readonly least?: true };
export type FallAct =
  | { readonly act: "act"; readonly follower: number; readonly target: number | null; readonly things: readonly Thing[] }
  | { readonly act: "rise"; readonly follower: number }
  // A card that counts as several (Cuttlefish) stands in `cards` as often, or once for all that are missing.
  | { readonly act: "ink"; readonly cards: readonly { readonly card: number; readonly colour?: Colour }[]; readonly places?: readonly number[]; readonly least?: true }
  | { readonly act: "stones"; readonly colours: readonly Colour[] };

// ---- events, their causes and the ledger -------------------------------------------------------------------------------

/** Who or what an event is about: a follower by its id, a foe by its uid, a card by its uid. */
export type Who = { readonly f: number } | { readonly e: number } | { readonly c: number };
/** What set an event off: a card, a follower (by its card's key), a keepsake, or a rule of the game. `id` tells two of a key apart. */
export type Cause = { readonly by: "card" | "follower" | "keepsake" | "foe" | "rule"; readonly key: string; readonly id?: number };

/**
 * Everything that can happen, and be heard by a line (rules 12). The first block is about a creature, the second about her
 * turn; the third serves one card each. `starts` and `ends` are her turn's, and it is the hunter that `bleeds`: from anything, `n` at once.
 * `reached`: a strike of the hunt's has taken `n` health off Maren, who lives; `foe` made it, and it is `blocked` where a guard stood against it.
 * `dawns`: her turn is about to start, and nothing has dropped, sunk or joined for it. `empties`: something she did is over, and her hand is empty.
 */
export type What =
  | "joins" | "leaves" | "lifted" | "sinks" | "eats" | "strikes" | "hurts" | "struck" | "kills" | "stung" | "dazzled"
  | "plays" | "trick" | "lays" | "vents" | "drops" | "draws" | "ink" | "starts" | "ends" | "bleeds" | "dawns" | "empties"
  | "hostleaves" | "noroom" | "grows" | "survives" | "sourcesinks" | "massstrike" | "guards" | "reached";

/**
 * An event of the queue. `who`: whom it happened to; `foe`: the other side of a blow or a mark, which is `it` in "when it
 * is hit"; `n`: how much. A creature gone from the floor is read as it last stood (`was`). `raked`: hit by a Rake, which is
 * no strike: "what hits it" is both, "what strikes it" is not.
 */
export type Ev = { readonly what: What; readonly who: Who | null; readonly n: number; readonly foe?: Who; readonly cause: Cause; readonly was?: Was; readonly blocked?: true; readonly raked?: true };
/** A creature as it last stood, for the lines that read one that has sunk or left ("its power", "all it had grown"). */
export type Was = { readonly key: string; /** Of one of hers whose card is practised. */ readonly tier?: number; readonly side: "mine" | "kin"; readonly power: number; readonly toughness: number; readonly growth: number; readonly card: number | null };

/** What the ledger counts. A turn's counts are since that turn of hers started; a fight's never go back. */
export type TurnCount =
  | "joined" | "sunk" | "sunkany" | "lifted" | "tricks" | "cards" | "drawn" | "laid" | "vented" | "burned" | "eaten"
  | "dropcount" | "fell" | "mydropped" | "struckcount" | "inked" | "looks"
  /** Health lost: Maren's to the hunt's strikes, and the hunter's to anything. */
  | "bled" | "hunterbled";
export type FightCount = "inks" | "inkcards" | "mysunk" | "allsunk" | "joins" | "sourcessunk";
export type Ledger = {
  turn: Record<TurnCount, number>;
  last: Record<TurnCount, number>;
  fight: Record<FightCount, number>;
  /** How often each card has joined this fight, by its uid. */
  timesjoined: Record<string, number>;
  /** How often each line has happened this turn, by its own id; and by its bearer's too where it happens once (`once`, `each`). */
  used: Record<string, number>;
  /** The lines marked `oncefight` that have happened. */
  spent: string[];
};
/** A line of a card happens at most this often a turn, on all that bear it together. */
export const LINE_MOST = 99;

// ---- the floor -------------------------------------------------------------------------------------------------------

/** One of her followers, or a guest aboard one. A follower is no foe: its numbers are the module's, never the chassis's. */
export type Follower = {
  /** Its id in this fight, from 1, never used twice. A follower that leaves and joins again has a new one. */
  readonly id: number;
  /** The uid of its card, which stands in the exhausted pile while it stands; null for a fry, a pup, a ghost, a copy, a kin or a kit piece. */
  readonly card: number | null;
  /** Its card's key, or "fry", "pup", "ghost", or a kit piece's key. A copy has the key of what it copies, a kin that joined her the enemy's id ("kin_squid_1"). */
  readonly key: string;
  readonly tier: number;
  /** The order it joined in: every "in the order they joined" and every tie reads it. Those that eat or strike do so in the order they were told to (`inPlace`). */
  readonly joined: number;
  /** Its body without growth: printed, a 1/1 while young, what the card that made it said for a pup or a kin. */
  power: number;
  toughness: number;
  growth: number;
  damage: number;
  /** Power and toughness bitten out of it for the rest of the fight (`OwnRule` `bites`). */
  holes?: number;
  /** Power and toughness of this turn alone; a doubling adds here. */
  pump: { power: number; toughness: number };
  isNew: boolean;
  tapped: boolean;
  /** Stunned by a hunter's tail, or held by its hooks: it stays tapped through her next turn. */
  stunned?: true;
  /** Tapped since her turn began, by a tail or by hooks, and not by an Act of its own. */
  kept?: true;
  /** It waited the turn before (Rolled-Up Arm): it strikes once more in this one. */
  coiled?: true;
  /** Slimed by the hunter it struck: half its power until it next eats. */
  slimed?: true;
  /** Made Quick by something other than its own card. */
  quick: boolean;
  /** Turns of hers it has started on the floor. */
  stood: number;
  stung: number;
  /** Food it still needs to grow up; null when it is grown or was never young. */
  young: number | null;
  guests: Follower[];
  /** Cards under it: a trick swallowed, cards eaten out of the spent pile. */
  held: number[];
  /** The laid sources it has sunk, by their cards, for its line that lays them again. */
  sank?: number[];
  /** A number a line of its own remembers (`remember`, `num`). */
  num: number;
  /** Extra strikes and passes of this turn: strikes once more, nothing blocks it, strikes or acts and can still guard. */
  more: number;
  clear: boolean;
  wake: boolean;
  /** The turn of hers it leaves as it ends (a copy in the ink); null: none. */
  until: number | null;
};

/** What the module keeps of a foe, by its uid; its health is the chassis's. A kin is a creature: `power` is printed on its data. */
export type Foe = {
  growth: number; tapped: boolean; blocked: boolean; stung: number; dazzled: number;
  /** Which of hers it was before it joined the hunt, by that one's card (`Was.key`). */
  was?: string;
  /** Of the hunter: how much stronger each of its strikes is in this turn of the hunt alone. */
  roused?: number;
  /** A kin that is one of the hunter's own bodies (`FallFoe.part`). */
  part?: true;
};

/** A laid source. Its card stands in the exhausted pile while it lies. */
export type Source = { readonly card: number; readonly colours: readonly Colour[]; readonly laid: number; rested: boolean };
/** A trick that stays, in one of Maren's arms: "For the rest of the fight". */
export type Kept = { readonly card: number; readonly key: string; readonly tier: number; num: number };
/** Mana off a card, from this turn of the fight to that one, both counted; `until` null: until it is cast. */
export type Off = { readonly n: number; readonly from: number; readonly until: number | null };
/** What the module remembers of a card while it lies in a pile or the hand, by its uid: growth it keeps, mana off it, how often it rose this fight. */
export type Memo = { growth?: number; off?: Off[]; rose?: number };
/** A look at the top of the deck that waits for its turn to be asked: the queue is empty first. */
export type Look = { readonly n: number; readonly spend: boolean; readonly grow: number | null; readonly cause: Cause };

export type FallState = {
  /** The heap both sides eat from. */
  fall: number;
  followers: Follower[];
  nextId: number;
  joins: number;
  foes: Record<string, Foe>;
  sources: Source[];
  /** Her mana stones in this fight: how many, and their colours once she has chosen. */
  stones: { readonly n: number; colours: Colour[] | null };
  /** Sources she may still lay this turn. */
  lays: number;
  mana: ManaPool;
  kept: Kept[];
  /** Cards set aside, and the turn each is played by itself. */
  aside: { readonly card: number; readonly turn: number }[];
  memo: Record<string, Memo>;
  looks: Look[];
  /** The card being played, and where it goes as its play finishes (core `playedTo`): a verb that moves it sets `to`. */
  playing: { readonly card: number; to: "hand" | "discard" | "exhausted" | "top" } | null;
  ledger: Ledger;
  /** Power and toughness of this turn for every follower, those that join later in it too. */
  floorPump: { power: number; toughness: number };
  /** Switches a trick throws for the turn or the fight ("the next trick happens twice", "a strike at Maren misses"), by name. */
  flags: Record<string, number>;
  /** Kit pieces waiting for a place. */
  kitWaiting: string[];
  /** The orders of the last END TURN: each guard stands against the strike it names in the hunt's turn after it. */
  orders: Order[];
  /** In the hunt's turn: the strikes of the hunter's that a Dazzle lies on. */
  lit?: StrikeRef[];
  /** A hit took her health this fight. */
  touched: boolean;
  hpAtHit: number;
  /** Carmine's second body has risen. */
  risen: boolean;
  /** Those of hers the hunter holds, in Auntie Glim's mouth or in the Lancetfish, in the order they went in. */
  mouth?: Follower[];
  /** The cards of her draw pile that Carmine's ink has taken, in order. They lie in the exhausted pile, and are out of the fight. */
  inked?: number[];
  /** The cards of hers the Bull Sea Lion has, in the order he took them. They lie in the exhausted pile. */
  loot?: number[];
  /** The signs that close places of her floor (No Vacancy); absent while none hangs. */
  signs?: Signs;
};
/** `at`: the places closed, in the order they were; the first `old` of them have hung since the fight before. `left`: how many of the six were open as the last was hung. */
export type Signs = { readonly at: readonly number[]; readonly old: number; readonly left: number };

// ---- the end of the turn: the payload ---------------------------------------------------------------------------------

/** What a follower does this round: strike, guard one shown strike, eat, wait. One not named waits. */
export type OrderKind = "s" | "g" | "e" | "w";
export const ORDER_KINDS: readonly OrderKind[] = ["s", "g", "e", "w"];
/** A shown strike a guard stands against: the hunter's (`h`; its second of the round is `h2`, and so on) or a kin's, by its uid. */
export type StrikeRef = "h" | `h${number}` | number;
/** `guards` beside `s` or `e`: one that can strike and still guard names the strike it goes back to. `at` beside `s`: the part of the hunter it strikes, by its uid, where the hunter has more bodies than one. */
export type Order = { readonly follower: number; readonly kind: OrderKind; readonly guards?: StrikeRef; readonly at?: number };
/** Why a kin blocks a striker, in the order it looks: it kills and lives; it lives; both die; it saves the hunter. `held`: the hunter holds it out before that one (`carries`). */
export type BlockWhy = "kills" | "lives" | "trades" | "saves" | "held";
export type KinBlock = { readonly kin: number; readonly striker: number; readonly why: BlockWhy };
/**
 * `<id>:<s|g|e|w>[@<part>][><strike>]` joined by commas, then `;light:<strike>.<strike>` (the hunter's strikes she has put a Dazzle on:
 * block.ts `lightsOn`), then `;spend:<uid>.<uid>` (the cards given up at the hand's limit).
 */
export type FallPayload = { readonly orders: readonly Order[]; readonly light?: readonly StrikeRef[]; readonly spend: readonly number[] };

/** Which of the hunter's strikes of the round it is, from 0. */
export const strikeNth = (ref: StrikeRef): number => (typeof ref === "string" ? Number(ref.slice(1) || 1) - 1 : -1);

/** Whether two of hers do one thing one after another, so that who was told first is heard: both strike, both eat, or both guard against one strike. */
const inTurn = (a: Order, b: Order): boolean => (a.kind === b.kind && (a.kind === "s" || a.kind === "e")) || (a.guards !== undefined && a.guards === b.guards);

/**
 * Orders in the one order they are written in: by follower, but those that do one thing one after another stand in the
 * order they were told to. In that order they eat, strike and meet a strike.
 * Regression (three runs by hand, 2026-12-23): guards met a strike as they had joined, whichever she put first. Then the
 * first stranger's run, 2026-12-23: five guesses at who strikes first, all wrong; it was the order they had joined.
 */
export function inPlace(orders: readonly Order[]): readonly Order[] {
  const left = [...orders];
  const out: Order[] = [];
  while (left.length > 0) {
    const free = left.filter((o, i) => !left.slice(0, i).some((x) => inTurn(x, o)));
    const next = free.reduce((a, b) => (b.follower < a.follower ? b : a));
    out.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return out;
}

/** The hunter's strikes she has put a Dazzle on, written the one way. */
export const lightText = (on: readonly StrikeRef[]): string => [...on].sort((a, b) => strikeNth(a) - strikeNth(b)).join(".");

/** The payload as a string, in the one order `parsePayload` reads: the orders (`inPlace`), the lights by their strikes, then the cards given up. */
export function payloadText(p: FallPayload): string {
  const orders = inPlace(p.orders)
    .map((o) => `${o.follower}:${o.kind}${o.at === undefined ? "" : `@${o.at}`}${o.guards === undefined ? "" : `>${o.guards}`}`)
    .join(",");
  const light = lightText(p.light ?? []);
  return `${orders}${light === "" ? "" : `;light:${light}`}${p.spend.length > 0 ? `;spend:${p.spend.join(".")}` : ""}`;
}

/** The payload a string names, or why it names none (in words the text game can show). Order of the parts is free. */
export function parsePayload(s: string): FallPayload | { readonly refused: string } {
  const [head = "", ...flags] = s.trim().split(";");
  const orders: Order[] = [];
  for (const part of head.split(",").map((x) => x.trim()).filter((x) => x !== "")) {
    const m = /^(\d+):([sgew])(?:@(\d+))?(?:>(h\d*|\d+))?$/.exec(part);
    if (m === null) return { refused: `"${part}" is not an order: a follower's number, a colon, and s, g, e or w` };
    const kind = m[2] as OrderKind;
    if (m[3] !== undefined && kind !== "s") return { refused: `"${part}": only one that strikes is sent at a part of the hunter` };
    if (m[4] !== undefined && kind === "w") return { refused: `"${part}": one that waits guards nothing` };
    if (orders.some((o) => o.follower === Number(m[1]))) return { refused: `follower ${m[1]} has two orders` };
    const guards = m[4] === undefined ? undefined : m[4].startsWith("h") ? (m[4] as StrikeRef) : Number(m[4]);
    orders.push({ follower: Number(m[1]), kind, ...(m[3] === undefined ? {} : { at: Number(m[3]) }), ...(guards === undefined ? {} : { guards }) });
  }
  let spend: number[] = [];
  let light: StrikeRef[] = [];
  for (const f of flags.map((x) => x.trim()).filter((x) => x !== "")) {
    if (f.startsWith("light:")) {
      const refs = f.slice(6).split(".").filter((x) => x !== "");
      const wrong = refs.find((x) => !/^h\d*$/.test(x));
      if (wrong !== undefined) return { refused: `"${wrong}" is no strike of the hunter's to put a Dazzle on` };
      light = refs as StrikeRef[];
      continue;
    }
    if (!f.startsWith("spend:")) return { refused: `"${f}" is not spend` };
    spend = f.slice(6).split(".").filter((x) => x !== "").map(Number);
  }
  if (spend.some((n) => !Number.isInteger(n) || n < 0)) return { refused: "spend names cards by their numbers" };
  return { orders, ...(light.length > 0 ? { light } : {}), spend };
}

// ---- the hunt: `mech.fall` on a foe and on a case ----------------------------------------------------------------------

export type { Family };
/**
 * A foe's own. The hunter is the other player, a life total; a kin is a creature, its toughness its health. `threads`:
 * what it hits, or what hits it, is Stung that much. `shell`: each hit on it is that much smaller. `blind`: it cannot be Dazzled. `dark`: its numbers
 * show only while the floor glows. `part`: a kin that is one of the hunter's own bodies (mechanics/fall/parts.ts). `second`: the body it rises in when it falls, and the health each kin it eats adds.
 * `own`: a hunter's own rule. `turned`: how many turns it has for once that rule has turned its fight (foes.ts `TURNED`), by
 * whether it frenzies in them, and how much stronger each is than the one before.
 */
export type FallFoe = {
  readonly role: "hunter" | "kin";
  readonly family: Family;
  readonly power: number;
  readonly threads?: number;
  readonly shell?: number;
  readonly blind?: true;
  readonly dark?: true;
  readonly part?: true;
  /** The hunter's stages: the turn it begins to hunt, the turn it frenzies, and how much stronger each frenzied turn is. */
  readonly stages?: { readonly hunts: number; readonly frenzies: number; readonly grow: number };
  readonly second?: { readonly health: number; readonly each: number };
  readonly own?: OwnRule;
  readonly turned?: { readonly turns: number; readonly frenzy: boolean; readonly grow: number };
  /** Of one with more on Hard: the health its marks are written for. There it has more, and turns of its own (foes.ts `HARDER`). */
  readonly written?: number;
  /** Of one with more on Regular too: the health it had there before that, by which a fight begun before goes on. */
  readonly before?: number;
};
/**
 * A hunter's own rule: the one thing true in its hunt and in no other. `says` is the whole of it, in twelve words or
 * fewer, and stands on its plate; `word` is what the fall does by it (mechanics/fall/own.ts, one entry a word).
 *
 * - `fewer`: each of its turns is one strike, made once for every `each` health it has left.
 * - `leaves`: once it has eaten `at` food it swims away, and that is a hunt won.
 * - `ring`: each turn after the first closes one of her places, down to `least`.
 * - `told`: its turns say it themselves (a dive, a tail), and the fall does nothing more.
 * - `sleeps`: it does nothing until one hit takes `from` of its health or more, or until turn `until`; then come its `turns`
 *   waking turns, round and round. Each round it ends asleep it has `fat` more health and has grown `harder`.
 * - `cap`: each hit on it takes `most` of its health at the most.
 * - `cuts`: each of hers that took health off it, once its strikes of the moment are done, is hit for as many as struck this
 *   turn, itself too: a hit as a Rake is, and no strike.
 * - `jets`: it loses `most` health a turn at the most. Then it is out of reach of everything until her next turn starts.
 * - `lights`: no strike of hers finds it while `from` of its kin stand that are not Dazzled, and nothing else she does but its Sting.
 * - `lamps`: each cloud she inks, one a card and as often as it happens, is a strike more, for `each`, in its next turn, `most` of them at the most.
 * - `tires`: its strikes are weaker each turn, as its turns are written.
 * - `holds`: its turns swallow her biggest; once what it holds comes to `at` toughness it floats away, and that is a hunt won.
 * - `barrels`: the first strike of its own each turn that takes health off her sinks her smallest, which stands with it as a
 *   kin, `kin`, while it has fewer than `most` of them.
 * - `crowds`: each of its strikes is 1 stronger for each follower of hers that stands there as the hunt's turn begins.
 * - `smells`: each of its strikes is 1 stronger for each food in the fall as the hunt's turn begins.
 * - `arms`: it strikes once more, for `each`, for every follower that struck this turn, `most` times at the most.
 * - `buried`: no strike of hers finds it in her turn, and a guard hits it back as it would a kin. In the hunt's turn it is out
 *   of the mud, and what strikes it back then finds it too.
 * - `ribbons`: it has `from` of its `of` arms down as the hunt begins. One more comes down as each turn ends, but not on one she inked in; it strikes once for each that is down.
 * - `breath`: it has `at` breaths. One goes as each turn ends, and one as a guard lives through the first strike of its turn;
 *   with none left it goes up for air, and that is a hunt won.
 * - `cannibal`: a kin that sinks it eats: it leaves no food, and from then on the hunter strikes once more a turn, for `each`, `most` times at the most.
 * - `bites`: a strike of a kin's that no guard meets lands on her biggest follower and not on her, and what a kin's strike
 *   takes of anyone's toughness is gone for the fight.
 * - `feeds`: each of hers that it sinks gives it `each` health, on top of all it has where it has lost none.
 * - `wards`: each hit on it is `each` smaller for every `kin` that stands by it. Its Sting is no hit.
 * - `curls`: a strike of hers that hurts it curls it up, and through her next turn nothing does. Tricks, Vents and Sting do not curl it up.
 * - `carries`: it holds its `kin` out before her biggest striker, whoever that is, and before nobody else. While none stands
 *   by it, it picks up another: she has one whole turn without.
 * - `tall`: no strike of hers of less than `at` reaches it, and `each` more with every turn after the first: the strike as it
 *   comes, with Shoal and all. Tricks, Vents and Sting do.
 * - `hooks`: whoever meets a strike of the hunter's and lives stays tapped through her next turn.
 * - `slimes`: whoever takes health off it with a strike, or meets a strike of its and lives, has half its power until it next eats.
 * - `keeps`: what it sinks it has swallowed whole: that has not sunk, and leaves no food. For every `each` health it loses
 *   while it holds any, the biggest joins again. It has room for `most`; past them what it sinks has sunk, as in any hunt, so
 *   that no deck ever lies in there whole.
 *
 * The three bosses'. Each turns its own fight once, for good:
 * - `sword`: the first guard to live through a strike of his sword keeps it, and has its power; that turns it.
 * - `mouth`: each of hers that takes health off her is in her mouth from then on. With `at` health left (Hard's number) her
 *   light goes out and all of them swim out; that turns it. `holds`: the card of hers that is in there from the start.
 * - `smallest`: as the hunt's turn begins he eats the smallest creature, and each strike of that turn has its power. Rising
 *   turns it: nothing hurts him for the rest of the turn he fell in, and from then on he eats `risen` a turn, and one more for
 *   each kin he ate as he fell, and loses `jets` health a turn at the most, as one that `jets` does.
 * - `blood`: a kin's strike goes for whoever has lost health this turn: Maren, the hunter himself, both or neither. With `at`
 *   health left (Hard's number) he cannot stop bleeding, so he has bled in every turn from then on, and `more` of `kin` come
 *   on the next one; that turns it.
 * - `clasp`: each strike of hers that takes health off Maren is an arm round her, and from the next turn every strike is 1
 *   stronger for each, hers and Maren's. With the arm that is the `at`th she lets go of `holds` and squeezes; that turns it.
 *   A squeeze reaches Maren too, so it is one arm more. `most`: how many arms she has.
 * - `whale`: as the hunt's turn begins he takes up to `each` food out of the fall, less what hers ate or burned of it this
 *   turn, and each strike of his is 1 stronger for every `per` of it from then on. The turn in which he leaves nothing in the fall turns it.
 * - `inks`: once she has drawn for the turn, the next `cards` cards of her draw pile lie open under his ink, and those that lie
 *   there still as the hunt's turn begins are gone for the fight. Each `each` health he has lost in the turn clears one of
 *   them, the next to be drawn first. The turn in which her draw pile has run out turns it.
 * - `steals`: as the hunt's turn begins he takes the card in her hand that costs most as it stands then; of those alike the one
 *   she has held longest. With `at` health left (Hard's number) he drops them all into her hand, each for nothing until it is
 *   cast, and takes no more; that turns it.
 * - `parts`: it is several bodies (mechanics/fall/parts.ts), and each strike of those that stand is `each` stronger for every
 *   one that has fallen. One of them, the brood, strikes nobody: each turn it makes every strike of the others 1 stronger
 *   for good, and 1 more for every one that has fallen.
 * - `blinds`: as the hunt's turn begins she blinds Maren to the colour Maren has spent most mana on this turn, by the colours
 *   of the cards cast: through her next turn no source of that colour gives any, nor a stone. Of two she has spent as much on
 *   it is neither; a card of two colours counts for both, and one of none for none; a source of two gives the other. With
 *   `at` health left (Hard's number) her second lamp opens: from the next turn on it is the two colours; that turns it.
 */
export type OwnRule = { readonly says: string } & (
  | { readonly word: "fewer"; readonly each: number }
  | { readonly word: "leaves"; readonly at: number }
  | { readonly word: "ring"; readonly least: number }
  | { readonly word: "told" }
  | { readonly word: "smells" }
  | { readonly word: "crowds" }
  | { readonly word: "arms"; readonly each: number; readonly most: number }
  | { readonly word: "buried" }
  | { readonly word: "ribbons"; readonly of: number; readonly from: number }
  | { readonly word: "breath"; readonly at: number }
  | { readonly word: "feeds"; readonly each: number }
  | { readonly word: "wards"; readonly each: number; readonly kin: string }
  | { readonly word: "curls" }
  | { readonly word: "carries"; readonly kin: string }
  | { readonly word: "tall"; readonly at: number; readonly each: number }
  | { readonly word: "hooks" }
  | { readonly word: "slimes" }
  | { readonly word: "keeps"; readonly each: number; readonly most: number }
  | { readonly word: "sleeps"; readonly from: number; readonly until: number; readonly turns: number; readonly fat: number; readonly harder: number }
  | { readonly word: "cap"; readonly most: number }
  | { readonly word: "cuts" }
  | { readonly word: "jets"; readonly most: number }
  | { readonly word: "lights"; readonly from: number }
  | { readonly word: "lamps"; readonly each: number; readonly most: number }
  | { readonly word: "tires" }
  | { readonly word: "holds"; readonly at: number }
  | { readonly word: "barrels"; readonly kin: string; readonly most: number }
  | { readonly word: "cannibal"; readonly each: number; readonly most: number }
  | { readonly word: "bites" }
  | { readonly word: "sword" }
  | { readonly word: "mouth"; readonly at: number; /** How many strikes more she makes in the turn her light goes out. */ readonly answers: number; readonly holds: string }
  | { readonly word: "smallest"; readonly risen: number; readonly jets: number }
  | { readonly word: "blood"; readonly at: number; readonly kin: string; readonly more: number }
  | { readonly word: "clasp"; readonly at: number; readonly most: number; readonly holds: string }
  | { readonly word: "whale"; readonly each: number; readonly per: number }
  | { readonly word: "inks"; readonly cards: number; readonly each: number }
  | { readonly word: "steals"; readonly at: number }
  | { readonly word: "parts"; readonly each: number }
  | { readonly word: "blinds"; readonly at: number }
  | { readonly word: "splits"; readonly at: number; readonly kin: string }
);
export type OwnWord = OwnRule["word"];
export const OWN_WORDS: readonly OwnWord[] = ["fewer", "leaves", "ring", "told", "sleeps", "cap", "cuts", "jets", "lights", "lamps", "tires", "holds", "barrels", "cannibal", "bites", "smells", "crowds", "arms", "buried", "ribbons", "breath", "keeps", "feeds", "wards", "curls", "carries", "tall", "hooks", "slimes", "sword", "mouth", "smallest", "blood", "clasp", "whale", "inks", "steals", "parts", "blinds", "splits"];
/**
 * A foe's word to the fall in its intent. A strike is core's `attack` with its words; a Call is core's `summon`. `rest`
 * is a hunter's quiet turn; `tail` stuns each follower that struck this turn, which stays tapped through her next; `swallow`
 * takes her biggest follower whole; `air`: it goes up to breathe, and the hunt is won; `stir`: it noses food up out of the
 * mud into the fall; `brood`: every strike of the hunter's other bodies is so much stronger for good.
 */
export type FoeEv = "eat" | "grow" | "wait" | "rake" | "rest" | "tail" | "swallow" | "air" | "stir" | "brood";
export const FOE_EVS: readonly FoeEv[] = ["eat", "grow", "wait", "rake", "rest", "tail", "swallow", "air", "stir", "brood"];
/** The words on a foe's strike. `light` and `heavy` say its weight; a heavy one stops at a guard unless it says `through`. `sword`: it is made with his sword (`OwnRule`). */
export type HitFlag = "light" | "heavy" | "through" | "beckon" | "gape" | "sting" | "sword" | "squeeze" | "lamp" | "eaten";
export const HIT_FLAGS: readonly HitFlag[] = ["light", "heavy", "through", "beckon", "gape", "sting", "sword", "squeeze", "lamp", "eaten"];
export type FightDeed = "together" | "untouched";
/** `mech.fall` on a case: the food it opens on, whether the kit stands with her, its deeds, and the kin that come, by turn. `every`: one more as each turn starts, from that turn on. */
export type FallCase = { readonly fall?: number; readonly kit?: true; readonly deeds?: readonly FightDeed[]; readonly arrivals?: Readonly<Record<string, readonly string[]>>; readonly every?: { readonly from: number; readonly kin: string } };

// ---- the run: `run.mech.fall` -------------------------------------------------------------------------------------------

export type Met = { readonly act: number; readonly stop: string; readonly piece: string };
export type Pending = {
  readonly act: number;
  readonly stop: string;
  readonly piece: string;
  readonly way: number;
  readonly step: "give" | "take" | "practise" | "out";
  readonly options?: readonly string[];
};
/**
 * Every card she owns is in core's `run.deck`; those staying home are listed here, and no fight's draw pile holds them.
 * `cast`: how often she has cast each card, by uid. `fed`: the pairs of cards where one has fed the other in a fight, as
 * "a>b" by key: the deck page draws a line for each, and never before.
 */
export type FallRun = {
  kit: string[];
  home: number[];
  /** Those of her first cards she put back in the deck herself: they are as chosen as one she took. */
  readonly kept?: readonly number[];
  /** Only in a run played by hand, which is asked who stays home for a card taken (home.ts): how many she took at this stop, and who stayed for them. */
  readonly asks?: { readonly taken: number; readonly sent: readonly number[] };
  cast: Record<string, number>;
  fed: string[];
  practised: number;
  passed: number;
  readonly met?: readonly Met[];
  readonly pending?: Pending;
  /** What cards have grown in fights won, by their numbers in the deck: `grown` for the rest of the run, `next` for the next fight they join. */
  readonly grown?: Readonly<Record<string, number>>;
  /** The halves of a pair she held as this act began (mechanics/fall/pairs.ts); absent for none. */
  readonly halves?: { readonly act: number; readonly held: readonly string[] };
  /** The hunter of the hunt won last went away alive, by its own rule; absent for one that sank. */
  readonly away?: true;
  /** The places she closed in the fight won last: they stay closed in the next. Absent for none. */
  readonly shut?: readonly number[];
};

// ---- what is told: `emitMech`'s `ev`, for the log, the beats and the forecast -----------------------------------------------

/**
 * The fall's public events, in the log as `{ e: "mech", by: "fall", ev, n, about }`. `about.block` is the follower's id
 * and `about.foe` the foe's uid where there is one; `about.own` is `ToldOf`, the whole of it with its cause.
 */
export const FALL_EV = {
  // her turn
  join: "join", // a follower joins; n: its id
  sink: "sink", // a death sinks; n: food it left; `was` in own
  leave: "leave", // it goes back to her hand, or is gone; n: its id
  room: "room", // a full floor made room: who sank for it; n: its id (the `sink` follows)
  eat: "eat", // a follower eats by its order; n: food
  gulp: "gulp", // a follower gulps, as it strikes or by a card; n: food
  grow: "grow", // n: by how much; `who` is a card where it grows in her hand
  pump: "pump", // power this turn; n: how much. A doubling is one
  drop: "drop", // food put in by a card; n: food
  vent: "vent", // n: food burned
  paid: "paid", // food pays a part of a card's cost (Paid in Fish): who; or it turns into mana, for nobody (Oil Flask); n: food
  hit: "hit", // a card's or a line's damage to a foe; n: damage
  hurt: "hurt", // damage to one of hers that is no strike; n: damage
  sting: "sting", // a mark laid; n: how much
  stung: "stung", // Sting done as its side's turn starts; n: damage
  dazzle: "dazzle", // n: 1
  mana: "mana", // mana gained by a card; n: how much
  lay: "lay", // a source goes down; n: its card's uid
  unlay: "unlay", // a laid source sinks or comes back; n: its card's uid
  look: "look", // a look at the deck; n: cards looked at
  act: "act", // a follower Acts; n: its id
  ink: "ink", // she inks; n: the ink's number this fight
  cloud: "cloud", // one card's cloud; n: the card's uid
  stones: "stones", // the stones' colours are chosen; n: how many
  arm: "arm", // a trick goes into one of Maren's arms; n: its card's uid
  aside: "aside", // a card set aside, or played by itself; n: its card's uid
  grown: "grown", // a young one is grown; n: its id
  most: "most", // a line has happened LINE_MOST times and does no more this turn, n: LINE_MOST; or a chain was too long and nothing more answers it, n: 0
  becomes: "becomes", // a creature that stands is another now, in size or in kind; n: 0; `was` in own
  signs: "signs", // a place of hers is closed for this fight and the next; n: which of the six
  given: "given", // she, or a follower, may do more than before, or a strike at her will do less: `gives` in own says what; n: how often
  fused: "fused", // several are one from now on; n: how many bodies it has
  borrows: "borrows", // one that has what the others have (Siphonophore) has more or less of it than before; n: how many keywords
  swallows: "swallows", // a follower swallows a kin whole: about.foe; n: the kin's power
  back: "back", // a card comes to her hand from her spent pile, or from a look nobody was asked about; who: it, n: 1
  heals: "heals", // Maren gets health back; n: how much
  sounds: "sounds", // a line of a creature, a held trick or a keepsake happens; n: 0. Its cause is who did it
  // the round
  spend: "spend", // a card given up at the hand's limit; n: its uid
  block: "block", // a kin blocks a striker; n: the striker's id
  strike: "strike", // a striker wounds the hunter; n: damage, also where it has less health left
  blow: "blow", // a striker's blow lands on what blocks it, or a guard's on what it guards against; n: damage
  guard: "guard", // a guard meets a strike in the hunt's turn; n: damage taken
  trades: "trades", // a strike of the hunter's comes for no more than a follower's power this round: about.foe; `strike` in own says which, and what it showed; n: that power
  gives: "gives", // Maren gives an arm of hers; n: the health that costs her
  missed: "missed", // a strike of the hunt's misses; n: 0; `who` is the foe
  reaches: "reaches", // a strike of the hunt's reaches Maren; n: how hard, also where she has less health left; about.foe
  rise: "rise", // a follower goes up to her hand by its Rise; n: what its card costs now
  huntEats: "hunt-eats", // the hunt eats; n: food; about.foe
  noEats: "no-eats", // a foe that goes to eat is kept from it by Blot; n: 0
  huntGrows: "hunt-grows", // a foe Grows; n: by how much; about.foe
  stays: "stays", // a kin waits, untapped; about.foe
  rests: "rests", // the hunter has a quiet turn; about.foe
  // the hunter's own rule (`OwnRule`)
  stuns: "stuns", // the hunter's tail stuns one of hers that struck, or its hooks hold one that guarded (its cause is the rule): about.foe; n: 0
  slimes: "slimes", // one of hers has struck it, and is slimed: about.who; n: its power now
  fewer: "fewer", // it has health for fewer strikes than it showed; n: how many are left
  away: "away", // it swims away, and the hunt is won; n: what its rule counted, food eaten or toughness held
  ring: "ring", // its ring closes one of her places; n: how many are left
  swallowed: "swallowed", // the hunter swallows one of hers whole: about.foe; n: its toughness; `was` in own
  frees: "frees", // the hunter is hurt enough to let go this one, which it had swallowed (its `join` follows): about.foe; n: how many it still holds; `was` in own
  crowds: "crowds", // as the hunt's turn begins it sees how many of hers there are; n: that, and how much stronger each of its strikes is this turn
  smells: "smells", // as the hunt's turn begins it smells the fall; n: the food, and how much stronger each of its strikes is this turn
  arms: "arms", // as the hunt's turn begins, a strike more for each that struck; n: how many
  unfound: "unfound", // a strike of hers does not find it; n: 0; `who` struck, about.foe
  air: "air", // it goes up to breathe, and the hunt is won; n: the turn
  breath: "breath", // a guard has lived through the first strike of its turn, and that costs it a breath; n: how many it has left
  armStays: "arm-stays", // she has inked, and its next arm does not come down this turn; n: how many are down
  feeds: "feeds", // the hunter has sunk one of hers, and gets health for it: about.who; n: how much
  lamps: "lamps", // each cloud she inked has lit a lamp of the hunter's; n: how many burn for its next turn
  cannibal: "cannibal", // the hunter eats one of its own that sank, and strikes once more each turn: about.who and `was` in own: which; about.foe: the hunter; n: how many it has eaten
  fattens: "fattens", // it has slept through a round, and has more health; n: how much
  hushes: "hushes", // a card of hers has hushed the hunter, and its own rule does not count; n: the last turn it does not count in
  curls: "curls", // a strike has hurt it, and it curls up; n: the turn of hers through which nothing hurts it
  jets: "jets", // it has lost all it loses in a turn, and jets off: nothing finds it until her next turn; n: that much
  wakes: "wakes", // the hunter that slept is awake; n: the first turn it strikes on
  bitten: "bitten", // a kin's strike that nobody guards lands on her biggest: about.foe; n: the toughness it takes for good; `strike` in own
  blood: "blood", // one of his pack bites the hunter himself, who has bled this turn: about.foe is the hunter, `who` in own the one that bites; n: the health it takes; `strike` in own
  circles: "circles", // one of his pack bites nobody, for neither he nor Maren has bled this turn: about.foe; n: 0; `strike` in own
  mad: "mad", // he cannot stop bleeding, and his pack is mad with it: from now on he has bled in every turn; n: how many more come on the next
  sword: "sword", // his sword breaks off in the guard that lived through it, which keeps it; n: the power it gives
  mouth: "mouth", // she closes her mouth on one of hers that struck her, or as the fight opens on the one she had: about.foe; n: how many she holds now; `was` in own
  clasp: "clasp", // a strike of hers that reached Maren is an arm round her: about.foe; n: how many hold her now
  letsGo: "lets-go", // she lets go of the one she had, to hold Maren with all her arms (its `join` follows): about.foe; n: how many hold her
  lightOut: "light-out", // her light goes out, and all in her mouth swim out (a `join` each follows); n: how many
  steals: "steals", // he takes a card out of her hand: `who`; n: how many he has
  drops: "drops", // he drops every card he took; n: how many. A `back` each follows: at once in her turn, else as his begins
  partFell: "part-fell", // one of the bodies the hunter is has fallen: `who`; about.foe: the hunter; n: how much harder each strike of the others is from now on than it was written
  splits: "splits", // the hunter breaks in two; n: the health each half has
  broods: "broods", // the brood makes every strike of the others harder for good; n: how much harder each is from now on than it was written
  blinds: "blinds", // she blinds Maren to a colour, which gives no mana next turn: about.colour; n: how many of her sources and stones that is
  secondLamp: "second-lamp", // her second lamp opens: from the next turn on she blinds Maren to two colours; n: 0
  meal: "meal", // he eats a creature, hers or his own: about.foe; n: the power it gives each strike of his this turn; `was` in own. The `sink` follows
  bare: "bare", // nothing is left of the whale as he has eaten, and he frenzies from the next turn; n: 0
  covers: "covers", // a card of her draw pile is gone under his ink, for the fight: `who`; n: how much more damage to him would have cleared it
  clears: "clears", // his ink comes off a card of her draw pile, for what he has been hurt: `who`; n: 0
  dry: "dry", // her draw pile has run out, and he frenzies from the next turn; n: 0
  stage: "stage", // the hunter's stage begins; n: 1 circles, 2 hunts, 3 frenzies
  arrives: "arrives", // kin that the case said would come, or one of hers that the hunter sank and has turned: about.foe is the follower then, and `was` it; n: 1
  second: "second", // Carmine's second body rises, his kin eaten; n: its health
  flee: "flee", // the kin flee as the hunter falls; n: how many
  deed: "deed", // a deed of the fight was done, as it is won; n: its place among the fight's deeds, from 0
} as const;
export type FallEv = (typeof FALL_EV)[keyof typeof FALL_EV];
/** `about.own` of each: whom it is about, the other side of it, what set it off, and a gone creature as it last stood. */
/** `colour`: of a cloud, told once for each colour a card gives the ink. `was` also on a join: the size of what joined. */
/** `strike`, of a `guard`, a `missed` and a `reaches`: which of the strikes shown it is of, and how hard that comes before any guard. */
/** `past`, of a `strike`: it is what a blow on the kin that blocks it carried past (Through), and no strike of its own. So each `blow`, and each `strike` without it, is where one strike of hers lands. */
export type ToldOf = { readonly who?: Who; readonly foe?: Who; readonly cause: Cause; readonly was?: Was; readonly colour?: Colour; readonly gives?: Gives; readonly strike?: { readonly ref: StrikeRef; readonly n: number; /** What of it comes to the guard that meets it here. */ readonly left?: number }; readonly past?: true; /** The keepsake of hers that had a hand in the number, and how much of it. */ readonly keepsake?: { readonly key: string; readonly n?: number } };
/**
 * What `given` gives. A follower: strikes once more, or twice in her next turn, can strike or act and still guard, Rise, toughness this turn. She: a source more to lay,
 * strikes at her that miss, the next trick again or for nothing, her next follower to sink back, all her followers Rise.
 * A card in her hand: another cost, `n` mana in all; one whose follower stands as a fight is won: growth for the rest of the run, or for the next fight it joins. A foe: its Sting off its strikes.
 */
export type Gives = "strikes" | "guards" | "allrise" | "lays" | "misses" | "again" | "free" | "saves" | "costs" | "weaker" | "run" | "coils" | "toughness" | "dry";

// ---- what a play would do (rules 12, "What the screen must show") ----------------------------------------------------------

/** One thing that would happen, as the screen and the text game tell it: the event with its cause. */
export type Told = ToldOf & { readonly ev: FallEv; readonly n: number };
/** One of hers that will take its Sting as her next turn starts, and whether it sinks of it. */
export type StingAhead = { readonly follower: number; readonly n: number; readonly sinks: boolean };
/** What the hunter's ring does as her next turn starts: how many places it leaves her, and who sinks for want of one. */
export type RingAhead = { readonly places: number; readonly sinks: readonly number[] };
/** Mana that waits for her next turn: how much, and how much food goes for it. */
export type ManaAhead = { readonly more: number; readonly food: number };
/** A strike of the hunt's next turn, as it will be shown: `hidden` for one whose number nobody can see. */
export type NextStrike = { readonly ref: StrikeRef; readonly foe: number; readonly amount: number; readonly flags: readonly string[]; readonly hidden?: true };
/**
 * One playing of an action on a copy, everything hidden taken out of it: every event in order, and the state after. For
 * END TURN, `hunt`: where in `told` the hunt's turn begins (its length where nothing comes of it), or null where the
 * fight is over before it; and `stings`, `ring` and `back`: what comes just past `after`, before she can do anything about it.
 * `starts`: the fight as her next turn has started, or null where none does. `back`: who joins her as it starts, by their ids, up to the first card nobody has seen.
 * `dawn`: what the hunter loses of its health as it starts, whatever cards come then (one that joins may strike or have others strike).
 * `next`: the strikes the hunt shows once that turn has started, before she has told anybody anything in it.
 * `drops`: the food that falls as that turn starts, up to the first card nobody has seen. `mana`: what she then has beside what her sources and
 * stones give, up to the same card, and how much food of what this turn leaves is gone for it (Oil Flask). `drawn`: for each card that comes to her
 * hand from the deck, how much was told before it.
 */
export type Playing<S> = { readonly drops: number; readonly mana: ManaAhead; readonly next: readonly NextStrike[]; readonly told: readonly Told[]; readonly drawn: readonly number[]; readonly after: S; readonly hunt: number | null; readonly stings: readonly StingAhead[]; readonly ring: RingAhead | null; readonly starts: S | null; readonly back: readonly number[]; readonly dawn: number };
/**
 * What an action would do, and what it cannot know. `draws`: cards that would be drawn or looked at, the first of them
 * before `told[from]`. `others`, played when first asked for: where there are any, the action played on with other cards on top of the deck, a look
 * answered in each: what is the same in all of them comes so whatever the cards are, and what is not hangs on them.
 * `blind`: the foes whose move is hidden, so that nothing of theirs is told and what they do comes on top of it.
 * `whole`: of an END TURN that is the end of her, the same turn with health enough to stand through every strike of it: what
 * would have come after the one that felled her is in no other place. Null where she lives.
 */
export type Ahead<S> = Playing<S> & {
  readonly unknown: { readonly draws: number; readonly from: number | null };
  readonly others: () => readonly Playing<S>[];
  readonly blind: readonly number[];
  readonly whole: Playing<S> | null;
};

// ---- tuning: `content.tuning.mech.fall` -------------------------------------------------------------------------------------

export type FallTuning = {
  /** Places on her floor, and how many kin stand at most. */
  readonly floor: number;
  readonly hand: { readonly limit: number; readonly late: number; readonly lateAct: number; readonly opening: number };
  readonly draw: { readonly perTurn: number; readonly sources: readonly [number, number] };
  /** How many sources a deck holds, and how many cards beside them make it a bigger one, which holds more. */
  readonly sources: { readonly few: number; readonly more: number; readonly from: number };
  /** How many sources she may lay on turn 1, and on each later turn. */
  readonly lays: { readonly first: number; readonly later: number };
  readonly eat: number;
  /** The most food one that sinks leaves. */
  readonly deathMost: number;
  /** What the hunter takes for each food vented. */
  readonly vent: number;
  /** What a Through strike loses more at the first guard, the second, the third and after. */
  readonly through: readonly number[];
  /** The Sting that Threads leave on what they hit, or on what hits them. */
  readonly threads: number;
  readonly guests: number;
  readonly young: number;
  /** The clouds: a ghost's toughness, what each kin and the hunter take. */
  readonly ink: { readonly ghost: number; readonly kin: number; readonly hunter: number };
  /** The least cards beside its sources a deck holds, by act; her stones, by act. */
  readonly least: readonly [number, number, number];
  readonly stones: readonly [number, number, number];
  /** Whether a card she owns can be left at home (`FallRun.home`). Passing a card pays only where it can (the owner, 2026-12-22). */
  readonly collection: boolean;
  readonly pass: { readonly heal: number; readonly catch: number };
  /**
   * The offers: the chance in a hundred that a page holds another card of a build she owns `of` cards of. `other`: how
   * many times as likely the other half of a pair is for a run that holds one, wherever a card or a keepsake is drawn.
   */
  readonly offers: { readonly of: number; readonly again: number; readonly bristlemouth: number; readonly other: number };
  /** Cards and keepsakes that ask for each other, by key (mechanics/fall/pairs.ts). The pack names them (content/pairs.ts). */
  readonly pairs: readonly (readonly [string, string])[];
  readonly practice: { readonly price: number; readonly more: number };
  readonly catch: { readonly normal: number; readonly elite: number; readonly boss: number };
  readonly deedPays: number;
  /** What the searching bot likes beyond what its value sees, in health for each follower that rises. 0 in the game; a measure sets it (`--tuning mech.fall.likes.rise=3`). */
  readonly likes: { readonly rise: number };
  /** How much less a card costs from then on, each time it rises. */
  readonly rise: number;
  readonly unknown: { readonly littleHealth: number; readonly someHealth: number; readonly littleCatch: number; readonly someCatch: number; readonly littleHeal: number };
};
export type PelagicTuning = Tuning & { readonly mech: { readonly [FALL]: FallTuning } };

// Every state the save holds is plain JSON; the compiler holds each here.
type IsJson<T> = T extends Json ? true : false;
const jsonHeld: [IsJson<FallState>, IsJson<FallRun>, IsJson<FallCard>, IsJson<FallFoe>, IsJson<FallCase>, IsJson<Keepsake>] = [true, true, true, true, true, true];
void jsonHeld;
