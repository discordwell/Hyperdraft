# Harness HM-B: what the stories and the style stage asked

2026-12-10. Branch `yard-hm-b`, cut from the trunk at `8fa4e2294`. The trunk was merged in four times, with no conflict:
- `cae1cb609`: beast's T2 rounds 1 to 3, and the briefs test fix.
- `f38b3da9c`: delve's T6 round 4, the `--launched` fix and run records.
- `356896c7c`: the first game's words build (`c9db978c6`). Of this unit's paths it touched only two story plants'
  words, which no change here meets.
- `b5e8062b4`: the owner's rows for beast, in the ledger. Running notes: `harness-HM-b.notes.md`. The harness names no game: each
fix is for any game, and a game's data stays in its own folders. Nothing under the live run, the live lanes,
`yard/games/delve`, `yard/games/beast`, `yard/runs` or `yard/packages/client` was written.

Each item was reproduced before the change, on the fixture game (the stub), the example built style or a scratch copy,
and shown gone after with a test or a plant that fails on the old code.

## The asks, answered

| Ask | Answer | Commits |
|---|---|---|
| `T2-intro-pictures` (delve, beast) | An introduction may be screens drawn one at a time: each a picture's key and its lines, each line the telling's or a named person's. CONTINUE goes on, SKIP leaves the rest, Escape skips; the go-on control takes the focus, so Enter and Space go on; a press anywhere goes on; touch as a press. The page under it is inert, and no action or undo is taken behind it. A stand-in is drawn under a key with no picture, and the facts say so. `screen.intro-read` holds a page of every screen, every line drawn, no stand-in, and asks its readers of the last screen with the screens before it told in order. The cold read meets the screens in order. A game that gives one page of words is drawn as before. | `17edfc277`, `778cec1af`, `58bab1b5f` |
| `T2-entry-titles` (beast) | A research folder may keep `titles/<list>.json`, each title with where it is from and the date read. `research.names-list` (from T2) and `research.names` (F6) list every name of the manifest, the bible, the pack and the client that equals a title, with case, accents, punctuation and a leading article dropped. A name that only holds a title's word passes, and so does the game's own word (`belongs/own.txt`). | `be0081eac` |
| `T6-built-skip` (delve) | `pnpm art:build` names every model, scene and stray file it did not render, with why, and exits 1 when the style's own table plans the picture one is named for. The record keeps a hash of each model and scene; the art check reads a batch older than its models (a model renamed or changed since) as a fault, never a throw. | `81d7b0bae` |
| `T7-names-card-size`, its rest (delve) | The facts step records one frame of each kind of page with Names on at every size, kept apart in the index. `screen.text-size` reads them, and fails a shell game's facts that hold none. No other check reads them, so the words-at-rest budgets leave them out. | `934a9f08b` |

The asks files are the live run's. The session that merges this branch closes each one, with its line here.

## 1. An introduction of pictured screens (`T2-intro-pictures`)

**Before.** `Intro` held `lines`, `who` and `doing`. The shell drew one page of text, and a game had no way to declare
a picture. `screen.intro-read` read one page.

**What a game declares** (`packages/shell/src/game.ts`):

```ts
export type IntroLine = string | { readonly by: string; readonly text: string };
export type IntroScreen = { readonly picture: string; readonly lines: readonly IntroLine[] };
export type Intro = { readonly who: string; readonly doing: string } & (
  | { readonly lines: readonly string[]; readonly screens?: never }
  | { readonly screens: readonly [IntroScreen, ...IntroScreen[]]; readonly lines?: never }
);
```

- `picture` is the art table's key: a final `panel.<id>` is `panel/<id>` (`art/names.ts` `callOf`).
- A line given as a string is the telling's own. A line given as `{ by, text }` is said by `by`, the name the story
  gives the speaker.
- `who` and `doing` are as before: the intro question's right answers, never shown.

**The shell.**
- `app/Intro.tsx` draws one screen. The picture carries the screen, sized to the plate's shape. The lines stand under
  it, each speaker's name over its line. SKIP, the screen dots and CONTINUE sit along the bottom. The lines' room is
  the tallest screen's, so the picture and the controls stand still from screen to screen.
- The screen comes in over 220 ms at light and 380 ms at lively. At off, and on a frozen page, it is drawn whole.
- The store (`app/store.ts`):
  - `ShellState.introAt` is the screen drawn.
  - `introOn` goes on a screen, or closes the intro after its last screen.
  - `closeIntro` skips the rest, and `cancel` (Escape) calls it.
  - `press` is refused with `INTRO_OPEN` while the intro is drawn, and `undo` takes nothing back.
