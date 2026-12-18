# A3 r1 p1: author-7-p-crowd (P-crowd), the Crowd built

Seat `author-7-p-crowd`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-crowd of the contract
(`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`), uncommitted for the
stage's end. Notes: `run/notes/A3-r1p1-author-7-p-crowd.md`.

## What was done

- **The cards** (`yard/games/beast/mechanics/cage/pool/crowd.ts`): the 14 cards of synthesis 5.7 at the skeleton's shapes,
  with the synthesis's numbers and the fixer's floors (F2). Seven are new: Plus One, Group Photo, Bring a Friend, Domino
  Effect, Conga Line, Packed House, Help Me Out. Seven are the probe's, rewritten: Bump in the Night, Lean In Hard,
  Head Count, Squeeze In, Mixed Company, Peer Pressure, Everybody Back In. Every face is 13 to 29 words.
- **The words** (`yard/games/beast/mechanics/cage/ops/crowd.ts`): all 9 of the family's words, each with its act, its
  clause, its worth and what it grows with.
  - Special Guest N (F1): in the cage, the thing counts N more heads. This counts at its door, in its cell's prize money,
    in a dare's heads and in every heads reader, through the `heads` point. It stays through a burst.
  - The heads readers: `blockByHeads`, `hypeByHeads` and `barsByHeads`, each "for each head in the cage".
  - Help Me Out (a power; copies add, F4), Peer Pressure's spread, Bring a Friend, Domino Effect and Conga Line.
  - The family's state, its value at a search's leaf, Special Guest's `CountDef` with its sentence and claims, what is
    down on the screen (`shown`), and the mark's name (`marks`, TT-0.4).
  - Exports for the chip: `guestsOf` and `guestTip`.
- **The trophies**: the rule, words and worth of Velvet Rope, Name Tags, Collector's Shelf and Clown Car. Their
  numbers are in `CROWD_TROPHIES`, and the words come from those numbers. Name Tags names the cards that carry the chain.
- **Tests** (`yard/games/beast/test/pool/crowd.test.ts`, 49 pass): the contract's four checks and its F1 test. Then:
  - each word played on a fake room, and each card's words at both faces;
  - Special Guest at the door, the cell, the dare's mark and the prize money, in a fake room and in a real fixture fight;
  - Collector's Shelf, Velvet Rope, Clown Car's push and price, and Name Tags on Everybody Back In's chain (the next
    card's Fright is not part of the chain);
  - Help Me Out and its copies, Domino Effect at the board's end, and Conga Line with and without the chain;
  - worth, the leaf's value, and the count read the way the sim reads it.
- **Checks run in the lane:** `engine.text-from-data`, `mechanic.contract`, `engine.player-text-words`,
  `content.card-words` and `content.count-twice` pass. In `content.counts-explained`, Special Guest stands in 70 fights,
  is raised by cards, and shows what it does in 49 with Plus One in the deck. Its main move is "pays the run money at the
  turn's end", as its sentence claims. The checks `titles.py`, `belongs.py` and `entries.py` pass on both files.
- **Fire, in scratch** (`sim:coverage 0 4000 0 --workers 1`): every card is played in whole runs. Of the four trophies,
  only Clown Car never fires. It is a boss trophy, offered after a boss once A4 writes the acts.
- **Asks to graphics** (12): `A3-card-plus-one`, `A3-card-group-photo`, `A3-card-bring-friend`, `A3-card-domino`,
  `A3-card-conga-line`, `A3-card-packed-house`, `A3-card-help-me-out`, `A3-guest-count` (the chip and its number),
  `A3-trophy-velvet-rope`, `A3-trophy-name-tags`, `A3-trophy-collector-shelf`, `A3-trophy-clown-car`.
- **Art handoff**: rewritten to `run/art-handoff.md`. Against the committed handoff (`777bd3c2c`), this part adds
  `card.beast_plus_one`, `card.beast_group_photo`, `card.beast_bring_friend`, `card.beast_domino`,
  `card.beast_conga_line`, `card.beast_packed_house` and `card.beast_help_me_out`. Nothing is dropped or renamed. The
  four relics are P-trophies'.

## Defects found, each with its test

1. **Special Guest's count was read only on the things it stood on.** The sim sets a count on each foe, and compares it,
   only on the foes its read names (`withCount`, `riseOf`). So no probe could raise it, and
   `content.counts-explained` reported "no card of the pool makes it". It is now read on every thing, 0 where it has
   none. Test: "the sim sets it on every thing and sees Plus One raise it, as the measures read a count". On Camera
   (`ops/show.ts`) has the same fault and fails the same way; that file is P-show's.
