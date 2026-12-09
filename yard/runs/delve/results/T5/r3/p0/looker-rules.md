# T5 r3 p0: looker-rules

Stage T5 (probes) of `delve`, round 3. My lens is the rules and the owner's rows: does the game do what they say? I
read the rules (`docs/yard/delve/mechanic/synthesis.md`), the plan's promises (`bible/plan.ts`), the course and noise
modules, the pack and the fork runner. I played Wolves at the Fold with the bare starter in the text game, measured the
Fell on the fork's own runner on Regular and on Hard, and reproduced S1. I changed no code.

The lane is `yard-trunk-lanes/gameplay` at `a56a87e94` (the T5 r2 checkpoint), with a clean tree. Paths are from its
`yard/` folder unless they start with `docs/`. My scratch scripts are in the session's scratchpad, folder
`t5r3-looker-rules/` (`rules.ts`, `fell.ts`, `hard.ts`, `full.ts`). Each one that plays fights holds one slot of the
worker lock.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** True. All nine forks in `games/delve/bible/forks.json` have a
  `measure` and a `direction`. Two directions are not met at this head:
  - won-fight's direction ends "while a fight with a spike standing can still end". S1 (R1) shows a fight with four
    spikes standing that cannot end.
  - fell-turn's line (a) reads 44.4% on Hard, under its 44.8% (R3). The fork's population plays Regular only.
