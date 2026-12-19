# A3 r2 p0, judge-bold: the pool as built, read for what could go off

Seat `judge-bold`, stage A3 (the pool) of `beast`, round 2, part 0. Lens: what could go off, and what is capped for no
reason. This seat changed no code. It filed one ask (`A3-routes-first-phase`, to the harness). Notes:
`run/notes/A3-r2p0-judge-bold.md`.

Read:
- the pool as built, every card at both tiers and every trophy, rendered by core's own words (`cardTextAt`,
  `relicText`) on the lane's head, content hash `4b71cb3d9609c8e6`, the gate's;
- `yard/games/beast/mechanics/cage/` (`rules.ts`, `tuning.ts`, `trophies.ts`, `pool/*.ts`, `ops/*.ts`),
  `yard/games/beast/content/` (`statuses.ts`, `things.ts`, `fights.ts`, `relics.ts`) and `yard/games/beast/bible/plan.ts`;
- the gate's verdicts (`run/verdicts/A3.json`), the dud census (`run/lab/census.md`), the strength readings;
- round 1's results (`run/results/A3/r1/`: judge-bold, the synthesis, the integrator, the fixer);
- the late notes and the asks.

Round 2 has no drafts. The one thing judged is the pool as built. Every edit below names a file from the lane's root.

## 1. The rank

No drafts this round. In their place, the pool's six routes are ranked by the bold lens. Each rank weighs what its
spike reaches and what stops it. The act readings are round 1's: Act 2's size, 40 dev seeds, the trusted player
(`run/results/A3/r1/p1/integrator.md` 4.2).

| Rank | Route | Acts of 40 | What goes off | What stops it | Keep | Change |
|---|---|---|---|---|---|---|
| 1 | the Show | 17 | Hype never falls (promise 16). Go Viral doubles it every cycle, and Megaphone copies stack. Premiere Night spends it all at 6 a Hype. The synthesis worked 94 Fright on one thing by turn 2. | nothing in the pool | all of it | B18, B20 feed it from two other routes |
| 2 | the Giveaway | 19 | The count lasts the fight. The Prize Wheel draws on every card used up, and Empty the Warehouse cashes the hand. | nothing; with its readers out it clears 7, with its makers out 2: arranged | all of it | none |
| 3 | the Volume | 10 | Louder! doubles what lands once for each copy this turn, Make Some Noise! multiplies a big card by 1 + its copies this fight, and Up to Eleven makes every card after it big. | The big noise starts at 0 each turn. Echo Chamber carries half, so the count never passes twice one turn's noise. | all of it | B19 |
| 4 | the Build | 5 | Under Scaffolding, Double Up doubles every turn, and Deluxe Cage adds half again for each copy. | every door takes every bar unless it is kept (promise 5) | the keepers as built | none |
| 5 | the Crowd | 0 | the room in at once and the square of its heads | at a lone big thing its heads readers read one head | the chain and the guests | B16, B20, B21 |
| 6 | the Dread | 0 | Creeped Out lands every turn, with no decay and no top | its spike runs the whole room in with nothing that holds it | the makers, Night Terrors, Double Feature | B15 |

## 2. The routes measure, read from its cache

`bold.routes` and `bold.spike-proved` read nothing: `runs/beast/lab/routes.json` has never been written.

- **The trunk's run stopped.** It ran from 02:40 to 06:03 UTC and stopped at chunk 5218 of 5284
  (`run/lab/routes.progress.json`).
- **This seat ran it again from that run's cache.** The cache was copied into this seat's scratch
  (`pnpm yard stage scratch A3 --game beast --round r2 --part p0 --seat judge-bold`, folder `routes/`). The command was
  `pnpm discover:routes --game beast --runs 0 --workers 2`, niced, writing into the same scratch.
  - It hit the cache for all 5218 chunks and played its first phase to the end, at about 6140 chunks: each scaler
    alone at up to three copies, and among filler.
  - Its log at the first phase's end: "starting by themselves at the line 2.5: none".
  - It then began the partner search, which takes hours more on two workers. It was stopped as the seat ended.
  - **Its cache stays in that scratch folder for the round's runner to copy.** It holds the whole first phase and the
    partner search's first chunks. The partner search writes `routes.json` only once it ends.
