# Her Mark 5, Act 3 on Hard: working notes

Appended as the step goes. The read is `her-mark-5-read.md`, Act 2's step `her-mark-5.act2.notes.md`; the changes table
`her-mark-5-changes.tsv`. Scratch tools and every arm's rows: `yard-hm-scratch/tune/` (outside the repository), this
step's arms under `out/a3-*`.

## Method

- The reference: the sim's expert as shipped at 432a3185b (T2 with `policy/run-policy.json`, `restLow` 120), Hard, dev
  seeds, whole runs with run logs kept. Arms pair by seed (`pair.py`), fight probes by board (`fightprobe.ts`,
  `fpair.py`); 95% intervals, normal, paired.
- Base arms run from a frozen copy of the packages (`tune/snap.sh <name>`: `snap-<name>/yard/packages`, the scratch
  tools beside it pointed at the copy), so an edit in the worktree never reaches a base arm still to start. `q.py` is
  the queue (3 processes at load 12 or more, else 6).
- The machine at 03:00: load 30 to 38.

## The plan (the read's step 2, in order)

1. The player first: it must open the beat it can win (the stall in front of a harder beat).
2. The owner's rule for a fight nobody finishes: what repeats costs more.
3. A last boss that threatens a built deck, won through its ending's steps.
4. Act 3's enemies grow for the built deck.
5. The Ball: read, no change planned.

## 1. The player: the stall in front of a harder beat

- **The baseline** (03:00, running): the reference as shipped, Hard, dev[0..200), whole runs, logs kept (`out/a3-base`,
  `jobs-a3-base*.txt`; snapshot `snap-a3base` at 432a3185b). At 26 runs: the house passed by rule 182's 41st return on
  3 of 6 boards (Grit 299 to 414 at its end), cut at the 100-turn fence on 1 (dev 1000297), cracked on 2; the Mirrors
  passed by returns on 1 (dev 1000143, turn 56, Grit 539).
- **Two causes in the leaf (code read, then probed):**
  1. A beat's onOpen arrivals are not on the track. `eval.ts` prices the enemies a step's own fill brings as if on the
     board (`fillArrivals`, bots-leaf 2026-12-03, for this very defect: "with them left out, filling such a step read as
     a loss of their HP"), but rule 183's beat `onOpen` came later (story v2 R4) and the leaf never read it. The house
     is the one case with one: the rite's last fill opens beat 2, whose onOpen summons Ashworth (286 HP on Hard), so the
     fill read as -176 (0.6 a point plus 4) against a step's +14.
  2. A filled step (14) is worth less than a turn of Grit (2 a stack) gained on enemies that come back (rule 182): at
     the Mirrors each fill sends the Guests off, the room clears and two fresh ones come, so the leaf kept farming.
- **Probe, logged boards (measured, a3probe.ts: replay with the snapshot, play with the worktree):**

  | Board | As played (base) | onOpen priced | onOpen + stepFilled 40 |
  |---|---|---|---|
  | dev 1000017 house | cracked, 24 turns, 18 to 3 HP | cracked, 7 turns, 18 to 13 | |
  | dev 1000297 house | cut at 101 turns | cut at 101 (Grit 392, 34 returns) | cracked, 13 turns, no HP lost |
  | dev 1000143 Mirrors | passed, 56 turns, Grit 539 | (no onOpen there: as played) | cracked, 8 turns |
  | dev 1000297 Mirrors | cracked, 8 turns, 17 HP | cracked, 8 turns, 14 HP | cracked, 9 turns |

  The house needs both; the Mirrors needs the second. Changed both in `eval.ts` (stepFilled 14 to 40).
- **Behaviour test** `packages/sim/test/opens-the-beat.test.ts`: the house board of dev 1000297 and the Mirrors board of
  dev 1000143, dealt again from their builds (`fightState` now takes an act and a kit), two deals each; the expert must
  crack each (the house by turn 20, the Mirrors by 15). Red on the old player: the house cut at turn 61 on all three
  deals (Grit 240, 22 to 24 returns; `a3stall.ts` under the snapshot).
- Fast tests after the player change (core and sim, one worker): 707 of 711 pass. The determinism lint caught float
  math in the rule's first draft (fixed: `mulBps`). The behaviour digest's sampled-flags count and the text digest's
  sample (greedy Regular 1063010, greedy Hard 1063052) moved with the play, as they must: re-recorded at the end.

## 2. The owner's rule for a fight nobody finishes: what repeats costs more

- **Built as the first game's own number** (`Tuning.lastWaveGrows`, core's `bringIn` reads it; absent in every other
  game, so their rule 182 is unchanged): each time an elite's or boss's last wave comes in again, each of its enemies
  comes with `grit` Grit for every time the wave came before, and with the health it came with the time before times
  `healthBps`. Noir states it at no growth (Grit 0, x1) so an override can name it; the probes set it.
- Why it is the enemies that grow, and their health with their Grit: rule 54 (the owner, BRIEF 5.8) keeps a returning
  wave from acting in the enemy turn after it comes, so a deck that kills it every turn is never hit, and Grit alone
  on the returns never reaches the player. Health that compounds outgrows any deck's damage in a few returns; then
  the returns act, with the Grit they came with. Rule 140 (a Tenant leaves when any step fills) is the answer the
  game already gives: fill a step and the grown Guests go back into the dark before they act.
