# Playtest triage

Runs under `smoke-2026-12-03`: 1. Results come from replaying each log, never from the player's report.

## Results: newcomer, codex gpt-6.2-sol

1 runs, 0 finished, 0 won.

| Run | Seed | Setting | Result | Reported | Act, day | HP | Encounters won/lost | HP lost by encounter | Turns by encounter | Lines | Rejected | Report | Off-limits paths | Done |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| codex-seed-7 | 7 | regular | in progress | unfinished | 1, 1 | 70/70 | 0/0 | 0 | 4 | 13 | 0 | valid | 0 | yes |

## Observations

### wording (1)

#### codex-seed-7, line 3

- Expected: I expected 'you take 5' to mean I lost 5 HP.
- Happened: The Hook was fully blocked. The log still said 'you take 5' and put 'all into Block' in parentheses. My HP stayed at 70.
- The action at line 3: `spend Sweet Talk #7 + Case File #9`
- The game said: "Spent Sweet Talk + Case File: lens, lips, book." "1 on The landlady (1)." "The landlady is filled." "2 on The loose floorboard (2)." "The loose floorboard is filled." "Ragpicker: you take 5 (all into Block)." "Scene: Ragpicker 2 arrives (HP 14)." "Ragpicker 1 has no Exposed." "Turn 2." "You draw Shot of Rye, Gumshoe, Jab, Jab." "Jab and Jab are Paired." "You draw Snoop."

The screen before line 3:

```
Act 1, day 1 (regular). HP 70/70, gold 99, deck 10
Somebody's Been in Her Room, turn 1 (Heat on turn 5)
You: Energy 0, Block 5, Drunk 0, Spend limit 2
Case:
  [now]  1. The landlady: 1 of lips, 0 of 1
         2. The loose floorboard: 2 of lens or book, 0 of 2
         3. Down the stairs: Defeat all enemies, or 3 of boot or key, 0 of 3
Enemies:
  Ragpicker 1: HP 5/14, Block 0, Exposed 1; intends Hook 5
Scene: Dot's Room; intends 1 Ragpicker arrives
Incoming: 5, 0 after Block
Hand:
  Sweet Talk #7 (1) [lips]: Apply 2 Shaken. [cannot play]
  Case File #9 (1) [lens, book]: Draw 2 cards. [cannot play]
  Duck #3 (1) [key]: Gain 5 Block. [cannot play]
Window: empty
Draw pile: 5 (5 unseen). Discard: 2. Exhausted: 0.
Actions:
  1. end turn
  spend 1 to 2 of: Duck #3, Sweet Talk #7, Case File #9 (ends the turn; type "spend A + B" with the cards' names)
```

### missing information (3)

#### codex-seed-7, line 4

- Expected: I expected Snoop's log to say whether its Scry found any cards before it drew.
- Happened: With an empty draw pile, the log went straight to reshuffling and drawing a Duck. I had to check the manual to tell which part of Snoop caused the shuffle.
- The action at line 4: `play Snoop #6`
- The game said: "The discard pile is shuffled into a new draw pile of 5." "You draw Duck."

The screen before line 4:

```
Act 1, day 1 (regular). HP 70/70, gold 99, deck 10
Somebody's Been in Her Room, turn 2 (Heat on turn 5)
You: Energy 3, Block 0, Drunk 0, Spend limit 2
Case:
  [done] 1. The landlady: 1 of lips
  [done] 2. The loose floorboard: 2 of lens or book
  [now]  3. Down the stairs: Defeat all enemies, or 3 of boot or key, 0 of 3
Enemies:
  Ragpicker 1: HP 5/14, Block 0; intends Rags: adds a Bruise to your discard pile
  Ragpicker 2: HP 14/14, Block 0; intends Hook 5
Scene: Dot's Room; does nothing
Incoming: 5, 5 after Block
Hand:
  Shot of Rye #8 (0) [lips]: Gain 1 energy. Drink.
  Gumshoe #10 (1) [lens, key]: Deal 4 damage. Gain 4 Block.
  Jab #2 (1) [boot]: Deal 6 damage. [Paired]
  Jab #1 (1) [boot]: Deal 6 damage. [Paired]
  Snoop #6 (1) [lens]: Scry 3. Draw 1 card.
Window: empty
Draw pile: 0 (0 unseen). Discard: 5. Exhausted: 0.
Actions:
  1. play Shot of Rye #8
  2. play Gumshoe #10 -> Ragpicker 1
  3. play Gumshoe #10 -> Ragpicker 2
  4. play Jab #2 -> Ragpicker 1
  5. play Jab #2 -> Ragpicker 2
  6. play Jab #1 -> Ragpicker 1
  7. play Jab #1 -> Ragpicker 2
  8. play Snoop #6
  9. end turn
  spend 1 to 2 of: Jab #1, Jab #2, Snoop #6, Shot of Rye #8, Gumshoe #10 (ends the turn; type "spend A + B" with the cards' names)
```

