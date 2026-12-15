# T5 r3 p0 looker-first-timer: only-skating

Lens: a first-time player who has read nothing. I played the text game through `pnpm play:session` and read only what it
showed. Then I checked each thing I could not explain against the rule text (`yard/games/only-skating/mechanics/line/words.ts`,
`yard/games/only-skating/mechanics/line/foes.ts`, `yard/games/only-skating/mechanics/debt/`) and the owner's rows. I changed no code.

The lane is `yard-trunk-lanes/only-skating/gameplay` at `75273ad5e` (round 2's fixes in `11551fe77`). The runs and
probes are in `yard-trunk-lanes/only-skating/scratch/T5/r3/p0/looker-first-timer/`. `[N]` is a line of that run's
`log.jsonl`. A probe is a copy of the run with one more action. `pnpm play:session replay --dir <run> --to N` shows any
screen again.

## The runs

| Run | Seed (dev pool) | How I played | Result |
|---|---|---|---|
| run1 | 1000777, Hard | Careful: refused every gift; found the 720 (Kick Turn and 540 in one turn) in Act 2 | Won. Lord Alabaster fell on turn 6, at 20 health [285] |
| run2 | 1000888, Hard | Curious: took Air at the stash and Luck at a Rest, then Luck again in Act 2 | Act 1 boss won on turn 9 after both Bailiffs took their gifts [118]; stopped at Act 2 day 4 after a 720 let Luck go [135] |

## Mended since round 2, seen in play

- The run opens on the story: the zine, the Deep End, Wheels's "It never ends well", the Levy's order.
- Each end of the turn is priced: "If you land: ..." and "If you ride on: ..., and the line bails at ...".
- Hold, Slowed, Rattled, Strongbox and Dues each have a sentence on the screen.
- A gift's price names its Bailiff's size, says that each other debt makes every Bailiff bigger, and says that a 720
  lets a debt go. Taking a gift prints "You take Air from the dark gods. You owe them 1 debt now." After that the
  choice reads "Walk on (take no more)".
- A let-off names the debt it frees. Bailiffs are named by their debt ("Air's Bailiff"). A beaten Bailiff says "The debt
  is paid, and he takes Air with him." The boss screen says every debt comes in, one a turn.
- A bail is reported after the hit that causes it. A landing hits a foe for what fells it, and the rest carries on.
- "Walk on" at a Rest now closes only the offer; it does not start the boss fight.

## Where a first-timer is lost, worst first

### 1. With the Forewarned's intents hidden, both ends say "you take nothing" (worst 3)

- **What the screen says.** Run1, screen after [209] (The Forewarned, the line has ridden once):
  "Incoming: unknown, enemy intents are hidden", then on the next lines "If you land: you take nothing." and "If you
  ride on: you take nothing, and the line holds."
- **What happens.**
  - Riding (probe7 [210]): the two Long Masks hit for 14 each. She takes 28 and spends her last Hold.
  - Landing (probe8 [210]): she takes 20.
- **Cause.** `yard/games/only-skating/mechanics/line/observe.ts` `endsOf` prices each end with core `forecastTurn`. That forecast leaves a
  hidden intent out ("the enemies' hidden intents do nothing in it", `yard/packages/core/src/engine/forecast.ts`). The line's
  words then print 0 as "you take nothing". When intents are hidden, the ends should say unknown, as Incoming does.
- **Why it matters.** This is the one place where a ride carries real unknown risk (LN350, LN352). It is also where the
  screen gives a false number.

### 2. A riding line's spin unwinds, and no screen says so (worst 2; the 720 of LN263, LN172)

- **What happens.**
  - Run1 [52]–[55]: Kick Turn (a spin of a half turn) went into the line, and the line rode. The next turn it read
    "Kick Turn 8 (spin)" and "Lands for 20 (line 20)". The ×1.25 was gone.
  - Run1 [56]–[57]: a 540 played into that line read "spin 540", not 720. A first-timer adds 180 and 540 and expects
    a 720, the hook's trick. It lands as a 540.
- **The rule.** `line.ride` in `yard/games/only-skating/mechanics/line/words.ts` says "Each time it comes through their turn, its spin unwinds a
  half turn." The text game shows no rules. The only hint is the price of the Air gift ("A riding line's spin does not
  unwind"), and Air is not on offer in most runs.
- **Also unsaid before the line shows it.** What each spin multiplies (×1.25, ×1.5, ×1.75, and ×4 for a 720), and the
  four trick kinds that Patchwork Deck and Mixtape count. These are round 2's finding 6. Hold and the notes are mended;
  these are not.

### 3. The forecast prices health only, and leaves out the costs that matter more (worst 2)

Each item below is a cost the end's line does not name:

- **Debts from the Owing.** Probe4 [127]: against two Owing Skaters the screen said "If you ride on: you take 6, and a
  Hold keeps the line". The ride added two debts ("You owe the gods one more debt: 2 in all"). Run1 [127]: "If you land:
  you take 2" added one debt.
- **The line lost to Polish or a heave.**
  - Probe2 [63]: "a Hold keeps the line", and then the Attendants' Polish took both tricks off.
  - Run1 screen after [188]: the same against two Gallery Attendants (2 tricks each, on a line of 3).
  - Run1 screen after [264]: "If you ride on: you take 7, and a Hold keeps the line". The Floor Heaves then took the 540
    and the Frontside 180 (probe9 [265]).
- **A bail's Bailiff.** Probe10 [45]: "If you ride on: you take 15, and the line bails". The bail brought Air's Bailiff
  in that turn. He turned Air off and left her Winded.
- **Winded.** Run2, screen after [20]: "If you land: you take 1". While she owes, that 1 costs a card next turn.

`endsOf` (`yard/games/only-skating/mechanics/line/observe.ts`) listens for a hit, a bail, a Hold and Marble Bearings. It does not listen for a
lost trick, a debt, a Bailiff or Winded.

### 4. Intents that contradict the ends priced under them (worst 2)

- **The Huntsman's net.** Probe5, screen after [145]. The intent reads "Cast the Net: ... and 12 damage (counts its
  Ridden +6 by then)". Incoming says 6, and each end says "you take 6": the net bails the line before his hit, so Ridden
  never counts. The bail by a hit is handled ("counts its Ridden +0 by then"); the bail by the net is not.
