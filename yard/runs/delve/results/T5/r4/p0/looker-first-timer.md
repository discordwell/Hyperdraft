# T5 r4 p0: looker-first-timer

Stage T5 (probes) of `delve`, round 4, the stage's last look (LN35). My lens is a first-time player who has read
nothing: what is unclear, and what is hidden. I changed no code. The gameplay lane (`yard-trunk-lanes/gameplay`) is at
`e79ffa93f` (checkpoint T5 r3 and the trunk merged in), with a clean tree. This look reads round 3's fixed tree, before
this round's fixer runs.

## The short answers

- **Is the sized Fell a fight worth playing or a chore?** It is worth playing turn by turn: on every turn, the order of
  the row changed the result, and the forecast showed it. It is not a test on Hard for a first-timer who uses the forge.
  I lost 0, 0, 22, 38, 0 and 6 health in the six fights. After each fight I healed 12, and I left Act 1 at 64 of 70.
  The Great Tor fell on turn 2 to one row (96, then 120, on 121 health), and it never landed a hit. The Fell was sized
  with no forge and no rewards. One raise after the first fight (Drive Home to bluesilver, for the 3 ore of one dig) was
  what made the act easy. A3 tunes this (LN30), so it is in Left with the numbers.
- **The words (LN34, LN35 (1)).** Most lines a first-timer reads in Act 1 still break `WORDS.md`. The worst are: the
  metal names in every Work line ("Swing Through fires at bluesilver"), the noise lines, three words for frost, and the
  long card text. The table below lists each line, what a person would say, and where it is written.
- **One new defect, a regression.** After a forge, a row typed with a card's name as the actions list it is refused
  (F1).

## What I did

- I played one Hard run with `pnpm play:session` from Wolves at the Fold through the Great Tor and into Act 2's first
  screen, on dev seed `1005323` (index 760). I used the forecast before every row, as the screen offers. The log has 30
  lines and replays clean ("every hash matches"). It is in `run/notes/T5-r4p0-looker-first-timer/run-1005323/`. A
  number `[N]` below is that log's line.
- I dealt the first hand on 10 more Hard dev seeds (`1005330` to `1005393`, indices 761 to 770). I played the worst of
  them, seed `1005379`, through the first fight with the forecast.
- I played The Stones Get Up, the one Act 1 fight my run skipped, on a scratch copy rewound to `[5]`.
- I printed every card's words from the module's own `cardText`. I read the module's words files for the cause of each
  line.
- I ran no model players, no fork runner and no sim.

## The gate, part by part

The gate reads "each fork has a named measure and direction; at most two forks stay open". A looker closes no fork.
This is the state of the lane now.

- **Each fork has a named measure and direction.** All nine forks in `games/delve/bible/forks.json` have a `measure`, a
  `direction` and a `settled` field.
- **At most two forks stay open.** One fork is open: `spike-bill`, kept as the variant `ring-and-a-half`. Eight are
  closed.
