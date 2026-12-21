// The one place a target lives (DESIGN 3.4). A brief names a target by its id and never restates a number.
// A check reads its band here; it holds no literal of its own.
//
// TARGETS are what a game is measured against. LIMITS are the harness's own budgets, slots and ceilings.
// A † stays on a number wherever the number goes: a proposed number is `ledger†` or `invented`, and both
// can only be advisory. The types below make any other class for them a compile error.

/** Who a target is read on. Unless a target says otherwise: the reference player, on Hard, over the whole run. */
export type On = {
  readonly player: "reference" | "newcomer" | "first-timer" | "lab" | "ladder" | "none";
  readonly difficulty: "hard" | "regular" | "both";
};

/** What a reference figure describes. A check compares this with its own `on` field and classes itself. */
export type Population = {
  readonly of: string; // the reference: a game, or a set of pictures
  readonly difficulty: string; // the difficulty the figure was taken on
  readonly slice: string; // the skill slice: all players, first runs, winning runs
  readonly sample: string; // what was counted, and where it is written down
  readonly tag: "read" | "counted" | "inferred";
};

type Base = {
  /** What is measured, in a line a page can print. */
  readonly what: string;
  /** The pass line, in words. */
  readonly line: string;
  /** The number, a range, or null where the line has no free number or is not yet measured. */
  readonly value: number | readonly [number, number] | null;
  readonly unit: string | null;
  /** The ledger rows it comes from. */
  readonly rows: readonly string[];
  readonly on?: On;
  /** The unit of BUILD.md that sets or re-classes it, and what that changes. */
  readonly waits?: string;
  readonly note?: string;
};

/** The seven source classes of DESIGN 3.4, each with the classes it may hold. */
export type Target = Base &
  (
    | { readonly source: "owner"; readonly cls: "gate" | "band" | "advisory"; readonly quote: string }
    | { readonly source: "reference-matched"; readonly cls: "band" | "advisory"; readonly population: Population }
    | { readonly source: "reference-unmatched"; readonly cls: "advisory"; readonly population: Population; readonly bandOn?: On }
    | { readonly source: "reference-inferred"; readonly cls: "advisory"; readonly population: Population }
    | { readonly source: "control"; readonly cls: "band" | "advisory"; readonly fail: readonly string[]; readonly pass: readonly string[] }
    | { readonly source: "ledger†"; readonly cls: "advisory"; readonly row: string; readonly dagger: string }
    | { readonly source: "invented"; readonly cls: "advisory"; readonly because: string; readonly dagger?: string }
  );

const REFERENCE: On = { player: "reference", difficulty: "hard" };
const NEWCOMER: On = { player: "newcomer", difficulty: "regular" };

/** The reference game's per-fight table: base difficulty and first runs, not the strongest player on Hard. */
const SPIRE_BASE = (cell: string): Population => ({
  of: "Slay the Spire",
  difficulty: "base (Ascension 0)",
  slice: "all players, and first runs, 2020",
  sample: `docs/yard/research/gap-spire-run-data-act-and-fight-loss.md, Table 2: ${cell}. Every cell rests on at least 2,000 first-run fights and 140,000 base-difficulty fights.`,
  tag: "counted",
});

/**
 * "Goes off", in engine terms (DESIGN 5.5). Defined here before any check uses the phrase.
 * The two lines are read from the controls of `bold.goes-off`, not from a †.
 */
export const GOES_OFF = {
  growth: "In a boss or elite fight: damage a turn over the last third of the fight against the first third.",
  bigTurn: "The best single turn against the act's median enemy health.",
  run: "A run went off when either measure clears its line in at least one boss or elite fight.",
  // 2026-12-10, BRIEF 5.24 (the owner: "you don't want something where it's just 'use it by itself' or like the card that
  // gets more powerful when you just place it at the end"): a spike is proved with its partners, never alone.
  spike: "A spike is a scaler whose route clears the growth line with the partners it names; one that clears it alone or among filler is self-starting, a fault; one that hands of three cards drawn at random from the pool take over the line in a share not shown under `bold.spike-proved`'s is pool-fed, a fault: its partners are any cards.",
  route: "A route is a scaler (an effect that grows with a count the game keeps) with what feeds it; two that need the same partners are one.",
} as const;

