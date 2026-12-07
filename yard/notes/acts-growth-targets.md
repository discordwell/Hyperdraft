# Acts 2 and 3: growth targets for the whole-run job

Fixes the whole-run job makes in Acts 2 and 3 (they live on `yard-acts` and `yard-hub`), written by the steps that set
Act 1's curve. Each item says what it fixes, the owner's words behind it, what was measured, and what to do.

## Summons and calls: one call brings one person (tune-summons, 2026-12-06)

The owner (BRIEF 5.13, 2026-12-06): "Okay it doesn't have to be a test-enforced rule. The summons weaken their summoner.
Honestly being able to call in one guy is fine. It's okay if you have somebody who's very easy to kill and he calls in a
very hard person so then you want to kill him quickly. It's more like there was one guy who was calling two dudes and
that's kind of crazy. It just feels like the numbers are getting out of hand."

So no rule says who may be called (a weak caller who brings a hard person is a good fight). What is held is the count,
as Act 1 now has it (`yard-core2`, `content-noir/test/summons.test.ts`): **one call brings one person; a person who calls
keeps at most one of that type in the room ("up to 1", rule 55, which counts the room's own of that type too); a boss
keeps at most 2 of his minions; every arrival a room makes has a cap; and no room's head count runs away.** When Acts 2
and 3 join a branch that carries `summons.test.ts`, its first test fails on every item below until it is fixed.

### What the owner met (measured, read only)

The build the owner played, yard-hub 17a6f39b (Acts 2 and 3 as on yard-acts 3854f4b8 but one hook), exported to a
scratch folder and played by its own sim: the expert preset on Hard, its own route, dev[0..300), 3651 fights (206 runs
reach Act 2, 26 Act 3). Tools: `notes/tune-summons-tools/counts.ts` (static) and `headcount.ts` (in practice; on
yard-core2). "Called type at once" is the most of the summoned type standing at once in a fight (mean/P90/max over the
fights); "his own at once" is the most he called standing at once.

| act | source (its HP) | one call | cap | how often | where (largest row, killing nothing) | in practice on Hard |
|---|---|---|---|---|---|---|
| 1 | Big Sal (36) | 1 Goon (18) | **2** | every 3rd turn from his 2nd | his office opens with two Goons (row 4) | Goons at once 2.1/2/3, **his own at once 2**, 1.4 called a fight (P90 3, max 5) |
| 1 | the Professor (44) | 1 Pickpocket (18) | **2** | every 3rd turn | the School (4) | Hard's third elite, 17 fights; his own at once 1 |
| 1 | the wine cellar's drain | 1 or 2 rats | 6 | every turn | 8 | rats at once 4.8/6/6, head count P90 7 from turn 3, **10 at most** |
| 2 | **Picket Captain** (24, caller) | 1 Sandhog (30) | **2** | his opener, then every 3rd turn | Union Hall (the midpoint, every run; 8), the Steward in the Footing (8), Glass Plates (8), Pour Night (elite, 4), Coffee on the Picket Line (9) | Union Hall: Sandhogs at once 1.7/2/2, head count P90 5-6, max 8, **39 deaths in 144 fights**; the Steward 1.8/3/3 |
| 2 | **Benny Lusk** (84, elite) | 1 Flatfoot (20) | **2** | every 3rd turn | Benny's Envelope (6; opens with two Flatfoots) | Flatfoots at once 2.1/2/3, **his own at once 2**, 2.2 called a fight (P90 4, max 5), 11.4 turns |
| 2 | the Bookkeeper (18) | 1 Bootlegger (26) | 1 | every other turn | Rosa Hears Things (8), the Deacon's Furnace (elite), the Policy Writer (9) | one at a time |
| 2 | Harlan Dunne (210, boss) | 1 Sandhog | 1 | every 3rd turn | Sluice Gate Nine (2) | one at a time; 24 deaths in 50 fights |
| 2 | the Tunnel Mouth (room) | 1 Bootlegger (26) | **3** | turns 2 and 4 | 8 | Bootleggers at once 1.4/2/2, head count P90 7 at turn 4 (7 fights) |
| 3 | **Masked Guest** (32, never attacks) | 1 Lamplighter (34) | **2** | his opener, then every other turn | the Civic Improvement Ball (7), the Lamplighter's Round (6), Stop Press (7), Ashworth's Mirrors (elite, 6), the Shell Game (8), the Dead Cart (7) | the Ball: Lamplighters at once 2.3/3/3, **his own at once 2**; Ashworth's Mirrors: his own at once 2, 22.3 turns |
| 3 | the Long Stair, the Spur (the Landlord, a Scene); the Reading Room, Every Death in Harrow (a rival's result) | 1 Guest from Below (26) | 1 | every 3rd turn / once | 4 to 7 | one at a time |
| 3 | the Long Night (a rival's result) | Hale's Shadow (70, the boss's second body) | **none** | once | the Long Stair, the Spur (4) | once a fight by the rival's meter |
| 3 | the coal cellar (Act 3) | 1 rat | 4, its backup **6** | every turn | 9 | head count P90 7 to 9 from turn 2 (6 fights) |

**The owner's "one guy who was calling two dudes"** (inferred): most likely **Big Sal on yard-hub**, the Hard run's
forced first elite, so met in both of the owner's runs: one man and two Goons his equal, called back up to two, his own
two at once in practice. yard-core2 already cut him to one boy and "up to 1" (tune-fights, 2026-12-06), and Act 1 comes
from yard-core2. In Acts 2 and 3 the same shape, in the order the owner most likely met them: **the Picket Captain at
Union Hall** (every run's Act 2 midpoint: a 24-HP caller who opens by calling a 30-HP Sandhog to the one already there,
and the act's biggest killer on Hard), **Benny Lusk** (calls Flatfoots up to two, two of his own up at once), and **the
Masked Guest** (never attacks, rings a 34-HP Lamplighter in every other turn, up to two).

### The fixes (to make when Acts 2 and 3 are resized)

1. **Picket Captain**: Call the Line up to 1 Sandhog (was 2). The weak caller who brings a hard man stays (the owner's
   "kill him quickly"); he never keeps two. Union Hall opens with a Sandhog, so he calls only once it falls.
2. **Benny Lusk**: Call It In up to 1 Flatfoot (was 2).
3. **Masked Guest**: Ring for the Staff up to 1 Lamplighter (was 2).
4. **The Tunnel Mouth**: Up the Tunnel up to 2 Bootleggers (was 3), or say the job its 3 does (it is a room, a swarm the
   gate stops: measure the head count on Hard first).
5. **Hale's Shadow**: the Long Night's summon gets a cap, `upTo: 1` (it has none; one Shadow is the design).
6. **The Act 3 coal cellar**: its backup up to 4 (was 6), as Act 1's.
7. **Text the mechanic does not match**: story section 10 (`02-story.md`) says Harlan Dunne's Men in the Water brings "a
   Sandhog, up to 2" and the Sluice's Scene "a Sandhog climbing out (up to 2)"; the content has Men in the Water up to 1
   and no Sandhog in the flood. Make the story say what the code does, or the code what the story says.
8. Keep every call at one person (`count` 1). Then `content-noir/test/summons.test.ts` passes for all three acts with
   no exception but the owner's cellar.
9. Measure after: Union Hall, Benny's Envelope, Ashworth's Mirrors and the Ball on Hard, the strongest line first. Rows
   of 8 or 9 come from rule 185's calendar and the waves, not from calls (Union Hall, Glass Plates, Coffee on the Picket
   Line): crowds stay (BRIEF 5.10), but read them against the act's band when the acts grow.

## Enemy HP and damage by act, for the bold build (tune-cards, 2026-12-06)

The owner (BRIEF 5.10, 2026-12-06): "Slay the Spire enemies gain significantly in health over each act. The enemies here
don't, not really ... you need to both allow for bolder play and plan for bolder play." The maintainer's reading: enemies
grow by act on Spire's shape, sized for the bold build, not the cautious one: a deck that never built falls behind, a
deck that built still feels broken. Act 1 sets the curve. Hard's +10% on elites and bosses (rule 137) is kept on top.
With the heal between acts full on Regular and 90% on Hard (rule 101, BRIEF 5.14), HP carried in is no lever: each
act is its own budget, and its boss may take a built deck close to the edge.

### Act 1 as tuned (the index, 1.0; yard-core2 after tune-cards, Regular numbers)

Measured from the content (`notes/tune-cards.notes.md`; a case's board is every enemy in its first wave and its waves,
the calendar's flagged people left out; an elite's last wave counted once):

| tier | board HP over all waves: mean (range) | first wave | the largest enemy | single hits |
|---|---|---|---|---|
| ordinary (19 cases with people) | 81 (30-106) | 32 | 32 (Mugger) | 2-11 |
| elite (3) | 130 (118-152) | 36 | Big Sal 50, the Peacoat 48, the Professor 62 | 5x2 to 9 |
| boss (3 forms) | 234 (224-245) | 138 | the Ragman 180 (Hard 198) | 3 to 11, 7x2 |

Played on Hard by the expert (shipped policy before the refit, dev[0..300)): ordinary 3.8 turns, 6.6 HP; elites 5.2
turns, 9.8 HP; the boss 8.5 turns, 18.8 HP. A committed build that took its deck's power kills the Ragman in 5.3
(the bruiser) to 7.4 turns (legwork), the expert's mixed build with Bad Temper in 6.2 (fight only, 70 HP).

### The targets (Spire's ratios at Ascension 0, scaled; numbers are the maintainer's and move by measurement)

Spire's normal encounters grow about x2.1 into Act 2 and x1.4 again into Act 3, elites x1.6 then x1.25, bosses x1.6 then
x1.5, single hits about x1.5 and x2.2, and turns stay flat (normal 3.3 / 4.7 / 4.4, elite 5 / 5 / 6, boss 9 / 9 / 8-9),
so a committed deck's damage a turn roughly doubles by Act 2 and triples by Act 3
(`notes/tune-research-bold.md` section 1, `docs/yard/research/gap-spire-run-data-act-and-fight-loss.md` Table 2).

| | Act 1 | Act 2 | Act 3 | Act 2 over 1 | Act 3 over 2 |
|---|---|---|---|---|---|
| ordinary board HP (mean) | 81 | about 160 (60-210) | about 225 (85-300) | x2.0 | x1.4 |
| ordinary largest enemy | 32 | 45-65 | 65-90 | x1.6-2.0 | x1.4 |
| elite board HP (mean) | 130 | about 210 (190-245) | about 270 (245-320) | x1.6 | x1.3 |
| the elite himself | 48-62 | 80-100 | 105-130 | x1.6 | x1.3 |
| boss HP (the boss himself) | 180 | about 305 | about 460 | x1.7 | x1.5 |
| boss board | 234 | about 400 | about 600 | x1.7 | x1.5 |
| a single hit | 2-11 (elites 5-9, boss 3-11) | x1.5: 3-16 | x2.2 over Act 1: 4-24 | x1.5 | x1.45 |
| growth inside a fight | elites and bosses gain Grit (lint 17) | and one ordinary person in three gains Grit or calls one | most people gain Grit every 2-3 actions | | |
| turns, the expert's typical build | ordinary 3-4, elite 5-6, boss 8-10 | the same | the same | flat | flat |

Hard adds 10% to every elite and boss on top (rule 137, `eliteBossHp`); Regular is a small step below Hard, never set by
proportion without being measured.

### What yard-hub's Acts 2 and 3 have now (the census, `notes/tune-damage-census.notes.md`)

On yard-hub 17a6f39b (the build the owner played) every-wave ordinary HP grows only x1.28 then x1.40, the largest
ordinary enemy stays at 32 / 30 / 38, elites grow x1.5 / x1.23 and bosses x1.54 / x1.36, measured against the old Act 1
(elites 36-48, the Ragman 150). Against the grown Act 1 above, Acts 2 and 3 fall further behind: an Act 2 boss of about
230 against a Ragman of 180 is x1.3, not x1.7. Resize (in order of what the owner meets first):

1. **Ordinary cases** carry most of the gap: grow every Act 2 person's HP to x1.6-2.0 of Act 1's (the Mugger's 32 becomes
   about 55; a Sandhog 30 becomes about 50), so a case's board is about 160; Act 3 another x1.4. Grow the waves' people,
   not only their number: crowds stay (BRIEF 5.10) and one call brings one person (BRIEF 5.13, above).
2. **Elites**: Act 2's three to 80-100 HP each (Benny Lusk 84 is at the floor), Act 3's to 105-130; their returning waves
   on the same ratio.
3. **Bosses**: Harlan Dunne to about 305 (210 today), Mayor Hale to about 460 (and his Shadow on the same ratio). Give
   Hale a per-turn loss limit (Spire's Heart's Invincible: about 35-40% of his HP) so a broken deck still plays three
   or more turns of the last fight: a cap with a job on an enemy, not on a card.
4. **Hits**: every Act 2 attack x1.5 of its Act 1 kind, Act 3 x2.2, read against lint 8's incoming bands (the bands
   scale with them).
5. **Each deck's power gets its answer** in Acts 2-3, weakening its axis without nullifying it (Spire's Nob, Time Eater):
   a person who hits back per hit taken (multi-hits times Grit), one who clears Bleeding from the room every few turns
   (The Long Con), one who shuffles your draw pile (Dead to Rights, Paper Trail), one who taxes each card played (On the
   Payroll), one who blanks a symbol a turn (Airtight Case, Method).

### How to check it (when Acts 2 and 3 join a branch with these cards)

- Measure on Hard first, the strongest line named (the owner's deck, each forced deck with its power) beside the refit
  expert; Regular after.
- A deck that never built falls behind: the starter with only upgrades (Study, never a reward) loses the Act 2 boss on
  Hard; the expert's mixed build that took no power reaches the Act 2 boss in about 11-13 turns, and its Act 3 elites in
  7-8.
- A deck that built still feels broken: each deck's bold build (its power and its multiplier) kills an Act 2 elite in
  about 5 turns and the Act 2 boss in 8-9; the owner's multi-hits-plus-Grit line beats Act 3 ordinary cases in a median
  of 3-4 turns and the Act 3 boss in 6-9.
- The leaving build at the start of Act 2 deals about x1.6 Act 1's damage a turn (P90 70-80, its best turn 120-150).
- Hard, three acts, the strongest line: 30-50% won (a strong human loses close at the final boss on a second run); the
  expert preset 10-25%. Each weaker preset pays clearly more.
- Watch Gin Mill with Dutch Courage (Grit 10 to 18 on turn 1 of every fight; about 4% of runs) as a named build: read,
  not capped.
