// The numbers a game or a page is read against, in one place: a tool or a test that needs one reads it here and holds no
// copy of its own. TARGETS are what a game is measured against, LIMITS the sizes, floors and budgets of the measures and
// the pages. None of them stops a build. A † stays on a number nobody gave: a proposal, to be moved here.

export type Target = {
  /** What is measured, in a line a page can print. */
  readonly what: string;
  /** The pass line, in words. */
  readonly line: string;
  readonly value: number;
  readonly unit: string;
  /** Where the number comes from: the owner's words, readings on both sides of the line, or a reason. */
  readonly quote?: string;
  readonly fail?: readonly string[];
  readonly pass?: readonly string[];
  readonly because?: string;
  readonly note?: string;
};

export const TARGETS = {
  "bold.spike-proved": {
    what: "A spike proved with its partners: every scaler that clears the growth line (`routes.line`) clears it only with the partners it names",
    line: "no scaler clears the line alone (the starter and it, read at up to the lab's three copies) or among filler drawn at random from the pool, pooled; and the share of hands of three drawn at random from the pool that take a scaler over the line is shown under this value (the high end of its 90% interval)",
    value: 0.2,
    unit: "of hands",
    quote: "And you don't want something where it's just \"use it by itself\" or like the card that gets more powerful when you just place it at the end. / you don't have to do much to set it up. It just kind of happens.",
    note: "Until 2026-12-10 it read 'the starter deck plus one card clears the growth line', which rewarded exactly the card that needs nothing beside it (BRIEF 5.24). The owner's earlier asks stand: power that spikes (L124) and comes from things that combine; the fix for a self-starting scaler is a count the player has to arrange, never a cap (L125). Read by `bold.spike-proved` from `pnpm discover:routes`; its plants are a scaler that clears the line among filler and one that only some hands start. The share (harness unit HP-A, 2026-12-10): filler was one draw of four hands, so a scaler whose count the pool's common cards feed read arranged or self-starting by the tool's seed (the second game's T3 r4, referee.md finding 1). It is read over many hands now, and the line is the owner's 'it just kind of happens' put as more runs than not: a deck that adds three such hands holds one that starts it with chance 1 - (1 - p)^3, which passes a half at p = 0.21, a fifth. A scaler shown under it needs what it names; one over it, or not shown under, has partners the pool hands out.",
  },
  "routes.line": {
    what: "The growth line a route clears: a deck's damage a turn over turns 7 to 9 of a long fight against the base's over turns 1 to 3 (the base: the starter less its scalers)",
    line: "set in the gap between the higher failing control and the lower passing one; the gap is printed",
    value: 2.5,
    unit: "times",
    fail: [
      "The first game's starter on Hard: 1.03 [0.95, 1.11].",
      "The starter plus Knuckle Up, a one-time gain of 3 Grit (the reference game's Inflame shape, 'not a spike' in the research): 1.59 [1.47, 1.72].",
    ],
    pass: [
      "The starter plus the reference game's Demon Form at its published value, planted on the chassis (3 energy; 2 Grit at each turn's start): 4.05 [3.75, 4.34]. The owner's example: \"Like a demon form\".",
      "The starter plus the first game's own Bad Temper: 5.48 [5.09, 5.88].",
    ],
    note: "Measured 2026-12-10 (harness unit HJ-A) in `pnpm discover:routes`'s lab shape (packages/discover/src/routes.ts ROUTE_SHAPE): the first game at the trunk's head (8ae48b859), its 15 bosses and elites on Hard, 60 fights an arm read to turn 9 with every enemy's health and the player's times 10, the t2 pilot; 90% intervals by resampling fights. Every fight reached turn 9. The Demon Form control reads 4.19 on its own deck's ratio, where the research's fight model gives the reference game's 4.11. The line is the geometric mean of the higher failing reading and the lower passing one (1.59 and 4.05: 2.54), rounded to a tenth; the gap between their intervals is 1.72 to 3.75. Growth is read against the base's early turns, not the deck's own: a scaler whose count starts again each turn (the cards fired before it) multiplies from the first turn, and a deck's own ratio cancels it. To move it: measure the controls again (`packages/discover/test/routes.soak.test.ts` reads them) after the measure changes, and set the line in the new gap. Never move it for one game's result. A game whose creatures stay on the board (a new one cannot strike the turn it joins) states `measures.baseWindow: \"late\"` on its defining module, and its base is read over the late window as every deck is (ask T3-routes-board-growth: the board filling up read about 5.5 for the starter alone against its early turns); the number is this one, set on the controls above.",
  },
  "text.rule-sentence": {
    what: "The length of a rule sentence in player-facing text",
    line: "at most 45 words",
    value: 45,
    unit: "words",
    because: "The ledger's number for the owner's \"both precise and concise\". The owner gave no count.",
  },
  "screen.words-at-rest-fight": {
    what: "Words at rest on the fight screen, on every recorded frame",
    line: "at most the count on the screen the owner accepted: 30",
    value: 30,
    unit: "words",
    quote: "I know that I mentioned removing slop text and the battle screens did follow my instructions well. Nicely done there.",
    note: "An anchor: the accepted screen's count, not a number the owner gave. The first game's own client keeps a copy (packages/client/src/shared/hooks/words.ts MAX_AT_REST).",
  },
  "cards.words": {
    what: "The words of one card's text as a player reads it, at every tier a run reaches, on every card the game can deal",
    line: "at most the line between the longest card the owner accepted and the shortest a looker found too long",
    value: 40,
    unit: "words",
    fail: ["The second game's long cards at its slice's round 9, 75 to 140 words (Raise the Fold 140 at tiers 2 to 4), which a first-timer found too long to read (delve T7 r9 p1 looker-first-timer F5; ask T7-card-words-budget)"],
    pass: ["The first game's longest card, Throw the Book at Him, 21 words (the cards the owner accepted)", "The third game's longest, Everybody Back In, 25 words"],
    note: "Measured 2026-12-11 (harness unit HU-b; scratch card-words.ts, every card at every tier, core text cardTextAt): the first game 224 faces, median 9, longest 21; the third 66 faces, longest 25; the second 115 faces, median 18, 90th percentile 75, longest 140. The line is the geometric mean of the longest that passes (21) and the shortest that fails (75), rounded to ten. A card's face is a screen with room for so much (WORDS.md rule 6), so the budget is the card's, never a sentence's. To move it: name a card a person called too long, or one they read with ease, with its count here, and set the line between them.",
  },
  "wait.cost": {
    what: "What waiting costs: the health a fight takes from the waiter (it holds back every step that ends anything for its first turns, then plays as the plain player) more than from the plain player, from the same starts, in each fight tier",
    line: "at least one point of health more for each turn it waited, in the middle fight of each tier and on average clear of the reading's noise",
    value: 1,
    unit: "health a waited turn, at least",
    fail: ["The third game's held door at beast-v0.5: \"as long as I can build up enough bars and I can defend a little bit, I can take my time scaring them properly\" (BRIEF 5.33, LN179)"],
    pass: ["Slay the Spire, the owner's model (\"This is Slay This Fire\"), whose foes grow as a fight runs: 8 of its 10 boss fights and 5 of its 10 elites hurt more the longer they last (docs/yard/beast/research/research.md 10.3)"],
    note: "One point a turn: a wait that costs less than a point of health each turn is one a person cannot see on his health bar, so it reads as free. Read in the middle fight (the median), since a waiter that loses a few fights pulls the mean up while most of its waits cost nothing (beast-v0.5, 2026-12-12: the mean 6.1 over 4 turns, the middle fight 0); the average must also clear the line beyond its noise, or the tier is undecided.",
  },
  "slow.title": {
    what: "The seconds until a game's title can be pressed on a slow line, 130 KB a second and 350 ms there and back, on a first visit (`pnpm yard slow`)",
    line: "at most three seconds",
    value: 3,
    unit: "seconds",
    quote: "Goal: three seconds and five.",
    note: "ADDENDUM-580 (2026-12-24), measured from the owner's side of the world: 350 ms there and back, 0.1 to 0.3 MB a second. Advice: it stops nothing.",
  },
  "slow.whole": {
    what: "The seconds from the press on the title until the first page of the run, or the story it opens with, stands whole, on the same line and visit",
    line: "at most five seconds, and nothing seen half before that",
    value: 5,
    unit: "seconds",
    quote: "Goal: three seconds and five.",
    note: "As `slow.title`. Whole: no picture of the page is on its way, no stand-in is in a frame and no page says that it is loading (harness/run/slow-read.ts). Eleven live games took 2 to 20 seconds that day.",
  },
  "art.hue-margin": {
    what: "How far a hue band's share may pass the references' share",
    line: "the reference share plus 5 points†",
    value: 5,
    unit: "points of share",
  },
} as const satisfies Record<string, Target>;

