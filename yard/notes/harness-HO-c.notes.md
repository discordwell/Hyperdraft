# HO-C notes (the map): progress log

Unit: HO-C, the map. Branch yard-ho-c. Report: yard/notes/harness-HO-c.md.

## Log

- Start (2026-12-10). Base b6362b032 (HN merged into the trunk). Read worker.md, HN, HN-B, HN-check, asks
  beast T2-site-plan and delve T3-text-moves.

## The data shape (decided before code)

Content (`packages/core/src/content.ts`): `Content.map?: MapRules`, absent for a run on the lead board (every game
before this one), so no content hash moves.

- `MapRules`: `kinds` (the game's own list, by its own ids: each `StopKindDef` = what the chassis does there, `does`:
  a fight of a tier (`normal`, `elite`) from the act's cases or the kind's own `cases`, or rest, study, fence; its
  `word`; its `weight`; `hidden` on purpose; `named` to show what is behind it); `last` (the act's last fight, the one
  kind the core fixes, `LAST_STOP`, worded by the game); `rows`; `width` [fewest, most]; `spacing` (each part a
  default the game may override: `first` row kinds, `beforeLast` row kinds, `notTwice` along a path, `from` the first
  row a kind may stand on, `through` rows of one stop every path runs through); `passed` (case -> flag set when a stop
  holding it is walked past); `unknown` (the word a hidden stop says).
- State: `RunState.map?: MapState` = the act's stops in row order, each with row, column, kind, case (bound as the map
  is made) and its paths on (`to`); `at` (null before the first row), `taken`, `passed`. Made from the run's seed as
  the act starts (`rngKeys.map(act)`), so the same seed gives the same map; kept in the save.
- Action `{ t: "travel", stop }` (key `travel:<stop>`), legal on the board screen of a map run along a path from `at`.
- Observation: `RunView.map?: MapView` (every screen, so a map can open over a fight), a superset of the shell's
  `MapFacts`: stops (id, kind, row, col, been, says, pays), paths, kinds' words, at.

Rejected:
- A new screen kind "map": the first game's client (read only) maps every observation view onto its own closed list
  (`packages/client/src/shared/app/store.ts` `screenOf` returns `s.view` as its `ScreenKind`), so a new view breaks its
  typecheck. The map is the choice between fights, which is what the board screen is: the board of a map run lists
  `travel` actions where a lead board lists `follow`.
- The map made again from the seed at every read: a stored map is what the save resumes on, the trace gate hashes it,
  and a change to the generator never moves a run already under way.
- Kinds fixed by the core (fight, elite, shop, rest): the ask and the brief say the game names and words its kinds;
  the core fixes the last fight alone.
- A stop's case drawn when it is reached: a walked-past stop must say what was behind it (beast's gate fight reads
  them), and a named stop shows it; so cases are bound as the map is made.
- Spacing as code a game writes: data, with defaults read from each kind's `does`.
- A save schema bump: `run.map` is absent on every board run, so a board save reads the same (as `tip` did).
- Each stop a lead: a lead carries days, a lifespan and going cold, none of which a map has.

## Log (continued)

