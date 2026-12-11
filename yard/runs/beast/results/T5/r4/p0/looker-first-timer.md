# T5 r4 p0: looker-first-timer

Seat: the looker of T5 round 4, lens "a first-time player who has read nothing". Game: beast, the draft pack, Hard,
through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, clean at
`ba1375752`). While I played I read only the screens. After play I read the code to find each finding's cause. I
changed no code and filed no ask.

## What was played

| Run | Seed (dev pool) | End | Log lines | Fights | Bursts | Dares won / lost |
|---|---|---|---|---|---|---|
| A | 1005393 (index 770) | lost on fight 1 (Hall Moths), turn 8 | 25 | 1 | 8 | 0 / 0 |
| B | 1005400 (index 771) | won: the Counting Man caged on turn 3; 64/70 health, 83 gold unspent | 184 | 9 | 0 | 3 / 0 |
| C | 1005407 (index 772) | won: the Counting Man caged on turn 2; 69/70 health, 81 gold unspent | 151 | 10 | 1 (a pot pull) | 9 / 0 |

The session folders are `yard-trunk-lanes/beast/scratch/T5/r4/p0/looker-first-timer/run-<seed>/`. Below, A[N], B[N]
and C[N] mean the driver's line `[N]` in that run. My turn-by-turn notes are in
`run/notes/T5-r4p0-looker-first-timer.md`. B took the days and bars cards and The One with the High Ceiling. C took
the pot, Hype and dares, with Megaphone and The Biscuit Tin. I met no hider, no Porter and no Indoor Voice. No door
reached 100 days (the most was 20).

## Findings for the fixer, worst first

Each finding says what a first-time player meets, where it shows, how to see it again, and what causes it in the code.
Paths are in `yard/games/beast/`.

