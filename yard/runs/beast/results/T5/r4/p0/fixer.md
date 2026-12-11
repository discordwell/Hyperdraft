# T5 r4 p0: fixer

Stage T5 (probes) of `beast`, round 4, a look-fix round. LN42 sets the round's work and outranks the brief's "fix every
finding": one thing in the game (read the route decks a strong player builds against the strongest plain decks of their
size, and retune until each route gives something those decks do not, each change's cause written and tested, never a
cap on a plain card) and one ask (the pot deck's bursts are the turn search's). I did both, and the leaf mend the
reading needed first (looker-rules finding 2; LN37 (2), LN90). The screen and first-timer findings are left for the
next round, as LN42 says (Open).

The work is in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `ba1375752`.
Probes and outputs are in my scratch folder, `yard-trunk-lanes/beast/scratch/T5/r4/p0/fixer/`. Each `*.ts` there runs
as `node <file> <args>` under the worker lock, the reference player, Hard, the eight fights from full health, dev seeds;
`pack.ts` applies a retune (`RETUNE=`) or a pen tuning key (`PEN=`) to the lane's pack without writing the lane, and
`set11.json`, `set17b.json` and `set24b.json` hold every deck named below.

Tests: the game's fast tests pass (21 files, 335 passed, 2 expected fail) and its soak test (4); `tsc` is clean for
the game. The regression tests are in `games/beast/test/probes-r4.test.ts` (4 tests). Each fails with its fixed file
put back to `ba1375752` (`swap.sh`; outputs in `swap/`).

## The gate

`pnpm yard check --stage T5 --game beast` in the lane with this work (`gate2.txt`; verdict in the game's scratch,
`checks/beast/verdicts/T5.json`, copied to `gate-lab/`): `bold.far-stronger` reads **untrusted** at 1.3, for round 2's
cause: no card of the starter is credited with any of its work (open item 5, ask `T5-credit-fright`). On the measure
itself no card carries a deck: in the starter Steel Bars leads at 1.3 times the next (bound 0.6), in random drafts at
1.2 (bound 1.1). The retuned cards read below it: A Prize Nobody Asked For +5.8 in the starter (+2.8 at 5) and +1.8 in
random drafts; Wait For It +2.7 and +2.9; Crowd Barrier +3.0 and +2.4. A first run (`gate.txt`) read stale, because I
edited comments in the lane while it measured; the second ran with the lane untouched. The gate again wrote its measure
into the lane's `yard/runs/beast/lab/`; I copied it to `gate-lab/` and put the tracked files back from the head (ask
`T5-strength-out`, open).

## The strongest plain decks

LN42 asks for the strongest plain decks a strong player builds, so I searched for them; the looker's two (draw, steel)
were not the strongest. Act 2's size, decks of seventeen (the starter's ten and seven finds), 20 dev seeds: fights won of
160, bosses of 20, health lost a fight (a loss counts 70). `m17-plain.out`, `pl-*.out`.

