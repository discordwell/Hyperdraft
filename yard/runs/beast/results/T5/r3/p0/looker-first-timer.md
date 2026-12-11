# T5 r3 p0: looker-first-timer

Seat: the looker of T5 round 3, lens "a first-time player who has read nothing". Game: beast, the draft pack, Hard,
through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, clean at
`4b1fba001`). I read only the screens while I played. After play I read the code to find each finding's cause. I
changed no code and filed no ask.

## What was played

| Run | Seed (dev pool) | End | Log lines | Fights | Holds / shuts | Bursts | Dares won / lost |
|---|---|---|---|---|---|---|---|
| A | 1005183 (index 740) | won: the Counting Man caged on turn 3; 56/70 health, 72 gold unspent | 135 | 8 | 12 / 8 | 0 | 3 / 0 |
| B | 1005190 (index 741) | lost on fight 1 (Two Guards), turn 6, after one burst | 21 | 1 | 6 / 0 | 5 | 0 / 0 |
| C | 1005197 (index 742) | won: the Counting Man caged on turn 4; 44/70 health, 82 gold unspent | 158 | 10 | 12 / 11 | 0 | 1 / 1 (to the Stunt Mat) |

The session folders are `yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-first-timer/run-<seed>/`. Below, A[N], B[N]
and C[N] are the driver's line `[N]` in each run. My notes for each turn are in `run/notes/T5-r3p0-looker-first-timer.md`.
I met two hiders, both in The Coat Rack. I did not meet the Porter, and no door reached 100 days (the most was 15).

## Findings for the fixer, worst first

Each finding says what a first-time player meets, where it shows, how to see it again, and its cause in the code.