| # | Worst | Finding | Seen / repro | Cause |
|---|---|---|---|---|
| M1 | 3 | **The push a thing will have is not on screen before the play that pushes it past its nerve, and the first screen gives none of the pen's rules.** The first screen has one note, on Loud. Nothing says that a thing runs in when its Fright reaches its nerve, at the turn's end. Nothing says that the bars must meet the push of everything in the pen. Those notes come only once a thing is at its nerve. Nothing says that each point of Fright past the nerve adds 1 to the push. That shows only in the log, after it happens. Run A lost fight 1 by one point. Moth 1 read "Fright 7 of nerve 8; loose; it would push 6 in the pen" against 8 bars, so I played Hello (Loud 4). The log said "takes 3 Fright past its nerve, and pushes 3 harder", and the pen held 9 against 8: it burst. Under the stays arm moth 1 kept Fright 11. Each Put Up Bars (Loud 1) added 1 more push. Moths 2 and 3 sat at 6 of 8, so two Loud cards brought them in too ("23 against 14", A[19]). The starter puts up at most 16 bars a turn. I lost all 70 health to three Safe moths over 8 turns. Across r3 and r4, 2 of the 6 first-timer runs ended on fight 1 this way. | A[1]-A[5], A[19], A[25]. Repro: seed 1005393, `play Put Up Bars #5; play Lean on It #7; play Surprise! #1 -> Hall Moth 1; play Hello, Everybody! #10`. | `mechanics/pen/words.ts:467` (`whereLine` gives a loose thing's push at no panic). `:511-518` (every note but Loud's waits until a thing is at its nerve). The rule is `fright.ts` `pushOf` (strain plus panic). Theory, tested at A[3]-A[4]: the row's number is right only for a thing that lands exactly on its nerve, and the row read 6 where the press read 9. |
| M2 | 2 | **The burst note says the wrong thing about bars.** It reads "a burst lets out everything in the pen with its Fright kept, so it runs straight back in at the next press, against no bars." But bars put up on the next turn do count: "the push will be 9 against 2 bars" (A[7]). A new player who believes the note stops putting up bars after a burst. | A[5] note, A[7]. | `mechanics/pen/words.ts:511`. |
| M3 | 2 | **A shut empties the bars, and no line says so.** The pen held 24 bars. I shut the door on the Night Guard to win the dare, and on the next screen the Hall Monitor's fight read "Pen: 0 bars". The note says only "shut catches all of it as one cell, which pays its head count squared." Shutting partway through a fight costs every bar in the pen, and a new player cannot weigh that. | C[85]-C[86]. | `mechanics/pen/press.ts:182` (`else pen.bars = 0`, synthesis 2.4 step 4). The note is at `words.ts:517`. |
| M4 | 2 | **What the pot pays comes off the push, and no line says so. A pot pull can burst the pen.** The chair's row read "it would push 5". It came in "for 5 of the prize, pushing 0" (C[30]). The Drain Hands came in "for 3 of the prize, pushing 4" against 2 bars, and the pen burst (C[36], C[38]). The pot's line says only "At the press it pays what a loose thing is short of its nerve, nearest first, and that thing comes in." Also, the pot and Hype both start each fight at 0, and neither line says so. A pot of 10 left at the Gym's end was gone with no line (C[119]). Hype was 2 at The Padded Cell's end and 0 at One Wish's start. | C[30], C[36]-C[38], C[45], C[119]. | `mechanics/pen/fright.ts` `pushOf` ("less what it took of the prize"). The pot and Hype lines are at `words.ts:513-514`. |
| M5 | 2 | **A held pen's cost on the next turn is not forecast, and nothing links days to the rattle.** The press line covers only this turn's press. Between turns the rattle and Cut the Bars take bars down. The Barricade read "19 against 19: it holds" (B[42]) and, at the next turn's start, "19 against 13 bars: it bursts" (B[44]): 4 bars rattled off and 2 cut. Also, each held turn chalks as many days as the bars rattled off (1 day, then 4 with a moth and a Drain Hands held; B[9], B[13]). The Door line says only "at 100 it locks by itself". | B[42]-B[44]; B[9]-B[13]. | `mechanics/pen/words.ts:500-517` (one press only). The days come from the rattle in `press.ts`, and no line says so. |
| M6 | 2 | **The Hall Monitor's Shut the Door is not explained.** His intent reads "Shut the Door: 13 damage and shuts the door" (C[86]), and nothing says what a shut door does. After his move the log says "at this press it shuts on whatever the pen holds" (C[92]), but that turn's press has already passed. The shut comes at the next press. The next screen says nothing of it until some thing is set to run in (C[97]: "the door is shut on one whatever you choose"). | C[86], C[92], C[97]; also B[111]. | `mechanics/pen/words.ts:147` (`forced`); `:496` (says it only when `inside + coming > 0`); `index.ts:351-354`. |
| M7 | 2 | **LN74 data: the last boss did not threaten either run that reached him.** Both decks were a new player's picks. B caged him on turn 3 and lost 0 health to him. C caged him on turn 2 and lost 1. Each of his moves landed under one hand's Block: 14 into 14 Block (B[161]), Seek 19, Shaken to 14, into 27 (B[175]), and 10 into 9 (C[141]). His two moths were in the pen from turn 1, so they never hit. Theory (LN86): r3's R2 set his moves for Act 2's size (14, 17, 8 twice, 13), but this pack's run ends at Act 1's boss. Shaken takes a quarter off his hits once his Fright is at half his nerve, and the scarecrow, the pot and Day One Hundred got him there by turn 1 or 2. The pen also holds his escort. Tested in the lines above: he was already Shaken for his first move in C and his second in B. LN74 welcomes an early kill only as a rare event. | B[151]-B[184], C[131]-C[151]. | `content/things.ts` (his moves); Shaken is `content/statuses.ts`. |
| M8 | 2 | **The starter's Fright cards mostly stay in the hand (LN88, LN85).** Across my three runs I played 38 of the 94 Surprises! I drew (40%) and 10 of the 27 Hellos (37%), against 52 of 56 Put Up Bars and nearly every Lean on It and Duck (`count.py` in my scratch). C[10] was a whole turn of Surprise! ×4, Hello and Dead Air, where any one of them would have burst the pen (12 bars, push 9, the guard at 11 of 14). Theory (LN86): bars are scarce and Fright is not. The bar cards' own Loud already brings things to their nerve, and a Surprise adds 6 to one thing whose nerve is 8 to 14, so after turn 1 most of a Surprise lands past the nerve, as push. Five of the starter's 11 cards are Fright. This matches `run/lab/strength.md`: Surprise! is -0.7 in the starter, worse than no card. It is tuning data, not a reason to redo the round. | Counts from the three logs; C[10]. | The starter (`content/index.ts`); Surprise's numbers. |
| M9 | 1 | **The map hides many stops, and all I entered were small fights.** At the act's start the map hid 6 stops (B) and 10 of 22 (C) as "Unknown". All 5 Unknown stops I entered were fights with one thing (The Tenant, The Prize Cupboard, The Padded Cell, One Wish twice). The "Ahead:" line says what every other kind gives and says nothing of the Unknown. LN22 asks that the kind of every stop be seen ahead, so a route can be planned. | B[18], C[18]; C[19], C[27], C[33], C[45], B[124]. | `content/map.ts:92` (`odd`: hidden, weight 5) and `content/fights.ts:9`. The Ahead line is protocol text, so that half is the chassis's (beside ask T5-unknown-passed). |
| M10 | 1 | **A dare's stakes show only after the card is played.** The card reads "A dare: the door shuts on two by the end of next turn." Its stakes show only once it is played ("Won, it pays 10 gold. Lost, a forfeit of 7 health."). Each further open dare's forfeit rises (7, 10, 13; C[118]). I played 12 dares and won all 12, 85 gold in all. Eleven were won on the turn I played them. Three dares open on one shut turn paid 20 gold at once (C[119]). This is r1 O3 again. | C[84], C[118]-C[119], B[183]-B[184]. | The dare module's card text (`mechanics/dare/`). |
| M11 | 1 | **Riled's count is not explained.** The count is the damage Riled adds, but the note says only "it hits half again as hard this turn". The rows read "has 2 Riled", "has 3 Riled" and "counts its Riled 4 / 5 by then" for one rule (A[5], A[8], C[38]). Counted's note explains its count ("lands harder by the count"); Riled's does not. | A[5], A[8], C[38]. | `content/statuses.ts:26` (the note); the count comes from `hitBonus`, half the shown hit. |
| M12 | 1 | **Dead Air is never explained.** It is in the 11-card starter, reading "Can never be removed. [cannot play: nothing plays it]". Nothing says it is the hard setting's price or why it holds a place in the hand. | First screen of every run. | Core `run/new-run.ts:101` adds `content.hardJunk` on hard; the card is at `content/index.ts:29`. The junk card's words are the core's (chassis). |