- How often returns happen today (the baseline's first 33 runs, elite and boss fights, the last wave's comings
  counting its first): Act 1 never past the first; Act 2 elites 13 of 44 fights at 2 to 5, Sluice Gate Nine 9 of 26 at 2
  to 6; Act 3 elites 43 of 48 at 2 or more (12 at 6 or more), the house 13 of 15 at 3 or more. So the rule touches Act 2
  a little and Act 3 much; Act 2's part is read in its own probe.
- **First form, disproved (measured, 04:00, partial: 10 houses and 12 Mirrors of the baseline's boards, the fixed
  player, paired):** growth by every return the wave made before. The fixed player still meets many returns while it
  works the steps (a Grit deck kills each Guest the moment it comes, and every fill sends the Guests off and clears the
  room: the house cracked in 16 turns at 13 returns on dev 1000143), so the growth fell on the right play. Health x1.25
  and 2 Grit a return: house deaths 10% to 60% (+50 points [+17, +83]), 21.5 turns (+11.3); x1.5: 70%, 23 turns;
  the Mirrors x1.5: deaths 0 to 33% (+33 [+5, +61]). A rule that kills the player who works the case punishes the
  steps, the opposite of the owner's rule. Rows: `out/probe-a3B-oldrule`.
- **The form kept:** the growth counts only the returns in a row with no step filled between (`WaveState.again`: the
  streak, and the steps filled when it last came). A return after a fill comes as the wave first came. What repeats is
  a return the player bought with kills alone; filling a step is the case moving, and resets it.

## Battery 1: the player fix and the rule on the house's and the Mirrors' boards (measured, 03:58 to 04:17)

The baseline's first 57 runs (dev[0..57)), every house and Mirrors board (42 and 44), played by the fixed player
(onOpen priced, stepFilled 40) under no growth and under the rule as kept (2 Grit, x1.5 a return in a row), paired by
board (`out/probe-a3B`); the as-built play is each run's own logged fight.

| | As built (the logged play) | Fixed player | Fixed player and the rule |
|---|---|---|---|
| House: turns, mean (median) | 38.5 (41) | 10.1 (10) | 9.9 (10) |
| House: how it ended | 16 cracked, 23 passed by returns, 2 cut, 1 lost | 41 cracked, 1 lost | 41 cracked, 1 lost |
| House: HP lost, mean (median) | 5.4 | 3.0 (0) | 3.0 (0) |
| Mirrors: turns, mean (median) | 22.0 (9) | 7.5 (8) | 7.5 (8) |
| Mirrors: how it ended | 38 cracked, 6 passed by returns | 44 cracked | 44 cracked |
| Mirrors: HP lost, mean (median) | 6.6 | 5.1 (3) | 5.1 (3) |

- Fixed player against the as-built play, paired (turns, the HP scales differ by the case's heal): the house -28.4 turns
  [-35.5, -21.3], the Mirrors -14.6 [-21.7, -7.5]. No house is passed by returns; Ashworth comes out in every house.
- The rule against no growth, the fixed player: the house -0.21 turns [-0.60, +0.17], -0.05 HP [-0.14, +0.05]; the
  Mirrors +0.05 turns [-0.04, +0.13], 0 HP. The player who works the case never meets it.
- **What the house is with the stall gone (the read's item 3's cause, now measured on the right play):** 3.0 HP mean,
  median 0, 1 death in 42 (the run that came in at 3 HP), 10 turns. The rite takes turns 1 to about 5 and is where the
  HP goes (the Ushers and the glass); Ashworth comes through, sits out the enemy turn after he arrives (rule 54), acts
  once or twice and falls (beat 2 lasts 2 to 5 turns); on the every-elite kit (bell, candle and chant, 36 of 42 houses; the other 6 are bell, candle, chalk and bell, chant, chalk)
  every one of his special actions is answered and becomes a 6. He threatens nobody.
- **Written (04:10 to 04:25):** `Tuning.lastWaveGrows` set to 2 Grit and x1.5 in `content-noir/src/economy.ts`; rule
  182's text in `wiki/rules.ts` and the bible: "Each time it comes in again with no step filled since it last came, its
  enemies come with 2 more Grit and half again the health of the time before; otherwise as it first came." The wiki's
  elite and boss pages say it on the last wave (`wiki/src/cases.ts`: "stronger each time no step has filled in between"),
  and the "how it differs" page's line, through the words table (`words.json`, key `wiki.differ.different[5].text`,
  applied by `tools/words/apply.ts`): "Elites and bosses never run out: each time you clear the room, their last wave comes
  back, stronger each time if you have filled no step since it last came." (The line was not false; it was incomplete.)
  The entry's `old` now holds the line the game showed before, so the tool could place it.
- The manual went to 12,028 words with the rule's sentence; back to 11,916 by the device wave c used: a glossary line
  past 17 words (was 18) points to its rule (Piece, Profile, Scene, Street case, Trait, Wild, Window). `pnpm wiki:check`
  passes; the rules data re-extracted from the bible.
