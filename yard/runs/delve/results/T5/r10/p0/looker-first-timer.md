# T5 r10 p0: looker-first-timer

Stage T5 (probes) of `delve`, round 10, a look-fix round. My lens is a first-time player who has read nothing: what is
unclear, and what is hidden. I changed no code. The gameplay lane (`yard-trunk-lanes/gameplay`) is at `82671b52a`
(checkpoint T5 r9 with the trunk merged in), with a clean tree. This look reads round 9's fixed tree: the new first
hand, the mended search, the Fold's strike-whole, and the words of round 9's F5 to F8.

## The short answers

- **Temper still breaks the game with no plan, and now from one forged edge.** In run 1 I forged the Mattock after the
  first fight, as any player does, and took Temper at the Ice Cave. The bear died on turn 2 to one Mattock (70), the
  Great Tor on turn 3 to one Mattock (150), and Act 2's first fight on turn 3. The first-hand rule dealt Temper into
  every one of those fights. The gate passes at 1.2 and cannot see it (F1).
- **The screen says a fight ends while it also says a foe is coming.** "The last of them are in: beat the 1 standing"
  stands beside "A Lake Eel (65 health) is coming. It gets here next turn." Clearing the room did win, and the eel
  "never came". The chassis has the right line, but delve's noise module does not state what it has told (F2).
- **The Fold's words do not say that the Fold is not one of the drystone walls it counts,** nor what a second Fold
  still does. This bears on LN111 (F3).
- **Act 1 is a fight worth playing on Hard,** and the road a first-timer gets is luck. Run 1 met Temper and a Cairn; run
  2 met Drive Home in the first reward and three Cairns after. Both won Act 1, the first with 13 HP lost to the Tor and
  the second with 5. The order of the row decided most turns.
- **Round 9's fixes read true in play** (listed below).

## What I did

- **Run 1:** Hard, dev seed `1006373` (index 910), 45 log lines. I won Act 1 and Act 2's first fight.
- **Run 2:** Hard, dev seed `1006380` (index 911), 40 log lines. I won Act 1 and Act 2's first fight.
- I used the forecast before most rows. I printed every card's words at stone and bluesilver, and the Mattock's and the
  Pick's at every tier, from the module's own `cardText`.
- I read `init` (`mechanics/course/index.ts`), `work.ts` `foldNow` and `wallFires`, `standing.ts` `foldSteps`, and
  `core/src/observe.ts` `fightThroughView`, to name the cause of what I met.
- I ran no model players, no fork runner, no sim and no gate. The gate's last verdict at this head is `pass`, 1.2,
  22 cards examined (`run/verdicts/T5.json`). Its top four are Light the Room, the Cairn, the Drystone Wall and Read the
  Grain.

Scratch: `yard-trunk-lanes/delve/scratch/T5/r10/p0/looker-first-timer/`. It holds `run1/`, `run2/`, the raw screens
(`run1.out.txt`, `run2.out.txt`), the forecasts (`run1.forecasts.txt`, `run2.forecasts.txt`), `cards.out.txt` and
`mattock.ts`. `R1[N]` and `R2[N]` below are the driver's log lines.

## The two runs

| Fight | Run 1 | Run 2 |
|---|---|---|
| Wolves at the Door | won t8, lost 5 | won t5, lost 0 |
| 2nd | Under the Floor, won t5, lost 28 | Walking Rocks, won t3, lost 4 |
| 3rd | Walking Rocks, won t3, lost 0 | Three Wolves, won t3, lost 0 |
| The Ice Cave (elite) | won t7, lost 0 | won t3, lost 10 |
| Bear in the Hill | won **t2**, lost 8: one Mattock for 70 | won t2, lost 0: Drive Home for 48 |
| The Great Tor | won **t3**, lost 13: one Mattock for 150 | won t6, lost 5: Drive Home for 48, three times |
| Act 2: Out of the Lake | won t3, lost 12 | won t8, lost 0 |

What I took:
- **Run 1:** Muffle, Set a Prop, the Cairn, Temper, Swing Through and Light the Room. I forged the Mattock, the wall,
  the Chisel and a Pick.
- **Run 2:** Drive Home, a Cairn, a Cairn, Read the Grain, a Cairn and Raise the Fold. I never forged: ore stayed at 2.

## Findings, worst first

