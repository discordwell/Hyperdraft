# T3 r4 p0 judge-rows: the five drafts, judged by the owner's rows

Stage T3 (mechanic) of `beast`, round 4, the judge whose lens is the owner's rows this stage's brief names and the
stage's gate. 2026-12-12. I read the five drafts whole in the gameplay lane (`docs/yard/beast/mechanic/draft-1.md`,
`draft-2.md`, `draft-3.md`, `draft-4.md`, `draft-codex.md`, uncommitted on `yard/beast/T3`) and each seat's report. A
line number below is a line of the draft's file. I changed no code and ran no simulation again: I checked the numbers
quoted here against the result files in four seats' scratch folders (draft-1 `tables.md`, draft-2 `out-dev/players.txt`
and `slow.txt`, draft-3 `out-A.txt`, draft-4 `t-players.md`), and they match.

## The order

| Place | Draft | Why, in a line |
|---|---|---|
| 1 | **draft-2**, the box | The widest spread of players, a turn that asks an order and a stop, three routes that each need their partners, and the most parts on each count. Its faults are four named things that can be taken out. |
| 2 | **draft-4**, Cornered | The cleanest answer to the owner's words of 2026-12-12 (no held state, a rule that reads Hype, an answer on the play control), and the only draft that names its own cards that ask nothing. Its turn asks too little: the careless player is level with the search. |
| 3 | **draft-1**, Cornered | Three routes that beat their plain decks at Act 3's boss. But the count the catch turns on rises a turn by itself, its routes read near their height among random cards, its pool is barely bigger than v0.5's, and no rule reads Hype. |
| 4 | **draft-3**, the cage | The most cards and the best-priced converters, and a turn with a real choice. One route works in fights, one adds nothing, one costs its deck; none clears the growth line in the measure's own shape. |
| 5 | **draft-codex**, one cage mouth | A clear margin between players, but a budget of three a turn that pays for cards is the reference's turn, one route of three is proved, and a held thing still skips its turn. |

By the simulations alone the order is 2, 1, then 3 and 4 level, then codex. The rows move draft-4 over draft-1 and
over draft-3, for the reasons in "Routes that ask nothing" and "Through the rows".

## By the simulations first

Dev seeds, confirm seeds in brackets, as each draft prints them. "Careless" is each draft's player who plays every
card; where a draft's one-ply greedy player is weaker than its careless one, the careless one is the fair comparison
(LN90), and I say so.

| | A searching player over a greedy one | Does a turn hold a real choice | Does a spike go off |
|---|---|---|---|
| draft-2 | Starter, Act 1: search 100% (100%) of fights and 8 (7) acts of 10; greedy 62.5% (61.9%) and none; careless 51.9% (38.8%) (lines 700 to 706). Clear | Yes. The search keeps cards back with every card free; the careless player bursts the box 409 (456) times in 160 fights (lines 706, 711 to 712) | Three. With partners against alone, in the long room: the build 3.31 against 1.63, the show 2.20 against 1.03, the stampede 2.27 against 1.30 (lines 750 to 756). The stampede reads under the growth line at both sizes (lines 766 to 771) |
| draft-1 | Starter: search 100% and 50 bosses of 50; careless 99.8% and 49; greedy 11 bosses, a pilot fault the draft names (lines 695 to 710). Thin with the starter. With grown decks it opens: acts cleared at Act 2's size, careless against search, the Crowd 10 against 35, the Cellmates 19 against 34, the Host 36 against 40 (`tables.md`, draft line 298) | Yes with grown decks; with the starter the careless player pays a quarter more health and no more (line 705) | Three at Act 3's boss: with partners 39, 32, 38 of 40 against 24, 15, 11 with the scalers swapped (lines 292 to 295). But among random cards 36, 28, 35: see below |
| draft-3 | Starter: search 99.4%, greedy 96.9%, careless 71.9% (line 770). Thin over greedy, clear over careless. At Act 2's size 5 to 21 points over greedy (lines 771 to 779); the greedy player never played a card that draws in these tables (line 749) | Yes: the door, the stop before a bolt, cards kept back (lines 530 to 554) | One in fights: Loud beats Act 3's boss 7 (3) of 20 against the strongest plain deck's 1 (0); Quiet's scalers add nothing; the Crowd reads under the plain decks (lines 414 to 435). No route clears the line in the room refilled (lines 385 to 398) |
| draft-4 | Starter: search 37 (37) acts of 40, careless 33 (35), greedy 7 (6), random wins 82.8% of fights (lines 44 to 46). At Act 2's size the careless player beats 29 and 38 bosses of 40 against the search's 34 and 39 with the plain and Volume decks (lines 743 to 745). Not clear | Little, by its own open item 2 (lines 975 to 977): a thing is Cornered 0.01 to 0.1 turns a fight for the search (lines 755 to 757), so the price the mechanic is named for seldom lands | Two: at Act 3's size the Volume 27 (24) and the Host 18 (25) bosses of 40 against the plain deck's 9 (9). The Big Box is under the plain deck (lines 699 to 711) |
| draft-codex | Search 113 of 120, greedy 81, random 10 (lines 263 to 265). Clear. Six seeds, no confirm pool, and the seeds are not the yard's dev pool (line 249) | Yes: Chalk for a card or for the latch | One, weakly: Spread the Screaming peaks 1.65 with partners against 0.60 alone. Everybody Back In reads the same among filler as with partners, and The Unboxing's partner deck wins fewer fights than filler, 80 against 91 (lines 277 to 281) |

