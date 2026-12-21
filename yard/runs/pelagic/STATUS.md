# pelagic: launches printed

Play now: the text game, `pnpm yard play --game pelagic --text`; the screen comes with the slice (T7).

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-19T15:29:03.023Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 39.4 of 250 agent-hours planned; 12 model runs (not planned); most: T7 18.3 of 8.9, T4 5.3 of 8.9, T1 4.8 of 8.9, T3 4.2 of 8.9, T6 4.1 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 94 rows; 83 taken, 11 placed, 0 open, 0 red.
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
| T7 | running | 2 | look-fix |  |  |  | - Report written: run/results/T7/r1/p1/looker-screen.md. Late notes re-read before finishing: 93 row |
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

## Open asks: 34 to the harness, 0 a stage must close, 11 with no stage named, 0 to the owner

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
- T7-hand-rule-jump (to harness, about yard/packages/shell/src/ui/hand.ts): S. B5.13-resize: the shell's handRow (yard/packages/shell/src/ui/hand.ts) jumps where rule 2 (side by side smaller, down to WH
- T7-wide-card-face (to harness, about yard/packages/shell/gfx/input/wide-card.spec.ts): S. The shell's wide-card spec (yard/packages/shell/gfx/input/wide-card.spec.ts) reads `.card-text` inside every `
- T7-ink-face (to harness, about yard/packages/shell/gfx/input/ink.spec.ts): S. The shell's ink spec (yard/packages/shell/gfx/input/ink.spec.ts line 46) guards its planted old line box with document.fon
- T7-start-flow (to harness, about yard/packages/shell/gfx/input/start.spec.ts): S. The shell's start spec 'the first turn's cards flow' (yard/packages/shell/gfx/input/start.spec.ts line 184) presses th
- T7-walker-scale (to harness, about yard/packages/shell/gfx/facts.ts): S. LN4013: the walker's scaleOf (yard/packages/shell/gfx/facts.ts, scaleOf) divides an element's getBoundingClientRect().width by 
- T7-scroll-picture (to harness, about yard/harness/checks/screen/clipping.check.ts): S. screen.clipping and screen.phone-fits let a control stand cut by its scroller's frame, but not a picture (clippin
- T7-run-slope (to harness, about yard/packages/shell/src/ui/RunMap.tsx): S. The packet's look-14 row (docs/yard/pelagic/style/packet-lime-mat.md): Pelagic's run is the slope and not a map. The run page
- T7-spoken-names (to harness, about yard/packages/protocol/src/names.ts): S. The cold read (words.cold-read-list, the stage's last read at 1440x900) fails lines the shell says for every game from the p
- T7-presence-shift (to harness, about yard/packages/shell/src/stage/director.ts): At Light and 1024x768, a play that moved standing figures a short way (Maren 11 px outward, three kin as the fall moved
- T7-webgl-context (to harness, about yard/packages/shell/src/cinema/available.ts): S. LN2038: in a browser with WebGL switched off (not ?nowebgl) the fight's stage is blank (the slice's p1 looker-rules
- T7-tip-tap (to harness, about yard/packages/shell/src/ui/Tip.tsx): S. LN2009, B5.4: on a phone a tap that closes a pinned tip does nothing else (yard/packages/shell/src/ui/Tip.tsx). The slice's p1 fir
- T7-behind-click (to harness, about yard/packages/shell/gfx/run.ts): S. LN2089, LN539: the shop's removal list is shown only on a click, with a way back, as the owner asked; the shell's frames pass sti
- T7-you-label (to harness, about yard/packages/shell/src/ui/RunMap.tsx): S. The run map's here-word (RunMap.tsx Stop `hereWord`, "You") is drawn in the map's lime on the slope's light green and half un
- T7-small-window (to harness, about yard/packages/shell/src/layout/screens.ts): S. Below the smallest desk box (900x620, 700x500) the page is drawn scaled down and says nothing about it (the slice's p1

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-kit-held (to gameplay, about yard/games/pelagic/mechanics/fall/run.ts): S. LN2016: the kit (who comes to the whale) is shown as the things held, never as a count. The run's observation carries the 
- T7-run-terms (to gameplay, about yard/games/pelagic/content/terms.ts): S. LN2064a: every thing with a meaning on the run's pages carries data-thing with its wiki page. The wiki has no term for Maren's
- T7-ending (to gameplay, about yard/games/pelagic/content/index.ts): S. A won run's ending plays the last act's ending pictures (story 8.4, the bible's a3-end 'Somewhere Soft', three pictures) before t
- T7-intro-lines (to gameplay, about yard/games/pelagic/content/index.ts): S. LN2045, LN2061a: the client's intro (yard/games/pelagic/client/intro.ts SAID) is three screens of the bible's own sentences,
- T7-hard-same (to gameplay, about yard/games/pelagic/content/index.ts): S. B5.29-page-says: on Pelagic's map, Hard changes one thing, the Silt card in the starter deck. No foe has hardBaseHp or a hardE
- T7-pile-terms (to gameplay, about yard/games/pelagic/content/terms.ts): S. LN2064a, LN617: each pile of the fight now draws its own mark (client/fight.tsx PileMark), and every thing with a meaning car
- T7-cold-content (to gameplay, about yard/games/pelagic/content/): S. The cold read (words.cold-read-list, the stage's last read at 1440x900; advisory) fails lines of the content's and the module's own
- T7-pay-short (to gameplay, about yard/games/pelagic/mechanics/fall/mana.ts): S. B5.29-page-says: a card's refusal names only half its shortfall. Bosun costs 1 mana + 1 Drift; with no source laid its t
- T7-same-fight (to gameplay, about yard/games/pelagic/content/fights.ts): M. The run reads as one fight three times (the slice's p1 lookers, all three): on the dev seeds every row-1 fight was Straggler
- T7-scenes (to gameplay, about yard/games/pelagic/content/fights.ts): S. B5.14: the story plays no scene but the intro. Every fight's `opening` is null (content/fights.ts), no act has an opening or a c
- T7-boss-one (to gameplay, about yard/games/pelagic/content/): S. B5.21-one-way-board: the boss keepsake page offers one keepsake and no other control (frame boss-relic at 1440x900 and at every phone s
