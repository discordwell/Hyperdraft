# T7 r2 p0 fixer: notes

## Start

- Lane: graphics, at 1a80bc4ca, clean tree. Trunk merged (ee8f76bc7): shell holds explanations on demand.
- Late notes read: LN2001 to LN2094 (94 rows). LN2092, LN2093, LN2094 name this round's wiring: terms, wiki card face,
  upgradesOf, CardFace.id/tier, data-thing page ids, no right-click handler of the game's own.
- Read the three looker reports and r1 p1's fixer report.

## Plan (worst first, graphics lane)

1. Wiring (LN2092, LN2094): GameWords.terms, GameClient.wiki, upgradesOf, CardFace.id/tier, data-thing page ids on
   every anchor (fall t:the-fall, foes e:<id>, chips t:<status>, intents, sources, mana, ink, Bite, piles, BALANCE),
   foe anchor not 0x0, keywords as shell terms ([data-term]).
2. Flat stage with WebGL off is blank and throws (looker-rules 1).
3. Crowd: far row plates over near row figures; intent rows not tied to their foe (screen 3, 2; first-timer 10).
4. Targeted drop lands on the wrong foe (screen 3).
5. Hunter drawn smaller than its kin (screen 2, first-timer 11).
6. Resting hand blank at 1024 and 1280 (screen 2, first-timer 9).
7. BALANCE at an Unknown says "already match" (first-timer 4).
8. Eating follower drawn large off its plate (first-timer 8).
9. Deeds never shown (first-timer 1) - draw; Bold's cause (rules 4) - ask to gameplay.
10. Intent vs preview number (first-timer 2) - ask; block rule said two ways (first-timer 3).
11. Win has no moment; words; small ones.

## 22:25 wiring done (late notes re-read: LN2001-LN2094, none new)

