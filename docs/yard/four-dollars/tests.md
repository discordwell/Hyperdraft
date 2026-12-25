# What Harrow's tests have to keep

Written 25 December 2026, before the tests are cleaned. The owner, that day: "If you've been writing a lot of slop tests for these games then it's probably worth cleaning them." (BRIEF 5.163)

This page lists what a test has to protect: the promises of the game, the owner's rulings, and the faults somebody really met. A test that protects none of them can go. Nothing had been taken out when this was written.

Paths are short. `client/` is `yard/packages/client/test/`, `noir/` is `yard/packages/content-noir/test/`, `game/` is `yard/games/four-dollars/test/`, `sim/` and `protocol/` are the `test/` folders of those two packages. The ending `.test.ts` is left out. All dates are December 2026. C1 to C11 are the tests for a whole class, further down.

## 1. The promises of the game

- **P1. What the page foretells is what happens.** In the rules: `protocol/truth/plan`, `landing`, `properties` and `just-in`, over random fights of Harrow's. On the page: `client/truth/held`, `client/encounter/truth`, `client/encounter/announced`. To be made one: C1, C2.
- **P2. The same seed gives the same run, from any save on.** `sim/tier0`, which plays Harrow itself with choices drawn at random.
- **P3. A step never changes what it was given.** `sim/tier0` and `sim/never-changed`, on frozen states. `noir/verify/break` says it once more.
- **P4. A saved run opens, and a kept one.** `client/shared/old-saves`, `client/shared/save.soak`, `client/shared/kept`. C7.
- **P5. No run stands still.** There is always a move to make (`sim/tier0`), every case opens and plays on (`noir/opens`), a turn has an end (`noir/plays`), and the turn can be ended under every witness (`noir/witnesses`). `pnpm yard playable` plays whole runs and is no test.
- **P6. A click never spends.** `client/encounter/raised-play`, `drag` and `drag-touch`; in a browser `client`'s `e2e/hand.spec.ts`.
- **P7. UNDO brings back what was.** `client/shared/undo-far.soak` on Regular, `client/shared/undo-stops.soak` and `undo.soak` on Hard. C6.
- **P8. Everything that can be done can be reached by hand, by finger and by key.** `client/shared/controls` (each legal move has exactly one control), `client/shared/tip-touch`, `client/encounter/endturn-keys`, `client/run/page-keys`.
- **P9. No page has a dead end.** `client/run/day-case` and `client/run/forced-day`; the reward with nothing to press in `noir/verify-4a/relics` ("no soft-lock").
- **P10. What is hidden is not told.** `noir/hidden-moves`, `client/shared/preview`, `noir/verify/scry-hidden`, `protocol/truth/sample`.

## 2. What the owner ruled

The number is the section of `docs/yard/BRIEF.md` where the words stand whole.

**The case and the fight**

- **R1.** 1.4: the symbols are matched "in the right order"; "Elite encounters: defeat the elite and also resolve the symbols." `noir/verify/case`, `noir/content` (rule 183).
- **R2.** 5.4: "I don't want a timer." An empty board costs nothing, no turn number stands where a player looks. `noir/forecast`, `client/run/no-turns`.
- **R3.** 5.4: "you can pass just by fighting"; "more or harder enemies show up". `noir/verify/case`.
- **R4.** 5.8: "when you defeat the current enemy and new enemies come in, they should not attack right away." `noir/verify/waves`, `protocol/truth/just-in`.
- **R5.** 5.10: "Why not just let Mean Drunk scale indefinitely?" No cap that is there only for safety. `noir/cards-bruiser-grifter` (Mean Drunk), `noir/relics-a` (Lead Pipe), `client/encounter/teeth`, `noir/content-plan` (a spend that lasts comes only from what is rare).
- **R6.** 5.13, on one man who calls two: "it doesn't have to be a test-enforced rule". So its test is gone.
- **R7.** 5.50: "Things that promise firing twice should, if the first fire would mine the ore out, fire after that as well." `noir/verify/reaim-70`.
- **R8.** 5.160: nothing that is kept past a fight gets better by staying in a fight that is won. "this leads to optimal play being unfun where people cycle through their decks to pick the right card." `noir/staying`.
- **R9.** 5.111: a pair that breaks the game stays as strong as it is, and its halves are met far apart. `noir/relics-later`.
- **R10.** 5.104: "it would be nice to be able to avoid taking them if we desire." Whatever has a price can be left. `noir/refusable`, `client/run/leave-relics`.
- **R11.** 5.19: one tuning; a starting card's upgrade does not double it; a hard fight pays one choice of cards and not two. `noir/dial`, `sim/elite-take`, `client/run/variants`.

**Drinking and scry**

- **R12.** 5.3: 20 in 100 to miss from 3 drinks on, dead symbols from 4, and so on by turns; "You refuse to drink any more once you've hit ten." Play now, pay later. `noir/drunk`, `client/encounter/drink-truth`.
- **R13.** 5.12: scry stacks. "scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I scry 3 again, then I should actually see 5 cards". A pile that is too small forces a shuffle. Cards laid to be spent stay where they lie. `noir/verify/drink-scry-pairs`, `client/encounter/scry-panel`, `client/shared/staging-choices`.
- **R14.** 5.68: "show the next X cards and let you sort them". `noir/verify/look-shared`.
- **R15.** 5.57: "an artifact that makes it so that every time you drink you scry 2". `noir/relics-a` (Corner Booth), `client/shared/preview-drink-scry`.

