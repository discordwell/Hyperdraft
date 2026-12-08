# Peek look: the upgrade peek and a day off looked at first, played as the owner would

2026-12-06, branch `yard-hub` at 60d5c728. No code changed. The client was built with
`YARD_ART_OUT=<main checkout>/art-runs/yard-noir/final/B` (458 real images, 0 stand-ins), served from a copy of
`dist/`, and played in Playwright's Chromium.

- **1440 by 900, mouse.** A new Regular run (seed 7, from its case card). In the first fight I right-clicked the
  hand, the draw, discard and deck drawers, the scry choice and the window's chips. Then the reward, the close scene
  and the office's deck drawer. On day 3 I looked at Study from the lamp and backed out (BACK, then Esc). I looked at
  the Fence from the map, opened its PAWN IT picker, backed out, entered again from the Flats, and bought Haymaker.
  On day 5 I looked at Rest from the cot and backed out (BACK, then Esc). Then I took Study and made two upgrades.
- **1024 by 768, touch.** I loaded two recorded fights (`loops/frames.jsonl`): one with Hangover (Junk) in hand, one
  with an exhausted card, a Habit in play and a scry choice open. In both I long-pressed every kind of card. Then a
  saved Regular run, seed 7. On day 3 I tapped the cot (BACK), the lamp, the map and Sorkin's, long-pressed a
  Study card, a ware and a pawn-picker card, and removed a card to take the day. On day 5 I looked at the Fence
  twice and then RESTed.
- Fights between looks ran through the test hook `driveTo`. Every look, back-out and commit was a real click or tap.
- The browser, the driver and the static server are closed. No console errors.

Screenshots are in `packages/client/shots/peek-look/` (git-ignored, so they stay local). Files starting `a`, `b` or `c`
are the 1440 pass. Files starting `t` are the 1024 touch pass.

## The owner's sentences

| Sentence | Verdict | Evidence |
|---|---|---|
| "when I right-click on a card, I should be able to see the upgraded version or what it would look like upgraded." | **Met by mouse outside the fight, partly in the fight and on touch.** Right-click opened the upgraded face, with old numbers struck and new ones marked, on every kind of card I found: the hand, the deck, draw, discard and exhausted piles, the window's chips, a Habit in play, a scry card, a reward, the Fence's wares, the pawn picker and Study. An upgraded card says ALREADY with a tick. Junk says NO UPGRADE. A drink card marks the added "Draw 1 card." The browser's menu stayed shut on all 50 spots I tried over cards. Esc and a click off the peek close it, and that click does nothing else (it did not discard the scry card or end the turn). The gaps: in a fight the peek shows printed numbers, not the card's (defect 1). In the hand, a held right press does not close on release (defect 2). On touch, Habits, the window's chips, and the hand during a choice have no peek (defect 4). | a02, a07, a09, a11, a13, a15, b02, b07, b09, b13, b15, c07, t02, t06, t10, t24 |
| "I should be able to back out if I want to check the study to see what I can upgrade before forcing a spend." | **Met on a day a day off is allowed.** The lamp opens Study as a look. Every card it can upgrade shows its upgraded face, with LOOKING beside the title. BACK and Esc return to the office with the day, the days off and the deck unchanged. A long-press on a card only peeks. The first upgrade takes the day: the mark turns to DAY TAKEN, and BACK becomes DONE. After the second upgrade Study closes, and the day and one day off are gone. On a closed day the lamp shows nothing (defect 11), though the deck drawer's peek shows each card's upgrade. | b08, b10, c04, c06, t15, t16, b20 |
| "Now if I see the shop once I've seen the inventory, you can't really back out, and same for healing." | **Met.** Sorkin's, from the map or from the Flats, opens the Fence as a look: its wares, prices, half price, relics and PAWN IT. You can open the picker and long-press in it. BACK and Esc (the picker first, then the look) leave with gold and day unchanged. Each re-entry showed the same six cards and three relics: three looks on day 3, two on day 5. The first purchase (1440) or removal (touch) takes the day and shows DAY TAKEN. The cot opens Rest with its heal (+21), BACK and REST. BACK and Esc leave it unspent, and REST took the day (47 to 68 HP). Rest's look does not show your HP (defect 7). | b12, b14, b17, b18, b19, t18, t20–t23, t27, c02, t14, t29 |

## Rerolls and information

I found no way to reroll and nothing a look shows that entering would not.