- **Regression test** `core/test/engine/waves-182.test.ts`: the chassis's bound read on the game without the growth (a
  deck that only fights passes both rooms after 40 returns, as before); with the first game's growth, at Ashworth's
  Mirrors that deck meets the k-th return in a row at 26 x 1.5^k with 2k Grit and the fight ends, the player beaten,
  long before 40 returns; and a step filled between two returns brings the next one back as the wave first came.
- `node tools/words/bible.ts` (W12) wrote two duplicate lines into `games/four-dollars/bible/told.ts` (Dunne's and
  Hale's lines twice) though no scene's words changed; not kept (a defect of the tool for the maintainer: it appends a
  scene's lines when they are already there).
- Committed 28ff59c47 and pushed (the player fix, the rule, their texts and tests; the trace and digests wait for the
  step's last change).

## 3. A last boss that threatens

**Battery 2, his numbers grown (measured, partial: 14 house boards of 42, stopped as its answer was plain; the fixed
player, the rule on, paired against the house as built; `out/probe-a3H-numbers`).** As built here: 1.8 HP mean, 1 death.

| Arm | HP lost, B-A | Deaths |
|---|---|---|
| Ashworth 260 to 420 HP | +1.4 [-0.5, +3.3] (turns +1.2) | 1 of 14 |
| His hits: Glass Edge 24, Make You Look 14, the answered actions 14 | +1.2 [-0.7, +3.1] | 2 |
| The glass keeps reaching after he comes through (7, every other turn) | +1.0 [-0.8, +2.8] | 2 |
| 360 HP, 20/12/10, the glass 10 and kept | +3.9 [+1.5, +6.3] | 2 |
| 420 HP, 24/14/14, the glass 12 and kept | +5.6 [+3.1, +8.2] | 2 |
| 500 HP, 28/16/16, the glass 14 and kept | +9.8 [+4.3, +15.3] | 5 (+28.6 points [+4.0, +53.1]) |

Disproved as the lever: numbers alone. Twice his health and twice his hits add under 10 HP, and the deaths they add
are the boards that came in low. Why: Ashworth comes through the glass during the player's turn, so rule 54 keeps him
out of the enemy turn that follows; a built deck (Grit 50 to 125 in the house) fells him in the two or three turns
after, so he acts once or twice; and a hit the size of a deck's Block (the reference lays 20 to 40 a turn by then) is
blocked. What a built deck cannot block or race is a cost that runs on by itself while the rite is worked: the
analogue of Hale's turn 2, which kills by landing before the deck is set up.

**The rule on the grinder (measured, 04:15 to 04:40, `out/probe-a3G`).** The old leaf (the shipped expert before the
player fix: it farms what comes back) on the 33 boards where the baseline did not crack the house or the Mirrors,
under the rule as kept, against its own logged fight (the old leaf with no growth plays as built):

| | As built (no growth) | The rule (the same player) |
|---|---|---|
| House, 16 boards | 14 passed by 40 returns, 1 cut at 100 turns, 1 lost; 51.8 turns | 15 cracked, 1 lost (came in at 3 HP); 25.9 turns |
| Mirrors, 17 boards | 5 passed by returns; 32.1 turns | 17 cracked; 9.6 turns |

Even the player that farms ends every fight through the steps: the returns it buys with kills alone grow until the
leaf prices them as worse than a fill, and a fill sends them back as they first came. No fight cut, none passed by
returns. With the fixed player the rule is never met (battery 1). This is the owner's rule at work: the fight comes to
an end one way or the other, and the case's steps are the way it ends well.

**Battery 2b, the glass that cuts (measured, partial: 14 house boards, the fixed player, the rule on, paired against
the house as built; `out/probe-a3H2`).** Theory: Ashworth acts from turn 1 behind the glass (the read's first
candidate, BRIEF 5.29 "maybe he's like a slow burn"), with a cost Block cannot stop: the glass's reach, every other turn
of the rite, leaves Bleeding (unblockable, it runs down a stack a turn). Its answer is the rite worked fast: once the
glass opens it stops reaching.

| Arm | HP lost, B-A | Deaths (of 14) | Turns, B-A |
|---|---|---|---|
| As built (here) | 1.9 mean, median 0 | 1 | 10.2 |
| The glass's reach 7 and 3 Bleeding | +15.1 [+10.9, +19.4] | 5 (+28.6 points [+4.0, +53.1]) | -1.7 [-3.1, -0.3] |
| Ashworth's Glass Edge with 3 Bleeding | +1.0 [-0.1, +2.1] | 1 | 0 |
| Both, and Ashworth 360 HP, Glass Edge 18, answered 10 | +16.4 [+12.1, +20.7] | 5 | -1.9 |
| As the last, with 5 Bleeding each | +31.5 [+22.3, +40.7] | 10 (+64.3 [+38.2, +90.3]) | -3.2 |

The glass's Bleeding is the lever; Ashworth's own numbers add nothing past it. With 3, decks that come in at 36 to 70
HP lose 6 to 29 and live, and every death came in at 27 or less: an HP check spread over the rite, the shape Hale has in
Act 2. Every kit meets it (no piece answers the house itself), so the every-elite run still finds a fight. Next: the
same on Act 3's grown enemies, at 2 and 3 Bleeding, and Act 3's fights under growth.

## 4. Act 3's enemies grow for the built deck

**Battery 3a (measured, partial: 88 of Act 3's other fights' boards, the fixed player and the rule, paired;
`out/probe-a3F`).** Act 3's regulars (Lamplighter, Masked Guest, Usher, Chorister, Dead Man, Faceless Guest, Pale
Crawler) and two of its elites (Honoria Vail, the County Recorder) at 1.25 their health and hits, rounded; Graves is
left as he is, as the read asked (the Mirrors' length was the stall's, now gone).

- All boards: +4.35 HP a fight [+2.72, +5.97], +0.25 turns [+0.06, +0.44], deaths 0 to 2 of 84 (+2.4 points [-0.9,
  +5.7]). By case (B-A, HP): the Ball +5.4 [+1.3, +9.6], the Reading Room +4.2 [+1.1, +7.3] (2 deaths of 11), Every
  Death +4.8 [+1.6, +8.1], the Choir +4.2 [-0.5, +8.9], the Mirrors +3.4 [-0.2, +7.1] (their Lamplighters, Masked
  Guest and Guests), the Lamplighters' Round +4.6 [-0.7, +9.9].
- So a quarter more puts Act 3's fights over Act 2's for the built deck (the baseline's won runs: an ordinary fight
  5.9 HP in Act 2, 6.1 in Act 3, turns 4.36 and 4.31), and over Act 3's seven or so fights before the house it is about
  30 HP the deck no longer brings to the house: the act's growth and the house's threat compound.

**Battery 3b (measured, partial: 15 house boards, under the growth; `out/probe-a3H3`).** The glass's 3 Bleeding: +19.8
HP [+13.0, +26.6], deaths 1 to 5 of 14; 2 Bleeding: +9.2 [+6.1, +12.3], deaths 1 to 2. Fight-level, the deck coming in
as it did with no growth before the house. Next: Act 3 whole, from each run's first Act 3 board, so the HP the act takes
reaches the house (24 runs, `out/probe-a3A2`).

**Act 3 whole, first read (measured, partial: 12 runs of the 24, from each run's first Act 3 board to the run's end,
the fixed player and the rule, paired; `out/probe-a3A2`).**

| Arm | Act 3 survived | Deaths | The house: HP lost mean (median), deaths |
|---|---|---|---|
| As built | 10 of 12 | the Reading Room 2 | 0.6 (0), 0 of 10 |
| The glass's 3 Bleeding | 10 of 12 | the Reading Room 2 | 13.4 (13), 0 of 10, met at 44 HP |
| A quarter more health and hits, and the glass's 2 Bleeding | 6 of 12 (-33 points [-61, -5]) | the Reading Room 4, Every Death 1, a street case 1 | 6.3 (6), 0 of 6 |
| A quarter more, and 3 Bleeding | 5 of 12 (-42 [-71, -13]) | as above and the house 1 | 13.0 (15), 1 of 6 |

A quarter more health and hits is far too strong as a whole: the midpoint (the Reading Room, forced, with its Ushers,
Lamplighters and the reading lamps' Guest) goes from 2 to 4 deaths in 12 and Act 3's elites from 4.1 to 11.3 HP a
fight; the act would be decided before the house. Not kept. The owner's words are about health ("enemies gain
significantly in health over each act"); the next read grows health alone, by a fifth, with the glass at 2 and 3.

**Act 3 whole, second read (measured, 19 of the 24 runs, paired; `out/probe-a3A3`).** Health alone up a fifth on
Act 3's regulars and Vail and the Recorder (Graves as he is), with the glass at 3 or 2 Bleeding:

| Arm | Act 3 survived | Deaths | The house |
|---|---|---|---|
| As built (the fixed player, the rule) | 17 of 19 (89.5%) | the Reading Room 2 | met 17 at 42.1 HP; 4.9 HP lost (median 0); no death; 9.2 turns |
| A fifth more health, the glass 3 Bleeding | 14 of 19 (73.7%; -15.8 points [-32.6, +1.1]) | the Reading Room 4, a street case 1 | met 14 at 44.1; 16.0 (median 15), +10.9 [+3.8, +18.1]; no death; 10.3 turns |
| A fifth more health, the glass 2 Bleeding | 14 of 19 | as above | 7.1 (median 6), +2.1 [-1.8, +5.9] |

Health growth lengthens Act 3's fights and costs the built deck more across the act; the house at 3 Bleeding costs a
deck that comes in at 44 HP about 16, kills none of them, and is not yet the act's largest share of deaths (the
midpoint is). Bleeding's cost grows with its square (a stack of n bleeds n, n-1, ... 1: n(n+1)/2 a cut, two or three cuts
a rite): 2 gave +2, 3 gave +11 to +15, 5 gave +31. The pick for the whole-run read is 4 (about +25 at the house for a
deck that comes in at 44: in the boss band's 28 to 35 for the decks that come in lower, deaths among those under about
30), with health up a fifth. Read next as whole runs, base against all of it, on confirm seeds.

## The house won through its ending's steps (question 10's story half)

- **Why beating everyone won it before this step:** the house's only enemies before the glass opens are its two Ushers
  and the Faceless Guests (the last wave). Ashworth is not in the room until the rite's last step fills (beat 2's
  onOpen brings him). Rule 182 brought the Guests back each time the room was cleared, up to 40 times, and then passed
  the case, which closes as a crack does. So a deck that killed 82 Guests and never finished the rite won the run
  without ever meeting Ashworth, and the close then said "Ashworth came apart like an old coat. I opened every window
  and came back through the glass." The expert did exactly this in 23 of 42 houses (it priced the fill that brings
  Ashworth at his health and held it back).
