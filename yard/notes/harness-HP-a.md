# HP-A: the run on a map, and the routes measure (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes", and of the map: "you can see the paths in
advance so you can basically plot your way out through the act". What a game travelled on a map now gets:

- **A scene that plays as the run reaches a row, whatever room is taken.** The Beast's call, home and "Shut Out"
  scenes, and its midpoint and late scenes, are each declared by their row. A scene shows until the next thing the
  player does, so a run saved while it shows opens on it again.
- **A room that gives a prize with no fight** (the Beast's Stores): its gold, a relic to take or leave, a card. A game
  makes its kinds of room from the core's acts (a fight, a harder fight, a rest, a study, the shop, a prize, the last
  fight) with its own word and pay, and adds a kind with no change in the core.
- **The rest of the Beast's settled plan**: rooms whose fight is dealt as the player walks in, so a follow-up only
  comes after its first piece; a piece never below its own row; only a hard room walked past sets its flag. One thing
  it cannot say yet: how many hard rooms a floor holds (below).
- **A map's rules are checked on every game that has one**: 500 runs of every act, each map with no fault of its
  own, every room on a way to the boss, a real choice on every route, every kind on the maps of most runs. Before,
  rules no map could meet were made anyway and nothing but the game's own test said so.
- **A map's choices must matter**: at the stages that size the fights, a route the strong player plans must win more
  runs on Hard than going at random, or reach the boss healthier.
- **"That guy just kind of scales by itself" no longer turns on which cards were drawn.** The routes measure read one
  draw of four hands of filler, so the second game's Drive Home read as arranged or as starting by itself by the draw.
  It now reads each scaler over many hands and says plainly when any three of the pool's cards are its partners.

Branch `yard-hp-a`, with `origin/yard-trunk` merged. The progress log is `harness-HP-a.notes.md`.

## 1. The Beast's ask T2-plan-settled

### (a) A scene by row