- **The first phase, read from the cache.** The measure writes nothing until its partner search ends, so I replayed
  `measureScalers`' first loop from the cache (scratch `replay/phase1.ts`, `replay/phase1-all.tsv`; it played no
  chunk). That gave the readings of all 55 scalers.
  - The base: 13.6 a turn early, 11.6 late. The line is 2.5 (`routes.line`).
  - **No scaler starts by itself.**
    - Alone, each scaler reads 0.81 to 1.76.
    - Among filler, each reads 0.94 to 1.24, and for every scaler 0 of 24 hands clear the line.
    - Highest alone: Turn It Up 1.76 at three copies (1.24 among filler), far above the next. After it: Double Take
      1.23, Domino Effect and Bargain Bin 1.18, Packed House 1.13, Short Circuit and The Unboxing 1.12.
    - Lowest alone: Mixed Company 0.81, Behind the Bars 0.81, Lean In Hard 0.82, Cage Match 0.82, Wall of Sound 0.82.
  - Turn It Up's three-copy chunks ran 220 to 440 s each, where the median chunk took 1 to 3 s: its draw grows the
    hand toward the deck, and the turn search grows with it.
- **What this means for the bands.**
  - Beast is measured in the refill shape. The cage's `atZero` is `"stays"`, so
    `yard/packages/discover/src/shape.ts` keeps each thing's health and refills the room as it clears. A turn's work is
    then capped by the nerve standing in the room.
  - Ask `T3-refill-line` (open, to the harness) says `routes.line` was set on health-stressed controls. It was never
    read in this shape. T3's stand-in read beast's best route at 1.46, and at 2.39 with every push at 0.
  - Readings of 0.81 to 1.76 fit that ask. When the partner search ends, I expect both bold bands to fail on the line.
  - **That is a cap in the measure, not in the pool:** a spike that shuts a whole room in one turn reads the same as
    one that just shuts it. The pool is not to be retuned to meet that line until the ask is answered.

## 3. Caps, in any spelling, with the card each sits on

I searched the pool as built for every spelling of a cap:
- a switch, or a once a turn or a fight on a scaling source;
- a "first", a threshold, a decay, or a natural top;
- a used up on a scaler, or a small flat number among scaling peers.

**Round 1's removed caps are all still out.** In the pool as built:
- Go Viral is not used up.
- Make Some Noise!, Louder!, Megaphone, Scaffolding, Speaker Stack, Deluxe Cage, Superfan, Up to Eleven and Double
  Feature each add per copy (`rules.ts` 601 to 611; `ops/build.ts` 193; `ops/show.ts` 146; `ops/volume.ts` 92, 135;
  `ops/dread.ts` 294).
- Spooked stacks, and Party Popper draws on every big card.

### To change (each one is an item of section 6)

