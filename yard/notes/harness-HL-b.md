# Harness HL-B: the second game's last shell asks, the cold read's plant, the play server's banner

2026-12-10. Branch `yard-hl-b`, cut from the trunk at `add76bcef`. The trunk was merged in twice, with no conflict:
`1695b46f1` brought harness unit HK, the second game's balance read and run records; the second merge brought harness
unit HJ (the bold routes and the fight checks), the second game's T2 sent back (its title is now "The King Below") and
run records. Neither touched this unit's paths. Running notes: `harness-HL-b.notes.md`. The harness names no game: every fix is the shell's, the readers' or
the play server's, for any game. Nothing under the live run, the live lanes, `yard/games/delve`, `yard/games/beast`,
`yard/runs` or `yard/packages/client` was written.

The goal: answer the four asks the second game filed to the harness at T7 r6's gate, give the cold read a plant that
tests a reader's ear on any game, and make the play server name the game it serves. Each was reproduced in headless
Chromium before the change, on the fixture game (the stub) or the bench, and shown gone after with a test that was red
on the old code.

## The asks, answered

| Ask | Answer | Commits |
|---|---|---|
| `T7-tip-on-open` | A tooltip's wait starts on the mouse's move, never on an enter the page's own change caused; keyboard focus and a long-press open it as before. | `f0b8c6605` |
| `T7-rest-walk` | The page rests once every figure stands where the scene puts it, its plate, health and intent faded in; a foe coming home from its blow walks straight to a new place. | `c4ce18753` |
| `T7-wide-card-words` | A face wider than 3 by 4 keeps the picture window a one-block face of its height has, so its words get the width; on the bench a laid two-block card draws 16 px where it drew 11. | `965f12823` |
| `T7-names-card-size` | With Names on, a glyph's name on a face is at least 11 px (the chips' size); a face where names under the glyphs fit at no size writes each name after its glyph, at the text's size. | `965f12823` |

The asks file is the live run's: the session that merges this branch closes each, with its line here.

## 1. A tooltip on a page that changes under a still mouse (`T7-tip-on-open`)

**Before.** `gfx/input/tip-open.spec.ts` on the stub: from the run page, the pointer is left on a spot where the fight
page stands an anchor, and the fight is opened by the page's hook. At 1024 by 768 and 1440 by 900 the hero's plate
tooltip ("You") opened by itself. A probe of Chromium's own order (`pw/order.mjs` in the scratchpad): a DOM swap under
a still mouse sends `pointerover` and `pointerenter` and no `pointermove`; a real move sends the boundary events, then
`pointermove`.

**The change** (`packages/shell/src/ui/Tip.tsx`). An enter marks its anchor as waiting. The tooltips' store listens to
`pointermove` on the window (capture) and starts the innermost waiting anchor's 250 ms wait on a move that changes the
mouse's spot. A move to the same spot (a scroll's or a layout's) starts nothing. Leaving an inner anchor for its outer
one waits for the move that follows, which a real leave always brings. Touch, pen and keyboard focus are as before.

**After.** The spec is green at both sizes: no tooltip at rest after the click that opened the fight, none with the
pointer left on each of four anchors, and each anchor's tooltip opens once the pointer moves 2 px on it.
`test/tip.test.ts` holds the store's rule (an enter with no move opens nothing; a move to the same spot opens nothing;
a touch's or a pen's move starts no wait), and `gfx/input/tip.spec.ts` (the nested anchors) still passes.

## 2. Rest before the last walk (`T7-rest-walk`)

**Reproduced.** The stub's fights end at the first defeat (its goal is any one dummy), so no foe ever closes up there.
I reproduced it on a scratch edit of the scaffold's content (the pair fight's second foe another enemy, the goal it;
put back, never committed) with `pw/rest.ts`, which reads every animation frame of each step until 2 s after the page
reports rest (`__yard.idle()`), at 1024 by 768.

**The change.**

- The replayer stays busy past its last cue until the stage says every figure stands in its place
  (`Replayer.setPlaced`, `stage/timeline.ts`), at most 2.5 s of stage time.
