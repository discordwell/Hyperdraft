# HO: what you say reaches the next game, and a run on a map (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." And for the Beast, a run on "a more normal map
where it has branching paths", where "you can see the paths in advance so you can basically plot your way out through
the act." What a new game now gets that it did not:

- **What you say during one game reaches the next at once.** Before, a remark of yours waited until someone built a
  check for it, and the next game never heard it. Now it is told, in its sentence and your words, to the stages it
  bears on, in this game and every later one, until a check holds it. Twelve of your earlier remarks that waited
  unheard are told now. The same remark filed twice is one, not said twice.
- **A run can travel a map of branching paths**, for any game that wants one. The whole act's map is there from its
  start: every stop's kind (a fight, a harder fight, a rest, a shop, a study, the last fight) and every path, so a
  route can be planned. A stop can be pressed to plot the course through it. The map opens from every screen. It is
  checked: a hidden path, a stop with no kind shown, or a map the game draws where the check cannot read it, fails.
  The players plan routes too: on a test game whose fights hurt, a planned route won 56% of runs and a random one
  25%.
- **The story, told plainly on every stop's page**: the hook, each act, every line in the order a run plays it with
  who says it, and how it ends, in a box you can write over. A line you worded is marked as yours.
- **Your first play opens on pictures.** The slice's intro is two or three pictured screens; a picture not made yet is
  drawn as a stand-in, and the page tells you which.
- **A new game's wiki is its own**, built from its own cards, rules and words; Her Mark's is exactly as it was.
- **The image tool no longer writes your home folder** into the files it keeps, stops only the image sessions it
  started, and two stages can no longer run six images at once.

Not yet for you: a scene that plays on reaching a row of the map whatever room is taken; the Beast's video frame for
the run bar; a reading for painted scenes. Each is below.

Branch `yard-ho-a`, with `yard-ho-b`, `yard-ho-c` and the trunk merged. The builders' reports are `harness-HO-a.md`,
`harness-HO-b.md` and `harness-HO-c.md`; the check's is `harness-HO-check.md`.

## The asks to the harness

Answered, each in the words its answer carries (the commands below write them):

- **beast T6-art-hint** (f1d15f934): a game whose manifest names no art run is told so, with what the style stage does
  about it: a note before T6, a fail at T6 whose fix is a draft's own art check, a fail after T6.
- **beast T6-batch-orphans** (2fbcf56d4): each image session runs in a process group of its own; a stopped gen or batch
  stops what it started and nothing else, releases the lock and says what it stopped; a run leaves the sessions it did
  not start and says so.
- **beast T6-cage-stays** (9d00af58c): the stage has a defeat look that stays and a figure kind down: the figure falls
  into its defeat pose and stays on the stage for the rest of the fight at every motion level. The cage dropped from
  above is not built: it waits for T3 to say the cage is seen arriving.
- **beast T6-sidecar-paths** (2fbcf56d4): `codex_image.py` writes its provenance paths from the repository's root and
  the home folder as ~; `art.public-paths` fails an absolute path under a game's art (T6, G1, G3, F1); `paths.py fix`
  mends files written before.
- **beast T2-site-plan** (4dff4b66d, b424df660, 07686f59b): a run layer of rows of stops joined by paths (content
  `map`): the whole act shown from its start with every kind, one stop a row, a course plotted on the shell's map, the
  map opened from any page, rows every path runs through, a flag for each stop walked past. A scene played on reaching
  a row waits on a scene event (ask T2-plan-settled).
- **beast T2-titles-list** (687ed9fe9): `titles.py fill` makes `titles/<list>.json` from the pages the research saved,
  with where and when they were read; the beast's lane runs it (below).
- **beast T6-image-lock** (b3ad1ebd6): the image lock lies at `~/.cache/yard/codex-image.lock` beside the worker lock,
  whatever TMPDIR is, unless `YARD_IMAGE_LOCK` names another.
- **beast T6-screen-vibrancy** (40e00aa36): a composed screen's strong colour is read and printed beside the cast's for
  every style, and held from T7, as the hues and the figure band are, to the picked style's own floor, the least of its
  kept screens.
- **delve T6-screens-strong** (40e00aa36): a composed screen's strong colour is held to the picked style's own floor,
  the least of its kept screens (`record.ts --style-screens`, plant `art.dull-screen`).
- **delve T6-job-launcher** (9640db17d): the runner starts a job itself on `--launched <stage>=job`, with no shell, and
  reads its result only once its process has exited; a job that ended with nothing is launched again, and a launch
  cannot be recorded without its job.
- **delve T3-text-moves** (264ce843b): with the content's `movesShown`, each foe's line in the text game lists its moves
  in order, the next marked only while its intent is read, a random pick said, a lost move at the one after.

Not answered, left open to the harness:

- **beast T2-plan-settled**: its plan fits the map's rules (rows, rows every path runs through, a rest row before the
  stair, a kind hidden as Unknown, only a hard fight's flag when walked past, nothing committed until a room is
  entered), but a scene that plays on reaching a row whatever room is taken has no event in the core, and what a
  Stores room does is not one of the kinds a stop can do (a fight, a rest, a study, the shop).
