# T5 r3 p0: fixer

Stage T5 (probes) of `delve`, round 3, the stage's last round of work (LN32). All four parts of LN32 are done. The
Fell is sized, and the first minute's two lines now hold on Hard as well as Regular. A full course always leaves a way
to clear a block. The words LN32 (3) named are fixed. The text game forecasts a row before it is paid for, and a
Work's lines name each card and its block. I also fixed the lookers' findings that are this lane's and cheap at their
cause, and two defects I found while measuring.

All work is in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted, on `a56a87e94`. Paths below are from its
`yard/` folder unless they start with `docs/`. The scratch probes are in this session's scratchpad, folder
`t5r3-fixer/` (`fell.ts` with `drafts.json`, `spikes.ts`, `example.ts`, `forks-all.sh`), with their outputs
(`out-*.txt`, `forks/*.json`, `runner-*.json`).

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All nine forks in `games/delve/bible/forks.json` keep T4's
  `measure` and `direction`. I changed neither. This round's numbers are added to the `settled` notes of fell-turn,
  fell-light and spike-bill.
- **At most two forks stay open.** One fork is open: `spike-bill`, as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`). Every arm of every fork was played again on the fixed tree (20 dev
  seeds, the fork's own runner, `forks/*.json`). No closed pick moved past the job's interval:
  - **fell-turn**, as decided: 50.2% and 2.2%. fell-five-blocks reads 57.0%. Over 40 dev seeds the two read 55.7% and
    49.3%, a gap of 6.4 points. That is inside the interval of about 7 points, but close to its edge. The pick stands.
  - **walls**: a wall stands in 44.8% of turns with guard-first and 38.9% with walls-first. The mason deck's fights
    last 5.59 turns against 5.57.
  - **seam-pay**: as decided reads part 18%, whole 27%, none 55%. pays-whole reads 10.7%, 26.5% and 62.8%.
  - **draw**: at four, five and six blocks, as decided binds 62%, 44% and 36%; fixed-five binds 52%, 28% and 14%.
  - **won-fight**: 7.4%.
  - **course-length**: 20.6% and 33.0% against 14.3% and 31.7%.
  - **dig-price**: unchanged in shape.
  - **fell-light**: still no arm meets its direction. As decided, the light costs 0.79 more than never laying it and
    7.31 more than a Brace (A2's, LN29 (2)).

## LN32 (1): sizing the Fell

The measures are fork fell-turn's own population and runner (`players/forks.ts`, arm as decided): the Fell's 7 fights
x the bare starter and the Fell's four decks x 20 dev seeds, under the worker lock. The runner now takes a difficulty
(`--difficulty hard`). Hard adds its Rubble to every deck and sizes the elite and the boss up (record.ts `fightStart`;
looker-rules R3).

Beside the runner, `fell.ts` measures three more things on the same population:
- the Great Tor against a careless row: the reference player's own cards each turn, in an order taken at random from
  the orders that fit;
- the Fell's act in order with no forge, for the bare starter and the four Fell decks;
- the first fight won on turn 1.

| | (a) order beats random | (b) budget turn | Won | Health a fight | Fight 1 won on turn 1 | Careless row wins the Tor | Reference wins the Tor | Fell act cleared, in order |
|---|---|---|---|---|---|---|---|---|
| Lines | at least 44.8% | under 8% | | | none | loses it | | |
| Before, Regular | 46.8% | 3.4% | 100% | 8.2 | 27 of 100 (bare starter 2 of 20) | 94 to 98% | 100% | 99% |
| Before, Hard | **44.4%** | 3.9% | 99.9% | 10.2 | 26 of 100 (3 of 20) | 92 to 95% | 99% | 92% |
| **After, Regular** | **50.2%** | **2.2%** | 97.4% | 16.5 | **0 of 100** | **45%** | 84% | 67% |
| **After, Hard** | **47.9%** | **2.7%** | 95.0% | 19.8 | **0 of 100** | **23%** | 70% | 35% |

The runner's own JSON reads 50.18% and 2.16% at Regular, and 47.95% and 2.73% at Hard (`runner-final-*.json`). On the
first fight with the bare starter: (a) 61.6% and (b) 0.0% at Regular, 45.9% and 0.0% at Hard.

Health a fight, by fight, at Regular then Hard (before → after):

| Fight | Before | After |
|---|---|---|
| 1, Wolves at the Fold | 1.7 / 1.5 | 4.4 / 5.9 |
| 2, The Stones Get Up | 2.1 / 2.4 | 5.5 / 6.1 |
| 3, The Bread Store | 10.0 / 10.7 | 15.5 / 17.4 |
| 4, The Woken Bear | 6.8 / 7.5 | 11.2 / 12.1 |
| 5, Three Wolves | 4.6 / 6.2 | 5.7 / 8.1 |
| 6, the elite | 15.8 / 18.8 | 32.1 / 37.8 |
| 7, the Great Tor | 16.5 / 24.2 | 41.1 / 51.3 |

Other fights are still won on turn 1 at times: fight 2 in 13 of 100, fight 4 in 3, fight 5 in 5. LN32 names only the
first fight. A big row that ends an ordinary fight at once is the power that pops.

**What changed** (`content/foes.ts` `FELL_SIZE`, `content/fights.ts`):

- **Health.** Every Fell foe but the boss has 1.3 of its health. A wolf has 20 health.
- **Hits.** The risen stone, the Noonmen, the bear and the ice-cave thing strike 1.2 as hard. A wolf's bite is
  unchanged, so a first hand with no wall still meets a first fight's bite (looker-first-timer F4). At Hard such a
  hand costs 13.6 health against 4.1 with a wall; the fight is still won every time.
- **The first fight's wave.** Wolves at the Fold has a written wave: a third wolf comes in on turn 2, or at once when
  the first two fall. So the row is laid again, with what stands.
- **The Great Tor.** It strikes 1.5 as hard and snaps for 6. The boss asks for the first fight's order again: lay the
  wall before the hits.
- **The wolf's double bite** is now "Tear", not "Snap" (looker-screen S20).

**The drafts (L11).** Each draft was measured on the same population. Columns: (a) and (b) at Regular and at Hard,
fight 1 won on turn 1, the careless row's wins on the Tor, the reference player's wins on the Tor, the Fell's act
cleared in order, and health a fight.

| Draft | (a) and (b), Regular | (a) and (b), Hard | F1 turn 1 | Careless | Reference | Act | Health |
|---|---|---|---|---|---|---|---|
| 1.5 health, 1.3 hits, every foe (round 2's probe) | 46.2, 2.2 | **44.0**, 2.3 | 12 / 12 | 49 / 36 | 84 / 71 | 51 / 21 | 20.7 / 24.1 |
| 1.8 health, 1.4 hits | 46.5, 1.3 | **44.2**, 1.8 | 13 / 11 | 25 / 7 | 66 / 45 | 16 / 2 | 28.8 / 32.2 |
| health only, 2 | 47.0, 0.7 | **44.5**, 1.0 | 13 / 11 | 50 / 30 | 86 / 65 | 66 / 37 | 16.0 / 19.7 |
| hits only, 1.6 | 48.1, 4.9 | 45.4, 5.3 | **28 / 26** | 62 / 48 | 94 / 79 | 51 / 24 | 19.9 / 23.1 |
| 2.5 health, 1.3 hits | 45.9, 0.8 | **43.7**, 1.3 | 0 / 0 | 6 / 2 | 28 / 10 | 5 / 0 | 31.3 / 34.3 |
| the Tor alone: hits 2 | 47.2, 3.4 | **44.6**, 4.1 | 27 / 26 | 35 / 16 | 77 / 49 | 71 / 38 | 12.9 / 15.2 |
| the Tor alone: snaps 8 | 51.7, 3.4 | 48.6, 3.9 | **27 / 26** | 75 / 61 | 98 / 85 | 95 / 71 | 9.6 / 12.0 |
| fight 1: a wave only when cleared | 44.1, 2.8 | **43.6**, 3.6 | 0 / 0 | | | 97 / 91 | 8.4 / 10.4 |
| fight 1: three wolves | 45.5, 3.2 | **44.0**, 3.7 | 6 / 7 | | | | |
| a wave on turn 2, the Tor snaps 6 and hits 1.5 | 49.8, 3.0 | 47.4, 3.8 | 0 / 0 | 38 / 22 | 81 / 59 | 71 / 51 | 11.9 / 14.6 |
| the same and 1.3 health | 50.8, 1.8 | 47.7, 2.3 | 0 / 0 | 37 / 21 | 80 / 59 | 72 / 43 | 13.7 / 16.8 |
| **the same and 1.2 hits but the wolves (taken)** | 49.8, 2.0 | 48.0, 2.6 | 0 / 0 | 37 / 21 | 80 / 59 | 68 / 35 | 16.5 / 20.0 |

Notes on the drafts:
- A wave that comes only when the room is cleared made the reference player stall the mason deck. Its leaf would not
  fell the last wolf and bring a fresh one, so 2 fights in 100 ran to the turn cap. A wave on turn 2 does not stall.
- Health raises the cost but lowers (a) on Hard. Hits keep (a) up but leave turn-1 wins. The Tor's snap is what makes
  a careless row lose, and it raises (a).
- The taken draft is the one with the most teeth among those that hold every line.
- The table's last row was measured before the snap was narrowed (below). The after rows above are the module as it
  now stands.

## LN32 (2): a full course

S1's cause was in the rules. When built things, or built things with rime, fill every block, nothing frees one: Topple
and a prop each need a free block to be laid. So only an empty Work was left. Four spikes woke an arrival at every Work,
so the room never cleared, and the fight never ended.

The new rule is `course.full` and promise 26: when no block is free, a card may be laid over a thing that stands. The
thing goes to the discard pile as the Work starts, and the card takes its block. Blocks under rime stay frozen. The code
is `work.ts` (`freeBlocks`, `full`, `layOut`) and the new event is `cleared`.

The screen changes with it:
- The course line says "The course is full. You may lay a card over a thing that stands, and that thing goes to the
  discard pile."
- Each block that may be laid over is marked "may be laid over".
- The empty row is "Work, laying no card", not "Work an empty course". The old words are still read when typed.

The S1 fight (the Salt's first fight, the starter and the twelve other kinds, the reference player) now ends: on seed
1000185 on turn 17, and on seed 1000199 on turn 8. Both ran past turn 120 before.

The drafts (L11):
- **Lay over a thing only on a full course (taken).** It is the smallest rule that leaves the way out, it changes no
  turn while a block is free, and promise 5 keeps its meaning.
- **Lay over a thing at any time.** It makes every built thing a choice at every turn and widens the search. Not taken.
- **A cap on what one Work's noise wakes.** It gives no way to clear a block, and it is A3's O1 family. Not taken.

The fell-turn lines moved from 49.9% and 2.0% to 50.2% and 2.2% across this round's later changes.

## LN32 (3): the words

- **Guard on every screen.** Core `Words` has `block` (`text/words.ts` `blockWord`). Delve says "Guard"; the first
  game's text is unchanged. The text game, the narration and the ops' text read it (`ops/block.ts`, `ops/gainBlock.ts`).
  Incoming's second number is "after your Guard and walls" (`Words.incomingAfter`; looker-screen S5).
- **Rubble.** Its card says "Hard puts it in your deck. It takes a place in your hand and is never laid. It is never
  removed." This is the course's `cardText` for junk. Its refusal is "Rubble is never laid" (`Words.junkRefused`), not
  "Junk cannot be played (rule 9)".
- **The pieces of the morning.** `FlagDef.name` and the observation's `flagNames`. The narration says "Warmth, a piece of
  the morning: The kit holds warmth: ...", and a lead's reward says "gives Warmth, a piece of the morning". No flag id is
  shown.
- **A row naming a card not in the hand.** It is answered in the course's words: "Pick #9 is not a card in your hand",
  or "... is laid on block 0: the course's blocks are counted from 1". The contract's `EndTurnPayloads.read` may now
  answer `{ refused }` (core `mechanic.ts`, protocol `names.ts`, course `row.ts` `rowRead`).
- **Also fixed.**
  - Drive Home's words count fires, not cards (R6, S19).
  - The Lampstone, Light the Room and the Fell's dark line say a night thing in the dark loses its next move when a
    light first falls on it (F1, S18).
  - The Noon Hall's foes stand "in the glare", not "in the dark" (S21).
  - The hand says once that cards are laid with Work; only Rubble is marked "cannot play" (S10).
  - The ore on the run line says what the forge asks for a raise (S23).
  - The new strings follow `docs/yard/harness/WORDS.md` (LN34): no rule ids, and fewer words.

## LN32 (4): the forecast, and a Work that names its cards

**The forecast.** `mechanics/course/forecast.ts` `forecastWork` runs the step's own turn end on a copy of the fight
with the log on: the course's Work, then the noise hearing it. The pack exports it. The session has a new verb:
`pnpm play:session forecast --dir D "Work: ..."`. It prints the typed row as the step would print it, then Wren's and
each foe's health after the Work, and changes nothing. Every encounter screen of a game that forecasts ends with one
line saying how to ask for it.

It shows what the lookers said a list of fires could not show:
- each fire, by its block, card and tier;
- each hit, snap, shy, stoning, wall and dig;
- the noise mark, which is what the rim would wake;
- a word aimed at an empty next block, which now says it does nothing (promise 3; R8).

**The Work's lines.** Core's `emitMech` takes the module's words for one event (`say`). The course names what each event
is about: "Block 3: Drive Home fires at bluesilver.", "Cairn stands on block 1.", "Starving Wolf 1 snaps back at you.",
"Drystone Wall on block 2 takes 8.", "Starving Wolf 2 shies from the light and loses its next move."

**Can the order be seen before it is paid for?** Yes, through the forecast. On the looker-screen's hand (Regular,
seed 1000290):
- Cairn, wall, Pick, Drive Home: the forecast reads 70 of 70, with no snap, and Drive Home's 32.
- Pick, Pick, Drive Home, wall: it reads two snaps and 58 of 70.

A tier's worth is still on no card's face; that waits on ask T4-tier-word (left). The forecast shows each tier as its
hit lands. The first fight, played on the module, is now the synthesis's example: section 9.1.

## The lookers' other findings

| Finding | What was done |
|---|---|
| R5: a snap from the dark passed Guard | A snap carries the word `snap`. `beforeBlock` lets Guard meet it from anywhere. |
| R7: a snap carried Rise | A snap has no attacker, so it is its number. The foe line says it truly. |
| R3: the first minute was read at Regular alone | The runner and the tests take Hard. See LN32 (1). |
| R10: the synthesis lagged the module | Sections 2.2, 2.3, 2.5, 2.8, 3 and the starter paragraph, 9 (9.1, the first fight on the module; 9.2 marked as the simulation's), and 16.2 (rows 5 and 24, new row 26). |
| S16, S17, F9: Work lines named no foe, card or block | See LN32 (4). |
| S20, F6: two meanings of "Snap" | The wolf's move is "Tear". |
| F2, F3, S3, R8: no forecast | See LN32 (4). |
| F8, S15: an unknown card or block 0 read "unknown command" | See LN32 (3). |

**Found while measuring.**

1. **A snap answered things that stood, not only the row.** Light the Room and Struck Lode, standing, strike every foe
   at every Work. Against snapping foes that drew a snap from each foe at each Work, whatever the row. With the Tor
   snapping, their decks cleared 1 Fell act in 20. A snap now answers only a card laid this Work (`work.ts` `strike`;
   rule `course.snaps`; promise 24). Light the Room's deck now clears 50% and Struck Lode's 15%. The lines did not move.
2. **"Pick #9" read Drystone Wall #9.** A typed name with a number took the number alone (protocol `names.ts`
   `typedEndTurn`). A name with its number must now be that card's name.

## Promises the plan made that play broke

- **Kept now:** fell-turn's lines on Hard (LN20 (1), LN23 (1)).
- **Kept now:** promise 3, the forecast says that an empty next block does nothing. Its text-game half is done; the
  client's half waits on ask T5-forecast-member.
- **Rewritten:** promise 5 (a full course), promise 24 (a snap answers the row laid, for its number, and meets Guard).
- **Added:** promise 26 (a full course always leaves a way to clear a block).
- **Still broken:** LN20 (3), a spike's bill. spike-bill's direction is met by no arm. In the Fell's act in order the
  spike decks now clear less than the Pick's 65%: Temper 15%, Light the Room 50%, Struck Lode 15%. Raise the Fold
  clears 100% (A2's, LN29 (3)).
- **Still broken:** fell-light's direction, in no arm (A2's).

## Tests added

Each fails without its fix.

- `games/delve/test/probes-r3.test.ts`:
  - LN32 (2), the full course:
    - "promise 26: on a course full of what stands, a card may be laid over a thing; the thing goes to the discard pile and the card takes its block"
    - "S1: rime and what stands fill the course together: the things may be laid over, the rimed blocks stay frozen"
    - "S1: a course with a block free lays nothing over what stands, and the empty row is not called empty while things stand"
    - "S1: the Salt's first fight with the four spikes and eight more kinds added ends inside the forks' turn cap"
  - The snap:
    - "R5: a wolf in the dark, struck while no wall stands, snaps back into Wren's Guard"
    - "R7: a wolf with Rise snaps for its number, as its line says"
  - The Work's lines:
    - "S17: each fire names its block, its card and the tier it fires at; a thing built names itself and its block"
    - "S16: a snap's line names its foe and says it is a snap"
  - The forecast:
    - "a forecast says each fire by its block, card and tier, each hit and snap, and where the Work leaves the fight, and changes nothing"
    - "what the forecast says is what the Work then does: its lines open the step's own"
    - "a row the course refuses is not forecast, and says why"
    - "a card named with another card's number is not that card"
  - The words:
    - "S10: the hand says once that its cards are laid with Work; no card is marked as one that cannot be played, but Rubble"
    - "Guard is the one word for Block on delve's screens, and Incoming names the walls; the first game's word is unchanged"
    - "S11: a piece of the morning is said by its name as it is given, never by its flag id"
    - "S21: a foe in the Noon Hall's glare is not said to stand in the dark"
- `games/delve/test/first-minute.test.ts`:
  - "on Hard, as the owner plays it first, the first fight with the bare starter and Hard's Rubble holds the same two lines"
  - "the reference player never wins the first fight on turn 1 with the bare starter, at Regular or Hard"
  - "a thing that stood before this Work strikes a foe that snaps with no snap; a card laid this Work draws it"
- `games/delve/test/first-minute.soak.test.ts` (`pnpm game:soak`):
  - "on Hard, with Hard's Rubble in every deck, the same two lines hold"
  - "no first fight is won on turn 1 by the reference player, with any of the Fell's decks, at Regular or Hard"
  - "a careless row loses the Great Tor more often than not, at Regular and Hard, where the reference player wins it more often than not"
- `games/delve/test/work.test.ts`: promise 3's example now also holds that the Work says an empty next block does
  nothing.

**Tests changed to the new behaviour:**
- `course.test.ts`: the card words; the Work's lines; `courseEvents` leaves out `fired`.
- `game.test.ts`: promise 10 on fight 2, since fight 1 has a wave; the Pail on fight 1's first two wolves.
- `pack.test.ts`: the Fell's health.
- `probes-findings.test.ts`: F6, a missing card answered in the course's words.
- `probes-r2.test.ts`: "into Guard"; the foe line.
- `row.test.ts`: the empty row's name.

## Verification

- The fast tests of every gameplay package and game (`vitest --project 'game*' --tags-filter '!sweep'`): 220 files,
  3,942 tests pass. The first game's text tests are among them, unchanged.
- delve's soak tests pass (8), and so does the whole delve folder, soaks included: 322 tests and 1 todo.
- `pnpm typecheck` passes.
- The fork runner was run before and after at Regular and Hard, with every fork's arms re-read, all under the worker
  lock.

## Decisions

- **The Fell's sizing.**
  - Taken: the draft above, "the same and 1.2 hits but the wolves". FELL_SIZE (1.3 health but the boss; 1.2 hits for
    the stone, Noonmen, bear and ice-cave thing; the Tor 1.5 hits), the Tor snapping 6, and fight 1's wave on turn 2.
  - Alternatives: the eleven drafts in the table.
  - Evidence: it is the one with the most teeth that holds every line at Regular and Hard, with no first fight won on
    turn 1, a careless row losing the Tor (45% and 23% wins), and the reference player winning it (84% and 70%).
  - To overrule: `FELL_SIZE` and the Tor's `snaps` in `content/foes.ts`; the wave in `content/fights.ts`.
- **Fight 1's wave comes on turn 2.**
  - Alternatives: a wave only when the room is cleared; three wolves; bigger wolves.
  - Evidence: a wave only when cleared stalled the mason deck. Three wolves left 6 turn-1 wins. Bigger wolves needed
    2.5 times the health and broke Hard's (a).
  - To overrule: `waveTurn` in `content/fights.ts`.
- **A full course may be laid over.**
  - Alternatives: laying over at any time; a noise cap.
  - Evidence: it is the smallest rule that leaves a way out, and the S1 seeds now end.
  - To overrule: `freeBlocks` and `full` in `work.ts`.
- **A snap answers only a card laid this Work.**
  - Alternative: any strike, standing things included.
  - Evidence: Light the Room's deck went from 5% to 50% of Fell acts cleared and Struck Lode's from 5% to 15%; the
    lines did not move.
  - To overrule: `laidNow` in `work.ts` `strike`.
- **A snap meets Guard and carries no Rise.**
  - Alternative: rewrite the rule to say the dark's snap passes Guard, and count Rise in the line.
  - Evidence: the rule's words and the line were the promise players read.
  - To overrule: `SNAP` in `port.ts` and `index.ts` `beforeBlock`.
- **The forecast is a pack export and a session verb, not a contract member.**
  - Alternative: a member of the mechanic contract.
  - Evidence: ask T5-forecast-member already puts the member with the harness, for the shell. The text game needed it
    now.
  - To overrule: delete `forecastWork` from `content/index.ts`.
- **The contract's `read` may answer `{ refused }`.**
  - Alternative: protocol words for the refusal.
  - Evidence: LN32 (3) asks for the module's words.
  - To overrule: revert the type in `mechanic.ts`.
- **The hand's shared reason is said once in a game with no energy.**
  - Alternative: leave "[cannot play: ...]" on every card.
  - Evidence: looker-screen S10. The first game is unchanged because it has energy.
  - To overrule: `sharedReason` in `protocol/src/text.ts`.

## Done

- **LN32 (1).** The Fell is sized, with drafts. Both lines hold at Regular and at Hard on the fork's runner, on 20 dev
  seeds, under the worker lock. No first fight is won on turn 1. A careless row loses the Tor. Before and after are
  reported.
- **LN32 (2).** A full course leaves a way to clear a block, with tests, including the rime case.
- **LN32 (3).** Guard, Rubble, the pieces of the morning and an unknown card are all fixed.
- **LN32 (4).** The text game shows the forecast, and a Work's lines name the card and its block. The order the fight
  asks for can be seen before it is paid for.
- **The lookers' findings.** R3, R5 to R8, R10, F1 to F3, F6, F8, F9, S3, S5, S10, S11, S15 to S21 and S23 are fixed
  at their causes. Two more defects were found and fixed.
- **The record.** Every fork was re-read. The synthesis, the plan's promises and the forks' notes are written back.

## Open, worst first

1. **(2) S9: "The last of them are in" while the noise has told an arrival.** This is the chassis's stage line
   (protocol `stageLines`, core's `fightThrough`). It reads only written waves. A fix needs the chassis to know a risk
   module's told arrivals, which is a contract member. Not done this round.
2. **(1) F11: small lines.**
   - "Starving Wolf: Starving Wolf 1 has 2 Rise." names the foe twice. It is the chassis's status line, and the first
     game's text is pinned to it.
   - A battered wall's "takes 26" stands beside "13 taken by your walls", which counts before the batter.
   - The noise meter has no count.
   - Temper's "edge" is never defined.
3. **(1) S6, S14: the first game's furniture on delve's text screen.** "Scene: ... does nothing", "Window: empty",
   rule numbers, boss numbers, and one-line end screens. This chassis text is shared with the first game's pinned text.
   T7's client draws its own screen.

## Left (routed by LN27 to LN31 and LN33, LN34)

- **A card's tier on its face (F3), and two names for one card after the forge (F7).** Ask T4-tier-word, harness unit
  X4c.
- **The client's forecast.** Ask T5-forecast-member (harness). The source is now `forecastWork`.
- **Graphics and T7.** T5-client-forge, T5-course-screen-r3 and T3-course-screen(-r2); LN33's intro.
- **S22: the forge after a boss.** The run layer: A1 (LN28).
- **A2.** fell-light's and spike-bill's directions (LN29), and the spike decks' clears on the sized Fell. The
  reference player clears the Fell in order (no forge, no rewards) in 67% of acts at Regular and 35% at Hard; it is
  known to be weaker than the model players (LN29 (1)).
- **A3.** Arrivals outgrow long fights (O1): a Temper deck in the first fight dies to its own noise. Also O3 to O6.
  A3 must keep this round's tests (LN30).
- **W1.** T5-wiki-hint and O7.
- **LN34's words standard.** It binds T7, A1, A4, F1 and W1; I held this round's new strings to it.
