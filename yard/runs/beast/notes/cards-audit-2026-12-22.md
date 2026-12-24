# Everybody Back In: does every card have a job of its own?

2026-12-22. I read all 126 cards and 58 trophies in a player's words, beside the runs already recorded. Nothing in the game was changed. Findings are marked measured, inferred or guess.

**The words used here.** *Fright* fills a thing's nerve, and a thing whose nerve is full runs into the cage. Fright past that, or on a thing already caged, is *panic*, and panic adds to its push. If your *bars* cover the push as the turn ends, the door shuts and pays for the heads inside. A card's *Loud* number lands as Fright on everything, the caged too. Loud 3 or more is *big noise*, which some cards count. A door with no panic behind it is a *clean break*. The *better face* is the upgraded card. Every card is free, five are dealt a turn, and none is played twice in a turn.

## 1. The short answer

1. 98 of the 126 cards have a job of their own, so the owner's impression holds.
2. 12 are near-copies of another card, 11 are flat, 3 are never worth playing and 2 are too good.
3. The trouble is at the bottom of the pool: 2 of 4 starters and 15 of 35 commons, against 6 of 55 uncommons and 5 of 32 rares.
4. The upgrades are flatter than the cards: 76 of 126 move one number, and 8 change nothing but noise (measured).
5. Volume is the thin build: one common of its own, and five payoffs that are one card paid in five coins.

## 2. The table

It stands at the end, with the trophies after it.

## 3. The builds

| Build | Engine | Payoff | Commons that carry it | What joins it to another build | The card that starts it |
|---|---|---|---|---|---|
| Show | Hype kept: Turn It Up, the On Camera cards | The Unboxing, The Big Reveal, Premiere Night | Turn It Up, Hype Man, Wait For It, Shout-Out, Thumbnail Face | Going Live and Superfan (Volume), Group Photo (Crowd), Bury the Tape (Giveaway) | Live Stream, uncommon |
| Volume | Loud 3 cards: Encore, Louder! | Air Horn, Wall of Sound, Stage Dive | Encore; it leans on plain Lights Out and Jump Scare | Going Live (Show), Ringing Ears (Dread) | Make Some Noise!, Speaker Stack, Up to Eleven: **rares only** |
| Dread | Creeped Out: Under the Bed, Ghost Story | Lights Flicker, Boo!, Under the Covers | Under the Bed, Cold Spot, Look Behind You | Monster in the Vents and Trick or Treat (Volume); two shop cards | Overnight Challenge, uncommon |
| Crowd | Two or more in at once: Domino Effect, Bring a Friend | Head Count, Peer Pressure, Packed House | Bump in the Night, Plus One, Lean In Hard | Group Photo (Show), Packed House (Build) | Everybody Back In, Help Me Out: **rares only** |
| Build | Bars that stay: Scaffolding, Double Up | Rattle the Bars, Check the Locks | Measure Twice; it leans on plain bar cards | Carry the Set (Block), Bars on the House (Giveaway) | Scaffolding, uncommon |
| Giveaway | Cards used up: Give It Away, Clear the Shelves | Bargain Bin, Empty the Warehouse | Give It Away, Bargain Bin, Gift Card | Bars on the House (Build), Bury the Tape (Show) | Biggest Giveaway Ever: **rare only** |

- **All in, sharing least:** Dread. Its payoffs read Creeped Out and nothing else, and in the reward pool it meets only Volume and one dare.
- **Rares only:** three builds start on a rare. A given rare is offered in 9% of runs, a given uncommon in 17% (measured).
- **A gap across all six:** calms wipe panic off and Last One In avoids it, but no card pays for a clean break, which the owner wants worth steering for. Changes 1 to 4 and 12 help.

## 4. Twelve changes, the most noticeable first

Six are to commons or starters, and the first changes four more. I found no loop: no card is played twice in a turn, a card put back is not redrawn that turn, and used-up cards leave (inferred from the rules). None was simulated. A two-minute watch of today's game (75 fights) gave the room sizes and door counts. Files are in the game's `mechanics/` folder.

### 1. One rule for noise, and eight better faces that follow it

| Card | Better face now | Better face proposed |
|---|---|---|
| Hello, Everybody! | Frighten every loose thing 2. Loud 4. | Frighten every loose thing 2, and 1 more for each loose thing. Loud 2. |
| Lights Out | Loud 7. | Loud 7. Its noise makes no panic. |
| Encore | Draw a card. Loud 5. | Draw a card. As loud as the loudest card you have played this turn, and at least Loud 3. |
| Make Some Noise! | For the rest of the fight, every Loud number of 3 or more counts once more. Draw a card. Used up. Loud 4. | For the rest of the fight, every Loud number of 3 or more counts once more, and the extra makes no panic. Draw a card. Used up. Loud 3. |
| Last One In | Of the loose things at half their nerve or more, the one with the most nerve runs into the cage now. Quiet. | Of the loose things at half their nerve or more, the two with the most nerve run into the cage now. Quiet. |
| Prize Nobody Asked For | Give a thing a prize: it loses its next move. Used up. Quiet. | Give a thing a prize: it loses its next move, and takes that move's hit as Fright. Used up. Quiet. |
| You Won a House! | Give every loose thing a prize: each loses its next move. Used up. Loud 3. | Give every thing a prize, in the cage too: each loses its next move. Used up. Loud 4. |
| Conga Line | Every loose thing at half its nerve or more runs into the cage now. Used up. Loud 3. | Every loose thing at half its nerve or more runs into the cage now. Loud 4. |

The base faces stay as they are. Slam the Door's better face also stays Loud 3, and Go Viral's Loud 4.

