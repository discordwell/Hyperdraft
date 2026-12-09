# T3 round 1, draft-2: Dusk

The draft: `docs/yard/delve/mechanic/draft-2.md` in the gameplay lane. Its throwaway simulation: `draft-2/sim.py`
beside this report, with its full output `draft-2/results.json` and log `draft-2/run.log`. Reproduce with
`python3 sim.py --out results.json` in that folder (the defaults are the run reported here, 293 seconds on one
process); `python3 sim.py --trace 4 act1 2` prints the worked fight of the draft's section 4; the check without the
dial lookahead is `python3 sim.py --only-act 1 --dial 0 --seeds 10 --search-seeds 40 --window-seeds 1 --spike-seeds 1
--out nodial.json`.

## The mechanic in four lines

- **Scarce:** the hour before dark. Every card Wren works in the splinter's light calls one more thing to the edge,
  and whatever she has not built or kept by dusk is not there in the night.
- **Turn:** one card is one hour. By day (the splinter uncovered) she works, lets go, digs or listens, and each hour
  calls the next thing, shown before it is paid. She covers the splinter when she chooses. By night there is no draw:
  her works act, she plays one card or swings, the things in the light act, two more step in.
- **Size:** M. **Growth:** the ladder, the works, the reach, multiplying (x5.0, x2.8, x1.5; x20.8 together).
- **Spikes:** Edge, the roots-metal edge; Stone, the Fold Wall; Light, the Lampstone Cairn.

## The gate, part by part

The gate's words in `yard/harness/graph.ts`: the module's contract fits (6.1); three or more growth systems (L9);
the risk module writes none of the defining module's state (L62).

