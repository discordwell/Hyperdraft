# T3 r1 p0 draft-2: One Door a Night

The mechanic is `docs/yard/beast/mechanic/draft-2.md` in the gameplay lane of `beast` (`yard-trunk-lanes/harness`,
branch `yard/beast/T3`), uncommitted. Its simulation is in this seat's scratch folder,
`yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-2/` (`rules.mjs`, `players.mjs`, `sim.mjs`, `trace.mjs`, `tree.mjs`,
`hold.ts`; numbers in `sim.json`). Nothing else was written outside `run/`.

## The design in five lines

- **Scarce in a turn:** the door. The Beast shuts one cage door a night, so a turn's cards go to the thing he shuts in
  tonight, to a thing he is readying for a later night, or to keeping himself standing.
- **The turn:** draw five, no energy, play any card. Wear a thing's Fight (never below 1), stack Prize or Scared on it,
  put Pull on it. The end-turn payload names the door: a thing goes in when Pull reaches Fight plus Brace (class).
- **Why not wear it down:** a thing caged with more than half its Fight is a fresh catch, and its cell pays double.
- **The hundred days (LN7, as given, dated):** cells at home gain ten days a fight won and pay at a hundred. L75's
  count-up variant is beside it, one tuning name, for the owner at stop 1.
- **The risk:** promises. Pull now, billed in prize money after the fight; an unpaid one brings another of its kind
  into the next fight.

## The gate, part by part

The words of T3's gate in `harness/graph.ts`, each with what was done and where.

| Part of the gate | Done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Every member the two modules use, by name: `door` (defining, `secondWay` false, the door as `endTurn` payload, `run` for the block, `intentHidden`, `value`, `scales`) and `promise` (risk, `run` for the bill, `turnStart` for walkouts, `coming`). Two core asks are named for T4: a floor on a thing's health, and the `cardPlayed` hook the contract left out | document sections 10 and 11 |
| Three or more growth systems (L9) | Four: the deck, Ruth's pages (tiers), trophies, the block of cells. Their multiplication is worked in numbers | section 6 |
| The risk module writes none of the defining module's state (L62) | By structure: a promise card carries two modules' data, and each fires its own part; `promise` keeps only what is owed and bills through prize money and an arrival in the next fight | sections 5 and 11.2 |

## The brief's task, part by part

| The brief asks | Where |
|---|---|
| What is scarce, in one sentence | section 1 |
| The engine's size, from `engine-costs.md` | section 10: S in core (a caged `how`, a health floor, `cardPlayed`, a gold spend if needed), M in the client |
| A whole example fight, turn by turn | section 8: the Hard fight *A Thousand Eyes*, five turns, from the simulation's trace |
| Three or more growth systems, and each archetype's route with its scaler and what is arranged | sections 6 and 7 |
| The copy checks, each in a line | section 9: 27 lines, every `mechanic` row of `belongs/` and the yard's own questions |
| Hidden intent only with a visible answer, named | section 2.10: a thing with 6 Scared or more hides its intent; any Pull on it shows it |
| The built things of a fight, and what is made from what | section 12 |
| A throwaway simulation, three players, numbers with their population; each scaler alone, with partners, among random cards | sections 7.2 and 14 |

## The simulation's numbers

Population: 7 Act 1 fights, 5 decks, dev seeds 0 to 49, 1,750 fights for each player. Scalers: the 3 elite and boss
fights, 25 seeds a deck (1000 onward), Fight and health raised by `routes.stress`, read over `routes.windows`, compared
with `routes.line`. All three are read from `harness/targets.ts` at run time. One thread, one worker-lock slot, 16 s.
A rebuild after the card renames gave identical numbers.

| | Random | Greedy | Searching |
|---|---|---|---|
| Won: ordinary, elite, boss | 71.1%, 60.0%, 0% | 84.9%, 50.2%, 4.4% | 100%, 93.8%, 53.2% |
| Fresh share of catches, ordinary | 10.6% | 15.2% | 31.1% |

