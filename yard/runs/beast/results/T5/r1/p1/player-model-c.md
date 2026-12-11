# T5 r1 p1: player-model-c

Seat: a model player with the engine's tools, playing to win. One whole run of the draft pack on Hard, dev seed
1002117 (dev pool index 302), through `pnpm play:session` in the lane `yard-trunk-lanes/harness` (branch
`yard/beast/T5`). I read the pen module's source and the synthesis to plan turns. I changed no code.

- The session folder: `yard-trunk-lanes/beast/scratch/T5/r1/p1/player-model-c/run-1002117/` (log, `report.json`).
  `replay --keys` reaches the same won end. `replay` and `check` stop at line 2 (finding 1).
- The turn-by-turn log, with what I did and why: `run/notes/T5-r1p1-player-model-c.md`.
- Line numbers below are the driver's `[N]`.
- Only the as-decided arms could be played. `session new --tuning` takes only a game's named tunings, and beast has
  none (ask `T5-armplay`, already filed by another seat). I read each other arm from my turns by arithmetic.

## Result

Won. I cleared the act at 61 of 70 nerve, with 9 cells shut and a deck of 21. The Counting Man was caged on turn 3
with both moths ([125]): a pen of 64 bars against a push of 55. He dealt no damage.

| Fight | Row | Turns | Health lost | How it ended |
|---|---|---|---|---|
| Hall Moths | 1a | 3 | 8 | cells of 2 and 1 |
| The Laundry (3 moths) | 2a | 3 | 8 | one cell of 3 |
| Two Chairs (2 chairs, guard) | 3a | 2 | 12 | burst on T1 (my error), then a cell of 3 |
| The Prize Cupboard (1 chair) | 4b Unknown | 1 | 0 | cell of 1 |
| Rest | 5c | | +21 | |
| The Night Shift's Lockers | 6a | 2 | 0 | held 2, then a cell of 3 |
| A Thousand Eyes (Hard) | 8b | 2 | 2 | held the moth, then a cell of 2 |
| Cell Nine (rats, hands, moth) | 10a | 3 | 0 | held 3 in a short pen, then a cell of 3 |
| The Counting Man | 12a | 3 | 0 | held 2, then a cell of 3 |

Path: 1a, 2a, 3a, 4b, 5c (Rest), 6a, 7c (Stores: Stunt Mat), 8b (Hard), 9c (Nan's hatch), 10a, 11b (Read), boss.

## The job's numbers, read before play

I read all 19 chunks of `jobs/T5/r1/p0` before I played. The full numbers are in my notes. These shaped my play:

- rattle: the reference player holds the door on 0.1065 of the turns it could. It holds only with the days deck (0.44)
  and never holds a Keter in any arm. I held more often to test this (section "Forks").
- strain: cards kept in hand on 0.74 of turns as decided (0.66 lower, 0.82 higher). The plays-everything player
  clears 0 acts in every arm.
- hidden: `foundBeforeActing` is 0.3542 in both arms. It is the same under `none`, where nothing hides, so this
  measure does not read the arm.

## Mechanic actions used, and how often

I counted these over the log with a script. There were 86 card plays in 19 fight turns.

| Card | Played | Card | Played |
|---|---|---|---|
| Put Up Bars | 18 | Squeeze In (+) | 4 (10, 5, 15 and 14 bars) |
| Lean on It | 18 | Hold the Door | 4 |
| Surprise! | 17 | Lights Out, Hello, A Week Goes By | 2 each |
| Duck | 6 | I Bet I Can, Found You!, You Haven't Heard | 1 each |
| A Prize Nobody Asked For | 5 | Room for One More | 5 |

- The door: 10 presses held and 9 shut. It was held on 6 of the 15 presses with someone in the pen (0.40), or 7 of
  16 if I count the burst at [32].
- 15 things ran in at their nerve, 7 came in for the prize, 13 thing-turns were held, and 9 cells were shut (5 of
  three). There was 1 burst.
- The days on the door peaked at 10 ([89]), so no lock came near.

Three lines carried the run:

- **The pot as a lure.** A thing the pot covers comes in below its nerve, with no panic, and pushes less by what it
  took. One Prize made three cells of three: [38] (the last 2 of the pot took the chair and the guard, 16 against 16
  bars), [74] (the Eyes took 4, 21 against 26) and [125] (the boss took 1).
- **Hold, then Squeeze In.** Hold the first things on turn 1 so that they lose their move. Then Squeeze In counts them:
  10 bars at [54], 15 at [94] and 14 at [121] (upgraded, with 2 held).
- **Quiet bars before loud.** Play Lean, Hold the Door and A Week Goes By first. Play aimed cards last, so that the
  last scare lands each thing on its nerve and not past it.

## Surprises (I expected one thing, and the rules gave another)

1. **[32]**: "Office Chair 1 comes in for the prize, and takes 3 of it. ... The pen bursts". I played the Prize on a
   turn with no bars, to keep the pot for turn 2. The pot is offered at every press. Rule 2.4 step 1 says so, but I
   had batched the commands and did not see the forecast. It cost me 12 nerve.
2. **[15]**: Nan says "I've kept these for sixty years. Take one." The next screen is the map, and nothing is offered.
3. **[59]**: "Take it, or leave it: Stunt Mat: ", with no text. At [74], "The One with the High Ceiling: " and "Indoor
   Voice: " are blank too (ask `T4-relic-words`, open). I chose them from the synthesis.
4. **[59]**: "Side by Side, loose ahead: the Hard fight beast_pair was walked past, and its thing is loose ahead (story
   6.2)". This shows an internal id, and nothing in Act 1 reads the flag. No thing from a walked-past room appeared.
