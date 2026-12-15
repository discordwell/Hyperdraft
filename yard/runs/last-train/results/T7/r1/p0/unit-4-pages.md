# T7 r1 p0: unit-4-pages (the pages)

Stage T7 (the slice) of `last-train`, round 1, the unit "pages" of the architect's plan
(`run/results/T7/r1/p0/architect.md`). Graphics lane. My changes are uncommitted. Paths are from the lane's root.

## Done

- **The pages' half of `screen.clipping`.** The gate's faults were on the Cash Cow's pick of the deck (93 by 136 faces at
  1024 by 768, 81 by 121 at 1280 by 720) and the engine shed (96 by 146 at 1024 by 768), not on her crate. Ash Hopper's
  words ran 2 to 20 px past those faces.
  - Each card's copies are now one pile: a whole face, and each copy under it shows its cost and glyph 40 px to the
    left. Every copy is still the control of its own action. Its box is the part in sight, so a click there takes it.
  - Piles are laid in rows fixed by their count. The face follows the window's width between the least face and the
    hand's. Rows that do not fit scroll.
  - The least face is `FACE_LEAST`, 120 by 176 (`client/faces.ts`). The faces test holds every width from there to the
    hand's to every card's words.
  - The starter deck now draws at the hand's 134 by 196 on both pages at 1024 by 768, 1280 by 720 and 1440 by 900.
  - The shed draws each card once as it is, beside a pile of its copies worked on.
  - Removed `fitCards` and `rowsOf`; `layRows`, `pilesOf`, `crateOf`, `deckRows` and `shedRows` replace them.