- `App.tsx` makes the page, its stage and any panel `inert` under the intro.
- The hooks: `place` reads `intro-screen:<n>` (`page.ts` `INTRO_SCREEN_TAG`). `facts().intro` is `IntroFacts`: every
  screen as declared, the screen drawn (`at`), and `standIn`, true when the art table has no picture under its key.
- One page of words is drawn as before, with its CONTINUE focused and the page under it inert. Its facts say only
  `{ who, doing }`, as before.

**The template** (`harness/scaffold/client`) now has three screens: `panel/intro_dark`, `panel/intro_grid` and
`panel/intro_bottom`. The third screen has a line said by the Scaffold Dummy. The template's `facts.tsx` scripts one
frame of each screen, tagged `intro` and `intro-screen:<n>`, from `introScreens(INTRO)`. Its art table draws a
`panel/` key's stand-in as the backdrop with a figure in it.

**The checks and readers.**
- `screen.intro-read`:
  - fails a screen with no recorded frame (`screen.intro-screen-missing`);
  - fails a line or a speaker a screen's page does not draw (`screen.intro-line-undrawn`);
  - fails a screen whose picture is its stand-in (`screen.intro-stand-in`), except on the template's own intro;
  - then reads the readers' verdict as before.
- The intro question (`harness/readers/intro.ts`):
  - It is asked of the last screen only. Its words tell the lines of the screens before it, in order, with each
    speaker's name.
  - Every screen's page declares the same intro, so the reader stage builds one question from any of them. Its `main`
    is unchanged.
  - Its `no-who` plant takes the lines that say who out of the told screens too. It carries its own question
    (`Question.calibrate.plants[...].question`, `types.ts`), which `pictures.ts` hands to the planted frame.
  - One page of words is asked in the same words as before.
- The cold read's route (`harness/readers/words.ts`):
  - It orders intro pages by their screen.
  - On an intro page it reads only the intro's own words. Before, the stub's route met the fight's labels under the
    intro ("Deck 10", "Play Scaffold Strike on Scaffold Dummy") before the intro's first line.

**Shown.**
- In a real browser (headless Chromium, the stub with three screens), at 1024 by 768 and 1440 by 900, at off, light and
  lively, each by mouse, keyboard and touch (scratch `repro/intro-browser.ts`, then `gfx/input/intro.spec.ts`):
  - every screen draws its picture (a stand-in), its lines and the Scaffold Dummy's name;
  - SKIP and CONTINUE are inside the window, and CONTINUE has the focus;
  - Tab never leaves the introduction;
  - CONTINUE, Enter, Space, a tap and SKIP each do what they say, and Escape skips;
  - no page error.
  - The pictures are 968 by 545 at 1024 by 768 and 1208 by 680 at 1440 by 900, the same on every screen.
- `gfx/input/intro.spec.ts` (7 tests) passes on the stub. With the page's `inert` taken out it fails: "Tab 2 stays in
  the introduction".
- Model readers on the stub, on a scratch root with a scratch key:
  - `node harness/readers/stage.ts --game stub --question intro` seated claude-opus, codex and claude-haiku.
  - It replaced claude-sonnet for passing the no-who plant, so the plant bites.
  - `screen.intro-read` then passes on the stub: "3 intro screens, 3 recorded at 1440x900 ... 1 read by 2 or more of 3
    trusted readers". 11 calls.