| # | Worst | Finding | Seen | Cause |
|---|---|---|---|---|
| N1 | 3 | **After one burst, the fight can no longer be won, and no screen says so.** On fight 1 I played both Surprises, as a new player would, and the forecast said "the push will be 21 against 16 bars: it bursts". After the burst the guards kept Fright 19 and 14, so every press after that said "two run in; the push will be 21 against 0 bars: it bursts". The starter can put up at most 16 bars in a turn (Put Up Bars 6+6, Lean on It 2+2), and each Put Up Bars is Loud and adds 2 to the push. Health went 63, 50, 42, 24, 11, 0, and the run was lost. Only the Riled note speaks of a burst: "it hits half again as hard this turn". That reads as a price for one turn. Nothing on screen says the things run straight back in, or that their Fright never falls. | B[10]-B[21]. Repro: seed 1005190, `play Hello, Everybody! #10; play Surprise! #4 -> Night Guard 1; play Put Up Bars #6; play Put Up Bars #5; play Lean on It #7; End turn: hold the door`, then `play Surprise! #2 -> Night Guard 1; play Lean on It #8; play Duck #9; play Surprise! #3 -> Night Guard 2; End turn: hold the door`. | The pen's rule `burst` ("It keeps its Fright and its panic, so it runs straight back in at the next press", `mechanics/pen/index.ts` RULES) shows on no screen. The Riled note is `content/statuses.ts:25`. The burst fork is closed on stays (`bible/forks.json`). |
| N2 | 3 | **Indoor Voice silences your first card each turn, prints nothing, and its silence is never shown.** At the start of a turn I played Hello, Everybody! (Loud 4) first. Its line in the log is empty. The rat stayed at Fright 15, did not run in, and I shut the door on one thing. The trophy's offer reads "Indoor Voice: " with no words. In a fight the only line is "This turn: Indoor Voice makes your last card one louder ...", which shows only after a card is played and gives only the price. The trophy's own text, "Your first card each turn is quiet", is on no screen. | C[88] (Hello, nothing happens), C[80] (a Surprise's Loud dropped), C[78] (the blank offer). Repro: a copy of run C at C[87], then `play Hello, Everybody! #10`. | `mechanics/pen/index.ts:150` calls `scareAll(0)` with no event. `mechanics/pen/words.ts:443` gives only `louder`. `content/relics.ts:32` holds the text that never shows (the words wait on ask T4-relic-words). |
| N3 | 2 | **"Once the chain has frightened it" shows when no chain is in play, and a row's numbers come from two moments.** Under Indoor Voice, every thing that runs in reads "runs in at the press, at Fright 9 once the chain has frightened it", including fights where Everybody Back In was never played. The extra point is the trophy's. In one row, "Fright 16 of nerve 14, 2 past it; pushes 11" gives the Fright and "past it" as they are now, and the push at the press (8 + 3). A thing that does not run in shows only its Fright now: a rat at 6 that the trophy and the chain bring to 13 still reads "Fright 6". The boss read "Fright 73 of nerve 75", which would be 74 by the press. | C[86] (Gym: Night Guard and Rat Swarm rows), C[101] (three moths, no Everybody Back In played), C[95], C[155]. | `mechanics/pen/words.ts:391` (`whereLine` credits any `frightAtRun > fright` to the chain); `:403` (`past` comes from `s.past` now, `push` from the dry press in `penView`). |
| N4 | 2 | **The Fright that things in the pen give the loose ones has no cause on screen.** At the start of each turn the log says "Drain Hands 2 loses 2 to Bleeding." and gives no reason. No note says that each thing in the pen frightens every loose thing by 1. | A[6], A[9], A[13]; on every turn with someone held. | The pen's rule `scarecrow` (`mechanics/pen/index.ts` RULES) shows on no screen. Its line is the Bleeding line (ask T4-fright-say). |
| N5 | 2 | **Cards that name the pot and Hype are offered before either is shown.** After r2's fix, the pen shows the pot and Hype only when they are above 0. So the first reward screen offers "Raise the Stakes: Double the pot." and "You Haven't Heard the Prize!: ... by the pot plus 2", and nothing in the game yet says what the pot is. Hype Man ("Gain 5 Hype") is the same, until Hype is above 0. A new player cannot weigh these cards. | A[16] (first reward), A[30]. | `mechanics/pen/words.ts:437-438` show each count above 0 only, and the reward screen carries no note. |
| N6 | 2 | **Nothing says how to find a hider, and finding one prints nothing.** The row reads "Office Chair: ... intent hidden" with no note. Aiming a Surprise at it changes the row to "intends Roll Into 4", and the log has only the Bleeding lines. | A[18]-A[19]; C[33]. | `mechanics/pen/index.ts:142` pushes `pen.found` with no event. The rule `found` shows on no screen. |
| N7 | 2 | **A room's story names someone the fight does not hold.** The Coat Rack is a coat rack in the Beast's line, but its hider is an "Office Chair", and nothing calls the chair the rack. The Tenant is "This man ... reading the paper", the fight is one Hall Moth, and the win line is "he waved". The Gym is "Something ... doing push-ups", and the fight is a Rat Swarm and a Night Guard. | A[18], A[32], C[79]. | `content/fights.ts` header: the probe pack builds every room from eight things. `bible/story.ts:224-266`. This content belongs to a later stage (LN41: an ask to gameplay for that stage). |
| N8 | 1 | **Shut leaves the action list when the press bursts, and no line there says why.** The forecast reads "it bursts". If shut is typed, it is refused with a clear reason: "the door cannot be shut: the pen will burst at the press, whatever the door". | A[9] screen; B[10]. | `mechanics/pen/index.ts` `unshut` reaches only a typed shut. |
| N9 | 1 | **A lone thing has a number in the actions alone.** The actions say "-> Hall Moth 3", "-> Office Chair 1" and "-> The Counting Man 1". The Enemies list and the pen rows say "Hall Moth" (r2 L17 mended the rows). | A[1], A[19], A[110]. | `packages/protocol/src/names.ts` `lookupOf` always numbers ("Typed actions always carry the number"). Chassis: an ask to the harness (LN41). |
| N10 | 1 | **Riled carries a count that no player can read.** During one burst loop it read 6, then 5, then none, then 4, then 3, and intents say "(counts its Riled 3/4/5/6 by then)" for one rule, "half again as hard". | B[11]-B[21]; A[9] screen. | `content/statuses.ts:25` (`hitBonus` stacks). This is the class of LN41's "counts its Shaken 1 by then" (chassis). |
| N11 | 1 | **One hit has two forms.** One line says "Night Guard 1: you take 6: 5 into Block, 1 off your health." The next says "Night Guard 2: you take 6." The bare form means all of it came off health. | B[6], B[11], C[87]. | The core's hit narration, a chassis line. |
| N12 | 1 | **Win lines have no speaker.** Lines like "They found my ankle and let go. ...", "I've shut his door for him, and he waved." and "It's in its cell, ..." print as bare lines. The room's way-in line names the Beast. | A[16], A[30], A[42]. | The case's close line (the same printer as LN41's way-in line). |
| N13 | 1 | **A card whose number reads a count never shows that number.** The Unboxing says "3 for each Hype" when Hype is 5, so 15. Day One Hundred says "by the days on the door". Squeeze In and Mixed Company count the pen. Mixed Company puts up 0 on every first turn ("You put up 0 bars, to 0."), because the pen fills only at the press, and its text does not say so. | A[34], A[116] screen, C[119]. | The hand shows a card's fixed text (core render). |
| N14 | 1 | **A trophy's pay is not explained.** A cell of three paid "+18 gold" where three squared is 9. Mixed Bag doubles a cell of mixed kinds, and nothing says so. | A[106], A[135]. | `mechanics/pen/index.ts` `run.close` (the trophy's words wait on ask T4-relic-words). |

## Still open from earlier and seen again (waiting on asks or later stages)

- Trophies show no words on any offer, in Stores, in the Shop or in `show --all` ("Crowd Pleaser: ", "Stunt Mat: ",
  "The Bullhorn: "). I made four trophy picks blind. Ask T4-relic-words. A Hard fight's trophy offer has no leave
  (LN41, chassis).
- Fright is told as "loses 5 to Bleeding" (ask T4-fright-say).
- After every fight "+0 gold, N in all." The map's Ahead line says "Fight, 0 gold and a card" (ask T4-money-words) and
  "Read, make 1 cards better" (core `run/map.ts:548`, chassis).
- "Clear the room and the fight is won." stands beside "The last of them are in", and that line is missing in Hard and
  boss fights. The way-in line starts "the Beast:" in lower case. Intents say "counts its Shaken 1 by then". LN41 names
  all three as chassis.
- Nan says "Take one." and nothing is offered. A walked-past Hard room's flag ("The Hall Monitor, loose ahead",
  A[87]; "Side by Side, loose ahead", C[79]) names a room the map called only "Hard fight", and nothing comes of it. Gus
  is first named in the Lockers' win line (A[67], C[52]). LN41 sends all three to later content.
