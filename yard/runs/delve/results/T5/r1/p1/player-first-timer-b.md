# T5 r1 probes: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `delve` (The Buried Sun), the draft pack in the gameplay lane, Hard.

## What I read and played

- **No front page exists yet.** The manifest names no wiki or manual. A new player is shown the title, the hook ("Somebody buried the sun, and the night will not end until you dig it back up.") and the text game's screens. I read those and nothing else before playing. The late notes are required reading, and they describe the course, so this seat was not fully blind.
- **Run 1**, seed 1003524 (dev pool, index 503), `--hard`: one whole run, 71 log lines and 48 Works. It was lost on turn 4 of the Act 2 boss, Maren on the Salt Stair. Session folder: `run/notes/T5-r1p1-player-first-timer-b/run1/`.
- **Run 2**, the same seed: the first three Fell fights again with the Lampstone laid where run 1 laid the wall. I stopped it after line 11 on purpose. Folder: `run/notes/T5-r1p1-player-first-timer-b/run2/`.
- The turn-by-turn log, with what I did on each Work and why, is in `run/notes/T5-r1p1-player-first-timer-b.md`. Line numbers below are `[N]` from run 1 unless marked "run2".
- I read `forks.json` and the job's results (`jobs/T5/r1/p0/`) only after play, so the play stayed first-timer.
- Model runs started: 0. I played myself through `pnpm play:session`.

## Run 1 at a glance

| Fight | Act | Foes | Turns | HP start to end | Note |
|---|---|---|---|---|---|
| Wolves at the Fold | 1 | 2 wolves | 3 | 70 to 64 | wall laid turn 1 |
| Three Wolves | 1 | 3 wolves | 4 | 70 to 51 | dug the seam whole |
| The Stones Get Up | 1 | Risen Stone 36 | 3 | 63 to 59 | first forge raise before it |
| The Bread Store | 1 | 2 Noonmen | 4 | 70 to 66 | Set a Prop |
| The Woken Bear | 1 | Bear 47 + a told wolf | 5 | 70 to 55 | Topple finished the Bear |
| The Great Tor (boss) | 1 | 143 + a told wolf | 4 | 67 to 65 | Temper: Mattock 50, then 90 |
| Salt-Eels | 2 | 2 eels, 3 more came in | 5 | 70 to 34 | two Tempers: 54s, then 74s |
| Road-Crawlers | 2 | 3 crawlers, Ravenous | 3 | 46 to 3 | 50 incoming on turn 1 |
| The Shell-Beast | 2 | 100 + a told eel | 4 | 15 to 15 | |
| Watch on the Shelf | 2 | 2 Stair Watch + eel | 4 | 27 to 1 | Pail of Daylight held HP 1 |
| The Sea Serpent (elite) | 2 | 248 + a level-2 eel | 5 | 13 to 13 | no relic paid |
| Maren (boss) | 2 | 413, summons, 2 eels | 4 | 25 to 0 | Break 34 at HP 3 |

Each won fight healed up to 12. No rest, shop or other way to heal was offered ("0 days off left" all run). Gold reached 364 with nothing to buy.

## Mechanic actions used (run 1, from the log)

- **Work:** 48. Cards laid: 139. Pick 27, Chisel 19, Mattock 17, Brace 17, Drystone Wall 11, Temper 11, Set a Prop 8, Swing Through 7, Sledge 6, Read the Grain 5, Lampstone 4 (all in Act 2), Pail of Daylight 3, Topple 2, Dazzle 2.
- **Dig:** 8 digs for 21 ore: 18 of the Fell's 24 and 3 of the Salt's 36.
- **Spike rings:** 40 noise marks from Temper. Noise reached level 4 in Maren's fight.
- **Forge:** 4 raises: Mattock 12/4 to 18/6, Wall 10/5 to 16/8, Temper (no visible change), Pick 5/2 to 8/3. At least 10 ore sat unspent from Act 1 day 4 to Act 2 day 2.

## Surprises (expected one thing, the rules gave another)