export const TARGETS = {
  // ---- the core bands of the grade (2.8) and Hard (5.2) -----------------------------------------
  "hard.beatable": {
    what: "The reference player's win rate over the whole run on Hard",
    line: "25% or more",
    value: 25,
    unit: "% of runs, at least",
    cls: "band",
    source: "owner",
    quote: "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes / Even an AI player should be able to beat hard.",
    rows: ["L53", "L131"],
    on: REFERENCE,
    note: "A core band, and it decides the grade. Under the line the players block, not the game (5.3).",
  },
  "hard.band": {
    what: "The ledger's band for the same rate",
    line: "25 to 50%†",
    value: [25, 50],
    unit: "% of runs",
    cls: "advisory",
    source: "ledger†",
    row: "L131",
    dagger: "25 to 50%†",
    rows: ["L131"],
    on: REFERENCE,
    note: "The lower edge is the owner's and is `hard.beatable`. The upper edge is proposed.",
  },
  "hard.centre": {
    what: "The reference player's Hard win rate on the build the owner called well-tuned (the anchor)",
    line: "the rate recorded on the anchor; later builds are read against it",
    value: null,
    unit: "% of runs",
    cls: "band",
    source: "owner",
    quote: "I feel like the overall difficulty is well-tuned for hard mode.",
    rows: ["L121"],
    on: REFERENCE,
    waits: "Q4b measures it on the anchor. It is measured again when the reference player's version changes.",
    note: "Four Dollars only. On a new game the centre is a verdict about another game: advisory, printed 'anchored on another game', until a person gives a verdict on that game.",
  },
  "hard.centre-width": {
    what: "How far the Hard win rate may sit from its centre",
    line: "within 10 points†",
    value: 10,
    unit: "points of win rate",
    cls: "advisory",
    source: "ledger†",
    row: "L121",
    dagger: "10 points†",
    rows: ["L121"],
    on: REFERENCE,
    note: "At 300 seeds this is narrower than two intervals, so it is read once at 1,000 seeds or reported (3.6).",
  },
  "bold.goes-off": {
    what: "The share of the reference's wins on Hard that went off (see GOES_OFF)",
    line: "set in the gap between the failing control and the lower passing one; the gap is printed",
    value: null,
    unit: "share of wins",
    cls: "band",
    source: "control",
    fail: ["The anchor (yard-hub 17a6f39b), of which the owner said \"there's nothing that feels like it's going to absolutely pop off\"."],
    pass: [
      "The reference game's own spikes at their published values, modelled on the chassis. The owner's example: \"Like a demon form\".",
      "The first game before ruling 13, where two relics reached Grit 17 by turn 12.",
    ],
    rows: ["L114", "L124", "L133"],
    on: REFERENCE,
    waits: "Z2 reads both lines from the controls. R1 brings the passing control's data.",
    note: "A core band, and it decides the grade. A measure that cannot separate the controls is rewritten.",
  },
  "bold.spike-proved": {
    what: "A spike proved with its partners: every scaler that clears the growth line (`routes.line`) clears it only with the partners it names",
    line: "no scaler clears the line alone (the starter and it, read at up to the lab's three copies) or among filler drawn at random from the pool, pooled; and the share of hands of three drawn at random from the pool that take a scaler over the line is shown under this value (the high end of its 90% interval)",
    value: 0.2,
    unit: "of hands",
    cls: "band",
    source: "owner",
    quote: "And you don't want something where it's just \"use it by itself\" or like the card that gets more powerful when you just place it at the end. / you don't have to do much to set it up. It just kind of happens.",
    rows: ["L124", "B5.24-routes"],
    on: { player: "lab", difficulty: "hard" },
    note: "Until 2026-12-10 it read 'the starter deck plus one card clears the growth line', which rewarded exactly the card that needs nothing beside it (BRIEF 5.24). The owner's earlier asks stand: power that spikes (L124) and comes from things that combine; the fix for a self-starting scaler is a count the player has to arrange, never a cap (L125). Read by `bold.spike-proved` from `pnpm discover:routes`; its plants are a scaler that clears the line among filler and one that only some hands start. The share (harness unit HP-A, 2026-12-10): filler was one draw of four hands, so a scaler whose count the pool's common cards feed read arranged or self-starting by the tool's seed (the second game's T3 r4, referee.md finding 1). It is read over many hands now, and the line is the owner's 'it just kind of happens' put as more runs than not: a deck that adds three such hands holds one that starts it with chance 1 - (1 - p)^3, which passes a half at p = 0.21, a fifth. A scaler shown under it needs what it names; one over it, or not shown under, has partners the pool hands out.",
  },
  "bold.growth-ratio": {
    what: "The ledger's figure for damage that grows through a fight",
    line: "damage a turn at turn 8 at least 3 times turn 2†",
    value: 3,
    unit: "times",
    cls: "advisory",
    source: "ledger†",
    row: "L114",
    dagger: "3 times turn 2†",
    rows: ["L114"],
    on: { player: "lab", difficulty: "hard" },
    note: "Not used as a line (5.5). By arithmetic on published card values the owner's own example reaches about 2.5 times.",
  },
  "bold.big-turn": {
    what: "The ledger's figure for one big turn",
    line: "a best single turn of at least half an elite's health†",
    value: 0.5,
    unit: "of an elite's health",
    cls: "advisory",
    source: "ledger†",
    row: "L114",
    dagger: "half an elite's health†",
    rows: ["L114"],
    on: { player: "lab", difficulty: "hard" },
    note: "Not used as a line (5.5).",
  },
  "bold.systems-multiply": {
    what: "Winning builds whose largest damage channel differs",
    line: "the lab finds at least 2† for each deck",
    value: 2,
    unit: "builds",
    cls: "advisory",
    source: "ledger†",
    row: "L122",
    dagger: "2†",
    rows: ["L122"],
    on: { player: "lab", difficulty: "hard" },
    waits: "Q3: until the lab takes an act, no claim about a three-act build is made.",
    note: "The ledger's 'each system over 30% of the damage in its build' is the maintainer's too, and is not used.",
  },
  "routes.line": {
    what: "The growth line a route clears: a deck's damage a turn over turns 7 to 9 of a long fight against the base's over turns 1 to 3 (the base: the starter less its scalers)",
    line: "set in the gap between the higher failing control and the lower passing one; the gap is printed",
    value: 2.5,
    unit: "times",
    cls: "band",
    source: "control",
    fail: [
      "The first game's starter on Hard: 1.03 [0.95, 1.11].",
      "The starter plus Knuckle Up, a one-time gain of 3 Grit (the reference game's Inflame shape, 'not a spike' in the research): 1.59 [1.47, 1.72].",
    ],
    pass: [
      "The starter plus the reference game's Demon Form at its published value, planted on the chassis (3 energy; 2 Grit at each turn's start): 4.05 [3.75, 4.34]. The owner's example: \"Like a demon form\".",
      "The starter plus the first game's own Bad Temper: 5.48 [5.09, 5.88].",
    ],
    rows: ["L114", "L124"],
    on: { player: "lab", difficulty: "hard" },
    note: "Measured 2026-12-10 (harness unit HJ-A) in `pnpm discover:routes`'s lab shape (LIMITS `routes.*`): the first game at the trunk's head (8ae48b859), its 15 bosses and elites on Hard, 60 fights an arm read to turn 9 with every enemy's health and the player's times 10, the t2 pilot; 90% intervals by resampling fights. Every fight reached turn 9. The Demon Form control reads 4.19 on its own deck's ratio, where the research's fight model gives the reference game's 4.11. The line is the geometric mean of the higher failing reading and the lower passing one (1.59 and 4.05: 2.54), rounded to a tenth; the gap between their intervals is 1.72 to 3.75. Growth is read against the base's early turns, not the deck's own: a scaler whose count starts again each turn (the cards fired before it) multiplies from the first turn, and a deck's own ratio cancels it. To move it: measure the controls again (`packages/discover/test/routes.soak.test.ts` reads them) after the measure changes, and set the line in the new gap. Never move it for one game's result.",
  },
  "map.route-gain": {
    what: "On a map of branching paths, how much a route the player plans beats one taken at random: the same Hard seeds played both ways by the reference player, paired by seed (`pnpm sim:route-gain`)",
    line: "the paired gain in runs won, or in the health the act's last fight starts with, has its 95% interval above this value",
    value: 0,
    unit: "points of runs won, or health",
    cls: "band",
    source: "owner",
    quote: "Remember the golden rule for branching paths is that you can see roughly what's ahead. You can see normal encounter, elite encounter, shop?, whatever your encounter types are. You can see that in advance and you can see the paths in advance so you can basically plot your way out through the act.",
    rows: ["B5.27-route-matters"],
    on: { player: "reference", difficulty: "hard" },
    note: "The rule's point is that a route can be planned; a plan that wins no more than going at random, and arrives at the last fight no healthier, makes the map's choices idle (harness unit HP-A, 2026-12-10). The line is the least a choice can be worth and still matter, so it carries no free number: shown above nothing. Health counts beside wins because a game whose strong player wins nearly every run on its map, or loses nearly every one, can still show its route in the health it ends on. Measured by HO-C on the map's fixture with fights that hurt (the dummy's Swing at 12, Hard, 100 seeds): 56% against 25%, 31.0 points [20.0, 42.0], 5.8 [3.5, 8.0] more health; on the fixture as it is, whose row before the last fight is all rests, 0: its choices do not matter, which the band fails. Read by `content.route-gain`; its plant is a result whose two arms are the same.",
  },
  "routes.count": {
    what: "Separate arranged routes that clear the growth line: two that need the same partners, or where one feeds the other, are one",
    line: "more than one",
    value: 2,
    unit: "routes",
    cls: "band",
    source: "owner",
    quote: "Keep in mind that you want some scaling. You want the player to feel like they're breaking the game a little bit but you want them to have more than one way of doing that.",
    rows: ["L122", "L124", "B5.24-routes"],
    on: { player: "lab", difficulty: "hard" },
    note: "Read by `bold.routes`; its plant is two routes that need the same partners. The reference game's own count is `routes.count-reference`, printed beside it.",
  },
  "routes.count-reference": {
    what: "Separate scaling routes the reference game's winning decks ride, per character",
    line: "about three",
    value: 3,
    unit: "routes",
    cls: "advisory",
    source: "reference-inferred",
    population: {
      of: "Slay the Spire",
      difficulty: "Ascension 20",
      slice: "Heart wins, by character",
      sample: "docs/yard/research/reference-spikes.md section 2: the share of 9,189 A20 Heart-winning decks holding each scaling card. Per character, the cards held by a fifth or more fall in about three groups that feed different counts (Ironclad: Strength, Exhaust, Block; Silent: Poison, Shivs and Discard, Wraith Form; Defect: Focus, Creative AI, Echo Form; Watcher: Stances, Mantra, Deva Form). The grouping is inferred.",
      tag: "inferred",
    },
    rows: ["L122"],
    note: "Advisory: the owner's line is `routes.count`. A pool under this is printed so the pool's designers see the reference game's breadth.",
  },
  "routes.one-route": {
    what: "Of the strongest player's winning decks over whole runs, the share the most-ridden route holds",
    line: "no route rides every one of them",
    value: 1,
    unit: "share of read wins, under",
    cls: "band",
    source: "owner",
    quote: "There are two ways of mega scaling: Temper and that guy, and that guy just kind of scales by itself. This feels a little bit like it's solved.",
    rows: ["L122", "L124", "B5.24-routes"],
    on: REFERENCE,
    note: "Read by `bold.one-route` on at least `routes.least-decks` read decks; its plant is one route that rides every win. The reference game's most-held scaling card sits in 59 to 74% of a character's A20 Heart wins (`routes.share-reference`), printed beside it. The game names no deck as the owner's: a route the starter itself carries rides every deck.",
  },
  "routes.share-reference": {
    what: "The reference game's most-held scaling card, as a share of one character's winning decks",
    line: "at most about three quarters",
    value: 0.75,
    unit: "share of wins",
    cls: "advisory",
    source: "reference-unmatched",
    population: {
      of: "Slay the Spire",
      difficulty: "Ascension 20",
      slice: "Heart wins, by character",
      sample: "docs/yard/research/reference-spikes.md section 2, counted on 9,189 A20 Heart wins: the most-held scaling card per character is Feel No Pain 61% (Ironclad), Footwork 59% (Silent), Defragment 74% (Defect), Rushdown 62% (Watcher).",
      tag: "counted",
    },
    rows: ["L122"],
    on: REFERENCE,
    note: "Another population (players of another game, not this game's reference), so advisory: printed beside `routes.one-route`.",
  },
  // 2026-12-10, ledger LN70 (the owner: "do we not have a harness check that would detect for something like drive home
  // that's just much more powerful than the other abilities?"): no card carries a deck with nothing arranged.
  "strength.far-stronger": {
    what: "What each card a player can hold, the starter's included, is worth with nothing arranged (in the starter as dealt, and in random drafts): its excess over the median card in the same deck, against the next strongest card's (`pnpm discover:strength`)",
    line: "a card that carries the starter as dealt (an excess over the median card at least `strength.times` the next strongest card's, its resampled bound at least `strength.bound`, and at least `strength.share` of the starting health a fight; `strength.group` cards read together), or a starter card whose share of the starter's damage exceeds its share of the effort by `strength.work`, beyond the noise, is listed for the tuning stages; since 2026-12-14 (LN380) it fails nothing",
    value: null,
    unit: null,
    cls: "advisory",
    source: "control",
    fail: ["The second game as the owner played it (b357c55c0, Drive Home counting every action before it), of which he said \"that guy just kind of scales by itself. This feels a little bit like it's solved\"."],
    pass: ["The first game as the owner played it and called Hard well-tuned on (BRIEF 5.10): its pool is the accepted one."],
    rows: ["LN70", "B5.24-routes"],
    on: { player: "lab", difficulty: "hard" },
    note: "Read by `bold.far-stronger` from `pnpm discover:strength` (harness unit HQ, 2026-12-10): two readings, each catching what the other misses (DESIGN 5.5, 'One card far stronger'). The slot: a card against the game's junk in its slot, in the starter as dealt, its excess over the median card. The starter's work: a starter card's share of the starter's damage against its share of the effort. At the lab's pilot (t2), every case at full health on Hard, dev pool (seed 1) and confirm (seed 2): the second game as the owner played it fails on its work, Drive Home 30.1 [28.2, 31.8] and 30.3 [28.7, 31.9] points against 18, where its slot reads only 1.31 and 1.34 times Cairn; the first game passes both, its top The Long Con 1.15 times Loose Thread in the slot and Jab's work 10.3 and 9.8 points. The research's split (docs/yard/research/card-craft.md R8.2): a card worth much in every deck with nothing arranged is an auto-pick, one whose worth swings with the deck around it is synergy. The free numbers are LIMITS `strength.*`, proposed, and every stop page lists them.",
  },
  // 2026-12-13, ledger LN332 to LN335, LN340, LN233 to LN235 (BRIEF 5.43; the owner: "You just need enough variety where
  // people feel like, 'Okay they can't count on a given card appearing.'"): what a run shows of its pool.
  "pool.count-on": {
    what: "The chance a given uncommon, rare or relic is shown in a run, by the drawn offers of whole runs on Hard (`pnpm discover:pool-seen`): the mean over the rarity's cards and the relic kind's relics, a named slot (the same stated list in every run) read apart",
    line: "a player cannot count on a given uncommon, rare, relic or boss relic: each group's chance is at most `pool.count-on-line`, and no named slot shows its same things in more runs than that; commons are counted on in the reference game too, and are read only; a pool wider than that is no fault",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "You just need enough variety where people feel like, \"Okay they can't count on a given card appearing.\"",
    rows: ["LN332", "LN334", "LN340", "LN233", "LN235"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `balance.pool-seen` at A3 and A6 (the stages that build and judge a pool) from the census `content.pool-seen-census` reads at T5 and F3. The owner gave the rule and no number; the line is in LIMITS `pool.count-on-line`. Repeats inside a run and two runs alike are read beside it, never a fault alone: the reference shows each common 2.5 times a run (63% of its common offers repeat one already shown), so a card shown twice is the reference's own design, and the rows say 'again and again' (LN332). The reference's numbers are POOL_REFERENCE below.",
  },
  // 2026-12-13, ledger LN296 (BRIEF 5.40, the owner of the second game's Temper: "the first couple of fights are hard if
  // you pick Temper and then it's just cruising").
  "cruise.none": {
    what: "Whether one early pick carries the run: each card's census arm (the strongest player's whole runs on Hard with the card added as the run starts and no card taken after it), its runs won and what its fights after each run's first few cost against those first few (`pnpm discover:census`)",
    line: "no card, taken first with no card after it, wins `cruise.wins-line` of Hard runs or more while its later fights' cost over its first `cruise.early-fights` fights' is at most `cruise.cost-share` of the starter's own on the same seeds",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "Basically as soon as you can start getting upgrades, the first couple of fights are hard if you pick Temper and then it's just cruising.",
    rows: ["LN296"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `balance.no-cruise` at T5, A3 and A6 from the dud census's arms (packages/discover/src/cruise.ts). A census arm takes no card after its own, so its runs won are the run with that pick and no later card choice: where they win far over the band, the rest of the run's choices do not matter; where its later fights also cost a small share of its first, the run is a cruise once the pick is online. A strong card that does not carry lifts the runs and leaves later fights costing what rising foes cost. Not read: whether each later turn still holds a choice (the turn search's own best against ending the turn), set aside for its cost in every measure's turns.",
  },
  "offers.judged": {
    what: "Whether taking every offer a module lets the player leave (core HubActs.leave) beats judging each: the strongest player's whole runs on Hard taking every such offer against the same player judging, paired by seed (`pnpm discover:census`, its `offers:take` arm against its base arm)",
    line: "taking every offer wins no more runs, and no more fights a run, than judging beyond the noise",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "I do think that taking everything as being the worst way to play is like a player should use judgment. This is good game design.",
    rows: ["LN324"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `balance.taking-everything-loses` at T5, A3 and A6 (harness unit HY-b). A judging player that played every run as the one taking everything weighs nothing, and the band is untrusted (LN323, `content.players-weigh-an-offer-census`). A game whose modules offer nothing to leave is not read.",
  },
  "pool.seen": {
    what: "What a run shows of its pool, by rarity and relic kind (`pnpm discover:pool-seen`): the pool, offers a run by source, different ones a run shows, the chance a given one is shown in a run and by the end of Act 1, repeats, runs shown one twice, two runs alike, and the smallest pool that reaches the reference chance at the game's own offers, each beside the reference game's",
    line: "none: a census held beside the reference game's numbers (POOL_REFERENCE); the band is `pool.count-on`",
    value: null,
    unit: null,
    cls: "advisory",
    source: "reference-unmatched",
    population: { of: "Slay the Spire", difficulty: "Ascension 1 map", slice: "simulated winning runs, each fork taken at random", sample: "yard/notes/pool-seen/sts.md (20,000 runs a character from the game's code, sts_lightspeed @7476a81)", tag: "counted" },
    rows: ["LN333"],
    on: { player: "reference", difficulty: "hard" },
    note: "Unmatched: our runs take the run policy's route, the reference's take each fork at random, and its counts leave out Neow, events and the relics that add rewards (sts.md, Assumptions). Its leanest to richest routes move a given uncommon from 52% to 74%; our gaps were factors of two to four.",
  },
  // 2026-12-11, ledger LN79, LN81, LN85, LN86, LN88 (the owner: "It's still not doing that much and it's taking up space.
  // Something that's taking up space is not great"; "maybe you should figure out why it's bad"): no card offered pays
  // less than the place it takes, and a card that fails is read for why.
  "census.no-dud": {
    what: "What each card a player can be offered pays in whole runs: the starter with it less the starter with a card that is never played, paired by seed, by the strongest player, the shipped expert's reading beside it (`pnpm discover:census`)",
    line: "every card's pay is above `census.pay-line` fights a run, or it feeds the run (more raises at an act's end than the dead card in its place, and its gold spent: LN81); a card whose pay has one sign for one player and the other for the other is listed for the stage to explain",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "It's still not doing that much and it's taking up space. Something that's taking up space is not great.",
    rows: ["LN79", "LN81", "LN85", "LN86", "LN88"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `content.dud-census` (harness unit HS-B). The owner gave the rule and no number: a card that holds a place and does little is a fault, and a weak card that feeds the run is sound. The line is in LIMITS `census.*`. The second game's WHY (yard/notes/delve-why/WHY.md) measured by hand what this reads: with the insertion search a place cost 14 points of Hard runs won, and Light the Room paid nothing over a second Rubble because a rule dealt it into the first hand.",
  },
  // 2026-12-11, ledger LN88 and the second game's WHY ask 6: a rule that deals cards first names the cards it deals.
  "census.first-hand-rule": {
    what: "What a rule that deals cards first does to each card it reaches: the deck with the card dealt first as built less the same deck with the card dealt as any other card, paired by seed (`pnpm discover:census`)",
    line: "no card a first-hand rule reaches is dealt first to the deck's cost: the difference's interval is not wholly below zero",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "It's still not doing that much and it's taking up space. Something that's taking up space is not great.",
    rows: ["LN88"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `content.dud-census`. The place a card takes is the first hand's as well as the deck's: the second game's first-hand rule dealt Light the Room in the place of the starter's built cards, 14.5 points of Hard runs won (WHY, part 3). A rule is found by what it does, not by name: any module's fight start that reorders the draw pile.",
  },
  // 2026-12-11, ledger LN75, LN77 (the owner: "generally small decks are stronger because they are more consistent";
  // "this is why you have empty rubbles so the effect is lessened when you increase your deck size").
  "growth.pays": {
    what: "Whether taking cards pays: the second act's boss beaten by a player who takes none, against the same player taking every first offer, taking at random and taking by the census's table, paired by seed (`pnpm discover:growth`)",
    line: "some drafter beats taking none at the second act's boss (`growth.act`), its interval above zero; more copies of a route's own card not lifting it fails nothing",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "To compensate for this and to force players to do things, this is why you have empty rubbles so the effect is lessened when you increase your deck size. This is also why the starter cards, at least inspired, are weak attacks and blocks that are sort of the basic for any deck.",
    rows: ["LN75", "LN77"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `balance.growth-pays` (harness unit HS-B). The selective drafter is builder A's; until it lands the table drafter takes the offered card of the highest census pay above zero. Printed beside it: what the starter's next cards cost, live and dead, and how often the starter's engine meets in one hand by act. The second game's WHY measured taking every first offer at 88.5% to 9.0% of Hard runs won with the insertion search.",
  },
  // 2026-12-11, ledger LN74 (the owner: "It means that he has to do things to threaten you, the player").
  "boss.threatens": {
    what: "What each boss and elite does on its turns, read from what each turn cost the player who was there (the strongest player's fights with it, and people's own recorded fights as they played them): health, Block he laid or a card of his put out of play; what it would have taken had he answered nothing on his turn before it; and a set-up (a raise, someone brought in, a status, a card, a board move) only when it comes due within `boss.due-within` turns (`pnpm discover:boss`)",
    line: "no boss or elite leaves more than `boss.idle-line` of its turns after its first `boss.setup` doing nothing, by the strongest player's fights or by people's; a boss felled on the player's first turn fails nothing, and the share of such fights is printed by route and listed where it passes `boss.first-turn-line`",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "When I said the last boss must act, if you have a super powerful deck and you're able to win first turn, awesome. It should be rare but awesome. It means that he should be doing something. Instead he basically pauses for two turns and then he doesn't do stuff. He can give you time to get set up and then he just starts ramping up the damage. Or better yet he just starts. Maybe he's like a slow burn, maybe he increases the danger, or he just does final boss things. If you're kicking the rule that he must act, it does not mean that he can't die first turn. It means that he has to do things to threaten you, the player.",
    rows: ["LN74"],
    on: { player: "reference", difficulty: "hard" },
    note: "Read by `content.boss-threatens` (harness unit HS-B; rebuilt in HT-B, 2026-12-11), beside `fights.boss-acts` (B5.24-boss-acts), which reads the quiet a careless player meets. HS-B counted a board move and a raise of the boss's own strength as threats, and passed Aldous Stowe on the owner's own boards (0% idle) though the owner, holding what his deck gave him, met none of it: in his own fight with him the boss did nothing twice and then the household's hits fell on walls he had laid on his first turn, and he won at full health. A threat is now what reaches the player. The lines are LIMITS `boss.*`.",
  },
  "status.not-dead": {
    what: "Each status, with its cards forced in against forced out",
    line: "an interval that excludes zero",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "the giving one, Expose, that ends after the turn ends, is fairly weak.",
    rows: ["L116"],
    on: REFERENCE,
    note: "A core band, and it decides the grade. No free number: the plant 'a status that ends with its turn' gives the scale, which is printed. See H2.notes.md: the row reads as a verdict or as a complaint.",
  },
  "luck.poor-start": {
    what: "Win rate in the quarter of runs with the poorest early offers, against the overall rate",
    line: "at least half†",
    value: 0.5,
    unit: "of the overall rate",
    cls: "advisory",
    source: "ledger†",
    row: "L134",
    dagger: "half†",
    rows: ["L134"],
    on: REFERENCE,
    note: "A core band that does not decide the grade: read and printed. Read once at 1,000 seeds.",
  },
  "luck.greed-after-luck": {
    what: "On the richest quarter of early offers: the pure-greed policy against the reference's own line",
    line: "pure greed does not beat the reference",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "what you want to avoid is a scenario where Only the luckiest runs get through or only a run where you're initially lucky and you can just pure greed it",
    rows: ["L134"],
    on: REFERENCE,
  },

  // ---- fights, pace, elites (5.2) ---------------------------------------------------------------
  "fights.spread": {
    what: "Ordinary fights, per act: the spread of what they cost",
    line: "both ends exist: some fights are clean and some cost a lot; no fight is a fixed tax",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "Ordinary cases do not need to cost health. They should always have the potential ... Ordinary hallway fights should cost health and often can cost a lot of health.",
    rows: ["L65"],
    on: REFERENCE,
  },
  "fights.clean-share": {
    what: "Ordinary fights that cost no health",
    line: "15 to 40% of ordinary fights",
    value: [15, 40],
    unit: "% of ordinary fights",
    cls: "advisory",
    source: "reference-unmatched",
    population: SPIRE_BASE("Act 1 normal fights, no damage taken: 40 / 16%. Acts 2 and 3 read 16 / 8% and 22 / 13%"),
    bandOn: NEWCOMER,
    rows: ["L65"],
    on: REFERENCE,
    waits: "R1 recounts it for the top difficulty and for winning runs. A matched figure may band the reference.",
  },
  "fights.p90-cost": {
    what: "The 90th percentile of an ordinary fight's cost",
    line: "at least 12% of max health",
    value: 12,
    unit: "% of max health, at least",
    cls: "advisory",
    source: "reference-unmatched",
    population: SPIRE_BASE("Act 1 normal fights, 90th percentile of health lost: 16 / 20%"),
    bandOn: NEWCOMER,
    rows: ["L65"],
    on: REFERENCE,
    waits: "R1 recounts it for the top difficulty and for winning runs.",
  },
  "pace.median-turns": {
    what: "Median turns in an ordinary fight, in runs that did not go off",
    line: "3 in Act 1, then 4 to 5; fires only when the median is more than a turn under the matched figure",
    value: [3, 5],
    unit: "turns",
    cls: "advisory",
    source: "reference-unmatched",
    population: SPIRE_BASE("median turns, normal fights: Act 1 3 / 3, Act 2 4 / 5, Act 3 4 / 4"),
    bandOn: NEWCOMER,
    rows: ["L68", "L77", "L80"],
    on: REFERENCE,
    waits: "R1's matched figure. Then it is a one-sided band. A run that went off has no floor on turns.",
  },
  "pace.one-turn-closes": {
    what: "Ordinary fights closed in one turn",
    line: "over 5%† they are listed",
    value: 5,
    unit: "% of ordinary fights",
    cls: "advisory",
    source: "ledger†",
    row: "L68",
    dagger: "5%†",
    rows: ["L68"],
    on: REFERENCE,
    note: "The ledger wrote this number with no mark. It is a maintainer's number, and DESIGN 5.2 restores its †.",
  },
  "fights.healthy-run-death": {
    what: "Runs that enter an ordinary fight above 60% health and die in it",
    line: "at most 1%†",
    value: 1,
    unit: "% of such fights",
    cls: "advisory",
    source: "ledger†",
    row: "L7",
    dagger: "1%†",
    rows: ["L7"],
    on: REFERENCE,
    note: "The 60% that defines a healthy run is the maintainer's too.",
  },
  "elites.by-choice": {
    what: "Elites taken by the reference of its own choice, and what the risk buys",
    line: "it takes elites; the forced-risky build scores higher on the next act than the forced-safe one",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "because elites drop better gear ... you want to be playing a more risky Act 1 intentionally",
    rows: ["L69"],
    on: REFERENCE,
    note: "No free number. The ledger's 'at least one an act' reads 'intentionally' as 'not none'.",
  },
  "enemies.grow-by-act": {
    what: "For the built deck: turns to kill and cost per ordinary fight, act by act",
    line: "neither falls from one act to the next",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "enemies gain significantly in health over each act. The enemies here don't ... you need to both allow for boulder play and plan for boulder play.",
    rows: ["L123"],
    on: REFERENCE,
    note: "Fixture: the state where Act 3 cost less than Act 2. Sizes are set against the reference's bold build.",
  },
  "enemies.reference-ratio": {
    what: "Median enemy health and damage by act, against the reference game's growth",
    line: "the reference game's ratio from one act to the next; it sets draft numbers and is printed",
    value: null,
    unit: "ratio, act over act",
    cls: "advisory",
    source: "reference-inferred",
    population: {
      of: "Slay the Spire",
      difficulty: "not stated",
      slice: "not a population of players: enemy tables",
      sample: "the growth briefs in docs/yard/research; the ratios are inferred, not counted",
      tag: "inferred",
    },
    rows: ["L123"],
    waits: "R1 tags the growth ratios and gives a counted figure where one exists.",
  },
  "enemies.ratio-tolerance": {
    what: "How far an act's median enemy may sit from the reference ratio",
    line: "within ± 20%†",
    value: 20,
    unit: "%",
    cls: "advisory",
    source: "ledger†",
    row: "L123",
    dagger: "± 20%†",
    rows: ["L123"],
  },
  "enemies.never-built": {
    what: "A deck that never built",
    line: "loses by Act 2†",
    value: 2,
    unit: "act",
    cls: "advisory",
    source: "ledger†",
    row: "L123",
    dagger: "loses by Act 2†",
    rows: ["L123"],
    on: REFERENCE,
    note: "It passed on the state the owner corrected, so it is no fixture for L123.",
  },

  // ---- builds, routes, greed, picks (5.2) -------------------------------------------------------
  "archetypes.worth-building": {
    what: "Each archetype's best lab build against the reference's median run on Hard",
    line: "it beats the median run, or the archetype is buffed",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "build the fucking deck how you like. Put all the good cards in! Mix up archetypes!",
    rows: ["P3", "L25"],
    on: { player: "lab", difficulty: "hard" },
  },
  "route.lopsided-deck": {
    what: "A forced-archetype deck's best route against the default route",
    line: "its route differs, and it wins more often than the same deck on the default route†",
    value: null,
    unit: null,
    cls: "advisory",
    source: "ledger†",
    row: "L23",
    dagger: "wins more often than the same deck on the default route†",
    rows: ["L23"],
    on: REFERENCE,
    note: "Printed for each archetype.",
  },
  "greed.gap": {
    what: "Take-every-pay-later and take-none, each against the reference",
    line: "both win less; the greedy policy by at least 5 points†",
    value: 5,
    unit: "points of win rate",
    cls: "advisory",
    source: "ledger†",
    row: "L71",
    dagger: "5 points†",
    rows: ["L71"],
    on: REFERENCE,
    note: "Narrower than two intervals at 300 seeds: read once at 1,000 seeds, or reported.",
  },
  "picks.always": {
    what: "Cards taken in over 90% of offers in every archetype",
    line: "at most 3† in the pool; they are listed",
    value: 3,
    unit: "cards",
    cls: "advisory",
    source: "ledger†",
    row: "L34",
    dagger: "3†",
    rows: ["L34"],
    on: REFERENCE,
    note: "Cards only, never a day off. Answered by buffing rivals, never by a cut. The 90% is the maintainer's too.",
  },
  "skill.ladder": {
    what: "The win rate by rung of the ladder",
    line: "every rung beats the one below",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "if you're able to win 1 in 4 times then I should be able to streak / a strong model player can win much of the time",
    rows: ["L49"],
    on: { player: "ladder", difficulty: "hard" },
  },
  "skill.gap": {
    what: "On Regular: the reference's win rate less the newcomer's",
    line: "at least 40 points†",
    value: 40,
    unit: "points of win rate",
    cls: "advisory",
    source: "ledger†",
    row: "L49",
    dagger: "40 points†",
    rows: ["L49"],
    on: { player: "ladder", difficulty: "regular" },
  },
  "regular.newcomer": {
    what: "The newcomer's win rate on Regular",
    line: "about one run in four",
    value: 25,
    unit: "% of runs",
    cls: "advisory",
    source: "owner",
    quote: "About one in four",
    rows: ["L43"],
    on: NEWCOMER,
    waits: "A first-timer's recorded runs. Until the newcomer is calibrated on them the rate is reported and marked uncalibrated.",
    note: "The ledger's '20 to 30%' is the maintainer's width, with no mark.",
  },
  "regular.generated": {
    what: "Regular's table",
    line: "every number is generated from Hard's by one step; none is tuned by hand",
    value: null,
    unit: null,
    cls: "gate",
    source: "owner",
    quote: "you should be tuning on hard / Look at how closely, in terms of total damage numbers, the Slay the Spire on Max Ascension and on Normal are.",
    rows: ["L131", "L132"],
    on: { player: "none", difficulty: "regular" },
  },
  "regular.step": {
    what: "How far a Regular number sits from its Hard number",
    line: "within 15%†",
    value: 15,
    unit: "%",
    cls: "advisory",
    source: "ledger†",
    row: "L132",
    dagger: "15%†",
    rows: ["L132"],
    on: { player: "none", difficulty: "regular" },
    waits: "R1 gives the reference game's step in raw numbers.",
  },
  "discovery.new-game": {
    what: "On a new game: the top build, and whether a model player told nothing finds it",
    line: "the top build uses at least three systems, and the player reports finding it as a discovery†",
    value: null,
    unit: null,
    cls: "advisory",
    source: "ledger†",
    row: "L130",
    dagger: "reports finding it as a discovery†",
    rows: ["L130"],
    on: { player: "first-timer", difficulty: "hard" },
  },
  "stack.second-use": {
    what: "For each promise that says 'stacks': the lab value of using it twice, less once",
    line: "at least its value once",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "Right now it's anti-synergistic because once you scry and you scry again, you're just reordering an order you already made",
    rows: ["L26", "L142"],
    on: { player: "lab", difficulty: "hard" },
  },

  // ---- the pool, the encounters, the words (6.4, 6.5, 6.7) --------------------------------------
  "owner.reward-size": {
    what: "Cards offered in a card reward",
    line: "3 or 4",
    value: [3, 4],
    unit: "cards",
    cls: "gate",
    source: "owner",
    quote: "you get a choice of cards as a reward. Default should be 3 to 4.",
    rows: ["L6"],
    on: { player: "none", difficulty: "both" },
    note: "Pinned in Four Dollars. In a later game it is a chassis default a theme may change in its bible.",
  },
  "owner.drinks-refused-at": {
    what: "The drink count at which the detective refuses another",
    line: "ten",
    value: 10,
    unit: "drinks",
    cls: "gate",
    source: "owner",
    quote: "You refuse to drink any more once you've hit ten.",
    rows: ["L72-ten"],
    on: { player: "none", difficulty: "both" },
    note: "The one pinned number of the drinking message. The table beside it is an example and is not a target.",
  },
  "pool.multiply-without-naming": {
    what: "Per scaling stat: cards that multiply it without naming it",
    line: "at least 4†",
    value: 4,
    unit: "cards",
    cls: "advisory",
    source: "ledger†",
    row: "L35",
    dagger: "4†",
    rows: ["L35"],
  },
  "plan.growth-systems": {
    what: "Growth systems the plan names",
    line: "three or more",
    value: 3,
    unit: "systems",
    cls: "advisory",
    source: "invented",
    because: "The ledger's count. The owner said \"Usually there are a couple of complementary systems\" and named no number.",
    rows: ["L9"],
    note: "DESIGN 2.2 gates T3 on it. See H2.notes.md.",
  },
  "content.counts": {
    what: "The size of a game's content",
    line: "about 100 reward cards, 50 to 60 relics, about 35 encounters, 25 enemy types, 3 bosses",
    value: null,
    unit: null,
    cls: "advisory",
    source: "invented",
    because: "The first game's bible. The owner said \"Standard\" and that a larger card and relic pool is fine, and gave no count.",
    rows: ["L44"],
  },
  "encounters.shapes": {
    what: "Encounter shapes per act, derived from data",
    line: "at least 5†",
    value: 5,
    unit: "shapes an act",
    cls: "advisory",
    source: "ledger†",
    row: "L19",
    dagger: "5†",
    rows: ["L19"],
  },
  "encounters.largest-shape": {
    what: "The largest share of one shape among an act's encounters",
    line: "no shape above 40%†",
    value: 40,
    unit: "% of an act's encounters",
    cls: "advisory",
    source: "ledger†",
    row: "L19",
    dagger: "40%†",
    rows: ["L19"],
  },
  "summons.strength": {
    what: "A summoned enemy's health times damage against its summoner's",
    line: "at most 60%†",
    value: 60,
    unit: "% of the summoner",
    cls: "advisory",
    source: "ledger†",
    row: "L126",
    dagger: "60%†",
    rows: ["L126"],
    note: "Withdrawn by the owner (B 5.13) and read by no check. Summons are counted: calls per action and heads in a room.",
  },
  "complexity.surprises": {
    what: "Rules that surprised a model player on a first run, per mechanic",
    line: "a mechanic over 3† goes back to design",
    value: 3,
    unit: "surprises a run",
    cls: "advisory",
    source: "ledger†",
    row: "L30",
    dagger: "3†",
    rows: ["L30"],
    on: { player: "first-timer", difficulty: "hard" },
  },
  "front-page.words": {
    what: "The length of the wiki's front page",
    line: "at most 800 words†",
    value: 800,
    unit: "words",
    cls: "advisory",
    source: "ledger†",
    row: "L105",
    dagger: "800 words†",
    rows: ["L105"],
  },
  "front-page.surprises": {
    what: "Rules that surprised a first-timer who read only the front page",
    line: "at most 2†",
    value: 2,
    unit: "surprises",
    cls: "advisory",
    source: "ledger†",
    row: "L105",
    dagger: "2†",
    rows: ["L105"],
    on: { player: "first-timer", difficulty: "hard" },
  },
  "text.rule-sentence": {
    what: "The length of a rule sentence in player-facing text",
    line: "at most 45 words",
    value: 45,
    unit: "words",
    cls: "advisory",
    source: "invented",
    because: "The ledger's number for the owner's \"both precise and concise\". The owner gave no count.",
    rows: ["L102"],
    note: "The word list of 6.4 (no dates, no 'ruling', 'owner', 'changed from', 'used to') is the gate. This length is a list.",
  },
  "fizzle.share": {
    what: "For each operation: the share of its resolutions in the reference's runs that did nothing",
    line: "an operation over a set share is listed with the states it fizzled in",
    value: null,
    unit: "share of resolutions",
    cls: "advisory",
    source: "invented",
    because: "DESIGN 6.4 names the census and gives no share. A run sets one, with its reason.",
    rows: ["L142", "L144"],
    on: REFERENCE,
  },

  // ---- screens (7.4) ----------------------------------------------------------------------------
  "screen.words-at-rest-fight": {
    what: "Words at rest on the fight screen, on every recorded frame",
    line: "at most the count on the screen the owner accepted: 30",
    value: 30,
    unit: "words",
    cls: "gate",
    source: "owner",
    quote: "I know that I mentioned removing slop text and the battle screens did follow my instructions well. Nicely done there.",
    rows: ["L108", "L74"],
    on: { player: "none", difficulty: "both" },
    note: "An anchor: the accepted screen's count, not a number the owner gave. It lives in packages/client/src/shared/hooks/words.ts as MAX_AT_REST until S2 moves it.",
  },
  "cards.words": {
    what: "The words of one card's text as a player reads it, at every tier a run reaches, on every card the game can deal",
    line: "at most the line between the longest card the owner accepted and the shortest a looker found too long",
    value: 40,
    unit: "words",
    cls: "band",
    source: "control",
    fail: ["The second game's long cards at its slice's round 9, 75 to 140 words (Raise the Fold 140 at tiers 2 to 4), which a first-timer found too long to read (delve T7 r9 p1 looker-first-timer F5; ask T7-card-words-budget)"],
    pass: ["The first game's longest card, Throw the Book at Him, 21 words (the cards the owner accepted)", "The third game's longest, Everybody Back In, 25 words"],
    rows: ["B5.21-card-words"],
    on: { player: "none", difficulty: "both" },
    note: "Measured 2026-12-11 (harness unit HU-b; scratch card-words.ts, every card at every tier, core text cardTextAt): the first game 224 faces, median 9, longest 21; the third 66 faces, longest 25; the second 115 faces, median 18, 90th percentile 75, longest 140. The line is the geometric mean of the longest that passes (21) and the shortest that fails (75), rounded to ten. A card's face is a screen with room for so much (WORDS.md rule 6), so the budget is the card's, never a sentence's. To move it: name a card a person called too long, or one they read with ease, with its count here, and set the line between them.",
  },
  // ---- counts, a core mechanic's share, and waiting (BRIEF 5.33; harness unit HV-b) ------------------------------
  "counts.explained": {
    what: "Each count a fight keeps on its screen, read in play (sim counts.ts): what raised it, and what taking it away changed",
    line: "every count is raised by a card or a turn in the fights read, shows what it does in at least one fight a run, and its sentence claims no source and no move play never shows",
    value: 1,
    unit: "fights a run in which it shows what it does, at least",
    cls: "band",
    source: "control",
    fail: ["The third game's days on the door at beast-v0.5, of which the owner said after several fights \"I still don't understand what the tallies do\" (BRIEF 5.33, LN171): they pay only at a hundred, which no fight he played reached"],
    pass: ["The third game's Hype at beast-v0.5: \"The hype, I do understand\" (LN175): every card that reads it shows it at once"],
    rows: ["LN172"],
    on: { player: "none", difficulty: "both" },
    note: "A run is the least a person plays before he is asked what a count does (LN172: \"after a run\"): a count that shows what it does in fewer fights than the runs read is one most runs never show. Its maker and its job are read on the plain player's runs and again on runs whose deck holds the cards the share probes found make it, so a count is not failed for a card the plain player's draft never takes.",
  },
  "counts.one-job": {
    what: "Two counts that do one job: taken away, they move the same thing on the same unit at the same point of the turn, and raising one gives back what taking the other away took",
    line: "no count is given back by another on half or more of the steps where taking it away moves something",
    value: 0.5,
    unit: "share of the steps it moves something on",
    cls: "band",
    source: "control",
    fail: ["The third game's pot beside its bars and Fright at beast-v0.5: \"Pot, it feels like it's basically just bars, but a slightly different version\" (BRIEF 5.33, LN173): it lowers the push the bars must meet and brings in a thing short of its nerve, which is Fright's job"],
    pass: ["Slay the Spire's poison and shivs, \"Those are her two core mechanics\" (BRIEF 5.33): neither stands in for the other", "The third game's bars and Fright at beast-v0.5, both needed for one catch, neither standing in for the other"],
    rows: ["LN174"],
    on: { player: "none", difficulty: "both" },
    note: "Half: a count another gives back on most of the steps it does anything has no job of its own most of the time. Complements never stand in for each other (a thing runs in only at its nerve, and the pen holds only while the bars meet the push), so the line is read on stand-ins and never on a shared signature alone.",
  },
  "share.strict": {
    what: "For each core mechanic, the share of the game's card kinds (each starter kind once, junk left out) that make it, pay it, or both, as the engine's probes find each card's role",
    line: "at least 6.7% of the card kinds, and never fewer than 5 cards",
    value: 6.7,
    unit: "% of card kinds, at least, and 5 cards",
    cls: "band",
    source: "reference-matched",
    population: { of: "Slay the Spire", difficulty: "the card pool, any difficulty", slice: "a character's own 75 cards, starters included", sample: "docs/yard/research/reference-mechanic-share.md sections 2 and 8: the least strict share of the three mechanics the owner named, the Silent's shivs, 5 of 75 cards (6.7%); poison 12.0%, exhaust 14.7%", tag: "counted" },
    rows: ["LN177"],
    on: { player: "none", difficulty: "both" },
    note: "Section 8's floor, proposed by the maintainer from the reference's own counts: the least of the owner's three (\"Look at ratios\"). A game may overrule a floor for one mechanic with a reason in its plan (`plan.shareFloors`); the check prints the floor and the reason beside the count.",
  },
  "share.wide": {
    what: "For each core mechanic, the share of the card kinds that make it, pay it, carry it as a price, or lean on it",
    line: "at least 12% of the card kinds",
    value: 12,
    unit: "% of card kinds, at least",
    cls: "advisory",
    source: "reference-matched",
    population: { of: "Slay the Spire", difficulty: "the card pool, any difficulty", slice: "a character's own 75 cards", sample: "docs/yard/research/reference-mechanic-share.md sections 2 and 8: poison 9 of 75 (12.0%), the least wide share of the three", tag: "counted" },
    rows: ["LN177"],
    on: { player: "none", difficulty: "both" },
    note: "Advisory: what bears or leans is a reader's judgement (section 4), so the wide count adds the leans and bears a game states in its plan (`plan.leans`) to what the probes found; a label its author typed never fails a stage (DESIGN 3.5).",
  },
  "share.relics": {
    what: "For each core mechanic, the game's trophies that act on it, and those that make or spend it",
    line: "at least 3 act on it, and at least 1 makes it or spends it",
    value: 3,
    unit: "trophies, at least; 1 of them making or spending it",
    cls: "band",
    source: "reference-matched",
    population: { of: "Slay the Spire", difficulty: "the relic pool, any difficulty", slice: "the relics a character can find", sample: "docs/yard/research/reference-mechanic-share.md sections 2 and 8: poison and stances have 3 relics a character can find, the fewest of the six; shivs and exhaust each 1 own relic that makes or pays them", tag: "counted" },
    rows: ["LN177"],
    on: { player: "none", difficulty: "both" },
    note: "A YARD game's trophies are all its hero's own. A trophy that reads a count only at a moment the probe fights never reach is not seen (sim share.ts); the check lists the trophies it saw act on nothing.",
  },
  "share.together": {
    what: "All of a game's core mechanics together, each card counted once: the share of card kinds that make or pay one of them",
    line: "at least 14.7% of the card kinds",
    value: 14.7,
    unit: "% of card kinds, at least",
    cls: "band",
    source: "reference-matched",
    population: { of: "Slay the Spire", difficulty: "the card pool, any difficulty", slice: "a character's own 75 cards", sample: "docs/yard/research/reference-mechanic-share.md sections 2 and 8: the Ironclad's exhaust alone, 11 of 75 (14.7%); the Silent's two together 18.7%", tag: "counted" },
    rows: ["LN177"],
    on: { player: "none", difficulty: "both" },
  },
  "wait.cost": {
    what: "What waiting costs: the health a fight takes from the waiter (it holds back every step that ends anything for its first turns, then plays as the plain player) more than from the plain player, from the same starts, in each fight tier",
    line: "at least one point of health more for each turn it waited, in the middle fight of each tier and on average clear of the reading's noise",
    value: 1,
    unit: "health a waited turn, at least",
    cls: "band",
    source: "control",
    fail: ["The third game's held door at beast-v0.5: \"as long as I can build up enough bars and I can defend a little bit, I can take my time scaring them properly\" (BRIEF 5.33, LN179)"],
    pass: ["Slay the Spire, the owner's model (\"This is Slay This Fire\"), whose foes grow as a fight runs: 8 of its 10 boss fights and 5 of its 10 elites hurt more the longer they last (docs/yard/beast/research/research.md 10.3)"],
    rows: ["LN180"],
    on: { player: "none", difficulty: "both" },
    note: "One point a turn: a wait that costs less than a point of health each turn is one a person cannot see on his health bar, so it reads as free. Read in the middle fight (the median), since a waiter that loses a few fights pulls the mean up while most of its waits cost nothing (beast-v0.5, 2026-12-12: the mean 6.1 over 4 turns, the middle fight 0); the average must also clear the line beyond its noise, or the tier is undecided.",
  },
  "screen.words-at-rest-other": {
    what: "Words at rest on every other kind of screen",
    line: "the budget for its kind of screen",
    value: null,
    unit: "words",
    cls: "advisory",
    source: "invented",
    because: "The owner accepted no count for these screens. The first game's budgets are RUN_TARGETS in packages/client/src/shared/hooks/words.ts.",
    rows: ["L60", "L74"],
    on: { player: "none", difficulty: "both" },
  },

  // ---- art (7.3) --------------------------------------------------------------------------------
  "art.hue-spread": {
    what: "Each hue band's share of saturated pixels, on the style sheet and the cast",
    line: "against the same measure on the real references of the named style",
    value: null,
    unit: "share of saturated pixels, per hue band",
    cls: "band",
    source: "reference-matched",
    population: {
      of: "40 real pictures of the style the owner named, as a source list with their measures",
      difficulty: "n/a",
      slice: "picked by the builder at T1",
      sample: "40 pictures; the images are not committed",
      tag: "counted",
    },
    rows: ["L58"],
    on: { player: "none", difficulty: "both" },
    waits: "M1. T1 measures a new theme's references.",
    note: "The references are the builder's own pick. So two readings are printed beside it: the candidate styles differ in dominant hue, and each style's red-plus-orange share beside the two discarded palettes.",
  },
  "art.hue-margin": {
    what: "How far a hue band's share may pass the references' share",
    line: "the reference share plus 5 points†",
    value: 5,
    unit: "points of share",
    cls: "advisory",
    source: "ledger†",
    row: "L58",
    dagger: "5 points†",
    rows: ["L58"],
    on: { player: "none", difficulty: "both" },
    note: "DESIGN 7.3 writes the band with this margin inside it. The margin stays advisory. See H2.notes.md.",
  },
  "art.vibrancy": {
    what: "Chroma, and the share of strong colour",
    line: "chroma inside the references' band, with a floor on the share of strong colour at the picked style's measure",
    value: null,
    unit: null,
    cls: "band",
    source: "owner",
    quote: "I love the vibrancy of B",
    rows: ["L57"],
    on: { player: "none", difficulty: "both" },
    waits: "M1 records the measure on the picked style.",
  },
  "art.busyness": {
    what: "Edge share in the play area of a composed screen",
    line: "at most that of the screens the owner accepted",
    value: null,
    unit: "edge share",
    cls: "band",
    source: "owner",
    quote: "I just wish it weren't so busy",
    rows: ["L57"],
    on: { player: "none", difficulty: "both" },
    waits: "M1 records the measure on the accepted screens.",
  },
  "art.outline": {
    what: "A figure's edge on its ground, on a composed screen: the CIE76 difference between the local means just inside and just outside its alpha edge (4 px rings, 9 px windows)",
    line: "its median at least, and its share of the edge under the difference line at most, those of the figures the game's references record (`accepted.outline`)",
    value: null,
    unit: "CIE76 difference",
    cls: "band",
    source: "control",
    fail: ["The second game's draft-2: a risen stone at the light's edge, dimmed 55% toward the night, read a median of 10.0 with half its edge under 10 (docs/yard/delve/style/draft-2.md, section 5, the second of its three faults found and fixed)."],
    pass: ["The same stone with draft-2's moonlight rim, dimmed 50%: a median of 19.9, 7% of its edge under 10."],
    rows: ["L57"],
    on: { player: "none", difficulty: "both" },
    note: "Ask T6-outline (LN15: a treatment fails \"whose figures lose their outline on their ground\"). The line is recorded per game by tools/art/check/record.ts --outline on the picked style's composed screens; the plant art.lost-outline prints each figure in its ground's colour.",
  },
} as const satisfies Record<string, Target>;

export type TargetId = keyof typeof TARGETS;

// ---- the harness's own numbers ------------------------------------------------------------------

/** A budget, slot, ceiling or trust line of the harness itself. `proposed` numbers keep their †. */
export type Limit = {
  readonly what: string;
  readonly value: number | readonly number[] | null;
  readonly unit: string;
  /** Where the number comes from. */
  readonly from: "owner" | "measured" | "estimate" | "proposed" | "design";
  /** True for a † number: a maintainer's proposal, shown beside what is measured. */
  readonly proposed: boolean;
  readonly section: string;
  readonly heldBy: string;
  readonly note?: string;
};

export const LIMITS = {
  // 2.5: loops and jobs
  "loop.game": { what: "`pnpm game`", value: 120, unit: "seconds", from: "measured", proposed: false, section: "2.5", heldBy: "A loop green past its budget is carried as slow; one still running at `loop.hard-stop` times it is stopped and fails (L86).", note: "90 s when measured on 2026-12-05. Raised on 2026-12-09: the suite grew by the client shell, the mechanic contract and the harness's own tests (about 3,590 fast tests from about 2,900), and the players' unit measured the loop at about 85 s at ordinary load before those landed." },
  "loop.soak": { what: "`pnpm game:soak`", value: 6, unit: "minutes", from: "measured", proposed: false, section: "2.5", heldBy: "A loop green past its budget is carried as slow; one still running at `loop.hard-stop` times it is stopped and fails (L86)." },
  "loop.gfx": { what: "`pnpm gfx`", value: 6, unit: "minutes", from: "measured", proposed: false, section: "2.5", heldBy: "A loop green past its budget is carried as slow; one still running at `loop.hard-stop` times it is stopped and fails (L86)." },
  "loop.bench-scale": { what: "The most a loop budget is scaled for load from outside the harness's own process tree", value: 2, unit: "times†", from: "proposed", proposed: true, section: "2.5", heldBy: "`yard bench`, read by `stage end` just before each loop (harness/run/bench.ts). A machine the harness itself loaded earns no longer budget." },
  // 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end.
  "loop.hard-stop": { what: "How long a loop or the game's client suite runs at a stage's end before it is stopped, in times of its scaled budget", value: 5, unit: "times†", from: "proposed", proposed: true, section: "2.5", heldBy: "`stage end` (harness/run/stage.ts, harness/run/client-suite.ts). Still running here, the loop is stopped and fails the end (`loop.over-budget`, `client.over-budget`, or the machine's own fault); ended green before it, past its budget, it is carried as slow with one open ask to the harness, and the end merges.", note: "2026-12-17: three stage ends failed with their gates passed and their loops green when run to the end: Last Train's T5 (green in 425 s against 120 s, at a load of 50 to 75 from another project's checks while the bench read 1.01 to 1.02 times slower) and the Beast's A1, round 1 twice and round 2 (the bench read 1.01 before the loop, and the load rose from 13 to 55 during it). The bench is read before the loop with 8 threads: it does not see load that rises during the loop or takes the cores a 16-wide loop wants. Each cost a hand regate, and would otherwise have cost a fix round with nothing to fix. A gate holds a stage only for what leaves the game unplayable (BRIEF 5.47, LN385), and a green loop that was slow leaves nothing unplayable. At 5 times the slowest of the three (3.5 times) is carried." },
  "playable.part-minutes": { what: "One part of the playable test (`pnpm yard playable`): past it the part is stopped and asked once more, and past it again the machine is said not to have let it answer", value: 25, unit: "minutes†", from: "proposed", proposed: true, section: "2.6", heldBy: "`yard playable` (harness/run/playable.ts). It bounds the machine, not the game: a part out of time is no finding.", note: "Measured 2026-12-21 at a load of 100 to 190 on 16 cores: the walk 7 s to 3.5 minutes over three games (27 s of processor time at the longest), a build 12 s, the first pages 31 to 140 s, a run in a browser 25 to 75 s." },
  "job.start-hours": { what: "The wall budget of one start of a measuring job: past it the job stops, and started again continues from its chunks", value: 6, unit: "hours†", from: "proposed", proposed: true, section: "2.1", heldBy: "`yard job` (exit 3: run it again to continue). It bounds a start, not the measurement." },
  "lab.fights-per-arm": { what: "Fights an arm in a lab pass", value: 48, unit: "fights", from: "design", proposed: false, section: "2.5, 4.2", heldBy: "The lab's default. A claim counts at 48 or more held-out fights." },
  "lab.seeds": { what: "Seeds in a lab pass", value: 2, unit: "seeds", from: "design", proposed: false, section: "4.2", heldBy: "The lab's default. One seed prints 'one run, not a finding'." },
  "lab.pass-bill": { what: "A whole lab pass at 48 fights an arm and two seeds", value: 72, unit: "thread-hours", from: "estimate", proposed: false, section: "2.5, 3.6", heldBy: "The job's budget.", note: "Q1 prints the real bill and this entry is set from it." },
  // 5.5: the scaling measure (`pnpm discover:routes`; packages/discover/src/routes.ts ROUTE_SHAPE holds the same numbers)
  "routes.windows": { what: "The scaling measure's early and late windows, turns from 1", value: [1, 3, 7, 9], unit: "turns", from: "design", proposed: false, section: "5.5", heldBy: "discover's ROUTE_SHAPE; a fight is read to the late window's last turn and stopped.", note: "The research's reading of DESIGN 5.5's growth for a nine-turn fight (docs/yard/research/reference-spikes.md section 3, G9). Single turns (turn 8 against turn 2) read zero on a turn a room brings its next wave." },
  "routes.stress": { what: "Every enemy's health, and the health the player enters with, in the scaling measure's fights", value: 10, unit: "times", from: "measured", proposed: false, section: "5.5", heldBy: "discover's ROUTE_SHAPE.", note: "Measured 2026-12-10: at 10 every fight of the first game's controls (300) reached turn 9, and 35 of 36 of the second game's in a probe of its six bosses and elites (the starter less Drive Home, and with Temper; one won on turn 8), every hit landing as the game deals it and the pilot weighing it as it does. Raising enemy health alone, with hits cut to a quarter, let 7 and 11 of 18 of those second-game fights end in a death before turn 9 (its foes' Rise and snaps are not hits a shape scales), and the late window then read only the fights a deck survived. What a deck deals, as the research's fight model reads it; what arranging costs is read apart on the fights as they stand." },
  "routes.fights": { what: "Fights an arm in the scaling measure, and in its partner search's first look", value: [48, 12], unit: "fights", from: "design", proposed: false, section: "5.5", heldBy: "discover's ROUTE_SHAPE; `--fights` and `--quick` change them for one run, and the result records what it ran." },
  "routes.search": { what: "Partners a route names at most, and the shortlist they are grown from", value: [3, 6], unit: "cards, cards", from: "design", proposed: false, section: "5.5", heldBy: "discover's ROUTE_SHAPE.", note: "\"A small set, named\" (the unit's ask). A partner joins only when what it adds beyond its own worth has a 95% interval above zero." },
  "routes.hands": { what: "Filler hands of three a scaler is read among: at first, at most, and those the cost of arranging reads", value: [24, 96, 4], unit: "hands", from: "design", proposed: false, section: "5.5", heldBy: "discover's ROUTE_SHAPE; `--hands` changes the first for one run.", note: "Each hand on the quick fights; hands are added 24 at a time while the share that start a scaler is not shown on one side of `bold.spike-proved`'s line. At 24 hands none or one clearing is shown under a fifth (the interval's high end 10% and 17%); a share of a third is shown over it by 72. One draw of four hands, the measure before, read the second game's starter scaler as arranged or self-starting by the seed (HP-A)." },
  "routes.least-decks": { what: "Read decks under which no route's share of the strongest player's wins fails a pool", value: 10, unit: "decks", from: "design", proposed: false, section: "5.5", heldBy: "`bold.one-route`.", note: "At 10 of 10 a share's 95% Wilson interval starts at 0.72, above the reference game's median most-held scaling card (61%, `routes.share-reference`); at 6 of 6 it starts at 0.61." },
  // The strength measure (`pnpm discover:strength`; packages/discover/src/strength.ts STRENGTH_SHAPE holds the shape)
  "strength.shape": { what: "The strength measure's fights an arm, random drafts, cards a draft adds, and the cards a large pool's drafts read beside the starter's", value: [100, 4, 5, 16], unit: "fights, drafts, cards, cards", from: "design", proposed: false, section: "5.5", heldBy: "discover's STRENGTH_SHAPE; `--fights`, `--drafts`, `--draft-size` and `--keep` change them for one run, and the result records what it ran.", note: "Every case of every act is played once and again while under 100 fights (the second game: 20 cases 5 times; the first game: 66 once). The second game's whole measure, 4,800 lab fights and the starter's 100, costs 0.014 thread-hours; the first game's starter, 7,260 fights, about 20 minutes on one or two slots at load 15 to 65. The drafts decide nothing and cost about half of a large pool's measure; `--drafts 0` skips them." },
  "strength.times": { what: "How many times the next strongest card's excess a card must reach with nothing arranged to carry a deck", value: 1.6, unit: "times†", from: "proposed", proposed: true, section: "5.5", heldBy: "`bold.far-stronger`.", note: "Set 2026-12-10 (harness unit HQ) between controls, as `routes.line` was: the highest slot reading that must pass, the scaffold's ordinary pool with a centrepiece and its partners (Parry 1.38 times Bulwark; the first game reads 1.15, the second as played 1.31, at the lab's pilot), and the lowest that must fail, a common card dealing 30 for 1 planted in that pool (1.94 times Parry, bound 1.6). The geometric mean, rounded to a tenth. Confirmed on seed 2: the planted card 2.04 (bound 1.7), the centre pool 1.27, the first game 1.14, the second as played 1.34; on the scaffold that pool shared 18 of its 48 fights with seed 1 (strengthSeedBase spaces pools since 2026-12-10). On two pools that share no fight (seeds 6 and 10, 99 fights): the planted card 2.5 and 2.3 times, the centre pool 1.2 and 1.2. The owner gave no number: move it here." },
  "strength.bound": { what: "The least the resampled 5% bound of that ratio may be for a card to carry a deck", value: 1.2, unit: "times†", from: "proposed", proposed: true, section: "5.5", heldBy: "`bold.far-stronger`.", note: "The ratio's bound in 95% of resamples of the fights: the planted card's is 1.6; every reading that must pass sits at 1.1 or under. A lead the noise cannot show fails nothing." },
  "strength.share": { what: "The least excess a card that carries a deck has, as a share of the starting health a fight", value: 0.05, unit: "of the starting health†", from: "proposed", proposed: true, section: "5.5", heldBy: "`bold.far-stronger`.", note: "The probe that weighed a card against a plain one (2026-12-10) used it so that a pool of equal cards, whose noise makes one of them lead by a ratio, fails nothing: 3.5 health a fight on 70." },
  "strength.work": { what: "How far a starter card's share of the health its starter takes off foes may exceed its share of the effort of the starter's cards that take any", value: 0.18, unit: "of the damage†", from: "proposed", proposed: true, section: "5.5", heldBy: "`bold.far-stronger`.", note: "Measured 2026-12-10 (harness unit HQ) on the starter as dealt, every case at full health on Hard, the lab's pilot (t2), 100 fights (66 for the first game), 90% intervals by resampling fights, dev pool (seed 1) then confirm (seed 2). The first game as the owner played it, the pool he accepted (must pass): its top, Jab, 10.3 points [9.2, 11.4], confirm 9.8 [8.9, 10.6]. The second game as he played it (must fail): Drive Home 58% of the damage for 28% of the effort, 30.1 [28.2, 31.8], confirm 30.3 [28.7, 31.9]; the stages had read 65% of the damage with a stronger player, and with the search's beam at 60 this reads 70% for 30%, 40.2. The line is the geometric mean of 10.3 and 30.1, rounded to a point. The owner gave no number: move it here." },
  "strength.unnamed": { what: "The share of the starter's damage the game's log may leave on no card before the starter's work cannot be read", value: 0.1, unit: "of the damage", from: "design", proposed: false, section: "5.5", heldBy: "`bold.far-stronger` (`bold.strength-hidden`).", note: "A module that deals a card's damage in events that name no card hides that card from the reading: a fault, not a pass (the unit's ask). The second game's module names the card it fires and leaves none; the first game leaves 0.4 to 0.7%. Every share not on a starter card counts: events that name no card fail the check (the module can name the card); health a module takes as lost health, which reads as Bleeding whatever card its event names, leaves the work untrusted (no stage can mend it). Before 2026-12-10 such a module left the reading blind and passed. The measure plays no relic." },
  // The dud census, the growth measure and the boss reading (harness unit HS-B; packages/discover/src/census*.ts)
  "cruise.wins-line": { what: "The share of Hard runs won, by a card taken first with no card after it, at or above which the pick may carry the run", value: 0.75, unit: "of runs†", from: "proposed", proposed: true, section: "BRIEF 5.40", heldBy: "`balance.no-cruise`.", note: "Far over the band: the top of `hard.band` (50%) and a quarter of all runs more. The owner's case: the second game's probes stage closed its fork with the Temper route winning 97.5% of Hard runs. Move it here." },
  "cruise.cost-share": { what: "How flat a pick's cost curve may be against the starter's before the run cruises: its later fights' cost over its first few's, as a part of the starter's own", value: 0.33, unit: "of the starter's climb†", from: "proposed", proposed: true, section: "BRIEF 5.40", heldBy: "`balance.no-cruise`.", note: "A third: later foes are stronger, so a deck that is merely good pays more a fight later, as the starter does; a pick that cuts that climb to a third has made the later fights nothing to decide. On the planted scaffold (60 runs, 2026-12-14) the raised-for-free Edge read 0.18 and the flat-strong Heavy 1.04. Move it here." },
  "cruise.early-fights": { what: "A run's first fights, which a pick that carries the run may still find hard; the cruise reading compares the fights after them against them", value: 3, unit: "fights", from: "owner", proposed: false, section: "BRIEF 5.40", heldBy: "`balance.no-cruise`.", note: "The owner: \"the first couple of fights are hard if you pick Temper and then it's just cruising\". Read by a fight's place in its run, so a game of one act is read as one of three." },
  "cruise.least-late-fights": { what: "The fewest fights after each run's first `cruise.early-fights` a card's census arm must reach before the cruise reading reads it", value: 30, unit: "fights", from: "design", proposed: false, section: "BRIEF 5.40", heldBy: "`balance.no-cruise`.", note: "Under it the pick never comes online for the measuring player, and the arm is listed as not read with why." },
  "pool-seen.runs": { what: "Whole runs the pool census plays", value: 300, unit: "runs", from: "design", proposed: false, section: "BRIEF 5.43", heldBy: "`pnpm discover:pool-seen`; `--runs` changes it for one run, and the result records what it ran.", note: "The session's hand measure (2026-12-13, yard/notes/pool-seen/status.md): at 300 runs a rarity's mean chance is good to about 1 point and one card's to about 3; new seeds came within 1 point." },
  "pool-seen.floor": { what: "The share of its top a player carried through the pool census comes back at when its own health falls to 0, so a run shows every act's offers", value: 0.3, unit: "of its top health", from: "measured", proposed: false, section: "BRIEF 5.43", heldBy: "`pnpm discover:pool-seen`.", note: "The session's hand measure: against an unhelped player, Act 1's offers match within 0.3 cards in every build checked; revived at full instead, a board game's player shops a little more on its days off (The Last Train 5.5 cards a run, 85% of its pool seen not 82%), and the map games move by under 0.2." },
  "pool-seen.fight-turns": { what: "The turn at which the pool census closes a fight still going as won, so the run goes on", value: 60, unit: "turns", from: "design", proposed: false, section: "BRIEF 5.43", heldBy: "`pnpm discover:pool-seen`.", note: "As the session's hand measure closed them; the closes a run are recorded beside the reading." },
  "pool.count-on-line": { what: "The share of runs above which a player can count on a given uncommon, rare or relic being shown", value: 0.67, unit: "of runs†", from: "proposed", proposed: true, section: "BRIEF 5.43", heldBy: "`balance.pool-seen`.", note: "The owner gave the rule and no number (LN334). Two runs in three: the reference's uncommons (62 to 65%) and rares (44 to 50%) sit under it with room for 300 runs' noise (about a point), and its commons (92 to 94%), which a player does count on, above. Read 2026-12-13 by the session's hand measure: Her Mark passes (uncommons 49 to 51%, rares 61 to 63%, relics 44%, boss relics 54%); the second game's trunk pool (91% / 98%), Mothlight as played (92% / 98%, relics 83% / 100%) and The Last Train's 4 rares (98%) fail, as the owner named them (LN335). Move it here." },
  "pool.same-again-share": { what: "The share of an even draw's different cards (or relics) a run's offers must show: under it, a run is shown the same ones again and again", value: 0.6, unit: "of an even draw†", from: "proposed", proposed: true, section: "BRIEF 5.43", heldBy: "`balance.pool-seen`.", note: "The HX check, 2026-12-14: an offer rule that picks two uncommons a run and shows them in every offer passed the count-on line (a given one shown in 4% of runs) while every run was the same two cards (LN332). An even draw from the same pool reads within three points of its closed form; an offer that leans on a card's fit reads under it by the lean. Six tenths leaves a lean room and names a rule that shows a run under two thirds of what its pool and offers would. Move it here." },
  "census.runs": { what: "Whole runs an arm in the dud census and the growth measure", value: 200, unit: "runs", from: "design", proposed: false, section: "5.5", heldBy: "`pnpm discover:census` and `pnpm discover:growth`; `--runs` changes it for one run, and the result records what it ran.", note: "The second game's WHY read its arms at 200 Hard runs: a difference of runs won then has an interval of about 5 to 7 points either way, and a place's price (14 points) and Light the Room's first-hand cost (14.5) stood clear of it on two seed sets." },
  "census.pay-line": { what: "The pay, in fights a run, a card offered must be above: the starter with it less the starter with a card never played", value: 0.1, unit: "fights a run†", from: "proposed", proposed: true, section: "5.5", heldBy: "`content.dud-census`.", note: "The owner gave the rule and no number: a card that holds a place and does little is a fault (LN88). A tenth of a fight a run is little: the third game's Day One Hundred, whose count nothing in the starter feeds, read +0.02 [-0.00, +0.04] by the strongest player and +0.00 by the expert, a card never played to within a fiftieth of a fight; the first readings put every card that plainly works at +0.2 or more (2026-12-11, harness unit HS-B). A card at the noise's edge reads on whichever side its mean falls, and its interval is printed. Move it here." },
  // Harness unit IB (2026-12-15; brief 5.46, 5.47): a measure is usable at any point and ends on a budget.
  "measure.budget": { what: "The thread-hours each measure that plays whole runs arm by arm may spend on one content, engine and players, every start together: the dud census, the growth measure, the player's cause", value: [4, 1, 1], unit: "thread-hours: census, growth, cause†", from: "proposed", proposed: true, section: "BRIEF 5.46, 5.47", heldBy: "`pnpm discover:census` and `pnpm discover:growth` (packages/discover/src/breadth.ts; `--budget H` changes it for one run, `--no-budget` lifts it); the cause's chunk reads the third.", note: "Set so a gate's measures for the slowest live game end in about two hours on four workers (8 thread-hours): delve's strength and tiers 1.3, its fight ends and pool census about 1, these 6. Delve's census chunk of 10 runs costs 68 s on the mean (34 median; its cache, 2026-12-14), so 4 thread-hours buy about 210 chunks: the strongest player's first pass at 10 runs a card, the grown decks and dealt-first arms its readings ask for, and widening; the expert's cards, which decide no fault, after them. On the second machine at 2 workers a chunk cost 296 s (2026-12-15, harness unit IB): 2 thread-hours read 25 of the 96 cards, 11 settled above the line. What it spends is kept beside the cache (budget.json), so a stop and a new start spend one budget; an arm not settled at its end is listed for tuning and faulted nowhere." },
  // Harness unit ID (2026-12-15; brief 5.46, 5.47; late note LN394 of a live game's run): one decision's work, bounded.
  "search.decision-steps": { what: "Engine steps (plays, choices and ends of turn) one decision of the measuring player's turn search may make before it returns its best plan so far", value: 50_000, unit: "engine steps", from: "measured", proposed: false, section: "BRIEF 5.46, 5.47", heldBy: "the measuring rung's `--max-steps` (harness/jobs/ladder.ts RUN_SEARCH; sim turn-search.ts `T2Params.maxSteps`); a wider player's is its width times it.", note: "Measured 2026-12-15 (harness unit ID) on the live game whose measure held its gate (late note LN394), at its lane's head (6d35bfcb2): the stuck cause chunk's 32 ordinary slow turns took 5,189 to 45,255 steps; the six Devil turns that held its gate took 199,612 to 464,560 (124.6 to 495.8 s on the second machine), nothing between. Its 30 Hard runs on dev 140 to 169, unbounded and at 50,000: 16 decisions reached the bound (15 in one Devil fight, 1 a Drovers turn), 29 runs came out identical, the 30th won both ways with 14 fights (47 health left against 41): runs won 10 and 10, fights won a run 10.40 and 10.40. Its slowest run from 1,176 s to 557 s, all 30 from 2,007 s to 1,376 s on one thread. To move it: read the same seeds at the new value against none, and name what changed here." },
  "measure.first-pass": { what: "Whole runs every arm gets in a measure's first pass, before any arm is widened", value: 10, unit: "runs", from: "measured", proposed: false, section: "BRIEF 5.46", heldBy: "`pnpm discover:census` and `pnpm discover:growth`; `--first N` changes it for one run.", note: "One chunk an arm. On delve's census (83 arms read whole, 2026-12-14) a card's pay against the dead card spreads 2.6 fights a run at the median (1.8 to 3.3 between the quartiles), so ten runs settle a card about 1.9 fights from the line: by the plain interval 27 settled above and 19 below at 10 runs, 37 and 20 at 20. Ten of the 83 read 0.00 [0.00, 0.00] at 20 runs, which is why an arm's spread is read as at least what ten runs of the measure's own spread say (breadth.ts PRIOR_RUNS)." },
  "measure.least-wins": { what: "The fewest runs a measure's measuring player must win at the point the measure reads (a run's end for the census, its act's boss for the growth measure) before the measure is trusted", value: 5, unit: "runs won", from: "design", proposed: false, section: "5.5", heldBy: "`content.dud-census` and `balance.growth-pays` read as untrusted under it, and say why; `players.wins-through` fails the stage under it.", note: "Set 2026-12-11 (harness unit HU-b; the HT check's \"Not held\" 3: the second game's every player lost every run by act 2 and every measure was read). At the census's 200 runs, 5 wins put the share won's 95% interval (Wilson) at 1.1% to 5.7%, clear of zero; 1 win, 0.1% to 2.8%; none, 0 to 1.9%. Under 5, a card can show no drop from almost nothing, and no lift clears the census's interval of about 5 points of runs won either way. To move it: read a measure that tells cards apart at fewer wins, or one that does not at more, and name it here." },
  "growth.act": { what: "The act whose boss a drafter must beat taking none by", value: 2, unit: "act", from: "design", proposed: false, section: "5.5", heldBy: "`balance.growth-pays`.", note: "The unit's ask (the second game's WHY ask 5): growing a deck pays by the second act's boss. A game of one act built so far reads its last act's boss." },
  "boss.setup": { what: "Turns a boss or elite may spend setting up before every turn counts", value: 2, unit: "turns†", from: "proposed", proposed: true, section: "BRIEF 5.29", heldBy: "`content.boss-threatens`.", note: "The owner: \"He can give you time to get set up and then he just starts ramping up the damage\", and of the boss he called idle, \"he basically pauses for two turns and then he doesn't do stuff\": a pause of two is allowed, what follows it is read. Move it here." },
  "boss.idle-line": { what: "The share of a boss's or elite's turns after its set-up that do nothing, above which it fails", value: 0.25, unit: "of its turns†", from: "proposed", proposed: true, section: "BRIEF 5.29", heldBy: "`content.boss-threatens`.", note: "Proposed with no control on the failing side but the plants: read 2026-12-11 (harness unit HS-B, the ladder's search rung, Hard, 24 confirm runs and 3 shuffles a board; a boss no run reached fought in the lab from the starter at ten times its health, as dealt and holding every flag): the second game today 0 to 5% (the King 4%, in the lab), the third game's Counting Man 0%, and the second game's Aldous Stowe, the boss the owner called idle, 5% (10% holding every flag), so this reading does not fail him; `fights.boss-acts` (the careless player, 63%) does. Move it here." },
  "boss.due-within": { what: "Foe turns after a turn that only set something up (a raise, someone brought in, a status, a card, a board move) within which a turn must threaten for the set-up to count", value: 2, unit: "turns†", from: "proposed", proposed: true, section: "BRIEF 5.29", heldBy: "`content.boss-threatens`.", note: "The owner: \"He can give you time to get set up and then he just starts ramping up the damage\", \"maybe he increases the danger\". A raise counts once it lands on the player: one that never lands before the fight ends did nothing to him. Two turns lets a boss raise, raise again and then strike; a third quiet turn is a pause. Move it here." },
  "boss.first-turn-line": { what: "The share of a route's fights with a boss felled on the player's first turn above which it is listed as common", value: 0.1, unit: "of its fights†", from: "proposed", proposed: true, section: "BRIEF 5.29", heldBy: "`content.boss-threatens` lists it; it fails nothing.", note: "The owner: \"if you have a super powerful deck and you're able to win first turn, awesome. It should be rare but awesome.\" Rare is under one fight in ten. Move it here." },
  "strength.group": { what: "The most cards that carry a deck together, each that many times the strongest card outside them", value: 1, unit: "cards†", from: "proposed", proposed: true, section: "5.5", heldBy: "`bold.far-stronger`.", note: "One: the owner's words are 'any one ability'. At two, the scaffold's ordinary pool failed its two guards together (Parry 7.3 and Bulwark 5.3 over Cleave 2.5), guards in a deck of strikes, not a free ride. So two equally broken cards hide each other in the slot; the starter's work still finds either one the starter deals." },
  // A map of branching paths, made from a game's rules (`content.map-made`; core run/map.ts)
  "counts.runs": { what: "Whole runs the plain player plays for `content.counts-explained` and `content.count-twice`, and again with each count's makers in the deck", value: 12, unit: "runs", from: "design", proposed: false, section: "6.5", heldBy: "`content.counts-explained`, `content.count-twice` (sim counts.ts).", note: "Measured 2026-12-12 (harness unit HV-b) on beast-v0.5: ten greedy Hard runs met 67 fights and took each count away on over 300 steps in 3.4 s; a count with a maker the plain player reaches stood in most of them." },
  "counts.steps": { what: "Steps a count moved something on, at most, read again for stand-ins", value: 240, unit: "steps", from: "design", proposed: false, section: "6.5", heldBy: "`content.count-twice`.", note: "Each step costs one step a rung for each other count; 240 steps over six counts and four rungs is about 30,000 steps, a few seconds." },
  "share.probes": { what: "Turn starts of the plain player's fights each card is probed on, and fights each trophy is played again in", value: [16, 16], unit: "states, fights", from: "design", proposed: false, section: "6.5", heldBy: "`content.core-share` (sim share.ts).", note: "Sixteen spread over four runs met every count a card makes on beast-v0.5 in 2 s." },
  "wait.turns": { what: "Turns the waiter holds back at the start of each fight", value: 4, unit: "turns", from: "design", proposed: false, section: "6.5", heldBy: "`fights.safe-wait` (sim wait.ts).", note: "A fight of the games built so far lasts three to six turns; four is long enough to be a wait and short enough to leave the fight to win." },
  "wait.runs": { what: "Whole runs whose fights the plain player and the waiter both play, and the fights a tier must have for its reading", value: [20, 5], unit: "runs, fights", from: "design", proposed: false, section: "6.5", heldBy: "`fights.safe-wait`.", note: "Twenty greedy Hard runs of beast-v0.5 met 102 ordinary fights, 6 elites and 18 bosses (2026-12-12, harness unit HV-b); a tier read on fewer than five fights is listed unread." },
  "fights.first-runs": { what: "Whole runs the first-time player plays for `fights.every-fight-ends`, each fight it does not win played on from its second turn", value: 30, unit: "runs", from: "design", proposed: false, section: "BRIEF 5.32", heldBy: "`fights.every-fight-ends` (sim soft-lock.ts); `pnpm sim:ends --first`.", note: "Measured 2026-12-12 (harness unit HV-b): on the owner's build of the third game, six runs of the first-time player each lost its first fight, and from its second turn the turn search and one five times as wide lost every one; a state plain play reaches on the first turn is met in nearly every run, so thirty runs meet a rarer one with near certainty." },
  "board.walks": { what: "Runs a difficulty that `content.board-ways` walks through the engine, reading every board met", value: 10, unit: "runs", from: "design", proposed: false, section: "6.5", heldBy: "`content.board-ways`.", note: "Measured 2026-12-11 (harness unit HU-b) by the walk's own probe, greedy fights with the hero's health topped up: four runs a difficulty met the first game's five one-way forced days, delve's fifteen and the scaffold's sixteen lone ways, so ten runs a difficulty meets a day any act forces with near certainty. About a second a game." },
  "map.seeds": { what: "Runs whose act maps `content.map-made` makes and reads, each act of each", value: 500, unit: "runs", from: "design", proposed: false, section: "6.5", heldBy: "`content.map-made`.", note: "A map is made in about a millisecond, so 500 runs of three acts cost about two seconds; at 500 a rule that fails one map in a hundred is seen with near certainty (1 - 0.99^500)." },
  "map.route-seeds": { what: "Paired seeds the route gain is read on for `content.route-gain`", value: 100, unit: "seeds", from: "design", proposed: false, section: "6.5", heldBy: "`content.route-gain`; `pnpm sim:route-gain --runs`.", note: "HO-C's measure on the map's fixture: at 100 paired seeds a gain of 31 points read [20, 42], and one of 8 read [2.7, 13.3], each shown above nothing." },
  "map.kind-met": { what: "The share of runs whose act maps hold each kind of stop a game names", value: 0.5, unit: "of runs", from: "design", proposed: false, section: "6.5", heldBy: "`content.map-made`.", note: "Most runs: a kind under it is one a player plans a route for and seldom finds on the map. The map's fixture and its settled plan put every kind on 82% to 100% of runs (2026-12-10); a kind of weight 0 with no row of its own, or a pool with no case, stands on none." },
  "lab.pair-fights": { what: "Fights for a pair claim", value: 100, unit: "fights, at least", from: "design", proposed: false, section: "5.5", heldBy: "The lab." },
  "agent.stage-expected": { what: "An agent stage, expected", value: 90, unit: "minutes", from: "estimate", proposed: false, section: "2.5", heldBy: "Not a kill switch. A quiet agent is never stopped for being quiet." },
  "agent.stage-flagged": { what: "An agent stage, flagged in STATUS.md", value: 3, unit: "hours", from: "design", proposed: false, section: "2.5", heldBy: "STATUS.md flags it." },
  "phase.hours": { what: "The three phases, with stops: the theme, Act 1, the finished game", value: [14, 55, 45], unit: "hours", from: "design", proposed: false, section: "1.2, 2.5", heldBy: "Band loops end at their round, after at least two tuning rounds. With no stops there is no phase clock." },
  "slots.sim-workers": { what: "Sim workers for the machine", value: 8, unit: "workers", from: "measured", proposed: false, section: "2.5", heldBy: "One lock module that the sim's pool, the lab's pool and the loops import (E1)." },
  "slots.browsers": { what: "Browser jobs at once", value: 1, unit: "jobs", from: "design", proposed: false, section: "2.5", heldBy: "The slot file (L90)." },
  "slots.image-jobs": { what: "Image jobs at once", value: 3, unit: "jobs", from: "design", proposed: false, section: "2.5", heldBy: "The slot file (L37)." },
  // 1.3: the stop page's first screen (harness unit HU, 2026-12-11)
  "stop.first-screen-words": { what: "Words on a stop page's first screen: how to play it, what changed, the worst still open, what is the owner's to decide", value: 300, unit: "words", from: "design", proposed: false, section: "1.3", heldBy: "`stop.page` at the page stages; the page's writer leaves a line to the folds rather than pass it (harness/stop/first.ts).", note: "WORDS.md budgets the screen, never the sentence (rule 6), and says less (rule 5); the owner plays first and reads by eye (BRIEF 5.4). The screen holds the play line, six lines of what changed and five of what is open, each one spoken sentence of about fifteen to twenty words (rules 1 and 4), and the questions: about 280 words, a minute's reading of his five." },
  "slots.fetching-agents": { what: "Agents fetching from the web at once", value: 8, unit: "agents, about", from: "owner", proposed: false, section: "2.5", heldBy: "The slot file." },
  "disk.floor": { what: "Free disk a run keeps above its disk plan", value: 5, unit: "GiB†", from: "proposed", proposed: true, section: "2.5", heldBy: "`yard new` refuses. A job refuses to start." },
  "plan.agent-hours": { what: "Agent-hours a game, until the plan is measured", value: 250, unit: "agent-hours†", from: "proposed", proposed: true, section: "2.5", heldBy: "At twice a stage's plan: a premise attack. At twice the game's plan: one message to the owner. Cost alone never ends a run.", note: "REH measures the plan and replaces this number." },
  "plan.premise-attack": { what: "A stage's cost against its plan that starts a premise attack", value: 2, unit: "times the plan", from: "design", proposed: false, section: "2.5", heldBy: "`advance`." },
  // 2.5: the loops' ceilings
  "rounds.fix": { what: "Fix rounds after a failed gate", value: 3, unit: "rounds", from: "design", proposed: false, section: "2.5", heldBy: "Then a premise attack, one step back, the degraded mode or a halt." },
  "rounds.look-fix": { what: "Look and fix rounds", value: 3, unit: "rounds", from: "design", proposed: false, section: "2.5", heldBy: "Open defects go to the page, worst first." },
  "rounds.art-redo": { what: "Art redo rounds, and the share of a batch a round", value: [3, 15], unit: "rounds, % of a batch", from: "design", proposed: false, section: "2.5", heldBy: "Then the packet is amended." },
  "rounds.getting-good": { what: "Getting-good rounds, with a stop waiting", value: 3, unit: "rounds", from: "design", proposed: false, section: "2.5", heldBy: "With no stops the progress rule holds instead." },
  "hours.tuning": { what: "Tuning Act 1 and tuning the run, with a stop waiting", value: [15, 20], unit: "hours", from: "design", proposed: false, section: "2.5", heldBy: "With no stops the progress rule holds instead." },
  "rounds.step-back": { what: "Steps back: tuning to the pool, the pool to the mechanic, anything to the story a phase", value: [2, 1, 1], unit: "steps", from: "design", proposed: false, section: "2.5", heldBy: "At the bound the run halts." },
  "progress.flat-rounds": { what: "Flat rounds in a row: the premise attack, then the end of the loop", value: [2, 3], unit: "rounds", from: "design", proposed: false, section: "2.5", heldBy: "The progress rule, with no stops." },
  // 2.6 to 2.8, 3.x: trust and noise
  "verdict.blind": { what: "A player's success rate above which a reading is blind", value: 95, unit: "%", from: "design", proposed: false, section: "2.6", heldBy: "No change may be made from a blind reading (L66)." },
  "flat-game.ratio": { what: "The best searched deck against the median deck, under which a game is flat", value: 1.3, unit: "times†", from: "proposed", proposed: true, section: "2.7", heldBy: "The flat-game check (Q4b). A content finding, sent to the pool once." },
  "seeds.confirm": { what: "Confirm seeds for a whole-run claim", value: 300, unit: "seeds", from: "design", proposed: false, section: "3.6, 4.4", heldBy: "The job." },
  "seeds.frozen": { what: "Seeds of the frozen read, once a stop", value: 1000, unit: "seeds", from: "design", proposed: false, section: "2.8, 3.6", heldBy: "A second frozen read fails." },
  "grade.near-edge": { what: "The interval at 1,000 seeds; a value inside a band and this close to its edge holds, printed 'near the edge'", value: 3, unit: "points, about", from: "estimate", proposed: false, section: "2.8", heldBy: "`yard status --for final`." },
  "halt.image-failures": { what: "Image requests failing in a batch, above which art pauses", value: 20, unit: "%†", from: "proposed", proposed: true, section: "2.8", heldBy: "A halt, with one message to the owner. The game goes on with drawn stand-ins for cards and relics only." },
  "halt.over-slots": { what: "Time the harness's own process tree may hold the machine above its slots", value: 20, unit: "minutes†", from: "proposed", proposed: true, section: "2.8", heldBy: "A halt, with one message to the owner." },
  "trust.split-half": { what: "Split-half agreement of a fitted or labelled thing, on the decisions that matter", value: 60, unit: "%, at least", from: "design", proposed: false, section: "3.6", heldBy: "Under it the fit is not used (L89).", note: "The ledger's number, with no mark. Its 35 minutes for a fit round is not carried." },
  "trust.band-width": { what: "The narrowest a band may be, in intervals at its seed count", value: 2, unit: "intervals", from: "design", proposed: false, section: "3.6", heldBy: "A narrower band is a report." },
  "escapes.known-findings": { what: "Entries on the known-findings list, each expiring at the next stop", value: 30, unit: "entries, at most", from: "design", proposed: false, section: "3.7", heldBy: "The count heads 'Decided in your seat'." },
  // 2.2: the research stage
  "research.references": { what: "Visual references the research stage measures, each with a picture measured", value: 40, unit: "references, at least", from: "design", proposed: false, section: "2.2", heldBy: "`research.tags`, T1's gate: fewer fails, with stops or without (ask T1-tools, 2026-12-10: the gate was judged by hand, and a run with stops read the number as asked, not a bar)." },
  // 4.4: the certificate
  "cert.c3-margin": { what: "C3: the reference over the rung below, on reaching the final boss", value: 15, unit: "points†", from: "proposed", proposed: true, section: "4.4", heldBy: "The certificate. The interval above zero is the part with no free number.", note: "A proposed number inside the certificate. See H2.notes.md." },
  "cert.rerun-move": { what: "A move in the reference's Hard win rate or its map of deaths that reruns the certificate", value: 10, unit: "points", from: "design", proposed: false, section: "4.4", heldBy: "Tuning returns `untrusted` without a current certificate." },
  "cert.c0-runs": { what: "Human runs under which C0 prints 'n = k, not a measurement' and moves no trust flag", value: 10, unit: "runs", from: "design", proposed: false, section: "4.4", heldBy: "`yard owner-runs` prints its count first." },
  // 7.4: what a page shows (the HD check, 2026-12-09: every word at 5 px, and a dark veil over the hand, passed)
  "screen.text-floor": { what: "The smallest drawn text a page may show, at each size of the grid in its order", value: [8, 7.5, 8, 9.5, 13], unit: "px", from: "measured", proposed: false, section: "7.4", heldBy: "`screen.text-size`: a page whose smallest text at a size is under it fails.", note: "Measured 2026-12-09 (harness unit HE) on every page of the first game (its own client, facts of build 11418302ec3f: 8.51, 8.0, 8.51, 10.21 and 13.62 px, the least a frame draws at each size, a sign in the office picture and the fight's rules lines) and of the fixture on the client template (11, 10.31, 11, 13.2, 17.6 px), each rounded down to the half pixel, then one half pixel lower (the HE check, 2026-12-09: a fresh build of the same frozen client drew the same sign at 7.95 px at 1280x720, so a floor on the least measured value fails a page nothing changed on): both pass, and every word at 5 px fails. To move it: run the facts step on a game whose accepted page draws smaller words, name the page and its size here, and set the size's floor to what it draws. Never move it for a page nobody accepted." },
  "screen.contrast-floor": { what: "The faintest drawn text a page may show: a text run's colour against the paint around its letters in the page's photograph, as a WCAG ratio", value: 2.5, unit: ": 1", from: "measured", proposed: false, section: "7.4", heldBy: "`screen.text-contrast`: a page whose faintest measured run, runs under a layer apart, is under it fails.", note: "Measured 2026-12-09 (harness unit HF) on every page of the first game (its own client at the trunk's one tuning, a fresh build 6bc76f13adce, 1690 pages of 338 frames: the faintest 2.65, the Fence's relic prices, at every size) and of the fixture on the client template (the stub, 155 pages: 7.44, a day's count on the run layer), rounded down to the tenth, then a tenth lower; a second fresh build read every run the same. Runs the facts step finds under a layer that is not theirs are held apart (the first game's IN PLAY under a speech bubble read 1). Dark words on a dark panel read 1, and the facts step's live plant of them fails. To move it: run the facts step on a game whose accepted page draws fainter words, name the page and the run here, and set the floor a tenth under what it reads. Never move it for a page nobody accepted." },
  // The phone (the YARD kit, DESIGN 1.1; LN472, the owner, 2026-12-19: "I'm growing rather fond of my roguelikes and I
  // want to play them on my phone."). Read on the pages of a game whose client lays out the phone form, at each size of
  // PHONE_GRID, in CSS px: the phone box is drawn at scale 1, so a design px is a CSS px. The shell's own copies
  // (packages/shell/src/theme/css.ts PHONE, stage/resolution.ts STAGE_CAPS) are held to these by harness/test/phone-limits.test.ts.
  // A finger's least target: a control's (or a tooltip anchor's) smaller side, padding counted, words inline in a sentence exempt.
  "screen.phone-press": { what: "The least side of anything a finger presses on a phone page: a control, or an anchor of words", value: 44, unit: "CSS px", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "`screen.phone-press-size`: a pressable thing whose press area is smaller on a side fails." },
  // The least text a phone page draws, any words.
  "screen.phone-text": { what: "The smallest text a phone page draws", value: 11, unit: "CSS px", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "`screen.phone-fits`: a run of words drawn smaller fails." },
  // The least rules text (`[data-words=rules]`, a card's or a rule's words) a phone page draws.
  "screen.phone-rules": { what: "The smallest rules text a phone page draws", value: 12, unit: "CSS px", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "`screen.phone-fits`: rules drawn smaller fail." },
  // The stage's buffer pixels per CSS px on the phone form, the 2D stage's and the 3D stage's.
  "screen.phone-ratio": { what: "The most buffer pixels a stage draws per CSS px on a phone, the 2D stage's and then the 3D stage's", value: [2, 1.5], unit: "times", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "The phone run's frame record (packages/shell/gfx/input/phone-frames.touch.spec.ts) prints each stage's backing size against it.", note: "The shell's starting values (the YARD kit's shell-box unit), to be read against the phone run's frame times." },
  // The phone run's stand-in for a phone: Chromium at this device scale, its CPU slowed this many times.
  "screen.phone-device": { what: "The phone run's stand-in for a phone: the device's pixel ratio, then how many times Chromium's CPU is slowed", value: [3, 4], unit: "ratio, times", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "The phone run's frame record and the phone facts' contexts.", note: "A stand-in, not a phone: headless Chromium on a machine with no GPU draws WebGL in software (SwiftShader), so its frame times are a loaded machine's, and only their order between builds and games reads." },
  // The median frame of a fight on the phone stand-in above which the phone run writes a finding.
  "screen.phone-frame": { what: "The median frame time of a fight on the phone stand-in, above which the phone run writes a finding", value: 33, unit: "ms", from: "design", proposed: false, section: "DESIGN 1.1 (YARD kit)", heldBy: "The phone run's frame record: a finding, printed and kept, never a failed loop." },
  "screen.cover-floor": { what: "How much of a card in reach must show through what lies over it during a pending choice: read in cells, how far its brightness as drawn follows its brightness with everything over it lifted, the second least cell, times its own opacity", value: 0.3, unit: "of the card's spread", from: "measured", proposed: false, section: "7.4", heldBy: "`screen.hand-veiled`: a card in reach that shows less fails.", note: "Measured 2026-12-09 (harness unit HE): the darkest the games' own pages leave a card in reach is the first game's veil over the hand during a scry choice, 0.4 on all 100 such cards; the fixture's cards show whole (1); a 90% black veil laid over the hand shows 0.098 (the facts step's live plant, on both games). Read again by cells (the HE check, 2026-12-09: each card's part that shows least, so a bar over the cards' words counts): the first game's veil still 0.4 (120 cards, build 8c61177be182), the fixture's cards 1. The floor is a step below the darkest accepted veil. To move it: a game whose accepted page draws a darker veil over cards a choice needs names the page here; the floor goes a step below that page's reading, and stays above the plant's. Since HF (2026-12-09) it holds play turns too: no game's own page leaves a card in hand under 1 on a play turn (the first game 7325 cards, the stub 375), and the live plant of a 90% veil there reads 0.097 on both." },
  // BRIEF 5.24: what a fight asks of the player (harness unit HJ-B; packages/sim/src/fight-asks.ts, fight-pay.ts)
  "fights.read-runs": { what: "Runs of the game's strongest player on Hard whose fights the fight checks read (confirm seeds)", value: 24, unit: "runs", from: "design", proposed: false, section: "BRIEF 5.24", heldBy: "harness/checks/fights/run.ts: the boards every fight check plays again.", note: "The lines below were measured on 24. The bill on a loaded machine at 2 workers: the first game's boss-acts read 77 minutes and its first-turn read 38 (509 boards), the second game's whole set about 15 seconds (it drafts no card). Fewer runs cut the first game's bill in proportion and read fewer of its bosses' forms; a line read on fewer is read again." },
  "fights.read-shuffles": { what: "Shuffles each board of a fight is played again on, by each player", value: 3, unit: "shuffles", from: "design", proposed: false, section: "BRIEF 5.24", heldBy: "harness/checks/fights/run.ts." },
  "fights.probe-shuffles": { what: "Shuffles the answer probe plays each card alone, and the deck empty, against a fight's first enemy turn", value: 3, unit: "shuffles", from: "design", proposed: false, section: "BRIEF 5.24", heldBy: "harness/checks/fights/run.ts (sim fight-asks.ts `answerProbe`)." },
  "fights.quiet-line": { what: "The share of a boss or elite fight's foe turns that ask nothing of a careless player (random play), above which the fight fails", value: 0.45, unit: "of its foe turns", from: "measured", proposed: false, section: "BRIEF 5.24", heldBy: "`fights.boss-acts`: a boss or elite fight above it fails.", note: "Measured 2026-12-10 (harness unit HJ-B) on Hard, confirm seeds, 24 runs of each game's strongest player and the second game's recorded runs (the owner's five), each board played 3 times by random play: the first game's 15 boss and elite fights read 0 to 9%, but The School on Cable Street at 22% (6 fights); the second game's Ice Cave 0%, Great Tor 27%, Sea Serpent 31%, Maren 0%, Two Cage-Tenders 29%, and Aldous Stowe 63% (12 fights, 54 turns), the boss the owner said \"just kind of sits around and does nothing\"; the fixture's two 0%; the plant `fights.idle-boss` 100%. The line sits in the gap between 31% and 63%, between the near ends of their intervals (about 37% and 50%). To move it: read a boss a person calls idle, or one a person calls busy, name it here with its reading, and set the line between the highest busy one and the lowest idle one. Under the strongest player a quiet turn is as often the player's answer (Block laid, a foe made to hesitate, a standing wall), so that share is printed and never held: the first game's act 3 elites read 49 to 58% there." },
  "fights.first-turn-health": { what: "Health a first enemy turn takes, as a share of the hero's, that the first-turn check counts as lost before a choice", value: 0.1, unit: "of the hero's health", from: "measured", proposed: false, section: "BRIEF 5.24", heldBy: "`fights.first-turn` (advisory).", note: "Measured 2026-12-10 (harness unit HJ-B) on Hard, confirm seeds, 24 runs of each game's strongest player, the second game's recorded runs as well, every board's first turn played 3 times: a hand with no answer costs the first game's fights 0 to 12% of the hero's health in its first enemy turn (1,527 hands; one fight of 3 hands 20%), and the second game's the owner met as rough 29 to 39% (the Ice Cave, the Great Tor, Maren, the Heat-Hungry: 270 hands). A tenth sits above the first game's usual and well under those. To move it: name a fight whose first turn a person called rough or fine, with its cost here, and set the line between them." },
  "fights.first-turn-hands": { what: "The share of a fight's opening hands that hold no answer and lose that much, at which the fight is listed", value: 0.25, unit: "of its opening hands", from: "measured", proposed: false, section: "BRIEF 5.24", heldBy: "`fights.first-turn` (advisory).", note: "Measured 2026-12-10 (harness unit HJ-B) with the health line above, on the same reads: the first game's fights read 0 to 22% (The Paddy Wagon, 18 hands; its acts 2 to 4%), but two fights of 3 and 9 hands, which a fight needs 12 to be listed; the second game's read 30% (the Ice Cave, the Great Tor), 85% (the Heat-Hungry) and 100% (Maren), the next 24% (The Bread Store, Watch on the Shelf); the fixture 3 to 8%; the plant `fights.first-turn-bare` 100% on both games. A quarter lists the second game's four and none of the first game's. To move it: as the health line, from a fight a person met." },
  // BUILD.md 5.2 and 5.4: the acceptance run
  "acceptance.caught-floor": { what: "Of the 15 'Caught' claims of DESIGN section 9, how many must show two reds", value: 13, unit: "claims†", from: "proposed", proposed: true, section: "BUILD 5.2", heldBy: "Reading 1 of the acceptance run. Written before `backtest` first runs." },
  "acceptance.false-alarms": { what: "False alarms among the faults beyond the answer key", value: 10, unit: "% of the extras†, at most", from: "proposed", proposed: true, section: "BUILD 5.4", heldBy: "Reading 3 of the acceptance run." },
} as const satisfies Record<string, Limit>;

/**
 * The reference game's numbers for what a run shows of its pool (`pool.seen`, `pool.count-on`), held as data with their
 * source: Slay the Spire, the four characters' middle case (each fork at random), 20,000 simulated winning runs a
 * character from the game's code (sts_lightspeed @7476a81), measured 2026-12-13 in yard/notes/pool-seen/sts.md (cards)
 * and status.md (relics, worked in closed form over the same routes from the game's relic pools and odds). A range is
 * the four characters' least and most; the chance is a given card's chance to be shown in a run.
 */
export const POOL_REFERENCE = {
  source: "Slay the Spire, middle case, four characters (yard/notes/pool-seen/sts.md; relics yard/notes/pool-seen/status.md)",
  cards: {
    common: { pool: [18, 20], offers: [49.6, 49.7], distinct: [17.0, 18.5], chance: [0.92, 0.94], chanceAct1: [0.58, 0.62], repeats: [0.63, 0.66], alike: [0.86, 0.9] },
    uncommon: { pool: [33, 36], offers: [34.5, 34.5], distinct: [21.5, 22.4], chance: [0.62, 0.65], chanceAct1: [0.28, 0.3], repeats: [0.35, 0.38], alike: [0.45, 0.49] },
    rare: { pool: [16, 19], offers: [10.4, 10.5], distinct: [8.0, 8.4], chance: [0.44, 0.5], chanceAct1: [0.22, 0.26], repeats: [0.2, 0.23], alike: [0.29, 0.34] },
  },
  relics: {
    // A relic shown is gone for the run in the reference game: none repeats. Other relics: elites 5, chests 3.5, shops 8.
    other: { pool: [106, 108], offers: [16.5, 16.5], chance: [0.15, 0.15], repeats: [0, 0] },
    boss: { pool: [21, 22], offers: [6, 6], chance: [0.27, 0.27], repeats: [0, 0] },
  },
} as const;


export type LimitId = keyof typeof LIMITS;

/**
 * The window sizes every recorded frame is checked at, width by height (DESIGN 7.4). Below the smallest the client scales
 * and says so. A phone is read at sizes of its own (PHONE_GRID), never here: every reader of this grid holds its sizes by
 * position (the text floor's list, the plants' 1440 by 900 and 1024 by 768) and a set missing one of them fails.
 */
export const SIZE_GRID = [
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;

/**
 * The window sizes a phone page is read at, width by height, held landscape (the YARD kit, DESIGN 1.1; LN472): the
 * screens of an iPhone 14 (844 by 390), of the largest iPhones (932 by 430) and of a common Android phone (800 by 360),
 * as a game added to the home screen draws on them, and 750 by 340, Safari's own viewport on an 844 by 390 iPhone under
 * its bars (Playwright's `iPhone 14 landscape`). Read only for a game whose client lays out the phone form.
 */
export const PHONE_GRID = [
  [844, 390],
  [932, 430],
  [800, 360],
  [750, 340],
] as const;

/** The phone sizes held upright, where a phone-form game asks to be turned ("Turn the phone.") and keeps its page under the ask. */
export const PHONE_TURNED = PHONE_GRID.map(([w, h]) => [h, w] as const);