- **"It will not live to act."** Run2, screen after [66]. She is Whistled and cannot ride. The Provost's Man's intent
  reads "does nothing now: it will not live to act", and Incoming says 7. Landing on the Trooper leaves him at 4, and he
  hits for 11 (probe11 [67]). The intent and Incoming read one landing as if it were the only end.

### 5. A polished or heaved line keeps the spin of tricks it lost (worst 2; LN172)

- Probe9 [265]: the Floor Heaves took the 540 and the Frontside 180. The line then read "Melon 6 (grab). Lands for 10
  (line 6 ×1.75, spin 540)". No spin trick was left in it.
- As built (`yard/games/only-skating/mechanics/line/foes.ts`, header and `loseLast`), spin goes only when the line is left empty.
- A first-timer cannot say where that 540 comes from. A player who knows can play the spin tricks last, so a polish
  takes the spin tricks and leaves their multiplier behind.

### 6. Smaller words (worst 1)

- **Landing math.**
  - Air's quarter more is missing from the reckoning. Run2, screen after [24]: "Lands for 18 (line 15)". Screen after
    [66]: "Lands for 43 (line 28 ×1.25, spin 180)", which is 35 before Air.
  - On a Rattled foe, the hit is one over the foe's health. Run1 [238]: "Bailiff 1 is hit for 21" on 20 health. Run2
    [28]: "hit for 21: 9 into Block, and it takes 12" on 11 health.
- **Names and numbers.**
  - A card's target is numbered ("play Carve #13 -> Gallery Attendant 1", "Sergeant 3", "The Pay Wagon 1"). The foe
    list and the landing are not ("Land on Gallery Attendant for 84"). Typing the number into a landing is refused (run1
    rejects after [216]).
  - "Incoming" is still the ride's number, with no label. "Counts its Ridden +0 by then" still sits beside "Ridden +2"
    on the same row (run1 screen after [8]; run2 after [24]).
- **Wording.**
  - "Walk on (nothing owed)" while the header says "debts: 2" (run2 [82]).
  - Dues read "sized by what you owe", but Luck's Bailiff kept Dues +3 after Air's debt was paid (run2 screen after
    [92]).
  - A bail is called "You fell while you owe" (probe10 [45]).
  - "Mends Wright 5" reads as a foe named Wright 5 (run1 [4]).
  - "Gains 12 Block and 4 damage" (run1 [72]).
  - The Whistle's "(a bail in front of it costs 8 more)" and "Sign Here's too" (Oathless) each needed a second read.
  - "Fix ... keeps the other choice" needed a second read.
  - The shop allows one removal a visit, and says so only after the first one.
- **Log lines.**
  - Coin taken prints twice: "-7 coin, 42 in all." then "Loot: 7 coin taken." (run2 [66]).
  - A seized trick counts as "Exhausted" and stays listed in the riding line (run1, screen after [42]).
- **The map and its fights.**
  - The Act 3 stop 6a, a bare "Fight", dealt "The Bailiffs", which 5a names on the same map (run1, after [233]). Core
    `dealOnEntry` falls back to a named case when the act has no other.
  - That fight's Bailiffs come with no debt owed, and nothing says why.

### 7. Rewards a first-timer cannot use (worst 1; round 2's finding 9, still open)

- The Oathless's part was Cracked Deck or Hook Bearings (run1, screen after [231]). Both pay nothing in a deck with no gift and no
  debt. The Huntsman's pair held Hook Bearings too (run1 [155]).
