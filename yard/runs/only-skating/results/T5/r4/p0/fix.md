# T5 r4 p0 fix: only-skating's probes, the fix round for `fights.every-fight-ends`

The lane is `yard-trunk-lanes/only-skating/gameplay` at `a22b19c59`, uncommitted. The round's gate failed on
`fights.every-fight-ends` (gate): three of the first-time player's lost fights read as soft locks, all at the Pay Wagon.
`players.wins-through` and `content.counts-explained` were carried by the runner (LN391 to A3, LN392 to A6) and are
not this round's work. Scratch: the seat's folder (`pnpm yard stage scratch T5 --game only-skating --round r4 --part p0
--seat fix`). New regression tests: `yard/games/only-skating/test/probes-t5-r4.test.ts`, and one in
`test/example.test.ts`.

## The soft locks: the Pay Wagon's call added health every round (LN154, B5.29-fights-end)

**Cause.** The wagon calls a Trooper (13 health) in every round of five moves. The first-time player's thin decks
(9 to 10 cards, a debt's Bailiff standing) reach it at 31 to 55 health. Played on from turn 2, the strongest player
fells each Trooper and loses a damage race: the wagon stood at 21, 5 and 20 when the hero fell in turns 17 to 20. The
reading saw the Trooper's health come back each round (9 to 13, 7 to 13), and in seed 1000108 her own Ridden on the
wagon (0 to 2) as she rode and landed. Each call put 13 more health on the board, so the work of felling a Trooper
was undone by the next round's call.

**Mend (rule, not a cap).** The wagon pays each Trooper it calls 13 of its own health:

- `mechanics/line/foes.ts`: a new foe word `wages`. The acting foe loses `n` health for each foe that its current act
  called in at this moment (core `loseHp`, so Block does not stop it). A call that brings no one, with three
  Troopers standing, costs nothing. The foe's words say "pays 13 of its own health for each", and the event reads "The
  Pay Wagon pays 13 of its own health for the one it called." The line's check names a `wages` word with no call
  before it in the act (`line.wages-no-call`).
- `content/act1.ts`: the call is `Call a Trooper: 1 Trooper arrives, pays 13 of its own health for each and 6 damage`,
  and a trait says it from the first turn: "Paymaster (It pays each Trooper it calls 13 of its own health)". The
  number is the Trooper's own (`TROOPER_HP`).

A call now moves health onto the board and never adds to it. Felling a Trooper is felling the wagon, and every
landing on any foe is progress. Nothing caps the calls, the turns or the fight.

**Read on the lane** (the gate's arm: `pnpm sim:ends`, the ladder's search rung, Hard, dev seeds 0 to 199,
`--first 30`; scratch `lab/fight-ends.json`, `ends.log`):

| Reading | Gate (r3 content) | Lane now |
|---|---|---|
| Fights read | 3,611 | 3,633 |
| Cannot end / end slowly / the player's | 0 / 120 / 0 | 0 / 94 / 0 |
| First-time player: soft locks / lost positions / won from turn 2 | 3 / 12 / 15 | 0 / 15 / 15 |
| Seeds 1000087, 1000108 (the Pay Wagon from turn 2) | lost in 20 and 17 turns | won in 17 and 14 turns |

The 15 lost positions repeat nothing. Thirteen of them are lost within 2 to 4 turns of turn 2, most at the Pay Wagon
or Gristle the Cook with a thin deck. On the lane, `pnpm yard check --check fights.every-fight-ends` passes: 3,633
fights examined, 0 soft locks.

## Also done

- **Band `content.dud-census`, `content.census-route-unread` (Mixtape).** `players/census.ts` states a `mixed`
  census route: Mixtape twice and a trick of each kind (Kickflip, 50-50, Tail Grab, Kick Turn, Boardslide, Melon).
  The census can now read Mixtape where its count is fed. Every reader of a count the starter never feeds is now in
  a route deck (Everybody Falls counts bails, which any riding line makes).
- **Ask `T7-lookalike-fixture` (from graphics).** `test/words.test.ts` runs `page.look-alike` on a root whose manifest
  names no client (`test/fixtures/no-client`). Once the slice's client is named, its sweep no longer draws the line's
  fixture game through the real pack.
- **Ask `T7-hold-word` (from graphics).** On a card, "hold" now means only the line's Hold. Wind Up reads "If the line
  has a spin trick when it lands", Cracked Deck reads "for each gift of the gods you have", and Owe It reads "4 more
  for each gift of the gods you have". The scale count is "gifts you have" (`types.ts`, `scales.ts`, the plan's
  `SCALES_SAID`).
