# Harness unit HJ-B: three checks from the owner's play

The owner played the second game's slice (delve, *The Buried Sun*) on Hard and wrote (BRIEF 5.24): "The final boss
just kind of sits around and does nothing"; "if you don't get defense, that's in your first turn and they're attacking
the first turn. That's really rough"; "It's cool that you have some fights that are harder than others but does that
give you any reward? ... I don't know what the hard fight is." This unit makes the harness measure each of these in every
game, and proves the measures on both games as they stand. The harness names no game.

## The readings, in short

- **The last boss does nothing, and the measure says so.** Played from the boards the owner's own five runs and the
  sim's runs met him on, Aldous Stowe's turns ask nothing of a player who does not defend 63% of the time (54 turns in
  12 fights), and 67% of the strongest player's. Every other boss and elite of both games reads 31% or less by the same
  player; the first game's read 0 to 9% but one elite (22%, 6 fights). Stowe is the one fight `fights.boss-acts` fails.
  His fight is also flat: the cards played in its first third and its last differ no more than reshuffled turns do.
- **The first turn is a matter of luck in four of the second game's fights.** The Ice Cave and the Great Tor (30% of
  opening hands hold no answer and lose a tenth of the hero's health or more), Maren (every hand: her spear reaches past
  walls and no starter card stops it) and the Heat-Hungry (85%). In the Noon Hall the first turn costs a lot with an
  answer too (the Kept Rooms 25% of health, Two Cage-Tenders 27%), which agrees with the owner's runs: 189 of his 249
  health lost in the Hall came on a first turn (the balance read, branch yard-delve-balance, yard/notes/delve-balance/hidden.md).
- **The second game's elites pay nothing a player sees.** Each pays one card choice, as a plain fight does; its gold
  buys nothing (the game has no shop), and its rarer odds (0.45 rares expected against 0.15) are not something a player
  sees. All three fail `fights.harder-pays`. The first game's nine elites each out-pay every plain fight of their act
  (30 gold where a plain fight pays 15, a relic choice, a take of rares with a power first).
- **The second game's run page never offers its elite, and would not mark it.** No recorded page offers the elite; its
  cells draw a glyph whose label and tooltip title are the fight's name, so the mark and the pay are not seen. The first
  game's case file and map mark every elite ("Elite: a relic ... ringed in red pencil") and draw its 30 gold beside its
  FOLLOW, on all 20 pages that offer one: it passes.


## What was built

**Measures (packages/sim).**

- `src/fight-asks.ts`. What a fight asks of the player, booked from the events `step` returns, on the case bench's
  boards (each fight as a run met it) played again on several shuffles:
  - *Foe turns.* Each enemy turn's health taken, hits aimed, what Block took, what a module took before Block (a wall:
    standing defence), arrivals, statuses and cards given, the player's cards put out of play, the module's events.
    `asks(turn)`: a turn asks something when it takes health, meets Block, brings someone in, gives a status or a card,
    puts a card out of play, or moves the module's board (a module event that names no card, such as a frozen block).
    What standing defence takes without a choice asks nothing.
  - *Plays.* Each player turn's cards played or laid, so the first third of a fight is read against its last
    (`flatness`: the change in the cards played between the thirds, less the same with each fight's turns
    reshuffled; flat when within two reshuffled spreads).
  - *The first turn.* Each opening hand, what the first enemy turn aimed and took. Which cards answer that turn: the
    *answer probe* opens the fight on the same board with the card alone in the deck against the deck empty, on the
    same shuffles; a card that takes at least 1 health off the first enemy turn on average answers it. It reads a
    module's cards the way it reads the chassis's: by what they do when played.
- `src/fight-pay.ts`. What a fight pays, by the rewards as data (`closeCase`'s rules): gold by tier (counted only where
  the run has a shop to spend it), relic choices, card choices and takes, named things set as it closes, and rares
  expected at its tier's odds. *Seen* pay is what a player meets on the reward screen or spends; rarer odds alone are
  not seen.
- `bin/fight-asks.ts`, `pnpm sim:asks --game <id> [player flags] [--runs N] [--boards FILE] [--careless FLAGS]`: prints
  all three readings for a game.

**Checks (harness/checks), each with its plant, row and line.**