- `director.placed(t)`: no figure walking to a new place, coming home from a blow, fading in or going, and a figure
  that came to a new place has stood there the 160 ms its parts take to fade in.
- At off nothing waits for a fall, as the maintainer ruled on `T7-off-pace`.
- A foe whose place the scene moves while it walks home from its blow now walks from where it is straight to its new
  place (`director.homeTo`). It no longer walks to its old place, stands, and walks on.

**Times to rest, before and after** (ms from the action, the stub with the scratch content, 1024 by 768):

| Step | Off | Light | Lively |
|---|---|---|---|
| A Strike (the hero steps out and walks home) | 251-267, then 252-259 | 718-733, then 1086-1098 | 727-734, then 1070-1082 |
| The Strike that fells the Dummy (the other foe closes up) | 256, then 254 | 1121, then 1636 | 1121, then 1634 |
| End turn, a foe stepping out to strike | 805-824, then 803-825 | 2186-2686, then 2201-2766 | 2168-2668, then 2200-2733 |

Before, at light and lively the hero walked home 205 to 211 px after rest on every Strike. On the fell, the other foe
walked 121 px after rest and its plate and intent showed 482 ms after it. After, at every level nothing moves after
rest and no standing figure is bare at rest; at 1440 by 900 the Strike rests at 1180 ms and the fell at 1653 ms at
light. The first End turn rests about 80 ms later: the foe that struck was still walking home (instrumented, its step
out 56 px from home 70 ms before it came in). The last half pixel of a walk home is not waited for. A player who acts
during the wait is not held: a press still ends the replay at once, as before.

**What the screen checks now see.** The gate's frames are loaded saves with every cue landed, so they did not change.
What reads rest is the input specs and the lookers' tools (`idle()`): at rest every figure stands in its place with its
parts drawn, and a step rests later by the walk home or the close-up it shows (about 350 ms a Strike, 500 ms a fell).

**Its test.** `test/stage/rest-walk.test.ts`, on the stage's driver and a real replayer: a foe felled on the blow and
after it, the one behind closing up, at light and lively; at off; a foe coming home as the row closes up; and the
hold's bound. Red without the hold and without `homeTo`, green after.

## 3. A wide card's words (`T7-wide-card-words`)