| Scaler (count) | Alone | With partners | Among random cards |
|---|---|---|---|
| The Reveal (Prize on the thing) | 0.94 | 3.18 | 0.98 |
| Coming to Find You (Scared on the thing) | 0.94 | 2.93 | 0.97 |
| One of Every Size (guests caged this fight) | 1.00 | 1.21 | 1.19 |
| One of Each (kinds of status; L28's payer, not a route) | 1.04 | 1.17 | 1.25 |

Two separate arranged routes (Prize, Fear) clear the line with their partners only. Lineup's does not (open, below).

## Faults found and fixed in the simulation

- The leaf priced no setup, so no player stacked Prize: priced each stack by what the deck's scalers turn it into
  (the contract's `value` rule, X4b).
- Stack value had no ceiling, and the searching player farmed Scared on the last thing instead of caging it: capped
  at the thing's need.
- The streak first counted every catch. A boss's called hiders fed it, and it read higher alone (2.15) than with its
  partners (1.43): the count became guests the Beast invited and caged.
- Four card and status names equal SCP Wiki entry titles (entries 699, 2373, 1629 and 6096, checked against the 20,577
  titles in a T2 seat's extract): Mystery Box, Behind You, Ready or Not and Guest became Unopened Box, Jump Scare,
  Coming to Find You and Invited. `belongs.py check` passes on every name. Over the whole document it lists only
  section 9's copy checks, which name the works being checked against, as the research's section 2.3 does.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| No energy; the door is the turn's price | Keep a pool and add the door on top | capture-21 and B5.16 ask that the main decision be the cage; the searching player held a card back on 79% of its ordinary turns with every card free | Give the economy a pool; the door stays the payload |
| Fight never falls below 1; `secondWay` false | A thing at 1 runs off (rule 58) with no pay | LN12 (3): a fight is won by a cage, never otherwise | Let a thing at 1 flee and pay nothing |
| The hundred days at home, ten days a fight | A count in the fight, a day a turn | A count to a hundred in a fight is a timer (L75); at home it is LN7 as given | Section 4.2's switch, or a day a turn |
| A fresh catch at more than half its Fight | A third; no fresh catches | It gives the push-your-luck decision the research asks for (finding 7); the searching player's fresh share is three times the random player's | Fork F5 |
| The streak counts guests caged, not every catch | Every catch this fight | The first count rode the boss's calls (alone 2.15 over partners 1.43) | Fork F1 |
| The risk bills prize money, then a walkout | Health; an arrival only | The bill lands after the fight, so it differs from Drunk and from noise by trigger and by bill | Fork F4 |
| Scared things hide their intent at 6 | No hidden intent | B5.23 allows hiding only with a visible answer; here hiding is fear's own cost, and Pull answers it | Fork F3 |
| No ask filed | File asks for `cardPlayed`, the health floor and the measure | Three drafts are blind; the synthesis files for the design it takes (engine-costs puts core asks at T4) | File them now |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN28. LN26 to LN28 arrived while I worked.

| Row | | How, or why |
|---|---|---|
| LN6 | taken | The Beast cages, and the whole turn is a door he shuts (sections 1, 2) |
| LN7 | taken | Built first as given, with the dated comment's words, at home; numbers move only with a cause (section 4.1) |
| LN8 | taken | Guards, staff and the Director are things with a door like any other; shelter staff go to the block by the rule (12.1) |
| LN9 | taken | A roguelike turn of the two worlds' verbs (section 9, B5.25) |
| LN10 | taken | Every card name sends up a format, never a real video, product or brand (section 3) |
| LN11 | taken | The thing stays dangerous until its door shuts, and Prize makes it hit harder; the joke is the Beast's prizes |
| LN12 | taken | (1) names checked; (2) names checked against the entry titles, four renamed; (3) caging is the only way through; (4) the things play straight |
| LN13 | taken | Each route named with its scaler, its count and what is arranged, read three ways (section 7) |
| LN14 | taken | The `scales` statement for each module card is in section 11.1, for T4 |
| LN15 | not mine | T2 round 3's |
| LN16 | not mine | T6's; even so, every scratch file is in my seat's own folder, and no verdict went into the lane |
| LN17 | taken | The play disc says End turn and names the door (12.3) |
| LN18 | taken | The screen notes follow the style's video frame (12.3) |
| LN19 | taken | Scared things hide in corners from him; fear is an archetype |
| LN20 | not mine | The harness's |
| LN21 | not mine | T2's map; the mechanic needs only its rooms (section 13) |
| LN22 | not mine | T2's and T6's map |
| LN23 | not mine | T6's map |
| LN24 | taken | No views and no counts as a resource; the block shows as the bar's dress count only (12.3) |
| LN25 | not mine | T6's |
| LN26 | not mine | T7's fight screen |
| LN27 | not mine | T7's play control |
| LN28 | not mine | T7's paintings |

## Done

- One complete mechanic, blind: the door, the hundred days with L75's variant, promises, four growth systems, three
  archetypes, an example fight, the copy checks, the engine's cost, both modules' contract.
- A simulation with three players over the same fights, its numbers with their population, and every scaler read
  alone, with partners and among random cards.

## Open

- Lineup's route does not clear the line (1.21 with partners). Its arrangement takes three nights; the searching player
  plans one. Fork F1 reads it with a longer plan before anything is capped.
- `pnpm discover:routes` reads only enemy health lost, so it would read The Reveal's Pull as nothing. The measure needs
  a module's own work before A3 (section 10).
- The promise's bill, the walkout, Netted and the hidden intent are not simulated (section 14.4).
- In the Act 1 fights the archetype decks win no more than the starter (334, 285 and 296 of 350 against 337): the
  routes pay in long fights, and A3 decides whether short fights should reward setup sooner.