| Deck | Its seven finds | Won | Boss | Lost a fight |
|---|---|---|---|---|
| The forks' plain | Surprise!, Put Up Bars, Duck, Found You!, Steel Bars, Take Cover, Lean on It | 145 | 5 | 12.81 |
| draw (looker's) | Found You!, Steel Bars ×2, Take Cover, Read Me the Rules ×2, Hold the Door | 159 | 20 | 9.90 |
| steel (looker's) | Found You! ×2, Steel Bars ×3, Take Cover, Read Me the Rules | 158 | 19 | 9.90 |
| plain-c | Found You! ×2, Steel Bars ×3, Take Cover ×2 | 159 | 19 | 8.91 |
| plain-h | Found You!, Steel Bars ×2, Take Cover ×3, Hold the Door | 160 | 20 | 5.79 |
| plain-j | Found You!, Steel Bars ×3, Take Cover ×3 | 160 | 20 | 6.31 |
| **plain-m** | Found You!, Steel Bars, Take Cover ×4, Hold the Door | 159 | 19 | **4.34** |

Six more read worse (plain-e, f, g, i, l, n: 6.90 to 13.91). The strongest plain deck is a quiet Block deck. It
loses almost nothing in the ordinary fights (0.0 to 1.1 a fight) and 28.5 to the boss. At Act 3's size with seventeen
cards it beats the boss 4 times of 12 (11.28 a fight); with its finds twice (twenty-four cards) it loses 0.11 a fight.
Its careless player wins 2 fights of 160: it is a strong player's deck.

## LN42: each route against the strongest plain deck

"Unscaled" is the same deck with the route's scalers swapped for the strongest plain finds. Act 3's readings are 12 dev
seeds (96 fights, 12 bosses).

| Route, built deck | Act 2: won, boss, lost | Unscaled, Act 2 | Act 3, 17 cards: won, boss, lost | Unscaled, Act 3 | Act 3, 24 cards: lost |
|---|---|---|---|---|---|
| The quiet Block deck (plain-m) | 159, 19, 4.34 | | 88, 4, 11.28 | | 0.11 |
| Hype: Crowd Barrier, The Unboxing, Wait For It ×2, Take Cover ×3 | 160, 20, **4.09** | 145, 5, 9.07 | 93, **9**, 9.57 | 84, 0, 13.44 | 0.45 |
| The pot: Raise the Stakes, You Haven't Heard the Prize!, A Prize ×2, Steel Bars, Take Cover ×2 | 159, 19, 6.26 | 159, 19, 7.97 | 86, 5, 17.14 | 84, 0, 16.22 | 0.57 |
| The pot, with Take Cover ×3 (one prize) | 155, 16, 6.78 | | 88, **7**, 14.80 | | |
| The hundred days: Jump Cut, Day One Hundred, A Week Goes By ×2, Steel Bars, Take Cover ×2 | 156, 16, 10.16 | | | | |

On the confirm seeds (`c2.out`, `c3.out`; 20 and 12 seeds): at Act 2's size the quiet Block deck 158, 18, 6.16; Hype
160, 20, 3.61 (unscaled 145, 5, 9.48); the pot 154, 14, 7.78 (unscaled 160, 20, 7.36). At Act 3's size with seventeen
cards the quiet Block deck 86, 2, 12.73; Hype 95, 11, 10.82 (unscaled 84, 0, 13.98); the pot with Take Cover ×3 89, 6,
13.55 (unscaled 83, 0, 17.15).

### Hype: retuned, and it gives the boss at the height

- **Theory.** Hype came 2 a Wait For It, so the scalers read a count too small to beat a plain find. Tested with
  `usage.ts` (Act 2, the forks' Hype deck, 80 fights, `use2-base.out`): The Unboxing was played at Hype 3.9 (11.7
  Fright, under Found You!'s 12), Crowd Barrier at 6.2 (12.4 bars, under Steel Bars' 13), Megaphone at 2.7; the highest
  Hype a fight was 9.4. Held.
- **Second theory: bars, not Fright, are short.** Wait For It at 4 alone: the forks' Hype deck 13.51 to 10.32. With
  The Unboxing at 4 a Hype as well: 10.57, no better. With Crowd Barrier at three times his Hype instead: 8.49, the
  boss 32.6 where it was 61.4. Held.
- **Change** (`mechanics/pen/cards.ts`): Wait For It gives 4 Hype (raised 6; was 2 and 3); Crowd Barrier puts up 3 bars
  a Hype (raised 4; was 2 and 3).
- **What it gives.** At Act 2's size the built deck loses 4.09 a fight against the quiet Block deck's 4.34 (3.61
  against 6.16 on the confirm seeds) and beats every boss, losing 24.0 to him against 28.5. At Act 3's size with
  seventeen cards it beats the boss 9 times of 12 (11 on the confirm seeds), the quiet Block deck 4 (2) and every other
  plain deck 0; with its scalers swapped for Steel Bars and Found You! it beats him none. A deck of twenty-four is as
  near perfect as the quiet Block deck (0.45 against 0.11).
- **Test.** "a Crowd Barrier after two Wait For It puts up more bars than a Steel Bars" (24 against 13; 8 before).

### The pot: retuned, and it gives the boss at Act 3's size, short of the quiet Block deck on health

- **Theory.** The pot is fed 5 a prize and is spent at every press by the nearest thing for its gap, so it never grows
  past the room's smallest gap, and a doubling of a small pot covers nothing. Tested (`use2-base.out`): Raise the
  Stakes was played at a pot of 13.6, You Haven't Heard the Prize! at 10.4, and two prizes and a doubling make 20,
  under a fresh moth's 24 at Act 2's size. Held.
- **Change.** A Prize Nobody Asked For puts 8 in the pot (raised 11; was 5 and 7). The forks' pot deck went from 14.54
  to 10.04 and every boss; the built deck above to 6.26.
- **Tried and not taken.** Prize 10: the built deck 6.66 (no better than 8), with the Take Cover ×3 build 6.47.
  Prize 10 and Heard 4: 5.72 and 6.14. A quiet Raise the Stakes: 7.42. A pot deck with no Steel Bars bursts (15.74).
  None comes level with the quiet Block deck, so the cheaper number stays.
- **What it gives.** The boss at Act 3's size: with seventeen cards its decks beat him 5 and 7 times of 12 (6 on the
  confirm seeds) where the quiet Block deck beats him 4 (2) and its own unscaled deck none, though they lose more health
  there (14.80 and 17.14 a fight against 11.28). Its fights are the shortest (3.7 turns against 6.0). At Act 2's size
  its scalers' worth is within the noise (6.26 against 7.97 unscaled on the dev seeds, 7.78 against 7.36 on the confirm
  seeds), and it loses 1.6 to 1.9 more a fight than the quiet Block deck (open item 2).
