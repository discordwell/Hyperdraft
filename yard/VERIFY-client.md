# Client verification: the Act 1 browser game

An independent check of `packages/client` against
[`docs/yard/noir/ui/SPEC.md`](../docs/yard/noir/ui/SPEC.md), done on
2026-12-03 by playing the built site in Chromium through Playwright with
clicks, drags and keys. Nothing here was fixed.

## What was tested

- **Build.** `pnpm client:build` at commit `b322a393`. No later commit touches
  `packages/client`, `core`, `content-noir` or `protocol`, so the results hold
  for HEAD. The `dist/` output was copied and served from the subpath
  `/play/yard-noir/` with a plain static server.
- **One full run by my own choices.** A Regular run, seed 1827960360 (rolled by
  the REGULAR button), from the title to "The run is won. Act 1 complete.":
  9 cases, the Fence, Study, Rest, two elites and the Ragman. That was 323
  actions and 497 screenshots, with a screenshot after every action.
- **The same run in the text game.** The 323 action keys were fed to
  `node packages/protocol/bin/play.ts --seed 1827960360 --json`, and every
  settled screen was compared with the text game's observation at the same
  point. The tools are `verify-client/compare.mjs` and `read-screen.js`.
- **Fixtures for the rest.** The acceptance shots, the three sizes, sound,
  reload, skip, the gallery and a no-WebGL browser used `?hooks=1` for setup
  only. All play went through the page's controls.

Screenshots are in `verify-client/shots/` (gitignored, about 590 files). The
ones this report cites are copied to `verify-client/key/`.

## Verdict

The game logic on screen is right. Across 405 settled screens of a full won
run, every number matched the text game: HP, gold, deck, casebook, energy,
Block, Drunk, statuses, hand order, costs and text, Paired tabs, rings, DONE
stamps, intents, Incoming, piles, window and spend limit. No enabled control
ever carried an illegal action. Every replay finished. Skips landed on the
right state in 9 of 9 tries. Reloads mid-encounter, mid-scry, on a reward and
on the boss relic choice all resumed exactly. Six enemies ran at about
55 fps.

A first play will still go badly in places. The teaching the spec relies on is
mostly missing: no margin notes exist, and the guided cellar shows only a raw
action string. Card faces cut their own rules text and names at the 1024 hand
size, and a few at 1440. The keyboard path skips two safety prompts.

## Defects, worst first for a first play

Each entry says what I did, what I expected, what happened, and the evidence.
The paths are relative to `yard/verify-client/`.

### 1. No margin notes exist, and their settings are dead controls (high)

- **Did.** I skipped the guided cellar, started a run, and played turns 1 to 3,
  the first board, the first reward, Heat, Drunk 3, the first Floor and the
  first Hunch line.
- **Expected.** SPEC §11.2: a margin note the first time each idea matters,
  such as "A card you do not play can go in the clip..." on the first turn of
  the first run, plus notes about leads and off-duty days on the first board.
- **Happened.** No note appeared anywhere in the run. `MarginNoteSlot` is used
  only for the guided cellar's "Next:" line. The `marginNotes` setting is read
  nowhere, so MARGIN NOTES ON/OFF and RESET MARGIN NOTES in Settings change
  nothing.
- **Evidence.** `key/03-first-turn-no-margin-note.png`,
  `key/04-first-board-no-margin-note.png`, `shots/w002-menu.png` (the
  settings). Running `grep -rn marginNotes packages/client/src` finds only
  `save.ts` and `Settings.tsx`.

### 2. The guided wine cellar does not guide (high)

- **Did.** I chose THE WINE CELLAR, GUIDED from the title on a new profile,
  followed beats 1 to 3, then left the script.
- **Expected.** SPEC §11.1 and S21: the next card pulses, with an arrow to
  where it goes, and a caption from the example's checks after each action.