- **At most two forks stay open.** True. One fork is open: `spike-bill`, as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`).

## The Fell's first minute, read as a first-timer (LN32 (4))

On dev seed 1000213 (Regular), fight 1 opens with this hand: Drystone Wall, Lampstone, Pick, Read the Grain, Swing
Through and Cairn. Each wolf has 16 health and snaps 6. The only way to kill the front wolf on turn 1 is "Cairn on 1,
Swing Through on 2, Pick on 3". A Pick on block 4 digs, because block 4 is the face. That row leaves block 4 to the
Lampstone, which is then laid to the right of the kill. When the Lampstone was built, the back wolf had already become
the front wolf, so it stood in the splinter's light and did not shy. It bit for 8, and no line said why. This hand gives
the kill or the shy, not both. It is a real choice, but nothing on the screen shows it.

Here is each part of the order that the r2 fixer said the fight asks for, and whether it can be seen before Work:

| The order | Seen before Work? |
|---|---|
| The wall before the hits | **Yes.** The foe line says "snaps back 6 at each hit while no wall stands". The wall's card says "When it first fires it stands as a wall". |
| The Cairn leftmost | **In words only.** "Every card to the right gains a tier" is on the card. No card shows what a tier is worth: the hand reads "Pick+ #2: Hit 5", and after a Cairn the Pick hits 8 and digs 3. Section 4.2 (L118) says "any card anywhere shows its next tier's face". |
| The Lampstone before the killing blow | **No.** The Lampstone's card, the dark line and the foe line never say that a light set down makes a night thing in the dark lose its next move. Nothing says that a foe that becomes the front foe after a kill stands in the light and so does not shy. |
| Drive Home last | **Wrongly.** Its words count cards, but the rule counts fires (R6). |
| Against the face's dig | **Yes.** The Pick's words and the seam line show which cards reach the face. |
| The whole row | **No.** The text game prints no forecast. A typed row fires at once (LN32 (4)). |

## The baseline for LN32 (1), before the fixer

I ran fork fell-turn's own population and recorder, arm as decided, on 20 dev seeds: 700 fights. The Regular run
reproduces round 2's numbers exactly. The Hard run copies `record.ts` `fightStart` with the run on Hard and Hard's
Rubble added to every deck. Nothing else changes.

| | (a) order beats random | (b) budget turn | Won | Health lost a fight | Fight 1 won on turn 1 |
|---|---|---|---|---|---|
| The lines (fell-turn, LN32) | at least 44.8% | under 8% | | | none |
| Regular, as the runner plays | 46.8% | 3.4% | 100.0% | 8.2 | 27 of 100 (bare starter 2 of 20) |
| **Hard**, as the owner plays first | **44.4%** | 3.9% | 99.9% | 10.2 | 26 of 100 (bare starter 3 of 20) |
| Fight 1, bare starter, Regular | 65.9% | 0.0% | 100% | 2.1 | |
| Fight 1, bare starter, Hard | 57.8% | 2.2% | 100% | 1.1 | |

On Regular, other fights are also won on turn 1: The Stones Get Up 26 of 100, The Woken Bear 10, Three Wolves 7 and
The Bread Store 1.

**The Great Tor.** The reference player wins 100% with every deck; the bare starter loses 15.6 health and the mason
deck 4.9. On Hard it wins 99.0% and loses 24.2. A careless row (the reference player's own cards each turn, laid in an
order of them taken at random) wins **98%**: the bare starter 100% with 27.1 health lost, edge and mason 95%. LN32
asks that a careless row lose the Tor. It almost never does.

## Findings

| # | Worst | Finding | Where | How to see it again |
|---|---|---|---|---|
| R1 | 4 | **S1 still happens at this head: a full course has one action, and the fight never ends.** The cause, in the rules: four ringing spikes make 4 noise a Work, which passes a mark (every 3 noise) at every Work. So one arrival comes every Work for ever, each 30% of base health heavier for each level. The Fold's mend grows with no top, so Wren cannot fall. No block is free, so no edge can be laid and Temper's tiers reach nothing. Only a drystone wall that breaks, or a Topple laid to its right, frees a built thing's block. The one end left, a cleared room (2.13), never comes. The only row offered is "Work an empty course", even when five things stand. This breaks won-fight's direction. | `mechanics/course/work.ts` (`freeBlocks`, `topple`); `mechanics/noise/index.ts` (`turnEnd`, `weightOf`); rule 2.13 | `full.ts 1000185` and `full.ts 1000199`: fight 8, the starter plus the twelve other kinds at slate, the reference player. The course is full by turn 5 and turn 4, and one row is offered from then on. At turn 120 the foes have 211/1,055/1,421 and 466/2,345/2,375 health, and Wren is unchanged. Seed 1000213 kept a block free and won on turn 7. |
| R2 | 3 | **The Fell is a walkover (LN32 (1)).** The careless row wins the Tor 98%. 27 of 100 first fights are won on turn 1. | `content/foes.ts` `FOES` (the Fell), `RESIZE` | The baseline above, from `fell.ts`. |
| R3 | 3 | **The first minute is measured on Regular with no Rubble, but the owner plays Hard first.** On Hard, line (a) reads 44.4%, under 44.8%. `fightStart` hardcodes `difficulty: "regular"` and never adds `hardJunk`. So the fork's job, `first-minute.test.ts` and the soak test all read a game the owner does not play first. | `players/record.ts` `fightStart`; `test/helpers/first-minute.ts` | `hard.ts`. The test should report Hard beside Regular, or the runner should take a difficulty. |
| R4 | 3 | **The order the first fight asks for cannot all be seen before it is paid for (LN32 (4)).** See the table above. The shy and a tier's worth are on no card or line. On seed 1000213, the kill pushes the Lampstone right of the kill, and the back wolf does not shy. | `mechanics/course/words.ts` (`courseText` for `light`; `DARK.fell`; `foeLine`); the hand's card text at one tier | Seed 1000213, turn 1: "Work: Cairn+ #7 on 1, Swing Through+ #5 on 2, Pick+ #2 on 3, Lampstone+ #10 on 4". The log says "Starving Wolf: you take 8." with no shy line. |
| R5 | 2 | **A snap from a foe in the Fell's dark passes Guard. Rule `course.snaps` says the snap "meets her Guard".** `beforeBlock` treats any hit from an unlit enemy on the Fell as unseen, and the snap is such a hit. This shows in the Fell's mason deck (it holds a Brace) and in fell-light's brace-for-lamp control. | `mechanics/course/index.ts` `beforeBlock` (`unseen`); `port.ts` `snap` | `rules.ts` A, on fight 1: Brace, then Chisel on the back wolf: the snap is 6, absorbed 0. Brace, then Pick on the front wolf: absorbed 6. |
| R6 | 2 | **Drive Home's words count cards; the rule counts fires.** The card says "5 more for each card fired before it this Work", and so does section 3's table. Promise 25, rule 2.4 and the module count each fire, so a card fired twice counts twice. | `mechanics/course/words.ts` `opText` (`follow`); synthesis section 3 | `rules.ts` B: Swing Through, then Pick, then Drive Home on the Tor hits for 20. The words give 15. |
| R7 | 2 | **A snap carries Rise, but the foe line still says "snaps back 6".** A wolf with Rise 2 snaps 8. Howl gives Rise 2, and every Fell arrival at noise level 2 or more carries Rise. The intent line includes Rise; the snap number does not. | `words.ts` `foeLine` (`snapsOf`); `port.ts` `snap` (core `dealHit` with the foe as attacker) | `rules.ts` C. |
| R8 | 2 | **The forecast's source holds fires and tiers only.** Rule 2.3 also asks the face to show what a dig would take, and the rim to show what this row's noise would wake. Promise 3 asks the forecast to say that an empty next block does nothing: a Swing Through before an empty block shows as fired, and nothing more. The first fight's order turns on snaps and the shy, which a list of fires cannot show. LN32 (4) puts the forecast in the text game. | `mechanics/course/forecast.ts`; `test/probes-r2.test.ts` F3 ("says so by showing one fire each") | `rules.ts` D: Swing Through on 1, block 2 empty, Pick on 3 gives two fires and no mark on the Swing. |
| R9 | 2 | **LN32 (3)'s words are all still present, and the Work's lines name nothing.** "You: Block 0" and "after Block" are still shown. "Flag set: *delve_warmth*" is still printed (`protocol/src/narrate.ts:433`). A row that names a card not in the hand reads "unknown command". The snap reads "You take 6." with no foe named, and a build reads "A card stands on the course." with no card or block named. I did not see Rubble again: my Hard seed's first hand held none. | as listed | Seed 1000213's session, and "Work: Pick+ #99 on 1". |
| R10 | 1 | **The synthesis lags the module.** Section 2, the rules as a player reads them, has no snap rule; it is only in the opening, section 3's starter paragraph and 16.2 row 24. Neither 2.8 nor 2.11 says what a snap does against Guard. Section 9's example still uses a starter with Braces, and a drystone wall that lies flat and keeps its block (the arm fell-turn closed against), with no mark. A1 writes `rules.json` from these rules. | `docs/yard/delve/mechanic/synthesis.md` 2.8, 2.11, 9 | Read them against `mechanics/course/index.ts` `RULES`. |

What holds, checked in play or in code: Drive Home counts every fire to its left, standing things included. A wall to
the left of the hits stops every snap. A foe that the hit fells, or turns to stone, does not snap. A Lampstone laid
left of the killing blow shies a night thing in the dark, as the r1 F4 rule says. A wall that leaves goes to the
discard pile through core's `toDiscard`. `value.ts` reads a standing thing's place and gives nothing for a Lampstone
beside the course. There are no open asks to gameplay.

## What the rules hold this round's fixes to

- **Sizing the Fell (LN32 (1)).** Report every line on Regular and on Hard. On Hard, (a) is already under its line.
  Name the careless player that the Tor is measured against. The owner's rows rule out the safer arm for safety's
  sake. L11 asks for competing drafts of a contested choice (health against hits, the Tor alone, the snap's size),
  each measured on the runner.
- **S1 (LN32 (2)).** The fix must not lower a spike's upside (LN20 (3); spike-bill's direction, P1). It must be a rule
  a player can read. Its test should hold won-fight's clause: a fight with spikes standing can still end. Several ways
  could work (a card that takes down a built thing, a full course's Work that frees a block, a cap on what one Work's
  noise wakes), so L11 asks for drafts.
- **The snap against Guard (R5).** Either the module or the rule text changes. Whichever it is, 2.8 and 2.11 should say
  it.
- **The forecast (LN32 (4)).** Show all of what 2.3 names, and make an effect that falls on nothing explicit.

## Promises play broke, from this look

- Promise 3 and rule 2.3: nothing shows a block's fire, a dig's take, or this row's noise before Work (R8).
- won-fight's direction: a fight with spikes standing cannot end (R1).
- fell-turn's line (a) on Hard: 44.4% (R3).
- Rule `course.snaps`: a snap from the dark does not meet Guard (R5).
- Promise 25 holds in the module, but the card's words state it wrongly (R6).

## Done, and open

Done:
- Read the rules, the promises, both modules, the forecast, the pack and the fork runner.
- Played fight 1 with the bare starter as a first-timer, and answered LN32 (4)'s question part by part.
- Measured the Fell before any fix on the fork's runner, 20 dev seeds, Regular and Hard, under the worker lock. The
  measures include first fights won on turn 1 and the Tor against a careless row.
- Reproduced S1 at this head and named its cause in the rules.
- Wrote R1 to R10, each with where it shows and how to see it again.
- The scratchpad is shared between sessions. My first write there overwrote the r2 fixer's scratch probe
  `probe/fell.ts`. Its numbers are in its report, and I reproduced them.

Open, worst first. Each item is this stage's to fix; I fixed nothing.
1. R1: S1, a full course's fight that never ends (LN32 (2)).
2. R2 and R3: the Fell walkover, and the first minute measured on Regular only (LN32 (1)).
3. R4 and R8: the first fight's order is not visible before Work, and the forecast's source is too thin (LN32 (4)).
4. R5, R6 and R7: the snap and Drive Home, where the words or the module do not match the rules.
5. R9: LN32 (3)'s words.
6. R10: the synthesis.

Left, a later stage's work by LN27 to LN31, and not reopened:
- Asks T4-won-fight, T4-mend-enemy, T4-tier-word and T5-contract-members (harness unit X4c). A card's tier on its face
  waits on T4-tier-word.
- T5-client-forge, T5-course-screen-r3 and T3-course-screen(-r2) are for graphics and T7. T5-forecast-member is the
  harness's. T5-wiki-hint is W1's.
- The closed forks read again on the fixed tree are A2's (LN29 (2)). fell-light's direction holds in no arm.
  spike-bill's run in order is also A2's (LN29 (3)).
- O1, O3, O4, O5 and O6 are A3's and A6's. O2 is A2's. O7 is W1's. A3 must keep the first minute's lines (LN30).
- The game's own run layer is A1's (LN28).
- Not checked by me: the Salt's and the Hall's rules in play, and whole runs.
