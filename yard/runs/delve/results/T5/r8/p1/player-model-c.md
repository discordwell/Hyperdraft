# T5 r8 p1: player-model-c

Seat: a model player with the engine's tools, playing to win. I played one whole run of the pack on Hard, dev seed
1005813 (dev pool index 830), through `pnpm play:session` in the gameplay lane at `6b5a9ac8d`. Before each Work I
used the session's `forecast`, and I read the module's source to plan. Then I branched two copies of the run at a
reward and replayed the next fights with the other choice. I changed no code and started no other model run.

- The turn-by-turn log, with what I did and why: `run/notes/T5-r8p1-player-model-c.md`. `[N]` is the driver's log line.
- The session folders (each replays with every hash checked) are in the seat's scratch folder,
  `yard-trunk-lanes/delve/scratch/T5/r8/p1/player-model-c/`: `run-1005813/` is the run, and the `probe-*/` folders
  are the branches. The counting scripts and the job's summary are in `tools/` and `job-summary.txt` beside them.

**Carried and dropped from round 6.** Round 6's report was played before T3 round 6 and T4 round 4. Drive Home now
counts only the Cairns standing, Light the Room and Struck Lode are offered again, and three forks were added
(mason-blow, temper-step, light-room). I carried the method: forecast every Work, keep one log, count by script, and
replay a fork's question on a copy of the run. I dropped its readings of Drive Home's count, which was "everything
standing" then. I dropped its spike readings too, because I laid no spike this run. Its round-6 findings that I could
check again are listed under "Round 6's findings, met again".

## Result

I won the run with 31 of 70 health. I lost 153 health over 18 fights and won each fight in 1 to 5 Works (mean 2.7).
I took 2 of 17 reward cards, both of them Cairns.

| Act | Fights (Works) | Health lost | Elite, boss |
|---|---|---|---|
| The meadow | 6 (3, 1, 3, 3, 3, 5) | 29 | the Ice Cave won on T3; the Great Tor dead on T4, the fight won on T5 |
| The caves | 6 (4, 5, 2, 1, 2, 1) | 25 | the Lake Serpent dead on the first Work; the Mason dead on the first Work |
| The Old Country | 6 (4, 1, 4, 2, 2, 2) | 99 | the Shield-bearer's Menders dead on T2; the King dead on T2, having dealt 0 |

Every point of health I lost came in a Work with no wall built yet, or after the wall broke. The pattern is plainest
in Act 3. Its 99 points all came in the three fights whose first hand held no Drystone Wall: His Folk lost 42 on T1, the
Shield-bearer 38 on T1, and A Mender at the Wall 19 on T1. The three fights whose first hand held a wall, or that I won
on the first Work, cost 0.

## The job, read before play (`run/jobs/T5/r8/p0`, 146 chunks)

My summary of every chunk is `job-summary.txt` in the scratch folder. The numbers below are the ones that shaped my
play.

- **fell-turn.** As decided reads (a) 51.3% and (b) 1.8%, with 3.0 free blocks. fell-five-blocks reads 67.6%, 1.6% and
  4.2: that is 16 points over, past the interval of about 7.
- **mason-blow** (200 seeds of whole runs on Hard). As decided, the mason road wins 97.0%, the cairn road 81.0% and
  the smith 47.5%, so the mason's lead (c) is +16. Only strike-base holds both (a) and (b) with a lower (c): 89.0%, (b)
  48.4% against 49.3%, (c) +8.
- **temper-step.** As decided, the smith wins 93.0%, and the bosses fall on the first Work in 4.5%, 10.5% and 7.5% of
  runs. two-a-step: 82.0%, with 4.5%, 0% and 0%. whole: 98.5%, with 44%, 33% and 33%. waits: 55.5%, never.
  bar-by-place: 52.0%.
- **light-room.** Runs won with the card less without it: cairn road −13.0, mason road −6.5, smith −21.5. After it is
  set, a card is left in hand with no block free in 58% to 78% of Works. It takes 3.3% to 4.4% of the health taken off
  foes.
- **dig-price.** As decided, the best policy takes 78% of the meadow's ore, 12.5% of the caves' and 46.9% of the Old
  Country's.

## Mechanic actions, and how often (counted by `tools/count.py` from the log)

48 Works, none of them empty. I laid 156 cards: Cairn 33, Drive Home 28, Pick 25, Swing Through 18, Chisel 17, Read
the Grain 13, Drystone Wall 10, Mattock 8 and Lampstone 4. Things built: 33 Cairns, 10 walls and 4 Lampstones. I dug
13 times and took 56 ore: 19 of the meadow's 24, 22 of the caves' 36 and 15 of the Old Country's 48. The digs told 11
arrivals. 6 arrivals came in, and 12 told arrivals never came because the fight was won first. I raised 13 tiers at
the forge: Drive Home 3, Drystone Wall 3, Pick 3, Mattock 2 and Chisel 2.

