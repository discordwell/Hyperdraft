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
  spike: "A card is a spike when the starter deck plus that one card clears the growth line.",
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
    what: "A spike in every deck: the starter deck plus one card clears the growth line",
    line: "each archetype has at least one such card, found in data and then proved by play",
    value: null,
    unit: null,
    cls: "band",
    source: "control",
    fail: ["The anchor: `spike.in-data` finds no spike for the bruiser deck."],
    pass: ["The reference game's own spikes at their published values.", "The first game before ruling 13."],
    rows: ["L124"],
    on: { player: "lab", difficulty: "hard" },
    waits: "E3 brings `spike.in-data`; Z2 proves it by play.",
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
  "loop.game": { what: "`pnpm game`", value: 120, unit: "seconds", from: "measured", proposed: false, section: "2.5", heldBy: "The loop fails over its budget (L86).", note: "90 s when measured on 2026-12-05. Raised on 2026-12-09: the suite grew by the client shell, the mechanic contract and the harness's own tests (about 3,590 fast tests from about 2,900), and the players' unit measured the loop at about 85 s at ordinary load before those landed." },
  "loop.soak": { what: "`pnpm game:soak`", value: 6, unit: "minutes", from: "measured", proposed: false, section: "2.5", heldBy: "The loop fails over its budget (L86)." },
  "loop.gfx": { what: "`pnpm gfx`", value: 6, unit: "minutes", from: "measured", proposed: false, section: "2.5", heldBy: "The loop fails over its budget (L86)." },
  "loop.bench-scale": { what: "The most a loop budget is scaled for load from outside the harness's own process tree", value: 2, unit: "times†", from: "proposed", proposed: true, section: "2.5", heldBy: "`yard bench`, read by `stage end` just before each loop (harness/run/bench.ts). A machine the harness itself loaded earns no longer budget." },
  "job.start-hours": { what: "The wall budget of one start of a measuring job: past it the job stops, and started again continues from its chunks", value: 6, unit: "hours†", from: "proposed", proposed: true, section: "2.1", heldBy: "`yard job` (exit 3: run it again to continue). It bounds a start, not the measurement." },
  "lab.fights-per-arm": { what: "Fights an arm in a lab pass", value: 48, unit: "fights", from: "design", proposed: false, section: "2.5, 4.2", heldBy: "The lab's default. A claim counts at 48 or more held-out fights." },
  "lab.seeds": { what: "Seeds in a lab pass", value: 2, unit: "seeds", from: "design", proposed: false, section: "4.2", heldBy: "The lab's default. One seed prints 'one run, not a finding'." },
  "lab.pass-bill": { what: "A whole lab pass at 48 fights an arm and two seeds", value: 72, unit: "thread-hours", from: "estimate", proposed: false, section: "2.5, 3.6", heldBy: "The job's budget.", note: "Q1 prints the real bill and this entry is set from it." },
  "lab.pair-fights": { what: "Fights for a pair claim", value: 100, unit: "fights, at least", from: "design", proposed: false, section: "5.5", heldBy: "The lab." },
  "agent.stage-expected": { what: "An agent stage, expected", value: 90, unit: "minutes", from: "estimate", proposed: false, section: "2.5", heldBy: "Not a kill switch. A quiet agent is never stopped for being quiet." },
  "agent.stage-flagged": { what: "An agent stage, flagged in STATUS.md", value: 3, unit: "hours", from: "design", proposed: false, section: "2.5", heldBy: "STATUS.md flags it." },
  "phase.hours": { what: "The three phases, with stops: the theme, Act 1, the finished game", value: [14, 55, 45], unit: "hours", from: "design", proposed: false, section: "1.2, 2.5", heldBy: "Band loops end at their round, after at least two tuning rounds. With no stops there is no phase clock." },
  "slots.sim-workers": { what: "Sim workers for the machine", value: 8, unit: "workers", from: "measured", proposed: false, section: "2.5", heldBy: "One lock module that the sim's pool, the lab's pool and the loops import (E1)." },
  "slots.browsers": { what: "Browser jobs at once", value: 1, unit: "jobs", from: "design", proposed: false, section: "2.5", heldBy: "The slot file (L90)." },
  "slots.image-jobs": { what: "Image jobs at once", value: 3, unit: "jobs", from: "design", proposed: false, section: "2.5", heldBy: "The slot file (L37)." },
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
  "screen.cover-floor": { what: "How much of a card in reach must show through what lies over it during a pending choice: read in cells, how far its brightness as drawn follows its brightness with everything over it lifted, the second least cell, times its own opacity", value: 0.3, unit: "of the card's spread", from: "measured", proposed: false, section: "7.4", heldBy: "`screen.hand-veiled`: a card in reach that shows less fails.", note: "Measured 2026-12-09 (harness unit HE): the darkest the games' own pages leave a card in reach is the first game's veil over the hand during a scry choice, 0.4 on all 100 such cards; the fixture's cards show whole (1); a 90% black veil laid over the hand shows 0.098 (the facts step's live plant, on both games). Read again by cells (the HE check, 2026-12-09: each card's part that shows least, so a bar over the cards' words counts): the first game's veil still 0.4 (120 cards, build 8c61177be182), the fixture's cards 1. The floor is a step below the darkest accepted veil. To move it: a game whose accepted page draws a darker veil over cards a choice needs names the page here; the floor goes a step below that page's reading, and stays above the plant's. Since HF (2026-12-09) it holds play turns too: no game's own page leaves a card in hand under 1 on a play turn (the first game 7325 cards, the stub 375), and the live plant of a 90% veil there reads 0.097 on both." },
  // BUILD.md 5.2 and 5.4: the acceptance run
  "acceptance.caught-floor": { what: "Of the 15 'Caught' claims of DESIGN section 9, how many must show two reds", value: 13, unit: "claims†", from: "proposed", proposed: true, section: "BUILD 5.2", heldBy: "Reading 1 of the acceptance run. Written before `backtest` first runs." },
  "acceptance.false-alarms": { what: "False alarms among the faults beyond the answer key", value: 10, unit: "% of the extras†, at most", from: "proposed", proposed: true, section: "BUILD 5.4", heldBy: "Reading 3 of the acceptance run." },
} as const satisfies Record<string, Limit>;

export type LimitId = keyof typeof LIMITS;

/** The window sizes every recorded frame is checked at, width by height (DESIGN 7.4). Below the smallest the client scales and says so. Phones are not supported. */
export const SIZE_GRID = [
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;