5. **[81], [89], [93]**: under the Ceiling the screen says "the push will be 25 against 16 bars: it holds", and "End
   turn: shut the door" is offered. The pen cannot be shut while it is short.
6. **[47]**: "You heal 21, to 63. / ... A fight begins: The Night Shift's Lockers." When a room has one exit, the step
   into it also starts the next room. The same happens at [60] and [98].
7. **[2] onward**: "Hall Moth 1 loses 5 to Bleeding." Every scare is told as Bleeding (ask `T4-fright-say`, open). The
   enemy row says "nerve 1/8" where the pen row says "Fright 7 of nerve 8", and the Beast's own health is "Nerve
   62/70" (ask `T4-hero-health`, open).
8. **[97]**: Ruth's page offers "I Bet I Can+", whose face is the base face.

## Turns where one choice was plainly the only one

- [44] and [45]: one chair, and every line cages it on turn 1.
- [94]: Squeeze In with three held, then shut.
- [119] to [125]: the boss at 65 with a pot of 5. The only line was every bar card, then one Surprise to land him at
  74, under the pot's reach.
- [14], [57], [74], [95]: shut on the forecast "it holds", with nothing left loose.

## Rules I had to read twice

- When the pot is offered: at every press, nearest first, and it stops at the first thing it cannot cover ([32]).
- Held: a held thing loses only its next move. It is held again at each press while the door stays held. At [53] the
  held things showed intents with Riled because the forecast was a burst.
- Hold the Door's "nothing rattles this turn": the rattle it stops is the one at the next turn's start ([67], [68]).
- "The last of them are in: cage the 3 standing to win the fight", shown on turn 1 of a fight ([0]). It reads as if
  they were already in the pen.

## Forks: what my play favours, and the turns that show it

| Fork | My play | Favours | Turns |
|---|---|---|---|
| hundred-days | The days peaked at 10. The lock never came near, and count-up would have given 1 bar at Cell Nine, which changed no line. | No reading. It is the owner's call (stays open). | [89], [93] |
| burst | 1 burst. As decided, the chair fell to Fright 4 and hit riled for 6. Under `stays` it would have kept Fright 8 and run back in with panic 3 at [38]: a push of 20 against 16, a second burst. Under `braver` it would have fallen to 2. With the Ceiling there is no burst at all. | as-decided or braver. `stays` is not softer: it carries panic into the next press. | [32], [38] |
| strain | Measured: a playable card kept in hand on 16 of 19 fight turns (0.84), above the band's 4/5. Every turn with three things near nerve kept its Surprises and Hello ([24], [53], [93]). | not `strain-higher`. A strong player is already at the band's top as decided. | [24], [53], [89] to [95] |
| rattle | Held on 6 of 15 (0.40), inside the band. Safe and Euclid were held, and a Keter never was: both Keters were caged at the press they came in. Neither other arm changes a line of mine. Under flat, Lockers T2 rattles 4 instead of 3 and the boss T2 rattles 4 instead of 2, and every pen still holds. | Flat in my play. `flat` is the only arm that makes a held Keter cheap enough to be a line. | [53] to [57], [68], [89] to [95], [107], [118] |
| dare | Played 1 of 1 dare in hand. Lost: the bet's shut on two by next turn fought my hold for a cell of three. The Stunt Mat took the 7 ([118]). Prize money had nothing to buy after the hatch: 45 gold unspent. | as-decided over two-for-cards, as the job shows. With the Stunt Mat, I Bet I Can is a free Loud 6. | [101], [118] |
| megaphone | No Hype played. Hype cards were offered 6 times, and each is dead without the others. | No reading. | [15], [46], [58], [76], [77] |
| hidden | No hider was on my path (coat rack and crates are on other rows). | No reading. The job's measure does not change with the arm. | |

Routes each arm leaves, from my run: the pot and a held door with Squeeze In are both live as decided. Each asks the
player to arrange things: the pot needs a thing within its reach and no nearer thing, and Squeeze In needs things
held before it is played. The Ceiling makes the held door safe for any deck (finding 2).

