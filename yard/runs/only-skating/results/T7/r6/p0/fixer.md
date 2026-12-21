# T7 r6 p0: fixer

Stage T7 (the slice) of `only-skating`, round 6, part 0 (shape `look-fix`), 2026-12-21. Lane: graphics, on `2b3d1a4f4`
(the r5 checkpoint) with my work uncommitted. Paths are from the lane's root (`yard/...`, `art-runs/...`, `docs/...`) or
the run folder (`run/...`); `client/` is `yard/games/only-skating/client/`.

## In one line

Every finding of the three lookers is taken at its cause in the lane, or filed as an ask where the cause is another
lane's. A first click on a foe, a part or a card now opens its page. The secret ending draws its five pictures, the kiss
and the drop ship among them. Every fight says its own line over the stage. The map, the line and the Rest are dark
iron and slate. On a phone the line stays one row, Walk on is always in sight, and the map shows the ways open now.
Sergeant Tolley reads as a sergeant. Each fix has a regression test, and each test was checked by breaking its fix.

## What I did, by finding

Worst first. LR is looker-rules, LS looker-screen, FT looker-first-timer. Tests are in `client/test/fixer-r6.test.tsx`
(22), unless named.

| Finding | What I did | Test |
|---|---|---|
| LR 1: a first click on a foe, a part or a card opened nothing (LN496) | The client reads the wiki file as it loads (`client/index.tsx` `readPagesAtStart`), so `e:`, `r:` and `c:` pages are known before any hold. Ask `T7-pages-at-start` asks the shell to do this for every game | "the wiki file at start" (2) |
| LR 2: the secret ending drew one picture under its lines (LN622, LN578) | `bibleScene` (`client/slice.tsx`) gives each of a scene's pictures its own key: a line whose note names "the third picture" opens it (`scene/<key>-<n>`); a wordless picture is drawn with no words. Codex drew pictures 2 to 5 (below) | "the secret ending's pictures" (2) |
| LR 3: the Wright's mend undid a landing the page said would stand | The landing's words say a mend on their turn apart from the hit ("their turn heals Wright 1 back up by 6"; `client/turn.tsx`, `client/line.tsx` `tookWords`). The chip's "Mend 0" is core's price: ask `T7-mend-price` | "a mend on their turn" |
| LR 4: Wheels and Velvet at the stash showed no tooltip | At home the reward's body lets the pointer through to them, and its own controls take theirs (`client/views.tsx` `Reward`) | "the stash's people" |
| LR 5: the Trooper's trait says one less than its hit | The pack's words: ask `T7-trooper-trait` | none: another lane's |
| LR 6: "they close in for 0" | The line's words: ask `T7-close-in-zero` | none: another lane's |
| LR 7: the key's party faces and the Shop's prices opened nothing | A party face opens the Fight page; a price says what buying takes and opens Coin (`client/grid.tsx` `KeyFace`, `client/views.tsx` `Price`) | "things with a meaning on the run pages" |
| LS 1: on a phone the map hid the ways open now | The box is brought to the middle of every stop open now and her own; a chevron at its right edge says the page goes on; the phone's key is the kinds of stop alone, one row; on a phone the stops take the skyline's band too (`client/phone/pages.tsx` `ZineBox`, `client/grid.tsx` `zineGeometry`). At 844 by 390 and 932 by 430 every way open now and her stop stand in the box; at the two smallest phones three of four do (Open 3). The `run` frame no longer faults `screen.phone-fits` | "the run map on a phone"; fixer-r5p1 "the map's key on a phone" (updated) |
| LS 2: on a phone the line wrapped over Scuff | The row is one row. What hangs over her and the sand stand on her plate as her marks do (`client/table.tsx` `phoneLineChips`) | "the line on a phone" |
| LS 3: on a phone Walk on stood below the fold | Walk on stands at the gods' column's foot, outside the list that scrolls (`client/phone/pages.tsx` `OfferColumn`) | "Walk on on a phone" |
| LS 4, FT open 1: the Shop's removal at rest (LN539) | Waits on ask `T7-removal-back` | none |
| LS 5, FT 5: the pages around the fights kept the pale paper (LN518) | The line is dark iron (`LINE_LOOK`), desk and phone. The map's stops are slate discs in steel rings, its key a dark band, its skyline dim (`client/grid.tsx` `INK`, `client/standins.tsx` `mapPage`). The Rest's two choices are iron | "the pages around the fights" |
| LS 6: a Stash after a fight was headed "Fight won +15" | The fight's coin goes only from one of its own pay pages to the next, never onto a Stash or the run's first pick (`client/slice.tsx` `paysFight`) | "the fight's coin on the pages after it" |
| FT 2: every fight's spoken line was in the screen reader's region alone | The fight's own line (core's `stage.line`, shown until her first action) is said over the stage, each caption with its speaker at most 12 words (`client/fight.tsx` `spokenLines`; desk and phone). Her closing line ("Get your own!") stands under "Fight won" (`toldOf`, `ToldLine`) | "a fight's own line" (2) |
| FT 3: a day's scene played beside a fight it had nothing to do with | The map's placing of scenes (`content/map.ts`): ask `T7-scene-before-fight` | none |
| FT 4: on a phone a tap played a card whose face is blank | The shell's phone hand and its touch test hold the gesture: ask `T7-phone-tap-face` | none |
| FT 1: the starter has no trick | T5's starter (LN661) has not reached this lane: ask `T5-client-starter` (to me, waiting on T5's merge) | none |
| LS 7, FT 6: a lost run ended on "You lost" alone | The loss page draws the act's place as a picture and says where she fell ("Act 1, Holy Ground. She fell in fight 4."; `client/views.tsx` `LossPicture`, `lossWhere`) | "a lost run's page" |
| LS 8: a fanned phone hand showed Boneless with no name | A long name breaks at a syllable on a phone too, as the shell's phone name steps allow (`client/table.tsx` `nameNeeds`) | "a fanned spine's name on a phone"; fixer-r5p1 spine test (updated) |
| LS 10: Skate with her stood on the stage | On the desk it stands in the band over END TURN, flat iron with the gods' violet edge (`client/fight.tsx`, `client/line.tsx` `SkateMark`) | "Skate with her" |
| LS 11: card pictures did not match the packet | The screen keeps its kind's sign; the packet's stand-in table now says so (`docs/yard/only-skating/style/packet-vigil.md`) | none: a document |
| FT 7: a mark under each hard fight that nothing explained | On the desk the pay tag says "Pays a board part" and opens the Hard fight page, and stands clear of the stop's ring (`client/grid.tsx` `PaysTag`) | none: words |
| FT 8: the Pay Wagon's "Pays health" read as a heal | A minus before a cracked heart, titled "Pays its own health" (`client/glyphs.tsx` `wages`) | "what a first-timer read wrong" |
| FT 9: the Sergeant looked like a Trooper | Codex drew Tolley his own: peaked cap, moustache, cape over a breastplate, a sword and a pistol, at the Trooper's height | none: a picture |
| FT 10: Closing in's tip said "if you ride on" | It says every turn ended without landing (`closingWords`, desk and phone) | as FT 8 |
| FT 11: the boss's stop named no one | A stop names who it is against: its party, else the map's name for it, the boss by the act's boss (`stopWords`, `bossName`) | as FT 8 |
| FT 12: uncommon cards wore the hover's ink | Uncommon is dull bronze, never her verdigris (`client/skin.tsx`) | as FT 8 |
| FT 13: the Rules list opens on Dues and Strongbox | The wiki's order (`packages/wiki/src/registry.ts`): ask `T7-rules-order` | none |
| FT 14: words a first-timer tripped on | Mine: "lose a Grip" where a hook takes it (`afterLine`); the Rest term says the gods also offer once after the first fight (`wiki/terms.ts`). The pack's: ask `T7-pack-words-r6` | as FT 8 |
| LS 9: the last fight on the smallest phone | Not changed: see Open | none |
| LS 12, FT open 3: the shell's title and 16:9 bands | Carried: ask `T7-front-pages` | none |
| FT open 2: one-way steps skip the map | Carried: ask `T7-one-way-seen` | none |
| FT open 4: story captions mark rule words | Carried: ask `T7-story-terms` | none |