**Looking before one acts**

- **R16.** 5.9 and 5.55: a right click shows the upgraded card; Study, the shop and Rest can be looked at and left again. `client/run/read-by-eye`, `client/shared/explain`.
- **R17.** 5.87: such games are better "when they give precise combat calculations and let you undo". The tests of P1 and P7.
- **R18.** 5.145: "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should also let you undo shopping decisions and choices when you haven't moved on yet". `client/shared/undo-far.soak`, `client/shared/undo-stops.soak`, `client/stage/goes-back`, `client/run/undo-page`.
- **R19.** 5.99: a card is picked up by a click and can be put back; it is played only by carrying it out or by a second press on its target. `client/encounter/raised-play`, `client/encounter/drag`.
- **R20.** 5.99: the odd rule of a room is explained as it begins. `client/encounter/rule-slip`, `client/encounter/icons`.
- **R21.** 5.148: what is picked up shows every place that takes it, and its own middle decides where it lies. `client/encounter/places`, `client/encounter/carry`.
- **R22.** Of every game: the page never chooses for the player. Where a symbol goes is his to say. The words stand in `src/shared/session/first.ts`. `client/encounter/first-step`.
- **R23.** 5.138: "sometimes when you're taking a card, you have to decide on the map." The same four signs in the corner of every page; the map can be opened while one chooses. `client/run/corner`, `client/run/on-offer`, `noir/ahead-hints`.

**Words and signs**

- **R24.** 5.129: "an icon with numbers is all you need"; "icons + damage numbers + hover explanation + wiki". `client/encounter/icons`, `client/run/map-words`, `client/encounter/rail`.
- **R25.** 5.56: explanations on demand, held by a right click, one inside another. `client/shared/explain`, `client/shared/tip-touch`.
- **R26.** 5.15: every enemy shows its pattern under the pointer and in the wiki. `client/encounter/patterns`.
- **R27.** 5.143: "Little + next to the card title!"; every name can be looked up. `client/shared/card-names`, `client/run/names-lead`, `client/shared/wiki`.
- **R28.** 5.14: rarity shows on the card's border. `client/shared/theme`, `client/shared/contrast`.
- **R29.** 5.1: "It doesn't need to say 'The CASE'"; "I like the more stylised End Turn banner and 3/3". `client/encounter/skin-b`.
- **R30.** 5.63: the title is "Harrow, 1931", and 1931 is the only year spoken; the hook is told in every run in one line. `game/title`, `client/run/hook`, `client/run/her-mark`, `client/run/intro-version`.
- **R31.** 5.65: "I don't think we need a test for spoken line dates; this seems a bit like unproductive harness creep." So no test counts or bans words: the word bans are gone, and the word budgets of the story's tests are gone with them; `client/run/set-words` can go.
- **R32.** 24 December: three sizes of text in Settings, and at the largest nothing lies over a number. The words stand in `src/shared/theme/text.ts`. `client/shared/text`.
- **R33.** 24 December: a sign is found in the wiki by how it looks. `client/shared/wiki-looks`. The words also stand in `games/four-dollars/wiki/looks.ts`.

**The run, the stage, the page**

- **R34.** 5.14: between two acts he heals and there is a scene; never "straight into a battle". `client/run/seam`, `noir/acts-2-3`.
- **R35.** 5.14: the last ritual is built from what the run gathered; what an optional step asks always pays; every new enemy looks like himself. `noir/house`, `noir/lints` (optionalPays), `client/encounter/optional-pays`, `client/assets/one-face`, `client/shared/casting`.
- **R36.** 5.14: draining water does not hurt you, it hurts them. `noir/flood`.
- **R37.** 5.16 and 5.99: a blow reaches the man it hits, in the round, and he is seen to be hit. `client/stage/reach`, `fists`, `his-blows`. C9.
- **R38.** 5.13: a new window size "just kind of awkwardly pops in". `client/stage/relayout`.
- **R39.** 5.4: "the characters will need to change their positions relative to what they're doing"; what a room does comes from its place in the picture. `client/stage/staging`, `noir/room-spots`.
- **R40.** 5.13: what players do is recorded and can be switched off. `client/shared/runlog`.
- **R41.** 5.120: the hand and every list of cards can be read, and the card under the pointer stays under it. `client/encounter/hand-room`.
- **R42.** 5.147: Regular, Hard and Tutorial on the title, one press each; runs are kept "locally but only on demand". `client/run/title`, `client/shared/kept`.
- **R43.** 5.1: rain "for scenes where it's raining", not all the time. `client/audio/files`.
- **R44.** 5.159: no kettles. `game/no-kettles`; what waits for a new painting is held back by `client/assets/held`.
- **R45.** 24 December: each boss can be opened by a door of his own, and the saved run is untouched. The words stand in `src/run/boss-doors.ts`. `client/run/boss-doors`.
- **R46.** 5.144: "the leash look is a bit too annoying". A plain arrow, and nobody meets an older drawing while the new one loads. `client/stage/outline`.
- **R47.** 22 December: "UNDO as a word" and "Command+Z". Both stand in the code. `client/encounter/undo-keys`.