A draft that is another game's turn under new names: draft-codex is the nearest. Its turn is three of a budget a
turn, five cards drawn, cards that cost one or two, Block that clears, intents shown (line 13). Its own copy check
says "the same budget pays both cards and the final target-specific action" (line 162). The press is its own (shut,
hold, duck, leave open), so it is not only a renaming, and LN195 allows a plain fight as a floor. LN199 says the
floor is not the target. It is last on that and on its one proved route.

## Routes that ask nothing, and what the player should arrange instead

The brief's test: a scaler that reaches its height alone or beside any cards, one laid last behind whatever is in
hand, one that grows each turn by itself. A cap is not the answer.

| Draft | What asks nothing | The line | The count to arrange instead |
|---|---|---|---|
| draft-1 | **The cage count itself.** One more cage stands each turn by the rule and an unused one stays, so a quiet turn is paid a cage (L76). Peer Pressure reads cages "empty or filled", so it grows with turns alone | 91 to 92, 203 | Cages the player put up with cards, and cages filled. Take the cage a turn out of the rule; let a catch or a card stand the next one |
| draft-1 | **All three routes at the boss among random cards**: 36 (36), 28 (24), 35 (23) of 40 against 39, 32, 38 with partners. Megaphone makes its own Hype and lifts every aimed card, used up, keeping no place (LN139) | 293, 193, 301 to 304 | Hype spent, or Hype made this turn. Megaphone reading what the Hype makers made, not adding its own |
| draft-1 | Make Some Noise!: pays for being laid last behind any loud cards (LN13 names this a fault) | 200 | Things within reach of their nerve: a room levelled first |
| draft-1 | Lights Out (Fright every turn), The Applause Sign (Hype every turn) | 197, 340 | A count a card played makes |
| draft-2 | **Rattle the Cage keeps its bars**, and the starter holds three Put Up Bars: the build's scalers alone read 1.63 against the plain deck's 0.97, and its reading among random cards is the highest of the three | 302, 382 to 383, 754 to 756, 764 to 765 | Bars over what the box needs, kept by Scaffolding, and spent by the card that reads them (draft-3 line 261) |
| draft-2 | Reinforce, Live Stream, Scary Movie Night: a count a turn by itself | 305, 294, 280 | The same counts from a card played or a door shut |
| draft-2 | Party Popper as one of Nan's three: every thing starts Spooked, so the stampede's arranging is done before the first card | 215, 397 | Spooked put on by cards, as lines 285 to 286 do it |
| draft-3 | **Jitters**: set once, it pays at every press by itself, and the answer to that is a cap ("up to one short of its nerve"). Spooky Music the same | 126 to 129, 255 | Jitters paid when a card reads it (Right Behind You, line 253), not at every press |
| draft-3 | Hype's rule lifts any loud card, so the Loud deck with its scalers swapped still clears the line in the long room (3.03). It has a price of its own, so this is the mildest case | 370, 375 to 378 | Keep; the price (the rattle) is the arranging |
| draft-3 | Live, Scaffolding: a count a turn by itself | 247, 259 | A count a card played makes |
| draft-4 | **The cards that read things caged.** Every deck makes that count. Alone they beat 39 (40) and 21 (24) bosses of 40: level with the best route at Act 2's size, and over the Host with its partners at Act 3's (18). The draft says so and keeps them as common payoffs | 245 to 247, 341 to 345, 712 to 715 | Things caged by one card or in one cell (a batch the player sets up), which Head Count and The Crowd Goes Wild already read as "this turn" (lines 248, 250) |
| draft-4 | Air Horn and Feedback: laid last behind any of the 30 loud kinds of 41 (LN13). Megaphone: Hype from every loud card, beside any cards, used up | 235 to 236, 234, 179 | As draft-1's Make Some Noise! and Megaphone above |
| draft-4 | Hype Man and I'm Counting!: a count a turn by itself | 228, 240 | A count a card played makes |
| draft-codex | None: its scalers ask more than its fights give (lines 277 to 281). Rattle is the count that grows by itself, and it is a cost | 25 | |

