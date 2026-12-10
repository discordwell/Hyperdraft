# Harness HI-A: what an open item waits on, the cold read's seats, a gate's records, the story lints, the voice list

2026-12-09. Branch `yard-hi-a`, cut from the trunk `8ebb1e85b`. One of two builders side by side; this one owns
`yard/harness`, `yard/loops`, `yard/packages/lint` and `docs/yard/harness`. Running notes: `harness-HI-a.notes.md`.
The harness names no game. Nothing under the live run, the live lanes, `yard/games/delve`, `yard/runs/delve` or
`yard/packages/client` was written.

Scratch, in the session's scratchpad (`hi/`): `lane/`, a worktree on a local branch `hicheck/lane-scratch` holding the
live graphics lane as it stood at 00:13 UTC (its head `2e351b611` and T7 r5's uncommitted work, rsynced, committed as a
checkpoint `51f123ad0`), with this branch merged and its own install; `runs/delve`, a copy of the live run folder;
`base/`, an archive of the trunk `8ebb1e85b` with its own install; and the tools named below (`hi/tools/`). The
worktree and its branch, the archive and the run copy were removed at 01:43 UTC; each is made again the same way.

## For the maintainer

- **A band's own fault no longer opens a look round** (item 1), and **what an open item waits on is two fields, never
  its words** (item 2). Every open item carries `ask` and `band`, both required by the shapes' schema; the runner
  never reads the words for an id. On the items of the slice's rounds 1 to 4, `art.screens` leaves the look round's
  why and goes to the band loop with the fixer's words.
- **The cold read seats readers on the second game** (item 3, ask `T7-cold-read-seat`). On a copy of delve's lane:
  three readers seated (codex, claude-sonnet, claude-haiku; claude-opus replaced for passing the long speech), 36
  answers asked of 12 lines. Live, before: one seated, none asked.