#### codex-seed-7, line 7

- Expected: I expected the spend log to name the symbol that went unused.
- Happened: The log listed boot, lens and key, placed two symbols on Down the stairs and said '1 lost.' I inferred from the step that it was lens.
- The action at line 7: `spend Jab #1 + Gumshoe #10`
- The game said: "Spent Gumshoe + Jab: boot, lens, key." "2 on Down the stairs (2)." "1 lost." "Ragpicker: you take 5 (all into Block)." "Turn 3." "You draw Duck, Sweet Talk, Rough Up, Case File." "The discard pile is shuffled into a new draw pile of 6." "You draw Snoop." "Case File and Snoop are Paired."

The screen before line 7:

```
Act 1, day 1 (regular). HP 70/70, gold 99, deck 10
Somebody's Been in Her Room, turn 2 (Heat on turn 5)
You: Energy 0, Block 5, Drunk 0, Spend limit 2
Case:
  [done] 1. The landlady: 1 of lips
  [done] 2. The loose floorboard: 2 of lens or book
  [now]  3. Down the stairs: Defeat all enemies, or 3 of boot or key, 0 of 3
Enemies:
  Ragpicker 2: HP 14/14, Block 0; intends Hook 5
Scene: Dot's Room; does nothing
Incoming: 5, 0 after Block
Hand:
  Shot of Rye #8 (0) [lips]: Gain 1 energy. Drink.
  Gumshoe #10 (1) [lens, key]: Deal 4 damage. Gain 4 Block. [cannot play]
  Jab #1 (1) [boot]: Deal 6 damage. [Paired] [cannot play]
Window: empty
Draw pile: 4 (4 unseen). Discard: 3. Exhausted: 0.
Actions:
  1. play Shot of Rye #8
  2. end turn
  spend 1 to 2 of: Jab #1, Shot of Rye #8, Gumshoe #10 (ends the turn; type "spend A + B" with the cards' names)
```

#### codex-seed-7, line 11

- Expected: I expected the scry actions to tell me which slot would put Jab #1 after Jab #2.
- Happened: The actions only said 'scry: window 0' and 'scry: window 1.' I guessed 1, and the next screen confirmed that it put Jab #1 after Jab #2.
- The action at line 11: `scry: window 1`
- The game said: "Scry reveals Shot of Rye."

The screen before line 11:

```
Act 1, day 1 (regular). HP 70/70, gold 99, deck 10
Somebody's Been in Her Room, turn 3 (Heat on turn 5)
You: Energy 0, Block 0, Drunk 0, Spend limit 2
Case:
  [done] 1. The landlady: 1 of lips
  [done] 2. The loose floorboard: 2 of lens or book
  [now]  3. Down the stairs: Defeat all enemies, or 3 of boot or key, 2 of 3
Enemies:
  Ragpicker 2: HP 5/14, Block 0, Exposed 1; intends Rags: adds a Bruise to your discard pile
Scene: Dot's Room; does nothing
Incoming: 0, 0 after Block
Hand:
  Duck #3 (1) [key]: Gain 5 Block. [cannot play]
  Sweet Talk #7 (1) [lips]: Apply 2 Shaken. [cannot play]
  Case File #9 (1) [lens, book]: Draw 2 cards. [Paired] [cannot play]
Window:
  Jab #2 (1) [boot]: Deal 6 damage.
Draw pile: 4 (3 unseen). Discard: 1. Exhausted: 0.
Scry: place Jab #1 (1) [boot]: Deal 6 damage. (1 more to reveal)
Actions:
  1. scry: window 0
  2. scry: window 1
  3. scry: discard
```

