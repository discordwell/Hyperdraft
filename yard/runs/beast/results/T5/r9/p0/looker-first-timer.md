# T5 r9 p0: looker-first-timer

Seat: the looker of T5 round 9, lens "a first-time player who has read nothing". Game: beast, the cage module, played
through `pnpm play:session` in the gameplay lane (branch `yard/beast/T5`, head `b7bf2483c`, which holds round 8's
fixes in checkpoint `29dbca7b6`). While I played I read only the screens. After the runs I read the code to find each
finding's cause. I changed no code, filed no ask and did not run the gate.

## What was played

| Run | Seed (dev) | Setting | End | Log lines | Fights | Doors held | Dares won / lost |
|---|---|---|---|---|---|---|---|
| 1 | 1007703 | Hard | won: the Counting Man caged on turn 5; 7/70 health | 124 | 9 | 4 (2, 6, 8, 16) | 0 / 0 |
| 2 | 1008403 | Hard | won: the Counting Man caged on turn 4; 26/70 health | 104 | 9 | 5 (4, 6, 4, 2, 14) | 0 / 0 |
| 3 | 1009103 | Regular | won: the Counting Man caged on turn 5; 31/70 health | 108 | 9 | 2 (4, 16) | 2 / 2 |

The sessions are `run1`, `run2` and `run3` in the seat's scratch folder (`pnpm yard stage scratch T5 --game beast
--round r9 --part p0 --seat looker-first-timer`). Below, 1[N], 2[N] and 3[N] mean the driver's line `[N]` in that run.
Paths are in `yard/games/beast/` unless named.

- Run 1: Slam the Door, Party Popper, Last One In, Make Some Noise!, A Hundred Days (bought, then a second), Found You!
  twice, Crowd Pleaser. One Hard fight (The Hall Monitor).
- Run 2: The Crowd Goes Wild, The Biscuit Tin, Air Horn, Slam the Door, Lights Out twice, The Padded Cage, Jump Scare,
  Cool Down, Party Popper, Double Up, Encore. No Hard fight.
- Run 3: Louder!, The Old Padlock, You Won a House!, Steel Bars, I Bet I Can, Turn It Up, Hype Man, Double Dare, Cool
  Down, Wall of Sound, Stunt Mat, Encore, Megaphone. One Hard fight (Side by Side).

This round I saw what round 8 did not: A Hundred Days, Air Horn, Wall of Sound and the big noise.

## Can a person who has read nothing play Act 1 through?

Yes. I won all three runs, two on Hard. The first Hard run ended at 7 health, after a held door of 16 on the boss. No
fight trapped me. I learned three things only by watching:

- that every card in the hand can be played each turn (no screen says so; the hand empties);
- which cards make the big noise (F3);
- that A Hundred Days' "100 days on its door" does nothing (F2).

## First-timer readings (LN172, LN175, LN185)

I read the first screen (1[0]) before any rule, and again after each run. The screen's own words are quoted.

| Count | Before | After the runs | Words that told me |
|---|---|---|---|
| bars | They hold the cage against what pushes in it. Want more to hold bigger things. | They stay up while the cage is empty. A door takes every bar, unless the Old Padlock or A Hundred Days spares them. So I fit a door to the bars I have. | "Put up 6 bars"; "in the cage it would push 5"; "the cell takes every bar"; "The cell takes 24 bars." |
| Fright | At its nerve something happens. One count, two forms on one screen: "nerve left 14/14" and "Fright 0 of nerve 14". | At its nerve a thing runs in. Past it is panic, and panic adds to its push. Duck takes the panic off. | "takes 3 Fright past its nerve: panic 3."; "runs into the cage." |
| Hype | Not on the first screen. | Fuel that some cards make (the Tin, Hype Man, Turn It Up, Double Dare, The Crowd Goes Wild) and others spend or read (Cool Down, Turn It Up, Megaphone). It lasts the fight. It is shown only while a card that reads it is in the deck. Understood, as LN175 says. | "No card in your deck reads Hype yet."; "Hype: 3."; "You spend 3 Hype." |
| the pot | Not on any screen. | Not in this build. | None. |
| the days on the door | Not on any screen. The intro's "Ninety-nine. One more day." hints at them. | Only on A Hundred Days' face. I played it twice. No line, count or pay showed a day. I cannot say what the days do or why I would want more. | "with 100 days on its door" (the card only). |
| big noise | Not on the first screen. | The Loud of the big cards played this turn, which Air Horn and Wall of Sound read. I learned "big" means Loud 3 or more by watching a Loud 2 card leave it unchanged. | "Big noise this turn: 5." |
| Cornered, Counted | Not on the first screen. | Cornered: a thing that got out hits harder. Counted: the boss's hits grow each turn, for good. | "Note: Counted: every hit lands harder by the count, which never comes down" |
| dares | Not on the first screen. | Clear: what wins one, what it pays, what the door at this turn's end does to it. | "Dare: the next door shuts on two or more. Won, it pays 10 prize money. Lost, a forfeit of 7 health." |
| cells (run line) | Not on the first screen. | No job I can find. | "15 cells, the biggest of three things" |

## Round 8's fixes, as a first-timer meets them

These work: the burst says every bar goes (1[23], R8 F1); the pile reads "Used up" (F4); the prize tip reads "It
loses its next move." (1[103], F5); the Stores offer two trophies (2[40], F6); panic is told as a running total (1[3],
F7); the intro names Ruth, the Porter and the Counting Man before Nan speaks of them (S2); Slam the Door on an empty
cage says why it stays open (1[29], S5); a dare lost as the room clears says its forfeit is owed at the next fight
(3[75], S3); Party Popper draws only at Loud 3 or more (R1); Turn It Up draws a card for every 4 Hype (3[106], R5).

## Findings for the fixer, worst first

Nothing here stops a player going on. Each finding says what a first-time player meets, where, how to see it again,
and its cause.

| # | Worst | Finding | Seen / repro | Cause |
|---|---|---|---|---|
| F1 | 2 | **Turn It Up says "You have no Hype to read." right after it gives 3 Hype.** The line reads "You gain 3 Hype, to 3. You have no Hype to read." A first-timer reads that the Hype went away. It is round 8's new card face. | 3[41]. Repro: seed 1009103 Regular, `replay --to 40`, then `play Turn It Up #15`. | `mechanics/cage/rules.ts:512` calls idle `noHype` whenever Hype is under the card's 4. `IDLE_SAID.noHype` (`mechanics/cage/words.ts:408`) says there is none. Check the Locks' `drawByBars` (`rules.ts:516`) uses `fewBars` ("Too few bars are up to draw a card.") for the same case. |
| F2 | 2 | **A Hundred Days' days are named on the card and nowhere else (LN171).** The card says "with 100 days on its door". Played, it says "Night Guard is shut in a cell of its own. Night Guard is shut in." No line, count, run line or `show --all` shows a day. The cell paid 1, like any cell of one. After two plays I cannot say what the days do. That is the owner's LN171 complaint, now on one card. | 1[75], 1[79] (pay), 1[94]. Repro: seed 1007703 Hard, `replay --to 74`, then `play A Hundred Days #15`. | `rules.ts:254` emits `locked` with n = 1, so the line's ", with N days on the door" at `words.ts:337` never prints. Synthesis section 5 says days are drawn on the block between fights and on the run line. The text game draws no block, and its run line says "N cells, the biggest of M things". |
| F3 | 2 | **The big noise line never says what makes it.** It reads "Big noise this turn: 3." A Loud 2 card (Double Dare) left it at 3 with no word. It showed at 0 before any big card, then hid after Slam the Door made 3 with nothing loose. Only Party Popper's and Make Some Noise!'s words say "Loud 3 or more". Air Horn and Wall of Sound say only "for each point of big noise this turn". I learned the rule by watching. The gate's band `content.counts-explained` fails on this count (LN172, LN354). | 3[98]-3[99]; 2[35] (0 shown); 2[50] (hidden at 3). | `words.ts:751` prints the number alone. The rule `cage.big-noise` (`words.ts:307`) is on no text screen. |
| F4 | 1 | **The Old Padlock's forecast contradicts itself when the push equals the bars:** "the cell takes every bar (The Old Padlock leaves the bars it does not need)". | 3[61] (18 against 18), 3[84] (8 against 8). | `words.ts:740` adds the Padlock clause whenever the Padlock is unspent, even when the door takes every bar. |
| F5 | 1 | **The Stunt Mat is spent with no line, and a carried forfeit spends it.** I lost I Bet I Can in Cell Nine, and its forfeit was carried to the boss. The Stunt Mat took it as the boss fight began. The boss's own I Bet I Can forfeit then landed in full: "The forfeit lands. You are hit for 7 (not an attack)". Both dare lines said "Lost, a forfeit of 7 health". No line says whether the Stunt Mat is still unspent. The Padlock and the Padded Cage do have such lines. | 3[75], 3[77], 3[85]. | `CageView` carries `padlock` and `padded` (`words.ts:601-603`) and nothing for the Stunt Mat. The dare's line (`mechanics/dare/index.ts`) does not read it. |
| F6 | 1 | **Scenes print the Beast's lines bare.** "I told him to go first.", "Your book says to keep a camera on me at all times." and "Ruth! You came back." have no speaker. The intro, the fights and Nan name him: "The Beast: “...”". A first-timer reads the reply to Nan as narration. | 1[15], 2[12], 3[12], 3[23]. | `bible/story.ts:48` (`host` gives `by: "player"`, no name). `packages/protocol/src/text.ts:696` prints a scene line with no name bare. The gameplay lane should look first; if the chassis cannot name the hero there, it is an ask to the harness. |
| F7 | 1 | **"Hand (it needs a target, and none can be aimed at now):"** The hand's header carries one card's reason, "it" names no card, and Buffering's own reason sits under it. | 1[123]. | `packages/protocol/src/text.ts:361` (the chassis's; the class of `T5-chassis-words`). |

