# T3 r5 p0 draft-3: Three stones

A blind draft of stage T3 (mechanic) for `delve`, round 5, on the owner's send-back (LN44, LN70) and LN71.

**The draft.** `docs/yard/delve/mechanic/draft-3.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), not
committed. It overwrites round 1's draft-3, which git keeps. The course and every rule of `synthesis.md` stand; the
draft states what changes and what was measured.

**The design in four lines.**
- The starter carries no route. Drive Home leaves it, and a Hone takes its place. The ten cards hold one stone of each
  route: a Cairn, a Hone and a Drystone Wall.
- Each route's scaler counts its own stone. Drive Home counts the Cairns standing (1, 3, 6, 10 times M). Temper
  counts the Hones carried (1, 3, 6, 10 tiers). Raise the Fold counts the drystone walls standing (8 more mend a
  wall), striking the front foe.
- Nothing grows by itself. Temper and the Fold no longer add one at every Work.
- Keld's first-morning offer (story 6.2: "What the three are is the mechanic's") is Drive Home, Temper or the Fold.

**Code.** None in the lane. The measures ran on a scratch copy of the lane's `yard/` (b466a9722) with seven
environment switches (draft section 14). The copy, the scripts and every output are in the seat's scratch folder:
`pnpm yard stage scratch T3 --game delve --round r5 --part p0 --seat draft-3`.

## The gate, part by part

No check is registered. The gate's words in `graph.ts`: the module's contract fits; three or more growth systems; the
risk module writes none of the defining module's state.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (`X4-contract.md`) | Every change sits in members the course already has. The counts are the course's own state. Temper's count is set in `init(es, run)` from the run's deck. `scales` states three new words (cairns standing, hones in the deck, drystone walls standing). `value` changes only inside itself, the player's part. No member is missing. | draft 2, 12, 13 |
| Three or more growth systems | Five, as before. Each route's product in one Work is worked with numbers. | draft 6 |
| The risk module writes none of the defining module's state | `noise` is untouched. Temper and the Fold still ring, and the noise still hears only `rang` and `dug`. | draft 13 |

## What the brief's task asks, and where each is

| Ask | Where |
|---|---|
| What is scarce in a turn, in one sentence | draft 1 |
| Engine size from the research's engine costs | draft 12: S parts only |
| A whole example fight, turn by turn | draft 5: the Great Tor on the cairn route (four Works), and an Act 2 fight on the hone route |
| Three or more growth systems, the routes, each route's scaler and what feeds it | draft 3, 6 |
| The copy checks, a line each | draft 8 |
| Hidden intent only where the player has an answer | draft 9: unchanged |
| Built things and what is made from what was found | draft 10 |
| The map's stops, rows, widths and spacing; a harder fight pays more | draft 11 |
| A throwaway simulation with a random, a greedy and a searching player over the same fights; each scaler alone, with partners, among random cards | draft 7 |

## The numbers

**The routes measure** (`pnpm discover:routes`, Hard, the lab's pilot, 48 fights an arm). The figures are growth
alone / among random cards / with partners. The line is 2.5.

| Seed | Drive Home | Temper | Raise the Fold | Separate arranged routes |
|---|---|---|---|---|
| 1 (the tool's) | 1.13 / 1.20 / 9.92 (Cairn x3) | 1.23 / 1.40 / 12.85 (Hone, Hone, Sledge) | 2.18 / 2.32 / 6.33 (wall x3) | **3** |
| 6 | 1.11 / 1.25 / 10.26 | 1.20 / 1.84 / 11.71, joined to Light the Room's route | 2.30 / **2.77** / self-starting | 1 |
| 7 | 1.10 / 1.29 / 10.32 | 1.19 / **3.06** / self-starting | 2.27 / 2.19 / 6.50 | 2 |
| 3 | 1.13 / 1.71 / 9.68 | 1.22 / 1.88 / 13.19 | 2.23 / **2.57** / self-starting | 2 |

As built, the count was 0, and round 4's was 1. Light the Room and Struck Lode, which LN71 leaves as they stand, read
self-starting at every seed.

**Whole runs.** The strong player of the balance read on Hard, confirm seeds 1500 to 1999, 500 runs an arm. "Opening"
means the route's scaler is in the deck from the first fight, standing in for Keld's offer. "Share" is of the health
taken off foes in the arm's winning runs.

| Deck | Wins | Share | Wins holding Drive Home |
|---|---|---|---|
| As built, the bare starter | 32.2% [28.3, 36.4] | Drive Home 61.2% | 161 of 161 |
| Cairn, opening / drafted | 9.2% / 7.4% | Drive Home 55.9% / 54.9% | all |
| Hone, opening / drafted | 6.2% / 2.4% | edges 100%, raised by Temper | 0 of 31 / 0 of 12 |
| Mason, opening / drafted | 4.2% / 5.0% | walls and the Fold 38.8% / 28.6% | 0 of 21 / 0 of 25 |
| This draft, the bare starter | 0.0% | | |

**Three players** over the same 100 dev seeds: random 0% (Act 1 0%); greedy, the turn search at a beam of 1, 0% (Act 1
1% to 5%); searching, a beam of 60, 3% to 8% (Act 1 88% to 99%).

**What it costs.**
- The meadow's first minute (fork `fell-turn`'s runner, Hard, dev 20): order beats a random order in 32.7% of turns,
  against 46.2% as built and LN30's 44.8%. A budget turn could stand in for 5.8% of turns (as built 4.6%; the line is
  under 8%).
- Act 1 for the strong player with the bare starter: 98.4% on the meadow's new sizes (0.8 health, 0.9 hits), against
  97.6% as built.

## The rows

| Row | How it is held |
|---|---|
| L13-story | The story's names only. The first morning's three things are the story's own open slot (6.2). |
| L13-style | Nothing of the look moved. The three stones are block things of the packet's world. |
| L17 | One defining mechanic, `course`. Its rules stand. |
| L5, L80 | No reading repeated. No reference number is used as a line; the routes line is the harness's. |
| L21, B1.4-risk-relics | Carried: the keepsakes that loosen the course (section 7's fifth system) are A3's list. |
| L25 | Five archetypes; three arranged routes by the measure at its own seed. |
| L26 | Each count rises, so two of a stone are worth more than twice one. Temper reads the deck itself. |
| L27, L28 | Carried, not reopened: the tiers' buffs and the dark's debuffs; a payer for variety is A3's. |
| L42, L75 | Unchanged: death restarts the run; nothing counts down. |
| L76 | Lingering earns the three routes nothing now, since Temper and the Fold no longer grow at each Work. Light the Room and Struck Lode still do (open). |
| L133, P1 | Each route keeps a large upside (Drive Home 264 a fire forged, a stone Sledge 190 to every foe, 185 from five walls). The cost is its own: blocks held for the fight, rings, and dead draws until the stones come. |
| P17 | This report ends with done and open, and offers no follow-up automation. |
| B5.14-office | The services stay at the one home, the house up the shaft (draft 11). |
| LN4 | Build is the three stones. Dig, craft and survive are unchanged (draft 10). |
| B5.25-kind | The routes are a cairn, a whetstone and a drystone wall: block-world things, none of them the founder's. |

## Carried, dropped, and why

- **Carried.** The course and all its rules; the ladder; the forge; the noise; light by place and `light.order`; the
  first hand; the leaf's mend and Drive Home's term, which now counts Cairns; Drive Home's rising shape; Drive Home is
  no edge.
- **Dropped.**
  - Drive Home in the starter: with its partner beside it, `routes.one-route` fails by construction.
  - Drive Home counting every thing standing: it fed on every route.
  - Temper and the Fold adding one at every Work: "a lasting effect that grows by itself".
  - Round 4's meadow sizes: they were sized for a starter holding Drive Home.
- **Not touched.** Light the Room and Struck Lode, by LN71.

## Asks filed

| Id | To | What |
|---|---|---|
| `T3-greedy-turn` | harness | The sim's greedy bot plays the same rows as t2 on a game whose turn is one action (delve). A brief that asks for a greedy player gets the searcher twice. |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN71. No row was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place, unchanged |
| LN2 | taken | The turn is unchanged. A budget turn could stand in for 5.8% of the meadow's turns, under 8% |
| LN3 | taken | Each count is a number of one kind of card. No typed list, nothing waits on a set |
| LN4 | taken | Build is the three stones; dig, craft and survive unchanged (draft 10) |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's research |
| LN7 | taken | No new name: cairn, hone, drystone wall and the three cards are the story's |
| LN8 | not mine | T2's story |
| LN9 | not mine | T6's; LN48 withdrew part of it |
| LN10 | taken | Every built thing is one action fewer each turn, and now each route's count is one kind of them |
| LN11 | not mine | T1's second round |
| LN12 | taken | No identifier carries the title or the hook |
| LN13 | not mine | The shape of a story draft |
| LN14 | taken | Its (3) and (4): building and making carry; its (5) light unchanged |
| LN15 | not mine | The shape of a style draft |
| LN16 | not mine | T6's |
| LN17 | taken | Measured with the harness's tools (routes measure, the fork's runner, the balance read's player) under the worker lock; one gap filed as an ask, not worked round |
| LN18 | not mine | T6's |
| LN19 | not mine | Round 1's five starting points; round 5's rows keep the course (LN48, LN50, LN71) |
| LN20 | taken | The base stands, and its limits |
| LN21 | taken | Nothing waited; each choice names its alternative and switch |
| LN22 | not mine | G1's and G3's painting |
| LN23 | not mine | T4's forks |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | taken | The first minute read with the fork's own runner, before and after: it falls (open 1) |
| LN28 | not mine | A1's run layer; draft 11 gives it the map in MapRules terms |
| LN29 | not mine | A2's |
| LN30 | taken | Its two lines read: 32.7% (under) and 5.8% (holds) |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's; the meadow's sizes change here with the starter, and the draft says so |
| LN33 | not mine | T7's intro |
| LN34 | not mine | No string a player reads was written; the card texts are meanings for A3 and A4 |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's voice page |
| LN42 | not mine | A2's; the owner's line (Drive Home raised first, laid last) is what the cairn route keeps and narrows |
| LN43 | taken | The strong player clears Act 1 with the bare starter in 98.4% against 97.6% as built; the meadow was sized for it |
| LN44 | taken | The whole round: Drive Home's count is a kind the player builds, and three arranged routes at the tool's seed |
| LN45 | not mine | A4's; its (3) is answered in draft 11 (a vein's cell pays a rare) |
| LN46 | not mine | A1's run page; draft 11 |
| LN47 | not mine | G1's pictures |
| LN48 | taken | The mechanic stands; names are the story's |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | Rules kept, names kept, and the starter's scaler changed: it leaves the starter and counts Cairns |
| LN51 | taken | Every route's deck beats the bare starter on confirm seeds: 4.2% to 9.2% against 0% |
| LN52 | not mine | LN66 places its measure and choice at A2; LN71 leaves every other rule |
| LN53 | taken | Unchanged answer to the dark; the Lampstone stays in the starter |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | not mine | A2's; the strong player used is the read's |
| LN57 | taken | `scales` states each new count |
| LN58 | taken | No scaler was cut down to pass; the cairn route raises Drive Home first at the forge |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | not mine | Round 4's work, which this round replaces |
| LN63 | taken | In part: Drive Home reads arranged at seeds 1, 3, 6 and 7 (seed 3 is its worst draw, 1.71 among random cards); seeds 1 to 12 are A3's |
| LN64 | not mine | T4's |
| LN65 | not mine | T5's |
| LN66 | not mine | A2's |
| LN67 | not mine | T4's |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | not mine | The check is the harness's; this draft's routes readings are what it would read |
| LN71 | taken | The round: mason and hone routes win whole runs (4.2%, 6.2%); Drive Home's count changed; no hone or mason win holds it; shares printed |

## Decided in my seat

The full table, with each switch, is the draft's section 16. In short:
- The starter carries no scaler. The alternative is Drive Home in it, counting a kind the starter lacks.
- Drive Home counts Cairns, Temper the Hones carried, and the Fold the walls standing.
- The Fold is linear at 8 a point and strikes the front foe. Striking every foe won more but read self-starting.
- Copies of a spike do not stack.
- Cairn is common and Drive Home rare.
- The meadow is sized to 0.8 health and 0.9 hits.

## Done

- Read the brief, every late note, round 4's result and referee, T5 r6's triage, the course module, the routes
  measure's code, the balance read, the story's run layer.
- Built a switchable probe in a scratch copy, and played about 80 whole-run arms of 100 to 500 runs. Ran the routes
  measure at five settings and four seeds, and the first minute three ways.
- Narrated two example fights.
- Wrote the draft and filed one ask.

## Open, worst first

1. **The meadow's first minute is under its line** (32.7% against 44.8%). Drive Home was the starter's order card. Asks:
   none. Band: none (fork `fell-turn`'s line).
2. **Temper and the Fold fail the random-card reading at some seeds**: Temper at seed 7 (3.06), the Fold at seeds 3
   and 6 (2.57, 2.77). It comes from the starter's own stone. Asks: none. Band: `bold.spike-proved`.
3. **Hard is far harder for the best play.** The best route wins 9.2% where the bare starter won 32.2%. Asks: none.
   Band: none.
4. **The mason route wins least, and its own cards deal under half its damage.** Asks: none. Band: none.
5. **Light the Room and Struck Lode still start by themselves**, and at seed 6 Light the Room joins Temper to it.
   Asks: none. Band: `bold.spike-proved`.
6. **No whole runs read by the routes tool**, so no route's share of wins is read by the band that reads it. Asks:
   none. Band: `bold.one-route`.

## Left

- Code: the module, the pack, `plan.ts` and the tests still say round 4. T4 builds from the document.
- The routes measure at seeds 1 to 12 (LN63 is A3's).
- The fix for open 2 (the first morning deals each spike's first stone, out of the starter) was not measured.
- The first morning as a real choice in the run layer (A1); played here as the scaler in the deck from fight 1.
- The shipped newcomer's and expert's Act 1 under the new starter were not measured.
- Card words to WORDS.md (A3, A4).
- Nothing committed.
