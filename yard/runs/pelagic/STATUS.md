# pelagic: waiting

Play now: the text game, `pnpm yard play --game pelagic --text`; the screen comes with the slice (T7).

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-19T15:29:03.023Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 14.6 of 250 agent-hours planned; 9 model runs (not planned); most: T1 4.8 of 8.9, T6 4.1 of 8.9, T3 3.1 of 8.9, T2 2.6 of 8.9, T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 65 rows; 55 taken, 10 placed, 0 open, 0 red.
Lanes: gameplay held by T3, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 1 | first |  |  |  |   before finishing: 35 rows, none new. |
| T2 | done, passed | 1 | first |  |  |  | - Next: the report at `run/results/T2/r1/p0/synthesis.md`, then the result. |
| T6 | done, listed | 1 | first |  |  |  | - Report written: run/results/T6/r1/p0/synthesis.md. Late notes re-read before finishing: 47 rows, L |
| T3 | gating | 1 | first | 3.1 h | the session's judgment of its gate (no check is registered) |  | - The document is `docs/yard/pelagic/mechanic/synthesis.md` in the gameplay lane (17 sections; the p |
| T4 | pending | 1 | first |  | needs T3 |  |  |
| T5 | pending | 1 | first |  | needs T4 |  |  |
| T7 | pending | 1 | first |  | needs T4 |  |  |
| T8 | pending | 1 | first |  | needs T7 |  |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |  |
| A2 | pending | 1 | first |  | needs A1 |  |  |
| A3 | pending | 1 | first |  | needs A2 |  |  |
| A4 | pending | 1 | first |  | needs A3 |  |  |
| A5 | pending | 1 | first |  | needs A4 |  |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |  |
| A7 | pending | 1 | first |  | needs A6 |  |  |
| G1 | pending | 1 | first |  | needs T8 |  |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |  |
| G5 | pending | 1 | first |  | needs A1 |  |  |
| W1 | pending | 1 | first |  | needs A4 |  |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |  |
| J2 | pending | 1 | first |  | needs J1 |  |  |
| F1 | pending | 1 | first |  | needs J2 |  |  |
| F2 | pending | 1 | first |  | needs F1 |  |  |
| F3 | pending | 1 | first |  | needs F2 |  |  |
| F4 | pending | 1 | first |  | needs F3 |  |  |
| F5 | pending | 1 | first |  | needs F3 |  |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |  |
| F7 | pending | 1 | first |  | needs F6 |  |  |
| F8 | pending | 1 | first |  | needs F7 |  |  |

## Open asks: 22 to the harness, 0 a stage must close, 0 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN2013-holder (to harness, about yard/harness/ledger/rows.json): Row LN2013 ("A mechanic that many cards read has enough cards that start it, commons among them, so that a player offered a card that r
- LN2017-holder (to harness, about yard/harness/ledger/rows.json): Row LN2017 ("An effect that says it marks everything also marks what arrives after it.") waits on advisory check content.always-on-reac
- LN2018-holder (to harness, about yard/harness/ledger/rows.json): Row LN2018 ("A game's look is its own: it is compared with the looks of the other games before it is taken, and it does not come out li
- T1-titles-faces (to harness, about yard/tools/research/titles.py): titles.py fill --of --take table keeps a two-faced name as one title: Scryfall's checklist view of Magic: The Gathering's cards (the 
- T1-yard-looks (to harness, about yard/tools/research/refs.py): LN2025 asks T1 to measure the deep-sea references for hue spread beside the looks of the yard's other games, and LN2034 asks T6 to compar
- T1-titles-from (to harness, about yard/tools/research/titles.py): titles.py fill reads a page's own title from every <title> element, an inline SVG's included, so each of Scryfall's checklist pages re
- T1-titles-items-scope (to harness, about yard/tools/research/titles.py): titles.py fill --of reads more than a catalogue's names and loses some. With --take items, an item holding a nested list loses 
- T1-refs-originals (to harness, about yard/tools/research/refs.py): refs.py fetches a Wikimedia Commons file 1920 px wide or narrower as its original file (Fetcher.picture_url takes info['url'] unless 
- T1-tags-tail-clause (to harness, about yard/tools/research/readers.py): tags.py's tail rule (readers.py untagged_tail) reads a block's text after its last tag as a tail only when it opens with a capit
- T1-loop-slow (to harness, about yard/harness/targets.ts): pelagic's T1 end carried as slow, not a fault of the stage's: pnpm game green in 578 s at d95bbd549c37, past its budget of 120 s, with 5.9 s m
- T2-loop-slow (to harness, about yard/harness/targets.ts): pelagic's T2 end carried as slow, not a fault of the stage's: pnpm game green in 571.7 s at 0f2407a481ba, past its budget of 127.2 s (120 s, s
- T3-routes-board-growth (to harness, about yard/harness/targets.ts): routes.line reads a deck's damage a turn over turns 7 to 9 against the base's over turns 1 to 3. In a game where followers stay on t
- T3-wait-first-strike (to harness, about yard/harness/targets.ts): wait.cost's waiter holds back every step that ends anything for its first turns. In a Magic-like fight a follower cannot strike the tu
- T3-reward-weight (to harness, about yard/packages/core/src/run/rewards.ts): Rewards weighted toward the deck's colours (LN2008, LN2031; engine-costs K10, core S): rollOffer draws each slot's card at e
- T3-hand-kept (to harness, about yard/packages/core/src/engine/zones.ts): A hand kept between turns (draft-1 of Pelagic's mechanic, section 3.5): core discards the hand at the turn's end (engine/zones.
- T3-settings (to harness, about yard/packages/core/src/mechanic.ts): M. Support a repeatable validated basic-source composition setting between fights, including before forced travel. Keep it outside f
- T3-weights (to harness, about yard/packages/core/src/run/rewards.ts): S. Allow a pack-supplied positive weight per eligible reward card while preserving keyed rolls, pity and neutral-weight behaviour.
- T3-ways (to harness, about yard/packages/core/src/content.ts): M. Support two or three legal priced event alternatives, exchanges, immediate fights and priced keepsake choices, including the opening d
- T3-page (to harness, about yard/packages/core/src/run/map.ts): M. Support counted stop placement in separate row ranges, fresh case availability by route history and an optional next-row fight opened 
- T3-stress-hunter (to harness, about yard/packages/discover/bin/routes.ts): S. The routes reading multiplies every enemy's health. In Pelagic's picked mechanic (docs/yard/pelagic/mechanic/synthesis.md,
- T3-button-screens (to harness, about yard/packages/core/src/mechanic.ts): S. HubAt names two screens, the board and the reward. Pelagic's balance button (LN2030, LN2062e) is offered wherever the deck 
- T3-follower-aim (to harness, about yard/packages/core/src/mechanic.ts): M. Not blocking. A card's aim reaches a chassis foe only, so no card of Pelagic's first pool aims at one of Maren's followers (t