- **What the story wants:** STORY v3 5.3 is a rite, then Ashworth behind the glass, then the way back: "Augie works the
  ritual while the house's men fight", then "Together: Defeat Corwin Ashworth and Open the windows", then *Back through
  the glass*, and the close narrates those steps. A pass by returns tells an ending that did not happen. The story wants
  the steps.
- **What makes the steps the reason it ends well (not a ban on the other way):** refusing them now costs, twice over.
  The returns a player buys with kills alone grow (rule 182's growth: 2 Grit and x1.5 health a return in a row), so
  grinding the Guests ends in a loss well before 40; and the glass cuts every other turn of the rite (4 Bleeding), so a
  slow rite bleeds. Working the rite fast pays: the glass stops reaching once it opens, and each fill sends the grown
  Guests back as they first came (rule 140 with the growth's reset). Passing by fighting stays in the rules.

## 1b. A second player defect, found with the glass: Bleeding priced at a flat 1.5 a stack

- **Found (measured, one board; `a3trace.ts`):** the behaviour test's house board (dev 1000297's deck, at full health,
  dealt on 1000298) under the glass's 4 Bleeding: the expert filled three rite steps by turn 4 and then held *Light the
  candle* at 1 of 2 from turn 5 to turn 9 with a lens or a wild in hand every turn (Jimmy, Inside Man, Snoop, Low Blow,
  Stakeout, Gumshoe), while the glass's cuts stacked to 9 Bleeding, and bled out at turn 11. The fill brings Ashworth
  (on the track since the first fix) and also sends the Guests off, which clears the room and brings a fresh pair (rule
  182, reset by the fill): about 45 more enemy health than the leaf's one-turn view of waiting. Waiting cost the bleed,
  which the leaf priced at 1.5 a stack: 9 Bleeding, 45 HP still to take, read as 13.5.
- **Cause and fix (`eval.ts` `playerBleed`):** the player's Bleeding is priced by what it will still take before the case
  ends (n, n - 1, ... over the case's turns left, at least the next), 1 as an HP is; the other statuses stay a stack
  each. Same board, same deal: the candle filled on turn 5, Ashworth out, the house won at 31 HP. Elsewhere the price
  barely moves: the Act 1 razor's 2 Bleeding read 3 before and 3 now; the Crawlers' 1 reads 1 against 1.5.
- **Test:** `opens-the-beat.soak.test.ts`'s house case now asks that the rite be done (the first beat filled) by turn 10
  and the fight be over by turn 20, won or lost, never passed by returns; the board is dealt at full health so it reads
  the player's choice, not the glass's toll. Red on the leaf before this fix: the rite never finished on the second deal
  (the candle held four turns, dead at turn 11).
- **What it means for the readings before it:** battery 2b and the two Act 3 reads ran on the leaf with this defect, so
  the house costs there are an upper bound (a slow rite bleeds more). The whole-run confirm read runs on the fixed leaf
  (`snap-final2`); its base arm is the shipped expert as before.

## Questions 8 and 11 (BUILD v2 section 5), Act 3's part

8. **Graves at the Mirrors.** As built and as the reference played it (dev[0..57), 44 Mirrors): 22.0 turns mean (median
   9, P90 59), 6 of 44 passed by rule 182's returns, 6.6 HP; on Regular, run seed 1000052 (dev 7), cut at 101 turns (HT's
   board, reproduced at 432a3185b). **Why a deck could not break him:** it could; the player would not. Each fill sends
   the Faceless Guests back into the dark (rule 140), the room clears and rule 182 brings two fresh ones, so the old leaf
   (a fill worth 14, a turn of Grit gained on what comes back worth more) farmed the returns: Grit 539 on turn 56 at dev
   1000143, 798 at Regular 1000052. **What a strong person does:** fills *Look in the mirror* and *Break it*; the Guests
   go each time a step fills and the fresh pair sits out its first enemy turn (rule 54), so they never strike. That is
   what the fixed player does: 44 of 44 cracked, 7.5 turns (median 8, P90 9), 5.1 HP (median 3), no death; the Regular
   board cracked by turn 15 (the behaviour test). **A rule that makes the fight end for anyone:** rule 182's growth (a
   return in a row with no step filled comes with 2 more Grit and half again the health): the old leaf itself then
   cracks 17 of 17 Mirrors it had farmed, in 9.6 turns (32.1 before). Graves's numbers are untouched. Inside the elite
   band's turns (5 to 6) by two, and far under its HP (14 to 21) for a built deck; the Mirrors' Lamplighters, Masked
   Guest and Guests grow with Act 3 (+3.4 HP there, measured at a quarter more).
