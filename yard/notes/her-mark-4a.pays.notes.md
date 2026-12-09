# Her Mark 4a, pays: notes

Part: pays (D, R7 with K6, the maintainer's two rulings; keeper of the records and of the rules' text). Branch
`yard-story`, started at 886c1922 (the split) on b1635c50.

## Progress

- 2026-12-09: read the split (sections 0-5), v3 BUILD 0/5/6/7, v2 BUILD R7/K6/section 5 q12, v3 STORY 10.3. Started D.
- D: cause found, fixed in the rule (no number of any enemy or case moved), regression test written; trace recorded
  in a clean scratch checkout of the commit (the shared tree holds seam's unfinished R1 engine edits, which would move
  whole runs). Report below.

## D, the Act 3 stall: what it was and the fix

**Cause.** Rule 182 (`core/src/engine/waves.ts` `checkCleared`) brought an elite's or boss's last wave in again every
time its room was cleared, with no bound. Nothing else in those rooms ends a fight: a cleared elite or boss room is
never passed, the returning wave comes at full HP, and in Ashworth's Mirrors (no Scene pattern) and the Spur nothing
escalates while the player keeps killing it. So the only way out is to fill the case's last steps, and a player who
fights and does not fill them fights for ever. Read on the stalled seeds:

- expert, regular, 1063010 (the trace item), Ashworth's Mirrors at turn 30: *The front gate* and *Defeat Alderman
  Ashworth* filled, *What the glass shows* at 3 of 4 lens or book, *Break it* not open. Every turn the expert kills the
  Guests from Below (two at 26 HP, back each time the last falls) and ends its turn spending nothing; its search scores
  filling the last symbol no better than not (best = second = greedy, 213.6): filling makes the Guests flee (rule 140),
  the cleared room brings two fresh ones (rule 182), and the step's value does not outweigh it in its horizon. HP holds
  at 66.
- The other stalls the census found (below) are the same rooms: greedy regular 1000213 and 1000528 (Ashworth's
  Mirrors), 1001319 and 1001949 (the Spur), all at 51 to 146 returns by turn 150.

It is the rule, not the bots alone: a deck that cannot fill a step (no lens or book left, or every such card dead under
Drunk) has no way to end those fights at all, and the owner's own words for waves were "you can pass just by fighting".

**Fix.** Rule 182 is bounded: the last wave comes in again up to `LAST_WAVE_AGAIN` = 40 times (`core/src/mechanic.ts`,
read by `waves.ts`); a room cleared after that passes the case (rule 181's close, the same pay as cracking it). No enemy,
wave or case number moved; Act 3's content is untouched. The bound is a rule's number, set above play, not a tuning:

- Census (`scratchpad` script `again-census.ts`, the shipped bots, whole runs, a fight past turn 150 called stalled):
  469 runs (greedy 300 Regular and 157 Hard, expert 12), 1,946 elite and boss fights that ended on their own. Returns
  met: 0 in most, 1 to 3 in most of the rest; the longest were 39 (greedy regular 1000234, the Spur, cracked on turn
  80), 32 (expert regular 1063024, the Spur, cracked on turn 34: a trace item), 27, 26 (expert 1063024, Ashworth's
  Mirrors, turn 28: the same trace item), 20, 15, 13, 12. So 40 leaves every fight that ended unchanged, the trace's
  100 recorded items included; a bound of 20 would have moved the trace's 1063024.
- Stalls in the census: greedy regular 4 of 300 (1000213, 1000528, 1001319, 1001949), the expert's 1063010.

**Regression test.** `core/test/engine/waves-182.test.ts`: a deck of ten 0-cost "deal 999 to every enemy" cards with
only boot (it can fill no step of either case) fights Ashworth's Mirrors and the Spur; the last wave comes back exactly
40 times and the next clearing passes the case (victory, way passed). At b1635c50's `waves.ts` both fail: Ashworth's
Mirrors is still in the fight after 2,000 actions, and the Spur ran 138 returns before the player fell.

**Rule text** (bible and content, word for word): 182. "When an elite or boss case's room is cleared and no wave is
left to come, its last wave comes in again, up to 40 times; cleared after that, the case is passed." The wiki's case
pages say "...comes in again each time the room is cleared, up to 40 times (rule 182)." (from the constant). Bible
change log 11.27.

**The manual** was at 11,999 of 12,000; rule 182 adds 9 words. Cut: the Act 1 enemies' opening, "What each enemy does,
exactly where it is fixed and in rough odds where it is random. An intent's number is printed before statuses; in a
fight the screen shows the hit as it will land (rule 47)." became "What each enemy does, with rough odds where it is
random. Numbers are before statuses (rule 47)." (rule 47, quoted above it, says the hit is shown as it lands). 11,985.

**The coverage stalemate** (greedy, `a_truck_off_pier_nine_act3`, seed 7001603) is not this family; it is the
player's, listed for the players unit. The truck has no enemies and no waves (lint 19), so rule 182 never runs; its
Scene, Cold water, hits 10 a turn and 14 once *The cab door* fills. At the cap (turn 569, 22 HP) the door holds 3 of 4
boot or key, Low Blow (boot) is in hand and `endTurn:3` (spend it) is legal, and greedy ends its turn with `endTurn:`
every turn: a one-play policy that will not take a fill that turns the Scene up from 10 to 14, the same refusal T2
shows at the Spur's *Smash the black lamp*. Any player who spends the card ends the case; nothing in the game keeps it
going. Left alone (`packages/players` is not this wave's).

## Asks

1. **To seam: a frame target and a README row for the `tip` tag.** `packages/sim/src/frames.ts` tags a board that
   holds the hot tip's elite `tip` (the lead's `LeadView.tip === true`, open today only, rule 187). Asked:
   `loops/frames.ts` a target `screen:office` + `tip` (needed: no; real play reaches it only when a player fills
   Rosa's tip or The night wire), and its row in `loops/README.md`'s tag table: "`tip`: the board holds the hot tip's
   elite, open today only (rule 187)".
2. **To office: the tip's pin on the map, marked today only.** A lead whose `LeadView.tip === true` is the hot tip's
   elite: open today only, gone if not followed (its `lastDay` is today). If the map's pin or the district's lead
   list shows days left, mark it with the `tip` glyph (`shared/theme/symbols.ts` `SYMBOLS.tip`, a lead card with a
   clock) and the lead card's words: title "Hot tip, today only", line "Followed, it is that elite; let go, that elite
   is lost for the act." (`run/LeadCard.tsx` draws them on the card already). Nothing to do if the pin shows no days.

## Asks done

- seam 3 (a record at R1's commit): the trace and the text digest recorded at 192a6eed + D, in D's commit.