## 3. The faults somebody met

One line for each kind. Where many tests show one kind, the class test that takes their place is named.

**The page said something else than what happened** (C1, C2)

- **B1.** 4 Dec. With a card laid that calls Big Sal in, the heart showed 3 and the turn took 15; a pitch that closed the case still showed bites. `client/encounter/truth`, `protocol/truth/plan`.
- **B2.** 3 Dec. Behind the next turn's new signs END TURN lost what was coming ("SHOWN THREATS ONLY"). `client/shared/preview`.
- **B3.** 4 to 24 Dec. A card held over somebody said the wrong thing: who comes in though the blow closed the case, a swing struck out that nothing stopped, two men's health falling for a card that hits one. `client/encounter/aim-truth`, `over-the-box`, `client/truth/held`, `protocol/truth/clear`.
- **B4.** 4, 23 and 25 Dec. The wild under the slots was promised and not given ("Nothing you spent fits a step, so you get a wild"), or counted where it never comes ("5 of 4 for a wild"). `client/encounter/floor-truth`, `waste`, `wild-row`.
- **B5.** 24 Dec. The sign for later was not what came: a meter promised three boxes at the Women at the Gate, a grey 14 at Major Farrell was a 29. `client/encounter/meter-truth`, `next-number`.
- **B6.** 23 and 24 Dec. The number over a man was not his blow: 12 and it took 18, 26 twice with nothing said the turn before, a move he no longer made. `noir/act2-fights`, `noir/act3-fights`, `noir/on-the-case`. C4.
- **B7.** 24 Dec. The cards and numbers of the Other Mr. Sloane were not those he then played. `client/encounter/his-cards`.
- **B8.** 23 to 25 Dec. What a room does stood by END TURN on turns it did nothing, or was not said before it fell: the hook, the fire, the hatchet, Section Four's roof for 18. `client/encounter/hook-as-ends`, `fire-as-ends`, `gone-now`, `noir/forecast`.
- **B9.** 23 to 25 Dec. The button said CLOSE THE CASE and men still swung, 22 health at the Molly B.; what goes off as the last step fills did nothing. `client/encounter/told-true`, `noir/last-blows`.
- **B10.** 24 Dec. The button said END TURN while Mrs. Abernathy's hatchet was about to take the last man. `client/encounter/closes-then`.
- **B11.** 23 to 25 Dec. Men came in with no sign at a door, came at once where "at the end of the enemy turn" was said, or stood under two signs and were counted twice. `client/encounter/announced` is the test for the class; `comes-now` and one case of `noir/act1-b2-cases` beside it.
- **B12.** 25 Dec. With Smoked Glasses, which hide every move, an upgraded Telegraphed told the coming blow ("Gain 14 Block"). Six cards did. `noir/hidden-moves` is the test for the class.
- **B13.** 20 to 24 Dec. A card in the hand said another number than it did: 3 three times and 4, 1, 1 landed; "Fill -2". `protocol/truth/properties`, `noir/any-symbol-on-him`. C3.
- **B14.** 23 and 24 Dec. What the page counts while it plays a turn ended elsewhere than the rules did (drunk from the start, crates one too high). `client/shared/folds`; the class is in `sim/tier0`.
- **B15.** 4 Dec. An enemy nobody had seen was called "Enemy 3", and held symbols did not fly. `client/encounter/waves-held`.
- **B16.** 3 Dec. After a Rest the board already showed the next day. `client/run/rest-tile`, `client/shared/replay-screens`.
- **B17.** 4 to 23 Dec. A lead's last day was told differently in two places ("open until day 12" and 11); what a lead pays was not what its case paid. `client/run/lead-days`, `noir/tier2/lead-last-day`, `noir/board-data`, `noir/board-truth`.
- **B18.** 9 to 25 Dec. The receipt or the page of a kept run told wrong sums or left things out: exhibits, dice counted twice, money that changed hands inside a fight (+14 for +44), what a caller was answered. `client/run/receipt-exhibit`, `receipt-optional`, `client/shared/kept`.
- **B19.** 4 to 24 Dec. A step's pay was not all drawn, or read as something else (two cards to take as two cards made better); two ways of ending a case read alike; what closing it by fighting sets off was not said. `client/encounter/band`, `optional-pays`, `pays-list`.
- **B20.** 23 to 25 Dec. A card that could fill a step stayed dark, or "no step left takes key" stood under a step that asked for keys. `client/encounter/serves`, `clip`.
- **B21.** 24 Dec. A sign over somebody meant nothing or the wrong thing: a clock for a call that brings nobody, a barred pencil with 0, no sign at all. `client/encounter/chips`.
- **B22.** 23 Dec. Something stood there that nothing used, or nothing said why: the chain between two cards, a card that says it draws and draws nothing. `client/encounter/pairs`, `stays-here`.
- **B23.** 24 Dec. Seven of the wiki's answers were true on Regular alone. `game/wiki-questions`, which plays each answer on both, `client/shared/wiki-signs`, `client/shared/wiki-undo`.
- **B24.** 4 to 24 Dec. A card or a relic did not do what its words say: "Can never be removed" and the hatchet removed it, Block given before anybody swings, "a card you draw" for one that was not drawn, a trigger that read the hand before the one ahead of it had drawn. `noir/jobs`, `noir/relics-a`, `noir/relics-b`, `noir/witnesses`, `noir/verify-4a/order` (D1), `noir/cards-scholar-bridges` (Double Shift), `noir/favors`. C3.
- **B25.** 22 to 24 Dec. A room did something else than its sentence: one goon down closed the fire, the man at the back of the line hit, a turn took 46 of 61 health because his Grit counted in your cards' blows. `noir/lead-jobs`, `noir/act1-fights`, `act2-fights`, `act3-fights`, `act3-hard`, `noir/answer`, `noir/asks`. C4.