- **A merge that changes nothing the page is built from keeps its records** (item 4). On a copy of delve's lane, the
  gate after a docs-only commit read every record as it stood and took 6.8 s in all; before, any commit made them
  again (about 2.5 minutes). **The composed screens are made again at a gate** by the game's own screens tool, once
  the game states it in its manifest (delve's line is below).
- **The story lints see what the first game built** (item 5): `story.seams` 8 findings to none, and
  `story.optional-step-pays` 6 to 4 (Rosa's tip and The night wire pay).
- **The voice list leaves off the game's own control words** (item 6): WORDS.md says it, and the cold read refuses a
  list that names a word on a button or a link.
- **The first game** reads and plays as before (see "The first game").

## 1 and 2. What an open item waits on

**What was wrong.** `afterGate` counted every open item the fixers left as the lane's own unless its words named an ask
(`waitsOf`). The fixers' "`art.screens` (band) is out on N of 20 composed screens: the band round's work" was such an
item in every round of T7, so it was in the why of the look-fix rounds 3 and 5 (the journal's `round|T7|r3` and
`round|T7|r5`), though no look round can move a band. And `waitsOf` read the words both ways wrong (the HH check's
finding 2).

**What now.** An open item says what it waits on by two fields (`state.ts OpenItem`):

- `ask`: the ids of filed asks only another lane or the harness can answer. The item waits while every one is open; one
  since answered leaves stage work, and it goes round.
- `band`: the id of a band check whose own fault it is. It opens no look round. It goes to the band loop with that
  band, its words in the band round's why, once: `bands open: art.screens 14 out (the fixer: <its words>)`. At the
  band's ceiling it is listed beside the band.
- Both empty: the lane's own, for a look round.

The shapes' result schema requires both on every open item (`brief/common.js OPEN`, pasted into the nine shapes; `ask`
an empty list and `band` an empty string for the lane's own). `found` stays as it was. The words are never read for an
id: `asksNamedIn` and `waitsOf` are gone; `placeOpen` sorts the items. The round fails, as before, for an ask never
filed, and now for a band that did not fail at this gate, a check that is no band, or asks and a band on one item. A
result written before the fields existed reads as the lane's own (see "Open"). The FIX duty, the result line every
brief carries and DESIGN 2.5's look-and-fix row say it.

**Held by** `harness/test/open-asks.test.ts` (14), on the fixers' own items word for word, with the fields the duty now
asks for (r1 and r3's gates failed on unexamined records, so their items never reached this rule; each case reads them
as if the gate had passed):

| Gate | Items (fields as the duty asks) | Then |
|---|---|---|
| T7 r1 (`results/T7/r1/p1.json`) | `art.screens` band; five items on asks (two of one id, two of two, one of three); three own | look round with the 3 own (the overlap, the lantern and the horizon, the wrapped status line); 5 listed as waiting |
| T7 r2 (`results/T7/r2/p0.json`) | `art.screens` band; three items on asks; "Small things" split into its two own defects and two asks, one defect an item | look round with the 3 own defects (act seam, the shy wolf, the Great Tor's line); 5 listed as waiting; `art.screens` not in the why |
| T7 r3 (`r3/p0.json`) | three of its five: `art.screens` band; the item on `T7-plants-no-choice` and `T7-play-off-still`, both closed by HG by then; one own | look round with the two: the closed asks leave work the lane can do (take the trunk) |
| T7 r4 (`r4/p0.json`) | cold read on `T7-cold-read-seat`; `art.screens` band; the last foe's walk | look round with the walk alone; without the walk, a band round: `bands open: art.screens 14 out (the fixer: art.screens (band) is out on 14 of 20 ...)` |
| the HH check's misreads | two waiting defects joined by ";" with both ids in `ask`; an own defect naming `T7-off-pace` in passing, `ask` empty | the first waits, the second goes round |

The rounds 3 and 5 would still have opened as look rounds, for the lane's own defects beside the band; what changes is
that the band is not counted among them and reaches the band loop. Commits `b2216c2ca`, `7894e1793`.

A band whose record a gate could not make (item 4) holds the stage at its gate, as a gate's does, and opens no round
(`readVerdicts`; test in `records-screens.test.ts`).

## 3. The cold read seats readers on any game (ask `T7-cold-read-seat`)

**What was wrong.** The long-speech plant was the game's story joined past 60 words, laid where its first story line
stands and told when the route names no speaker. Delve's story opens on four told paragraphs (the third 63 words), so
the plant was 66 words of narration: claude-opus, codex and claude-haiku rightly read it as fine
(`games/delve/readers/calibration.json` in the lane: each `passed the plant a speech of 66 words`), one reader was
seated, and `words.cold-read-list` read examined 0.

**What now** (`readers/words.ts speechLength`, `plantsOn`):

- **How it is made.** The game's own story, sentence after sentence from its first, cut at the first sentence's end past
  twice the longest story line the route shows, never under 60 words; said at once by one person, the route's first
  speaker or "one of the people on the screen", where its first story line stands. No screen of that game carries it,
  whatever the game's own text, and in one mouth no reading of it as a narrator's paragraph excuses it.
- **Why a reader who passes it should not judge.** It hears nothing wrong in one person saying, at once, twice what
  the game ever puts on a screen. Its "a person would say this" then tells nothing about a line.
- **A game too small to calibrate on its own lines** (no story line, no button, a story shorter than the speech) has
  that plant laid on the reference's lines (`words-known.md`), each plant by itself. WORDS.md says all three.

**On a copy of delve's lane** (`hi/lane`, the gate's records made first, item 4): the route is 173 lines from 50
recorded pages and the telling; the speech is 124 words in one mouth. `node harness/readers/stage.ts --game delve
--question words --sample 12`:

```
  seated: codex, claude-sonnet, claude-haiku
  trusted codex@2b54d02759: 7 calls, 17.3 s and 14069 tokens in a call
  trusted claude-sonnet@9b9e38a4d3: 7 calls, 3.9 s and 2965 tokens in a call
  trusted claude-haiku@5d919395c9: 7 calls, 6.0 s and 2986 tokens in a call
  replaced claude-opus@677d17a228: passed the plant a speech of 124 words in one mouth
  173 lines on the route, 173 in the sample; 36 answers asked for, 0 on file, 161 lines left for the next run
```

Each seated reader answered the speech "far more than anyone would say here at once" (sonnet: "a person would say:
Somebody buried the sun, and the night won't end until you dig it back up."). The run's exit 1 is its "lines left: run
it again", from the 12-line bound. Tests: `readers/test/words.test.ts` (a told route of 40, 35, 63 and 50 words, the
speech at least 126 words in one mouth; an empty route borrows all three plants). Commit `8f8103194`.

## 4. A gate's records

**The build id** (`loops/facts.ts buildId`). It was the page's `index.html`, whose script names hash every script's
bytes, the commit the shell's build inlines among them, so every commit made a new id. Now it is every file the build
wrote, less two things: the commit, as the bundle inlines the page's environment (`VITE_YARD_COMMIT:\`...\``), and the
script names that hash it in. A file named by a hash of its own bytes is read by its name, a source map is not read,
and of the art copied in, its status file alone, as before. No line of builder B's is needed. On delve's 61 MB build it
takes 16 ms.

| On the copy of delve's lane | Build | Records |
|---|---|---|
| The gate at the merge (`yard check --stage T7 --record`) | `483480c05217` | facts and sweep made again (93.8 s, 89.4 s: the lane's were filed under the old formula's id), screens by delve's tool (13.5 s) |
| A commit that changes only a doc (`21e8a9e46`); the bundle names `21e8a9e4`, its entry `index-W1gUuuWg.js` | `483480c05217` | all three "this tree's, read as they stand"; the gate 6.8 s in all |
| One character in `games/delve/client/intro.ts`; then put back | `f7258816f004`; `483480c05217` | |

Every gate passed on 250 pages; `art.screens` 16 of 20 out (delve's band); `words.cold-read-list` advisory, examined 0
(no answers filed in the copy at that time). Tests: `records.test.ts` (one page built at two commits has one id; its
code, a picture or its art's status changes it).

**The composed screens** (`run/records.ts`). A record kind `screens`, which `art.screens` reads. A game states its own
screens tool in its manifest, `art.screens` (`packages/core/src/manifest.ts ArtPart.screens`, a module run from
`yard/` with node and no arguments). At a gate, screens no gate has filed, of another build, or changed since the gate
filed them are made again by that tool; the gate then files which build they are of and a hash of the folder in
`loops/.cache/<game>/screens.json`. A game that states no tool has its screens read as they stand and builds nothing
for them. Tests: `records-screens.test.ts` (6). Commits `78dc0b38c`, `90edb3a33`.

## 5. The story lints on the first game's content

`packages/lint` `paysOf` counts `{ op: "tip" }` as a pay. The content reader makes each act's closing and opening
(rule 186) scenes, and lays a seam as the engine plays it: the boss's close, the rewards, the closing, the heal, the
act card (with no line, its name), the opening, the safe place, the first case. The safe place is the office an act's
day 1 opens on, as the telling's `acts` give it (`harness/checks/story/run.ts`). A story that carries no spine (the
content, whose boss is a case) is not judged on what a cutscene names.

Every story check on the first game, each source alone (`hi/tools/storyfind.ts`, trunk against this branch):

| Check, content | Before | After |
|---|---|---|
| `story.seams` | 8: no closing caps act 1, act 2; no opening sets up act 2, act 3; act 2, act 3 start with no safe place; Last Call at the Gilded Bell and The Civic Improvement Ball are forced fights after a boss | none: `seam 1-2` and `seam 2-3` each `boss-close > rewards > closing > heal 100%/90% of missing HP > act-card > opening > safe > case` |
| `story.optional-step-pays` | 6: The lamp on the floor, Rosa's tip, Page nine, Talk Dot down twice, The night wire | 4: Rosa's tip and The night wire gone |
| `story.refrains`, `story.no-text-says-no-effect` | examined 443, 3965 | examined 469, 3980 (the cutscenes' lines); the same findings |
| every other check, content and bible | | unchanged |

Last Call and the Ball: both cold opens now follow the day-1 office (Her Mark 4a's K2: "no fight shows before the pin"),
so by the rule's own words neither is between a boss and the next safe place. BUILD.md's C3 (Section Four as Act 2's
cold open) is a story choice the rule no longer asks for.

Plants on the built content (`plants/story/base.ts onContent`): `story.act-ends-bare` (the first seam whose acts have
both loses its closing and its opening; `story.seams` says both are missing) and `story.tip-pays-nothing` (the first
tipped step loses its tip; `story.optional-step-pays` finds Rosa's tip paying nothing). Tests: lint `story.test.ts` (a
tip pays; a built seam with and without its parts), `checks/story/test/story.test.ts`. Commit `a8a0fc6e9`.

## 6. The voice list and the game's controls

WORDS.md "A game's voice" says the rule: the list holds the period's and the trades' words the game's people and names
use, and leaves off every word the game puts on a button or a link. A word on a control is the game's own word to its
players; listed, every control that says it fails by rule. Where it is the period's talk on a control, the control says
it plainly instead. T2.synthesis tells the story stage.

`readers/voice.ts refuseOnControls`: a list that names a word a button's or a link's own words say (outside a name the
control quotes) is refused whole, saying which word stands on which control. `routeOfGame` then holds the game to no
list and says why in what it did not read; the words stage asks no reader and fails. Tests: `readers/test/words.test.ts`
(a mining game's "seam" on SEAM and "Work the seam"; a link quoting "The Seam Road Inn" keeps the list; a refused list
asks nothing). The first game's list is not on the trunk; the HH check found its own words hold none of it. Commit
`ed39615d9`.

## The ask, answered

| Ask | Answer | Commits |
|---|---|---|
| `T7-cold-read-seat` | The cold read's long speech is one person's words, twice the longest story line the game shows and never under 60 words, and a game too small to calibrate on its own lines borrows the reference's for that plant; on a copy of delve's lane three readers seated (codex, claude-sonnet, claude-haiku) and 36 answers asked of 12 lines. | `8f8103194` |

The asks file is the live run's: the session that merges this branch closes it.

## For the checker (lines in files that are not mine)

1. **Delve's manifest** (`yard/games/delve/game.json`, delve's lanes): `"screens": "yard/games/delve/art/screens.ts"`
   in its `art` block, so a gate makes its composed screens again. Without it, `art.screens` reads them as they stand.
2. **`packages/core/src/manifest.ts`**, which this unit changed (`ArtPart.screens` and its parse, `78dc0b38c`) though it
   is not in this builder's list. Check it against builder B's branch.
3. **The live run's T7 r5.** Its shape was launched before the fields: its fixer's items carry no `band`, so at its gate
   an `art.screens` item reads as the lane's own and, beside any other own defect, opens look round 6, whose fixer
   briefs carry the fields. Nothing to change; a round to expect.
4. **Delve's words lane**: its voice page (`docs/yard/delve/words/VOICE.md`) leaves off any word delve puts on a button
   or a link, or the cold read refuses it.
5. **Builder B** (`packages/shell`): nothing. The build id is read off the built files, so the shell's vite config may
   keep writing the commit into the bundle.

## The first game

Shown against the trunk `8ebb1e85b` (its archive with its own install, `hi/base`), at most two workers at once:

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards, "run expert regular 1063010"
  skipped on both): 101 of 101 lines the same.
- **Its loop.** `pnpm game --game four-dollars --workers 2`: ok, 38 of 38, in 323 s (fast tests 4066 with 22 skipped,
  harness tests 262, screen check tests 179, briefs 74, story checks 47, the wiki check's 360 pages, the art check 47).
  Its first run failed one step: the art check's two tests of the accepted screens read seven pictures under
  `art-runs/yard-noir/review/b-quiet/img/` that are LFS pointer files in this worktree; pulled, the step passes.
- **What it draws and plays.** No file under `games/four-dollars`, `packages/content-noir`, `packages/client`,
  `packages/sim` or `packages/wiki` changed. Its manifest states no screens tool, so its gates make no screens record.
- **Its story checks** change as item 5 says, and only there: `story.seams` and `story.optional-step-pays` on its
  content; `story.refrains` and `story.no-text-says-no-effect` read its cutscenes' lines too and find the same.
- **Its records** (`loops/.cache/four-dollars/`) are filed under the old build id formula, so its next `pnpm gfx` or
  gate makes them again, once. Its cold read's speech plant is longer: on its telling, 88 words where it was past 60
  (its longest line is 44 words), still in its first speaker's mouth; so its readers are calibrated again at its next
  reader stage. The trunk holds no answers of its.

## Runs at the head

The code is as at `7894e1793`; two workers at most. Each suite was run at `ed39615d9` and again after the last code
commit (the `pnpm game` run and the rows marked "again"), with the same counts but for the cases added since:

| Suite | Result |
|---|---|
| `pnpm typecheck` (the harness and the lint package among them) | 27 projects clean |
| Harness unit (`harness/test`) | 262 (in `pnpm game`; 260 before the r1 and r3 cases) |
| Stage | 49, again 49 |
| Lanes-run, machine, dry run | 15, 42, 28 of 28; again 15, 42, 28 of 28 |
| Briefs and shapes, screen and readers, story, intake | 74, 179, 47 (one skipped), 69 (in `pnpm game`) |
| Shell (`packages/shell/vitest.config.ts`) | 43 files, 253; again 43 files, 253 |
| Contract | the mechanic contract's tests in the unit suite; `tsc packages/client (the contract)` in `pnpm game` |
| `pnpm full --game stub` | green: 4 runs, 3 plants caught, 110 s |
| `pnpm game --game four-dollars --workers 2` | ok, 38 of 38, 323 s |

## Open

- A result written before `ask` and `band` were required reads as the lane's own (item 3 above).
- claude-opus passes the 124-word speech: the pool's first seat goes to the next reader on delve. Measured once.
- The first game's records filed under the old build id formula are made again once by its next `pnpm gfx` or gate.