| Card | The cap | Where it is written | Item |
|---|---|---|---|
| Lights Flicker | Its cash-in runs the room in with nothing to hold it: the spike lands with no door. | `mechanics/cage/pool/dread.ts` `flicker` | B15 |
| Domino Effect | One neighbour only: the chain card stops after one link. | `mechanics/cage/ops/crowd.ts` `passOn` | B16 |
| Studio Audience | A threshold, "each cell of 3 heads or more" (L124: no narrow condition). | `mechanics/cage/trophies.ts` `studio_audience` | B17 |
| Going Live | Half the noise, and it is played on the quiet turn: the bridge pays 1 (the gate's one dud). | `mechanics/cage/pool/show.ts` `going_live` | B18 |
| Echo Chamber | A decay: half carries, so the big noise never passes twice one turn's. It stays as a rare. Its go-all-in form is new. | `content/relics.ts` `carryBps: 5000` | B19 |
| The Crowd Goes Wild | It counts things, not heads, so a Special Guest cannot raise it. | `mechanics/cage/rules.ts` 343 | B20 |
| Peer Pressure | It reads the push in the cage, which at a lone big thing is the few small things in it. The Crowd has no reader of its own count onto what is loose. | `mechanics/cage/pool/crowd.ts` `peer_pressure` | B21 |

### Kept, each for a reason other than strength

| Card | The cap | Why it stays |
|---|---|---|
| Starstruck (Selfie, Free Samples, Cut to Black) | One share at any number of stacks (`content/statuses.ts` 8 to 10, 38) | A share for each stack falls toward a hit of nothing, a safe wait (LN179, LN180). Short Circuit and Never Seen This Before read the stacks. Selfie (+1.17) and Free Samples (+1.09) pay in the census. |
| Squeeze In | Used up on a scaler (`pool/crowd.ts` 29) | Its count, the push in the cage, is what every deck's run-ins fill. Not used up, it is a door every turn with nothing arranged (LN297, B5.24-routes). |
| Prize Nobody Asked For, You Won a House! | Used up | Promise 9. A lost move that repeats is a safe wait (LN179, LN180). |
| A Hundred Days | Used up | The owner's example card (LN7) as built. Tally Marks and The Tally Wall read its cells over the run. |
| Every dare | Used up | Promise 20. |
| The cell takes every bar | A door resets the Build's count | Promise 5. Scaffolding, Measure Twice, The Old Padlock and Folding Chairs lift it (L21). |
| Mixed Company, Mixed Bag | They read classes, a top of three | The variety payoff (L28). The top is the game's number of classes; no card writes it. |
| Never Seen This Before, Prop Box | They read the statuses on a thing, a top of eight | The same. |
| Whistle | 3 bars flat, beside Speaker Stack's bars of the Loud | A flat uncommon trophy (B5.14-rarity-guidelines). |
| Last One In, Conga Line | "at half their nerve or more" | An arranged condition: the spread makers set it. |
| The Bullhorn | It reads the Loud as printed | So it lifts what a deck drafts big, not what Up to Eleven lifts (LN297). |
| Empty the Warehouse | The kept cards stay in the hand | Duck is the means LN153 asks every deck to hold. |
| A burst halves Creeped Out | | The mend of LN152 and LN154: a cost. |
| 60 plays a turn, a hand of 40 | | Guards against a true infinite. `sim:loops` found 0 loops. |
| No card played twice in a turn; a plain draw-two puts one back | | Promise 12. Instant Replay waits on `A3-replay`. |

## 4. Archetypes whose route does not go off

Every archetype has a route on paper (`plan.ts` `archetypes`, synthesis 8.1). Two clear no act.

**The Dread: 0 of 40, and 0 of 10 under the fixer's 21 retunes.**
- The cause, from the fixer's traces (`run/results/A3/r1/p1/fixer.md` 2.2):
  - Its cash-in and its landings run the whole room in on one turn.
  - The door is then held for 20 to 42 health.
  - Nothing in the route both holds a room and ends the fight fast.
- **Every route that clears acts has a reader that turns its own count into bars.** The Show has Crowd Barrier, the
  Volume has Wall of Sound and Speaker Stack, and the Giveaway has Bars on the House. The Dread's one such reader makes
  Block (Under the Covers).
- The fixer's "Under the Covers as bars" read 0 of 10 because its bars come on another card and another turn from the
  run-in.
- B15 puts the hold on the cash-in itself.

**The Crowd: 0 of 40.**
- It dies at the Eyes and the drains, and with its Act 3 payers at the boss.
- The cause (integrator 4.2, fixer 2.2): at a lone big thing its heads readers read one head.
- At a big thing, the count the player can arrange is Special Guest heads. Plus One makes them on the small things
  beside it, and Name Tags and Collector's Shelf raise them.
- The pool reads heads as cards (Head Count), Block (Lean In Hard), Hype (Group Photo) and bars (Packed House), but
  never as Fright on what is loose.
- B21 is that reader. B16 and B20 make the room's spike and its bridge into the Show bigger.

## 5. Scalers that start themselves

**The measure calls none of the 55 self-starting** (section 2, and its own log line). So the measure gives no count to
move for B5.24-routes or LN297.

One scaler is close. The change below is for when a later reading calls it self-starting, and only then. That reading
is the tier reading (`pnpm discover:routes --game beast --tier reached`), where its better face gains 5 Hype.

| Card | What it reads | Why it is the one to watch | The count to arrange instead, as one edit |
|---|---|---|---|
| Turn It Up | your Hype | It gains 3 Hype, then draws a card for every 4, so it feeds itself. Alone at three copies it reads 1.76, against 1.23 for the next scaler. | Swap its two operations (`pool/show.ts` `turn_it_up`: `c("drawByHype", 4)` before `c("hype", 3)`). Its words become "Draw a card for every 4 Hype. Gain 3 Hype." It then reads only the Hype other cards made. Never a top on the draw. |

Empty the Warehouse counts the hand it uses up itself, and the strength measure reads it third with nothing arranged
(+14.1). Alone it reads 0.87 here, so its count stays as built.

## 6. Edits that make the pool go off

Each item is one edit. Each keeps its height and carries a price in the cage's own coin, and each says what it
needs. The numbers continue round 1's list (B1 to B14, all built and all staying).

### B15. Lights Flicker holds what it runs in

- **Card:** `beast_flicker` (`mechanics/cage/pool/dread.ts` `flicker`), uncommon, the Dread's converter.
- **Edit:** after `c("tickNow", 300)`, add a new word that puts up as bars all the push of each thing this card runs
  in: `c("barsOnOwnRun", 100)`. The better face gets the same word after `c("tickNow", 400)`. The floor stays.
- **Words, base:** "Give every loose thing Creeped Out 1. The Creeped Out on every loose thing frightens it three times
  over now, and then it has none. Every thing it runs in puts up bars equal to all its push. Loud 1."
  - That is 40 words, at the `cards.words` line.
  - If the words module renders one word more, drop "now" from `tickNow`'s sentence.
  - The longest sentence is 18 words, under `text.rule-sentence`.
- **Price:**
  - The stacks are spent.
  - The bars cover only what it runs in. A thing already in the cage takes its Loud 1 as panic, uncovered.
  - Any loud card after it this turn panics the cage past the bars, so it is the turn's last loud card, or a calm
    follows it.
- **Why:** the cause in section 4, the Dread's spike with no door. Its spike, the room in at once, becomes a door on
  the whole room: one cell, which also feeds the block's square.
- **Needs:**
  - The run-in comes in the card's trailing `loud` step, after `tickNow` (`rules.ts` `case "loud"`: noise, then
    `runIn`). So the word arms on play, adds bars at the `ran` point for each runner while this card resolves, and
    disarms at `played`. Help Me Out's `barsOnRun` (`ops/crowd.ts` 144) and Mic Drop's `calmAfter` (`ops/volume.ts`)
    are the patterns.
  - The module's `scales` names both its counts: "Creeped Out on what is loose", and "the push of each runner", whose
    phrase "all its push" is already in `scalesSaid`.
  - A worth for the leaf (`value.ts`).
  - A rule test: three things at a third of their nerve in Creeped Out. One Lights Flicker runs them in, and the door
    shuts on the three as the turn ends.
