# T5 r7 p0: looker-first-timer

Seat: the looker of T5 round 7, lens "a first-time player who has read nothing". Game: beast, the cage module of
T3 r5, through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, clean at
`a56ded4aa`). While I played I read only the screens. After each run I read the code to find each finding's cause. I
changed no code, filed no ask and did not run the gate.

## What was played

| Run | Seed | Setting | End | Log lines | Fights | Doors held | Bursts | Dares won / lost |
|---|---|---|---|---|---|---|---|---|
| 1 | 7101 | Hard | won: the Counting Man caged on turn 5; 26/70 health | 125 | 8 | 5 (16, 4, 2, 6, 0 health) | 0 | 0 / 0 |
| 2 | 7202 | Hard | lost at the Counting Man, turn 4 | 138 | 9 | 0 | 1 (the boss) | 4 / 0 |
| 3 | 7303 | Regular | won: the Counting Man caged on turn 5; 18/70 health | 128 | 9 | 3 | 1 | 0 / 0 |

Session folders: `yard-trunk-lanes/beast/scratch/T5/r7/p0/looker-first-timer/run1`, `run2`, `run3` (`run1-read` is a
copy used to see what the rest stop's "read" does). Below, 1[N], 2[N] and 3[N] mean the driver's line `[N]` in that
run. My notes are in `run/notes/T5-r7p0-looker-first-timer.md`. Paths are in `yard/games/beast/` unless named.

Run 1 took the plain cards, Party Popper and The Bullhorn. Run 2 took the Show (The Biscuit Tin, Crowd Barrier, The
Unboxing, Cool Down), Slam the Door, Earplugs and Last to Leave. Run 3 took The Old Padlock, Found You!, Mixed
Company, Mixed Bag, Spare Key and Everybody Back In. I was offered no A Hundred Days, Air Horn or Wall of Sound, so I
never saw the days on a door or the big noise.

## Can a person who has read nothing play Act 1 through? (LN163)

Yes, in the text game, but by watching, not by being told. I won two runs of three on my first sight of the module,
one on Hard. The loss was mine: I spent 23 health at a Hard fight and 6 more at Cell Nine, and reached the boss's
fourth turn at 10 health with no Block in hand. The screen gave me every number I needed to see that coming.

What I learned only by watching it happen: Loud lands on every thing, its target and the caged too (1[1]); a thing
runs into the cage at its nerve (1[7]); Fright past the nerve adds push (1[8]); the door shuts by itself at the turn's
end; a door takes every bar (1[21]: 18 bars, then "Cage: empty, 0 bars up."); a burst lets a thing out at half its
nerve (2[138]). What I never learned from a screen: that a cell pays prize money by the square of its head count, and
what the run line's "cells 14, the biggest of three" is for. I found both in the code.

No fight trapped me. The boss threatens on every turn: his Counted rose by one each turn (hits of 6, 9, 12, 17, 24).

## First-timer readings (LN185 (3), LN172)

Before reading any rule, from the first screen (1[0]), and again after run 1. The screen's own words are quoted.

| Count | Before | After a run | Words that told me |
|---|---|---|---|
| bars | They hold the cage, and a thing in it pushes against them. Want more to hold more. | Right, and more: they stay up while the cage is empty, and a door takes all of them. | "Put up 6 bars"; "Cage: Hall Moth, pushing 4 against 12 bars." No line says a door takes the bars. |
| Fright | At its nerve, something happens. The row shows it twice: "nerve left 10/10" and "Fright 0 of nerve 10". | At its nerve a thing runs in. Past it, each point pushes one harder. Want it exactly at the nerve. | The log: "Hall Moth runs into the cage." and "takes 2 Fright past its nerve, and pushes 2 harder in the cage." |
| Hype | Not on the first screen. Hype Man's "Gain 5 Hype" meant nothing. | Nothing by itself. Cool Down, Crowd Barrier and The Unboxing turn it into Block, bars and Fright. It lasts the fight. | "Hype: 5." shows only once a card that reads it is in the deck (1[47]). Before that, "You gain 5 Hype, to 5." and then no line. |
| the pot | Not on any screen. | Not in this build. | None. |
| the days on the door | Not on any screen. | Not seen in three runs: only A Hundred Days writes them, and it is rare. | None. |
| push | "in the cage it would push 4": the threat once caged. | The thing's own push plus its panic, against the bars at the turn's end. | "pushing 20 against 12 bars: 8 short." |
| panic | Not on any screen. | It is "Fright past its nerve". The word shows only on a card (Reaction Shot, 1[41]). | None on a screen. |
| Cornered, Counted | Not on the first screen. | Clear from their notes. | "Note: Cornered: ... each of its hits lands half again as hard for each time"; "Note: Counted: every hit lands harder by the count". |
| prize money from a door | Not on any screen. | Found in the code: each cell pays the square of its head count (doors of 3, 1+2, 1+1, 1 and 1+2 paid 9, 5, 2, 1 and 5 in run 1). | None. |
| cells (run line) | Not on the first screen. | No idea what it does. No card or trophy reads it. | "cells 8, the biggest of three". |

## Findings for the fixer, worst first

Nothing here stops a player going on. Each finding says what a first-time player meets, where, how to see it again,
and its cause.

| # | Worst | Finding | Seen / repro | Cause |
|---|---|---|---|---|
| F1 | 2 | **A door takes every bar, and no line says so.** The end-of-turn line reads "the door shuts on one". On the next screen the bars are 0. Run 1 put 16 bars on a chair that pushed 3 (1[56]-1[63]) and 10 on a moth that pushed 4 (1[83]-1[86]). Only The Old Padlock's line hints at the rule ("leaves the bars it does not need", 3[20]). The cell-bars fork closed on "every" because "timing the bars to the run-in turn is the decision a fight turns on", and the screen never names that decision. r4's M3 said the same of the pen; the cage keeps the fault. | 1[19]-1[21]; repro: seed 7101 Hard, play to 1[20], end the turn, read "Cage: empty, 0 bars up." | `mechanics/cage/words.ts:630` (the shut line leaves out the bars it takes). The rule is in `CAGE_RULES` `cage.door` (`words.ts:298`), which no screen of the text game prints. |
| F2 | 2 | **A cell pays prize money by the square of its head count, and no line says so.** Fights paid +9, +5, +2, +1, +5 and +9 in run 1, with no reason given. The size of a door is the reason to put several things in one cage, and a new player cannot see it. Mixed Bag ("A cell of two classes or more pays double") is the only text that hints that a cell pays at all. | 1[11], 1[24], 1[41], 1[55], 1[68], 1[79]. | `mechanics/cage/index.ts:154-155` pays it; `CAGE_RULES` `cage.win` (`words.ts:308`) says it, but no screen prints it. Neither the shut line nor the reward line names the pay. |
| F3 | 2 | **Hype is gained and then hidden while no card in the deck reads it.** Hype Man on the first reward and The Biscuit Tin in Nan's first choice both make Hype. "You gain 5 Hype, to 5." then appears on no screen, and nothing says what Hype does, until a reader is in the deck. Run 2 took the Tin on day 1. Its 3 Hype a fight showed nowhere for two fights, until Crowd Barrier was bought (2[14]-2[44]). LN175 says Hype is understood as built, but the owner played a build that showed it. | 1[15]; 2[14]-2[44]. | `mechanics/cage/words.ts:578` (`hype` is null unless the deck holds a reader), from T5 r6's F2. |
| F4 | 2 | **The run line's "cells N, the biggest of M" has no job a player can find.** It grows after every door. No card, trophy or screen says what it is for, and nothing in play reads it. LN172 asks that every count shown be one a person can explain after a run. | Every run line from 1[11] on. | `mechanics/cage/words.ts:650-655` (`carriedText`); the run's cells are read only by `value.ts:180` and the display. |
| F5 | 2 | **When a hold would end the run, the hold is not offered, and the screen does not say why.** At 10 health with the Counting Man 10 bars short, the only end-turn action was "the cage bursts (1 gets out)" (2[137]). The burst then let him out at half his nerve with Cornered +7, and he hit for 24 (2[138]). A player who held a door for 16 earlier in the run cannot tell why the choice is gone. | 2[133]-2[138]; repro: seed 7202 Hard, replay to 2[137]. | `mechanics/cage/words.ts:633` (when `door.hold` is null it prints the burst alone); the rule is in `CAGE_RULES` `cage.short` (`words.ts:301`). |
| F6 | 1 | **The cage's own lines drop a twin's number once the other twin is shut.** At the boss the Enemies list says "Hall Moth 3" and the cage list says "Hall Moth (Safe)" (1[99]). In Two Chairs, "Office Chair runs into the cage." while Office Chair 1 was already shut in (2[37]). Ask T5-foe-names closed this for the chassis's lines. | 1[99]; 2[37]. | `mechanics/cage/words.ts:379-386` (`thingName` counts twins only among the enemies left on the board). |
| F7 | 1 | **A Hard fight's trophy offer cannot be left.** "Choose a trophy:" offers two and no leave (2[84]). Stores say "Take it, or leave it:". Ask T5-trophy-leave was answered with core's `content.leaveRelics: "any"`, which beast's content does not set. LN321: an offer a strong player sometimes refuses is a good choice to keep. | 2[84]. | `content/index.ts` (no `leaveRelics`); core `packages/core/src/content.ts:994`. |
| F8 | 1 | **The rest stop's second action is "read".** The map says "Rest, heal 21 at most, or make 1 card better". The actions are "rest" and "read", and nothing ties "read" to making a card better. | 1[81]. | `content/index.ts:196-197` (`dayOffName` and `dayOffAction` give study "Read" and "read"). |
| F9 | 1 | **"panic", "class" and "status" are card words that no screen names.** Reaction Shot says "the panic in the cage" (1[41]); the screen says "2 past it". Mixed Company and Mixed Bag say "class"; the screen shows "(Safe)", "(Euclid)" and "(Keter)" in brackets and never calls them classes. Never Seen Anything Like It counts "each different status on it"; the screen calls Cornered, Counted and Starstruck notes. | 1[41]; 3[50]; 2[27]. | `mechanics/cage/words.ts:167` (Reaction Shot), `:131` (Never Seen), `:613-616` (`thingLine`: "N past it", the class in brackets). |
| F10 | 1 | **One count told two ways on one screen.** The chassis's row says "nerve left 2/8" and the cage's row says "Fright 6 of nerve 8" for the same thing at the same moment (1[1]). The first screen asks a new player to read both. | Every fight screen. | `mechanics/cage/words.ts:609-610` (the comment says the chassis's row shows the nerve left). |
| F11 | 1 | **The log says a thing pushes harder in the cage before it runs in.** "Drain Hands 1 takes 2 Fright past its nerve, and pushes 2 harder in the cage." comes before "Drain Hands 1 runs into the cage." (1[8], 1[16], 1[27]). | 1[8]. | `mechanics/cage/words.ts:349` (`panicked`), narrated before `ran` by the rules' event order. |
| F12 | 1 | **Starstruck's words say "its next hit", and it softens the whole move.** Selfie made Drain Hands' "Grab 3x2" into "Grab 2x2", and both hits landed at 2 (3[57]). | 3[56]-3[57]. | `content/statuses.ts:48` and `mechanics/cage/words.ts:123` ("its next hit"). |
| F13 | 1 | **Slam the Door's upgrade only lowers its Loud, from 3 to 2.** A new player reads "+" with a smaller number as worse. A lower Loud after a door can be the better card, but nothing says so. | 2[46] (the read list). | `mechanics/cage/cards.ts:113` (`upgraded: face(2, ...)`). |
| F14 | 1 | **Cornered's number changes with no event.** At the burst the log said "Hall Moth has Cornered +2" (3[44]). On the next screen its row said "Cornered +3" and "It got out once." (the number is the hit it adds, half of each move's base hit: Batter 4, then Dive at the Light 6). A count that moves by itself is hard to explain after a run (LN172). r4's M11 said this of Riled. | 3[44]-3[45]. | `content/statuses.ts` (Cornered's count is the hit bonus). |
| F15 | 1 | **The burst's cost is said only after it happens.** The forecast says "the cage bursts (1 gets out)". That a thing gets out at half its nerve shows only in the log afterwards: "The Counting Man gets back 38 nerve, to 38." (2[138]). The intents' Cornered numbers do show before. | 2[137]-2[138]; 3[44]. | `mechanics/cage/words.ts:632`. |