- **What my play bears on.** Nothing in my play argues for reopening a fork in this stage.
  - `won-fight`: over my two runs, the noise told 6 arrivals. The win cancelled 5 of them ("What stirred past the light
    never came."). The one that came in shied from a standing light and died the next turn. Digging cost me no health
    at all. This repeats what T5 r1's players found. It is reopened only through ask T4-won-fight (Left).
  - `dig-price` (forge-cheaper): one dig of 3 ore paid for the raise that won the act (above).

## Is the sized Fell worth playing? The fights, as a first-timer met them

| Fight | Turns | Health lost | What decided it |
|---|---|---|---|
| Wolves at the Fold `[1]`-`[3]` | 3 | 0 | Wall, Cairn, Swing Through, Drive Home: both wolves fell on turn 1 (32, 40). The forecast showed 70/70 against 64/70 for the same cards in another order. The wave's wolf was mop-up. |
| Three Wolves `[6]`-`[8]` | 2 | 0 | Wall, Mattock, Pail of Daylight: one wolf fell and two were turned to stone. Then Swing Through and the forged Drive Home finished it (24, 32). |
| The Bread Store `[10]`-`[12]` | 2 | 22 | The first hand held one hit card. Then Mattock and Drive Home killed both (18, 36). |
| The Ice Cave, elite `[15]`-`[19]` | 4 | 38 | The one real fight. Crush 24 took me to 22 of 70. |
| The Woken Bear `[22]`-`[24]` | 2 | 0 | A wall at salt-iron took the Maul. Then a Pail and Drive Home (10, 48). |
| The Great Tor `[27]`-`[29]` | 2 | 6 | A Pail turned it to stone on turn 1, so no Slam. Its turn 2 was Gather. Read the Grain, Swing Through and Drive Home hit 96 and 120. The only health lost was one snap. |

On the worst first hand of the 11 seeds (`1005379`: no wall, no Drive Home, and the Rubble), the first fight lasted
4 turns, cost 8 health, and healed back to 70.

**Not a chore turn by turn.** Each turn has a real order to find, and the forecast shows its worth. **Not a test on
Hard.** The heal after each fight returns most of the cost. The boss dies before its second hit when Drive Home is
raised once. The noise's bill never lands, because a Fell fight ends before what it told comes in. In the text game,
the one tedious part is comparing rows: each forecast prints 10 to 15 lines, and I read three or four of them a turn.

## Findings, worst first

These are the defects in this lane's own paths. The chassis lines are in Left, for the fixer's one ask (LN35 (2)).

| # | Worst | Finding | How to see it again | Cause |
|---|---|---|---|---|
| F1 | 3 | **After a forge, a row typed as the screen says is refused.** The screen says to "type a row as the actions name one". The actions name the forged card "Drive Home++ #8". A row that names it so is refused: "Drive Home++ #8 is not a card in your hand". The same name alone, as a one-card Work, is taken. So the text game's own instruction fails after the first forge. Round 3's fix for "Pick #9" made a numbered name strict, and that strict match knows only `name` and `name+`. | `run-1005323` at `[7]`: `forecast "Work: Swing Through+ #5 on 2, Drive Home++ #8 on 3"` is refused; `"... Drive Home+ #8 on 3"` is taken. Scratch copies `alt/tw2` and `alt/tw3` show the same in `act`. | `packages/protocol/src/names.ts:218` (`is`: `name` or `name+` only) against core `observe` naming the action `cardOnScreen(name, tier)` ("++") |
| F2 | 2 | **The metal names in the Work's lines are never explained.** Every fire reads "Block 3: Swing Through fires at bluesilver.", "Pail of Daylight fires at bare.", "Drive Home fires at roots-metal.". A newcomer first meets bluesilver as ore in the seam, so "fires at bluesilver" reads as a target. No fight screen says these are tiers, what order they come in, or what a step adds. The card in the hand shows "+" for the same thing. Lines for a card whose tier changes nothing (Cairn, Swing Through, the Pail, Set a Prop) name a metal too. | Every Work, from `[1]` on | `mechanics/course/words.ts:210` (`fireText`). A card's tier on its face is ask T4-tier-word (Left). |
| F3 | 2 | **The noise's lines use the designers' words and hide the carry.** "Noise: o..; the next mark wakes Starving Wolf at noise level 2 (26 health, 2 more a hit)." The dots, a "mark" and how many ore make one are never said. "Something stirs past the light: Starving Wolf at noise level 1 (20 health), in a turn or two after its tell." uses "tell", the design's word, for the line itself. A dig says the same thing twice: "Pick digs 3 ore from the seam; the dark heard it." then "The dark has heard: noise level 1.". At the Great Tor, "Something stirs past the light" opened turn 1 before any dig. The noise of the bear fight carried over, and no line said so. | `[2]`, `[11]`, `[23]`; the Tor's turn 1 at `[27]` | `mechanics/noise/index.ts:288`, `:290`, `:124` (`weightText`), `:146` (`marked`); `mechanics/course/words.ts:183` (`dug`); the act's count (rule `noise.act-count`) has no line at a fight's start |
| F4 | 2 | **Frost has three words.** The intent says "rimes the rightmost free block of the course through your next turn". The Work says "A block of the course freezes.", and names no block. The course line says "4 rime". A person says "freezes" and names the block. | The Stones Get Up, scratch copy `alt/stone` turn 1; the Ice Cave's Breath of Rime `[16]` | `mechanics/course/index.ts:98` (`rimeText`); `words.ts:145` (`rimed`, no block); `words.ts:286` (`blockLine`) |
| F5 | 2 | **A refused forecast drops its reason.** "Work: Set a Prop #13 on 1, Chisel+ #4 on 5" gets only "No forecast: ... cannot be done now.". The same row sent as an action says why: "card #4 is 1 wide: from block 5 it runs past the course's 4 blocks". | `run-1005323` at `[16]` (the Ice Cave, turn 2) | `packages/players/src/forecast.ts:25`: when `forecast()` returns null, no reason is passed on |
| F6 | 2 | **Card text a person would not say.** This list is not complete. **Lampstone:** "On the Fell it keeps its block only for the Work it is laid, then stands beside the course". **Pick and Mattock:** "On the seam's face, dig 4 in place of the rest"; it never says the card hits once the seam is dug out (`[11]`: the second fire hit for 12). **The rares:** "At each Work its number grows by 1, with no top"; "Rings: one noise at every Work, which the dark hears". **Struck Lode:** "one ore is shaken loose into the pack"; "Its ring is that ore falling: one noise, heard as ore is". **Temper:** "edge" is never defined. **Rubble:** "is never laid" twice on one line. **The Rise note:** "Rise adds 1 to each of its owner's hits a stack, for the fight". **Drystone Wall:** "mends 5" adds health past its first 10 (10, then 15, then 7 after a bite of 8, `[2]`), and a reader takes "mends" to stop at full. | The hand on every screen; the rares at `[29]`; the Rise note on `alt/stone` | `mechanics/course/words.ts` `courseText` (`:83`, `:88`, `:89`, `:91`), `junkText` (`:110`), `opText` (`:56`, `:60`); `content/statuses.ts:20` |
| F7 | 1 | **Refusals and the seam line say ids, not cards.** "card #4 is 1 wide: from block 5 it runs past the course's 4 blocks"; "card #3 is 2 wide". The seam line reads "#3, #1, #2 reach it (block 4, the face)". A person would say: "The Mattock and both Picks can dig it from block 4." | `act` of the rows in F5; the Mattock on block 4 in `alt/stone`; the seam line on every screen | `mechanics/course/row.ts:42`-`51`; `words.ts:271` (`faceLine`) |
| F8 | 1 | **The course's screen lines.** The Dark line says "their intents are unread" and "...loses its next move when a light you set down first falls on it", which needs a second reading. The foes line repeats the whole snap clause for each wolf. That clause leaves out that a hit which fells a foe, or turns it to stone, draws no snap. On the Tor, the Pail's 10 drew no snap, and then the Chisel's 12 did (`[28]`). The Work line's example names "Pick #1" and "Chisel #4", which may not be in the hand. | Every Fell screen | `words.ts:295` (`DARK`), `:280` (`foeLine`), `:313` |
| F9 | 1 | **Hidden rules a first-timer met.** (a) Each turn draws two more cards than the course has blocks (rule `course.draw`), so Set a Prop also gave me a card more each turn (7 cards at the Tor's turn 2). No screen says so. (b) Set a Prop's block comes after the Work, so the row that lays it cannot use it, and the card's words do not say so. (c) When the last foe falls, the rest of the row does not fire. A Pick laid right of the killing blow never dug the last ore (`[3]`), and neither the forecast nor the Work said so. | `[3]`, `[16]`, `[28]` | `course.draw` is in no screen line; `opText` `widen`; the forecast and narration print nothing for a card that never fires |

Each of F1, F3, F4 and F5 is a real defect and needs a regression test from the fixer. These are the tests I would expect:
- F1: "a row naming a forged card as the actions name it (Drive Home++ #8) is read as that card".
- F5: "a row the step refuses is not forecast, and the forecast says why".
- F4: "a frost line names its block, in one word".
- F3: "a fight that opens with noise carried from the act says why something stirs".

## The words, line by line (LN34, LN35 (1))

These are the lines I read in Act 1, apart from those already above. "Lane" is who writes the line: delve (this lane),
the chassis (`packages/protocol` or `core`, shared with the first game's pinned text, so an ask to the harness), or A1's
run layer.

| Line as shown | What a person would say | Lane |
|---|---|---|
| "Scene: The Fell; does nothing; then 1 Starving Wolf comes in at the end of the enemy turn (rule 179)" | "Another wolf is coming." | chassis |
| "Clear the room and the fight is passed (rule 181)." beside "The last of them are in: beat the 1 standing to pass the fight (rule 181)." | One line: "Beat the last wolf to win." | chassis (round 3's S9) |
| "Window: empty"; "Exhausted: 2" | No Window line in this game. "Exhausted" lists the Wall and Cairn that stand on the course (`show --all`), because the course keeps standing cards in that pile (`port.ts:34`). A newcomer reads them as spent. | chassis's word |
| "Starving Wolf: you take 8: 0 into Guard, 8 taken by your walls, 0 off your HP." | "Your wall takes the wolf's bite." | chassis |
| "Noonman: you take 11." twice, for two Noonmen | Name which Noonman. | chassis |
| "Starving Wolf: Starving Wolf 3 has 2 Rise."; "Risen Stone 1 gains 8 Guard (8)." | "Wolf 3 howls: its bites hit 2 harder." | chassis (round 3's F11) |
| "intends Gather: gains 10 Guard and 2 Rise" | Rise is met here before any note says what it is. | chassis and delve's note |
| "intends Hesitate"; "just in, does not act this turn (rule 54)" | The course says "loses its next move". Use that one phrase. No rule number. | chassis |
| "The Great Tor 1" | "The Great Tor", since there is only one. | chassis |
| "Drive Home+ is upgraded."; "Pick+ #1: Hit 8" beside "Pick+ #2: Hit 5" | "Drive Home is forged to bluesilver." One mark for two metals cannot be read. | chassis, ask T4-tier-word |
| "Between fights (the choice stays open):" | "You can also forge:" | chassis |
| "Act 1, day 1 (hard)"; "Leads:"; "Open until day 5. Reward: 15 gold and a card. Cold: vanishes."; "It never goes cold, but on day 4 it must be followed (rule 132)."; "Today you can only follow The Ice Cave: on Hard the act's first elite lead must be followed by day 4 (rule 132)."; "the act's midpoint lead must be followed on day 5 if it is still open (rule 120)" | These are the first game's board: days, leads and going cold, with rule numbers, and two screens with one choice (`WORDS.md` 8). The Stones Get Up, "open until day 5", was lost to the day-5 must-follow. | A1 (LN28) |
| "Forecast: ... Nothing is changed; the foes' turn is not in it." | This is plain enough. | players |
| "To see what a Work would do before you pay for it: session forecast --dir D \"Work: ...\"" | This is a command line on the game's screen. It is the text game's interface, so I leave it. | players |
| "Ice-Cave Thing" | It reads like a stand-in name. | delve content |

## Surprises, for T7's checklist (LN31)

1. After the forge, the action list's name for a card was refused in a row (F1).
2. A Pick laid right of the killing blow never fired, so the last ore stayed in the seam (F9 c).
3. Set a Prop gave me a card more each turn, and its block could not be used in the Work it was laid (F9 a, b).
4. A wall's "mends 5" took it past its first health (F6).
5. The Pail's 10 drew no snap from the Tor, but the Chisel's 12 did (F8).
6. "Something stirs past the light" opened the boss fight before I had dug (F3).
7. "Risen Stone 1 turns to stone."

## Done

- I played Act 1 on Hard, Wolves at the Fold through the Great Tor, using the forecast every turn. The log replays
  clean.
- I dealt 10 more first hands and played the worst one through the first fight.
- I played The Stones Get Up on a scratch copy.
- I read every Act 1 card's words, the course's and the noise's screen lines, the forecast, and the reward and forge
  lines against `WORDS.md`.
- I wrote nine findings in this lane's paths, each with how to see it again and its cause.
- I answered whether the sized Fell is worth playing.

## Open

F1 to F9 are open for this round's fixer, worst first: F1, F2, F3, F4, F5, F6, F7, F8, F9. All of them are in this
lane's paths (`games/delve/`, `packages/protocol`, `packages/players`).

## Left

- **For the fixer's one ask to the harness (LN35 (2)).** These are chassis lines shared with the first game's pinned
  text: round 3's stage line, status line and furniture, and also the new lines in the table above. They are
  "Exhausted" holding the things that stand, "you take 8 ... 0 off your HP", the two unnumbered Noonmen, "Hesitate"
  against "loses its next move", "The Great Tor 1", "(rule 54)" and "Between fights (the choice stays open)". I wrote
  no ask: this brief gives me only the report and the notes to write.
- **A3 (LN30), with new numbers.** On Hard, with the forge, a first-timer lost 66 health over the six fights and left
  Act 1 at 64 of 70, and the boss fell on turn 2. Round 3 sized the Fell with no forge and no rewards. The forge after
  fight 1 is what makes the act easy.
- **A2 (LN29).** The reference player's numbers were read with no forge, so they say nothing about this.
- **Ask T4-won-fight (X4c).** The win cancelled 5 of the 6 arrivals the noise told, so the dig was free in every fight.
- **Ask T4-tier-word (X4c).** A card's tier on its face, and the "+" and "++" names.
- **A1 (LN28).** The board's days, leads, going cold and must-follow days, with their rule numbers. The forge after
  the boss (S22).
- **T7.** The forecast on the client (ask T5-forecast-member), and LN33's intro.