Damage to foes, with overkill taken off: Drive Home dealt 3,433 of 4,636 (74.1%) from 17.9% of the cards laid, and
43% of the cards laid that hit (28 of 65; a dig is not counted as a hit). Chisel dealt 11.5%, Mattock 8.4% and Pick 6.1%. By act, Drive Home's share was 74%,
72% and 75%. Act 1 was played with the bare starter plus the forge, so the starter's own Cairn and Drive Home did
three quarters of the work. That is LN109's reading, seen in play.

The line that won the run: lay every Cairn from block 1, then Read the Grain or Chisel, then Swing Through, and Drive
Home last. Its hit is M at its tier times 1, 2, 4, 7 or 11 for 0 to 4 Cairns. Each Cairn also gives it a tier, so a
Cairn feeds it twice. With three Cairns at roots-metal it hit 378, twice when Swing Through came before it.

## Surprises (I expected one thing, and the rules gave another)

1. **[7], [38].** When a card kills the last foe, the Work stops: "The fight is over, so the card to the right
   does not fire." The face is the last block, so a dig can never follow the killing card in the same Work. The free
   dig is the Work before the win. I used it four times ([49]-[51], [58]-[60], [76]-[78], and [42]-[46], where it
   failed), and in three of them the tell never landed.
2. **The screens after [10] and [22].** "Noise: 0 of 3" was shown right after a 3-ore dig that had told an arrival. The counter shows what
   is left after a mark, not what the dig added (`noise/tuning.ts`: an ore is 1 noise, a mark is 3).
3. **The screen after [29].** A Mattock laid on block 3 covers the face, and while ore is left it digs instead of
   hitting. On the meadow's four blocks, a width-2 hit can only go on blocks 1-2 or 2-3 until the seam is dug out.
4. **[30].** "The Great Tor 1: you take 16: 0 into Guard, 13 taken by your walls, 3 off your HP." I lost 3 health,
   and the line opens with "you take 16".
5. **The screen after [65], and after [82].** On T1 the Old Country's foes show "Strike (next)", so LN94's rule
   works. On T2 the line says "Moves: Strike, Two Blows, Close Ranks over and over; which is next is not seen", yet all
   three had just struck and they cycle, so Two Blows was certain. This is rule light.order: the dark hides the next
   move. A player who counts answers it for free, so the dark costs nothing against a foe that cycles.
6. **Probe a1, [44].** With Light the Room on block 1, its 15 killed the last crawler before anything else fired, so a
   Mattock dig laid in the same Work never fired. The next line, "The dark heard you.", came after "The fight is over"
   (the ring passed a mark), followed by "What stirred in the dark never came."
7. **The screens after [88] and [89].** "Blow does nothing now: you have the shield that takes the King's first blow", then "Call Up His
   Folk does nothing now: you have the horn". The King's two moves before he died both did nothing. He dealt 0, as in
   round 6 (LN54, LN74).
8. **The screen after [1], and every screen where something stood.** "Draw pile: 3 (3 unseen). Discard: 0. Exhausted: 2."
   Nothing was used up: a Cairn and a wall stood on the course. The text prints "Standing: N" only when a module
   states `standing` (core `mechanic.ts`), and the course does not state it. LN40 asks for it, placed at A1.

## Turns where one choice was plainly the only one

- **The hand held Cairns and Drive Home.** The Lake Serpent [56], the Mason [63], the Lamp-eaters [72], the
  Shield-bearer T2 [83], A Mender at the Wall T2 [87] and the King T2 [90] each had one row: every Cairn from block 1,
  a tier card or Swing Through, Drive Home last. Each fight ended that Work. This is LN90's "plain play", and with Drive Home
  counting Cairns it is also the cairn road's whole decision.
- **[17].** The Ice Cave's rime froze blocks 3 and 4, which left one block. A wall was the only card that kept the
  Shards off.
- **Walking Rocks [7].** Cairn, Read the Grain, Drive Home (48) killed the Risen Stone (36) before it moved.

## Rules I read twice

- The noise counter (surprise 2).
- A Chisel's "the next card gains a tier" goes to the card on the next block, even if it is Swing Through, which
  has no number. At the King's T2 forecast, Chisel then Swing Through then Drive Home left Drive Home at "3 tiers up";
  Read the Grain in the Chisel's place gave it 4.
- Drive Home on the face hits, and only a Pick or a Mattock digs there.
- When a written arrival comes in mid-Work ("The room is cleared: more come in."), the cards to the right hit it
  ([38]).
- Several raises in one forge visit are allowed ([25]-[26], [52]-[53]). Ask `T7-forge-one-piece` questions this, and
  it is open.