- A dare played on the turn you shut is won at once (Last to Leave: A[84], A[106], A[135], C[158]); r1 O3. The dare
  card says "my next turn" and the screen says "next turn" (S13 words, this stage's own under LN41).
- Gold went unspent: 72 and 82 at the ends of the two won runs (r1 O9).

## What play showed (the player's questions)

- **Mechanic actions.** 30 holds and 19 shuts over 19 fights. 5 bursts, all in run B's one loop. 4 dares won. 1 dare
  lost, and the Stunt Mat took its forfeit. Everybody Back In played 3 times. Once, its chain brought a second thing in at the same
  press (C[118]). Day One Hundred played twice, for 3 and 13 Fright. Tally played 3 times. No lock, no
  pot (no pot card taken), and Megaphone never played.
- **Surprises** (I expected one thing and the rules did another): N1 (B[11]: "it bursts" every turn after);
  N2 (C[88]: Hello did nothing); N6 (the intent showed with no line); the rest at 5b healed by itself with no screen
  ("You heal 7, to 70.", A[56]); Tally reshuffled the discard to draw one card mid-turn (C[135]).
- **Turns where one choice was plainly the only one.** Hold, on any turn where a shut would leave a loose thing that
  the next turn's Fright brings to its nerve. Put the bars up before any Fright: every won fight went that way. A dare
  card on the turn you shut.
- **Rules read twice.** "at Fright 17 once the chain has frightened it" (N3). "Fright 16 of nerve 14, 2 past it; pushes
  11" (N3). "Mixed Company: put up 6 bars for each different kind in the pen" on turn 1 (N13).
- **Forks, from play.**
  - *burst* (closed on stays): stays makes one misjudged turn on fight 1 cost the run. The fork's measure reads the
    reference player, and it bursts twice running in 0.14% of fights. A new player burst five times running (B). Stays
    leaves the swing the owner wants. A new player sees that cost only if N1's line is on screen.
  - *hidden* (as decided): I found both hiders by aiming at them before they acted. I learned how only by trying it
    (N6).
  - *dare* (as decided): every dare I won was free on a shut turn (r1 O3).
  - *rattle* (as decided): Safe 1, Euclid 2 and Keter 4 set how long I could hold every fight.
  - *strain* (as decided): the hand was usually all played. Cards left in hand were Loud cards kept back so the
    things would not overshoot their nerve.
  - *hundred-days* (open, count-up): the most days on a door was 15. Neither arm touched a fight.
  - *megaphone*: not played.

## Lines this stage carries

- **L11**: the referee's to settle. My fork readings are above.
- **LN70**: no card carried a deck in my play. The measure's last reading (`run/lab/strength.md`) agrees that bars
  are the scarce side: Put Up Bars is +9.2 in the starter, 2.4 times the next card, bound 1, so it is not counted as
  carrying the deck. Surprise is -0.7: in the starter, one more Fright card makes the deck worse. A new player reaches
  for Fright first, and nothing on screen says the bars are what run out (N1). The gate's starter reading is still
  untrusted (ask T5-credit-fright).
- **LN74**: in both won runs the boss ramped up and never idled. His moves were 18, then 24, then 36 shown (A), and
  18, then 18 Shaken, then 26 (C). He took 14 and 26 health.
- **LN75, LN79, LN81, LN88**: I met no dud card. Some cards held a place and did little in my play: Mixed Company on
  any first turn (0 bars), Hype Man with no card that reads Hype, and Day One Hundred below about 10 days (N13). They
  are data for the measure, not a verdict.
- **LN85, LN86**: each finding names its cause in the code, read after play. N1's theory: a burst keeps the Fright, and
  the starter's most bars in a turn are less than what two Euclid things push once past their nerve. Tested in B[11]
  to B[21].
- **LN90**: not mine. I read no reference player.
- **P17**: below.

## Late notes

I read LN6 to LN41 (36 rows) at the start, at each append to my notes and before finishing. LN41 was already in the
file at my first read. No row was added while I worked.

## Done, and open

Done: three blind runs on Hard. I won two and lost one, on fight 1, to a burst loop. I wrote 14 findings, each with
where it shows, how to see it again and its cause in the code. I saw the earlier items again and named their asks.

Open: N1 to N14 are for the fixer. The ask-bound and later-stage items are listed above. I have no reading of the
Porter, a locked door, the pot route or Megaphone, because none came up in play.
