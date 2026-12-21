# A4 r3 p0, the fixer

The gameplay lane of beast, from the integrator's last checkpoint (ab2223f42). Late notes read at the start, at each
append to the notes and at the end: 216 rows, LN6 to LN747, S1-Q1, S1-Q2, and LN6001 and LN6002, which came at 19:49.
Both of those are placed A5 (the like-and-subscribe joke on the title page; the end-turn control drawn as a
next-video symbol), so neither is this seat's.

## What this seat did

### LN746: the new bosses and the SCP elites against a drawing deck's big turn

The row came after the round's seats were cast, and the integrator left it to the next A4 round. It asks three things
at rough numbers. The Hard tuning stage sizes them.

**(a) O-5 still stands after a first turn of about 190 Fright with 60 bars up.** At 72 nerve and 22 push she was the
Grey Man's size. Now she has 200 nerve and 30 push (`content/act2/things.ts`, `director`). A turn of 190 Fright with
60 bars up leaves her loose, and she makes her move before the next turn. Her count of 2 is unchanged (12.4).

**(b) An elite of Act 2 or 3 still stands after a turn of 150 to 250 Fright.** Each famous SCP of a Hard room has more
nerve than that turn's Fright, on both difficulties:

| Room's SCP | Was | Now |
|---|---|---|
| SCP-914 (Act 2) | 40 / 15 | 155 / 20 |
| SCP-049 (Act 2) | 46 / 17 | 160 / 24 |
| SCP-106 (Act 2) | 62 / 22 | 170 / 30 |
| SCP-079 (Act 3) | 50 / 19 | 255 / 30 |
| SCP-035 (Act 3) | 50 / 19 | 260 / 34 |
| SCP-682 (Act 3) | 58 / 22 | 270 / 38 |

Nerve / push. Act 2 is read at the low end of the paper's range, 150, and Act 3 at the high end, 250. The paper's
engine decks landed 157 to 432 Fright on their big turns in Act 3. The thresholds are named once:
`content/act2/things.ts` `BIG_TURN` and `content/act3/things.ts` `ELITE_TURN`. Pushes stay under the 49 to 63 bars the
engine decks stood, so a thing that runs in can still be shut. Act 1's elites are unchanged, and SCP-682 is still not
met in Act 1 (LN703).

**(c) The Doorman's two forms, SCP-3125's part and every spider say, in the rules and on the screen, what A Hundred
Days does to them.** A cell that A Hundred Days shuts is a cell like any other, as the engine already played it:

- The Doorman's first form unlocks that cell and comes back changed.
- His second form stays in, and that ends his fight.
- SCP-3125's part stays in, and its field goes with it.
- A spider stays in, and the bars stay up for the next spider.

Each says this in a trait of its own (`content/act3/things.ts` `HUNDRED_DAYS_ON`). The cage's rule `cage.win` says it
of every cell: "A cell holds what is shut in it, whether the door or A Hundred Days shut it. Only a thing that says so
on it gets out of a cell, and it says what happens then." (`mechanics/cage/words.ts`, synced into `bible/rules.json`.)
The rule names no thing, because the manual quotes every rule and names nothing met after Act 1. A first wording that
named the Doorman and SCP-3125 failed the wiki check's manual test, and was changed.

**A fault found doing (c): no page of the game drew a trait.** The content gives traits to things, and the core puts
them on the observation, but beast's fight page never read them. So the Grey Man's antimemetic field (LN701), the
portal's words (LN699), the cost on the door of SCP-3125's room (LN698) and the new A Hundred Days words were on no
screen. The integrator's "it shows as a trait on the thing" was true of the content, not of the page. Now a thing's
hover on the fight's page says its traits after its moves (`client/table.tsx` `traitsLine`, `client/fight.tsx`).

### The frames' walks

At the new sizes, the frames' player lost O-5's room on all 8 of `LATER_SEEDS`. On the Act 3 walk it lost SCP-682's
Hard room, `a3_reptile`. A probe with O-5's count at 1 still lost 7 of 8 seeds. So the count stays at 2, and the walks
win the boss and Hard rooms of Acts 2 and 3 by script (`client/facts.tsx` `sizedPast`, `won`). This is how the walk
already wins the front gate (`gateWon`). The frames show pages; A6 tunes those fights, as `rested` already says.