| # | Worst | Finding | How to see it again | Cause |
|---|---|---|---|---|
| F1 | 3 | **Temper breaks the game from one forged edge, with no plan.** In Act 1 the forge offers only the starter's cards, and its first raise makes an edge bluesilver. Temper lifts each edge laid in a Work 2 tiers when one of them is bluesilver or better. A bluesilver Mattock 2 tiers up lands on roots-metal, the ladder's jump: 26 at lake-iron, 50 at roots-metal, 70 at roots-metal +1. Then: "Mattock fires 3 tiers up, at roots-metal +1. Woken Bear 1 takes 70." (R1[37], turn 2), and "Mattock fires 7 tiers up, at roots-metal +5. The Great Tor 1 takes 150" (R1[41], turn 3). Act 2: "Chisel fires 3 tiers up ... takes 34" twice, then "Pick fires 5 tiers up ... takes 44" (R1[44]), and "Chisel fires 7 tiers up ... takes 74" (R1[45]). Its only arrangement is to lay Temper once. The first-hand rule then deals it first in every fight, because the deck holds a worked edge (R1[35], [38], [42]). This is r9's F2, wider: r9 needed two worked edges. LN44: "it just kind of happens". | Run 1 from R1[33] (the Pick forged, Temper taken) to R1[45] | Temper's count is the edges at bluesilver or better laid in the Work (`standing.ts` `temperTiers`; `isWorked`), and the forge's first raise in every run makes one. The gate reads cards at the starter's tier: ask `T5-strength-tier` (harness, open). The tuning is A2's: ask `T5-smith-forge` (open). |
| F2 | 2 | **The stage lines say the fight ends while a foe is told to come.** The screen shows "Clear the room and the fight is won." and "The last of them are in: beat the 1 standing to win the fight." beside "A Lake Eel (65 health, each hit 2 harder) is coming. It gets here next turn." (R2[39]; also R1[1] with a wolf). Killing the last eel won: "What stirred in the dark never came. Fight won on turn 8." (R2[40]). The eel line does not say it comes only if the room still stands. A newcomer cannot tell whether that eel must be beaten. | R2[38] to [40] | `games/delve/mechanics/noise/index.ts` states no `coming` member. Core `observe.ts` `fightThroughView` reads `mechComing`, and with it the chassis prints its own true line: "Beat the 1 standing to win the fight before the one told comes in." LN38 asks the noise module to state `coming` (placed at A1). Ask `T5-chassis-text` is closed by harness HH. The fix is in this lane's paths. |
| F3 | 2 | **The Fold's words leave open whether the Fold is one of the drystone walls it counts.** It "stays on its block as a wall", and "gains more with more drystone walls on the course: 5 more with two". With the Fold and one Drystone Wall standing, a newcomer sees two walls. The play said one: the wall built under the Fold hit 8 (its own bluesilver mend), and the Fold mended 8, with no "more" (R2[33], [34]). "If two of these stand, only one counts" hides what a second Fold still does. It is a wall that mends and hits, it holds a block a drystone wall would hold, it adds nothing to the count, it lies flat in place of breaking, and Topple does not throw it. A player who lays a second Fold thinks he is adding a wall. This is LN111's first theory, as the words show it. | R2[32] to [34]; the Fold's words | `standing.ts` `foldSteps` counts `fedCount(c, data, "wall")`, the cards whose `feeds` is `wall`; the Fold's card (`kinds.ts` line 61) has none. `words.ts` `foldMend` says "drystone walls" and never "besides it". |
| F4 | 1 | **Temper's "if one of them is" does not say which edges.** "Each Pick, Mattock, Sledge or Chisel you lay fires 2 tiers up if one of them is bluesilver or better". A newcomer can read "them" as the deck's edges. It means the edges laid in the same Work, those to the right of the lifted card included: the Chisel laid on block 5 lifted the Mattock on block 3, and then never fired (R1[41]). A stone Pick laid alone is not lifted (the forecast before R1[37]). A person would say "if one of the edges you lay this Work is bluesilver or better". | Temper's words; R1[41] | `mechanics/course/words.ts`, Temper's count sentence |
| F5 | 1 | **Drive Home's words name a card the game has not shown.** "Each Cairn standing on the course makes it hit harder" was offered at the first fight's reward in run 2 (R2[5]) and at the second in run 1 (R1[16]), before any Cairn was met. Without a Cairn it is a Pick that cannot dig. WORDS.md: a newcomer who has seen only what the game has shown understands it. | R2[5], R1[16] | `words.ts` `hitStanding`; the pool offers the road's scaler before its kind |
| F6 | 1 | **A hidden foe's move is named, but Incoming does not count it.** Digger 2 reads "intent hidden" with "Moves: Strike (next), ...". Incoming reads "10, 10 after your Guard and walls, and what the hidden intents bring" (R1[11]): it counts Digger 1's Strike 10 and leaves out Digger 2's, though the screen names it. 20 came in, and 4 got through to me (R1[12]). A person would say "the Digger in the dark will Strike for 10". | R1[11] to [12] | The chassis's intent and Incoming lines (`packages/protocol/src/text.ts`), beside LN94's first move shown: an ask to the harness |

