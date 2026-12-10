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
