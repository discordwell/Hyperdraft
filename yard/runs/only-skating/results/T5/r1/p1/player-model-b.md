# T5 r1 p1: player-model-b (a model player with the engine's tools, playing to win)

Two whole runs on Hard through `pnpm play:session`, dev seeds. Logs, `report.json` for each run (both pass
`play:session check`) and the turn dumps are in this seat's scratch folder,
`yard-trunk-lanes/only-skating/scratch/T5/r1/p1/player-model-b/` (`run1/`, `run2/`). Notes:
`run/notes/T5-r1p1-player-model-b.md`. Line numbers below are `[N]` lines of that run's log.

| Run | Seed | Arm | How I played | Result |
|---|---|---|---|---|
| 1 | 41 | built (letoff-when `owes`) | To win: Pressure Flips, Kick Turns, Bell-Metal, then 540s; Air taken mid-Act 2 and let go; then every gift | **Won**, 63/70. 19 fights, 2.9 turns a fight |
| 2 | 77 | `letoff-when:standing` | To win on the arm that lets a debt go only while its Bailiff stands; Slate Grip Tape and Hang On; one gift (Nerve) | **Won**, 45/70. 18 fights, 3.3 turns a fight |

## What the play says

1. **The job measured a player that never lands a 720, so it can settle no fork.** In `jobs/T5/r1/p0/` every one of the
   25 arms wins 0 runs of 200, lets 0 debts go and lands 0 720s a run; the arms of step-720, unwind, letoff-when,
   scout-twice, hold-reader and quick-line read the same numbers as the base to the second decimal (plain-fight cost
   2.95, 5.41, 9.72 by act), and the chunks say "drafter: the reference player's run policy (no census lift table
   found)". The same build in my hands won both Hard runs and landed 26 landings of four half turns or more. Theory:
   the run policy drafts by the menu and never puts a 540 and a second spin card in one landing, so every arm that
   changes the 720 is never reached. Test: the census's own table drafter (growth.md: 44.5% runs won) on the fork job.
2. **On the built arm a spin deck makes every gift free, and freed Air makes the run a cruise (LN262, LN296, LN324).**
   Run 1 took Air at a mid-act Rest [131] and let it go with the Huntsman's 720 two fights later [164]; Luck [201] went
   the next fight [208]; Speed and Grip [218, 219] went at [228] and [239]. No Bailiff of a gift ever came in. With Air
   kept, a riding spin line never unwinds and lands a quarter more: the Cook fell on turn 3 to 185 [188], a 33-health
   Mummer took 285 [215], the Oathless (150) took 322 on turn 2 [228]. Act 3's fights after the frees (the Oathless, the
   Bailiffs, the Mummers) cost 0, 0 and 0 health. Theory: under `owes` a debt is only a cost until the next 720, and a spin deck lands one most fights,
   so taking every gift is the best play and the offer asks no judgement.
3. **The standing arm keeps the cost and still lets a spin deck win.** In run 2 a 720 let a debt go only at the Pay
   Wagon, where Nerve's Bailiff stood [107]. The Owing's bare debt [117] stayed through 720s at [124], [139], [157] and
   [161]: Winded on 9 turns, 52 to 24 health over the Owing and the Larder, until its Bailiff was beaten at the Cook
   [170]. I refused 12 of 13 gifts shown. Act 3's plain fights cost 21, 7, 3 and 20. Every boss still fell to 720s.
4. **The 720 is a cliff, and two cards reach it.** ×1.75 at three half turns, ×4 at four. 540 with any one half turn
   (Kick Turn, Frontside 180, Wind Up) is a 720 for 2 or 3 energy; with Bell-Metal any two spin cards that hold three
   between them. Run 2 had no Air and still landed 15 landings of four or more half turns. No landing of mine without
   spin passed 40 except Hang On's (see 6). This is LN347's single route, from the player's side.
5. **The weighing prices timing and the arm wrongly (LN373, LN345).** It listed Luck above Walk on at the Rest before
   the Cook in run 1 [180] and before the Pay Wagon in run 2 [100], where the Bailiff comes on the boss's first turn and
   takes the gift when beaten. On the standing arm it listed Nerve and Speed above Walk on two fights from the boss
   [84]: `weigh.ts` never reads `letoffWhen`, so it prices a pre-boss let-off the arm forbids. Most Act 1 offers stand at
   that last Rest (row 9 is all Rests), which is one reason a weighing player refuses there.
6. **The Held Line works with exactly one uncovered hit.** Slate Grip Tape's Hold, Hang On and a Brace, ridden into one
   hit: Hang On read 27 at the Pay Wagon [104] and at the Cook [181], and both lines finished as 720s (152 [107], 265
   [184]). With two or more uncovered hits the line bails, so I could not use it on Organ Blast or two-foe turns.

## Mechanic actions used

| Action | Run 1 | Run 2 |
|---|---|---|
| Landings / rides | 46 / 9 | 54 / 6 |
| Share of turn ends that ride | 16% | 10% |
| Bails / Hold kept the line | 0 / 2 | 0 / 3 |
| Landings at four half turns or more | 11 (720 ×4, 900 ×5, 1080, 1440) | 15 (720 ×6, 900 ×7, 1080 ×2) |
| Debts opened / let go by a 720 | 6 / 6 (Air, Luck, Speed, Grip, Borrowed Air's, Nerve) | 2 / 1 (Nerve; the Owing's was beaten) |
| Turns Winded | 5 | 9 |
| Gifts shown / taken | 12 / 5 | 13 / 1 |
| Scout / Wind Up played | 3 / 5 | 0 / 4 |

Every ride had one of three reasons: their turn held no hit (the Unbending's Plate Wall [63], Take a Bow [212], Bib Up,
Call an Attendant [268]), Air would keep the spin, or Hold would feed Hang On. A ride with no reader and no spin lands
what two landings would, plus 2 a hit, so I never rode for its own sake (LN350).