### ADDENDUM-34 (the owner on loudness and upgrades)

It is already in the ledger as LN731 to LN740. This stage's part is LN731, LN736 and LN739. The check holds at the
head: `client/test/loud.test.tsx` passes, 2 of 2. Loud and Quiet each do one job said in one sentence. On a card
held, the page marks every thing its noise sends into the cage, and the play sends in just those, for every card at
either face. No card's upgrade changed (LN739). The upgrade census and the replacements are A5's (LN740).

## The judge rows, one by one

- **LN319** (a thing a player always accepts is given, not offered). Holds. The door after the Doorman is a real
  choice with a cost: the field and five turns of spiders, or walk away. This round added no choice.
- **LN325** (mostly upside stands behind a hard fight or is one of a few to pick). Holds. A kept spider's line in the
  ending stands behind the hardest fight. The Hard rooms' pay now stands behind bigger SCPs.
- **LN538** (a shop offers more cards than a fight's reward). Holds. A fight offers 3. Nan's hatch offers 5, plus a
  second shelf of 2 that only she sells, beside 3 trophies (`content/index.ts` `fence`).
- **LN540** (a fight's gold varies, more for an elite and more for a boss). Holds. A plain fight pays its cells' prize
  money, by the heads shut. A Hard room pays 5 to 7 on top and a boss 19 to 21, each rolled once a fight.
- **LN541** (Spire's economy, in proportion). Holds. The prices and pay are Spire's at a fifth.
- **LN696** (the Doorman in two forms). Holds. He unlocks the first cell, whichever way it was shut, and his trait now
  says so.
- **LN697** (SCP-3125 optional after the Doorman; walking away is an ending). Holds. Not changed.
- **LN698** (the field, and the pool holds real answers). Holds. The answers are the draw cards and A Hundred Days.
  The part's trait now says that A Hundred Days ends the field, and the trait is on the screen.
- **LN699** (the script, the portal's tooltip in his words). Holds now. The portal's trait was on no screen before
  this round's hover fix.
- **LN700** (Jean). Holds, as Ruth by LN727.
- **LN701** (the Grey Man and his field). Holds. His field's trait is on his hover now.
- **LN702** (O-5 for the Director). Holds. "Director" appears only in code comments.
- **LN703** (the elites scale by act; SCP-682 not in Act 1). Holds, and more clearly: Act 1's SCPs have 26 to 34
  nerve, Act 2's 155 to 170, Act 3's 255 to 270.
- **LN704**, **LN717** (a breakout breaks bars with its hits). Hold. Not changed.
- **LN705** (SCP-3125 contained does not attack). Holds. Its tests pass.
- **LN711**, **LN723** (the script's close; a spider at T3 to T7). Hold. Their tests pass.
- **LN727** (Ruth at the keyboard). Holds.
- **LN729** (one Hard room before the middle, two after). Holds. `test/map.test.ts` passes.
- **LN731** (Loud and Quiet). Holds. See above.

## Verification

- The game suite (`vitest --project 'game*' games/beast/test games/beast/audio`): 50 files, 1336 tests pass.
- The client suite: 38 files, 507 tests pass. That is the 506 the integrator ran, plus the hover's regression test.
- The typecheck of beast is clean.
- Each regression test fails without its fix:
  - the O-5 test and the Act 2 elites test fail on the old numbers;
  - the traits and rule test fails on the old content and words;
  - the Act 3 elites test fails on the old numbers;
  - the hover test fails with the traits left out of the line.
- The four tests of A Hundred Days's play pass on the base too. They hold the new words true.
- Gate and band checks run alone (`pnpm yard check --check <id> --game beast`) on this change:
  - gates that pass: `engine.player-text-words` and `story.no-text-says-no-effect` (run again after the last rule
    change), `content.owner-numbers`, `fights.boss-acts` and `fights.harder-pays`;
  - bands that pass: `fights.safe-wait` and `content.boss-threatens`. The boss harvest on Hard: the reference player
    won 17 of 57 fights with O-5 and 7 of 15 at the front gate, and no deck felled O-5 on its first turn;
  - `fights.every-fight-ends` was not read at this seat's head. The integrator's run at 19a44f3e1 failed it on one
    position: the Grey Man, the first-time player's run, seed 1000059, turn 2. It is a lost race with less than a
    turn to spare, which the check's third rule reads as a soft lock (ask `A4-trap-race`, beside `A3-trap-race`). The
    lab's last finished reading, written before this seat's changes, lists the same class on three seeds, 1000059,
    1000087 and 1000101, all the Grey Man in Act 1. This seat changed nothing for it. The Grey Man and Act 1 are as
    they were (LN716, LN432), and no change here touches an Act 1 fight. A first run, on this seat's uncommitted
    change, was stopped by this seat's own time limit of 2.5 hours. A rerun at 1ace8ba4f started at 20:10 and was
    still running when this seat finished. Its log is `check-every-fight-ends-2.txt` in the seat's scratch folder
    (`pnpm yard stage scratch A4 --game beast --round r3 --part p0 --seat fixer`), and its verdict goes to the game's
    scratch verdicts as `check.fights.every-fight-ends.json`.
- The wiki check (`node packages/wiki/bin/check.ts --game beast`) fails one line, the spider's Derealizing, as at the
  integrator's head (ask `A4-wiki-besides`).
- Whole runs, `pnpm sim:runs --game beast --bot <bot> [--hard] --workers 2`, 100 dev seeds each. Every run ended, and
  none was capped.

| Player | Setting | Won | Ended in Act 1 / 2 / 3 | Reached a boss | Integrator's (ended in 1 / 2 / 3) |
|---|---|---|---|---|---|
| random | Regular | 0 of 100 | 100 / 0 / 0 | 0 | 100 / 0 / 0 |
| random | Hard | 0 of 100 | 100 / 0 / 0 | 0 | 100 / 0 / 0 |
| greedy | Regular | 0 of 100 | 29 / 71 / 0 | 91 | 29 / 65 / 6 |
| greedy | Hard | 0 of 100 | 66 / 34 / 0 | 76 | 66 / 34 / 0 |

O-5 now ends every greedy run that reaches her: 54 of 54 on Regular and 13 of 13 on Hard. At the integrator's head she
ended 54 of 60. Greedy fights in Act 2's Hard rooms take 13 to 23 turns, and SCP-106's room ends 3 of 8 greedy runs on
Hard. No greedy run reaches Act 3, so these runs read nothing of Act 3's new sizes.

No card, trophy, foe or place was added, renamed or dropped, so the art handoff was not written again.

## Open, worst first

1. **The gate's `fights.every-fight-ends`.** The integrator's run failed it on one position, a lost race of the Grey
   Man that the check reads as a soft lock (seed 1000059). This seat changed nothing for it, and the rerun at
   1ace8ba4f was still running when this seat finished (see Verification). Asks `A4-trap-race` and `A3-trap-race`,
   both to the harness. By the owner's rule of today (BRIEF 5.89), the gate advises and does not hold the build.
2. **O-5 and the new Hard rooms are past what a deck without a drawing engine wins.** Greedy loses every fight with
   O-5. The frames' player lost her room on all 8 seeds. Her count of 2 grows each hit over a fight that is now about
   three times as long. That is the first lever. The fights end and can be won: in `content.boss-threatens`'s boss
   harvest on Hard, the reference player won 17 of its 57 fights with O-5, in 3 to 11 turns, and no deck felled her on
   the first turn, as the paper asked. How hard they should be
   is read on Hard against the measuring player and a drawing player, which this seat does not have. A6 holds it.
3. **The wiki.** Four asks to words are open: `A4-wiki-besides` (the spider's Derealizing; `pnpm game`'s wiki check
   is red), `A4-wiki-tests` (6 tests in `packages/wiki/test/map-game.test.ts`), `A4-wiki-breakout` and
   `A4-act1-wiki`. This seat changed `cage.win` and kept its first two sentences, which the wiki's terms quote. The
   wiki check (`node packages/wiki/bin/check.ts --game beast`) fails only on the spider's Derealizing, as at the
   integrator's head, and `map-game.test.ts` fails the same 6 tests. The wiki shows no thing's traits, so the new trait
   words are on no wiki page.
4. **"The Doorman" is SCP-303's title** (`research.names`, ask `A4-doorman`, to the harness).
5. **The new cast has no figures of its own.** Asks `A4-act1-cast`, `A4-act3-cast` and `A4-gate-porter` to graphics
   (LN706 to LN708, G1).
6. **The Doorman's forms are now smaller than Act 3's Hard rooms' SCPs.** His forms have 105 and 150 nerve. Each
   Hard room's SCP has 255 to 270. The gate's chain as a whole is bigger. Act 3's order of size is A6's.
7. **The spiders' sizes** (LN724) depend on whether drawing gets a price in bars (the paper's proposal 1), since
   both spend the same bars. A5 settles that question, and A6 sizes the spiders after it.
8. **How often a partial contain is the best play on Hard** is A6's reading (LN718).

## Crashes and dead ends

I know of nothing that crashes or leaves a player with no way on. All 400 whole runs ended, and none was capped. The
soft locks the gate check names are lost races that end in a loss. The longest new fights, greedy play in Act 2's
Hard rooms (13 to 23 turns), end. No run reached an Act 2 or Act 3 Hard room in the boss harvest, so its lab fought
each from the starter at ten times its health; every one of those 144 fights ended, the longest, SCP-682's, in 44
turns.

## Left

- The rerun of `fights.every-fight-ends` at 1ace8ba4f was still running when this seat finished. The coordinator
  reads it when it ends.
- The full gate (`pnpm yard check --stage A4 --game beast`, about 2.5 hours at the integrator's run) was not run
  whole. The checks this change could move were run alone (see Verification).
- `pnpm game --game beast` was not run whole. Its suites that read this change were run: the game's, the client's
  and the typecheck.

## Decisions

- **The lever for LN746 is nerve.** The alternatives were a big push, which risks burst loops and soft locks
  (LN154), or a hold price, which the seam's full heal pays back. Evidence: with nerve over the whole turn's Fright, no
  turn runs the thing in, so neither the door nor A Hundred Days can take it that turn. To overrule: change the
  nerve and push in `content/act2/things.ts` and `content/act3/things.ts`, and the tests follow `BIG_TURN` and
  `ELITE_TURN`.
- **Act 2 is read at 150 and Act 3 at 250.** The alternative was one threshold for both acts. Evidence: the paper's
  engine decks landed 157 to 432 Fright in Act 3, more than in Act 2. To overrule: change `BIG_TURN.elite` or
  `ELITE_TURN`.
- **O-5 keeps her count of 2.** The alternative was 1. Evidence: at 1, the frames' player still lost 7 of 8 seeds, so
  the count alone does not make her winnable. It is the authors' number (12.4), and A6 has the measured player.
- **A Hundred Days's cell is a cell like any other.** The alternative was a special cell that even the Doorman cannot
  open, or one that frees a thing at the fight's end. Evidence: the engine already plays it this way
  (`mechanics/cage/gate.ts` `gateCleared`), and the paper asks only that each thing says what happens. To overrule:
  change `gateCleared`, the four traits and `cage.win`.
- **The thresholds live in the content, not in `yard/harness/targets.ts`.** They size the content and only the game's
  own tests read them. No harness check reads them. The alternative is a target in the harness's file, which is the
  harness lane's to write. To overrule: an ask to the harness, and the tests read the target.
- **The frames' walks win the rooms LN746 sized by script.** The alternatives were a stronger frames deck or smaller
  bosses. Evidence: the walks frame pages, and `rested` already says A6 tunes these fights, not the frames' player.
- **The cage's rule says it of every cell and names no thing.** The alternative was a rule that names the Doorman,
  SCP-3125's part and the spider. Evidence: the manual quotes every rule in force and must name nothing met after Act
  1, and the wiki check failed that wording. Each thing names itself in its trait, on its hover. To overrule: a rule
  the manual leaves out, which the wiki's manual check would have to allow.
- **The Grey Man's size is unchanged** (LN716, LN432), as the integrator left it.

## Done and open

Done: O-5 and the six SCPs of Acts 2 and 3's Hard rooms stand past a drawing deck's big turn. The Doorman's two forms,
SCP-3125's part and the spider say what A Hundred Days does to them in their hovers, and the cage's rule says it of
every cell. Every
trait of the game is now on the fight's page: the field, the portal's words and the door's cost included. The
frames' walks reach every frame again. The LN731 check holds, and no upgrade changed.

Open: the gate's `fights.every-fight-ends` on the Grey Man's lost races (asks to the harness), its rerun at this head
unread when this seat finished. The new sizes are past what greedy play wins (A6). The wiki asks, the Doorman's name, the cast's
figures, and A6's sizing of the Doorman, the spiders and the partial contain.