draft-3 found one of these and took it out (a reader of the bars that did not spend them read 2.57 alone, lines 442
to 446), and draft-4 cut On Display for the same reason (lines 257 to 259). Both findings are worth more than the
cards.

## Through the rows

"Met", "part" or "not", with the line. The rows the owner sent the stage back on come first.

| Row | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| LN170 (janky) | Met: five rules, no burst | Part: v0.5's weight, panic, burst and Riled stay, and Cornered and Spooked join (66 to 78, 116 to 121) | Part: push, rattle, break, the edge, two doors (86 to 106) | Met: seven rules (67) | Part: six outcomes at one press, fees, a burst bill (11 to 19) |
| LN171, LN172 (every count explained) | Met: 9 counts, each with what raises it, what it does, the decision only it asks (136 to 150) | Met: 9 kinds with "why he wants it higher", the owner's own question (150 to 160) | Met (139 to 150) | Met: 8 counts (143 to 157); no column for the decision | Met, and in the words a player would say (47 to 59) |
| LN173, LN174 (no count twice) | Met | Met | Part: Jitters is Fright that lands later, and its cards add nothing in fights (126 to 129, 424 to 430) | Part: bars against hold is a second number to fill, and it seldom binds (755 to 757); "Loud this turn" and "bars put up this turn" ask one decision (154 to 155) | Met: one count |
| LN175 (Hype understood) | Met, unchanged (121 to 122) | Met, unchanged (220 to 221) | Part: Hype now has a cost and a way down (119 to 122) | Met: one way up, and the rule adds only upside (94, 98 to 100) | Not: Hype is a bank that is spent (74), and its route is unproved |
| LN176 (more cards) | Not: 34 kinds in all, v0.5 had 32 (177, 234) | Met: 44 to find, 15 trophies (235) | Met: 48 to find, 17 trophies (182) | Part: 38 to find, 14 trophies (182) | Part: 34 to find, 12 trophies (65) |
| LN177, LN189 (parts of each count) | Part: cages have no multiplier, and no rule reads Hype, which LN189 names (224 to 228) | Met: makers by shape, a multiplier, converters both ways, a protector, a cash-in for each (172 to 231) | Met (187 to 192) | Met; a rule reads Hype (173 to 180) | Part: one count, thin Hype (67 to 78, 88) |
| LN179 (a thing in the pen does not attack) | Met: no such state | Met: every press shuts or bursts (123) | Met: held things act (113 to 115) | Met: no held state (382 to 385) | **Not**: Hold "skips this enemy turn" (16) |
| LN180 (no safe wait; the slow line read) | Part: the slow line wins nearly as many fights and pays 7% more health with the best plain deck; only a boss punishes it (380 to 391) | Met: 84.4% against 100%, twice the health, no boss (779 to 784) | Met: 17 to 33 points fewer fights (806 to 814) | Met: no boss with a route deck (391 to 397) | Met by Rattle: 89 against 111 of 120 (266 to 267) |
| LN152 to LN154 (no soft lock, an answer always held) | Met, the strongest: nothing undoes work, and A4 may not write a thing that does (395 to 403) | Part: Duck's calm is carried and no fight ran to the cap, but SCP-3125 forgets half its Fright a turn and the Porter empties the box (518 to 526) | Part: the Director mends her nerve each turn with no answer named (593 to 594) | Met: holding the door, on the play control, with its price (113 to 115, 403 to 413) | Met on paper: a table of state and answer (33 to 39); the owner's run not replayed |
| LN194, LN195, LN199 (boxes stay; plain is a floor) | Met | Met | Met | Met | Part: nearest the floor |
| L26 (deck manipulation twice) | Met: boss 0, 30, 60 of 60 (745 to 750) | Met (825 to 830) | Met: acts 3, 12, 33, and a card that names stacking (792 to 796, 274) | Part: 12.6 to 10.8 health (807 to 810) | Not read: its draws are plain draws in the model (249) |
| L75 (no timer, no rule on an announced turn) | Not: a dare is judged "by the end of your next turn" (578) | Met for dares: judged at the next shut (320 to 322). Starstruck lasts two turns (310) | Not for dares (277 to 279, 313) | Not for dares (287); Jumpy and Shaken last 2 turns (134 to 135) | Part: the dare is judged at its own press (78), but Rattle is a rising loss on every turn without a cage, 4.43 health a fight for the search (25, 265) |
| L76 (lingering earns nothing) | Not: a quiet turn earns a cage (91 to 92) | Part: three powers pay a turn | Part: two powers and Jitters pay a turn | Part: two powers pay a turn | Part: cards that pay while holding (69, 75) |
| LN7 (the example built as given, dated) | Met as a record: a cell's chalk, dated comment, change list (489 to 504) | Not: a card's name only, no dated comment (278, 879 to 882) | Met: the card locks one thing in a cell of its own with a hundred on its door, dated, change entry (239, 286 to 294) | Met: the card, dated (253, 263 to 269) | Part: a fixture outside the game, dated (92 to 96) |
| LN137 (a route asks more than one thing) | Part: the Host's careless player clears 36 acts of 40 at Act 2 | Not for two routes: the careless player wins 88.8% and 81.9% with the stampede and the build; "the order of play and the aim matter little" (734 to 739) | Met for Loud: the careless player loses most with it (450 to 455) | Not for the Volume: careless 38 bosses, search 39 (745) | Not read |
| LN139 (a power priced by what holding it costs) | Part: Megaphone named and read as a single find (357 to 360) | Not addressed for its seven powers, and with half the deck in hand no card keeps a place | Not addressed | Part: read as single finds (800 to 802) | Met: no lasting effect without its card played (114) |
| LN141 (defence into offence pays twice) | Part: Applause Break named, left to A3 (361 to 363) | Not: Rattle the Cage is the build's scaler and keeps the bars (302); Behind Bars, Merch Table | **Met: each converter spends what it reads** (245, 261, 262) | Not: Air Horn and Feedback pay twice by design (330) | Part: a comparison named (124) |
| LN88 (a place weighed) | Met: every find beside a card that does nothing (721 to 726) | Not: no such table, and no card takes a place | Part (792 to 796) | **Met: 37 finds beside a blank** (767 to 787) | Not read |
| LN75, LN77 | Met: five drawn, Nan's take-out | Part: half the deck, so size costs nothing | Met | Met, with the hand read three ways (855 to 859) | Met |
| LN85, LN86, LN90 | Met; Mixed Company's cause not found (735 to 739) | Met (845 to 848) | Met: the leaf mended four times (759 to 762) | Met: the search's miss named (870 to 875) | Not applicable to a first sim |
| L21, L27, L28, B1.4 | Met (331 to 348) | Met (388 to 396) | Met (459 to 482) | Met; Jumpy and Shaken have one reader (131 to 136) | Part: two risk trophies |
| L62 with Crowd Pleaser | Open: a dare trophy frightens the room, and the draft does not say which module does it (348) | The same (327) | The same (324) | Met: the cage reads the open dares (605) | Met |
| L133, P1 | Met | Part: the stampede's cost is not steep for the careless player | Met: Hype is the Loud route's height and its price | Part: Cornered seldom lands | Not read |
| LN21, B5.14-office | Met (536 to 572) | Met; `post` worded Fight, as the open ask T7-post-word wants (563) | Met; the same (634) | Met; `post` worded Guard post (553) | Met, with pay by kind (185 to 199) |
| LN74 | Met | Part: the boss ramps only from half his nerve (512 to 514) | Met | Met | Met |
| LN10, LN12-cage, B5.25-kind, L5, L80, L17, L13 | Met in all five: every name a format, no fight won but by a cage, the story and the style relied on and unchanged | | | | |

