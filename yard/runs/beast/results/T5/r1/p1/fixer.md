# T5 r1 p1: fixer

Stage T5 (probes) of `beast`, round 1. I fixed the triage's twelve findings at their causes, found and fixed a
thirteenth (Found You! played worse than no card, LN37 (2)), read every fork again with the mended reference player,
closed burst on stays, and wrote the re-read into `bible/forks.json`, the plan and the pack. All work is in the
gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `ba83dd7f3` with the triage's
work. Probes, traces and the job's re-read are in my scratch folder (`yard-trunk-lanes/beast/scratch/T5/r1/p1/fixer/`:
`boss.ts`, `acts.ts`, `trace.ts`, `rejob.sh`, `jobs/` (the first re-read) and `jobs2/` (the final one, after the last
change to the leaf)).

Tests: the beast suite 297 passed, 2 expected fail (none failed); core, protocol and mechanics 793 passed; `tsc` is
clean for core, protocol, sim, players and the game. The leaf's tests (three in `value.test.ts`, F2, F12, F13) fail
against the old `value.ts` and pass now. One base fault, not this change: `games/delve/test/first-minute.soak.test.ts`
("no first fight is won on turn 1 ...") fails on the base core too.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All seven forks in `games/beast/bible/forks.json` keep the measure
  and direction T4 wrote. Every `settled` entry now also carries the fixer's re-read (20 dev seeds, the job's own
  populations, `players/forks.ts`).
- **At most two forks stay open.** One stays open: `hundred-days`, the owner's, as the variant `count-up`
  (`variants/count-up.ts`). I closed `burst` on `stays` (below). `test/variants.test.ts` holds that every fork is
  settled, at most two are open, each open fork is a variant, and each closed fork's arm is the pack's.

## The forks, read again with the mended player

The triage held burst open, and rattle to a re-read, until the reference player held the door (F2). It now holds on
0.30 of the presses it could (starter 0.23, plain 0.30, days 0.49). Final re-read (`jobs2/`, `jobs/` for the rest):

