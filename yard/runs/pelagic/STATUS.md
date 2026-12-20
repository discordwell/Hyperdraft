# pelagic: launches printed

Play now: the text game, `pnpm yard play --game pelagic --text`; the screen comes with the slice (T7).

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-19T15:29:03.023Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 21 of 250 agent-hours planned; 9 model runs (not planned); most: T4 5.3 of 8.9, T1 4.8 of 8.9, T3 4.2 of 8.9, T6 4.1 of 8.9, T2 2.6 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 92 rows; 73 taken, 19 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics held by T7, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 1 | first |  |  |  |   before finishing: 35 rows, none new. |
| T2 | done, passed | 1 | first |  |  |  | - Next: the report at `run/results/T2/r1/p0/synthesis.md`, then the result. |
| T6 | done, listed | 1 | first |  |  |  | - Report written: run/results/T6/r1/p0/synthesis.md. Late notes re-read before finishing: 47 rows, L |
| T3 | done, listed | 2 | look-fix |  |  |  | - Report written: run/results/T3/r2/p0/looker-screen.md, thirteen findings (one at 3, seven at 2, fi |
| T4 | done, passed | 1 | first |  |  |  | - Report written to run/results/T4/r1/p0/verifier.md. Lane untouched; scratch copies restored clean. |
| T5 | ready | 1 | first |  |  |  |  |
| T7 | running | 1 | first | 4.4 h (over 3 h) |  |  | - Wrote the report, `run/results/T7/r1/p0/unit-8-screens.md`. Late notes re-read before finishing: 9 |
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

## Open asks: 21 to the harness, 4 a stage must close, 6 with no stage named, 0 to the owner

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
- T3-ways (to harness, about yard/packages/core/src/content.ts): M. Support two or three legal priced event alternatives, exchanges, immediate fights and priced keepsake choices, including the opening d
- T3-page (to harness, about yard/packages/core/src/run/map.ts): M. Support counted stop placement in separate row ranges, fresh case availability by route history and an optional next-row fight opened 
- T3-follower-aim (to harness, about yard/packages/core/src/mechanic.ts): M. Not blocking. A card's aim reaches a chassis foe only, so no card of Pelagic's first pool aims at one of Maren's followers (t
- T4-event-route (to harness, about yard/packages/sim/src/policy.ts): S. Core now has an event stop (yard/packages/core/src/run/map.ts eventAt; ask T3-ways in its smallest form): a prize stop that pays 
- T4-grow-orders (to harness, about yard/packages/sim/src/grow-order.ts): S. The growth contract's check (yard/packages/sim/src/grow-order.ts setupMisses and growthOrderFaults, run as search.one-order b
- T4-promise-title (to harness, about yard/harness/checks/engine/promise-examples.check.ts): S. engine.promise-examples (yard/harness/checks/engine/promise-examples.check.ts) reads the whole text of eac
- T7-face-head (to harness, about yard/packages/shell/src/game.ts): The shell's CardFace (yard/packages/shell/src/game.ts) carries one cost number, and a game's card slots are handed the face alone. Pel
- T7-stop-thing (to harness, about yard/packages/shell/src/ui/RunMap.tsx): S. LN2064a: a map's stop is a thing with a meaning, so it carries data-thing with its wiki page. The shell's RunMap draws each 
- T7-keyword-case (to harness, about yard/packages/shell/src/ui/card/keywords.ts): S. LN2011, LN2087: the shell marks a game's keyword in any case with a plural s (packages/shell/src/ui/card/keywords.ts
- T7-cinema-mask (to harness, about yard/packages/shell/src/cinema/stage.tsx): M. art.screens reads each composed screen's figure mask for its outline part, and the games' screens tools draw that mask f
- T7-webkit (to harness, about yard/packages/shell/gfx/playwright.config.ts): S. pnpm gfx's phone run (loops/client.ts phoneRun; packages/shell/gfx/playwright.config.ts project touch-webkit) runs every 
- T7-plan-timeout (to harness, about yard/packages/shell/gfx/input/plan.ts): S. The phone run's step-aside spec ('a step aside from the map to a page between fights comes back where the run was', packag

A stage must close (each blocks that stage's end):
- T4-snow-word (to graphics, for T7, about yard/games/pelagic/skin/ui.ts): LN2053: the stand-in card 'Falling snow' (id 'snow') in yard/games/pelagic/skin/ui.ts carries 'snow', a word on the voice page'
- T4-settings-client (to graphics, for T7, about yard/packages/client/src): M. Core now lists a module's settings between fights (yard/packages/core/src/mechanic.ts Settings; ask T3-settings): the obser
- T4-fall-view (to graphics, for T7, about yard/packages/client/src): M. The fight screen's fall is `mech.fall` in the encounter observation, typed `FallView` in yard/games/pelagic/mechanics/fall/observ
- T4-card-head (to graphics, for T7, about yard/packages/client/src): S. Pelagic has no energy, so core's `cost` on every card face is null. A face now carries `head` (yard/packages/core/src/observe.ts 

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-kit-held (to gameplay, about yard/games/pelagic/mechanics/fall/run.ts): S. LN2016: the kit (who comes to the whale) is shown as the things held, never as a count. The run's observation carries the 
- T7-run-terms (to gameplay, about yard/games/pelagic/content/terms.ts): S. LN2064a: every thing with a meaning on the run's pages carries data-thing with its wiki page. The wiki has no term for Maren's
- T7-ending (to gameplay, about yard/games/pelagic/content/index.ts): S. A won run's ending plays the last act's ending pictures (story 8.4, the bible's a3-end 'Somewhere Soft', three pictures) before t
- T7-intro-lines (to gameplay, about yard/games/pelagic/content/index.ts): S. LN2045, LN2061a: the client's intro (yard/games/pelagic/client/intro.ts SAID) is three screens of the bible's own sentences,
- T7-hard-same (to gameplay, about yard/games/pelagic/content/index.ts): S. B5.29-page-says: on Pelagic's map, Hard changes one thing, the Silt card in the starter deck. No foe has hardBaseHp or a hardE
- T7-setting-events (to gameplay, about yard/games/pelagic/mechanics/fall/gang.ts): M. Taking a basic-source setting (setting:fall:add|remove:<colour>) or the button (mech:fall:button) between fights ch
