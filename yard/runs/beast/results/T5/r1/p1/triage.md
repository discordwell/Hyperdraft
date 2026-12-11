# T5 r1 p1: triage

Stage T5 (probes) of `beast`, round 1. I read the job's 19 chunks (`run/jobs/T5/r1/p0/`), the six players' reports,
`bible/forks.json`, `bible/plan.ts`, the pen's value, press and words, and the forks runner. I settled the seven forks,
wrote them into `forks.json`, the plan and the pack's variants, ran four probes for what the job and the players left
open, and wrote one failing test for each defect. All work is in the gameplay lane (`yard-trunk-lanes/harness`, branch
`yard/beast/T5`), uncommitted, on `ba83dd7f3`. The probes' scripts are in my scratch folder
(`yard-trunk-lanes/beast/scratch/T5/r1/p1/triage/`: `probe.ts`, `quiet.ts`, `finds.ts`, `f1diff.ts`, `settle.py`).

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All seven forks in `yard/games/beast/bible/forks.json` keep the
  `measure` and `direction` T4 wrote before anything was measured. I changed neither. Each fork now has a `settled`
  field: the arm picked and the numbers it was picked on, or, for an open fork, its variant and what would settle it.
- **At most two forks stay open.** Two stay open: `hundred-days` (the owner's, to stop 1) as the variant `count-up`,
  and `burst` as the variant `stays`. Both are files in `yard/games/beast/variants/`, wired as the pack's `tunings`,
  and each says what settles it. The other five are closed. `test/variants.test.ts` holds that every fork is settled,
  at most two are open, each open fork is a variant with its arm's sets, and each closed fork's arm is the pack's.
  Both variants start in the text game: `pnpm play:session new --tuning count-up` and `--tuning stays`.

## Each fork: the measure against its direction

20 dev seeds an arm. "Seats" are this round's six players, all on the as-decided arms (no other arm was playable).

| Fork | Job, as decided | Job, other arms | Direction | Seats | Settled |
|---|---|---|---|---|---|
| hundred-days | tally changes the line in 1.3% / 11.9% / 5.6% of fights (Acts 1/2/3) | count-up 18.1% / 37.5% / 29.4%; fights, bosses, health lost level | the owner picks at stop 1 | no lock fired in 12 runs; days peaked at 17 or fewer, 56 once | **Open: count-up**, the owner's |
| burst | gap greedy vs reference 3.08; twice running 0 | stays 5.64, 1.05%; braver 3.47, 0 | widest gap with twice running under 1/20 | 0 bursts on a read forecast; 4 lean stays, 2 as decided | **Open: stays** (below) |
| strain (strain) | kept in hand 0.74; plays-everything 0 acts, greedy 0.51 | lower 0.66, 0.06 vs 0.86; higher 0.82 | kept on 1/3 to 4/5 of turns; plays-everything below greedy | kept on 0.56 to 0.84 | **Closed: as decided** |
| strain (size) | decks of 17 take 6.44 turns at Act 2 against the starter's 4.79 at Act 1; plain loses 1 of 160 a route wins | lower 5.48 vs 4.14, 0; higher 7.64 vs 5.60, 0 to 3 | widest gap with turns no more than Act 1's starter and plain losing fights a route wins | not playable (Act 1 only) | **Closed: as decided** (flat) |
| rattle | held 0.107 (days deck 0.44, the four others 0); class spread 0.171 | safe-free 0.103, 0.164; flat 0.112, 0.179 | held on 1/5 to 1/2; the arm where class moves the share most | held on 0.33 to 0.50; Safe and Euclid held, Keter never | **Closed: as decided**, on play |
| dare | played 0.48; won 0.95; run vs plain finds: health -0.8, cards +0.15 | two-for-cards: won 0.59, forfeits 3.84 a fight, health -17.7 | played on 1/5 to 4/5; no poorer | all six as decided | **Closed: as decided** |
| megaphone | Hype deck won 1.00, bursts 0.05 (pot 0.075), reading 0.77 of plain | nearest: won 0.41, bursts 1.2, reading 0.18 | above plain with fewer bursts than pot | as decided; nearest takes away exact landing | **Closed: as decided** |
| hidden | found before acting 0.354; 32 of 80 caged unacted | none: 0.354, the same to four places | found more often than not, or Found You! cheaper and read again | 8 hiders met, 3 found before acting | **Closed: as decided** |

The four hard calls:

- **burst stays open.** The measure as written picks stays. But its player is the reference player, which holds the
  door only with the days deck (LN90), and the days deck, the one deck that holds, bursts twice running in 5.6% of its
  fights under stays and clears 70% of acts against 100%. Finding F2 changes exactly that habit. What settles it: the
  burst job read again with F2 fixed. Stays becomes the pack's if the reference player's twice-running share stays
  under one in twenty and its gap is still the widest; otherwise braver, if its gap beats as decided's; otherwise as
  decided. Keeping it open costs the pack nothing: as decided is the default, and stays is one flag away.
- **rattle closes on play.** The job's held share is the reference player's habit, not the rule (0 with four decks of
  five). Six of six seats held on a third to a half of presses with something in the pen, inside the band, and the
  class moved the share (Safe and Euclid held, Keter never). Flat breaks the exact lines the seats played (first-timer-b's
  first fight ends 22 against 24 and bursts); safe-free cuts rattle days from 0.29 to 0.11 a fight, starving the days
  route. Model-c leaned flat, five as decided. It is read again with F2's player.
- **strain's size axis is flat.** The size arms scale Act 1 with the rest, so the decks of seventeen take 1.32 to 1.36
  times their own arm's Act 1 starter's turns at Act 2 in all three arms, and the plain deck loses 0 to 3 of 160 fights
  a route deck wins in every arm. From full health the reference player wins 0.89 to 1 of fights with every deck, so
  that line cannot read through the ceiling. Size-lower is the safer arm (greedy clears 0.70 of acts against 0.51);
  size-higher drops greedy to 0.24 with no wider gap at Act 3 (0.46 against 0.48). As decided; A4 sizes the acts.
- **hidden is read again by its own direction.** Found you before acting stayed under half, so I cut Found You!'s
  Loud from 2 to 1 and read the same population again (`probe.ts`): 0.314 (starter 0.406, unchanged; plain 0.158),
  against 0.354. The cut buys nothing, so it is given back. The measure cannot see the arm: the reference player plays
  the same whether an intent shows or not. Hiding stays, so the hide-and-seek joke stays. Note F10 gives Found You! its
  scare of 12 back, which a later reading of this fork should hold.

Strain-lower also meets its band (0.66), but it lets plays-everything clear a quarter of the plain and days decks'
Act 3 acts, against LN32, and it widens every exact line a seat played by 3 to 5 bars, which shrinks what a turn decides.

## The routes each arm leaves, and what each asks

No arm leaves one route winning every run: at Act 1 every deck of seventeen clears every act for the reference
player, and at Act 2 greedy's best deck is Hype's (0.45 of acts, as decided).

| Fork | Arm | Routes it leaves | What it asks the player to arrange |
|---|---|---|---|
| hundred-days | as given | all three; the days route's peak is the lock, which catches whatever the push | a door held over several turns, and day cards played while someone is behind it; out of reach in Act 1 |
| | count-up | all three; the days route trickles a bar a ten days and has no peak | the same hold, for a smaller swing |
| burst | as decided, braver | all three clear every Act 1 act | bars over the push at each press |
| | stays | pot to 95% of acts, days to 70%: the route that holds the door pays most | bars rebuilt before the next press after any burst |
| strain | as decided | all three | each thing landed at its nerve; a card kept back on most turns |
| | lower | all three, and the plain deck and the careless player close behind | little: every line has slack |
| | higher | Hype alone clears a quarter of Act 2's acts for greedy | out of the band; most turns keep cards back |
| rattle | every arm | all three; the rattle feeds the days route (0.29, 0.11 and 0.51 days a fight) | holding small things to frighten the big one; flat makes a held Keter cheap |
| dare | as decided | not a route: it feeds the hatch | a shut on the bet's head count by the next turn |
| megaphone | as decided | Hype, whose pop is Crowd Barrier's bars by Hype (20 to 45 bars for one card) | Megaphone, Hype cards and aimed cards in one fight |
| | nearest | none: 1.2 bursts a fight, 41% won | nothing it can control |
| hidden | either | no route reads it | an aimed card at the hider |

## What was written back (gameplay lane)

- `games/beast/bible/forks.json`: a `settled` field on every fork, and a sentence on it in `about`. No arm was renamed:
  every closed fork closed on the arm the pack already plays.
- `games/beast/variants/` (`as-decided.ts`, `count-up.ts`, `stays.ts`, `index.ts`), wired in `content/index.ts` as
  `tunings`. This answers ask T5-armplay for every fork still open.
- `games/beast/bible/plan.ts`: a paragraph on the settled forks. No promise changed: the closed forks keep the pack's
  arm, promise 8 already names count-up, and promise 4 stays the pack's burst while stays is a variant.
- `games/beast/test/variants.test.ts` (new, passes) and `games/beast/test/probes-findings.test.ts` (new, 13 tests that
  fail now). The beast suite (no soak): 13 failed (the findings), 276 passed, 2 expected fail. `tsc -p games/beast`
  is clean.

## Promises the plan made that play broke

1. **LN74, the last boss acts.** The Counting Man landed nothing in nine seat boss fights. For the reference player
   with the plain deck of seventeen, 7 of 10 boss fights at Act 1's size cost no nerve (F3).
2. **Promise 11, the screen shows what the press does.** Under The One with the High Ceiling the forecast says "it
   holds" for a short pen and offers a shut the press turns into a hold (F4).
3. **LN32, each route deck beats the plain deck of its size.** From full health at Acts 2 and 3 the plain deck loses
   0 to 8 of 160 fights a route deck wins in every arm; at Act 3 it loses less nerve a won fight (4.9) than the pot,
   days or Hype deck (7.4, 7.0, 5.5). The pot and Hype decks win on turns alone (5.0 and 6.2 at Act 2 against plain's 7.6).
   The Hype deck reads 0.77 of the plain deck.
4. **LN32, no one card lifts the starter far more than the next** is to be read again once F10 puts Steel Bars back
   at 13: in round 2 it lifted the starter to 5.95 fights of 7 against 4.45 for the next card.
5. **Story 9 and synthesis 7.3, Nan's three things as the run's first choice.** Nan says "Take one." and nothing is
   offered. Core has no run-start offer; the plan's map has no stop that pays one.
6. **Story 6.2, a Hard room walked past lets its thing loose ahead.** The flag is set and nothing in Act 1 reads it,
   and its words leak a key and a document section (F6).
7. **The hidden fork's direction**: hiders found before acting 35%, and a cheaper Found You! does not lift it.
8. **LN88 and LN79 under the half hand.** A card never lowers a deck by its place: the hand is half the deck, so a card
   that does nothing adds half a card and takes none. With the starter, a dead card cleared 16 Act 1 acts of 20
   against 13 with nothing added. Hard's Dead Air is no handicap. Promise 22 says so on purpose, so the dud and place
   measures can never fail a card here.
9. **LN81, a resource buys something.** Seats ended runs with 45 to 121 gold unspent; dare prize money mostly bought
   nothing.

## Findings for the fixer

Each finding has a test in `yard/games/beast/test/probes-findings.test.ts`, failing now, passing once the defect is
fixed at its cause. Duplicates across seats are merged.

| # | Worst | Finding | Seats | Where | Test |
|---|---|---|---|---|---|
| F1 | 5 | Core `step` changes the state it is given once a turn has two plays (`turnState.out` pushed in place; `clone.ts` does not copy it). Every beast replay, summary, turns and check stops at line 2, and a search shares `out` across branches. | all six; ask T5-out-shared | `packages/core/src/engine/clone.ts`, `engine/encounter.ts:323` | "F1: core step leaves the state it is given as it was, with two cards played in one turn (playedStaysOut)" |
| F2 | 4 | The reference player never holds the door outside the days deck (0 of 83 presses with the starter, 0 of 79 with the plain deck). The pen's leaf prices a held thing at 0.8 of a catch and prices nothing a hold buys next turn (the scarecrow, the lost move, the bars kept). Every measure of a hold is untrusted until it is mended (LN90). | all six | `games/beast/mechanics/pen/value.ts` | "F2: the reference player holds the door on at least a fifth of the presses it could, with the starter and the plain deck" |
| F3 | 4 | The Counting Man does not threaten (LN74). His moves are 8, 10, 6 twice, then 24; the first three sit under a turn's quiet Block and Shaken softens them, and he is caged on turn 3 before his 24. | a, b, c, d, first-timer-b | `games/beast/content/things.ts` `counting` | "F3: the Counting Man threatens a deck of seventeen: the reference player loses nerve to him in most fights at Act 1's size" |
| F12 | 4 | The reference player plays Everybody Back In worse than no card: 5 Act 1 acts of 20 against 13 with nothing added and 16 with a dead card (LN37 (2), LN90). Theory: its chain drives things near their nerve into panic the bars cannot hold, and the leaf prices the chain as a flat power. | first-timer-a played it well | `games/beast/mechanics/pen/value.ts` | "F12: the reference player plays Everybody Back In no worse than a card that does nothing" |
| F4 | 3 | Under the Ceiling a short pen's forecast says "it holds", and "shut the door" is offered though a short pen cannot be shut. | b, c | `games/beast/mechanics/pen/words.ts:353`, `pen/index.ts` `endTurn.menu` | "F4: under The One with the High Ceiling a short pen's forecast does not say it holds, and shut is not offered" |
| F10 | 3 | Last to Leave is Steel Bars without its Loud 2, for a bet on one that the last shut of every won fight meets (LN70). Its cause is T3 r3's cut of three plain finds by a quarter, which no reading shows bought Hype's margin; LN37 gives them back. | a, d, first-timer-a, first-timer-b | `games/beast/mechanics/pen/cards.ts` | "F10: the three plain finds T3 r3 cut stand at round 2's numbers..."; "F10: Last to Leave is not Steel Bars with its Loud taken away..." |
| F8 | 2 | "N stops are unknown until reached" counts Unknown stops walked past. | a, b, first-timer-a; ask T5-unknown-passed | `packages/core/src/run/map.ts:568` | "F8: the map counts no Unknown stop walked past among the stops unknown ahead" |
| F6 | 2 | A walked-past Hard room's flag reads "the Hard fight beast_eyes was walked past, and its thing is loose ahead (story 6.2)". | a, c, first-timer-a, first-timer-b | `games/beast/content/fights.ts:157` | "F6: no flag's words name a key of the pack or a section of a document" |
| F9 | 2 | Cut the Bars takes 2 bars with no line. | d | `games/beast/mechanics/pen/index.ts:287` | "F9: a guard's Cut the Bars is told as its bars come down" |
| F11 | 2 | Never Seen Anything Like It reads only Shaken on a thing, so it frightens 4 where Surprise! frightens 5 for the same Loud 1 (LN79). | a, c | `games/beast/mechanics/pen/cards.ts` `never_seen` | "F11: Never Seen Anything Like It frightens a Shaken thing more than Surprise! does, at each face" |
| F5 | 1 | Ruth's Read offers I Bet I Can+, whose face is its base's. | b, c, first-timer-a, first-timer-b | `games/beast/mechanics/pen/cards.ts` `bet_i_can` | "F5: every card's better face reads differently from its base..." |
| F7 | 1 | "Four night guards have barricaded themselves", for a room of three. | b, d | `games/beast/bible/story.ts:238` | "F7: a fight's way in that opens on a count of its things counts the room's own" |

Not defects: first-timer-a's short hands are promise 22's rounding (the bigger half on odd turns), as model-d read it.
A forecast that shows next turn's rattle (first-timer-a) is not promise 11's: the rattle comes after the press.

## Open, for later stages (not the fixer's)

- **O1 (worst 3). Routes do not beat the plain deck of their size** (promise 3 above). For A3 and A6, read after F2
  and F12, beside each route's own deck with its scalers swapped for plain cards (LN37 (4)), which this round's job does
  not read.
- **O2 (worst 3). Nan's opening choice** (promise 5 above). For A4: a stop or a core run-start offer that pays it.
- **O3 (worst 3). The dare's risk is thin.** Dares won 95% for the reference player and 74 of 80 for the seats, five of
  the six losses by choice. After F10 Last to Leave keeps a bet on one, which only a door held past the next turn can lose.
- **O4 (worst 3). Relics show no words** on any screen (all six seats; ask T4-relic-words, open).
- **O5 (worst 2). The half hand makes a place cost nothing** (promise 8 above). For A6: Hard's junk and the dud and
  place measures need a cost the half hand keeps.
- **O6 (worst 2). LN37 (1) is read, not settled.** A deck of quiet bars and Block (`quiet.ts`) lets the player who
  plays every card win 64 of 80 fights from full health at Act 2's size and 48 of 80 at Act 3's, but clear 0 of 10
  acts at both: today's rule makes it pay in nerve over an act. More than one answer (a top on an empty pen's bars, a
  rattle on an empty pen) is for the next T5 round.
- **O7 (worst 2). The burst fork's re-read** after F2 (above).
- **O8 (worst 2). The hidden fork's measure is blind** to its arm, and nothing a hider hides is worth finding at Act 1.
  For A2 (a player that reads only what the screen shows) and A4 (a hider with a move worth finding).
- **O9 (worst 2). Unspent gold** (promise 9 above), for A6.
- **O10 (worst 2). Both first-timers won both runs on Hard,** the blind one included; seats lost 8 to 54 nerve a run.
  For A6, with F3.
- **O11 (worst 2). The front page** (the manual's first page, 45 words) leaves out the press, the pot, Riled, Hype and
  that intents count Shaken. For the words lane's wiki stage.
- **O12 (worst 1). Wording asks already open:** Fright told as Bleeding and a burst as "mends" (T4-fright-say), "+0
  gold" (T4-money-words), the Beast's health as nerve (T4-hero-health), the play control's head count (T4-door-heads).
- **O13 (worst 1). Smaller content:** The Tenant's scene is a man in his cell and the fight a moth; Squeeze In and
  Mixed Company count nothing on the turn things run in; Room for One More's bars wait on a target; Day One Hundred at
  0 days does nothing silently.

## Lines this stage carries

- **L11**: the two contested forks the probes could not settle are named variants the build carries, each with what
  settles it, so A1 builds on one mechanic with both on hand.
- **LN70**: F10 (Last to Leave). I Bet I Can's Loud 6 and its 10 gold read strong to model-b, but its gold buys little
  (O9). The Ceiling's strength (model-c) is a trophy's, and F4 mends what it hides.
- **LN74**: F3.
- **LN75**: no route was failed for more copies of its own cards. Under the half hand a bigger deck never reads weaker
  (O5).
- **LN79, LN81, LN88**: F11; O5; O9.
- **LN85, LN86**: each weak card above has its cause and a test of it: F10's cut, F11's one status, F12's chain, F2's
  missing hold price, F3's move order. The hidden fork's theory (a cheaper find finds no more) was tested and held.
- **LN90**: F2 and F12, and the burst and rattle forks held to a re-read with F2's player.
- **P17**: below.

## Done, and open

Done: the job and six reports read; seven forks settled, five closed and two kept open as named variants with what
settles each; `forks.json`, the plan, the pack's variants and their test written; four probes (the boss, the hold,
the hidden re-read, LN37's quiet deck and finds); twelve findings with thirteen failing tests, handed to the fixer.

Open: F1 to F12 for the fixer; O1 to O13 for later stages; the burst and rattle forks' re-read once F2 lands; Act 2
and Act 3 not played by any seat (the pack holds Act 1 only).