- index.tsx gives terms (+ thingNames), wiki.cardFace, upgradesOf. faceOf sets id/tier. THING.term -> `t:<id>`.
- Pages moved onto tooltip anchors (useTip page): fight (counts, follower plate/anchor, sources, toggles, orders, guard
  chips, END TURN t:round, fall), foe plates (PlateModel.page), bar (kit; catch title "Catch N", gang title "Gang
  page" so BarItem's title names the term), gang (basics, BALANCE), shop (keepsakes, clean-out), stops (offered cards,
  practice pairs, titles now carry the term's line + page, phone press room).
- BALANCE at an Unknown: says "Not while this stop waits on your choice" when counts differ (matchesAnswer).
- Tests: fight.test "names a page the wiki holds ... on the anchor" (fails on bare id), run.test "the things of the
  pages between fights" (fails on bare id), gang.test Unknown BALANCE, cards.test client wiring.

## 22:20 flat stage (late notes re-read: LN2001-LN2094, none new)

- skin/theatre.ts: Theatre returns FlatStage (shell StageFallback with the game's flat drawings, onApi(null), onPresent
  every figure) where no WebGL2 context is made, instead of throwing. look.test "draws the flat stage ..." passes.
- Next: crowd (crowdedKin/intentRows), drop rect per foe, hunter size, resting hand, eating follower, words, asks.

## 22:40 figures as drawn, crowd, drop (late notes re-read: 94 rows, none new)

- table.tsx layoutFor fits the layout once (skin fitRow) and caps each kin at 0.8 of its hunter (KIN_UNDER); the
  Theatre and FlatStage draw the scene as given. FightLayout figures carry `w` (the drawing's width, skin widthAt).
- fight.tsx: foes drawn far row first; drop targets = drawing + plate (two data-drop), ring on the drawing
  (data-ring-of), AimAt on the drawing; intent rows keep off other foes' heads (upper half) and take the nearest clear
  place; follower anchors a tap tall at the least.
- Crowd (desk): far kin's plate line just over the plate line, the hunt's grounds lifted over both.
- run.test: walks the first winning dev seed (seed 7 now loses in act 3, a rules change from the trunk); kit test reads
  the kit's anchor. aim.test reads the ring on data-ring-of.
- Tests: fight.test "the figures as the stage draws them" (2 tests, each verified failing without its fix). Suite
  241/241.

## 23:00 hand, one height, words (late notes re-read: 94 rows, none new)

- slotsOf: a card no card lies over (or only its frame, 2 facePads) rests whole; spines whose name does not fit beside
  the cost name it at their foot (fight.tsx spineName). Slots kept at `least` (fewer slots broke the resize sweep).
- fitted: every follower at one height, every kin at one (the least the fit leaves), kin under 0.8 of the hunter.
- Words: BLOCK_RULE (both block rules from the module) on a blocked plate; namesSaid groups names; reach line "All of
  the hunt's N reaches you" / "No strike of the hunt's reaches you"; way tip says the gift as its own sentence.
- Suite 245/245. Next: asks, deeds check, then loops (gfx, gfx:input), gate, cold read, stage-sample, report.

## 23:12 loops (late notes re-read: 94 rows, none new)

- First pnpm gfx (22:50:46 to 23:03:33): red in 767.4 s. frames: title 17 words over 16 (the shell's RULES joined the
  title once terms are given), shop/shop-removal (T7-behind-click); client tests 146 s ok; facts 309 s ok; phone run:
  runs-played fails on removeCard behind a click (T7-behind-click), 13 passed.
- After it: title budget 17 (facts.tsx, dated), ask T7-title-budget; FoeAnchor (each foe's drawing carries its words and
  e: page, pointer-events none under a free card or an open ring), test; Beckon pull in the preview; Hard tip words.
- Asks filed: T7-bold-cause, T7-intent-bold, T7-button-short, T7-guard-dies, T7-past-kin, T7-guard-term,
  T7-deeds-shown, T7-kit-names (gameplay), T7-title-budget (harness).
- Final pnpm gfx started 23:12 on the hashed tree (scratch tree.hash).

## 23:28 final gfx (late notes re-read: 94 rows, none new)

- A second gfx (23:12) found the foe anchors 3 px past the window on the bosses (fitRow lets a boss a little past the
  edge): bodies cut to the stage; stopped that run and ran again.
- Final pnpm gfx 23:14:49 to 23:27:21: red in 751.9 s. frames: shop x3 sizes and shop-removal only (T7-behind-click,
  LN2089); client tests 156 s ok; facts 304 s ok (33 of 33 plants); phone frames median 16.7 ms, 95th 50 ms; phone run
  13 passed, 2 failed (runs played, chromium and webkit: removeCard behind a click).
- gfx:input started on the same tree (hash checked).
23:45 baseline: patch saved to scratch/mine.patch and files to scratch/mine-files; reversing it to run 4 specs on the merged trunk, then re-applying

## 00:25 the input loop and what it found
- `pnpm gfx:input` 23:28:51 to 23:43:48, red in 896.9 s: 58 passed, 14 skipped, 10 failed. Baseline (my diff reversed, 4 spec files) shows explain 57/64 failing there (fixed by my upgradesOf wiring), guide 60 failing there, stage-contract passing there; aim and wiki-drag specs skipped there (no terms before my wiring).
- stage-contract (mine): an intent row now at its foe's drawn head lies over the stage where the last turn changed things; Chromium rasterised its top corners differently on the second load (max 4 of 765 per pixel). Canvas and markup the same. Fix: the intent row on its own layer (`willChange: transform`, fight.tsx). Probe and spec pass.
- explain 289/306 (mine): an unplayable card (Rockfish at 0 mana) was `data-control="aim"`; the spec picked it as a card to pick up. Fix: a card no play takes names no control (fight.tsx AimButton); fight.test asserts it. Both specs pass.
- Harness's: explain 46 (walk takes 61 s over the 60 s timeout; rule-6 click faults only because the shell reads wiki/ask.json at the first hold, confirmed by walking holds first: no faults), wiki 138 (termInSight takes a scry card's name as a hand card: hand cards are buttons, so no hand term is ever taken), guide 60 (press without a held clock: "the page's clock is not held").
- Next: asks, then gfx and gfx:input again on the final tree, gate, cold read, stage sample.

## 00:57 final loops on the final tree (hash 410304df...)
- gfx 00:28:09 to 00:40:55, red in 765.8 s: only shop x3 + shop-removal frames and phone runs-played (T7-behind-click). Phone frames median 16.7, 95th 50, max 266.7 ms.
- gfx:input 00:40:55 to 00:55:50, red in 894.9 s: 61 passed, 14 skipped, 7 failed, each an ask (explain 46, guide, ink, play removeCard, start, wide-card, wiki drag). stage-contract and both aim specs pass.
- Next: gate, cold read, stage sample.

## 01:20 gate 00:56 to 01:03 blocked: screen.phone-press-size (336 faults, all this round's) and screen.phone-fits
- My foe anchors on a phone (drawings 47 px high under their intents; Thread 36 wide), the AimAt on the drawing on a phone, the anchor under the AimAt in fight-aim, a follower's ring over 11 px of its anchor (one height made followers small), the stop title's press room under the line below it.
- Fixed: on a phone the press/drop is the old column (head to plate) and the plate is the foe's words (no FoeAnchor); on a desk no FoeAnchor under an AimAt; the ring stands over max(tap, height); the title h2 positioned over the line below (probe: covered rows 90-96 without, none with).
- Client suite 25 files 246 tests green. Next: gate check without record, then gfx, gfx:input, gate --record.

## 01:35 gate 01:12 to 01:21 (with record): phone-press-size down to 8 faults
- fight-aim: the phone column's part above the plate was only the drawing (38 px), and columns as wide as the squids lay over each other: the phone column is now the plate's width (0.6 h, as r1) and reaches a tap + 8 over the plate at the least.
- compose-fight-blue: the hunter's row at its drawn head stood over the fall box (12x44 of 64) and its guard chip over Bosun's anchor (44x33): on a phone intent rows keep off the fall box and the followers' anchors (intentRows keepOff).
- phone-fits: same classes as r1 (T7-walker-scale, T7-scroll-picture) plus title-settings ON/OFF past the bottom at 932x430 (the shell's drawer grew a Rules control with the terms): ask T7-settings-end.
- Client suite green. Gate running again 01:36.

## 01:58 gate 01:37 to 01:46: 6 faults left, follower anchors under the hunt's chips by 1 to 4 px
- Cause: on a phone a row's chips are drawn 21 px high, each in a tap's press room centred on it, so they ran 12 px under the row's foot that intentRows kept. Now the phone row stands centred in its kept place. intentRows also seeks places over and beside each kept thing (phone only).
- Probe (scratch probe/rows.mjs, every fight frame at the 4 phone sizes): 0 chips over a follower's anchor, the fall box or a foe press. Client suite green. Gate again.

## 02:05 gate 01:52 to 02:01: screen.phone-press-size passes (10639 press areas)
- Only screen.phone-fits blocks (187: phone-clipped 96, phone-rules-small 87, phone-text-small 4), all under T7-walker-scale, T7-scroll-picture and T7-settings-end. Band art.screens fails; advisories page.look-alike, screen.covered, words.cold-read-list fail.
- Tree hashed 02:02; gfx then gfx:input running on it. Then gate --record, cold read, stage sample. Late notes re-read: 94 rows, none new.

## 02:16 final gfx on the hashed tree (02:02)
- pnpm gfx 02:02:03 to 02:14:59, red in 776.2 s (pnpm's own 774.7 s): frames fail only shop x3 + shop-removal (removal behind a click), phone run 13 passed 1 skipped 2 failed (runs played, chromium and webkit, removeCard:12: T7-behind-click). Facts 307.0 s, 33 of 33 plants. Phone frames 844x390: 191 frames, median 16.7 ms, 95th 66.7, max 233.3.
- Hash SAME before gfx:input (02:14:59). Late notes: 94, none new.

## 02:33 final gfx:input on the same tree
- pnpm gfx:input 02:14:59 to 02:30:05, red in 906.2 s: resize ok (118.5 s); 61 passed, 14 skipped, 7 failed, the same seven as before, each an ask (explain 46 timeout, guide 60, ink, play removeCard:12, start, wide-card, wiki 138). stage-contract both pass, explain 57/64/289/306 pass.
- Hash SAME; gate --record running from 02:31. Late notes: 94, none new.

## 02:36 gate --record on the final tree
- 02:30:26 to 02:32:14 (108.6 s; facts were the input loop's build, remade in 7.7 s): FAIL, blocks only screen.phone-fits (187: rules-small 87, text-small 4, clipped 96 = 92 RunMap pictures + 4 settings ON/OFF), all asks. phone-press-size passes (10639). Band art.screens fails 17.0 vs 12.1; advisories page.look-alike, screen.covered, words.cold-read-list fail.
- yard/ hash unchanged (the gate rewrote its art-runs records). Cold read running from 02:33. Late notes: 94, none new.

## 02:58 cold read and stage sample, then finishing
- Cold read 02:32:58 to 02:51:05 in three runs (120 + 120 + rest; codex reader not signed in, its seat passed on): ok, 771 answers on file. words.cold-read-list: 226 entries, 66 not cold, 7 by rule (5 new: foe drawings' aria is the foe's name whole: ask T7-name-aria), 153 cut. "Catch 60" title only to reach the page: ask T7-bar-page.
- Stage sample 02:53:40, ok in 9.6 s, written to run/results/T7/r2/p0/stage-sample.json.
- No browser or server left. Late notes: 94, none new. Report finished; result next.