The real defects that need a regression test from the fixer:
- **F2:** "a fight with a told arrival and no wave to come prints 'before the one told comes in', never 'The last of
  them are in'" (the noise module's `coming`).
- **F3, F4, F5:** a words test on the Fold's, Temper's and Drive Home's text.

F1 is the band and A2's tuning, not a unit test. F6 is the chassis's.

## What reads true now (round 9's fixes, met in play)

- **The first hand:** no light first against one foe on the meadow. The Lampstone came into Walking Rocks only by the
  shuffle (R1[19], R2[7]; `init`'s `lightsNothing`). The Fold came with a wall (R2[32]).
- **Every hit names its foe:** "Hit the front foe for 5."
- **The ladder goes on past the top:** "... roots-metal, then roots-metal +1 and on."
- **The forge says its limit:** "raises a card one tier, as high as the ore's own metal".
- **The seam says when ore is yours:** "4 dug this fight, yours when the fight is won".
- **The meadow's dark paragraph** is gone from one-foe fights (Walking Rocks, the bear, the Tor).
- **The boss's day goes straight to its fight:** "Three Wolves goes cold and is gone. A fight begins: The Great Tor."
  (R1[38]).
- **Muffle and Set a Prop do what they say:** "Pick takes 2 ore quietly" (R1[13]); "The course gains a block" and one
  more card drawn (R1[20]).
- **A Temper with nothing to lift says so:** "Temper on block 2: no Pick, Mattock, Sledge or Chisel is to its right for
  it to change." (R1[39]).

## The forks, from my play

I close no fork. Where my play bears on one:
- **temper-step (two-a-step):** one worked edge gave 2 tiers, and the jump to roots-metal. The Tor fell on Temper's
  third Work in run 1 (F1). LN74 welcomes a rare first-turn kill. This one needed no arranging.
- **mason-blow (strike-whole):** under the Fold, a wall built with one drystone wall standing hit for its own mend
  alone (R2[33]). The whole step pays from the second drystone wall, and the words do not say the Fold is not one (F3).
- **fell-turn and the first minute:** on the meadow the order still decided the turn: a wall before a hit stops the
  wolves' snaps, a light before the hidden foes, and a Chisel before the card it lifts. This is information only (LN110).

## Left

These are other stages' items, or chassis lines, met again. I filed no ask: this brief gives me only the report and
the notes to write.
- **A1 (LN28, LN38, LN40, LN46):**
  - the leads board, with "Cold: vanishes";
  - the one-choice days 4 and 5 (R1[24], [34]; R2[16], [21]);
  - "intends Hesitate" where the light says "loses its next move" (R1[1]);
  - "Exhausted: 5" counting what stands on and beside the course (R2[35]);
  - gold with no use: 289 and 304 unspent after Act 1;
  - F2's `coming` member, if the fixer does not take it.
- **A4 (LN45 (3)):** the elite pays 30 gold to a fight's 15, and gold buys nothing. The Ice Cave's card offer was
  no better than a plain fight's (R2[20]: Lampstone, Drive Home, Read the Grain).
- **A3 (ask `T5-pool-copies`):** starter copies are still offered: "Brace, Muffle, Pick" (R1[8]); "Cairn, Burst the
  Vein, Brace" (R2[15]).
- **A3 (LN88):** the starter's Lampstone holds a hand place in the meadow's one-foe fights when the shuffle deals it.
- **Chassis, for the harness:**
  - "Lake Eel 1 has no Ravenous." (ask `T5-status-zero`, open);
  - "you take nothing of 8: 0 into Guard, 8 taken by your walls" (ask `T5-take-partial`, open);
  - Turn 1 tells one wolf twice: "At the end of the enemy turn 1 Starving Wolf comes in." and "Clear the room and 1
    Starving Wolf comes in."
- **A2 (ask `T5-smith-forge`):** Temper's tuning (F1).

## Done

- Played two Hard runs as a first-timer, each through Act 1 and Act 2's first fight. Run 1 played the smith by accident
  and run 2 played the cairn road, then took the Fold.
- Read every card's words at two tiers, and the edges' numbers at nine tiers, against WORDS.md.
- Found each finding's cause in the module or the chassis.
- Wrote six findings, each with where it shows and its cause.

## Open

F1 to F6 are open for this round's fixer, worst first.
- F1 waits on ask `T5-strength-tier` (band `bold.far-stronger`, which passes and cannot see it), and its tuning on ask
  `T5-smith-forge` (A2).
- F2, F3, F4 and F5 are in this lane's paths (`games/delve/`). F2 is also placed at A1 by LN38.
- F6 is a chassis line, an ask to the harness.