- **Test of the theory:** the fixer's act reading (Act 2's size, 10 dev seeds, synthesis 8.3's Dread deck) with B15,
  against its base of 0 of 10, then on confirm seeds.

### B16. Domino Effect runs down the row

- **Card:** `beast_domino` (`mechanics/cage/pool/crowd.ts` `domino`), uncommon, aimed, Loud 1.
- **Edit:** `passOn` (`ops/crowd.ts` 157) no longer stops at the first neighbour.
  - The thing to the target's right takes the target's Fright, as now.
  - Each time a thing so frightened reaches its nerve, the next loose thing to its right takes that thing's Fright.
  - The chain ends at the row's end, or at a thing it does not bring to its nerve.
- **Words:** "Frighten a thing 5. Its Fright lands on the loose thing to its right too, and on down the row past each
  thing it brings to its nerve. Loud 1." That is 30 words. "Its Fright lands on" stays, which `scalesSaid` reads.
- **Price:**
  - Each link takes the whole Fright of the one before it, so the far end of the row overshoots into panic.
  - The room runs in at once, panicked, and the bars must cover it.
  - The player sets the row: who stands at its nerve, and where the chain starts.
- **Why:** the run-in chain is a growth system of the plan's ("Everybody Back In, Contagious and Domino Effect turn one
  run-in into the next"), and its namesake does one link. With Bump in the Night or Hello's better face before it, one
  Domino runs a row in, and Everybody Back In echoes for each.