## Each draft: what to take and what to drop

### draft-2 (first)

Take:
- **Every press shuts or bursts; nothing waits behind an open door** (lines 116 to 123). It is LN179 answered by the
  rule, and the slow line pays for it (lines 779 to 784).
- **A cell takes every bar, and Scaffolding lifts it** (lines 117, 304, 813 to 815). It gives bars a decision Fright
  does not ask: how many, and no more. That is LN174 for the two counts that stay.
- **The dare judged at the next shut** (lines 320 to 322): L75, and the only one of drafts 1 to 4 that has it.
- **The parts tables** (lines 172 to 231) and the pool of 48: LN176, LN189.
- **The count table's last column**, "why he wants it higher" (lines 150 to 160): it is the question LN172 asks.
- **Each rule tried the other way** (lines 798 to 819), Shaken's arm above all: frightening as a guard is the safety
  the owner found.

Drop:
- **The hand of half the deck** (lines 82 to 88). LN88 and LN139 price a card by the place it keeps, and here no card
  keeps one. The draft's own open item 3 is its sign: a plain deck of twenty-four is level with the routes (lines 729
  to 731). Three drafts chose five on their own evidence (draft-4 lines 855 to 864). The owner did not fault the hand,
  so this is a decision (below).
- **Rattle the Cage keeping its bars** (line 302). Take draft-3's form, which takes them down (draft-3 line 261).
- **Party Popper among Nan's three** (line 397), and the three powers that pay a turn (lines 280, 294, 305).
- **The forgiving routes as they stand** (lines 734 to 739): Spooked's half push takes the stampede's cost away for
  the careless player. Fork `spook-push` (line 861) is the right test; it should be settled before the pool is written.