## Still open from earlier and seen again (waiting on asks)

- Fright is told as "loses N to Bleeding" on every scare (T4-fright-say).
- "+0 gold, N in all." follows every fight, and the Ahead line says "Fight, 0 gold and a card" (T4-money-words).
- A thing the press will cage "will not live to act" (C[97]), in a game whose goal is to cage, not to kill
  (LN12 (3); T4-cage-words).
- The rewards name the pot and Hype before any screen shows them: Raise the Stakes, Wait For It, Hype Man,
  Megaphone, The Unboxing and Crowd Barrier (B[17], B[31], B[49]), and The Biscuit Tin in the shop (T5-offer-gloss).
  Once the deck holds such a card, the fight screen shows "Pot: 0. ..." and "Hype: 0. ...". r3's half of the fix
  holds.
- A card never shows the number it reads: Squeeze In on an empty pen (B[160]), and Surprise! under Megaphone with
  Hype 7 still reads "Frighten it 5" (C[51]) (T5-card-now).
- "Clear the room" stands beside "The last of them are in" (T5-clear-line). The way-in line starts "the Beast:" in
  lower case (T5-wayin-case). Intents say "counts its Shaken 1 by then" (T5-status-count). One hit is told two ways
  (T5-hit-forms). Win lines have no speaker (T5-close-speaker). A Hard fight's relic offer has no way to leave it
  (T5-trophy-leave). The actions say "-> Hall Moth 3" of the lone moth, and the boss's moths are "Hall Moth 2" and
  "Hall Moth 3", with no Hall Moth 1 (T5-foe-names).
- Nan says "Take one." and offers nothing (T5-nan-take). The walked-past rooms "climb the stairs ahead of you to the
  front gate" (B[124], C[105]), and nothing comes of it (T5-walked-hard). Gus is named before he is met
  (T5-gus-early). The Barricade's close says "They've each got a cell of their own" right after one cell of three
  (B[49]; T5-barricade-close). One Wish's "something very old in a cell lined with gold" is one Drain Hands, and The
  Gym's push-ups are a Rat Swarm (T5-room-story).
- Gold went unspent: 83 and 81 at the ends of the two won runs (r1 O9).
- bold.far-stronger still reads untrusted at `ba1375752` (run/verdicts/T5.json, 1.3; T5-credit-fright).