- A boss's "Part, drawn at random" (Wire Pads, Bailiff's Receipt, Hook Bearings) is not on the map's Ahead line.
- Row 9 of each act is two to four Rests that look alike.

## The owner's rows, read in play

- **LN262, LN324, LN321.** Run 2 took two gifts in Act 1. At the boss two Bailiffs of 30 health came in. She was
  Winded every turn while one stood, the gifts were off, and both gifts were lost. The run 1 player refused every gift
  and won. For a first-timer, taking was worse and refusing was a real choice.
- **LN263, LN264.** Two let-offs, each with the line word for word: a debt with no gift (run1 [130]) and Luck's debt
  (run2 [135]). Both came in plain fights, on turn 1 or 2.
- **LN317.** At a Rest, Luck was taken and Speed stayed on offer (run2 [126]).
- **LN325.**
  - A stash's parts are two to pick from.
  - A gift has no hard fight in front of it, since it carries its own cost.
  - A hard fight's part can be two dead picks (item 7).
- **LN347, LN296.** Run 1 won Act 1 with no 720. From Act 2 on, a 0-cost Frontside 180 or a Kick Turn with a 540 is a
  720 most turns. The Ditch fell on turn 1 [217], The Teeming on turn 1 (run2 [123]), the Long Trench on turn 1 (run2
  [135]).
- **LN350, LN352.** These parties changed how I ended a turn:
  - the Forewarned (moves hidden);
  - the Attendants (Polish);
  - the Huntsman (the net at 25);
  - the Provost's Man (Whistle);
  - the Greedyguts and the Cook (the grab);
  - the Owing (land on each one);
  - the Pay Wagon and the Unbending (land before their Block);
  - Lord Alabaster (sand and the heave).
  I rode mostly on turns with no hits or with a Hold. Item 1 is the one ride whose cost the screen got wrong.
- **LN353.** While she owed, Winded was not a nudge. One point of damage cost a card (run2 [21]). A standing Bailiff
  meant Winded every turn of the Act 1 boss.
- **LN319, LN323.** The gift is not always worth taking. I took it 3 times of about 9 offers.

## The forks, by my play

| Fork | Arm my play favours | Why |
|---|---|---|
| `letoff-when` (open) | `standing` | Under the built `owes`, 720s let debts go in plain fights twice (run1 [130], run2 [135]). From Act 2 on, a debt cost almost nothing to clear. Under `standing`, the fear would hold until the Bailiff came. |
| `unwind` (closed, `half`) | `half` only if the screen says it | Item 2: the unwind cost a first-timer his first 720 without a word. `turn` is easier to explain, but `half` gives Air its job. |
| `step-720` (closed, `four`) | `four` | The ×4 felt like the hook's trick. It came easily once a 540 and a half turn were in the deck (LN347 above). |
| `breath` (closed, `winded`) | `winded` | It is felt and shown. While owing it hit nearly every turn. |
| `gift-size` (closed, `small`) | `small` | Luck's extra card was cancelled by Winded on most turns. I saw no case for larger gifts. |
| `ride-pays`, `quick-line`, `draw-grows`, `scout-twice`, `offer` | no reading | My play did not reach a difference between their arms. |

## Not this stage's, noted

- **The ending scene.** "The run is won." ends run 1 with no scene. It waits on ask `T2-ending-by-fact`.
- **Story placement (A1, LN283).**
  - The gods' "Take the wrapped one" and Velvet's "The stash is under the rail" still play after the first stash
    (run1 [20], run2 [16]). The intro's warning now comes first.
  - "Nibs: Sorry." / "I'll make you one out of a door." still refers to a broken board that no line shows (run1 [115]).
  - "Scuff: You sold him that." still refers to nothing shown (run1 [136]).
  - "Stay out of sight of the Greedyguts' kitchen." has no speaker (run1 [136]).
- **The pool, for A3 (LN332, LN340).**
  - The first stash showed Shrine Nose and Slate Grip Tape on all four seeds seen (round 2's two and my two).
  - The card pool holds two rares, 540 and Everybody Falls. Everybody Falls was offered 7 times in run 1.
- **Open asks to this lane.** `T7-story-ids` is the integrator's or the fixer's, not this seat's.

## Late notes

53 rows at my last read, unchanged since the start (LN257 to LN373). Each row's status is in the result.

## Done

- One whole Hard run (won) and Act 1 plus the start of Act 2 of a second run on new dev seeds, with 11 probes. All
  turns are logged.
- Each defect is checked in the rule text or the code, and reproduced in a probe.
- Seven findings, worst first.

## Open

- Every finding above, for the fixer. Item 1 has one cause in `yard/games/only-skating/mechanics/line/observe.ts`. Items 3 and 4 are this
  lane's screen and forecast words. Item 5 is a rule of `yard/games/only-skating/mechanics/line/foes.ts`.
- I did not run the gate. I wrote no test, since a looker changes no code. I played no Regular run. Run 2 stops in
  Act 2.
