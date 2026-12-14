# T5 r8 p0: looker-first-timer

Seat: the looker of T5 round 8, lens "a first-time player who has read nothing". Game: beast, the cage module,
played through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, head
`bd7a3607b`, which holds round 7's fixes in checkpoint `702d15283`). While I played I read only the screens. After the
runs I read the code to find each finding's cause. I changed no code, filed no ask and did not run the gate.

## What was played

| Run | Seed (dev) | Setting | End | Log lines | Fights | Doors held | Bursts | Dares won / lost |
|---|---|---|---|---|---|---|---|---|
| 1 | 1004903 | Hard | won: the Counting Man caged on turn 5; 22/70 health | 134 | 9 | 1 (6 health) | 0 | 1 / 0 |
| 2 | 1005603 | Hard | lost at the Counting Man, turn 4 | 125 | 9 | 2 (10, 4) | 1 (on purpose) | 3 / 0 |
| 3 | 1006303 | Regular | won: the Counting Man caged on turn 5; 18/70 health | 125 | 9 | 2 (10, 6) | 0 | 0 / 0 |

Session folders: `yard-trunk-lanes/beast/scratch/T5/r8/p0/looker-first-timer/run1`, `run2`, `run3`. Below, 1[N],
2[N] and 3[N] mean the driver's line `[N]` in that run. Paths are in `yard/games/beast/` unless named.

- Run 1 took The Biscuit Tin, The Big Reveal, Hype Man, Crowd Barrier and Megaphone (Hype), and a dare with Double or
  Nothing.
- Run 2 took The Old Padlock, Encore, Make Some Noise!, Double Up, Double Dare, Indoor Voice and Earplugs.
- Run 3 took Party Popper, The Bullhorn, Rattle the Bars, You Won a House!, Steel Bars and two Lean cards.

I was offered no A Hundred Days, Air Horn or Wall of Sound in three runs, so I never saw the days on a door or the big
noise.

## Can a person who has read nothing play Act 1 through?

Yes. The cage reads better than in round 7. A door now says it takes the bars, a cell says why it pays, and the Tin
says its Hype has no reader yet. I won on Hard and on Regular, and lost one Hard run at the boss. The loss was my
play: the Hall Monitor cost 27 health, and Cell Nine started with no bars in hand.

What I still learned only by watching:

- that a burst takes every bar (2[20]);
- that a Cornered number changes with the move;
- that "Note: Cornered: it got out of your cage" can show before anything got out.

No fight trapped me. The boss threatened on every turn, and his Counted rose even on the turn You Won a House! took his
move (3[107]-3[110]).

## First-timer readings (LN172, LN175)

Before reading any rule, from the first screen (1[0]), and again after each run. The screen's own words are quoted.

| Count | Before | After the runs | Words that told me |
|---|---|---|---|
| bars | They hold the cage, and a thing in it pushes against them. Want more to hold more. | They stay up while the cage is empty. A door takes every bar, so I do not build more than the push I will shut on. A burst takes them all too, and no line says so. | "Put up 6 bars"; "End of turn: the door shuts on two, and the cell takes every bar."; "The cell takes 12 bars." |
| Fright | At its nerve something happens. One count is shown three ways: "nerve left 14/14", "Fright 0 of nerve 14", and in the log "loses 5 nerve to Surprise!". | At its nerve a thing runs in. Past it is panic, and panic is push. Duck takes the panic off. | "takes 1 Fright past its nerve: 1 panic."; "Fright 10 of nerve 8, panic 2; in the cage, pushing 6." |
| Hype | Not on the first screen. Nan's Tin offers "3 Hype" before any screen shows it. | Fuel that some cards read or spend (The Big Reveal, Crowd Barrier, Megaphone, The Unboxing). It lasts the fight. Understood, as LN175 says. | "No card in your deck reads Hype yet." (1[13]); "Hype: 8."; "You spend 8 Hype." |
| the pot | Not on any screen. | Not in this build: the cage keeps no pot count. | None. |
| the days on the door | Not on any screen. | Not a count in this build. A Hundred Days writes "with N days on the door" as a joke (`cage/words.ts:334`). Win lines say "a chalk mark on the door for each of them". | None. |
| push | "in the cage it would push 5" | A thing's own push plus its panic, against the bars at the turn's end. | "pushing 14 against 18 bars" |
| Cornered | Not on the first screen. | It got out once, and it hits half again as hard. Its number changes with each move. | "Note: Cornered: ..." (shown before any burst too, 2[19]) |
| Counted | Not on the first screen. | The boss's hits grow by one each turn, for good. | "Note: Counted: every hit lands harder by the count, which never comes down" |
| dares | Double or Nothing named "a dare" before I had seen one. | Clear once open: what wins it, what it pays, and what this turn's door does to it. | "Dare: the next door shuts on three or more. Won, it pays 30 prize money. ... The door at this turn's end wins it." |
| cells (run line) | Not on the first screen. | No job I can find. | "12 cells, the biggest of three things" |

