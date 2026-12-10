# HO-C: the map

For the owner. You asked for the third game: "a more normal map where it has branching paths ... you can see the paths
in advance so you can basically plot your way out through the act", drawn as "an in-universe map". The harness had
only the first game's lead board (and the second game's choice of three, the same board with other numbers). Now any
game can declare a run travelled on a map, and the core, the text game, the players and the shell all carry it.

- **A game declares it in its content** (`map`). It names its own kinds of stop and their words. The core fixes only
  the act's last fight. Nothing else changes for a game that does not declare one: no content hash, save or digest of
  the first two games moved.
- **The whole act's map exists from its first moment**, made from the run's seed and kept in the save. Every stop's
  kind, what it pays and every path are in what the player is shown, on every screen. A kind is hidden only where a
  game marks it hidden on purpose, and the map's check counts those.
- **Choices are real.** Over 1,200 maps of four rule sets, every route meets a fork at least once every three rows and a
  fork between kinds. A planned route beats a random one: with fights that hurt, the planned player won 56% against
  25% (100 paired seeds, a gain of 31 points, interval 20 to 42).
- **You can plot your course.** Any stop ahead can be pressed to mark it, and the course is drawn over the paths. The
  map opens from every page, a fight's included.
- **Seen in a real browser.** The map's fixture game was played whole by clicks at 1024 by 768 and 1440 by 900, on
  Regular and Hard. The golden rule's check passed on it, and failed when one path was hidden.

Branch `yard-ho-c`, from the trunk at b6362b032, with `origin/yard-trunk` merged at the end. The progress log is
`harness-HO-c.notes.md`.

## 1. The data shape

`packages/core/src/content.ts`, `state.ts`, `run/map.ts`:

| Part | What it is |
|---|---|
| `Content.map?: MapRules` | Present: the run is travelled on a map in place of the lead board. Absent: the board, as before. |
| `MapRules.kinds` | The game's kinds of stop, by its own ids. Each `StopKindDef` has `does` (a fight of tier `normal` or `elite` from the act's cases, or from the kind's own `cases`; `rest`; `study`; `fence`), `word` (the label and tooltip), `weight`, and optionally `hidden` or `named`. |
| `MapRules.last` | The word for the act's last fight, the one kind the core fixes (`LAST_STOP`). Its case is the act's boss, chosen by flags as it is reached (rule 107). |
| `rows`, `width` | Rows of stops before the last fight; stops a row, fewest and most. |
| `spacing` | `first` (default: plain fights), `beforeLast` (default: rests), `notTwice` (default: every kind but plain fights), `from` (the first row a kind may stand on; default: harder fights and rests from row 2, the rest from row 1), `through` (rows of one stop every path runs through; default none). Each part is a default a game may override. |
| `passed` | Case to flag: walking past a stop holding that case sets the flag, which a later fight reads (rule 105). |
| `RunState.map?: MapState` | The act's stops in row order (each with its row, column, kind, case and paths on), `at`, `taken`, `passed`. |
| `{ t: "travel", stop }` | The board's action on a map, key `travel:<stop>`, legal only along a path from `at`. |
| `RunView.map?: MapView` | What the player is shown, on every screen: every stop (kind, row, column, `been`, `name`, `pays`, `says`), every path, each kind's word, `at`, `next`, `hidden`. |

How it plays: a run's day is its row. The map is made as the act's first day starts. A fight starts its case, keyed by
act and row, so a case met twice rolls afresh. A rest, a study or a fence does what it does on the board, with no day
off spent. After the last fight's rewards the act ends as it does on the board. A stop with one way on, and nothing else
to do there, goes straight on (WORDS.md rule 8).

Rejected:
- **A new screen kind "map".** The first game's client, which this unit may not edit, maps every observation view onto
  its own closed list (`packages/client/src/shared/app/store.ts` `screenOf`), so a new view breaks its typecheck. The
  map is the choice between fights, which is what the board screen is.
- **The map made again from the seed at every read.** A stored map is what a save resumes on and what the trace gate
  hashes. With a stored map, a change to the generator never moves a run already under way.
- **Kinds fixed by the core.** The game names and words its kinds; only the last fight is the core's.
- **A stop's case drawn when the stop is reached.** A walked-past stop must say what was behind it (the third game's
  gate fight reads them), so cases are bound when the map is made.
