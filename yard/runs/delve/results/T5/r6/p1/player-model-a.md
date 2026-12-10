# T5 probes, round 6: player-model-a

Seat: a model player with the engine's tools, playing to win. Game `delve` (The King Below), the gameplay lane at
`507ba8764` (clean; I changed nothing), Hard, through `pnpm play:session`. Tools beyond the text game: the session's
`forecast` before most Works, the pack's source for foe moves and rules, the fork runner (`players/forks.ts`) for one
read LN65 asks for, and two scratch counters over my logs (`count.py`, `share.py`). Model runs started: 0.

The run folders, logs and counters are in my scratch folder (`pnpm yard stage scratch T5 --game delve --round r6
--part p1 --seat player-model-a`): `run-1000003/`, `run-1000010/` (each `log.jsonl` replays with `pnpm play:session
replay`), `count.py`, `share.py`, `confirm-fell-turn-*.json`. Line numbers below are the log's `[N]`.

## What was played

| Run | Seed (dev) | Line | Result |
|---|---|---|---|
| 1 | 1000003 | Drive Home with Cairns, Folds and Light the Room; Drive Home forged to roots-metal | **Won** at 38/70, 18 fights, 62 Works. The King died on turn 2 and dealt 0. |
| 2 | 1000010 | A second route on purpose: Drive Home never forged; two Raise the Folds and walls | **Lost** at the Act 2 boss (The Mason), turn 5, [77]. Act 1 cleared at 49/70, Act 2's elite at 70/70. |

Run 2's limit is my choice, made to test LN44 (is there a second route). See `decisions`.

## The job's numbers (read before play)

From `run/jobs/T5/r6/p0` (20 dev seeds an arm, 40 for fell-light). As decided is each closed fork's picked arm.

| Fork | As decided | Other arms | Direction |
|---|---|---|---|
| fell-turn (a)/(b)/free | 49.96% / 4.52% / 3.21 | five-blocks 58.12 / 2.34 / 4.25; first-hand-one 48.35 / 5.26; first-hand-none 47.84 / 5.38; flat-wall-keeps 44.72 / 7.07; flat-wall-open 45.41 / 6.92 | All but flat-wall-keeps hold both lines. Five blocks is the highest (a), 8.2 points up, past the job's interval of about 7. |
| fell-light, hp lost: light / never / Brace | 10.20 / 10.23 / 3.79, laid 61% | lamp-keeps-its-block 9.78 / 10.23 / 3.79, laid 44%; lit-takes-a-tier 4.23 / 4.57 / 1.47, laid 49% | No arm beats the Brace. |
| spike-bill (Temper / Fold / Light the Room / Lode) | bill -2.5 / -3.3 / -3.55 / -3.45 | ring-and-a-half -1.45 / -0.85 / -2.05 / -0.95; spike-two-blocks -1.3 / -2.15 / -3.75 / -3.8 | No arm: every bill is below zero. |
| walls | wall stands 38.0%, mason 5.67 turns | walls-first 32.8%, 5.84 | As decided holds; walls built by deck are identical. |
| won-fight | 10.4% of digs on the winning turn, 0.096 health an ore | (one arm) | One arm. |
| seam-pay | part 17.7, whole 28.5, none 53.8 | pays-whole 11.7 / 28.8 / 59.6 | As decided nearer the middle. |
| course-length | caves: budget 2.4%, order 23.8%, 7 cards, beam 80.2%; Old Country: 0.6, 43.3, 8, 53.3 | 4-4-5: 3.2, 17.8, 6, 90.1; 2.1, 37.4, 7, 64.6 | As decided wins the first two; the beam falls. |
| draw: blocks bind at 4 / 5 / 6 | 64.6 / 52.5 / 54.1% | fixed-five 51.8 / 27.6 / 16.4%, short 2% at six | As decided. |
| dig-price: best share meadow / caves / Old Country | 80.2 / 53.8 / 4.7% | dearer 37.6 / 6.7 / 3.9; at-a-seam 30.0 / 16.4 / 4.4; step-8 74.6 / 24.5 / 5.0; step-16 81.0 / 24.6 / 37.1 | Every arm is strictly between none and all. |

