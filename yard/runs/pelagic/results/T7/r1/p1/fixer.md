# T7 round 1, part 1: the fixer

Pelagic's slice in the graphics lane, from f66165d06 with the p0 fixer's work still in the tree. Files are named from
the lane's root (`yard/...`) or the run folder (`run/...`); `client/` is `yard/games/pelagic/client/`, `skin/` is
`yard/games/pelagic/skin/`. Nothing is committed: the changes stand in the lane's tree for the stage's end.

## What changed, finding by finding

The three lookers' findings, worst first. Where two lookers met one defect it is one item. Each real defect has a test
that fails without its fix; the "Tests" section says how that was shown.

1. **The undo sat under the piles' column (worst 3; looker-screen, first-timer 1; L140).** Once a card left the fight,
   the piles' column and the hand limit's box covered the undo on a desk. The undo now stands at the stage's top left
   in both forms, 8 px in on a desk and 4 on a phone (`client/fight.tsx` `undoRect`). "Dealt again" moved to its right
   on a desk and under it on a phone. Test: "draws the undo clear of the piles' column and inside the stage, at every
   size of both forms (L140)".
2. **The preview hid what ending the turn costs (worst 3; looker-rules, first-timer 4; synthesis 3.2 step 5).** It
   showed what the hunter loses and what reaches Maren, and read only the turn's end, so the hunt's own turn was
   missing. `client/turn.tsx` `outcomeOf` now reads the hunt's turn too: the followers that die, Bold's rise and what
   the hunt eats (`Outcome.huntEats`). The strip draws a mark and number for each: the Bite's price, the ink's bill,
   each follower that dies (a new `dies` mark), Bold, the hunt's meal (`outcomeMarks`). Its tip says each in words,
   the dying followers by name (`outcomeLine`). A follower that dies has a hot outline and its tip says so. Tests:
   `client/test/turn.test.tsx` "names what the hunt's turn after it does too, ..." and "marks and says before END
   TURN the Bite's price, the ink's bill, each follower that dies, Bold's rise and the hunt's meal".
3. **A blank stage with WebGL switched off (worst 3; looker-rules; LN2038).** The shell asks only whether
   `WebGL2RenderingContext` exists, which it does when no context can be made. `skin/theatre.ts` now makes a context
   once (`makesWebgl2`, then loses it) and throws in render when none is made, so the shell's fallback draws the flat
   stage. The shell's own check is ask `T7-webgl-context`. Test: `client/test/look.test.tsx` "throws in render, so
   the shell's fallback draws the flat stage, ...".
4. **Kin health bars ran out of their plates in a crowd (worst 3; looker-screen).** On a desk, when a kin's slot is
   under the room its health row needs (`KIN_PLATE_NEED`, 90), the far kin's plates go on a second line above, and
   each plate is held inside its room (`client/table.tsx` `crowdedKin`). Test: "gives every kin's plate on a desk the
   room its health row needs, however crowded the fight, at every desk size" (0 to 3 followers; see open 4).
5. **The spend prompt was under Maren's plate (worst 3; looker-screen; L100).** The spend prompt and a choice's prompt
   stand on paper at the stage's top: its middle on a desk, beside the undo on a phone, where no intent reaches
   (`promptPlace`). Test: "stands the spend step's prompt over the stage's top, clear of every plate, at every size of
   both forms (L100)".
6. **The scry panel's question and answers sat on its edges (worst 2; looker-screen, first-timer 3).** The desk panel
   is sized from its parts (`SCRY`, `scryDeskCard`). Each answer's tip says what it does: "Keep Nip on top of your
   pile." or "Put Nip at the bottom of your pile." This is what Pelagic does (`mechanics/fall/cardop.ts` `toBottom`
   moves the cards core's scry discards to the bottom). The shell's spoken name still says "discard": ask
   `T7-spoken-names`. Test: "holds a desk scry's prompt, its card and its answers inside its panel at every desk size".
7. **Rockfish had no name in the hand (worst 2; looker-screen, first-timer 15): not fixed.** A name's width is now
   measured per letter (`client/table.tsx` `LETTER_EM`, `wordWidth`) instead of 8.4 px for every letter. That is more
   exact, but it does not bring Rockfish back: a fanned spine shows about 46 to 81 px, and the cost's marks and
   "ROCKFISH" need about 100. The test I first wrote for it read the name's own tag instead of the box that hides it,
   and passed either way; I removed it. See open 3.
8. **Intent rows landed on other foes' figures (worst 2; looker-screen).** On a desk a row moved off another row now
   also keeps off every other foe's figure (`bodyOf`, `intentRows`): up first, then beside. A phone's stage is too low
   for it, and its rows stay as they were. Test: "keeps each foe's intent row off every other foe's figure in a crowd,
   where the stage has room, at every desk size".