- **Spacing as code**, a save schema bump (the map is absent on a board run, as `tip` is), and **each stop a lead** (a
  lead's days, lifespan and going cold mean nothing on a map).

## 2. What the generator promises

Each promise is held by `mapFaults` (core `run/map.ts`), which the generator retries against up to 40 times on the next
key. Each is also held by a property test over 300 seeds for each of four rule sets: the defaults, a long and wide act
(12 rows, 2 to 5 wide), a narrow one with a rest every path runs through, and a game's own spacing. The test is
`packages/core/test/run/map.test.ts`, 30 tests, and it walks reach and crossing independently of `mapFaults`.

- **Reached.** Every stop is reached from the start, and every stop reaches the last fight.
- **No crossing.** Between two rows, a stop left of another leads only to stops at or left of every stop the other leads
  to. So a drawing with each row's stops spaced in order shows every path, and the test draws them as the shell's map
  places them and finds no two segments crossing. Paths join only consecutive rows.
- **Real choices.** Every route meets at least one fork every three rows (`minForks`: rows / 3, rounded up). A fork is
  the start or a stop with two or more ways on. Every route also meets at least one fork whose ways on differ in kind, so
  a map is never one line and never a choice between two of the same. Measured over 2,000 seeds: 6 rows give 30.8 routes
  on average and every route at least 2 forks; 12 rows give 909 routes. No map broke a promise after its retries.
- **The game's spacing**, as above.

Plants fail each check: a stop no path reaches, two crossing paths, two harder fights in a row, a map that is one line,
and a first row that is not plain fights with no rest before the last fight.

## 3. Saved, resumed, and the engine's promises

`games/stub-map/test/map-run.test.ts`:
- A run saved at any stop, put through JSON and `migrateSave`, has the same map and replays the same keys to the same
  end state.
- The same seed and the same choices give the same states, on Hard too.
- A board run's state and observation hold no `map`, and the schema stays 13.

In a browser, the play spec's save-and-continue passed on the map's fixture, and `pnpm full`'s records replayed to
their final states.

## 4. The text game

`packages/protocol/src/text.ts` `mapLines`: one line a row, each stop by its place ("2b"), its kind, its name where the
game shows it, taken or passed, and the stops its paths lead to. After the rows, one line says what each kind ahead
holds and pays, and one counts the hidden stops.

```
Map (7 rows; the last fight is row 7; you stand on 1a, Fight; next: 2a, 2b):
  1a Fight "Scaffold Brawl" (taken) > 2a 2b | 1b Fight "Scaffold First" (passed) > 2b | 1c Fight ... (passed) > 2b
  2a Shop > 3a | 2b Fight > 3a 3b 3c
  ...
  7a Last fight
  Ahead: Shop, spend gold on cards, or pay to remove one; Fight, 15 gold and a card; Rest, heal 18 at most; ...
```

A way on is named `go to 2b (Elite fight)` and can be typed as `2b` or `go 2b`. A stop no path reaches says why. A
control says it without the id: "Go to the Elite fight on the left".

**Delve's ask T3-text-moves.** Where a game's content sets `movesShown` (the rule is the game's own data), each foe's
line is followed by its moves in order from its content's pattern, lit or not:
`Moves: Brace once, then Swing (next), Brace over and over`. The next move is marked only while the foe's intent is
read; while it is unread the line ends "which is next is not seen". A pattern that picks says "picks at random from
...". A foe that lost its move (rule 56) is marked at the move after it. The observation carries it as
`EnemyView.moves`. Five tests are in `packages/protocol/test/moves-order.test.ts`. A game that does not set it prints
what it printed before.

## 5. The players and the lab

- **Every shipped player travels a map.** Random, greedy, expert, mid, newcomer and careless each finish whole runs on
  the fixture (`packages/sim/test/map-route.test.ts`).
- **The newcomer takes any path.** Random draws among the ways on. The newcomer draws among them by score (its run
  spread).
- **The stronger players weigh what is ahead** (`policy.ts` `routeFeatures`). A way on is scored as the best route from
  it to the last fight. Each stop is scored as the board scores the same thing: a fight as a lead of its tier; a harder
  fight with what an elite pays (its relic) and risks at the HP the route meets it with (`eliteRisk`); a rest, a study
  and a shop as the matching day off. The HP is carried along the route: each fight costs its tier's mean loss from the
  census, and a rest heals. Each row further on counts 0.8 of the one before (`ROUTE_AHEAD`), since the deck and the HP
  change on the way. The test builds a fork where both ways are plain fights and one leads to a rest: the hurt expert
  takes it, on either side.
- **The new measure: route gain** (`pnpm sim:route-gain`; `--route random` on any sim command). The same player is played
  twice on the same seeds, once routing as it plans and once at random, and the runs are paired by seed. On the fixture
  as it is, the gain is 0: the row before the last fight is all rests, so every route meets it at full health, and the
  measure says so. With the dummy's Swing at 12, on Hard, over 100 seeds: won 56% against 25%, a gain of 31.0 points
  [20.0, 42.0], and 5.8 [3.5, 8.0] more health at the last fight. With the Swing at 16: 8.0 points [2.7, 13.3] and 17.5
  [13.0, 21.9] health. A test holds the gain's interval above 0 on the harder fixture.
- **The lab** (`packages/discover`), on the fixture at its small budget: a whole pass in 117 s on 2 workers (the
  reference's runs, forced whole runs, the shell, card values, the search, whole runs). One gap remains: its forced
  arms name a `travel` by the stop's place ("travel:1b"), not its kind. That is a line in a file this unit does not
  own; see "For the checker".

## 6. The shell

- **No adapter.** The core's `MapView` is a `MapFacts` as it stands. HN-B's `MapFacts` widened, not the core's view:
  its stops gained the optional parts the shell draws (`row`, `col`, `been`, `name`, `says`, `pays`) and the map gained
  `next`. The text game and the players need what a stop pays and where it stands, so the narrower shape could not be
  the core's. A run layer hands the map over as `RunLayer.map = observation.run.map`; the client template's `layerOf`
  does.
- **`RunMap`** draws the whole act on the place's picture (`backdrop`, under a veil of the skin's ink). The stop the
  player stands on is ringed and marked "You". The stops open now are the page's actions, in the hot ink, larger, with
  their paths dashed in the focus colour. The way walked is solid and the stops walked past fade. A key under the map
  shows each kind's glyph with its word. Each stop's tooltip says its kind and what it holds and pays ("Elite fight: 30
  gold and a card"). A stop ahead can be pressed to plot the course through it, which is drawn over the paths and kept
  while the page lives. Keyboard and touch work as on the shell's other pages: the stops are buttons (Tab, Enter, a
  tap), and the tooltips open on hover, focus or a long press.
- **The client template** draws `RunMap` on its run page when the run has a map, and the dig grid otherwise. The act's
  picture is `map/act<n>` in the art table. A map drawer and a bar button open the map from every page; the fight's bar
  has the button too. Each kind of the game's map is drawn by a glyph by what it does, and the harder fight's glyph is
  now its own.
- **`screen.harder-way`** reads a stop of the next row as a way on. It is harder when its kind is a harder fight, its pay
  is what the declared map says it pays, and the kind's own word marks it. **`screen.map-shows-ahead`** is read where a
  drawer draws the map too. It counts the stops hidden on purpose and fails one hidden where the game hides no kind.
  Four tests on the fixture are in `harness/checks/screen/test/map-checks.test.ts`.
- **In a real browser** (`pnpm full --game stub-map`): Regular and Hard at 1440 by 900 and at 1024 by 768. Each run was
  won by the game's own gestures (47 and 60 actions, the stops taken by click), kept in step with a headless copy, and
  each record replays to its final state. The three plants were caught. `pnpm gfx` drew the act at every stop (frames
  `run-map-1-<row>`, five sizes) and the map over a fight. On those facts `screen.map-shows-ahead` and
  `screen.harder-way` pass (40 and 35 pages). Then one run page's path 1a>2a was hidden at all five sizes, and the map
  check failed: "the path 1a>2a is ahead and not drawn".

Defects found on the way, each with its test, red before and green after:
- The Node copy of a client (`packages/shell/node/load.ts`, read by `pnpm full`, `sim:runlog` and `yard owner-runs`)
  loaded the template's own pack, not the one the manifest names. `pnpm full` on the fixture stopped on its first step.
  `packages/shell/node/pack.ts` is now shared by the build and the loader (`games/stub-map/test/client-pack.test.ts`).
- A tooltip anchor that a page change brought under a still pointer never opened, however the mouse then moved on it.
  React answers the browser's enter only through a leave from the element before, and a removed element sends none. It
  happens on every shell game; the map's run page made `tip-open` try that spot. Fixed in `ui/Tip.tsx` (`movedOn`).
  The regression test is `gfx/input/tip-open.spec.ts` at 1024 by 768 on the fixture, which failed before the fix and
  passes after it.
- `gfx/input/contract.spec.ts` did not list HN-B's map frame of the contract page. It lists and reads it now.
- `gfx/input/play.spec.ts`, the record spec, assumed a run opens on a fight. It now reaches the first fight first.

## 7. What a game declares

The types are in `packages/core/src/content.ts` (`MapRules`, `StopKindDef`, `StopDoes`, `MapSpacing`, `LAST_STOP`,
`UNKNOWN_STOP`). The worked example is `games/stub-map/content/index.ts`:

```ts
export const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    elite: { does: { does: "fight", tier: "elite" }, word: "Elite fight", weight: 2 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 1 },
    study: { does: { does: "study" }, word: "Study", weight: 1 },
  },
  last: { word: "Last fight" },
  rows: 6,
  width: [2, 4],
};
const content: Content = { ...scaffold.content, cases: { ...scaffold.content.cases, [brawl.id]: brawl }, map: MAP };
```

That is all: the act's cases of each tier are its fights, its boss is the last fight, and the economy's numbers (gold
by tier, rest heal, study upgrades, the Fence's stock) price the stops. A game may also give `spacing` (for example
`through: { 3: "midpoint" }` with a kind whose `cases` are its midpoints, the spine's place every path runs through),
`passed` (a case's flag when its stop is walked past), `hidden: true` on a kind (the map says "Unknown" and counts it),
and `named: true` (the map names what is behind the stop). Its client draws the map with the template as it is, with
the act's picture under the art key `map/act<n>`.

## 8. The third game's stages

What each must write:
- **T3, the mechanic.** Settle the run layer as a map (its kinds and what each does, the act's rows and widths, the
  spacing the story needs: the spine's places as `through` rows, the doors walked past as `passed` flags), and the
  harder fight's pay, which must beat a plain fight's. Its throwaway simulation can use the route gain to show the
  map's choices matter.
- **T4, the mechanic in text.** Read the map in the text game (`pnpm play:session`) and hold its words: each kind's
  word, the pay line, the place names.
- **A1, the rules.** Write `map` in `games/beast/content/index.ts` with the kinds' words in the game's voice, the
  `passed` flags the gate fight reads (its slots `ifFlag`), and a test that a seed's act has the spine's places and
  meets the spacing (`mapFaults` is empty).
- **T7, the slice.** Keep the template's run page, which draws `RunMap`. Give the Site's floor plan as the art key
  `map/act<n>`, or draw its own map with the page contract's `data-stop`, `data-stop-kind` and `data-path`. The run
  page is then held by `screen.map-shows-ahead` and `screen.harder-way`.

Lines for the checker (this unit does not own `harness/stages`, `harness/intake` or `harness/ledger`). T7 is at 499
words and A1 at 496, so the lines go in as a carried row's line rather than in the stage text:

1. `harness/intake/carry.json`: `"LN21": ["T2", "T6", "T3", "T4", "A1", "T7"]`.
2. `harness/ledger/rows.json`, LN21's holder line: "The run is travelled on a map of the Site with branching paths:
   T3 settles its kinds, rows and spacing (the spine's places as rows every path runs through, the doors walked past as
   flags); A1 writes them in the content's `map` (yard/packages/core/src/content.ts `MapRules`; the worked example is
   yard/games/stub-map/content/index.ts); T4 reads it in the text game; T7 draws it with the template's run page over
   the Site's floor plan (art key `map/act<n>`)."
3. `harness/stages/T3.draft.md`, if it has room (303 words): "If the story's run is travelled on a map of branching
   paths, name its kinds of stop and what each does, the act's rows and widths, and the spacing the story needs (core
   content.ts `MapRules`); a harder fight pays more than a plain one."

The `needs` of `screen.map-shows-ahead`, which the briefs of T7, G2, G4, J1, F1 and F6 print, now names the content's
`map`, the worked example and `RunLayer.map` taken from the observation.

## 9. The asks

- **beast T2-site-plan**, item by item:
  - Built: rows of rooms joined by paths; every room's kind and every path shown from the act's start; one room a
    row and never back; a route drawn before it is walked (the plotted course); the map opened from any screen; rooms
    every path runs through (`spacing.through`); a flag on every room walked past, by its case (`passed`). Kinds,
    counts and the act's numbers are content.
  - Not built: scenes that play after a given row whatever room was taken. The core has no event for a scene between
    stops. Until it does, a `through` row whose kind is a fight of the game's own scene cases plays one every route
    meets, and the act's `calendar` flags, set by day, are set by row on a map.
- **delve T3-text-moves**: built as in part 4. Delve's content must set `movesShown: true` (a line for the checker).

Commands for the checker, after the merge, from the trunk's `yard/`:

```
pnpm yard ask --game beast --answer T2-site-plan --by harness --how "a run layer of rows of stops joined by paths: content map (core content.ts MapRules, run/map.ts), the whole act shown from its start with every kind, one stop a row, a course plotted on the shell's RunMap, the map opened from any page, rows every path runs through (spacing.through), a flag for each stop walked past (passed); scenes after a row wait on a scene event (HO-C)"
pnpm yard ask --game delve --answer T3-text-moves --by harness --how "content movesShown: each foe's moves in order in the text game, the next marked only while its intent is read, a random pick said, a lost move at the one after (observe MovesView; HO-C)"
```

## For the checker: lines in files this unit does not own

- `packages/discover/src/harvest.ts` `kindOf`, as its first line, so the lab's forced arms name a stop by its kind
  ("travel:elite"), not its place:
  ```ts
  if (action.t === "travel") return { kind: `travel:${mapView(game, state.run)?.stops.find((s) => s.id === action.stop)?.kind ?? "unknown"}`, item: null };
  ```
  (`mapView` from `@yard/core`.) A test: `kindOf` on a map board gives `travel:<kind>` for every way on.
- `games/delve/content/index.ts`: `movesShown: true` in the content (its rule light.order).
- `games/beast/content/index.ts`: the content's `map` (A1's, as part 8 says).
- The rows and stage lines of part 8.
- `harness/scaffold/client/*` is the client template, which this unit changed as the map's fixture game's client (the
  map on the run page, the map drawer and its bar button, the glyphs, the frames of every stop). A game without a map
  draws as before but for the harder fight's glyph, now crossed blades; the stub's `pnpm gfx` and `pnpm gfx:input` are
  green.

## Finish

Run at the branch's head, with `origin/yard-trunk` merged (209397167; nothing newer at the end):

- `pnpm typecheck`: 32 projects clean. `pnpm yard ledger check`: ok.
- `harness/test`: 351 pass. `harness/brief/test`: 83. `checks/story/test`: 50, one skipped as at the base.
  `checks/screen/test`: 207 (203 at the base). `harness/test/dryrun`: 29, in 669 s under load.
- The shell's own tests: 301. The fast tests (`pnpm game`'s): 4,175 pass, among them core's 30 map tests, the
  fixture's 9, the text game's 5, the sim's 10. The first game's text digest sample is among them and unchanged.
- The first game's trace gate (`node packages/sim/bin/trace.ts --workers 2`): 101 items, 0 differ.
- `pnpm game --workers 2` for the first game, the stub and the map's fixture: every step passes but one, the art check's
  screens test. It reads `art-runs/yard-noir/review/b-quiet/img/*.jpg`, which are Git LFS pointers in this checkout, as
  at the base and in HN-B's report.
- `pnpm gfx` and `pnpm gfx:input` on the stub and on the map's fixture: green (gfx:input 37 pass each).
  `pnpm full --game stub-map`: green.
- Port 4831 was held by another process all session; every browser run used `YARD_GFX_PORT=4911`.