- **Needs:** a loop in `passOn`; its worth in `value.ts`; a rule test of a row of four at its nerve less 5.

### B17. Studio Audience reads the block's biggest cell

- **Trophy:** `beast_studio_audience` (`mechanics/cage/trophies.ts` 237 to 239, 298), rare.
- **Edit:** the rule becomes `st.start.hype += N.studio_audience.hype * Math.max(0, ...block.map((c) => c.heads))`.
  `N.studio_audience.heads` goes.
- **Words:** "Each fight starts with 2 Hype for each head in the block's biggest cell."
- **Price:** its place among the trophies. It pays only a run that built one big door.
- **Why:**
  - It removes a threshold (L124).
  - It gives the block a job that a person can say (ask `T5-block-job`).
  - It ties the Crowd's square to the Show's count. A plain deck's biggest cell is two or three heads; the Crowd's,
    with guests, is six or more.
- **Needs:** its worth (`hypeWorth`), and a test that reads a block of cells of 2, 5 and 3.

### B18. Going Live waits for the loud turn

- **Card:** `beast_going_live` (`mechanics/cage/pool/show.ts` `going_live`), uncommon.
- **Edit:** it gains `pocket: true`. The base face becomes `face(0, c("hype", 1), c("hypeByNoise", 100))`, and the
  better face `face(0, c("hype", 3), c("hypeByNoise", 100))`.
- **Words:** "Gain 1 Hype. Gain Hype equal to all the big noise this turn. Stays in your hand. Quiet." That is 17 words.
  "all the big noise this turn" is already in `scalesSaid`.
- **Price:** it holds a place in the hand until the loud turn (LN88). In a deck with no Hype reader it pays nothing.
- **Why:**
  - It is the gate's one dud (`content.dud-census`, +0.00).
  - It is played on a quiet turn for 1 Hype and half of a noise that is 0. The census reads it in the Volume's deck,
    which has no Hype reader.
  - Held like Air Horn and Wall of Sound, it waits for the noise.
  - Beside Superfan (each Hype card is louder by its Hype), the Show makes its own big noise. Going Live then feeds Go
    Viral and Premiere Night, a synergy no card names (LN238).
- **Needs:**
  - `hypeByNoise`'s words say "all" at 100.
  - The census reads it in the Show's deck beside Superfan and Hype Man, as well as the Volume's
    (`players/census.ts`).

### B19. Feedback Loop (new boss trophy): the big noise never falls in a fight

- **Trophy:** new, `beast_feedback_loop`, boss tier.
- **Edit:** a trophy that carries all of each turn's big noise into the next turn (Echo Chamber's carry at
  `carryBps: 10000`). Its price: every card of Loud 3 or more lands its noise once more on each thing in the cage.
- **Words:** "The big noise never falls in a fight: each turn's adds to the last. Price: every card of Loud 3 or more
  lands once more on what is in the cage."
- **Price:** every big card is twice the panic on the cage, so the order the Volume already keeps (Mosh Pit or Duck
  last) is kept every turn, with more at stake.
- **Why:**
  - The Volume's count is one turn's, and Echo Chamber's half bounds it at twice that.
  - L21 asks for relics that take a limit off the defining mechanic so a player can go all in.
  - With the noise summed over a fight, Air Horn, Wall of Sound and Stage Dive grow with the square of the turns.
- **Needs:**
  - A `relics.ts` entry, and a rule in `trophies.ts` beside Echo Chamber's carry (331 to 345).
  - The price at the `afterNoise` point.
  - Words from data.
  - An ask to graphics for its picture.
  - Its line in `plan.unfired` with the other boss trophies until A4 offers them.
  - The plan's relic count, plus one.

### B20. The Crowd Goes Wild counts heads

