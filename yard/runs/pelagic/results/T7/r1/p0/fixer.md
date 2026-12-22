# T7 round 1, part 0: the fixer

Pelagic's slice on the lane `yard/pelagic/T7`, from f66165d06 (the integrator's cold read). Files are named from the
lane's root (`yard/...`) or the run folder (`run/...`); `client/` is `yard/games/pelagic/client/`. Nothing is
committed: the changes stand in the lane's tree for the stage's end.

## What changed, finding by finding

The verifier's thirteen findings and the gate's five red gates, worst first. Each real defect has a test that fails
without its fix; I broke each fix once and watched its test fail.

1. **The phone form (worst 3; `screen.phone-fits` 6492, `screen.phone-press-size` 2596, `screen.phone-no-hover-only`
   7).** The cause: the phone's hand faces were whole faces at 80x92, and the fight's counts, piles and statuses were
   tip spans under a finger's size, some inside cards. Now:
   - Every phone hand card rests as its spine, 110 wide, with its cost and its name (`client/table.tsx` `phoneCard`).
     A name is drawn only where it fits whole (`nameInSight`, 8.4 px a letter at 11 px, measured on the pool's
     names); the whole face opens in a peek at the stage's left (`client/fight.tsx` `phonePeek`). Past a tap's step
     the hand scrolls (`slotsOf`).
   - The piles and the hand limit stand in the run bar's middle, each a tap (`client/bar.tsx` `RunBar.middle`,
     `PILES_ROOM`). Sources and mana are one anchor. A count is at least 44 px.
   - Statuses are drawn over their plate and their words move into the plate's tip (`PhoneStatuses`); a follower's
     marks are plain glyphs, their words in its tip.
   - No card on a phone opens a keyword's tip inside it (the shop's Pumice opened "Vent"; `tips={!phone}` in
     `stops.tsx`, `shop.tsx` and the scry). The stage under a scry is `inert`. The basics' count is a group, not a
     picture, in the pages that scroll (`gang.tsx`). The keepsakes drawer has room for its last tile.
   - Facts passes on this code went 9095 phone faults, then 1538, 286, 169. The 169 are the walker's (asks below).
   - Tests: `client/test/fight.test.tsx` "rests every hand card on a phone as its spine ..."; the plates test below
     runs both forms.
2. **Plates and chips cover each other in a crowd (worst 2, L74).** The plates now stand on one line under their
   figures, each in its own slot (`table.tsx` `placesAlong`, `fallCentre`; `FightLayout.plates`). A slot takes its
   most while the side has room, then a share, then its least; in a fight past that the plates take the fall's room.
   Each foe's intent row is moved off every other's (`fight.tsx` `intentRows`), its guard chip at its left. Tests:
   "stands every plate apart on one line, at every size of both forms, however crowded the fight (L74)" and "keeps
   each foe's intent row, with its guard chip, off every other's in the crowd".
3. **L61 (worst 2).** END TURN is the packet's whorled shell roundel with its words on a band (`skin/ui.ts`
   `endTurnShell`); the mana is a shell's cup with its big number and a bead for each colour (`cup`). `endTurn` and
   `bank` are drawn from the same parts, their output unchanged. Test: "draws END TURN as the whorled shell ...".
4. **One mark for three piles (worst 2, LN617, LN2088).** Each pile draws its own mark (`PileMark`: unseen, spent,
   out). The unseen and out piles carry no `data-thing`: the wiki has no term for them (ask `T7-pile-terms`). Test:
   "marks every foe with what it is, and each pile with its own mark".
5. **A press on a card with no foe did nothing (worst 2, LN503).** A press picks any card a play takes up; a press on
   the stage then plays a card with no foe (`pressCard`, `freePlay`, the `aim-stage` control). In the browser at
   1440x900 and on the phone, a press on a source and then on the stage took one step. Test: "picks up every card a
   play takes by a press, and then has a press that plays it ...".
6. **`screen.harder-way` (worst 2).** `client/facts.tsx` records `run-harder`, a board that offers a hard fight beside a
   plain one. Test: `client/test/frames.test.tsx` "records a board that offers a harder fight beside a plain one".
7. **`screen.clipping` 203 (worst 2).** The practice page draws its pairs at the printed size (`stops.tsx` `CARD`),
   the shop's stock and the clean-out at the stop's card size, and the cost block is compact (`skin.tsx` `COST_MARK`,
   `costRoom`). The desk's clipping faults read 0 on the facts from the second pass on. The gate's check is the test.
8. **The composed home (worst 2, band).** `compose:home` is the introduction's first pictured screen, not the bare
   title. Test: "composes home from a page that draws the game's picture ...".
