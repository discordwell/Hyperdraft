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
