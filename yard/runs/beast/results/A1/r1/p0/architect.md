# A1 r1 p0: architect

Stage A1 (rules and engine) of `beast` (*Everybody Back In*), round 1, shape `build`. Lane: the gameplay lane of
`beast`, branch `yard/beast/A1`, head 7fabe1f15 (the trunk's). Paths are from the lane's root, shortened two ways:

- `content/`, `mechanics/`, `examples/`, `bible/`, `test/` and `client/` are under `yard/games/beast/`;
- `packages/` is under `yard/`.

My changes in the lane are the shape listed under "The contract". All of it is uncommitted.

**In one line.** The cage and the dare are built and tested from T4 and T5. A1 writes their rules as data:
`bible/rules.json`, 27 rules, 25 promises and 56 examples. Every rule is played through the real `step` as a core
example. A1 also mends the one gate that fails at the base (`content.map-made`) and closes the four asks placed here.
The work is six units with disjoint paths, coded against the shape below.

## Where the lane stands

- `pnpm yard check --stage A1 --game beast` at the base: every gate passes but one. `content.map-made` fails on 2 maps
  of 500, seeds 1 and 466: "a route meets 3 forks, fewer than 4".
  - **Cause, probed.** A copy of core's `makeMap` tried each seed up to 200 times. Only 16.1% of beast's tries meet the
    map's rules, and the forks rule fails 84% of them. Seed 1 first passes on try 40 and seed 466 on try 52, but
    `makeMap` gives up after 40 (`ATTEMPTS`).
  - The other gates at the base: `page.every-card-renders` examines 25,931 and `page.says-true` 59,923.
    `fights.every-fight-ends` examines 1,521. `engine.promise-examples` passes 25 of 25.
- Already built, and placed here by late notes:
  - LN39: the map's hard rooms as a count, `counts: { hard: { least: 3, most: 3, ways: 2 } }` in `content/map.ts`.
  - LN125: Nan's three things as `firstChoice` at `firstFight`, and the Rest room as one `either` kind.
  - LN161: words `goal: "one"` and `hardJunk`; Buffering states its `says`; Cell Nine ends by its rules.
  - LN21: the map's `scenes`, the `prize` stop, `dealt`, `caseRows` and `follows`.
- Still open from LN161: the Beast's lines name a literal `{ by: "augie" }` (`content/fights.ts` `HOST`), not core's
  `HERO`. Unit story fixes it.
- Not built: no `rules.json`, no `examples/`, and no `examples` export. No module example could answer a card's
  put-back (core's pending `topdeck` choice). No module example could say an aimed play is refused.

## The contract (written in the lane)

**Core examples** (`yard/packages/core/src/examples/types.ts`, `run.ts`):

- `MechAction` gains `{ do: "choose", card }`. This is the engine's `chooseCard`, the card a pending hand choice
  takes next. Read Me the Rules' put-back needs it (promise 12, L26).
- `MechCheck` gains `{ check: "can", do, is }`: whether an action is legal now, read from core `legalActions` by
  action key.
  - Promise 3 needs it: no card can aim at a thing in the cage. `canPlay` asks only whether a card can be played on
    any target.
  - It is also how an example shows a pending choice, or a played card that cannot be played again this turn.
- Both bodies are written: `toAction` and `failsMechCheck` in `run.ts`. I probed them on beast. Read Me the Rules was
  played, its put-back chosen, and the card read on top of the draw pile. `can` read true for the choice, and false
  for a play while the choice was pending. The core unit writes their tests.
- The first game's examples stay out of both, as delve's generic `Example<C, A>` keeps them. `tsc` is clean on core,
  the wiki, delve, beast and beast's client, and core's example tests pass.

**Beast:**

- `examples/index.ts` joins three files: `door.ts` (20 ids), `cards.ts` (19 ids) and `dare.ts` (17 ids). Each file's
  header lists the ids it owes, and its list is empty until its unit writes it.
- `content/index.ts` exports `examples`, and `tsconfig.json` includes `examples/`.
- `mechanics/cage/words.ts` `CAGE_RULES` has five new rules as my drafts:
  - `cage.kept` (promise 14). It is split from `cage.hand`, which now says only the draw, energy and the once-a-turn
    play.
  - `cage.first-hand` (13).
  - `cage.put-back` (12; L26's stacking deck rule).
  - `cage.count` (9).
  - `cage.picks` (18).

  The rules unit owns their words. One known red follows: `test/words.test.ts` reads the kept cards in `cage.hand`.
- `bible/rules.json` is the skeleton. It holds:
  - every module rule's id and sentence as they stand;
  - each rule's kind, its examples, and its `twice` or `shuffle`;
  - the promise table below.

  A script in my scratch folder wrote it from the modules and `PROMISES`. It checked that every promise's example is
  one of its rules' examples, and that the three files owe exactly the file's 56 ids.

### Rules, kinds and examples

| Rule | Kind | Examples |
|---|---|---|
| cage.nerve | behaviour | past-nerve |
| cage.push | behaviour | push-by-class |
| cage.panic | exact | panic-duck, tenant-burst |
| cage.hand | pile | hand-five, played-stays-out (shuffle) |
| cage.kept | behaviour | kept-alone |
| cage.first-hand | pile | first-hand, first-hand-shuffle (shuffle) |
| cage.put-back | stacks | put-back, put-back-twice (twice) |
| cage.loud | behaviour | loud-everything |
| cage.run-in | exact | run-in |
| cage.door | exact | door-shuts, empty-keeps, forecast-shut, past-nerve, worked-example |
| cage.short | exact | hold-door, hold-not-offered, burst, tenant-burst, forecast-hold, forecast-burst |
| cage.cornered | stacks | burst, cornered-twice (twice) |
| cage.their-turn | behaviour | their-turn, prize-move |
| cage.count | exact | count-prize |
| cage.hype | behaviour | hype-holds, megaphone-turn, reveal-spends, unboxing-floor |
| cage.big-noise | stacks | big-noise, big-noise-twice (twice) |
| cage.hider | exact | hider-found |
| cage.picks | exact | hundred-days, hundred-empty, last-one-in |
| cage.win | exact | last-bursts, last-shut, cells-pay |
| dare.bet | behaviour | dare-met, dare-used-up |
| dare.door | exact | dare-held, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty |
| dare.burst | exact | dare-burst, dare-empty |
| dare.won | exact | dare-met |
| dare.lost | exact | dare-burst, dare-forfeit |
| dare.step | stacks | dare-three (twice) |
| dare.cleared | exact | dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight |
| dare.cage | behaviour | forfeit-bars |

## The promises: rule, example, test

Each example runs in `test/examples.test.ts`. Its title names its rules and promises (unit rules). Every promise test
already in `test/` stays: `engine.promise-examples` passes 25 of 25 on them.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts; cage.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts; cage.test.ts, rules.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts; rules.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts; rules.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts; rules.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts; rules.test.ts |
| 7 | cage.short, cage.cornered | burst, tenant-burst | examples.test.ts; cage.test.ts, rules.test.ts |
| 8 | cage.cornered | cornered-twice | examples.test.ts; rules.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts; cage.test.ts, rules.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; cage.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts; cage.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; cage.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts; cage.test.ts |
| 14 | none: the shop, which no encounter example reaches | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts; cage.test.ts, game.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts; cage.test.ts, rules.test.ts |
| 17 | none: a property of the whole pool | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts; cage.test.ts, rules.test.ts, cage-check.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | dare-met, dare-held, dare-burst, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight | examples.test.ts; dare.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts; dare.test.ts |
| 21 | none: every dare member the engine calls | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts; cage.test.ts |
| 23 | none: no check reads `progress` | none | cage.test.ts "promise 23" |
| 24 | none: every fight | none | game.soak.test.ts "promise 24" |
| 25 | none: the whole pack | none | cage-check.test.ts "promise 25" |

**Why six promises are held by a test.** Each is a claim over a whole class, which one stated fight cannot show:

- 14 is the shop's take-out list, and no encounter example reaches the shop. `cage.kept` still has its example,
  kept-alone.
- 17's floor holds for every reader but four, so any rule that said it would be false.
- 21 covers every dare member the engine calls.
- 23: no example check reads `progress`.
- 24 covers every fight.
- 25 covers the whole pack.

No promise is dropped, and none is one the engine cannot keep.

## The units

The order they land in:

1. Core and story go first.
2. The three example units build on the shape and run beside them.
3. Rules goes last. It syncs the sentences, runs every example and makes the measures.

Rules for every unit:

- Each unit runs its own tests and `tsc` on what it touches.
- Player-facing words follow `docs/yard/harness/WORDS.md`, and no rule sentence runs over `text.rule-sentence`.
- An example unit that finds the module doing other than its rule says so in its report, with the example that shows
  it. The rules unit mends it in `mechanics/`, with a regression test.

1. **core.**
   - **The example tests.** Test the `choose` action and the `can` check in
     `packages/core/test/examples/module-example.test.ts`:
     - a pending `topdeck` answered;
     - an aimed play refused and taken;
     - a check that fails names the action's key.

     The first game's examples stay green (the wiki, content-noir).
   - **The map.** Raise `makeMap`'s `ATTEMPTS` in `packages/core/src/run/map.ts` from 40 to 120. A try is
     deterministic by seed, act and attempt, so only a map that failed every one of the first 40 tries changes.
     - Regression test in `games/beast/test/map.test.ts`: seeds 1 and 466 each make a map with no fault. It fails at
       40.
     - A core test: a stub-map seed whose first try passes makes the same map at either budget.
     - `content.map-made` must pass.
   - **The ask.** Read `T7-one-way-rests`. Row 11 is now one Rest room every path runs through (`through: { 10:
     "rest" }`), so answer it with the map's reading, or decline it saying why.
2. **story.** It answers the four asks that block the stage's end. LN192 holds throughout: change only the lines a
   finding names.
   - **`T7-tenant-moth`.** The Tenant deals one Hall Moth (LN155). Its lines name the moth as the thing caught. The man
     whose cell it is stays out of the fight.
   - **`T7-close-true`.** Each fight's close must be true however the fight is won: it names only what is always so.
     Sweep Act 1's closes for claims about cells, for example:
     - "two guards in one cell" (*Two Guards*);
     - "all in one cage" (*The Drains*);
     - "a cell of their own" (*The Barricade*; `T5-barricade-close`, the same class).
   - **`T7-ruth-cold`.**
     - Ruth is named where she is first shown, the intro's first screen.
     - The Director is named as "she" in *Shut Out*.
     - Direction: make the pack's intro (`content/intro.ts`) fit the shell's screen, a line or two a screen. The
       client then draws the pack's intro, and its round-one copy in `client/intro.ts` goes (ask `T7-intro-lines`).
       There is then one intro to name her in. Naming her in both copies is the alternative; say why if you take it.
   - **`T7-cell-nine-line`.** Cell Nine's scene names what its room deals.
   - **The same class (`T7-room-lines`).** Mend *The Gym* and *One Wish* the same way. Answer `T5-room-story` too, if
     every room it names is mended; it is otherwise A4's.
   - **LN161.** `content/fights.ts` `HOST` becomes core's `HERO`.
   - **Checks and gates.** Keep `test/story.test.ts` and the story's lint green. Run the client's typecheck and suite
     and the page gates (`page.every-card-renders`, `page.says-true`) on the lines as changed (B5.29-renders), and mend
     what they turn red in `client/`.
   - **Art.** If a room's name changes, write the art handoff again (`pnpm art:handoff --game beast`) and name its
     change list. No new picture (LN193, LN200).
   - **Documents.** Amend a sentence of `docs/yard/beast/story/` that a change made false, named for the checkpoint.
   - Answer each ask with `pnpm yard ask --answer`.
3. **examples-door.** The 20 ids in `examples/door.ts`' header.
   - **tenant-burst** is the owner's fight as the rules play it now (LN152 to LN156): 8 bars, the moth frightened past
     its nerve, the burst to half its nerve, and the moth caged the next turn.
   - **cornered-twice** plays a second burst beside what the first left (`twice`).
   - **forecast-\*** read `observed cage.door` before the end of the turn and the cage's events after it (promise 10).
4. **examples-cards.** The 19 ids in `examples/cards.ts`' header.
   - **put-back-twice** plays two Read Me the Rules. The second put-back sits on the first, and the next hand opens on
     both (L26).
   - **played-stays-out** and **first-hand-shuffle** are their rules' `shuffle` examples.
   - **worked-example** is synthesis section 11's fight as the pack plays it now. Amend section 11's numbers in
     `docs/yard/beast/mechanic/synthesis.md` to it, named for the checkpoint, and answer `T7-example-stale`.
5. **examples-dare.** The 17 ids in `examples/dare.ts`' header. They are the nine fights of promise 19, the step
   played three times, a dare card used up, and a forfeit that takes no bar.
   - dare-owed-lands states the dare's carried forfeit in `setup.mech`.
   - dare-last-fight is played in the boss fight, the probe's last fight.
6. **rules.**
   - **The lever.** `syncRules` and `rulesJson` go into `packages/core/src/examples/rules-file.ts` as delve's
     `bible/sync-rules.ts` writes them, with tests. Beast's `bible/sync-rules.ts` is a thin script over them. Delve's
     own copy is delve's lane's to move.
   - **The rule words.**
     - Word the five new cage rules and `cage.hand` as the engine plays them. `cage.count` reads `counts` from the
       thing's data, and `cage.first-hand` reads the `firstHandBlock` switch.
     - Point `test/words.test.ts`' kept-card test at `cage.kept`.
     - Run the sync once the other units land.
   - **The tests.**
     - `test/rules-file.test.ts`: the file parses; `rulesFileFaults` is empty; each test-held promise names a running
       test; the file is as the sync writes it; no sentence over `text.rule-sentence`. The name keeps clear of the
       cage's `test/rules.test.ts`.
     - `test/examples.test.ts`: each example passes, titled with its rules and promises.
   - **The checks.** `pnpm sim:loops --game beast` for the pile rules. Read the cards' words in `pnpm play --game
     beast`, and play one example by `--example`.
   - **Mends.** Mend in `mechanics/` each module defect the example units name, each with a regression test.
   - **The three measures.**
     - **Sibling edges.** Each zone's operations at its edge, with an `edge` field on each rule that differs and why.
       The zones are the draw pile, the cage, the bars, Hype and the big noise. For example, A Hundred Days is refused
       on an empty cage, while Slam the Door plays there and does nothing.
     - **The second use against the first.** For each `stacks` rule, from its `twice` example's numbers
       (`stack.second-use`).
     - **The fizzle census.** The share of each card operation's resolutions that did nothing, against
       `fizzle.share`. Count the cage's `idle` events (`IDLE_WHY`) per card word, with the other no-ops, over the
       reference player's Hard runs on dev seeds, and say how they were counted.
   - **The promise table.** Fill the final one in the report.

## Decisions (each reversible)

- **The map is mended by more tries, not by looser rules.**
  - The rules are the owner's and the maintainer's (LN33, LN39), and a better generator would move every game's maps.
  - More tries change only a map that failed all 40, so no passing map of any game moves.
  - To overrule: widen beast's rows, or bias the walk toward forks in `attemptMap`.
- **Two module example forms: `choose` and `can`.** The alternative was promise tests in code alone, as T4 wrote them.
  Without them, rules 3 and 12 have no example the text game can play. To overrule: drop both, and hold promises 3
  and 12 by their tests.
- **`rules.json` mirrors the modules, and the modules stay the source, as in delve.** Some sentences are built from the
  tuning, so a copy goes stale, and a sync with a test holds them equal. To overrule: load `rules.json` in the
  modules.
- **Five new cage rules, so no promise rests on a rule that does not say it.** To overrule: keep `cage.hand` whole and
  hold promises 9, 12, 13 and 18 by tests.
- **Six promises are held by a test** (14, 17, 21, 23, 24, 25). The reasons are under the table. To overrule: a rule
  and an example for each, after an example form that reaches the shop and `progress`.
- **The story mends say, not deal.** The rooms keep what they deal, since the fights are tuned on them (T5), and the
  lines change to name it. The intro becomes one source. To overrule: deal what the lines name in
  `content/fights.ts`.
- **`syncRules` moves to core.** Beast is the second game that needs it. To overrule: copy delve's script into beast.

## Open

None of my own. The asks this stage must close are the story unit's work, listed under "What is not done".

## What is not done

The six units' work is all of the stage's building. I wrote only the shape.

- Not taken this round. Each ask is open to the gameplay lane, and each is a later stage's or the owner's:
  - `T7-days-job` (LN171: the days on a door have no job; a card or trophy that reads them is the pool's, A3).
  - `T7-first-script` (A4's first room).
  - `T7-plays-itself`, `T7-cold-words` and `T7-name-five` (the pool, A3).
  - `T7-won-speaker` and `T7-loss-report` (the ending, A4).
  - `T6-smudge-shape` (the last boss, A4).
- Delve's `bible/sync-rules.ts` stays a copy until a delve stage moves it onto core's `syncRules`.
