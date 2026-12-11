# T5 round 8, player-first-timer-b: one Hard run as a first-timer

Seat: a first-timer who has read only the front page (title "The King Below" and its hook). The text game shows no
intro (`session story`: "No story yet"). I played one whole run on Hard through `pnpm play:session`, on dev seed
1008211, in the gameplay lane at 6b5a9ac8d. I used `session forecast` before nearly every Work, because the screen
offers it to a new player ("To see what a Work would do before you pay for it"). I read forks.json and the job
only after the run, as round 6's seat did.

Files, all in my scratch folder
(`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r8/p1/player-first-timer-b`):

- the run: `run1/log.jsonl` (91 lines)
- the tallies: `tools/tally.py`
- the job reading: `tools/job.py` and `job-summary.txt`

My turn-by-turn log is `run/notes/T5-r8p1-player-first-timer-b.md`.

## Result

**Won on Hard at 18 of 70 HP.** The run was 18 fights, 47 Works and 153 cards laid, with no empty Work.

HP lost was 210 in all:

| Act | HP lost |
|---|---|
| Act 1 | 23, all on the Ice Cave's first turn with no wall in hand |
| Act 2 | 80 |
| Act 3 | 107 |

Every point lost in Act 3 came on a fight's first enemy turn while the intents were hidden:

| Fight | HP lost on turn 1 |
|---|---|
| His Folk | 42 |
| Lamp-eaters | 20 |
| Shield-bearer | 26 |
| Mender at the Wall | 19 |

The three bosses cost almost nothing:

- The Great Tor: 0 HP lost.
- The Mason: 28, from one Spear past the walls on his first turn.
- The King: 0. He never acted. His Blow was stopped by the shield, his Call Up by the horn, and he fell before Stand in the Dark.

The starter on this build is the one the owner played: Drive Home now counts Cairns, and the starter holds the
Cairn, Read the Grain and Swing Through. LN109's plain starter is not in the lane.

## The run in short (log lines in brackets)

**Act 1, the meadow, 4 blocks**

| Fight | Turns | HP | What happened |
|---|---|---|---|
| Wolves at the Door | 3 | 70 to 70 | [1] Cairn, wall, Chisel, then a Pick dug 4. [2] Lampstone, Swing Through, Drive Home: 16 twice, and two wolves lost their move. [3] Drive Home and Mattock finished it. |
| Under the Floor | 3 | 0 lost | Drive Home 24 felled the first Digger at [7]. |
| Walking Rocks | 3 | 0 lost | [14] I dug before the killing Work, because a told arrival "never came" once the room was clear ([9]). [15] Drive Home 96. |
| The Ice Cave (elite) | 2 | 23 lost | [20] Two Cairns and Drive Home dealt 96. The Thaw fell on its second turn. |
| Bear in the Hill | 2 | 0 lost | Fell to Drive Home 96 at [26]. |
| The Great Tor (boss) | 6 | 0 lost | With two Cairns and a wall standing, four of the six Works had one free block ([30] to [34]). The roots-metal wall took every hit. |

**Act 2, the caves, 5 blocks**

| Fight | Turns | HP lost | What happened |
|---|---|---|---|
| Out of the Lake | 3 | 0 | |
| Crawlers | 3 | 20 | |
| Shell and Eel | 2 | 18 | [49] Temper with three bluesilver tools to its right lifted each 9 tiers. Pick 94 and Pick 94 felled the 100-health Shell-Beast on Work 1, and the Mattock dug 6. |
| The Thing in the Lake (elite) | 3 | 0 | Felled on Work 3: Chisel 124 and Pick 124 at [57]. |
| Watch on the Shelf | 2 | 14 | |
| The Mason (boss) | 2 | 28 | [66] 228 damage. [67] Swing Through and Drive Home dealt 136 twice. |

**Act 3, the Old Country, 6 blocks, intents hidden until a light stands**

