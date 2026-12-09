# X4c, checked

The independent check of X4c (the second game's T4 asks closed in the mechanic contract), 2026-12-09, on branch
`yard-x4c`. I built none of X4c. The builder's record is `yard/notes/harness-X4c.md`; the contract is
`docs/yard/harness/X4-contract.md`. My notes are `yard/notes/x4c-check.notes.md`; my tools are
`yard/notes/x4c-check-tools/` (README there).

## For the maintainer

**All five asks are answered.** Each line below can be quoted as the ask's answer.

| Ask | Answered | The line to quote |
|---|---|---|
| `T4-tier-word` | yes | X4c: a card's tier reads in one place (core `tierMark`, said by `cardLabel`); delve's course states `tierWord: tierName`, so the slate starter reads "Pick (slate) #1" with no "+", and a card the forge raised reads "Mattock (bluesilver)" in the hand, the deck, the piles, a row's name, the draw and the narration. |
| `T4-mend-enemy` | yes | X4c: the intent operation `{ op: "mend", amount, target: self \| named }` heals an enemy, never past its max HP, with a `mend` part that forecasts what lands, the narration "Aldous Stowe 1 mends 12, to 707." and an `hp` event; delve's Stowe mends 12 at each move unless the kit holds dew, and kit.test's dew example is a test. |
| `T4-won-fight` | yes | X4c: `Mechanic.cleared { most, say(es, s, heard) }` lets a module bring in what it told before a cleared room ends, at most `most` (1 to 3) times a fight, hearing the winning Work so far; delve's arm waits only on delve's own switch and say (harness-X4c.md item 3, its four steps and the job chunk the check added). |
| `T4-fold-scaffold` | yes | X4c: the client template's engine and the shell's bench engine fold with `statusTableOf(game)`. |
| `T4-fold-client` | yes | X4c: the client's timeline folds with `TimelineOptions.statuses`, which its store fills with `statusTableOf(game)`. |

**Yes, the second game's `won-fight` fork can now be measured.** I wired its second arm in a scratch copy of delve from
the builder's four steps (`x4c-check-tools/x4cwon-arm.patch`; `yard/games/delve` is unchanged) and played the fork's
population, every place's 20 fights x 4 decks x dev seeds 0 to 9, by the reference player (t2), on both arms, on delve
as the trunk now has it (after its T5):

| Arm | Fights | Won / lost / stalled at the turn cap | Arrivals | Digs on the winning turn | HP lost to arrivals an ore |
|---|---|---|---|---|---|
| `as-decided` (a won fight cancels what was told) | 800 | 678 / 121 / 1 | 325 | 0.092 (of 447 dig turns) | 0.35 |
| `told-comes` (it comes in as the room would clear) | 800 | 662 / 133 / 5 | 376 | 0.013 (of 450) | 0.39 |

The first arm's 9.2% is the figure delve's T5 settled the fork on. Turn by turn: of the 41 winning turns on which the
first arm's player dug with an arrival told, owed or woken, the second arm's player, put to the same state, digs nothing
on 20 (and clears the room that turn on 18); on the others it digs and fights what comes. Every room ends: the say holds
it open once at most (the engine counts each hold against `most`, 1 here, and the gate holds the bound). The stalls are
the player's, at the turn cap of 30; they are the fork's second clause ("a fight with a spike standing can still end"),
for T5 to read. On X4c's own delve, before its T5, the same measure read 0.096 against 0.021 (641 / 157 / 2 against
628 / 167 / 5 won, lost, stalled), and the second arm's player refused 25 of 51 such digs.

The builder's step 4 alone fails delve's own `forks.test` ("runs each arm of each fork once"): the arm also needs its
chunk in `forks.json`'s `job` and `job.arms` raised by one. I added that to the step in `harness-X4c.md`. At the trunk's
delve the fork is `settled` on its one arm; reopening it is delve's call (open item 3).

**What I fixed** (each with a test that fails without it):

1. **The room's two lines contradicted each other under the arm.** With an arrival told, the screen said "Clear the
   room and 1 Starving Wolf comes in." and also "The last of them are in: beat the 2 standing to win the fight.". The
   second is not shown while a say would bring someone (`observe.ts`; `c382caf71`).
2. **Rule numbers on the second game's screens.** X4c gated only the room's lines on `Words.ruleNumbers`. Playing delve
   I still read "(rule 155)" (Stowe's move doing nothing at full health), "(rule 120)" on the board's leads, and the
   chassis's refusals cite theirs ("Junk cannot be played (rule 9)", which a Hard run's Rubble would show). Every such
   citation now goes through one helper, core `ruleCited`; the first game's words name its rules, so its text is
   unchanged (`35c130cd5`).