export type Limit = {
  readonly what: string;
  readonly value: number | readonly number[];
  readonly unit: string;
  readonly note?: string;
};

export const LIMITS = {
  "loop.bench-scale": { what: "The most `yard bench` stretches a loop's time for a loaded machine", value: 2, unit: "times†" },
  "playable.part-minutes": { what: "One part of the playable test (`pnpm yard playable`): past it the part is stopped and asked once more, and past it again the machine is said not to have let it answer", value: 25, unit: "minutes†", note: "Measured 2026-12-21 at a load of 100 to 190 on 16 cores: the walk 7 s to 3.5 minutes over three games (27 s of processor time at the longest), a build 12 s, the first pages 31 to 140 s, a run in a browser 25 to 75 s." },
  "lab.fights-per-arm": { what: "Fights an arm in a lab pass", value: 48, unit: "fights" },
  "routes.least-decks": { what: "Read decks under which no route's share of the strongest player's wins fails a pool", value: 10, unit: "decks", note: "At 10 of 10 a share's 95% Wilson interval starts at 0.72, above the reference game's median most-held scaling card (61%, `routes.share-reference`); at 6 of 6 it starts at 0.61." },
  "strength.times": { what: "How many times the next strongest card's excess a card must reach with nothing arranged to carry a deck", value: 1.6, unit: "times†", note: "Set 2026-12-10 (harness unit HQ) between controls, as `routes.line` was: the highest slot reading that must pass, the scaffold's ordinary pool with a centrepiece and its partners (Parry 1.38 times Bulwark; the first game reads 1.15, the second as played 1.31, at the lab's pilot), and the lowest that must fail, a common card dealing 30 for 1 planted in that pool (1.94 times Parry, bound 1.6). The geometric mean, rounded to a tenth. Confirmed on seed 2: the planted card 2.04 (bound 1.7), the centre pool 1.27, the first game 1.14, the second as played 1.34; on the scaffold that pool shared 18 of its 48 fights with seed 1 (strengthSeedBase spaces pools since 2026-12-10). On two pools that share no fight (seeds 6 and 10, 99 fights): the planted card 2.5 and 2.3 times, the centre pool 1.2 and 1.2. The owner gave no number: move it here." },
  "strength.bound": { what: "The least the resampled 5% bound of that ratio may be for a card to carry a deck", value: 1.2, unit: "times†", note: "The ratio's bound in 95% of resamples of the fights: the planted card's is 1.6; every reading that must pass sits at 1.1 or under. A lead the noise cannot show fails nothing." },
  "strength.share": { what: "The least excess a card that carries a deck has, as a share of the starting health a fight", value: 0.05, unit: "of the starting health†", note: "The probe that weighed a card against a plain one (2026-12-10) used it so that a pool of equal cards, whose noise makes one of them lead by a ratio, fails nothing: 3.5 health a fight on 70." },
  "strength.work": { what: "How far a starter card's share of the health its starter takes off foes may exceed its share of the effort of the starter's cards that take any", value: 0.18, unit: "of the damage†", note: "Measured 2026-12-10 (harness unit HQ) on the starter as dealt, every case at full health on Hard, the lab's pilot (t2), 100 fights (66 for the first game), 90% intervals by resampling fights, dev pool (seed 1) then confirm (seed 2). The first game as the owner played it, the pool he accepted (must pass): its top, Jab, 10.3 points [9.2, 11.4], confirm 9.8 [8.9, 10.6]. The second game as he played it (must fail): Drive Home 58% of the damage for 28% of the effort, 30.1 [28.2, 31.8], confirm 30.3 [28.7, 31.9]; the stages had read 65% of the damage with a stronger player, and with the search's beam at 60 this reads 70% for 30%, 40.2. The line is the geometric mean of 10.3 and 30.1, rounded to a point. The owner gave no number: move it here." },
  "pool-seen.runs": { what: "Whole runs the pool census plays", value: 300, unit: "runs", note: "The session's hand measure (2026-12-13, yard/notes/pool-seen/status.md): at 300 runs a rarity's mean chance is good to about 1 point and one card's to about 3; new seeds came within 1 point." },
  "pool-seen.floor": { what: "The share of its top a player carried through the pool census comes back at when its own health falls to 0, so a run shows every act's offers", value: 0.3, unit: "of its top health", note: "The session's hand measure: against an unhelped player, Act 1's offers match within 0.3 cards in every build checked; revived at full instead, a board game's player shops a little more on its days off (The Last Train 5.5 cards a run, 85% of its pool seen not 82%), and the map games move by under 0.2." },
  "pool-seen.fight-turns": { what: "The turn at which the pool census closes a fight still going as won, so the run goes on", value: 60, unit: "turns", note: "As the session's hand measure closed them; the closes a run are recorded beside the reading." },
  "pool.count-on-line": { what: "The share of runs above which a player can count on a given uncommon, rare or relic being shown", value: 0.67, unit: "of runs†", note: "The owner gave the rule and no number (LN334). Two runs in three: the reference's uncommons (62 to 65%) and rares (44 to 50%) sit under it with room for 300 runs' noise (about a point), and its commons (92 to 94%), which a player does count on, above. Read 2026-12-13 by the session's hand measure: Her Mark passes (uncommons 49 to 51%, rares 61 to 63%, relics 44%, boss relics 54%); the second game's trunk pool (91% / 98%), Mothlight as played (92% / 98%, relics 83% / 100%) and The Last Train's 4 rares (98%) fail, as the owner named them (LN335)." },
  "pool.same-again-share": { what: "The share of an even draw's different cards (or relics) a run's offers must show: under it, a run is shown the same ones again and again", value: 0.6, unit: "of an even draw†", note: "The HX check, 2026-12-14: an offer rule that picks two uncommons a run and shows them in every offer passed the count-on line (a given one shown in 4% of runs) while every run was the same two cards (LN332). An even draw from the same pool reads within three points of its closed form; an offer that leans on a card's fit reads under it by the lean. Six tenths leaves a lean room and names a rule that shows a run under two thirds of what its pool and offers would." },
  "census.runs": { what: "Whole runs an arm in the growth measure and the player-cause reading", value: 200, unit: "runs", note: "The second game's WHY read its arms at 200 Hard runs: a difference of runs won then has an interval of about 5 to 7 points either way, and a place's price (14 points) and Light the Room's first-hand cost (14.5) stood clear of it on two seed sets." },
  // Harness unit IB (2026-12-15; brief 5.46, 5.47): a measure is usable at any point and ends on a budget.
  "measure.budget": { what: "The thread-hours each measure that plays whole runs arm by arm may spend on one content, engine and players, every start together: the growth measure, the player's cause", value: [1, 1], unit: "thread-hours: growth, cause†", note: "Set so a gate's measures for the slowest live game end in about two hours on four workers. What a measure spends is kept beside its cache (budget.json), so a stop and a new start spend one budget; an arm not settled at its end is listed for tuning and faulted nowhere. A third value, first, was the per-card census's, removed 2026-12-22." },
  // Harness unit ID (2026-12-15; brief 5.46, 5.47; late note LN394 of a live game's run): one decision's work, bounded.
  "search.decision-steps": { what: "Engine steps (plays, choices and ends of turn) one decision of the measuring player's turn search may make before it returns its best plan so far", value: 50_000, unit: "engine steps", note: "Measured 2026-12-15 (harness unit ID) on the live game whose measure held its gate (late note LN394), at its lane's head (6d35bfcb2): the stuck cause chunk's 32 ordinary slow turns took 5,189 to 45,255 steps; the six Devil turns that held its gate took 199,612 to 464,560 (124.6 to 495.8 s on the second machine), nothing between. Its 30 Hard runs on dev 140 to 169, unbounded and at 50,000: 16 decisions reached the bound (15 in one Devil fight, 1 a Drovers turn), 29 runs came out identical, the 30th won both ways with 14 fights (47 health left against 41): runs won 10 and 10, fights won a run 10.40 and 10.40. Its slowest run from 1,176 s to 557 s, all 30 from 2,007 s to 1,376 s on one thread. To move it: read the same seeds at the new value against none, and name what changed here." },
  "measure.first-pass": { what: "Whole runs every arm gets in a measure's first pass, before any arm is widened", value: 10, unit: "runs", note: "One chunk an arm. On 83 arms of one card each on delve (read whole, 2026-12-14) a card's pay against the dead card spreads 2.6 fights a run at the median (1.8 to 3.3 between the quartiles), so ten runs settle a card about 1.9 fights from the line: by the plain interval 27 settled above and 19 below at 10 runs, 37 and 20 at 20. Ten of the 83 read 0.00 [0.00, 0.00] at 20 runs, which is why an arm's spread is read as at least what ten runs of the measure's own spread say (breadth.ts PRIOR_RUNS)." },
  "measure.least-wins": { what: "The fewest runs a measure's measuring player must win at the point the measure reads (a run's end, or its act's boss for the growth measure) before the measure is trusted", value: 5, unit: "runs won", note: "Set 2026-12-11 (harness unit HU-b; the HT check's \"Not held\" 3: the second game's every player lost every run by act 2 and every measure was read). At 200 runs, 5 wins put the share won's 95% interval (Wilson) at 1.1% to 5.7%, clear of zero; 1 win, 0.1% to 2.8%; none, 0 to 1.9%. Under 5, a card can show no drop from almost nothing, and no lift clears an interval of about 5 points of runs won either way. To move it: read a measure that tells cards apart at fewer wins, or one that does not at more, and name it here." },
  "growth.act": { what: "The act whose boss a drafter must beat taking none by", value: 2, unit: "act", note: "The unit's ask (the second game's WHY ask 5): growing a deck pays by the second act's boss. A game of one act built so far reads its last act's boss." },
  "boss.setup": { what: "Turns a boss or elite may spend setting up before every turn counts", value: 2, unit: "turns†", note: "The owner: \"He can give you time to get set up and then he just starts ramping up the damage\", and of the boss he called idle, \"he basically pauses for two turns and then he doesn't do stuff\": a pause of two is allowed, what follows it is read." },
  "boss.idle-line": { what: "The share of a boss's or elite's turns after its set-up that do nothing, above which it fails", value: 0.25, unit: "of its turns†", note: "Proposed with no control on the failing side but the plants: read 2026-12-11 (harness unit HS-B, the ladder's search rung, Hard, 24 confirm runs and 3 shuffles a board; a boss no run reached fought in the lab from the starter at ten times its health, as dealt and holding every flag): the second game today 0 to 5% (the King 4%, in the lab), the third game's Counting Man 0%, and the second game's Aldous Stowe, the boss the owner called idle, 5% (10% holding every flag), so this reading does not fail him; `fights.boss-acts` (the careless player, 63%) does." },
  "boss.due-within": { what: "Foe turns after a turn that only set something up (a raise, someone brought in, a status, a card, a board move) within which a turn must threaten for the set-up to count", value: 2, unit: "turns†", note: "The owner: \"He can give you time to get set up and then he just starts ramping up the damage\", \"maybe he increases the danger\". A raise counts once it lands on the player: one that never lands before the fight ends did nothing to him. Two turns lets a boss raise, raise again and then strike; a third quiet turn is a pause." },
  "boss.first-turn-line": { what: "The share of a route's fights with a boss felled on the player's first turn above which it is listed as common", value: 0.1, unit: "of its fights†", note: "The owner: \"if you have a super powerful deck and you're able to win first turn, awesome. It should be rare but awesome.\" Rare is under one fight in ten." },
  "strength.group": { what: "The most cards that carry a deck together, each that many times the strongest card outside them", value: 1, unit: "cards†", note: "One: the owner's words are 'any one ability'. At two, the scaffold's ordinary pool failed its two guards together (Parry 7.3 and Bulwark 5.3 over Cleave 2.5), guards in a deck of strikes, not a free ride. So two equally broken cards hide each other in the slot; the starter's work still finds either one the starter deals." },
  "wait.turns": { what: "Turns the waiter holds back at the start of each fight", value: 4, unit: "turns", note: "A fight of the games built so far lasts three to six turns; four is long enough to be a wait and short enough to leave the fight to win. A game whose creatures cannot strike the turn they join states the first turn one could (`measures.strikesFrom` on its defining module), and the four turns start there (ask T3-wait-first-strike: its first turns hold almost nothing to hold back)." },
  "board.walks": { what: "Runs a difficulty that `content.board-ways` walks through the engine, reading every board met", value: 10, unit: "runs", note: "Measured 2026-12-11 (harness unit HU-b) by the walk's own probe, greedy fights with the hero's health topped up: four runs a difficulty met the first game's five one-way forced days, delve's fifteen and the scaffold's sixteen lone ways, so ten runs a difficulty meets a day any act forces with near certainty. About a second a game." },
  "map.seeds": { what: "Runs whose act maps `content.map-made` makes and reads, each act of each", value: 500, unit: "runs", note: "A map is made in about a millisecond, so 500 runs of three acts cost about two seconds; at 500 a rule that fails one map in a hundred is seen with near certainty (1 - 0.99^500)." },
  "map.kind-met": { what: "The share of runs whose act maps hold each kind of stop a game names", value: 0.5, unit: "of runs", note: "Most runs: a kind under it is one a player plans a route for and seldom finds on the map. The map's fixture and its settled plan put every kind on 82% to 100% of runs (2026-12-10); a kind of weight 0 with no row of its own, or a pool with no case, stands on none." },
  "disk.floor": { what: "Free disk under which `yard new` refuses", value: 5, unit: "GiB†" },
  "rounds.art-redo": { what: "The image plan's allowance for pictures made again: rounds, and the share of a batch in each", value: [3, 15], unit: "rounds, % of a batch" },
  "cert.c0-runs": { what: "Human runs under which `yard owner-runs` prints 'n = k, not a measurement'", value: 10, unit: "runs" },
  // 7.4: what a page shows (the HD check, 2026-12-09: every word at 5 px, and a dark veil over the hand, passed)
  "screen.text-floor": { what: "The smallest drawn text a page may show, at each size of the grid in its order", value: [8, 7.5, 8, 9.5, 13], unit: "px", note: "Measured 2026-12-09 (harness unit HE) on every page of the first game (its own client, facts of build 11418302ec3f: 8.51, 8.0, 8.51, 10.21 and 13.62 px, the least a frame draws at each size, a sign in the office picture and the fight's rules lines) and of the fixture on the client template (11, 10.31, 11, 13.2, 17.6 px), each rounded down to the half pixel, then one half pixel lower (the HE check, 2026-12-09: a fresh build of the same frozen client drew the same sign at 7.95 px at 1280x720, so a floor on the least measured value fails a page nothing changed on): both pass, and every word at 5 px fails. To move it: run the facts step on a game whose accepted page draws smaller words, name the page and its size here, and set the size's floor to what it draws. Never move it for a page nobody accepted." },
  "screen.contrast-floor": { what: "The faintest drawn text a page may show: a text run's colour against the paint around its letters in the page's photograph, as a WCAG ratio", value: 2.5, unit: ": 1", note: "Measured 2026-12-09 (harness unit HF) on every page of the first game (its own client at the trunk's one tuning, a fresh build 6bc76f13adce, 1690 pages of 338 frames: the faintest 2.65, the Fence's relic prices, at every size) and of the fixture on the client template (the stub, 155 pages: 7.44, a day's count on the run layer), rounded down to the tenth, then a tenth lower; a second fresh build read every run the same. Runs the facts step finds under a layer that is not theirs are held apart (the first game's IN PLAY under a speech bubble read 1). Dark words on a dark panel read 1, and the facts step's live plant of them fails. To move it: run the facts step on a game whose accepted page draws fainter words, name the page and the run here, and set the floor a tenth under what it reads. Never move it for a page nobody accepted." },
  // The phone (the YARD kit, DESIGN 1.1; LN472, the owner, 2026-12-19: "I'm growing rather fond of my roguelikes and I
  // want to play them on my phone."). Read on the pages of a game whose client lays out the phone form, at each size of
  // PHONE_GRID, in CSS px: the phone box is drawn at scale 1, so a design px is a CSS px. The shell's own copies
  // (packages/shell/src/theme/css.ts PHONE, stage/resolution.ts STAGE_CAPS) are held to these by packages/shell/test/phone-limits.test.ts.
  // A finger's least target: a control's (or a tooltip anchor's) smaller side, padding counted, words inline in a sentence exempt.
  "screen.phone-press": { what: "The least side of anything a finger presses on a phone page: a control, or an anchor of words", value: 44, unit: "CSS px" },
  // The stage's buffer pixels per CSS px on the phone form, the 2D stage's and the 3D stage's.
  "screen.phone-ratio": { what: "The most buffer pixels a stage draws per CSS px on a phone, the 2D stage's and then the 3D stage's", value: [2, 1.5], unit: "times", note: "The shell's starting values (the YARD kit's shell-box unit), to be read against the phone run's frame times." },
  // The phone run's stand-in for a phone: Chromium at this device scale, its CPU slowed this many times.
  "screen.phone-device": { what: "The phone run's stand-in for a phone: the device's pixel ratio, then how many times Chromium's CPU is slowed", value: [3, 4], unit: "ratio, times", note: "A stand-in, not a phone: headless Chromium on a machine with no GPU draws WebGL in software (SwiftShader), so its frame times are a loaded machine's, and only their order between builds and games reads." },
  // The median frame of a fight on the phone stand-in above which the phone run writes a finding.
  "screen.phone-frame": { what: "The median frame time of a fight on the phone stand-in, above which the phone run writes a finding", value: 33, unit: "ms" },
  "screen.cover-floor": { what: "How much of a card in reach must show through what lies over it during a pending choice: read in cells, how far its brightness as drawn follows its brightness with everything over it lifted, the second least cell, times its own opacity", value: 0.3, unit: "of the card's spread", note: "Measured 2026-12-09 (harness unit HE): the darkest the games' own pages leave a card in reach is the first game's veil over the hand during a scry choice, 0.4 on all 100 such cards; the fixture's cards show whole (1); a 90% black veil laid over the hand shows 0.098 (the facts step's live plant, on both games). Read again by cells (the HE check, 2026-12-09: each card's part that shows least, so a bar over the cards' words counts): the first game's veil still 0.4 (120 cards, build 8c61177be182), the fixture's cards 1. The floor is a step below the darkest accepted veil. To move it: a game whose accepted page draws a darker veil over cards a choice needs names the page here; the floor goes a step below that page's reading, and stays above the plant's. Since HF (2026-12-09) it holds play turns too: no game's own page leaves a card in hand under 1 on a play turn (the first game 7325 cards, the stub 375), and the live plant of a 90% veil there reads 0.097 on both." },
  // BRIEF 5.24: what a fight asks of the player (harness unit HJ-B; packages/sim/src/fight-asks.ts, fight-pay.ts)
  "fights.read-runs": { what: "Runs of the game's strongest player on Hard whose boards a reading of its fights plays again", value: 24, unit: "runs", note: "The fights' readings were measured on 24. The bill on a loaded machine at 2 workers: the first game's boss-acts read 77 minutes and its first-turn read 38 (509 boards), the second game's whole set about 15 seconds (it drafts no card). Fewer runs cut the first game's bill in proportion and read fewer of its bosses' forms; a line read on fewer is read again." },
  "fights.read-shuffles": { what: "Shuffles each board of a fight is played again on, by each player", value: 3, unit: "shuffles" },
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