11. **The Ball.** Serve the papers starts at 3 (8 runs of 44) or 4 (36): every run carries three exhibits, and Act 2's
    pin adds one in most. 4.5 turns, 4.2 HP mean (3.4 at a start of 4, 7.9 at 3), passed by fighting in 35 of 44: the
    ballroom is fought through either way. With no exhibits it is no wall (the read's probe on 21 boards: +0.3 turns
    [-0.1, +0.8], no death). No change; whether the papers should be served is a design call for Serve the papers' words,
    not a number.

## The whole run, confirmed (measured, confirm[0..40), Hard, whole runs, paired by seed; 05:33 to 06:50, load 20 to 224)

A: the reference as shipped at 432a3185b (`snap-a3base`). B: this step's game and player (`snap-final2`: the leaf's two
fixes, rule 182's growth, the glass's 4 Bleeding, Act 3's health a fifth more). Rows: `out/a3c-base`, `out/a3c-final2`.
(A first B arm, on the leaf before the Bleeding fix, was stopped at 8 runs: `out/a3c-final-v1`.)

| | A | B | B-A [95%] |
|---|---|---|---|
| Runs won | 65.0% | 47.5% [32.9, 62.5] | -17.5 points [-34.5, -0.5] |
| Reached Act 3 | 72.5% | 67.5% | -5.0 [-17.1, +7.1] |
| HP at Hale (pairs reaching him) | 43.3 | 43.6 | +0.3 [-3.3, +3.8] |
| Hale won, given met | 82.9% | 77.1% | -5.7 [-19.5, +8.1] |
| HP at the house | 49.0 | 36.7 | -12.4 [-17.7, -7.0] |
| The house won, given met | 100% | 69.6% | -30.4 [-49.7, -11.2] |

