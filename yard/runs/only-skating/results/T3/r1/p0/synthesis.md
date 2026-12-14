# T3 r1 p0 synthesis: the mechanic, decided

Stage T3 (mechanic) of `only-skating`, round r1, the synthesis. Written 2026-12-13.

The mechanic is in the gameplay lane at `docs/yard/only-skating/mechanic/synthesis.md` ("the page"; section numbers
below are its sections). Nothing else in the lane was written. No code, harness path or draft was changed, and no
ask was filed.

## The mechanic in brief

- **The turn.** Every trick goes into one open line. Nothing hits until the line lands. The end of the turn is one
  choice: land the line on a foe, or ride on through the foes' turn. While it rides, a hit bigger than her Block left
  is a bail and the whole line is lost. A grab gives the line Hold, which takes one bail.
- **A landing counts the line as it lands,** so the order of play never matters, and a reader is never of the kind it
  counts.
- **Spin** adds a quarter a half turn and lands at four times at four half turns, the owner's 720, built as given with
  its dated comment. A riding line's spin unwinds one half turn a ride. The starter holds no spin.
- **The gods** offer one of the story's five gifts at Act 1's stash and at every Rest. Each is a standing power and a
  debt. A debt lands as a Bailiff, at her next turn after a bail and at the act's boss. While he stands his gift is
  off and she draws a card fewer. Beaten, he takes the gift. A 720 landed while she owes lets the oldest debt go: he
  walks off, the gift is hers, and the gods say "yeah, consequences are for other people."

## The gate, part by part

No check is registered for T3, so the session judges by hand against the gate's words in `yard/harness/graph.ts`.

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits | Both modules are mapped member by member onto the contract, at the places the engine's order of play calls them: the landing in `turnEnd` (inside the search's leaf), the bail in `beforeBlock` with the hit unchanged, the 720 heard at the turn's end, the bill at a later turn's start, `cleared` for Bailiffs still to come, `counts` on both modules, `value` sized by behaviour. One small core member is needed (`energy`, beside `draw`), which is in the gameplay lane and is T4's own work; its fallback is stated. Four open asks the design uses are named; none blocks T4 | Page 11.1 to 11.3; the first part of 11.4 |
| Three or more growth systems | Four: the deck, fixes at the Rest, board parts, the gods' gifts, with how they multiply in one landing | Page 6; 13.1 (`growth`) |
| The risk module writes none of the defining module's state | `debt`'s `writes` names only `debt`. It reads the line's bail count and its landing event and writes its own state, enemies through core's verbs, its own draw and energy, and Block. Air and Grip are read by `line` from `debt`'s public state. A 720 and a Bailiff felled by one landing are settled from `debt`'s own state. Draft-3's simulation ran the comparison over 7,108 risk steps with no write; T4's test plants a write in each member | Page 5; 11.2; the third part of 11.4; promise 18 |

The rest the task asked for: the routes, each scaler with what the player arranges (page 7); the example fight as
decided (page 9); what T4 builds first and a test for each promise (page 14); the plan as a section of its own, with
the promises, the forks, the growth systems and routes, the risk resource, the statuses, what a check counts, each
count the screen keeps with its sentence and its claims, and each core mechanic with its counts (page 13).

## What was taken from each draft, and what was dropped

The full table with reasons is page 16. In short:

| Draft | Taken | Dropped |
|---|---|---|
| draft-3 (the base) | the turn and its member map; the step at the 720; the unwinding; closing in; the starter with no spin; the growing Bailiff and Winded; the states, Scout twice, the map and the parties; `value` by behaviour, the two waiters, the three-copies reading | Long Rail kept in the hand; stored Hold and Method Air on it; Stoked; gifts as a card, a heal or a part; Drop In |
| draft-1 | the take-back; the five standing gifts; the offer of two; the energy finding; its probes as T4's examples | the starter's 180; the hold from a grind laid last; a fall's extra skin; readers of their own kind; three features a spot; Revert; one offer an act; `grow` |
| draft-2 | a 720 sends off a standing Bailiff and gives back what he took; `counts` on both modules; `cleared`; the spot as one switch | the let-off only while a Bailiff stands; Speed that grows each ride; Flow as a route; the spin ceiling; Grip that keeps Block |
| draft-4 | every reader counts at the landing; the offer listed by the stop the run stands on; the finding that a one-time price made power free | the landing at the next turn's start; the bill on max health; flat spin; the limits on cracks and Rails |
| draft-codex | `progress` as the largest share of starting health taken; a reader that needs spending; the planted-state search; the matched neutral foe; the growing hand as a fork | three contacts; Wear; one-turn gifts; the bail past 720; twelve readouts |