- **A Hundred Days as only a name** (line 278): give it the dated comment and the owner's sense (draft-3 line 239).
- SCP-3125 forgetting Fright and the Porter emptying the box (lines 518 to 526) stay only with the answer the player
  always holds drawn on the screen (LN154). Starstruck's two turns (line 310) becomes "until it next acts".

A risk to say plainly: the careless player bursts the box two and a half times a fight (line 706). The burst and
Duck's calm are what LN152 to LN154 settled and the owner did not fault, so I do not count them a fault. A first-time
player will still meet the burst in most fights, and LN170 is about how the fight feels.

### draft-4 (second)

Take:
- **The rule that reads Hype: every aimed scare frightens by his Hype more** (line 94). It keeps the shape the owner
  understood and closes LN189's gap; without it the Host loses 12 bosses of 30 (lines 826, 845).
- **Holding the door** (lines 113 to 115, 408 to 410): the means LN153 asks, on the play control, with its price in
  health, and it ends any Cornered thing.
- **Cornered only at the nerve, when the bars are short** (lines 110 to 112). draft-3 found that Cornered from half
  the nerve is a price on progress (draft-3 line 837); this one prices the noise, not the progress.
- **The finding that the things-caged cards ask nothing** (lines 341 to 345), and the single-find table (lines 767
  to 787). Both are the readings LN88 and the brief ask for.
