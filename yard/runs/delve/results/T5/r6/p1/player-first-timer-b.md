# T5 r6 probes: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `delve` (title "The King Below"), the gameplay lane's pack
after T3 r4 and T4 r3 (the new world's names), Hard, the text game through `pnpm play:session`.

## What I did

- **Front page.** No wiki or manual is named in `game.json`. A new player is shown the title, the hook ("Every night
  the king under the ground sends his things up to pull your house down, so you dig down to him.") and the screens.
  `session story` says "No story yet". I read the late notes, as every seat must; they describe the game, so the seat
  was not fully blind.
- **One whole run, won.** Seed 1006127 (dev pool), `--hard`, 118 log lines, 18 fights over three acts, the King felled.
  HP at the end: 43 of 70. I used `session forecast` before nearly every Work, because the screen offers it to a new
  player.
- **Forks after play.** I read `bible/forks.json` and the job (`jobs/T5/r6/p0/`, 26 chunks, done 18:33) only after the
  run, so the play stayed a first-timer's.
- **Logs.** The run is in the seat's scratch folder
  `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r6/p1/player-first-timer-b/run1/`
  (`log.jsonl`, the summary in `../run1-summary.json`, the counting scripts in `../tools/`). The turn-by-turn log, with
  what I did each Work and why, is `run/notes/T5-r6p1-player-first-timer-b.md`. `[N]` below is a log line.
- Model runs: 0. I played myself.

## The run at a glance

| Act | Fight | Works | HP start to end | How it ended |
|---|---|---|---|---|
| 1 | Wolves at the Door | 3 | 70 to 70 | Pick 12 after Chisel |
| 1 | Under the Floor (2 Diggers) | 1 | 70 to 70 | Drive Home fired twice, 36 and 36, on turn 1 |
| 1 | Walking Rocks (Risen Stone 36) | 3 | 70 to 70 | Drive Home 36 |
| 1 | The Ice Cave (elite, Thaw 86) | 6 | 70 to 63 | Drive Home 144 felled the Thaw (58 left) |
| 1 | Bear in the Hill (47) | 2 | 70 to 69 | False Dawn 10 |
| 1 | The Great Tor (boss 136) | 6 | 70 to 67 | Drive Home 72 twice; 3 noise wolves after |
| 2 | Out of the Lake (eels) | 6 | 70 to 70 | Light the Room 30 |
| 2 | Crawlers (3, Ravenous) | 4 | 70 to 35 | 50 incoming on Works 1 and 2 |
| 2 | Shell and Eel | 4 | 47 to 47 | Drive Home 144 one-shot the Shell-Beast (100) on turn 1 |
| 2 | The Thing in the Lake (elite, 248) | 7 | 59 to 59 | Drive Home 240 felled the Serpent on turn 3 |
| 2 | Watch on the Shelf | 2 | 70 to 70 | Drive Home 144 twice |
| 2 | The Mason (boss 413) | 7 | 70 to 12 | Topple 108 felled him; noise eels of 95, 125 and 140 nearly ended the run |
| 3 | His Folk (3 x 94) | 3 | 58 to 58 | Drive Home 144 twice on turn 1 |
| 3 | Lamp-eaters (2 x 138) | 2 | 70 to 50 | Chisel twice, Pick 5 tiers up |
| 3 | The Menders' Yard | 4 | 62 to 30 | Drive Home 340 twice, then 204 |
| 3 | The Shield-bearer (elite, 2 x 317) | 2 | 42 to 38 | Drive Home 340 twice |
| 3 | A Mender at the Wall (250) | 2 | 50 to 31 | Topple 116, Drive Home 102 |
| 3 | The King (825) | 5 | 43 to 43 | Drive Home 510 twice on his fight's turn 3; 3 noise Folk after |

A won fight healed up to 12 and the act's seam healed 34. HP lost: Act 1, 11; Act 2, 93; Act 3, 75.

## Mechanic actions used (counted from the log)

- **Work:** 69, two of them with no card laid. Cards laid: 183. Drystone Wall 33, Drive Home 27, Pick 20, Swing
  Through 18, Cairn 17, Chisel 15, Mattock 9, Lampstone 7, False Dawn 7, Read the Grain 7, Topple 7, Temper 6, Light
  the Room 6, Struck Lode 3, Set a Prop 1.
- **Drive Home** fired 35 times (with Swing Through) for 6,766 damage: 69% of all damage, 58% of the health taken off
  foes once overkill is removed. Its hits: 36 (6), 72 (4), 102 (3), 144 (8), 204, 240 (5), 340 (4), 510 (4).
- **Dig:** 16 digs for 81 ore. Seams: whole in 13 fights, part in 1, not dug in 4. No dig landed on a winning Work.
- **Forge:** 20 raises, often two or three in one visit. Drive Home went stone to roots-metal.
- **Spikes:** Light the Room rang 27 times, Temper 20, Struck Lode 11. 14 arrivals came "heavier for all the noise".
  16 times a won fight cancelled something told ("never came").
- **Light:** Lampstone laid 7 times. "shies from the light" fired 0 times in the whole run.
- **Topple:** 7 times, for 26 to 144.

## Surprises: I expected one thing, the rules gave another

1. A card's tier does nothing on some cards. With a Cairn to its left, "Block 4: False Dawn fires." has no tier
   step, and it deals 10 at any tier ([10]). Light the Room and Struck Lode also show "(stone)" and ignore tiers.
2. Topple sets off its own snap-back. "Topple throws down a wall. The Great Tor 1 takes 26 ... The Great Tor 1 snaps
   back at you. You take 6." (the forecast before [31]). The wall it throws down no longer stands when the hit lands.
3. A Chisel fired twice gives the next card two tiers: "Block 5: Pick fires 5 tiers up, at roots-metal +4." ([95]).
4. The Lampstone counts as standing for Drive Home in the Work it is laid in, and not after. In [12] Drive Home paid
   for two things standing with the lamp "beside the course". Neither card says so.
5. A dug-out face makes a digger hit. "Pick digs 1 ore from the seam." then "Pick fires again ... The Thaw 1 takes 8."
   ([18] forecast).
6. "Seam: dug out; 11 dug this fight" from a 6-ore seam ([66]). Struck Lode's loose ore is counted as dug.
7. A dig and the killing blow cannot share a Work. "The fight is over, so the card to the right does not fire."
   ([27] forecast). The face is always the rightmost block.
8. "Temper on block 2: nothing is to its right for it to change." with Drive Home and Swing Through to its right
   ([30], [32], [118]).
9. I could not predict noise. A 4-ore dig moved it 0 to 1 ([2]). A 3-ore dig left it at 0 ([16]). An 8-ore dig moved
   it 0 to 2 and told a 122-health Folk ([89]).
10. "Exhausted: 2" after a turn that exhausted nothing ([1]). It counts the Cairn and the wall standing.

## Turns where one choice was plainly the only one

There were 12 of 69 Works: [12], [17], [20], [21], [30], [33], [34], [42], [57], [64], [65] and [83], plus [82],
where anything but False Dawn lost the run. Nine of them had one free block. Standing things (Cairn, walls, Temper,
Light the Room) fill all but one block. On four blocks in Act 1 this came on the third Work of most long fights.
[42] and [57] were Works with no card, because spikes standing left of the face ended the fight.

## Rules I read twice, and where I was lost

- "At the end of the enemy turn 1 Starving Wolf comes in." ([0]) reads as "enemy turn 1".
- "Settle: gains 8 Guard and 2 Rise" ([9]). Rise is explained only once a foe holds it ("Note: Rise: each point adds 1
  to every hit ..."), four fights later ([30]).
- Noise: "Noise: 0 of 3. At 3 the dark hears you, and a Starving Wolf (21 health, each hit 2 harder) wakes." shown
  beside "A Starving Wolf (16 health) is coming." ([16]). That is two counters for one thing, and the act's count is
  not shown.
- "The last of them are in: beat the 2 standing" while "A Lake Eel ... is coming" ([39]).
- Temper's "that many tiers higher": its number shows only once it is on the course.
- **Lost:** what ore is for. No fight screen says it; the forge first shows on the reward screen.
- **Lost:** "'His Folk' is gone: its case is already closed." ([97]). "Case" is the first game's word.
- **Lost:** the King's intent: "'Blow: 19 damage twice, unless you have the shield that takes the King's first blow
  and mends 12, unless you have the bucket the King's menders patch him with' does nothing now: it would change
  nothing" ([113]).

## The first minute (my part of LN65)

Wolves at the Door, with the bare starter on Hard, asks for an order, and the forecast shows it before I pay. The
snap-back ("Each Starving Wolf snaps back 6 when a card you lay hits it and no wall stands") wants the wall before the
hitters. A Cairn left of the wall raises it to 16 health instead of 10. Chisel before Drive Home stacks a tier, and
Drive Home last counts the two standing. Two orders I forecast dealt the same damage and differed in the wall's tier.
The confirm-seed reading LN65 asks for is the referee's measure, not a player's.

## Forks: the job's numbers, then my play

The job's numbers are the reference player's, at 20 dev seeds (40 for fell-light), from `jobs/T5/r6/p0/`. "As
decided" is the pack as it stands, with r1's closed picks in it.

| Fork | Measure, direction | Job (as decided against the other arms) | My play favours | Turns |
|---|---|---|---|---|
| fell-turn | (a) order beats random, higher, at least 44.8%; (b) budget turn under 8% | as decided 49.96% / 4.52%; **fell-five-blocks 58.12% / 2.34%**; hand-one 48.4 / 5.3; hand-none 47.8 / 5.4; wall-keeps 44.7 / 7.1; wall-open 45.4 / 6.9 | fell-five-blocks | [17], [20], [21], [30], [33], [34]: one free block, one choice. Two blocks would have given Swing before Drive Home or Chisel before Pick |
| fell-light | health lost with the light lower than never-laid and than a Brace | No arm meets it. as decided 10.20 against 10.23 and 3.79; lamp-keeps-block 9.78; lit-takes-a-tier 4.23 against 4.57 and 1.47 | as decided (no arm passes) | the light never made a foe shy in 69 Works; on the Fell, walls answered the dark ([1], [26], [29]) |
| spike-bill (open, variant ring-and-a-half) | bill above zero; acts cleared not below the Pick's | Bills on the Fell are below zero in every arm: as decided -2.5, -3.3, -3.55, -3.45; ring-and-a-half -1.45, -0.85, -2.05, -0.95; two-blocks fails on clears (Temper 0.15 against 0.55) | as decided; the variant stays for A2's three-act read (LN29) | the bill was real past the Fell: [78] to [84] (eels 95, 125, 140; HP 70 to 12); [116] to [118] (Folk 122, 207, 235 after the King fell). No HP lost to it on the Fell ([30] to [34]) |
| walls | walls in more decks' fights than the mason's, the mason's fights no longer | as decided: wall stands 38.0% of turns, mason 5.67 turns; walls-first 32.8%, 5.84 | as decided | walls were laid 33 times and fed Topple 7 times ([80]: 108 felled the Mason) |
| won-fight | fewer digs on a winning turn | 10.38% of 896 dig turns; 0.096 health to arrivals an ore | as decided | 0 of 16 digs on a winning Work; the dig the Work before a win is free, since told arrivals "never came" 16 times |
| seam-pay | a middle share each of part, whole, none | as decided 17.7 / 28.5 / 53.8; pays-whole 11.7 / 28.75 / 59.6 | as decided | a tiered Pick or Mattock takes the whole seam in one Work: whole 13, part 1, none 4 |
| course-length | budget lower, order higher, beam not falling | as decided Caves 2.39 / 23.8 / beam 80.2, Old Country 0.61 / 43.3 / 53.3; 4-4-5: 3.24 / 17.8 / 90.1, 2.10 / 37.4 / 64.6 | as decided | five and six blocks still filled with standing things ([64], [65]); the prop's seventh block set up the King's kill ([115], [116]) |
| draw | blocks bind in most turns | as decided 64.6 / 52.5 / 54.1% at 4 / 5 / 6; fixed-five 51.8 / 27.6 / 16.4 | as decided | the hand was never short; only two Works had a free block left empty, both chosen |
| dig-price | a share strictly between none and all in every act | as decided Fell 80.2 / Caves 53.8 / Old Country **4.7%**; act-step-sixteen 81.0 / 24.5 / **37.1%**; act-step-eight 74.6 / 24.5 / 5.0; forge-dearer 37.6 / 6.7 / 3.9; forge-at-a-seam 30.0 / 16.4 / 4.4 | as decided | I dug the Old Country's seam in 4 of 6 fights (8 roots-metal each); four roots-metal raises, Drive Home's among them, ended the King ([91], [116]). The price showed: one dig told a 207-health Folk ([101]) |

Notes for the referee:

- **fell-turn may reopen.** As decided now holds both of LN30's lines, at 49.96% and 4.52%. By the written direction,
  the arm with the highest (a) is fell-five-blocks, 8.2 points higher, which is more than the job's interval of about
  7 points. My play agrees on the measure. Against it stands LN43: the owner approved Act 1's curve as it is, and a
  fifth block makes the Fell easier. I lost 11 HP over the whole Fell on four blocks. Routes: a fifth block lets four
  things stand left of Drive Home on the Fell, so the route that already wins grows sooner. It also gives Temper and its
  Chisel or Pick room beside a wall.
- **dig-price may reopen.** act-step-sixteen moves the Old Country's share from 4.7% to 37.1%, far past the interval.
  The same switch (`noise.actStep`) is the bill of every spike. A cheaper dig is also a lighter spike bill, so the two
  forks are one decision. My play says a person already finds the Old Country's dig worth its price as decided. The
  reference player's 4.7% undercounts that.
- **Routes in my run.** Drive Home (things standing left of it) did 58%. Walls and Topple did 7%. Chisel and Pick, Temper's
  partners, did 12%. Light the Room's AoE did 13%. Every arm above leaves all four. The arranging was the same every turn:
  everything standing first, then Swing Through, then Drive Home at the right end. LN44's "it just kind of happens"
  held for me.

## The gate: "each fork has a named measure and direction; at most two forks stay open"

- **A named measure and direction.** All nine forks in `bible/forks.json` have both (the `measure` and `direction`
  fields), written before measuring. I read them all, and each row of the table above quotes them in short.
- **At most two stay open.** As the file stands, one fork is open (spike-bill, variant ring-and-a-half) and eight are
  closed. My play leaves that count as it is. I flag fell-turn and dig-price for the referee as possible reopens.
  Closing or reopening is the referee's.

## Defects and findings

In this lane's paths (`games/delve/`), for a fixer:

1. Temper's idle line is wrong. With Drive Home or Swing Through to its right it says "nothing is to its right for it
   to change" (`mechanics/course/words.ts` line 249, the `alone` case). Wanted: "nothing to its right is a Pick,
   Mattock, Sledge or Chisel."
2. "Seam: dug out; 11 dug this fight" from a 6-ore seam: Struck Lode's loose ore is counted in the seam's dug count.
3. The Lampstone counts as standing for Drive Home only in the Work it is laid in, and neither card says so.
4. Cards with fixed numbers show a tier that never changes them: False Dawn, Light the Room and Struck Lode, all
   "(stone)".
5. Balance: Drive Home dealt the killing blow to every elite and boss but the Mason. It hit the Thaw (58 left) for
   144, the Serpent (235 left) for 240 on its fight's turn 3, the Shield-bearer's two Menders (317 each) for 340 twice
   on turn 2, and the King (825) for 510 twice on turn 3 of his fight. That is 58% of the health taken off foes, close to LN51's read. The route's partners (Cairn, Drystone Wall,
   Lampstone) are in the starter. This belongs to A3 by LN44, LN58 and LN63.

In the harness's paths: filed as ask `T5-chassis-words-r6` (to harness, open). It covers "its case is already closed"
(`packages/protocol/src/narrate.ts` line 45) and the King's intent line (`text.ts` line 165 with core
`conditionText`).

## What felt strong, what felt flat

- **Strong:** building the row. These Works felt like the row going off: Swing Through on a wall that builds and mends
  in one Work ([81]), Topple turning walls grown to 108 into the Mason's death ([80]), and False Dawn fired twice
  stopping four foes at HP 12 ([82]). The forecast made every turn readable.
- **Flat:** Drive Home at the right end decided most fights from the Ice Cave on. Act 1 on Hard cost me 11 HP as a
  first-timer with the forecast. The light did nothing on the Fell. The King did nothing while I held the kit (LN54);
  the danger in his fight was the noise Folk that came after he fell. Gold reached 569 with nothing to buy, and the
  elites paid 15 more gold and nothing else.

## Kept from the base (r5)

I changed no code. Round 5's fixes (the r4 test's keys, the stage-end loop) stand as merged. This round's new
content (T2 r3, T3 r4, T4 r3: the new world's names, Drive Home counting things standing) is what I played.

## Done and open

**Done:** I played one whole Hard run through all three acts and won it. I logged every Work in the notes, counted
every mechanic action from the log, and read every fork against the job's numbers and my play. I filed one ask to the
harness.

**Open:** the four words defects and the balance finding above, for the fixer and A3. Ask `T5-chassis-words-r6`.

**Left to later stages (routed by late notes):** the run layer is still the first game's lead board ("New lead",
"Cold: vanishes", and days 4 and 5 that offer one choice: A1, LN28 and LN46). "Exhausted: N" counts standing things,
and "The last of them are in" shows beside a told arrival (A1, LN38 and LN40). Rise is named on an intent before it is
explained (A1, LN40 notesOnIntent). The forge raises more than one card a visit (ask T7-forge-one-piece, A1). Gold has
no use (A1, LN28). An elite pays only gold (A4, LN45). The King's moves do nothing once the kit is held (A4, LN54).
Noise arrivals keep a fight going after its boss falls (A3, LN30). The first Work in the dark: Crawlers 50 incoming on
Works 1 and 2, hidden hits of 18 to 20 in Act 3 (A2 to A4, LN45, LN52, LN53). Spike-bill's three-act settle (A2, LN29).