## Round 7's fixes, as a first-timer meets them

These work: F1 (a door takes the bars, 1[9]), F2 (cells pay the square, 1[10]), F3 (the Tin's Hype with no reader, 1[13]),
F7 (a Hard fight's trophy can be left, 1[83]), F8 ("read: make a card better"), F9 ("panic 2",
"(class Euclid)"), F12, F15 (a burst's cost said before it, 2[19]), S3 (Party Popper, Indoor Voice, The Bullhorn and
Double or Nothing name themselves), S4 and S6 (the dare says what this turn's door does to it). The shop no longer ends
a visit on a removal ("Remove a card: done this visit", 3[38]).

## Findings for the fixer, worst first

Nothing here stops a player going on. Each finding says what a first-time player meets, where, how to see it again,
and its cause.

| # | Worst | Finding | Seen / repro | Cause |
|---|---|---|---|---|
| F1 | 2 | **A burst takes every bar, and no line says so.** The forecast says "the cage bursts: 1 gets out at half its nerve, Cornered". The log says "The cage bursts, and one gets out." The next screen says "Cage: empty, 0 bars up." I had 6 bars. This is round 7's F1 for the door, now for the burst. | 2[19]-2[20]. Repro: seed 1005603 Hard, `replay --to 19`, then "End turn: the cage bursts (1 gets out)". | `cage/rules.ts:274` (`s.bars = 0`). The forecast at `cage/words.ts:727` and the line at `:332` leave it out. `CAGE_RULES` `cage.short` (`words.ts:299`) says "every bar is gone", and no screen prints it. |
| F2 | 2 | **On some maps every route meets a Hard fight.** On seed 1005603, row 8 is three Hard fights, and every stop of row 7 leads only to them (2[59]). A probe of the first 300 dev seeds on Hard finds 18 maps (6%) where no route avoids a Hard fight. In 2 of them, one row is Hard fights only. B5.24-harder-offered asks that a Hard fight be "offered ... beside a plain way, so a player can choose it". LN22 asks that a route through the act can be planned. Here the only plan is where to rest first. | Probe: `scratch/.../looker-first-timer/probe/forced-hard.ts` (beast content and core `makeMap`). Examples: 1000073, 1000332, 1000416, 1000514, 1000710, 1005603. | `content/map.ts:127-136`: three Hard rooms on rows 7 to 9 (`counts.hard` least 3, most 3, ways 2) with widths 3 to 4, and no rule that a route without one exists. Core's `mapFaults` does not check for such a route. `content.board-ways` passes, because it needs only one board where a Hard fight sits beside a plain way (`harness/checks/content/board-ways.check.ts`). |
| F3 | 1 | **Peer Pressure with an empty cage does nothing and says nothing.** It was offered as an action against the Counting Man, played, and no line followed. Round 7's S9 gave an `idle` line to other cards that do nothing, but not to this one. | 3[109]. | `cage/rules.ts:380-383` (`scareByPush` has no `idle`). `scareByHype` at `:377-379` has the same gap at 0 Hype. |
| F4 | 1 | **The pile line says "Exhausted: 1" while the cards say "Used up."** The chassis now prints the game's word (ask T5-used-up-pile, closed by HX-c). Beast's words state none, so the chassis falls back to "Exhausted". LN356 states the word and places it at T7. It is one line. | 1[99], 2[30]. | `content/index.ts:205-225` (the words state no `exhaust`). |
| F5 | 1 | **"Prize: it holds a prize: it loses its next move."** The mark's tip repeats its name. | 3[28]-3[35], on every thing You Won a House! touches. | `cage/words.ts:538`. |
| F6 | 1 | **A Stores trophy is offered alone, at no cost, as "Take it, or leave it."** Confetti Cannon was offered with no Big Reveal or Cool Down in the deck (2[38]). Double or Nothing was offered before any dare (1[37]). Leaving a free trophy is never the better play, so the stop asks nothing (LN319). | 1[37], 2[38]. | The Stores stop (`content/map.ts`, kind `stores`) deals one trophy. Nothing is priced and nothing is weighed against it. |
| F7 | 1 | **The panic line is told twice for one card, before the run-in.** Surprise! on a moth 4 short gave "takes 1 Fright past its nerve: 1 panic." twice: once from its aim and once from its Loud. Then came "runs into the cage." Round 7's F11 reworded the line, but the order stays. | 1[20]. | `cage/words.ts` (`panicked`), told per source by the rules' event order. |
| F8 | 1 | **"status" is still a word only cards use.** Never Seen Anything Like It counts "each different status on it" (1[102]), and its idle line says "It has no status". No screen calls Cornered, Counted or Starstruck a status: they are "Note:" lines and numbers on a row. This is the remainder of round 7's F9. | 1[102]. | `cage/words.ts:131` and `IDLE_SAID.noStatus` (`:402`). |

Kept as data, as round 7 kept them, seen again:

- One count is told three ways (round 7's F10). The log adds a third form, "loses 5 nerve to Surprise!".
- Cornered moves with no event (F14): the forecast said +3 (2[19]), the log said +3 and then +2 (2[20]), and the row
  said +3 a turn later.

## Seen again, waiting on open asks

- **T4-incoming-hold.** At 11 health in Cell Nine, a hold for 4 was on offer, and "Incoming: 24, 19 after Block" read as
  death (2[91]). It counts the burst. Held, the turn cost 4. "Note: Cornered: it got out of your cage" also shows
  whenever a short cage is forecast, before anything got out (2[19], 2[35], 3[19]).
- **T5-target-slot.** The enemy list says "Night Guard" and "Hall Moth". The actions say "Night Guard 3" and "Hall
  Moth 3" (1[23], 2[0]). The boss's moths are "Hall Moth 2" and "Hall Moth 3", with no 1.
- **T5-card-now.** Under Indoor Voice, Surprise! still says "Loud 1." on its face. Peer Pressure shows no number.
- **T5-offer-gloss.** Nan's Tin names Hype, and Double or Nothing names a dare, before any screen shows either.
- **T4-nan-order.** There are still two headers, and Nan's scene comes after her choice (1[11]-1[12]).
- **T7-ruth-cold** (1[23], 2[26]), **T5-gus-early** (1[48], 2[56], 3[55]).
- **T5-barricade-close.** "They've each got a cell of their own" follows a door of three in one cell (3[35],
  `bible/story.ts:256`).
- **T7-close-true.** "It's gone into a cell and shut the door itself" follows a door I held (1[83], 3[85]).
- **T7-tenant-moth** (all three runs), **T7-room-lines** and **T5-room-story** (One Wish 1[50], The Coat Rack 2[28] and
  3[14]), **T7-cell-nine-line** (1[92], 2[82]).
- **T5-walked-hard.** "Side by Side, loose ahead: ... climbs the stairs ahead of you to the front gate" is told after
  the step (1[85], 2[60], 3[57]). The boss was the same in every run.
- **T5-boss-map-pay.** Every map says "Boss, a card".
- **T5-block-job.** Every screen's run line says "N cells, the biggest of M things".

## Waiting, LN179 and LN180, as a first-timer met it

No line let me wait safely. Every loose thing hit me every turn, for 5 to 27 a turn. The door shuts by itself at the
turn's end. The one safe turn was You Won a House!, which is used up after one play. It took 27 incoming from three
guards (3[28]), all of the Lockers' turn, and one move of the boss. Its Counted still rose that turn.

## Data for the tuning rows

- **Hard fights.** The Hall Monitor was the Hard fight in all three runs. It cost 24 health (1[63]-1[83]), 27 (2[60]-2[78])
  and 6 with You Won a House! (3[67]-3[85]). It paid a trophy of two, a card, and 2 to 4 prize money. A plain room with
  a door of three paid 9.
- **Unspent prize money.** Cell Nine and the boss pay after the last shop a route reaches. Run 1 ended with 75 unspent,
  run 3 with 19. In a one-act build that money buys nothing.
- **LN250.** Encore (draw, Loud 3) was in every hand I liked in run 2.
- **LN252.** A bars deck (Steel Bars, Lean on It, Lean In Hard, Rattle the Bars, Behind the Bars) cleared Act 1 on
  Regular.
- **LN253.** Take Cover was one card among many.
- **LN254.** An ordinary room's slow turn cost a steady 5 to 19.
- **LN255.** "Never your last Put Up Bars, Duck or Hello, Everybody!" shows at every shop.
- **LN354.** The dares' stakes and pay were clear, and the big noise never showed.

## Forks (from my play only)

All seven forks are closed (`bible/forks.json`). My play agrees with each closed arm.

- **door-price, two-a-bar.** I held doors for 4, 6, 6, 10 and 10, and each was a priced choice.
- **cell-bars, every.** The screen now names the decision: I held bar cards back before a door (1[70]).
- **hype-rule, named.** Hype paid only through its readers, and the line says when none is held.
- **push, third.** The Counting Man pushed 23 against 32 to 42 bars, which is reachable.
- **left, nothing.** See the waiting section.
- **draw-back, put-back.** I used Read Me the Rules three times, each time to set up the next turn.
- **gate, boss-as-rooms.** The Counting Man has 75 nerve on Hard and 68 on Regular. I caged him on turn 5 in both
  wins.

## Done, and what is open

Done: three whole runs (Hard won, Hard lost, Regular won), the LN172 readings before and after the runs, round 7's
fixes checked, eight findings with causes, one probe of the maps, and the forks read against my play.

Open: F1 to F8 for the fixer, each needing a test. F2 may also need an ask to the harness for `content.board-ways`. The
waiting items above stand on their asks. I did not see A Hundred Days, the big noise, Air Horn, Wall of Sound, Slam the
Door's better face, a hold withheld at the last of my health (round 7's F5), or a bare "End turn" typed where two
ends are offered.