Two more lines belong to the chassis, so the fixer files each as an ask (LN41):

- The pile line says "Exhausted: 1" (2[26]), and the card says "Used up" (LN356 states exhaust "Used up").
  Cause: `packages/protocol/src/text.ts:366` prints a fixed "Exhausted".
- Removing a card ends the shop visit with no warning (1[46], 3[74]). I could not buy after removing, and nothing
  said so. Cause: core's shop.

## Seen again, waiting on open asks

- No introduction: the run opens on a fight. "Nan never takes it out" (Buffering, 1[0]) and "That was the Porter at
  your door" come before she is met (T5-text-intro).
- Nan's three things are offered under "Nan has kept these for sixty years. Take one:" and "Take a trophy, or leave
  them:" (two headers). Her scene, which ends "Take one.", is told on the next screen, after the choice (1[13],
  2[14]; T4-nan-order).
- "Ruth! You came back." meets Ruth cold (1[25]; T7-ruth-cold). "Gus is back in his locker" (1[68]; T5-gus-early).
- Room lines name what the room does not hold: The Coat Rack (2[15]), The Tenant (3[14]-3[22]: "he waved" when a
  Hall Moth was caged), One Wish (1[47]-1[55]), Cell Nine's "The Counting Man. Do not hide from it." over rats
  (1[82]) (T5-room-story, T7-tenant-moth, T7-room-lines, T7-cell-nine-line).
