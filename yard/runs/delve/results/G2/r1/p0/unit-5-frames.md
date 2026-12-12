# G2 r1 p0, unit-5-frames: every screen of the list has its frame

Lane: `yard-trunk-lanes/words` (branch `yard/delve/G2`). Paths are from the lane's `yard/games/delve/`. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-5-frames/` (test logs, the frame list `frames-list.txt`). Nothing
committed.

## Done

- **Every new `FRAME` is made** (`client/facts.tsx` `script`), 97 frames in all, none missed under the default and
  `ring-and-a-half`. The script runs in about 3 s.
  - The opening fight: `fight-peek` (a Pick's peek with the Drystone Wall laid), `hint-fight` (a lay pressed on the
    page, so the Work hint stands) and `hint-dig` (a lay and Work pressed on the page; the next turn has nothing dug and
    a card that digs the face alone).
  - The first reward and run page: `reward-peek`, `forge-peek`, `deck-run`, `deck-peek`, `stats` (`drawer:stats`),
    `pause` (`drawer:settings`) and `forge-all`. `forge-all` is one raise taken by the forge, with the ore set to one
    bluesilver raise: plain raises are in reach, and the raised card's is short.
  - Fixtures (the fixtures unit's API as it stands now):
    - `reward-keepsake`: `eliteRelic`, 2 keepsakes, after the Hard walk's harder fight.
    - `boss-keepsakes`: `bossRelic`, 3 keepsakes, after the Great Tor.
    - `cache`: `prizeRelic`, 1 keepsake, on the bench's page.
    - `piece-opening`: fight 4 entered on the `piece` pack. Its stage line is the fixture's.
  - A run on Regular walked to its won end through all three acts (health raised, the King at 1 health):
    - `bar-kit`: the Act 3 run page that holds the most kit pieces.
    - `bar-full`: that page with every metal of ore, gold and the fixture's keepsakes.
    - `forge-roots`: the first Act 3 run page. The forge's own raises take the deck to lake-iron, then a roots-metal
      raise's ore is set.
    - `ending-summary` and `credits`: past the 7 ending pictures. `credits` also takes the credits step.
- **`place()`:**
  - Reads `peek:<uid>` (sent after every press, since a step closes a peek) and `credits`.
  - Takes every `press:` tag in order.
  - `drawer:stats` and `drawer:settings` need nothing here: the shell opens drawers.
- **`truth`** gives `act`, `row` (the map stop's row + 1, 0 before the first row) and each non-null count from
  `runCounts`.
- **`scenes` states the act's seam** (`DelveObs.seam`) before the row's scenes. This fixes the gate's
  `screen.scene-shown` fault on `seam`: the page draws the act's closing first, and the facts stated only the next
  act's row scene. The facts come from the observation, as `FactsTable` says, not from a views function.
  `pastScenes` drops the seam too.
- **`intro.ts`:** one short line a screen: 9, 9, and 7 words plus the King's 5-word line. With the 15 words of the first
  choice and SKIP/CONTINUE under it, the screens read 24, 24 and 29 against the reward budget of 30. The baseline was 33
  and 47. Each line is held to WORDS.md, and the King keeps his one line.
- **`parity.ts`:** "Title and character select" also opens on `title-settings`.
- **Tests:**
  - `test/screens.test.tsx` (new): one parity entry for each line and none extra; a line marked ours or changed has
    frames or waits whole on an ask; a line marked absent has none; ask ids are well formed; every frame named is made,
    under each variant.
  - `test/facts.test.tsx`: each G2 frame shows its moment; truth gives act, row and counts on every frame; the seam
    regression test.
  - `test/tips.test.tsx`: the template's renderer (intro, the panel over the page, the settings drawer, the shell's
    title and new-run pages; LN158), plus delve's test of the controls a player touches most, now with `stats` and
    `takeRelic`.
  - `test/words.test.tsx`: each intro screen keeps at most half the reward page's budget.
  - `test/pages.test.tsx`: the template's current copy.
- **Checks:** `tsc -p games/delve/client/test` is clean. My five test files pass (55 tests). On the whole client suite,
  463 pass and 2 fail in `test/rendered.test.tsx`, a test file that is not mine (see "For the integrator").

## Regression test

`test/facts.test.tsx`, "state an act's seam as a scene playing now, before the row's scenes, and no scene on a frame
drawn past them". With the seam line taken out of `facts.scenes` it fails ("expected 'a2.call' to be 'seam'"). With the
fix it passes.

## For the integrator

- **Two tests in `test/rendered.test.tsx` (the fight unit's) fail at this lane's head.**
  - "the ending ... has a way back to the title, won or lost (M42)" on `ending-won`. The pages unit's won ending now
    shows the summary and the credits button before the title.
  - "draws a laid card's window on the card's own paper": `Peekable` now wraps the hand's card.
- **The ending's first frame is now `ending-summary`.** It comes from the walked run, before `ending-lost`, so the
  resize sweep drags it for the ending kind.
- **`OFFERED_UID` (1000) copies the reward page's numbering of its offered cards** (`views.tsx`). If the pages unit
  changes that numbering, `reward-peek` opens no peek.
- **The pages unit planned a `scenesNow` export for the facts** (its notes). It is not needed: the facts state the seam
  from the observation.
- **The shape's `barKit` comment names the keystone.** The pack holds no keystone (it is the story's, bible `a3.mid`), so
  `bar-kit` shows the kit's pieces alone.

## Decisions

1. **The summary and credits frames are a whole run walked to its won end.**
   - Not chosen: reuse `ending-won`, which is a new run put into the King's fight.
   - Why: the summary draws the run's counts, and that new run has closed nothing.
   - Overrule: in `script`, push `FRAME.summary` and `FRAME.credits` from the "ending, won" moment's state.
2. **`ending-won` stays beside `ending-summary`.**
   - Why: `rendered.test.tsx` reads `ending-won` by its id.
3. **The hint frames press on the page** (`press:` tags), not a save taken after the presses.
   - Why: the hints done are local state, which a save does not carry, so a saved later turn would show the lay hint
     again.
   - Overrule: save `worked` and add a `hints:<ids>` tag to `place()`.
4. **The seam is stated from the observation.**
   - Not chosen: calling a views function.
   - Why: `FactsTable` says facts come "from the observation and never from the views".
5. **The keepsake counts follow the fixtures unit:** 2 for a harder fight, 3 for a boss, 1 for a cache.
   - Why: `offerKeepsakes` refuses a harder fight's 1. That would be a page with one choice, because the core has no
     leave for it (ask G2-keepsake-leave).
6. **Ore and gold are set the way `withHealth` sets health,** for `forge-all`, `forge-roots` and `bar-full`.
   - Every raise is still the forge's own step.

## Open

None of my own.

## Left

- **Run history:** no frame. It waits on G2-run-history.
- **The new run's seed:** waits on G2-seed.
- **Hints shown once a device:** wait on G2-device-flags.
- **Bread, stone and lampstone on the bar:** wait on A1-bread.
- **The house's build at the rest:** waits on G2-house.
- **The gfx loop, the input loop and the gate** are the integrator's. I ran neither `pnpm gfx` nor the gate.