- **Card:** `beast_crowd_wild` (`mechanics/cage/pool/show.ts` `crowd_wild`), rare power.
- **Edit:** at `rules.ts` 343 and 344, `s.powers.wild * views.length` becomes `s.powers.wild * heads`. `heads` is
  already counted above it by `headsOf`.
- **Words:** "For the rest of the fight, gain 2 Hype for each head a door shuts on. Gain 2 Hype. Used up. Loud 1."
  The change is at `words.ts` 173.
- **Price:** none beyond its place. It is a power and leaves the deck.
- **Why:** the plan names Special Guest as the multiplier of "every heads reader, the prize money and the dares". This
  card pays for the door and counts things, so a guest cannot raise it. Counting heads makes the Crowd's multiplier the
  Show's maker, a bridge no card names (LN238).
- **Needs:** a test of a door on two things, one of them a guest of two heads: 6 Hype.

### B21. Peer Pressure reads heads

- **Card:** `beast_peer_pressure` (`mechanics/cage/pool/crowd.ts` `peer_pressure`), uncommon, the Crowd's reader onto
  what is loose.
- **Edit:** `c("scareLooseByPush", 50)` becomes a new word, `c("scareLooseByHeads", 3)`, on the base face, and
  `c("scareLooseByHeads", 4)` on the better face. The floor `c("scareLoose", 2)` stays.
- **Words:** "Frighten every loose thing 2, and 3 more for each head in the cage. Quiet." That is 15 words. "for each head in
  the cage" is already in `scalesSaid`.
- **Price:**
  - Its Fright lands on every loose thing, so what is near its nerve runs in with what the player aimed at.
  - The heads it reads are in the cage, and the cage must still be shut on them at the turn's end.
- **Why:** section 4, the Crowd at a lone big thing.
  - At the boss (the Counting Man and two Hall Moths) the player runs the moths in as guests. With Plus One on each,
    that is 4 heads, and 6 under Collector's Shelf.
  - Peer Pressure then puts 14, or 20, on the boss and on whatever else is loose.
  - The first phase reads none of the four heads readers as self-starting: Head Count 0.93, Packed House 1.13, Lean In
    Hard 0.82, Group Photo 0.85.
- **Needs:**
  - The word in `ops/crowd.ts` beside `scareLooseByPush`, with its worth.
  - The module's `scales` moves the card to "heads in the cage".
  - A test. Squeeze In stays the pool's reader of the push.
- **Test of the theory:** the fixer's Crowd reading at Act 2's size, with B21 for one Lean In Hard, against 0 of 10.

## 7. Guards for the revision, from this lens

- **Heights stay.**
  - Jump Scare is `bold.far-stronger`'s reading (37% of the starter's work for 19% of its effort) and keeps its height
    (LN380).
  - The no-cruise list keeps its heights too: Jump Scare, Bump in the Night, Double Take, You Won a House! and Check
    the Locks each win 100% from one copy. Their later fights cost 0.72 to 1.25 of the starter's climb, so none is a
    cruise.
  - Raise rivals to them; never lower them.
- **The fixer read flat bars and Block for the Dread and the Crowd, and they did nothing.** 14-bar cards, Steel Bars,
  bars on the makers: 0 of 10 every time. A flat card is not the answer. B15 and B21 are.
- **No top on a draw.** If a later reading calls Turn It Up self-starting, move its count (section 5). Never cap
  "for every 4 Hype".