- **Rerolls.** The Fence's stock is rolled from (act, visit) (`rollFenceStock`). A look is core's own `step` run on a
  copy, so the visit count does not move. Each re-entry by BACK, Esc, the map or the district showed the same cards
  and relics. The stock changed only on the first visit after a day was taken at the Fence (day 5's `black_coffee…`
  against day 3's `haymaker…`). The engine still allows `offDuty` followed straight by `leaveFence`, which spends a
  day for a new stock (the builder's open item). The client never sends it.
- **Information.** The peek shows a card's printed text. The wiki already shows both faces (`wiki/cards/jab.html`
  shows Jab and Jab+). The look's observation is the one entering gives, and the top bar still reads the real run.

## Defects, worst first

1. **In a fight the peek shows printed numbers, not the card's.** The hand's Jab reads "Deal 7 damage". Its peek
   shows "Deal ~~6~~ 9", but upgraded now it would read 10 (t24). In the recorded frames, 133 of 1,393 hand faces have
   combat text that differs from the peek's "before": Rough Up 10 against 9, Sucker Punch 4 against 3, and
   Combination "0 times" against "once for each card" (`observe.ts upgradeOf` uses `combat: null`). The struck
   number is not the one on the card you right-clicked, so the owner's "what it would look like upgraded" is wrong in
   about one hand card in ten.
2. **A held right press on a hand card does not close on release, and a held left mouse press peeks.** In
   `encounter/HandCard.tsx`, `onPointerDown` starts the 400 ms long-press timer for every pointer and button. Its
   `peekByTouch` replaces the right-click's mouse peek (how=touch), and a touch peek closes only on a click or Esc
   (a 500 ms right hold left `jab:upgrade:touch` open). A 700 ms left press opened the peek and also selected the
   card (a03).
3. **A long-press on a hand card is also a tap.** After the peek closes, the card stays lifted, with AIM and SPEND and
   the enemies' kill previews (t04, t05). Hangover stays selected with "Cannot play" (t03). The click-swallow in
   `usePeek` (`onClickCapture`) is not on the hand card.
4. **Touch has no peek on three kinds of card, and the mouse misses one of them.** A long-press on a Habit in play
   shows its tooltip only (t08). The window's chips open on `contextmenu` only. During a card's choice (a scry),
   `onPointerDown` returns early and a veil (`data-hand-veil`) covers the hand, so neither a long-press nor a
   right-click peeks the hand (t11, t12). The scry card itself peeks.
5. **Study jumps after the first upgrade.** The look gives way to the real screen. The grid scrolls back to the top
   and reorders (the upgraded card moves after Second Opinion), so a different card sits under the pointer (c05 →
   c06). A fast second click upgrades that card.
6. **U does not follow the mouse in the hand.** Hand faces register for focus only (`peek={false}`). Over a hovered
   hand card with nothing focused, U does nothing. After any hand card was clicked, U shows that card, not the one
   under the mouse (a04: hovering Shot of Rye, U showed Snoop). U on a focused card works (a05).
7. **Rest's look hides your HP.** The scene drops the top bar and shows "+21" with no "47 → 68 of 70" (c02, t14). It
   has no LOOKING mark, unlike Study and the Fence. Its line, "I slept on the cot under the map…", is in the past tense
   before you rest.
8. **The peek's title symbol is a blank black card.** The upgrade glyph's arrow is a cut drawn in `--cut`, which the
   paper panel does not set (a09c-sym). The ALREADY tick and the NO UPGRADE cross draw fine.
9. **A cost change is hard to see, and the peek is smaller than what it covers.** Case File+ and Bluff+ (1 → 0)
   show the struck 1 at about 8 px between the badge and the name (a07c-cost, b13). Over a reward or the Fence, the
   peek's face (text about 13 px) is smaller than the card it covers (about 20 px), and it hides that card, so the two
   faces can't be read side by side (b02).
10. **A long-press on a Fence ware also shows its BUY tooltip.** `tips.clear()` runs before the tooltip's own timer
    fires, so "BUY BLUFF" stays over the counter while the peek is open (t19).
11. **A closed day has no look.** The lamp and Sorkin's sign only light up (b20). Until a case closes you can't see
    Study's list. The deck drawer's peek shows each card's upgrade, so the information is reachable one card at a
    time (the builder's open item).

Seen in passing, not part of this change: the office's tags (STUDY 2, DECK, CASE FILE) sit below their hotspots, so
a click on a tag does nothing. Study's third row is cut at 900 px with no scroll cue (c04). A Study tooltip stays put
after the grid scrolls (c05). The "Days off are earned" note is clipped at 1024 (t28). The test hook
`load({newRun})` accepts a difficulty core does not know ("normal"), and the run's HP then reads NaN.
