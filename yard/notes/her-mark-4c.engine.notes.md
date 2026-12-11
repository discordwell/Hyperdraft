# Her Mark 4c: engine's notes

Part: engine (R5's rule, R4's rule, the rules' text, the wiki, the text game, item 6, the every-elite policy and R4's
property, the follow-ups after C10, the records). Split: `notes/her-mark-4c.split.md`. Scratch:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/engine/`.

**Commits.** My task text says "write only yours, do not commit" (the integrator commits); the split's section 4 says
"your first commit ... push it at once". I follow the task, as act3 does: nothing of mine is committed or staged by me.
The other two parts read the types from the working tree, which tests and tsc see whole (section 0 item 3). A patch of
my paths is kept in scratch after each unit (`engine-<unit>.patch`) against loss.

## What a player meets

- **The Ball** (R5): *Serve the papers* starts with a symbol for each exhibit you hold, up to three, and one more for the
  lapel lamp; under the pointer the step names what gave it its start.
- **The kit** (R4): from Act 3's day 1 the run carries a kit (Act 1's chalk, if either chalk step was filled). A lead
  shows the piece its case would give today, if the kit would take it; closing such a case puts the piece in, or, for a
  kind already held or a full kit, pays 15 gold instead; an elite's piece always goes in, putting out its kind or the
  oldest piece no elite gave. On the last boss's day a kit with fewer than two pieces besides the book is topped up by
  the deck's symbols, and the boss is the Ashworth House for the kit's kinds: one step a piece in its first beat, and a
  held piece that quiets one of Ashworth's moves for the whole fight. The house's second beat, as it opens, brings
  Ashworth out before his line.
- **The rules, the wiki, the manual and the text game** say all of this in rules 141, 183 and 189 to 193 (and the piece
  clauses of 105, 107 and 139), with the glossary's kit and piece and three worked examples.

## Progress

- 2026-12-10: read the split. **Contract types in** (section 2, exactly): `PieceKind`, `FindDef`, `StartFrom`,
  `StepDef.startFrom`, the piece `PatternSwap`, `CaseStepDef.piece`, `BeatDef.onOpen`, `CaseDef.find`, `BossDef.topUp`,
  `ActDef.carried` (`core/src/content.ts`); the piece `Condition` (`core/src/ops.ts`); `KitPiece`, `RunState.kit`
  (`core/src/state.ts`); the `piece` and `pieceRefused` events (`core/src/events.ts`); `KitPieceView`, `RunView.kit`,
  `LeadView.find`, `StepView.piece`, `StepView.startedBy` (`core/src/observe.ts`); `dealFind` in the new
  `core/src/run/kit.ts` (exported from `@yard/core`, with `KIT_CAP` 3, `REFUSED_FIND_GOLD` 15, `KIT_TOP_UP_TO` 2,
  `KIT_KINDS`, `kitHolds`, `kitPieces`). Readers that had to name the piece condition: `evalCondition`,
  `runCondition`, `conditionText` ("if the kit holds the chant"), the sim's `condShare`. The wiki reads a piece swap
  (behaviour, case pages, the swap claim's simulation: `Track.pieces`). Every change additive; the anchor compiles.
  tsc clean on core, mechanics, protocol, sim, wiki, players, content-*, discover, lint, lock, tsconfig.test.json;
  core's 34 test files and the wiki's behaviour test pass. The client fails tsc until screen adds two rows to six
  event tables (ask 1 below); loops, harness and shell fail with it, on the client's file only.

- **R5** (rule 141): `core/src/run/kit.ts stepStart` (pure: `startProgress`'s flags, then each `startFrom` entry, a
  group's flags up to its cap, the flags named being those that gave symbols, and a piece's amount when the kit holds
  it; the whole capped at the step's size), used by `mechanics/src/case/progress.ts initCase`; `StepState.startedBy`
  (optional, `StartSource[]`, absent when nothing gave a start) is what the encounter started with; `StepView.startedBy`
  names each (a flag's `name`, else its meaning; a held piece's name), each once; `StepView.piece` the kit's piece of
  the step's kind. `caseReads` counts a group's flags. The wiki's case page says a group's and a piece's start, the flag
  page a group's. Test: `core/test/engine/start-progress.test.ts` (4 cases, the inline world): passes.
- **R4** (rules 183, 189-193): `RunState.kit` from the last act's day 1 in a game that keeps one (`actKeepsKit`: the last
  act, and some case shows a find or some act carries or tops up; so the anchor and delve never hold one); `endDay`
  starts it as that act starts, after `actStarted` and before day 1, with `ActDef.carried` (first of a kind);
  `closeCase` deals as a case closes, after the heal and the `caseClosed` triggers and before the case's gold
  (`dealOnClose`: `piece`, or `pieceRefused` then a `gold` +15, then the case's gold; the last act's boss returns
  before, so it deals nothing); the top-up in `startDay` on day 12 inside the day's block, before `bossCase`;
  `bossCase` reads the kit as the top-up leaves it (so the sim's boss probe and a map's last stop read the form the day
  will choose); `runCondition` and `evalCondition` read `{ cond: "piece" }`; piece swaps join flag swaps in
  `enc.swaps` from the encounter's start (`flagSwaps`, each pattern's order); `BeatDef.onOpen` runs in `openNextBeat`
  on a stack of its own, after Augie walks to the beat's first step and before its line is chosen, its events before
  `beatOpened`; `caseEffects` counts an onOpen (so its summons are among the case's enemies). Observation:
  `RunView.kit` (present in the act that keeps it, a trunk save in that act reading as empty), `LeadView.find` (the deal
  run on today's kit: shown only when the case would give it; an elite's always), `StepView.piece`. The text game: the
  run line's `kit: ...`, a lead's `Find: ... (kind).`, a step's `with <piece> (kind)` and `Started by: ...`; the
  narration's `Kit: <name>.`, `Kit: <name>, in place of <old>.` and `Your kit has no room for <name>.` Numbers in
  `core/src/run/kit.ts`: `KIT_CAP` 3, `REFUSED_FIND_GOLD` 15, `KIT_TOP_UP_TO` 2, `KIND_SYMBOL` (bell boot, candle lens,
  chant lips, chalk key). Save schema: not raised (`kit` is optional; a trunk save reads as no kit, and an Act 3 save
  from the trunk reads as an empty kit). Tests: `core/test/run/kit.test.ts` (16 cases, one or more a sentence of rules
  189 to 192, the lead's find, the run view), `core/test/engine/beat-open.test.ts` (6 cases: the onOpen in either fill
  order and at once, the line unsaid without it, a piece swap from turn 1 and every time round): pass.
- **The rules' text** (ruling 1): 183 and 141 amended, 189 to 193 new (section 2.10, after 105), the piece clauses of
  105, 107 and 139, word for word in `docs/yard/noir/bible/01-mechanics.md` and `content-noir/src/wiki/rules.ts`; Act 1's
  two chalk steps named by their cases (below, "Rule 190's words"). `packages/wiki/data/rules.json`
  re-extracted (193 rules). Glossary: `kit` and `piece` (lower case only, so the Shoeshine Kit is not linked; the piece's
  line gives each kind's symbol, which rule 192 needs). `no-example.json`: 189 to 193 (content, each naming the core
  test that plays it; 192 and 193 later left it for a worked example); item 6's 125 (property: a chance), 136, 140
  to 145 and 158 true of the game now (whys; 136 and 141 later worked examples, below).
- **The manual** went to 12,278 words with the kit's rules; cut to 11,965 (with rule 190's last words) in the manual's
  own words: a glossary line
  past 18 words now points to its defining rule (was 24, or 20 for a term its rule names in bold). Lines that point to
  their rules now: Bleeding, Dead symbols, Defeat step, Discard, Draw, Energy, Follow-up lead, Habit, Held symbols,
  Incoming, Intent, Junk, Late case, Lead, Relic, Spent: and Step (the site's glossary keeps every line).
- **`docs/yard/noir/bible/acts/run-whole.md`**: a dated paragraph under its head says what of its Act 3 no longer
  holds (Hale as the last boss, the Spur, Hale's Shadow, the six retired flags) and that the kit replaces them; the
  rest is the 2026-12-06 design record, left as it was.
- **Item 6:** `04-cards-and-relics.md` V14 says the meter op takes boxes off a full meter too and its result never
  happens again (and that a Scene's drain uses it).
- **The wiki after C10:** behaviour and case pages read a piece swap ("If the kit holds the chant when the fight
  starts, ... for the whole fight"), a case's own swap of its Scene (the house's beat 2: "Once beat 2 opens, it does
  nothing in place of ..."), a swap a beat makes as it opens; the simulated fights hold a kit (a boss form with the
  kinds that choose it, other cases at even odds), so Ashworth's three piece swaps are seen deciding; a kit form's page
  says how it is reached ("Act 3's boss on day 12, when the kit holds the bell and the chant besides the book, and no
  other piece (rules 192 and 193).") and its title names its kinds ("The Ashworth House (Act 3, the bell and the
  chant)"). Follow-up tests moved: `core/test/engine/waves-182.test.ts` onto `the_ashworth_house_bell_candle_chant`;
  `wiki/test/pages.test.ts` onto Ashworth's Reflection (its own art key, silvered) and the Choristers' page (a case
  named in a sentence); `wiki/test/behaviour.test.ts` onto the Choristers' case swap and Graves's two letter swaps, and a
  new case for Ashworth's piece swaps. The wiki check passes (all checks ok; at the end 193 rules, 172 covered, 21
  marked).
- A map's last stop tops up a thin kit too (`core/src/run/map.ts`), so a game on a map keeps rule 192; delve keeps no
  kit, so nothing of its play moves. The text game's kit: `protocol/test/kit-text.test.ts` (the run line, a step's piece
  and start, the three log lines): passes.
- **The wiki's links in the kit's rules:** "the book" there is the piece, and the wiki linked it to the symbol's entry;
  the piece's glossary entry takes "the book" whole now (`content-noir/src/wiki/glossary.ts`), so rule 189's and 190's
  "the book" link to Piece (checked on the built site, 20:05).
- **Rule 190's words** (act3's ask): the steps' own names say "mark", which the interface's words keep for the title
  (`content-noir/test/vocab-text.test.ts`), so rule 190 names them by their cases as the game shows them: "Act 1's
  optional step in The Jungle Under the Viaduct or in Chalk on the Water Tower puts the chalk in the kit as the last act
  starts". The manual: 11,965 words.
- **Worked examples** (item 6 and the kit): `packages/wiki/src/examples/case.ts` `start-from-flags` (rule 141: the Ball's
  Serve the papers at 4 of 6 with five exhibits and the lamp: 3 from the group, no more, and 1 from the lamp) and
  `hard-largest-step` (rule 136: the same on Hard, 4 of 7); `run.ts` `kit-top-up` (rules 192, 193: the last boss's day
  with the book alone, topped up with the gate bell and a hall candle by the starting deck's symbols, a tie going to rule
  1's order, and the boss the house for the bell and the candle). To play them, a run example states its `act` and
  `kit` (`core/src/examples/types.ts`, `run-level.ts`; `wiki/src/examples/dsl.ts` `inCase` passes `act`), and checks
  `{ check: "kit", pieces }` (its sentence "The kit holds ..."). 136, 141, 192 and 193 leave `no-example.json`.
- **Pinned readings in my paths that moved with the content** (not defects): `sim/test/behaviour-digest.test.ts` (the
  sampled encounter 7300001 is now A Truck off Pier Nine, 12 decisions where the Shell Game took 6);
  `protocol/test/truth/events.test.ts` (100 random encounters for its 800 steps: 90 gave 792).
- **R4's property and the every-elite policy**: `packages/sim/src/every-elite.ts` (`eliteChoice`, `EveryEliteBot`:
  follows an elite lead the first day it can, else the inner bot); `packages/sim/test/kit.suite.ts` (drivers `won`, every
  fight won as it starts, and `fought`, the bots' own fights), `kit.test.ts` (pnpm game: dev[0..20), won, the expert,
  the deferrer and every-elite, Regular and Hard; 2 s), `kit.soak.test.ts` (dev[0..1000) won, the same three; mid's run
  choices are the expert's, so `won` plays it as the expert; the bots' own fights, `foughtRun`, are in the suite but not
  the soak: a run that reaches the house costs minutes, and the measurement below plays them). Checks: every run
  reaches the last boss (won), every kit holds the book and 2 or 3 others, one of a kind, and the boss is the house for
  exactly its kinds. It prints the counts (below). dev[0..1000) won: 78 s on one thread (96 s with vitest's start),
  inside the soak's budget, so it stays at dev[0..1000), not cut to dev[0..300) (ruling 23).

## Asks

1. (done by screen) **screen** (blocks `tsc packages/client`, and with it `loops`, `harness`, `packages/shell`): the `GameEvent` union
   gained `piece` and `pieceRefused` (section 2). Each of the client's six tables keyed by `GameEventKind` needs two
   rows. As a stand-in until K4 draws them (yours to change):
   - `src/shared/timeline/durations.ts` `eventTimings`: `piece: () => fixed(600), pieceRefused: () => fixed(300),`
   - `src/shared/hooks/cue-rows.ts` `ROW_OF`: `piece: () => "relic", pieceRefused: () => "gold",` (or rows of their own)
   - `src/encounter/cues.ts`: `piece: null, pieceRefused: null,`
   - `src/run/cues.ts`: `piece: null, pieceRefused: null,` (K4: the run bar's slot, the receipt)
   - `src/audio/cues.ts` `soundCues`: `piece: () => one("relic.set"), pieceRefused: "silent",`
   - `src/stage/cues.ts`: `piece: null, pieceRefused: null,`
2. (done by act3) **act3**: `core/src/observe.ts` gained lines (the view types), so its census keys below line 221 moved: the words
   tools' run (section 0 item 8) when convenient. No string changed.
3. (done by act3) **act3** (the words table): `protocol/src/narrate.ts` says three new log lines for the kit (lines 589 and 593, at the
   switch's end so no earlier key moved). Written under VOICE.md (the game's own plain words, as "Relic: X." says a
   relic), read aloud; please enter them with these reasons, or give me the table's words:
   - `Kit: {e.piece.name}.` — "a piece goes into the kit (a find, the carried chalk, the boss's top-up), said as the
     log says a relic"
   - `Kit: {e.piece.name}, in place of {e.replaced.name}.` — "an elite's piece puts out the one it replaces (rule 191)"
   - `Your kit has no room for {e.find.name}.` — "a find the kit did not take; the 15 gold line follows (rule 190)"
   The rules' and glossary's rows changed too (rules 105, 107, 139, 141, 183, 189-193; glossary kit, piece): the census
   reads them as rules text. And `core/src/observe.ts` moved again (R5's and R4's view code): the words tools' run.
4. (done by act3) **act3** (C10's beat 2): the onOpen runs in its order, so summon Ashworth before you flee the Ushers: fled first,
   the room is cleared for a moment and rule 180 brings the Guests' last wave in at once. (The test plays summon, then
   flee.)
5. (looked at by screen: nothing held back) **screen** (K4): a beat's onOpen events (the Ushers' `defeated` fled, Ashworth's `arrived`, the Scene's `intent`
   swaps) come before its `beatOpened` in the same block, so the stage sees Ashworth arrive before the reverse shot and
   `panel.mirror_open`; hold arrivals until the beat's picture if that reads wrong. A boss's top-up `piece` events come in
   the day's block, before the boss's `encounterStarted`; the carried chalk's right after `actStarted`.
6. **act3** (the words tools): `core/src/observe.ts` moved again (screen's ask 1, `sceneMark`, 13 lines above the
   encounter view, 19:46): its census keys below line 640 moved; no string changed. And the glossary's piece entry
   gained a form (20:05; rules text). The words tools' run, please.
7. **screen** (seen in `pnpm game`, 19:48): the step "games/four-dollars/art tests" fails to load: "acts.ts: ashworth
   has no words for pose attack1" (`games/four-dollars/art/tables.ts:394`, from `catalogOf`): the catalog's `POSE_FILE`
   (`ashworth: { attack1: "attack" }`) gives Ashworth a pose the art tables have no words for. And
   `harness/test/art-disk.test.ts:57` (guarded) reads the art plan as fitting a 6 GiB volume now.

## Done for others

- screen, ask 1 (the Scene's spot in a reverse shot): `core/src/observe.ts sceneMark`: the encounter view's `scene.at`
  is the case's mark, flipped left to right (`{ x: 1 - x, lift }`) while the open beat's place's
  `mirror` differs from the case's. Only the ten house cases move ({0.84, 0.3} to {0.16, 0.3} in beat 2). Test:
  `core/test/engine/beat-open.test.ts` "the room's spot in a reverse shot" (fails on the old view). No record moves:
  no bot and no text reads the spot.
- act3 (record after C8 to C10): the trace's 101 items and the text digest's sample recorded on the tree with C8, C9
  and C10 in (18:52 to 19:39 local); see "The records".
- act3, after C10 (the split's asks table): `waves-182.test.ts`, `pages.test.ts`, `behaviour.test.ts` moved off the
  retired ids; `wiki/src/behaviour.ts` and `cases.ts` checked (no retired id in code; comments that cite Hale's lamp and
  Talk Dot down are history), and taught how a boss form is reached by the kit.

## Checks (my units' checks as the documents word them)

- R5: `core/test/engine/start-progress.test.ts` (0, 2 and 3 with 0, 2 and 5 of the group; 1 more with the other flag;
  a piece only when held; never past the size; `startedBy` each source once): passed. The wiki builds; 141's
  no-example entry is gone (a worked example now): passed.
- R4: `core/test/run/kit.test.ts` (one case or more a sentence of rules 189 to 192; the lead's find): passed;
  `core/test/engine/beat-open.test.ts` (onOpen before the line, once, either order; the summoned speaker says it; a
  piece swap from turn 1, shown at once): passed. R4's property (`sim/test/kit.test.ts`, `kit.soak.test.ts`): see
  below.
- The rules' text and the wiki: `node packages/wiki/bin/check.ts --game four-dollars`: every check ok (193 rules, 188
  in force with the player's text, 172 covered, 21 marked; 63 examples pass; behaviour 400 seeds every case; the manual
  11,965 words); the coverage baseline raised to 172 (136, 141, 192, 193 newly covered).
- The text game: `protocol/test/kit-text.test.ts`: passed.
- The anchor: compiles, and its content hash is still the pinned `d1d0edd40a08017c` (every core change additive).
- Item 6: the bible's V14 and every no-example entry made true (125 property; 136 and 141 now examples; 140, 142 to
  145 and 158 true whys).
- Follow-ups after C10: `waves-182.test.ts`, `pages.test.ts`, `behaviour.test.ts`: passed.
- `pnpm game --workers 2` (after the record): 35 of 38 steps pass, 381.5 s at a load of 15 to 35; the fast tests
  4,377 passed, 22 skipped, 381.3 s on the one vitest worker. Red on three steps, none engine's: the story check tests
  (guarded; act3's readings, `story.test.ts:166`, `:207`, `:232`), the harness tests (guarded `art-disk.test.ts:57`, the
  art plan from screen's catalog) and `games/four-dollars/art` (the art tables and screen's `POSE_FILE`; ask 7). A first
  run, while I put screen's ask 1 in, also failed my own new test, which had loaded the edited test file and the old
  core; it passes, alone and in the second run.
- `pnpm game:soak --workers 2` (19:57 to 21:57 at a load of 8 to 109, the worker lock's 8 slots mostly held by other
  sessions' jobs): 6 of its 8 steps pass: machine (42 tests), stage (65), lanes-run (24) and harness dry run (31) tests;
  the fire census (300 30 20), 3,381 s; the sweeps, 22 passed. The slow tests: 19 of 20 files pass (R2's late case,
  R4's kit over dev[0..1000) among them); `ladder.soak.test.ts` timed out under load and again alone (836.9 s), a test
  that plays Act 1 alone (`noirAct1`), whose play this wave does not move (the trace's Act 1 items keep their play). The
  trace gate's step: `trace.soak.test.ts` and `behaviour-digest.soak.test.ts` timed out (3,001.7 s for the step); the
  loop's rerun alone was still running at 21:57 on one thread (27 minutes) when I stopped the soak: the trace now takes
  2,821.8 s on two workers (685 s at 4b), since the house's fight runs 20 to 113 turns of the expert's search, so its
  600 s test cannot hold it on one thread. Not run to its end; the record itself was made on this tree (19:39), and no
  change of mine since moves play (`sceneMark` and the glossary's form are read by no bot).
- The words tools, read-only, after `observe.ts` moved (19:50): `join.ts --check` and `bible.ts --check` pass;
  `census.ts --check` reads stale and `apply.ts --check` finds 8 `observe.ts` keys gone, as the line moves predict
  (ask 6 to act3; no string changed).

## For the maintainer

- **The words**: the three kit log lines (`protocol/src/narrate.ts:589`, `:589:2`, `:593`) were written under VOICE.md
  and entered by act3 with their reasons. The rules' and the glossary's rows changed (rules text, not the table).
- **Rule 190 names Act 1's chalk steps by their cases** ("Act 1's optional step in The Jungle Under the Viaduct or in
  Chalk on the Water Tower"), not by the steps' names, which say "mark" (the interface's words keep it for the title).
- **The manual** stays under 12,000 words by pointing every glossary line past 18 words to its rule (17 more terms).
- **Base defects, one line each, not fixed:** the wiki's sentence for a flag swap reads "If Mr. Ashworth's letter when
  the fight starts" (the flag's meaning is a noun phrase; Graves's page, as the Alderman's elite page at the base); a
  one-of-a-kind summon with `upTo: 1` prints "Ashworth's Reflection arrives, up to Ashworth's Reflection" (the rival's
  result; Hale's Shadow, of the same name, at the base).
- **Base defect, one line, not fixed:** a worked example's narration on the wiki says a calendar flag's meaning twice
  ("Flag set: The League knows you served Ashworth his papers. More of its men join every case. More of its men join
  every case."): the page puts the flag's meaning in place of its id and the line then adds the meaning (the kit's
  example meets it on Act 3's day 12; any example past day 5 of an act with a calendar would).
- **Base defect, one line, not fixed:** `games/delve/client` does not typecheck (`table.tsx:931-937`, a `follow` op its
  `CourseOp` lacks); untouched by this wave, hands off.
- **A guarded harness test reads the art plan anew (not mine, seen while waiting):** `harness/test/art-disk.test.ts:57`
  expects the first game's art plan not to fit a 6 GiB volume; with this wave's catalog it fits (`small.ok` true). The
  plan reads the client's catalog (screen's W13), not the engine.
- **Not mine, seen in `pnpm game`:** `games/four-dollars/art` tests fail to load ("acts.ts: ashworth has no words for
  pose attack1", `tables.ts:394`): the art tables read the client's catalog, whose `POSE_FILE` names Ashworth's
  `attack1` (screen's W13); for screen.
- **Guarded files:** none of mine needed a change; `packages/sim/src/runlog-compare.ts` untouched.

## For the tuning wave (story v2 section 5, questions 8 to 11, as far as this wave answers them)

No number was changed to make a unit pass. The kit's own numbers are the documents' (rules 189 to 192: three besides
the book, a top-up to two, 15 gold for a refused find), in `core/src/run/kit.ts`.

**Question 9, the kit (R4's property, every fight won as it starts, dev[0..1000) on each line, 6,000 runs).** Kits at
the last boss, by size (pieces besides the book) and kind, and how many the boss topped up:

| Line | 2 pieces | 3 pieces | bell | candle | chant | chalk | topped up |
|---|---|---|---|---|---|---|---|
| Regular, expert (and mid's run choices) | 56 | 944 | 874 | 789 | 999 | 282 | 0 |
| Regular, deferrer | 46 | 954 | 880 | 734 | 1000 | 340 | 0 |
| Regular, every elite | 15 | 985 | 1000 | 670 | 1000 | 315 | 0 |
| Hard, expert | 10 | 990 | 1000 | 867 | 980 | 143 | 0 |
| Hard, deferrer | 18 | 982 | 1000 | 756 | 816 | 410 | 0 |
| Hard, every elite | 0 | 1000 | 1000 | 1000 | 1000 | 0 | 0 |

Forms most met (Regular expert): bell+candle+chant 667, bell+chant+chalk 188, candle+chant+chalk 89, candle+chant 32,
bell+chant 19, chant+chalk 4, candle+chalk 1; (Hard expert): bell+candle+chant 847, bell+chant+chalk 133,
bell+candle+chalk 10, bell+candle 10. The expert never met bell+chalk or bell+candle+chalk on Regular, and met four of
the ten forms on Hard. On Hard every-elite always holds the three elites' kinds (the Mirrors'
bell, the Choir's chant, Every Death's candle), so its boss is always bell+candle+chant, and the chalk never. The top-up
never fired with every fight won: a run that closes its leads always finds two pieces. A fight won as it starts fills
no optional step, so these runs never carry Act 1's chalk (rule 190): the chalk here is the pool's and the street's
finds alone, and with the bots' own fights (below) the carried chalk takes a slot from day 1.

## The records

**The trace**, `node packages/sim/bin/trace.ts --write --workers 2`, all 101 items, 2,821.8 s at a load of 14 to 20
(other sessions' jobs; 4b's took 685 s). Against the base's record (57c14f64a; `yard-hm-scratch/acts-c/engine/
trace-base.txt` and `trace-new-1.txt`): 22 items keep their play, 79 moved; every digest moved, since a run's final
state carries the content hash. By unit:

- **R5's and R4's rules alone: none.** On content with no find, no carried piece, no top-up, no `startFrom`, no
  `onOpen` and no piece swap, the kit never starts (`actKeepsKit` false), every step starts as `startProgress` alone
  gives it, and the boss reads its variants as before; the anchor's content hash is unchanged. (Not recorded alone on
  the base's content: the reading is the code's.)
- **Kept, 22:** the 10 runs that end in Act 1 (`mid` regular 1063017, hard 1063045; `newcomer` regular 1063010,
  1063031, hard 1063045, 1063052; `careless` regular 1063010, hard 1063045, 1063052; `greedy` regular 1063017), the 11
  that end in Act 2 (`newcomer` regular 1063003, 1063017, 1063024; `careless` regular 1063003, 1063017, 1063024,
  1063031; `greedy` regular 1063003, 1063010, 1063038, hard 1063045), and `encounter greedy 7300001`. Act 3's content
  is met nowhere in them.
- **C8, C9 and C10 with R4's and R5's content: the 19 runs that reach Act 3.** Each meets the Ball (C8, R5's capped
  start), the Reading Room with the book, Graves's Mirrors and the finds (C9, R4's deal), and the Ashworth House for its
  kit (C10, R4's top-up, the piece swaps and beat 2's onOpen). Every one of the 19 now wins: the three that lost Act 3's
  boss (`expert regular 1063024`, `mid regular 1063031`, `greedy regular 1063031`, each at Hale on day 12) win the
  house. Actions grow in most (the house's fight is long: 20 to 113 turns in the expert's measured runs below):
  `expert regular 1063003` 526 to 1,279, `1063017` 597 to 910, `careless regular 1063038` 761 to 1,064; a few shrink
  (`expert hard 1063045` 1,266 to 1,147, `mid regular 1063010` 768 to 730, `greedy regular 1063024` 797 to 761).
- **C8 to C10's tables: 59 of 60 sampled encounters.** The fire census's draw reads the case, enemy, flag and person
  tables, which C8 to C10 grew (the ten house cases, Graves, the Reflection, the new people) and cut (the Long Stair,
  the Spur, Hale's Act 3 kind, Hale's Shadow, six flags): 7300001 draws A Truck off Pier Nine (so
  `behaviour-digest.test.ts` pins 12 decisions, not 6), 7300005 a fight the greedy bot now wins in 13 actions where it
  lost in 122, 7300012 a long one (the expert 28 to 469 actions); the others draw other cases or flags.
- **The bench (1):** `bench expert-build 1063003` plays the build its expert run leaves: lost 22 HP over 10 fights,
  now 33 (the run's Act 3 changed its last picks).

**The text digest's sample**, `node packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt
--workers 1` (one worker: the measurement held the other), 4.2 s: `greedy regular 1063010` unchanged (it ends in Act
2); `greedy hard 1063052` now 829 actions (was 635), its text 4,662,057 characters (was 3,195,762: Act 3's longer
house and the kit's lines); `encounter greedy 7300005` draws another case (won in 13, was lost in 122).

**Questions 8, 10 and 11, the bots' own fights.** Measured with the expert's own fights on Regular, dev[0..10) of a
planned dev[0..30) (stopped there to leave the machine to the loops; `yard-hm-scratch/acts-c/engine/house.ts`,
`house.jsonl`, `house-sum.py`), with the trace's 19 runs that reach Act 3 beside it:

- **The house (question 10) is not a threat and is long.** The 6 measured runs that reached it all won it, losing 0 to
  8 HP (mean 3.2) over 20 to 79 turns (mean 48); the trace's 19 Act 3 runs all won it too, Hard's four among them,
  and the three Regular runs the base's Hale killed on day 12. Every measured kit held 3 pieces besides the book (none topped up; the
  carried chalk in 3 of 6). A first reading of why: each held piece turns one of Ashworth's six actions into a 6
  (rule 193), so a kit of three answers three of his six, and his Reflection never steps out with the chant; and
  Ashworth's 260 HP behind 18 Block every sixth action is a long grind for a deck that is no longer threatened. The
  numbers C10 built are the plan's first pass (ruling 20); the tuning wave should read this before Hard's every-elite
  line (which always holds the bell, the candle and the chant: three answers) is measured.
- **Graves's Mirrors (question 8):** 7 fights, mean 7.1 HP lost, mean 23.4 turns, no deaths; one of 113 turns with 0
  HP lost (dev 1000052): his Bar the Door (18 Block, 2 Grit) and Ring for Help hold a deck that can't break him.
- **The Ball (question 11):** 8 fights, mean 4.9 turns and 4.9 HP lost, no deaths; not a wall with the expert's
  exhibits (*Serve the papers* 6, started at 0 to 4).
- **Where Act 3 kills instead:** the Choir (1 of 6) and the Reading Room (1 of 7) on dev 1000010 and 1000017, each a run
  that entered the act's last days low (the expert took no Rest before them).
- **Not measured:** every-elite on Hard with its own fights (question 9's last part); the house's worst kit (the book,
  the chalk and one top-up) never occurred in a measured run, since no kit was topped up.

## For the integrator

Engine's files, none committed or staged by me (the task's "do not commit"): `packages/core/src/{content,events,index,
observe,ops,query,state,view}.ts`, `core/src/engine/{encounter,interpreter,staging}.ts`, `core/src/examples/{run,
run-level,types}.ts`, `core/src/run/{days,flags,leads,map,rewards}.ts`, `core/src/run/kit.ts` (new),
`core/src/text/render.ts`; `core/test/engine/{beat-open,start-progress}.test.ts` (new), `core/test/run/kit.test.ts`
(new), `core/test/engine/waves-182.test.ts`; `mechanics/src/case/progress.ts`; `protocol/src/{narrate,text}.ts`,
`protocol/test/kit-text.test.ts` (new), `protocol/test/truth/events.test.ts`; `sim/src/{bot,index,policy}.ts`,
`sim/src/every-elite.ts` (new), `sim/test/kit.{suite,test,soak.test}.ts` (new), `sim/test/behaviour-digest.test.ts`,
`sim/test/trace/digest.txt`, `sim/test/text/digest.txt`; `wiki/data/{coverage-baseline,no-example,rules}.json`,
`wiki/src/{behaviour,cases,examples,manual,simulate}.ts`, `wiki/src/examples/{case,dsl,run}.ts`,
`wiki/src/site/pages.ts`, `wiki/test/{behaviour,pages}.test.ts`; `content-noir/src/wiki/{glossary,rules}.ts`;
`docs/yard/noir/bible/{01-mechanics,04-cards-and-relics}.md`, `docs/yard/noir/bible/acts/run-whole.md`; this notes
file. No line of `yard/package.json` or a loop's step list is needed: vitest's globs take the new tests (`kit.test.ts`
in `pnpm game`, `kit.soak.test.ts` in `pnpm game:soak`).