9. **The other `art.screens` faults (band).** Open; see below.
10. **LN2061c's test did not press the card.** The press test above presses each card.
11. **Test gaps.** `foe-no-thing`: the foe test above. `ctx-on-offered`: "gives no control a right click or a hold"
    now reads every file of the client and the skin. `gang-now-hidden`: `client/test/gang.test.tsx` reads the drawn
    count. `drag-drop-ignored`, `eat-drag-waits`: the drops are pure rules (`dropCard`, `dropOrder`) the drags
    dispatch; test "plays a card let go on each of its foes or on the stage, and a follower let go on the fall eats
    or on a chip guards".
12. **The lost ending said nothing of the loss (worst 1).** The ending says how the run ended over its summary
    (`views.tsx` `ENDING_SAID`). Test: `client/test/run.test.tsx` "says in words how the run ended, either way".
13. **The run page reads as a node map (worst 1).** The page is the shell's RunMap over the slope; drawing the ways
    down the slope needs the shell (ask `T7-run-slope`).

Four defects of my own, found by the loops and the gate and fixed before the last runs:

- Laid for the foes the replay showed, the hunter moved 9 px as its kin arrived at a fight's start, its plate ahead of
  it (start.spec "nothing pops in", five of six). `table.tsx` `layoutFor` now lays the places for every foe of the
  page's observation. Test: "stands every foe where it ends while the others arrive ...".
- On a 750x340 phone the ring's "Rockfish waits" covered 8 px of the glowing count (`screen.phone-press-size`). The
  count rests `inert` under an open ring on a phone. Test: "rests the glowing count under a follower's open ring on a
  phone, inert, and gives it back to a finger once the ring shuts".
- The plate line shrank Maren's place for her followers, and the stage fits each figure into the room its ground
  neighbours and the stage's edge leave it (`skin/theatre.ts` `fitRow`): she drew 140 px, 18.2% of a 1024x768 screen,
  in seven fights and composed screens, and 17.4% in `compose-fight-blue` at every desk size (`screen.figure-size`, 14
  faults at the first gate). Her place now keeps 1.3 of her height (`table.tsx` `KEEP`), never more than her place
  at its most, while every other plate's least still fits beside the fall. Over every scripted fight frame the
  tallest figure the stage fits is now 24.9% of the screen at worst on a desk and 27.1% on a phone, against the 24.2%
  the line needs at the least drawn-to-fitted ratio the gate read (0.86). Test: "stands the tallest figure past half
  the figure band as the stage fits it, in every scripted fight at every size of both forms (screen.figure-size)".
  The proxy test beside it read only the heights the layout asks for, before the stage shrinks them. In the most crowded screen (`compose-fight-blue`: two followers, the
  hunter and six kin at 1024x768) the followers and the hunter stand smaller than before (the hunter 46 px fitted, was
  68).
- The first keep was more than Maren's place at its most, so a follower joining sent her 11 px outward and the fall
  and the kin over, and the page rested with their plates and intents at opacity 0 (`rest.spec`, three of three). The
  keep is capped at her place. Test: "moves no one already standing when a follower joins a fight with room for it,
  and never sends Maren outward for one (rest.spec)". The shell's side of it, a page resting with a moved figure's
  parts unseen, is ask `T7-presence-shift`.

## The cold read's list

Two passes. The integrator's list (71 lines not passed) was mine where the client words a line:

- the piles: "Still to draw", "Spent pile", "Out of the fight"; the fall's label "The fall: N food";
- a source: "Glow source", with what it gives;
- the foes' chips: a strike "it strikes for N", a call "joins the hunt", and no chip that says its word twice
  ("Through. Through: ...", "Guard. Guard: ...");
- a follower's ring "Give Bosun an order"; the scry's prompt asks its question; "SPEND N CARDS";
- a shop tile's and an Unknown way's words read apart ("Pumice300When you Vent").

My first cold read (15:05 to 15:25 UTC) listed 187: 65 lines not read cold, 2 failing by rule, 120 the readers would
cut. Mine of those, fixed in the second pass:

- a follower's mark said its name twice ("New. New: it joined this turn"): the shell's chip says the name, the tip now
  only what follows (`table.tsx` `followerChips`);
- a pile said its title and then its number ("Still to draw 7"): each says "7 cards still to draw", "N cards in the
  spent pile", "N cards out of the fight" (`fight.tsx` `PILE_SAID`);

Test: "says a follower's mark and each pile's count once, as a person says them, in both forms (the cold read)".

