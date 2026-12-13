# T3 r4 p0 draft-4: Cornered

Round 4 of beast's mechanic, drafted fresh and blind on the owner's words of 2026-12-12 (LN170 to LN180, LN187, LN192 to
LN199). The draft is in the gameplay lane of `beast` (`yard-trunk-lanes/harness`, branch `yard/beast/T3`, uncommitted):
`docs/yard/beast/mechanic/draft-4.md`. It overwrites round 1's draft-4 at that path. Its simulation is in my seat's
scratch folder (`pnpm yard stage scratch T3 --game beast --round r4 --part p0 --seat draft-4`): `sim.py`, `trace.py`,
`runall.sh`, `rerun.sh`, `agg.py` and the result files in `out/`. Section numbers below are the draft's.

**In one paragraph.** Every card is free and loud: it frightens the whole room. A thing whose nerve fills runs for the
one cage in the room and is caged at once if the bars cover its hold; if they do not, it is **Cornered** and hits half
again as hard until they do. At the end of his turn the Beast may hold the door shut on a Cornered thing himself, paying
the bars' shortfall in health. Each thing caged frightens the rest by a quarter of its nerve. Hype is kept as the owner
understood it, and a rule now reads it: every aimed scare adds his Hype. There is no held door, no panic, no burst, no
rattle, no pot and no days on the door. Two core counts (Fright and Hype) and the cage's bars, each by its parts; three
routes (the Host, the Volume, the Big Box); a map carried from round 3 with the core's rules as merged.

## The gate, part by part

No check is registered for T3; the session judges the gate by hand against the words of T3's gate in
`yard/harness/graph.ts`.

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Two modules, `cage` (defining) and `dare` (risk), each member mapped to the contract as built, with HR-A's members (atZero `stays` for Cornered, the `caged` batch, `cardOp` with a target, `playedStaysOut`). The press is an end-turn payload (whom to hold the door on, at most eight options, each scored, no `grow`). No new core member is asked. Three paths T4 confirms against core before writing the module, each an ask to the harness if it fails | 13.1, 13.4 |
| Three or more growth systems (L9) | Four: the deck, Ruth's pages, trophies, the block. Each multiplies the others, with a worked line | 7 |
| The risk module writes none of the defining module's state (L62) | `dare` keeps its own list, reads the cage's public `caged` events, bills a chassis hit and pays prize money. Crowd Pleaser's Hype is the cage's to give (a trophy the cage reads), so the dare writes no Hype. The test: the cage's state byte-equal around every dare member, and a planted dare that takes a bar is stopped | 6, 13.2, 13.3 |

## What the brief asked, item by item

| Asked | Where |
|---|---|
| What is scarce in a turn, in one sentence | 1 |
| Its engine size from the research's account | 14 |
| A whole example fight, turn by turn | 11 (from `trace.py boss 1000024 1`) |
| Three or more growth systems that multiply, and their routes, each with its scaler and what the player arranges; a route that breaks the game a little; none reaching its height alone | 7, 8.1 to 8.3; read three ways in 16.2 |
| The research's copy checks, a line each | 15 |
| Hidden intent only with a visible answer the player chooses | 10 |
| A place for the built things of a fight the story names, and what is made from what | 12.1, 12.2 |
| The map: kinds of stop, rows, widths, spacing; a harder fight pays more | 12.6 |
| A small simulation with a random, a greedy and a searching player over the same fights, each route's scaler read alone, with partners and among random cards | 16 |
| Unlike the reference's turn and every other yard game's (B5.16-own-turn) | 1, 15 |

## The simulation, in short