1. **The light has a hidden effect** (run2 [1], [6]). The Lampstone says "Stands. Every foe is lit." On its first Work the log says "A night thing shies from the light and loses its next move.", once for each night thing. In run 1 I never laid it in the Fell because its card gave no reason to.
2. **Only one card per Work is offered** ([0]). The Actions list shows only `Work: <card> on <block>`. Laying several cards needs the key form from the line "Work: endTurn:<card>@<block>,... left to right, blocks counted from 0". The course and the actions count blocks from 1. My guess in the screen's own words, "Work: Drystone Wall+ #9 on 1, Chisel+ #4 on 2, ...", was rejected.
3. **The forge's raises are listed but not allowed** ([23]). The screen shows "Between fights (does not end the day): Raise Sledge #12 to slate: 4 bluesilver ore", but the only action is "follow The Woken Bear". "Raise Sledge #12 to slate (4 bluesilver ore)" was rejected. After that, the forge did not come back until Act 2 day 2 ([41]). The act boss and the next act start with no visit to the forge.
4. **The elite paid no relic** ([66]). The Sea Serpent's lead said "Reward: 30 gold, a relic and a card". It paid 30 gold and a card. `show --all` lists "Relics: none".
5. **The row stops at the fight's end** ([15], [29]). The face is always the rightmost block, so a Pick on the face never digs on a Work that wins. The log does not say so.
6. **A prop resolves after the cards to its right** ([21]). Set a Prop was on block 2. "The course gains a block" was logged after the Pick on block 4 had dug. I expected left to right.
7. **Walls take double from some hits** ([33], [71]). "A wall took 16 ... you take 13: 8 taken before Block" and "A wall took 10 ... you take 34: 5 taken before Block". No intent says so.
8. **Tiers have no fixed size** ([1], [33], [45], [71]). The Pick+ ladder was 5, 8, 12, 24, 34, 54, 74 (at +0, +1, +2, +3, +4, +6, +8). Dazzle at +1 stayed at 4. Sledge at +8 hit every foe for 130. Brace takes a tier from Read the Grain (9) but never from Temper ([51], [33]): "edge" means a card that hits, and no text says so.
9. **Noise carries over unpredictably** ([22] to [24], [47] to [49], but not [40] to [44]). "What stirred past the light never came." ends a fight, then the same arrival comes in the next fight. After the Eels fight ended at level 3, the next fight started at level 0.
10. **A closed fight came back as a new lead** ([10], [16]). "New lead: Wolves at the Fold" could not be followed. A day later: "“Wolves at the Fold” is gone: its case is already closed."
11. **Incoming does not count the wall the same way every time** ([2] against [64]). "Incoming: 10, 0 after Block" with Block 0 counted the wall's coming mend. "Incoming: 19, 19 after Block" with a wall at 8 that mends 8 counted nothing. At HP 3 that number decided my turn.

That is 11 surprises against the `front-page.surprises` advisory in `yard/harness/targets.ts`. The count is high partly because no front page exists yet.

## Rules I had to read twice

- "Work: endTurn:<card>@<block>,... blocks counted from 0" beside "1 free | 2 free | 3 free | 4 free (the face)".
- "[cannot play: a card is laid on the course and fires when you Work (rule course.width)]" is printed on every card in hand. It reads as an error, and it names a rule that is never shown.
- "Noise: oo. on the face; the next mark wakes Starving Wolf at noise level 1 (16 health)." I worked out the marks, levels and their reset only by digging.
- "Temper: ... every edge to the right fires that many tiers higher. Rings." "edge" and "Rings" are never defined.
- "Today you can only follow The Woken Bear: the act's midpoint lead must be followed on day 11 if it is still open (rule 120)" beside "on day 5 it must be followed" ([23]). Again at [60]: "by day 10 (rule 132)" against "on day 5".
- "The last of them are in: beat the 1 standing" while "Something stirs past the light ..." is on the same screen ([8], [33]).
- "Exhausted: 1" while the Drystone Wall stands on the course ([1]).
- Hand "Mattock+ #3" and Actions "Mattock++ #3" ([12] onward). The same mismatch for the Wall and Pick after a raise.

## Where a first-timer is lost

- **The cost of a card is never shown.** Width is the only cost in this game. The hand, the rewards and the deck list never show it. I learned Mattock is 2 wide and Sledge 3 wide only from which blocks the Actions list allowed ([1], [5]).
- **Ore is never counted.** Nothing shows how much ore I hold: not the board, the fight screen or the summary. The forge's lines appear when I can afford a raise and vanish when I cannot.
- **A raise's result is not shown before buying it.** After [42], "Temper+ #16" reads word for word like "Temper #17".
- **The run layer uses another game's words.** "Hints: boot", "Cold: vanishes", "(red pencil)", "its case is already closed", "0 days off left". LN8 asks for this game's own layer between fights.
- **Unstated numbers:** the hand size (course length plus 2, seen at [21] and [62]) and the heal after a win (up to 12).

## Turns where one choice was plainly the only one

- [57]: HP 17 against 32 incoming, with no guard card in hand. Killing a Stair Watch was the only line that lived (HP 1 after).
- [58]: HP 1. Wall plus Pail of Daylight was the only safe line: the Pail stoned the eel and the wall took the Watch.
- [70]: HP 3 against 30. Wall, Pail, Brace, Brace: the only line that could survive even if the Pail failed.
- [71]: no line survived. Maren's Break 34 alone beat my wall (10) plus my HP (3), and I had no guard card in hand.
- [27]: Mattock plus Topple did 18 + 8 = 26, exactly the Woken Bear's health. No other hand killed it that turn.

## What felt strong, what felt flat