## Seen again, waiting on open asks

- **T4-incoming-hold.** "Incoming: 19, 14 after Block" counted the burst while a hold for 2 was offered (1[49]).
  "Note: Cornered: it got out of your cage" shows before anything got out (1[3], 1[23], 1[107]).
- **T5-target-slot, T5-twin-numbers.** The list says "Office Chair" and "Hall Moth". The actions say "Office Chair 1"
  and "Hall Moth 3". The Coat Rack and the boss show "Hall Moth 2" and "Hall Moth 3" with no 1 (1[16], 1[99]).
- **T5-card-now.** Air Horn's face says "3, and 4 more for each point of big noise" while the noise is 5. No face shows
  the 23 it then does (2[56]).
- **T5-offer-gloss.** The Tin offers "3 Hype", and Air Horn names "big noise", before any screen shows either (1[14],
  2[21]).
- **T4-nan-order.** There are still two headers, and Nan's scene comes after her choice (1[14]-1[15]).
- **T7-close-true.** "That's two guards in one cell" follows two doors of one (1[13]). "It's gone into a cell and
  shut the door itself" follows a door I shut (1[79]).
- **T5-barricade-close.** "They've each got a cell of their own" follows a door of two (1[39]).
- **T5-room-story, T7-tenant-moth.** The Coat Rack holds no coat rack (1[25], 3[22]). The Tenant is a Hall Moth
  (2[13], 3[23]).