- **Test.** "two A Prize Nobody Asked For and a Raise the Stakes bring a fresh Hall Moth of Act 2's size in at the
  press, pushing nothing" (a pot of 32 against the moth's 21 left; 20 before).
- Alone in the starter at Act 1 (`r11-final.out`), a prize wins 156 fights and 16 bosses, losing 8.53; Steel Bars 160,
  20 and 7.03; Take Cover 155, 15 and 8.78. It is not far stronger than the rest (LN70).

### The hundred days: the cause found, no number mends it (open item 1)

- **Theory 1: the count rises too slowly.** A Week Goes By at 10 days: the forks' days deck 15.41 to 14.95, the Read
  Me deck 11.23 to 10.51; at 14 (with theory 2's change) 13.90 from 14.90. Small.
- **Theory 2: Day One Hundred's count lands as panic, so it stays in hand.** Seen: kept 167 times, played 66, at 38
  days, 748 Fright past a nerve (`use2-base.out`; the Drain trace, `tr-days-drain.out`, keeps it at 52 days with a
  Drain Hands one short). Tested with Day One Hundred never past a thing's nerve: 15.41 to 15.51; at twice the days as
  well, 14.80. Disproved as the cause of the loss.
- **Theory 3: the lock comes too late.** Jump Cut tripling: 15.41 to 14.26; at Act 3's size with seventeen cards the
  deck loses 27.31 and no boss. Disproved.
- **Theory 4: the route's cards are dead until a thing is held, and in a fight of two or three things the first is
  held halfway through.** Traced (`tr-days-guards.out`): the Night Guards' fight ends on turn 4 with 9 days chalked, and
  the guards' fight costs 10.4 in every variant above. Tested with the round-1 arm that chalks day cards on any pen
  (`PenTuning.days: "any-pen"`): the days deck with two Steel Bars went from 14.90 to 10.54, the largest move of all.
  Held. That arm reverses promise 9 and round 2's reading (the careless player won 97.5% of Act 2's fights with it), so
  it is not this round's to take.
- The best combination of numbers (A Week Goes By at 10 days and Block 6, Jump Cut tripling, Day One Hundred never past
  a nerve at twice the days) reads 11.24. Nothing was changed in the pack for the days: a half-mend would move three
  cards without meeting LN42, and the next answer is a rule's. The probe switches are gone from the lane.

### The player who plays every card (LN32)

Act 2's size, 160 fights (`pe-2.out`, `pe-2b.out`): the quiet Block deck 2, the Hype decks 12 and 43, the pot decks 11
and 23, the forks' Hype 2 and plain-c 19. The most is 27%, under 7.2's 40.3%. The days decks did not change.

## The leaf mend (looker-rules finding 2)

- **Cause** (`mechanics/pen/value.ts`): the leaf added 2 a held thing for each held-door card the deck owned, and 5 for
  holding at all for each day card of a deck that also read days, counting Jump Cut as both an adder and a reader. It
  paid for owning a card, not for what it does this fight.