- **Enables:** an upgrade that asks a question. Hello grows with the room, Lights Out can be played on a full cage, and a prize throws a big hit back.
- **Could break:** Hello's better face gives 1 Fright less than today's against a lone thing, the same against two and more from three. Rooms of one, two and three each start about a third of turns (measured). Conga Line would come back each shuffle, so watch bosses that call help.
- **Effects:** Conga Line needs none. The rest are small new words in `cage/rules.ts`, `cage/ops/crowd.ts` and `cage/ops/volume.ts`.
- **Measure:** how often each is chosen at a study. In 552 recorded upgrades these eight were chosen 0 times.

### 2. Hold Still (common)

| | Card | Better face |
|---|---|---|
| Now | Calm the cage. Put up 4 bars, and as many more as half the panic calmed. Quiet. | Calm the cage. Put up 6 bars, and as many more as three quarters of the panic calmed. Quiet. |
| Proposed | For the rest of this turn, Fright stops 1 short of a thing's nerve. Put up 4 bars. Quiet. | For the rest of this turn, Fright stops 1 short of a thing's nerve. Put up 4 bars, and 4 more as each thing stops there. Quiet. |

- **Enables:** a two-turn plan. Scare the room to the edge, then bring everyone in next turn with one Loud 1 card and no panic. Today no card lets you play your attacks without filling the cage.
- **Could break:** waiting. The things still act that turn, so it is not free, but a boss with a slow turn needs a look. One common calm goes; Bump in the Night stays.
- **Effects:** a new flag where Fright lands, `cage/rules.ts`.
- **Measure:** clean breaks in decks that hold it. Today 48 of 131 doors shut with no panic (measured, small).

### 3. Don't Flinch (common)

| | Card | Better face |
|---|---|---|
| Now | Dare: next door catches two or more. Won: 10 prize money. Lost: 7 health. Gain 12 Block. Used up. Quiet. | Dare: next door catches two or more. Won: 10 prize money. Lost: 7 health. Gain 18 Block. Used up. Quiet. |
| Proposed | Dare: next door shuts on no panic. Won: 10 prize money. Lost: 7 health. Gain 12 Block. Used up. Quiet. | Dare: next door shuts on no panic. Won: 10 prize money, and 5 more for each head past the first. Lost: 7 health. Gain 12 Block. Used up. Quiet. |

- **Enables:** the first pay for a clean break, and a dare you can win against a lone boss.
- **Could break:** easy money, since a calm played last wins it. The owner already wins 97 dares in 108.
- **Effects:** a new judge in `dare/judge.ts`, and the door's panic kept on its mark in `cage/rules.ts`.
- **Measure:** its win rate. I would want 60 to 80% (guess).

### 4. Surprise! (starter)

| | Card | Better face |
|---|---|---|
| Now | Frighten a thing 5. Loud 1. | Frighten a thing 8. Loud 1. |
| Proposed | Unchanged. | Frighten a thing 8, but never past its nerve. Quiet. |

- **Enables:** an exact finisher in every deck, and a reason to better a starter.
- **Could break:** little; the rest of the room takes 1 Fright less.
- **Effects:** a small cap in `cage/rules.ts`, shared with change 12.
- **Measure:** upgrades chosen. Today 11 of 1,152 recorded copies are upgraded.

### 5. Previously On (uncommon)

| | Card | Better face |
|---|---|---|
| Now | Draw a card, and 1 more for each card a card has drawn you this turn. Quiet. | Draw 2 cards, and 1 more for each card a card has drawn you this turn. Quiet. |
| Proposed | Frighten a thing 4, and 3 more for each card a card has drawn you this turn. Quiet. | Frighten a thing 4, and 4 more for each card a card has drawn you this turn. Quiet. |

- **Enables:** the owner's own example, a card that depends on how many cards you drew this turn. Draw gets a payoff that is not more draw.
- **Could break:** one huge hit. The draw-heavy test player's cards drew it 2.6 a turn, 15 at most: about 12 Fright, and 49 once.
- **Effects:** the count exists; one new aimed word in `cage/rules.ts`.
- **Measure:** cards seen a turn in winning runs should fall, and wins should not fall with it.

### 6. Check the Locks (uncommon)

| | Card | Better face |
|---|---|---|
| Now | Draw a card. Draw a card for every 8 bars. Quiet. | Draw a card. Draw a card for every 6 bars. Quiet. |
| Proposed | Draw a card, and 1 more for each cell shut this fight. Quiet. | Draw a card, and 1 more for each cell shut this fight. Put up 3 bars for each card this draws. Quiet. |

- **Enables:** two small doors against one big one: cards or money. Slam the Door and Final Round get a reader.
- **Could break:** the Build loses its draw engine. Fights shut one to three doors (measured), so this draws one to three.
- **Effects:** reads the cells already counted; one new word in `cage/rules.ts`.
- **Measure:** cards drawn a play, 3.3 today, and the Build's wins.

### 7. Everybody Back In: rare to uncommon, words unchanged

| | Card | Better face |
|---|---|---|
| Now, and as proposed | For the rest of the fight, each thing that runs in frightens every loose thing by a third of its own nerve. Used up. Loud 1. | For the rest of the fight, each thing that runs in frightens every loose thing by half its own nerve. Used up. Quiet. |

- **Enables:** the card with the game's own name starts a build in about twice as many runs.
- **Could break:** two copies chain faster, and the test player took it 9 times in 9. It may be too strong here.
- **Effects:** data only, `cage/pool/crowd.ts` and the pool list.
- **Measure:** Crowd decks among the winners, and wins with two copies.

### 8. Peekaboo (uncommon)