- **Crowd Pleaser read by the cage** (line 605), and the three contract paths named before T4 writes the module
  (lines 621 to 626). Every draft cages something in the middle of a turn; only this one asks whether core allows it.
- **The check for A4**: no thing undoes more nerve a turn than the starter lands (lines 405 to 406).

Drop:
- **The things-caged cards as written** (lines 245 to 247): make them read a batch.
- **Air Horn, Feedback and this Megaphone** (lines 234 to 236), and the Big Box (lines 241 to 244), which is the
  Volume's decision under a second count and does not read as a route (lines 727 to 732).
- The dare's "by the end of my next turn" (line 287) and the two-turn statuses (lines 134 to 135).
- What it cannot give as it stands: a turn with a choice. Its fork `hold` (line 886) read both bigger arms as lowering
  every deck alike, so the choice has to come from elsewhere: draft-2's cell that takes every bar, or draft-3's noise
  that reaches what is already in.

### draft-1 (third)

Take:
- **"Nothing undoes the player's work", and what A4 may not write** (lines 395 to 403).
- **The count table's column "a decision only it asks"** (lines 136 to 150): it is LN174's test, row by row.
- **The hundred days as a cell's chalk at home** (lines 489 to 504): it sits beside the card without a second count.
- **The reading of deck manipulation** (lines 745 to 752), the clearest of the five for L26.
- **The theory, tested, that later acts grow by nerve more than hits** (lines 314 to 317): it is why routes pay.
- Last to Leave's bet raised on its own win rate (lines 584 to 586); Look Over There!'s "never two moves running"
  (line 187).

Drop:
- **A cage a turn by the rule** (lines 91 to 92), for the reasons in the table above.
- **Megaphone, Make Some Noise!, Lights Out, The Applause Sign** (lines 193, 200, 197, 340).
- **Hype with no rule** (line 122) and **a pool of 31 to find** (line 177), two kinds more than v0.5 held.
- The dare's timing (line 578); Applause Break as it stands (line 194).

### draft-3 (fourth)

Take:
- **Converters that spend what they read** (lines 245, 261, 262): LN141's answer, and the only one in the round.
- **Hype with a price of its own**: a louder card rattles what is already in the cage (lines 119 to 122), and the
  careless player loses most with it (lines 450 to 455). If the kept mechanic has things in a box mid-turn, this is P1
  done right. It changes what the owner understood, so it is a fork beside draft-4's rule, not the default.
- **A Hundred Days** as the owner said it (lines 239, 286 to 294), and the change entry for `run/changes.tsv`.
- **The prize cards** (lines 275 to 276): the pot's format with a job that is neither the bars' nor Fright's. It is
  the round's one answer to "what the pot becomes" (LN176).
- **Previously On** (line 274), and the safe line read beside v0.5's rule (lines 804 to 814).

Drop:
- **Jitters and its edge** (lines 126 to 129) and **the Crowd** (lines 267 to 271): two of three routes do not work.
- **Shaken at half the nerve as a rule** (line 63): draft-2's arm reads it as a guard (draft-2 lines 810 to 812).
- **The Director mending her nerve** (lines 593 to 594) unless the answer is always in hand.
- Live, Scaffolding, Spooky Music (lines 247, 259, 255); the dares' timing (line 313).

### draft-codex (fifth)

Take:
- **The counts written as what a player says** (lines 47 to 59) and the cold read as the test (line 61).
- **The table of states and the answer always held** (lines 33 to 39): the form LN154's check should have.
- **Guide: Fright that stops at the nerve** (lines 14, 70): over-frightening answered by a kind of card.
- **Duck on the control whenever anything is past its nerve** (line 18); one open dare judged at its own press (line 78).
- The map's pay by kind and scenes by act (lines 185 to 197).

Drop:
- **Hold** (line 16) and **Rattle** (line 25); **Chalk** as a budget for cards (line 13); **Hype as a bank** (line 74).
- The two routes it could not prove (lines 120 to 122, 281).

## The gate, part by part

No check is registered; the session judges by hand against T3's gate in `yard/harness/graph.ts`.