**A press did what was not meant, or nothing**

- **B26.** 22 to 24 Dec. A click through the pictures took an answer or ended the first turn; an answer slid under the hand and was taken; a press on something that stood lit did nothing. `client/shared/aim`.
- **B27.** 22 to 24 Dec. The neighbour of the card one meant was taken: the hand closed up between press and release, the ones left slid under the second tap. `client/encounter/drag`, `hand-room`, `client/run/first-of-two`. C5.
- **B28.** 23 and 24 Dec. A card let go went somewhere else: where the pointer was and not where the card lay, to another step, into the air at Escape; one stood on the page twice. `client/encounter/places`, `first-step`, `drag-touch`, `scry-tray`, `scry-panel`. C5.
- **B29.** 22 Dec. A click on a man opened his panel instead of taking the raised card. `client/encounter/raised-play`.
- **B30.** 3 and 6 Dec. The E key went past the warning before a turn that kills, or could never end one. 24 Dec: keys worked under an open page or a held card. `client/encounter/endturn-keys`, `client/run/page-keys`.
- **B31.** 22 Dec. Command+Z did nothing. `client/encounter/undo-keys`.
- **B32.** 22 Dec. Two quick presses for a paid step counted as one. `client/encounter/paid-step`.
- **B33.** 22 and 24 Dec. What lay over or under took the press: a man at the window the buttons above him, the closing map a card. `client/encounter/standers`, `client/run/beside`.
- **B34.** 22 Dec. A stray press in the shop bought at once and took the day. `client/shared/controls`.
- **B35.** 24 Dec. By finger: a sign held told nothing, and as the finger lifted a case began or $60 were gone. `client/shared/tip-touch`, `client/run/holds-say`.
- **B36.** 24 Dec. The first press of all made no sound. `client/run/door-press`, `client/encounter/first-lift`.

**UNDO** (C6)

- **B37.** 24 Dec. UNDO passed over a card that had just been laid; was refused on Hard as long as Big Sal's lead hung on the map; had forgotten everything when the page was opened again, or a new build came. `client/shared/undo-laid`, `undo-leads`, `undo-stops.soak`, `client/run/undo-page`, `client/shared/old-saves`.
- **B38.** 25 Dec. UNDO from a case with an odd rule into one without blanked the page. `client/encounter/rule-slip` ("the way back from a case with an odd rule").

**A page over another, a page gone** (C8)

- **B39.** 24 Dec. The study stood under the shop for good; the foes hit on under the open map. 19 Dec: a phone turned upright lost the page. `client/run/laid`, `client/shared/stands-still`, `client/shared/ask-over`.
- **B40.** 3 Dec. A fight with one column less blanked the page. 24 Dec: a note that had room and then had none took the page down. `client/shared/hooks-order`, `client/run/note-place`.

**No way on**

- **B41.** 22 and 23 Dec. A day with nothing to press: the last boss with no morning, a map on a day with no lead and no day off, a flat blue page behind the padlocked books. `client/run/day-case`, `client/run/forced-day`.
- **B42.** 4 and 22 Dec. A case that was closed as it opened, by a gift at its start or because nobody was there, and a reward with nothing to press. `noir/opens`, `noir/verify-4a/relics`, `noir/act2-fights`.
- **B43.** 22 Dec. The boss lay beaten and his testimony was still to be read; everybody beaten and nothing that hurts, ninety turns long; a box no deck could open. `noir/his-fall`, `noir/house`, `noir/act2-fights`.
- **B44.** 3 and 23 Dec. A turn with no end: cards that draw each other for nothing. `noir/plays`, `noir/lints` (lint 12).
- **B45.** 22 Dec. A man beaten on day 3 stood on the map again on day 10, in the place of a lead that could be followed. `noir/deal`.

**Saves** (C7)

