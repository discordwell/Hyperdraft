# T3 round 5, draft-2: report

The draft is `docs/yard/only-skating/mechanic/draft-2.md` in the gameplay lane (875 lines). It builds both attempts as
LN636 asks: what they share is built once, everything they do differently sits behind one switch, `bargain`
(`session` or `codex`), and the six questions of the side-by-side stay open. It adds three rules both attempts lacked,
each from an owner's row and each read on and off: the lead kind's god trick (LN521), the signature line (LN510) and
the seen rule (LN569). Its throwaway simulation plays both arms with the same three players on the same seeds and
fights, the measure the side-by-side found missing. The simulation is in this seat's scratch folder (`pnpm yard stage
scratch T3 --game only-skating --round r5 --part p0 --seat draft-2`): `sim.py`, `exp.py`, `lab.py`, `trace.py`,
`report.py`, `foes.json`, `out/`, `report.txt`, `probe.log`. I changed no code and filed no ask.

## The gate, part by part

- **The module's contract fits (6.1; docs/yard/harness/X4-contract.md).** Section 6 of the draft: `line` (defining,
  `secondWay: false`) and `debt` (risk), each module's fight and run state, and the members each uses (`endTurn` with
  `land:<foe>` and `ride` payloads and a `forecast`, `value`, `progress` that never falls, `cardText`, `scales`,
  `draw`, `enemyOp`; `run`, `hub` with `leave` and `worth`, `hooks.turnStart` and `turnEnd`, `value`). Two needs core
  lacks are named with the open asks that hold them: the codex arm's line between fights (`T3-judge-line`, size M) and
  Act 4 (`T2-fourth-act`). The session arm fits the contract as it is.
- **Three or more growth systems (L9).** Section 7: the deck, fixes, board parts and blessings, how they multiply in one
  landing, and seven routes (spin, grind, Hands, flip, the ride, the gods, the mix), each with its scaler and what the
  player arranges. Each system is reached through a hard fight or picked from a couple (LN325, LN327). Section 16.7 reads
  each scaler alone, with its partners and among random cards, in both arms.
- **The risk module writes none of the defining module's state (L62).** Section 6: `debt` reads the bar from the
  landing's public events and charges only through chassis paths (an arrival, health and most health, a toll). The one
  story want that would break L62, a debt that spills the bar (story 3.3), is not built (draft 4.1).

## The brief's list, and where each is

| The brief asks | Where |
|---|---|
| What is scarce in a turn, one sentence | On one page: staying power |
| Engine size from the research's account | Section 15, by K1 to K12 and the four new needs |
| A whole example fight turn by turn | Section 13: the Pay Wagon, both arms, the same draws |
| Three or more growth systems, routes, scalers, a breaker each, none alone | Section 7 |
| The copy checks, a line each | Section 14 (52 rows) |
| Hidden intent only with an answer seen and chosen | Section 11.1: the Forewarned, shown once her line holds a flip |
| The built things of a fight, and what is made from what | Sections 11.4, 11.5 |
| The map's kinds, rows, widths, spacing; harder pays more | Section 12.1 (hard fights two or three an act) |
| A simulation with a random, a greedy and a searching player, LN315's one population | Section 16 |
| Every count explained; two counts never one job; the safe wait priced | Sections 8, 9 |
| Core mechanics with makers, payers, multipliers, converters, cash-ins | Section 10 (both files counted against the floors) |

## What the simulation found (200 runs a cell, dev seeds 1000-1199, confirm 50000-50199)

Each arm's foe scale was set again by one health factor so the searching player taking nothing wins about half
(session 0.45, codex 0.6), the number both attempts met. Then:

| Reading | session | codex |
|---|---|---|
| Taking nothing | 48% (confirm 48%) | 51% (57%) |
| Judging each offer, paired | −4.0 [−12.1, +4.1] | −2.0 [−7.6, +3.6] |
| One blessing an act, whatever is shown | −37.5 | −36.5 |
| Taking every blessing / chasing eight | 0% / 1% | 1% / 0% |
| Offers the judge refuses, Acts 1, 2, 3 | 79%, 97%, 100% | 94%, 98%, 100% |
| Never rides (LN602) | 2% won, 50% beat Lord | 0% won, 42% beat Lord |
| One kind / even mix, against one kind and a splash | −20.0 / **+12.0** | −16.5 / −27.0 |
| God tricks on (focus deck) | +4.5 [+0.3, +8.7] | +4.5 [+0.7, +8.3] |
| Signature line on (focus deck) | −2.0 (noise) | +12.0 [+5.9, +18.1] |
| Stalling for a feat (LN562) | −0.5 (noise) | cannot pay in a fight |
| The 540 alone (LN512) | 0% won, 59% beat Lord | 0%, 0% |
| Wins by the deck's kind: spin, flip, grind, Hands | 82, 32, 22, 58% | 50, 40, 48, 66% |
| Secret ending reached | 0 | 0 |

The theory for the first open item, probed: halving the session Bailiff's hit leaves judging level with refusing
(49% against 48%), so the asleep blessing is that arm's lever; halving the codex price makes judging pay (+5.5), so
the price is that arm's.

## Carried from the last result, dropped, and why

The last result is round 2's revised synthesis, which the trunk holds as built.

- **Carried:** the line (play into one line, land or ride), the turn's verbs and the tricks' names (LN497), the
  party table's moves where they still read the line (11.2), the zine's page and its spacing (`content/map.ts`), Rest,
  Stash and Shop as stops, the debt as a risk module with `hub` offers and `leave` (ask `T3-hub-refuse` answered), the
  owner's line on a debt let go (LN264), Owe It and Cracked Deck, the Walk on control (LN597), the cans.
- **Dropped:** the bail (LN500, LN507), Hold (Grip replaces it, LN600), Speed and Winded, the five gifts (each arm's
  twelve replace them), the Bailiff who takes the gift (LN566, LN587), the 720 as the one feat (LN522, LN533), foes'
  hits that grow by 1 each act (the closing hit replaces them, LN619), Breath (LN353). Each goes because an owner's row
  of this round replaces it.

## Open, worst first

1. The bargain is solved toward refusal for these players in both arms (LN322, LN560, LN565, LN567).
2. The session arm's best deck is an even mix (LN510, LN511), tied to question 6.
3. No player here reaches the secret ending (LN621); the simulation has no planner for the Last Park.
4. Three scalers feed themselves: the session arm's flip and Hands readers, the codex arm's ride payers.
5. The session arm's 540 beats Lord alone in 59% of runs (LN512).
6. The session arm loses the line on a wipe-out the button announces, against LN501's plain words; it is the fork's
   smaller question, kept with its arm.
7. The parties' moves are read by design only (LN315 reading 5, LN352).
8. Two asks wait on core: `T3-judge-line` and `T2-fourth-act`.

Done: the draft page, its simulation and this report. Open: the eight items above.
