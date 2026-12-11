# T5 r2 p0: looker-first-timer

Seat: the looker of T5 round 2, lens "a first-time player who has read nothing". Game: beast (Everybody Back In), the
draft pack, Hard, through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`,
clean at `653c1d7a4`). I read no rule before or during play: only the screens. I read the manual and the code after
play, only to find where each finding comes from. I changed no code and filed no ask.

## What was played

| Run | Seed (dev pool) | End | Log lines | Fights | Holds / shuts | Bursts | Dares won / lost |
|---|---|---|---|---|---|---|---|
| A | 1005043 (index 720) | won: the Counting Man caged on turn 3; 52/70 nerve, 58 gold unspent | 145 | 9 | 12 / 10 | 1 | 9 / 0 |
| B | 1005050 (index 721) | won: the Counting Man caged on turn 3, through the pot; 42/70, 109 gold unspent | 153 | 10 | 10 / 10 | 0 | 7 / 1 (on purpose) |
| C | 1005057 (index 722) | stopped after 7 fights, at the Hall Monitor's relic; 42/70 | 97 | 7 | 8 / 7 | 0 | 6 / 1 (on purpose) |

Session folders: `yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-first-timer/run-<seed>/`. Line numbers below are the
driver's `[N]`, written A[N], B[N], C[N]. Every log replays (`session summary` reads run B whole; r1's F1 holds). The turn
notes are in `run/notes/T5-r2p0-looker-first-timer.md`. No hider was dealt in three runs (coat_rack and crates never
came), so the hidden fork has no reading from me.

## Findings for the fixer, worst first

Each is what a first-timer meets, where it shows, how to see it again, and its cause in the code.

| # | Worst | Finding | Seen | Cause |
|---|---|---|---|---|
| L1 | 3 | **No card can be aimed at a loose thing at its nerve, and nothing says so.** Surprise!, Room for One More and Never Seen leave the action list while the thing is still loose. The hand reads "it needs a target, and none can be aimed at now" with a target on screen. Room for One More's bars are lost with it. The manual's rules ("every rule") do not have it either; only synthesis 2.1's "As built" note does. | A[13]-[15]: Hall Moth 3 loose at Fright 8 of 8, both Surprises unplayable. | core `engine/encounter.ts:405` `aimable` (hp > 0 under staysAtZero) and `:224` the reason; no line in the pen's rules (`mechanics/pen/index.ts` rules list). |
| L2 | 3 | **The Counting Man hits less each turn (LN74).** His moves are Ready or Not 20, Seek 10, Peek 6x2. From turn 2 he is Shaken, so they land at 15 or 20, then 7, then 4x2. Both blind runs caged him on turn 3. He took 10 nerve in run A and 9 in run B. The owner wants him to start at once and then ramp up; he starts at once and then winds down. Outside my lens, but play showed it twice. | A[121]-[145], B[127]-[153]. | `content/things.ts` `counting` (r1 F3's move order). |
| L3 | 2 | **Fright past a thing's nerve is never told.** A Loud card on a thing at its nerve prints no line, but its push goes up 1 for each point. Panic is what bursts a pen. | A[14]-[15]: Put Up Bars x2 take Hall Moth 3 from 8 to 10, push 6 to 8, no line. A[7], A[80]-[81] the same. | `mechanics/pen/fright.ts:18-19`: `pen.past` is raised with no `emit`. |
| L4 | 2 | **Shut is offered on a pen the forecast says bursts, and it does what hold does.** A new player picks "shut the door" to stop the burst. r1's F4 removed shut only under the Ceiling. | A[64]-[65]: "the push will be 9 against 8 bars: it bursts", shut offered and taken, the pen burst. | `mechanics/pen/index.ts` `endTurn.menu` (shut unless `shortAtPress`); `press.ts` step (4) makes a short shut a hold or burst. |
| L5 | 2 | **The Hall Monitor's Shut the Door happens with no line.** The log says only "you take 13". The next screen says "the door is shut on one whatever you choose" and offers shut alone. Nothing says who shut it. Cut the Bars was given a line in r1 (F9); this move was not. | Copy of run C at C[91], then `play Surprise! #2 -> The Hall Monitor 1; play Lean on It #7; play Duck #9; play Last to Leave #12; End turn: hold the door`. | `mechanics/pen/index.ts:293`: `shut` sets `forcedShut` with no `emit` (`cut` emits). |
| L6 | 2 | **The Shaken note reads against the row beside it.** The row shows nerve left ("Hall Moth 1: nerve 1/8, Shaken 1"). The note says "at half its nerve or more". The moths at "nerve 6/8" are not Shaken and the one at "1/8" is. | A[4] onward; B[44] "Night Guard 3: nerve 6/14 … Shaken 1". | `content/statuses.ts:24` note, the pen's rule (`index.ts:201`), and the core's health row. |
| L7 | 2 | **One reason heads the whole hand.** "Hand (it needs a target, and none can be aimed at now):" sits over Wait For It, Lights Out and Megaphone, which can be played, and over Dead Air, which has its own reason. It reads as if no card can be played. | A[54], A[118], A[144]. | `packages/protocol/src/text.ts:313` `sharedReason`, written for a game where every card is refused for one reason. |
| L8 | 2 | **A Hard room walked past names a room the map never named, and promises what never comes.** The line "Side by Side, loose ahead: you walked past Side by Side, and what was in it climbs the stairs ahead of you to the front gate" has no full stop. The map showed only "7a Hard fight" and gives the name only after the room is passed. No thing came in this pack. The map never says that passing a Hard room does anything (LN22). | A[71], A[91], B[93]. | `content/fights.ts:157-159`; `content/map.ts` `PLAN.passed`. r1 says the gate that reads the flag is A4's. |
| L9 | 2 | **Under Everybody Back In a row's Fright and its push disagree.** "Drain Hands 2: Fright 8 of nerve 10; pushes 11; runs in at the press". "Hall Moth 3: Fright 10 of nerve 8, 2 past it; pushes 10". The press's chain Fright is in the push but not in the Fright or in "past it". | B[57], B[137]. | `mechanics/pen/words.ts` `penView`: Fright and panic are read before the dry press, push after it. |
| L10 | 2 | **The pot is never explained, and it rarely gets filled.** "Pot: 0" is on every screen. What it does shows only once it covers a thing: "pushes 0; comes in at the press for the prize, taking 6". Nothing says why the push drops. Only A Prize Nobody Asked For fills it. Over three runs it was offered once. Raise the Stakes was offered 5 times and You Haven't Heard the Prize! twice, and both read a pot that nothing filled. Raise the Stakes at 0 prints no line. | B[129], B[148]; offers across A, B, C. | `mechanics/pen/words.ts` (the pot's line); the pack's reward pool for the pot group. |
| L11 | 2 | **Hold and shut never say what they do.** The first choice of every fight is "End turn: hold the door" or "shut the door". Nothing on screen says that shut makes one cell paid by its head count squared, or that hold keeps the things in while they rattle and frighten the loose ones. "+9 gold" after a shut is not explained. The classes Safe, Euclid and Keter are never explained either. | Every fight; A[16] "+9 gold, 29 in all." | `mechanics/pen/words.ts` `doorName`; the pay line. Partly ask T4-door-heads. |
| L12 | 1 | **Riled has a note that never shows.** It lasts only through the things' turn. The player sees only "(counts its Riled 5 by then)" in an intent. The log says "has 2 Riled", then "has 1 Riled", then "has no Riled" for an effect that lasts one turn. | A[65]. | `content/statuses.ts:25` (`ticks: "sideEnd"`). |
| L13 | 1 | **Two kinds of day on one screen.** The header says "Act 1, day 1" (the run). The log says "Day two." / "Day four." (the door's chalk). | A[9], A[13]. | `mechanics/pen/words.ts:131`. |
| L14 | 1 | **Scene lines show an internal key, and the Beast is not named in them.** Every scene line starts with "[scene/a1-call]". In scenes the Beast has no name: "the Director: “… If you are not in one, I'm sorry.” Ruth! You came back." In fights he is "the Beast:". | A[0], A[28], A[105]. | `content/map.ts:42` (panel `scene/${key}`), `protocol/src/text.ts:490`, `endingLine` (`narrated`). |
| L15 | 1 | **Win lines that contradict the play or name someone never met.** The Barricade's close says "They've each got a cell of their own" right after one door shut on three as one cell (cells 3 to 4). "Gus is back in his locker" is the first time Gus is named: his introduction is in the scene's after-the-fight lines, which never show. The Tenant is a man in the scene and a moth in the fight (O13). | B[50], A[69], A[18]. | `bible/story.ts:239`; `content/map.ts` `beforeTheFight` drops the after-the-fight lines (`story.ts:179-186`). |
| L16 | 1 | **A dare's forfeit names no unit until it lands.** The screen says "Lost, a forfeit of 7". When it lands: "You take 7 (not an attack)". The manual says "7 health". | B[148]. | The dare's words. |
| L17 | 1 | **A lone thing has two names.** It is "Night Guard" in Enemies and "Night Guard 3" in the pen rows and the actions. | A[43], A[58]. | `mechanics/pen/words.ts` `thingName` (slot number) against the core's enemy name. |
| L18 | 1 | **The shop is "Shop" on the map and "leave the hatch" in its own action.** Nothing on screen names a hatch. | A[85]. | The shop's leave word. |
| L19 | 1 | **Hype is gained and spent in silence.** Wait For It's "Gain 2 Hype" prints no line. Megaphone's Hype Fright prints a bare "loses 2 to Bleeding" before the card's own 5. Hype does nothing a new player can see until Megaphone or The Unboxing. | A[32], A[96]. | The pen's Hype words. |
| L20 | 1 | **"The last of them are in" depends on the fight's tier, not on arrivals.** It shows in normal fights only, so in Hard and boss fights its absence reads as "more to come", and nothing comes. "In" also reads as "in the pen". | A[71], A[121]. | core `observe.ts` `fightThroughView` (`tier !== "normal"`). |

## Still open from earlier and seen again (waiting on asks or later stages)

- Relics show no words on the offer and in `show --all` ("The Bullhorn: "). Ask T4-relic-words. I made three relic picks blind, from four offers.
- Fright is told as "loses 5 to Bleeding". Ask T4-fright-say. The same cause makes `bold.far-stronger` read the
  starter's work as untrusted: 100% of the health the starter takes is credited to "a status's ticks", not to a card
  (`run/verdicts/T5.json`).
- "+0 gold" after every fight, "Fight, 0 gold and a card" on the plan, "make 1 cards better". Ask T4-money-words.
- The Beast's health is "nerve", the same word as his things'. Ask T4-hero-health.
- "End turn: shut the door" with no head count. Ask T4-door-heads.
- A held guard behind a door the Hall Monitor shut: "does nothing now: it will not live to act". Ask T4-cage-words.
- Nan: "I've kept these for sixty years. Take one." Nothing is offered (r1 O2, A4).
- The Counting Man's own lines ("Ninety-nine.", "No. You're meant to hide.") and Cell Nine's close "Ninety." never
  show (`content/fights.ts:114`: A1's to place).
- A dare played on the turn you shut is won at once. Two dares on one shut paid 15 gold (C[74]); r1 O3.

## What play showed (the player's questions)

- **Mechanic actions:** 30 holds and 27 shuts over 26 fights; 1 burst; 22 dares won and 2 lost, both on purpose; 1 thing
  brought in by the pot; the most days on a door 4 (6 on a probe copy). 0 locks, 0 hiders.
- **Surprises** (expected one thing, got another): L1 (A[13]), L3 (A[15]), L4 (A[65]), L5, L9 (B[57]), the scarecrow
  ("Hall Moth 3 loses 2 to Bleeding." at turn start with no cause, A[9]), the pot's "pushes 0" (B[129]), and both of a
  shut turn's dares paying (A[41]).
- **Turns where one choice was plainly the only one:** a dare card on any turn you shut (A[40], C[74]); Hello,
  Everybody! when a thing is 4 short of its nerve and the bars cover it; shut whenever a dare falls due.
- **Rules read twice:** the Shaken note (L6); "comes in at the press for the prize, taking 6" with "pushes 0" (L10);
  the Everybody Back In rows (L9); "The last of them are in" (L20).
- **Forks, from play:** hundred-days (open, count-up): no door passed 6 days, so neither the lock nor a bar for each ten
  days touched a fight, and play cannot tell the arms apart. "At 100 it locks by itself" reads as flavour to a new
  player. Burst (stays): my one burst kept Drain Hands' Fright, it ran straight back in, and I caged it the next turn
  (A[65]-[69]). Stays reads clearly. Strain: I kept a card in hand on most turns, as decided. Rattle: Safe 1 and Euclid
  2 shaped every hold, as decided. Dare: free on a shut turn; play favours an arm with risk (r1 O3). Megaphone: one
  fight, +2 an aimed card. Hidden: no hider met.

## Lines this stage carries

- **L11**: the referee's to settle; my fork readings are above.
- **LN70**: no card read far stronger in play. Last to Leave pays its dare free on every shut turn (r1 O3). The gate
  check's own reading is untrusted (above, T4-fright-say).
- **LN74**: L2.
- **LN75, LN79, LN81, LN88**: no dud card was met. Gold went unspent: 58 and 109 gold at the ends of the two whole
  runs (r1 O9).
- **LN85, LN86**: each finding names its cause in the code, read after play.
- **LN90**: not mine: I read no reference player.
- **P17**: below.

## Late notes

LN6 to LN40, 35 rows, read at the start, at each notes append and before finishing; none was added while I worked.

## Done, and open

Done: three blind runs on Hard (two won whole, one stopped after 7 fights). Twenty findings, each with where it shows,
how to see it again and its cause in the code. The earlier items I saw again, with their asks.

Open: L1 to L20 for the fixer. The ask-bound and later-stage items above. No reading of the hidden fork (no hider
dealt). No reading of the Porter or of a locked door (not met).
