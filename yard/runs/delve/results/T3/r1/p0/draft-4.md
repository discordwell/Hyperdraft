# T3 r1 p0, draft 4: Ground

The draft is `docs/yard/delve/mechanic/draft-4.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), written blind
from LN19's starting point for this seat: ground is scarce. Its throwaway simulation is
`docs/yard/delve/mechanic/draft-4/sim.py`, with its output in `draft-4/results.json` beside it. No code of the game
changed.

## The mechanic in four lines

- **What is scarce in a turn:** ground, the free paces of floor between Wren and the nearest thing that has come out
  of the dark, because every card is set down on a pace of its own, every block keeps its pace for the fight, and
  every creature that comes closer takes the paces behind it.
- **The room:** a side-view row of paces from Wren to the mouth of the dark, with seams in the roof and floor. No
  energy: a card's whole cost is a free pace, one card a pace a turn. Tools strike the nearest creature in front of
  their pace; blocks (drystone wall, lampstone, whetstone, prop) hold their pace; creatures step until something is in
  reach, then strike the first standing thing.
- **Light and blocks decide where things come from:** a lit seam lets nothing in; on the Fell no night thing steps
  into light; a crowd in the mouth presses the file in. Light buys ground.
- **The risk module is noise:** a dug vein pays at once, opens the roof, and bills an arrival around two turns later;
  the run layer's dug cells add arrivals to later fights. It writes only the chassis's arrival plan.

## The gate, part by part

The gate in `graph.ts`: the module's contract fits (6.1); three or more growth systems (L9); the risk module writes
none of the defining module's state (L62).

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1) | Every member of G A.2 is mapped for the defining module (Ground) and the risk module (Noise): init, legal, apply, hooks, won, progress, vocabulary, observe, narrate, features, frameTags; roles; `secondWay: false` with its reason. One gap is named: the contract's hooks list no enemy-turn hook, which Ground needs to step creatures and land strikes on blocks. | draft §4.1, §3.9 |
| Three or more growth systems (L9) | Five: ground held (the lantern, a deeper room), the material ladder, fight stats that grow (Edge, Course, Stone), the deck (Keld's makings), keepsakes and the house. How they multiply is written as products, with ground in every one. The largest damage channel differs by build (tools 97%, tools 67% with topple 19%, tools 52% with Stone 44%). | draft §6.2, §10.2 |
| The risk module writes none of the defining module's state (L62) | Noise only adds `WaveDef`s, which the chassis owns and Ground places; it bills at a later turn's start and never takes the haul. | draft §3.8, §4.1 |

## The stage's own asks, part by part

| The brief asks | Where |
|---|---|
| One sentence on what is scarce | draft §1 |
| Its engine size from engine-costs | §4: **L** in all (the room M, moving creatures M, blocks as strike targets M to L, per-creature light S to M, arrivals at openings S to M, noise S to M, cards made in the fight S). Measured search cost stays at today's (below). |
| A whole example fight, turn by turn | §5: *The Frozen Spring*, 9 turns, from the simulation's searching player (seed 0, a 12-card deck), replayable with `--trace`. |
| Three or more growth systems that multiply, and one unconditional spike per archetype | §6. The archetypes are Keld's three makings: edges (Temper: Edge +2 each turn), walls (Coursing: Course +2 each turn, walls grow and cut, one rises if none), lights (Ripening: the splinter's light one pace further each turn, +2 Stone to all in daylight's reach). |
| The research's copy checks, each in a line | §7: Spire's turn (no energy; the budget is the floor), Four Dollars' symbols (no typed list), play-or-spend (no), Backpack Hero, Into the Breach, LN2, LN3. |
| A place for the built things of a fight and for what is made from what was found | §3.5, §8: drystone wall, lampstone, whetstone, prop, pail of daylight, each on a pace; a vein's slate or lampstone becomes a card in the fight, ore goes to the pack for Keld; the house's four raised things; the theme's four verbs (§8.1). |
| A simulation with a random, a greedy and a searching player, numbers with their population | §10. |

## The simulation's numbers

Population: the story's 18 Act 1 fights and *Salt-Eels* (Act 2), 10 dev seeds each (the seed keys the shuffle and
the arrival jitter), 190 fights for each player and deck; every fight at 60 health with the named deck, no run. The
searching player is a one-turn model of the chassis's T2: beam 10, every prefix scored after playing the dark's turn
out, hidden strikes at their mean.

| Deck | Random won, health lost | Greedy | Search |
|---|---|---|---|
| starter | 1.6%, 59.7 | 68.9%, 31.1 | 93.7%, 10.8 |
| edges | 10.0%, 56.3 | 89.5%, 17.6 | 99.5%, 7.2 |
| walls | 2.1%, 59.3 | 80.5%, 24.8 | 92.1%, 11.0 |
| lights | 7.9%, 57.6 | 66.3%, 37.3 | 94.2%, 9.7 |

- Fights last 7 to 10 turns for the searching player; it sets 2.2 to 2.7 cards a turn on 2.4 to 2.8 free paces, and
  ground binds the turn (more usable cards than free paces) in 60% to 76% of turns.
- **Ground is the scarce thing:** letting a pace take any number of cards cuts the starter's health lost a fight from
  10.8 to 4.0. No other change moves it as far.
- **Search cost:** over 3,337 searching decisions (4 decks, 19 fights, dev seeds 0 to 4), plays at the root median 6,
  p90 9; leaves a decision median 24, p90 61; beam 10's best worse than beam 50's in 1.9%. The first game's own probe
  measured median 6 and p90 13 plays, median 47 leaves, 8.8% worse.
- **Spikes** (elites and the boss, 30 fights each): the starter wins 60.0% with growth 0.80; plus Temper 93.3% (1.76),
  plus Coursing 83.3% (1.70), plus Ripening 86.7% (1.31). Growth is DESIGN 5.5's measure; the line is `targets.ts`'s
  and this report quotes none.
- **The kit at the last fight** (Stowe, Wren at 90, each built deck with its spike, 10 seeds): every three-piece kit
  wins 100% for all three builds; two-piece kits win 0% to 70% depending on which pieces meet which build.
- **The vein:** the searching player digs in 19% of fights with noise and 60% with a silent dig; forbidding the dig
  moves health lost by 0.3.
- **Light:** without it the starter loses 3.3 more health a fight. **The house's lantern** lowers it from 10.8 to 5.6.

The simulation found six defects in the rules as first drafted, each fixed in the rules before these numbers: a wall
on the mouth's pace sealed the room; single arrivals died at the door; the press pushed an immobile boss; reach-2
picks capped a turn at two strikes; step-or-strike gave Wren a free turn on everything; a crippled creature held at the
light's edge plugged the mouth for good. Section 11 of the draft gives each and what replaced it.

## Done

The draft, whole: rules, engine size and contract, example fight, growth and spikes, copy checks, built things,
the four verbs, fit to the run layer and the kit, the simulation with its population, promises for T4, forks for T5,
and the choices made in this seat. Notes: `run/notes/T3-r1p0-draft-4.md`.

## Open

1. A cornered turn (a creature beside Wren leaves her one card) is the risk of a death spiral across a run. The
   simulation plays fights, not runs; T5's death-spiral probe reads it, with the fork of two cards at Wren's feet.
2. At these draft numbers a two-piece kit beats the wall and light builds most of the time at the last fight. A4
   sizes Stowe so the thinnest kit the story deals is a hard fight, not a lost one.
3. The contract needs an enemy-turn hook for this mechanic. If the synthesis takes Ground, it files that ask to the
   harness; this draft filed none, since a losing draft's ask would be noise.
4. The engine size is L. The search stays at today's cost; the work is the room and the blocks as strike targets.
5. The starter deck never beats the Great Tor at draft numbers; built decks do (edges 90%, lights 20%, walls 0% at
   the boss band). A4's to size.
