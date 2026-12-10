# HP-B: the shell's frame and the art check's scenes (2026-12-10)

For the owner. You asked that the third game's screen look like a video its hero hosts, and that a fight still read at
a glance with every control saying what it does. What any game now gets:

- **A screen can be dressed loudly.** A game can put a picture at the bar's left (the host's face), jokes and counts
  in the bar ("214 watching", "12 subscribed"), a Route line of parts under it, every page inside a rounded window on
  a page, lines said over the fight as captions, and the intro's pictures in the same window. The second game and the
  test games are drawn exactly as before.
- **The dress can never cost a control its meaning or the fight its reading.** A new screen check fails a dress item
  that is a button or looks like one, a dress word hidden from the word count, a caption over an enemy's intent, a
  card or a control, or longer than twelve words, and an end-turn control drawn with no words on it. It is shown on a
  test game dressed as a video, once as loudly as allowed (it passes) and once one step too far (it fails on each).
- **A scene is measured as a scene.** An intro picture or an act's close, shown whole, is held to the busiest scene
  you accepted in Her Mark (its intro and act pictures) and to its own style's colours. Before, both painted drafts of
  the third game moved their scenes where nothing read them. Now a scene beside the screens is always read, and a
  scene with no line to read it against fails.

Not built: the cage seen dropping from above (it waits on the mechanic stage's word; what it needs is below).

Branch `yard-hp-b`, cut from the trunk at 75c425f2b. The progress log is `harness-HP-b.notes.md`; scratch, outside
every checkout, is `yard-hp-scratch/b/`.

## 1. The ask T6-video-bar: whose part is which

**The rule.** What a screen check must read is the shell's part, or is declared to the shell; pure dress is the skin's
and the client's. A check reads numbers, words at rest, controls, lines said over the fight and the window a stage or
a scene stands in, so the shell draws those from what the game declares. A picture, a colour, a shape, a ruled line
and a control's own drawing carry none of these, so the skin and the client draw them as they like, in the shell's
slots. The same table is in the shell's design, `docs/yard/harness/X5-shell.md` ("Grown at the third game's style").

| The frame shows | Whose | How a game declares it |
|---|---|---|
| The host's face at the bar's left | the shell's slot, the game's picture | `BarDress.face`: an art key, drawn ringed in the frame's mark; a stand-in until painted |
| Dress items: a glyph, a number, one short word | the shell's | `BarDress.items` (`DressItem` {glyph, n, word, field?}): each its own block of words, counted at rest, with no tooltip, no focus and nothing to press; a number that counts the run's state names its engine field and is held to the engine's truth |
| The act as the chapter | the game's | `RunBar.middle`: any node |
| The Route line of three parts | the shell's | `BarDress.progress` (`ProgressLine` {word, parts}): one word, each part filled by its share; it fires nothing |
| The stage in a rounded window on a page | the shell's, declared by the game | `GameClient.frame` (`Frame` {window(box), radius}): the shell draws the page and the window's line and clips the stage to the window; the game lays its pages out inside it |
| A scene's picture and lines in that window | the shell's | `SceneWindow` (ui/Frame.tsx); the run's intro is drawn in it when the game has a frame |
| A caption over the stage | the shell's | `Captions` (ui/Caption.tsx; `Caption` {by, text}): a line of words, as the first game's line bubble, at most twelve |
| End turn as the game's drawing with the words End turn | drawing: the skin's; words: the control's | an `ActionButton` with its words on it; the template draws `Dress.endTurn` over them |
| The frame's inks | the skin's | `ShellTokens.frame` {page, line, mark, trough, caption} (optional) |

**The data shape** is in `packages/shell/src/game.ts` and `page.ts` (`ATTR.dress`, `ATTR.caption`,
`ATTR.frameWindow`, `DRESS_PARTS`, `CAPTION_WORDS`). The client template takes it from one optional module,
`harness/scaffold/client/dress.tsx` (`Dress`, `DRESS = null`), and `viewsOf(dress)` draws every page of the run in the
window under the dressed bar. A third game's T7 fills `DRESS` in its copy.

**What the checks read.** The facts walker reads every dress part (its part, its words, the kinds the counter files
them under, and each way it would pass for a control: it is one or holds one, the pointer turns to a hand over it, it
is drawn in a control's own fill and frame), every caption (its words and what of the fight it covers) and each
control's own visible words. The new gate `screen.dress` (T7, G2, G4, J1, F1, F6; row L61-dress) fails:

| Code | What |
|---|---|
| `screen.dress-pressable` | a dress part that is a control, holds one, or looks like one |
| `screen.dress-uncounted` | a dress word filed where the words at rest do not count it |
| `screen.caption-over` | a caption over an intent, a status, a plate, a card or a control |
| `screen.caption-long` | a caption over twelve words |
| `screen.unsaid-control` | on a fight at rest, an enabled control that moves the fight on with no words of its own |

A dress word counts toward the fight's words at rest like any screen word, so the existing gate holds the total; the
Route line is no control, so nothing fires from it.

**Shown on the fixture in a real browser.** `games/stub-frame` is the stub dressed as a video (its client in its own
folder): the face, "214 watching", "1 liked", "0 kept" (the relics the run holds, held to the engine), "Act 1" as the
chapter, a Route line of three parts, a window on a pale page, the foe's line over the stage, the intro in the window,
and END TURN under a play disc. `pnpm gfx --game stub-frame` draws its 33 frames at five sizes, 0 failing, and every
screen check that reads frame facts passes on its 165 pages (`screen.dress` reads 725 dress parts and 130 captions;
the fight's words at rest at most 17 of 30; truth, glyphs, clipping, covered, contrast, text size, the hand).
`packages/shell/gfx/input/dress.spec.ts` opens its first fight at 1024 by 768 and 1440 by 900 and reads it with the
walker: the dress parts and the caption as declared, the kept count the engine's, END TURN's words, and
`screen.dress` finds nothing. Photographs: `packages/shell/gfx/out/dress/`.

**Every existing game drawn as before.** A bar with no dress is the old markup, the app draws no frame without one,
and the template's numbers are the same without a window. Checked markup for markup: every scripted frame's page at
1024 by 768, 1280 by 720 and 1440 by 900, and every intro screen at two motion levels, rendered at the base
(75c425f2b) and at this branch, the art's checkout path set aside: the stub 117 pages, the map's fixture 117 (21 of
them map pages), the bench 102, the second game 162; none differs, and none again against the trunk after it merged
(the stub, the map's fixture and the bench). `pnpm gfx` and `pnpm gfx:input` on the stub and the map's fixture: green,
the dress spec skipped (no frame); the second game's: below.

## 2. How loudly a skin may dress the frame

The two composed examples are the fixture's two dresses at 1024 by 768 and 1440 by 900 (`dress.spec.ts`):

- **As loudly as allowed: passes.** Every dress item, the face, the chapter, the Route line, the window and its page,
  a caption at the stage's top, END TURN under a play disc. The fight's words at rest are 17 of the 30 allowed.
- **One step past the line: stopped, each step on its own code** (`?dress=over`): a "Subscribe" item that is a button
  in a button's fill and frame (`screen.dress-pressable`, with all three reasons); END TURN's words hidden behind its
  disc (`screen.unsaid-control`); the caption moved onto the enemy's intent (`screen.caption-over`).

So a skin may use any picture for the face, any glyphs and jokes in the items, any inks, any radius and gutter of the
window, captions anywhere clear of the fight's parts, and any drawing for the end turn with its words on it. The checks
stop a fake control, a control whose meaning is lost, and a fight harder to read, and nothing else. Four plants hold
them (`harness/plants/screen/dress-pressable`, `dress-uncounted`, `caption-over`, `unsaid-end-turn`).

Set aside: a button drawn outside the dress that takes no action. The dress is what a game declares; a plain button
that does nothing is not one the checks can tell from a settings radio or a close button without a list of exceptions.

## 3. The ask T6-scene-line: a reading for scenes

- **The data shape.** A picture in a folder named `scenes` is a scene (tools/art/check/batch.ts, kind `scene`), and a
  `screens` folder brings the `scenes` folder beside it, so a scene moved out of the screens is still read. The
  references gain `accepted.scenes` (the scenes the owner accepted, measured as composed screens are: a scene's own busy
  line, its figure band at each width a game ships) and `picked.scenes` (the picked style's own kept scenes and the
  least hues they hold).
- **The reading** (rules.ts `scenes`): each scene holds at least the hues of its style's own least kept scene, and its
  figure band is at most the busiest accepted scene's at its width. A scene under references with no reading for
  scenes fails, never passes unread. `art.screens` reads the scenes beside its screens; a game that composed no scene
  is not read on them. Recorded with `record.ts --scenes` and `--style-scenes`; `--carry-scenes` carries the first
  game's accepted scenes into a game that has none of its own, measuring nothing.
- **Recorded from the first game.** Its intro and act pictures (`final/B/panel.intro.*`, `panel.a1-3.*`), read only
  from the one checkout that holds its art: 14 of its 20 (the other 6 are not pulled from the art store there). The busy line: 22.2% at
  1024 wide, 25.4% at 1280, 26.7% at 1440, 27.5% at 1920, 27.8% at 2560 (its third act's office); a fight's line is
  12.1% at 1024. Its style's own least hues: 1.76. In `tools/art/check/references/four-dollars.json`.
- **Plants**: `art.busy-scene` (a grid laid over each scene) and `art.scene-no-line` (the references' scene readings
  taken out); `tools/art/check/scenes.test.ts`, 9 tests, the batch's test red at the base.

What it reads of the live games, read only, on scratch copies of their references with the lines as their lanes
would record them:

| Scenes | Hues (line) | Figure band (line) | Verdict |
|---|---|---|---|
| The third game's kept Act 1 close, 1024 by 768 | 4.48 (4.48, its own) | 24.6% (22.2%) | fails: busier at 1024 than any accepted scene |
| the same, 2560 by 1440 | 5.06 | 23.0% (27.8%) | passes |
| Its round-2 draft 1's Act 1 close, both sizes | 4.75 to 4.82 | 19.5%, 22.8% | passes |
| Its draft 2's, both sizes | 2.65 | 25.6%, 26.2% | fails on hues and at 1024 on the band |
| The kept close against its live references | | | fails: no reading for scenes recorded |
| The second game | | | no scenes composed; its two kept panels are bare pictures at 1672 wide, read by the picture parts |

## 4. The cage seen arriving from above (not built)

HO's defeat look that stays left the drop: it waits on T3 saying the cage is seen arriving. If it is asked, the stage
table needs:

- `StageTable.looks(art)` gains a drop beside `defeat: "stays"`: the art key of what falls (the cage's own picture, or
  none when the defeat pose is painted in its cage) and whether the dropped picture stays drawn over the figure or gives
  way to the defeat pose as it lands.
- The stage's timing (stage/timing.ts) gives the fall a time by the figure's weight and the motion level; at motion
  off it lands at once, with no fall drawn.
- The replay's going time (`setGoing`) counts the fall, so a cut waits for it, and the no-WebGL fallback draws it landed.
- The art table answers the falling thing's key, and the wiring check asks for it.
- Nothing in the cue table: the `defeat` beat names who, and the look is the figure's.
- Its test: a figure with a drop is drawn above its head when its defeat beat starts and on its feet line when the beat
  ends, then in its defeat pose; at motion off, in its pose at once.

## Set aside, with why

- **A check on every button that does nothing.** The shell's pages hold plain buttons that name no control (the
  settings' radios, a close button); a general rule would need a list of exceptions. The dress is what a game declares,
  and every declared part is held.
- **Captions counted with the words at rest.** A caption is a line, as the first game's line bubble is: counted
  apart, held to twelve words and to standing clear of the fight's parts. Counted at rest, every line of five words
  would fail the block rule.
- **A new kind of page or a chapter part.** The chapter is any node in the bar's middle; the frame needs no page kind.
- **A whole-frame busy reading for scenes.** It would change screen.py, and every anchor a game has recorded would read
  stale. A scene is read on the same figure band as a screen, against its own line.
- **A strong-colour floor for scenes.** Printed beside each scene; the ask named the hues.
- **Writing the live games' references.** They are their lanes'; the steps are below.

## For the checker: lines in files this unit does not own

- `harness/ledger/rows.json`: one row appended, `L61-dress` (an every-game instruction, held by `screen.dress`),
  written by `pnpm yard note` in a scratch runs folder (pending, then bound to the check); no other row is touched.
- No stage text needs a line for the gates: `screen.dress` and `art.screens` say what they read (`needs`), which the
  briefs of T7, G2, G4, J1, F1 and F6 (and T7, G1, G3, F1) print. One line would serve a later game sooner, in
  `harness/stages/T6.synthesis.md` beside its `--style-screens` line, if it has room: "If the kept style composed a
  scene shown whole, record its own scenes' hues (`record.ts --style-scenes <its scenes folder>`) and carry the
  accepted scenes' line (`record.ts --carry-scenes`) into the references."
- Optional, the session's: the third game's LN24 and LN26 hold, in part, what `screen.dress` checks (`gameRows: true`
  lets a game's row bind to it). A part of each can be bound, as LN12-licence was:
  `pnpm yard note --game beast --bind LN24-controls --held check:screen.dress --mark instruction --alone "the third game's dress, a made-up video site's" "The video dress never passes for a control, and every control keeps its plain words."`
  LN26's other half (a fight reads at a glance as a video being watched) stays a judge's.

What each live game must change to use it (a note to the stage that does it):

- **The third game**, its graphics lane before T7 (from the trunk checkout's root):
  `node yard/tools/art/check/record.ts --carry-scenes --into docs/yard/beast/style/references.json`, then
  `node yard/tools/art/check/record.ts --style-scenes art-runs/yard-beast/style/gloss/scenes --into docs/yard/beast/style/references.json --what "the kept style gloss's own scenes"`.
  Without them a scene composed beside its screens fails `art.screens` at T7. With them its kept Act 1 close fails at
  1024 wide (24.6% against 22.2%): the lane calms it at 1024, or the owner accepts it and it is recorded as the game's
  own (`record.ts --scenes`). At T7 its client fills `DRESS` in its copy of `harness/scaffold/client/dress.tsx` (the
  frame's fixture, `games/stub-frame/client/index.tsx`, is the worked example), its skin gives `frame` inks, and
  `screen.dress` holds the result.
- **The second game**: nothing until it composes a scene; then the same two commands on its references and scenes.
- **Her Mark**: nothing. Its references gain the accepted scenes; its pages, wiki and trace are the same.

## The asks' answers

From the trunk checkout's `yard/`, after the merge:

- `pnpm yard ask --game beast --answer T6-video-bar --by harness --how "what a screen check reads is the shell's or declared to it, pure dress is the skin's: the shell gives the bar's face, dress items (a glyph, a number, a word, never a control) and progress line (BarDress), the window the stage and a scene stand in (Frame, SceneWindow), captions (Caption); the template's dress.tsx and viewsOf draw them; screen.dress fails a dress part that passes for a control, a dress word the count skips, a caption over the fight's parts, an end turn with no words (packages/shell/src/game.ts, ui/RunBar.tsx, ui/Frame.tsx, ui/Caption.tsx; harness/scaffold/client/dress.tsx; docs/yard/harness/X5-shell.md; HP-B 314e9016d 2a04d8027)"`
- `pnpm yard ask --game beast --answer T6-scene-line --by harness --how "a folder named scenes is read as scenes and a screens folder brings the scenes beside it; each scene holds the picked style's own least hues (record.ts --style-scenes) and at most the busiest accepted scene's figure band at its width (record.ts --scenes; --carry-scenes carries the first game's intro and act pictures); a scene with no reading fails; art.screens reads them (tools/art/check rules.ts scenes, batch.ts; HP-B 8bcc2cda4 787ffbbd4)"`

## Runs

At the head with the trunk merged (fa5290f09 and the commits after it; the trunk merged again at 146eefa1c, which
brought only the live games' records and ledger rows), every test with `TMPDIR` in the unit's scratch folder. The logs
are in `yard-hp-scratch/b/finish/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | 32 of 34 projects clean; `games/delve/client` and its tests fail with the same 4 errors at the trunk (the second game's pack at T4 round 3 dropped an op its client still names). Before the merge (70eea8de7): 34 projects clean, the base's 33 and the frame fixture's client |
| `pnpm yard ledger check` | ok: 262 rows, 76 checks, 134 plants (the trunk's 261 rows and L61-dress; 75 checks and `screen.dress`; 128 plants and six), after the second merge of the trunk (146eefa1c); the brief, intake and screen suites again: 84, 103, 215 |
| `vitest --config harness/test/vitest.config.ts` | 363 passed |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/checks/screen/test/vitest.config.ts` | 215 passed (211 and `dress.test.ts`'s 4) |
| `vitest --config harness/intake/test/vitest.config.ts` | 103 passed |
| `vitest --config packages/shell/vitest.config.ts` | 313 passed (309 and `test/dress.test.tsx`'s 4) |
| `vitest --config tools/art/check/vitest.config.ts` | 68 passed, 14 skipped without the first game's art in this checkout; with it from the checkout that holds it, 76 passed and 6 failed, the same 6 failing at the base with that art (its `raw/B-orange` and kin are not pulled there) |
| `vitest --config tools/art/vitest.config.ts` | 74 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed, 467 s |
| `pnpm game --workers 2 --game four-dollars` | ok in 377 s (fast tests 4,239 passed, 22 skipped; wiki check 360 pages) |
| `pnpm game --workers 2 --game stub`, `--game stub-map` | ok in 387 s and 340 s |
| `pnpm gfx --game stub-frame` | green: 33 frames, 0 failing; facts at five sizes; every screen check of frame facts passes on them (`screen.dress` 725 dress parts, 130 captions; covered empty; resize sweep 8 screens) |
| `pnpm gfx:input --game stub-frame` | 41 passed (the shell's 37 and `dress.spec.ts`'s 4) |
| `pnpm gfx`, `pnpm gfx:input` on the stub | green; 37 passed, 4 skipped (the dress spec: no frame) |
| `pnpm gfx`, `pnpm gfx:input` on the map's fixture | green; 37 passed, 4 skipped; `screen.map-shows-ahead` 40 run pages, `screen.harder-way` 35, as HO left them |
| `pnpm gfx`, `pnpm gfx:input` on the second game | at this branch before the merge (70eea8de7, a copy outside the checkout, its art from the graphics lane's checkout, read only): green, 52 frames, 0 failing; 37 passed, 4 skipped. After the merge its client does not typecheck at the trunk either (above), so its loops wait on its own lane |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (804 s) |
