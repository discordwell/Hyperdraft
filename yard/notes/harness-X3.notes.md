# X3 working notes: words as data; statuses and small sets from content

2026-12-07. Builder's notes for BUILD.md wave 3, row X3, in the worktree yard-w4 (branch yard-w4, base b2d7cebd).

## Before any edit

- A pristine copy of HEAD b2d7cebd (git archive of `yard` and `docs/yard`, node_modules linked) in the session's
  scratch folder, so every "before" measure is taken from the base and not from a tree another builder is editing.
- The behaviour digest of the base, both named tunings (loose, the default; extra-loose), 2 workers, through a wrapper
  that hands the digest library `named` (the bin's `--tuning` reads only `path=value`).

## The design as built (2026-12-08, first pass)

- `core/src/statuses.ts`: a status is a row of the game's table (`Game.statuses`): id, one behaviour of core's fixed
  list (hitBonus, takesMore, dealsLess, overTime), ticks (never, sideEnd, afterHurt), `sparesFresh`, `cap`, name, note.
  `CLASSIC_STATUSES` is the table of a game that states none (anchor, plant, delve's scaffold): the four behaviours
  under the ids grit, exposed, shaken, bleeding. The engine (engine/statuses.ts, damage.ts computeHit, forecast's
  bleed, gainGrit, parts' "by then", the text) reads the table and never a status by name.
- `core/src/text/words.ts`: `Words`, the nouns and phrases core's and the text game's sentences put in (hero, fight,
  winning one, the days off and their actions, the power card). `CHASSIS_WORDS` for a game that states none.
- `Game.statuses` and `Game.words` sit beside `content` (as `rules` does), so no content hash, save or trace moves.
- Observations carry `words` and `statuses` (optional: hand-built ones read the chassis's), so the text game's
  functions keep their signatures and read the game's vocabulary from what they are given.
- Kept for packages this unit may not edit: the classic four's `STATUSES`, `StatusId`, `Statuses` types (client,
  wiki, sim leaf read them by key), `statusName(id)` (wiki terms), the event's and the op's `status: StatusId`
  (client, wiki). `ownStatus(id)` is the one typed door for a game's own id into an op.
- Saved keys left as they are: `EnemyState.exposedFresh` (the mark a `sparesFresh` status sets), the speaker key
  `{ by: "augie" }` and `stage.augie`, the tuning keys `exposedBps`, `shakenBps`, `exposedExtra`, `shakenExtra` (now
  the takes-more and deals-less factors), the hp event's `cause: "bleeding"` (any over-time status's loss).
- Test fixtures that build a first-game Game by hand from `noir.rules` now carry its words and statuses.

## Proof tools (scratch, rerunnable)

- `digest-named.ts <yard root> <tuning|default> <out>`: the behaviour digest's library under a named tuning.
- `text-digest.ts <yard root> <tuning|default> <out> [workers] [--dump LABEL]`: plays every trace item by its skill's
  bot and hashes, at every state, the text game's screen (full and brief), its card and status notes, and at every
  step the narration (numbered and as a log); the same play's behaviour line beside it. `--dump` writes one item's
  text whole, to find a difference.
- The wiki: `node packages/wiki/bin/build.ts --out DIR` in the base copy and in the tree, then `diff -r`.

## Outside the unit's listed paths, and why

- core: `rules.ts` (Game gains `statuses`, `words`), `observe.ts` (observations carry them; the hero's name),
  `run/rewards.ts` (the ending's speaker), `index.ts` (exports words.ts), `engine/{statuses,damage,encounter,
  forecast,interpreter,triggers}.ts` and `ops/{applyStatus,attack,damage,gainGrit}.ts`: the machinery that read a
  status by name now reads the table. No other wave-3 unit writes these.
- content-noir: `src/index.ts` (the noir games get `statuses` and `words`); test fixtures that build a noir Game from
  `noir.rules` (`test/verify/helpers.ts`, `test/act1-enemies-spine.test.ts`, `test/act1-leads.test.ts`).

## Left where it is, and why

- Symbols (`core/src/symbols.ts`): the five are the case track's card data (DESIGN A.2: "Noir's symbols are the case
  module's card data"), a closed union the mechanics, the client and the sim's leaf read. They move with the case
  track behind the mechanic contract (X4), not into a words table. delve's research lists them under "nothing: the
  case track is not delve's".
- The mechanics' own words in core's text and the text game (Drunk, the spend and its limit, steps, held symbols,
  Hunch, the Floor, the meter, Paired, misses, dead symbols): X4 moves each mechanic's view and narration behind its
  module. delve's text game still prints "Drunk 0" and "Spend limit 2" on the fight screen until then.
- The first game's rule numbers in the text game's sentences ("(rule 109)"): DESIGN A7 (rule entries beside the code).
- Archetypes, the hero's poses, weapons (`HowDone`) and plate keys stay closed types in `content.ts`: the client reads
  each by key in exhaustive maps; X5 (the client shell) and M2 take them.
- The text game's `--json` lines carry the vocabulary on every observation: 12,408 to 13,823 characters on the first
  line of seed 1 (the first game's status notes are most of it).

## Results so far

- 00:35 loose (the default tuning): the text digest of the tree equals the base's on all 101 trace items (every
  screen, brief screen, shown notes and narration of every decision of every item; 900 s on 2 workers), and the same
  play's behaviour lines equal the base's plain behaviour digest.
- The wiki built from the tree equals the base's build: 365 files, the build's report and its printed summary.
- 00:58 extra-loose: the text digest of the tree equals the base's on all 101 items (266 million characters of text
  hashed; loose was 89.5 million), and the behaviour lines equal the base's (whose own text-pass behaviour lines equal
  its plain behaviour digest for both tunings, so the wrapper plays as the digest does).
- Tests on the final code: core, mechanics, content-noir, content-anchor, content-plant, content-probe, protocol, wiki,
  players: all pass; the fast project's sim, discover and delve files (49 files, 409 tests, 2 workers) pass; the
  harness's own tests (10 files, 83) pass; delve's pack test plays whole runs in the text game; the players'
  text-game soak (`pnpm play --json` and `play:session`, whole Act 1 runs) passes.
- Client: 5 tests fail in this worktree and at the base alike, on a missing `loops/frames.jsonl` (ignored, recorded by
  `pnpm game:frames`); `tsc -p packages/client` and `tools/art` fail on the art unit's half-written files, not on
  this unit's.
- The trace gate (every event and the final state's JSON of all 101 items, against the recorded digests): identical
  on loose (785 s, 2 workers, load about 30) and on extra-loose (1,738 s, load about 57). So no saved key, state
  field or event moved, not only the behaviour the digest reads.
- `pnpm sim:digest`'s command (`node packages/sim/bin/digest.ts --workers 2 --against <base digest>`) on the tree,
  loose: "the same behaviour" (101 items, 719 s). Its `--tuning` reads only `path=value`, so extra-loose was measured
  through the library under the named tuning (above), on both sides.

## For the integrator

- No script line, loop step or install is needed: the new tests are `*.test.ts` in packages the fast project already
  holds.
- A pack must now state `statuses` (its own ids, each with a behaviour of core's list, ticks, name, and a note if the
  generated one will not do) and `words` (its hero, its fight, its days off and their actions, its power card). A pack
  that states neither plays the classic four under the ids grit, exposed, shaken and bleeding and speaks the chassis's
  plain words ("A fight begins", "Rest", "Training", "The Shop", "let the day pass"). An operation that applies a
  status of the pack's own writes `status: ownStatus("<id>")` until X5 widens the operation's type.
- The scaffold states neither (it compiles and plays unchanged; not edited). Suggested lines for
  `harness/scaffold/content/index.ts`: import `StatusTable` and `Words`; a `statuses` table of the four behaviours
  under `id("strength")`, `id("open")`, `id("weak")`, `id("wound")` with stand-in names; `words` with a stand-in
  hero; and `export const game: Game = { content, rules, statuses, words };`.