- A walked-past Hard room "climbs the stairs ahead of you to the front gate" (1[70], 1[72], 1[81]). Nothing comes of
  it: the boss held the Counting Man and two Hall Moths in all three runs, whether I passed three Hard rooms, two or
  one. The map does not say before the step that passing one has a cost (T5-walked-hard).
- "Incoming: 20, 15 after Block" counts the burst's Cornered hits while a hold for 4 is on offer, and does not say it
  assumes the burst (3[5]; T4-incoming-hold).
- A card never shows the number it reads now: The Unboxing at Hype 5 read "Frighten a thing 6, and 3 more for each
  Hype" (the hand after 2[108]) (T5-card-now). Rewards name Hype before any screen shows it (1[11]; T5-offer-gloss).
- The boss's moths are "Hall Moth 2" and "Hall Moth 3", with no Hall Moth 1, because the number is the slot (1[94]).
  The chassis numbers foes this way (T5-foe-names, closed).

## Forks (read from my play only)

All seven forks closed in round 5 (`bible/forks.json`). My play agrees with each closed arm. I add one caution.

- door-price, two-a-bar: I held doors for 16, 4, 2 and 6 health in run 1, each a priced choice. Holding was always
  worth reading.
- cell-bars, every: the decision is real (Slam the Door spent 18 bars on one chair, 2[37]), but see F1. A first-time
  player does not know the decision exists until the bars vanish. The arm stands. The screen must say it.