3. **Thirteen of X4c's members were held by no test** (Part 2): eight readers of the card's label, the second say after
   the first brought someone, the manual's cost column, two lines of the gate. Each now fails a test (`f4197b9b3`).
4. **A typed row could not name a card as the list now names it** (found merging the trunk's delve T5 lane, which added
   a reader of typed rows to the protocol, `names.ts typedEndTurn`, matching only the old "+" names): "Work: Pick (slate)
   #1 on 1, Drive Home (bluesilver) #8 on 2", typed from the list, was refused, and delve's screen example row with it.
   It now reads core's label too, and the old "+" forms still read (`ab8dc869c`; held by delve's `probes-r4.test.ts`,
   whose row is now typed in the list's words).

**Open, worst first:**

1. **The gate never makes a say bring anyone in on delve.** Its probe called the noise's say 103 times on the scratch
   arm and none had anything told or owed (its walks never pass a noise mark), so a risk module's say that writes the
   defining module's state only when it brings someone passes `mechanic.contract`. The engine's own L62 guard still
   throws the first time it happens in play, so a T5 run would stop on it, not pass it silently. The next step is a
   probe walk that reaches the risk module's bill (ending turns on the grown payload with the most defining-module
   events); felling the room at each probed leaf too was not enough (tried: still none).
2. **Delve's forge offer names the card bare** ("Forge Mattock #3 to salt-iron" for a bluesilver Mattock, at the
   trunk's delve as at X4c's). It is delve's own string (`mechanics/course/forge.ts`); the smallest change is to name the
   card with core's `cardOnScreen(game, def, tier, uid)`: "Forge Mattock (bluesilver) #3 to salt-iron". Delve's next
   stage.
3. **Fork `won-fight`'s measure undercounts the free dig.** Delve's T5 (now on the trunk) settled the fork on its one
   arm (9.2% of 1,019 dig turns on the winning turn) and its players found that a dig the turn before the win is free
   too, as the win cancels what was told; its note says the core path reopens the fork with that count as its measure.
   The second arm is now wireable (above); the measure is delve's to widen when it does.
4. **The text game's mend words say the amount, not what lands.** Stowe 6 short of full: the part (and the client)
   says 6, the text game's intent "mends 12", and then "mends 6, to 750.". As an attack's text gives its hit before
   Block, this is defensible; the smallest change if not is to cap `ops/mend.ts`'s text by the missing HP when the text
   has a fight.
5. **Pre-existing, one line each.** A reward's card offer starts at tier 0, "Pick (bare)" (the builder's open 3). The wiki manual's "game in brief" is
   the first game's (energy, spend, case steps, rule numbers) on any game (delve's wiki stage). `OPS_ALLOWED_IN` is read
   only by the first game's lints, so taking `mend` out of the intent list changes nothing for another game. The engine
   bounds a hold by the module's `most` as it reads at run time, not by `CLEARED_MOST`; the gate catches a bound out of
   range and the probe one that changes. At the trunk's one tuning, the trace and text digest item "run expert regular
   1063010" plays into Act 3's stall for hours, so neither whole gate ends at that trunk (the one-tuning check's open
   item); Part 3 says how the first game was proved here without it.
6. **Not run:** `pnpm game:soak`.

**A mistake of mine.** Stopping my own `pnpm game:frames`, I ran `pkill -f "node loops/frames.ts --workers 2"`, which also
stopped another worktree's identical frames run (pid 25670, started 06:29, most likely the one under the scratchpad's
`office4a/clean`). Its finished rounds are kept in that worktree's `loops/.cache/*.rounds`, so running `pnpm game:frames`
there again resumes it.

## Part 1: the second game, played

### Typed through the text game

`x4c-check-tools/typed.ts`: the searching player (t2) picks each action, and the pick is typed by the name the screen
lists for it (a row the list does not name is typed as `endTurn:<card>@<block>,...`, as the screen says) and parsed back
by the text game's own parser. Every screen, `show --all`'s deck and piles, and every narration line are kept; each card
a line names by its uid is held to core's label.