- **A face table that survives tuning.** `art/faces.ts` also measures the fonts: each character's advance in the rules
  text, in a keyword's small caps and in a title. It exports a conservative estimate (`estimateText`, `estimateTitle`,
  4% slack).
  - `test/faces.test.tsx` reads a card's browser measure where one exists, and the estimate where the card was tuned
    since. No card fails for lack of a measure.
  - A test holds the estimate at or above every measure the tool took.
  - The test now checks every face the client draws, at every size of the grid: hand, drawer, crate, reward, Berth row,
    the Cash Cow's pick and the shed.
  - `test/faces.json` was made again from the trunk's words, on a served build of the lane (`pnpm yard play --game
    last-train --build --port 0`, under the browser slot; the server was stopped after).
- **The chart's overprints (T6 finding 6).** On the client's own chart, the Devil's disc on a shut way stood under a
  sign's words on days 4 and 5 with four or five ways, at every size.
  - The sidings' choice now also places each disc along its siding's first stretch (`DISC_AT`), clear of every sign,
    day name, station, the engine and the key, at every design box.
  - The plan returns the discs (`ChartPlan.discs`), and `ChartInput.shut` says how many ways are shut.
  - A test checks every day name and every disc against stations, signs, the engine, the key and each other, at the
    grid's five sizes.
  - Day names and the engine were already clear of the stops.
- **LN276, the client's side.** No page calls the chart's last stop "Boss". The chart test holds the boss to his name
  on four boards across two acts, and no word or tooltip on the chart says Boss.
- **`art.screens` on the chart and the water tower's page** (band, one round). The kept style's own chart passes the
  anchor (4.13 hues at 1024, 4.33 at 2560), so the fault was ours and no ask was filed. Drawn in the packet's colours,
  as the kept style's chart draws them:
  - the sheet pinned on the cab wall (slate);
  - the act's range along the top, in a muted wash of the act's night;
  - the low ground in its ground colour, and a creek in brimstone blue;
  - the sheet's edge, the trouble marks and the key's marks in the Devil's raspberry;
  - paper slips under the printed words, so the words read over the washes;
  - on the water tower's note, Clinker's existing final (`char/stoker/idle`) beside his line, and the heal in
    brimstone blue.
  - New skin tokens: `chart-range-<act>`, `chart-ground-<act>`, `chart-creek`, `cab-wall`. All of them use inks the
    skin already has.
  - Proofs composed with `art/screens.ts --id ... --out` in my scratch:

    | Screen | Before | Now |
    |---|---|---|
    | chart | 1.67 to 2.27 | 4.04 to 4.91 at every size |
    | water tower (home) | 1.31 to 1.51 | 4.25 to 4.57 at 1024, 1280 and 1440; 3.77 and 3.80 at 1920 and 2560 |

  - Strong colour is 20.6% to 29.9% against 17.7%. The figure band is 2.9% to 7.2%, under every line.
- **Waiting tests.**
  - The act seam test reads the seams the pack declares: none, so none plays, and the drawing test runs once the seams
    land (contract rule 1).
  - The Ear Tag test waits on ask `T7-ear-tag-words` by what `mechanics/train/words.ts` exports (rule 2).

## Files

- `yard/games/last-train/art/faces.ts` and `yard/games/last-train/client/test/faces.json`
- `yard/games/last-train/client/{faces.ts,pages.tsx,chart.tsx,skin.tsx}`
- `yard/games/last-train/client/test/{faces,chart,pages-run,pages-r1}.test.tsx`

No bible line and no word shown at rest changed. The tooltips of the piles' copies are the words the single cards
had.

## Checks run

- My test files: `chart`, `ahead`, `pages`, `pages-r1`, `pages-run`, `faces` and `tips` pass: 65 pass, 2 skipped (the
  Ear Tag test waits on its ask; the seam drawing test waits on declared seams).
- The whole client suite on the lane as it stood: 21 files, 206 pass, 5 skipped.
- `tsc` is clean on `client`, `client/test` and `art`.
- Regressions checked against the old code:
  - the faces test flags 42 faces at the old 93 by 136 and 23 at 96 by 146, Ash Hopper among them;
  - the old disc placement put 32 discs under signs across five sizes.
- `deckRows` and `shedRows` give the hand's 134 by 196 for the starter deck at all five sizes of the grid. The rows
  are 886 and 940 px wide.

## Open

- The water tower's page reads 3.77 hues at 1920 by 1080 and 3.80 at 2560 by 1440, against 3.83 (band `art.screens`).
  At those sizes the skin's page ground, plum, fills the window around the 1440 by 900 design box. Inside the box the
  page reads 4.32. Fixing this means changing the skin's `ground`, which every page and every card's picture window
  draws. One round was spent; it is carried as data.
- The Ear Tag's words still say "nothing takes it out" on the trunk; its test waits on `T7-ear-tag-words` (gameplay).

## For the integrator

- The input loop's play spec clicks a control at the middle of its box. A pile's covered copy has a box 40 px wide, in
  sight and on top at its middle, so the click should land on it. Watch `play.spec` on a run that removes or upgrades
  a card.
- `packages/shell/dist/last-train` holds my last proof build; rebuild before the loops.
- My proofs (in my scratch) are not in the art run's `final/night-line/screens/`. `art/screens.ts` writes that folder on
  the integrator's build.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A card's copies are drawn as one pile on the Cash Cow's pick and in the shed | Every copy side by side at the least face, scrolling | Twelve pairs at 120 px do not fit the shed at 1024 by 768 without scrolling. As piles, the starter deck fits at the hand's face at every size | `pilesOf` keyed by uid in `Shop` and `Shed` |
| 2 | The least face is 120 by 176. Its picture may be cut to keep the words whole, and rows past it scroll | A larger least, with more scrolling | The faces test: every card's words fit from 120 px to the hand's | `FACE_LEAST` in `client/faces.ts` |
| 3 | A tuned card is read by a font estimate with 4% slack | Fail a card that has no measure | The estimate is never under the browser's 64 measures at 12 widths | `ESTIMATE_SLACK` in `art/faces.ts` |
| 4 | The chart's country, cab wall and Clinker on the water tower's note, in the kept style's chart's colours | Keep the bare paper chart | Hues 2.25 to 4.53 at 1440; the kept chart reads 4.13 | The `land` and `CAB_WALL` lines in `Chart`, and `rest-stoker` in `Rest` |
| 5 | The range's wash stays under the strong-colour line, so the act's night does not lead the chart | A strong violet range | At 0.6 opacity violet led and the chart read 3.53 | The range's `fillOpacity` in `Chart` |
| 6 | The skin's plum ground is not changed for the 1920 and 2560 reading | Change the `ground` token | Every page and every card's picture window draws it | Set `tokens.ground` in `skin.tsx` |