"BALANCE" lost its meaning for three readers of three. The owner's own word, AUTOBALANCE (LN2006, "an autobalance
mana button"), keeps the intro's 40 words, but it wrapped the gang strip's row between 1075 and 1101 wide and the
resize sweep failed the rest page on a 320 px jump. The face stays BALANCE, its tip "Balance the sources", and the
line stays open.

The rest are others' words: the protocol's names ("(plain)" at a card's first tier, "Go to the Fight", the scry's
answers: ask `T7-spoken-names`), the content's and the module's lines and names (the guard's and Eat's lines, the
statuses' notes, keepsakes' rules, the period words Bosun and Glim: ask `T7-cold-content`; the piles' terms: ask
`T7-pile-terms`). The lines the readers would cut are the controls' tips, which `screen.tip-every-control` requires,
and the game's names; I cut none.

## The loops and the gate, on the final code (LN2090)

`pnpm gfx:input --game pelagic`, run 6 (15:58 to 16:11 UTC): red in 582.6 s. The resize sweep is green (8
screens, 3 plants, 115.9 s). Input specs: 51 passed, 9 skipped, 4 failed: the integrator's counts. `rest.spec` failed
on my first keep and passes now; the resize sweep failed on AUTOBALANCE and passes on BALANCE.

`pnpm gfx --game pelagic`, run 11, on the same code (16:11 to 16:27 UTC): red in 996.8 s (16 m 37 s). Typecheck ok;
shell unit tests ok; build 7.8 s; frames 85 frames and 101 pictures, 4 failing (42.0 s); the client's tests ok (132.3
s, 25 files and 221 tests); facts ok (307.9 s); phone frames 225, median 16.7 ms, 95th 33.4 ms; phone run red (637.3
s: 11 passed, 1 skipped, 4 failed). Earlier runs on this machine took 989 to 1287 s.

What stays red, each the integrator's and each with its ask:

- frames: shop at 1024x768, 1280x720 and 1440x900, and shop-removal at 1440x900. The list's controls are not on the
  page drawn now (LN2089: it stands until the harness's gesture for a control behind a click lands).
- The phone run's "runs played" (chromium, webkit) and play.spec seed 15: "the presented deck differ" after the button
  (`T7-setting-events`, mended on the trunk, not in this lane by LN2093).
- The phone run's "step aside" (chromium, webkit): the 300 s test timeout while the plan is derived
  (`T7-plan-timeout`, mended on the trunk).
- ink.spec (`T7-ink-face`), start.spec "the first turn's cards flow" (`T7-start-flow`), wide-card.spec
  (`T7-wide-card-face`): the shell's specs reading what Pelagic's faces do not draw.

The gate, `pnpm yard check --stage T7 --game pelagic --record` (16:27 to 16:34 UTC), on the same code: 24 gates pass,
`screen.figure-size` among them (290 pages). One gate blocks, `screen.phone-fits`, with 175 faults, every one in the
two harness asks: 84 of the RunMap's stop pictures scrolled past the window's top or cut by the map's scroller on
run-harder and run-keepsakes (`T7-scroll-picture`), and 91 words the walker reads at 11.87 to 11.94 px of 12, or 10.97
of 11 (`T7-walker-scale`). It found 6492 at the verifier's facts. `screen.phone-press-size` (10288 examined),
`screen.phone-no-hover-only`, `screen.clipping`, `screen.harder-way` and `screen.tip-every-control` pass. Band:
`art.screens` fails (the figure band 16.8% edges against the accepted 12.1% at 1024 wide, and 55 more);
`content.card-words` passes. Advisory: `page.look-alike` and `screen.covered` fail.

The cold read last (16:34 to 16:36 UTC; readers claude-opus, claude-sonnet and claude-haiku, the codex reader not
signed in on this machine), then `words.cold-read-list`: 188 entries, 64 lines not read cold, 2 failing by rule, 122
the readers would cut. "Still to draw 7" and "New. New" are gone from it; "1 card out of the fight" waits for its term
(`T7-pile-terms`). The rest are as said above.

## Asks filed

- `T7-walker-scale` (harness): the walker's `scaleOf` reads a fraction of a px wide inline span under 1, so 12 px
  words read 11.9.
- `T7-scroll-picture` (harness): the clipping checks let a control stand cut by its scroller but not a picture; the
  RunMap's stops under the keepsakes drawer read cut.
- `T7-pile-terms` (gameplay): wiki terms for the unseen pile and the cards out of a fight.
- `T7-run-slope` (harness): RunMap ways drawn down a game's picture.
- `T7-spoken-names` (harness): "(plain)" at a card's first tier, "Go to the Fight", scry answers in the protocol's names.
- `T7-cold-content` (gameplay): the content's and the module's lines the cold read failed.
- `T7-presence-shift` (harness): a page rested with a moved figure's plate and intent unseen (rest.spec).

## Late notes

Read at the start, at each notes append and before finishing: LN2001 to LN2093, none after. The slice's rows this round
took are LN2009, LN2010, LN2016, LN2035, LN2038, LN2045, LN2048, LN2052, LN2056, LN2061, LN2064, LN2086, LN2087,
LN2088, LN2089, LN2090 and LN2093. The rest are placed at other stages, were built by this round's units (LN2049,
LN2054), are a Codex seat's setting (LN2055), or are corrected (LN2092 by LN2093); the structured result says which
and why for each.

