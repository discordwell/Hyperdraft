# X4b, checked

The independent check of X4b (the X4 check's findings 1 to 13 closed in the mechanic contract), 2026-12-08 and 09, on branch
`yard-x4b`. I built none of X4b. The builder's record is `yard/notes/harness-X4b.notes.md`; the contract is
`docs/yard/harness/X4-contract.md`. My notes are `yard/notes/x4b-check.notes.md`; my tools are
`yard/notes/x4b-check-tools/` (README there).

## For the maintainer

**Yes: the second game's forks about digging and the forge can be measured on this.** I brought the X4 check's rough
cut of delve's `course` and `noise` onto the contract as it stands, from the documents alone, with no reach around it
left. On that cut the searching player now digs when the dig is worth it and refuses it when it is not, and how much of
the seam it takes moves with what the ore is worth: none, 0.44, 0.83 and all of the seam at ore worth 0, half, the
priced 5.4 HP and twice. That share, the share of fights dug in part, whole or not at all (`seam-pay`), the digs on a
winning turn (`won-fight`) and the arrivals woken are all readable from a run's events. The forge raises a card a tier
between fights for its price, keeps the day, shows in the text game, and replays from a recorded run.

The gate let four faults in X4b's members through (a value broken only at a won leaf, an act between fights that
opens once something is earned, the risk module's act behind the defining one's, an opening that rewrites a card).
Each is fixed, with a test that fails without its fix (Part 2). Her Mark plays and reads exactly as on the trunk
(Part 3).

What is still open, worst first:

1. **The players choose nothing between fights.** The run policy takes the first act a module lists, at once. A module
   with rival uses for ore (an edge card or a tier, now or saved for the next act's metal) must order its menu itself,
   and no player can hold ore back. Fork `dig-price` (F10) can be measured as written (four ore prices, the forge as the
   module orders it); a fork about what the forge should make cannot, until an offer has a worth of its own or the run's
   lookahead plays hub acts. The builder lists this too.
2. **The greedy and the searching player are the same player on a game like delve.** With no card played alone, a turn
   is one payload, and both pick it by the same leaf. Over the 20 fights they took the same row every turn, 129 turns (`cut/check/same.ts`). A fork that
   compares them measures nothing; the difference has to come from C3 or P4.
3. **A slate starter reads as upgraded in the text game.** The first game's mark "+" counts every tier above 0, so with
   `starterTier: 1` every starter card is "Pick+", a bluesilver one is "Pick++" in a row's name and "Pick+" in the hand.
   Smallest change: one helper for the mark that counts tiers above `Tuning.starterTier` (0 for the first game, so its
   words do not move), read by core `cardOnScreen` and the protocol's four "+" sites.
4. **The wiki's card page shows two tiers and an energy cost.** It prints tier 0 and tier 1 ("upgraded"), and a cost
   column that is delve's width. Smallest change: the card page lists the module's words for each tier to `topTier`, and
   drops the cost when `unusedParts` names energy.
5. **Nits on the fight screen.** The cleared-room lines still cite the first game's rule numbers ("Clear the room and
   the fight is passed (rule 181)", "just in, does not act this turn (rule 54)"), and every fight prints "Window:
   empty". Neither is energy, Drunk, a spend or a step.

## How I checked

- **The cut, on the contract as it stands.** `notes/x4b-check-tools/cut/` (run as a scratch game `x4bcut`, never
  `yard/games/delve`): the X4 check's cut with every `REACH` replaced by an X4b member, using only `X4-contract.md` and
  `harness-X4.md`'s twelve steps. Card kinds, a case's seam and the noise's kind, and an enemy's night are `mech` data
  on content, held by each module's `check`; a night thing shies through `hesitate`; an arrival's weight is
  `addEnemy`'s `hp`; the starter is slate by `starterTier: 1` (`topTier: 4`, roots-metal); the course words its cards
  (`cardText`, with each tier's numbers and width); rime is the Rime Crow's own operation, one move with a hit and one
  (Hoarfrost) with none (`enemyOp`); the forge is `hub` (`raise:<uid>`, the act's plain seam's ore, up to the place's
  metal); `value` prices ore at 5.4 HP (3 more a hit for a tier, drawn about 12 times in the act, at the leaf's 0.6 an
  enemy HP, over 4 ore) and a told arrival at its kind's mean hit for two turns, 0 once the fight is won; `tell` words
  every event; fights have no step (`beats: []`); no energy pool and a spend limit of 0. `mechanic.contract` passes it.
- **Plants.** 19 faults in the cut against the gate (`cut/check/gate.ts`); 38 engine faults, one part of a member each
  (`plants.py`), against the builder's tests, and the misses against a wider set; the builder's own 19
  (`notes/x4b-tools/plants.py`).
- **The first game.** The full text digest at a clean worktree of the trunk's tip against the head; the trace gate at
  the head; real schema-12 saves played on at the trunk and at the head; `pnpm game` at 2 workers.

## Part 1: the cut, played

**Twenty fights each** (five fights, four seeds; `cut/check/fights.test.ts`):

| Player | Ore taken of the seams | Turns a dig fitted, dug | Fights dug none / part / whole | Arrivals | HP lost | Won |
|---|---|---|---|---|---|---|
| t2, with `value` | 80 of 96 | 29 of 60 | 0 / 8 / 12 | 11 | 104 | 20 |
| greedy, with `value` | the same, turn for turn | | | | | |
| t2, no `value` (X4's leaf) | 0 of 96 | 0 of 61 | 20 / 0 / 0 | 0 | 32 | 20 |

**Turn by turn** (`cut/check/decisions.test.ts`), the searching player:

| Turn | It | Control |
|---|---|---|
| A Pick and five Braces, a plain seam, full health | digs 2 | |
| One ore left, the noise one short of a mark (a dig tells an arrival worth -10 against ore worth 5.4) | strikes instead | the same with no mark near: digs the 1 |
| The Risen Stone at 12, a Mattock that kills it or digs 4 | kills | |
| Two blocks free: a Mattock on the face or Braces against Grind 6, at 5 HP | braces, no dig | at 60 HP: digs 4 |

**The seam's share follows the ore's worth** (fork `dig-price`'s measure; t2, 20 fights): ore at 0, 0.5, 1 and 2 times
5.4 HP takes 0, 0.44, 0.83 and 1.0 of the seam; fights dug in part 0, 17, 8, 0; arrivals 0, 0, 11, 21; HP lost 32, 40,
104, 221; one fight lost at twice.

**The forge** (`cut/check/run.test.ts`, three whole runs by t2 and the run policy): 7 acts taken, each a card one tier
up and 4 ore paid, the day kept. The board says "Between fights (does not end the day):" and "forge Pick #1 to
bluesilver: 4 ore"; the action is named "forge Pick #1 to bluesilver (4 ore)" and is typed by its number or its key.
Each run's log, with its forge acts, replays to the same state.

**Words.** 513 faces over the runs' fights, boards, the Fence and Study, each with the course's words at its tier
("slate, width 1: Hit 5. On the seam's face, dig 2."); a slate card's peek shows bluesilver's numbers; every card has
words at tiers 0 to 4. Every course event prints in the course's words; none prints as "course: built.".

**The screen** (`cut/check/text.test.ts`, ten fights typed as keys from what the screen shows, the widths read from
the cards' words): no line names energy, Drunk, a spend or a step; the observation's `unused` is energy, Drunk and the
spend limit; no card is refused for energy. What is left is in open items 3 and 5.

## Part 2: plants

### The gate, on the cut

| Plant | Before this check | Now |
|---|---|---|
| `value` writes its state at every leaf; the risk module's writes the course's; it writes HP | fails | fails |
| `value` writes its state only at a won leaf | **passes** | fails |
| `value` is no number at a won leaf | **passes** | fails |
| The noise's act between fights writes the course's run state, listed always | fails (L62) | fails |
| The same, listed once something was heard | **passes** | fails (L62) |
| The forge listed forever once it can pay (its act does nothing) | **passes** | fails |
| The forge forgets its price (raises free, up to the metal) | passes | passes: a content fault, promise 23's test sees it |
| A card with no words at one tier; one left to an empty face | fails | fails |
| An opening that drops a card; one that moves a card to the discard pile | fails | fails |
| An opening that turns a Pick into a Mattock (rewrites the deck, keeps the uid) | **passes** | fails |
| A foe's rime naming the noise, which takes none; the same inside an `if` | fails | fails |
| The document's breaks: the noise freezes a block as it bills; progress counts built things | fails | fails |

A migration step that does not raise the schema fails `migrateSave` (the builder's test; planted, caught).

### Defects fixed

Each has a regression test that fails without its fix (`revert.py`, five of five).

| # | Defect | Fix | Test |
|---|---|---|---|
| 1 | The probe read `value` only at a step's state. A won fight's state is never one (the screen has moved on), so a value that wrote its state or was no number only at a won leaf passed. | Each probed end of the turn is played through the enemy turn on a copy, as the search's leaf is, and its value read there | `mechanic-contract.test.ts` "a value that writes its state only at a won leaf" |
| 2 | The probe took acts between fights only on a fresh run's first board, where a module has earned nothing; its random turns reached at most one later board, with 0 to 2 ore (`cut/check/probe-reach.ts`). A risk module's act that wrote the defining state once it was listed, and an act listed forever, passed. | Acts between fights on every board a walk reaches, and a fourth walk by the sim's greedy player, whose leaf reads `value`, so it earns what a module sells | "once the mason can be paid (L62)", "a mason that takes nothing and does nothing" |
| 3 | It then took only the first act listed: the defining module's spent what the risk module's waited on, so the risk module's was never taken | Each listed act, then the first listed until none is | "once the mason can be paid (L62)" |
| 4 | An opening was held to the pile's uids: an `init` that rewrote a card in the deck kept its uid and passed | The pile is compared by each uid's card and tier (`pileCards`) | `contract.test.ts` "an opening may not turn a card in the draw pile into another" |

The gate runs in 0.2 s on the cut; the gate's 22 tests on the fixture run in under 2 s.

### The engine, against the builder's tests

38 plants (`plants.py`), each one part of an X4b member. The builder's tests caught 29. Of the nine they missed, five
are now caught by tests I added to `contract.test.ts`:

| Missed | Now |
|---|---|
| A risk module's menu between fights unguarded | "L62: a risk module's menu between fights ... stops the listing" |
| The upgrade peek off the hand (deck, reward, Fence) ignores the module's words | "a face off the hand peeks at the module's next tier ..." |
| The fight's discard and exhausted piles ignore the module's words | the same test |
| A cleared room named in the first game's "case" | the stepless case's test reads the screen's line |
| A risk module's enemy operation unguarded | "L62: a risk module's enemy operation ... stops the step" |
| Hesitate emits no event | caught by the first game's Bluff tests (the wider set) |
| Nits, left: `underTheWin`'s target without the module value (no difference below a value of about 100 HP); the hub's acts listed before the walk-beat rule (shows only on a day with no other action); the wiki's text check reading the face where a module words the card | |

The builder's 19 plants (`notes/x4b-tools/plants.py`) at the head: 16 caught as they stand. The opening's plant no
longer finds its text (`pileCards` replaced it); planted again on the new line, it is caught. Two ("gate: value unread",
"gate: hub untaken") now pass alone because a new line of the gate covers the same fault; planted together with the
new line, each fails.

## Part 3: the first game

Her Mark plays and reads exactly as on the trunk.

- **The text digest is the same.** Recorded at a clean worktree of the trunk's tip `230e96c7` (101 items, 1123.9 s on
  2 workers; it equals the builder's base `f163c010` too), then read at the merged head `e62cf127`: "the same text",
  101 items in 980.6 s on 2 workers. Each item's line carries its behaviour line (the legal actions offered, the action
  taken, the health, the result), so the play is the same as well as the words. The trunk's commits after `230e96c7`
  (main's line joined, the site, the run reader, harness HC) touch no file the digest or the play reads: core's
  manifest, the protocol's run log, the shell, the client, the wiki's site and check plumbing, discover, players.
- **The trace gate.** Its 101 items played at the merged head by the sim's own `traceLine` and compared with the
  trunk's record (`packages/sim/test/trace/digest.txt`): 101 the same, 0 differ. `bin/trace.ts --workers 2` waited
  25 minutes on the machine's worker lock (8 of 8 slots held by sims three to six hours old), so I stopped it and
  played the same items in two processes with `notes/x4b-check-tools/trace-shard.ts`, which needs no pool: two shards
  at once are the gate's work on two workers. No state shape moved in X4b, so the record holds as it is; whichever of
  the one-tuning unit and the players' unit lands after this branch records it again.
- **A schema-12 save loads and plays.** The X4 check's real saves from the build before X4 (`8e0fca85`: a card
  reward, the Fence, a board after Study, a fight on turn 2 with an upgraded card) load through `migrateSave` at the
  trunk and at the head and play 71, 71, 55 and 66 greedy steps; the head's trails equal the trunk's and the old
  build's (`notes/x4b-check-tools/saves-play.ts`).
- **`pnpm game` at 2 workers**, at the final head `88295b75`: ok in 1139.7 s, 38 steps (the fast tests 3635 passed
  in 278.7 s, most of the wall time waiting for a slot of the worker lock; the harness tests 173; `yard ledger check`
  ok).

## Part 4: the trunk

`origin/yard-trunk` moved twice while I checked, and was merged twice, with no conflict: `0fceded5` (main's line
joined, the second site unit, the run reader) at `e62cf127`, and `4dc09ad0` (harness unit HC and its check) at
`88295b75`. After each: `pnpm install --offline`, `pnpm typecheck` green, the contract's and the wiki's X4b tests (61) and the gate's (22)
green. The first game's digest and trace above ran at `e62cf127`; the second merge touched no file they read. `pnpm
game` ran at the final head. Pushed to `yard-x4b`; the trunk is not touched.

## What is left

- Open items 1 to 5 above.
- The second game's T4 can now wire X4b's members where its document says they wait (synthesis 16.1); its `value` and
  forge should be sized and ordered as the cut's are, and checked by behaviour (a share between none and all).
- Not done here: the client's tests (the graphics loop's), and `pnpm game:soak`.
