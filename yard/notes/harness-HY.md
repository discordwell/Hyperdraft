# Harness unit HY: what changed (2026-12-14)

What the harness does now that it did not this morning:

- A long measure never runs hidden inside `pnpm yard advance` any more. If its job fails twice, or runs past its time
  six times, the game stops at that gate, names the job's log, and prints the one command to start it again.
- A job's time guess comes from the last time the same tool ran for that game, and says so. Each machine has a speed,
  measured by one command, and a cap on jobs at once; a job says where it would finish first and goes there, or stays
  here when that machine is full.
- Run records name files from the repository, not this computer's folders. A commit that names a folder, a host or an
  address is refused, and one command cleans the records already committed.
- One command writes a game's art handoff for another model: every picture key, what it is, its size, where the
  finished file goes, which are done, and what changed since the last handoff.
- The dud census reads a card made for a route in that route's deck, so a combo card is no longer called a dud for
  failing alone. The weigher's step is the sixth game's own file, left to its fix round.
- 28 asks from the four games are answered.

Still not held: a game must list its route decks before the census reads them (only-skating's Ask Them and Borrowed Air
stay duds until it does); 68 asks to the harness stay open, 10 filed today and 8 not the harness's to build; the 3D
stage's contract is still not checked at the slice's gate; the checker did not run a whole advance on the cleaned
records.

## Who built what

- Builder A (`yard-hy-a`, `harness-HY-a.md`): the held gate, the estimate, the machines, the record paths, T7's line.
- Builder B (`yard-hy-b`, `harness-HY-b.md`): the census's route decks, the tools' timing, the readers that make
  nothing inside advance, the run policy as a cause, the module's damage shares, the offer arms, 16 asks.
- Builder C (`yard-hy-c`, `harness-HY-c.md`): the art handoff, the slice's words, a pose off the ground, a closed road,
  someone away, 11 asks.
- The checker (`harness-HY-check.md`): the merge, the lines each left, four defects mended with tests, and the
  commands file `harness-HY.commands.sh` (the asks, the records' rewrite, the machines file).

## Each live game at its next stage

- **delve (A3)**: its gate holds instead of measuring in line, priced from its last run; its course may now state
  `carry` and its keepsakes' words as data.
- **beast (T5)**: its gate holds instead of measuring in line; nothing it plays changes.
- **last-train (T5, then T7, A1)**: its `players/census.ts` states its carriage decks (five scalers read unread until
  then); T7 writes the art handoff with the tool and reads its change list against the hand-made one; A1's gate fails
  until its plan's promises name LN214, LN215 and LN218.
- **only-skating (T5, then T7, A1)**: its `players/census.ts` states the seven-twenty and bargain decks, so Ask Them and
  Borrowed Air are read where they pay; its line module names its tricks on its landed event; its weigher stays its own
  fix; A1's gate fails until its promises name LN262 and LN263.
- **Every game**: its committed records are rewritten once (the commands file, step 2, with no advance in flight),
  and each later commit of its records refuses a machine's path.