9. **BALANCE said totals only and vanished when pressed (worst 2; all three lookers; LN2030, LN2006).** The strip
   always draws the button. Pressed, it stays in place, disabled, and says "Your sources already match the button's
   answer." At rest it shows the answer as each colour's mark and count. The sentence ("6 sources: 3 Glow, 2 Drift,
   1 Heat, for a curve of 1.8.") is in its tip (`GangView.answer`, `answerSources`). A first cut put the sentence at
   rest; `pnpm gfx` found intro-3 and unknown over their word budget, so it moved into the tip. Test:
   `client/test/gang.test.tsx` "says the button's answer in its colours and its curve, before the press and after it,
   the button standing where it stood (LN2030)".
10. **On a phone a tap on the stage's middle opened the fall's words (worst 2; looker-screen; LN503).** While a card
    with no foe is held, the fall's box lets presses through to the stage (`FallBox` `through`). Test: "lets a press on
    the fall's box reach the stage under it while a card with no foe is held (LN503)".
11. **One mark for two things, and chips in words of their own (worst 1–2; looker-rules; LN2087, LN2088).** A kin's
    Guard is now the block's bar, never the follower's guard shield, in the fight and in the facts
    (`client/facts.tsx` `MECH_GLYPH`). Each strike flag's tip (Through, Beckon, Gape, At glow, Twice) and the kin's
    Guard read the term's short line (`client/table.tsx` `FLAG_GLYPH`, `termShort`). A card's rarity is a star, not
    the cost's pearl (`skin/marks.ts`). Tests: "says each mark over a foe in its term's own words, and draws a kin's
    Guard as the block's bar, never a follower's guard shield (LN2087, LN2088)"; `client/test/cards.test.tsx` "draws
    each thing with a picture of its own: no two marks are one picture (LN2088)".
12. **Order marks and lines differed from synthesis 3.1 (worst 1; looker-rules).** A guard's line is solid, and the
    guards on one strike are numbered in order. An eater's or a tender's line is dotted to the fall. Wait is a closed
    eye. Test: "draws an eater's order as a dotted line to the fall and a guard's as a solid line to its strike". The
    numbering has no test of its own: it needs two followers on one strike, which the dev seed's first fight does not
    give.
13. **"Out of the fight" held the floor (worst 1; looker-rules, first-timer 11; LN2003).** The pile is "On the floor":
    "The cards you have laid this fight: the followers standing and the sources." Its mark is a card over a floor line.
    Test: "says the cards laid this fight are on the floor, never out of the fight (LN2003)".
14. **Ink was not explained, and its halving was credited to guards (worst 2; first-timer 5).** The ink's tip is the
    term's line ("strikes that reach her this round are halved, ..."), with the inks and the next bill. On an inked
    turn the preview says "the ink's cloud halves it" with no guard, "your guards and the ink's cloud stop the rest"
    with one. Test: "credits the ink's cloud, not the guards, with what it stops on an inked turn".
15. **The block rule and the orders were never said (worst 2; first-timer 6).** A blocked follower's tip says "a kin
    blocks a striker it can kill". A follower's tip says the game sets its order each turn until the player changes it.
    The preview now marks a follower that would die guarding.
16. **Words a first-timer could not read (worst 1; first-timer 11).** END TURN has its own tip. The orders' lines
    (Strike, Guard, Eat, Tend, Wait) come from the terms. The mana's tip no longer says "seam". The Bite's tip is the
    term's line plus "This one costs you N health." The basics' tip says what a basic source is.