| | Card | Better face |
|---|---|---|
| Now | Give a thing 3 Jittery: each card you aim at it frightens it 1 more for each Jittery. Frighten it 3. Quiet. | Give a thing 5 Jittery: each card you aim at it frightens it 1 more for each Jittery. Frighten it 3. Quiet. |
| Proposed | Frighten a thing 1 and give it 1 Jittery, three times. Each time is a card you aim at it: it frightens 1 more for each Jittery. Quiet. | Frighten a thing 1 and give it 1 Jittery, four times. Each time is a card you aim at it: it frightens 1 more for each Jittery. Quiet. |

- **Enables:** the pool's first multi-hit card. It gives 6 Fright alone (better: 10), and far more with Megaphone, Prop Box or The Seeker's Lamp.
- **Could break:** Megaphone at high Hype, which it would count three times. Test that pair first.
- **Effects:** a new word in `cage/ops/marks.ts` that aims again.
- **Measure:** picks against Musical Chairs, 1 in 11 and 10 in 17 today.

### 9. Cold Spot (common)

| | Card | Better face |
|---|---|---|
| Now | Give every loose thing Creeped Out 2. Quiet. | Give every loose thing Creeped Out 3. Quiet. |
| Proposed | Give every loose thing Creeped Out 1, and 1 more for every 2 quiet cards you have played this turn. Quiet. | Give every loose thing Creeped Out 1, and 1 more for each quiet card you have played this turn. Quiet. |

- **Enables:** a reward for a quiet turn, as big noise rewards a loud one. Plain bars and Duck now feed Dread.
- **Could break:** about half the cards in recorded decks are quiet, so an ordinary turn gives today's 2 and 3. A long draw turn gives more.
- **Effects:** a new count, shown on screen, in `cage/ops/dread.ts`.
- **Measure:** picks, 0 in 36 today.

### 10. Read Me the Rules (common)

| | Card | Better face |
|---|---|---|
| Now | Draw 2 cards, then put a card back on top for next turn. Quiet. | Draw 3 cards, then put a card back on top for next turn. Quiet. |
| Proposed | Discard as many as 2 cards from your hand, then draw as many. Quiet. | Discard any number of cards from your hand, then draw as many. Quiet. |

- **Enables:** a second look at a hand without growing it. It also clears Hard's stuck card, Buffering.
- **Could break:** it could be too weak. About one drawn starter card in four goes unplayed (measured), so there is usually something to throw.
- **Effects:** a new shared one, to discard chosen cards, in the core's `ops.ts`.
- **Measure:** picks against Give It Away, and cards seen a turn.

### 11. Hype Man (common)

| | Card | Better face |
|---|---|---|
| Now | Gain 5 Hype. Loud 3. | Gain 8 Hype. Loud 3. |
| Proposed | Gain 2 Hype, and 2 more for each loose thing. Loud 3. | Gain 2 Hype, and 3 more for each loose thing. Loud 3. |

- **Enables:** opening on a full room, the mirror of Group Photo, which counts the cage. It works with Hold Still.
- **Could break:** nothing found; against a lone boss it gives 4, not 5.
- **Effects:** a small new word in `cage/ops/show.ts`.
- **Measure:** picks, 0 in 35 today.

### 12. Stage Dive (uncommon)

| | Card | Better face |
|---|---|---|
| Now | Frighten a thing 4. Frighten it 3 for each point of big noise this turn. Quiet. | Frighten a thing 6. Frighten it 4 for each point of big noise this turn. Quiet. |
| Proposed | Frighten a thing 4, and 4 more for each point of big noise this turn, but never past its nerve. Quiet. | Frighten a thing 4, and 6 more for each point of big noise this turn, but never past its nerve. Quiet. |

- **Enables:** Volume's clean finish on one big thing, where Air Horn spills over.
- **Could break:** Air Horn may still be the better pick, since it hits the room and waits in hand.
- **Effects:** today's word in `cage/ops/volume.ts`, with the cap of change 4.
- **Measure:** picks, 0 in 15 today.

**Next in line:** Cage Match (keep the bars up, and be used up), Tally Marks (count every cell shut this fight), There, There.

## 5. Noise and draw

**Upgrades that change noise: 29 of 126.** A star marks the eight where noise is the whole upgrade.

- **Louder (5):** Hello, Everybody! 2 to 4\*, Encore 3 to 5\*, Lights Out 5 to 7\*, Make Some Noise! 3 to 4\*, Mic Drop 6 to 8.
- **Quieter, 4 to 3:** You Won a House!\*, Conga Line\*, Go Viral.
- **Quieter, 3 to 2:** Slam the Door, which drops out of big noise, so a Volume deck loses by bettering it.
- **Quieter, 2 to 1:** Trick or Treat, Like and Subscribe, The Front Row, Superfan, Speaker Stack, Overnight Challenge, Nightmare Fuel, Help Me Out.
- **Quieter, 1 to none:** Double Take, Last One In\*, Prize Nobody Asked For\*, Everybody Back In, The Crowd Goes Wild, Megaphone, Louder!, Cut to Black, Final Round, Live Stream, Contagious, Double Feature.

**The rule a player could learn:** *open loud, close quiet.* Noise is free Fright while the cage is empty, and more push to hold once it is not. **For upgrades, 3 is the line:** a card of Loud 3 or more never gets quieter, a card under 3 never gets louder, and a new noise number is never the whole upgrade. Five cross the line today (Hello, Slam the Door, House, Go Viral, Conga Line); after change 1 none does.

**Draw.** In the owner's seven Hard runs, wins saw 11.4 cards a turn and losses 5.6 (measured). A card that draws exactly one only replaces itself. These draw more:

| Card or trophy | Drawn (measured) | What I would do |
|---|---|---|
| Previously On | 4.5 a play | Change 5: Fright, not cards |
| Check the Locks | 3.3 a play | Change 6: cells, not bars |
| Turn It Up | 2.4 a play | Leave it. In an older build the Show cleared 13 of 40 acts with it and 2 with no draw |
| Head Count | not counted alone | Leave it: each head costs bars. Watch the better face, the strongest measured |
| Read Me the Rules | | Change 10: it costs what it draws |
| Give It Away, Jumble Sale, Bury the Tape, Triple Dog Dare, Final Round, Quiet on Set!, Mic Drop | | Leave them: each pays with a card, a bet, a door or panic |
| The Prize Wheel | 195 in two runs | "Each time you use up a card from your hand, not by playing it, draw a card." One line in `cage/ops/giveaway.ts` |
| Running Commentary | 136 | "Each card that gives Hype and runs a thing into the cage draws you 2 cards. Price: each card that gives Hype is Loud 2 more." Today its own price sets it off. `cage/ops/show.ts` |
| Party Popper | 75 | "Every card of Loud 3 or more that lands on a thing in the cage draws you a card." It then costs panic. `cage/rules.ts` |
| Teleprompter, Turnstile, Clipboard, Prize Budget | | Leave them: they cannot feed themselves inside a turn |

## 6. What I am unsure of

- **None of the twelve was played (guess).** Every "could break" is reasoned.
- **Pick counts mix two faults (measured, weak).** A test player that never takes a card may be wrong about it. They come from 47 runs on a branch, not today's exact game. The owner's numbers are seven runs.
- **Less draw may cost the Build and the Show more than it should (guess).** Measure those builds beside changes 5 and 6.
- **Hold Still may stall a boss (guess).**
- **The marks are my judgement (inferred).** The closest calls are Cardboard Box, flat but strong, and Got You Again, which a deck that lets the cage burst would want.

## The cards