## Surprises

- "Before you choose you can also: Walk on (nothing owed) / Air (a debt)" on the first fight's card screen [16], before
  the Stash, and the gods' "Take the wrapped one" a stop later.
- "Mummer is hit for 285: 12 into Block, and it takes 273." [215]
- "The Bailiff is beaten. The debt is paid, and he takes its gift with him." for a debt with no gift (run 2 [170]).
- "Fight won on turn 1." The Teeming's three Crawlers fell to one 540 landing that carried on (run 2 [111]).
- The shop shut itself at 14 coin and the road ran into the next fight; my "leave the shop" was refused [21].
- Scout the Spot printed "You draw Pop Out" and nothing else [123]: the other two stay on top unseen and the engine
  chose by rarity (ask T4-pick-shown).
- Hook Bearings ("While a Bailiff stands, every trick adds 2 more") added nothing with three foes named Bailiff standing
  [238]: it reads only a debt's Bailiff (`mechanics/state.ts` `bailiffsStanding`).
- The driver ran "Land on Bailiff 1 for 75" as the listed "for 55" [239], and "Land on Long Mask 2" as "Long Mask"
  (run 2 [223]). Ask `T5-land-match` to the harness.

## Turns with one plain choice

- Row 9 of Act 1 in run 1: three Rests that lead to the same boss [79]; Act 3's row 9 three Rests in both runs.
- One-way roads ran straight on: the 3b fight after the shop [21]; in run 2 Pressed Men ran into the Walking
  Cathedral, a hard fight I never chose [46].
- About one hand in four held the Hard Pebble, a card that does nothing.

## Rules I read twice

- The net: "a riding line of 25 or more is lost" beside "Lands for 25" [153]. It reads the line's count (14), not what
  it lands for; the ride was safe.
- The ride row says "Rides on with 27 in the line: Ridden 1, every hit on you is 2 more" (the current count) while the
  intents say "counts its Ridden +4 by then" (the next) [38].
- Whether Wind Up carries over a ride: it does (run 2 [178] to [184]), but its words do not say so.
- "The next foe standing, left to right": the carry-on starts from the left, not after the foe landed on (run 2 [151]).
- "Energy 1/3" with one of four energy left under Speed [226].

## The forks, by play

| Fork | Arm my play favours | Turns that show it |
|---|---|---|
| step-720 | `curve`, weakly: the ×1.75 to ×4 step is what makes two cards the whole route; the curve (2.31 at three, 3 at four) lowers the 4 and 5 half-turn landings that were most of mine | run 1 [164], [188], [228]; run 2 [107], [124] |
| unwind | `half` (built): no 720 of mine needed a ride's spin except under Air | run 2 [175] to [184] (Kick Turn's half turn lost to the ride [177], Wind Up made it up) |
| letoff-when | `standing`: it is the only arm under which a gift's debt costs something later for a spin deck | run 1 [131]-[164], [201]-[208], [218]-[239]; run 2 [107], [117]-[170] |
| gift-size | not played; `round1-rise` would have stopped run 1 after three let-offs (the sixth needs nine half turns) | run 1's six let-offs |
| breath | `winded` (built): on the standing arm it is the cost that made me refuse 12 of 13 gifts; on `owes` it is a nudge, since a 720 ends it | run 2 Winded 9 turns [117]-[170]; run 1 5 turns |
| ride-pays | `energy`: Speed's energy on a ridden turn was the only thing that made a plain ride pay | run 1 [225]-[228] (four energy, 322) |
| hold-reader | `spent` (built): it pays for a risk taken in health; with Grip Tape it fed two 720s | run 2 [104]-[107], [181]-[184] |
| quick-line | no evidence (I drafted no Roll Away) | none |
| draw-grows | `flat` (built): decks of 28 to 30 found a 720 most fights at five cards | both runs, Act 3 |
| scout-twice | no evidence (never two Scouts in a turn) | none |
| offer | `weighed` only beside `standing`: under `owes` taking every gift was right for a spin deck, and the weighing lists gifts at the last Rest before a boss, where they are worst. `unasked` fails LN319 on the standing arm (I refused 12 of 13) | run 1 [131], [180], [201], [218]; run 2 [84], [100], [145] |

## The job's readings, from play

- Census duds (`lab/census.md`): Ask Them and Borrowed Air. In a deck that 720s under `owes`, Borrowed Air is
  debt-neutral: its debt is the one its own 720 lets go (run 1 [241]-[243]). Under `standing` both are what the census
  says, since no debt goes before its Bailiff. Their pay changes sign with the 720, which the census player never lands.
- Boss reading (`lab/boss.md`): the Unbending opens with armour and no hit, so riding over it is free; it died on turn 2
  and took no health (run 1 [59]-[67]). The Pay Wagon, the Cook and Lord Alabaster all threatened me (13, 14, 3 and 1,
  19, 7 health).
- Pools (LN332, LN340): Everybody Falls on 8 of 14 card screens in run 1 and 4 in run 2; Hook Bearings shown 5 times in
  run 1. Parties repeat: the Wrights in 3 of 6 Act 1 fights in run 1, the Levy in 4 of 6 in run 2.

## Done, and open

Done: two Hard runs won (one per arm of letoff-when), two checked run reports, this report, ask `T5-land-match`.
Open, worst first: the fork job needs a player that lands 720s before any fork closes; the built arm's free gifts and
freed-Air cruise; the 720 cliff as the only route; the weighing's timing and arm; Scout's hidden pick (T4-pick-shown);
Hook Bearings and the Bailiffs party; the Unbending's idle armour turn; pool and party repeats; the wording items above.