- **T5-gus-early** (1[54], 2[51], 3[46]), **T7-ruth-cold** (3[23]), **T7-cell-nine-line** (1[83], 2[65]).
- **T5-walked-hard.** "you walked past A Thousand Eyes, and what was in it climbs the stairs ahead of you to the front
  gate" (1, `show --all`).
- **T5-boss-map-pay.** Every map says "Boss, a card".
- **T5-block-job.** Every run line says "N cells, the biggest of M things".
- **T5-shop-text-ends.** The text game left the shop with no line when nothing more was affordable (1[42], 2[65]). A
  buy or a removal alone did not end a visit (2[63]-2[64]).

## Waiting, LN179 and LN180, as a first-timer met it

No line let me wait safely. Every loose thing hit every turn, for 5 to 21 a turn. A door shuts by itself at the turn's
end whenever its bars hold. The safe turns were the two You Won a House! plays (3[40], 3[54]), each used up after one
play. The Counting Man's Counted rose on the turn A Prize Nobody Asked For took his move (1[104]).

## Data for the tuning rows

- **Hard fights.** The Hall Monitor cost 13 health (1[65]-1[79]). It paid 2 prize money, a card, and a choice of two
  trophies that read nothing I held (Crowd Pleaser reads dares; Confetti Cannon reads The Big Reveal and Cool Down).
  Side by Side cost nothing behind You Won a House! (3[52]-3[62]). It paid 4, a won dare's 10, a card and a choice of
  Stunt Mat or Confetti Cannon. Plain rooms paid 1 to 9.