- **Act 3 (B):** survived 19 of 27 (70.4% [52, 84]; A 89.7%); deaths: the house 7, the Reading Room 1. The house is
  the act's largest share of deaths (7 of 8). Act 1 97.5% and Act 2 69.2% (A 74.4%): Acts 1 and 2 unmoved within the
  interval (reached Act 3 -5.0 [-17.1, +7.1]).
- **The house (B):** 26 met at 34.0 HP mean; 7 deaths (26.9%; the boss band 24%), every one came in at 4 to 22 HP and
  died in 2 to 5 turns; the 19 won lasted 9.2 turns (median 9; band 9 to 10) and cost 20.5 HP (median 14). All 19 won
  cracked through the steps; none passed by returns (A: 18 of 27 passed by returns, 39.9 turns, 7.0 HP, Grit 297 at
  the end).
- **Act 3's fights (B):** ordinary 4.5 turns, 6.7 HP (median 4); elites 7.9 turns, 7.5 HP (median 7, A 5.5 and 2), no
  death; the Mirrors 7.7 turns (A 23.5, 8 passed by returns and 1 cut), all cracked.
- **enemies.grow-by-act (B, won runs' ordinary fights):** cost 4.2, 5.5, 5.0 HP and turns 3.45, 4.37, 4.51 by act. Turns
  rise act on act; cost dips from Act 2 to 3 by 0.5 (median 2 and 2), inside run-to-run noise on 90 fights. A: turns
  4.37 to 4.25 fell.
- **The run on Hard:** 47.5% won, inside `hard.band` (25 to 50, the upper edge proposed) and over `hard.beatable`
  (25%). The read's whole-run step still has the run policy's three-act refit, Regular derived from Hard, and the
  exhibit on the fight's receipt.

## Question 10: the last boss in every form (measured, the final game and player, 15 house boards of dev[0..57), each
## played in each of the ten forms by setting the board's kit before the house; `out/probe-a3K`)

The boards came in at 42.6 HP (the as-built act's toll; the final act takes about 12 more, see the confirm read).

| Kit (the book and) | Form | Deaths of 15 | Turns | HP lost, mean (median) |
|---|---|---|---|---|
| as the runs held it | bell, candle, chant (all 15) | 4 | 8.3 | 22.5 (26) |
| the chalk alone (the worst kit: the top-up adds the kind the deck holds most) | bell, chalk or chant, chalk | 3 | 7.7 | 23.2 (18) |
| bell, candle | bell, candle | 5 | 8.9 | 29.5 (28) |
| bell, chant | bell, chant | 6 | 7.9 | 26.9 (28) |
| bell, chalk | bell, chalk | 3 | 7.6 | 19.0 (18) |
| candle, chant | candle, chant | 5 | 8.1 | 19.9 (18) |
| candle, chalk | candle, chalk | 7 | 7.5 | 29.6 (32) |
| chant, chalk | chant, chalk | 6 | 7.3 | 26.7 (22) |
| bell, candle, chant | bell, candle, chant | 4 | 8.3 | 22.5 (26) |
| bell, candle, chalk | bell, candle, chalk | 3 | 7.2 | 20.7 (18) |
| bell, chant, chalk | bell, chant, chalk | 4 | 7.3 | 20.3 (18) |
| candle, chant, chalk | candle, chant, chalk | 6 | 6.8 | 24.9 (22) |

Every form threatens a built deck (19 to 30 HP, 3 to 7 deaths in 15); none is passed by returns. A kit of three answers
one more of Ashworth's weapons and is a little cheaper; the every-elite kit, which answers every weapon he has, still
costs 22.5 HP and kills 4 of 15, since the glass's cut is the house's own and no piece answers it. The worst kit (the
book, the chalk and a top-up) is no cliff: 23.2 HP, 3 deaths (the chalk starts *Back through the glass* at 2).
Ashworth himself still acts only once or twice (he comes through on the player's turn, sits out one enemy turn and
falls in the next two or three: beat 2 lasted 2 to 5 turns on battery 1's boards), so his cycle past its first actions
and his Reflection (his 7th action without the chant) are rarely met; the house's threat is the rite's window, which
beat 1's eight symbols hold open for 3 to 9 turns (battery 1), and the glass bleeds through it.

**content.boss-threatens on the house (measured, the check's own `bossJob` and `judgeBoss`, line from targets.ts; the
final game and player, the baseline's 42 house boards played once each; `out/boss-house`):** bell, candle and chant
16.4% of 177 foe turns after the set-up did nothing (passes; the line 25%), the first threat on the first turn (waits
0); bell, chant and chalk 12.5% of 8; bell, candle and chalk 0% of 7. HT read the forms the runs reached at 38 to 63%
on the stalling player. The forms no run reached are read above by kit (every one costs 19 to 30 HP).

## Question 9: the kit by route and difficulty (measured, R4's property `kit.soak.test.ts`, dev[0..1000), every fight won
## as it starts, each route's own run choices; 74 s)

| Route, difficulty | Three pieces | Two | Bell / candle / chant / chalk | Topped up | Forms |
|---|---|---|---|---|---|
| expert, Regular | 958 | 42 | 901 / 789 / 999 / 269 | 0 | bell, candle, chant 692; bell, chant, chalk 192; candle, chant, chalk 73; others 43 |
| deferrer, Regular | 964 | 36 | 914 / 744 / 999 / 307 | 0 | bell, candle, chant 658; bell, chant, chalk 242; candle, chant, chalk 63; others 37 |
| every elite, Regular | 988 | 12 | 1000 / 698 / 1000 / 290 | 0 | bell, candle, chant 698; bell, chant, chalk 290; bell, chant 12 |
| expert, Hard | 990 | 10 | 1000 / 886 / 972 / 132 | 0 | bell, candle, chant 858; bell, chant, chalk 114; bell, candle, chalk 18; bell, candle 10 |
| deferrer, Hard | 984 | 16 | 1000 / 759 / 806 / 419 | 0 | bell, candle, chant 565; bell, chant, chalk 241; bell, candle, chalk 178; bell, candle 16 |
| every elite, Hard | 1000 | 0 | 1000 / 1000 / 1000 / 0 | 0 | bell, candle, chant 1000 |

Nearly every run reaches the house with three pieces; no route needed the top-up in 6,000 runs; on Hard every route
holds the bell (Hard's forced Act 3 elite is the Mirrors). The chalk is the rare piece, pushed out by the elites'
pieces (rule 191): 13% of the expert's Hard kits, none of the every-elite route's. The every-elite route on Hard answers
every one of Ashworth's weapons in every run, and the house still costs it a fight (the forms table: 22.5 HP, 4 deaths in
15 boards with that kit). Four pieces never happen (the cap of three). The kit's rules are not touched (the read).

## The trace, the digests and the loop

- **Trace re-recorded** (`bin/trace.ts --write --workers 2`, 07:00 to 07:11, load 25 to 65): 101 items in **665.1 s** on
  two workers (Act 2's step 1,467.6 s, the read's 2,453 s). 38 of the 40 runs moved in result or actions, as a change to
  the leaf every skill reads must move them: the expert's 8 (Regular 1063003 from stalled in Act 3 to won in 520
  actions, was 1,104; Regular 1063010 and Hard 1063045 from won to lost in Act 3; the rest won in a third fewer
  actions), mid's 8, the newcomer's 8, the careless 8, greedy 6. The weaker rungs' Act 1 and 2 play moved with the
  leaf (careless Regular 1063017 lost on Act 1's day 2, was Act 2's day 12; newcomer Regular 1063017 now wins): the
  whole-run step's re-certification of the ladder reads them.
- **Text digest sample** re-recorded (3 items, 2.1 s). The behaviour digest's sampled encounter now takes 11 decisions
  (9): a filled step is worth 40 to the leaf.
- `pnpm game --workers 3`: first pass red on one step, rule 182's bound test on the house (the glass now bleeds out a
  deck that only fights at its 34th return; the bound is read on the Mirrors and the house's own end asserted);
  then **ok in 190.3 s** (07:24, load 24).
- **The trace gate test** (`trace.soak.test.ts`, 3 workers, its timeout 600 s): timed out at 600.4 s (07:27 to 07:37,
  load 22 rising to 65 during it; 1,442 s of CPU on 3 workers, 2.4 cores in use); run again alone at load 7 to 12
  (08:18): **passed in 445 s**. `behaviour-digest.soak.test.ts` (2 workers, two passes, its timeout 2,400 s): **passed
  in 1,651 s** (07:50 to 08:18).
- **Where the trace's time goes now** (measured: each of the 101 items alone on a thread, three threads, 07:38 to 07:50,
  load 30 to 155; `a3tracetime.ts`): 1,607 s summed. The newcomer's 6 Regular runs 405 s (25%), the expert's 6 Regular
  283 s (18%), the careless 6 Regular 272 s (17%), the expert's 2 Hard 208 s (13%), mid's 2 Hard 173 s (11%), mid's 6
  Regular 147 s (9%); the bench build 42 s; the 60 sampled encounters 46 s together; greedy 16 s. Two items are 38% of
  it: the newcomer's Regular 1063017 (358 s; it now wins, where it died in Act 2: a whole run of the slowest rung's
  search, 0.7 s an action against the expert's 0.08) and the careless Regular 1063038 (250 s, won, 978 actions). No
  fight in the trace runs to the 100-turn fence any more (the expert's stalled item is won in 520 actions). The long
  fights were the cause; the slowest rungs' whole runs are what is left. On 3 workers the work is about 540 s with a
  358 s item in it, so the 600 s test passes only on a quiet machine.

## Where Act 3 stands on Hard (the result)

- **The reference opens the beat it can win.** Two defects of the leaf fixed with behaviour tests: a beat's onOpen
  arrivals priced on the track and a filled step worth 40 (was 14); the player's Bleeding priced by what it will still
  take. The house is cracked through its steps in every fight the reference wins (19 of 19 on confirm; 41 of 42 on the
  dev boards), the Mirrors in 7.5 turns (all), HT's Regular Graves board ends.
- **What repeats costs more (rule 182, the first game's form):** a return in a row with no step filled brings 2 more Grit
  and half again the health; a fill resets it. The reference never meets it; a player who farms the returns meets it
  within a few, and even the old leaf then cracks every fight it used to pass by returns or cut.
- **A last boss that threatens:** the glass cuts (4 Bleeding every other turn of the rite). On confirm the house kills
  26.9% of the decks that reach it (band 24%), all of them come in under 23 HP, is 7 of Act 3's 8 deaths, lasts 9.2 turns
  when won (band 9 to 10) and costs 20.5 HP (median 14); every form costs a built deck 19 to 30 HP on the dev boards, the
  every-elite kit 22.5, the worst kit 23.2; content.boss-threatens passes on the forms the runs met (16.4% idle, line
  25%).
- **Act 3's enemies a fifth more health:** Act 3's ordinary fights take the won runs longer than Act 2's (4.51 turns
  against 4.37) and Act 3 survival is 70.4% (was 89.7%).
- **The run on Hard:** 47.5% won on confirm[0..40) (was 65.0%: -17.5 points [-34.5, -0.5]), inside the band.

## Open, worst first

1. **The trace gate's tests fit again, on a quiet machine:** `trace.soak.test.ts` passed alone in **445 s** (its
   timeout 600 s; 3 workers, 08:18 to 08:26, load 7 to 12), after timing out at 600 s under load 22 to 65;
   `behaviour-digest.soak.test.ts` passed in **1,651 s** (its timeout 2,400 s; 2 workers, 07:50 to 08:18, load 7 to 70).
   No item was dropped. The margin under load is thin: one item is 358 s (the newcomer's Regular 1063017, now a won
   run), so on a loaded machine the 600 s test can still time out; the slowest rungs' whole runs are what is left to
   look at, not fights.
2. **The weaker rungs moved with the leaf** (38 of 40 trace runs, Act 1 results of the careless and newcomer rungs
   among them): `skill.ladder` and F2's "every rung beats the one below" are not re-read here (the whole-run step).
3. **The run policy is still fitted on Act 1** (the read's step 3): the confirm read is on the shipped table for both
   arms; this step makes health before the house worth more, so the refit's rest weight may move the run's rate.
4. **Act 3's elites are cheap for a built deck:** 7.5 HP mean (median 7) against the elite band's 14 to 21, no death in
   71; the Choir 6.6, Every Death 8.2, the Mirrors 8.0. Graves was held as the read asked. If the whole run must harden
   more, the elites' hits are the lever (Act 2's elites read the same way).
5. **Ashworth acts once or twice** (rule 54 and a built deck's burst); the house's threat is the glass and the rite's
   window. His cycle past its first actions and his Reflection are rarely met. A design question for the owner if he
   wants Ashworth himself to land blows.
6. **Not run here:** `fights.every-fight-ends` and `content.boss-threatens` as the harness checks (hours each on this
   game; read here with their own functions on this step's boards), `bold.goes-off` (the ratchet), Regular.
7. **For the maintainer:** `tools/words/bible.ts` appended two lines already in `games/four-dollars/bible/told.ts`
   (Dunne's and Hale's) though no scene's words changed; not kept.