## What felt strong, what felt flat (with a theory of why, LN86)

- **Strong: A Prize Nobody Asked For.** For Loud 1 it does about 5 bars of work and 5 Fright on one thing. What the
  lured thing took comes off its push, and it never panics. It is costly only on a press with no bars ([32]).
- **Strong: Squeeze In with a held door.** It gave 10 to 15 bars for Loud 1, more than Steel Bars. Synthesis 7.4
  strikes the held-door cards as a route, but here they carried two fights. The job's decks hold no Squeeze In, which
  may be why the reference player rarely holds.
- **Flat: the Hype cards alone.** A Hype adder without a scaler is Loud with no act (LN79). The draft offers them one
  at a time.
- **Flat: Never Seen Anything Like It.** Only Shaken (and Riled after a burst) ever landed on a thing, so it is at most
  a Surprise of 4.
- **Flat: gold after the last hatch.** I ended with 45 unspent, so a won dare paid nothing usable (LN81).

## Findings for the fixer (worst first)

1. **Session replay and check are broken on every beast run.** "REPLAY FAILED: line 2: the state before it hashes to
   a335cba9a820a62a, but the log recorded 13f44e990682c44e". A probe (scratch `probe/diffprobe.ts`) shows that
   `step` changes its input's `screen.enc.turnState.out` on the second card of a turn. The cause is
   `engine/encounter.ts:323`, which pushes into a list the clone shares. Ask `T5-out-shared` (open, harness). Its test:
   `step` leaves its input's hash unchanged under `playedStaysOut`.
2. **The One with the High Ceiling makes a held door cost no health, for any deck (LN70).** A short pen never bursts,
   and everything held in it loses every move while the bars outlast twice the rattle. At Cell Nine the push was 25
   against 16 bars ([89]). It was held two turns with 0 damage and shut on turn 3. Without the Ceiling it bursts at
   [89]. Theory: the Ceiling moves the price of a short pen from health (the burst) to bars (the doubled rattle), and
   bars come every turn from any deck. Test: Cell Nine's T1 line with and without the relic, on dev seeds.
3. **Nan's first choice is missing.** Synthesis 7.3 promises "Nan's three things ... the first choice of a run is a
   lean". At [15] the story says "Take one." and nothing is offered. This is a broken promise of the plan.
4. **No pick has a cost, and removal buys nothing, under the half hand (LN88).** The hand is half the deck, so every
   card comes round every two turns whatever the deck's size. No reward is worth skipping. A removal at Nan's hatch
   (15 gold) makes no card come sooner for a deck over 10. Hard's Dead Air costs nothing: 11 cards come as 6 and 5,
   and the 10 real cards still all come round ([4], [16]). Theory: hand by count (2.2) removes the slot cost that
   makes draft choices bite. Test: on dev seeds, win rate and health for the starter on Hard with and without Dead Air.
5. **The boss does not threaten a careful deck (LN74).** Over three turns the Counting Man dealt 0. On T1, One, Two 8
   met 10 Block. On T2, Seek 10 was Shaken to 7 and met 10 Block. On T3 he was caged before Peek ([99] to [125]).
   His 24 comes on his fourth move. Theory: his first three hits sit under one turn of two quiet Block cards, Shaken
   cuts them by a quarter from half his nerve, and the ramp comes after the turn a strong deck cages him. Test: his
   damage over turns 1 to 3 against a starter's quiet Block in a turn (10).
6. **The forecast says "it holds" for a short pen under the Ceiling** (`mechanics/pen/words.ts:353`). "End turn: shut
   the door" is offered though a short pen cannot be shut ([81], [89], [93]).
7. **A walked-past Hard room prints an internal id**, "the Hard fight beast_pair was walked past" (`content/fights.ts:157`).
   Nothing in Act 1 reads the flag ([59]).
8. **Ruth's page offers I Bet I Can+**, which is the same face as its base ([97]).

Already open, one line each: blank trophy text (`T4-relic-words`), Fright told as Bleeding (`T4-fright-say`), one
"nerve" for the Beast and the things (`T4-hero-health`), no fork arm playable in the text game (`T5-armplay`).

## The gate, by its words ("each fork has a named measure and direction; at most two forks stay open")

- Named measure and direction: the referee's part. For every fork I gave the arm my play favours and the turns, or
  said why my run cannot read it (hundred-days, megaphone, hidden).
- At most two open: hundred-days stays open by its own row (LN7, L75). My play gives no reason to keep a second fork
  open.

## Done, and open

Done: one whole run on Hard, won, logged turn by turn, the job read first, each fork read from play, and eight findings.

Open: the report's `check` cannot pass until `T5-out-shared` is fixed. No fork arm other than as decided was played
(`T5-armplay`). No hider, Hype deck or days deck was played. Act 2 and Act 3 sizes are not in the probe pack.
