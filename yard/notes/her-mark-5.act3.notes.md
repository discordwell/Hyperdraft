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