- **The boss.** Run 1 cost 55 over 5 turns (62 to 7), including a held door of 16. Run 2 cost 13 over 4 turns (39 to
  26). Run 3 cost 36 over 5 turns (67 to 31), including two forfeits of 7. He hit 6, 9, 12, 17 and 10 to 13 a turn.
- **LN251, A Hundred Days.** It won me the Hall Monitor and Cell Nine, because each time its cell left 21 and 9 bars
  standing (1[75], 1[94]). At the boss it was in my hand twice and never playable: the cage was empty on turn 1, and
  he was not in it on turn 4.
- **LN250, Turn It Up.** At 20 Hype it drew 5 (3[106]). On its own 3 Hype it draws nothing (and says so wrongly, F1).
- **Duck's calm** takes off all panic. With Duck in hand, over-frightening cost nothing: Air Horn after Lights Out gave a
  moth panic 20, and Duck brought it back to push 4 (2[57]-2[58]).
- **Slam the Door with Party Popper** on an empty cage is Loud 3 and a card for nothing (1[29], 1[73]). Slam the Door+
  is Loud 2, so the "better" face loses Popper's draw and the big noise (1[43]). Round 8 kept this as data.
- **LN319, the Stunt Mat.** While it is unspent, a dare is free bars or Hype once a fight. I Bet I Can gave 8 bars and
  Loud 4 for nothing in Cell Nine (3[71]-3[77]).
- **Dares that no door can win** are offered as plays. Examples: Double Dare at the boss with one thing left (3[99]),
  and I Bet I Can's "three or more" with two left (3[71]). The forfeit lands at the run's end (3[108]).
- **Unspent prize money.** Run 1 ended with 30, run 2 with 11, run 3 with 32.

## Forks (from my play only)

Six forks are closed (`bible/forks.json`), and door-price is open.

- **door-price: my play favours two-a-bar.** I held 11 short doors, at 2 to 16, and let none burst. A burst always
  cost more: at the boss in run 1 it would have let the Counting Man out at half his nerve with me at 23 health. So
  the hold is the answer every deck holds (LN153). It is also a choice I never declined (LN319 data). One-a-bar would
  have halved the boss's door from 16 to 8. No-held-door would have lost run 1.
- **cell-bars, every.** The screen names the decision. In run 2's Cell Nine a door of two took all 24 bars, so I held
  a door of 14 for the last thing (2[76]-2[78]).
- **hype-rule, named.** Hype is shown only while a reader is held, and the Tin says so.
- **push, third.** The Counting Man pushes 23 at 75 nerve (68 on Regular), which is reachable with Double Up or Steel
  Bars.
- **left, nothing.** See the waiting section.
- **draw-back, put-back.** Not seen: Read Me the Rules was offered once (1[39]), and I did not take it.
- **gate, boss-as-rooms.** I caged him on turns 4 and 5.

## Done, and what is open

Done: three whole runs (two Hard wins, one Regular win), the LN172 and LN185 readings before and after the runs,
round 8's fixes checked, seven findings with their causes, and the forks read against my play. For the first time
this stage, the big noise, Air Horn, Wall of Sound and A Hundred Days were played.

Open: F1 to F7 for the fixer, each needing a test. F6 and F7 may need asks to the harness. The waiting items above
stand on their asks. I did not see the pot (not in this build), Peer Pressure, The Unboxing, Never Seen Anything Like
It, Read Me the Rules, or a burst.