- hype-rule, named: Hype paid only through readers, and a reader made it large (The Unboxing for 21 Fright at Hype 5,
  2[111]). F3 is the cost of "named" for a first-timer.
- push, third: the boss pushed 23 against 24 bars in run 1. That is reachable in one turn.
- left, nothing: no line let me wait safely. Loose things hit every turn (5 to 19), and the boss's Counted rose
  every turn. The door shuts by itself at the turn's end, so I could never keep things in the cage across turns.
- draw-back, put-back: I did not play Read Me the Rules.
- gate, as-decided: the boss threatened me on every turn in all three runs.

## Late notes placed at T5

- LN37, LN42, LN250-LN253: tuning data for the fixer. From my play: The Unboxing with Hype carried Cell Nine on Hard
  (2[111]). Everybody Back In chained three run-ins in one card (3[99]). Take Cover was one card among many. I met no
  A Hundred Days.
- LN41: I filed no ask. The two chassis lines above are for the fixer to file.
- LN254: an ordinary room's slow turn cost a steady 5 to 12 health in my runs, and the boss's cost rose.
- LN255: the shop offers to remove every starter copy and keeps only the last ("Never your last Put Up Bars, Duck or
  Hello, Everybody!", 1[43]).
- LN354: the dares' stakes were clear on the screen ("Dare met: it pays 10 prize money as the turn ends.", 2[59]).

## Done, and what is open

Done: three whole runs (Hard won, Hard lost, Regular won), the LN185 readings before and after a run, fifteen
findings with causes, and the forks read against my play.

Open: F1 to F15 for the fixer, each needing a test from the fixer. The two chassis lines need asks. The waiting items
above stand on their asks. I did not see the days on a door, the big noise, a hider's reveal by Loud, or Indoor
Voice.