- **B46.** 8 to 24 Dec. A run of an older build was refused though it could go on, or opened and broke later ("unknown lead", "unknown relic"). `client/shared/old-saves`, `client/run/old-build-save`, `noir/tunings`.
- **B47.** 19 Dec. A second tab wrote its older run over the newer one. 23 Dec: a tab left open began every new run on its old build. `client/shared/lifecycle`, `client/shared/newest`.
- **B48.** 3 Dec. AGAIN lost the run just ended; a run given up dealt the same first fight again. `client/shared/store`, `client/run/account`.
- **B49.** 24 Dec. The page loaded again in the lesson had forgotten it. After the first boss CONTINUE said DAY 1, 70/70, and he believed the act was lost. `client/run/lesson`, `client/run/title`.
- **B50.** 23 and 24 Dec. After the end nobody was there to tell the next run, and after a win on Regular the lit press was REGULAR again. `client/run/ending`, `client/run/witnesses`, `client/run/title`.
- **B51.** 8 Dec. What the page remembered of the last fight's enemies was used in the next. `client/shared/enemy-memory`.
- **B52.** 8 Dec. Runs were sent with recording switched off. `client/shared/runlog`.

**A slow line**

- **B53.** 22 to 25 Dec. The page stood empty for 15 seconds, white cards in the shop, other people than the ones in the fight, a blur. `client/shared/ahead` (what is asked for and when), `tables`, `cuts`, `client/run/door`, `hold`, `page-needs`, `opening-first`, `small-copy`, `client/stage/outline`.
- **B54.** 23 and 24 Dec. A picture answered with an error was never asked for again; one was asked of the wrong server. `client/shared/retry`, `client/shared/addresses`, `client/assets/paintings-by-content`.
- **B55.** 23 and 24 Dec. The first blow stood still for up to 650 ms, the first card lifted for five frames, the first fight had no music. `client/stage/marks-batch`, `client/encounter/first-lift`, `client/audio/lean`.
- **B56.** 7 Dec. Signs stood 2 to 4 px off from one load to the next, for a font came late. `client/shared/fonts`.

**Things lying on each other or outside the page**

- **B57.** 3 to 25 Dec. Words, signs, bars and heads over one another, a card or a press cut off by the window, most of them on a phone. Some twenty files, each with the rooms where it was seen: `client/encounter/phone-boxes`, `rule-slip`, `line-tail`, `names-apart`, `crowd-plate`, `many-slots`, `found-slips`, `both-ticket`, `play-point`, `room-frame`, `fit`, `demo-card`, `client/run/note-place`, `hub-phone`, `face-scale`, `client/shared/layout`, `encounter-phone`, `run-phone`, `client/stage/inside-picture`, `shade`, `client/run/hub-city`, `room9`, `client/encounter/beaten-bar`, `verify-b`. C10.
- **B58.** 22 Dec. A window of 1728 by 934 had a dark band at each side; one 720 high was clipped. `client/shared/forms`, `client/shared/layout`.
- **B59.** 4 to 6 Dec. Numbers and frames too pale to read or not to be told apart. `client/shared/contrast`.

**The stage**

- **B60.** 7, 24 and 25 Dec. A blow stopped short of the man, struck nobody, or some 90 blows a run were struck by nobody; the Smoking Gun was a run and a punch. `client/stage/fists`, `reach`, `his-blows`, `dash`, `gestures`. C9.
- **B61.** 7 to 25 Dec. People slid, leapt, shrank, stood back to front or died twice. `client/stage/director`, `motion`, `next-man`, `crossing`, `late-fall`, `at-rest`, `relayout`, `actor-masks`, `plate`, `client/run/after-fight`, `client/stage/stage`. C9.
- **B62.** 22 to 24 Dec. Somebody stood there as another thing: a bear drawn on paper, the landlady a paper doll, a crawler seven times too long. `client/stage/beasts`, `figure-in`, `bodies`, `things`, `client/assets/arrived`, `client/stage/wading`.
- **B63.** 22 to 24 Dec. What had just happened could not be read: the numbers of three quick blows over each other, a hard blow's number over the next man's warning, three friends' lines at once. `client/encounter/fx`, `client/shared/presented-stage`.
- **B64.** 24 Dec. The boss's entrance was squeezed into the reward before it, or did not come after a reload. `client/encounter/boss-comes`.
- **B65.** 24 Dec. Keepsakes lit one after another held the game for 40 to 70 seconds a run. `client/shared/flashes`.

**Names, words, story, sound**

- **B66.** 3 to 23 Dec. The game's own ids on the page ("Ashworth_at_the_top", "nell"), "A Usher", a rule's number. `client/shared/names`, `flags`, `client/encounter/rewrite-words`, `why`. C11.
- **B67.** 12 to 24 Dec. A name led nowhere: four black tiles after a lost run, two faces on the map, a fight the wiki did not know, a casebook that opened on a log. `client/run/over-tiles`, `names-lead`, `casebook`, `client/shared/wiki`.
- **B68.** 22 and 23 Dec. A case ended with no word and no picture; what the torn letter said was never told; Strand said the same line twice; money lent to Rosa was never spoken of again; "All your health back" at 70 of 70; an answer to a caller that brought nothing in half the runs. `client/run/telling`, `found`, `witnesses`, `noir/callers`, `noir/act2-callers`, `noir/act3-callers`, `client/run/hindsight`, `client/run/kit`.
- **B69.** 5 to 24 Dec. A clock ticked at every turn, rain in a dry office, the fall heard before the man lay there, five cards as one sound. `client/audio/cues`, `files`, `pages`, `mixer`.