| Fight | Turns | HP | What happened |
|---|---|---|---|
| His Folk | 2 | 65 to 23 | |
| Lamp-eaters | 2 | 35 to 15 | |
| The Menders' Yard | 2 | 0 lost | Two walls stood on Work 1. |
| The Shield-bearer (elite) | 2 | 39 to 13 | |
| A Mender at the Wall | 2 | 25 to 6 | My own error at [86]: I changed a forecast line without forecasting again. See finding F4. |
| The King | 3 | 0 lost | 825 health. Drive Home with three Cairns dealt 308 at [91]. |

**Rewards.** I was offered 17 card choices. I took 8 cards and skipped 9:

- Hone
- Cairn, three times
- Drive Home
- Temper
- Light the Room
- Drystone Wall

I made 15 forge raises. Three forge visits each raised two cards: [21] and [22], [51] and [52], [63] and [64]. That is ask T7-forge-one-piece, A1's.

## Mechanic actions used (tools/tally.py)

**Cards laid:**

| Card | Laid |
|---|---|
| Cairn | 34 |
| Pick | 28 |
| Drive Home | 24 |
| Chisel | 14 |
| Drystone Wall | 13 |
| Temper | 13 |
| Swing Through | 8 |
| Mattock | 7 |
| Lampstone | 6 |
| Hone | 2 |
| Light the Room | 2 |
| Read the Grain | 2 |

**Damage dealt**, 6,355 in all, overkill counted:

| Card | Damage | Share |
|---|---|---|
| Drive Home | 2,956 | 47% |
| Pick | 1,542 | 24% |
| Chisel | 934 | 15% |
| Mattock | 858 | 14% |
| Light the Room | 65 | 1% |

The smith's tools dealt 53%, almost all of it with Temper beside the course. Two routes carried one deck. Round 6's
seat had Drive Home at 69%.

**Digging and noise:**

- 14 digs took 65 ore.
- Share of each act's seam ore dug: Act 1 23 of 24, Act 2 34 of 36, Act 3 8 of 48.
- No dig was made on a winning Work. The face is the last block, so a Work that kills never reaches it.
- Rings: Temper 23 noise, Light the Room 5.
- Three told arrivals came in, "heavier for all the noise". None cost HP: a wall took the hits, or the arrival fell in the Work after it came.

**Light:** I laid the Lampstone 6 times. On the meadow it made foes lose a move in one fight only: at [2] two wolves lost theirs, and a third lost its move as it came in.

## Each time the game surprised me

1. **[1] Two lines that disagree.** The screen said "The last of them are in: beat the 3 standing to win the fight." beside "A Starving Wolf (16 health) is coming." This is routed to the harness by LN35.
2. **[24] Noise that carries over.** After three fights each ended with "What stirred in the dark never came.", the Bear's screen opened with "The noise of your earlier fights in this act still carries here." and a wolf already coming. Nothing told me before that the act keeps a count.
3. **[37] Six noise told one arrival.** Light the Room rang 1, Temper 1 and the dig 4. The screen had said "At 3 the dark hears you, and a Lake Eel (50 health) wakes". After the Work it showed one told eel "(65 health, each hit 2 harder)" and "Noise: 0 of 3". At [44], 8 noise told one eel at 80 health. The rule is in the module, but no screen says it: "One Work wakes one arrival, however many marks it passed" (mechanics/noise/index.ts:188).
4. **[19] Hone lifted the wrong card.** Hone's "The next card gains a tier" went to Swing Through, which has no number, so the tier was lost. That is the rule as written. Hone and Swing Through both want the place just before the hitter.
5. **[25] and [86] Temper lifted nothing in its own Work.** With one tool to its right, it did nothing. At [86] a Pick laid on the seam's face was the second tool Temper counts, even though that Pick digs and hits nothing. Without it the Mattock fired at roots-metal for 50 twice, not roots-metal +3 for 110 twice. The rule is sound, but nothing says a digging Pick counts.
6. **[69] Hidden strikes on Act 3's first turn.** Each Folk's Moves line showed "Strike (next)", but the number was hidden. With no wall in hand, I took 14 three times. The light I laid that Work came too late for that turn. From turn 2 on, the Moves line says "which is next is not seen" ([78]).
7. **[57] The elite paid commons.** The elite's reward was 30 gold and three commons: Wall, Pick and Muffle. Gold had no use all run, and I ended with 569.
8. **[67] Ore with nothing to raise.** After the Mason there was no forge line. Every numbered card was lake-iron, so 6 lake-iron and 2 bluesilver ore sat idle. The run ended with 8 roots-metal and nothing to spend it on.
9. **[76] A forge on the lead page.** The lead page offered "Forge Drystone Wall #18 to bluesilver (4 lake-iron ore)". This was the only forge outside a reward screen.
10. **[85] A doubled Mattock on the face digs, then hits.** In a forecast, Swing Through with a Mattock on the face dug the seam out on the first fire and hit for 110 on the second.