- **No retune toward `routes.line`** until `T3-refill-line` is answered (section 2).

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The routes measure was run from the trunk's cache into this seat's scratch, through its first phase, and stopped at the seat's end | leave it to the revise seat (LN432), or wait hours for the partner search | It hit the cache for 5218 chunks and ended its first phase in about 46 minutes. The partner search on two workers is hours more, at a load of about 85 on 16 cores. | Run it to its end from that cache: `pnpm discover:routes --game beast --cache <that folder>` |
| The first phase was read by replaying `measureScalers`' first loop from the cache (scratch `replay/phase1.ts`) | report the measure's one log line alone | The measure writes nothing until the partner search ends. The replay played no chunk, and the cache's line count did not change (29394 before and after). | Ask `A3-routes-first-phase` has the harness write it; read that in place of the replay |
| Squeeze In stays used up | drop Used up, at Loud 2, as a cap on a scaler | Its count, the push in the cage, is filled by every deck's run-ins. Not used up, it is a door every turn with nothing arranged (LN297). | Drop `usedUp` on `squeeze_in` and give it Loud 2 |
| Starstruck stays at one share for any stacks, and a quarter | half (L116), or a share for each stack | Selfie (+1.17) and Free Samples (+1.09) pay in the census. The fixer read a third as showing no more. A share for each stack is a safe wait (LN180). | Set `STARSTRUCK_BPS` to 5000 |
| Echo Chamber stays rare at half, and B19 is a new boss trophy | make Echo Chamber itself carry all | The rare tier would lose the Volume's only carry. A go-all-in relic belongs at the boss tier, as The Bullhorn and Second Camera do. | Fold B19 into Echo Chamber and move it to boss |
| The Crowd's lone-big-thing answer is B21 on Peer Pressure, not a card that reads the heads shut this fight | a reader of the heads shut this fight (the fixer's suggestion) | Every deck's doors fill that count. Heads in the cage rise past one only with guests and the chain, and the first phase reads none of its readers as self-starting. | Write the fixer's form on a Crowd card and read it in the census |
| No ranking of drafts | | Round 2 has none. The routes are ranked in their place. | |

## 9. Done, open, left

**Done.**
- I ranked the six routes by the bold lens.
- I listed every cap in the pool as built, seven to change and fifteen kept, each kept one with a reason other than
  strength.
- I named the two archetypes whose route does not go off, with the cause of each.
- I ran the routes measure's first phase to its end and read it for all 55 scalers: none starts itself.
- I wrote seven edits (B15 to B21), each exact, with its price, its theory and what it needs.

**Open, worst first.**
1. The two bold bands have no result to read. When the measure ends, its reading in the refill shape is held to a line
   never set for that shape (ask `T3-refill-line`).
2. The routes measure's partner search was only begun. The round's runner runs it to its end from this seat's cache
   (LN432).
3. Turn It Up is the one scaler near starting itself (1.76 alone at three copies). The tier reading is not run
   (section 5).
4. The Dread and the Crowd still clear no act. B15 and B21 are theories until the fixer's act reading is played with
   them.

**Left.**
- No act reading was played for B15 to B21. This seat changes no code.
- No art ask was filed for B19. The seat that builds it files one.
- `T5-second-route` and every other ask to gameplay are the building seats'.

## 10. Late notes

Read at the start, at each append to my notes, and before this report: LN6 to LN432 with S1-Q1 and S1-Q2, 135 rows.
None came while I worked. The result lists every row. Those taken in this report:

- **LN13:** the routes and what each asks the player to arrange (section 1, and sections 4 and 6), and the measure read
  as far as it got (section 2).
- **LN170:** read through the causes in sections 4 and 6.
- **LN172, LN174, LN175:** no count is added. B20 and B21 read counts the screen already keeps.
- **LN176, LN183:** B15 to B21 act on the pen, the bars, Fright, Hype and the block.
- **LN177, LN189:** no share moves by more than one card.
- **LN179, LN180:** Starstruck and the prize keep their caps for the safe wait (section 3).
- **LN247, LN256:** the Crowd and the Dread each get a lever, and B19 adds one trophy. LN246 is its twin, placed at
  T4.
- **LN12, LN412:** B19's name, Feedback Loop, is a plain phrase. No question is made of a name.
- **LN152, LN153, LN154:** the burst's halving of Creeped Out and Empty the Warehouse's kept cards stay. No edit adds
  a state that undoes the player's work each turn.
- **LN293:** the act readings quoted are the trusted player's, with the boss searched four turns ahead.
- **LN384, LN385:** nothing is thrown away. Every finding is in section 9.
- **LN432:** the routes measure was run niced on two workers from the cache, and its first phase was read. Going Live
  is B18, the Dread is B15, and the Crowd is B16, B20 and B21.