## Decisions

- On a phone every hand card rests as its spine and the whole face opens in the peek. To overrule: `const spine =
  phone || r.spine` in `fight.tsx` back to `r.spine`, and `phoneCard` in `table.tsx`.
- A spine's name is hidden where it does not fit whole, rather than cut or shrunk under 11 px. To overrule:
  `NAME_LETTER` in `table.tsx`.
- The piles stand in the phone's run bar. To overrule: the `middle` passed to `RunBar` in `fight.tsx`.
- The stage under a scry is inert. To overrule: the `inert` wrapper in `fight.tsx`.
- The home is composed from the first intro screen, not by an ask for a picture on the shell's title. To overrule:
  `facts.tsx`, the `composeTag("home")` back on the title frame.
- The ending's words are the client's own (`ENDING_SAID`) until the content words it (ask `T7-ending`).
- The button's face stays BALANCE, a word the readers lost, rather than a face that breaks the resize sweep. To
  overrule: `GANG_WORDS.balance` in `gang.tsx`, with a strip that does not wrap.
- Maren keeps her place before her followers and the hunter keep theirs, so the tallest figure clears the figure
  line in the most crowded fights. To overrule: `KEEP` in `table.tsx` (the figure-size test then names the pages).
- I stopped my own loop runs five times when the code changed under them, and ran the loops, the gate and the cold
  read again after the last words changed, so all of them ran on the final code.

## Done and open

Done: every finding of the verifier and the gate worked at its cause; 15 tests added and 3 widened, each failing
without its fix; the client's own cold-read lines reworded in two passes; the loops and the gate run on the final
code; the cold read run last. `pnpm art:handoff` was not run: no content changed.

Open, worst first:

1. **The button's replay** (worst 3): after the button or a basic-source setting the presented deck differs from the
   module's, so the phone run's "runs played" and play.spec fail. Ask `T7-setting-events`, mended on the trunk.
2. **`screen.phone-fits` blocks the gate** (worst 2) on the walker's readings: 84 RunMap stop pictures in the map's
   scroller (`T7-scroll-picture`), 91 words at 11.9 of 12 px (`T7-walker-scale`).
3. **The shop's list behind a click** (worst 2): the frames' 4 failures, LN2089's.
4. **`art.screens`** (worst 2, band): the figure band's edges, 16.8% against 12.1% at 1024 wide, and 55 more.
5. **The run page as a node map** (worst 1): `T7-run-slope`.
6. **The step aside's time limit** (worst 1): `T7-plan-timeout`, mended on the trunk.
7. **The shell's specs** (worst 1): `T7-ink-face`, `T7-start-flow`, `T7-wide-card-face`.
8. **A moved figure's parts at rest** (worst 1): `T7-presence-shift`; the client no longer moves one there.
9. **The cold read's lines in others' words** (worst 1, advisory): `T7-spoken-names`, `T7-cold-content`,
   `T7-pile-terms`; BALANCE, the client's, waits for a strip that does not wrap.
10. **The units' and the integrator's open asks** (worst 1): `T7-face-head`, `T7-stop-thing`, `T7-keyword-case`,
    `T7-cinema-mask`, `T7-webkit`, `T7-hand-rule-jump` (harness); `T7-kit-held`, `T7-run-terms`, `T7-ending`,
    `T7-intro-lines`, `T7-hard-same` (gameplay).
11. **`page.look-alike` and `screen.covered`** (worst 1, advisory): not worked.

Left: the `art.screens` faults past the figure band; the 122 lines the readers would cut; the crowded fight's
followers and hunter, smaller at 1024x768 so Maren clears the figure line; `compose-fight-blue`'s empty hand. The
gate's `art.screens` wrote 107 pictures, untracked, under `art-runs/yard-pelagic/final/lime-mat/{scenes,screens}`:
the harness's output, not committed by me (LN2033).