r3's fixes that held in play: trophies show their words in the shop and on offers; held things scaring the rest has
its own line; "Nobody is behind the door, so no day is chalked."; the pot and Hype show at 0 once the deck names them;
the burst notes show and shut leaves the list with a reason; a card typed by its name alone is played.

## What play showed (the player's questions)

- **Mechanic actions.** 33 holds and 20 shuts over 20 fights. 9 bursts: 8 in run A's one loop, and 1 from a pot pull
  (C[38]). 12 dares, all won, 11 of them on the turn they were played. I played Day One Hundred once, for 11. I played Megaphone
  3 times. A pot of 20 (A Prize Nobody Asked For, doubled by The Biscuit Tin, then Raise the Stakes) brought the boss
  in for 14, pushing 24 (C[150]).
- **Surprises** (I expected one thing and the rules did another): M1 (A[4]: "pushes 3 harder"); M3 (C[86]: "Pen: 0
  bars" after a shut); M4 (C[30]: "pushing 0"); M5 (B[44]: a holding pen bursts at the next turn's start); M6 (C[92]:
  "at this press" after the press); a burst pen accepts new bars, against its note (M2).
- **Turns where one choice was plainly the only one.** Put bars up before any Fright: every won fight went that way.
  Hold, not shut, while bars are still standing (M3). Play a dare on the turn you shut (M10). Leave the Surprises! in
  hand once a pen is near its bars (C[10]).
- **Rules read twice.** "comes in at the press for 3 of the prize, pushing 4" (M4). The One with the High Ceiling's
  offer: "what the bars cannot hold stays in, keeps its moves and rattles twice as hard. A pen short of what it holds
  cannot be shut, and when its last bar is gone, everything in it walks out at its nerve" (B[120]). The Tally Stick:
  "Each thing you shut in chalks days on the door", when a shut empties the pen.
- **Forks, from play.**
  - *burst* (closed on stays): a burst costs as much as the thing is past its nerve. In C, a thing that burst at 0
    past its nerve cost one turn (C[38]). In A, 3 past and things near their nerve cost the run. Stays keeps the swing
    the owner wants. A new player can see it coming only once M1 is on the screen.
  - *hidden*: I met no hider.
  - *dare*: all 12 dares I played were free gold on a shut turn (r1 O3). This arm makes a dare bonus gold, not a
    risk.
  - *rattle*: Safe 1, Euclid 2 and Keter 4 set the bars lost and the days chalked on each held turn (M5).
  - *strain*: I played the whole hand except the Fright cards (M8).
  - *hundred-days* (open, count-up): the most days on a door was 20. Neither arm touched a fight.
  - *megaphone*: on things of nerve 8 to 14 it only pushed them past their nerve. Against the Hall Monitor (nerve 38)
    one Surprise! did 13 (C[82]).

## Lines this stage carries

- **L11**: the referee's to settle. My fork readings are above.
- **LN70**: no card carried a deck in my play. The gate reads untrusted (T5-credit-fright). Steel Bars leads the
  measure in the starter at 1.3 times the next, and I met it once.
- **LN74**: the boss acted on every one of his turns and never idled, but he cost 0 and 1 health (M7).
- **LN75, LN79, LN81, LN88**: I met no dud offered to me, except as M8 says of the starter's own Fright cards. Day One
  Hundred sat in hand 5 of 6 draws while the days were low. Squeeze In does nothing on an empty pen.
- **LN85, LN86**: each finding names its cause in the code, which I read after play. M1, M7 and M8 each carry a theory
  and the lines or counts that test it.
- **LN90**: not mine. I read no reference player.
- **P17**: below.

## Late notes

I read LN6 to LN42 (37 rows) at the start, at each addition to my notes, and before finishing. LN42 was already in the
file at my first read. No row was added while I worked.

## Done, and open

Done: three runs on Hard, playing blind. I lost one, on fight 1, to a burst loop, and won two. I wrote 12 findings,
each with where it shows, how to see it again and its cause in the code. I checked the earlier items again and named
their asks.

Open: M1 to M12 are for the fixer. M9's Ahead line and M12's junk words belong to the chassis, so the fixer files
those as asks. The items waiting on asks are listed above. I have no reading of a hider, the Porter, a locked door, a
pen short under the High Ceiling, or Indoor Voice, because none of them came up in play.