| Part | Where each draft gives it | What I read |
|---|---|---|
| The module's contract fits (6.1; X4-contract.md) | draft-1 section 14.1; draft-2 11.1; draft-3 12.1; draft-4 13.1 and 13.4; draft-codex lines 207 to 216 | Each names only members core has. One thing is unsettled in all five: a cage in the middle of a turn from a card's word (draft-1 Shut It!, draft-2 A Hundred Days, draft-3 Slam the Door, draft-4's whole rule). LN38 gave one `defeatEnemies` a press. draft-4 alone names it for T4 (lines 621 to 626) |
| Three or more growth systems (L9) | draft-1 section 6; draft-2 6; draft-3 7; draft-4 7; draft-codex lines 112 to 116 | Four in each, with a worked case |
| The risk module writes none of the defining module's state (L62) | draft-1 13 and 14.2; draft-2 5 and 11.3; draft-3 6 and 12.2; draft-4 6 and 13.3; draft-codex line 216 | Met by structure in each. Crowd Pleaser frightens the room in drafts 1, 2 and 3 with no module named for it; draft-4's line 605 is the form to keep |

## What the rows ask of whatever is kept

1. No state in which a thing does not act but a shut door (LN179).
2. The pot and the days out of the fight; the hundred days as a card and a record, with the dated comment (LN171,
   LN173, LN7).
3. Hype one way up, with a rule that reads it (LN175, LN189).
4. An answer to a thing frightened too far, on the play control from the first fight (LN153).
5. Each count in a table with what raises it, what it does, why he wants it higher, and the decision only it asks
   (LN172, LN174).
6. A dare judged at a shut, never at a turn (L75).
7. A converter spends what it reads (LN141). No count rises a turn by itself (L76).
8. Five cards drawn, so a card keeps a place (LN88, LN139). A decision, below.
9. A pool no smaller than draft-2's, each count by its parts (LN176, LN189).
10. Each route's careless player well under its search (LN137), read before the pool is written.

## What the drafts carried and dropped from round 3

All five drop the pot, the days on the door and the lock at a hundred, and the held door as shelter. That is what the
owner's words name. Four keep things frightened into a cage whose door shuts, Hype, the dares and the map; draft-codex
keeps those and changes the hand's price. Three choices go past his words, each with the draft's evidence: the hand of
five (drafts 1, 3, 4), no burst (drafts 1 and 4), and bars gone for cages (draft-1). The rows support the first (item
8). They do not ask for the second: LN152 to LN154's answer was not faulted, and draft-2 carries it. They allow the
third (LN194: "with or without bars").

## Decided in this seat

- **draft-4 over draft-1**, though draft-1's simulation reads better. Evidence: the table "Routes that ask nothing".
  To overrule: order by the simulations alone, 2, 1, then 3 and 4.
- **The hand of five over half the deck**, though the owner did not fault the hand. Evidence: LN88 and LN139 price a
  place; draft-2 lines 729 to 731; draft-4 lines 855 to 864. To overrule: keep half, and read a card that does nothing
  beside every find.
- **A dare "by the end of the next turn" read as a rule on an announced turn** (L75). It was v0.5's and passed there.
  To overrule: keep it as built.
- **draft-codex's Chalk read as the reference's turn**, and Rattle as the nearest thing to a timer. LN195 allows the
  plain form. To overrule: read both as the floor the owner allowed.
- **The burst in draft-2 not counted a fault**, since LN152 to LN154's answer was not faulted. To overrule: take
  draft-4's Cornered and held door in its place.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN200, 86 rows, none added while I worked.
The result lists each row.

## Done

The five drafts read whole and ranked, by their simulations first and then by the owner's rows; each route read for
one that asks nothing, with the count to arrange instead; what to take and drop from each, by line; the gate's three
parts for each draft.

## Open

1. I ran no simulation again. The order rests on the seats' own results, checked against their result files for four
   of the five.
2. No draft replayed the owner's recorded soft-lock run (LN156), and I did not: no draft's rules are built yet. T4's
   first regression test is that fight's shape under the kept rules.
3. Whether core allows a cage in the middle of a turn from a card's word is not settled by any draft.