17. **Asked of other lanes.** `T7-pay-short` (gameplay): a card's refusal names only the colour shortfall
    ("1 Drift short" for Bosun's 1 + 1 Drift). `T7-tip-tap` (harness): on a phone a tap that closes a pinned tip does
    nothing else. `T7-same-fight` (gameplay): every row-1 fight is Stragglers and kin block every strike, so the run is
    dull. `T7-scenes` (gameplay): no fight, act opening or closing plays a scene. `T7-boss-one` (gameplay): the boss
    keepsake page offers one keepsake and nothing else. `T7-behind-click`, `T7-you-label`, `T7-small-window` (harness):
    the shop's removal frames, the map's "You" label, a window under the smallest box. `T7-webgl-context` (harness),
    above.

## Tests

How each was shown: the fix taken back out in the tree (its edit undone, or, where later edits sat on it, its
behaviour broken at the one line that holds it), the test run, then the tree restored and compared file by file.
`client/test/` is `yard/games/pelagic/client/test/`.

| Test | Without its fix |
|---|---|
| `turn.test.tsx` "names what the hunt's turn after it does too, as END TURN's step does it: each follower that dies, Bold's rise and what the hunt eats" | expected +0 to be 2 |
| `fight.test.tsx` "draws the undo clear of the piles' column and inside the stage, at every size of both forms (L140)" | desk 1024x768: 756 not under 568 |
| `fight.test.tsx` "stands the spend step's prompt over the stage's top, clear of every plate, at every size of both forms (L100)" | desk 1024x768: 574 not under 514 |
| `fight.test.tsx` "marks and says before END TURN the Bite's price, the ink's bill, each follower that dies, Bold's rise and the hunt's meal (synthesis 3.2 step 5)" | no marks |
| `fight.test.tsx` "credits the ink's cloud, not the guards, with what it stops on an inked turn (looker-first-timer 5)" | "your guards stop the rest" |
| `fight.test.tsx` "says each mark over a foe in its term's own words, and draws a kin's Guard as the block's bar, never a follower's guard shield (LN2087, LN2088)" | Through said "It passes every guard." |
| `fight.test.tsx` "gives every kin's plate on a desk the room its health row needs, however crowded the fight, at every desk size" | 1024x768: a kin plate 70 wide, under 90 |
| `fight.test.tsx` "holds a desk scry's prompt, its card and its answers inside its panel at every desk size" | 1024x768: 282 of parts in a 260 panel |
| `fight.test.tsx` "keeps each foe's intent row off every other foe's figure in a crowd, where the stage has room, at every desk size" | 1024x768: kin 3's row on kin 2's figure |
| `fight.test.tsx` "lets a press on the fall's box reach the stage under it while a card with no foe is held (LN503)" | the box takes the press |
| `fight.test.tsx` "draws an eater's order as a dotted line to the fall and a guard's as a solid line to its strike (synthesis 3.1)" | no eater's line |
| `fight.test.tsx` "says the cards laid this fight are on the floor, never out of the fight (LN2003)" | "out of the fight" |
| `gang.test.tsx` "says the button's answer in its colours and its curve, before the press and after it, the button standing where it stood (LN2030)" | no answer after the press |
| `look.test.tsx` "throws in render, so the shell's fallback draws the flat stage, and draws as before where a context is made (LN2038)" | no throw |
| `cards.test.tsx` "draws each thing with a picture of its own: no two marks are one picture (LN2088)" | rarity and generic one picture |

Mended to the new draw, not new: `facts.test.tsx` "is an Eat with its number, a kin's Guard as the block's bar with none,
and a Call with how many come" (the facts said a kin's Guard was the shield).

## The loops and the gate

All on one build: the client's files were hashed before the drawing loop and checked unchanged before the input loop
and the gate.

`pnpm gfx --game pelagic` (19:33 to 19:50 UTC): red in 986.3 s (16 m 26 s), as at p0. Typecheck ok; the shell's unit
tests ok; build 7.3 s; frames 85 frames and 101 pictures, 4 failing (42.8 s); the client's tests ok (133.7 s, 25 files);
facts ok (306.1 s); phone frames 229, median 16.7 ms, 95th 33.4 ms; phone run red (627.8 s: 11 passed, 1 skipped, 4
failed).

`pnpm gfx:input --game pelagic` (19:50 to 20:00 UTC): red in 594.0 s. The resize sweep is green (8 screens, 3 plants,
116.7 s). Input specs: 51 passed, 9 skipped, 4 failed, the same four as p0's.

Two earlier rounds of the loops and the gate found three faults of this round's own, each mended before the run above:

- The first `pnpm gfx` (18:34 to 18:50) failed intro-3 and unknown over their word budget: the BALANCE sentence stood at
  rest. It moved into the button's tip (finding 9).
- The first gate (19:21 to 19:30) blocked on `screen.phone-press-size`, 9 faults, all from this round. A phone's intent
  rows moved off the foes' figures went far from their foes, onto the fall's box and a follower's order ring
  (fight-ring, compose-fight-blue, compose-boss-carmine): the rows keep off figures on a desk only now. The spend prompt
  at the stage's top middle covered the hunter's strike chips on a phone (fight-spend): on a phone it stands beside the
  undo, over Maren, and the glow count rests inert under it as it does under a ring. "Dealt again" beside the undo
  covered the glow count's edge: on a phone it stands under the undo. These are mistakes of this round caught before
  it ended, so they carry no regression test of their own; the gate's check is theirs.

What stays red, each with its ask:

- frames: shop at 1024x768, 1280x720 and 1440x900, and shop-removal at 1440x900 (LN2089; `T7-behind-click`).
- The phone run's "runs played" (chromium, webkit) and play.spec seed 15: "the presented deck differ" after the button
  or a setting (`T7-setting-events`, mended on the trunk, not in this lane by LN2093).
- The phone run's "step aside" (chromium, webkit): the 300 s test timeout (`T7-plan-timeout`, mended on the trunk).
- ink.spec (`T7-ink-face`), start.spec "the first turn's cards flow" (`T7-start-flow`), wide-card.spec
  (`T7-wide-card-face`).

The gate, `pnpm yard check --stage T7 --game pelagic --record` (20:00 to 20:07 UTC), on the same code: one gate blocks,
`screen.phone-fits`, with 150 faults, every one in the two harness asks: 59 RunMap stop pictures scrolled past the
window's top on run-harder and run-keepsakes (`T7-scroll-picture`), and 91 words the walker reads at 11.74 to 11.99 px
of 12, or 10.97 of 11, on fight-gang, relic-taken, run-gang, shop, shop-removal and study (`T7-walker-scale`); p0's
gate had 175. Every other gate passes, `screen.phone-press-size` (10289 press areas) and `screen.figure-size` (290
pages) among them. Band: `art.screens` fails (57 faults: the figure band 17.1% edges against the accepted 12.1% at 1024
wide, and 15 scene faults); `content.card-words` passes. Advisory: `page.look-alike`, `screen.covered` and
`words.cold-read-list` fail; `screen.words-at-rest` passes. The gate's composed screens are written under the art run's
`final/` as the harness's output, not mine to commit.

## The cold read

Run last (20:08 to 20:22 UTC; readers claude-opus, claude-sonnet and claude-haiku; the codex reader is not signed in
on this machine). The first run asked 120 lines and left 76; the second asked the rest. Then `words.cold-read-list`: 184
entries (p0: 188), 65 lines not read cold, 2 failing by rule ("Bosun", "Scrap of Glim's Light", content's names), 117
the readers would cut. Most are others' words: the protocol's spoken names ("Take Vent Shrimp (plain)", "Scry: keep
nothing; discard Nip (plain)", "Go to the Fight": `T7-spoken-names`); the content's terms, statuses and keepsakes, which
the client now draws as given ("Through. What its blocker or guard does not stop goes on", "Grown 2", "Bill Chip",
"Press the button, for free": `T7-cold-content`). The client's own lines on it are open item 24.

## Late notes

Read at the start, at each append to my notes, and before finishing: 93 rows, LN2001 to LN2093, none added while I
worked. The rows this round acts on are taken above: LN2003 (the floor pile), LN2006 and LN2030 (BALANCE), LN2009 (the
phone's fall box and press areas), LN2038 and LN2049 (the flat stage), LN2061 (the cost before committing: the
preview), LN2087 and LN2088 (terms and one mark a thing), LN2089 (the shop's removal frames left standing), LN2090 (the
loop's time), LN2092 and LN2093 (round 1 on the lane's shell). The other rows placed at T7 hold as p0 left them; the
rest are placed at other stages, or are another game's (LN2019 to LN2021, per LN2022).

## Decisions

- The undo stands at the stage's top left on a desk too, not moved up the band. The band has no free square at every
  size; the stage's corner is free in both forms.
- The spend and choice prompts stand at the stage's top, not over the hand: on a desk at its middle, over the hunt's
  water; on a phone beside the undo, over Maren, since the phone's intents reach the top. Every plate stands lower.
- Crowded kin plates go on two lines rather than shrinking the bar's numbers. The numbers are the shell's floor.
- The game probes WebGL itself while ask `T7-webgl-context` is open. Once the shell probes, `makesWebgl2` can go.
- BALANCE stays drawn and disabled after the press, with the answer, rather than disappearing.
- The out pile's name is "On the floor", the word the floor zone already uses.
- Name widths are measured per letter instead of one width for every letter. It fixes no finding by itself (see open 3).
- Intent rows keep off other foes' figures on a desk only. On a phone, moved rows left their foes (the first gate).
- The guards on one strike are numbered only when two or more share it; a lone guard's "1" would be one more mark to
  read. Synthesis 3.1 numbers them without saying when.

## Done and open

Done: the three lookers' findings worked at their cause where the cause is in the graphics lane; 15 tests added, each
shown failing without its fix, and one mended; nine asks filed for the rest; the loops and the gate run on the final
code; the cold read run last. `pnpm art:handoff` was not run: no content changed. Every browser and server I started
is closed.

Open, worst first. Each is one defect; the ask it waits on is named.

1. **The phone run's "runs played"** (worst 3): the presented deck differs from the module's after the button or a
   basic-source setting, so the page never comes to rest (chromium and webkit). `T7-setting-events`.
2. **`screen.phone-fits`** (worst 2, gate): 150 faults at the final gate, all the walker's readings:
   `T7-walker-scale`, `T7-scroll-picture`.
3. **Long names on a fanned spine** (worst 2, mine): Rockfish shows its cost and no name on a phone and at 1024x768.
   A fanned spine's step (46 to 81 px) is narrower than the cost's marks and the name (about 100 px). The way out is a
   spine that puts the name under the cost, or a phone hand that scrolls at a wider step; neither is built.
4. **Kin plates in a crowd past three followers** (worst 2, mine): with four or more followers every plate's slot
   shrinks alike and a kin plate falls under the 90 px its health row needs at 1024x768.
5. **Phone pages give their content about 190 px of 340** (worst 2, mine): the run bar and the stop page's foot take
   the rest, so the reward, shop and study cut every card at its rule text.
6. **A win has no moment** (worst 2, mine): the plates go and the page cuts to the reward in about two seconds; no
   line says the hunt broke or what the catch was.
7. **The run is one fight three times** (worst 2): `T7-same-fight`.
8. **No scene but the intro** (worst 2): `T7-scenes`, `T7-ending`.
9. **The boss keepsake page offers one** (worst 2): `T7-boss-one`.
10. **A card's refusal names half its shortfall** (worst 2): `T7-pay-short`.
11. **A pinned tip eats the next tap on a phone** (worst 2): `T7-tip-tap`.
12. **The shop's removal frames** (worst 2): shop at three sizes and shop-removal, left standing by LN2089.
    `T7-behind-click`.
13. **`art.screens`** (worst 2, band): 57 faults: the figure band's edges 17.1% against 12.1% at 1024 wide, and 15
    scene faults. The bare title page is one of its faults.
14. **The step aside's time limit** (worst 1): the phone run's "step aside", chromium and webkit. `T7-plan-timeout`.
15. **The shell's specs** (worst 1): ink.spec, start.spec, wide-card.spec. `T7-ink-face`, `T7-start-flow`,
    `T7-wide-card-face`.
16. **A moved figure's parts at rest** (worst 1): `T7-presence-shift`.
17. **The run page as a node map** (worst 1): `T7-run-slope`.
18. **The map's "You" label** (worst 1): lime on light green, half under the next stop. `T7-you-label`.
19. **Below the smallest desk box the page scales down silently** (worst 1): `T7-small-window`.
20. **The cold read's lines in others' words** (worst 1, advisory): `T7-spoken-names` (the scry's "discard" among
    them), `T7-cold-content`, `T7-pile-terms`.
21. **The units' and the integrator's asks** (worst 1): `T7-face-head`, `T7-stop-thing`, `T7-keyword-case`,
    `T7-cinema-mask`, `T7-webkit`, `T7-hand-rule-jump` (harness); `T7-kit-held`, `T7-run-terms`, `T7-intro-lines`,
    `T7-hard-same` (gameplay).
22. **Worst 1, mine, each its own defect:** the mana cup's number sits on its rim; a picked card at 1024x768 rises
    with its head under Maren's plate; on a phone the peek covers Maren and her plate; a loss in The Blue ends on the
    Bottom's ribs; the striking foe is drawn under the fall's box; an Unknown's heading turns from its name to
    UNKNOWN once a way asks a card; figures carry no tip of their own, only their plates; the hunter is drawn the size
    of its kin; Light Up and Flashlight Fish share a picture; the sources strip has no heading between fights; the
    reward and Unknown pages stand on an empty floor; the deck and the shop go by several names; a held source marks
    the stage with a thin line only; nothing tells a phone player that a hold opens a button's words; the map's
    legend sits at its foot, under the boss.
23. **`page.look-alike` and `screen.covered`** (worst 1, advisory): not worked this round.
24. **The client's own lines on the cold-read list** (worst 1, advisory, mine): "Close the orders", "SPEND", "The
    floor glows", "Don't bite" and "Bite (2 health)", "Guard Carmine's Biggest", "The fall: 0 food", "Catch 60", "The
    Gang", "Practise a card". Rewording them now would come after the cold read, which the recipe runs last.

Left:
- The guards' numbers on one strike have no test: the dev seed's first fight never puts two followers on one strike.
- The in-game wiki and the keyword popouts wait for the trunk's kit (LN2093; LN2010, LN2011).
- `skin/theatre.ts` `makesWebgl2` goes once `T7-webgl-context` lands in the shell.