## Turns where one choice was plainly the only one

These 12 Works were plainly one choice, because the forecast showed the only Work that won the fight or kept me alive:

[3], [9], [15], [20], [26], [39], [45], [67], [74], [83], [87], [91]

These 7 Works had one free block, so the only choice was which card to lay: [14], [15], [30] to [34].

## Rules I read twice

- **Temper's text.** It says "fires 3 tiers up when one of them is bluesilver or better, 9 when two are, and 18 when three are". "Them" turned out to be the tools laid in that Work, not the deck. "9 tiers up" prints as "roots-metal +7", which is past the five tiers the screen lists. I understood it only from forecasts at [24] and [25].
- **Noise.** I read two counters for one act. The screen shows "Noise: N of 3" and also "A ... is coming", and the act's count is never shown. I inferred one noise per ore only after two digs ([1], [7]). The first card text that says dug ore makes noise is Struck Lode's, on the Act 1 boss reward at [34]: "as dug ore does".
- **The King's Stand in the Dark.** The line reads "gains 35 Guard, 4 Rise and mends 12, unless you have the bucket the King's menders patch him with" ([90]). The bucket stops only the mend (content/kit.ts lines 11 and 12), but the line reads as if it stops the whole move. I filed ask T5-unless-held to the harness: the clause is built by core text/render.ts conditionText.
- **Light the Room in the caves.** Its text says "On the meadow, a night thing in the dark loses its next move". In the caves and the Old Country the card does not say what its light does. The course line says it in the caves ("A light you set down settles them"). In the Old Country it says only that intents show.

## The forks: which arm my play favours

The job is the r8 p0 run, 20 dev seeds. Its whole-run forks use 200 seeds. My summary is in `job-summary.txt`.