## Where the judges disagreed, and what was decided

| Question | The judges | Decided | Evidence | To overrule |
|---|---|---|---|---|
| The base | rows and bold: draft-1; buildable: draft-3 | draft-3's turn with draft-1's debt | draft-3 is measured in the shapes the checks read and fits the engine's order as written | build fork `unwind`'s other arm and one offer an act |
| When a 720 lets a debt go | bold: only while a Bailiff stands | whenever she owes | probe 1: with the standing rule refusing wins more than taking (8 against 6 and 5 of 200) | fork `letoff-when` |
| Pricing a gift a 720 let off | rows: it must be priced | the Bailiff switches the gift off and takes it; a let-off is rare | probes 1 and 3: take-all wins less than judgement (18 and 19 against 29 and 32 of 200); a let-off in 45 and 46 of 200 runs | make the Bailiff steeper; never limit the cracks |
| Spin through a ride | rows: unwind; bold: reset, carrying sold as Air | unwind; Air stops it | draft-3: kept whole, random hands clear; lost, the 720 route falls | fork `unwind` |
| The gifts | bold and rows: the story's five; buildable: only what the hub can give today | the five, as `debt`'s run state, with one in-lane core member for Speed | no module can add energy today; core is the gameplay lane's | page 11.3, item 1's fallback |
| The Hold reader | bold: Hold spent; rows and buildable: grabs in the line | Hold spent at 20, as a fork | probe 2: 1.26 and 1.82 spent, 1.49 and 0.98 on grabs; neither clears `routes.line` | fork `hold-reader` |

## The probes this seat ran

The judges' grafts had never been simulated together (judge-bold's open 1). Three probes ran on a copy of draft-3's
simulation patched to the decided rules, each under one slot of the worker lock, in this seat's scratch folder
(`patch.py`, `patch2.py`, `sim6.py`, `probe1.sh` to `probe3.sh`, `example4.py`, `out/`). Draft numbers, draft-3's
fights and seeds. The full tables are page 15.

- **The debt's shape** (200 runs an arm; judgement / never / take-all wins). Draft-3 as built: 40 / 13 / 45. The
  decided shape: 31 / 12 / 19 (probe 1), and with readers at the landing 29 / 11 / 18 on dev seeds and 32 / 11 / 19 on
  confirm seeds. The 720 only while a Bailiff stands: 6 / 8 / 5. The decided gifts with no debts landing:
  112 / 11 / 181. So the power is worth taking, the debt is feared, and taking everything dies in Act 1 nine runs in
  ten.
- **The routes** (the stress shape, dev / confirm). With readers at the landing and of no kind: Long Line
  4.31 / 3.52, the 720 3.22 / 3.41, the Quick Line 2.79 / 2.35, the Bargain 6.34 / 6.36, the Held Line 1.26 / 1.52.
  Alone at three copies none passes 1.62. Random hands with a scaler clear 0 or 1 of 48.
- **The players and the waiters** (30 fights a cell). Random, greedy and searching spread at every boss (23 against
  11, 18 against 11, 10 against 9 for searching against greedy). Both waiters pay more than `wait.cost` in every plain
  and hard cell; boss cells read 0 to 3.3.
- **The example fight** on the decided rules is the searching player's, seed 3146 (page 9).

## Late notes

23 rows, as the file stood at the last read (after the page and this report were written): LN257 to LN274, LN281 to
LN283, LN314, LN315.