## 4. What stays whatever else goes

- `noir/verify/case`, `noir/verify/cellar`, `noir/verify/drink-scry-pairs` and `client/encounter/waves-held`. Since `packages/mechanics` was cleaned they alone hold two rulings of the maintainer's and one change:
  - Rulings 10 and 16 (4 December): "symbols are held only on a turn when no open step takes any symbol at all (the open beat has only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
  - Drunk no longer lowers the spend limit: "rule 84 retired: spend limit 2 at Drunk 2, 3 and 4".
- `noir/last-blows` and `client/encounter/told-true`: whether a man still swings as the case closes. The fault that cost the most trust.
- `sim/tier0` and `sim/never-changed` play Harrow and hold P2, P3 and half of P5. They belong to another package; whoever cleans that one has to know it.

Every sentence of the owner's that a test quotes was looked up by a script: all stand in `docs/yard` too. Three of his rulings (R22, R32, R45) stood in a test in other words and nowhere else with his name; they stand in the code now.

## 5. One test for a class

Each goes in at the door the player uses. C3 and C4 stand since 25 December, 15:20; of the others none is written yet, unless it says so. "In place of" is a proposal: read each file for a line of section 2 or 3 it alone holds before it goes. Times have to be measured; the whole suite has two minutes.

- **C1. A card held says what letting it go does.** Stands: `client/truth/held`, on nine seeds and twelve hands. Widen it to one hand of every case on both settings; the hunt beside it (`client/test/truth/hunt.ts`) holds about 90 cards a second. Door: the page's session, `previewPlay` against the step. In place of `aim-truth`, `over-the-box` (its boxes stay), `floor-truth`, `waste`, `preview-beats`, `drink-truth`.
- **C2. What stands on the fight's page before END TURN is what the turn does.** To write, in the walk of `client/encounter/announced`, which already draws the page of every case on both settings and reads it. `announced` alone takes 115 seconds, so the walk is cut first: fewer turns, and a part of the cases for each setting. It reads there the heart, each man's number and next number, the meter's dashed boxes, the room's word and the button's words, and then ends the turn. In place of `meter-truth`, `next-number`, `his-cards` (its numbers), `comes-now`, `gone-now`, `hook-as-ends`, `fire-as-ends`, `closes-then`, and most of `client/encounter/truth`.
- **C3. Every card and every relic, both faces, played and spent in a real fight, does what its words say.** Stands: `noir/every-card`, from the pack's own list, so that a new card needs no test. Door: the hand's text, then the step; for a relic or a Habit five turns in a room where everything it can wait for happens. Seen red with the fault planted in it: a Block one less than said, a drink nothing hears, a card that does not come back to the hand, `Spent:` words that do nothing. In place of the `cards-*` files, `relics-a`, `relics-b`, `verify-4a/cards`, `rares`, `relics`, `pairings`, `verify/samples`, `verify/vocab`, `upgrades-do`: about 6,500 lines, most of them one test a card with its number of that day. The cards of B13 and B24, R5 and R15 stay by name, in `noir/by-name`.
- **C4. Every case, both settings: it opens, the blow shown is the blow that lands, it can be closed.** Stands: `noir/opens`, which plays each case to its end with a plain deck. Seen red with the fault planted in it: somebody who swings on turn 1, a sum that is one more than the blow, a step that asks for 900, a case whose steps are full as it opens. In place of `act1-b2-cases`, `act1-b3-cases`, `act1-proof-cases`, `act1-enemies-spine`, `act1-leads`, `act3`, `acts-2-3`, `verify-4a/enemies`, `content`'s tables of health. A room's own sentence (B25) stays, one test a room at most, in `act1-fights`, `act2-fights`, `act3-fights`.
- **C5. The card one touches is the card one gets, and it lies where its middle is.** To write once over mouse and finger, a hand of five and of ten, the hand moving and at rest. Door: the press and the move events, as `drag-touch` sends them. In place of the single cases in `drag`, `drag-touch`, `scry-tray`, `scry-panel`, `first-of-two`, `carry`.
- **C6. UNDO there and back.** Stands: the three soaks. One seed on each setting, short, with the page opened again on the way, a card laid, a caller answered and something bought. In place of `undo-laid`, `undo-leads`, `undo.soak` and most of `undo-page`.
- **C7. Every save ever kept opens and plays on, or is refused in words.** Stands: `client/shared/old-saves`. One table of files, one test. In place of `old-build-save`, `save`, `save-format`, the saves in `noir/tunings`.
- **C8. Whatever is opened over a page leaves the page as it was.** To write: map, deck, casebook, wiki, menu and the ask to turn the phone, over the office, the shop, a reward and the foes' turn. In place of `laid`, `beside`, `stands-still`, `ask-over`, `page-keys`, half of `corner`.
- **C9. Every blow of a fight has a man behind it, meets the man it is for, and nobody jumps.** Stands: `client/stage/his-blows` and `fists`. One film without a browser over a fight of each act, asked three things in every frame. In place of `reach`, `dash`, `gestures`, `crossing`, `returns`, `late-fall`, and most of `motion` (1,276 lines), `director` and `paintings`, whose tests mostly hold the pixels and milliseconds of one day.
- **C10. Nothing lies on what one reads or presses, and nothing is cut off.** No unit test: one question to every page in the browser, in `pnpm yard playable`, at 1440 by 900, 1280 by 720 and 844 by 390. The tool belongs to the trunk, so it is asked of the trunk. When it stands, all of B57 goes. Until then `phone-boxes`, `rule-slip` and `encounter-phone` stay, where most of what players met is, and the others only for a fault these three do not show.
- **C11. No id, no rule number and no "A Usher" in anything the page or the log prints.** To write in the walk of C2, over the same pages. In place of `names`, `flags`, `rewrite-words`, `why` (its words).

