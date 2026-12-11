# T7 r1 p1: fixer

Stage T7 (the slice) of `beast`, round 1, part 1. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `b23743e62` with p0's uncommitted tree under mine. My changes are uncommitted, as the brief asks. Paths are from the
lane's `yard/` folder unless they start with `docs/` or `art-runs/`. Logs, the paint batch, probes and the gate's
verdicts are in my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r1/p1/fixer/`.

## In one line

The three lookers' findings are mended at their causes where the cause is this lane's: 30 mends, each with a test that
fails without it. The ones whose cause is the shell or the map's content are filed as asks. The gate blocks on the same
four checks as at p0, on the moment frames and the harder way alone, each waiting on a harness ask.

## The build to play

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The owner's play servers hold ports 4832
to 4850. The loops ran with `YARD_GFX_PORT=4951`.

## What was done

Each mend has a regression test. I broke each mend in place, ran its test red, and put it back (`mut.py` in my
scratch). Finding numbers are the lookers': R (looker-rules), S (looker-screen), F (first-timer).

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | F1, R3: a caged stand-in stands free | A stand-in has no caged pose, and the shell leans its idle for one | A shut cage (packet section 9: steel top and base, four bars, his pink tag) drawn over any caged figure whose `defeat` is not painted (`art.tsx` `cage`, `cagePainted`; `fight.tsx` `CageOver`) | fight.test "draws a shut cage over a caged thing whose caged pose is not painted, and none over one painted in its cage" |
| 2 | F2: one click in Nan's deck row deletes a card | Each card of the deck was the button that took it out | A click picks the card, and the take-out control takes it out; or the card is dragged onto that control. The gesture table drags (`views.tsx` `TakeOut`, `takeOutKey`; `gestures.tsx`; `shape.tsx` `DROP.takeOut`) | run-pages.test "takes a card of the deck out only once it is picked, or dragged onto the take-out control; no single click does" |
| 3 | S1, F3, R12: at 1024 by 768 a hand of six shows five spines | The shell fans at any overlap and hides a spine's name | The hand stands side by side at a smaller card, down to 96 px, before it fans, up to seven cards (`table.tsx` `handSlots`, `CARD_WHOLE_LEAST`, `HAND_WHOLE_MOST`). Past seven it fans, so nine names do not break the fight's word budget (`fight-hand-9` read over it on the first loop run). A hand of seven at 1024 still fans: ask T7-fan-names | fight.test "stands a hand of six side by side, every card whole and named, at <size>" |
| 4 | R6, S4: the dare slip runs under a plate at 1024 | The slip's spot was 96 px for a 119 px slip | His plate gives way so the slip keeps 124 px, and the slip is that wide (`table.tsx`, `pen.tsx` `DARE_W`) | fight.test "keeps an open dare's slip its whole width beside his plate, in a fight of three at <size>" |
| 5 | F6: a click on a thing does not aim a card | The figure's box was its tooltip only | With a card picked up, the figure is the button of its play, as the plate is (`fight.tsx` `FigureTip`) | fight.test "plays a picked-up card on the thing whose figure is clicked, as on its plate" |
| 6 | R5: no fight's way in or way out is on screen | The captions read a scene's `lines` and dropped `opening` and `close` | The way in opens the fight's captions, cut at its clauses to stand in twelve words (`dress.tsx` `FIGHT_LINES`, `captionsOf`); the way out is said over the reward page (`FIGHT_CLOSES`, `closing`; `engine.tsx` `BeastObs.wonLast`) | dress.test "open each room with its way in, said whole in its clauses, and keep its way out for the reward page"; run-pages.test "says the way out of the fight just won over its reward page" |
| 7 | R8, F5, S10: his lines in scenes carry no name | `scenePictures` dropped the name of a narrated line | His lines carry "The Beast" in scenes and at the ending; the Site's report stays unnamed (`views.tsx` `scenePictures`, `endingLines`) | run-pages.test "names the Beast on his own lines in a scene and at the ending, as every other speaker is named" |
| 8 | R9, F5, S10: every scene draws his figure alone | The stand-in panel drew the Beast for any scene | The stand-in draws who speaks before the fight beside him (Nan, Ruth, the Director's loudspeaker). The call scene draws its painting, the intro's third (`art.tsx` `person`, `presentIn`, `PAINTED_AS`) | look.test "draws in a scene's stand-in the people who speak in it, and the call as its painting" |
| 9 | R7: danger in his pink | `Count`'s `hot` used his chalk for a burst, a short push and panic | Danger is a hazard-yellow chip (the skin's `--hot`); his pink is kept for what he did (`pen.tsx` `DANGER`, `Count` `danger`; `fight.tsx` panic) | fight.test "draws a burst coming, the push that bursts and a thing's panic as hazard-yellow chips, not in his pink" |
| 10 | R10: "Night Guard and Night Guard" | `namesSaid` listed each name | Things of one name are counted once ("both Night Guards") (`pen.tsx`) | fight.test "names things of one name once, counted, in what the press will do" |
| 11 | R11, F8: one money, two names | The dare's words said gold | The dare says prize money, the bible's word (`mechanics/dare/index.ts` `MONEY`; `client/pen.tsx`). The chassis's "+10 gold" waits on ask T4-money-words | games/beast/test/dare.test "names the run's money as the bible does, prize money, in every word the dare says" |
| 12 | S2, R16a: Dead Air looks playable; scares labelled ATTACK | No look for a card never played; the core's type shown as the kind | Dead Air is drawn faded, outside any button, with why on its hover, wearing the empty ring of a move lost. A card's kind is said in the game's words: a scare (`fight.tsx` `DeadCard`; `table.tsx` `KIND_WORD`, `cardGlyph`) | fight.test "draws a card that can never be played faded, with why on its hover and a glyph of its own; a scare is a scare" |
| 13 | F7, R14: a hit rises or falls with no reason | The hit chip's tooltip said only the number | It says why from the statuses it counts by then: "It's Shaken, so it hits a quarter softer." or "It will be Riled 3 by then, so each hit lands 3 harder." The burst count says what the next burst costs (`table.tsx` `hitWhy`; `pen.tsx` `burstCostLine`) | fight.test "says on a hit's chip why it lands at its number: Shaken softer, Riled harder by then" |
| 14 | S7: the next card slides under the pointer | The hand closed up after each play | Each card keeps its slot through the turn (`fight.tsx` `keepPlaces`) | fight.test "keeps each hand card in its slot through the turn, a played card's slot left empty, and lays out a new turn afresh" |
| 15 | S18: with a save, the big disc says NEW RUN | The cover put NEW RUN on the disc always | With a run saved, the disc says CONTINUE and NEW RUN is the plain button (`cover.tsx`) | fight.test "puts the run a save holds on the cover's play disc, and a new run on a plain button beside it" |
| 16 | R13, S19b: the loss's picture contradicts its words | The ending drew his block, door open, for both endings | The lost ending stands over him locked in a cage, drawn in code until painted (`art.tsx` `lostPanel`, `ART.lost`) | fight.test "ends a lost run on him locked in his cell, and a won one on his block" |
| 17 | R16b, F11b: "Locked up: 9 cells" beside "13 subscribed" | Two counts of one thing | The ending says the bell's count, then the cells: "Locked up: 22, in 9 cells" (`views.tsx` `Caged`) | fight.test "says at the ending how many he locked up by the bell's own count, then in how many cells" |
| 18 | S6: a forfeit owed with nothing on screen | Nothing read the dare's run state | The bar between fights shows the forfeit owed, with when it lands on its hover (`views.tsx` `OwedItem`; `engine.tsx` `BeastObs.owed`) | run-pages.test "shows a forfeit owed in the bar between fights, and none when nothing is owed" |
| 19 | S14: a lone "Hold door" reads as a button | An order's words on a state | A lone setting is flat and says a state: "Stays open", "Will shut" (`pen.tsx` `ONE_DOOR_WORD`) | fight.test "draws one setting plain, with its reason behind a hover, when one is offered" |
| 20 | F10: what he cannot afford looks the same | A disabled button looked like the rest and takes no hover | Faded, with why behind a hover on it (`views.tsx` `CardButton`, `NotNow`) | run-pages.test "fades a card for sale he cannot afford, with why behind its hover, and leaves one he can as it is" |
| 21 | F9: "EVERYBOD / Y", "MEGAPHO / NE" in the shop | The Loud chip took a third of a 128 px face's title room | A face the shell draws narrow (under 136 px) off the hand says its Loud number in its text (`views.tsx` `small`, `NARROW_FACE`) | run-pages.test "draws a card for sale with its whole name: a narrow face off the hand leaves its Loud number to its text" |
| 22 | R2, S3: rules cut in the deck drawer and the take-out row | I Bet I Can's rules do not stand in a face under 120 px at any size the shell draws | Such a face draws its name, picture and glyph, with its rules behind its hover (`views.tsx` `SmallFace`) | run-pages.test "draws a narrow face off the hand with its name and its rules behind its hover, never its rules cut" |
| 23 | S8, F13: the play disc's tooltip shows the next turn and covers the pen | It read the newest turn and opened over the disc | It reads the turn on the page (`fight.tsx` `discTurn`) and opens over the pen's plate (`pen.tsx` `discTipAnchor`) | fight.test "names the play disc by the turn the page shows while the press plays out, not the next one" |
| 24 | S5: a Rest passed with no page | Only a travel the player chose was read for a Rest | Every stop a step took is read, so a one-way Rest the core passes heals on screen, on the reward and Nan's hatch too (`slice.tsx` `restOf`; `views.tsx` `RestedNote`) | engine.test "opens the rest page with what a Rest stop of the Site's plan healed"; run-pages.test "says on a reward or Nan's hatch what a Rest passed on the way there healed" |
| 25 | F12: NAMES names only Hit and Shaken | `Count` drew no name | With NAMES on, every `Count` writes its glyph's name under it (`pen.tsx`) | fight.test "names every glyph of the pen and a thing's plate under it when the NAMES setting is on, and none when it is off" |
| 26 | R4: LN28, the thousand eyes attacks with every eye shut; the Counting Man's face is the idle's | The lids were asked "pulled down hard", and his eyes "pinpoints" | Repainted, one batch of two jobs: every eye snapped open and staring, a flat frowning lid over its top quarter; his eyes hard slits under a lowered brow, his mouth a flat slot. The old ones set aside as `rejected/gloss/*.lidded.png` and `*.googly.png`. Words in `games/beast/art/tables.ts` (dated), job record `art-runs/yard-beast/jobs/t7-r1p1-fix.json`, catalog and finals made | art.test "the thousand eyes opens every eye, its white and iris shown, never shut or half-shut"; "the Counting Man's eyes are hard slits and his mouth a flat slot, never round and startled" (they read the prompts; the pictures are decision 6) |
| 27 | R16c: the Counting Man shorter than the Beast | Every thing's share shrank by one measure | An old thing (boss or elite) keeps its whole share; the rest give way (packet section 9) (`table.tsx` `sharesOf` `keep`) | fight.test "stands the Counting Man as tall as the Beast in his fight at <size>, the moths giving way" |
| 28 | S12: END TURN wider than its control | The label's box was 100 px | 118 px between the door and the undo, its padding 8 (`table.tsx` `END_TURN_W`) | fight.test "holds three things and nine cards inside <size>" (pins the room) |
| 29 | The gate's clipping: Last to Leave's rules cut at 1024 | Mend 3 stood a hand of six at 98 px, where its rules do not fit | A hand card narrower than a card's size shows its name, Loud number and glyph; its rules are on the peek, drawn whole above it while pointed at or picked up (L74) (`fight.tsx` `narrowCard`, `peeked`) | fight.test "draws a narrow hand card without its rules, and its whole face on the peek when it is picked up" |
| 30 | The cold read: this round's own lines it did not pass | Words of mine said as orders or cut mid-clause | The lone door says "Door stays open", "Door will shut"; "Take a card out"; the way out is said whole on the reward page as one story line, not two captions (`views.tsx` `StoryLine`); a clause too long for a caption is cut before a small word near its middle ("There are grey hands coming up" / "out of the drain in my floor,") (`dress.tsx` `cutAtLink`); plainer burst and Riled words | dress.test "open each room with its way in..." (pins the cut); run-pages.test "says the way out of the fight just won..." (pins the whole line) |

Also: the resize sweep on the first loop run read Nan's pick controls as jumping. They shared one name, told apart by
order, which shifts while a neighbour glides. Each is now `pick-out:<uid>`, and the sweep passes.

The style packet says the same: the LN28 lines, the stand-ins and the drawn cage, the lone door's words.

## The loops and the gate, on the final build

The final tree, client build `03264a2f78d2`. Logs: `logs/client-4.log`, `gfx-4.log`, `gfx-input-4.log`,
`screens-4.log`, `coldread-4..6.log`, `gate-2.log` in my scratch; the verdicts are `gate-runs/beast/verdicts/T7.json`.

- **Client tests:** 10 files, 222 pass (185 at the start). `tsc` is clean on the client and its tests. The game's fast
  tests: 22 files, 366 pass and 2 expected fails. The art tables test: 11 pass.
- **`pnpm gfx --game beast`:** 107 frames, 25 failing: the moment class alone, as at p0 (asks T7-moment-truth,
  T7-fx-words). Facts at five sizes ok, 26 of 26 plants shown. The first run read `fight-hand-9` over the fight's word
  budget (nine names side by side); mend 3 is capped at seven for it.
- **`pnpm gfx:input --game beast`:** the resize sweep passes on all seven page kinds (it failed on Nan's hatch until the
  pick controls had names of their own). Specs: 40 pass, 1 fails: flash at LIGHT (ask T7-flash-blocked). The recorded
  run passed this time; it failed on run 3 (ask T7-record-undo, seed-dependent).
- **The composed screens:** made again from this build into `art-runs/yard-beast/final/gloss/{screens,scenes}`.
- **`pnpm yard check --stage T7 --game beast --record`:**
  - Pass: page.every-card-renders, page.says-true (148 claims), screen.clipping, screen.dress, screen.figure-size,
    screen.glyphs, screen.hand-veiled, screen.intro-pictured, screen.map-shows-ahead, screen.pending-choice,
    screen.resize-sweep, screen.scene-shown, screen.text-contrast, and the advisories but the cold-read list.
  - Fail, on asks: screen.harder-way, on run-6a and run-7c (T7-harder-pay-words, T7-harder-near); screen.truth,
    screen.text-size and screen.words-at-rest-fight, on the moment frames alone (`burst` and `encounter-*-scare-*`;
    T7-moment-truth, T7-fx-words).
  - Fail, band: art.screens. 20 of 25 screens hold a figure band of 12.0% to 19.8% edges, against the accepted 10.5% to
    12.1%. The intro's first and third scenes hold 3.44 to 3.97 hues, against 4.48. The run screens pass.
  - The first gate run blocked on screen.clipping too: mend 29.
- **The cold read** (`node harness/readers/stage.ts --game beast --question words`, three runs, three trusted readers):
  314 lines, 267 read by two or more. The list holds 158 entries (was 142 at p0): 47 not passed, 111 the readers would
  cut. The lines this round added pass, but the bible's close of the moths.

## Asks filed

- **T7-call-twice** (to gameplay, for A1): `content/map.ts` plays act 1's call as the cold open's row scene, while the
  bible makes the call the intro's third picture and the client's intro draws it. A run opens on five screens and says
  the call twice (all three lookers).
- **T7-fan-names** (to harness): a fanned card whose step leaves its name in sight should keep its name. A hand of seven at
  1024 shows 82 px of each card and no names.
- **T7-undo-look** (to harness): a disabled Undo looks live.
- **T7-kind-tip** (to harness): a card's kind tooltip repeats the card's name.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Nan's take-out is pick then confirm, or a drag onto the take-out control | One click with a confirm page, or the old one click | The first-timer deleted a card meaning to look at it. The frames runner needs one gesture per action, and a drag is one | `TakeOut` in `views.tsx`, `removeCard` in `gestures.tsx` |
| 2 | A hand stands side by side down to 96 px cards, up to seven cards; past that it fans | The shell's fan at any overlap | A hand of six at 1024 showed five spines. Nine names side by side read 32 words at rest at 1440, over the owner's fight budget | `handSlots`, `CARD_WHOLE_LEAST`, `HAND_WHOLE_MOST` in `table.tsx` |
| 3 | A face under 120 px off the hand (deck drawer, take-out row) puts its rules behind its hover | Larger faces, or a drawer that scrolls | I Bet I Can's rules do not stand in such a face at any size the shell draws. The drawer is the shell's, at most 384 px wide | `SmallFace` in `views.tsx` |
| 4 | A room's way in is said over its first turns, cut at its clauses; the exchange follows | The way in on a page of its own before the fight | A caption holds twelve words (`screen.dress`), and most ways in hold 13 to 27. A page of its own adds a click before every fight | `FIGHT_LINES` and `captionsOf` in `dress.tsx` |
| 5 | The dress's 214 watching and 1 like stay still and carry no hover | Make them move, or explain them on a hover | Packet section 2: each is a joke true in the story, never a resource. A hover makes dress focusable, and `screen.dress` fails dress that can be focused | `WATCHING`, `LIKES` in `dress.tsx` |
| 6 | The two LN28 repaints are kept | Keep p0's, or paint again | My read: every eye of the thousand eyes now open and on him; the Counting Man's face cold and flat, no longer startled. His slit eyes may read sleepy rather than dreadful, which is the look round's to judge | Put `rejected/gloss/char.thousand_eyes.attack.lidded.png` or `char.boss_1.attack.googly.png` back in `raw/gloss` and run `pnpm art:finals --game beast gloss` |
| 7 | An old thing keeps its share, and the other things shrink (moths 170 to 134 px in his fight at 1440) | One shrink for all | Packet section 9: "the furniture gives way, never the cage and never an old thing" | `keep` in `sharesOf`, `table.tsx` |
| 8 | A card that frightens is a "scare" on its face | The core's "attack" | LN12 (3): the goal is to cage, not to kill | `KIND_WORD` in `table.tsx` |
| 9 | The dare says prize money in the text game too | Leave the module's words and change only the screen | The bible says prize money. The chassis's own "+10 gold" waits on T4-money-words | `MONEY` in `mechanics/dare/index.ts` |
| 10 | The intro keeps the bible's three screens, and the call's second telling waits on T7-call-twice | Cut the intro to two screens | The intro reader asks what he is doing after the intro alone, and only the call says it | `client/intro.ts` |
| 11 | A hand card narrower than a card's size shows its name, Loud number and glyph, and its rules on the peek | Fan the hand again at 1024, or cut long rules | Last to Leave's rules did not fit a 98 px face (the gate's clipping). L74 puts sentences behind a hover; the names were what the lookers could not read | `narrowCard` in `fight.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44, LN115 and LN116 (41 rows). No row
was added while I worked. The result lists each row.

## Done

- 30 mends with their regression tests, and one sweep fault of my own.
- Two LN28 repaints, the catalog, the finals and the composed screens.
- Four asks.
- The client suite, both loops on one build, the screens, the cold read and the gate.

## Open

Worst first.

- screen.truth, screen.text-size and screen.words-at-rest-fight fail on the 25 moment frames (asks T7-moment-truth,
  T7-fx-words).
- screen.harder-way: a Hard room's trophy is never counted as pay, and a plain stop under a Hard stop ahead reads as
  harder (asks T7-harder-pay-words, T7-harder-near).
- A run opens on five screens and says the call twice (ask T7-call-twice, to gameplay for A1).
- At 1024 by 768 a hand of seven fans with no names (ask T7-fan-names).
- The input loop's flash at a blocked turn's end (ask T7-flash-blocked) and the recorded run's policy (ask
  T7-record-undo).
- art.screens, a band: the fight screens' figure band and the intro scenes' hues.
- A caged thing stands on a frozen frame (ask T7-snap-down).
- A disabled Undo looks live (ask T7-undo-look). A card's kind tooltip repeats its name (ask T7-kind-tip). An offer's
  name runs into its rules (ask T7-offer-words). "Guard post" (ask T7-post-word). The lost ending's report (ask
  T7-loss-report). Nan says "Take one." and nothing is offered (ask T5-nan-take).
- This lane's own, each small (worth 1):
  - On a lost ending the bell drops to 0: the run's end keeps no record of what the lost fight caged, so the client
    cannot count it.
  - The reward page, the Stores and the new-run page stand on a bare field. The hall behind them was not tried: text over
    a picture risks the contrast gate.
  - At 1024 by 768 the plan hides him; the underline of a room walked past is not in the key.
  - The bars and cage glyphs look alike at 20 px.
  - The plotted course starts from the second row ahead.
  - The cover's lower third is a flat band.
  - "Steel Bars joins your deck" is said to a screen reader only; the reward pages have no heading; the map drawer in a
    fight has no key; at 1024 the chapter drops "Act 1:".
  - The hover ring is the same pink as a picked card and a rare card's frame.
  - In his fight of three at 1024 by 768 the Counting Man still stands shorter than the Beast: there is no room.
  - The play disc's tooltip now opens over the pen's plate; only a browser shows it, so it is the next look round's to
    read.
  - The cold read's list, this lane's older lines: the pen's tooltips (bars, push, the pot, a thing's class line), "The
    pen breaks open", "Close the book", "Hard rooms walked past". The status notes and the press's names are the
    module's words, held by T5's tests (p0's decision 7).

## Left

- The lookers' play of this build by mouse at two sizes: the next look round's.
- The office chair, the rat swarm, the Hall Monitor, the scene pictures, the lost ending's picture, the trophies and
  most card pictures are stand-ins: G1's.
- No SCP credits in the client yet (T1-credits, assigned to G1).
- After one burst, every turn is a forced burst (S9): tuning data placed at A2 (LN44, LN37), not a screen fault.
