# A3 r1 p0, judge-sameness: the three drafts through one lens

Seat `judge-sameness`, stage A3 (the pool) of `beast`, round 1. Lens: cards, relics and statuses that do one thing
under two names. Nothing else is judged here. No file in the lane changed. Notes: `run/notes/A3-r1p0-judge-sameness.md`.

Read: `run/results/A3/r1/p0/draft-1.md`, `draft-2.md`, `draft-codex.md`; the pool as built
(`yard/games/beast/mechanics/cage/cards.ts`, `words.ts`, `rules.ts`, `content/relics.ts`, `content/statuses.ts`); the
census (`run/lab/census.md`). Line numbers below are the draft's own (`d1 138` is line 138 of draft-1).

## Ranking

1. **draft-2.** Least new sameness of its own, and its two new marks (Creeped Out, Special Guest) each hold a job
   nothing else holds, with the decision each asks written down (d2 101 to 104, LN174). 21 things to cut or re-face, 4
   of them the built twins it kept unchanged, including the one the census already measured (Bump in the Night).
2. **draft-1.** The only draft that names the built twins and re-faces every one (d1 234). It then adds the most new
   sameness: ten card twins, seven trophies that copy a card or another trophy, seven boss trophies that are a common
   enlarged, and two routes (the Giveaway, the Full House) that are the Show's reader set with the count renamed. 24 to
   cut.
3. **draft-codex.** Few exact template copies, but the sameness moves into riders and garnish: 13 cards that are
   another card with a rider or a condition, Block on 29 cards (on 12 route cards it is the floor, so they play as a
   Take Cover when their count is 0), a topdeck on 9, four trophies that make a dare pay more, and ten trophies with one payout (a little Block or
   bars) on ten triggers. 25 to cut, and the shelf of ten.

## The rule used

Numbers are removed, the Loud number among them. Then:

- One act in one shape (once, this turn, lasting, on an event) and one reach (aimed, spread, self) is one thing. A
  rider that rarely fires (on a hider, on a summoner, after a draw) does not make a second thing.
- A plain act with a big Loud added ("Bars 6. Loud 3.") is that plain act under a new name: a **loud twin**.
- A reader that keeps its count and one that spends it, in the same coin and reach, are one thing. The built one lives;
  where neither is built, the one whose cost is the decision lives.
- A trophy may be the small always-on form of one card's effect, as the reference's relics are (one trophy per effect).
  A trophy that is the card's effect whole, or a second trophy on that effect, is the card renamed. The card lives: it
  holds a place (LN139).
- Two trophies on one trigger with one payout are one trophy. A boss trophy that is a common's effect enlarged is the
  common.
- A count or status passes when it asks a decision no other count asks (LN174).