| Fork | My play favours | The turns and the numbers |
|---|---|---|
| fell-turn | As decided. I flag fell-five-blocks only on order. | **Job:** as decided meets both lines (order 51.3%, budget 1.8%). Five blocks reads 67.6% and 1.6%, with 4.17 free blocks against 2.97. **My play:** at the Tor, after I built two Cairns and a wall, [30] to [34] were one-card Works where order could not matter. With five blocks two would have been free. **Why I keep as decided:** the owner approved Act 1's curve (LN43), and as decided holds both lines. The first hand dealt a Cairn every fight. The one hand with no wall, the Ice Cave at [19], cost the 23 HP. |
| fell-light | lit-takes-a-tier | **Job:** as decided, the light loses 0.095 HP more than never laying it and 4.28 more than a Brace. lit-takes-a-tier is the only arm under the dead control: it loses 0.43 less. **My play:** the Lampstone paid once, at [2], when two wolves lost a move. It did nothing at [19], because the front foe is always lit. A light that also lifts the row would have earned its place at [19] and [55]. |
| spike-bill | Keep it open as the variant | **Job:** as decided, Temper's bill is -0.25 and the Fold's +15.15. Ring-and-a-half raises the Fold to +41 but drops its acts cleared to 0.10. **My play:** Temper rang 23 noise and the told arrivals cost 0 HP. Fights ended in 2.6 Works, so "what stirred never came" ([39], [45], [57], [62], [67], [87], [91]). Temper's bill is not felt in either arm. Settling it in whole runs is A2's (LN29). |
| won-fight | The other arm, which a cleared room still brings in what was told | It has no switch (ask T4-won-fight). **Job:** 11.4% of dig turns are on the winning turn. **My play:** 0 digs on a winning Work, but I dug the Work before the kill three times ([14], [44], [56]). Each dig was free because the told arrival never came. The job's measure undercounts that free dig. |
| seam-pay | As decided (a part pays) | **Job:** as decided, part 11.1%, whole 17.6%, none 71.3%. **My play:** I dug two seams in part: 3 of 4 at [7] and 4 of 6 at [37]. Under pays-whole neither would have paid. The tiers dug every other seam whole with one card. |
| course-length | As decided | **Job:** as decided, Salt order 44.4% and budget 3.7%, Hall 66.3% and 2.2%. Four-four-five reads lower on order (29.2%, 51.8%). **My play:** 5 and 6 blocks always had a use. My largest Works were [49], [66] and [82], with four to six cards and two routes in one row. |
| draw | As decided | **Job:** blocks bind 76%, 71% and 75% of turns at four, five and six blocks, against 46% and 35% at a fixed five. **My play:** I had cards left over in almost every Work. |
| dig-price | forge-at-a-seam or forge-dearer for Acts 1 and 2 | **Job:** as decided the Fell's best policy takes 78% of the ore. **My play:** I took 96% and 94% of Act 1's and Act 2's ore. Ore sat idle at the Act 2 boss ([67]) and at the run's end. **Act 3 is a different cause:** I took 17% of its ore because a dig costs a Work while hidden hits land, not because of the price ([70], [86]). |
| mason-blow | No reading | I skipped Raise the Fold at [26] and never played walls as a road. **Job, as decided:** the mason wins 97.0% against cairn 81.0% and smith 47.5%, a lead of +16.0. strike-none leads by -6.5, with the mason at 74.5%. |
| temper-step | As decided | **Job:** the smith wins 93.0%, and bosses fall on their first Work 4.5% (Tor), 10.5% (Mason) and 7.5% (King). "whole" kills 33% to 44% of bosses on their first Work, and "waits" wins 55.5%. **My play:** Temper's own Work with three tools felled a 100-health foe on Work 1 ([49]). With one tool it did nothing ([86]). No boss fell on its first Work: the Tor fell on Work 5, the Mason on Work 2 and the King on Work 3. The arranging is real and the kill is rare. |
| light-room | One arm. The card is a dud. | **Job:** with Light the Room every road wins less: cairn -13.0, mason -6.5 and smith -21.5 points. Its share of the health taken is 3% to 4%. **My play:** 2 lays, 5 fires, 65 damage (1%) and 5 noise. The theory and its test are below. |

### Light the Room: what it costs, what it gives, where its play goes wrong (LN85, LN86, LN102)

**What it costs.** It costs a card place, a block for the fight, and 1 noise every Work. LN99 measured that the block
is not what it costs. LN102 measured that the opening-hand deal is.

**What it gives.** It gives light and 5n damage to each foe on its nth fire.

- **The light repeats what you already have.** The Lampstone gives the same light and then leaves its block. That is how I lit the Act 3 fights at [69], [73] and [86].
- **The damage is small.** My fights lasted 47/18 = 2.6 Works. In three Works it deals at most 5 + 10 + 15 = 30 to each foe. The same block held a Cairn (+1 tier to the cards on its right, and one more count for Drive Home) or a Temper-lifted tool (100 to 134).
- **Its light comes too late in Act 3.** Light matters most in Act 3, where every point I lost came on the first enemy turn, before any light laid that Work could act ([69], [73], [82], [86]).

**The theory.** It is weak because its light repeats the Lampstone's and comes after Act 3's first hits, and its
hit grows too slowly for fights of two or three Works.

**The test.** Retune one thing at a time and read whether it now saves health in Act 3's regular fights, the job
LN102 names. Measure whole runs on Hard with and without the card, by Act 3 HP lost on fights' first enemy turns:

1. In every place, the foes it first lights lose their next move, as night things do on the meadow, so a Light the Room laid on Work 1 answers that Work's hidden hits.
2. Or it fires its full hit from its first Work.

I did not see LN87's "did not go away" in my two lays.