Population: 40 seeds of each pool, each seed playing each of the eight rooms once (320 fights a deck and player; 640 for
the four random draws), plus 40 whole acts with health carried for the starter readings. Dev seeds, confirm in brackets.
Players: random, plays every card (a first-time person), greedy (one ply), search (a beam of eight over the turn's plays),
turtle (the safest slow line, LN180). Every pool ran under a lease of the worker lock (`lease.ts`, one or two slots as granted).

| Reading | Result | Draft section |
|---|---|---|
| The starter at Act 1's size, acts of 40 cleared with health carried | search 37 (37); plays every card 33 (35); greedy 7 (6); random 0 (0); turtle 6 (5). Fights won 82.8% to 100% | 16.3, 9 |
| A card taken against a card that does nothing (starter + one card, Act 1) | every plain find 36 to 40 acts against 10; the cards that need partners (readers with nothing to read, multipliers, Built to Last, Room for One More, Squeeze In) 10 to 32; the top nineteen within 38 to 40 | 16.4 |
| Two cards that draw against one (plain deck of seventeen, Act 2) | 10.8 against 12.6 health a fight; a card that does nothing costs bosses: 20, 2, 0 of 40 | 16.4 |
| The Host read three ways, Act 3's size, bosses | full 18 (25) of 40; alone 0 (0); random 10 (22) of 80; plain deck 9 (9) | 16.2 |
| The Volume read three ways, Act 3's size, bosses | full 27 (24) of 40; alone 9 (6); random 9 (6) of 80; plain deck 9 (9) | 16.2 |
| The Big Box read three ways | Act 2: full 22 (19), alone 23 (15); Act 3: full 3 (5), alone 7 (4), plain 9 (9): not yet a route | 16.2 |
| The things-caged cards read as a route | alone 39 (40) and 21 (24), full 29 (30) and 3 (6): they ask nothing, so they are no route | 8.2, 16.2 |
| The safest slow line (turtle), Act 2 | plain deck: 5 bosses of 40 against the search's 34, 18.0 health a fight against 14.6; Host and Volume decks: no boss, about 30 health a fight | 9 |
| Each rule the other way (30 dev seeds) | the echo by class costs every deck; caging only at the turn's end costs the first-time player; the Hype rule is the Host's spine; Cornered's size and holding the door move little for the search, which seldom meets them | 16.5 |
| The hand | half the deck makes size the whole of a deck's power (under 3.5 health a fight for every deck of seventeen); five kept in hand is not trusted (the leaf has no price for a held card) | 16.6 |
| Bigger holds (a probe, 20 dev seeds) | half again and twice lower every deck alike and take the routes' lead away | 16.3, 17 |

Faults found in my own simulation while working, mended before the readings above: a rule set by one job leaked into
the next job in the same pool worker (every rules and hands reading was run again), and a tried version of Room for One
More was left in the code (reverted to the draft's words; every reading that held it was run again).

## Carried, dropped, and why

The draft's section 18 has the whole table. In short: kept the cage and its door, Fright and nerve, Hype, the dares, the
map, the answer to a thing frightened too far (as holding the door); dropped the held door (LN179, LN180), panic and
bursts (LN152 to LN156), the rattle, the pot (LN173, LN174), the days on the door and the lock at a hundred (LN171,
LN181; the owner's example is built as the card A Hundred Days, with its dated comment); changed the hand from half the
deck to five (research 10.5; LN75) and the press from held-or-shut to whom to hold the door on.

## Asks

None filed. No open ask to gameplay is one this stage must close (the five open are for the acts' content). Graphics'
`T3-pen-screen` and `T3-pen-cage` hold for the cage; the draft says what is no longer drawn (13.4).

## The checks besides

- **Names.** `titles.py check` on every card, status and trophy name: two first-drafted names were SCP entry titles and
  are renamed (an over-the-shoulder prank, a pop-up box); the rest pass. `belongs.py check` and `entries.py check` exit 0
  on the draft (the copy checks cite outside works by their belongs rows).
- **Numbers.** No target's number is written in the draft, the simulation or this report.
- **The lane.** One path changed: `docs/yard/beast/mechanic/draft-4.md`. Nothing committed. No process of mine is left
  running.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN200, 86 rows; none was added while I
worked.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. The draft keeps it: he cages, and a fight is won only by a cage |
| LN7 | taken | The owner's example is built as given, as the card A Hundred Days with its dated comment; the days on the door are gone from the fight (section 5) |
| LN8, LN9, LN11 | not mine | T2's and T1's; the draft changes nothing of the story (LN192) |
| LN10 | taken | Every card, status and trophy is named for a format (4, 8.4) |
| LN12 | taken | (3): no fight is won but by a cage. (1), (2): `titles.py`, `belongs.py` and `entries.py` pass on the draft. (4) is not T3's |
| LN13 | taken | Three routes, each with what it asks, how it breaks, and its cost; none pays for being laid last; scalers read three ways (8.1, 16.2) |
| LN14 | not mine | T4's. The draft gives each card's `scales` (8.3) |
| LN15, LN16 | not mine | T2's round 3; T6's. My scratch is my seat's own folder |
| LN17, LN18, LN19, LN20 | not mine | T6's, T2's, the harness's. The play triangle names the press (2.4); the echo is LN19's joke in numbers (2.1) |
| LN21 | taken | The plan's kinds, rows, widths and spacing (12.6) |
| LN22 to LN30 | not mine | T6's, T7's and A3's. The plan shows every room's kind ahead, as before (12.6) |
| LN31, LN32 | not mine | Round 2's and round 3's briefs. Their point on a found card's size is read under LN75 (16.4: a card that does nothing costs the starter acts, as in the reference) |
| LN33 | taken | Hard rooms from the story's row 7, `from.hard: 6` (12.6) |
| LN34 | not mine | T7's |
| LN35 | not mine | Withdrawn by LN36 |
| LN36, LN37, LN38 | not mine | T4's and T5's on round 3's pen. LN38's pricing is carried: a cage is worth more than the room after it (13.1) |
| LN39 | taken | `counts: { hard: { least: 3, most: 3, ways: 2 } }` written into the plan (12.6) for A1 |
| LN40 to LN44 | not mine | T7's, T5's and A2's, on v0.5's pen |
| LN115, LN116, LN119, LN124 | not mine | T7's |
| LN125 | taken | The Rest room is one stop, `either` of rest and study (12.3, 12.6) |
| LN126, LN127, LN151 | not mine | G4's and T7's |
| LN152, LN153 | taken | Nothing bursts and Fright stops at the nerve; holding the door is the means every deck holds from the first fight, on the play control (9) |
| LN154 | taken | No soft lock, by structure, with what A4 must not write (9) |
| LN155, LN156 | not mine | T7's mend of v0.5's instance; the state it lived in does not exist in this draft (9) |
| LN160, LN161, LN163, LN165, LN169 | not mine | T7's and A1's |
| LN170 | taken | The round's reason: a fresh mechanic of seven rules (2) |
| LN171, LN181 | taken | The days on the door, Tally and the lock at a hundred are gone; every count on the screen says what raises it and what it does (2.8, 5) |
| LN172 | taken | 2.8: every count with what raises it and what it does for him; three taught by a script |
| LN173, LN182 | taken | The pot is gone (18) |
| LN174 | taken | No two counts do one job; the routes' counts each have a word of their own and show only when named (2.8) |
| LN175 | taken | Hype kept as understood, and a rule reads it (2.3) |
| LN176, LN183 | taken | Each core count by its parts, 38 pool kinds, 15 trophies, cards that read the bars and convert one count to another (3, 4, 8.4); A3 writes the pool at its size |
| LN177 | taken | Shares of Fright, Hype and the cage counted against the reference's (3) |
| LN178 | not mine | T1's count, done; read and carried (3) |
| LN179, LN184 | taken | No held state; a thing at its nerve the bars cannot hold hits harder, not softer (9) |
| LN180 | taken | The safest slow line measured (the turtle, 9 and 16.3) |
| LN185 | not mine | T7's |
| LN186 | not mine | The maintainer's; v0.5 read through the research |
| LN187 | taken | The round runs on it |
| LN188 | not mine | T1's. Its questions are answered across the draft (2.8 for the counts, 3 for depth, 9 for waiting, 5 for the days) |
| LN189 | taken | Two core counts and the cage, each by makers, multiplier, converter, cash-in, trophies, the price ordinary cards pay, and shares (3) |
| LN192 | taken | The story and the style are relied on and not changed |
| LN193, LN200 | not mine | T7's; the draft asks no new picture |
| LN194, LN195, LN199 | taken | Boxes stay; a beaten thing goes into a cage; the plain floor is not the target (3, 19) |
| LN196, LN197, LN198 | not mine | T2's. 12.4 gives A4 a direction for SCP-3125's fight; the video that ends it stays the ending's |

## Decided in my seat

The draft's section 20 holds each with its overrule; the result's `decisions` lists them.

## Done and open

**Done.** The mechanic, whole, in `docs/yard/beast/mechanic/draft-4.md` (982 lines): every item the brief lists,
with the gate's three parts met in the document (sections 7, 13), an example fight played turn by turn from the
simulation, and the simulation's readings on dev and confirm seeds with five players. This report.

**Open, worst first** (the draft's section 21):

1. The Big Box does not yet read as a route (16.2); fork `box-count` with its test.
2. The player who plays every card is near the search on two decks of four, and the price of noise binds mostly at a
   boss's hold (16.3); fork `hold`.
3. The searching player sees one turn (16.7); a reading that turns on a two-turn line is not trusted (LN90).
4. Act 3's things cost every deck a lot of health as drafted; A4 and A6 size them.
5. Three contract paths T4 confirms against core before writing the module (13.4).
6. The gate has no check; its judgment is by hand.

**Not done.** Pages, trophies, the shop, the dares' money, hiders, the Director, SCP-3125 and the Porter are not
simulated; acts were played only with the starter and the plain deck of seventeen; the harness's own routes measure was
not run, since the game's pack is not this mechanic's. I fetched nothing from the web.