- 4dff4b66d: core map (content `map`, run/map.ts, travel action, observation `run.map`, board of a map run), the text
  game's map and travel names, the shell build's `yardPack` (the template client plays the manifest's pack), the
  fixture game `games/stub-map` (the scaffold's pack on a map). Core property tests: 30 pass (4 rule sets x 300 seeds:
  promises, determinism, reach, no crossing as drawn, choices, spacing; 5 plants). Generator over 2000 seeds: 6 rows,
  mean 30.8 routes, every route >= 2 forks; 12 rows, mean 909 routes; no map broke a promise after its tries.
  stub-map run tests: 8 pass (whole runs in the text game, save on any stop resumes the same, same seed same states,
  board save untouched, hidden kind, walked-past flag). A stop with one way on goes straight on (WORDS.md rule 8).
- Decided: the map is opt-in (BRIEF 5.27: "the map is an instruction for this game"); the scaffold stays the board. The
  fixture is a new game folder (`games/stub-map`) whose client is the template itself; the shell's build resolves the
  template's `../content/index.ts` to the manifest's pack (vite.config.ts `yardPack`).
- 264ce843b: delve's T3-text-moves: content `movesShown`, observe `MovesView`, the text game's "Moves:" line (5 tests).
- sim commit: routeFeatures (a travel scored by the best route on, 0.8 a row, HP carried by the census's mean
  losses, a rest's heal), RandomRoute (--route random), route gain (sim:route-gain). Every shipped skill and random
  finish runs on stub-map. Route gain on stub-map: expert 0.0 points (the fixture is easy: every route meets the
  last fight at full HP, since the row before it is all rests); with the dummy's Swing at 12 on Hard, 100 seeds:
  won 56% planned vs 25% random, gain 31.0 points [20.0, 42.0], last-fight HP +5.8 [3.5, 8.0].
- The lab (packages/discover) on stub-map, small budget, seed 1, 2 workers: a whole pass in 117 s (reference runs,
  forced whole runs, the shell, card values, search, whole runs). Its forced arms read a `travel` action's kind by the
  stop's place ("travel:1b", 25 kinds): `harvest.ts kindOf` names a kind by an action's strings. A line for the
  checker (packages/discover is not this unit's): a travel's kind is the kind its stop shows.
- The shell: page.ts MapFacts widened (MapStopFacts: row, col, been, name, says, pays; next; UNKNOWN_KIND), so the
  core's MapView is a MapFacts as it stands; RunMap rewritten (ActionButton stops, here marked, walked path solid,
  passed faded, a key to the kinds, a plotted course, pays in the tooltip); Button.tsx `attrs`; the template draws
  RunMap when the run has a map, a map drawer and a bar button on every page; frames of every stop of the act.
- `pnpm full --game stub-map` (real browser, the game's own gestures, in step with a headless copy): Regular and Hard,
  at 1440x900 and 1024x768, each won (47 and 60 actions, the map's stops taken by click), records replay, 3 plants
  caught. First run failed: the Node copy (shell node/load.ts) loaded the template's own pack (the board): fixed by
  node/pack.ts, shared with the build; test games/stub-map/test/client-pack.test.ts red without it, green with it.
- gfx on stub-map green (33 frames: every stop of the act, the map over a fight); `yard check` on its facts:
  screen.map-shows-ahead pass (40 pages declare the map, 645 stops ahead read at first count), screen.harder-way pass
  (35 pages). Plant: run-map-1-2's path 1a>2a hidden at 5 sizes -> map-shows-ahead fails ("the path 1a>2a is ahead
  and not drawn"). Ports: 4831 was held by another process; ran on YARD_GFX_PORT=4911.
- gfx:input on stub-map: 3 failures at first. contract.spec did not list HN-B's contract/map frame (fixed, and the
  frame's stops and paths now read); play.spec's record test assumed a run opens on a fight (it now reaches the first
  fight first); tip-open at 1024x768: a tooltip anchor brought under a still pointer by a page change never opened,
  in every shell game (the stub showed the same at the same spot), React's enter lost with the removed element. Fixed
  in Tip.tsx movedOn; the spec red before, green after. stub-map gfx:input 37 pass; stub gfx green, gfx:input 37 pass.
- Merged origin/yard-trunk (beast T2 r4, ledger rows): no overlap. typecheck 32 clean; ledger ok; harness 351, brief
  83, story 50 (+1 skipped), screen 207, dryrun 29 (669 s under load).
- pnpm game --workers 2: four-dollars 37/38 (art check, LFS pointers, pre-existing), stub 33/34 (same), stub-map
  34/35 (same); fast tests 4175 pass. Trace gate: 101 items, 0 differ (570.6 s). Report written.