**LN65's first-minute line, read on confirm seeds 100 to 299** (7,000 meadow fights an arm, 2 worker slots, the leaf as
T4 built it; measured): as decided at Regular (a) 49.14%, (b) 5.35%, free blocks 3.22; at Hard 45.92% and 5.26%;
fell-five-blocks at Regular 56.07%, 2.94%, 4.24. Both of LN30's lines hold for as decided, Hard by 1.1 points. Five
blocks leads by 6.9 points on 200 seeds, far past a 7,000-fight interval.

## Mechanic actions, and how often

Counted from the logs (`count.py`, `share.py`). Damage includes overkill.

| | Run 1 | Run 2 |
|---|---|---|
| Works (empty Works) | 62 (5) | 47 (4) |
| Drive Home laid / hits / mean / largest | 28 / 35 / 316 / 924 | 15 / 20 / 49 / 80 |
| Share of all damage dealt | Drive Home 82.1%, Fold and walls 8.7%, Light the Room 6.2% (13,459 in all) | Fold and walls 59.5%, Drive Home 29.3% (3,325 in all) |
| Cards laid most | Cairn 30, Drive Home 28, Drystone Wall 16, Light the Room 13 | Drive Home 15, Drystone Wall 14, Swing Through 14, Raise the Fold 13 |
| Digs / ore dug | 17 / 86 | 12 / 47 |
| Spike rings | 81 | 52 |
| Tells / tells a win cancelled / arrivals by noise | 40 / 29 / 17 | 26 / 13 / 17 |
| Things laid over on a full course | 6 | 1 |
| Forge raises | 19 | 11 |
| Shies / foes stopped still (False Dawn) | 1 / 10 | 4 / 0 |
| Blocks gained by Set a Prop | 2 | 2 (one Work: Swing Through on the Prop, [28]) |

Fights, hp lost: run 1 lost 8 in Act 1, 40 in Act 2 (28 of it the Mason's reach Spear), 80 in Act 3 (Lamp-eaters 60,
the Shield-bearer 20). Run 2 lost 79 in Act 1 (the Ice Cave 44), 48 in Act 2 before the boss, then 63 to the Mason.

## Each time the game surprised me

1. **A stone Pick digs the meadow's bluesilver seam.** Run 1, forecast before [1]: "Block 4: Pick fires at stone.
   Pick digs 2 ore from the seam." The rule is a tier no more than one below the seam's metal (`tiers.ts`
   `reachesSeam`). No card says so; ask T7-dig-words is open on it.
2. **The seam line gives the wrong reason.** Run 1 [56] said "no digging card in your hand is a high enough tier for
   lake-iron"; at [57] "Pick fires a tier up, at bluesilver. Pick digs 2 ore from the seam." A Cairn stood to its left.
   Run 2 [59] said the same while my bluesilver Mattock reached by its own tier; the block before the face was built
   on. `words.ts` `faceLine` reads each card's own tier and reports no room as no tier.
3. **The Act 1 elite died on turn 1.** Run 1 [17]: Cairn, Swing Through, Hone, Drive Home: "Drive Home fires 3 tiers
   up, at roots-metal +1. The Thaw 1 takes 102." The same four cards with Swing on the Cairn gave 72. One forge raise
   on Drive Home was in.
4. **A battering hit ate my Guard, and the reach hit behind it landed whole.** Run 2 [76]: "The Mason 1: you take
   nothing of 34: 13 into Guard, 21 taken by your walls" then "Stair Watch 2: you take 8." twice. The walls would
   have stopped the Mason's Break. I laid the Brace for the Watch's Thrust. Guard first, then walls, spends Guard on
   whichever foe strikes first.
5. **A lead was listed and could not be followed.** Run 1 [87]: "His Folk: King's Folk x3. Open until day 5." The
   command "follow His Folk" was refused ("unknown command"). At [95]: "“His Folk” is gone: its case is already
   closed." It is Act 3's street lead, which points at the act's opening fight (`content/acts.ts`).
6. **False Dawn does nothing in the Old Country.** Run 1, forecast before [84]: "Block 1: False Dawn fires." and
   nothing more. No foe of Act 3 is a night thing, yet it was offered as Act 3's elite reward at [100].