## The forks, from my play

| Fork | Arm my play favours | Turns that show it | Routes each arm leaves, and what each asks |
|---|---|---|---|
| fell-turn | **As decided (four blocks).** The job's measure favours fell-five-blocks (67.6% against 51.3%, past the interval). LN43 keeps Act 1's curve, and on four blocks Act 1 already cost me 29 over six fights, 0 in four of them. | The first hand held two built things in 6 of 6 meadow fights, the Cairn in all 6. Order decided [1] (the wall left of the hits turned both snaps) and the Tor at [31] (Grain, Swing, Drive Home: 96). Blocks bound: one free block at [17], two at [2], [11], [23], [29]. | Four blocks: the Cairn, a wall and Drive Home leave one block, so Swing Through or a dig is the choice. Five blocks give room for both, which is easier for a player who knows the game. |
| fell-light | **As decided (lamp-free).** No arm meets the direction, and a Brace beats the light by 4.3 health in the job. | I laid a Lampstone 4 times. [30]: wolf 2 lost its move, and wolf 3 shied as it came in to the light. [37], [42]: Ravenous off, which saved 3 a hit on 5 hits. [75]: every later intent shown. A light that kept its block would have cost a block on the meadow's four. | lamp-free: the light is a one-Work card that then shines beside the course. lamp-keeps-its-block takes a block for the fight. lit-takes-a-tier is a tier on every hit, which feeds Drive Home first. |
| spike-bill | **No reading from play.** I laid no spike. Light the Room's three rings in probe a1 passed one mark, and that mark landed after the win. | Probe a1 [42]-[44]. | Open as the variant ring-and-a-half. My play adds nothing to settle it. |
| walls | **As decided (Guard first).** Neutral. | I held no Guard card, so the order never mattered. A wall stood in most Works that cost nothing. | No route differs. |
| won-fight | **As decided**, with the note that the free dig is the Work before the win. | 12 told arrivals never came. 3 of my 4 "dig, then win next Work" plans gained the whole seam for 0 health ([49]-[51], [58]-[60], [76]-[78]). | The waiting arm (what the noise told still comes after the room is cleared) would price these digs, and it is the cairn road's dig that it prices most, since that road wins in 1 to 2 Works. |
| seam-pay | **As decided (paid by ore).** | I dug in part 3 times ([10]: 3 of 4; [35]: 4 of 6; [65]: 7 of 8), whole 8 times, and not at all in 7 fights. Under pays-whole the three part digs pay 0, and I would not have dug the first two. | By ore, a part dig is a real choice. Paid whole, it is all or nothing. |
| course-length | **As decided (4, 5, 6).** | The Mason [63] needed five blocks: three Cairns, Chisel and Drive Home. The King [90] used all six. | Six blocks in Act 3 fit three Cairns, a tier card, Swing Through and Drive Home. 4-4-5 drops the tier card: still a kill, smaller. |
| draw | **As decided (over by two).** | Cards were left in hand at the end of nearly every Work, and no Work left a block empty for want of a card. What was missing was a particular card: Drive Home at [44], [67], [76], [82] and [89]. | Fixed five would leave the Old Country's six blocks short. |
| dig-price | **As decided (forge-cheaper).** | I took 79%, 61% and 31% of each act's ore, and made 13 raises. Drive Home went to bluesilver after fight 1, lake-iron after Act 2's fight 1, and roots-metal after Act 3's fight 1. | Cheap raises grow Drive Home first. Every route grows at the forge. |
| mason-blow | **No reading from play**; I defer to the job: **strike-base**, the one arm that holds (a) and (b) with a lower (c). | Raise the Fold was offered at [33] and [63], and I did not take it. | The mason needs walls and the Fold. A Fold dealt first in the first hand pushes out a Cairn or the wall (`index.ts` init deals a counting spike first). |
| temper-step | **No reading from play**; by the job's written direction **two-a-step**: the lowest (b) above none, with an (a) of 82% inside the band the other roads span (81% to 98%). quiet wins the same 93% as decided with less noise (32.7 against 36.5 an act), so the ring costs no runs. | Temper was offered at [63] and [83], and I did not take it. | The smith needs worked edges and does not use Drive Home. The cairn road's own first-Work boss kills ([63]) show that LN74's rare kill exists outside Temper too. |
| light-room | **The one arm fails its direction in my play as in the job.** Theory and test under Findings. | Probe a1 before [36], and [42]-[44]. | It suits a fight with several foes that lasts three Works or more. It does not suit a deck whose blocks carry multipliers. |

## What felt strong, and what felt flat

- **Strong.** Cairns with Drive Home. Two of the three Cairns were rewards I chose, so the road was built. Once three
  stood, every boss and elite of Acts 2 and 3 fell in 1 or 2 Works. The forge (13 raises). Walls at lake-iron or
  higher behind Cairns (48 to 108 health): every Work with a wall standing cost 0.