- Tests:
  - `packages/shell/test/intro.test.ts`: 4 new (the store, the drawing, the facts).
  - `harness/readers/test/intro.test.ts`: 4 new (the question, the gate's screens part, the plants, the route), red on
    the old code.
  - Plants `screen.intro-screen-missing` and `screen.intro-stand-in`.
  - `gfx/input/layers.spec.ts` and `gfx/input/play.spec.ts` now press an intro of screens one screen at a time.

**What delve's client writes** (its lanes, at the stage that declares its intro once G1 has the pictures):
- `client/intro.ts`: `screens` in place of `lines`. From the story's synthesis, section 8:

  ```ts
  export const INTRO: Intro = {
    screens: [
      { picture: "panel/intro_meadow", lines: ["You're Wren. You came into this valley this morning with nothing."] },
      { picture: "panel/intro_dusk", lines: ["By dark you have a pick, a door, and a house dug into the foot of the hill."] },
      { picture: "panel/intro_night", lines: [
        "That night the big rock on top of the hill gets up, and a king climbs out of the hole it was standing in.",
        { by: "The King", text: "You're building on my roof." },
        "His things come up out of the ground behind him and start down the hill toward your door.",
      ] },
    ],
    who: "Wren",
    doing: "<what a newcomer should say she is doing, from the opening>",
  };
  ```

  The keys are the panels G1 makes. The voxel style already models `panel.intro_meadow`.
- `client/facts.tsx`: in place of `push("intro", s, [INTRO_TAG])`, write one frame of each screen, in order:

  ```ts
  introScreens(INTRO).forEach((_, i) => push(i === 0 ? "intro" : `intro-${i + 1}`, s, [INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`]));
  ```

  The imports are `INTRO_SCREEN_TAG` from `page.ts`, `introScreens` from `game.ts` and `INTRO` from `./intro.ts`.
- `client/art.tsx`: a `FINALS` entry for each panel, so that `picture("panel/intro_meadow")` returns the final's URL.
  Until then the stand-in is drawn, and `screen.intro-read` fails it at G4.
- Until then, delve changes nothing.
  - Its intro of words is drawn as before. CONTINUE now has the focus, and the page under it is inert.
  - So its intro page's look changes a little (the focus ring), and its intro question is asked once more at its next
    reader stage, about 3 calls.
  - Its route reads the fight's labels on the fight's page, not on the intro's. About eight of its lines move, and are
    asked once more at its next words gate.

**What beast's client writes.** Beast has no client yet. Its client is the template's, so `intro.ts` already has
screens, and `facts.tsx` already scripts a frame of each.
- The stage that writes beast's client puts beast's three pictures and their lines in `client/intro.ts`, from the
  story's synthesis section 8 and the bible's `a1-intro` and `a1-call`, with `who` and `doing`.
- `art.tsx` names the panel finals.

## 2. Names held to the titles a game must not take (`T2-entry-titles`)

**Reproduced** on beast's real bible, on a scratch copy of the gameplay lane's research and `story.ts`, with a titles
file holding the five titles T2's draft-4 dropped names for:
- On the old code, no check read a title, and "the Doorman" passed.
- With the branch, beast's 125 names (the manifest's title, the bible's cast and scene titles, the pack's `name` and
  `title` strings) gave no hit.
- With "the Porter" put back to "the Doorman", it gave one: `yard/games/beast/bible/story.ts cast[1].name: the Doorman
  is the title "The Doorman" (SCP-303; ...)`.

**The change.**
- `tools/research/titles.py`:
  - `lint` holds each `titles/<list>.json` to its shape: `list` (its file's name), `from` (a site and a page's title,
    never an address), `read` (YYYY-MM-DD), and `titles` (rows of `title` and `of`, each of which may carry its own
    `from` and `read`).
  - `check` lists a name that equals a title, with case, accents, punctuation and a leading "the", "a" or "an" dropped.
    The game's own words (`belongs/own.txt`) are never listed. `check` refuses while `lint` lists anything.
- `harness/checks/research/run.ts`:
  - `gameNames` reads the manifest's title, every `name` and `title` string of the bible (`bibleOf`) and of the pack's
    content, and each `name:` or `title:` string in the client's source.
  - `listVerdict("names")` holds the words to `belongs.py` and the names to `titles.py`.
  - A source that does not load is listed, and fails at the gate.
- Plant `research.titled-name`: "the Doorman" is listed (and fails at F6); "the Doorman's Key" passes. The fixture's
  research keeps `titles/index.json`.
- Tests: `tools/research/test_tools.py` class `Titles` (5); `harness/test/research.test.ts` (2 new, red on the old
  `run.ts`).

**How a game's research stage fills it.** Where the research says the game must not take a set of works by their
titles (an entry list, a catalogue), the reader of that source keeps the titles as read in `titles/<list>.json`. It
runs `python3 yard/tools/research/titles.py lint --dir docs/yard/<game>/research`. Nothing else is asked of a game with
no titles folder.

**What beast's lane adds.**
- `docs/yard/beast/research/titles/<list>.json` (for example `series.json`). It holds the wiki's titled entries as T2
  fetched them by hand: series 1 to 10 and the joke list, 10,420 titles.
- Each row is `{ "title": ..., "of": "SCP-<n>" }`. The file says `from` (the wiki's series index pages and joke list,
  by name) and `read` (2026-12-10).
- It is fetched again with beast's own tools, as its entries file was: the harness names no site. Then `titles.py lint`
  passes.
- From then on, `research.names-list` lists a name that is a title at T2, T4, T7 and the rest, and `research.names`
  fails it at F6.

## 3. What the built step does not render (`T6-built-skip`)

**Reproduced** on a scratch copy of the example style (`repro/built-skip.ts`):
- `scenes/map.house.scene` rendered nothing, and the report never named it.
- With `figures/prowler.vox` renamed after the build, `tools/art/check/built.ts` `builtFacts` threw `ENOENT ...
  figures/prowler.vox`.

**The change.**
- `BuildReport.skipped` lists every file of the folder that made no picture, with why:
  - a scene whose name the finals place nowhere ("`map.house` names a hub picture, which the finals make nothing of: a
    picture of its own is named char.<id>.<pose>, ... bg.<place>.<name> or panel.<id>");
  - a scene the table plans but shows with another's picture, or finishes as none in this style;
  - a model with no pose but its rest, or with none of its planned poses;
  - a file in `figures/` or `scenes/` that is no model or scene.
- `skippedLines` prints them. `pnpm art:build` exits 1 when the style's own table plans one ("FAIL: 1 file the style's
  table plans made no picture").
- A planned picture with no model at all stays "not modelled yet", exit 0, as before: a style stage's draft models two
  or three figures.
- The record (`<finals>/built.json`) now keeps `sources`, a hash of each model and scene.
  - `record.ts` `recordStale` reads a model gone from the folder, or changed since, as a stale batch.
  - `builtFacts` returns it as its error, so `pnpm yard art check` reports "the batch is older than its models ...
    figures/prowler.vox is no longer in ...; build it again with pnpm art:build, then check it" and fails the batch.
  - A record written before `sources` is read for the gone models alone.
- Tests: `built.test.ts` "what the build does not render" (3) and `check/built.test.ts` "a batch whose prowler was
  renamed after it was built" (the plant `art.built-stale`). All were red on the old code (ENOENT for the last).
- Delve's voxel style will now print its `tile_*.scene` files as not rendered: their names place no picture. The exit is
  0, because no table plans them.

**From harness-HK.md, "what is not built": both measured and left.**
- **The footing, measured and left.**
  - I built a feet-based measure, kept out of `render.ts` so that no picture renders again. The feet are the fixed
    parts on the ground in the idle. "Below" is how far any cube, loose or fixed, reaches under them.
  - I ran it on every pose of the example style and of delve's four built styles: 122 poses, in the graphics lane, read
    only.
  - The old measure flags none. The new one flags 12, and each is a pose meant to leave the feet:
    - the example prowler's attack (a lunge, jaw low, 7.2 px at 4 px a voxel) and hit (rearing back, 18.7), and the
      boss's attack (8.4);
    - delve's defeat poses (a figure lying down: wolf 9.2, stone 26.2, crawler 3.3 and 8.0);
    - draft-codex's crawler attack, recover and contact, and the hungry one's attack (3.6 to 12.3).
  - A rule cannot tell a fist dropped under the feet from a lunge or a fall. As a gate it would fail the example the
    built check's own clean test holds. HK's answer stands: the style stage's lookers look for it, and a modeller marks
    a tool loose. The measure is described in the notes and is not committed.
- **The finals step, measured and left.**
  - A cast of 30 (ten copies of each example figure, 130 pictures, scratch `repro/finals-time.ts`) built in 211.6 s
    from nothing. Built again with nothing changed, it took 136.5 s, every final laid out again. HK measured 192 s and
    140 s.
  - The time is the finals tool's (`tools/art/finals.ts` `makeFinals`, which the painted route shares). A step that
    lays out only what changed belongs to that tool and its owner, with the painted route's finals held unchanged. It
    is not this unit's path.

## 4. The text floor with Names on (the rest of `T7-names-card-size`)

**Before.** Every recorded frame was drawn with Names off, so `screen.text-size` never read a name drawn with a glyph.
HL left the floor to `gfx/input/names.spec.ts`.

**The change.**
- `page.ts` `NAMES_TAG`: the frame tag `names:on` sets Names on for that frame. `loadSave` sets it back to how the page
  opened.
- `loops/facts.ts` `namesFrames`: after the frames, one frame of each kind of page with Names on, read at every size.
  - For each kind it takes the first frame at rest with nothing over it, preferring one with no pending choice.
  - It never takes a frame that opens a layer or holds a step mid-play.
  - The index keeps these frames apart (`names`).
- `harness/checks/screen/facts.ts`: `FactsSet.namesPages()`. A missing Names-on file counts as missing.
- `screen.text-size` reads `pages()` and `namesPages()`, and says "with Names on" in a fault. It fails a version-2 index
  with no `names` (`facts.no-names`: run `pnpm gfx`).
- Every other check walks `pages()` alone, so the words-at-rest budgets, the readers and the route never see these
  frames.

**Shown.**
- On the stub, the facts step wrote 8 Names-on frames (title, new run, run, fight, reward, the Fence, rest, ending).
- `screen.text-size` passes: "with Names on (40 pages): 1024x768 10.99 px, ...". The fight with Names on draws 10.99 px
  against 13.96 with Names off.
- Plant `screen.names-tiny`: the base pending choice passes, and the same page with Names on, a name at 6 px at 1024 by
  768, fails "the smallest words drawn with Names on are 6 px ("Guard"), under the floor of 8 px".
- Tests (`text-cover.test.ts`, 3 new, 2 of them red on the old check):
  - the plant, and the same page at the floor;
  - an index with no Names-on frames fails;
  - a page drawn with Names on and 60 more names is left out of `screen.words-at-rest-fight`, and fails it when given
    as an ordinary frame.
- `loops/facts-names.test.ts` holds `namesFrames`' choice.

## Outside this unit's paths

Each is a line or a few that an item needed. The checker merges both builders:

- `harness/readers/{intro.ts, types.ts, pictures.ts, words.ts, test/intro.test.ts}` (item 1): the screened question,
  the plant's own question, the route's order and its reading of intro pages.
- `harness/checks/art/built.check.ts`: the plant id `art.built-stale` added to `plants` (item 3).
- `tools/art/check/{built.ts, built.test.ts}`: `builtFacts` calls `recordStale`, and the test of the new plant
  (item 3).
- `harness/test/research.test.ts` (item 2).
- A line for `harness/stages/T1.architect.md`, after its list of what belongs to one game. I did not write it:
  > - Where the research says the game must not take a set of works by their titles (an entry list, a catalogue),
  >   their titles as read, in `docs/yard/<game>/research/titles/<list>.json` (the shape is
  >   `yard/tools/research/titles.py`'s head), which `titles.py lint` reads. From the story on, `research.names` lists
  >   every name of the game that is one of them.

## Verification

At the head, after the trunk merges (the last two merges brought the words build and the ledger):

- **Types.** `pnpm typecheck`: 31 projects clean.
- **Tests.**
  - The shell: 298 (49 files), and `shell:soak` 3.
  - The screen checks and the readers: 192.
  - The harness: 312.
  - `tools/art`: 74. `tools/art/check`: 59 passed, 12 skipped.
  - The research tools (Python): 44.
  - Delve's client: 268.
  - `loops/facts-names.test.ts`: 1.
- **The fixture's loops.**
  - `pnpm gfx --game stub`: green. 33 frames at 5 sizes, 8 frames with Names on, 26 of 26 plants shown.
  - `pnpm gfx:input --game stub`: 37 passed, the 7 of `intro.spec.ts` among them.
  - Of the stub's gates: `screen.text-size`, `screen.clipping`, `screen.text-contrast` and
    `screen.words-at-rest-fight` pass, and `screen.words-at-rest` lists nothing. `screen.intro-read` here is untrusted
    (no reader in this tree); on the scratch root with its readers it passes (item 1).
  - On beast, `research.names-list` and `research.entries-list` pass, over 934 runs of its words.
- **The first game, unchanged.**
  - No file of the first game differs from the trunk (`git diff origin/yard-trunk` over core, content-noir, sim,
    protocol, mechanics, client, wiki, players and `games/four-dollars` is empty).
  - Text digest (`notes/x4c-check-tools/text-shard.ts`, two shards at each build): 101 lines at the head and 101 at the
    trunk `c9db978c6` (a `git archive` in scratch, installed offline from the same lockfile), 0 differ. It took 720 s
    and 694 s. Before the words build merged it was the same against `8132a6ab2`: 101 and 101, 0 differ.
  - Trace gate (`trace-shard.ts`, two shards, against the game's record): 101 played, 0 differ, in 803 s.
- **`pnpm game --workers 2`.** The first game passed 37 of 38 steps, and the stub 33 of 34. The step that fails at
  both is "harness shapes and briefs", two tests:
  - They compare worker.md's path raw. With the temp folder under home (this unit's scratch folder), the brief writes
    it home-relative.
  - With the system's temp folder they pass, 74 of 74. HM-A's notes name the fix theirs (`harness/brief`).
  - The first game's first run also failed the art check's screens test. The cause was LFS pointers under
    `art-runs/yard-noir/review/b-quiet/img` in this worktree. After `git lfs pull` of those files that step passed.
- **Model readers** on the stub's three-screen intro: item 1, 11 calls.

Scratch, outside every checkout: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/b/`. It holds the
reproductions (`repro/`), the browser's photographs of every screen (`intro-shots/`), the digests (`digest/`) and the
loops' logs.