- **Fix.** Both prices taken out; a day adder is a card that adds days (Jump Cut doubles and adds none of its own).
- **Reading** (Act 1, the starter and one card, 20 seeds; `r11-m0.out`, `r11-final.out`): Head Count 143, 5, 16.36 to
  150, 12, 15.84; Jump Cut 142, 2, 14.69 to 151, 11, 14.23; Everybody Back In 140, 0, 15.97 to 146, 6, 15.64; a dead
  card 150, 10, 15.60. The days decks did not move (15.64 to 15.41).
- **Tests.** "a held-door card the hand has not drawn adds nothing to the held moths" and "Jump Cut adds no day of its
  own".
- **Not taken.** The looker's joint term for things a turn's noise brings in together (finding 4): Found You! rose
  (151 to 156 fights) but Head Count and Tally fell (`r11-m0j.out`).

## The ask (LN42; looker-rules finding 3)

`T5-search-order` to `harness`: the reference player's turn search drops the lines that put the bars up first, with the
looker's four seeds and the plain deck's boss beside them.

## The forks

No fork changed arm: the seven stand as round 3 left them, one open as the variant count-up (`hundred-days`). The
retunes are card numbers under the decided arms. The routes each arm leaves are as round 3 wrote them. The strength
measure (`run/lab/strength.md`, the gate's) is read under The gate.

## Promises the plan made that play broke

1. Section 7.1, "each breaks the game a little when arranged": not met by the pack for any route before this round.
   Mended for Hype; for the pot at Act 3's size; open for the days (open item 1). Synthesis 7.1 now says so (an
   "As built (T5 r4)" note), and section 3 lists the three new numbers (looker-rules finding 5).

## Open, worst first

1. **The hundred days give nothing a plain deck does not.** Cause found and tested above (theory 4): the scalers are
   dead until a thing is held. No number moves it; the next answer is a rule's (when days start, or what the count
   pays before a hold), and promise 9 and the hundred stand in the way. Own; no ask.
2. **The pot loses 1.6 to 1.9 more health a fight than the quiet Block deck at Act 2's size** (6.26 against 4.34;
   7.78 against 6.16 on the confirm seeds), and there its scalers' worth is within the noise; it gives the Act 3 boss.
   Prize 10 and a Heard of 4 read no nearer. Own.
3. **S21: a fight can go on for ever** (looker-screen; worst 3). Not taken: LN42 holds this round to the routes.
4. **M1: the push a thing will have is not shown before the play that pushes it past its nerve** (first-timer; worst
   3). Not taken (LN42).
5. **bold.far-stronger reads the starter's work as untrusted** (band `bold.far-stronger`; ask `T5-credit-fright`).
6. **S22, S23** (worst 2): the Ceiling's walk-out and scarecrow forecasts, and "hold the door" offered at a lock. Not
   taken (LN42).
7. **M2 to M8** (worst 2): the burst note's "against no bars", a shut's bars unsaid, the pot's pay off the push unsaid,
   the next turn's rattle unforecast, the Hall Monitor's shut unexplained, the boss soft on a new player's decks (LN74
   data), the starter's Fright cards kept in hand. Not taken (LN42).
8. **Looker-rules finding 4: a draw card leads the player into a burst** (Tally 143 fights against a dead card's 150).
   The joint term was tried and not taken; Tally's cause is not found. Own.
9. **S24 to S29, M9 to M12** (worst 1): Riled's note, trophies' numbers unnamed, a won dare's gold told twice, the draw
   line's separator (chassis), count-up's "0 bars", "end turn" refused, the map's Unknown stops, a dare's stakes, Riled's
   count, Dead Air. Not taken (LN42); the chassis lines need asks next round.
10. **Everybody Back In** reads 146 fights and 6 bosses in the starter against a dead card's 150 and 10, level on
    health, from its own play. Own.

## Done, and open

Done: the strongest plain decks found (a quiet Block deck); Hype and the pot read, retuned at their causes and read
again at Act 2's and Act 3's sizes beside it and beside their own unscaled decks; the days' four theories tested and
its cause found; the careless player read; the leaf's price for owning a card taken out; the ask filed; the synthesis
said as built. Open: the days route, the pot's margin, and the screen and first-timer findings LN42 left for the next
round.