7. **The bosses fall and the fight goes on.** Run 1 [26]: the Great Tor fell on turn 3; two more Works on arrivals
   ("Starving Wolf 3 arrives (HP 21) ... heavier for all the noise"). Run 1 [56] to [58]: the Lake Serpent fell on
   turn 3 and the fight ran to turn 5. Run 1 [72] to [74]: the Mason fell on turn 4 and two eels of 125 and 140
   remained.
8. **Two arrivals came on one turn.** Run 2 [74]: "Lake Eel 3 arrives (HP 110)" and "Lake Eel 4 arrives (HP 140)"
   at one turn's start. One was told "next turn", the other "next turn or the one after".
9. **The King did nothing.** Run 1 [108], [109]: his Blow and his Call Up His Folk each "does nothing now: it would
   change nothing" with the shield, the horn and the bucket held. He died at [110], turn 2, to Swing Through and Drive
   Home (440 twice) and dealt 0 (LN54 holds).
10. **Swing Through doubles Set a Prop.** Run 2 [28]: "Set a Prop fires again. The course gains 2 blocks." The meadow
    played at six blocks; the Tor died the next Work to Drive Home at stone, 80 twice, with four things standing.
11. **A light beside the course shies an arrival.** Run 2 [1]: at turn 2's start, "Starving Wolf 3 shies from the
    light and loses its next move."