- **Strong:** Temper. Act 1's boss (143) fell on turn 4 to a 90-damage Mattock ([34]). Two Tempers made a 1-wide Pick hit 74 by turn 5 ([40]). A Sledge at +8 hit every foe for 130 ([71]). This is power that pops.
- **Strong:** a flat Drystone Wall stands again on each Work for 5 (8 after a raise) from one block. It was my guard in every Fell fight.
- **Strong:** Pail of Daylight. Stoning every night thing for a turn saved the run twice ([58], [64]).
- **Flat:** the Lampstone in the Fell (never laid in run 1), Dazzle (4 damage), Brace behind a standing wall (its 6 Block went unused at [25]) and Topple (it spent my wall for 8 to 16).
- **The difficulty curve is uneven.** Act 1 ended at full HP. Act 2's second fight (Road-Crawlers, 50 incoming on turn 1, the foes unlit and Ravenous) took me from 46 to 3. With no rest and 12 healed a fight, I stayed between 1 and 27 HP for the rest of the act.

## The forks: which arm my play favours

Each fork's measure and direction are in `yard/games/delve/bible/forks.json`; I did not change them. My play cannot read the job's measures (order against random, budget-turn share), so each line below is what my own turns show. The job's number is given beside it where it bears on that.

- **fell-turn: flat-wall-leaves (weak).** 7 of my 23 Fell Works were plain budget turns, with the order free once the wall stood at block 1: [2], [3], [6], [7], [9], [19], [26]. Almost every turn where order mattered did so because of the face or a Chisel tier ([1], [13], [14], [15], [25], [29]), not the flat wall. A flat wall that keeps its block was my Fell turn every time ([2], [7], [14], [20], [27]: "A flat wall stands again"). The job also favours flat-wall-leaves: highest order-beats-random (16.3%) and lowest budget share (24.6%). No arm reaches under 8%.
- **fell-light: lamp-free.** Run 1 never laid the light in the Fell. It was in hand on turn 1 of 5 Fell fights, and the wall always won the block. In run 2 the light laid on turn 1 stopped 3 wolf moves ([1], [6]). Across the two wolf fights it lost about the same health as the wall (26 against 25), and it kept the wall in the deck. Against Noonmen it stopped nothing: on the first turn I lost 18 against run 1's 2 (run2 [11]). The block cost is what kept a first-timer from ever laying it. The job agrees: lamp-free is the only arm where the light loses less health than both controls (-1.19 and -0.92).
- **spike-bill: ring-and-a-half.** Temper's noise bill was real and late. 40 rings over the run brought level-2 and level-3 eels into Maren's fight ([68] to [71]) and a carried eel into the Watch fight ([56]). Even so, I took Temper every time it was offered, because its upside dwarfed the bill. A 2-wide spike would cost a block on every turn of a 4-to-5-block course, which is a cut to the upside. Ring-and-a-half keeps the upside whole and doubles Temper's bill in the job (26.9 against 13.85).
- **walls: guard-first.** At [25] Brace's 6 Block went unused because "A wall took 15" first. With Block first, the wall would have stood another turn. In the job, guard-first raises the share of turns a wall stands (47% against 37%), and the mason deck's fights stay about as long (7.66 turns against 7.61).
- **won-fight: as-decided, the only arm.** I made no free dig on a winning turn. Two digs were lost to the row stopping ([15], [29]). The loss is silent: say it on screen.
- **seam-pay: as-decided.** Partial digs paid, at 4 ore a raise: [1] 2 of 4, [13] 2 of 4, [28] 2 of 4. I dug the seam whole 3 times, in part 4 times and not at all in 5 fights. Pays-whole would have made [1], [13] and [28] worth nothing.
- **course-length: as-decided (5 blocks in the Salt).** With 2 Tempers, a Lampstone and a wall standing I needed props to have room ([50], [62], [68]). On 4 blocks I would have had one free block. The job agrees on both of its measures for the Salt.
- **draw: as-decided (blocks plus 2).** The hand never ran short. A prop's extra card was part of its worth ([62]: 9 cards on 7 blocks). Fixed five would leave 6 and 7 blocks unfilled.
- **dig-price: forge-cheaper.** In the Fell I dug 75% of the ore, because a raise at 4 ore was a 50% jump. In the Salt I dug 8%: every level of noise brought a 50-to-110-health eel, and my health was low. The job finds the same split: the Salt's best price is ore-none at the current forge price, against ore-twice (44%) at forge-cheaper. Forge-cheaper is the arm where the Salt's dig is sometimes right.

## The gate, part by part

"Each fork has a named measure and direction": all nine forks in `forks.json` have both. I read them after play and judged none of them. "At most two forks stay open": closing forks is the referee's and the closer's job, not a player's. My reading for each fork is in the section above, for them to weigh.

## Done and open

Done: one whole run on Hard to its loss in Act 2, a same-seed probe of the light on 3 Fell fights, every surprise quoted with its line, and each of the nine forks read against my turns.

Open:
- 11 surprises against the front-page surprise advisory. Most are text the screen does not show (a card's width, ore held, what light does, tier sizes, what "edge" and "Rings" mean). A front page and those screen lines would remove most of them.
- The defects listed in my result's `found` have no regression tests: this seat changes no code. The triage and the fixer own the tests.
- Act 3 (the Noon Hall) was not reached, so its course length and dig were not played.
- Run 2 is unfinished by choice, at line 11.