Two that stand and only have to get shorter: `client/encounter/announced` for who comes in (B11), `client/shared/controls` for what can be reached (P8).

## 6. What nobody runs, and what runs for nobody

- `games/four-dollars/bible/told.test.ts` is in no project of `vitest.config.ts`, so no run of the suite takes it in.
- `games/four-dollars/art/art.test.ts` (1,605 lines) and `asks.test.ts` run only when asked for by their own config. They hold how pictures were ordered in the first week of December.
- `noir/summons` (R6), the word scans (R31), `noir/odds`, and the figures of health and damage in `noir/content` and `noir/verify-4a/enemies` hold numbers that are tuned.
- `client/stage/resolution`, `turn-length`, `title-night` hold how something was built. (`client/shared/facts`, `client/shared/reference` and the tests of the painting tools are gone.)

## 7. Red as it stands

Seven tests and one file that does not load, on 25 December at ad3c6bd24a. Each is mended or goes, none is left red.

The game moved on and the test did not, as far as can be seen from here:

- `client/shared/wiki-looks`: a look in seven words where five are allowed. Counting words is no test (R31).
- `client/shared/wiki`, two tests: twelve cards with no page, and the signs in the corner.
- `game/events`, two tests: the wiki's list has the cases in it now; what the sealed letter costs.
- `core/determinism`: a division each in `engine/damage.ts` and `run/door.ts` that does not go through `math.ts`. `core/manifest`: Harrow's names no recorded run any more.
- `games/four-dollars/art/art.test.ts` does not load ("no enemy augie_diver").

Red a day ago and green here: `phone-boxes`, `rule-slip`, `theme`, `old-saves`, `upgrades` (lint 13), the wiki's "hard-last".

## 8. What came in during the last hours

On 25 December, while this was written. All of it is a fault somebody met; new files first.

- New: `noir/hidden-moves` (B12), `noir/staying` (R8), `client/stage/his-blows` (B60, widened eight times since midnight).
- `client/encounter/told-true`: CLOSE THE CASE says on the button what the last blows cost (B9); what the cage at Down Number Nine will ask, and who comes home.
- `client/run/receipt-optional`: what steps paid on earlier turns is on the receipt (B18). `client/run/day-case`: the deck in the office holds no card a case has lent him. `wiki/plan-odds`: a rare that is left, and two relics kept apart, in the odds of a plan.
- `client/shared/kept`: money that changed hands inside a fight, what callers were answered, who came in later (B18).
- `client/encounter/rule-slip`: UNDO into a case with no odd rule (B38), and what the slip leaves out, said under the pointer.
- `client/stage/next-man`: whoever stands keeps his coat when the page is loaded again. `client/stage/director` and `motion`: he turns to the man he strikes.
- `client/encounter/serves` (B20), `wild-row` (B4), `drunk`, `phone-boxes`, `line-tail`, `client/shared/preview` (B12).
- `noir/act1-b2-cases`: the same men have one sign (B11). `noir/forecast`: a room that hurts says so a turn before (B8). `noir/witnesses`: who moves for one card more; Big Sal's dollars.
- `noir/act2-fights`, `act3-fights`, `relics-b`, `content`, `client/run/seam`: the second round on Hard (`hard-round-2.md`).
- Gone in the same hours: `client/encounter/closes-better`.
- After 08:00, the page's half. Each is a fault met in play, on film or by a reader, and keeps a test:
  - A room hurt him and nothing was seen or heard of it, or nothing marked him where he lay. B60, `client/stage/room-blows`.
  - What took a boss's last health was not seen to be a blow: he stood 400 px off and the boss sank. Between two blows he turned round half of the way home. B60, `client/stage/his-blows`.
  - A beat's painting covered the end of the turn, and a blow of 14 behind it was heard and never seen; on a phone a line came up over the man who struck. B63, `client/encounter/beat-paintings`.
  - From END TURN on the fire at Tar Street said 4, and 8 came off him. B8, `client/encounter/sign-as-ends`.
  - By thumb the next quick drag took the neighbour, for the hand and a scry's row closed up under it. B27, `client/encounter/thumb-row`.
  - The second of two taps picked up what lay under the finger on the page the first had opened. B26, `client/shared/aim`.
  - What a move takes off a step read as so much less to pay. B21, `client/encounter/chips`.
  - The Night Exchange's receipt said +12 and the purse had risen by 56. B18, `client/run/receipt-optional`.
  - A Rest heals 45 in 100, and from Act 2 on a closed case heals nothing: the act's card, the cot and the title say so. R34, `client/run/seam`, `client/run/rest-tile`, `client/run/title`.