| Row | Status | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the game exists |
| LN258 | taken | every verb of the turn is skating's (page 2; B5.25-kind in page 18) |
| LN259 | taken | the Levy and the Licensed take coin; the Pay Wagon's cannon reads the strongbox (page 4.1) |
| LN260 | taken | the Greedyguts grab and bite; the Cook's pot (page 4.1) |
| LN261 | taken | the Attendants rope and close the spot; the lord's floor heaves and his sand comes in (page 4.1) |
| LN262 | taken | chosen, given first, always collected: the Bailiff, the take-back, no debt outlives the run (page 2.5; promises 13 to 17) |
| LN263 | taken | a 720 lets the oldest debt go and keeps its gift (page 2.3; promise 12) |
| LN264 | taken | four half turns and the owner's line built first as given, with the dated comment (page 2.3) |
| LN265 | not mine | a verdict; no rule of the mechanic |
| LN266 | taken | no name, character or design of the theme's setting is on the page |
| LN267 | not mine | the style's finish (T6, T7) |
| LN268 | not mine | no screen's words are written here |
| LN269 | taken | each party is its trope under the story's own name, acting on the line (page 4.1) |
| LN270 | taken | the collector is Lord Alabaster |
| LN271 | not mine | a style candidate (T6) |
| LN272 | not mine | a style candidate (T6) |
| LN273 | taken | fifteen parties, each with its own ask of the line; the reading is open item 3 |
| LN274 | taken | parties are read as roles and wants under the game's own names |
| LN281 | not mine | a picture (T6, T7) |
| LN282 | taken | the page names Act 2's boss only as the Cook, never by the name finding 7 retires; the rename itself is T7's |
| LN283 | not mine | story faults in Acts 2 and 3 (A4) |
| LN314 | not mine | the style's open findings (T7) |
| LN315 | taken | the five readings were taken again on the decided rules, on draft-3's searching player, first shown to spend its energy (page 15); the missing shared fights and seeds are ask `T3-fixture`, filed by judge-rows |

## Decisions made where the owner might have been asked

| Choice | The alternative | Evidence | To overrule |
|---|---|---|---|
| Draft-3's turn is the base, with draft-1's take-back debt | draft-1 whole | two of three judges ranked draft-1 first on its simulation, but its take lists and draft-3's agree; draft-3 fits the engine as written | page 17, first row |
| A 720 lets a debt go whenever she owes | only with its Bailiff standing (judge-bold) | probe 1 | fork `letoff-when` |
| The five gifts are standing powers that a beaten Bailiff takes back | a card, a heal or a part (draft-3); a bill that comes again (draft-4) | probes 1 and 3; draft-4's cruise | `GODS=d3` in the probe; page 16 |
| A reader counts at the landing and is of no kind | readers count what was played before them | probe 2: the Long Line 2.59 to 4.31 with partners, 0.95 to 0.84 alone | count at play, in `line`'s tuning |
| Hold is the line's own and ends with it | Hold stored for the fight (draft-3) | stored Hold was a count that asks nothing; the Held Line then reads under the line | fork `hold-reader` |
| Four routes are promised and the Held Line is on trial | promise five | probe 2 | close fork `hold-reader` for it |
| Debts are named a core mechanic | the line and spin only (draft-3) | they are the game's hook; the sample pack is under their floor and says so | drop `debts` from the plan's core mechanics |
| Three probes were run by this seat | synthesise on the drafts' numbers alone | the grafts had never been simulated together | the scratch folder holds every file |
| No new ask | file the energy member as an ask | `yard/packages/core` is in the gameplay lane | T4 files it if the lane's paths change |

## Done, and open

**Done.** One mechanic from five drafts and three judges, on one page: its contract with the engine, the two modules
apart, four growth systems, four routes and one on trial, the example fight on the decided rules, the plan section T4
writes as data, a test for each of 27 promises, seven forks each with a measure and a direction, and three probes of
the decided rules.

**Open, worst first.**

1. The Held Line is not a route yet: 1.26 and 1.52 against `routes.line` (fork `hold-reader`).
2. The Quick Line is under `routes.line` on confirm seeds: 2.35 (fork `quick-line`).
3. The parties' reading was not taken again: draft-3's 6 and 5 of 15 stands. T5 reads the page's party table against
   a matched neutral foe.
4. The Bargain is read only in stress fights, where its cost cannot land, and on debts, not on gifts held.
5. No second use of deck manipulation is shown to pay (L26; fork `scout-twice`).
6. Runs die in the probe's tuning (judgement wins 29 and 32 of 200). The foes are draft numbers; A3 and A6 tune them.
7. Debts are under LN177's floor in the sample pack; A3 brings them to it.
8. The probes are on draft-3's fights and seeds (ask `T3-fixture`).

**Left.** Hang On, the spot's switch, the offer of two gifts, Owe It on gifts held and the party table of page 4.1
were not simulated. The `energy` member is not built; it is T4's.