- **beast T6-scene-line**: no reading for a folder of painted scenes yet.
- **beast T6-video-bar**: the run bar's picture, its dress items, the Route line and the window are not built, and
  which the shell gives is not yet said.

## Built with no ask

- HN's largest hole: a kept remark of every game is told to the stages its reading names, through intake and through
  `yard note`, until its check is bound; a remark naming no stage is refused (8f2387e13, 70f57ed20). The same remark
  filed twice is one row (7f3358d42).
- The story told plainly at every stop (032d5949d); a line with no words left out (3dc29a2fd).
- The slice's intro held to two or three pictured screens at T7 (5b50c6019, 927d9b8b2).
- Every brief's head: a gap in the harness that holds up a stage is an ask to the harness, never done by hand
  (240133b54). The balance read after you play is told to A6 and F3 until the stop page writes it.
- The trunk's ledger had lost six of HN's bindings to a note written from a stale copy; they are restored, and the
  ledger check now fails a row put back to waiting on the check that holds it (8e1893c6b).
- A new game's wiki and manual are its own, built from what it declares (adee2389b, c49b352e6).
- The map's golden rule also fails a map the game draws in its own markup with no declaration (027490356).
- The lab names a way on a map by its stop's kind (927d9b8b2).
- The shell: a client plays the pack its manifest names in Node too; a tooltip under a still pointer opens on the next
  move (36dde06c0, 7e7d70765).

## Not built

- A scene on reaching a row of the map, and a Stores kind of stop (T2-plan-settled).
- A reading for painted scenes (T6-scene-line); the Beast's video frame for the run bar (T6-video-bar).
- A gate that a map game's own rules can always be met: with spacing that cannot be met, the map is made anyway after
  forty tries and only the game's own test says so. LN21's line tells the Beast's A1 to write that test; another game
  is not told.
- Of your every-game rows, 32 are still met in no brief and held by no check (30 of them are said in the words of the
  stage texts that decide them; L46, another model family playing, and B5.15-rl, a trained player, are decided by no
  stage). 72 rows wait on checks not built; 13 of them are told meanwhile.
- The first game's art run holds 1,319 provenance files with the home folder in them; nothing of the first game reads
  them, and `paths.py fix art-runs/yard-noir` mends them where that art run is checked out.
- On the first game's stop page, 36 lines by people its cast does not name read "Someone".

## What each live game must change to use it

Briefs are made at each launch, so a stage launched after the merge is told all of this with nothing done by hand. A
running stage keeps the brief it started with.

- **The Beast** (T3 running; T4, T5, T7 next):
  - T3 settles the run as a map: its kinds and what each does, the act's rows and widths, the rows every path runs
    through (`spacing.through`), the rest row before the stair (`spacing.beforeLast`), Unknown as `hidden: true`, the
    hard fights' flags as `passed`. A1 writes them as `map` in `yard/games/beast/content/index.ts`, with a test that
    a seed's act meets them (`mapFaults` empty). The worked example is `yard/games/stub-map/content/index.ts`.
  - T7: the run layer hands the map over (`RunLayer.map = observation.run.map`, as the client template's `layerOf`
    does) and draws it with the shell's `RunMap`, over the Site's floor plan as the art key `map/act<n>`; or draws its
    own with `data-stop`, `data-stop-kind` and `data-path`. Without either, `screen.map-shows-ahead` fails. The intro
    is `Intro.screens`. Each caged foe: `defeat: "stays"` in the stage table and `kind: "down"` in `views.stage` from
    its defeat on.
  - Before T7, the graphics lane records its kept screens' floor of strong colour:
    `node yard/tools/art/check/record.ts --style-screens <the kept style's screens> --into docs/yard/beast/style/references.json --what "the kept style's own composed screens"`.
    Without it, `art.screens` reads undecided at T7 and fails.
  - Its titles list, from the T2 round 4 seat's saved pages, from the checkout's root:
    `python3 yard/tools/research/titles.py fill --dir docs/yard/beast/research --list scp-entries --site "the SCP Wiki" --read 2026-12-10 <scratch>/T2/r4/p0/draft-1/series/scp-series.html <scratch>/T2/r4/p0/draft-1/series/scp-series-{2,3,4,5,6,7,8,9,10}.html <scratch>/T2/r4/p0/draft-1/series/joke-scps.html`,
    then `python3 yard/tools/research/titles.py lint --dir docs/yard/beast/research`.
  - Its art's provenance files pass `art.public-paths` already.