| Played | Steps typed | Card names held to the label | "+" marks | Rule citations, at the head |
|---|---|---|---|---|
| Ten fights (1, 3, 5, 7, 8, 10, 13, 14, 19, 20), the starter at tiers slate to roots-metal in turn, the kit holding warmth: 6 won, 4 lost | 135 | 5,490, all equal | 0 | only delve's "(rule course.width)" |
| Two whole runs (seeds 1, 2, Regular): each lost in Act 1 (days 5 and 6), three forge acts | 79 | 2,079; equal but for the forge's offers | 0 | only delve's |
| Stowe's fight with warmth and colour | 8 | 420, all equal | 0 | only delve's |
| At the last merged head `ab8dc869` (delve after its T5): two whole runs (lost in Act 3 day 2 and Act 2 day 6, eight forge acts) and fights 1, 8 and 20 | 152 | 5,058; equal but for the forge's offers | 0 | none |

Before the check's fix the runs also showed "(rule 120)" and Stowe's fight "(rule 155)". Delve's T5, merged last, says
the hand's one refusal once ("Hand (each card is laid on the course, and fires when you Work):") and words Stowe's moves
"... and mends 12, unless the kit holds dew: Stowe's tenders stop mending him", so the "(rule course.width)" and the
", ;" of an empty branch that I read on X4c's delve are gone from the trunk's.

- **The starter at slate:** "Pick (slate) #1: Hit 5. On the seam's face, dig 2 in place of the rest."; rows "Work: Pick
  (slate) #1 on 1".
- **A card the forge raised:** the action "Raise Mattock #3 to bluesilver (4 bluesilver ore)", then "> Mattock
  (bluesilver) is upgraded.", and from then "Mattock (bluesilver) #3: Hit 18. On the seam's face, dig 6 in place of the
  rest." in the hand (33 screens), the deck and the discard pile (56 lines), "You draw Mattock (bluesilver), Pick
  (slate).", "Work: Mattock (bluesilver) #3 on 2". On an Act 2 board (`forge-offer.ts`) the offer for that Mattock reads "Raise Mattock #3
  to salt-iron (6 salt-iron ore)", and taking it narrates "Mattock (salt-iron) is upgraded." (open item 2).

### The mend, forecast and narrated

Stowe's moves each end with the mend; with colour his intent shows, and with warmth his opener's blow does nothing:

- Turn 1 at full health: "Aldous Stowe 1: HP 750/750 ... “Blow: ... otherwise, mends 12” does nothing now: it would
  change nothing" (the part: mend 0).
- Turn 2 at 724: "intends Call the Household: ... and if the kit holds dew: Stowe's tenders stop mending him, ;
  otherwise, mends 12", then "> Aldous Stowe 1 mends 12, to 662." after the Work.