| Fork | Re-read | Direction | Settled |
|---|---|---|---|
| hundred-days | tally changes the line 0 / 16.9 / 3.8% (Acts 1/2/3); count-up 10 / 39.4 / 22.5%; the door locks in 18.1% of Act 2's fights; fights and bosses level | the owner's at stop 1 | **Open: count-up** |
| burst | gap 2.34 as decided (round 3's half), 2.52 stays, 2.50 braver; twice running 0, 0.14%, 0 | widest gap, twice running under 1/20 | **Closed: stays** |
| strain | kept in hand 0.72 (lower 0.66, higher 0.80); plays-everything 0 acts against greedy 0.68 | band 1/3 to 4/5 | Closed: as decided (unchanged) |
| rattle | held 0.297 / 0.275 flat / 0.328 safe-free; class spread 0.457 / 0.417 / 0.511; rattle days a fight 0.92 / 1.34 / 0.37 | band 1/5 to 1/2; class moves the share most | Closed: as decided (my pick, below) |
| dare | played 0.45; won 0.94; run 3.4 health poorer, 0.25 cards richer than plain finds; two-for-cards 0.72 won, 7.8 poorer | 1/5 to 4/5; no poorer | Closed: as decided (unchanged) |
| megaphone | Hype deck 0.81 of plain [0.74, 0.87], bursts 0.0625 (pot 0.0625); nearest 0.40, 0.69 bursts | above plain, fewer bursts than pot | Closed: as decided (unchanged) |
| hidden | found before acting 0.488 in both arms; Found You! at Loud 1: 0.467 | more often than not, or a cheaper Found You! | Closed: as decided (unchanged) |

- **Burst closes on stays.** The triage wrote the rule before the reading: stays is the pack's if its twice-running
  share stays under one in twenty and its gap is still the widest. Both hold (2.52, 0.14%). The three gaps sit within
  a fifth of a point, so the measure is near flat, and on a flat measure the larger swing wins: under stays a burst
  costs the bars and a riled hit, never the Fright already landed, so a turn can win the burst back at the next press,
  and a pen still short bursts again. The days deck, the triage's worry, clears every act under all three arms.
  Routes: all three clear 0.95 to 1 of Act 1's acts under every arm; stays asks the player to put the bars back up
  before the next press after a burst. Written back: `PEN_TUNING.burst` is `"stays"`, promise 4 and the pen's burst
  rule say it, the arms in `forks.json` swap (the pack's arm is now `stays` with no sets; `as-decided` sets round 3's
  `half`), `variants/stays.ts` is gone, and the promise tests read stays (19.3's break is now "a burst that calms what
  it lets out").
- **Rattle stays as decided, against the direction's second clause.** Every arm is in the band and the classes read
  apart in each (Keter 0). Safe-free's spread is the widest by 0.054 (a Safe thing held free), and it takes three
  fifths of the rattle days that feed the days route, changes promises 6 and 9, and five of six seats played as
  decided. In `decisions`.

## The findings, each fixed at its cause

Each test is in `games/beast/test/probes-findings.test.ts` unless named, and fails without its fix.

| # | Cause | Fix | Test |
|---|---|---|---|
| F1 | `clone.ts` copied `turnState`'s lists but not `out` | `cloneEncounter` copies `out` | F1, and core `step.test.ts` "a copy shares no turnState.out with its state" |
| F2 | The leaf priced a held thing at 0.8 of a catch and nothing a hold keeps | A held thing is a whole catch when the bars, after the next rattle, meet everything coming at the next press (the scarecrow's runners counted) and with a turn of the deck's bars could take the biggest loose thing beside it; the bars the rattle takes are not priced | F2; `value.test.ts` "holds a moth while the bars could take the next moth" |
| F3 | The Counting Man's 8, 10, 6x2 sat under a turn's Block, and his 24 came after he was caged | He opens with Ready or Not 20 (the story has him at the end of his count), then Seek 10, Peek 6x2, One, Two 8; on One, Two he counts on, `Counted` +3 (a hit bonus that never wears off) | F3; `pack.test.ts` updated |
| F4 | Under the Ceiling the forecast said "it holds" and the menu offered a shut the press refuses | `PenView.short`; the line says the door cannot be shut; the menu offers only hold | F4 |
| F5 | I Bet I Can+ was its base | Loud 8, as the other noise cards rise by 2 | F5 |
| F6 | A flag's words named the case key and "(story 6.2)" | "you walked past {room}, and what was in it climbs the stairs ahead of you to the front gate" | F6 |
| F7 | "Four night guards", three in the room | "Three night guards" (bible, and story synthesis's row) | F7 |
| F8 | `mapView` counted a walked-past Unknown stop as ahead | Only stops neither taken nor passed are counted | F8 |
| F9 | Cut the Bars lowered bars with no event | The pen emits `cut` (about the guard) and says "Night Guard 3 takes 2 bars off the pen." | F9 |
| F10 | T3 r3's cut of three plain finds | Given back: Found You! 12, Steel Bars 13, Take Cover 12; better faces 17, 18, 17 | F10 (both) |
| F11 | Never Seen read 4 a status where only Shaken shows | 6 a status, 8 better | F11; `cards.test.ts` updated |
| F12 | The leaf priced the chain as a flat power | The press is run dry on the room at its nerve: a power while the pen and a turn of bars hold it, else the turns of hits the player must wait, at most the burst | F12; `value.test.ts` "Everybody Back In down ..." |
| F13 | Found You! on the Counting Man before the bars could hold him; each loud card after brought a burst nearer | A loose thing the deck's noise brings to its nerve before its bars can be up (a turn of noise for each turn of bars needed) costs those turns' hits, at most its burst | F13 (new); `value.test.ts` "a big thing frightened within a turn's noise ..." |

Theories, each tested (LN85, LN86): F2, hold against shut on the same state (trace: holding three moths won on turn 3
untouched; the first cut of the rule held moths beside the Counting Man to 38 bars and threw them away at the shut, so
the biggest loose thing joined the rule). F12, a trace: Everybody Back In played into chairs at 7 of 8 left the player
unable to play a loud card for eight turns. F13, a trace: Found You! took the Counting Man to 60 of 68 with no bars;
over 50 seeds the act clear went from 26 to 36 against the dead card's 37.

**The boss (F3).** Ten designs read on the reference player at Act 1's size (`boss.ts`). Ramps of 2 to 4 every move
dropped the starter to 0 to 6 of 20 boss fights from full health. The design taken, with every other fix in: the plain
deck of seventeen loses nerve to him in 13 of 20 fights (was 3 of 10), the route decks in 11 to 20 of 20, and the pot
deck lost one of 20 (a sixteen-turn fight); the starter wins 18 of 20 from full health and clears 15 of 20 Act 1 acts
(13 before).

**The starter and one card** (the triage's probe, 20 seeds, acts cleared): nothing 13, a dead card 12, Found You! 15,
Everybody Back In 14, Head Count 11, Room for One More 20, Steel Bars 20, Take Cover 19. No card is played worse than
no card beyond one act, and no one card lifts the starter far above the next (three reach the ceiling).

## Promises the plan made that play broke (the triage's list)

1. LN74, the last boss acts: fixed (F3).
2. Promise 11 under the Ceiling: fixed (F4).
3. LN32, each route deck beats the plain deck of its size: still broken. At Act 2's size the plain deck loses 1 of
   160 fights a route deck wins; the Hype deck reads 0.81 of plain. Open (O1).
4. LN32, no one card lifts the starter far more than the next: holds on the re-read above.
5. Nan's opening choice: open (O2).
6. Story 6.2: the flag's words are fixed (F6); the gate that reads it is A4's.
7. The hidden fork's direction: 0.488, still under half.
8. LN88 and LN79 under the half hand: open (O5).
9. LN81, prize money buys something: open (O9).

Promise 4 changed with the burst fork (above).

## Open, worst first

- **O1 (3). Routes do not beat the plain deck of their size** (LN32, LN37 (4)): read beside the strongest plain decks
  and each route's own deck with its scalers swapped for plain cards. For A3 and A6.
- **O6 (2). LN37 (1), the quiet deck of bars and Block,** is read, not settled; more than one answer is for the next
  T5 round.
- **O2 (3). Nan's opening choice** has no stop or core run-start offer (A4).
- **O3 (3). The dare's risk is thin**: dares won 0.94 for the reference player.
- **O4 (3). Relics show no words** (ask `T4-relic-words`).
- **O5 (2). The half hand makes a place cost nothing** (A6).
- **O8 (2). The hidden fork's measure is blind to its arm**; nothing a hider hides is worth finding at Act 1 (A2, A4).
- **O9 (2). Unspent prize money** (A6).
- **O11 (2). The manual's front page** leaves out the press, the pot, Riled, Hype (words lane).
- **O12 (1). Wording asks already open:** `T4-fright-say` ("loses 4 to Bleeding"), `T4-money-words`,
  `T4-hero-health`, `T4-door-heads`.
- **O13 (1). Smaller content** (the triage's list: The Tenant's scene, Squeeze In and Mixed Company on the turn things
  run in, Room for One More's bars, Day One Hundred at 0 days).

Asks `T5-out-shared` and `T5-unknown-passed` (to harness) are fixed here: core is the gameplay lane's path (F1, F8).

## Lines this stage carries

- **L11**: the forks were settled on their measures with the mended player; one contested fork stays a named variant.
- **P17**: below.
- **LN70**: F10 (Last to Leave is no longer Steel Bars without its Loud); F5 and F11 lift the two cards that read weak.
- **LN74**: F3. He threatens from his first turn and grows worse each time round; a first-turn cage stays possible.
- **LN75**: no route was failed for more copies of its own cards.
- **LN79, LN81, LN88**: F11 and F13; O5 and O9 open.
- **LN85, LN86**: each weak card has its cause found and tested (above), and no round was thrown out for it.
- **LN90**: F2, F12, F13. The forks the unmended player read (burst, rattle) were read again.

## Done, and open

Done: F1 to F12 fixed at their causes with their tests passing; F13 found, fixed and tested; every fork read again
with the mended player; burst closed on stays and written into `forks.json`, the plan, the pen's rules and tuning, the
variants and the tests; hundred-days kept open as count-up.

Open: O1 to O13 above, for later stages; the delve soak test that fails on the base.