| Check | Class, stages | Fails or lists | Plant |
|---|---|---|---|
| `fights.boss-acts` | gate; A4, F1, F3 | a boss or elite fight whose foe turns ask nothing above `fights.quiet-line` of the time, under the game's strongest player; the careless player's share and each fight's row change printed, flat fights listed | `fights.idle-boss`: every boss enemy mends and waits |
| `fights.first-turn` | advisory; A4, A6, F1, F3 | lists fights where at least `fights.first-turn-hands` of opening hands hold no answer and lose at least `fights.first-turn-health` of the hero's health in the first enemy turn; per fight and per act | `fights.first-turn-bare`: a junk starter, a cold open that opens with a blow of half the hero's health |
| `fights.harder-pays` | gate; A4, F1 | an elite that does not out-pay every plain fight of its act in seen pay | `fights.elite-pays-plain` |
| `screen.harder-way` | gate; T7, G2, G4, J1, F1, F6 | on a page offering ways on: a harder way with no mark (the game's own word for an elite, or elite/hard/harder, in its words or attributes) or with its extra pay undrawn; a shell page offering one way and nothing else; a game whose pages never offer its harder way | `screen.harder-way-unmarked` |

The fight checks share one harvest a process (`harness/checks/fights/run.ts`): the strongest player is the ladder's
reference rung where the game has a fitted run policy and its search rung where it has none; the careless player is
random play. Boards: every fight of `fights.read-runs` runs on Hard (confirm seeds), and every fight a person's
recorded run met, for a game the shell draws. A plant reaches the sim's workers as content overrides of the table
entries it changed.

**Rows** (`harness/ledger/rows.json`): `B5.24-boss-acts`, `B5.24-first-turn`, `B5.24-harder-pays`,
`B5.24-harder-shown`, each the owner's words, every game, held by its check.

**Lines** (`harness/targets.ts` LIMITS, each note saying how it moves): `fights.quiet-line` (measured: 45% of a fight's
foe turns quiet under random play), `fights.first-turn-health` and `fights.first-turn-hands` (measured: a tenth of the hero's health, a quarter of a fight's opening hands, on 12 hands or more), and
the bill: `fights.read-runs` (24 runs), `fights.read-shuffles` (3), `fights.probe-shuffles` (3).

**Stage texts.** `A4.md` (the acts) and `G2.md` (the screens, where the run page is built) each say that a boss or
elite asks something, that a first turn's hit can be answered from the opening hand, and that a harder fight out-pays
a plain one and is marked on its way with its pay drawn. Both stay at a page; the briefs suite passes.

## Proved on both games as they stand

Read on Hard, confirm seeds, 24 runs of each game's strongest player, every board played again 3 times by each player.
The second game was read at its slice's head (yard/delve/T7, 3842eef27: its content is the trunk's; its client and
frame facts are the slice's), in a scratch copy of this branch with that client, and with the owner's five recorded
runs as boards (YARD_HUMAN_RUNS): 277 boards from the sim, 67 from his runs. The sim's strongest player for the second
game is the search on the prior run policy (it has no fitted one), which takes no card there, so its decks at each
fight are the starter as forged and it reaches no Act 3 fight; Act 3 is read on the owner's decks. The first game: 509
boards from the reference player's runs.

**A boss that does nothing** (`fights.boss-acts`; quiet share of foe turns, random play / strongest player; row change
against its reshuffled spread):

| Game | Fight | Random | Strongest | Row change |
|---|---|---|---|---|
| second | The Ice Cave (elite, act 1) | 0% | 0% | 0.32 (0.04) |
| second | The Great Tor (boss, act 1) | 27% | 31% | 0.27 (0.04) |
| second | The Sea Serpent (elite, act 2) | 31% | 34% | 0.27 (0.05) |
| second | Maren on the Salt Stair (boss, act 2) | 0% | 0% | 0.36 (0.07) |
| second | Two Cage-Tenders (elite, act 3) | 29% | 28% | 0.36 (0.06) |
| second | **Aldous Stowe (boss, act 3)** | **63%** | **67%** | 0.16 (0.09), **flat** |
| first | Sorkin's Vault, The Ledger Cage, The Roofs (act 1 bosses) | 3%, 4%, 0% | 11%, 16%, 10% | The Roofs flat (6 fights) |
| first | Sluice Gate Nine (act 2 boss) | 0% | 4% | 0.13 (0.02) |
| first | Under Crown Hill, both forms (act 3 boss) | 4%, 6% | 47%, 42% | 0.14 |
| first | act 1 elites | 0 to 22% | 7 to 28% | two flat (6 and 15 fights) |
| first | act 2 elites | 0 to 1% | 23 to 32% | |
| first | act 3 elites | 1 to 9% | 49 to 58% | |
| fixture | Scaffold Pair, Scaffold Last | 0% | 0% | |
| plant | every boss mends and waits (second game) | 100% | 100% | |

The second game fails on Stowe alone; the first game passes. Under the strongest player the first game's act 3 elites
read 49 to 58% quiet: that player meets their hits with Block laid and foes made to hesitate, which is an answer, not
an idle boss. That is why the line holds the careless player's share.

**The first turn** (`fights.first-turn`; the second game; hands that hold no answer, what the first enemy turn costs
them against a hand with one, and the share listed: no answer and a tenth of the hero's health lost or more):

| Fight | Hands | Hit on turn 1 | No answer | Cost: none / one | Listed share |
|---|---|---|---|---|---|
| Wolves at the Fold | 87 | 66% | 0% | - / 1% | 0% |
| The Bread Store | 45 | 100% | 24% | 29% / 11% | 24% |
| The Woken Bear | 87 | 91% | 23% | 24% / 2% | 22% |
| **The Ice Cave** (elite) | 87 | 100% | 30% | 29% / 9% | **30%** |
| **The Great Tor** (boss) | 87 | 97% | 30% | 37% / 11% | **30%** |
| Watch on the Shelf | 72 | 94% | 28% | 24% / 4% | 24% |
| **Maren on the Salt Stair** (boss) | 69 | 100% | 100% | 39% / - | **100%** |
| **The Heat-Hungry** | 27 | 85% | 100% | 33% / - | **85%** |
| The Kept Rooms | 27 | 100% | 22% | 46% / 25% | 22% |
| Two Cage-Tenders (elite) | 42 | 100% | 19% | 42% / 27% | 19% |
| Aldous Stowe (boss) | 12 | 0% | 100% | 0% / - | 0% |

By act: act 1, 522 hands, hit on turn 1 82%, no answer 20%, listed 17%; act 2, 381 hands, 60%, 58%, 23%; act 3, 129
hands, 84%, 44%, 31%. The first game: act 1, 576 hands, hit on turn 1 78%, no answer 22%, listed 2%; act 2, 507, 89%, 37%, 4%; act 3, 444,
78%, 26%, 4%. A hand with no answer costs its fights 0 to 12% of the hero's health; none is listed (two fights of 3 and
9 hands read 33% and are not read for a share). The plant (a junk starter, a cold open that opens with a blow of half
the hero's health) lists the cold open on both games, and the fixture's three cold opens.

**A harder fight pays** (`fights.harder-pays`): the second game's three elites pay one card choice each, as every plain
fight does (the Two Cage-Tenders' piece of the morning is matched by three plain Hall fights that give one too); their
30 gold buys nothing, the game having no shop; their card offer is rarer (0.45 rares expected against 0.15), which is
odds, not pay seen. All three fail. The first game's nine elites each out-pay all 13 to 21 plain fights of their act.
The fixture's elite passes on spendable gold. The plant (every elite paid as a plain fight) fails on both games.

**The harder way on its page** (`screen.harder-way`, on each game's recorded frame facts): the second game's 5 run
pages offer three plain fights each and never the elite: it fails (`screen.harder-unseen`). Its cell, were it shown,
draws a glyph whose label and tooltip title are the fight's name and whose words ("A hard fight.") sit in the tooltip's
line, which the facts do not hold: it would fail as unmarked and unpaid. The first game: 35 pages offer ways, its elite
on 20, each marked by its relic's label ("Elite: a relic. A hard case, ringed in red pencil.") and paid by its "30":
it passes.

## What the measures cannot see

- **A quiet turn's cause.** The measure reads what a foe turn did, not why. Under the strongest player a quiet turn is
  often the player's answer, so the line is held on random play; random play also lays walls and Block by chance, so a
  boss whose every hit a single wall stops can read quiet there too.
- **A module's board.** A module's event that names no card counts as the board moving (a block frozen), one that names
  a card as standing defence taking a hit (a wall struck). A module that names a card when it does something else to the
  player would read as quiet.
- **Row change in short fights.** Thirds of a three-turn fight are single turns, and a wall laid in the first turn and
  standing reads as a change of row, so most fights read as changing. It lists flat fights and fails none.
- **An answer of two cards.** The probe plays one card alone, so a hand whose answer is two cards together reads as
  holding none (the second game's Swing Through doubling the card after it). And a card that answers by killing a foe
  counts as an answer, as it should.
- **Pay in a module's code**, such as ore a fight digs, and what an optional step pays.
- **A mark drawn only as a picture.** The harder way's mark is read in words: its label, its tooltip's title, its
  attributes, and the words drawn in its column. The second game's elite glyph is invisible to it, which agrees with
  the owner ("I don't know what the hard fight is").
- **The second game's late fights through the sim.** Its strongest sim player takes no card (no fitted run policy), so
  without people's recorded runs its Act 3 is not read; the check lists a fight no board reaches as not read.


## For the checker

- **Shared files this unit wrote** (merge both builders' lines): `yard/harness/targets.ts` (a LIMITS block "BRIEF 5.24":
  six rows `fights.*`), `yard/harness/ledger/rows.json` (four rows `B5.24-*` appended last), `yard/package.json`
  (`sim:asks`), `yard/packages/sim/src/index.ts` and `jobs.ts` (two exports; job kinds `asks`, `answers`),
  `yard/harness/checks/screen/test/registry.test.ts` (its list gains `screen.harder-way`), and `docs/yard/BRIEF.md`:
  sections 5.23 and 5.24 taken whole from main (314837423), which the rows quote; the change only adds lines.
- **The second game's gates go red where the owner asked them to.** `screen.harder-way` is held at T7, the stage the
  second game's slice is in: its run page never offers the elite. `fights.harder-pays` (A4, F1) fails its three elites,
  `fights.boss-acts` (A4, F1, F3) fails Stowe. The first game passes all three gates.
- **Its Act 3 needs the owner's runs.** The second game's sim player takes no card and never reaches Act 3, so the fight
  checks read Act 3 only on people's recorded runs: name the folder in `YARD_HUMAN_RUNS` (the owner's five are
  untracked, in the session's worktree under `yard/playtests/runlogs/`). Without it Stowe is listed as not read.
- **The bill.** On a loaded machine (load 15 to 20) at 2 workers, the first game's boss-acts read took 77 minutes (509
  boards; 432 elite and boss fights played to their end by the search) and its first-turn read 38 minutes; the second
  game's whole set takes about 15 seconds. `fights.read-runs` halves both for the first game; its note says so.
- **The first game reads and plays as before.** This unit changes nothing under `packages/core`, `content-noir`,
  `client`, `shell` or any game (`git diff origin/yard-trunk` is empty there); the sim gains two modules, two job kinds
  and a command and changes no existing path. Shown by `pnpm game --game four-dollars --workers 2` green (its behaviour
  digest and trace tests among it) at this branch's head after merging the trunk: 37 of 38 steps green in 254 s at load
  about 20. The one red step, the art check tests, reads the first game's review pictures, which this sparse worktree
  holds as Git LFS pointers ("cannot identify image file"); this unit touches neither `tools/art` nor `art-runs`.
- **Suites at the head** (in that run): tsc clean for `packages/sim`, `harness`, `loops` and `tsconfig.test.json`
  (`packages/core` untouched, clean); the fast tests 4,071 pass (the sim's among them); the harness tests 271 pass
  (`harness/test/fights.test.ts`: 8); the screen check tests 183 pass (`harder-way.test.ts`: 4); the briefs suite 74
  pass; `yard ledger check` ok. No text digest or trace gate was run apart: this unit does not touch `packages/core`.

## Open

- **A careless player that plays like a person.** The careless player is random play: in the second game every search
  player plays the same turn (a turn is one end payload, so the fallible dial picks among one plan), so the sim's
  `careless` skill is no different from the strongest there. A careless player for such a game is a search with a weaker
  leaf, which the players' unit would build.
- **The second game's drafting.** Its strongest sim player takes no card (no fitted run policy until A2 and A5 fit one),
  so its decks at each fight are the starter as forged. The lookahead drafter (`--bot p4`) takes cards and reached Stowe
  once in 100 runs.
- **The first-turn check becomes a gate** when the probe reads a hand whole (the turn's best play against the same with
  its answers taken out) and a third game's fights fall on the same side of the lines.
- **Row change** is printed and flat fights listed; it fails nothing (see what it cannot see).
- **Scaling** is HJ-A's: this unit wrote no bold check.