| Card | Its job | Enabled by | Enables | Nearest neighbour, and what sets them apart | Mark |
|---|---|---|---|---|---|
| Surprise! (starter) | Plain Fright on one thing | nothing | nothing | Shout-Out: Shout-Out adds 2 Hype for the same Fright and noise | flat |
| Put Up Bars (starter) | Plain bars | nothing | every bar reader | Steel Bars: Steel Bars is 3 more, and cannot be cut | flat |
| Duck (starter) | Block that also halves the panic in the cage | panic in the cage | a loud turn that still shuts | Take Cover: the only starter that calms | own job |
| Hello, Everybody! (starter) | Reaches the whole room, and is the starter's noise | an empty cage | first Fright on every thing | Lights Out: a little aimed at the room, not all noise | own job |
| Found You! (common) | Big Fright on one thing; finds the hiders | a thing that hides | nothing | Over Your Shoulder: 8 with a card kept, against 9 with a find few rooms need | flat |
| Jump Scare (common) | The one common that is aimed and big noise | an empty cage | Air Horn, Wall of Sound, Stage Dive | Found You!: its Loud 3 feeds Volume | own job |
| Steel Bars (common) | Plain bars, safe from cutting | a thing that cuts (mostly Acts 2 and 3) | every bar reader | Put Up Bars: 3 bars more | flat |
| Take Cover (common) | Plain Block | nothing | Carry the Set | Duck: 3 Block more, and no calm | flat |
| Read Me the Rules (common) | Two cards now, one kept for next turn | nothing | cards that count draws | Give It Away: the same card without the give-away, which is only a "may" | near-copy of Give It Away |
| Previously On (uncommon) | Draws as many as you have drawn | any other draw | itself and every other draw | Turn It Up: reads draw and makes draw, so it compounds | too good |
| Lights Out (common) | All noise and nothing else | an empty cage; Spooked things | every big noise reader | Encore: louder, and draws nothing | own job |
| Lean on It (common) | Some Block and some bars | nothing | nothing | Brace Yourself: half of each plain card; Brace changes what a short door costs | flat |
| Hold Still (common) | Calms the cage, pays bars for it | panic in the cage | a loud turn that still shuts | Bump in the Night: Bump does the same and frightens the room 4 first | near-copy of Bump in the Night |
| Selfie (common) | A softer hit from one thing | a thing that hits hard | Short Circuit, Never Seen, Prop Box | Cut to Black: common, and stays in the deck | own job |
| Bump in the Night (common) | Brings the room in, then cleans up after it | a room near its nerve | a full cage on little panic | Hold Still: frightens first, so the calm has work | own job |
| Double Take (uncommon) | Doubles the Fright already there | one thing half frightened | a big thing in at once | Night Terrors: doubles Fright, not Creeped Out | own job |
| Creepy Mask (common) | Makes one thing hear all noise twice | Loud cards after it | Lights Out, Trick or Treat | Monster in the Vents: plain Fright instead of Creeped Out | own job |
| Last One In (uncommon) | Runs the biggest half-frightened thing in, no overshoot | Fright spread on the room | a clean break on a big thing | Conga Line: one thing, stays in the deck | own job |
| Peer Pressure (uncommon) | Aimed Fright by the heads in the cage | a full cage | one more head before the door | Head Count: heads into Fright, not cards | own job |
| Never Seen This Before (uncommon) | Pays for many different marks on one thing | every mark in the game | a mixed deck's big hit | Short Circuit: counts kinds of mark, not one mark | own job |
| Prize Nobody Asked For (common) | One thing loses its move, and the card goes | a thing about to hit hard | give-away counts, Prize Budget | You Won a House!: one thing, common | own job |
| You Won a House! (rare) | The whole room loses its move | a full room | a turn with no hits | Prize Nobody Asked For: everything at once | own job |
| Double Up (uncommon) | Doubles the bars standing | bars from other cards | Rattle, Behind the Bars, Check the Locks | Deluxe Cage: once, by what stands now | own job |
| Rattle the Bars (uncommon) | Turns half your bars into Fright on all | bars you can spare | a Build that needs no attacks | Cage Match: half the bars, and the whole room | own job |
| Behind the Bars (uncommon) | Turns half your bars into Block | bars you can spare | holding out behind an open door | Carry the Set: the same trade the other way | own job |
| Check the Locks (uncommon) | Draws by the bars standing | Double Up, Scaffolding, Padlock | a turn of everything | Head Count: bars stay up when read; heads cost bars | too good |
| Scaffolding (uncommon) | Bars stay after a door, for the fight | any bars | all of the Build | Measure Twice: the fight, not the turn | own job |
| Lean In Hard (common) | Bars, and Block by heads in the cage | a full cage | holding a full cage longer | Peer Pressure: heads into Block | own job |
| Squeeze In (uncommon) | Bars exactly as many as the push | a cage far too full | one huge door | Wall of Sound: reads the push itself; used up | own job |
| Mixed Company (uncommon) | Bars by the different classes in the cage | a mixed room | a door on a mixed bag, Mixed Bag | Packed House: counts classes, not heads | own job |
| Slam the Door (uncommon) | A second door in one turn | bars that already hold | Turnstile, Nightmare Fuel | Final Round: only if the bars hold; frightens the room | own job |
| Everybody Back In (rare) | Each thing that runs in frightens the rest | big nerves; Domino, Last One In | a chain of the whole room | Domino Effect: the whole fight, by nerve | own job |
| Head Count (uncommon) | Draws by the heads in the cage | a full cage before the door | the turn after the run-in | Check the Locks: a full cage costs bars | own job |
| Turn It Up (common) | Hype that turns into cards | Hype kept, not spent | the Show's long turns | Hype Man: less Hype, but it draws | own job |
| Hype Man (common) | A lump of Hype at a loud price | an empty cage | every Hype reader | Double Dare: Double Dare gives more, with a bet | flat |
| Wait For It (common) | A little Hype and a little Block | nothing | every Hype reader | Cool Down: gives Hype, does not spend it | flat |
| Go Viral (rare) | Doubles the Hype you hold | Hype kept, not spent | Premiere Night, The Big Reveal | Double Up: Hype, not bars | own job |
| The Crowd Goes Wild (rare) | Every head shut pays Hype, for the fight | big doors | a Show that catches crowds | Group Photo: pays on each door, all fight | own job |
| Reaction Shot (uncommon) | Turns panic into Hype and calms the cage | a loud turn | Volume and Show in one deck | Quiet on Set!: panic into Hype, not cards | own job |
| The Unboxing (uncommon) | Aimed Fright by Hype, kept | Hype kept, not spent | big things for the Show | Premiere Night: smaller, spends nothing | own job |
| Crowd Barrier (uncommon) | Bars by Hype, kept | Hype kept, not spent | the Show's doors | Wall of Sound: reads Hype, not noise | own job |
| The Big Reveal (rare) | Spends all Hype on the whole room | a lump of Hype | the Show's last turn | Premiere Night: the room, not one thing | own job |
| Cool Down (uncommon) | Spends all Hype on Block | a lump of Hype | living through a boss's big hit | The Front Row: when you choose, at three times the rate | own job |
| Megaphone (rare) | Aimed cards read your Hype this turn | Hype; many small aimed cards | cheap attacks as finishers | The Unboxing: makes every aimed card one | own job |
| Make Some Noise! (rare) | Big noise counts once more, for the fight | Loud 3 cards | all of Volume | Louder!: the fight, not the turn | own job |
| Air Horn (uncommon) | Waits in hand, then pays noise on the room | big noise this turn | Volume's room clear | Stage Dive: the whole room, and it waits | own job |
| Wall of Sound (uncommon) | Waits in hand, then pays noise in bars | big noise this turn | Volume's door | Crowd Barrier: reads noise, not Hype | own job |
| Louder! (uncommon) | Doubles every Loud number this turn | two or more loud cards | Volume's big turn | Up to Eleven: multiplies; the other adds | own job |
| Encore (common) | Big noise that costs no card | an empty cage | every big noise reader | Lights Out: draws a card, less loud | own job |
| A Hundred Days (rare) | Shuts in the worst thing, whatever the bars | a thing too strong to hold | Tally Marks, The Tally Wall | Final Round: one thing, bars untouched | own job |
| Last to Leave (common) | A bet that lends the bars to win it | two things near their nerve | dare trophies, give-away counts | I Bet I Can: lends bars, not Fright | own job |
| I Bet I Can (uncommon) | A bet on three, with a room of Fright | three things near their nerve | dare trophies, big noise | Winner Takes All: Fright now, not Creeped Out | own job |
| Double Dare (uncommon) | The bet on two, paid in Hype | two things near their nerve | a lump of Hype | Last to Leave: the same bet with another coin beside it | near-copy of Last to Leave |
| Cardboard Box (common) | A few bars, free of a card | nothing | nothing | Gift Card: bars, and stays in the deck; strong, but no choice in it | flat |
| Over Your Shoulder (common) | Fright on one, and a card kept | a card you cannot use now | a better next hand | Found You!: 1 Fright apart, and keeping a card seldom matters | near-copy of Found You! |
| Sneak Peek (uncommon) | Chooses the next hand | a big draw pile | a planned turn | Read Me the Rules: looks and sorts; draws one | own job |
| Quiet on Set! (uncommon) | Panic into cards, and the next card quiet | a loud turn | one huge loud card with the cage full | Mic Drop: calms first, hushes the next card | own job |
| Night Shift (rare) | One more card each turn | a long fight | every deck | Megaphone: slow draw, so it needs a boss | own job |
| Peekaboo (uncommon) | Three Jittery and 3 Fright on one thing | aimed cards after it | The Seeker's Lamp | Musical Chairs: that one marks every thing and draws a card | near-copy of Musical Chairs |
| Musical Chairs (uncommon) | Every aimed card hits harder, on all | many small aimed cards | The Seeker's Lamp | Megaphone: a mark that stays, not Hype | own job |
| Short Circuit (uncommon) | Cashes in Starstruck for Fright | Selfie, Free Samples, Cut to Black | a finish on a softened thing | Never Seen This Before: takes the mark off | own job |
| Free Samples (common) | Softens every hit until each is caged | a full room | Short Circuit, Never Seen | Selfie: the room, once a fight | own job |
| Got You Again (common) | Fright by how often it got out | bursts, which you avoid | nothing | Surprise!: the same card unless the cage has burst | near-copy of Surprise! |
| There, There (common) | Takes Cornered off a thing | a burst that went wrong | nothing; it undoes Got You Again | Cut to Black: 3 Fright, and the mark is worth keeping for Never Seen | never worth playing |
| Lose Count (common) | Winds a counting thing back | one of the few things that count | time against O-5 and the like | Cut to Black: lowers the count itself | own job |
| Cut to Black (rare) | A softer hit from one, with more Fright | a thing about to hit hard | Short Circuit, Never Seen | Selfie: its own line only matters on a Cornered or counting thing | near-copy of Selfie |
| Tally Marks (uncommon) | Bars by cells A Hundred Days shut | A Hundred Days, a rare | nothing | Put Up Bars: 2 bars fewer than the starter without it | never worth playing |
| Final Round (rare) | Shuts the door now, bars or not | health to spare; Brace, Spare Key | a second hand and a second door | Slam the Door: pays health for what is short, and draws | own job |
| Trick or Treat (rare) | Whole room hears noise twice, and is Creeped Out | Loud cards after it | Dread and Volume in one deck | Monster in the Vents: the whole room | own job |
| Shout-Out (common) | Plain Fright with 2 Hype | nothing | every Hype reader | Surprise!: 2 Hype | flat |
| Thumbnail Face (common) | Marks a thing so every hit pays Hype | many cards that reach it | Live Stream, The Unboxing | Like and Subscribe: one thing, with Fright and Block | own job |
| Like and Subscribe (uncommon) | Marks the room so every loud card pays | cards that reach the room | the Show from Volume's cards | Thumbnail Face: the whole room | own job |
| Going Live (uncommon) | Waits in hand, then turns noise into Hype | big noise this turn | Volume into Show | Air Horn: pays Hype, draws a card | own job |
| Live Stream (uncommon) | Marked things pay Hype each turn | On Camera marks | the Show's engine | The Crowd Goes Wild: by loose marked things, not doors | own job |
| The Front Row (rare) | Spends all Hype on Block each turn | Hype each turn | holding out | Cool Down: automatic, and eats the Hype the Show wants kept | near-copy of Cool Down |
| Superfan (rare) | Hype cards get loud by their Hype | Hype cards | Show into Volume | Going Live: the other way round, for the fight | own job |
| Premiere Night (rare) | Spends all Hype on one thing | a lump of Hype | the Show's boss finish | The Big Reveal: one thing, twice as much | own job |
| Mosh Pit (uncommon) | Throws the cage's panic at the room | a loud turn with a full cage | a second wave in | Reaction Shot: panic into Fright | own job |
| Stage Dive (uncommon) | Aimed Fright by the noise this turn | big noise this turn | nothing Air Horn does not | Air Horn: one thing, 1 less a point, does not wait | near-copy of Air Horn |
| Ringing Ears (uncommon) | Turns noise into Creeped Out | big noise this turn | Volume into Dread | Ghost Story: reads noise, not Fright | own job |
| Speaker Stack (rare) | Big noise puts up bars, all fight | Loud 3 cards | Volume that shuts its own doors | Wall of Sound: every loud card, for the fight | own job |
| Up to Eleven (rare) | Every later card is loud this turn | a hand of small cards | any deck's big noise turn | Louder!: adds, so quiet cards count too | own job |
| Mic Drop (rare) | The loudest card, and cleans up after itself | a room near its nerve | a new hand after it | Bump in the Night: noise into cards | own job |
| Under the Bed (common) | A big slow Creeped Out on one thing | turns to wait | Night Terrors, Boo!, Across the Hall | Knitted for You: more of it, no guest | own job |
| Cold Spot (common) | A little Creeped Out on the room | nothing | Lights Flicker, Ghost Story | Ringing Ears: a number, with no question in it | flat |
| Look Behind You (common) | Fright on one, Creeped Out on the others | two or more things | Lights Flicker, Contagious | Across the Hall: works from nothing | own job |
| Overnight Challenge (uncommon) | Creeped Out on all, every turn | being put down early | all of Dread | Nightmare Fuel: by turns, not doors | own job |
| Night Terrors (uncommon) | Doubles one thing's Creeped Out | Under the Bed | Across the Hall, Boo! | Double Take: Creeped Out, not Fright | own job |
| Lights Flicker (uncommon) | Cashes the room's Creeped Out, pays in bars | Creeped Out on all | Dread's door | Boo!: the room, and takes the mark off | own job |
| Boo! (uncommon) | Aimed Fright by Creeped Out, kept | Under the Bed, Night Terrors | a finish on one thing | Lights Flicker: one thing, and the mark stays | own job |
| Ghost Story (uncommon) | Fright becomes Creeped Out | a half frightened room | plain attacks in a Dread deck | Ringing Ears: reads Fright, not noise | own job |
| Monster in the Vents (uncommon) | Creeped Out, and hears noise twice | Loud cards after it | Dread and Volume, Blackout Curtains | Creepy Mask: Creeped Out, not Fright | own job |
| Under the Covers (uncommon) | Block by the room's Creeped Out | Creeped Out on all | time for Dread to work | Cool Down: reads Creeped Out, spends nothing | own job |
| Across the Hall (uncommon) | Spreads one thing's Creeped Out to the rest | Under the Bed, Night Terrors | Lights Flicker | Contagious: now and by half | own job |
| Contagious (rare) | A caged thing passes on its Creeped Out | one thing deep in Creeped Out | a chain through the room | Everybody Back In: spreads the mark, not Fright | own job |
| Nightmare Fuel (rare) | Every door creeps out the rest | small quick doors, Slam the Door | Dread that shuts often | Overnight Challenge: by doors, not turns | own job |
| Double Feature (rare) | Creeped Out frightens twice each turn | Creeped Out on all | all of Dread | Make Some Noise!: Dread's, not noise | own job |
| Plus One (common) | A caged thing that counts as two heads | every head reader | Head Count, dares, prize money | Knitted for You: Fright, not Creeped Out | own job |
| Group Photo (uncommon) | Hype by the heads in the cage | a full cage | Crowd into Show | Head Count: heads into Hype | own job |
| Bring a Friend (uncommon) | Fright on a thing and all its class | a room of one class | two in one door | Look Behind You: the same class, full Fright | own job |
| Domino Effect (uncommon) | Fright passes down the row | things in order of nerve | a chain in one card | Everybody Back In: one card, by where they stand | own job |
| Conga Line (rare) | Runs in all that are half frightened | Fright spread on the room | a dare on three or four | The Dinner Gong: the same line; the Gong frightens 3 first | near-copy of The Dinner Gong |
| Packed House (rare) | Bars by heads, and shuts at once | a very full cage | a second cage in the turn | Slam the Door: makes the bars it needs | own job |
| Help Me Out (rare) | Each thing that runs in brings its bars | big pushes | a cage that holds itself | Speaker Stack: by run-ins, not noise | own job |
| Measure Twice (common) | A door this turn keeps the spare bars | more bars than push | Double Up, Rattle | Scaffolding: this turn; a common | own job |
| Brace Yourself (uncommon) | Block, and a short door costs half | a door a few bars short | Final Round, a chosen hold | Lean on It: changes the price of holding | own job |
| Not You (uncommon) | Puts the smallest caged thing back out | a cage a little too full | one clean door on the big one | Squeeze In: takes push away, adds none | own job |
| Carry the Set (uncommon) | Turns half your Block into bars | Block cards | a Block deck that shuts | Behind the Bars: the same trade the other way | own job |
| Cage Match (rare) | Every bar down, for one thing's Fright | a tall wall | nothing: the door is then open | Rattle the Bars: all the bars and one thing; worst card measured | never worth playing |
| Deluxe Cage (rare) | Every bar card gives half again, all fight | bar cards | all of the Build | Double Up: the whole fight, on each card | own job |
| Give It Away (common) | Two cards, one kept, one given away | a card you do not want | the Giveaway's count | Read Me the Rules: the give-away | own job |
| Bargain Bin (common) | Aimed Fright by the cards used up | cards used up | the Giveaway's one-thing finish | Empty the Warehouse: one thing, stays in the deck | own job |
| Gift Card (common) | A free card that counts as used up | nothing | the Giveaway's count | Cardboard Box: leaves the deck thinner | own job |
| Clear the Shelves (uncommon) | Gives two cards away behind Block | cards you do not want | the Giveaway's count | Jumble Sale: Block, no draw | own job |
| Bars on the House (uncommon) | Bars by the cards used up | cards used up | Giveaway into Build | Bargain Bin: bars, not Fright | own job |
| Empty the Warehouse (rare) | Burns the hand for one huge room hit | cards used up | the Giveaway's last turn | Bargain Bin: the room, once | own job |
| Biggest Giveaway Ever (rare) | Every card used up frightens the room | used-up cards | all of the Giveaway | Everybody Back In: by cards, not run-ins | own job |
| Bury the Tape (rare) | Hype and cards by the cards used up | cards used up | Giveaway into Show | Give It Away: Hype by the count | own job |
| Don't Flinch (common) | The bet on two, paid in Block | two things near their nerve | dare trophies | Last to Leave: the same bet with another coin beside it | near-copy of Last to Leave |
| Bet You Can't (uncommon) | The bet on two, with one big scare | one thing near its nerve | dare trophies | Last to Leave: its Fright brings the second thing in | own job |
| Winner Takes All (uncommon) | A bet on three, for a Dread deck | Creeped Out about to land | Lights Flicker, dare trophies | I Bet I Can: Creeped Out, so the bet comes due later | own job |
| Triple Dog Dare (rare) | The bet on four, with three cards | Special Guests, Conga Line | the biggest single pay | I Bet I Can: needs a deck built for four heads | own job |
| Lights Down Low (shop uncommon) | Hype and Creeped Out together | either build | Show and Dread in one deck | Cold Spot: 2 Hype | own job |
| Knitted for You (shop uncommon) | A Special Guest made by Creeped Out | Night Terrors, Boo! | Dread and Crowd in one deck | Plus One: Creeped Out, not Fright | own job |
| Jumble Sale (shop rare) | Gives two away, draws two, big noise | cards you do not want | Giveaway and Volume in one deck | Give It Away: one more given, Loud 3, none kept | near-copy of Give It Away |
| The Dinner Gong (shop rare) | Frightens the room, runs in the half frightened | Fright spread on the room | Volume and Crowd in one deck | Conga Line: 3 Fright first | own job |