- **Ask filed: `T5-ridden-resets` (to harness).** The stall reading's count-resets reads every status. It took
  Ridden, which her own ride sets and her own landing clears, as a count that comes back, so seed 1000108's lost
  race read as a soft lock. The game's part is mended above. The reading's gap is the harness's.

## Not acted on, and why

- **`content.dud-census`: Ask Them and Borrowed Air.** The census that names them is untrusted: its player wins 0 of
  200 runs (`B5.29-wins-through`), so no difference it reads belongs to one card. Retuning them on it would act on an
  untrusted measure. They wait for the band round with a trusted census.
- **`players.wins-through` (LN391, A3).** It is carried. The wagon's mend lowers the Act 1 boss's effective health in
  long fights (3 calls are 39 less), which moves this reading the right way. I made no census here (8 thread-hours on
  a machine at load 115 to 200).
- **`content.counts-explained` (LN392, A6)** and **the ride's risk (LN393, A1)**. Both are carried, and this round
  does not touch them.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| The wagon pays each Trooper it calls his health | Troopers flee when the wagon falls (last-train's Company Town, LN284) | The searching player weighs every foe's health alike (sim `eval.ts`), so under flee it would still land on Troopers and lose with the count cycling. Under wages, all 3 traps flip and the lane shows 0 soft locks in 30 first-time runs | Drop `line("wages", TROOPER_HP)` from `content/act1.ts` `WAGON.call` and the Paymaster trait; add a flee on the wagon's fall in the line module |
| 13, the Trooper's whole health | A smaller wage (a call still adds health) | Any call that adds health leaves a lost race reading as a count that comes back | `content/act1.ts` `TROOPER_HP` passed to `wages` |
| Only the Pay Wagon pays | Every caller pays (the Provost, the Crawlers, Lord Alabaster) | The gate found only the wagon. The Provost's and Lord's fights are short, and the Crawlers call themselves | Add `line("wages", n)` after their summons |
| A `mixed` census route for Mixtape | A sixth route in `players/decks.ts` `ROUTES` (it would change the forks' populations) | The census needs only `{ id, cards }`, and the forks keep the plan's routes | `players/census.ts` `MIXED` |
| An ask for the Ridden misreading | Edit `packages/sim/src/fight-ends-read.ts` here | It is every game's reading, and the harness owns it; it no longer holds this game | Answer `T5-ridden-resets` |

## Open, worst first

1. **`players.wins-through` (gate, carried to A3 as LN391).** The measuring player wins 0 of 200 with the starter.
   Not re-read here.
2. **A ride never risks a bail (carried to A1 as LN393).** This is the step back round 3 asked for.
3. **`content.dud-census` (band).** Ask Them and Borrowed Air read as duds on an untrusted census. Mixtape's route is
   now stated.
4. **`content.counts-explained` (band, carried to A6 as LN392).** Ridden shows what it does in 14 fights of 53.
5. **The stall reading takes her own Ridden for a count that comes back (ask `T5-ridden-resets`).**
6. **`content.pool-seen-census` (advisory).** The uncommon pool is 13 of the 20 it needs, the rare pool 2 of 11 and
   the relic pool 11 of 15. A3's pool.
7. **`players.growth-use` (advisory).** There is no reading: no person has played this build.

## Late notes

56 rows at every read (LN257 to LN393), unchanged from start to finish. The result lists each row.

## Verification

- The game's tests pass on the lane: 525 tests in 33 files (`vitest run games/only-skating`). The typecheck
  (`tsc -p games/only-skating/tsconfig.json`) reports no errors.
- These checks pass on the lane (`pnpm yard check --check`): `fights.every-fight-ends` (gate), `fights.harder-pays`
  (gate), `content.board-ways` (gate) and `content.card-words` (band).
- With the wages word taken out of the wagon's call, 4 tests fail: the two pay tests, the seeded trap test and the
  section 9 fight's turn 5 test. With `players/census.ts` put back to HEAD, its 2 tests fail.
- The two asks I took are answered (`pnpm yard ask --answer`). No core, protocol, sim or harness file changed.