## Findings for a fixer

The gameplay lane's paths unless noted.

- **F1 (worst 4): Act 3's first turn has no answer a first-timer can see in time.** 107 of 107 Act 3 HP lost came on first enemy turns with intents hidden. The Moves line shows the move ("Strike (next)") but not the number. A light laid in Work 1 shows intents only after the hits. This is LN53's finding, held on this build, and it is routed to A1 and A3.
- **F2 (worst 3): Light the Room is still a dud on this build.** In my play it dealt 1% of the damage. In the job, every road wins less with it (-6.5 to -21.5 points). LN102 places its retune at T5. The theory and the test are above.
- **F3 (worst 3): Noise cannot be predicted from the screen.** The rule "One Work wakes one arrival, however many marks it passed" ([37], [44]) is never shown. The act's count is never shown ([24]: "still carries here"). The forecast says only "The dark heard you", with no number. The words belong in delve's noise module (mechanics/noise/index.ts lines 188 and 193 hold the rules).
- **F4 (worst 2): Temper's text does not say what "them" counts.** It means the tools laid in that Work, and a Pick that digs counts. The in-Work rule ("one step less") is hard to apply without a forecast. At [86] I lost 120 damage by moving one card, the digging Pick. This is in mechanics/course/words.ts.
- **F5 (worst 2): Ore piles up with nothing to raise.** At the Act 2 boss's reward, 6 lake-iron and 2 bluesilver ore sat idle, because every numbered card was already lake-iron. The run ended with 12 ore idle. This is dig-price's reading.
- **F6 (worst 2): The intent's "unless" clause stays when the condition is met.** "Stand in the Dark: gains 35 Guard, 4 Rise and mends 12, unless you have the bucket" prints while the bucket is held, and reads as if the whole move is stopped. Filed as ask T5-unless-held to the harness (core text/render.ts conditionText).
- **F7 (worst 1): Light the Room's text names only the meadow's effect.** In the caves and the Old Country the card does not say what its light does there.

## What felt strong, what felt flat

**Strong:**

- Temper with three bluesilver or better tools in one Work ([49], [66], [82]).
- Drive Home with three Cairns (308 at [74], [83] and [91]).
- Two routes worked in one deck, each needing its own partners: Cairns for Drive Home, forged tools for Temper.

**Flat:**

- **Act 1 on Hard** cost 23 HP with the forecast in hand. The owner has approved that curve for a player who knows the game (LN43), so this is no finding.
- **The King did nothing** on any of his turns, because I held the whole kit (LN54, LN74). This is A4's.
- **Light the Room** did little (F2).
- **Elite rewards and gold.** The Act 2 elite offered three commons and gold has no use (LN28, LN45). These are A1's and A4's.

## Carried from round 6's report, and dropped

**Carried**, because they still hold on this build:

- Noise cannot be read (now F3, with the rule named).
- The run layer is the first game's lead board, with one-choice days ("Today you can only follow ...").
- Gold has no use.
- The forge raises two cards in one visit.
- "The last of them are in" shows beside a told arrival.
- "Exhausted: N" counts standing things.
- Rise is explained only once a foe holds it ([14]).
- The King does nothing once the kit is held.

**Dropped**, because they are fixed on this build:

- Temper's idle line now names the tools ([55]: "no Pick, Mattock, Sledge or Chisel is to its right").
- The King's whole-move intent ([88], [89]: "Blow does nothing now: you have the shield ...").
- The tier line now says Temper's and Light the Room's numbers do not grow.
- The Lampstone-as-standing question no longer applies, because Drive Home counts Cairns.

**Dropped as not met:** Struck Lode's ore in the seam count. I never laid Struck Lode.

## Done and open

**Done:**

- One whole Hard run, won at 18 of 70 HP, with a log a reader can follow.
- Counts of the mechanic actions.
- Surprises, one-choice turns and rules read twice.
- Each fork's arm from my play beside the job's numbers.
- A theory of why Light the Room is weak, with its test.
- One ask filed: T5-unless-held.

**Open:**

- F1 to F7 above.
- No mason road was played.
- No second run.