- **The second game** (T4 running; T5, T7 next):
  - Its content sets `movesShown: true` (its rule light.order), so the text game shows each foe's moves in order.
  - T7: its intro is one page of words (`yard/games/delve/client/intro.ts`); written as two or three `Intro.screens`,
    or the T7 gate fails. Before T7 its graphics lane records its kept screens' floor (71.0% on them as they are):
    `node yard/tools/art/check/record.ts --style-screens art-runs/yard-delve/style/voxel/screens --into docs/yard/delve/style/references.json --what "the kept style voxel's own composed screens"`.
  - Before G1: `python3 yard/tools/art/paths.py fix art-runs/yard-delve` (64 files hold an absolute path).
  - At W1: copy `yard/harness/scaffold/wiki/index.ts` to `yard/games/delve/wiki/index.ts`, write its front page and
    keywords, and name it in `game.json`'s `wiki`.
- **Her Mark**: nothing. Its wiki, its trace and its text are the same.

## The commands, on the trunk after the merge

From the trunk checkout's `yard/` folder, in order. Each is safe to run twice: the second run changes nothing.

1. `git fetch origin`, then `git merge --no-ff origin/yard-ho-a` (the second run says "Already up to date"). The yard
   skill (`.claude/skills/yard/SKILL.md`) comes with it: its job row now says to run the launch line as printed, in
   the foreground, and never a job's own command.
2. `pnpm typecheck`
3. `pnpm yard ledger check`. It prints `ok`. A row written on the trunk after this merge from a stale copy of the
   ledger, putting a bound row back to waiting on the check that holds it, fails here: write the note again from the
   merged ledger.
4. The answers:
   - `pnpm yard ask --game beast --answer T6-art-hint --by harness --how "a game whose manifest names no art run is told so, with what the style stage does about it: a note before T6, a fail at T6 whose fix is a draft's own art check, a fail after T6 (harness/checks/art/run.ts; HO f1d15f934)"`
   - `pnpm yard ask --game beast --answer T6-batch-orphans --by harness --how "each image session runs in a process group of its own; a stopped gen or batch stops what it started and nothing else, releases the lock and says what it stopped; a run leaves the sessions it did not start and says so (tools/art/codex_image.py; HO 2fbcf56d4)"`
   - `pnpm yard ask --game beast --answer T6-cage-stays --by harness --how "the stage's defeat look stays and figure kind down: the figure falls into its defeat pose and stays on the stage for the rest of the fight at every motion level (packages/shell/src/game.ts, stage/director.ts; HO 9d00af58c); the cage dropped from above is not built until T3 says it is seen arriving"`
   - `pnpm yard ask --game beast --answer T6-sidecar-paths --by harness --how "codex_image.py writes its provenance paths from the repository's root and the home folder as ~ (tools/art/paths.py); art.public-paths fails an absolute path under a game's art (T6 G1 G3 F1); paths.py fix mends files written before (HO 2fbcf56d4)"`
   - `pnpm yard ask --game beast --answer T2-site-plan --by harness --how "a run layer of rows of stops joined by paths: content map (core content.ts MapRules, run/map.ts), the whole act shown from its start with every kind, one stop a row, a course plotted on the shell's RunMap, the map opened from any page, rows every path runs through (spacing.through), a flag for each stop walked past (passed); a scene on reaching a row waits on a scene event, ask T2-plan-settled (HO 4dff4b66d b424df660 07686f59b)"`
   - `pnpm yard ask --game beast --answer T2-titles-list --by harness --how "titles.py fill makes titles/<list>.json from the pages the research saved, with where and when they were read; the lane runs it (yard/notes/harness-HO.md; HO 687ed9fe9)"`
   - `pnpm yard ask --game beast --answer T6-image-lock --by harness --how "the image lock lies at ~/.cache/yard/codex-image.lock beside the worker lock, whatever TMPDIR is, unless YARD_IMAGE_LOCK names another (tools/art/codex_image.py lock_path; HO b3ad1ebd6)"`
   - `pnpm yard ask --game beast --answer T6-screen-vibrancy --by harness --how "a composed screen's strong colour is read and printed beside the cast's for every style, and held from T7, as the hues and the figure band are, to the picked style's own floor, the least of its kept screens (tools/art/check/rules.ts screens, record.ts --style-screens; HO 40e00aa36)"`
   - `pnpm yard ask --game delve --answer T6-screens-strong --by harness --how "a composed screen's strong colour is held to the picked style's own floor, the least of its kept screens (record.ts --style-screens; rules.ts screens; plant art.dull-screen; HO 40e00aa36)"`
   - `pnpm yard ask --game delve --answer T6-job-launcher --by harness --how "the runner starts a job itself on --launched <stage>=job, with no shell, and reads its result only once its process has exited; a job that ended with nothing is launched again, and a launch cannot be recorded without its job (harness/run/job-start.ts, cmd/advance.ts; HO 9640db17d)"`
   - `pnpm yard ask --game delve --answer T3-text-moves --by harness --how "content movesShown: each foe's moves in order in the text game, the next marked only while its intent is read, a random pick said, a lost move at the one after (observe MovesView, protocol text.ts; HO 264ce843b)"`
5. `pnpm game --workers 2` (the first game), then `pnpm yard advance --game beast` and `pnpm yard advance --game delve`
   as usual. The next launches carry the new lines.