## The pictures (Codex)

One Codex turn (`codex exec`, gpt-6.3-astra, reasoning xhigh; LN493, LN517, LN527), driven by this seat, writing only
`client/skin/`, its renders from this seat's render service. I opened every picture. I kept only the 22 renders that
changed as finals (a copy of `keep.py`'s rules in my scratch: `keep.py` would have re-encoded every final its full pass
touched with the same bytes), and measured the spans again (`client/spans.ts`: only the Sergeant's changed).

| Final | What is seen | Leading hue |
|---|---|---|
| `scene.a4-free-2` | Velvet skates the air over the park, trailing a lit loop; Scuff skates under her | blue 80% |
| `scene.a4-free-3` | They kiss, in profile, against the park's cold light | blue 52% |
| `scene.a4-free-4` | Velvet in her braided naval coat at the drop ship's controls, the Unbending behind her | rose 25%, orange 1.8% |
| `scene.a4-free-5` | The ship hangs over the mud, its ramp down, the knights stepping off | blue 48% |
| `char.sergeant.idle`, `.attack`, `.hit` | Tolley: peaked cap, moustache, cape and breastplate, sword and pistol; he lunges with the sword; he recoils | yellow, rose |

The Sergeant also changed in the pictures that draw him: `panel.intro_city`, `scene.a1-close`, `scene.a3-close`, the
proofs `panel.lineup` and `panel.no_pass`, the composed screens 1 and 6 and their scenes. Codex's preservation pass:
every other render byte for byte; the skin's typecheck clean; `vigil` and `look` tests 83 of 83.

## The loops

All on the final tree, the machine at load 20 to 75. Logs in my scratch folder.

- **`pnpm gfx`** (the final run, gfx-3):
  - The typechecks, the shell's tests and the client's suite pass (28 files; my 22 new tests among them).
  - Frames: 159 frames and 175 pictures, 3 failing: the same three scenes over a run page as at r5, whose hidden words
    are counted (ask `T7-covered-words`).
  - Facts: 159 frames at five sizes and 636 phone pages read; 33 of 33 plants shown.
  - Phone run by touch: the run from the title through every page kind passes in Chromium (17.5 minutes) and WebKit.
    "A step aside" fails on its time limits in both (`page.goto` waiting on the load past 300 s). It failed the same way
    at r5 p1, on the base. Run again alone it failed at the first START tap's 20 s wait, while the page had reached the
    fight. Ask `T7-aside-timeout`.
- **Resize sweep** (`node loops/resize.ts`, on the final build): 8 screens, 3 plants caught, ok.
- **`pnpm gfx:input`**: not run. See Left.
- **Mutation check:** each fix broken in turn against `client/test/fixer-r6.test.tsx`: 24 of 24 caught.

## The gate

`pnpm yard check --stage T7 --game only-skating`, in the lane, on gfx-3's facts and the sweep (gate-4):

- **29 of 33 pass; 24 of the 25 gates.** `screen.resize-sweep` passes on the final build. Also passing:
  `screen.clipping`, `screen.dress` (the fight's own line within its word count and clear of the fight's parts),
  `screen.figure-size`, `screen.glyphs`, `screen.truth`, `screen.words-at-rest-fight`, `screen.tip-every-control`,
  `screen.scene-shown`, `screen.intro-pictured`, `screen.map-shows-ahead`, `screen.money-always-shown`,
  `screen.text-contrast`, `screen.text-size`, `screen.phone-no-hover-only`, `screen.phone-turn`,
  `page.every-card-renders` (49,357), `page.says-true` (179,695) and `content.card-words`.

- **`screen.phone-press-size` passes** (11,989 examined). At r5 p1 it failed 177 times.
- **`screen.phone-fits` fails, 99 faults** (381 at r5 p1, 150 at my first gate). Each is one of the open asks':
  - stops of the map, in frames where the gods' column or a scene's panel narrows the page, scrolled out of the map's
    box, and the Shop's price under the fence's fold (asks `T7-phone-scrolled-pictures`, `T7-scroller-end`);
  - the shell's title settings at 932 by 430 (`T7-title-settings-phone`).
  The `run` frame itself no longer faults at any phone size: the ways open now and her stop stand in the box.
- **Band:** `art.screens` reads no screens composed from this build: the band round takes it.
- **Advisory:** `screen.words-at-rest` (the three scenes, `T7-covered-words`) and `words.cold-read-list` (below).

## The art handoff and the stage sample

- **Art handoff:** `run/results/T7/r6/p0/fixer-art-handoff.json` and `.md`, against r5 p1's. No key added, dropped,
  renamed or reworded; 4 finals gained (`scene.a4-free-2` to `-5`), none lost. Style `vigil`: 235 keys, 58 with a final.
- **Stage sample:** `run/results/T7/r6/p0/fixer-stage-sample.json`. The layout and beats are r5's.

## The cold read

`node harness/readers/stage.ts --game only-skating --question words`, run last, on the final build: one run of 120
lines, the readers seated as claude-opus, codex and claude-sonnet, 360 answers filed. 278 lines are left for the next
run (see Left). The check (`words.cold-read-list`, advisory): 528 lines on the route, 216 read by two or more readers,
312 not passed, 96 the readers would cut. The list is `run/results/T7/r6/p0/fixer-cold-read-list.txt`. Of this round's
own lines, the readers reached two so far:

- The fight's own line ("There she goes! Get the bag, lads!"): 3 of 3 would cut it as a line the screen does not need.
  Kept: the first-timer found these lines missing, and they are the story's way of saying who is after her and why
  (B5.22-period-talk, LN578). See Decisions.
- "Act 1, Holy Ground. She fell in fight 1." on the loss page: no verdict yet.

Most of the rest are as at r5 p1: cuts of a control's tooltip that row B5.4 requires (ask `T7-tip-cut`), the pack's
words (asks `T7-price-words`, `T7-pack-words`, `T7-pack-words-r6`), and a rule word not yet known when read cold, which
each term's popout and page say (LN496, LN606).

## Asks filed

To the harness: `T7-pages-at-start`, `T7-phone-tap-face`, `T7-aside-timeout`. To gameplay: `T7-mend-price`, `T7-trooper-trait`,
`T7-close-in-zero`, `T7-scene-before-fight`, `T7-pack-words-r6`. To words: `T7-rules-order`.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The fight's own line stands over the stage until her first action, as core keeps it (rule 175) | Say it only while the fight's start replays | A line gone in the replay is gone before a first-timer reads it; a fight's captions are lines, counted apart from the words at rest, and the dress check passed | Drop the `data-spoken` captions in `client/fight.tsx` and `client/phone/fight.tsx` |
| On a phone what hangs over her and the sand stand on her plate | Keep them as cells of the line's row | Two more cells a tap wide each wrapped the row over Scuff; her plate already holds her marks (L74) | Put the cells back in `client/phone/line.tsx` |
| On a phone the map's key is the kinds of stop alone, and the stops take the skyline's band | Keep the kinds-of-trick row and the band | The map's box was too short to hold a row of stops; each kind says itself on a stop's tag and the fight's bar | `kinds={false}` in `client/phone/pages.tsx`; `!keyApart` in `zineGeometry` |
| The packet's card stand-in is the kind's sign, as the screen draws it | Draw the stand-in Scuff in each card | One sign a kind everywhere (LN617); a small drawn Scuff read less well | Wire `cardPicture` in `client/art.tsx` `look.cardArt` and revert the packet row |
| Kept only the changed renders as finals | Run `keep.py` | `keep.py --check` listed 113 finals to re-encode, all but 7 unchanged in their pixels | Run `keep.py` |
| The fight's own line stays though the cold read would cut it | Cut it from the fight | The first-timer's play found it missing; it says who is after her and why (B5.22, LN578) | Drop the `data-spoken` captions |
| Uncommon's rarity ink is dull bronze | Steel | Bronze stands apart from the common's pearl, the rare's brass and her verdigris | `client/skin.tsx` `rarity.uncommon` |

## Open

Worst first. Each item that waits on another lane names its ask.

1. **The Shop shows the deck for removal at rest, with no way back out** (LN539; worst 3, as the first-timer rated it).
   Core lists every removal as legal on the Shop's page. Ask `T7-removal-back`.
2. **`screen.phone-fits` fails on stops and prices scrolled out of their scroller, and the shell's title settings**
   (99 faults). Asks `T7-phone-scrolled-pictures`, `T7-scroller-end`, `T7-title-settings-phone`.
3. **On the two smallest phones one of four ways open now stands below the map box's fold** (my own; worst 2). At
   844 by 390 and 932 by 430 every way open and her stop stand in the box. At 800 by 360 and 750 by 340 the box (191
   and 171 px high) cannot hold a row of four stops a finger's press wide (280 px), so one is part or wholly below its
   fold, with the box's chevron. At r6 p0's start one of four was in sight at 750 by 340.
4. **The first fights have no trick** (FT 1; worst 2). T5's starter has not merged into the trunk: ask `T5-client-starter`.
5. **A day's scene plays just before a fight it has nothing to do with** (FT 3; worst 2). Ask `T7-scene-before-fight`.
6. **On a phone a tap plays a hand card whose face shows no words** (FT 4; worst 2). Ask `T7-phone-tap-face`.
7. **One-way steps skip the map** (worst 2). Ask `T7-one-way-seen`.
8. **The Wright's chip says "Mend 0"** (worst 1). The landing's words now say the mend. Ask `T7-mend-price`.
9. **A foe's intent chips open no page; people and the foes the built wiki lacks open none** (LN496; worst 1). Asks
   `T7-intent-page`, `T7-people-pages`, `T7-foe-pages`.
10. **Words of the pack's and core's a person would not say** (worst 1). Asks `T7-price-words`, `T7-pack-words`,
    `T7-pack-words-r6`, `T7-trooper-trait`, `T7-close-in-zero`.
11. **The Rules list opens on Dues and Strongbox** (worst 1). Ask `T7-rules-order`.
12. **The title and new-run pages are the shell's flat slate; bare bands at 16:9** (worst 1). Ask `T7-front-pages`.
13. **Story captions mark rule words mid-sentence** (worst 1). Ask `T7-story-terms`.
14. **`pnpm gfx` is red on three scene frames** whose hidden words are counted (worst 1). Ask `T7-covered-words`.
15. **The phone run's "step aside" fails on its time limits** (worst 1; the base has it). Ask `T7-aside-timeout`.
16. **A blocked hit floats "-0"** (worst 1). Ask `T7-blocked-pop`.
17. **The last fight on the 750 by 340 phone** (LS 9; my own; worst 1). Velvet is covered by her ring and plate, and
    Scuff is 25 px tall in `last-receiver`. Not changed this round.
18. **Act 4 itself** (its Rest, and Velvet's fight as an act of its own) waits on ask `T2-fourth-act` (worst 1).
19. **The look's band (`art.screens`)**: no screens composed from this build; the band round takes it.

## Left

- The cold read: 278 lines left for the next run (one run of 120 lines done).
- `pnpm gfx:input` (the desk's input loop): not run. Under this load it takes over half an hour, and the loops, the
  sweep, the probes and the cold read held the one browser slot for the time I had.
- The phone's "step aside": not green (ask `T7-aside-timeout`); the base has it.
- T5 has not merged into the trunk. These wait for it: the four new starter cards' pictures and poses (asks
  `T5-card-*`), the landing line (`T5-landing-words`), and the client tests and walk on the new starter and levels
  (`T5-client-starter`, `T5-client-walk`).
- The last fight on the smallest phone (Open 17), and one way open below the fold on the two smallest phones (Open 3).
- The composed screens for `art.screens`: the band round's.

## Done

- Every finding of the three lookers taken at its cause in the lane, or asked of the lane that owns it.
- 22 regression tests in `client/test/fixer-r6.test.tsx`; each fix broken in turn and caught (my scratch's `mutate.py`:
  24 of 24 caught). Two tests of `client/test/fixer-r5p1.test.tsx` brought to the new design (the phone key's one row, a
  long name at a syllable).
- Codex's four ending pictures and the Sergeant, kept as finals after I opened each; spans measured again.
- The art handoff and the stage sample, in this folder.
- Nine asks filed.
- `docs/yard/only-skating/style/packet-vigil.md`: the stand-in table's card and map rows say what the screen draws.

## Late notes

Read at the start, at each append to my notes and before finishing: 241 rows, LN257 to LN750. LN749 and LN750 are
placed at A6. Every id is in the result.
