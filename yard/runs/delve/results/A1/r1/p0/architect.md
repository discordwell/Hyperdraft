# A1 r1 p0: architect

Stage A1 (rules and engine) of `delve` (*The King Below*), round 1, shape `build`. Lane: gameplay, at
`yard-trunk-lanes/gameplay`, head 28b40f2dc (the trunk's). Paths below are from the lane's `yard/` folder. My changes in
the lane are the shape listed under "The contract", all uncommitted.

**In one line.** A1 turns delve's rules into data (`bible/rules.json`, 33 rules, 34 promises, 47 examples) and plays
every rule through the real `step` as a core example. It also builds the run layer the story decided: a map of cells
down through each act, the house as stops on it, and the harder way's pay shown before it is taken. Last, it closes the
eleven asks and the late notes placed here. The work is ten units with disjoint paths, coded against the shape below.

## Where the lane stands

- `pnpm yard check --stage A1 --game delve` at the base: six gates pass. `content.map-made` and
  `content.owner-numbers` each examine 0: delve has no map and no owner number of its own. `fights.every-fight-ends`
  examines 2,316 fights and passes.
- `page.every-card-renders` and `page.says-true` throw with nothing examined: delve's `client/table.tsx` imports
  `art-runs/yard-delve/final/voxel/manifest.json`, and the gameplay lane's sparse checkout holds no art run. No change
  of A1's mends it. Filed **A1-page-art** to the harness.
- `tsc` on delve, core and the wiki is clean at the base.
- Not built, though placed here: no `rules.json`, no `examples/`, no `examples` export. The content has no map, no
  `firstChoice` and no boss opening line, and it lacks the words of LN40 and LN120. The course has no `runWorth` in
  `value` (LN112), no `endTurn.forecast` and no `standing` (LN38, LN40), and `emitAbout` drops its `about`. The noise
  has no `cleared` (LN36 (3)).
- Three rule sentences run over `text.rule-sentence`: `course.first-hand` (85 words), `course.fold-strike` (56) and
  `course.snaps` (47).
- LN55's never-ending fight does not show in the base gate's reading. Its regression test is still owed.

## The contract (written in the lane)

**Core examples** (`packages/core/src/examples/types.ts`, `run.ts`, `rules-file.ts`, `index.ts`):

- `DeckEntry.tier?`, plus three fields on `ExampleSetup`:
  - `act?`: the act the run is in;
  - `mech?`: each module's run state as the fight starts;
  - `rolls?: StatedRoll[]`: a module's own rolls, keyed `"noise/{enc}/<turn>"`.
- `MechCheck`, the checks a module example adds:
  - `observed`: the module's `observe` JSON at a dotted path;
  - `carried`: `run.mech[id]` at a path;
  - `events`: the last action's module events, written `ev:n@block/Label`;
  - `forecast`: core `payloadForecast`, each fire `Label@at:tier`;
  - `refused`: the module's `problem` words, or null;
  - `tier`: a deck card's tier.
- `MechAction`: `{ do: "hub", id, payload }`, an act between fights taken on the reward screen.
- `Example<C = never, A = never>` and `ExampleStep<C, A>` are generic, and `ModuleExample = Example<MechCheck,
  MechAction>`. `runExample` takes a `ModuleExample`.
  - Why generic: the wiki (words lane) switches exhaustively on `Check` and `ExampleAction` under `noImplicitReturns`.
    New union members would break `tsc packages/wiki` in the loop. With the defaults the wiki, protocol, sim,
    content-noir and beast typecheck clean.
  - The only type errors left are in `run.ts`'s body, which is unit examples-core's.
- `rules-file.ts`: the types `RuleKind` (`behaviour`, `exact`, `stacks`, `pile`), `RuleEntry`, `PromiseEntry` and
  `RulesFile`. Stubs of `parseRulesFile` and `rulesFileFaults` give their full fault list.
  - A rule `by` a module must say that module's sentence under its id.
  - `by: "content"` is a rule the content keeps through the chassis (the kit).
  - A promise no example form can show names a `test` instead (31 and 34).

**Core map** (`content.ts`, `run/map.ts`):

- `StopDoes` prize gains `cards?: CardId[]`, a stated choice of one card (Keld's bench).
- `MapStopView.modules?: ModulePay[]`: what a module pays at a fight stop, in its words.

**Delve:**

- `examples/index.ts` concatenates four skeleton files: `row.ts`, `spikes.ts`, `noise.ts`, `run.ts`. Each file's header
  lists the example ids it owes.
- `content/index.ts` exports `examples`.
- `tsconfig.json` includes `examples/` and `variants/`.
- The pack's `words` moved to `content/words.ts`, unchanged, so the words unit owns it.
- `bible/rules.json` is the skeleton: the modules' ids and sentences as they stand, plus `course.forge` and
  `content.kit` as drafted, each rule's kind, examples, `twice`, `shuffle` and sibling `edge`, and the promise table
  below. It was made by `rules-skeleton.ts` in my scratch folder.

## The promises: rule, example, test

Every example runs in `test/examples.test.ts`, whose test titles name the example and its promises (unit rules). The
promise tests that exist stay where they are.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | course.work-order | work-order | examples.test.ts |
| 2 | course.width | width | examples.test.ts |
| 3 | course.next | next-empty | examples.test.ts |
| 4 | course.tier | tier-stacks | examples.test.ts |
| 5 | course.stands | stands, beside | examples.test.ts |
| 6 | course.guard-first | guard-first | examples.test.ts |
| 7 | course.face | face-dig, face-too-soft | examples.test.ts |
| 8 | noise.bill | noise-bill | examples.test.ts |
| 9 | noise.one-a-work, noise.level | one-a-work, noise-level | examples.test.ts |
| 10 | noise.won | noise-won, written-wave | examples.test.ts, game.test.ts |
| 11 | noise.heard | noise-heard | examples.test.ts, pair.test.ts |
| 12 | course.spike | spike-grows | examples.test.ts |
| 13 | course.draw | draw, draw-shuffle | examples.test.ts |
| 14 | light.fell, light.salt, light.hall | unlit-strike, ravenous, hall-dark | examples.test.ts |
| 15 | noise.act-count | act-count | examples.test.ts |
| 16 | course.face | face-dig | examples.test.ts |
| 17 | content.kit | kit-bucket | examples.test.ts, kit.test.ts |
| 18 | course.wall-flat | wall-falls, fold-flat | examples.test.ts |
| 19 | course.face-covered | face-covered | examples.test.ts |
| 20 | course.first-hand | first-hand, first-hand-shuffle | examples.test.ts |
| 21 | light.fell, light.fell-shy | unlit-strike, shy-once, shy-lit-already | examples.test.ts |
| 22 | noise.heard | lode-ore | examples.test.ts |
| 23 | course.forge | forge-raise | examples.test.ts, course.test.ts |
| 24 | course.snaps | snap, snap-walled | examples.test.ts |
| 25 | course.count | drive-home | examples.test.ts |
| 26 | course.full | full-course | examples.test.ts |
| 27 | light.order | moves-order | examples.test.ts |
| 28 | course.fold-strike | fold-strike, fold-two | examples.test.ts |
| 29 | course.temper-row | temper-row, temper-set | examples.test.ts |
| 30 | course.temper-row | temper-forecast | examples.test.ts |
| 31 | none: no example form starts a map run | none | pack.test.ts "promise 31" (run unit) |
| 32 | course.count, course.tier | count-rises, tier-stacks | examples.test.ts |
| 33 | course.stands, course.spike | light-room | examples.test.ts |
| 34 | none: a share of whole Hard runs | none | pack.test.ts "promise 34", a todo (A3, ask T5-p34-kind) |

**Finding for the mechanic stage.** Promise 34 is a balance measure and not a rule. Promise 31 has no rule of either
module. Both are held by a test. No promise is dropped.

## The units

They are listed in the order they land. Examples-core, map-core, course, noise, words and run go first. The three
example units build on examples-core's runner. Rules goes last, because it syncs the sentences the module units changed.
Each unit runs its own tests and `tsc` on what it touches. A unit that changes what the client reads (card words, the
map, the run line) runs the client's typecheck and suite read-only and files an ask to graphics for each red. It edits
nothing under `client/`. Every player-facing string is held to `docs/yard/harness/WORDS.md` (LN34). No rule sentence
runs over `text.rule-sentence`.

1. **examples-core.** Build `runExample` and `buildExampleState` for the new setup fields.
   - Read a deck entry's `tier`, `act`, `mech` (it replaces `run.mech[id]`) and `rolls` into `run.forced` as `index`
     rolls.
   - Build each `MechCheck`. `observed` and `forecast` run on the encounter's `EncSim` (`payloadForecast` reads public
     information). `events` reads the last action's events.
   - Build the `hub` action as `{ t: "mech" }`.
   - Build `parseRulesFile` and `rulesFileFaults`.
   - Core tests in `packages/core/test/examples/`, one for each new field, check and action. The first game's examples
     stay green: the wiki, content-noir and content-anchor tests.
2. **map-core.** Build the prize's `cards`:
   - offered as a reward's card choice, which may be skipped;
   - joining at the starter's tier;
   - said in `says` as "a Cairn, a Drystone Wall or a Hone".

   Then build `MapStopView.modules` and `says` from each module's `pays(game, case)` for a fight stop, so the vein
   shows its ore before it is chosen (LN46, LN117, LN118). Tests in `packages/core/test/run/`. The fixture games'
   maps (stub-map, beast) are unchanged.
3. **course.** Its work list:
   - **LN112:** `value(es, s, runWorth)` multiplies only what the fight carries into the run.
   - **LN38:** state `endTurn.forecast` from the forecast's own Work; `emitAbout` passes its `about` as `emitMech`'s
     sixth argument.
   - **LN40:** state `standing`.
   - **LN36 (1):** the forge's offer names its card with `cardOnScreen`.
   - **T7-forge-one-piece:** one raise a visit, as synthesis 4.2 says; the workbench's second piece is A4's.
   - **T7-refusal-fit:** a refusal names only blocks the card fits, or says none fits now, as a whole sentence. Its
     test: a card two wide with one free block is never told to go there.
   - **Card words:**
     - T7-lamp-words: the light's condition, "if it is still in the dark when this light reaches it".
     - T7-dig-words: the dig's condition, "if it is no more than one metal softer than the seam".
     - T7-lamp-place: no place named before a page shows it.
     - T7-card-words-long and T7-width-opening: words open on what the card does, the width left to the face, the
       long cards cut. No target holds a card's words yet (ask T7-card-words-budget).
   - **RULES:**
     - add `course.forge`, in its tuning's numbers;
     - split the three sentences over `text.rule-sentence`;
     - keep every id.
   - Answer asks T7-lamp-words, T7-dig-words, T7-lamp-place, T7-card-words-long, T7-forge-one-piece and
     T7-refusal-fit.
4. **noise.** Its work list:
   - **LN36 (3):** wire `cleared` as the won-fight fork's second arm, under a tuning switch whose default is the
     decided arm, so `noise.won`'s sentence stands.
   - **LN28:** a cell's noise. As a fight is won, `run.close` adds to the act's count 1 for a plain fight and 2 for a
     harder one (synthesis 12.1), from the case's tier. `noise.act-count` says so.
   - **LN55:**
     - run Hard seed 1000927 on the pack as it stands;
     - write `test/ends.test.ts` on the cause: mending walls and ringing spikes against arrivals that grow each
       level, which end the fight;
     - report the share of spike-deck fights with more than four arrivals.
5. **words.** In `content/words.ts`:
   - LN38: `hesitates` ("loses its next move");
   - LN40: `health`, `foeNumbers: "twins"`, `notesOnIntent`, `storyStarts`;
   - LN120: `hits: "reached"`, `statusEnds: "ends"`;
   - LN122: `opening`, the first choice's title line.

   Then T7-variant-titles: titles a player would say for both variants. Answer that ask.
6. **run.** The run layer of LN28 and LN46:
   - **The map.** A new `content/map.ts` builds delve's `MapRules` from synthesis 12.1, after beast's `content/map.ts`:
     - five kinds: hollow, vein, bunk, bench (the prize with Cairn, Drystone Wall and Hone), door (Tansy's trade and a
       removal, which is gold's use);
     - six rows of two to three stops;
     - the spacing as 12.1 gives it;
     - each act's cold open kept as row 0, so the first minute's fight stays the first fight;
     - the vein named with what it pays.
   - **Acts and fights.**
     - The acts on the map, each lead the board needs kept and read by nothing.
     - Each boss case's `opening` from the story (T7-boss-opening).
     - Each act's `closing` and `opening` panels at the seam (T7-act-seam).
     - The last act's `ending` (LN40).
   - **Tuning.** `firstChoice` at start with `content/seeds.ts`' three cards (LN122). `tuning.runWorth: 3` (LN112),
     with `players/runs.ts`' `oreAt` removed so ore is not priced twice.
   - **The players' run policy on the map.**
   - **Gates and tests.**
     - `content.map-made` must pass.
     - Promise 31's test replaces its todo.
     - T7-prop-on-fell: the pack's later rule stands, so a prop is offered in every place (section 3, T5 r4). 13.6's
       sentence is the mechanic document's to correct.
   - Answer T7-map-ahead, T7-act-seam, T7-boss-opening and T7-prop-on-fell.
7. **examples-row.** The 20 ids in `examples/row.ts`' header.
8. **examples-spikes.** The 16 ids in `examples/spikes.ts`' header. Each stacking rule is played twice, with the
   second use beside what the first arranged.
9. **examples-noise.** The 8 ids in `examples/noise.ts` and the 3 in `examples/run.ts`:
   - `forge-raise` wins a fight, then takes the hub act;
   - `act-count` reads `carried` after the fight ends;
   - `kit-bucket` states the bucket's flag.
10. **rules.**
    - `bible/sync-rules.ts` rewrites each module rule's sentence in `rules.json` from the modules and fails on a module
      rule the file lacks; run it once the module units land.
    - `test/rules.test.ts`: `rulesFileFaults` is empty.
    - `test/examples.test.ts`: each example passes, titled with its promises.
    - `pnpm sim:loops --game delve` for the pile rules.
    - Report the three measures:
      - sibling edges, from each rule's `edge`;
      - the second use against the first, from each `twice` example's numbers (`stack.second-use`);
      - the fizzle census, from a scratch count over the reference player's Hard runs on dev seeds of each operation's
        resolutions that did nothing, against `fizzle.share`, saying how it was counted.

## Decisions (each reversible)

- **The modules' `rules` stay what the engine reads, and `rules.json` mirrors them, held equal by a test.** The
  alternative is to import the JSON into the modules. The course's sentences are built from its tuning (L52, P8), so
  a JSON copy would go stale on every tuning change. To overrule: load `rules.json` in the modules and render its
  numbers.
- **The bench is a prize with stated cards.** The alternative is synthesis 12.1's `study`, which upgrades cards; delve
  has none, since the forge is the only raise. To overrule: drop `cards` and use `study`.
- **One forge raise a visit (T7-forge-one-piece).** This is synthesis 4.2's rule. The module drifted from it. The
  alternative is that the document says a visit raises while ore lasts, but A1 cannot write the document. Expect fewer
  raises a run: A2 tunes after.
- **Set a Prop stays offered on the meadow.** Section 3 (T5 r4) is the later rule. The alternative is a reward filter
  by act in core. To overrule: give cards an act floor.
- **Bread is not a carried count yet.** The bunk is the rest. Bread as a count waits on the house's larder (A4). The
  alternative is a course run-state count of bread with a rest that spends it. To overrule: add it in the course's run
  state.
- **A cell's noise is added as a fight is won.** It is not added as its stop is entered, because the contract has no
  hook for entering a stop and a lost fight ends the run. To overrule: add a module hook on entering a stop.
- **LN55's test is of the cause.** The cause is mending walls and ringing spikes against arrivals that grow each level.
  Seed 1000927's exact state is not required: the starter and the Folds changed since the read (LN109, LN111). To
  overrule: require the seed's own run.

## Open

- `page.every-card-renders` and `page.says-true` cannot read delve's client in the gameplay lane (ask A1-page-art, to
  the harness).

## What is not done

The ten units' work is all of the stage's building. The architect wrote only the shape.