2. **Squeeze In opened "Put up # bars." as Put Up Bars, Steel Bars, Double Up and Lean In Hard do, and it is used up.**
   Help Me Out had the same opening. At my request the contract seat put each card's reader or power first and its floor
   after, and both cards are written that way. The test that holds it is `yard/games/beast/test/words.test.ts`, "read
   by the gate's own reader, no pair of the probe's kinds opens alike": it lists no Squeeze In pair now.
3. **An import cycle** crashed every test file whose first import was `rules.ts`: `words.ts` called `burstFright` as it
   loaded. Found here and put in the notes. P-rules and the contract seat fixed it, with their own load-order test.

## Needs in other parts' paths

- **Integrator** (`bible/plan.ts` `scalesSaid`): "its Fright" should also accept Domino Effect's words, as
  `/\bdouble its Fright\b|\bits Fright lands on\b/i`. Until then, `mechanic.scales-said` reports Domino Effect as
  `scales-stray`.
- **Integrator** (`bible/plan.ts` `unfired`): Clown Car, a boss trophy that is not offered until A4 writes the acts.
- **P-rules** (`value.ts`): export `A_FIGHT` and `LATER`. `ops/crowd.ts` keeps a copy of the numbers it reads, in
  `FIGHT`.
- **P-rules** (`words.ts`): Special Guest's chip in the view, from `guestsOf` and `guestTip`. Optional: say Peer
  Pressure's floor and its reader as one clause, as `MORE` does for its pairs.

## Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `guest`'s n is the Special Guest it adds; Plus One writes 1. The contract's F1 test now passes n 1, and its claim (two guests count three heads) is kept | n 0 adds one, as the contract's test passed it | types.ts: "it counts n more heads"; a card with more is data | set Plus One's `guest` to 0 and make the word add one |
| Bring a Friend frightens every loose thing of its target's class, the target among it | every *other* thing of its class (draft-2 296) | types.ts's word ("n on it and on each loose thing of its class"); the stronger reading (tune down from strong) | skip the target in `scareClass` |
| Domino Effect copies the target's Fright to the next loose thing in board order; the target keeps its own; nothing to the right says so | move the Fright | F2: a reader leaves its count standing; the true-text judge's words ("the loose thing to its right") | spend it in `passOn` |
| Peer Pressure rounds up | round down | the probe's Peer Pressure rounded its half up (`sim.py`) | `Math.floor` in `scareLooseByPush` |
| Clown Car takes a quarter off each thing's push, rounded down, and Velvet Rope halves a guest's push, rounded down; each applies to a loose guest at the leaf too | round in the cage's favour | a boss trophy's upside, tuned down from strong; the leaf prices bars for what is loose by `pushOf` | change `pushIn` |
| Name Tags marks the things Fright lands on while the chain is open, with Everybody Back In down; the chain closes at each card's edge and each turn's | a point for the echo itself | no point names the echo; between run-in passes only the echo lands | an `echo` point in `ops/family.ts` |
| The trophies' numbers are in `CROWD_TROPHIES`, not in the cage's tuning, so a variant cannot reach them by path | `CageTuning` keys | types.ts is the contract's and tuning.ts is P-rules'; the contract seat holds `CageTuning` changes for the integrator | move them into `CageTuning` |
| Conga Line is never refused: with no thing at half its nerve it runs no one in, says so, and its Loud 4 still lands | refuse it as Last One In is refused | a used-up big card still makes the big noise; `spentForNothing` already refuses a card that does nothing | refuse `runAll` with no fit in `canPlay` |
| Special Guest's count claims `pays` at the turn's end | also claim `count` (the heads readers) | play shows `pays` most (49 fights) | add the move to `claims` |
| `T5-second-route` is left open | answer or decline it here | it is answered by reading the joined pool on the trusted player, which is the integrator's reading | the integrator answers it |

## Open, worst first

1. The measures of the joined pool are the integrator's: `discover:routes`, the dud census, growth and pool-seen. They
   read the Crowd's spike (Packed House and Head Count, with Everybody Back In, Bump, Plus One, Last One In, Help Me Out
   and Squeeze In) and LN256, whether a Crowd deck clears acts. Lean In Hard is read first for paying twice (LN141).
2. Domino Effect fails `mechanic.scales-said` until the plan's "its Fright" pattern takes its words (integrator).
3. Clown Car never fires until A4 writes the acts (`plan.unfired`, integrator).
4. The 12 asks to graphics.

## Left

- Special Guest's chip in the view (P-rules) and its glyph (graphics, `A3-guest-count`).
- `T5-second-route`: the integrator's.

## Late notes

There are 131 rows (LN6 to LN416, S1-Q1, S1-Q2). I read them at the start, at each append to the notes and before this
report. No new row came while this seat worked. Of the rows placed at A3, LN176, LN183, LN247 and LN256 are taken in
this part. LN30 and LN364 are other seats' (the contract seat and the integrator). The result lists every row.