12. **"Exhausted: 1" with nothing exhausted.** Run 1 [1]: the count is the Cairn standing (LN40, A1's).

## Turns where one choice was plainly the only one

- **The standing things finish the room.** The screen says "does nothing now: it will not live to act", and a dig to
  the right cannot fire after the kill. Run 1 [8], [28], [35], [66], [100]; run 2 [38], [54], [61], [70]: empty Works.
- **One free block.** With three things standing on four blocks, the Work was one card: run 1 [13], [25], and in the
  caves [41], [42], [58], [64]. Drive Home was that card whenever it was in hand.
- **No line lives.** Run 2 [77]: the Mason at 169, the Spear 17 twice past walls, 19 health, no Brace in hand. The best
  row dealt 164 (forecast). Five short.
- **Lamp-eaters' first turn.** Run 1 [84]: hidden intents, no wall in a hand of eight. 40 lost before any choice could
  answer it (LN45 (2), LN53).

## Rules I had to read twice

1. **Guard first, then walls** (surprise 4). Guard is spent by order of foes, not by kind of hit.
2. **What counts as standing for Drive Home.** A Lampstone counts on the Work it is laid (run 2 [19]: Cairn, Lampstone,
   Swing Through, Drive Home, 24 twice). A flat Fold counts once it stands again. A thing already standing to Drive
   Home's right counts (run 1 [26]: Cairn, Cairn, Drive Home, Fold, "takes 144" for three).
3. **Drive Home's numbers.** Its base by tier is 5, 8, 12, 24 (the jump at roots-metal), then 34 and 44 at +1 and +2.
   Its count multiplies by 3, 6, 10, 15, 21 for two to six things standing. Six and seven blocks gave 660 and 924
   (run 1 [89], [98], [99]).
4. **The forge's metal.** Run 2 [45]: "Forge Raise the Fold #17 to bluesilver (4 lake-iron ore)" while I held 2
   bluesilver. A short metal is paid in the next metal up.
5. **Where a dig can go.** The face is the last block and the Work stops at the killing blow, so a dig never shares a
   Work with the win (run 1 [8], [28]).

## Each fork: what my play favours, the turns that show it, and the routes each arm leaves

Routes I met: **Drive Home** (needs things standing to its left or on the course, and tiers: Cairns, Hones, Swing
Through); **the mason** (two Raise the Folds and Drystone Walls: each wall's gain hits the front for that gain);
**light** (Light the Room hits every foe and lights them). Temper and Struck Lode were offered once each and not taken.

| Fork | Arm my play favours | Turns that show it | Routes each arm leaves, and what each asks |
|---|---|---|---|
| fell-turn | **fell-five-blocks by the measure; four blocks if LN43 rules.** The written direction picks five blocks: 56.1% against 49.1% on 200 confirm seeds. LN43 says Act 1's curve is right as it stands, and five blocks makes the meadow easier. | No meadow Work of mine was a budget turn (every one built, dug, or had something standing). Order decided a kill: run 1 [17] (102 against 72), run 2 [19] (48 kills a 36-health stone; other orders 24). The meadow at four blocks forced one-card Works (run 1 [13], [25]) and a lay-over to fire Drive Home ([26]). At six blocks (run 2 [28], Prop doubled) the Tor fell in one Work. | Both arms leave Drive Home and the mason. Four blocks asks Drive Home to give up a stander or the dig each Work; five blocks feeds Drive Home one more stander, so it strengthens the dominant route most. |
| fell-light | **As decided (lamp-free).** | The light paid as a Drive Home stander on its Work (run 2 [19], [43]) and as a shy (run 2 [1], [29]: two wolves lost a move). In the caves it took Ravenous off at once (run 1 [39]; run 2 [33], where the walls then took every bite). Without one in hand, three dark crawlers cost 29 (run 2 [42]). | Lamp-keeps-its-block makes the light a lasting Drive Home stander for free (against LN44). Lit-takes-a-tier raises every hit after the light, edges and Drive Home alike. As decided asks the player to lay the light left of Drive Home the Work it counts. |
| spike-bill | **Keep open; my play says the bill is real and lands in long fights.** | Run 1: 81 rings, but Drive Home ended fights before most arrivals acted (29 of 40 tells cancelled). Run 2: two Folds rang 2 a Work; in the Mason fight three eels of 110, 140 and 155 came in three Works, the room held five foes, and I died 5 short ([74] to [77]). | Every spike rings; Drive Home does not. A steeper bill (ring-and-a-half) taxes the Fold, Light the Room, Temper and Lode routes and leaves Drive Home untouched, so it narrows the routes to the one that already dominates. The run in order (A2, LN29 (3)) should read the bill by route. |
| walls | **As decided by the job (guard-first); my play adds a cost.** | Run 2 [76]: Brace's Guard went into a battering hit the walls would have stopped, and the reach hit behind it landed whole. Run 2 [66]: with the reach foe in front, the Brace took 9 of the Thrust's 16. | Guard-first keeps walls taller (38.0% against 32.8% of turns), which feeds the mason route's gains. Walls-first makes Brace an answer to reach that the player arranges. |
| won-fight | **As decided, with the measure counting the dig whose tell the win cancels.** | No dig of mine shared a Work with the win. The free dig is the Work before: 29 of 40 tells cancelled in run 1 (e.g. [7] dig, [8] win; [79] dig, [80] win). LN36's second arm is A1's and A2's. | Both arms leave the same routes. The other arm would bill the dig before a win. |
| seam-pay | **As decided.** | A part seam paid on turns where a kill was due: run 1 [7] (3 of 4), [57] (2 left). I refused digs that cost a kill (run 1 [2], run 2 [19]). | Same routes either arm. Paying a part makes the dig a choice on more Works. |
| course-length | **As decided (4, 5, 6).** | Five and six blocks filled with standing things and still had a block for Drive Home or a dig. Order mattered in nearly every caves and Old Country Work. | A longer course raises Drive Home's count most; 4-4-5 would hold it back, but it loses on both of its own measures. |
| draw | **As decided.** | My hand never ran short; on a crowded course I held 3 to 6 cards I could not lay. | Same routes. |
| dig-price | **As decided (forge-cheaper).** | I dug in every act: 8 roots-metal ore at run 1 [79], [92], [103], [109] bought Drive Home and the Fold their roots-metal step. The reference player's Old Country share (4.7%) is its own gap (LN29, LN56). | Cheap tiers raise Drive Home fastest: one raise lifts every later hit by its multiplier. A dearer forge slows Drive Home and the Fold alike. |

## The gate's words, part by part

"Each fork has a named measure and direction": `games/delve/bible/forks.json` holds nine forks, each with a non-empty
`measure` and `direction` (checked by script at `507ba8764`). "At most two forks stay open": one is open today,
spike-bill, as the variant ring-and-a-half. My reading adds at most one: fell-turn's written direction now picks
fell-five-blocks on confirm seeds. If the referee keeps four blocks under LN43, it should write that ruling into the
fork's `settled`; if it keeps five blocks as a named variant, two forks are open, which is the limit. Closing them is
the referee's; this is a player's reading.

## Findings

I changed no code (the brief's rule), so none has a test yet. Each fix needs a regression test that fails without it.

1. (worst 4, A3's, LN44, LN58, LN63, LN70) **Drive Home is still the one route.** It dealt 82.1% of run 1's damage,
   killed the Act 1 elite on turn 1 and the King in one Work. Its partners are any standing things, which the starter
   and most commons supply. Without its forge raises (run 2), the mason route carried Act 1 and Act 2's elite but hits
   only the front, rings noise, and lost to the arrival treadmill at the Mason. Ask LN70-holder (to harness) holds the
   check LN70 asks for.
2. (worst 3, A3's and A1's, LN30, LN55) **The arrival treadmill.** Run 2's Mason fight: arrivals of 110, 140 and 155
   in three Works while the boss stood; run 1's bosses each fell two or three Works before the room cleared.
3. (worst 3, A2's and A4's, LN45 (2), LN52, LN53) **Act 3's first turn.** Run 1 [84]: 40 lost to hidden intents with no
   wall in a hand of eight; [97]: two Hammers broke the only wall and 19 got through.
4. (worst 2, this lane: `games/delve/mechanics/course/words.ts` `faceLine`) **The seam line's reason is wrong** in two
   ways: it ignores tiers from things standing to the face's left (run 1 [56]), and it calls a width-2 digger with no
   room "not a high enough tier" (run 2 [59]). Model-c and model-d report the same.
5. (worst 2, A1's board, LN28; content `games/delve/content/acts.ts`) **A street lead shown that cannot be followed**
   (run 1 [87] to [95]). The words "its case is already closed" are ask T5-chassis-words-r6.
6. (worst 2, the referee's) **fell-turn's direction now picks five blocks** at 200 confirm seeds (56.1% against 49.1%).
   The fork stays closed on the old reading unless the referee rules.
7. (worst 1, A3's pool) **False Dawn is offered in Act 3, where it does nothing** (run 1 [84] forecast, [100] offer).
8. (worst 1, design, the walls fork) **Guard-first spends Brace on hits walls would stop** (run 2 [76]).

## What felt strong, what felt flat

- Strong: a row that goes off. Cairn, Swing Through, Hone, Drive Home for 102 on the Act 1 elite; two Folds and two
  walls hitting for 28 to 60 each Work by the fourth Work of a fight; Swing Through on Set a Prop for two blocks.
- Strong: the forge. Each raise changed the next fight.
- Flat: the King, who did nothing; False Dawn in Act 3; Dazzle (6 to 13 a foe, run 2 [35]).
- Flat: long fights after the boss falls, spent on arrivals.

## Turn log

Blocks are counted from 1. "Why" is the reason at the time. F = forecast checked before the Work.

### Run 1 (seed 1000003): Drive Home, forged

- **Wolves at the Door.** [1] Cairn 1, Mattock 2-3, Pick 4 (F): the tiered Mattock kills wolf 1 with no snap; the
  Pick digs 3. [2] Wall 2, Swing 3, Drive Home 4 (F): two standing, 24 twice, both wolves; the told wolf cancelled.
  [3] forge Drive Home to bluesilver, take Raise the Fold.
- **Three Wolves.** [6] Cairn, Swing, Fold, Wall (F): the Fold's second fire mends and kills wolf 1. [7] Lampstone 2,
  Pick 4: wolf 3 shies, dig 3. [8] empty Work: the Fold kills wolf 3. [9] forge the Fold; take Hone.
- **Walking Rocks.** [12] Cairn, Wall, Mattock on the face (F): dig 4, the wall takes the 9. [13] Drive Home 3: two
  standing at lake-iron, 36, exactly the stone's health. [14] forge the Wall; take False Dawn.
- **The Ice Cave** (elite, day 4 forced). [17] Cairn, Swing, Hone, Drive Home (F): 102, dead on turn 1. Took a
  second Cairn.
- **Bear in the Hill.** [20] Cairn, Fold, Mattock on the face: dig 4, the Fold takes Maul. [21] Swing, Drive Home
  (F): 36 twice, the bear and the arrived wolf. [22] forge the Mattock; take a third Cairn.
- **The Great Tor.** [24] Cairn, Cairn, Wall, Pick (F): dig 4, the roots-metal wall takes Slam. [25] the Fold on the
  last free block. [26] Drive Home laid over the wall (F): 144, then the Fold's 32 kills the Tor. [27] False Dawn:
  both wolves stop. [28] empty Work wins. 70/70. [29] to [31] forge Chisel and Pick; take Light the Room.
- **Out of the Lake.** [32] Cairn, Cairn, Light the Room, False Dawn, Drive Home (F): eel 1 dead, eel 2 stopped.
  [33] Mattock dig 6, took 12. [34] Fold 4, Pick 5 (F): kills eel 2; the wave eel comes in. [35] empty Work wins.
  [36] forge Drive Home to lake-iron; take False Dawn.
- **Crawlers.** [39] Wall, Fold, Lampstone, False Dawn, Drive Home (F): crawler 1 dead, two stopped and settled.
  [40] Cairn, Cairn, Pick dig 4 (F). [41] Pick dig 2 (F; the screen said no card could dig). [42] Drive Home 340
  wins. [43] to [45] forge the Fold and the Wall; take a Wall.
- **Shell and Eel.** [47] Cairn, Cairn, Fold, Lampstone, Pick: dig 6. [48] False Dawn, Drive Home: 204 kills the
  Shell-Beast. [49] Mattock kills eel 3. [50] Drive Home 204 wins. [51] to [52] forge the Mattock; take Drive Home.
- **The Thing in the Lake** (elite). [54] Wall, Fold, Light the Room, Chisel, Pick dig 4. [55] Cairn 4, Wall 5 (the
  wall takes Strike 32). [56] Drive Home laid over the wall (F): 240 kills the serpent. [57] Pick dig 2 (F; the
  screen said no). [58] Drive Home 240 wins on turn 5. [59] to [61] forge; take a Fold.
- **Watch on the Shelf.** [63] Cairn, Cairn, Fold, Wall, Drive Home: 240. [64] Drive Home 340. [65] Pick dig 6.
  [66] empty Work wins. [67] to [68] forge Drive Home 2; skip.
- **The Mason** (Act 2 boss). [69] Cairn, Light the Room, Wall, Chisel, Pick dig 6; the Spear's 28 reached me.
  [70] Cairn 4, Drive Home 5: 340. [71] Fold 5. [72] Swing laid over the wall, Drive Home over the Cairn (F): the
  Mason, an eel and the Watch die. [73] Cairn 3, Drive Home 4: 340. [74] Chisel wins on turn 6. [75] to [77] forge;
  take Light the Room.
- **His Folk** (Act 3). [78] Light the Room, Cairn, Cairn, Wall, Swing, Drive Home (F): 340 twice. [79] Mattock dig 8.
  [80] Mattock 70 wins. [81] to [82] forge Drive Home to roots-metal; skip.
- **Lamp-eaters.** [84] Light the Room, Cairn, Cairn, Hone, Swing, Chisel: no wall in hand; 40 lost to hidden hits.
  [85] Light the Room 5, Drive Home 6 (F): 510 kills one; the Reach took me to 10. [86] Drive Home 660 wins. [87]
  take Set a Prop; then "follow His Folk" was refused.
- **The Menders' Yard.** [89] Light the Room, Cairn, Cairn, Wall, Wall, Drive Home (F): 660 kills the Mender. [90]
  Set a Prop. [91] Swing, Drive Home: 510 twice. [92] Mattock dig 8. [93] Drive Home 510 wins. [94] to [95] forge
  Drive Home 2 to roots-metal; take Light the Room.
- **The Shield-bearer** (elite). [97] Light the Room, Cairn, Swing, Wall, Prop: two Hammers broke the wall, 20 lost.
  [98] Cairn, Light the Room, Fold, Wall, Drive Home (F): 924. [99] Drive Home 924. [100] empty Work wins. [101] skip.
- **A Mender at the Wall.** [103] Light the Room, Cairn, Wall, Drive Home, Mattock dig 8. [104] Fold, Light the Room,
  Wall. [105] Swing over the Light, Drive Home over the wall (F): 340 twice, room cleared. [106] to [108] forge the
  Fold and the Wall to roots-metal; take a Wall.
- **The King.** [109] Light the Room, Light the Room, Cairn, Cairn, Mattock dig 8: his Blow did nothing. [110] Swing,
  Drive Home (F): 440 twice. The run is won.

### Run 2 (seed 1000010): no forge on Drive Home, the mason line

- **Wolves at the Door.** [1] Lampstone, Wall, Mattock dig 4: wolf 2 shies, the wall takes the bites. [2] Cairn,
  Chisel, Drive Home (F): 36 kills wolf 1. [3] Swing, Drive Home: 24 twice wins. Forge the Mattock; take Dazzle.
- **Under the Floor.** [7] Cairn, Mattock (26), Chisel: one digger dead, took 10. [8] Wall, Pick, Pick dig 3. [9]
  Pick wins. Forge Chisel; take Swing Through.
- **The Ice Cave** (elite, day 3). [13] Swing, Mattock (18 twice), Pick dig 2; took 21. [14] Cairn, Swing, Chisel,
  Drive Home (F): 48, the Thaw at 2; took Crush 23. [15] Pick wins. 26/70. Forge the Wall; take Raise the Fold.
- **Walking Rocks.** [19] Cairn, Lampstone, Swing, Drive Home (F): 24 twice, dead on turn 1. Take Set a Prop.
- **Bear in the Hill.** [22] Wall, Chisel, Mattock dig 4. [23] Cairn, Fold, Drive Home (24), Pick. [24] Mattock wins.
  Forge the Fold; take Hone.
- **The Great Tor.** [27] Hone, Read the Grain, Mattock dig 4; took Slam 22. [28] Fold, Swing, Set a Prop (F): two
  blocks, the meadow at six. [29] Cairn, Lampstone, Swing, Drive Home (F): 80 twice kills the Tor; both arrivals shy.
  [30] Mattock wins. Forge a Pick; take a second Fold.
- **Out of the Lake.** [33] Lampstone, Cairn, Wall, Mattock dig 6. [34] Read the Grain, Fold, Swing, Drive Home: 36
  twice. [35] Read the Grain, Fold 2, Dazzle. [36] Swing on the Cairn, Drive Home 72. [37] Swing, Pick. [38] empty
  Work wins on turn 6, 0 lost. Forge a Fold; take a Wall.
- **Crawlers.** [42] Cairn, Fold, Wall, Mattock dig 6; no light in hand, 29 lost. [43] Lampstone, Swing, Drive Home
  (F): 48 twice. [44] Wall, Fold, Chisel. [45] Drive Home 80 wins. Forge Fold and Wall; take Lampstone.
- **The Shell-Beast.** [50] Swing, Fold, Lampstone, Mattock dig 6. [51] Cairn, Wall, Wall, Drive Home 80 kills it.
  [52] Chisel. [53] Drive Home 80. [54] empty Work wins. Forge a Fold; take Brace.
- **The Thing in the Lake** (elite). [58] Lampstone, Fold, Fold, Wall, Wall. [59] Drive Home at block 1 (F): the
  serpent at 109. [60] Cairn, Pick dig 3 (F): the walls' gains kill it. [61] empty Work wins, 70/70. Take Brace.
- **Watch on the Shelf.** [65] Lampstone, Wall, Chisel, Drive Home, Pick dig 3; 12 lost. [66] Read the Grain, Swing,
  Mattock (26 twice), Brace: the Thrust took 7. [67] Cairn, Swing, Fold, Fold, Wall. [68] Drive Home 80. [69] Read
  the Grain. [70] empty Work wins. Forge Brace; take a Wall.
- **The Mason** (boss). [73] Cairn, Swing, Fold, Chisel, Pick dig 4; the Spear took 28. [74] Wall, Lampstone, Pick
  dig 2; two eels arrived. [75] Fold, Wall. [76] Brace laid over the wall: its Guard went into the Mason's Break; the
  Thrust took 16, 19 left. [77] the best row left the Mason at 5 (F); the Spear's 34 ended the run.

## What was done, what is open

Done: read the job's 26 arms; played two whole Hard runs (one won, one lost at the Act 2 boss) on a second route by
choice; read LN65's first-minute line on confirm seeds 100 to 299 with the fork runner; counted my Works and damage by
card; read each fork against my play and named the routes each arm leaves. No code, no ask filed: every item below is
in this lane's paths or already held by an ask or a later stage.

Open: finding 4 (the seam line, this lane) and finding 6 (fell-turn's direction, the referee's). Findings 1, 2, 3, 5,
7 and 8 belong to A1, A2, A3 and A4 as their late notes place them.