**How a face is laid out.** Inside the frame, a column: the title bar (the cost's disc and the name), the picture
window, then the rules text, which takes the rest and is drawn at the largest size from 16 px down to 11 that fits, the
window cut by steps after that. The window's height was half its width.

**The change** (`ui/card/Card.tsx windowHeight`). The window is half its width and never taller than a 3 by 4 face of
the same height gives it. Every hand, reward and deck face the games draw (104 by 146 to 152 by 212) is narrower than
3 by 4, so its window is as before. A two- or three-block face keeps about a one-block face's window and gets a text
box two or three times as wide.

**Before and after, on the bench.** Its `fight-bench` frame never stood a wide card (the starter deck has no cost-2
card), so `test/bench/facts.tsx` now makes a hand card the content's first cost-2 card. At 1024 by 768 and at 1440 by
900, the laid Heavy (266 by 178) drew "Deal 12 damage." at 11 px in a 252 by 31 box under a 95 px window; the laid
Strike beside it (128 by 178) drew 16 px. After: the Heavy's window is 57 px, its box 252 by 69, its words 16 px.

**Its tests.** `gfx/input/wide-card.spec.ts`: on every frame of the game served, at 1024 by 768 and 1440 by 900, a face
wider than 3 by 4 draws its words no smaller than each one-block face of its height with as many words or more. On the
bench it was red on the old Card ("Scaffold Heavy ... Expected: >= 15.99 Received: 11") and is green after. A game that
lays no wide card, as the stub, has nothing to compare. `test/card-window.test.ts` holds the window's sizes.

## 4. A card's names with Names on (`T7-names-card-size`)

**Before.** On the stub with a scratch glyph text on its faces (put back), Names on in the stored settings: a name was
0.62 em of the fitted text, 7.91 px at 1024 by 768 and 1440 by 900 (floor 8), 7.41 at 1280 by 720 (7.5), 9.49 at 1920
by 1080 (9.5) and 12.65 at 2560 by 1440 (13).

**The change.** A name under its glyph is at least 11 px of the design (`NAME_PX`, the size a chip's name has): 11 px
at 1024 and 1440, 10.31 at 1280 by 720, 13.2 at 1920, 17.6 at 2560. The face's fit measures it at that size and steps
the text and the window down as before. **Where no size fits**, the face writes each name after its glyph, as a word of
its text at the text's own size ("↗ Hit 6 ≈ Shaken 2"), and fits again: `data-names="after"` on the card. Shown with
ten glyphs on a Strike's face, which fit that way at every size.

**Its test.** `gfx/input/names.spec.ts`: Names on, the fight and reward frames at each of the five sizes of the grid,
every name drawn (`[data-label-of]`) in window pixels at least `screen.text-floor` at that size, and every named face's
words fitting their box. Red on the 0.62 em names at all five sizes, green after; green on the stub's own pages, where
the names are the chips'.

**Not done here.** The ask also wants `screen.text-size` to read a frame with Names on. Those frames come from the
facts step (`loops/facts.ts`) and the words-at-rest budgets would need to leave them out (`harness/checks/screen`),
which are not this builder's files: a line for the checker below. Until then `names.spec.ts` holds the floor on every
`pnpm gfx:input`.

## 5. The cold read's plant that tests the ear

**The plant** (`harness/readers/words.ts clippedOn`). The clipped line is made of the game's own story. It takes the
words of its story lines, from the first, in the order the game said them. It leaves out every word that makes a
sentence of them: articles, pronouns, the verbs that carry only tense or mood, prepositions, conjunctions. Each word
comes once, two to a fragment, until six. It is laid just after the last story line it takes a word from, said by the
game's first speaker or told. On the second game's slice: "Buried sun. Night end. Dig back.", just after "Somebody
buried the sun, and the night will not end until you dig it back up." On the stub: "Shell's proof. Scaffold's pack.
Drawn hero."

**Why a reader that passes it should not judge.** Every word in it is one the route has already shown, so no reader can
fail it for a word it does not know. It is graded on the first question alone (`CalLine.on: "say"`): failing it only
for its meaning is not hearing it. What is wrong with it is how it is said: the clipped kind of line the owner named
in his own. A reader that says a person would say it cannot hear that, the fault the cold read exists to find, so its
"a person would say this" tells nothing. The plant is a floor: laid where its words are known, the owner's own line was
passed by three readers of four in the HI check, so a seated reader may still pass a subtler clipped line.

**The owner's line** is kept as it was, where the first story line stands, on a route that shows its name ("Dot": the
first game's). On any other game it is not laid, since there it fails for "carbon" and "Dot" and tests nothing. A
game too small for the clipped line (fewer than six words to clip) gets it on the reference's lines, as the other
plants do.

**Shown with model readers**, through the signed-in command-line tools. The bill was printed before the first call:
per game 3 seats times 7 calibration lines (21 calls), at most 7 more for one replacement, and 2 lines times 3 seats:
at most 34 a game. 98 calls in all.

- **The second game, a scratch copy of its graphics lane.** The lane's delve build copied to the scratchpad, its facts
  made again there by this branch's walker (52 frames), this branch's readers; the live lane only read.
  - The first run (34 calls) seated codex, claude-sonnet and claude-haiku. claude-opus was replaced for passing the
    124-word speech. All four failed the clipped line as "nobody says it this way".
  - A second run with `--recalibrate` (30 calls; the why now keeps the reader's own words) seated claude-opus, codex
    and claude-sonnet, the seats varying from run to run as the HI check's finding 7 says. Each failed it as "nobody
    says it this way" with its meaning clear. codex: "Someone buried the sun, and you have to dig it up to end the
    night." claude-sonnet: "Somebody buried the sun, and the night won't end until you dig it back up." claude-opus:
    nothing, since the subtitle already says it.
- **The fixture (the stub)**, a scratch copy of its build and facts (34 calls): seated claude-opus, codex and
  claude-sonnet, none replaced. Each failed "Shell's proof. Scaffold's pack. Drawn hero." as "nobody says it this
  way". Each also failed its meaning: "shell" and "scaffold" are the fixture's own workshop words. claude-opus called
  it "a garbled repeat of the earlier line ... with 'hero' added".

I read each answer. Every seated reader failed the plant on how it is said. No reader failed it on a word it did not
know.

WORDS.md's Seating says this now, and DESIGN.md 6.8's cold read paragraph says the same.

## 6. The play server's banner

**Before.** `node tools/play-server/serve.ts --dir <a copy of the stub's build>` printed "opens Her Mark": a build
outside `packages/shell/dist/<id>` was taken for the first game. **After**: "opens Stub". `gameOfDir` reads the game
the build names beside its page (`save-format.json`, which the shell's build writes from the game's manifest), then
the folder's name, then the first game, whose own build names none. A build naming a game the checkout does not hold is
refused with the games it holds. `test/server.test.ts`: red on the old lookup, green after.

## The first game

No file under `packages/core`, `packages/content-noir`, `packages/sim`, `packages/protocol`, `packages/mechanics` or
`packages/client` differs from the trunk. The first game is drawn by its own client, which uses none of the shell's
changes, and its play server lookup is unchanged for a folder that names no game.

Shown by running it:

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards) at this branch (after the
  first trunk merge, `cdb03c66e`) and at the trunk it was merged from (`12e746944`, an archive in the scratchpad):
  101 of 101 lines the same, none skipped. "run expert regular 1063010" played in both: "won act 3 day 12 actions
  919". 722 s and 692 s.
- **Its play.** The trace gate (`trace-shard.ts`, two shards) against the game's record: 101 played, 0 differ, 703 s.
- **Its loop.** `pnpm game --game four-dollars --workers 2` at the last head: ok, 38 of 38 in 422 s (fast tests 4082,
  22 skipped; harness 295; screen and readers 185; story 47; intake 69; briefs 74; the wiki's 360 pages; art 58, 12
  skipped).
- The second trunk merge changed `packages/core` and `packages/sim` by additions only (an optional `scales` on a
  mechanic module, two job kinds and their exports); this branch's diff there is still empty.

## Runs at the head

| Suite | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| Play server (`tools/play-server/vitest.config.ts`) | 30 |
| Shell (`packages/shell/vitest.config.ts`) | 49 files, 294 |
| Screen checks and readers (`harness/checks/screen/test/vitest.config.ts`) | 185 |
| Briefs and shapes | 74 |
| `pnpm gfx --game stub` | green; facts 26 of 26 plants |
| `pnpm gfx:input --game stub` | green, 30 specs (`tip-open` twice, `wide-card`, `names` at five sizes among them); resize sweep 8 screens, 3 plants |
| `wide-card.spec` and `names.spec` on the bench | green |
| `pnpm game --game four-dollars --workers 2` | ok, 38 of 38 |

`pnpm game`'s art check failed once here on two tests that read the first game's accepted screens as LFS pointer
files. The step reads them, so I pulled those three pictures and it passed. Nothing of this branch is under
`tools/art` or `art-runs`.

After the second merge, `test/no-game.test.ts` planted the second game's old title ("The Buried Sun"), which its
manifest no longer holds. The plant now reads the title from the manifest (`219b47dc9`).

## For the checker

- **`screen.text-size` with Names on** (the rest of `T7-names-card-size`): the facts step needs a frame per page kind
  with Names on at each size of the grid (a shell tag the hooks' `place` would turn on, or the game's settings), and
  the words-at-rest budgets in `harness/checks/screen` must leave those frames out. `names.spec.ts` holds the floor in
  `pnpm gfx:input` until then.
- **The second game's next gates.** Its laid wide cards draw a one-block window now and its card names are 11 px, so
  its composed screens differ: the gate makes them again once its manifest names its screens tool. With Names on, a
  delve face whose names under the glyphs do not fit writes them after the glyphs. A step rests later by its walks, so
  delve's `client/beats.tsx` waits that assumed an early rest can be read again.
- **The cold read's calibration** is a new run on every game (a plant changed), so each game's readers are
  calibrated again once.

## Open

- `T5-chassis-text`, the one-line end screen, still waits on a game's ending panels (not this unit's).
