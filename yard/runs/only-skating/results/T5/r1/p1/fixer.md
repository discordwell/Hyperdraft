# T5 r1 p1 fixer: only-skating's probes

The lane is `yard-trunk-lanes/only-skating/gameplay` at `d7d0b6e8b`, uncommitted. I worked the triage's 18 findings
(`triage.md`) and the late notes placed at T5. All 471 fast tests of the game pass, the triage's 9 failing tests among
them. Scratch: `yard-trunk-lanes/only-skating/scratch/T5/r1/p1/fixer/`.

## The gate, read where I could read it

| Check | Class | At the lane's working tree |
|---|---|---|
| `content.act-seams` | gate | pass: 2 seams, 2 with a scene |
| `content.board-ways` | gate | pass |
| `fights.harder-pays` | gate | pass |
| `players.wins-through` | gate | my census of the bare starter (the gate's player, 200 dev seeds): 18 of 200, over the 5 it needs |
| `fights.every-fight-ends` | gate | my `sim:ends` with the gate's flags: 2,815 fights, 0 cannot end, 166 end slowly, 0 soft locks in 30 first-time runs |
| `content.card-words`, `content.count-twice` | band | pass |
| `content.counts-explained` | band | fail on one fault of nine: ridden shows what it does in 19 of 61 fights |
| the other lab checks | | not run: the stage's gate job makes their readings on this tree |

`pnpm game --game only-skating` passes 35 of 36 steps. The harness's own tests fail at the base too: its lint against
live games reads `harness/test/machine/away-runs.test.ts`, which the trunk added at `881897eb1` (ask
`T5-away-runs-live`).

## What changed, by finding

1. **The bare starter wins no run (gate).** The census's bare starter died in Act 2's last fights and in Act 3's plain
   fights; the Cook and the Lord ended every run that reached them. I mended the fights that cost far beyond their act
   and the two late bosses. Measured with the gate's own player on 200 dev seeds after each step (scratch
   `tools/measure.sh`):

   | Step | Bare starter wins | Drafted, weighed / never / always |
   |---|---|---|
   | as built | 0 | 37 / 38 / 3 (triage) |
   | Act 2 plain eased, bosses 135 and 145, Act 3 plain as built | 1 | 132 / 138 / 5 |
   | Act 3 plain eased hard | 9 to 26 | 164 / 171 / 5 |
   | **kept**: Act 3 plain at about nine tenths | **18** | **163 / 170 / 6** |

   Kept: the heal between acts is the story's seam (full on Regular, nine tenths on Hard); Greedygut 36 health, mends
   3, Block 6; Front Trooper 18, hits 5 and 6; the Cook 120, cleaver from 8, mends 6; Gallery Attendant 40, Mummer 34,
   Long Mask 42, Footsore Trooper 26 (hits 5 and 7), Oathless 110 (18 and 14), each a hit lower; the Lord 125, one
   Attendant at a time. A Rest heal of 40% moved the bare starter from 1 to 2 runs, so it stays at 30%. Each foe's
   comment says its old number and why it moved. Later acts still cost a drafted deck more than Act 1: plain fights 3.04,
   2.77 and 5.4 health.
2. **Seams.** Each act carries its closing and the next its opening, read from the story's seams (`content/map.ts`
   `SEAM_SCENES`). Their speakers join the pack's people.
3. **One route carried every win (LN347).** Runs that never landed a 720 now win 66 of 91, and decks with no route 84
   of 112. The fault "the other routes win nothing" no longer holds. They win because the late acts are easier, and no
   new payoff makes the Long Line, the Quick Line or the Bargain multiply: open.
4. **The offer asks no judgement (LN348, LN351, LN373).** Taking everything is the worst arm (6 of 200), and the
   weighing takes a gift in 119 runs of 200, so a strong player takes some. Judging still ties refusing (163 against
   170). Nerve is 122 of 170 gifts. Theory: Nerve pays every turn, while Speed, Air and Grip pay only on a ride, which
   is 9% of turn ends. At 82% runs won, eight runs of difference is hard to show. Open.