- **Happened.** The only guidance is a small note at the stage's left edge in
  protocol wording, with card uids: "Next: play Jab #1 -> Sewer Rat 1", then
  "Next: spend Snoop #6 + Shot of Rye #8". Nothing pulses, no arrow appears,
  no caption appears, and beat 1's "read the case band" has no text at all.
  Leaving the script works ("You are off the notes now. The rats keep
  coming.").
- **Evidence.** `key/01-guided-next-note.png`, `key/02-guided-after-beat3.png`.

### 3. Card faces cut their rules text and names (high)

- **Did.** I built `verify-client/gallery/` from the client's own `Card`
  component and observed faces, then rendered every card, plain and upgraded,
  at 152×212 (1440) and 120×180 (1024). I measured overflow and checked the
  flagged faces by eye.
- **Expected.** SPEC §5.6 and the acceptance list: text never clipped; long
  texts step down to 11 px.
- **Happened.**
  - At 120×180 the rules text is cut mid-sentence on Back Alley Rules, Crime
    Scene ("...Scry 5. Draw 5" with "cards. Exhaust." gone), Under the Table,
    Lateral Thinking, Leap of Logic, Telegraphed, Theory, Cross Check and Clear
    Your Head, each plain and upgraded.
  - About 70 card names are cut with no ellipsis, such as "MAKE THE
    CONNECTIO", "DUTCH COURAG" and "UNDER THE TA".
  - At 152×212, Leap of Logic's text runs under the spend band. Seventeen
    upgraded names lose their "+", such as UNDER THE TABLE+ and CLEAR YOUR
    HEAD+, so an upgraded card reads as plain.
- **Evidence.** `key/05-card-text-and-names-cut.png` (top row at 152, bottom
  row at 120). Full sections are in `shots/gallery/cards-152.png` and
  `cards-120.png`.

### 4. The E key skips the safety prompts (medium-high)

- **Did.** (a) In the first encounter of a first run, I had Sweet Talk and
  Shot of Rye (lips) in hand with The Landlady needing 1 lips, staged
  nothing, and pressed E. (b) On a turn where ending kills Augie (`run-lost`,
  HP 3, Incoming 4), I pressed E, then E twice more.
- **Expected.** (a) SPEC §6.8: "End without spending? Your hand is
  discarded." with END ANYWAY and BACK. (b) The two-press arm, "THIS KILLS
  YOU. PRESS AGAIN".
- **Happened.** (a) E ended the turn at once, discarded the hand and cost
  5 HP. A mouse click on END TURN does show the prompt and a helpful "AT THE
  END OF THIS TURN" panel. (b) E did nothing at all, three times, so a
  keyboard player cannot end that turn. A click arms the button correctly.
  While the button is unarmed, no element carries the legal `endTurn:` key
  (`data-control="end-turn-arm"`), which breaks SPEC §14.1's one-element rule.
- **Evidence.** `key/07-E-key-skips-prompt.png`, `key/08-click-shows-prompt.png`,
  `key/09-lethal-E-does-nothing.png`, `key/10-lethal-click-arms.png`.

### 5. At 1280×720 a Fence card and Augie's HP line are cut off (medium)

- **Did.** I loaded each screen at 1280×720.
- **Expected.** SPEC §5.4: interpolated layouts, nothing clipped, no page
  scroll.
- **Happened.**
  - The encounter is scaled to 0.9375 and centred. The player plate's first
    row, "AUGIE HP 70/70", is clipped through its top half on every encounter.
  - The Fence content is 1389 px wide inside a 1280 viewport with overflow
    clipped and no scroll. The sixth card (Process of Elimination in the
    fixture) loses its face, price and most of its BUY button.
  - The board, Study, reward, relic and summary screens fit.
- **Evidence.** `key/11-1280-player-plate.png`,
  `key/11b-1280-player-plate-zoom.png`, `key/12-1280-fence-cut.png`.

### 6. Raw flag ids print on the case band and in the log (medium)

- **Did.** I followed Her Employer's Letter to The Ashworth Study, then
  Sorkin Writes Everything Down.
- **Expected.** Words a player reads, per brand.md. `RunView.flagMeanings`
  exists to turn a printed `*flag*` into its meaning.
- **Happened.** The side column reads "IF FILLED: sets *cufflink*", "WHEN
  FULL: Rewrite step 3 to 3 of book, and set *letter_burned*" and "WHEN FULL:
  Set *ragman_warned*" (the asterisks render as italics). The LOG prints
  "Flag set: \*letter_found\*: ..." with the asterisks.
- **Evidence.** `key/13-raw-flag-ids.png`, `shots/196-drawer-log.png` (the
  LOG drawer).

### 7. The boss's turn fuse hides its Heat box (medium-low)

- **Did.** I reached The Roofs (Heat on turn 10).
- **Expected.** SPEC §4.2: boxes 1 to `heatTurn`, the current one lit, then
  H.
- **Happened.** The fuse is wider than the 216 px title block. I measured box
  9 at x 240 to 262 and H at x 268 to 300, while step 1 starts at x 240, so
  both boxes sit under the first step card. "HEAT ON 10" still prints in the
  title.
- **Evidence.** `key/14-boss-fuse-overflow.png`, `key/14b-boss-fuse-zoom.png`.

### 8. Intent bubbles stop at two lines and cut the "by then" note (medium-low)

- **Did.** I played the Jungle Under the Viaduct with one enemy on stage at
  Heat.
- **Expected.** SPEC §5.5: up to 3 lines, then an ellipsis.
- **Happened.** "Club: 9 damage and 2 Shaken on you by then: its Grit 1"
  shows as "Club: 9 damage and 2 Shaken on you..." in a 216 px bubble. The cut
  part is the `byThen` note that explains why the number is higher than the
  chips suggest.
- **Evidence.** `key/15-intent-clamped.png`.

### 9. Aiming and enemy input work only on the plate and number keys (medium-low)

- **Did.** I aimed Sucker Punch and Jab at two enemies. I tried Left, Right
  and Enter, a click on the enemy's sprite, a click on its intent bubble, a
  right-click on the sprite, and Tab.
- **Expected.** SPEC §6.2, §6.11 and §6.13: Left and Right move the target,
  Enter confirms, pressing the enemy plays, right-click inspects, and every
  target is reachable as a plate or bubble button.
- **Happened.**
  - During AIM both plates are lit and both show their HP cut, and no target
    looks focused.
  - Left, Right and Enter do nothing.
  - Clicks on the sprite or the bubble do nothing. A right-click on the
    sprite opens nothing.
  - Tab never reaches the case band or any enemy. The order is piles, hand,
    END TURN, then the run bar.
  - Clicking the plate, or a number key, works. Right-clicking the plate opens
    the inspect panel, which then covers the Scene plaque.
- **Evidence.** `key/16-aim-arrows-no-focus.png`,
  `key/17-aim-sprite-click-noop.png`, `key/28-inspect-covers-scene.png`.

### 10. Following a lead flashes the last encounter's end state (low-medium)

- **Did.** I followed The Fire Bell straight after a reward.
- **Expected.** The intro card over the new case's plate.
- **Happened.**
  - About 200 ms of solid black, then the intro card.
  - Behind the card, the old encounter shows: TURN 3, energy 1, two cards from
    the last hand, DISCARD 3, under the new case band.
  - Next comes a "TURN 0", energy 0, DRAW 11 frame, then turn 1.
  - The won run's end shows a similar black frame and no ending panel before
    the summary.
- **Evidence.** `key/19b-black-frame.png`, `key/19-intro-over-stale-state.png`,
  `key/26-won-black-frame.png`.

### 11. Relic emblems and attack motifs look alike (low for play, matters to the owner)

- **Did.** I rendered all 56 relics and all 111 card motifs in the gallery.
- **Expected.** SPEC §10: no two share a motif. The owner's first complaint
  was samey cards.
- **Happened.**
  - Every hash differs, but by eye nearly every relic is the same notched
    medallion with a tiny inner mark. All three boss relics in my run looked
    identical, at 48 px and on the run bar's shelf.
  - Most attacks show the same diagonal slash and glove: Jab, Flurry, Spit on
    Your Hands, Sucker Punch and Combination.
- **Evidence.** `key/21-relic-emblems.png`, `key/22-attack-motifs.png`,
  `shots/478-boss-relic.png`.

### 12. Dragging a scried card into a gap does nothing (low)

- **Did.** During Snoop's scry I dragged the revealed card onto the HERE gap
  after the window card.
- **Expected.** SPEC §6.6: "Press a gap, or drag the card into it".
- **Happened.** The card did not follow the pointer, and the drop placed
  nothing. Clicking the gap, Enter and Backspace all work.
- **Evidence.** `key/18-scry-drag-noop.png`, `shots/093-enc2-t2-after-scry.png`.

### 13. A dying enemy's plate reads "?" during the kill (low)

- **Did.** I killed Ragpicker 1 with Jab, then Ragpicker 2 with Rough Up.
- **Expected.** The plate keeps its name and max HP until it folds.
- **Happened.** For the whole play replay the plate reads "?" and "5/5", or
  "? 8/8", which is current HP over itself.
- **Evidence.** `key/20-dying-plate-question-mark.png`.

### 14. Smaller defects (low)

- **Duplicate enemies.** Two Ragpickers' plates both read "RAGPICKER", while
  the LOG says "Ragpicker 1" and "Ragpicker 2". Evidence:
  `key/23-duplicate-enemy-names.png`.
- **No ghost status chip.** The play preview shows the HP cut and energy, but
  no ghost chip for Rough Up's Exposed or Sweet Talk's Shaken (SPEC §6.4).
  Evidence: `key/24-no-ghost-status-chip.png`.
- **No staging sound.** Staging and unstaging make no sound (SPEC §6.3's
  paper-clip). Nine cues have one variant instead of three, such as
  `case.open`, `case.closed` and `heat.whistle`.
- **Rest order.** The morgue panel plays over a board that already shows the
  next day and full HP (SPEC §7.6 asks for the heal, then the day turning).
  Evidence: `key/25-rest-over-next-day.png`.
- **Walk the beat.** Enter does nothing on the walk-the-beat board (SPEC
  §6.14). A click works. Evidence: `key/27-walk-the-beat.png`.
- **Red pencil.** The ring overdraws the first letter of elite titles ("BIG",
  "TWELVE"). Evidence: `key/04-first-board-no-margin-note.png`.
- **Six-lead boards.** At 1440 with six leads, cards are 221 px wide, and
  seven lead texts overflow even at 11 px: Her Employer's Letter, Chalk on the
  Water Tower, Twelve Dollars and a Watch, and others. Real 5-lead boards fit
  at all three sizes. Evidence: `key/06-lead-text-cut-221px.png`.
- **Wording.** END TURN's line reads "-0 HP · SHOWN THREATS ONLY" in the
  fallback case, but "no HP lost" elsewhere.
- **Zero values.** "INCOMING 0 · 0 PAST BLOCK", "0 MORE TO REVEAL" and
  "CASEBOOK 0" are drawn at zero. SPEC §4.2 says a zero is not drawn.
- **Block badge.** The enemy Block badge is a hat-brim icon and a number with
  no word. The player's badge says "BLOCK 5".
- **1024 side column.** The rival result ends in "…" at 1024. The README lists
  this as a departure; pointing at it shows the full text.
- **Unreproduced.** Once, the first card I played (Rough Up through PLAY ON
  RAGPICKER) had no visible replay: the final state showed 250 ms after the
  click, with `data-busy` false. Later plays animated normally. Evidence:
  `shots/007-t1-play-roughup-250ms.png`.

## The ten checks

1. **Every View field on screen, equal to the text game.** Passed on 405 of
   405 settled screens of the full run, through `compare.mjs`.
   - **Checked against the text game.** Run bar gold, deck, casebook and HP;
     case title and turn or Heat; step names, ring counts, filled rings, DONE
     and onFill; enemy order, names, HP, Block and statuses; bubble text,
     `idle` and `byThen`; player HP, Incoming, Block, statuses and next-turn
     lines; scene name, intent and Stalling; energy; unseen, discard and
     exhausted counts; window; IN PLAY habits; hand order, names, costs, text
     and Paired; spend limit; Drunk glasses; optional step and rival.
   - **Seen in fixtures.** `plays`, `pending`, `bothSpends`, `nextTurn`,
     HARD, Stalling for `noEnemy` and `longFight`, and the presented View
     during skips.
   - **Not reached.** `energyCarry`, `floorOff`, `intentsHidden` and the
     topdeck and exhaust choices.
2. **Every legal action reachable, no illegal one offered.**
   - No enabled element carried an illegal key on any of the 405 screens.
   - **Mouse.** Every action type I reached works by mouse: select then PLAY,
     PLAY ON, AIM then plate; drag to stage and to enemy; spend band, drag to
     the clip and to the case band; clip card to unstage; TAKE SYMBOLS FIRST;
     scry gap and bin; FOLLOW and route; REST, STUDY, FENCE; TAKE, SKIP, BUY,
     REMOVE, LEAVE, UPGRADE; boss relic TAKE; WALK THE BEAT.
   - **Keyboard.** These work: 1 to 0, P, Enter, numbers while aiming, S, O,
     E (outside the guarded cases), Z, Space, Esc, ?, D, X, K, C, L; board 1
     to 6 with Left/Right and Enter; R, S, F; reward 1 to 3 then Enter, and N;
     Fence Tab then Enter.
   - **Keyboard gaps.** Defects 4, 9 and 14.
   - **Not reached.** `chooseCard` and `doneChoosing`; no example or run I
     played offered a topdeck or exhaust choice.
3. **Animation.**
   - Every replay settled. The longest, an end turn with six rats arriving
     and biting, held `data-busy` for 5.7 s.
   - Skipping with one or two Spaces at 60 to 2,800 ms into an end turn
     landed on the observation 8 of 8 times; the turn-2 skip in the main run
     was the ninth.
   - Mid-replay frames show the defects in 10 and 13. Incoming also reads the
     next turn's value while the old Block badge is still up, which SPEC §3.4
     allows.
4. **Reload.** Mid-encounter with a card staged (staging resets, as specced),
   mid-scry, on a reward (the receipt stays) and on the boss relic choice all
   resumed on the same observation.
5. **Text in the content.** Card text and names fail at 120 px and partly at
   152 px (defect 3). Leads fit on real boards and fail only on six-lead
   boards. Relic tiles grow to fit their text. Intents clamp early (defect 8).
   A DOM scan found no text under 11 px on any screen at any size.
6. **Layouts.**
   - 1440×900 and 1024×768: no page scroll and no region overlaps beyond the
     clip's own parts.
   - 1280×720: defect 5.
   - The 1024 Fence shows six cards in one row where SPEC §7.4 says two rows
     of three. They fit.
7. **Sound.**
   - Nothing was created or played before the first press; the first press
     started the AudioContext, the title music and the rain bed.
   - Cues mapped to their files. A play gave `card.play`, `hit.attack`,
     `status.exposed` and `card.discard`. An end turn gave `card.gather`,
     `case.place` per glyph, `case.stamp` per filled step, `case.lost`,
     `hit.attack`, `step.foot`, `paper.flick`, `clock.tick`, `card.draw` ×5
     and `card.pair`.
   - The music changed from Once In a While to Moil in the encounter.
   - The five volume sliders set their bus gains, with defaults -3, -6, -15,
     0 and -4 dB. Instant played no event sounds.
   - Gaps are in defect 14.
8. **A first-time player's first three turns.**
   - **What helps.** The lit step with its "1 of [lips]" ring. END TURN's line
     ("fills 0 steps · -5 HP") and CLOSE THE CASE. The hover panel "AT THE END
     OF THIS TURN", which spells out spend, case, hand and HP. Dotted rings
     and a dotted DONE when staging. Intents with Incoming and the HP-bar
     notch. Keyword small caps whose rule shows on pointing. The disabled-PLAY
     reason, such as "it targets an enemy and none is on the board (rule 71)".
   - **What does not.** No margin note says that unplayed cards can be spent,
     that only the lit step takes symbols, or what Floor and Hunch mean, though
     both badges appear on turn 1. The HUNCH line shows dotted placeholders
     with only two kinds staged. Nothing explains Drunk's cost. The symbol
     glyphs are never named on screen. The guided cellar speaks in action
     codes. E skips the one guard prompt.
9. **Six enemies.** Over 3 s idle, frames averaged 17.8 ms, p95 33 ms, max
   33 ms. Over the whole end-turn replay with six bites, frames averaged
   18 ms, max 33 ms, with none over 50 ms. Headless Chromium with WebGL at
   1440×900, DPR 1, on a shared, loaded machine.
10. **Acceptance list (SPEC §15).**

| Shot | Result |
|---|---|
| Every shot | Pass at 1440 and 1024: no page scrollbar, nothing under 11 px, only ink, paper and amber, HYPERDRAFT in capitals. Fail on clipped text: defect 3 on card faces, and at 1280 the player plate (defect 5). |
| S1 | Pass at both sizes, line by line. |
| S2 | Pass. Staged slots stay in the hand row as "IN THE CLIP" (a README departure). |
| S3 | Pass: PLAY ON RAGPICKER and SPEND, 14 → 8. |
| S4 | Pass at both sizes: six plates at 92 px (≥ 80), bubbles at one height 4 px apart and clear of the plaque, HP 56/70, Incoming 12 · 12. |
| S5 | Pass: the tray, 2 MORE TO REVEAL, FRONT gap, bin, "Finish the choice first." |
| S6 | Pass at both sizes: ten cards show cost and first glyph; the fourth lifts whole on hover. |
| S7, S8, S9 | Pass. |
| S10 | Pass. At 1024 the rival result is cut with "…" (README departure). |
| S11 | Pass: three glasses, one slot. |
| S12 | Partial: "-5" over Augie, the Ragpicker's lunge, busy true; no paper flash or hurt pose (the stand-in is a 6 px knockback). |
| S13 | Pass at both sizes, including "+1 LEAD" at 1024. Ring overdraws letters (defect 14). |
| S14 | Pass at both sizes and after reload. |
| S15 | Pass, but the emblems look alike (defect 11). |
| S16 | Pass at 1440 and 1024. NEED n MORE and the struck list price checked in my run. Fails at 1280 (defect 5). |
| S17 | Pass. |
| S18, S19 | Pass: Room 9 without spot colour, Strand, From the Top; the summary with seed, COPY and AGAIN, FROM THE FOUR DOLLARS. |
| S20 | Pass at both sizes. |
| S21 | Fail (defect 2). |
| S22 | Pass on the plate; fails on a right-click of the sprite (defect 9). |
| S23 | Pass with `--disable-webgl`. |

## How to rerun

From `yard/`:

1. Build with `pnpm client:build`. Serve `packages/client/dist` under
   `/play/yard-noir/` on port 4590.
2. Start the driver with `node verify-client/driver.mjs 4591 1440 900`. It
   holds one Chromium page. Send it JavaScript with `verify-client/vc.sh`.
   Each command can call `h.shot(name)`, `h.settle()` and `h.read()`.
3. Compare the full run with `node verify-client/compare.mjs 1827960360
   verify-client/run1-log.jsonl`. It prints one line per mismatch; the last
   run printed none.
4. Build the gallery with `node packages/client/node_modules/vite/bin/vite.js
   build --config verify-client/gallery/vite.config.mjs`. Copy the output
   beside the site as `gallery.html`.