| Part | Where | What it is |
|---|---|---|
| `MapRules.scenes?: RowScene[]` | core `content.ts` | `{ id, act, row, panels }`. `row` counts from 0 as `MapSpacing` does (the map shows row + 1, the run's day). `panels` are `EndingSlot`s, each picture the first choice whose flags hold, as an act's cutscenes are. |
| The event | core `events.ts` | The row's `day` event carries `scenes?: { scene, panels }[]`, its pictures chosen by the flags the act's calendar sets that day. |
| The state | core `state.ts` | `MapState.scenes?: string[]`, the ids showing; cleared at the top of `step`, by whatever the player does next. |
| The view | core `run/map.ts` | `MapView.scenes?: { id, panels }[]` while it shows, on any screen. |
| The text game | protocol `text.ts` | One line a picture, `[panel] Speaker: "line"`, above whatever screen the step left; the step's own lines leave it out, so it is said once. |
| The players | players `session.ts`, sim | Nothing to choose: the bots pass it by playing on; a model player's batch stops after a step that plays one ("a scene played"), so it is read before the next command. |

How it plays: as a row's day starts, after the act's calendar sets the day's flags and before the row's stops are
chosen. A row of one stop (the cold open, the midpoint) plays its scene, then the run goes straight on into that stop,
and the scene shows over the fight it starts. The first row's scene plays inside the new run (it logs nothing), and
the new run's first screen shows it.

Set aside:
- **A new event kind** (`mapScene`): the first game's client keys its cue, timing and sound tables by every event kind
  (`packages/client/src/run/cues.ts`, `shared/timeline/durations.ts`, `shared/hooks/cue-rows.ts`, `audio/cues.ts`), so a
  new kind breaks its typecheck, and that client is not ours to edit. The `day` event its tables already take carries
  it.
- **A page of its own with a "go on"**: a new observation view breaks the same client (`store.ts screenOf`), and a page
  whose one action is "go on" is WORDS.md rule 8's screen with one choice.
- **"Shows until the player acts on the map"**: a row of one stop goes straight into a fight, and the new run's first
  row plays inside `newRun`; both would have lost the scene. It shows until the next action, wherever.
- **Flags set by a scene**: the act's `calendar` already sets flags by row on a map (Ruth with him from row 3).

### (b) What a stop's kind may do, as data

`StopDoes` (core `content.ts`) is the core's acts between fights; a game names each kind, words it and pays it:

| `does` | Pays | Said on the map |
|---|---|---|
| `fight`, tier `normal` or `elite`, optional own `cases` | the economy's pay of the case's tier (rule 100) | "15 gold and a card", "30 gold, a relic and a card" |
| `rest`, `study`, `fence` | the economy's `restHeal`, `studyUpgrades`, the Fence's stock | "heal 18 at most", "make 2 cards better", "spend gold on cards, or pay to remove one" |
| `prize` (new) `{ gold?, relics?, card? }` | its own: gold at once, a choice of `relics` relics that may be left (`leaveRelic`), a card offer at a fight tier's odds | "40 gold, a relic and a card" |
| the last fight (`MapRules.last`) | the act's boss by its flags | its boss's pay |

The prize opens the reward screen with no fight and no health spent (`run/rewards.ts openPrize`); the text game says
"Take a relic, or leave them:" and names the action "leave them"; the stronger players score it as an elite's relic
(`sim policy.ts`).

### What the Beast's A1 writes

In `yard/games/beast/content/index.ts`, with the map's rows counted as the story counts them: row 0 is the guard post
where the plan is taken up (the start, before any stop), rows 1 to 11 are the eleven rows of rooms, row 12 the stair.
The spacing counts from the first row of rooms, so the story's row n is index n − 1.

```ts
const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6, dealt: "entered" },
    hard: { does: { does: "fight", tier: "elite", cases: HARD_ROOMS }, word: "Hard fight", weight: 2 },
    unknown_room: {
      does: { does: "fight", tier: "normal", cases: UNKNOWN_ROOMS }, word: "Unknown", weight: 3, hidden: true, dealt: "entered",
    },
    stores: { does: { does: "prize", relics: 1 }, word: "Stores", weight: 1 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 1 },
    cold_open: { does: { does: "fight", tier: "normal", cases: COLD_OPENS }, word: "Fight", weight: 0 },
    midpoint: { does: { does: "fight", tier: "normal", cases: MIDPOINTS }, word: "Fight", weight: 0 },
    late: { does: { does: "fight", tier: "normal", cases: LATE_SCENES }, word: "Fight", weight: 0 },
  },
  last: { word: "Boss" },
  unknown: "Unknown",
  rows: 11,
  width: [2, 4],
  spacing: { through: { 0: "cold_open", 5: "midpoint", 9: "late" }, from: { hard: 3, rest: 3, shop: 3 } },
  passed: { /* each hard room's case: the flag the gate's EnemySlot.ifFlag reads */ },
  caseRows: { /* each pool piece: its row in synthesis 7 less one */ },
  follows: { /* "The Third Chair": "Two Chairs", one pair an act */ },
  scenes: [
    { id: "a1-call", act: 1, row: 0, panels: [/* After You */] },
    { id: "a1-home", act: 1, row: 1, panels: [/* Cell One */] },
    { id: "a1-shut-out", act: 1, row: 2, panels: [/* Shut Out */] },
    // the midpoint's and the late scene's ways in, where the room's own lines do not carry them; acts 2 and 3 alike
  ],
};
```

Weights are A1's numbers; the kind ids are the game's (not `unknown`, the core's word for a hidden stop). Its
midpoint and late rooms are the cases of their own kinds, so their opening and closing lines are the cases' own
(`CaseDef.opening`, `told`). A1's test is the fixture's (`games/stub-map/test/plan.test.ts`), and from T4 on
`content.map-made` holds every seed.

### The whole settled plan, declared

The fixture `games/stub-map/content/plan.ts` declares the plan whole on the scaffold's pack, and
`games/stub-map/test/plan.test.ts` (12 tests) holds it on every seed:

| The plan (synthesis 6, the ask) | Declared by | Held |
|---|---|---|
| Rows 0 to 12 | `rows: 11`; the start is row 0; the last fight row 12 ("12a") | 300 seeds, no fault |
| One room on rows 0, 1, 6 and 10 | the start; `spacing.through` 0, 5, 9 with kinds of their own | rows 1, 6, 10 one stop each |
| A Rest row at 11, the stair at 12 | `beforeLast` (default: the rests); `last` | every seed |
| No hard fight, rest or shop on rows 2 and 3 | `spacing.from` 3 | every seed |
| Seven kinds shown from the act's start; Unknown | the kinds' words; `hidden: true` | every word on the first screen, an Unknown says nothing of what is behind it |
| A Stores room | `does: "prize"` | its relic taken or left, no fight, no health |
| Only a hard room walked past sets a flag, held by a later fight's slot | `passed` for the hard cases, dealt as the map is made; fights and Unknown dealt on entry, so they hold no case when passed; `EnemySlot.ifFlag` | flags are exactly the hard rooms passed; the last fight meets one more enemy for each |
| Fight and Unknown dealt on entry; a follow-up after its first piece; a piece no lower than its row | `dealt: "entered"`, `follows`, `caseRows` | a follow-up is dealt only once its first piece is closed; no case below its row; `mapFaults` names each breach |
| Scenes on reaching a row | `scenes` | once a run each, on the screen after; a save on it opens on it |
| Only entering a room commits the path | `travel` is the only commit; a plotted course is the shell's | as built in HO |

A defect found on the way, with its test (`packages/core/test/run/map.test.ts`, red before): a kind that stands only
on a row every path runs through, with weight 0 so no other row draws it, made the generator throw "weights sum to 0".

Still missing, exactly:
- **How many hard rooms a floor marks** ("three an act", "more of them than one way can reach"): the core places kinds
  by weight, so a count is right on average and not on every floor. Holding it needs a count in the rules
  (`MapRules.counts: Record<kind, [fewest, most]>`) and a placement that meets it; a retry on `mapFaults` alone would
  miss often at a tight count, and `content.map-made` would then fail the game. A1 can set the weight so a floor holds
  about three, and read it in `content.map-made`'s census.
- **What the shell draws of it**: the chalk arrow on a hard room walked past, the count in the top bar and the marks in
  Act 3's queue are the run page's. The data is there: a passed stop's `been: "passed"` and kind, and the run's flags.
  The scene's pictures and the prize's "leave" control are the shell's to draw (lines for the checker, below).

## 2. `content.map-made`

`harness/checks/content/map-made.check.ts`, a gate at data level for every game whose content declares a map, at T4,
A1, A3, A4, F1 and F6 (the content's map is written at T4 or A1 and read after). Over `map.seeds` runs (500) and every
act, each act's map as a run of that seed makes it:

- its own faults (`mapFaults`) are empty;
- every stop is reached from the start and reaches the last fight (walked by the check, apart from the core);
- every route meets a fork at least once every three rows and one fork between kinds (walked by the check);
- every kind the game names stands on the maps of at least `map.kind-met` of runs (a half: most runs). A kind under it
  is one a player plans a route for and seldom finds; a weight of 0 with no row of its own stands on none.

A run on the lead board passes with nothing examined. Measured: the map's fixture, 500 maps, no fault, each kind on
96% to 100% of runs; the settled plan, 500 maps, each kind on 82% to 100%. `pnpm yard check --game stub-map --check
content.map-made`: pass, examined 500. Its plants fail it: `content.map-cannot-be-met` (one stop a row: every map is
made anyway, and each fails its forks) and `content.map-kind-never-met` (a kind of weight 0 with no row). Test:
`harness/test/map-made.test.ts`. Ledger row `B5.27-map-made`.

## 3. The routes measure's filler

Reproduced first, on a scratch copy of the second game's lane as it stands (its pack and module at the trunk's
507ba8764), with the measure as it was: Drive Home among filler read 2.20 at seed 1 (arranged), 1.56 at seed 2
(arranged), 3.61 at seed 3 (self-starting): the referee's own numbers.

**Decided**: filler is many hands of three cards drawn at random from the pool's cards that are not scalers, each
read on the quick fights; the hands pooled are its reading among filler, and beside it the share of hands that take
it over the line by themselves. A hand counts only when the deck with the scaler clears the line and the same deck
without it does not, so a hand that feeds another scaler the starter holds is not counted to this one. 24 hands at
first, 24 more while the share is undecided against the line, up to 96 (`routes.hands`).

The verdicts, to the owner's test (5.24):
- **self-starting**: the starter and it clear the line by its count, alone. "That guy just kind of scales by itself."
- **pool-fed** (new): not alone, but the pool's cards take it over the line, pooled, or in a share of hands not shown
  under the line (the high end of its 90% interval). Said plainly: "its partners are the pool's own cards: 20 of 24
  hands of three drawn at random from the pool take it over the line by themselves ...". `bold.spike-proved` fails it
  (`bold.pool-fed`); it is no arranged route for `bold.routes`.
- **arranged**: it clears the line only with its named partners, and the share of hands is shown under the line.

The share line is a fifth of hands (`bold.spike-proved`'s value). It is the owner's "you don't have to do much to set
it up. It just kind of happens" put as more runs than not: a deck that adds three such hands holds one that starts it
with chance 1 − (1 − p)³, a half at p = 0.21. It is derived, not measured, and is marked so in the target's note.

Set aside:
- **Filler of cards that do not touch the scaler's count**: for a module's count it cannot be known (the second game's
  module states what a card reads, not what feeds it), and it would read Drive Home as arranged, hiding exactly the
  case the owner named. A pool where common cards feed the count is what the share now says.
- **Both readings side by side as two filler sets**: for the same reasons; the pooled reading and the share are the
  two readings, printed side by side.

Held: `packages/discover/test/routes-hands.test.ts` reads a model lab (fights whose damage is known) at twenty seeds:
a scaler that grows by itself is self-starting at every seed, one that five of the pool's twelve commons feed (a third
of hands start it) is pool-fed at every seed, and one that needs both its named partners is arranged at every seed;
one draw of four hands pooled, read as before, calls the second arranged at some seeds and self-starting at others.
The plant `bold.starts-on-some-hands` (8 of 24 hands start it, the hands pooled under the line) fails
`bold.spike-proved`; a result read as one draw is stale (`bold.stale-routes`).

What the new reading says of the second game's lane as it stands:

Read at seeds 1 to 6 (`pnpm discover:routes --game delve --runs 0 --workers 2 --seed <n>`, the lane's pack and module
on a scratch copy of this branch; about four minutes a seed at 2 workers under load). Each cell: the verdict, then
alone / the hands pooled / hands that take it over the line by themselves.

| Scaler | Seed 1 | Seed 2 | Seed 3 | Seed 4 | Seed 5 | Seed 6 |
|---|---|---|---|---|---|---|
| Drive Home | pool-fed: 2.12 / 2.60 / 17 of 48 | pool-fed: 2.05 / 2.52 / 20 of 72 | pool-fed: 2.04 / 2.65 / 9 of 24 | pool-fed: 2.01 / 2.61 / 18 of 48 | pool-fed: 2.01 / 2.60 / 9 of 24 | pool-fed: 2.03 / 2.33 / 23 of 96 |
| Raise the Fold | self-starting: 5.15 | self-starting: 5.02 | self-starting: 5.02 | self-starting: 5.06 | self-starting: 5.01 | self-starting: 5.04 |
| Light the Room | self-starting: 6.97 | self-starting: 7.06 | self-starting: 7.21 | self-starting: 7.00 | self-starting: 6.96 | self-starting: 7.17 |
| Struck Lode | self-starting: 4.66 | self-starting: 4.71 | self-starting: 4.88 | self-starting: 4.89 | self-starting: 4.84 | self-starting: 4.96 |
| Temper | self-starting: 8.07 | self-starting: 7.95 | self-starting: 8.19 | self-starting: 8.03 | self-starting: 7.99 | self-starting: 7.69 |
| Burst the Vein | rides: 1.41 / 1.65 / 0 of 24 | dead: 1.35 / 1.66 / 0 of 24 | dead | dead | rides | rides |
| Topple | dead: 1.43 / 1.74 / 0 of 24 | dead: 1 of 24 | dead | dead | dead | dead |

The measure as it was, on the same tree: Drive Home among filler 2.20 at seed 1 (arranged), 1.56 at seed 2
(arranged), 3.61 at seed 3 (self-starting), as the referee read it at twelve seeds.

What it says, plainly: **Drive Home's partners are the pool's own cards.** It does not start by itself (2.01 to 2.12
alone, at three copies), and with its best partners (three Cairns) it reads 12.8; but a quarter to a third of the
hands of three drawn from the pool take it over the line by themselves, and the hands pooled read on the line or over
it at five of six seeds. Its count is things standing, and most of the pool's commons stand. The four spikes start by
themselves at every seed, as before. No arranged route: `bold.spike-proved` fails on five scalers and `bold.routes` on
0 of 2, the same at every seed. Burst the Vein's "rides" and "dead" differ by seed: that is whether its lift beside
Struck Lode has its interval above zero, a reading of its partners, not of filler; neither is a route.

## 4. `content.route-gain`

`harness/checks/content/route-gain.check.ts`, a band at A6 and F3, the stages that size the fights, for a game whose
run is travelled on a map. It reads `runs/<game>/lab/route-gain.json`, which `pnpm sim:route-gain --game <id> --hard`
now writes by default: the reference player plays the same Hard seeds twice, routing as it plans and at random,
paired by seed.

**The line** (`map.route-gain`, an owner band on the golden rule): the paired gain in runs won, or in the health the
act's last fight starts with, has its 95% interval above 0, on at least `map.route-seeds` (100) paired seeds. Why
nothing more: the rule's point is that a route can be planned; a plan that wins no more and arrives no healthier
than going at random makes the map's choices idle, and any gain shown above nothing is a choice that matters. Health
counts beside wins because a map game whose strong player wins nearly every run, or loses nearly every one, still shows
its route in the health it ends on. HO-C's 100 seeds on the fixture with fights that hurt read 31.0 points [20.0,
42.0]; a gain of 8.0 [2.7, 13.3] passes too.

Held by `harness/test/route-gain.test.ts` on the sim's own measure: the fixture with fights that hurt passes; the
fixture as it is fails (planned 100% won, random 100%, a gain of 0.0; its row before the last fight is all rests, so
every route meets the boss whole); the plant `content.route-idle` (two arms the same) fails; a missing, short or other
content's result fails. Ledger row `B5.27-route-matters`.

## For the checker: lines in files this unit does not own

- `harness/scaffold/client/views.tsx` `nameOf`: `case "leaveRelic": return "LEAVE";` (else the prize's leave button
  reads "LEAVERELIC").
- The client template's run page (`harness/scaffold/client/*`) and the shell: draw `observation.run.map.scenes` as
  pictured panels (the `Intro.screens` way) on whatever page the step left, and the reward page's `prizeRelic` choice
  with its leave action.
- LN21's holder line (`harness/ledger/rows.json`, a beast row): after "the doors walked past as flags", add "scenes by
  row (`MapRules.scenes`), the Stores room as a prize (`does: \"prize\"`), Fight and Unknown dealt on entry with each
  piece's row and follow-ups (`dealt`, `caseRows`, `follows`); the worked example of the whole plan is
  yard/games/stub-map/content/plan.ts".
- The ask's answer, from the trunk's `yard/` after the merge:
  `pnpm yard ask --game beast --answer T2-plan-settled --by harness --how "a scene by row (content MapRules.scenes, carried on the row's day event, shown until the next action, said once by the text game, a save resumes on it); a prize kind with no fight (StopDoes prize: gold, a relic taken or left, a card); Fight and Unknown dealt on entry with each piece's row and follow-ups (StopKindDef.dealt, MapRules.caseRows, follows); the whole plan declared in yard/games/stub-map/content/plan.ts; a count of hard rooms a floor marks is not declarable (yard/notes/harness-HP-a.md 1) (HP-A)"`

## What each live game meets

- **The Beast**: its T3 settles the plan as above, and A1 writes it (the code in part 1); from T4, `content.map-made`
  reads it on 500 runs, and from A6 `content.route-gain` asks that its route matter. Its T7 draws the row scenes and
  the Stores room's leave control once the template does (lines below).
- **The second game**: its routes result reads Drive Home as pool-fed at every seed (part 3), so `bold.spike-proved`
  fails at A3 by `bold.pool-fed` until what it counts is something only some of the pool's cards give. A routes result
  written before this unit is stale (`bold.stale-routes`): `pnpm discover:routes --game delve` writes it again in
  about four minutes. It has no map, so neither map check asks anything of it.
- **Her Mark**: nothing.

## Found, not ours

- At the trunk's head (merged here) `pnpm typecheck` fails in `games/delve/client` (`table.tsx` 931 to 937): the
  client still names the course op `follow`, which the second game's T4 round 3 took out (7d5dd5ff3). At this unit's
  base it was clean.
- The Beast's other open asks to the harness, T6-scene-line and T6-video-bar, are not this unit's.

## Finish

The runs were made at the head with the trunk merged once (753bfcbe2), from `yard/`, one at a time at 2 workers,
`TMPDIR` in the unit's scratch folder. The trunk was merged again after (19fbbfe57: ledger rows, `carry.json` and run
records only), and the ledger check, the brief suite and the ledger, map and routes tests were run again: all pass.

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 of 33 projects clean; `games/delve/client` and its test fail on the trunk's own `table.tsx` (above). At this unit's base all 33 were clean. |
| `pnpm yard ledger check` | ok (with rows B5.27-map-made and B5.27-route-matters) |
| `vitest --config harness/test/vitest.config.ts` | 371 passed (363 at the base; map-made 5, route-gain 3) |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed, 563 s |
| `vitest packages/discover/test/routes.soak.test.ts` (lab-soak) | 2 passed, 39 s |
| `pnpm game --workers 2 --game stub-map` | ok in 386 s (fast tests 4,257 passed, 22 skipped) |
| `pnpm game --workers 2 --game stub` | ok in 384 s |
| `pnpm game --workers 2 --game four-dollars` | ok in 356 s |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (733 s) |

Nothing the first game plays, prints or hashes changed: a run on the lead board emits the same `day` event, has no
`map`, and takes no new action.