## The trophies

| Trophy | What it does for a deck | What it wants | Mark |
|---|---|---|---|
| Indoor Voice (uncommon) | Loud 1 cards are quiet | a full cage and small attacks | own job |
| The Bullhorn (boss) | Big noise is bigger, aimed cards after it louder | Loud 3 cards | own job |
| Earplugs (rare) | Your noise never makes panic | Volume | own job |
| The Old Padlock (uncommon) | Half the spare bars stay | the Build | own job |
| Spare Key (uncommon) | A short door costs half | chosen holds, Final Round | own job |
| The Padded Cage (uncommon) | A burst costs you less Fright | big cages | own job |
| The Stick of Chalk (common) | A door on two or more frightens the rest | Crowd, Slam the Door | own job |
| Party Popper (uncommon) | Every big noise card draws | Volume; five or more loud cards | too good |
| The Biscuit Tin (common) | 3 Hype to start | nothing | flat |
| Ring Light (common) | 2 Hype a door | small quick doors | own job |
| Confetti Cannon (uncommon) | Spending all Hype spends half | Premiere Night, The Big Reveal | own job |
| Crowd Pleaser (uncommon) | 5 Hype a dare | dares, Show | own job |
| Stunt Mat (common) | Lost dares cost half | dares | own job |
| Double or Nothing (uncommon) | Won dares pay twice | dares | own job |
| Mixed Bag (rare) | Mixed cells pay more | a mixed room | own job |
| Old Boombox (common) | Turn one starts loud | Air Horn, Wall of Sound | own job |
| Creepy Doll (common) | Creeped Out 2 to start | Dread | own job |
| Bedtime Story (common) | Each Creeped Out is 1 more | many small Creeped Out cards | own job |
| Glow Stick (common) | A burst creeps out what it lets go | bursts, Dread | own job |
| Clicker (common) | 2 Block a run-in | Crowd | own job |
| Toolbox (common) | 8 bars to start | nothing | flat |
| Hard Hat (common) | 4 Block a door | small quick doors | own job |
| Poker Chip (common) | 5 bars a dare | dares | own job |
| Gift Bag (common) | 3 Block a card used up | Giveaway | own job |
| Donation Box (common) | Money for cards used up | Giveaway | own job |
| Snack Bag (common) | 4 health a fight | nothing | flat |
| Clipboard (common) | 2 cards to start | nothing | flat |
| Night-Vision Camera (common) | Hiders show their intent | the few things that hide; taken 0 times in 18 | never worth taking |
| Whistle (uncommon) | 3 bars a big noise card | Volume | own job |
| Laugh Track (uncommon) | Calmed panic pays Hype | calms and noise, Show | own job |
| Catch and Release (uncommon) | 3 Hype a thing let out | bursts, Show | own job |
| Foam Finger (uncommon) | 2 Hype for each run-in after the first | Crowd, Show | own job |
| Velvet Rope (uncommon) | Special Guests push half | Plus One, Knitted for You | own job |
| Name Tags (uncommon) | Chained run-ins become guests | Everybody Back In, a rare | never worth taking |
| Folding Chairs (uncommon) | Bars stay by heads shut | Crowd, Build | own job |
| Gaffer Tape (uncommon) | Cuts take half the bars | things that cut, mostly Acts 2 and 3 | never worth taking |
| The Tally Wall (uncommon) | Block by cells A Hundred Days shut | A Hundred Days, a rare | never worth taking |
| Prop Box (uncommon) | Aimed cards count the marks | marks and small aimed cards | own job |
| Sticky Note (uncommon) | One card stays in hand | a card worth keeping | own job |
| Teleprompter (rare) | Cards by Hype at the start of a turn | 10 Hype kept | own job |
| Studio Audience (rare) | Hype by your biggest cell | one huge door | own job |
| Echo Chamber (rare) | Half the noise carries over | Volume | own job |
| Night Light (rare) | Creeped Out past nerve makes no panic | Dread | own job |
| Blackout Curtains (rare) | Creeped Out lands twice on Spooked | Monster in the Vents, Trick or Treat | own job |
| Collector's Shelf (rare) | Guests count as three heads | Plus One, Knitted for You | own job |
| The Prize Wheel (rare) | Every card used up draws | anything used up, even by playing it | too good |
| Turnstile (rare) | A door inside a turn draws 2 | Slam the Door, Final Round | own job |
| Reading Glasses (rare) | Reading makes 4 cards better | Rest stops | own job |
| Second Camera (boss) | Kept Hype reads double; aimed cards louder | The Unboxing, Crowd Barrier | own job |
| The Seeker's Lamp (boss) | Jittery counts three times | Peekaboo and Musical Chairs only | own job |
| Clown Car (boss) | Push down a quarter; holding costs double | Crowd | own job |
| Running Commentary (boss) | Hype cards that frighten draw | its own price sets it off | too good |
| Late Checkout (boss) | Held doors pay Block | chosen holds; taken 1 time in 18 | never worth taking |
| Prize Budget (boss) | Prizes draw | two prize cards exist; taken 0 times in 20 | never worth taking |
| Found Footage (boss) | Spare Creeped Out moves on | Dread | own job |
| Clearance Sale (boss) | Used-up cards count twice | Bargain Bin and its kin; taken 0 times in 14 | never worth taking |
| Feedback Loop (boss) | Big noise never falls in a fight | Volume; near Echo Chamber, all of it against half | near-copy of Echo Chamber |
| Everything Must Go (rare) | Every card used up burns the next | Giveaway | own job |
