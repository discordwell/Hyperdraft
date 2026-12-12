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
