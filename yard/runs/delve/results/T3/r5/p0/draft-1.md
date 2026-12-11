# T3 r5 p0 draft-1: three roads, each a kind built

One complete mechanic, blind, from the owner's send-back (LN44, LN70) and the maintainer's reading of it (LN71). It is
`docs/yard/delve/mechanic/draft-1.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), not committed. It replaces
round 1's draft-1 at that path. No code of the game was changed: every measure ran on a scratch copy of the lane's
`yard/` with switches added, in this seat's scratch folder (`pnpm yard stage scratch T3 --game delve --round r5 --part
p0 --seat draft-1` prints it): `out/probe-r5.diff` (the switches), `out/H.json` (the decided rule as switches),
`probe/` (the scripts), `out/` (every run's rows, `out/arms.jsonl` one line an arm, `out/routes/`, `out/three/`,
`out/fm/`, `out/trace/`).

## The draft in five lines

- **The course stands** (LN48, LN50): the turn, the blocks, width as cost, the Work, the tiers, the seam, the noise, the
  dark, the forge, the first hand, the meadow's foes.
- **Every road is a kind of thing built, and its scaler counts how many stand.** Drive Home counts **Cairns**, Raise
  the Fold counts **drystone walls**, Temper counts **Hones**; each count rises (1, 3, 6), each thing counted holds a
  block for the fight.
- **Drive Home** hits (1 + rise(Cairns)) times M: 2M with the starter's one Cairn, 7M with three.
- **Raise the Fold**: while it stands every wall mends its M times rise(walls) more and strikes for its mend; Folds do
  not stack.
- **Temper** is set like a Lampstone (a block for one Work, then beside the course) and gives every edge on the course
  3 x rise(Hones) tiers: nothing alone, 3, 9, 18. Light the Room and Struck Lode are as built (LN71).

## The gate, part by part

No check is registered; this is for the session's judgment by hand against the gate's words in `graph.ts`.

| Part | What this draft does | Where |
|---|---|---|
| The module's contract fits (6.1; X4-contract.md) | No member is added and none is asked. The three counts read the course's own `built` list. Ops gain fields (`count`, `base`, `per`, `once`, Temper's reach "course" and `beside`); `scales` states each new count; `check`'s spike rule changes (a spike grows or counts, not both). Every member named is the contract's. | draft 6.1, 17 |
| Three or more growth systems (L9) | Five, as decided: the course's length, the ladder, the row, what stands (now three rising counts), keepsakes and the house. The first four multiply in one Work. | draft 7, 7.1 |
| The risk module writes none of the defining module's state (L62) | Untouched: `noise` is not changed, no state is added anywhere. The Fold rings at every Work; Temper rings in the Work it is set. | draft 6.2, 6.3 |

## What the stage's task asks of every draft

| Ask | Where in the draft |
|---|---|
| What is scarce, one sentence | 1 |
| Engine size from the research's engine-costs | 11: several M units and no L part as decided; this draft adds S parts only |
| A whole example fight, turn by turn | 8.1 (the first fight, bare starter, Hard) and 8.2 (the mason at the Act 2 boss), both on the real module |
| Three or more growth systems that multiply; each route's scaler and what the player arranges; none reaches its height alone or beside any cards | 7, 7.1; read three ways in 13.2 and 13.3 |
| The research's copy checks, a line each | 10 |
| Hidden intent only where the player has an answer he can see and choose, named (B5.23-hidden) | 9, with how much is hidden and how often the answer is used |
| A place for the story's built things and for what is made from what was found | 4 |
| The map: kinds of stop, rows and widths, spacing; a harder fight pays more | 12 |
| A throwaway simulation: random, greedy and searching players over the same fights; each scaler alone, with partners, among random cards | 13.2 (3,600 fights), 13.3 (the harness's measure), 13.4 (whole runs) |

## The numbers

All on the real module under the decided rule, Hard. Dev seeds for the work, confirm seeds for the decided rule, no
frozen seed; every job held its slots of the worker lock.

**The routes measure** (`pnpm discover:routes`, the tool's seed 1; line `routes.line`): Drive Home 1.81 alone, 1.58
among filler, 15.05 with three Cairns (1.03 without it); Raise the Fold 1.70, 2.13, 8.79 with three walls (0.80);
Temper 1.30, 1.39, 10.85 with three Hones (1.06). Three arranged roads with three different sets of partners. Light
the Room and Struck Lode self-starting, as built. At the tool's seeds 1 to 12 (the filler changes, nothing else): alone each is under the line at every seed (Drive Home 1.68 to 1.81, the Fold 1.61 to 1.71, Temper 1.22 to 1.30); among filler under it at 10, 11 and 10 seeds, and over it only at seed 3 (a Hone, two Cairns and a wall drawn: 2.50, 2.59, 2.54) and, for Temper, seed 7 (three Hones drawn: 4.01). The mean over the twelve: 1.73, 2.04, 1.91. Draft 13.3 has the table.

**Whole runs** (the balance read's strong player, 200 runs an arm; wins with a 95% interval; each road's share of the
health taken off foes):

| Deck | Dev wins | Confirm wins | Drive Home's share | As built, same list (dev) |
|---|---|---|---|---|
| Bare starter | 0.5% [0.1, 2.8] | 3.0% [1.4, 6.4] | 51.8% | 30.0% (100 runs); confirm 32.0% [25.9, 38.8] |
| Cairn road | 30.0% [24.1, 36.7] | 27.5% [21.8, 34.1] | 71.3% | 36.0% (100 runs, a Hone and Braces more) |
| Mason | 28.5% [22.7, 35.1] | 22.0% [16.8, 28.2] | 19.0%; 52 of 57 wins under a quarter | 45.0%, Drive Home 36.0% |
| Smith | 4.5% [2.4, 8.3] | 4.0% [2.0, 7.7] | 31.8%; no win at half | 15.0%, Drive Home 42.1% |
| Four kinds at random | 1.0% [0.3, 3.6] | | 44.4% | |
| Smith, Hones taken before Temper | 1.0% [0.3, 3.6] | | 28.7% | |

**The first minute** (fork `fell-turn`'s runner, confirm 100 seeds): order beats a random order 40.5% (as built
46.9%; the line is at least 44.8%), a budget turn could stand in 4.2% (5.0%; under 8%).

**The three players** (every fight alone, 6 dev seeds, 3,600 fights): random 0 to 11% won, greedy 63 to 88%, search
88 to 100%. For the searching player each road costs least health with its partners and is no better among random
cards than alone. Drive Home's share of the mason's damage with its partners is 22.5% (as built 50.9%), of the smith's
18.8% (61.2%).

## What the last result held, and what this draft carries and drops

Round 4's result (`run/results/T3/r4/`, the trunk's `synthesis.md`) is replaced, not revised. Carried whole: every
rule of the course and the noise, the dark and `light.order`, the meadow's sizes, the first hand, the forge's prices,
the story's names, Light the Room and Struck Lode, the leaf's mend and `DRIVE_TERM` (now on Cairns). Changed: Drive
Home's count (things standing to Cairns, with a base), the Fold's (Works to walls), Temper's (Works to Hones, set
beside the course). Dropped: round 4's measures of the count it replaces. Draft section 14 has the table.

## The stage's rows and lines

| Row | How it is held |
|---|---|
| `L13-story` | The story is the base: the three kinds counted are its built things (story 12), the map is its run layer (story 6) |
| `L13-style` | Nothing of the look moves; every built thing stands on its block, built of blocks (packet-voxel) |
| `L17` | One defining mechanic, `course`, decided before the content: this draft changes three cards' counts in it |
| `L5`, `L80` | No reading repeated; no reference number used as a line; the copy checks cite reasons |
| `L21` | 7.1: a keepsake a road that removes its constraint (a cairn, a wall standing from the start; Hones that leave the course) |
| `L25` | Three roads by kind, two more as built |
| `L26` | 7.1: every count rises, so the second of a kind is worth more than the first |
| `L27` | Not changed: the pool's statuses (Guard, Rise, Ravenous, rime, shy) are as built, each with cards that apply or read it |
| `L28` | 7.1: one draft keepsake pays for variety (a tier for each different kind standing) |
| `L42` | Not changed: a lost fight ends the run |
| `L75` | No count counts down and no rule fires on an announced turn; the noise's tell is as built |
| `L76` | Not changed: a fight is won by clearing it; no road pays for lingering |
| `L133` | The snowball stays: each road has no top but blocks, and props and the forge raise it |
| `P1` | Each road's upside is large (8.2: the Act 2 boss in two to four turns); its cost is its own: blocks held for the fight, batterers, a rare scaler |
| `P17` | This report ends with done and open, and offers no automation |
| `B5.14-office` | 12: the house's services are stops of the map, each taken at an encounter's cost, the same in every act |
| `B5.16-own-turn` | 10: no energy, one row worked at once; not the first game's symbols |
| `B5.23-hidden` | 9: hidden only where a light, a wall or the order answers it; how much and how often measured |
| `B5.25-kind` | 5: building is the core of every road; dig, craft and survive the night keep their places |
| `B1.4-risk-relics` | 7.1: one keepsake softens the noise's cost for a spike, one raises the dig's upside |
| `LN4` | 5 |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN71. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place; the map of section 12 is one layer an act |
| LN2 | taken | The turn is the course's: one row worked at once, no energy. A budget turn stands in for 4.2% (confirm seeds) of the meadow's turns |
| LN3 | taken | Each road counts one kind of built thing from one; nothing completes a typed list (section 10) |
| LN4 | taken | Section 5: every road is a kind built; dig, craft and survive the night keep their places |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research; none repeated |
| LN7 | taken | No new name; the three kinds counted are the story's (cairn, drystone wall, hone) |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's (withdrawn in part by LN48) |
| LN10 | taken | The bench stands; "every structure is one action fewer each turn" is now the price of every road |
| LN11 | not mine | T1's second round |
| LN12 | taken | No identifier carries the title or the hook; the probe's switches use plain words |
| LN13 | not mine | The shape of a story draft |
| LN14 | taken | Its (3) and (4): built things and what is made from what (section 4); its (5) the dark (section 9) |
| LN15 | not mine | The shape of a style draft |
| LN16 | not mine | T6's |
| LN17 | taken | Measured with the harness's own tools (the routes measure, the fork runner, the module's step), under the worker lock; no stage work done round the harness |
| LN18 | not mine | T6's third round |
| LN19 | not mine | Round 1's drafts; this round's seats are not given starting points |
| LN20 | taken | The base stands; its (2) (the row grows) and (7) (the ladder's jump) are kept; its (3) the spike's bill is kept as the ring |
| LN21 | taken | I stopped for nothing; every choice has its alternative and how to overrule it (section 15) |
| LN22 | not mine | The art plan |
| LN23 | not mine | T4's forks; the fork runner was used to read the first minute |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | The first minute's two lines read with the fork's own runner, as built and under the rule, dev and confirm (13.5) |
| LN28 | taken | The run layer is the story's; section 12 writes it as `MapRules` |
| LN29 | not mine | A2's; the leaf's Temper price is evidence for it (13.6) |
| LN30 | taken | The first minute's lines as a measure not to lose: 40.5% on confirm seeds, under the line under the rule; section 16 item 2 |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's; the meadow's sizes are carried |
| LN33 | not mine | T7's intro |
| LN34 | taken, the mechanic's part | The three changed cards' words in section 3 are plain sentences; the module's words are A1's |
| LN35 | not mine | T5's last round |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's voice page |
| LN42 | taken, the mechanic's part | His runs show Drive Home's share; this draft's measure of shares is the strong player's (13.4) |
| LN43 | taken | Act 1 is read for the strong player under the rule beside as built (13.4); the meadow is not resized |
| LN44 | taken | The whole draft: Drive Home's count is a kind the player builds; two more roads stand beside it, each with different partners; each read with its partners and among filler (13.3) |
| LN45 | taken, the map's part | Its (3): a vein is a harder fight that pays more and shows it (section 12). Its (1) and (2) are A4's |
| LN46 | taken, the map's part | Section 12: three ways on, the rock shut, the harder way marked with its pay |
| LN47 | not mine | G1's pictures |
| LN48 | taken | The rules stand; only three cards' counts change |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | Rules kept, the story's names used, the starter's scaler changed as LN44 asks |
| LN51 | taken | Two or more drafted decks beat the bare starter for the strong player (13.4) |
| LN52 | not mine | A2's; the first hand is carried as built |
| LN53 | taken | Section 9: every hidden intent has an answer on the screen (a light, a wall, the order) |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's; no fight in this draft's runs ran past the stall line (one fight of the runs under the decided rule ran past 60 Works, with Temper in the starting deck; noted, not fixed) |
| LN56 | taken | Every whole run is the player that can find the line (the balance read's strong player, beam 60), never the shipped expert |
| LN57 | taken | Section 6.1 states each changed card's `scales` words |
| LN58 | taken | Drive Home's height was not cut: with three Cairns it is 7M, higher than round 4's 6M; the forge's case is read in whole runs, where the strong player forges Drive Home first |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | taken | Its "more than one arranged route" is the whole draft: three, by the measure (13.3) |
| LN63 | taken | Read at the tool's seeds 1 to 12 (13.3); the second and third roads are built here |
| LN64 | not mine | T4's leaf; this draft's leaf terms are listed for it (6.1) |
| LN65 | taken, the measure's part | The order line read on confirm seeds (13.5); the Ice Cave's size is T5's |
| LN66 | not mine | A2's |
| LN67 | not mine | T4's |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | taken, this stage's part | The check is the harness's (ask `LN70-holder`); this draft gives it something to pass: no single card carries most of the damage of a deck not built round it (13.4) |
| LN71 | taken | The whole draft: the mason's and Temper's roads read in whole runs on Hard with each road's share of the damage, Drive Home's count changed, every other rule as it stands (13.4) |

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-filler-partners` | harness | The routes measure draws its filler from the pool's cards that are not scalers, so a draw can hold a scaler's own partners; under a count of one kind, such a draw is the scaler arranged. Filler should be drawn from the cards that do not feed the scaler's stated count, or pooled over more draws |