- Over the ten fights, 11 mends narrated (there the kit held no colour, so Stowe's intent was hidden).
- `mend-forecast.ts`: at 6 short, the part is 6, the text "mends 12", the narration "mends 6, to 750."; at 50 short,
  12 everywhere (open item 4).
- A tender mending another enemy (`target: named`) is the fixture's Tender: forecast, capped and narrated in
  `contract.test.ts` X4c 2; the gate refuses a mend naming an enemy the game lacks (planted on Stowe, caught).

### A room cleared on a turn the noise had told an arrival

`arm-screen.ts` on the scratch arm, the Fell's first fight, a wolf told, both wolves at 1 health:

| Arm | Before the Work | The screen after a Work that fells one |
|---|---|---|
| `as-decided` | "Clear the room and the fight is won." | as before, one standing |
| `told-comes` | "Clear the room and 1 Starving Wolf comes in." and, before the fix, "The last of them are in: beat the 2 standing to win the fight." | the same, without the false line |

The searching player's measures are in "For the maintainer" (`won-fight.ts`).

### The client template, on a game with statuses of its own

`fold/template-fold.test.ts`: the template's engine with delve's pack in place of the scaffold's (by `vi.mock`), three
whole runs by t2, 130 steps, 14 fight starts and 25 arrivals. After every step the template's fold of the events shown,
from the view before, equals the engine's own view after; folded with no status table, 16 steps differ. All 80 enemy
states with Rise draw a Rise chip on their plate.

### The wiki for the second game

Delve's manifest names no wiki yet, so `delve-wiki.ts` builds the wiki's model, every page and the manual from delve's
Game with empty wiki data: 71 files; each of the 20 cards lists 5 tiers named by the word ("Pick (bare)", "Pick
(slate)", ..., "Pick (roots-metal)") with the course's words at each; no Cost row, no cost filter or sort, no "+", no
cost column in the manual. The manual's brief paragraph is the first game's (open item 5).

## Part 2: plants

### X4c's members, against the tests

`x4c-check-tools/plants.py`: 49 plants, one part of a member, verb, fix or gate hold each, run against the tests that
should hold it (the contract's, the protocol's, the players', the wiki's, delve's, the gate's, the shell's and the
client's). The builder left no plant script; its notes list its plants in words, and these include each of them.

| | First run | After the check's tests |
|---|---|---|
| Caught | 34 of 48 | 48 of 49 (the check's own fix added one) |
| Green | 13 (below) | 1: `mend` taken out of `OPS_ALLOWED_IN.intent`, which nothing reads for another game (open item 5) |
| Stale | 1 (the room lines' rule plant, moved by the check's fix; replanted on `ruleCited`, caught) | |

The thirteen, and the test that now holds each:

| Plant | Now held by |
|---|---|
| The deck lookup (play, scry, Study, Fence actions), a buy's name, a typed play's error, the brief form's key, the scry's window line, each back to the old "+" | `packages/protocol/test/tier-labels.test.ts` |
| `show --all`'s deck lines and the turn record's hand line back to the old "+" | `packages/players/test/tier-labels.test.ts` |
| The client template's card title back to the bare name | `packages/shell/test/tier-face.test.ts` |
| The risk module's say run after the defining one's brought someone in | `contract.test.ts` "once the defining module's say has brought someone in, the risk module's does not speak" |
| The manual's cost column on a game with no pool | `module-words.test.ts` "the manual's card tables have no cost column ..." |
| The gate's not-a-function hold for `tierWord`, and for `cleared.say` | `mechanic-contract.test.ts` "fails a word for a tier, or a cleared-room say, given and not a function" |

The brief's named faults: a tier word empty at the top tier (gate, caught on delve and on the fixture); a mark that
counts from tier 0 again (caught: contract X4c 1, wiki); a mend that heals the player (caught: 7 tests, the contract's
and delve's dew example); a say that holds the room for ever (the engine's bound gone: caught; a bound of 99, 0 or one that
changes at run time: the gate catches each); a fold without the table (template, bench, store, timeline, layout: each
caught); a Study that never ends the day (both halves caught by the builder's two regression tests).

### The gate, on the second game

`x4c-check-tools/gate.ts`: `mechanic.contract` passes delve, and the scratch arm under each switch. Planted:

| Plant | Gate |
|---|---|
| Delve's tier word empty at roots-metal; a word for tiers 0 to 3 only | fails (`mechanic.tier-word`) |
| Stowe's mend naming an enemy delve lacks | fails (`mechanic.mend`) |
| The noise's say always bringing a wolf, bound 3 | passes, rightly: the engine ends the room after 3 |
| The same with bound 99, 0, or one that reads 3 at the check and 50 in play | fails (`mechanic.cleared`) |
| The say writing the course's state every time | fails (L62) |
| The say writing the course's state only when it brings someone in | **passes** (open item 1) |
| `cleared.say` not a function | fails (`mechanic.type`) |

`pnpm yard check --stage T4 --game delve` (its verdict written to a scratch runs folder): `mechanic.contract` pass,
examined 7.

## Part 3: the first game

Her Mark plays and reads exactly as on the trunk, at each of the three trunks this check met.

**Against the trunk's last tip `a5cd165b`** (the one tuning and delve's T5 lane; merged at `ab8dc869`):

- **The text digest.** At the one-tuning trunk one item of the full digest, "run expert regular 1063010", plays into Act
  3's stall for hours (the one-tuning check's open item; its trace record leaves that item out too): a whole digest
  there did not end in 1 h 53 min, and I stopped it. The other 100 items, played by the digest's own `textLine` in two
  lock-free shards (`x4c-check-tools/text-shard.ts`) at a clean worktree of the trunk and at the head: every line the
  same (51 + 49). Each line carries the item's behaviour line (actions offered and taken, HP, result).
- **The trace.** The record at that trunk holds 100 of the 101 items. Played at the head by `traceLine`, compared by label
  (`x4c-check-tools/trace-shard.ts`; the X4b check's shard tool compares by index, which the missing item shifts): 100 the
  same, 0 differ; 1063010 not played.
- **Saves from the build before X4c.** Eight saves made at the trunk (`x4c-check-tools/saves.ts` and the X4 check's
  `saves.ts`: a card reward, the Fence, Study, a board with an upgraded card, a fight with one in hand, a fight with a
  choice waiting, a boss fight) load through `migrateSave`, are observed, and play on 29 to 151 greedy steps at the
  head step for step as at the trunk.
- **`pnpm game --workers 2`**: ok in 236.6 s (fast tests 3,983 passed, delve's among them; harness tests 212; the wiki
  check, 360 pages; `yard ledger check` ok). The shell's tests: 38 files, 230 pass.
- **The client's tests** (`vitest --project client`), with the frames the builder recorded before the one tuning
  (`loops/frames.jsonl`, at `fb4ffc5a7`): 608 pass, 1 skipped, 8 fail, all eight reading the recorded fight states; at a
  clean worktree of the trunk with the same frames file the same eight fail (606 pass: the head has X4c's two client
  tests more). The frames are stale against the one-tuning content at both. A new record at the head (`pnpm
  game:frames --workers 2`) had run four rounds in 48 minutes without finding a state at Drunk 10 and I stopped it; its
  rounds are kept in `loops/.cache`, so the next `pnpm game:frames` there resumes. At the first trunk, with frames
  that matched its content, the client's tests were whole: 90 files, 605 pass, 1 skipped.

**Against the earlier tips.** At `b1635c50` (the one tuning, merged at `705c5615`): the same 100 text items the same at
the trunk and the head, the trace 100 the same by label, the eight kinds of save the same, `pnpm game` ok in 224.9 s. At
`01e7301f` (before it), at `891901f5`: the whole text digest the same (101 items, recorded at the trunk in 1186.9 s, read
at the head in 976.5 s on 2 workers), the trace 101 the same, the saves the same (4 to 163 steps), the client's tests 90
files, 605 pass, 1 skipped (the frames the builder recorded at `fb4ffc5a7`), `pnpm game` ok in 241.8 s.

## Part 4: what X4c changed in the second game

| File | Change | Judged |
|---|---|---|
| `mechanics/course/index.ts` | `tierWord: tierName` | the ask's member, one line |
| `content/foes.ts` | Stowe `mends: 12`; each of his moves, his opener too, ends with `unless(dew, mend self 12)` | the stand-in the header named made real: the synthesis (section 12) and its simulation (`sim.ts` `stowe.mends: 12`, each foes' turn he acts, unresized, unless dew) state it; the simulation mends before the move and the pack after, which changes nothing (no part of his reads his health) and keeps `forks.json`'s content paths |
| `content/kit.ts` | the comment that dew waits | dropped, as it no longer waits |
| `test/kit.test.ts` | the dew `it.todo` is a test: [12, 0] | the waiting example made real |
| `test/course.test.ts`, `test/pack.test.ts` | promise 2's `unused` held as containing energy, Drunk and the spend limit, not exactly them | forced by the harness's new `window` part; promise 2 is about those three, so the looser hold loses nothing it promised |

Nothing else under `yard/games/delve` changed in X4c. Delve's tests at X4c's head: 13 files, 246 pass, no todo; its
gate passes (above).

Merging the trunk's delve T5 lane forced three more small changes, which I made (`ab8dc869c`): `mechanics/course/
index.ts`'s screen example names its cards by core's `cardOnScreen` with X4c's signature (the game and the card; T5
called the old one, which no longer compiles), and `test/probes-r3.test.ts` and `test/probes-r4.test.ts` expected the
old "+" labels ("Pick+ #1", "Drive Home++ #N") where the list now says the tier's word; r4's row is now typed in the
list's words, and its old "+" form is still read. After the merge delve's tests are 19 files, 332 pass, and its gate
passes.

## Part 5: the trunk

`origin/yard-trunk` moved three times while I checked, and I merged it each time:

| Trunk | What came | Merged at | Conflicts |
|---|---|---|---|
| `10c7c49d` | harness unit HE and its check; delve's run records | `4749c49e` | none; no file of the engine, protocol, sim, content or delve |
| `b1635c50` | the first game's one tuning and its check | `705c5615` | `packages/client/test/run/variants.test.ts`: the trunk's test kept, its card face given X4c's `tierMark` |
| `a5cd165b` | delve's T5 lane (its probes stage: forks settled, words for Block, Junk, a hand's shared refusal, typed rows, the forge's short command) | `ab8dc869` | six files, each resolved keeping both sides (the merge commit lists them); the integration defect is fix 4 above, and the delve changes it forced are in Part 4 |

After the last: `pnpm install --offline`, `pnpm typecheck` clean, delve's tests 19 files and 332 pass, its T4 gate
passes, the template fold check passes (207 steps, 35 fight starts, 76 arrivals; with no status table 48 steps differ),
the contract's, the protocol's, the players', the wiki's and core's tests 804 pass, and the first game as in Part 3.
Pushed to `yard-x4c`; the trunk is not touched, and nothing under `yard/runs` was edited (the merges bring the trunk's
own records).