- After 08:12, the rules' half. Each is a fault met in play or by the players' reading, and the test beside it stays:
  - Five cases gave more to whoever stayed in them once they were won: The Pot ($10 a turn), Dunphy's back room, The Funhouse, Around the Block, Five Chairs. With them a Quiet Job, whose whole fee came back once the man put down had got up again, and Down Number Nine, whose last men brought more health up with them. R8, `noir/staying`.
  - Kick Him When He's Down lost its two further hits when the first felled the man (R7), and a relic's damage was Soldier Dace's one hit of the turn, for a hit is an attack's in every fight. `noir/verify/break`.
  - Voorhees was Shaken, his sign said 31, and 20 landed: a room's sign says the blow that lands. The Last Rally, Benny's Envelope and The Undertaker hit on Hard for a card you play, and that card says so first. B6, B8, `noir/strikes`.
  - Fingers Farrow's number for the turn after counted a card he had yet to take. B5, `client/encounter/next-number`.
  - From Act 2 on a closed case heals nothing on Regular either, and a Rest heals 45 in 100 on both: the wiki's answers say so. B23, `game/wiki-questions`.
- Still to come from the open list: a test that the card one touches is the card one gets by thumb (`client/encounter/thumb-row`, B27, belongs to C5), and whatever the last lines bring.

## 9. The suite as it stands

Measured on 25 December 2026, 07:31 to 07:56, at 8ee0535179, on one worker of eight cores with two test processes, in fourteen pieces one after another. The worker was not idle: its load was 7 to 14 all the while. On a quiet one the same suite took a little over eleven minutes the evening before.

| | Files | Tests as run | Lines | Minutes |
|---|---|---|---|---|
| `packages/client/test` | 233 | 3,154 | 31,614 | 14.4 |
| `packages/content-noir/test` | 93 | 3,319 | 25,687 | 5.6, with the next |
| `games/four-dollars` (`test`, `art`, `bible`) | 11 | 243 | 2,828 | |
| **All** | **337** | **6,716** | **60,129** | **20** |

Beside them stand about 5,300 lines of helpers and fixtures that only tests use. Four tests more were skipped. The tests themselves take 25 minutes of one process, loading the files nine more.

The order for this pass speaks of 392 files and 80,000 lines. That is more than these three folders hold; with `packages/protocol/test` (53 files, 6,053 lines, 342 tests, 1.4 minutes), which plays on Harrow's cards, it is 390 files.

The twenty slowest files take 18 of the 25 minutes:

| | Seconds | Tests |
|---|---|---|
| `client/shared/undo-far.soak` | 137 | 2 |
| `client/encounter/announced` | 115 | 1 |
| `noir/upgrades` | 99 | 224 |
| `noir/verify-4a/enemies` | 95 | 17 |
| `game/run-plan` | 80 | 7 |
| `client/run/corner` | 79 | 7 |
| `client/shared/wiki` | 75 | 16 |
| `client/shared/replay.soak` | 69 | 2 |
| `client/shared/controls` | 52 | 1 |
| `client/encounter/rule-slip` | 34 | 50 |
| `client/encounter/icons` | 32 | 14 |
| `client/shared/card-names` | 28 | 10 |
| `client/stage/bodies` | 25 | 1,275 |
| `client/encounter/places` | 25 | 5 |
| `client/shared/undo-stops.soak` | 24 | 1 |
| `noir/act1-enemies-spine` | 23 | 57 |
| `noir/act1-leads` | 23 | 143 |
| `client/encounter/first-lift` | 22 | 21 |
| `client/encounter/first-step` | 21 | 10 |
| `noir/lints` | 18 | 50 |

Six of them hold a promise and have to get short, not go: `undo-far.soak`, `announced`, `replay.soak`, `controls`, `places`, `undo-stops.soak`.

## 10. Files this page does not name

No fault somebody met, no ruling and no promise was found that one of these alone holds. The cleaning can begin with them: read the head of each once, and what turns up gets a line above.

- `client/`, 25 files, 1,930 lines: in `assets` `catalog`; in `audio` `blows`, `cues.soak`; in `encounter` `bribe`, `card`, `hand`, `way-in`; in `run` `account.soak`, `calendar`, `card-room`, `named`; in `shared` `assets`, `blows`, `fold-statuses`, `opening`, `past`, `person-face`, `picture-sizes`, `reference`, `symbols`, `wiki-art`; in `stage` `acts-look`, `facing`, `marks`, `unmade`.
- `noir/`, 15 files, 2,373 lines: `card-close`, `cards-legwork-fixer`, `cards-neutral`, `city`, `cold-open`, `dealt`, `deck-kinds`, `examples`, `kit-use`, `lead-hooks`, `lessons`, `query`, `screen-parts`; in `verify-4a` `run`; in `verify` `symbols` (the order the symbols are listed in: gone).
- `game/`, 2 files, 125 lines: `hints`, `wiki-terms`.
