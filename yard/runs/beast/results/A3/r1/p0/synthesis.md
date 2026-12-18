# A3 r1 p0: synthesis, the pool decided

Seat `synthesis`, stage A3 (the pool) of `beast`, round 1, part 0, shape `several`. Lane: the gameplay lane of beast
(branch `yard/beast/A3`) at `be1a998f6`. This seat changed three files there: `yard/games/beast/bible/plan.ts`
(section 13), `yard/games/beast/test/plan.test.ts` and `yard/games/beast/test/scales.test.ts` (section 13). Notes:
`run/notes/A3-r1p0-synthesis.md`. Scratch: the folder `pnpm yard stage scratch A3 --game beast --round r1 --part p0
--seat synthesis` prints; its `pool.py` holds this pool as data, and the tables and counts below are made from it.

**Every number in this report is a draft number**, set high so tuning comes down from strong (the owner's "tune down
from strong"). No target's number is written here: a target is named by its key in `yard/harness/targets.ts`. A word
marked `*` is a cage word that does not exist yet (section 12.2). A draft is cited by its own line, as the judges
cite it: `d1 88` is line 88 of `draft-1.md`, `d2` draft-2, `cx` draft-codex.

## 0. The pool on one page

- **Size.** 121 reward kinds (35 common, 53 uncommon, 33 rare), the starter's 4 kinds and 10 cards unchanged, 60
  trophies (17 common, 19 uncommon, 11 rare, 11 boss, 2 on Nan's shelf; 10 of them the opening's list), core's 3
  statuses and the cage's 7 marks (4 new). All 49 finds and all 15 trophies of the probe stay: 30 finds and 7
  trophies change, each with its cause; 72 cards and 45 trophies are new. The target `content.counts` reads about 100
  reward cards and 50 to 60 relics: the trophies are inside it and the cards run a fifth over, which LN247 asks ("A3
  takes well past" the probe's floor) and `pool.count-on` allows ("a pool wider than that is no fault").
- **Six archetypes, six routes, six counts the player arranges.** None of the six counts is filled by the starter
  (LN297):
  - **the Show**: Hype, cashed by one aimed scare (The Unboxing under Megaphone);
  - **the Volume**: the big noise this turn, spread on the room (Air Horn and Wall of Sound held in hand);
  - **the Dread**: Creeped Out, a new mark that lands again every turn (L122's damage over time);
  - **the Crowd**: heads in the cage and the run-in chain, a Special Guest counting twice (LN256);
  - **the Build**: bars kept past a door, then spent (LN256);
  - **the Giveaway**: cards used up this fight, the price 21 cards already pay (LN189's deepest kind).
- **Base.** Draft-2's five routes and its two marks, with draft-1's Giveaway, its re-faces of the built twins,
  Starstruck until caged, On Camera, Jittery and the readers that stay in hand, and the codex draft's credit by source,
  six of its verbs and four of its boss trophies. Section 1 says what came from where.
- **The bold list is in whole** (section 3). **Every cap is removed** (section 2). **Every cluster the sameness judge
  named is merged**, and each gap is filled with a card that does something else (section 4).
- **No promise changes.** Promise 17's exception for its four readers goes when their floors land, which the promise
  itself foresees ("which A3 floors or prices"). No module member is added. Section 9 lists every rule the cage gains.
- **`T5-second-route`** is answered in design (section 14) and left open for the integrator, who reads it on the
  ask's own measure.
- **Seven asks to the harness** are filed for what core and the sim lack (section 14).

## 1. From the drafts and the judges

### 1.1 Taken and dropped

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-2 | Its five routes and their structure; Creeped Out (d2 83) and Special Guest (d2 84) with their decision table (d2 101 to 104); Go Viral not used up (d2 199, B1); the Dread's makers in five shapes, Night Terrors, Lights Flicker, Boo!, Ghost Story, Monster in the Vents, Under the Covers, Contagious, Nightmare Fuel (d2 241 to 253, the last re-made); the Crowd's Plus One, Lean In Hard's re-face, Group Photo, Bring a Friend, Packed House, Help Me Out (d2 289 to 300); the Volume's Stage Dive, Ringing Ears, Mic Drop (re-made) (d2 340 to 344); the Build's Measure Twice, Brace Yourself, Not You, Cage Match, Final Round (d2 379 to 392); floors on Cool Down, The Big Reveal, Megaphone (d2 193, 201, 202); Scaffolding to uncommon (d2 384); dares that open with their bet (d2 427); Winner Takes All and Triple Dog Dare; Trick or Treat with two marks; Cardboard Box, Over Your Shoulder, Sneak Peek; 21 trophies (section 6); the idle reasons (d2 751) | Its kept built twins (d2 143, 144, 288, 422): draft-1's re-faces instead. Soundcheck, Fire Alarm (loud twins), Tap on the Glass, Look, Don't Touch, Escape Room (sameness). Like and Subscribe (d2 195) and You're Being Watched (d2 245): the starter's four Surprise! feed them (LN297, judge-bold 5). Warm-Up Act, Practice Run, World's Biggest Cage: the hand or the room fills them (judge-bold 5). Thumbnail Face as a status reader (d2 196): the name goes to draft-1's On Camera maker. Starstruck by hits (d2 78): it needs a core tick per hit; Starstruck until caged does L116's job now. Applause Sign, Echo Pedal, Hard Hat (its), Bottomless Cage, Lucky Coin, The Go Button, Streamers, Golden Mic, Stadium Speakers, Haunted Camera, Sixth Sense, Torch Under the Chin, Scare Cam, Subwoofer, Trophy Case (sameness merges, section 4). Its tick at his turn's start and promise 3's new words (d2 696): ticked with his first card instead (B-list note, section 9). |
| draft-1 | The Giveaway as a route on the used-up count (d1 152 to 172, slimmed: section 5.9); the re-faces of the built twins (d1 88, 89, 177, 196, 218) and the rule behind them (d1 234); Starstruck until caged (d1 64); On Camera (d1 68) and Jittery (d1 69); Air Horn and Wall of Sound that stay in hand (d1 142, 143); Mosh Pit, Speaker Stack, Up to Eleven (d1 144, 147, 148); Instant Replay, Training Montage, Night Shift (d1 107 to 109); Got You Again, Lose Count, Peekaboo, Quiet on Set!, Thumbnail Face, Live Stream (re-made), Premiere Night (its price changed), Domino Effect, Deluxe Cage, Solid Gold Bars, Tally Marks; dares Don't Flinch and Bet You Can't, and its numbers on the probe's dares; Everybody Back In at a third and a half (d1 188, B12); The Crowd Goes Wild at wild 2; floors on Head Count, Double Up, Reaction Shot, Never Seen This Before; 15 trophies (section 6); the broken list as the tuning's reading order | Go Viral used up and tripled, with Cornered on every loose thing (d1 129): B1, and a Cornered no burst made would make Cornered's words false (judge-true-text). Panic Room, Ages 1 to 100 (they read the room), Like and Subscribe at a count of the room (re-made), Merch Drop, Drum Roll, Victory Lap, Mic Feedback, Truth or Dare, Group Hug, Room for One More, Grand Prize, Flashlight, Lean on It's re-face, Toolbelt, Spare Parts, Show Them the Cage, Behind the Scenes, Fan Meet, Pick a Winner, Conga Line (its), Full House (its name), Boo! Boo! Boo! (Jittery now adds once a card, so it reads nothing more than one card). Triple Dare as three bets: the dare refuses a card with more than one bet (`mechanics/dare/index.ts` `cardFaults`), so it is built as one bet on four heads, which is draft-2's Triple Dog Dare. 21 of its trophies (section 4). |
| draft-codex | Creeped Out's stacks kept by source and credited by source through the tick (cx 85); Make Some Noise!, Louder! and Megaphone that stack (cx 192, 158, 191; B2 to B4); Double Feature (cx R11, B13); Night Marathon's shape on Lights Flicker (cx R10, B9); Look Behind You, Across the Hall, Short Circuit, Carry the Set, Cut to Black, Bury the Tape (cx C35, U26, U37, U38, R19, R21); Gaffer Tape in Leftover Lumber's shape; boss trophies Running Commentary, Late Checkout, Prize Budget, House Account (cx 308, 318, 317, 315); `FirstChoice` drawing relics as the ask's words (cx 414); its process for faces, previews and fires (cx 387, 391) as the authors' rule; the owner's fixtures kept first (cx 72) | Rigs and mounts (cx 83, 122, 170): judge-bold keeps them as a spare arranged count only if the routes measure calls Rattle the Bars self-starting, and they need an installed zone the page cannot show (LN401). `spendNoise` (cx 84): two readers could no longer read one hand's noise. Noise credited only from a printed-big reward card (cx 84): it undoes Hello's better face, which T5 r9 made the Volume's on purpose. Dread falling by one a tick (cx 85): judge-bold. The narrow conditions (cx 101 to 178), the shelf of ten small Block and bars trophies (cx 262 to 297), the per-bet terms of Cash the Cheque, Soundproof Booth, Overnight Permit, Sponsor's Purse, Broadcast Delay, Paper Walls, Hot Microphone, The Last Key, No Off Switch, Camera Crew, Rush Order (sameness merges or the engine, section 4). Its rewritten promises and promises 26 to 34 (cx 373 to 385): a step back to T3 for no gain; their played examples become the cards' tests. |

Six cards and three trophies are this seat's own or re-made by it: Musical Chairs (Jittery's second maker, judge-buildable 5), Like
and Subscribe and Live Stream re-made on On Camera (judge-bold 5), Mic Drop and Nightmare Fuel re-made (section 9),
Tally Marks' words and The Tally Wall's (judge-bold 7), and the boss trophies Found Footage and Clearance Sale, so the
Dread and the Giveaway each have one.

### 1.2 Where the judges disagree

| Question | Judges | Decided | How to overrule |
|---|---|---|---|
| Which draft is the base | bold, sameness, true-text: draft-2; buildable: draft-1 | draft-2's routes and marks, with draft-1's Giveaway, re-faces and marks | Take draft-1's five routes (the Full House for the Crowd, no Dread) |
| The Giveaway | bold takes its cards; sameness: not whole (the Show's slots re-counted); buildable: hold until the search uses cards up by choice; true-text: core's words | A sixth route, slimmed to 8 cards whose verb (giving a card away) no other route has; its readers worded as cage words; the search's choice and core's words are asks (A3-give-choice, A3-used-words) | Cut section 5.9's readers; its used-up cards stay as plain cards |
| Creeped Out's decay | bold: none; buildable: codex's fall by one keeps a stack from growing without end | No fall a tick; a burst halves it (section 9) | Give it a fall of one a tick, or keep it whole through a burst |
| When the tick lands | draft-2: his turn's start, promise 3 reworded; bold: as his first card lands | With his first card, before its noise and run-in, as The Stick of Chalk lands: promise 3 stands, and the search sees this turn's tick in its own rollout | Step back to T3 with draft-2's wording (d2 696) |
| The Bullhorn's "first" | bold: keep it (82% of runs on the starter's Surprise!), no-first form at boss (B14) | The brief removes every cap: the Bullhorn loses "first" and takes B14's words at the boss tier, its uncommon place filled by Whistle | Put it back at uncommon with "first", through the tuning stage's proposal gate |
| Mic Drop | bold takes it; sameness: Lights Out with Earplugs | Kept and re-made: its noise lands on everything, then the cage is calmed, a glued pair sameness lists as watch (Packed House) | Merge it into Lights Out |
| Up to Eleven | bold takes it; sameness: Louder! in two numbers | Kept: it raises the printed Loud, so quiet cards cross the big line and feed the big noise, Party Popper and the readers; Louder! doubles what lands and makes no card big | Merge it into Louder! |
| Boss trophies | bold takes draft-1's eight and six of draft-2's; sameness: a common enlarged is the common | Merged where sameness names the common; eleven boss trophies stand, each doing a thing no common does (section 6) | Restore any one as its own boss trophy |
| Rattle the Bars self-starting | bold: if the measure says so, codex's mount | Not built now; the routes measure reads it first | Build mounts as a cage count (judge-buildable 6) |
| Stadium Speakers' price | bold: "Duck gives no Block"; true-text and buildable: drop the no-calm price | Stadium Speakers is merged into Make Some Noise! (sameness), so no price is needed | Restore it at boss with bold's price |

## 2. Caps removed

1. Make Some Noise!'s switch: copies stack (B2).
2. Louder!'s switch: copies stack (B3).
3. Megaphone's switch: copies stack (B4).
4. Scaffolding's switch: copies stack (B5).
5. Go Viral used up (B1).
6. Starstruck's one move (`ticks: "sideEnd"`) and its `cap: 1` (B6; its stacks now have readers).
7. Spooked as a list of things (B7): it stacks.
8. Party Popper's first big card each turn (`popperNth`; B8).
9. The Bullhorn's first card each turn (`bigPlayed === 0`).
10. The Old Padlock's first door each fight.
11. The Padded Cage's first burst each fight.
12. Stunt Mat's first forfeit each fight.
13. In the drafts' trophies, every "first ... each turn" or "each fight": Green Screen, Feedback Pedal, Clapperboard,
    Second Camera, Echo Pedal, Whistle, Applause Sign, Torch Under the Chin, Name Tags, Gaffer Tape, Hard Hat (d2),
    The Last Key, Prize Budget, Rush Order, Soft Focus, Night Vision (cx), Split Microphone, Pocket Lining, Runner's
    Bib, Call Sheet.
14. Narrow conditions on a payoff: none is in the pool (cx 101 to 178 dropped).
15. A source of scaling once a fight: none is in the pool.

## 3. The bold list, item by item

| Item | In the pool as |
|---|---|
| B1 Go Viral | Not used up. Base `doubleHype` at Loud 4; better `hype 2, doubleHype` at Loud 3. |
| B2 Make Some Noise! | `amp` counts copies: a big card's landed Loud is times 1 + the copies played this fight. Base and better `amp, draw 1` at Loud 3 and 4 (draft-2's big card, draft-1's floor). |
| B3 Louder! | `louder` counts copies: landed Loud is times 2 to the copies played this turn; set to 0 at the turn's start. Its words say "for the rest of this turn" (TT-0.1). |
| B4 Megaphone | `megaphone` counts copies: an aimed card frightens its target copies times Hype more; set to 0 at the turn's start. Promise 16 stands. |
| B5 Scaffolding | `scaffold` counts copies: a door that keeps its surplus then puts up 4 for each copy past the first. |
| B6 Starstruck | `ticks: "never"`: its hits are a quarter softer until it is caged. Its cap is removed too (section 2, item 6): core's `dealsLess` is softer by one share whatever the stacks, and the stacks are read by Short Circuit and counted by Never Seen This Before. Selfie's words and Starstruck's note change in the same edit. |
| B7 Spooked | Stacks a thing: each Loud lands on it once more for each Spooked. |
| B8 Party Popper | Every card of Loud 3 or more draws a card as it lands. Common to uncommon. |
| B9 Lights Flicker | `tickNow 300`: every loose thing takes three times its Creeped Out now, and then it has none. |
| B10 The Front Row | At each turn's start, Block of all your Hype, and that Hype is spent. |
| B11 Second Camera | Every card that reads Hype reads twice your Hype. Boss. Its price is "every card you aim is Loud 1 more", not bold's "everything starts each fight Cornered": a Cornered no burst made makes Cornered's words ("it got out of your cage") false (judge-true-text). |
| B12 Everybody Back In | `echo` a third on the base face, half on the better (B12's 33 and 50). The cage's share words gain "a third", and the rule computes exactly a third (judge-true-text). |
| B13 Double Feature | Rare power: each tick lands once more for each Double Feature played this fight. |
| B14 Hot Microphone | The Bullhorn's words at the boss tier: "Every card of Loud 3 or more as printed is Loud 2 more. Every aimed card played after a big card this turn is Loud 1 more." Named The Bullhorn, the built trophy whose cap is removed (section 2). |

From the take lists (judge-bold 2), each in unless sameness merged it (then the cluster's best card lives, section 4):

- draft-2: all of it is in but Echo Pedal (B2 does it), Bottomless Cage, Golden Mic, Stadium Speakers and Haunted Camera
  (merged). Night Light lifts the Dread's cost (L21). Ruth's Bookmark and Clown Car stand at the boss tier; Clown Car's
  price is bold's "a held door costs twice the door's price".
- draft-1: Up to Eleven, Speaker Stack, the pocket readers, Mosh Pit, the Giveaway's Bargain Bin, Bars on the House,
  Empty the Warehouse and Biggest Giveaway Ever (Grand Prize merged into Empty the Warehouse), Instant Replay,
  Training Montage, Night Shift, Deluxe Cage, Solid Gold Bars, Premiere Night, Starstruck until caged, On Camera,
  Jittery, Everybody Back In at a third, The Crowd Goes Wild at wild 2, Echo Chamber, Tally Marks, The Tally Wall,
  Studio Audience. Triple Dare is one bet (the dare's own check). Of draft-1's boss trophies The Seeker's Lamp stands;
  the other seven merge into their commons (section 4). The Seeker's Lamp's price is "a thing you have
  aimed at this fight pushes 2 more in the cage", for B11's reason.
- draft-codex: Hot Microphone (B14), Paper Walls (merged into Deluxe Cage), Broadcast Delay (merged into Double
  Feature), No Off Switch (merged into Everybody Back In), Double Feature (B13), Night Marathon's shape (B9). The mount
  waits on the routes measure, as bold wrote it.

Two promises bold names stand as it asked: Tally Marks and The Tally Wall read "each cell A Hundred Days shut", no days
(promise 22); Night Shift and the draw trophies draw after the turn's deal (promise 12).

## 4. Sameness: clusters merged, gaps filled

The one that lives is first. "Fills" names the card that does something else in the merged one's place.

| Cluster (judge-sameness) | Lives | Goes | Fills |
|---|---|---|---|
| Built: aimed scare | Surprise!; Found You! finds every hider; Jump Scare splashes the room | Flashlight | Over Your Shoulder |
| Built: bars, quiet | Put Up Bars; Steel Bars holds against a cut | Chain the Door (d2) | Cardboard Box |
| Built: spread scare | Hello, Everybody!; Bump in the Night leaves the cage calm; Air Horn reads the noise from the hand | none | Quiet on Set! |
| Built: Block and bars | Lean on It; Lean In Hard reads the heads | Lean on It's re-face (d1 197) | Brace Yourself |
| Built: bars and a bet | Last to Leave; I Bet I Can spreads Fright | Full House (cx) | Don't Flinch |
| d2 loud twins | Put Up Bars, Take Cover | Soundcheck, Fire Alarm | Speaker Stack, Mic Drop |
| d2 spread Creeped Out | Cold Spot | Tap on the Glass | Look Behind You |
| d2 Block from Hype | Cool Down (once); The Front Row (every turn, B10) | none: two shapes | |
| d2 aimed Fright from bars | Cage Match | Look, Don't Touch | Carry the Set |
| d2 cards from bars | Check the Locks | Escape Room | Solid Gold Bars |
| d2, d1 bars past a door | Scaffolding; Measure Twice its one-turn card; The Old Padlock its one trophy | Spare Parts, Wheelbarrow, Ninety-Nine Doors, Bottomless Cage, The Last Key | Folding Chairs, Late Checkout |
| d2 cheaper held door | Spare Key; Brace Yourself its card | Hard Hat (d2) | Hard Hat (d1's: Block on a door) |
| d2 big cards count more | Make Some Noise!; The Bullhorn its trophy | Stadium Speakers, Echo Pedal, The Tannoy | Whistle |
| d2 Creeped Out on each door | Nightmare Fuel | Haunted Camera | Found Footage |
| d2, d1 Hype at the start | The Biscuit Tin | Applause Sign, Number Ninety-Nine | Catch and Release |
| d2, d1 first forfeit softer | Stunt Mat | Lucky Coin (both) | Poker Chip |
| d2, d1, cx a won dare pays more | Double or Nothing | The Go Button, High Roller, Receipt Book, Stacked Receipts, Sponsor's Purse | Prize Budget |
| d2, d1 a cell pays more | Mixed Bag | Streamers, Group Rate, The Director's Ledger | Donation Box |
| d2 spending Hype spends half | Confetti Cannon | Golden Mic | Running Commentary |
| d1 spook with noise | Creepy Mask | Mic Feedback | Monster in the Vents |
| d1 draw and a bet | Triple Dog Dare (one bet) | Truth or Dare, Triple Dare's other bets | Bet You Can't |
| d1 bars from the cage | Squeeze In | Group Hug | Help Me Out |
| d1 aimed Fright from the cage | Peer Pressure (now spread) | Room for One More | Bring a Friend |
| d1 spread Fright a card used up | Empty the Warehouse | Grand Prize | Bury the Tape |
| d1 Block from Hype | Cool Down | Merch Drop | The Front Row |
| d1 this turn's noise | Louder!; Up to Eleven (overruled, 1.2) | none | |
| d1 every hider | Found You!; Night-Vision Camera its trophy | Flashlight | Sneak Peek |
| d1 used-up frightens the room | Biggest Giveaway Ever | Ribbon Cutting | Gift Bag |
| d1 Hype a door | The Crowd Goes Wild | Fan Mail | Foam Finger |
| d1 a card more each turn | Night Shift | Counting Gloves, Sixth Sense (d2), Camera Crew (cx) | Teleprompter |
| d1 bar cards put up more | Deluxe Cage | Rebar, Paper Walls (cx) | Whistle |
| d1 cards louder | The Bullhorn (B14) | The Tannoy, Subwoofer (d1), Hot Microphone | Echo Chamber |
| d1 bars at the start | Toolbox | Shelter Door Wedge | Tally Wall |
| d1 cards at the start | Clipboard | Tripod, Staff Rota | Sticky Note |
| cx Block and Hype | Wait For It | Meal Break | Shout-Out |
| cx aimed scare and Dread | Under the Bed | Mark the Floor, Night Shoot | Look Behind You |
| cx noise into bars | Wall of Sound | Match the Noise, Sound Check | Stage Dive |
| cx half the bars into Fright | Rattle the Bars | Strip the Frame, Drop the Partition | Carry the Set |
| cx a card per thing in the cage | Head Count | Open Auditions | Group Photo |
| cx shut the door now | Slam the Door | Rush the Door, Build Another Door | Packed House |
| cx run one in now | Last One In | Walk Them In | Conga Line |
| cx Starstruck with a scare | Selfie | Clear the Hall | Short Circuit |
| cx a rider on a found hider | Found You! | Borrow a Bar, Face the Camera, Spare Tripod, Soft Focus | Domino Effect |
| cx each runner frightens the rest | Everybody Back In | No Off Switch | Contagious |
| cx an extra tick | Double Feature | Broadcast Delay | Overnight Challenge |
| cx noise misses the cage | Earplugs | Soundproof Booth | Night Light |
| cx a little Block or bars | none | the shelf of ten | Clicker, Hard Hat |
| Cross-draft: panic onto the loose | Mosh Pit | Feedback (d2), Two at a Time (cx) | Ringing Ears |
| Cross-draft: Fright every turn | Creeped Out (d2) | Dread (cx) | |
| Cross-draft: half its nerve runs in | Conga Line (draft-1's used-up Loud 4 form) | Full House (d1) | |
| Cross-draft: Block and a bet | Don't Flinch | Don't Let Go, Cash the Cheque | Winner Takes All |
| Cross-draft: half the noise carries | Echo Chamber | Subwoofer (d2) | |
| Cross-draft: every loose thing Starstruck | Free Samples | Trick or Treat's Starstruck | |
| Cross-draft: bars and a card | Cardboard Box | Toolbelt | |
| Watch rows (judge-sameness) | each kept as a card and its one trophy | Torch Under the Chin (it would be You're Being Watched whole once uncapped), Scare Cam (one trigger, one payout with Foam Finger) | |

Names with two effects are settled: Subwoofer, Soundcheck and Full House are gone; Hard Hat is draft-1's; Conga Line
is the sweeper; Group Photo is Hype per head; Night Shift is draft-1's card; Second Camera is draft-2's trophy;
Night-Vision Camera is draft-1's; Boo! is draft-2's Dread cash-in.

## 5. The cards

**How to read a row.** A face is its operations in order, as `mechanics/cage/cards.ts` writes them, and the cage
words every face from them (no card text is written here; L52, L102). `scare 5` is `{ op: "mech", id: "cage", ev:
"scare", n: 5 }`. `block`, `topdeck` and `scry` are core's; `giveAway n` is core's `exhaustFromHand n` (a kept card is
never given, section 9); `bet n` is the dare's. Every face's last operation is the cage's `loud`, shown as base/better
("q" is quiet). Kind: A aimed (it leads with `aimed`), S a skill, P a power (used up, lasts the fight), X used up
(core `exhaust`), K stays in hand at the turn's end (core `pocket`). "Reads" is the count the card's `scales` names
(LN14), with its words for `plan.scalesSaid` in section 12.2. Role: maker, reader (with a floor in its own coin),
multiplier, converter (spends what it reads), cash-in, answer.

### 5.0 The starter (unchanged)

Surprise! ×4 (`scare 5`, Loud 1), Put Up Bars ×3 (`bars 6`, kept), Duck ×2 (`block 5, calm`, kept), Hello, Everybody!
×1 (`scareLoose 2`, Loud 2, kept; better face Loud 4). Ten weak basic cards any deck could hold (LN77). It makes no
Hype, no big noise, no Creeped Out, no guest, no kept bars and uses nothing up, so no scaler below reads a count the
starter fills (LN297). Every route's best deck keeps it and thins the Surprise! at Nan's. Its numbers are T5 r9's, read
on the census; nothing read since gives a cause to move them (LN85).

### 5.1 Plain finds: any deck (20)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `found_you` | Found You! | C | A | `scare 9, *findAll` | `scare 14, *findAll` | 2/2 | maker; every hider found |  | built, changed (d1 88; takes Flashlight d1 97) |
| `jump_scare` | Jump Scare | C | A | `scare 10, scareLoose 2` | `scare 15, scareLoose 2` | 3/3 | big maker that splashes the room |  | built, changed (d1 89) |
| `steel_bars` | Steel Bars | C | S | `bars 9, *weld` | `bars 14, *weld` | q | bars; no move takes bars off until his next turn |  | built, changed (d1 196; takes Chain the Door d2 174) |
| `take_cover` | Take Cover | C | S | `block 8` | `block 12` | q | Block |  | built |
| `read_rules` | Read Me the Rules | C | S | `draw 2, topdeck 1` | `draw 3, topdeck 1` | q | draw |  | built |
| `lights_out` | Lights Out | C | S | `(its noise)` | `(its noise)` | 5/7 | big maker |  | built |
| `lean_on_it` | Lean on It | C | S | `block 4, bars 4` | `block 6, bars 4` | q | Block and bars |  | built |
| `hold_still` | Hold Still | C | S | `calm, bars 4` | `calm, bars 6` | q | calm (LN153) |  | built |
| `selfie` | Selfie | C | A | `scare 4, star` | `scare 6, star` | q | Starstruck maker |  | built (Starstruck changed) |
| `creepy_mask` | Creepy Mask | C | A | `scare 4, spook` | `scare 6, spook` | 1/1 | Spooked maker |  | built (Spooked stacks, B7) |
| `cardboard_box` | Cardboard Box | C | S | `bars 4, draw 1` | `bars 6, draw 1` | q | bars and a card |  | new (d2 151; takes d1 Toolbelt 200) |
| `over_shoulder` | Over Your Shoulder | C | A | `scare 8, topdeck 1` | `scare 12, topdeck 1` | 1/1 | sets the next hand |  | new (d2 152) |
| `previously_on` | Previously On | U | S | `drawByDrawn 1` | `drawByDrawn 2` | q | draw reader | cards drawn this turn | built |
| `sneak_peek` | Sneak Peek | U | S | `scry 3, draw 1` | `scry 5, draw 1` | q | draw |  | new (d2 154; takes d1 Behind the Scenes 104) |
| `quiet_set` | Quiet on Set! | U | S | `calm, *hushNext` | `calm, *hushNext, block 4` | q | calm; the next card this turn is quiet |  | new (d1 99) |
| `double_take` | Double Take | U | A | `doubleFright` | `scare 3, doubleFright` | 1/0 | multiplier on one thing | its Fright | built, better face changed (d2 171) |
| `never_seen` | Never Seen This Before | U | A | `scare 3, scareByStatuses 6` | `scare 5, scareByStatuses 6` | 1/1 | variety reader (L28) | statuses on it | built, renamed (T7-name-five), changed (d1 102) |
| `instant_replay` | Instant Replay | R | S | `*replay` | `*replay, draw 1` | q | the next card this turn does its act twice |  | new (d1 107; waits on ask A3-replay) |
| `montage` | Training Montage | R | S X | `*tierUp` | `draw 1, *tierUp` | q | every card in hand at its better face for the fight |  | new (d1 108; waits on ask A3-tier-up) |
| `night_shift` | Night Shift | R | P | `*drawMore 1` | `*drawMore 1, draw 1` | q | one card more after each turn's deal |  | new (d1 109; takes Counting Gloves d1 443, Sixth Sense d2 545) |

### 5.2 The marks: Starstruck, Jittery, Cornered and the count, made, read and answered (8)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `peekaboo` | Peekaboo | U | A | `*jitter 3, scare 3` | `*jitter 5, scare 3` | q | Jittery maker, once |  | new (d1 98) |
| `musical_chairs` | Musical Chairs | U | S | `*jitterLoose 2` | `*jitterLoose 3` | 1/1 | Jittery maker, spread |  | new (this seat: Jittery's second maker, judge-buildable 5) |
| `short_circuit` | Short Circuit | U | A | `scare 5, *scareByStar 6, *unstar` | `scare 7, *scareByStar 8, *unstar` | 2/2 | Starstruck spender | Starstruck on it | new (cx U37; takes Fan Meet d1 106) |
| `free_samples` | Free Samples | C | S X | `*starLoose` | `*starLoose, block 4` | q | Starstruck spread; used up, so the Giveaway counts it |  | new (d1 158) |
| `got_you` | Got You Again | C | A | `scare 5, *scareByEscapes 5` | `scare 8, *scareByEscapes 5` | 1/1 | reads the times it got out | times it got out | new (d1 95; true-text: the escape count, not core's stacks) |
| `there_there` | There, There | C | A | `*uncorner, scare 3` | `*uncorner, scare 5` | q | answer to Cornered: its stacks and its escapes go |  | new (d2 175; true-text TT uncorner) |
| `lose_count` | Lose Count | C | A X | `*uncount 4, scare 4` | `*uncount 6, scare 4` | q | answer to a boss's count |  | new (d1 96) |
| `cut_to_black` | Cut to Black | R | A X | `scare 8, *unbonus, star` | `scare 11, *unbonus, star` | 1/0 | answer to a ramped hit: its next move takes no hit bonus |  | new (cx R19) |

### 5.3 The cage's own: doors, holds, prizes and the days (7)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `slam` | Slam the Door | U | S | `shutNow` | `shutNow` | 3/2 | cash-in, big |  | built |
| `last_one` | Last One In | U | S | `runNow` | `runNow` | 1/0 | removal of one |  | built |
| `hundred_days` | A Hundred Days | R | S X | `lockOne` | `lockOne, draw 1` | q | the owner's example (LN7, kept as built) |  | built |
| `tally_marks` | Tally Marks | U | S | `bars 4, *barsByHundreds 5` | `bars 6, *barsByHundreds 5` | q | the days' job: bars for each cell A Hundred Days shut | cells A Hundred Days shut | new (d1 228, worded per judge-bold 7) |
| `prize` | Prize Nobody Asked For | C | A X | `prize` | `prize` | 1/0 | one move |  | built, renamed (T7-name-five) |
| `house` | You Won a House! | R | S X | `prizeAll` | `prizeAll` | 4/3 | sweeper of moves |  | built |
| `final_round` | Final Round | R | S | `*holdNow` | `*holdNow, block 5` | 1/0 | a held door in the middle of a turn |  | new (d2 392; refused when its price would end the run) |

### 5.4 The Show: Hype, cashed by one aimed scare (19)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `turn_it_up` | Turn It Up | C | S | `hype 3, drawByHype 4` | `hype 5, drawByHype 4` | 1/1 | maker that draws | your Hype | built |
| `hype_man` | Hype Man | C | S | `hype 5` | `hype 8` | 3/3 | maker, big |  | built |
| `wait_for_it` | Wait For It | C | S | `hype 3, block 5` | `hype 5, block 5` | q | maker that guards |  | built, changed (d1 117) |
| `shout_out` | Shout-Out | C | A | `scare 5, hype 2` | `scare 8, hype 2` | 1/1 | maker that pays now |  | new (d1 118, d2 190) |
| `thumbnail` | Thumbnail Face | C | A | `scare 6, *onCamera` | `scare 9, *onCamera` | 1/1 | On Camera maker, aimed |  | new (d1 119) |
| `unboxing` | The Unboxing | U | A | `scare 6, scareByHype 3` | `scare 9, scareByHype 3` | 1/1 | reader, aimed | your Hype | built |
| `crowd_barrier` | Crowd Barrier | U | S | `bars 6, barsByHype 2` | `bars 9, barsByHype 2` | 1/1 | reader, bars | your Hype | built |
| `cool_down` | Cool Down | U | S | `block 5, cooldown 3` | `block 8, cooldown 3` | q | spender into Block | your Hype | built, floor (d2 193) |
| `reaction_shot` | Reaction Shot | U | S | `hype 2, hypeByPanic` | `hype 4, hypeByPanic` | q | maker from panic; it calms | panic in the cage | built, floor (d1 121) |
| `like_sub` | Like and Subscribe | U | S | `*onCameraLoose` | `*onCameraLoose, hype 2` | 2/1 | On Camera maker, spread |  | new (this seat: the name of d1 120 and d2 195, re-made per judge-bold 5) |
| `going_live` | Going Live | U | S | `hype 1, *hypeByNoise 50` | `hype 2, *hypeByNoise 50` | q | bridge: the big noise into Hype | the big noise this turn | new (d2 197) |
| `live_stream` | Live Stream | U | P | `*stream 1` | `*stream 1, hype 3` | 1/0 | maker every turn: Hype for each On Camera thing | On Camera things | new (d1 122, re-made per judge-bold 5) |
| `go_viral` | Go Viral | R | S | `doubleHype` | `hype 2, doubleHype` | 4/3 | multiplier, every time it comes round (B1) | your Hype | built, changed (B1) |
| `crowd_wild` | The Crowd Goes Wild | R | P | `hype 2, wild 2` | `hype 3, wild 2` | 1/0 | maker on every door |  | built, changed (d2 200; wild 2) |
| `big_reveal` | The Big Reveal | R | S | `scareLoose 4, reveal 3` | `scareLoose 6, reveal 3` | q | spender, spread | your Hype | built, floor (d2 201) |
| `megaphone` | Megaphone | R | S | `megaphone, draw 1` | `megaphone, draw 1, hype 3` | 1/0 | multiplier on every aimed card this turn; copies stack (B4) | your Hype | built, changed (B4, d2 202) |
| `front_row` | The Front Row | R | P | `*hypeBlock` | `hype 2, *hypeBlock` | 2/1 | spender every turn: Block of all the Hype, which is spent (B10) | your Hype | new (d2 203 with B10) |
| `superfan` | Superfan | R | P | `*hypeLoud 1` | `hype 2, *hypeLoud 1` | 2/1 | converter: each Hype card is louder by the Hype it gives | Hype a card gives | new (d2 204; true-text: it is noise) |
| `premiere` | Premiere Night | R | A X | `*premiere 6` | `*premiere 8` | 3/3 | spender, aimed: all the Hype, 6 Fright on it for each | your Hype | new (d1 131; Loud 3 in place of its Cornered price) |

### 5.5 The Volume: the big noise, spread on the room (11)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `encore` | Encore | C | S | `draw 1` | `draw 1` | 3/5 | big maker that draws |  | built |
| `air_horn` | Air Horn | U | S K | `scareLoose 3, scareByNoise 4` | `scareLoose 5, scareByNoise 4` | q | reader, spread; stays in hand | the big noise this turn | built, changed (d1 142) |
| `wall_of_sound` | Wall of Sound | U | S K | `bars 6, barsByNoise 3` | `bars 9, barsByNoise 3` | q | reader, bars; stays in hand | the big noise this turn | built, changed (d1 143) |
| `louder` | Louder! | U | S | `louder` | `louder, draw 1` | 1/0 | multiplier for the rest of the turn; copies stack (B3) |  | built, changed (B3, TT-0.1) |
| `mosh_pit` | Mosh Pit | U | S | `scareLoose 2, *mosh 100` | `scareLoose 2, *mosh 150` | q | converter: the cage's panic onto what is loose, then calm | panic in the cage | new (d1 144; takes d2 Feedback 341, cx Two at a Time 161) |
| `stage_dive` | Stage Dive | U | A | `scare 4, *aimByNoise 3` | `scare 6, *aimByNoise 4` | q | reader, aimed | the big noise this turn | new (d2 340) |
| `ringing_ears` | Ringing Ears | U | S | `*creepLooseByNoise 33` | `*creepLooseByNoise 50` | q | bridge: the big noise into Creeped Out | the big noise this turn | new (d2 342; a third, per TT) |
| `make_noise` | Make Some Noise! | R | P | `amp, draw 1` | `amp, draw 1` | 3/4 | multiplier for the fight; copies stack (B2) | loud cards of 3 or more | built, changed (B2; d2 343 Loud 3; d1 146 draw) |
| `speaker_stack` | Speaker Stack | R | P | `*stack 100` | `*stack 150` | 2/1 | converter: each card of Loud 3 or more puts up bars of its Loud | loud cards of 3 or more | new (d1 147; takes d2 Speaker Tower 345) |
| `eleven` | Up to Eleven | R | S | `*loudUp 3` | `*loudUp 4` | 3/3 | every card after it this turn is Loud 3 more |  | new (d1 148) |
| `mic_drop` | Mic Drop | R | S | `*calmAfter` | `*calmAfter` | 6/8 | big maker; the cage is calmed once its noise lands |  | new (d2 344, re-made: promise 2 stands) |

### 5.6 The Dread: Creeped Out, Fright that lands again every turn (L122) (14)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `under_bed` | Under the Bed | C | A | `*creep 4, scare 2` | `*creep 6, scare 2` | q | maker, once |  | new (d2 241; takes cx Mark the Floor C21) |
| `cold_spot` | Cold Spot | C | S | `*creepLoose 2` | `*creepLoose 3` | q | maker, spread |  | new (d2 242; takes d2 Tap on the Glass 243) |
| `look_behind` | Look Behind You | C | A | `scare 7, *creepOthers 2` | `scare 10, *creepOthers 3` | 1/1 | scares one in, creeps the rest |  | new (cx C35) |
| `overnight` | Overnight Challenge | U | P | `*haunt 1` | `*haunt 1, *creepLoose 2` | 2/1 | maker every turn: each tick first adds 1 |  | new (d2 244) |
| `night_terrors` | Night Terrors | U | A | `*creep 2, *doubleCreep` | `*creep 4, *doubleCreep` | q | multiplier on one thing | its Creeped Out | new (d2 246; floor added) |
| `flicker` | Lights Flicker | U | S | `*creepLoose 1, *tickNow 300` | `*creepLoose 2, *tickNow 400` | 1/1 | cash-in: three times the stack now, then it is gone (B9) | Creeped Out on what is loose | new (d2 247 with B9) |
| `boo` | Boo! | U | A | `scare 4, *scareByCreep 200` | `scare 6, *scareByCreep 200` | 2/2 | cash-in, aimed; the stack stays | its Creeped Out | new (d2 248) |
| `ghost_story` | Ghost Story | U | S | `*creepByFright 50` | `*creepByFright 75` | q | converter: Fright now into Fright every turn | Fright on what is loose | new (d2 249) |
| `monster_vents` | Monster in the Vents | U | A | `*creep 3, spook` | `*creep 5, spook` | 1/1 | bridge to the Volume |  | new (d2 250) |
| `under_covers` | Under the Covers | U | S | `block 4, *blockByCreep 50` | `block 6, *blockByCreep 75` | q | Block from the room's stacks, which stay (LN141: read first) | Creeped Out on what is loose | new (d2 251; floor added) |
| `across_hall` | Across the Hall | U | A | `*creep 2, *copyCreep 50` | `*creep 3, *copyCreep 75` | 1/1 | copies half its stack to every other loose thing | its Creeped Out | new (cx U26; true-text: copy) |
| `contagious` | Contagious | R | P | `*contagion 100` | `*contagion 100, *creepLoose 2` | 1/0 | spike: a stacked thing that runs in gives the room its stack | its Creeped Out | new (d2 252) |
| `nightmare_fuel` | Nightmare Fuel | R | P | `*creepOnDoor 2` | `*creepOnDoor 3` | 2/1 | maker on every door |  | new (d2 253, re-made: promises 3 and 9 stand; takes Haunted Camera d2 548) |
| `double_feature` | Double Feature | R | P | `*doubleTick` | `*doubleTick, *creepLoose 2` | 1/0 | multiplier: each tick lands once more for each copy (B13) | Creeped Out on what is loose | new (cx R11 with B13; takes Broadcast Delay cx 310) |

### 5.7 The Crowd: the whole room in one door, Special Guest counting twice (LN256) (14)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `bump` | Bump in the Night | C | S | `scareLoose 4, calm` | `scareLoose 6, calm` | q | spread maker that leaves the cage calm |  | built, changed (d1 177) |
| `plus_one` | Plus One | C | A | `scare 5, *guest` | `scare 8, *guest` | 1/1 | Special Guest maker |  | new (d2 289) |
| `lean_in_hard` | Lean In Hard | C | S | `bars 6, *blockByHeads 2` | `bars 9, *blockByHeads 2` | q | reader, Block (LN141: read first) | heads in the cage | built, changed (d2 290) |
| `head_count` | Head Count | U | S | `draw 1, drawByHeads 1` | `draw 1, drawByHeads 2` | q | reader, draw | heads in the cage | built, floor (d1 183) |
| `squeeze_in` | Squeeze In | U | S X | `barsByPush 100` | `barsByPush 150` | q | pays the crowd's bill | the push in the cage | built |
| `mixed_company` | Mixed Company | U | S | `barsByClasses 6` | `barsByClasses 9` | q | variety (L28) | classes in the cage | built, changed (d1 185) |
| `peer_pressure` | Peer Pressure | U | S | `scareLoose 2, *scareLooseByPush 50` | `scareLoose 2, *scareLooseByPush 75` | q | converter: the push in the cage onto what is loose | the push in the cage | built, changed (d2 294; takes d1 Room for One More 178) |
| `group_photo` | Group Photo | U | S | `hype 1, *hypeByHeads 2` | `hype 2, *hypeByHeads 3` | 1/1 | bridge: heads into Hype | heads in the cage | new (d2 295, d1 180) |
| `bring_friend` | Bring a Friend | U | A | `scare 5, *scareClass 5` | `scare 8, *scareClass 8` | 1/1 | maker by class |  | new (d2 296) |
| `domino` | Domino Effect | U | A | `scare 5, *passOn` | `scare 8, *passOn` | 1/1 | chain: the loose thing to its right takes the Fright it holds | its Fright | new (d1 187; true-text words) |
| `pile_in` | Everybody Back In | R | P | `echo 33` | `echo 50` | 1/0 | the chain: each runner frightens the rest a third of its nerve (B12) |  | built, changed (B12; takes cx No Off Switch 316) |
| `conga_line` | Conga Line | R | S X | `*runAll` | `*runAll` | 4/3 | sweeper: everything at half its nerve or more runs in now |  | new (d1 189's form, d2 298's name) |
| `packed_house` | Packed House | R | S | `*barsByHeads 4, shutNow` | `*barsByHeads 6, shutNow` | 3/3 | the crowd's door | heads in the cage | new (d2 299) |
| `help_me_out` | Help Me Out | R | P | `*barsOnRun 50` | `*barsOnRun 75` | 2/1 | each runner puts up bars of half its push | the push of each runner | new (d2 300; takes d1 Group Hug 179) |

### 5.8 The Build: bars kept past a door, then spent (12)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `measure` | Measure Twice | C | S | `bars 5, *spareTurn` | `bars 8, *spareTurn` | q | keeper for a turn |  | new (d2 379; takes d1 Spare Parts 205) |
| `double_up` | Double Up | U | S | `bars 3, double` | `bars 6, double` | q | multiplier | your bars | built, floor (d1 201) |
| `rattle` | Rattle the Bars | U | S | `rattle 50` | `rattle 75` | q | converter, spread | your bars | built |
| `behind` | Behind the Bars | U | S | `behind 50` | `behind 75` | q | converter into Block | your bars | built |
| `check_locks` | Check the Locks | U | S | `drawByBars 8` | `drawByBars 6` | q | reader, draw | your bars | built |
| `scaffolding` | Scaffolding | U | P | `scaffold, bars 4` | `scaffold, bars 6` | q | keeper for the fight; copies stack (B5) |  | built, changed (B5; rare to uncommon, d2 384) |
| `brace` | Brace Yourself | U | S | `block 6, *cheapHold 1` | `block 9, *cheapHold 1` | q | a held door this turn costs 1 a bar |  | new (d2 387; takes d1 Lean on It re-face 197) |
| `not_you` | Not You | U | S | `*releaseOne, bars 4` | `*releaseOne, bars 6` | q | the least pusher goes back out, not Cornered |  | new (d2 388) |
| `carry_set` | Carry the Set | U | S | `bars 7, *blockToBars 50` | `bars 10, *blockToBars 50` | 1/1 | converter: half your Block into bars | your Block | new (cx U38) |
| `cage_match` | Cage Match | R | A | `*aimRattle 100` | `*aimRattle 150` | q | converter, aimed: every bar down as Fright on it | your bars | new (d2 390; takes Look, Don't Touch d2 385, Show Them the Cage d1 206) |
| `deluxe_cage` | Deluxe Cage | R | P | `*barsUp 50` | `*barsUp 50, bars 6` | q | every card that puts up bars puts up half again | cards that put up bars | new (d1 208; takes Rebar d1 426, Paper Walls cx 309) |
| `gold_bars` | Solid Gold Bars | R | S X | `*goldBars` | `*goldBars, block 10` | q | the run's prize money into bars, a bar for each | your prize money | new (d1 209; waits on ask A3-spend-money) |

### 5.9 The Giveaway: cards used up this fight (8)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `give_away` | Give It Away | C | S | `giveAway 1, draw 2, topdeck 1` | `giveAway 1, draw 3, topdeck 1` | q | maker: use up a card of the hand |  | new (d1 159) |
| `bargain_bin` | Bargain Bin | C | A | `giveAway 1, scare 4, *scareByUsed 4` | `giveAway 1, scare 6, *scareByUsed 4` | 1/1 | reader, aimed, that feeds itself | cards used up this fight | new (d1 160) |
| `gift_card` | Gift Card | C | S X | `draw 1, block 6` | `draw 1, block 9` | q | maker, used up |  | new (d1 157; true-text: leads with its draw) |
| `clear_shelves` | Clear the Shelves | U | S | `giveAway 2, block 8` | `giveAway 2, block 12` | q | maker: use up two of the hand |  | new (d1 161) |
| `bars_house` | Bars on the House | U | S | `bars 6, *barsByUsed 3` | `bars 9, *barsByUsed 3` | q | reader, bars | cards used up this fight | new (d1 163) |
| `warehouse` | Empty the Warehouse | R | S X | `*giveAll, *scareLooseByUsed 5` | `*giveAll, *scareLooseByUsed 6` | 3/3 | spike: use up the hand, every loose thing 5 a card used up | cards used up this fight | new (d1 166; takes Grand Prize d1 162) |
| `giveaway` | Biggest Giveaway Ever | R | P | `*giveaway 3` | `*giveaway 4` | q | each card used up frightens every loose thing 3 | cards used up this fight | new (d1 167; takes Ribbon Cutting d1 419) |
| `bury_tape` | Bury the Tape | R | S X | `giveAway 1, draw 3, topdeck 1, *hypeByUsed 2` | `giveAway 1, draw 4, topdeck 1, *hypeByUsed 2` | q | bridge: cards used up into Hype | cards used up this fight | new (cx R21, read on the fight's count) |

### 5.10 Dares: the risk module's cards (B1.4), each used up, each opening with its bet (7)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `last_to_leave` | Last to Leave | C | S X | `dared, bet 2, bars 14` | `dared, bet 2, bars 21` | q | bars, risk |  | built, changed (d2 420 order, d1 215 numbers) |
| `dont_flinch` | Don't Flinch | C | S X | `dared, bet 2, block 12` | `dared, bet 2, block 18` | q | Block, risk |  | new (d1 216; takes d2 Don't Let Go 421) |
| `bet_i_can` | I Bet I Can | U | S X | `dared, bet 3, scareLoose 5` | `dared, bet 3, scareLoose 8` | 4/4 | spread, big, risk |  | built, changed (d1 218) |
| `double_dare` | Double Dare | U | S X | `dared, bet 2, hype 6` | `dared, bet 2, hype 9` | 2/2 | Hype, risk |  | built, changed (d1 217) |
| `bet_cant` | Bet You Can't | U | A X | `dared, bet 2, scare 14` | `dared, bet 2, scare 21` | 2/2 | aimed, risk |  | new (d1 219) |
| `winner_takes` | Winner Takes All | U | S X | `dared, bet 3, *creepLoose 3` | `dared, bet 3, *creepLoose 5` | 1/1 | Creeped Out, risk |  | new (d2 424) |
| `triple_dog` | Triple Dog Dare | R | S X | `dared, bet 4, draw 3, topdeck 1` | `dared, bet 4, draw 4, topdeck 1` | 2/2 | cards, a big risk |  | new (d2 425; d1 Triple Dare 221 as one bet) |

### 5.11 Variety: pays for mixing (L28) (1)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Reads | From |
|---|---|---|---|---|---|---|---|---|---|
| `trick_or_treat` | Trick or Treat | R | S | `*spookLoose, *creepLoose 2` | `*spookLoose, *creepLoose 3` | 2/1 | two marks on the room, for the variety readers |  | new (d2 438, two marks per TT) |

### 5.12 The pool by rarity and group

| Group | Common | Uncommon | Rare | All |
|---|---|---|---|---|
| plain | 12 | 5 | 3 | 20 |
| marks | 4 | 3 | 1 | 8 |
| cage | 1 | 3 | 3 | 7 |
| show | 5 | 7 | 7 | 19 |
| volume | 1 | 6 | 4 | 11 |
| dread | 3 | 8 | 3 | 14 |
| crowd | 3 | 7 | 4 | 14 |
| build | 1 | 8 | 3 | 12 |
| giveaway | 3 | 2 | 3 | 8 |
| dares | 2 | 4 | 1 | 7 |
| variety | 0 | 0 | 1 | 1 |
| **all** | **35** | **53** | **33** | **121** |

That is 29%, 44% and 27% (the reference's first character: 28%, 50% and 22% of its reward cards). More rares than
the reference is the pool's own: many rares here are simply always welcome (B5.14-rarity-guidelines). The pool census
(`pnpm discover:pool-seen`, `balance.pool-seen`) reads what a run shows of each rarity; a pool wider than the
`pool.count-on` line is no fault, and LN364's one-act reading (61, 36 and 16 percent) is the starting point.

## 6. Trophies: 60

A trophy is read by the cage or the dare by its id at the point its row names, as the fifteen are now, unless "core"
names a core passive that does it. Every trophy's words come from its data (TT-0.3, section 10): `relics.ts` keeps no
hand-written `says`. A price is part of the trophy's effect and is said on it.

**Nan's opening** (LN125, LN364). The run's first choice offers three of the ten marked "(opening)", drawn by the run's
key, once ask `A3-nan-draw` lands; until then it offers The Biscuit Tin, Old Boombox and Toolbox, one each of the Show,
the Volume and the Build. No two of the ten have one effect (judge-sameness): each starts a fight with a different coin
or answers a different trick. Each is mostly upside, so it is one of three (LN325).

**Boss trophies** (ask `G2-boss-trophies`, LN325). After the bosses of Acts 1 and 2, three of the eleven are offered and
he may take one or none (`leaveRelics: "any"`). Each does a thing no common does and carries its own steep price (P1).
A hard fight stands in front of each. The pack has one act until A4, so none is offered yet: each goes in the plan's
`unfired` with that reason until A4's acts land, and each has its own played test (judge-buildable 5).

**Nan's shelf**: sold at the hatch, never dropped.

### 6.1 Common (17)

| Key | Name | Lean | Does | Read at | From |
|---|---|---|---|---|---|
| `chalk` | The Stick of Chalk | Crowd | A door on two or more: his next card also frightens every loose thing 3. | cage door | built |
| `biscuit` | The Biscuit Tin (opening) | Show | Start each fight with 3 Hype. | cage init | built; opening |
| `ring_light` | Ring Light | Show | Each time a door shuts, Hype +2. | cage door | built, 1 to 2 (d1 404) |
| `stunt_mat` | Stunt Mat | risk | Every forfeit is halved. | dare | built, changed: no first (takes Lucky Coin d1 431, d2 522) |
| `boombox` | Old Boombox (opening) | Volume | Each fight starts with the big noise at 4. | cage init | new (d2 487); opening |
| `creepy_doll` | Creepy Doll (opening) | Dread | Each fight starts with every thing Creeped Out 2. | cage init | new (d2 488); opening |
| `bedtime` | Bedtime Story | Dread | Each time you give Creeped Out, give 1 more. | cage creep words | new (d2 502) |
| `glow_stick` | Glow Stick | Dread | Each thing a burst lets out is Creeped Out 3. | cage burst | new (d2 503) |
| `clicker` | Clicker (opening) | Crowd | Block 2 each time a thing runs in. | cage runIn | new (d1 422); opening |
| `toolbox` | Toolbox (opening) | Build | Each fight starts with 8 bars up. | cage init | new (d1 427, d2 493; takes Shelter Door Wedge d1 449); opening |
| `hard_hat` | Hard Hat | Build | Block 4 each time a door shuts. | cage door | new (d1 428) |
| `poker_chip` | Poker Chip (opening) | risk | 5 bars for each dare you take. | cage dared | new (d1 434); opening |
| `gift_bag` | Gift Bag (opening) | Giveaway | Block 3 each time a card is used up. | cage used-up (ask A3-give-choice for give-aways) | new (d1 418); opening |
| `donation_box` | Donation Box | Giveaway | As a fight closes, 2 prize money for each card used up in it. | cage close | new (d1 421) |
| `snack_bag` | Snack Bag (opening) | any | Heal 4 after each fight. | core caseClosed | new (d2 506; takes First Aid Kit d1 436); opening |
| `clipboard` | Clipboard (opening) | any | Draw 2 more at the start of each fight. | core encounterStart | new (d2 505; takes Tripod d1 439, Staff Rota d1 450); opening |
| `night_vision` | Night-Vision Camera (opening) | answer | Hiders show their intent from the fight's start. | cage init | new (d1 435); opening |

### 6.2 Uncommon (19)

| Key | Name | Lean | Does | Read at | From |
|---|---|---|---|---|---|
| `indoor` | Indoor Voice | aimed | Cards of Loud 1 make no noise. | cage noise | built |
| `popper` | Party Popper | Volume | Every card of Loud 3 or more draws a card as it lands. | cage noise | built, changed (B8; common to uncommon) |
| `padlock` | The Old Padlock | Build | Each door leaves standing half the bars it did not need. | cage door | built, changed: no first (takes Wheelbarrow d1 429) |
| `spare_key` | Spare Key | Build | Holding the door costs 1 health for each bar short. | cage hold | built |
| `padded` | The Padded Cage | burst | A burst lets things out at three quarters of their nerve, not half. | cage burst | built, changed: no first |
| `confetti` | Confetti Cannon | Show | A card that spends all your Hype spends half. | cage spend | built, words per TT-0.4 |
| `pleaser` | Crowd Pleaser | risk | Each dare you take gives Hype +2. | cage dared | built |
| `double` | Double or Nothing | risk | A dare you win pays twice. | dare | built (takes The Go Button d2 551, High Roller d1 432) |
| `whistle` | Whistle | Volume | Every card of Loud 3 or more also puts up 3 bars. | cage noise | new (d2 516, no first; takes Feedback Pedal d1 415) |
| `laugh_track` | Laugh Track | Show | Each time the cage is calmed, Hype +1 for every 2 panic it took off. | cage calm | new (d2 517) |
| `catch_release` | Catch and Release | Show | Hype +3 for each thing a burst lets out. | cage burst | new (d1 442; takes Applause Sign d2 485) |
| `foam_finger` | Foam Finger | Crowd | Hype +1 each time a thing runs in. | cage runIn | new (d2 508; takes Scare Cam d2 521, Fan Mail d1 411) |
| `velvet_rope` | Velvet Rope | Crowd | A Special Guest pushes half. | cage push | new (d2 518) |
| `name_tags` | Name Tags | Crowd | A thing that runs in on another's echo is a Special Guest. | cage runIn | new (d2 490, re-made: no first) |
| `folding_chairs` | Folding Chairs | Build | A door that shuts on two heads or more leaves 4 bars standing. | cage door | new (d2 491) |
| `gaffer` | Gaffer Tape | Build | A cut takes half the bars it would. | cage cut | new (d2 504 in cx Leftover Lumber 295's shape, no first) |
| `tally_wall` | The Tally Wall | days | Each fight starts with 3 bars for each cell A Hundred Days shut. | cage init, reads the block | new (d1 430, worded per judge-bold 7) |
| `prop_box` | Prop Box | variety | Each card you aim frightens its target 2 more for each status and mark on it. | cage aimed | new (d2 519) |
| `sticky_note` | Sticky Note | any | The leftmost card of your hand stays as the turn ends. | core endOfTurnKeep | new (d1 438) |

### 6.3 Rare (11)

| Key | Name | Lean | Does | Read at | From |
|---|---|---|---|---|---|
| `earplugs` | Earplugs | Volume | Your noise never reaches what is in the cage. | cage noise | built |
| `mixed_bag` | Mixed Bag | variety | A cell of two classes or more pays double. | cage close | built (takes Streamers d2 507, Group Rate d1 424, The Director's Ledger d1 448) |
| `teleprompter` | Teleprompter | Show | At each turn's start, after the deal, draw a card for every 10 Hype. | cage turnStart | new (d1 412) |
| `studio_audience` | Studio Audience | block | Each fight starts with Hype +2 for each cell of three heads or more on your block. | cage init, reads the block | new (d1 413; takes Trophy Case d2 529) |
| `echo_chamber` | Echo Chamber | Volume | Half the big noise of a turn carries into the next. | cage turnStart | new (d1 417; takes Subwoofer d2 531) |
| `night_light` | Night Light | Dread | Creeped Out that lands past a thing's nerve makes no panic. | cage tick | new (d2 528) |
| `blackout` | Blackout Curtains | Dread | Creeped Out lands once more on a Spooked thing for each Spooked. | cage tick | new (d2 533) |
| `collector_shelf` | Collector's Shelf | Crowd | A Special Guest counts as three heads. | cage heads | new (d2 532) |
| `prize_wheel` | The Prize Wheel | Giveaway | Each card used up draws a card. | cage used-up | new (d1 420) |
| `turnstile` | Turnstile | cage | Each door shut in the middle of a turn draws 2 cards. | cage door | new (d1 425) |
| `reading_glasses` | Reading Glasses | any | Ruth reads four cards their pages at a Rest room, not three. | core economy studyUpgrades | new (d2 536) |

### 6.4 Boss (11)

| Key | Name | Lean | Does | Read at | From |
|---|---|---|---|---|---|
| `bullhorn` | The Bullhorn | Volume | Every card of Loud 3 or more as printed is Loud 2 more. Every aimed card played after a big card this turn is Loud 1 more. | cage noise | built, changed: B14's words, no first; uncommon to boss (takes Hot Microphone cx 311, The Tannoy d1 447) |
| `second_camera` | Second Camera | Show | Every card that reads Hype reads twice your Hype. Price: every card you aim is Loud 1 more. | cage Hype readers | new (d2 530 with B11; its price changed, see 3) |
| `seekers_lamp` | The Seeker's Lamp | aimed | Each card you aim frightens its target 4 more. Price: a thing you have aimed at this fight pushes 2 more in the cage. | cage aimed | new (d1 446; its price changed, see 3) |
| `bookmark` | Ruth's Bookmark | any | Every card offered to you is at its better face. Price: each offer holds one card fewer. | core economy offerSize; ask A3-run-trophies | new (d2 550) |
| `clown_car` | Clown Car | Crowd | Things push a quarter less in the cage. Price: a held door costs twice its price. | cage push, hold | new (d2 549; its price per judge-bold 7) |
| `commentary` | Running Commentary | Show | Each time a card that gave Hype frightens a thing, draw a card after it. Price: your Hype cards are Loud 2 more. | cage hype, draw | new (cx 308; its price in the cage's coin) |
| `late_checkout` | Late Checkout | Build | A held door gives Block equal to the health it cost. Price: a held door costs 2 health more. | cage hold | new (cx 318) |
| `prize_budget` | Prize Budget | risk | Each prize that takes a move draws you a card. Price: every forfeit is 2 more. | cage prize, dare | new (cx 317, no first) |
| `house_account` | House Account | any | Nan's hatch shows two more cards. Price: each costs 3 more. | core shop; ask A3-run-trophies | new (cx 315) |
| `found_footage` | Found Footage | Dread | Fright a tick lands past a thing's nerve goes on to the loose thing with the least nerve left. Price: a Creeped Out thing pushes 2 more in the cage. | cage tick | new (this seat: the Dread's boss trophy) |
| `clearance` | Clearance Sale | Giveaway | A card that counts cards used up counts each twice. Price: lose 2 health each time you use up a card from your hand. | cage used-up | new (this seat: the Giveaway's boss trophy) |

### 6.5 Nan's shelf only (2)

| Key | Name | Lean | Does | Read at | From |
|---|---|---|---|---|---|
| `knitting` | Knitting Basket | any | Nan takes a card out for half her price. | core shop; ask A3-run-trophies | new (d2 557; takes Rush Order cx 313) |
| `tea_cosy` | Tea Cosy | any | Sleeping at a Rest room heals 15 more. | core rest; ask A3-run-trophies | new (d2 558) |

## 7. Statuses and marks

A status is core's (`content/statuses.ts`); a mark is the cage's own state, drawn as a chip from its `observe`, as
Spooked is now. None lasts a number of turns (promise 25): each ends when the thing is caged, at an event, or when the
fight ends. A starter fight shows the counts it shows now: no new mark appears until a card brings it. Each mark with
a number is a count the fight keeps on the screen, so it gets a `CountDef` with the sentence below (LN172), and each
asks a decision no other count asks (LN174).

| Name | Kind | What it does | Ends | Made by | Read by | The sentence a player would say | The decision only it asks |
|---|---|---|---|---|---|---|---|
| Cornered | status, as built | its hits land half again as hard for each time it got out | caged | a burst | Got You Again (its escapes), Never Seen This Before; answered by There, There, Cut to Black, The Padded Cage | as built | as built |
| Starstruck N | status, changed | while it has any, its hits are a quarter softer; the stacks add | caged | Selfie, Free Samples, Cut to Black | Short Circuit (spends them), Never Seen This Before, Prop Box | "My Selfies put it on. Until it is caged its hits are a quarter softer, and Short Circuit cashes it in." | soften the hitter, or spend the stacks as Fright |
| Counted | status, as built | every hit after a move he makes or loses lands harder by the count | caged | the cage | the leaf; lowered by Lose Count; skipped for a move by Cut to Black | as built, "which never comes down" dropped | as built |
| Spooked N | mark, changed | each Loud lands on it once more for each Spooked | caged | Creepy Mask, Monster in the Vents, Trick or Treat | every Loud, Blackout Curtains, Never Seen This Before | "My masks put it on. Every Loud lands on it once more for each." | which thing the noise is aimed at, knowing it panics as hard in the cage |
| A prize | mark, as built | it loses its next move; a boss that counts still counts it | its next move | Prize Nobody Asked For, You Won a House! | Never Seen This Before, Prize Budget | as built | as built |
| Hiding | mark, as built | its intent shows a question mark | a card aimed at it, Found You! | the hiders | any aimed card, Night-Vision Camera | as built | as built |
| **Creeped Out N** | mark, new | with his first card each turn, before that card's noise and run-in, every loose thing takes its Creeped Out as Fright, each stack credited to the card that gave it; it stays; a burst halves it | caged | the Dread's makers (5.6), Ringing Ears, Winner Takes All, Trick or Treat, Creepy Doll, Glow Stick | Boo!, Lights Flicker (spends it), Under the Covers, Across the Hall, Night Terrors, Contagious, Double Feature, Night Light, Blackout Curtains, Found Footage, Never Seen This Before | "My creepy cards put it on. With my first card each turn it frightens the thing that much again." | whom to stack, whether to cash it now or let it land, and which card goes first |
| **Special Guest** | mark, new, no number | counts as two heads: in its cell's prize money, in a dare's heads, in every card that counts heads in the cage; it pushes as itself | caged (it goes into its cell as two) | Plus One, Name Tags | Head Count, Lean In Hard, Group Photo, Packed House, prize money, dares, Collector's Shelf, Velvet Rope | "My Plus One made it a guest. In the cage it counts as two heads." | which thing's cell is worth doubling |
| **Jittery N** | mark, new | each card you aim at it frightens it N more, once a card; the stacks add | caged | Peekaboo, Musical Chairs | every aimed card, Never Seen This Before, Prop Box | "Peekaboo made it jumpy. Each card I aim at it frightens it that much more." | many aimed cards at one thing, where Spooked asks for loud ones |
| **On Camera** | mark, new, no number | each card whose Fright or Loud reaches it gives him Hype +1 | caged | Thumbnail Face, Like and Subscribe | Live Stream (Hype for each On Camera thing each turn), Never Seen This Before | "Thumbnail Face put it on camera. Every card that reaches it gives me Hype." | keep it loose to make Hype, or shut it in |
| Hype | the show's count, as built | read by the Show | spent by a card | 5.4 | 5.4 | as built | as built |
| **Used up** | a count, new on the screen | the cards used up this fight, played or given | the fight's end | every used-up card, every give-away | the Giveaway (5.9), Clearance Sale, Gift Bag, The Prize Wheel, Donation Box | "Every card that leaves for the fight counts, and my Giveaway cards read it." | what to give away, and when to cash the count |

The `CountDef` of each names its core mechanic (`content.core-share`): Creeped Out, Jittery and Spooked's stacks "the
cage", On Camera's Hype "the show", the used-up count a mechanic of its own, "used up", which is a price ordinary cards
pay, the deepest kind (LN189, the share note's section 6).

## 8. Routes and the best decks

### 8.1 The six routes

Two routes that need the same partners, or where one feeds the other, are one (`routes.count`). These six do not share
their makers. Dares and powers feed the Giveaway's count incidentally; the routes measure reads whether that makes
the Giveaway one with another route.

| Route | Scaler (count) | Readers | Makers, by shape | Multiplier | Converter, cash-in | Trophies that change the best maker | Starter fills it? |
|---|---|---|---|---|---|---|---|
| The Show | Hype | The Unboxing (aimed), Crowd Barrier (bars), Megaphone (every aimed card), Turn It Up (draw) | once: Turn It Up, Hype Man, Wait For It, Shout-Out; from a count: Reaction Shot (panic), Going Live (noise), Group Photo (heads), Bury the Tape (used up); from cards that reach a marked thing: On Camera (Thumbnail Face, Like and Subscribe); every turn: Live Stream; on a door: The Crowd Goes Wild | Go Viral | The Big Reveal, Cool Down, Premiere Night, The Front Row spend it; Superfan turns it into noise | The Biscuit Tin, Ring Light, Laugh Track, Catch and Release, Foam Finger, Teleprompter, Studio Audience, Confetti Cannon, Second Camera, Running Commentary | no: it makes no Hype |
| The Volume | the big noise this turn | Air Horn (spread), Wall of Sound (bars), Stage Dive (aimed), both kept in hand | big cards: Encore, Lights Out, Jump Scare, Hype Man, Mic Drop, Go Viral, Slam the Door, Packed House, Conga Line, You Won a House!, I Bet I Can, Make Some Noise!; every card: Up to Eleven | Louder! (the turn), Make Some Noise! (the fight) | Mosh Pit (the cage's panic onto what is loose), Speaker Stack (noise into bars), Going Live, Ringing Ears | Party Popper, Whistle, Old Boombox, Echo Chamber, Earplugs, The Bullhorn | no: its loudest is Loud 2 |
| The Dread | Creeped Out | the tick, Boo! (aimed), Under the Covers (Block) | once: Under the Bed, Monster in the Vents; spread: Cold Spot, Look Behind You; every turn: Overnight Challenge; on a door: Nightmare Fuel; from Fright: Ghost Story; from noise: Ringing Ears; on a run-in: Contagious | Night Terrors (one thing), Double Feature (every tick) | Lights Flicker spends it; Across the Hall spreads it | Creepy Doll, Bedtime Story, Glow Stick, Night Light, Blackout Curtains, Found Footage | no: it makes none |
| The Crowd | heads in the cage, and the run-in chain | Head Count (draw), Lean In Hard (Block), Group Photo (Hype), Packed House (bars, then the door), prize money, the dares | spread to half the nerve: Bump in the Night, Hello's better face, Cold Spot; by class: Bring a Friend; the chain: Everybody Back In, Domino Effect, Last One In | Special Guest: Plus One, Name Tags, Collector's Shelf | Conga Line (the room in at once); the crowd pays its own bill: Help Me Out, Squeeze In, Packed House, Peer Pressure (push onto what is loose) | The Stick of Chalk, Clicker, Foam Finger, Folding Chairs, Velvet Rope, Mixed Bag, Clown Car | no: it needs the chain and the spread |
| The Build | bars kept past a door | Check the Locks (draw), Crowd Barrier (bridge), Tally Marks | Steel Bars, Cardboard Box, Lean on It, Carry the Set (Block into bars), Solid Gold Bars (money into bars); keepers: Scaffolding (the fight), Measure Twice (the turn) | Double Up, Deluxe Cage | Rattle the Bars (spread), Cage Match (aimed), Behind the Bars (Block) | Toolbox, The Old Padlock, Folding Chairs, Whistle, Gaffer Tape, Spare Key, The Tally Wall, Late Checkout | no: 18 bars a cycle, read in twos and eights |
| The Giveaway | cards used up this fight | Bargain Bin (aimed), Bars on the House (bars), Bury the Tape (Hype) | give-aways: Give It Away, Clear the Shelves, Bargain Bin's own; used-up cards: Gift Card, Free Samples, the prizes, every dare, every power, Squeeze In, A Hundred Days, Conga Line, Premiere Night, Training Montage, Lose Count, Cut to Black, Solid Gold Bars | Clearance Sale (boss) | Empty the Warehouse (the hand, then Fright by the count); Biggest Giveaway Ever (each card used up frightens the room) | Gift Bag, Donation Box, The Prize Wheel, Clearance Sale | no: the starter uses nothing up |

**Bridges** join routes without making them one: Going Live and Ringing Ears (noise into Hype and Creeped Out), Ghost
Story (Fright into Creeped Out), Group Photo (heads into Hype), Monster in the Vents (Creeped Out with Spooked, for the
Volume), Superfan (Hype into noise), Crowd Barrier (Hype into bars), Bury the Tape (used up into Hype), Contagious (a
run-in into the Dread), Winner Takes All (a dare into the Dread). A run that found half of two routes still finishes
one (LN256).

**Multipliers that name no stat** (LN238: most synergies are named on no card): Spooked multiplies every Loud on one
thing; Jittery every aimed card; Up to Eleven turns quiet cards big; Special Guest every heads reader, the prize money
and the dares; Everybody Back In, Domino Effect and Contagious turn one run-in into more; Instant Replay any act;
Training Montage every card's better face; Night Shift and Teleprompter the hand; Deluxe Cage every bar card. Unstated
pairs the measure should find: Quiet on Set! before Mic Drop or a Go Viral late in a turn; Mosh Pit after Conga Line;
Lose Count after a prize (the count counts the lost move); give-aways on Hard's Buffering; Got You Again after Catch
and Release's burst; Squeeze In after Up to Eleven; Ghost Story after a Volume hand; Free Samples into Short Circuit;
Monster in the Vents into Blackout Curtains; Bargain Bin on a turn of dares.

### 8.2 Two winning builds on different routes

The Show's deck (8.3), whose largest channel is one aimed scare (The Unboxing under Megaphone), and the Dread's deck,
whose largest channel is the tick with his first card each turn. The Volume's deck is a third: spread noise. Each is
a hypothesis for the routes measure and the census, not a reading.

### 8.3 Each archetype at its strongest

Decks are the starter less a Surprise! Nan took, as a strong player builds them: 17 cards at Act 2, 21 at Act 3.
Spikes are worked at Act 2's gate in draft numbers.

**The Show.** Act 2: Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Turn It Up ×2, Hype Man, Thumbnail Face, The
Unboxing ×2, Crowd Barrier, Megaphone. Act 3: + Go Viral, Live Stream, Shout-Out, Take Cover. Trophies: The Biscuit
Tin, Ring Light, Laugh Track; boss Second Camera. **Spike**: Tin 3, Turn It Up 3, Hype Man 5: Hype 11 on turn 1. Go
Viral on turn 2: 22, and its Loud 4 panics what is in. Megaphone, then The Unboxing: 6 + 66 + 22 = 94 on one thing;
Crowd Barrier puts up 50. Two Megaphones make it 116. **Price**: every big aimed scare overshoots into panic, Go
Viral's Loud 4 lands on the cage, and the spenders empty the count. **Late decisions** (LN137): when to stop making
and spend; The Front Row's Block or the boss's scare; whom the one big scare sends in and whether the bars are there.

**The Volume.** Act 2: the nine, Encore ×2, Lights Out, Jump Scare, Air Horn, Wall of Sound, Mosh Pit, Make Some
Noise!. Act 3: + Up to Eleven, Speaker Stack, Stage Dive, Louder!. Trophies: Party Popper, Whistle, Echo Chamber; boss
The Bullhorn. **Spike**: Make Some Noise! on turn 1 (its own Loud 3 lands twice, a card drawn). Turn 2: Lights Out,
Encore, Jump Scare land 10, 6 and 6: big noise 22. Air Horn, held from turn 1: 3 + 88 on every loose thing. Wall of
Sound, held: 72 bars. **Price**: all of it is panic on what is in, so the order is exact; Mosh Pit or Duck has to come
last. **Late decisions**: which big card goes before the run-in and which after; which reader to hold and for which
fight; Mosh Pit's Fright or a calm and a shut door.

**The Dread.** Act 2: the nine, Under the Bed ×2, Cold Spot, Overnight Challenge, Night Terrors, Boo!, Lights Flicker,
Take Cover. Act 3: + Contagious, Double Feature, Ghost Story, Steel Bars. Trophies: Creepy Doll, Bedtime Story, Night
Light; boss Found Footage. **Spike**: two Under the Bed put 8 on the boss on turn 1 (10 with Bedtime Story). Overnight
Challenge, then Night Terrors on turn 2: 22. The tick with turn 3's first card lands 23, and Lights Flicker then lands
69 and spends the stack. With Double Feature down, every tick lands twice. **Price**: the room comes in when the tick
says: what it runs in with his first card is panic before his hand is played, so the Dread holds bars and Duck; it is
slow while the stacks build, and a burst halves them. **Late decisions**: the hitter or the boss; cash now or let it
land; which card goes first so the tick lands on the hand that can hold it.

**The Crowd.** Act 2: the nine, Everybody Back In, Bump in the Night ×2, Plus One, Last One In, Squeeze In, Head
Count, Lean In Hard. Act 3: + Help Me Out, Packed House, Domino Effect, Steel Bars. Trophies: Clicker, Name Tags,
Mixed Bag; boss Clown Car. **Spike**: an Act 3 room of five. Two Bumps and Hello put each thing near half its nerve,
the cage calm. Last One In runs the Rat Swarm in, and its echo, a third of its nerve, runs the moths in, whose echoes
run the guard in. With Help Me Out down half of each runner's push is bars already. Packed House puts up 4 a head,
the guest counted twice, and shuts the door: one cell of six heads, 36 prize money, 72 with Mixed Bag. **Price**: one
set of bars for the room, and the whole room out Cornered if they fail. **Late decisions**: whether the chain is safe
before the bars are up; one cell (the square) or two (safer); which thing is the guest.

**The Build.** Act 2: the nine, Scaffolding, Steel Bars ×2, Double Up, Rattle the Bars, Measure Twice, Check the
Locks, Take Cover. Act 3: + Cage Match, Deluxe Cage, Carry the Set, Behind the Bars. Trophies: Toolbox, The Old
Padlock, Folding Chairs; boss Late Checkout. **Spike**: Toolbox 8, Scaffolding 4, two Steel Bars 18, Put Up Bars 6:
36 on turn 1, kept past the door. Double Up on turn 2: 75. Rattle the Bars puts 37 on every loose thing and leaves 38
to hold them; at the boss Cage Match puts all of it on him. **Price**: a turn of building is a turn of the room's hits,
and every spender leaves the cage bare for what it sends in. **Late decisions**: bank or spend this turn; spread or
aimed; how many bars to leave standing for what the spend runs in.

**The Giveaway.** Act 2: the nine, Give It Away, Gift Card, Prize Nobody Asked For, Bargain Bin ×2, Bars on the
House, Free Samples, Last to Leave. Act 3: + Empty the Warehouse, Biggest Giveaway Ever, Clear the Shelves, Don't
Flinch. Trophies: Gift Bag, The Prize Wheel, Donation Box; boss Clearance Sale. **Spike**: by turn 3 a prize, Gift Card,
Free Samples, Last to Leave and two give-aways have used up 6: Bargain Bin gives one more and lands 4 + 28. Empty the
Warehouse with four in hand: 11 used up, 55 on every loose thing, and Biggest Giveaway Ever adds 3 for each as it goes.
**Price**: the count is the deck itself, so a long fight leaves a thin draw pile; a kept card is never given (section
9), so Duck stays his. **Late decisions**: what to give away; hold a prize for the boss's big hit or spend it for the
count; when to empty the hand.

**Dares** stay a lean of the risk module, not a route: each is a strong card with a bet, and each bridges into a route
(Last to Leave into the Build, Double Dare into the Show, I Bet I Can into the Volume, Winner Takes All into the Dread,
every dare into the Giveaway's count, the Crowd's heads into every bet). Trophies that lean in (B1.4): Stunt Mat
(softens), Double or Nothing, Crowd Pleaser, Poker Chip, Prize Budget.

### 8.4 Late decisions, no cruise, the safe wait

- **More than one decision, late too** (LN137): each route above names its late decisions. Each has a maker, a
  reader and a cash-in to order, and a price that is due in every fight it comes online in (LN296).
- **Pays twice** (LN141), read first by the tuning: Under the Covers (Block from stacks that keep working), Lean In
  Hard (Block from heads that pay at the door), Speaker Stack (bars from noise that frightens). The Front Row no
  longer pays twice: it spends the Hype it guards with (B10).
- **The safe wait** (LN179, LN180): The Front Row's wall at Hype 40 spends the Hype, so it waits one turn and not
  forever; Under the Covers and The Build's bank are the slowest lines in the pool, and `fights.safe-wait` reads them.

### 8.5 The most broken lines, for the measures to read first

1. **Go Viral every cycle under Superfan, with two Megaphones.** Hype doubles each time Go Viral comes round, Superfan
   turns each doubling into Loud on everything, and each aimed card lands twice the Hype more. A whole Act 3 room and
   its boss in on one hand by the third cycle. The far-stronger candidate for `bold.far-stronger` (LN380 allows it).
2. **Instant Replay on Go Viral, then Megaphone.** Hype times four in two cards; every aimed card then lands it.
3. **Up to Eleven under Party Popper and Make Some Noise!.** Every card after it is big, so each draws a card as it
   lands and doubles: the deck in one turn, big noise over 40, Air Horn and Wall of Sound held for it.
4. **Two Scaffoldings, Double Up and Deluxe Cage.** The bank keeps its surplus and grows half again on every bar card:
   75, 150, 300; Rattle the Bars and Cage Match turn it into Fright every turn. Solid Gold Bars adds an act's money.
5. **Empty the Warehouse with The Prize Wheel and Biggest Giveaway Ever.** Each card given draws one, and each
   frightens the room as it goes: twelve and more used up at a boss's third turn. Clearance Sale counts each twice.
6. **Contagious with Night Terrors and Double Feature.** The first run-in hands its doubled stack to the room, and every
   tick lands twice: the room runs in with his first card. Found Footage spills what lands past each nerve.
7. **Everybody Back In and Domino Effect with Collector's Shelf and Mixed Bag.** One run-in cascades through six
   things; a cell of guests at three heads each pays the square, doubled.
8. **Triple Dog Dare under Double or Nothing and Crowd Pleaser in a Crowd.** Four heads are the Crowd's every door: four
   cards drawn for a bet it always makes.
9. **Night Shift with Teleprompter and Previously On.** Hands of eight by turn 4.
10. **Final Round with Spare Key or Late Checkout.** The boss's door held in the middle of a turn at 1 health a bar,
    the Block back.
11. **Spooked three times on one thing, then Lights Out.** Loud 5 lands four times on it.
12. **Training Montage on a turn-one hand of route cards.** Every card at its better face for the fight.
13. **A Hundred Days twice, with Tally Marks and The Tally Wall.** Eight such cells by Act 3: 24 bars at each fight's
    start, Tally Marks 44.
14. **Under the Covers, Lean In Hard and Speaker Stack pay twice** (8.4).

Each is a draft's high number that tuning comes down from through its proposal gate, never a cap.

## 9. Rules the cage changes, and the promises

Each is the cage's own rule, built in the gameplay lane; none adds a module member or changes a promise.

1. **Creeped Out** (the cage's state, per thing and per source card). Its makers add stacks. With his first card each
   turn, in that card's `loud` step before its noise and run-in (where The Stick of Chalk lands, T5 r6), every loose
   thing takes its Creeped Out as Fright; each stack's share is credited to the card that gave it (a port verb that
   names the source, so the strength measure and the balance page credit the maker, LN115). Overnight Challenge adds
   first; Blackout Curtains lands it once more for each Spooked; Double Feature once more for each copy; Night Light
   drops what lands past the nerve; Found Footage moves it to the loose thing with the least nerve left. Stacks stay
   until the thing is caged; a burst halves them (rounded down), so a thing that bursts out is not run straight back in
   by the same stack every turn (LN152, LN154, judge-bold 7). `cageValue` prices the stacks still to land, or the
   search reads every maker as doing little (judge-buildable 5). Promise 3 stands: the thing runs in after the card
   with which it lands. Fright's sentence gains the tick in the same edit (judge-true-text).
2. **Special Guest**: a door's heads, a cell's heads and its prize money's square, a dare's heads, and every heads
   reader count a guest as two (three under Collector's Shelf). It pushes as itself; Velvet Rope halves its push. The
   heads readers' words say "for each head in the cage", and `scalesSaid`'s "things in the cage" becomes "heads in the
   cage".
3. **The switches become counts**: `amp`, `louder`, `megaphone`, `scaffold` (B2 to B5) and Spooked (B7). `louder` and
   `megaphone` start each turn at 0.
4. **Starstruck** never ticks and has no cap (B6); its stacks are read. Selfie's `star` clause and its note change in
   the same edit.
5. **Party Popper** draws on every card of Loud 3 or more as it lands (B8). **The Bullhorn** takes B14's words.
6. **Stays in hand**: core's `pocket` on Air Horn and Wall of Sound; the cage's words say "Stays in your hand." Kind
   gains `pocket`.
7. **A give-away never takes a kept card** (Put Up Bars, Duck, Hello, Everybody!), so the means LN153 asks every deck to
   hold is never given away for the fight. Core's `exhaustFromHand` honours core's `kept` as Nan's take-out does, which ask
   `A3-give-choice` (3) asks; until it lands, a give-away
   may take a kept card, and the census reads whether the measuring player ever gives a Duck away.
8. **The used-up count**: the cage reads core's used-up count of this fight and words its own readers ("for each card
   used up this fight"); core's own words for `exhaustFromHand` wait on ask `A3-used-words`.
9. **Mic Drop**: its noise lands on everything, the cage too (promise 2), and then the cage is calmed.
10. **Nightmare Fuel**: each door that shuts gives every loose thing Creeped Out 2. Draft-2's form (each door makes the
    room take its stack) would bring a thing to its nerve at a turn's end, when nothing may run in (promise 9) and yet
    a thing runs in the moment it is full (promise 3); a maker on the door keeps both.
11. **Quiet on Set!**: the next card this turn lands Loud 0; its own act is unchanged.
12. **Final Round** (`holdNow`): the door shuts now on the cage at the door's price for each bar short; refused on an
    empty cage and when the price would end the run (promise 6), as A Hundred Days is refused.
13. **Found You!** finds every hider; **Steel Bars**' weld stops every move that takes bars until his next turn;
    **Lose Count** lowers the count (the port's `count` gains a lowering verb; Counted's note drops "never comes
    down"); **Cut to Black** takes away its next move's hit bonus, Cornered's and Counted's, and keeps the escapes and
    the count; **There, There** takes off its Cornered and its escapes.
14. **Night Shift, Teleprompter**: each draws after the turn's deal, so promise 12's five stands.
15. **The trophy rarity type** takes `boss` and a shelf rarity (core's `fence`), and every trophy is worded from its
    data (TT-0.3).

**Promises.** 1 to 16 and 18 to 25 stand as worded; each card or trophy above that lifts a rule while held (Earplugs,
The Padded Cage, The Old Padlock, Spare Key) is a trophy exception of the kind the probe already holds. Promise 17's
exception for its four readers goes when their floors land, as the promise foresees: "A converter spends what it reads,
and every route's reader has a floor." Its example test plays each of the four at no count and reads its floor.

## 10. Words the authors hold

From judge-true-text, each in the same edit as the rule it describes, with a test that renders the card and plays it
(the pattern of `yard/games/beast/test/words.test.ts`):

- **TT-0.1, a built defect.** Louder!'s clause becomes "for the rest of this turn, every Loud number counts twice".
  Its regression test plays Encore before Louder! and reads big noise 3 beside the card's words (the judge's probe).
- **TT-0.2, a built defect.** Panic's sentence names both sources: "Fright past its nerve: a scare bigger than the
  nerve it has left, or noise once it is full. It pushes harder for it, so the door costs me health or the cage bursts.
  Duck takes it off." Its regression test plays Jump Scare 12 on a Hall Moth of nerve 8 and reads the panic its
  sentence names.
- **TT-0.3.** The cage and the dare word their trophies from data (`Mechanic.relicText`); `relics.ts` drops `says`, and
  `engine.text-from-data` then holds every trophy's words to its numbers.
- **TT-0.4.** Lists of names come from the list the rule reads: Confetti Cannon says "a card that spends all your
  Hype"; the big noise's sentence says "cards that name it read it"; Never Seen This Before's clause and `statusesOn`
  read one list (Cornered, Spooked, Starstruck, a prize, Creeped Out, Special Guest, Jittery, On Camera).
- **TT-0.5.** No name runs past four words: Never Seen This Before and Prize Nobody Asked For (ask `T7-name-five`).
- **TT-0.6.** A reader's count is drawn on the fight page: the big noise, Creeped Out, Jittery, Spooked's and
  Starstruck's stacks, the used-up count, and the block's cells A Hundred Days shut. Each is an ask to graphics, filed
  by the author whose part makes the count.
- **Shares** are the ones the cage words (a quarter, a third, half, three quarters, twice, three times), and the rule
  computes exactly that share: Everybody Back In's and Ringing Ears' third, Lights Flicker's three times.
- **Cards**: Up to Eleven says "every card you play after this one this turn is Loud 3 more"; Jittery says "each card you
  aim at it"; On Camera says "each card whose Fright or Loud reaches it"; Instant Replay says its card's noise lands
  again; Domino Effect says "the loose thing to its right"; Empty the Warehouse says "use up your hand"; Under the
  Covers says "added up"; Gift Card leads with its draw; Reaction Shot has no trailing calm; Superfan's is Loud; a dare
  opens "Dare:".
- **Counts**: the big noise's sentence changes with Echo Chamber ("half of it carries into your next turn"); Fright's
  with the tick; Counted's note with Lose Count; Starstruck's note says "until it is caged".
- **Faces at every tier stay within `cards.words`**, read at the gate by `content.card-words`; a trophy that changes a
  number a face prints (The Bullhorn, Second Camera, The Seeker's Lamp, Superfan) is drawn on the face in play from the
  engine's own step (B5.29-page-says), or its price changes.

## 11. Shares (LN177, LN189)

Counted by hand from section 5's operations on 125 kinds (the starter's 4 and the 121): a kind is strict when it makes
the count or is paid by it. `content.core-share` counts it again with the engine's probes once the pool is built.

| Core mechanic (its `CountDef.mechanic`) | Strict kinds | Share | The share note's floor |
|---|---|---|---|
| the cage: Fright (Creeped Out, Jittery and Spooked among it) | 78 | 62% | `share.strict` and 5 cards |
| the cage: bars and the door | 34 | 27% | same |
| the show: Hype | 22 | 18% | same |
| the cage's Creeped Out alone | 17 | 14% | same |
| used up | 41 (the used-up kinds, the powers, the give-aways and the readers, each once) | 33% | same |

Each count has makers in several shapes, a multiplier, a converter and a cash-in, and trophies that change which maker
is best (8.1), which is what the share note's section 6 says makes a mechanic deep. LN176's ask is met in parts: the
cage's door gets Final Round, Tally Marks and Conga Line; the bars get new makers, keepers and spenders (Measure
Twice, Carry the Set, Cage Match, Deluxe Cage, Solid Gold Bars, Help Me Out, Packed House); Fright gets an every-turn
shape; Hype gets makers from panic, noise, heads and cards used up, and On Camera; the days get Tally Marks and The
Tally Wall; the block gets Studio Audience.

## 12. For the contract seat

### 12.1 The list by kind

- **Aimed (31)**: every card of kind A in section 5.
- **Powers (16)**: Night Shift, Live Stream, The Crowd Goes Wild, The Front Row, Superfan, Make Some Noise!, Speaker
  Stack, Overnight Challenge, Contagious, Nightmare Fuel, Double Feature, Everybody Back In, Help Me Out, Scaffolding,
  Deluxe Cage, Biggest Giveaway Ever. Each needs a `cageValue` term, or the search plays it wrong (A2 r1).
- **Used up (21)** and **stays in hand (2)**: kinds X and K.
- **On today's words (50)**, build these first: Jump Scare, Take Cover, Read Me the Rules, Lights Out, Lean on It,
  Hold Still, Selfie, Creepy Mask, Cardboard Box, Over Your Shoulder, Previously On, Double Take, Never Seen This
  Before, Slam the Door, Last One In, A Hundred Days, Prize Nobody Asked For, You Won a House!, Turn It Up, Hype Man,
  Wait For It, Shout-Out, The Unboxing, Crowd Barrier, Cool Down, Reaction Shot, Go Viral, The Crowd Goes Wild, The
  Big Reveal, Megaphone, Encore, Louder!, Make Some Noise!, Bump in the Night, Head Count, Squeeze In, Mixed Company,
  Everybody Back In, Double Up, Rattle the Bars, Behind the Bars, Check the Locks, Scaffolding, Gift Card, Last to
  Leave, Don't Flinch, I Bet I Can, Double Dare, Bet You Can't, Triple Dog Dare. (Several of them wait on a rule of
  section 9 for their full effect: the stacking switches, Go Viral, Starstruck, Spooked.)
- **Trophies (60)**: core passives (4): Snack Bag, Clipboard, Sticky Note, Reading Glasses. Waiting on an ask (4):
  Ruth's Bookmark, House Account, Knitting Basket, Tea Cosy (`A3-run-trophies`); Gift Bag, The Prize Wheel and
  Clearance Sale hear give-aways once `A3-give-choice` lands and hear played used-up cards before it. The dare's (3):
  Stunt Mat, Double or Nothing, Prize Budget's price. The cage's: the rest, each read by its key at the hook section
  6 names.
- **Statuses and marks**: section 7.
- **Waiting on an ask to the harness (3 cards)**: Instant Replay (`A3-replay`), Training Montage (`A3-tier-up`), Solid
  Gold Bars (`A3-spend-money`). Each is written with its data and its test marked to wait; it goes in the plan's
  `unfired` with its ask until the ask lands.

### 12.2 New effect shapes

Each is a cage word in `mechanics/types.ts` `CageCardEv` (aimed ones in `AIMED_EVS`, powers in `POWER_EVS` and
`Powers`), with its rule, its words, its forecast (promise 10: what the screen shows before the turn's end is what it
does), its `opWorth` and, for a power or a lasting state, a `cageValue` term, a `scales` count where it reads one, its
client line and glyph (an ask to graphics where the client lacks it), and a test that plays it.

| Family | Words (n is the card's number) | Reads (`scales`; its words for `plan.scalesSaid`) |
|---|---|---|
| Creeped Out | `creep n` (aimed), `creepLoose n`, `creepOthers n` (every other loose thing), `haunt n` (power: each tick first adds n), `doubleCreep` (aimed), `tickNow n` (every loose thing takes n% of its stack now, then has none), `scareByCreep n` (aimed, n% of its stack), `creepByFright n` (every loose thing gains n% of its Fright), `blockByCreep n` (Block n% of the room's stacks), `copyCreep n` (aimed: copy n% of its stack to each other loose thing), `contagion n` (power), `creepOnDoor n` (power), `doubleTick` (power), `creepLooseByNoise n` | "its Creeped Out" ("twice its Creeped Out", "half its Creeped Out"); "Creeped Out on what is loose" ("the Creeped Out on every loose thing"); "Fright on what is loose" ("half its Fright", on every loose thing). The authors make the phrases disjoint. |
| Special Guest | `guest` (aimed), `blockByHeads n`, `hypeByHeads n`, `barsByHeads n`, `barsOnRun n` (power) | "heads in the cage" ("for each head in the cage"); "the push of each runner" ("half its push") |
| Jittery | `jitter n` (aimed), `jitterLoose n` | none |
| On Camera | `onCamera` (aimed), `onCameraLoose`, `stream n` (power) | "On Camera things" ("for each thing On Camera") |
| Starstruck | `starLoose`, `scareByStar n` (aimed), `unstar` (aimed) | "Starstruck on it" ("for each Starstruck on it") |
| Cornered and the count | `scareByEscapes n` (aimed), `uncorner` (aimed), `uncount n` (aimed), `unbonus` (aimed) | "times it got out" ("for each time it got out") |
| The Show | `hypeByNoise n`, `hypeBlock` (power), `hypeLoud n` (power), `premiere n` (aimed, spends) | "your Hype"; "Hype a card gives" ("for each Hype it gives") |
| The Volume | `mosh n`, `aimByNoise n` (aimed), `stack n` (power), `loudUp n`, `calmAfter`, `hushNext` | "panic in the cage"; "the big noise this turn"; "loud cards of 3 or more" |
| The Crowd | `scareLooseByPush n`, `scareClass n` (aimed), `passOn` (aimed), `runAll` | "the push in the cage"; "its Fright" ("the Fright on it") |
| The Build | `spareTurn`, `cheapHold n`, `releaseOne`, `blockToBars n`, `aimRattle n` (aimed), `barsUp n` (power), `goldBars` (ask), `holdNow` | "your bars"; "your Block" ("half your Block"); "cards that put up bars"; "your prize money" |
| The Giveaway | `scareByUsed n` (aimed), `barsByUsed n`, `hypeByUsed n`, `scareLooseByUsed n`, `giveAll`, `giveaway n` (power); core `exhaustFromHand` on a face | "cards used up this fight" ("for each card used up this fight") |
| The cage's own | `findAll`, `weld`, `barsByHundreds n`, `drawMore n` (power) | "cells A Hundred Days shut" ("for each cell A Hundred Days shut") |
| Core (asks) | `replay` (`A3-replay`), `tierUp` (`A3-tier-up`) | none |

`KindOp` gains `scry` and `exhaustFromHand`, and `Kind` gains `pocket`; `cageCardText` words them in the game's words.
The dares put `dared` and `bet` first, so every dare face opens "Dare:". The rules of section 9 sit beside the words.

### 12.3 The split: parts that share no file

The contract seat writes the shared files first, and no part writes them afterwards: every type in
`mechanics/types.ts` (the words, `Route` with the six routes and `ROUTES`, `CardGroup` with each part's group,
`TrophyKey`, the new `CageState` fields, `SCALES_COUNTS`); the dispatch from `cage/rules.ts`, `cage/words.ts`,
`cage/value.ts`, `cage/scales.ts` and `cage/counts.ts` to each family's file; `KINDS` in `cage/cards.ts` gathered from
each part's file; `Kind`'s `pocket` and `KindOp`'s new operations; the trophies' hook points in the cage and the dare;
`content/relics.ts`'s `Trophy` type with `boss` and the shelf rarity; the typed skeleton of every card, trophy and mark
in this report; `plan.ts`'s promise 17 with its example; and one failing test for each new word. Each family's file
then holds its words' rule, words, forecast, worth and scales together.

| Part | Owns |
|---|---|
| P-dread | `mechanics/cage/pool/dread.ts` (its cards), `mechanics/cage/ops/dread.ts` (the Creeped Out family and the tick of section 9.1), `test/pool/dread.test.ts` |
| P-crowd | `pool/crowd.ts`, `ops/crowd.ts` (Special Guest, the heads readers, the chain, `runAll`), `test/pool/crowd.test.ts` |
| P-show | `pool/show.ts`, `ops/show.ts` (On Camera, the Show's words; Go Viral, Megaphone and The Front Row's rules), `test/pool/show.test.ts` |
| P-volume | `pool/volume.ts`, `ops/volume.ts` (the Volume's words; the stacking `amp` and `louder`; Party Popper's rule), `test/pool/volume.test.ts` |
| P-build | `pool/build.ts`, `ops/build.ts` (the Build's words; the stacking `scaffold`; Final Round's refusal), `test/pool/build.test.ts` |
| P-giveaway | `pool/giveaway.ts`, `ops/giveaway.ts` (the used-up count, its readers, the kept-card rule of 9.7), `test/pool/giveaway.test.ts` |
| P-marks | `pool/plain.ts` and `pool/marks.ts` (sections 5.1 to 5.3 and 5.11), `ops/marks.ts` (Jittery, Spooked's stacks, Starstruck's readers, `findAll`, `weld`, `uncorner`, `uncount`, `unbonus`, `hushNext`, `drawMore`, `barsByHundreds`), `content/statuses.ts`, `test/pool/marks.test.ts` |
| P-dares | `pool/dares.ts`, `mechanics/dare/**`, `test/pool/dares.test.ts` |
| P-trophies | `content/relics.ts`, `mechanics/cage/trophies.ts` (each trophy's rule at its hook, from data), `content/keys.ts`, `test/pool/trophies.test.ts` |
| P-rules | `content/index.ts` (the offers' odds, the rare pity, the boss's rare offer, the opening's list), `cage/tuning.ts` (values only: the contract seat adds the keys), the words of section 10 that no family owns (TT-0.1, TT-0.2, TT-0.4) with their regression tests, `test/rules-pool.test.ts` |

### 12.4 Offers and rarity

As built, a fight offers three cards at 60, 35 and 5 percent (common, uncommon, rare) and a Hard room at 40, 45 and 15
(`content/index.ts`). Draft for P-rules: a fight 55, 38 and 7, a Hard room 35, 45 and 20 (draft-1 10); a boss offers
rares only (B5.14-rarity-boss); the rare pity as the reference's, a point a common shown until a rare is seen
(core `rarePity`). Offers exceed takes about three to one in every act (draft-2 9), so taking everything loses
(LN324), which `offers.judged` reads.

## 13. The plan

Written in `yard/games/beast/bible/plan.ts`, each with a dated comment: `counts.archetypes` 6, `scalers` 56 (the
probe's 22, Lean In Hard now reading heads, 33 new), `growth` 6, `cards` 125 (the starter's 4 kinds and 121), `relics`
60, `statuses` 3, `marks` 7; `enemies` 8 and `encounters` 25 stay the probe's until A4 writes the acts. `archetypes`
names the six routes. `growth` names six systems: the deck; Ruth's pages; trophies; the block, with a Special Guest
counting two and the trophies that read it; the marks that stack on a thing; the run-in chain. The promises are not
changed here: promise 17 changes with the floors that make it true (section 9).

`test/plan.test.ts` held every count equal to the pack, so the plan's pool would have failed it until the authors
finish. It now holds the pack within the plan (no more cards, trophies or scalers than planned, and only planned
routes) while `POOL_IN` is false, and equal to it when A3's integrator turns `POOL_IN` true once the pool is in.
`test/scales.test.ts` held the probe's 53 kinds to the plan's scaler count; it now holds them to their own 22.

Short of the pool's promise, with why: Nan's opening offers three fixed trophies until ask `A3-nan-draw` lands; three
cards and four trophies wait on asks to the harness (12.1); the eleven boss trophies are not offered until A4's acts,
so they and the waiting cards go in `plan.unfired` with their reason when they are written.

Checked in the lane: `plan.test.ts`, `promises.test.ts`, `scales.test.ts` and `story.test.ts` pass (52 tests), `tsc -p
games/beast/tsconfig.json` is clean, and `pnpm yard check --check mechanic.contract --game beast` passes (examined 8).
The art handoff reads the content, which this seat did not change, so it is not written again here: each author runs
`pnpm art:handoff --game beast` when a part adds a card or a trophy, and names its change list.

## 14. Asks

**Filed to the harness** (each a line in `run/asks.jsonl`): `A3-replay` (a turn flag that runs the next card twice;
Instant Replay), `A3-tier-up` (the hand at its better face for the fight; Training Montage), `A3-give-choice` (the
turn search branches a give-away, and a module hears a card used up from the hand), `A3-used-words` (core words a
give-away and its count in the game's words), `A3-spend-money` (prize money spent in a fight; Solid Gold Bars),
`A3-nan-draw` (the first choice draws N of its relics), `A3-run-trophies` (economy fields for Ruth's Bookmark, Knitting
Basket, Tea Cosy and House Account). `T7-choice-words` and delve's `A3-run-keepsakes` stay open and bear on two of them.

**`T5-second-route` (this stage's to close), left open for the integrator.** The ask wants a second route that clears
three acts in ten at Act 2's size on the trusted player, its causes tested, never by cutting the Show. A design cannot
show that; the integrator reads it on the built pool. The design's answer:

- **The theory** (the ask's own): the big cards frighten the room into a cage its bars already hold, so the readers
  have nothing loose to frighten and no bars to add, and the reader drawn without the noise stays in hand.
- **The Volume's mend at that cause**: Air Horn and Wall of Sound stay in hand until the loud hand comes; Mosh Pit
  turns the full cage's panic into Fright on what is still loose; Stage Dive puts the noise on a boss; Speaker Stack
  puts up bars as each big card lands; Mic Drop's noise is followed by a calm; Up to Eleven, and Make Some Noise! and
  Louder! that stack, make the noise without a hand of big cards; Party Popper draws on every big card.
- **Four more candidates**: the Dread, the Crowd, the Build and the Giveaway, each on a count the Volume does not use.
- **The reading**: the ask's measure (fork gate's as-decided arm, 40 dev seeds, decks of seventeen, health carried, the
  trusted beam with the boss searched four turns ahead), the Volume read in four arms (as built, the new readers alone,
  the new makers alone, both) with Encore's draw matched in every arm, each of the four new routes at its 8.3 deck, the
  Show uncut beside them; the filled-cage turns on which a reader is playable and useful counted beside the doors paid
  and the health lost; dev seeds first, confirm seeds after. The integrator answers the ask with the route that clears
  it, or files why none does.

**Taken as design input, closed by the seats that build them**: `T7-name-five` (the two renames), `T7-days-job` (Tally
Marks, The Tally Wall), `T5-block-job` (Studio Audience; the ask is A4's), `T7-plays-itself` (cards that wait in hand,
give-aways, a card that quiets the next, a held door mid-turn, marks to place), `T7-cold-words` (the dares in three
rarities and seven cards; each count a reader reads is drawn, TT-0.6), `G2-boss-trophies` (eleven boss trophies, three
offered and leavable).

## 15. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report; none was
added while this seat worked. The rows placed at A3 (LN30, LN176, LN183, LN247, LN256, LN364) and the rows on the pool
placed elsewhere (among them LN152 to LN154, LN170 to LN175, LN177, LN179, LN180, LN189, LN194, LN229, LN232, LN246,
LN252, LN356) are taken in sections 2 to 14. The rest are another stage's; the result lists each with why.

## 16. Decisions

| # | What | The alternative | Evidence | How to overrule |
|---|---|---|---|---|
| 1 | Draft-2's routes and marks are the base | draft-1's five routes | bold, sameness and true-text rank draft-2 first; its Dread is L122's status and its Crowd adds a verb (Special Guest) | Take draft-1's Full House and drop the Dread |
| 2 | Six archetypes, the Giveaway the sixth | five | bold takes its cards; the used-up count is a price 21 kinds already pay (LN189); its verb is its own | Cut 5.9's readers and Clearance Sale |
| 3 | A bold take-list item merged where sameness names its cluster | take every bold item beside its twin | delve's A3 rule; a twin in one pool is what sameness forbids | Restore any one as its own card |
| 4 | Creeped Out ticks with his first card each turn | at his turn's start, promise 3 reworded | a promise change is a step back to T3; The Stick of Chalk's timing (T5 r6) | Step back to T3 with d2 696 |
| 5 | A burst halves Creeped Out | the stack kept whole | LN152's soft lock was a thing run back in every turn; judge-bold names this mend | Keep the stack whole; read `pnpm sim:ends` |
| 6 | No fall a tick | codex's fall by one | judge-bold; L122 asks a status strong enough to carry a build | Give it a fall of one |
| 7 | The Bullhorn without "first", at the boss tier with B14's words | uncommon with "first" | the brief removes every cap; B14 puts the no-first form at boss | A cut through the tuning stage's proposal gate |
| 8 | The once-a-fight softeners re-made with no first (The Old Padlock, The Padded Cage, Stunt Mat, Gaffer Tape) | keep "first" | the brief: every cap, in any spelling; each new form keeps its cost and has no twin | A cut through the proposal gate |
| 9 | Starstruck's cap removed, its stacks read | cap 1 as bold kept it | the brief's every cap; core's `dealsLess` is binary, so the stacks need readers (Short Circuit) | Put back cap 1 and drop Short Circuit's per-stack read |
| 10 | Mic Drop and Up to Eleven kept | merge them (sameness) | Mic Drop's calm after its noise is a glued pair sameness lists as watch; Up to Eleven crosses the big line, which Louder! cannot | Merge them |
| 11 | Nightmare Fuel a maker on a door | draft-2's tick on a door | a tick at a turn-end door breaks promise 3 or 9 | Draft-2's form, with true-text's "it runs in with his next card" and a step back for promise 3 |
| 12 | Second Camera priced in Loud, The Seeker's Lamp in push | bold's "everything starts each fight Cornered" | a Cornered no burst made makes Cornered's words false | Bold's price, and Cornered's words drop "got out" |
| 13 | Jittery once a card; Boo! Boo! Boo! dropped | per Fright landed | true-text: per frighten call double-counts a reader's floor | Per scare, with words that say so |
| 14 | Sixth Sense and Camera Crew merged into Night Shift | keep them at boss | sameness's rule: a trophy that is a card's effect whole is the card renamed | Restore Sixth Sense |
| 15 | Rigs not built | codex's mounts | judge-bold's condition; the page cannot show an installed card (LN401) | Build mounts as a cage count |
| 16 | Two boss trophies of this seat's (Found Footage, Clearance Sale) | none for the Dread and the Giveaway | every other route has one | Drop them |
| 17 | `plan.test.ts` holds the pack within the plan until `POOL_IN` | leave it red until the pool is in | the change must pass its own tests | Set `POOL_IN` true now |
| 18 | `T5-second-route` left open for the integrator | answer it from the design | the ask closes on a reading of the built pool | Answer it with section 14's design |
| 19 | Seven harness asks filed now | leave them to the authors | the contract seat needs each shape's owner settled | Decline any; its card waits in `unfired` |
| 20 | Rarity 35/53/33, more rares than the reference | the reference's 22% | many rares are always welcome (B5.14-rarity-guidelines); a wider pool is no fault | Move rares down at the census |

## 17. Done, open, left

**Done.** One pool from three drafts and four judges: 121 reward kinds, 60 trophies, 3 statuses and 7 marks as their
effects; the starter; six routes, each with its scaler, partners, price, late decisions and best deck at Act 2 and
Act 3; the bold list in whole; every cap removed; every sameness cluster merged and its gap filled; the words the
authors hold; the contract seat's list by kind, new shapes and split; the plan written back with its tests kept green;
181 names checked against the titles and belongs lists; seven asks filed.

**Open**, worst first:

1. `T5-second-route` waits on the integrator's reading of the built pool (section 14).
2. The Giveaway's readings are untrusted until the search gives cards away by choice (ask `A3-give-choice`), and its
   faces render core's words until ask `A3-used-words` lands.
3. Instant Replay, Training Montage and Solid Gold Bars wait on asks `A3-replay`, `A3-tier-up` and `A3-spend-money`;
   Ruth's Bookmark, House Account, Knitting Basket and Tea Cosy on `A3-run-trophies`; the opening's draw on
   `A3-nan-draw`.
4. The boss trophies cannot fire in a one-act pack: each goes in `plan.unfired` until A4's acts land.

**Left.**

- No measure was run: every height is hand arithmetic and every number a draft.
- The pool is unbuilt: the contract seat writes the shared files and skeletons, and the authors the parts (12.3).
- A3's integrator turns `POOL_IN` true in `test/plan.test.ts` once the pool is in.
- Each author runs `pnpm art:handoff --game beast` and files a graphics ask for each new card's picture and each new
  count's chip (LN200: the nearest existing picture stands in).
- Promise 17's exception goes with the floors, with its example test.
- The mount, codex's Rig, waits on the routes measure's call on Rattle the Bars.