- **Flat.** Of 17 reward offers, only the Cairn beat a deck place. An elite paid a card choice like a regular fight's
  (one rare in three elite offers) and 30 gold, which has no use yet. The Lampstone mattered on 4 Works in 48. Read the Grain is only a tier.

## Findings, each with its theory and its test (LN85, LN86)

1. **Drive Home is still far stronger than the rest, and the first-hand rule arranges its partner** (LN70, LN109).
   - *Measured:* 74% of the damage from 18% of the cards laid, and 74% in Act 1 with the bare starter.
   - *Theory:* Drive Home is the one card whose hit multiplies with the row's state. Each Cairn gives it a tier and a
     multiplier step (1, 2, 4, 7, 11), while every other hit is M at its tier. The starter holds the Cairn, and the
     first hand deals two of the starter's three built things (Cairn, wall, Lampstone). That alone puts the Cairn in
     the opening hand about 2 times in 3, before the draw. The rule, not the player, arranges the partner.
   - *Test:* the Cairn was in 17 of 18 first hands. Without the second Cairn (probe a2), the Lake Serpent took 3 Works
     where the run took 1.
   - *Next test, for the fixer:* `pnpm discover:strength` with `tuning.mech.course.firstHand` 0, and with LN109's
     plain starter.
2. **Act 3's first Work is where the run bleeds, and each Cairn taken pushes the wall out of the first hand** (LN52,
   LN66).
   - *Measured:* Act 3's 99 health lost came in the three fights whose first hand had no wall. In each, the foes' cycle
     opens on its biggest hit: three Strikes of 14, two Hammers of 19.
   - *Theory:* the first hand deals two built things in shuffle order. The starter holds three built things (wall,
     Cairn, Lampstone); with three Cairns the deck holds five, so the wall's chance of a forced place falls from 2 in 3
     to 2 in 5.
   - *Test:* the wall was in the first hand in 5 of 6 meadow fights, and in 2 of 6 Old Country fights after two Cairns
     joined. That is a real price for the cairn road. It is the content of LN52's question, not a defect.
3. **Light the Room does little for its place in a deck whose blocks carry multipliers** (LN78, LN83, LN87, LN88,
   LN102).
   - *Measured:* on probe a1's screen before [36], Light the Room in Read the Grain's block left eel 2 at 45 instead
     of 2. Its first ring is 5, and none of it passed eel 1's Guard. Read the Grain's tier was worth 24, doubled by
     Swing Through. In that fight it was drawn twice and never earned its block: at [36] laying it would have cost 43
     damage, and at [38] the fight was won without it. In the three-crawler fight it earned its block: 5 and 10 to each
     of three foes, and the fight ended 2 Works sooner. But its own kill on block 1 cancelled the dig to its right, and
     that fight paid 0 ore against the run's 6.
   - *Theory:* its number grows with the Works it has fired and never with its tier or the row, so it pays only in
     long fights with several foes. Those are the fights a strong deck does not have, since it wins in 1 to 2 Works.
   - *Not seen:* the owner's "it didn't disappear sometimes". It kept its block every time, as LN99 decided.
4. **The words.** Surprise 4: the batter line opens "you take 16" when 3 health was lost. That line is the chassis's
   (`packages/protocol/src/narrate.ts`), so I filed ask `T5-take-partial` to the harness. Surprise 8: "Exhausted: 2"
   is shown for a Cairn and a wall standing (LN40, A1's). Surprise 6's line order is minor, and it is this lane's.

## Round 6's findings, met again

- **F6** (Act 3's board lists a closed lead). Not met: day 2 of Act 3 showed two leads I could follow.
- **F1 and F2** (the seam line's tier). The lines read true in every fight.
- **F5** (the ladder line). It now says "but Light the Room's do not".
- **F7** (a first turn in the dark). Turn 1 now shows the first move. From turn 2 the next move is hidden by rule
  (surprise 5).

## Done, and open

**Done:** I read the job (146 chunks) and played one whole run on Hard to a win, laying every row after a forecast. I
probed two rewards on copies of the run (Light the Room, the second Cairn) and gave each fork a reading with the
turns that show it. I counted the actions and the damage by script, and gave each finding a theory and the turns that
test it.

**Open:** nothing that is this stage's to fix and that I found unfixed in my own paths: I change no code.
- The "Exhausted" line is LN40's, placed at A1.
- The batter line's wording is the chassis's text: ask `T5-take-partial`, filed this round.
- Drive Home's strength and LN109's plain-starter arm belong to this round's fixer and the gate. I did not run
  `pnpm discover:strength`.
- The rest is in my result's `left`.
