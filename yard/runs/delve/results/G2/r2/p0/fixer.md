# G2 r2 p0: fixer

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`), base `be5a05be4`. All changes are
in `yard/games/delve/client/`, uncommitted for the stage's end. Scratch: `yard-trunk-lanes/delve/scratch/G2/r2/p0/fixer/`.
Notes: `run/notes/G2-r2p0-fixer.md`. Paths are from the lane's `yard/games/delve/client/` unless they start with `run/` or
`yard/`.

## The result

The three lookers reported 29 findings (looker-screen 11, looker-rules 7, looker-first-timer 11); the cut pictures
were seen by all three, the bought card by two, the forge's metal by two. Every finding in this lane's paths is fixed at
its cause, each with a regression test. Two findings are the shell's, a third waits on the core, and two need the
gameplay lane's words: six asks are filed. One finding is a later stage's (the scenes' pictures, G3).

The worst finding, the blank fight page with Names on (looker-screen 1), has its cause in the shell: its card fit never
comes to rest on a face at one edge of its picture steps (ask G2-fit-rest). Delve's faces no longer meet that edge: with
Names on no page goes blank at any of 43 window sizes, where the base blanked at 116 of 465 sizes on five frames.

The loops ran on one build of the lane's final working tree, in this order:

| Loop | Result |
|---|---|
| `pnpm gfx --game delve` | Green in 319 s: typecheck, the shell's tests, 97 frames and 113 pictures with none failing, facts of 485 pages and 40 with Names on, and the client's suite. |
| `pnpm gfx:input --game delve` | Green in 339 s: the resize sweep passes on all 8 screens, and 40 specs pass, `fill.spec` and `names.spec` at all five sizes among them. |
| `pnpm yard check --stage G2 --game delve` | 21 of 21 checks pass. Verdicts: `yard-trunk-lanes/delve/scratch/checks/delve/verdicts/G2.json`. |
| Names on, blank pages (scratch `sweep.ts`, a copy of the build) | No blank page: 60 fight frames and 30 other frames (the reward, the trader, the run page, the rest, the bench and the forge's) each at 43 window sizes from 1024 by 768 to 2560 by 1440, 1440 by 790 and 2000 by 800 among them (`out/sweep-final-*.log`). On the base, five fight frames went blank at 116 of 465 sizes (`out/sweep-base-key.log`). |

The runs before them (`gfx-1` to `gfx-4`, `input-1` to `input-3`, `gate-1`, `gate-2` in my scratch folder) failed on
four things, all fixed: a test that still expected the opening's colon; a hand of ten at 1024 by 768 drawing names at
7.85 px (`handFull`); the trader's stock scaled to the small cards' size; and the foe's picture on the lost ending drawn
at its own size, which pushed Back to the title off the window.

## LN191

**(1) fill.spec and names.spec on the merged lane.** Both pass at every size of the grid on this build (`input-4.log`).
On the lane's build before this round's mend, the lookers read names.spec failing at 1024 by 768 and 1280 by 720 on
Raise the Fold (0.67 and 0.63 px past its box), with the fit at its last step: the face, not the fit's measure. With the
mend below its words fit with half its picture. One more failure came up while mending, on the face's layout and so this
lane's: a hand of ten at 1024 by 768 drew its names at 7.85 px (`input-1.log`), mended by `handFull`.

**(2) Pictures with Names on at 1024 by 768 and 1280 by 720.** The cause was the names on a narrow face: "Width" and
"Tier", which every card carries, took a face's first line, and each other mark's name took another, at 96 px wide. The
mend is at the face: with Names on a card writes its width and tier as words, and every card the fight draws is laid
out at the widest hand card's size and only scaled to its slot (decisions 1 and 2). Read on this build over every fight,
reward and trader frame with Names on (76 frames, 460 faces at each size; scratch `out/pictures/`):

| Face | Base (the lookers' reading) | This build |
|---|---|---|
| Pick, Brace, Lampstone, Read the Grain | three quarters | whole |
| Drystone Wall, Burst the Vein, Swing Through | half | whole |
| Mattock, Hone, Sledge | a quarter, a strip | whole |
| Cairn | a quarter in hand | whole in hand; three quarters laid |
| Chisel | a quarter | whole in hand; three quarters laid |
| Set a Prop | none in hand | whole in hand; three quarters laid |
| Drive Home | none in hand, half laid | whole |
| Temper | none | three quarters |
| Raise the Fold | none, words past its box | half, words inside it |

55 of the 60 kinds of face drawn keep the whole picture wherever they stand, at both sizes, the same at each. The
reward's, the bench's, the trader's stock and the deck's faces were whole before and are whole now.

**(3) The merged build, played whole.** The lookers played it by mouse at four sizes; their 29 findings are this
report's (Fixed, Asks filed, Open).

## Fixed

Each test fails without its fix: with the client's source put back to the base and the new tests kept, all 25 new or
changed tests are red (scratch `without-fix.log`); the source was then restored, its diff byte for byte the same.

| Finding | Fix | Test |
|---|---|---|
| looker-screen 1: with Names on the fight page went blank at window sizes between the grid's | The cause is the shell's (ask G2-fit-rest). At the face: with Names on, a card writes its width and tier as words, "Width 2" and "tier 1", both keywords (`table.tsx` `faceFor`, `namedMark`); the fight lays out every card it draws at the widest hand card's size, 112 by 157, and only scales it to its slot (`fightLayout`, `HAND_WIDEST`), no narrower than keeps a name at the text floor (`handFull`, `NAMES_LEAST`, read from `screen.text-floor`); the trader's small cards are laid out the same way (`views.tsx` `smallLayout`, `SmallCard`). A face's fit no longer depends on the window, and no face stands at the shell's edge. | `test/fight.test.tsx` "lays out every hand card at its widest with Names on, and holds 8 blocks, Work and 10 cards inside" (5 sizes); "holds one kind of mark to a group with Names on, ..." (updated) |
| looker-screen 3, looker-rules 2, looker-first-timer F4: with Names on at 1024 and 1280 the pictures were cut to a strip or gone | The same mend (table under LN191). | as above |
| looker-screen 4: Raise the Fold's words stood 0.67 px past its face with Names on | The same mend: its words now fit with half its picture. `names.spec` passes at every size. | as above |
| looker-screen 2: at the press of Work the foes jumped to a smaller line-up, their plates and intents blinking out | `table.tsx` `layoutOfModel` counts what waits on the page presented, less the arrivals the replay brings in from it, not what the newest page (the Work's end) has told. | `test/fight.test.tsx` "the press of Work > keeps every foe standing at rest in its place at the press" (2 sizes) |
| looker-screen 5: with Names on a live fight read 34 words at rest | A kind of mark is named on the first plate that wears it, the rest drawn bare with the name in their tooltips (`fight.tsx` `namedFirst`); a lost move's glyph is named "Skips" (`glyphs.tsx`). | `test/rendered.test.tsx` "names each kind of mark once on the stage, on the first plate that wears it" |
| looker-screen 6: an open fight peek hopped on a resize | A kept place that stops fitting gives way to the fitting place nearest to it (`peek.tsx` `peekAt`). | `test/peek.test.tsx` "moves, when where it stood no longer fits, to the place nearest to it" |
| looker-screen 7: a hand card's peek covered the front foe's plate | A peek stands clear of each plate, its marks and each intent (`peek.tsx` `IN_THE_WAY`). | `test/peek.test.tsx` "stands clear of every plate, its marks and each foe's intent on the fight page" |
| looker-screen 8: "Seam" stood on the seam block's pale top at 1.9:1 | With Names on, the seam's chip and its name stand on a plate of the tooltip's inks (`course.tsx` `SeamChip`, `NAMED_CHIP`). | `test/rendered.test.tsx` "the seam's chip, with Names on > stands with its name on a plate of the tooltip's inks" |
| looker-first-timer F1, looker-screen 9: a short raise quoted a metal the act cannot dig, and the forge's line a price a tile did not take | Each raise is priced in the metal nearest in reach that the run can pay here (the place's seam or one held), as the module prices it in that metal (`views.tsx` `forgeRaises`); the line names a price only where every tile takes it (`forgeShort`). | `test/between.test.tsx` "prices a raise short of ore in a metal the run can pay in here, and names no price a tile does not take" |
| looker-rules 1, looker-first-timer F7, looker-screen 10: a card bought stood at its price like stock; a card out of reach was at full ink and said "Buy it" | A card bought stands faded under the deck's glyph with no price; a card out of reach is dimmed, its tooltip "It costs 75 gold, and you have 39." (`views.tsx` `TradeCard` `stock`, `stockLine`, `SoldMark`). | `test/map-run.test.tsx` "marks a card bought on this visit apart from a card the gold does not reach, each at rest" |
| looker-screen 11: with Names on, "Tier" and "Ore" under each of five forge tiles | The first tile names its marks; the rest draw them bare (`views.tsx` `TileBody`). | `test/run-page.test.tsx` "names the forge tiles' tier and ore marks once, on the first tile, with Names on" |
| looker-rules 3: a foe waiting past the light gave no pattern | Its hover gives its moves in order from the first, read off its content (`table.tsx` `movesOfKind`, `fight.tsx` `Rim`). | `test/rendered.test.tsx` "gives its moves in order in its hover, as a foe in the fight does" |
| looker-rules 4: the scene after the middle fight showed the rocks still cornering Marl | The stand-ins of the three after-scenes stand no foe (`art.tsx` `SCENE_CAST`); the content gives them their own key on ask G2-after-scene. | `test/map-run.test.tsx` "draws each scene after a middle fight with no foe standing, and apart from the scene before it" |
| looker-rules 5: the death page named the fight, not what took Wren | The step that loses the run records the foe whose act took her last health (`engine.tsx` `tookOf`, `DelveState.took`); the ending draws its picture and name, the fight in its tooltip (`views.tsx` `Took`). | `test/between.test.tsx` "names the foe whose hit took her last health, by its picture and its name, and the fight in its tooltip" |
| looker-rules 6: the rest was a heart down in the rock | A rest is drawn as the house it climbs back to (`grid.tsx` `mapGlyphs`). | `test/run-page.test.tsx` "draws a rest as the house it climbs back up to, never a place in the ground" |
| looker-rules 7: the opening title ended on a colon | The page draws it ending on a full stop (`views.tsx` `rewardHeading`); the words are asked of gameplay (G2-opening-colon). | `test/map-run.test.tsx` "opens a new run on the reward page marked opening, ..." (updated); `test/between.test.tsx` intro test (updated) |
| looker-first-timer F3: "Last fight:" under "You won the fight." read as the fight just won | "Next: The Great Tor" with a Boss tag beside it (`views.tsx` `nextWords`, `NextFight`). | `test/rendered.test.tsx` "names that fight in few words, with the rest on the way, ..." (updated) |
| looker-first-timer F5, F6: the Mattock wore the ore glyph; the forge drew Drystone Wall and Raise the Fold, and three hits, with one picture | New glyphs `mattock`, `sledge`, `dazzle`, `fold`, so each card the forge raises has a picture of its own (`glyphs.tsx`, `table.tsx` `windowGlyph`). | `test/fight.test.tsx` "gives every card the forge raises a picture of its own, and the Mattock no lump of ore" |
| looker-first-timer F8: "Right-click it to see it raised" on cards the forge never raises | A card has a peek, and says so, only where a tier up changes its words or cost (`table.tsx` `raisesTo`; `peek.tsx` `nextFace`). | `test/peek.test.tsx` "is none, and its card says nothing of one, where a tier up changes nothing of the card" |
| looker-first-timer F10: after a raise the raised tile jumped to first, and after a reload the fight's pay was gone | The raised card's tile stands in its tile's place (`shape.tsx` `Raised.at`, `slice.tsx`, `views.tsx` `Forge`); the save keeps what the fight gave while its reward stands (`slice.tsx` `kept`). The marks the looker saw vanish were lost in a reload between two of its batches. | `test/rendered.test.tsx` "keeps what the fight paid, and the forge's tiles where they stood, after a raise on its page" |
| pnpm gfx:input's names spec, found this round: a hand of ten at 1024 by 768 drew names at 7.85 px | `handFull` above. | `test/fight.test.tsx` "lays out every hand card at its widest ..." (its crowded-hand part) |

## Asks filed

| Id | To | About | Finding |
|---|---|---|---|
| G2-fit-rest | harness | `yard/packages/shell/src/ui/card/Card.tsx`: `fitText` measures each picture step with the window's margin of the step drawn now (6 px, or 0 under the last step's empty window), so a face whose words need between step 3's room and 6 px more flips 3, 4, 3, 4 until React stops and the page goes blank | looker-screen 1 |
| G2-won-reload | harness | `yard/packages/shell/src/app/store.ts`: a reload during a won run's ending drops it, so its panels, summary and credits cannot be reached | looker-first-timer F2 |
| G2-tip-escape | harness | `yard/packages/shell/src/ui/Tip.tsx`: Escape from the settings drawer gives focus back to Settings, whose tooltip opens and stays over the stage | looker-first-timer F11 |
| G2-fence-buy | harness | `yard/packages/core/src/run/fence.ts`: after a purchase that leaves the gold short, the trader's page offers Leave alone (G2-fence-one-way names only the removal) | looker-rules Open |
| G2-after-scene | gameplay | `yard/games/delve/content/map.ts`: the scene after each middle fight is given the before scene's picture key | looker-rules 4 |
| G2-opening-colon | gameplay | `yard/games/delve/content/words.ts`: the opening title ends on a colon | looker-rules 7 |

## Decisions

1. **With Names on, a card writes its width and its tier as words ("Width 2", "tier 1"), with no mark.**
   - Not chosen: a mark with its name under it for each (the base), or no name where it cannot stand.
   - Why: every card carries both, so their two names took the first line of every narrow face, and the shell writes a
     name under every glyph a face holds. Both words are keywords, so each keeps its meaning a hover away. Every other
     mark keeps its name. Names off is unchanged.
   - Overrule: `table.tsx` `namedMark` (drop it from `faceFor`).
2. **With Names on, the fight lays out every card it draws at the widest hand card's size, 112 by 157 px, and scales
   it to its slot.**
   - Not chosen: cards that follow the window's size (96 px at 768 high), which left every narrow face at the edge of
     the shell's picture steps at some size.
   - Why: a face's fit then no longer depends on the window, so no face meets the shell's loop at any size (sweep: no
     blank page), and the pictures stand whole. The hand's band is 23 px taller at 768 high, and the stage that much
     shorter; `screen.figure-size` and `screen.hand-veiled` pass.
   - Overrule: `table.tsx` `fightLayout` `card`, `handFull`.
3. **A kind of mark is named once on the stage, on the first plate that wears it; a lost move's glyph is "Skips".**
   - Not chosen: the name under every mark (34 words at rest in a live fight); dropping Names from plates.
   - Why: L60, no label names what the screen already shows. A name repeated under the same glyph on three plates said
     the first one twice more. The round 1 fixer did the same for "Fizzles".
   - Overrule: `fight.tsx` `namedFirst`; `glyphs.tsx` `lost`.
4. **A card bought from Tansy stays in her row, faded under the deck's glyph, with no price; a card out of reach is
   dimmed and says what it costs and what the gold is.**
   - Not chosen: taking a bought card out of the row, which moves the cards beside it.
   - Why: B5.13 (nothing moves) and B5.29-page-says (no price for a card that cannot be bought).
   - Overrule: `views.tsx` `STOCK_INK`, `stockLine`, `SoldMark`.
5. **The ending names the foe by the log's `enemyAct` block that holds Wren's last loss of health.**
   - Not chosen: an ask to the core for a source on the `hp` event first.
   - Why: the core's `hp` event names no source for a foe's hit, and the foe's act is the block it sits in, labelled with
     the foe's name, read off the engine's own log. Where no foe's act took it, the page names the fight as before.
   - Overrule: `engine.tsx` `tookOf`.
6. **A short forge raise is priced in the metal nearest in reach among the place's seam metal and the metals held.**
   - Not chosen: the lowest metal past the card's tier (the module's order with every metal held), which named
     bluesilver in Act 2, where none is dug.
   - Overrule: `views.tsx` `forgeRaises` `nearest`.
7. **The opening's colon is dropped on the page now, and its words asked of gameplay.**
   - Why: the colon brings on the text game's list; the page's cards stand under the title. The words are gameplay's to
     settle (G2-opening-colon).
   - Overrule: `views.tsx` `rewardHeading`.

## Open

Worst first. Each waits on the ask named; none is a defect of this lane's paths.

1. **The shell's card fit can go round between its last two picture steps and blank the page** (looker-screen 1, worst
   3 as it now stands). On this build no delve page meets it: with Names on, none of 90 frames goes blank at any of 43
   window sizes, and every face the fight draws is laid out at one size. Any face of any game whose words need what lies
   between those two steps still can. Ask G2-fit-rest.
2. **A reload during a won run's ending loses the ending** (looker-first-timer F2, worst 2). Ask G2-won-reload.
3. **After Escape closes the settings drawer, the Settings tooltip stays over the stage** (looker-first-timer F11,
   worst 1). Ask G2-tip-escape.
4. **After a purchase, or a removal, that leaves the gold short of every card, the trader's page offers Leave alone**
   (looker-rules Open, worst 1). Asks G2-fence-buy, G2-fence-one-way.
5. **The scene after each middle fight is drawn from the scene before it** (looker-rules 4, worst 1): its stand-in is
   drawn, and the content still names the before scene's picture. Ask G2-after-scene.
6. **The page under an open drawer stays live, and the controls it covers open no tooltip** (seen again, worst 1). Ask
   G2-drawer-inert.
7. **The map draws a key of its kinds, in an order that changes within a run** (seen again, worst 1). Asks G2-map-key,
   G2-map-key-order.
8. **With Names on, the shell's fit gives a face's picture to its words before it writes the names after them** (worst
   1): Temper keeps three quarters of its picture and Raise the Fold half; every other face keeps it whole. Ask
   G2-names-art.
9. **Wren's line in a row scene is drawn as narration** (seen again, worst 1). Ask G2-scene-narrated.
10. **A raise taken on the rest's or the run page can leave one way on** (worst 1). Ask G2-after-raise.
11. **A plotted stop's tooltip does not say a press marks it** (worst 1). Ask G2-plot-tip.

## Left

- **The scenes' pictures** (looker-first-timer F9): the act seam and the ending draw stand-ins built from the place's
  plate and the cast, so "By morning your house had no roof" stands over the house with its roof. The scenes are
  painted by the art stages (LN22, LN47, G3); a final replaces its stand-in.
- **The opening's words at their source**: the page draws the title ending on a full stop; the words are gameplay's to
  settle (G2-opening-colon).
- Known before this round and still waiting on their asks, as the lookers list them: the statistics drawer's one line
  (G2-run-counts, G2-dug-count), a boss's keepsakes with no "none" (G2-keepsake-leave), no keepsakes in the pack
  (G2-keepsakes), no seed, run history or device-wide hints (G2-seed, G2-run-history, G2-device-flags), no house built
  (G2-house), the screen list's Neow line (G2-neow-words), a pool piece's narrated line (G2-narrated-line,
  G2-piece-narrated, G2-piece-lines), the map drawn as a climb (G2-map-down).
- I played no run by gesture; the lookers played this round's base, and the frames, the input loop and the sweeps read
  this build.

## Done, and open

**Done:** every finding of the three lookers in this lane's paths is fixed, each with a regression test that fails
without its fix (25 new or changed tests). LN191's three items are answered above; with Names on no page of delve goes
blank at 43 window sizes, and 55 of 60 kinds of face keep their whole picture at 1024 and 1280. Six asks are filed. The
gate passes 21 of 21 on the final build, after `pnpm gfx` and `pnpm gfx:input` both green on it. All changes are in
`yard/games/delve/client/`, uncommitted for the stage's end; no tracked file shrank by half.

**Late notes:** 146 rows at my last read, LN1 to LN191. LN121, LN158, LN168 and LN191 are this stage's and are taken;
LN87, LN106, LN107 and LN114 are held by this stage's gate checks, which pass. Every other row is placed at another stage.

**Open:** the eleven items under Open, each waiting on its ask; the scenes' pictures are the art stages'.