5. **The weighing read neither the fork nor the fights left.** The chance a 720 lets a debt go is now per fight
   (`perFight` 0.14: 0.6 from the stash's six fights, 0.14 at the last Rest). Under `standing` the Bailiff always comes
   and only the boss counts.
6. **Grip's Hold under its Bailiff.** The line keeps Grip's share of its Hold apart (`gripHold`). Its turn start drops
   that share once the Bailiff stands.
7. **The rest of a landing.** It goes to the foes on the named foe's right, then round from the left. The rule's words
   and promise 6 say so.
8. **Hook Bearings** counts every Bailiff on the board, the Bailiffs fight's included.
9. **The Unbending's idle turn.** Turning Round hits 5 (Sentry) and 7 (Captain).
10. **The offer's cost.** Each gift says its debt: the Bailiff at the boss or after a bail, and Winded.
11. **Fork hold-reader closed on its cut (LN353).** The `held` count is gone. Hang On is retuned (LN85) to read the
    turns the line has ridden: +3, 6 more a turn ridden, cost 1. Crooked Grind, Trench Wheels and Air already read the
    ride. The fork leaves `bible/forks.json`, its job chunks and its measure. The Held Line's route deck stays.
12. **Riding is rare (LN350).** The first hit of their turn that would bail spends a Hold, and the line holds through
    the rest of that turn. Two hitters past Block no longer always bail a held line. The ride share did not move (8.9%
    to 9.0%), since few drafted decks hold a grab. Open.
13. **Counts.** Hold and cracks say and claim what play shows: Grip's cut guards, and a crack's gift guards at the turn's
    start. Held is gone. Ridden's fault stays.
14. **Ask Them and Borrowed Air read as duds.** (a) The census adds them to a starter with no spin: ask
    `T5-census-partners`, open. (b) One more debt is now priced at what it adds to every Bailiff at the boss: each
    Bailiff's hit and health grow half again for each other debt, so a third debt costs 7.5 times the first.
15. **The stash's gift on the first card screen.** Core now tells a module's hub which screen it is listed on
    (`HubAt`). The debt lists the stash's gift on the stash's own screen and on the board after it. The gods' line still
    plays at home, after the gift: open.
16. **The forks** are written into `bible/plan.ts` (`FORKS`, each dated, with its numbers). Ten are closed.
    `letoff-when` stays open as the variant `standing`. Measured after finding 5: owes 163 / 170 / 6, standing
    163 / 166 / 1. Neither orders weighed over never, so it waits on finding 4.
17. **Words.** A landing of five half turns says "a 900". The other screen words are open (below).
18. **Smaller.** A retuned Frontside 180 broke the mechanic page's worked example (turn 5's 23). One Rest through the
    last row broke `content.map-made` on 1 map in 1,500. I undid both, and both are open.

## Fights that end (found here)

The gate would have failed on the base too. The lab's reading held one soft lock, the Cook (a2_boss), with "the line"
read as work undone 13 times. On this tree the first-time player's runs held two, the Cook and the Lord, both lost
positions: 27 and 55 health against two Bailiffs hitting 14 and 24. The cause is the reading of "work undone". Her own
landing empties the line at every turn's end. The line's count did not state that (`empties`), so a loss in which she
landed every turn read as a soft lock. The line's count now states `empties: "turn-end"`: a landing spends it, and only
a ride keeps it. Read again: 0 soft locks. Test: `test/counts.test.ts` "five counts, in 13.6's order, ...", which
asserts the line alone states it.

## The job's readings

- **Census.** No card moves on it: the bare starter wins now, but ask `T5-census-partners` is open, and the lab census
  predates this tree.