| Part | Done | Where |
|---|---|---|
| The module's contract fits (DESIGN 6.1) | Two modules, `dusk` (defining) and `noise` (risk). Every part of the contract (`init`, `legal`, `apply`, `hooks`, `won`, `progress`, `vocabulary`, `observe`, `narrate`, `features`, `frameTags`) is given for `dusk`, with `secondWay: false` and what `plan.ts` will hold. | draft section 12 |
| Three or more growth systems (L9) | The ladder (the edge's tier, between fights), the works (built in a fight), the reach (cards that reach the night). Keepsakes and the house feed all three. Their product is measured. | draft section 6; `results.json` `multiply` |
| The risk module writes none of the defining module's state (L62) | `noise` keeps one count an act, bills at a later turn's start (a night's second or third hour, told the hour before), and adds things only through the chassis's waves. It never writes `dusk`'s phase, call cursor, works or hours, and takes back nothing dug, built or drawn. In the simulation it is the one block in `start_hour` that adds to the room. | draft sections 3.6, 12; `sim.py` `start_hour` |

## The stage's task, line by line

| The task asks | Where |
|---|---|
| One sentence on what is scarce in a turn | draft section 1 |
| Its engine size from the research's costs | draft section 5 (M), row by row against `engine-costs.md` section 3 |
| A whole example fight, turn by turn | draft section 4: *Rime in the Vein*, every number the simulation's (seed 2), with seed 1 as the contrast |
| Three or more growth systems that multiply, one unconditional spike an archetype | draft sections 6 and 7, measured |
| The copy checks, a line each | draft section 8 |
| A place for the built things the story names, and for what is made from what was found | draft sections 3.5, 3.7, 9 |
| A throwaway simulation with a random, a greedy and a searching player over the same fights, its numbers and population | draft section 11; this report's numbers below |
| Plays unlike the reference game's turn and this yard's other game | draft section 8 |

## The numbers

Twenty fights, 44 fight-deck pairs, the same shuffles for every player. Random and greedy 200 shuffles a pair (8,800
fights each), search 40 (1,760 fights, 8 rollouts an action). Draft numbers. Full tables in the draft's section 11.

| Player | Won | Health lost | Day hours | Night hours (p90) | Stalled |
|---|---|---|---|---|---|
| random | 12% | 84.1 | 5.3 | 5.2 (8) | 2 |
| greedy | 43% | 64.3 | 6.3 | 10.2 (16) | 31 |
| search | 85% | 31.7 | 4.2 | 10.0 (18) | 4 |

- **By archetype (search, Acts 2 and 3):** Edge 92% won, a 3.3-hour day; Stone 90%, 5.6 hours; Light 78%, 4.7 hours.
  Act 1: the starter fights 97%, the Act 1 deck 76%, the Great Tor 38%.
- **The dusk dial** (greedy, made to cover at hour 0 to 12, 100 shuffles each): no pair does best at hour 0 or 12; the
  median best hour is 5; a median of 2 hours scores within 10% of the best (3 or more in 20 of 44 pairs).
- **Spikes** (search, the six Act 3 fights, 120 a side): roots-metal edge 44% to 96%; Fold Wall 58% to 85%; Lampstone
  Cairn 66% to 73%. Keld's Temper, tried as Edge's spike, 44% to 53%.
- **Multiplication** (eight-hour night against one thing too big to kill): 54 damage at the base; top tier x5.0, two
  whetstones x2.8, seven cards x1.5; all three x20.8.
- **Decisions** (search): day median 7 legal actions, p90 9; night median 4, p90 12. Without the dial lookahead the
  searching player covered sooner in Act 1 (1.7 hours against 2.9) and won less (72% against 79%; the Great Tor 8%
  against 38%).
- **Changed by the simulation:** the hand starts at three and every fight's first two calls are small (with five cards
  and full-strength first calls the best dusk on every starter fight was hour 0); past the call list the dark sends
  passers stronger in every number (with health alone growing, Stone's and Light's best dusk sat at the 12-hour edge in
  8 of 24 pairs).

## Late notes

LN1 to LN19, as `run/late-notes.md` stood at the last read (19 rows).

| Row | | How |
|---|---|---|
| LN1 | taken | Dusk is a three-act mechanic (each act's dark and light, act-by-act decks in the simulation), made as this harness stage's draft. |
| LN2 | taken | No energy and no end-turn; one card an hour; the main decision is when to cover (draft section 8). |
| LN3 | taken | No typed list, no matching, a card has one face; the forge takes material from the pack, not cards (3.7, 8). |
| LN4 | taken | Dig, craft, build and survive the night each have a rule (draft section 9). |
| LN5 | not mine | About Four Dollars' figures' motion; nothing in a mechanic. |
| LN6 | taken | `research.md` and `engine-costs.md` used as given; no reading repeated; the engine size is from `engine-costs.md` section 3. |
| LN7 | taken | Every new name checked against "Belongs to one game": the mechanic is Dusk, not "the Watch" (near Spire's Watcher and the story's own stair watch); Light's spike is the Cairn, not a Crown (Kingdom); the noise's tell is falling grit, not a growl (Don't Starve's hounds). "Whetstone" is on the list (Backpack Battles) but is the story's own word: kept, and left open. |
| LN8 | taken | It fits the story's run layer: the noise of the player's own tunnels is billed later, as the risk module; no colliery word. |
| LN9 | taken | No flame or torch in any built thing; light is the packet's rings; no creature is described by boxes. |
| LN10 | taken | Every item of a draft is in it (scarce sentence, engine size, whole fight, growth that multiplies, a spike an archetype, copy checks), with a simulation of twenty fights by a random, a greedy and a searching player. It owes nothing to the bench: no slots, widths or neighbours. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier carries the title or the hook: the modules are `dusk` and `noise`, and the phases are named for the splinter (`uncovered`, `covered`). |
| LN13 | not mine | The story drafts' shape (T2). |
| LN14 | taken | Items (3), (4) and (5) reach T3: the built things of a fight have rules, Keld makes cards from what was dug, light is spent in every fight, and each thing raised on the house has an effect (3.5, 3.7). The rest is T2's. |
| LN15 | not mine | The style drafts (T6). |
| LN16 | taken | Item (4): the fight's row is T3's, and the draft says what it holds (the call at the rim, Cover, the stock; no energy, no end-turn, no cost seal). The rest is T6's. |
| LN17 | taken | The stage ran in its harness seat and wrote only its own paths; no gap in the harness stopped it. |
| LN18 | not mine | The graphics lane's files. |
| LN19 | taken | Started from the night. Where it was left, and why: the fight's day is the splinter's own light, not a sky, because the story keeps one unchanging night above (draft section 1). |

## Open, worst first

1. Light is the weakest archetype (78% against 90% and 92%), its spike the weakest (+7 points), and Maren and Stowe
   nearly counter it (40%, 42%). A3, A4.
2. Bosses at draft numbers: the Great Tor 38%, Maren 35% for Edge, Stowe 42% for Light. A4.
3. The pilot must price the night to use the day: T2's one-turn leaf cannot (the no-dial check). A2's first behaviour
   test.
4. Stalls: a mender that outpaces a low-damage deck holds a night open (31 of 8,800 greedy, 4 of 1,760 searching, all
   Act 3 Stone). A lint for A4 and the true-loop gate; no clock may end it (L75).
5. The dial is narrow (a median of 2 hours within 10% of the best). T5 measures close dusk choices.
6. Stone's nights run long (p90 28 hours, one play each). T5.
7. The per-act reading of intents (Acts 1 and 3) is not simulated.
8. "Whetstone" is on "Belongs to one game" (Backpack Battles); the story's word is kept. Proposed if changed: "hone".
9. `engine/probe-search.ts` not run: no pack yet (T4).

## Not done

- No `plan.ts`, module or pack: T4 builds them from the draft's section 12.
- The simulation leaves out the forge, the run layer (noise is set by hand a fight), keepsakes, the house and the
  per-act reading of intents.
- The search probe was not run on Dusk (no pack).
- No regression test: the stage changed no code and found no defect in the harness or the game.