Two other harness gaps this draft meets are already filed or noted: the check LN70 asks for (ask `LN70-holder`), and
the routes measure's share by holding (harness HJ's "Not built").

## Decided in my seat

Draft section 15 has each with its switch. In short: one kind a road (not one count for all); Drive Home's base of 1;
the Fold's step its own M, striking, not stacking; Temper set beside the course, three tiers a step, nothing alone,
not stacking; Light the Room and Struck Lode left; the meadow not resized; the first minute's order line let fall; the
scalers left rare; the leaf's terms for the probe; the map as drafted.

## Done

- Read the brief, the late notes LN1 to LN71, round 4's report and referee's, T5 round 6's triage, the story's
  synthesis, the decided mechanic, the module, the routes measure and its targets.
- Built the probe on a scratch copy of the lane: counts by kind, Temper beside the course, the Fold's switches, the
  leaf's terms, the meadow's and places' sizes, Drive Home's damage recorded by card in whole runs.
- Measured the rule's steps (draft 13.6) in whole runs, then the decided rule: the routes measure at the tool's seeds
  1 to 12, fifteen whole-run arms on dev and confirm seeds (with as-built controls on the same draft lists), the first minute on dev and confirm seeds, the three-player simulation as built and
  under the rule, and traced the example fights.
- Wrote the draft whole, and filed ask `T3-filler-partners`.

## Open, worst first

1. **The smith wins few whole runs** (4.5% dev, 4.0% confirm; as built 15.0% with Drive Home dealing 42%). LN71's
   clause for Temper is met only weakly. Asks: none. Band: none (this draft's own).
2. **Among filler, each road reads over the line at the seeds whose draws hold its own kind** (seeds 3 and 7 of 1 to 12). The
   measure's filler holds the roads' partners. Asks: `T3-filler-partners`. Band: `bold.spike-proved`.
3. **The first minute's order line is under LN30's line** (40.5% against 44.8%). Asks: none. Band: none.
4. **Light the Room and Struck Lode still start by themselves.** Asks: none. Band: `bold.spike-proved`.
5. **The cairn road is still the strongest and its card is in every starter.** Asks: `LN70-holder`. Band:
   `bold.one-route`.
6. **The leaf's terms for Temper and the partners are the probe's.** Asks: none. Band: none.

## Left

- No code: T4 builds the rule from the draft (17).
- The map (12) is A1's to build; the vein's pay and the keepsakes (7.1) are A1's, A3's and A4's numbers.
- The pool's second partner kind for a road is A3's.
- No person has played the rule.
- The lane's whole loop (`pnpm game --game delve`) was not run: no file of the game changed.