- **Growth.** It paid before (+4.93 fights a run). The gate job reads it again.
- **Boss.** Every boss's and elite's move does something now.
- **Strength.** Nothing moves: the starter-work table credits no card (ask `T5-strength-credit`).
- **Player cause.** It reads the content as the cause. The content is mended.
- **Pool.** Noted for A3 (LN332, LN340): two rares, and the same two stash parts twice.

## LN315's readings (drafted, built arms, this tree)

Let-off: 67 of 200 runs, the first in Act 1 in 4, Act 2 in 37, Act 3 in 26. The power: 119 runs take a gift, and win
as often as runs that never do. The debt: 298 Bailiffs at a boss, none outside. Cruise: the 4 Act 1 let-off runs won
all 4, plain fights 3.71, 0.76, 2.24. Parties: two of fifteen (knights, troupe) change the end of her turn on a fifth
of turns or more.

## Routes each closed arm leaves

The 720 comes together with the first 540 and any half turn. The Long Line (grinds, Pop Out) and the Quick Line (flips,
Roll Away) clear their line with partners and now win runs. The Bargain rides on the 720. The Held Line is grabs and
Hang On, paid by riding.

## Promises play broke

Promise 6 (mended), promise 15 (mended), promise 25 (mended: the offer says its cost, and the stash's offer stands
beside the stash). Promises 10 and 6 are reworded to the mended rules.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| Ease Act 2's worst fights, Act 3's plain foes and the two late bosses until the bare starter wins 18 of 200 | Keep the built numbers (the gate fails), or ease Act 3 less (1 of 200) | The table under finding 1. The drafted reference wins 82%, above `hard.band`'s advisory 50%. A3 and A6 set the game's numbers | Set the foes back in `content/act2.ts`, `act3.ts` |
| Heal between acts from the story's seam (Hard 0.9) | The simulation's 0.75 | The story asks it (seams) | `SEAM_HEAL` in `content/map.ts` |
| Hang On reads the turns ridden | A grab that guards the line (the triage's example) | Hold-reader closed on its cut. The ride is the count other cards read, and finding 12 asks a ride worth taking | `cards.ts` `hang_on` |
| A Hold spent keeps the line through the rest of their turn | A bail that keeps a share, or a ride that grows | Two hitters past Block always bailed a held line | `ride.ts` `holding` |
| `letoff-when` left open | Close on `owes` by the fork's direction | Neither arm orders weighed over never | Set `letoffWhen` |
| Remove fork hold-reader from `forks.json` | Keep its arms | Its `grabs` arm sets a switch that no longer exists | Restore the fork with a new arm |
| Core `HubAt` on a hub's menu | Ask the harness | Core is in the gameplay lane. The parameter is optional, and other games' hubs ignore it | Drop the parameter |

## Tests added

- `test/probes-t5.test.ts`: "finding 12: a Tail Grab's Hold keeps a ridden line through three troopers' hits past
  her Block"; "finding 15: on Act 1's first card screen no gift is listed; on the stash's screen and the board after,
  it is"; "finding 17: five half turns read a 900, four a 720". Each fails without its fix, checked.
- `test/weigh.test.ts`: "prices a Bailiff at his hits by the act, and one more debt at what it adds to every Bailiff at
  the boss (T5 finding 14)".
- The triage's nine tests now pass, one for each of findings 2, 5, 6, 7, 8, 10 and 11, and two for finding 9.

## Done

- Findings 2, 5 to 11 and 15 mended, each with a test. The gate's false soft lock mended, with a test. Finding 1 mended and measured. Findings 13, 14 and 17 partly
  mended.
- Ten forks closed and written into the plan.
- One ask filed: `T5-away-runs-live`.

## Open

See the result's `open`. The main ones: the offer does not separate weighed from never (finding 4); the drafted
reference wins 82% on Hard; riding stays at 9%; the routes other than the 720 have no multiplying payoff; ridden's
count; the screen words; Frontside 180; the last row's Rests; fork `letoff-when`.