Two tools in this seat's scratch folder (`pnpm yard stage scratch A3 --game beast --round r1 --part p0 --seat
judge-sameness`) did the mechanical part: `shape.py` parses each draft's card tables and clusters by shape with
numbers removed; `floors.py` lists the readers whose floor is a plain card when their count is 0.

## The pool as built: the base every draft starts from

| Cluster (numbers removed) | Members | Lives | What the others need |
|---|---|---|---|
| aimed scare | Surprise!, Found You!, Jump Scare | Surprise! (starter, LN77) | each an act of its own: d1 88 (Found You! finds every hider), d1 89 (Jump Scare splashes the room) |
| bars, quiet | Put Up Bars, Steel Bars | Put Up Bars (kept) | d1 196 (Steel Bars holds against a cut) |
| spread scare | Hello, Everybody!, Bump in the Night; and Air Horn, which the census reads as Bump "in every run" (its noise reads 0 in the starter) | Hello (kept) | d1 177 (Bump calms the cage) breaks both twins |
| Block and bars | Lean on It, Lean In Hard | Lean on It (census +1.36 against +1.31) | d2 290 (Lean In Hard reads the crowd). Not d1 197, which makes Lean on It a one-turn Spare Key |
| bars and a bet | Last to Leave, I Bet I Can | Last to Leave | d1 218 (I Bet I Can spreads Fright) |
| hit bonus, never ticks (statuses) | Cornered, Counted | both | they pass: one is the burst's price, the other the boss's clock, and each has its own answer |

## draft-2: clusters

| Cluster | Members (line) | Lives | Why |
|---|---|---|---|
| built twins kept | Jump Scare 143, Steel Bars 144, Bump in the Night 288, I Bet I Can 422 | the starter card or Last to Leave | unchanged from the probe; take d1's re-faces (89, 196, 177, 218) |
| loud twin of bars | Soundcheck 335 | Put Up Bars | "bars, Loud 3" |
| loud twin of Block | Fire Alarm 336 | Take Cover | "Block, Loud 4" |
| noise only | Mic Drop 344, Lights Out 147 | Lights Out | Mic Drop is Lights Out with Earplugs on it, at rare |
| spread Creeped Out | Tap on the Glass 243, Cold Spot 242 | Cold Spot | Tap adds Block only |
| Block from Hype | The Front Row 203, Cool Down 193 | Cool Down | keep vs spend, one coin; the built one lives |
| aimed Fright from your bars | Look, Don't Touch 385, Cage Match 390 | Cage Match | keep vs spend; spending every bar is its decision |
| cards from your bars | Escape Room 391, Check the Locks 383 | Check the Locks | keep vs spend; built |
| bars past a door | Measure Twice 379, Scaffolding 384, The Old Padlock 492, Bottomless Cage 544 | Scaffolding, with Padlock its one trophy | Bottomless Cage is Scaffolding whole for the run (the built words: "a shut door takes only the bars it needs") |
| cheaper held door | Spare Key 511, Hard Hat 534, Brace Yourself 387 | Spare Key, Brace Yourself as its one-turn card | Hard Hat is a second trophy on it |
| big cards count more | Make Some Noise! 343, Stadium Speakers 547, Echo Pedal 535, The Bullhorn 511 | Make Some Noise!, Bullhorn its one trophy | Stadium Speakers says it is "as under Make Some Noise!"; Echo Pedal is a second trophy |
| Creeped Out lands on each door | Nightmare Fuel 253, Haunted Camera 548 | Nightmare Fuel | the same words, card and boss trophy |
| Hype once a fight | The Biscuit Tin 484, Applause Sign 485 | The Biscuit Tin | both +3 once a fight; one at the start, one at the first gain |
| first forfeit softer | Stunt Mat 501, Lucky Coin 522 | Stunt Mat | |
| a won dare pays more | Double or Nothing 511, The Go Button 551 | Double or Nothing | the Go Button is it at three times |
| a cell pays more | Mixed Bag 524, Streamers 507 | Mixed Bag | |
| spending Hype spends half | Confetti Cannon 511, Golden Mic 546 | Confetti Cannon | Golden Mic is Confetti for every spender |
| watch, not cut | Speaker Tower 345 and Whistle 516; You're Being Watched 245 and Torch Under the Chin 489; Squeeze In 292, Help Me Out 300 and Packed House 299; Chain the Door 174 and Gaffer Tape 504; Foam Finger 508 and Scare Cam 521; Clown Car 549 and Velvet Rope 518 | | each a card and its one trophy, or two shapes of one job; Packed House is Slam the Door with Squeeze In's bars glued on |

Its statuses pass: Creeped Out is the only Fright over time, Special Guest the only head multiplier.

## draft-1: clusters

| Cluster | Members (line) | Lives | Why |
|---|---|---|---|
| loud twin of bars | Drum Roll 138 | Put Up Bars | "bars, Loud 3" |
| loud twin of Block | Victory Lap 140 | Take Cover | "Block, Loud 3" |
| spook with noise | Mic Feedback 139, Creepy Mask 94 | Creepy Mask | aimed, spook, Loud; Mic Feedback drops the scare |
| draw and a bet | Truth or Dare 220, Triple Dare 221 | Triple Dare | Triple Dare is Truth or Dare with more bets |
| bars from what is in the cage | Group Hug 179, Squeeze In 184 | Squeeze In | the draft's own role column says both "pay the bill" |
| aimed Fright from what is in the cage | Room for One More 178, Peer Pressure 182 | Peer Pressure | heads or push, one job; push is on the screen |
| spread Fright per card used up | Grand Prize 162, Empty the Warehouse 166 | Empty the Warehouse | Warehouse is Give It Away and Grand Prize in one |
| Block from Hype | Merch Drop 126, Cool Down 125 | Cool Down | keep vs spend; built |
| this turn's noise bigger | Up to Eleven 148, Louder! 141 | Louder! | one turn amp in two numbers; built |
| find every hider | Flashlight 97, Found You! 88 | Found You! | Night-Vision Camera 435 passes as its one trophy |
| bars past a door | Spare Parts 205, Scaffolding 207, The Old Padlock 398, Wheelbarrow 429, Ninety-Nine Doors 444 | Scaffolding; Spare Parts its one-turn card; Padlock its one trophy | Wheelbarrow and Ninety-Nine Doors are two more trophies on it, the second whole |
| each card used up frightens every loose thing | Biggest Giveaway Ever 167, Ribbon Cutting 419 | Biggest Giveaway Ever | the same effect whole, card and trophy |
| Hype for each thing a door shuts on | The Crowd Goes Wild 130, Fan Mail 411 | The Crowd Goes Wild | the built words of `wild`, whole, as a trophy |
| a card more each turn | Night Shift 109, Counting Gloves 443 | Night Shift | the same, card and boss trophy |
| bar cards put up more | Deluxe Cage 208, Rebar 426 | Deluxe Cage | every bar card, half again or 2 more |
| cards louder | The Bullhorn 396, The Tannoy 447, Subwoofer 414 | Bullhorn and Subwoofer | the Tannoy is the two glued, for every card |
| Hype at a fight's start | The Biscuit Tin 403, Number Ninety-Nine 445 | The Biscuit Tin | 3 or 12 |
| bars at a fight's start | Toolbox 427, Shelter Door Wedge 449 | Toolbox | 8 or 20 |
| cards at a fight's start | Tripod 439, Staff Rota 450 | Tripod | |
| a won dare pays more | Double or Nothing 408, High Roller 432 | Double or Nothing | High Roller contains it |
| first forfeit softer | Stunt Mat 407, Lucky Coin 431 | Stunt Mat | |
| a cell pays more | Mixed Bag 409, Group Rate 424, The Director's Ledger 448 | Mixed Bag | |
| watch, not cut | Speaker Stack 147 and Feedback Pedal 415; Instant Replay 107 and Clapperboard 440; Tally Marks 228 and The Tally Wall 430; Lean on It 197 and Spare Key 399; Like and Subscribe 120 and Group Photo 180; Peekaboo 98 (Jittery) and The Seeker's Lamp 446; Echo Chamber 417 (noise kept past the turn moves it toward Hype, LN174) | | a card and its one trophy, or near |

Seven of its eight boss trophies are a common's effect enlarged (Number Ninety-Nine, Shelter Door Wedge, Staff Rota,
The Tannoy, Ninety-Nine Doors, Counting Gloves, The Director's Ledger). Only The Seeker's Lamp is its own.

Its statuses pass. Jittery (aimed Fright on it lands more) and Spooked (Loud lands twice on it) ask for different
cards after them. On Camera holds its own job.

## draft-codex: clusters

| Cluster | Members (line) | Lives | Why |
|---|---|---|---|
| built twins kept | Jump Scare 100, Bump at Night 108; Steel Bars 101 and I Bet I Can 160 with a rider | the starter card or Last to Leave | take d1's re-faces |
| bars and a bet | Last to Leave 115, I Bet I Can 160, Full House 174 | Last to Leave | three bar cards with a bet |
| Block and Hype | Meal Break 175, Wait For It 113 | Wait For It | Meal Break adds a condition |
| aimed scare and Dread | Night Shoot 121, Mark the Floor 119 | Mark the Floor | Night Shoot adds a topdeck |
| noise into bars | Wall of Sound 157, Match the Noise 131, Sound Check 202 | Wall of Sound | three spenders of one count into one coin |
| half the bars into Fright on every loose thing | Strip the Frame 171, Drop the Partition 197 | Drop the Partition | it spends a mount, the Rig's count |
| a card per thing in the cage | Open Auditions 125, Head Count 151 | Head Count | built |
| shut the door now | Slam the Door 150, Rush the Door 172, Build Another Door 207 | Slam the Door | built |
| run one in now | Walk Them In 206, Last One In 141 | Last One In | Walk Them In adds Block and bars |
| Starstruck with a scare | Selfie 107, Clear the Hall 124 | Selfie | Clear the Hall stars only on a summoner |
| a rider on a found hider | Found You! 99, Borrow a Bar 123, Face the Camera 173, Spare Tripod 267, Soft Focus 261 | Found You! | five things keyed to one enemy trick; any aimed card already finds a hider |
| each runner frightens the rest | Everybody Back In 187, No Off Switch 316 | Everybody Back In | it says it "adds with Everybody Back In" |
| an extra Dread tick | Double Feature 195, Broadcast Delay 310 | Double Feature | card and boss trophy |
| bars past a door | Scaffolding 186, The Old Padlock 277, The Last Key 312 | Scaffolding, Padlock its one trophy | |
| big cards louder | The Bullhorn 276, Hot Microphone 311 | The Bullhorn | Hot Microphone is it for every big card |
| noise misses the cage | Earplugs 292, Soundproof Booth 305 | Earplugs | the Booth is half of it, with a price |
| a won dare pays more | Double or Nothing 282, Receipt Book 271, Stacked Receipts 299, Sponsor's Purse 307 | Double or Nothing | four trophies, one payout |
| a little Block or bars on a narrow event | Spare Hinges 262, Pocket Lining 263, Ear to the Door 264, Spare Tripod 267, Runner's Bib 268, Foam Cushion 270, Prize Ribbon 283, Stage Weights 285, Fright Meter 288, Leash and Pulley 297 | Stage Weights | ten triggers, one payout; pay each action in its own coin (Hype, Fright, a card) or cut |
| watch, not cut | Bolt It Down 122 and Lay the Track 170; Battery Check 116 and Second Camera 128; Gaffer Tape 169 and Leftover Lumber 295; House Goes Quiet 201 and Earplugs 292; Ring Light 259, Call Back 287 and Wild Crowd 189 | | |

Garnish, which makes cards play alike in the census: Block on 29 cards. Where nothing feeds the count, Louder!
158, Cool Down 155, Megaphone 191, Go Viral 188, Make Some Noise! 192, Everybody Back In 187, Wild Crowd 189, Double
Feature 195, Keep Them Watching 196, Behind the Bars 146, One Last Question 178 and Meal Break 175 each play as a Take
Cover. A topdeck of 1 rides on 9 cards. The census already pairs one such reader with its floor card as built (Air Horn
and Bump in the Night).

Its statuses pass: Dread is the only Fright over time, and mounts gate the Rig's spends.

## Every route built on one template

The Show's readers fill a set of slots: a doubler, an aimed reader, a spread reader, a bars or Block reader, a draw
reader. A route that fills the same slots for another count plays the same turns with the count renamed (LN235: runs
of one game do not feel alike).

| Slot | Show (built) | d1 Giveaway | d1 Full House | d2 Volume | d2 Build |
|---|---|---|---|---|---|
| doubler | Go Viral | | | Louder!, Make Some Noise! | Double Up |
| aimed | The Unboxing | Bargain Bin 160 | Room for One More 178 | Stage Dive 340 | Look, Don't Touch 385 |
| spread | The Big Reveal | Grand Prize 162 | Conga Line 186 | Air Horn 337 | Rattle the Bars 381 |
| bars or Block | Crowd Barrier, Cool Down | Bars on the House 163 | Group Hug 179 | Wall of Sound 338 | Behind the Bars 382 |
| Hype or draw | Turn It Up | Pick a Winner 164 | Group Photo 180, Head Count 183 | Going Live 197 | Check the Locks 383 |

draft-1's two new routes are this table and nothing more: their cash-ins re-count (d1 341 to 348 checks that routes
share no partners, not that they share no slots). draft-2's Volume and Build mirror it too, but its Dread (the tick at
his turn's start, d2 83) and Crowd (Special Guest, d2 84; the run-in chain) each add a verb no other route has. codex's
Rig (mounts) and Crowd (Dread that moves, decays and cashes in packets) mirror least. A route keeps the slots no other
route fills and gets one verb of its own.

## Across drafts: what the synthesis must not merge twice

One effect under several names. Taking both makes a twin in one pool.

| Effect | Names |
|---|---|
| the cage's panic becomes Fright on what is loose, then calm | Mosh Pit d1 144, Feedback d2 341, Two at a Time codex 161 |
| Fright that lands again at each turn's start | Creeped Out d2 83, Dread codex 229 |
| an aimed scare that splashes the room | Jump Scare re-face d1 89, Found You! re-face d2 142 |
| every loose thing at half its nerve runs in now | Full House d1 189, Conga Line d2 298 |
| this turn a door takes only the bars it needs | Spare Parts d1 205, Measure Twice d2 379 |
| this turn a held door costs 1 a bar | Lean on It re-face d1 197, Brace Yourself d2 387 |
| bars and a card | Toolbelt d1 200, Cardboard Box d2 151 |
| Block and a bet | Don't Flinch d1 216, Don't Let Go d2 421, Cash the Cheque codex 199 |
| half the noise carries to next turn | Echo Chamber d1 417, Subwoofer d2 531 |
| bar cards put up half again | Deluxe Cage d1 208, Paper Walls codex 309 |
| every loose thing Starstruck | Free Samples d1 158, part of Trick or Treat d2 438 |

One name with two effects. Rename one before merging.

| Name | Effects |
|---|---|
| Subwoofer | d1 414: the noise counts Loud 2 cards. d2 531: half the noise carries |
| Hard Hat | d1 428: Block 4 at each door. d2 534: the first 3 bars short each turn are free |
| Conga Line | d1 186: spread Fright per head. d2 298: run every half-frightened thing in |
| Full House | d1 189: the sweeper. codex 174: bars per head and a bet |
| Group Photo | d1 180, d2 295: Hype per head. codex 204 (The Group Photo): copy marks to the room |
| Night Shift | d1 109: a card more each turn. codex 298 (The Night Shift): Dread on a blocked hitter |
| Second Camera | d2 530: a trophy. codex 128: a card |
| Night Vision | d1 435 (Night-Vision Camera): hiders show their intent. codex 286: aimed scares read Dread |
| Soundcheck / Sound Check | d2 335: loud bars. codex 202: noise into bars and calm |

## Take and drop, per draft

**draft-2.** Take: its new marks and the decision table for them (d2 83, 84, 101 to 104); the Dread as a route
(d2 241 to 253) without Tap on the Glass; Lean In Hard's re-face (d2 290); its rule that a dare leads with its bet
(d2 427). Drop: Soundcheck 335, Fire Alarm 336, Mic Drop 344, Tap on the Glass 243, The Front Row 203, Look, Don't
Touch 385, Escape Room 391; trophies Applause Sign 485, Echo Pedal 535, Hard Hat 534, Bottomless Cage 544, Lucky Coin
522, The Go Button 551, Streamers 507, Golden Mic 546, Stadium Speakers 547, Haunted Camera 548. Replace its kept
built twins (143, 144, 288, 422) with draft-1's re-faces. Its Found You! re-face (142) is draft-1's Jump Scare (89):
take one.

**draft-1.** Take: the rule and the re-faces of the built twins (d1 234; 88, 89, 177, 196, 218), Bump's calm above
all, which ends the census's measured twin; Mosh Pit 144 under one name with draft-2's Feedback; Instant Replay 107
and Training Montage 108; Empty the Warehouse 166 and Triple Dare 221 as the lives of their clusters. Drop: Drum Roll
138, Victory Lap 140, Mic Feedback 139, Truth or Dare 220, Group Hug 179, Room for One More 178, Grand Prize 162, Merch
Drop 126, Up to Eleven 148, Flashlight 97, Lean on It's re-face 197; trophies Ribbon Cutting 419, Fan Mail 411,
Counting Gloves 443, Rebar 426, Wheelbarrow 429, Ninety-Nine Doors 444, The Tannoy 447, Number Ninety-Nine 445,
Shelter Door Wedge 449, Staff Rota 450, High Roller 432, Lucky Coin 431, Group Rate 424, The Director's Ledger 448.
Do not take the Giveaway (d1 152) and the Full House (d1 173) whole: each is the slot table above.

**draft-codex.** Take: the verbs no other draft holds: Carry the Set 177 (Block into bars), Short Circuit 176 (spend
Starstruck), Across the Hall 165 (move Dread), Cut to Black 203, Bury the Tape 205; and the boss trophies that do a
thing nothing else does: Running Commentary 308, Rush Order 313, House Account 315, Prize Budget 317, Late Checkout
318, Camera Crew 314. Take its own warning as the measure for this lens (codex 347: a bigger pool can meet the frequency band while
offering functionally identical runs). Drop: Jump Scare 100 and Bump at Night 108 as kept, Meal Break 175, Night Shoot
121, Strip the Frame 171, Match the Noise 131, Sound Check 202, Open Auditions 125, Rush the Door 172, Build Another
Door 207, Walk Them In 206, Full House 174, Clear the Hall 124, Borrow a Bar 123, Face the Camera 173; trophies No Off
Switch 316, Broadcast Delay 310, The Last Key 312, Hot Microphone 311, Soundproof Booth 305, Spare Tripod 267, Soft
Focus 261, Receipt Book 271, Stacked Receipts 299, Sponsor's Purse 307, and the shelf of small Block or bars but Stage
Weights. Give each route card a floor in its own coin, not Block.

**Across all three.** A boss trophy is a common's effect enlarged in 7 of draft-1's 8, 5 of draft-2's 8 and 6 of
codex's 14. The boss offer (ask `G2-boss-trophies`) is built from the ones that do something nothing else does: d1
446, d2 545 and 550, codex 308, 313, 314, 315, 317, 318.

Nan's opening list (LN364) should hold no two trophies of one effect: draft-2's ten hold The Biscuit Tin and Applause
Sign (d2 484, 485), one trophy; draft-1's nine hold Fan Mail and Lucky Coin, both cut above. codex's sixteen hold six
of its one-payout shelf (262, 263, 264, 267, 268, 270), so three drawn from them are often one trophy three times.

## Done and open

**Done.** The three drafts ranked through sameness; every cluster in the built pool and in each draft named with its
members by line and the one that lives; the route template read across drafts; the cross-draft twins and name
collisions the synthesis would create listed.

**Open.**

1. No check reads sameness. The census's "cards that play the same in every run" reads only cards it arms, in the
   starter and the route decks; nothing reads a card and a trophy with one effect, or a route that fills the Show's
   slots for another count. This lens is a judge's reading each round.
2. `T5-second-route` is not this seat's to close: it waits on a built pool's reading on the trusted player.
3. The "watch" rows pass under this rule. If the owner reads a card and its one trophy as one thing (Speaker Stack and
   Feedback Pedal), they become cuts.
