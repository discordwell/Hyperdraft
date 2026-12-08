# Delve research: what the engine carries, and what each kind of mechanic costs

2026-12-08. Stage T1 (research) of the second YARD game, working id `delve`.
Subject: from the code only, what the engine can carry for a second game and
what each candidate mechanic would cost. No web reading. One thing was run, the
search probe in `engine/` (finding 10). Every other number was read or counted,
never measured in play.

Code read at two commits. The `yard-join` branch, commit ab36434d, holds the
first game's newest content. The trunk, commit 90876505, is de8dadf0 with X1,
Y1, D2 and L1 merged and delve started [read R66]. A claim about a part those
units changed is stated at 90876505. The two cores differ in 26 files, mostly
yard-join's named tunings and its teeth, and the turn search's defaults are the
same on both [counted: `git diff --stat 247c541a 90876505 --
yard/packages/core/src`; read R40 at both]. One count moved: the `Count` union
has 14 members on the trunk and 15 on yard-join, which adds
`scriedThisEncounter` [counted: the union's members at both]. Harness documents
read at the trunk. Paths below are repository-relative.

**Corrected after the independent check** (`check.md` §3.4), read at
`yard-join` 247c541a: the search cap counts expansions, so it does not bind on
a two-play turn (§3, §7); hiding intents already exists and gets its own row
(§3); the run layer is 1,624 lines (§6); the card face's path (§3) [read:
check §3.4; each claim carries its own tag in the section named].

**Tags.** Every claim carries one. `[read Rn]`: read at reference n (the list
at the end). `[counted: how]`: counted, with the method; `[counted: the
probe]` is the search probe's measure, whose population is in finding 10.
`[inferred: from]`: follows from the named claims. `[judged]`: my opinion.

**Sizes** use the audit's scale: S under about 300 changed lines, M 300 to
1,500, L more than that or a design decision first [read R7 §12]. A size
assumes the mechanic contract (X4) exists unless the row says otherwise.

## 1. Findings

1. **The chassis is already a general Spire-shaped fight.** Energy, a hand,
   draw, discard and exhaust piles, Block, four statuses, powers (Habits),
   curses (Junk), relics with triggers and static modifiers, intents shown a
   turn ahead, summons, waves with tells, a Scene that acts and cannot be
   targeted, upgrades with both faces printed, rewards by rarity with pity, a
   shop with removal, an upgrade rest and a healing rest, elites, bosses chosen
   by flags, two difficulties [read R7 §11; checked in R9, R13, R14, R19].
2. **The first game's mechanic is not a module.** Its state lives in core's
   types: `CaseProgress`, Drunk, each hand card's `paired`, `miss` and `dead`,
   the detective's stage spot, the spend recorded per turn [read R9]. Its
   action payload is core's: `endTurn` carries the spend [read R10]. Its view is
   core's: beats, held symbols, the optional step, the rival meter, the
   drinking panel, the spend limit [read R26]. `packages/mechanics` only fills
   two named slots, `caseTrack` and `drink` [read R12, R34]. Tier 0's event
   fold carries it too: the presented view holds Drunk, each hand card's
   marks, the beats, the rival meter, the detective's spot (`augie`) and the
   held symbols, and Tier 0 checks that a step's events fold into the next
   view, 42 of the 45 event kinds with a case of their own [read R72; counted:
   the fold's `case` labels against `GameEvent`]. The end-turn plan the screen
   draws is the spend's symbol landings, and the forecast reads Drunk for the
   next two turns [read R73, R74].
3. **Core's vocabularies are closed unions.** 34 operations, 17 triggers, 17
   static modifiers, 15 counts, 8 conditions [counted: the members of each
   union in `core/src/ops.ts`]; 4 statuses, 5 symbols [read R15, R16]; 6
   screens [read R9]; one unit kind beside the player (`UnitRef` is player or
   enemy) [read R27]. 45 event kinds; by my reading 16 belong to the case track
   or drinking, 4 to the lead board, 25 to the chassis [counted: the members of
   `GameEvent`; the split is judged]. A new kind of thing on the board, a new
   screen between fights, a new status or a new event is a core change today
   [inferred: 3, 2].
4. **The game's own units are built; the mechanic's are not.** At 90876505
   the manifest exists (`core/src/manifest.ts`, one `games/<id>/game.json`
   each for four-dollars, anchor, probe and delve), and `yard new` made
   delve's folder and its scaffold pack (X1, Y1) [read R66; read: listing of
   `yard/games`]. `packages/lint` holds only the story checks (D2); its
   `checkGame` is E3's, not built [read R66; read: listing of
   `packages/lint/src`]. There is no `core/src/mechanic.ts` (X4) and no
   `content-noir/src/words.ts` (X3) [read: listings of `core/src`,
   `content-noir/src`]. X2's proof tools (the behaviour digest, the save
   converter, the picture diff) are built [read: listing of `sim/src`,
   `yard/notes`].
5. **Every tool takes a game, and the first game's data still sits in some
   packages.** X1 gave a `--game` to every sim command, both gameplay loops,
   the graphics loops, the wiki and players commands, the text game, and the
   harness's `check`, `owner-runs` and `art`. A command that needs a part the
   game lacks refuses, and none falls back to Four Dollars [read R66]. One line
   of the sim names `NOIR` (the default game reference in `task.ts`), against
   48 at ab36434d [counted: `grep -rn NOIR packages/sim/src packages/sim/bin`
   at both]. Files importing `@yard/content-noir` at 90876505: sim 42 (1 under
   `src`), protocol 7, discover 5, players 7 (1 under `src`), wiki 11 (3 under
   `src`), client 90 (24 under `src`) [counted: `grep -rl`, .ts and .tsx, no
   `node_modules` or `dist`]. Most are tests and the first game's own outputs
   [judged: from the paths]. The wiki reads one game's data, Four Dollars', in
   `src/game.ts`, and refuses a game whose manifest names no wiki until X5
   [read R67]. `pnpm game` still typechecks its packages by name, and adds the
   game's own pack [read R56 at 90876505].
6. **A pack on today's engine already works, with no engine change.**
   `content-probe` and `content-plant` build a `Game` from
   `@yard/mechanics`' rules, with symbol-free cards and fights whose case is
   one Defeat step [read R37, R38]. That path compiles and plays. It plays the
   first game's rules with no new mechanic, and the text game prints the first
   game's words [inferred: 5, R47]. The first game itself also runs whole on
   the same core as a second package, the anchor [read R39]. The design says
   the same of
   `content-probe`: it "proves no play-level check and no contract" [read R3
   §8.1]. Delve's own pack is one of these: the scaffold's five plain cards, a
   junk card and one enemy in one act, on the engine's current rules, importing
   the engine by path [read R76].
7. **Two candidates exist nearly whole.** Waves on a schedule are rules 176 to
   182: a set turn or a coin between two turns, a tell the turn before, a cap,
   the way they come in, an effect on arrival, a cleared room, a case passed by
   fighting, and an arrival that waits a turn before it acts [read R19, R13,
   R18]. A day and night cycle can be a Scene pattern today: the Scene has an
   opener and a cycle, shows its intent a turn ahead, and `Place.dark` lays a
   night grade over the picture [read R13]. Both are S [inferred].
8. **Two candidates are the costliest.** A two-dimensional grid needs a new
   stage: the side-view stage (hero left, room right, a painted plate) is kept
   as a chassis choice [read R6 §A.6], and the layout is a row of figures with
   plates under their feet [read R54, R52]. Structures with their own health
   cut across damage, statuses, intents and the forecast, which all assume
   player or enemy; `attack` always hits the player [read R20, R22, R32, R26].
   Both are L [inferred].
9. **A one-dimensional row of places fits the stage that exists.** Content
   already places things on the picture by `Mark` (a share of its width, with a
   lift), steps carry a spot and a pose, and the stage moves the hero to the
   spot of the step he works [read R13, R9 `StageState`, R52]. No rule reads
   any of it yet [read R13]. M [inferred].
10. **The search bot's beam, not its cap, decides what it sees, and its time
    goes to chance plays.** T2 searches one turn, keeps a beam of 10, stops
    after 120 expansions (a node is expanded once, and all its plays are valued
    then), values chance plays on 3 re-drawn samples, and answers choices
    outside its tree [read R40, lines 53 and 475 to 528]. Its leaf values a
    position with first-game terms: step progress, held symbols, Drunk's later
    cost, the window [read R41]. A bot sees only samples keyed by what the
    player can see [read R42], and what is hidden is listed in one place: "a
    new hidden field is hidden here or nowhere" [read R25].
    - Measured on the first game: 820 decisions where T2 searched, over 10
      whole runs on Hard (dev seeds 0 to 9; 526 in ordinary fights, 150 in
      elite fights, 144 in boss fights), T2 at its defaults with the shipped
      run policy, trunk 90876505, 2026-12-08, one thread on a shared machine
      whose load ran from 19 down to 12 [counted: the probe, R77]. Two runs of
      the probe gave the same counts; only the times moved, by under 5% at the
      median [counted: both runs].
    - Plays at the root (card and target pairs): median 6, p90 13, highest 29.
      Nodes expanded: median 27, p90 46, highest 71. Leaves valued, the root
      included: median 47, mean 67, p90 159, highest 486 [counted: the probe].
    - The cap never bound (0 of 820). The beam dropped nodes in 594 of 820
      searches (72%). Plans ran 3 or 4 plays deep in most searches; 31% stopped
      at 2 or fewer [counted: the probe].
    - A search took median 5.8 ms, mean 24.3, p90 62, highest 584. Time follows
      engine calls (correlation 0.93), not leaves (0.27). A search with a chance
      play took median 21.8 ms, one without 2.1 ms; 389 of 820 had one
      [counted: the probe].
    - At 16 to 29 plays (31 searches), it valued median 212 leaves in median
      41 expansions, in median 12.6 ms [counted: the probe]. Today's search
      already meets about half the branching a hand on nine cells would bring,
      with room under the cap [inferred: §3's 45 plays a depth].
    - The same samples searched with a beam of 50 and a cap of 600: beam 10's
      best plan was worse in 72 of 820 searches (8.8%), and in 15 of the 431
      with no chance play (3.5%). With a chance play the two searches draw
      different samples for it, so part of that share is sampling; the wide
      search found less in 5, all with a chance play. Where beam 10 was worse,
      the gap was median 2.2 and p90 14 in the leaf's units, where 1 is one
      point of the player's HP. The share rose with the plays at the root: none at 0 to 2 plays, 1% at 3
      to 5, 10% at 6 to 8, 19% at 9 to 11, 23% at 12 to 15, 10% at 16 to 29 (31
      searches). The cap of 600 never bound [counted: the probe, `--wide 50`;
      read R41 for the units].
11. **L75 binds any clock.** "No interface element counts down. No rule fires
    on an announced turn number. Arrivals come 'around' a turn, with a tell"
    [read R5 L75]. "No clock" is an inherited default a theme may change in its
    bible with a reason [read R3 §6.3].
12. **Enemy growth by act is not in the engine.** `enemyMaxHp` raises only
    elites and bosses, only on Hard [read R30]. Growth by act (5.10) is
    authored per enemy today [inferred: R30, R13 `EnemyDef.acts`].
13. **Depth as a dial generalises two things that exist.** Souring makes a
    harder version of a case (its largest step +1, waves earlier, other pay)
    through `effectiveCase` [read R13, R30, R9 `OpenLead.soured`]. A split
    lead puts a parameter on the board action (`follow` with a route) [read
    R10]. M [inferred].

## 2. The chassis and the first game, part by part

| Part | General or the first game's | Evidence |
|---|---|---|
| Keyed randomness, plain-JSON saves, the frame-stack interpreter, pausing choices as data | General | [read R9, R23] |
| Piles, draw, shuffle, hand cap, exhaust, Habits in play | General; the draw also rolls Drunk's marks and checks pairs | [read R21, R17] |
| Damage, Block, the four statuses | General behaviour under first-game names; the set is closed ("a new status is an engine change, not content") | [read R15, R20, R22] |
| Intents, patterns, swaps, summons, waves, the Scene | General | [read R13, R19, R31] |
| The case track (steps, beats, goals, held symbols, Hunch, the Floor, the spend, the rival meter) | The first game's, with its state, action and view in core | [read R9, R10, R12, R26, R35] |
| Drunk, misses, dead symbols, Paired, Both | The first game's, in core | [read R9, R36, R14] |
| Card data: `symbols` required on every playable card; `Archetype` and `Keyword` closed to the first game's lists; one upgrade (`upgraded: boolean`) | The first game's | [read R13, R9] |
| The run: 12 days an act, leads on a board, days off (Rest, Study, the Fence), rewards, Hard | The first game's shape; design keeps it and renames it through words, and "a branching map waits for a theme that needs one" | [read R28, R29, R6 §A.6] |
| Screens: encounter, board, reward, fence, study, over | Closed union | [read R9] |
| The text game | Renders `Observation`; prints first-game fields by name | [read R47, R48, R26] |
| The client | Session, timeline, stage, layout and shared UI are reusable in shape; 153 of 198 source files name at least one first-game word (151 in this file's first count; 153 by the same grep at yard-join 247c541a) | [read R51; counted: `grep -rliE` over `packages/client/src` for augie, drunk, drink, noir, harrow, ragman, fence, spend, symbol, Sym, beat, lead, LeadId, scry, content-noir; an upper bound, since scry and spend are partly chassis] |

## 3. The cost of each candidate mechanic

Read each row as: what can be reused, what core must gain, what it does to
the search bots, what the screen needs, and its size with the files. "Core
must gain" assumes X4's contract (a module owns its state in the save, an
action kind `{ t: "mech" }`, its own observe, narrate and features) [read R6
§A.2]. Without X4, each "core must gain" lands in `core/src/state.ts`,
`actions.ts`, `engine/step.ts`, `observe.ts` and `events.ts` instead, plus the
module [inferred: 2, 3].

| Candidate | Reuses | Core must gain (state, actions, observation) | Search bots | On screen | Size and files |
|---|---|---|---|---|---|
| **A row or grid of places where things are put and stay** | Habits: cards that stay in play with triggers and statics [read R24, R9 `Piles.habits`]. `Mark` spots on the picture and the hero's move between them [read R13, R52]. `Way`: named entrances on the picture [read R13]. Adjacency exists only as `leftOfSelf` among enemies [read R14]. | State: the cells and what each holds. Action: a play with a cell target (`play.target` is an enemy uid or null) [read R10]. Ops: selectors "this cell", "adjacent", "row"; counts of placed things; a "placed" trigger. View: the board. Text: the board as rows. [inferred] | Branching: plays become cards times cells. A hand of 5 on 9 cells is 45 plays at depth 1, against a median of 6 and a p90 of 13 now [inferred: R11 `playActionsOf`, draw 5; counted: the probe]. The cap counts expansions, not children: a two-play turn takes 11 expansions and about 405 leaf evaluations (45 + 10 x 36) [counted: on the rule read in R40, lines 475 to 528]. Today's searches already run deeper than two plays, at a median of 27 expansions and 47 leaves, and the cap of 120 never bound in 820 searches; at 16 to 29 plays they valued median 212 leaves in 41 expansions [counted: the probe]. The beam of 10, not the cap, drops lines: it dropped nodes in 72% of searches today, and the code records a beam of 10 dropping a set-up play [counted: the probe; read R40, lines 426 to 429]. Needs symmetry pruning and a board term in the leaf. No new hidden information. | A row: spots between hero and enemies; the play control now aims only at enemy uids, so it gains spots as targets [read R55]. Each figure is a set of pose sprites standing on its feet [read R53]. A grid: a top-down board the side-view stage does not have [read R6 §A.6, R54]. | Row: **M**. Grid: **L** (a new stage model, layout, input, art rows). Files: the module; `core/src/ops.ts`, `engine/interpreter.ts` (selectors); `sim/src/turn-search.ts`, `eval.ts`; `protocol/src/text.ts`; `client/src/stage/scene.ts`, `actors.ts`, `shared/layout/encounter.ts`, `encounter/targeting.ts`, `DragLayer.tsx` |
| **Structures with their own health, through a fight or a run** | An enemy's unit model: hp, max hp, Block, statuses [read R9 `EnemyState`]. `dealHit`, `addBlock`, status stacks [read R20, R22]. Habits for "stays in play". Card lifetimes and run HP for "through a run" [read R9]. | `UnitRef` gains a structure kind; damage, statuses, events and the forecast follow it [read R27, R20, R22]; the forecast records a hit only when its target is the player [read R73, line 199], and Tier 0's view holds only the player and enemies [read R72]. Intents need a target: `attack` always hits the player [read R32], so an enemy's choice between you and a wall is new, and must be shown (intents are telegraphed, L8 default) [read R3 §6.3]. Through a run: `RunState` gains them, the save's `SCHEMA` (12) moves, and a repair place between fights [read R9]. | Little branching (repair or buff targets times structures). The enemy's target must be public, or it is a new hidden pick that `publicSample` must redraw [read R25]. The leaf needs structure HP and each structure's yield per turn; T2 already prices a Habit by trying it for a turn on samples (`habitSamples`) [read R40]. | A third kind of figure with a plate and HP; an intent that points at its target; every structure its own picture (5.14) [read R1 §5.14]. | In a fight: **M to L** (cross-cutting). Through a run: **L**. Files: `core/src/events.ts`, `engine/damage.ts`, `engine/statuses.ts`, `ops/attack.ts`, `engine/forecast.ts`, `engine/intents.ts`, `observe.ts`, `state.ts`; `sim/src/eval.ts`; client `encounter/EnemyPlate.tsx`, `PlayerPlate.tsx`, `AimLayer.tsx`, `stage/actors.ts` |
| **A resource gathered in a fight, spent in it or carried out** | Drunk is the template: a counter with a cap, gain and set ops, a turn-start hook, a play gate, a view, and a leaf cost [read R36, R41 `drunkCost`, R26 `DrinkingView`]. Energy, `energyCarry` [read R14]. Gold and the `reward` op paid as the case closes [read R14, R9 `bonusRewards`]. | State: counters per resource in the module. Cost: `CardFace.cost` is one number of energy [read R13], so a card costing ore touches play checks, cost text, the card view and the card face, and the deck lab's "never play" mask, which sets the energy cost out of reach [read R70 `shape.ts`]. Ops: gather, spend; a count. Carried out: a run stock in `RunState`, a schema step, paid at case close. [inferred] | No branching, unless gathering is random (then chance plays, valued on re-drawn samples) [read R40]. The leaf must price a held resource by its future spends, or it hoards or wastes; a carried stock needs a run-level price (`policy.ts` features, the lookahead bot) [read R44, R43]. | A counter beside energy; cost pips on cards; gain and spend effects. | In a fight: **S to M**. Carried out: **M**. Files: the module; `core/src/content.ts` (`CardFace`), `engine/encounter.ts` (`cannotPlay`, play cost), `observe.ts`, `run/rewards.ts`, `state.ts`; `sim/src/eval.ts`, `policy.ts`; client `shared/ui/CardFace.tsx`, `encounter/LeftColumn.tsx`, `shared/ui/RunBar.tsx` |
| **Cards made or changed in a fight, and between fights** | `addCard` (to hand, or discard when full; temporary or not; upgraded or not) [read R14]. It is allowed in intents and case effects but not on cards: the card slot's list lacks it [read R14 `OPS_ALLOWED_IN`]. Pausing hand choices (`topdeck`, `exhaustFromHand`: choose cards one at a time) [read R9 `Choice`]. Card lifetimes run, act, encounter [read R9]. Study and the Fence between fights [read R10]. | Make: a recipe table in content, a "choose ingredients" choice, consume them, add the result. Change in a fight: `CardInstance` is immutable and its card id is run state [read R9], so a change that lasts the fight needs an encounter overlay (uid to card). A second axis of change beyond one upgrade needs more than `upgraded: boolean`. Between fights: a new screen kind and its actions (Study's shape) [read R9 `Screen`]. | A crafting choice is a pausing choice, and T2 answers choices outside its tree [read R40]; it needs its own chooser or expansion (choices of k cards from the hand). A made card in hand is known; one shuffled into the draw pile is hidden order, which `publicSample` already redraws [read R25]. The run policy needs features for what can be made [read R44]. | The ingredient choice (a `ChoiceBanner.tsx` exists; read by name only) [read: listing of `client/src/encounter`]; the new card's arrival; a crafting screen between fights. | Make in a fight: **S**. Change in a fight: **M**. Between fights: **M**. Files: `core/src/ops.ts`, a new op file under `core/src/ops/`, `engine/choose.ts`, `state.ts`, `run/off-duty.ts` (pattern), `observe.ts`; `sim/src/turn-search.ts` (choice), `policy.ts`; client `run/Study.tsx` (pattern) |
| **Cards with a number of uses that wear out** | An upgrade replaces the card instance, so wear can too [read R9]. `exhaust` (once a fight) [read R13]. The end of an encounter already removes cards from the deck by lifetime [read R18 `finishEncounter`]. Per-card marks in hand (`miss`, `dead`) show the pattern [read R9]. Fence removal. | State: uses left on `CardInstance` (through a run) or in the module (one fight). A decrement where a play finishes (`finishCardPlay`) [read R18]. A break: leave the deck, or become Junk. A count and a condition on uses left; text from data. Through a run: a schema step. | No branching, no hidden information. The one-turn leaf sees no later fight, so it plays a worn card as if wear were free; it needs a price per use, as Drunk's later turns are priced [read R41 `drunkLater`]. The run policy needs a "uses left" feature [read R44]. | Pips on the card face; a break effect; uses in the deck view. | **S to M**. Files: `core/src/state.ts`, `engine/encounter.ts`, `observe.ts` (`CardView`), `text/render.ts`; `sim/src/eval.ts`, `policy.ts`; client `shared/ui/CardFace.tsx` |
| **A clock inside a fight with phases, such as day and night** | The Scene: an untargetable actor whose pattern runs an opener then a cycle, its intent shown a turn ahead [read R13]. `Place.dark` for night [read R13]. `turnIs` [read R14]. `swapAction` and pattern swaps by flag [read R14, R13]. The rival meter fills by enemies' Advance intents and fires once, as the first game's flood does [read R13 `RivalDef`]. | As Scene content: nothing (a "phase" condition is S). As a phase that changes rules: a phase in the module, a condition, statics in force by phase, a hook when it turns, enemy patterns by phase. L75 rules out a countdown and a rule on an announced turn [read R5]; a turn-driven cycle either changes the default with a reason [read R3 §6.3] or is driven by the player's actions or a meter. | No branching. Public and deterministic, so the forecast shows it; the leaf needs "turns until the phase turns", as `caseTurnsLeft` prices the case [read R41]. A coin on when night falls adds chance, as wave coins do [read R19]. | The picture's grade, and the next phase as a tell (an intent chip), never a timer [read R5 L75]. | As Scene content: **S**. As a rule-changing phase: **M**. Files: content; the module; `core/src/ops.ts` (condition, statics), `engine/triggers.ts`, `engine/intents.ts`, `observe.ts`; `sim/src/eval.ts`; client `encounter/SceneChips.tsx`, `stage/look.ts` |
| **Waves of enemies arriving on a schedule** | All of rules 176 to 182: `WaveDef` (turn, coin, cap, entrance, waiting spot, effect on arrival), `WaveState`, the tell, a step's call, a cleared room, passing by fighting, an arrival that acts a turn later (L117) [read R19, R13, R18, R5]. Views: `TellView`, `WaitingView`, `IfClearedView` [read R26]. The leaf's `waves` weight and `wavesToCome` [read R41]. | Nothing for listed waves. A schedule made by rule ("one more each night until dawn") instead of listed by hand: a generator in the module. Growth by depth or act in the enemies they bring (5.10). [inferred] | Chance only from coins, already handled [read R19, R40]. | Exists: waiting figures drawn by the stage [read R52]; entrance chips and standers (`WayChips.tsx`, `Standers.tsx`; read by name only) [read: listing of `client/src/encounter`]. | **S** (content); **S to M** with a generated schedule. Files: content; `core/src/engine/waves.ts` if generated |
| **Light that hides intents, or light run down for reward** (added after the check) | Hiding intents exists: the static `hideIntents` [read R14, line 380] is read by the observation [read R26, line 810], the forecast [read R58, line 160], the public sample [read R25, line 61], the plan [read R59, line 170] and the run policy [read R44, line 262], and has text [read R62, line 302]. The first game ships a boss relic with it: "Gain 1 more energy each turn. You cannot see enemy intents." [read R60, R61]. `Place.dark` grades the picture [read R13]. For light as a dial, Drunk is the counter's template [read R36]. | All intents hidden: nothing; a static on a relic, a place or the Scene. An unlit enemy's intent only: a per-enemy hidden flag read where the five sites read the static today, and a light state in the module. Light as a dial: a counter, statics by band, a reward hook. [inferred] | All hidden: handled; the public sample redraws hidden picks and the forecast ignores them [read R25, R58]. Per enemy: the same handling per unit [inferred]. The leaf needs a price for light, as `drunkCost` prices Drunk [inferred: R41]. | An unknown intent glyph; a light meter beside energy, never a timer (L75) [inferred]. | All hidden: **S**. Per enemy: **S to M**. Light as a dial: **S to M** (the resource row). Files: content; the module; `core/src/observe.ts`, `engine/forecast.ts`, `engine/public-sample.ts`, `plan.ts`; `sim/src/policy.ts`, `eval.ts` [inferred] |
| **Depth as a dial set before a fight** | Souring: a harder case through `effectiveCase` (largest step +1, waves earlier, other pay) [read R13, R30, R9]. Hard's numbers (elite and boss HP, waves earlier, a larger step) [read R13 `Economy.hard`]. A parameter on `follow` (a split lead's route) [read R10]. | `follow` gains a depth; the open lead and the encounter carry it (schema step); `effectiveCase` and `enemyMaxHp` scale by it; rewards scale with it (odds, gold) [read R30, R9]. The board view shows the choice. [inferred] | Run-level branching times depth levels: small. The linear run policy needs depth features and the lookahead bot can roll the choices out [read R44, R43]. The right depth depends on the deck's strength, which is the snowball choice 5.11 asks the players to find [read R1 §5.11]. | A dial on the lead card; the fight shows its depth. | **M**. Files: `core/src/actions.ts`, `engine/step.ts` (keys), `state.ts`, `run/difficulty.ts`, `run/leads.ts`, `run/days.ts`, `run/rewards.ts`, `observe.ts` (`LeadView`); `sim/src/policy.ts`; client `run/LeadCard.tsx`, `run/CaseCard.tsx` |

Notes on the table.

- The candidates the bots handle cheaply are the resource, wear, the clock,
  waves, depth and light: little or no branching, and hidden intents already
  handled [inferred: the table]. The grid multiplies the leaves the search
  values and makes the beam drop more lines; structures change who an enemy
  hits [inferred: the table].
- Wear and a carried resource cost nothing inside one turn. A one-turn leaf
  undervalues them unless the module prices later turns, the shape of
  `drunkCost` [inferred: R41, R40].
- A crafting choice and a placement choice are decisions the first game never
  asked the search to make inside its tree. A2's gate ("the pilot uses each
  mechanic action when it is plainly right") falls on them first [read R4 A2;
  inferred].

## 4. The units that must land before T4

T4 writes "the module behind the slot, a probe pack of 25 cards at draft
numbers, examples", and its gate is "`pnpm game`; tier 0; an example for every
promise; every deliberate break caught" [read R3 §2.2, R4].

| Unit | Before T4? | Why |
|---|---|---|
| X1, a game argument and the manifest | **Yes. Built** (wave new, merged on the trunk) [read R66] | Every command and loop takes `--game`, and none falls back to Four Dollars [read R66; finding 5]. |
| X3, words as data; statuses and small sets from content | **Yes, at least its status table and the text game's words.** L [read R2] | The observation carries Drunk, the spend limit and the beats by field [read R26], and the text code names the statuses [counted: 30 lines naming Drunk, Grit, Exposed, Shaken or Bleeding in `protocol/src/text.ts`, `protocol/src/narrate.ts` and `core/src/text/`]. Model players at T5 read that text [read R3 §2.2 T5]. A status beyond the four is an engine change today [read R15]. |
| X4, the mechanic contract | **Yes.** L [read R2] | "The module behind the slot" needs a slot. BUILD builds X4 at the rehearsal's T3, against two real mechanics [read R2 §6]; this game takes the rehearsal's place [read R1 §5.16], so X4 is built at delve's T3. |
| X5, the client shell | No; before T7 | T4 is the text game. But BUILD lists X5 among X4's needs, for the gesture table [read R2 §6]. Followed literally, that puts an L unit before T4 [inferred]. |
| M2, art from the game's tables | No; before the G stages | Art starts at T6 by hand and in batches at G3 [read R3 §2.2]. |
| Y1, `yard new` | No; T0. **Built**, and it started delve [read R66] | Nine rows stay pending on it, because the scaffold has one enemy, no rare and no introduction to carry their examples [read R66]. BRIEF logs each stage a missing unit forces by hand [read R1 §5.16]. |
| E3, the lint library (`checkGame`) | No; before A3 | A3's gate reads it [read R4]. Not built: `packages/lint` holds only the story checks [read R66; finding 4]. The first game's authoring lints are tests in its own package, about 25 numbered lints over cases, waves, steps, the Scene and the detective's spots, so delve has none until E3 [read R71; inferred]. Lint 22 ("nothing heals or grows you without limit inside an encounter") still runs there, while L125's holder, pending on E3, removes such caps by default [read R71; read R5 L125 and `harness/ledger/rows.json`]. |
| Q4a, the leaf and the rollouts | No; before A2 | X4's check includes A2's behaviour tests [read R2 §6]. Not built, on any branch: no commit names it, BUILD.md places it in wave 2, the wave records 1a to 3d and the new wave's do not list it, and no ledger row waits on it [read: `git log --all --grep Q4a`, R2 §1 and its Q4a row, R66, the wave records in `yard/notes`; counted: the holders in `harness/ledger/rows.json`]. |

## 5. The shortest honest path to a second pack

"Compiles, plays in text, passes the gameplay loop" [read: the kickoff].

1. **A stub pack on today's engine. Done at T0:** `yard new` wrote delve's
   scaffold pack, 122 lines, which compiles, plays in the text game and passes
   `pnpm game --game delve` [read R66, R76, R78; counted: `wc -l`]. It proves the
   pack, not the mechanic, and it plays as a plain Spire-shaped game with the
   first game's words [inferred: 6]. It is a floor, not the second game
   [judged].
2. **X1. Done:** `--game delve` on the sim, the text game, the players'
   runner and the loops [read R66].
3. **X3's tables.** Statuses chosen from a fixed list of behaviours, and the
   words the text game and core's text read [read R6 §A.1 A4 and A5]. L [read
   R2].
4. **X4's engine half, with delve's module as its first client,** and the case
   track and Drunk moved behind it in the same wave, proved by the behaviour
   digest [read R2 §6 X4 check; R6 §A.2]. The client half (the gesture table
   and the panel) lands with X5 before T7 [judged].
5. **T4.** The module, a probe pack of 25 cards, an example for every promise,
   tier 0 on delve [read R4].

Steps 3 and 4 hold the time: two L units [read R2]. The stub of step 1 keeps
the loop green while they land [judged].

## 6. What the findings mean for the later stages

- **T2 (story, world):** the lead board (days, leads, the office, the Fence,
  Study) can carry a new world under new words [read R6 §A.6]. "Deeper places
  to reach" as a route the player picks is a different run structure; a run
  layer behind an interface is L [inferred: R7 §12.3 item 10]: 1,624 lines of
  `core/src/run` at `yard-join` 247c541a [counted: `wc -l` of its ten files,
  R63; the audit's 1,528 was counted on an older main], about 300 of board
  features, the client's run screens [read R7 §12.3 item 10]. T2's world
  decides which [inferred].
- **T3 (mechanic):** a mechanic whose state, action and view fit X4's contract
  [read R3 §6.1]. The cheapest for the bots are the resource, wear, the clock,
  waves and depth [inferred: §3]. A placement board is affordable as a row and
  costly as a grid [inferred: §3]. T3 must declare `secondWay`; victory today
  comes only through the case track's settle or a cleared room [read R18,
  R19]. Three or more growth systems are a gate [read R5 L9]; a carried stock,
  structures through a run and crafting are each a candidate growth system
  [judged].
- **T3 and L75:** a day and night clock must be told, not counted [read R5].
- **T3 and the board fork:** the probe in `engine/` runs T2 on any game a
  manifest names, so each throwaway draft that LN10 asks for can be measured
  with the same counts as finding 10 once it is a pack [inferred: R77, R66].
- **T4:** tier 0 and examples must run on delve. The example format names
  symbols and the four statuses by type [read R33], so X3 reaches it
  [inferred]. Tier 0's invariants run on any game through the sim's random
  runs (`random-runs.ts --game`), while the tier 0 test file plays only the
  first game [read R45 and `sim/bin/random-runs.ts` at 90876505]. Its event
  fold needs the module's part of the view and a fold case for each of its
  events, or it cannot see the module [inferred: finding 2, R72].
- **T5 (probes):** model players play the text game [read R3 §2.2]. Without
  X3 they read the first game's words [inferred: finding 5, R47].
- **T7 (the slice):** the side-view stage takes a row of spots and new figures;
  a grid needs a new stage [read R6 §A.6, R54]. The client's input tests (106
  in 24 spec files) run in a browser on the first game's recorded frames,
  loaded by tag; 15 of the folder's 25 files name its words [counted: `test(`
  lines, and a grep for four-dollars, noir, Augie, symbol, spend and lead; read R75]. They
  hold L100, L118, L119, L140 to L144, B5.13-resize and B5.15-patterns [read
  R75, the files' headers]. A second game's screens get them only once X5's
  shell serves those screens [inferred: R2 X5].
- **A2 (the pilot learns it):** the leaf has no hook for a module's terms; X4's
  `features` is that hook [read R41, R6 §A.2]. The deck lab refits the leaf's
  numbers on strong builds, so a module's terms become numbers it can move
  [read R46]. Choices outside T2's tree
  (crafting, placement) need behaviour tests first [inferred: §3]. The lab
  knows the engine's schema and no content: it tags a card by its operations,
  so a new game's operations are tagged with no change [read R70 `types.ts`,
  `tags.ts`]. Its usage masks are the first game's: "never play" sets the
  energy cost out of reach, and the others strip Spent text and symbols; its
  findings include "spend", a card's second use [read R70 `shape.ts`,
  `discover.ts`]. A module's own use of a card, such as placing or crafting,
  has no mask and no finding kind [inferred].
- **5.10, enemies grow by act:** the engine scales only Hard's elites and
  bosses [read R30]. Growth by act is content, or depth carries it
  [inferred].
- **5.14, every monster its own skin:** structures and placed things add
  pictures; M2 counts the art plan from the game's tables [read R2 M2]. Today
  the art check's list for a game whose art table is its content asks one
  picture an enemy, its idle; the first game's catalog gives each enemy three
  poses, idle, attack and hit [read R68 `check/game.ts`, R69]. The tools that
  write image jobs (catalog, jobs, packets, scenes, people, hub, acts) read the
  first game's bible and style packets, and `record.ts` measures only the first
  game's references [read R68].

## 7. Forks

Each fork's options and what settles it are [judged] from §3 and §6, unless a
cell carries its own tag.

| Fork | Options | What settles it |
|---|---|---|
| The board | None; a row of spots; a grid | T3's worked encounter played by T2 at its defaults: plays a turn, the share of turns where beam 10's best line is worse than beam 50's on the same cards, leaf evaluations a decision, and the time a decision takes, on the row and on the grid. `engine/probe-search.ts --wide 50 --game <draft>` measures all four on any pack a manifest names; today's first game is the baseline: 8.8% worse (3.5% with no chance play), median 47 leaves, median 5.8 ms a search [counted: the probe, R77]. Plus T2's stage choice: a grid means the side-view stage is not kept [read R6 §A.6]. |
| X4 in full or in halves | Engine and client together before T4 (BUILD's needs, X5 first); the engine half first, the client half with X5 | Whether X4's check splits into a text check (digest unchanged, delve plays in text) and a browser check without losing what it proves [read R2 §6]. |
| The first game behind the contract now or later | Move the case track and Drunk behind X4 in the same wave; or let delve's module sit beside the two named slots | The behaviour digest of Four Dollars unchanged with them moved [read R2 X2, X4]. Two systems side by side is the state the migration rule says not to keep [judged]. |
| The run structure | The lead board under new words; a depth map behind an interface | T2's world: whether the route deeper is a choice the player makes between fights. If it is, the interface lands before A4. |
| The clock | Change "No clock" in the bible with a reason; drive phases by actions or a meter; no clock | T3's draft read against L75 by `ledger check`: does any rule fire on an announced turn, and does anything count down [read R5, R3 §6.3]. |
| Structures | Through a fight; through a run; none | Whether T3 counts them as one of its three growth systems (L9). Through a run costs L against M to L [§3]. |
| A carried resource | Gold; a new run stock | Whether the stock buys something gold cannot, in T3's economy. If not, gold and the `reward` op suffice [read R14]. |
| The crafting choice and the search | Outside the tree with its own chooser; expanded in the tree | A2's behaviour test: does T2 craft when it is plainly right, with the choice outside the tree. |

## 8. Not reached

What this file left unread or unmeasured [read: this unit's notes,
`yard/runs/delve/notes/T1-r1p0-unit-7-engine.md`]:

- The search on a board: no board exists yet, so the probe measured the first
  game's search only. The beam test on a board waits for T3's throwaway
  simulations (LN10); the grid's figures in §3 stay arithmetic.
- The probe's times: taken on a shared machine at a load between 12 and 19. They read
  slower than on an idle machine and are not a budget.
- Read by header, listing and count rather than line by line: the client's
  input specs, the wiki package's pages and checks, `tools/art`'s image-job
  tools, and the deck lab beyond `pilot.ts`, `shape.ts`, `tags.ts`, `types.ts`
  and its finding kinds.
- No web reading, by this file's brief.

## References

| # | Title | Where | Used for |
|---|---|---|---|
| R1 | The brief, §5.4, 5.10, 5.11, 5.14, 5.16 | `docs/yard/BRIEF.md` (this branch) | What binds any YARD game; the second game's reading; growth by act; story and rarity rules |
| R2 | The build plan | `docs/yard/harness/BUILD.md` (yard-trunk) | X1, X3, X4, X5, M2, Y1, REH; their checks, sizes and needs |
| R3 | The harness design, §2.2, 6.1, 6.3, 7.5, 8.1, 11 | `docs/yard/harness/DESIGN.md` (yard-trunk) | Stage outputs and gates; the contract; inherited defaults; the probe pack's limits |
| R4 | The stage graph | `yard/harness/graph.ts` (yard-trunk) | T1, T3, T4, A2, A3 gates |
| R5 | The owner ledger | `docs/yard/harness/owner-ledger.md` (yard-trunk) | L9, L18, L62, L75, L117 |
| R6 | The harness from the code outward, §A.1, A.2, A.6 | `docs/yard/harness/design-generic.md` (yard-trunk) | The contract's shape; what stays tied to the first game's shape |
| R7 | Audit of the tools, §10.3, 11, 12 | `docs/yard/harness/audit-tools.md` (yard-trunk) | Couplings; mechanics hard-wired; the size scale; the run layer's cost |
| R8 | Wave 3c's integration record | `yard/notes/harness-wave-3c.md` (yard-join) | X1 still to come; Y1 not built; pending rows |
| R9 | Game state | `yard/packages/core/src/state.ts` | Encounter, run and screen shapes; schema 12; card instances; choices |
| R10 | Actions | `yard/packages/core/src/actions.ts` | The closed action union; `endTurn`'s spend; `follow`'s route |
| R11 | The step function | `yard/packages/core/src/engine/step.ts` | Routing by screen; legal actions; plays times targets |
| R12 | Rules and slots | `yard/packages/core/src/rules.ts` | The two named slots; the op registry |
| R13 | The content schema | `yard/packages/core/src/content.ts` | Cards, enemies, Scene, cases, waves, staging marks, `Place.dark`, economy, tuning |
| R14 | The effect vocabulary | `yard/packages/core/src/ops.ts` | Ops, triggers, statics, counts, conditions; where each op is allowed |
| R15 | Statuses | `yard/packages/core/src/statuses.ts` | The closed set of four |
| R16 | Symbols | `yard/packages/core/src/symbols.ts` | The five symbols |
| R17 | The player's turn | `yard/packages/core/src/engine/turn.ts` | Turn start and end; where the case track and Drunk are called; spend sets |
| R18 | Encounters and plays | `yard/packages/core/src/engine/encounter.ts` | Start and finish; play checks and costs; arrivals |
| R19 | Waves | `yard/packages/core/src/engine/waves.ts` | Rules 176 to 182 |
| R20 | Damage | `yard/packages/core/src/engine/damage.ts` | The one damage function; player or enemy only |
| R21 | Card zones | `yard/packages/core/src/engine/zones.ts` | The draw, tied to Drunk's marks and pairs |
| R22 | Status engine | `yard/packages/core/src/engine/statuses.ts` | Status application by unit |
| R23 | The interpreter | `yard/packages/core/src/engine/interpreter.ts` | Frame stack; pausing |
| R24 | Triggers and statics | `yard/packages/core/src/engine/triggers.ts` | Habits and relics in order |
| R25 | The public sample | `yard/packages/core/src/engine/public-sample.ts` | What is hidden, and the one place to hide more |
| R26 | Observation | `yard/packages/core/src/observe.ts` | The encounter view's first-game fields; `incoming` |
| R27 | Events | `yard/packages/core/src/events.ts` | 45 event kinds; `UnitRef` |
| R28 | The calendar | `yard/packages/core/src/run/days.ts` | The run layer's shape |
| R29 | A new run | `yard/packages/core/src/run/new-run.ts` | Run setup |
| R30 | Difficulty and souring | `yard/packages/core/src/run/difficulty.ts` | `enemyMaxHp`; `effectiveCase` |
| R31 | Summon | `yard/packages/core/src/ops/summon.ts` | Arrivals mid-fight |
| R32 | Attack | `yard/packages/core/src/ops/attack.ts` | Enemy attacks always hit the player |
| R33 | Executable examples | `yard/packages/core/src/examples/types.ts` | The example format names symbols and statuses |
| R34 | Mechanics entry | `yard/packages/mechanics/src/index.ts` | How the two mechanics plug in |
| R35 | The case track | `yard/packages/mechanics/src/case/index.ts`, `case/progress.ts` | The slot's surface; progress |
| R36 | Drinking | `yard/packages/mechanics/src/drink/index.ts`, `drink/drunk.ts` | A resource counter's template |
| R37 | The probe pack | `yard/packages/content-probe/src/index.ts` | A pack on today's engine; its size |
| R38 | The plant pack | `yard/packages/content-plant/src/index.ts` | A second pack on the same rules |
| R39 | The anchor pack | `yard/packages/content-anchor/src/index.ts` | The first game kept whole on the same core |
| R40 | The turn search | `yard/packages/sim/src/turn-search.ts` | Beam, node cap, chance samples, choices outside the tree |
| R41 | The leaf | `yard/packages/sim/src/eval.ts` | First-game terms; `drunkCost`; `waves`; `caseTurnsLeft` |
| R42 | The forward model | `yard/packages/sim/src/model.ts` | Public keys; samples |
| R43 | The bots | `yard/packages/sim/src/bots.ts`, `lookahead.ts` exports | The ladder; the lookahead bot |
| R44 | The run policy | `yard/packages/sim/src/policy.ts` | Card features keyed to the first game |
| R45 | Tier 0 | `yard/packages/sim/test/tier0.test.ts` | Hard-wired to the first game, at both commits |
| R46 | The deck lab's pilot | `yard/packages/discover/src/pilot.ts` | The leaf's numbers refit on strong builds |
| R47 | The text game's renderer | `yard/packages/protocol/src/text.ts` | Renders the first game's fields |
| R48 | Action names | `yard/packages/protocol/src/names.ts` | Spend and scry names |
| R49 | The text game's bin | `yard/packages/protocol/bin/play.ts` | Imports the first game at ab36434d; takes `--game` at 90876505 |
| R50 | The players' session | `yard/packages/players/bin/session.ts` | Its game table holds one game at ab36434d; takes `--game` at 90876505 |
| R51 | The client's README | `yard/packages/client/README.md` | The client's layout and loops |
| R52 | The stage's scene | `yard/packages/client/src/stage/scene.ts` | Hero at a step's spot; enemies in slots |
| R53 | Stage figures | `yard/packages/client/src/stage/actors.ts` | Pose sprites per figure |
| R54 | The fight layout | `yard/packages/client/src/shared/layout/encounter.ts` | A row of figures over a painted plate |
| R55 | Targeting | `yard/packages/client/src/encounter/targeting.ts` | Plays target enemy uids |
| R56 | The gameplay loop | `yard/loops/game.ts` | `pnpm game`'s steps, packages named |
| R57 | The workspace scripts | `yard/package.json` | Commands and the typecheck list |
| R58 | The forecast | `yard/packages/core/src/engine/forecast.ts` (yard-join 247c541a) | Hidden intents do nothing on the copy (line 160) |
| R59 | The plan | `yard/packages/core/src/plan.ts` (yard-join 247c541a) | `hideIntents` read (line 170) |
| R60 | The first game's boss relics | `yard/packages/content-noir/src/relics/boss.ts` (yard-join 247c541a) | A relic with `hideIntents` and one more energy |
| R61 | The first game's vocabulary text test | `yard/packages/content-noir/test/vocab-text.test.ts` (yard-join 247c541a) | The relic's text |
| R62 | The text renderer | `yard/packages/core/src/text/render.ts` (yard-join 247c541a) | Text for `hideIntents` (line 302) |
| R63 | The run layer | `yard/packages/core/src/run/`, ten files (yard-join 247c541a) | 1,624 lines |
| R64 | The shared interface folder | `yard/packages/client/src/shared/ui/` listing (yard-join 247c541a) | `CardFace.tsx`'s path |
| R65 | The independent check | `docs/yard/delve/research/check.md` | What this file corrected |
| R66 | The new wave's integration record | `yard/notes/harness-wave-new.md` (trunk 90876505) | X1 and Y1 landed; what `--game` reaches; the rows still pending on Y1 |
| R67 | The wiki package | `yard/packages/wiki/src/game.ts`, `src/cases.ts`, `bin/which-game.ts`, the headers of `src/*.ts` (trunk 90876505) | The wiki reads Four Dollars' data; refuses a game with no wiki |
| R68 | The art tools | `yard/tools/art/*.ts` headers; `check/game.ts`, `check/record.ts` (trunk 90876505) | M2's subject: image jobs from the first game's bible; the art check's list for a content game |
| R69 | The client's art catalog | `yard/packages/client/src/shared/assets/catalog.ts` (trunk 90876505) | Three poses an enemy: idle, attack, hit |
| R70 | The deck lab | `yard/packages/discover/src/` (`types.ts`, `tags.ts`, `shape.ts`, `discover.ts`, `lab.ts`, `later.ts`, `pilot.ts`; headers of the rest) (trunk 90876505) | Schema, not content; the first game's usage masks and the "spend" finding |
| R71 | The first game's content lints | `yard/packages/content-noir/test/lints.test.ts`, `test/encounter-lints.ts` (trunk 90876505) | About 25 numbered lints as the game's own tests; lint 22 |
| R72 | The view and the event fold | `yard/packages/core/src/view.ts` (trunk 90876505) | Tier 0's fold and its first-game fields |
| R73 | The forecast, whole | `yard/packages/core/src/engine/forecast.ts` (trunk 90876505) | Hits counted on the player only (line 199); Drunk's next two turns |
| R74 | The plan, whole | `yard/packages/core/src/plan.ts` (trunk 90876505) | The end-turn plan as the spend's symbol landings |
| R75 | The client's input specs | `yard/packages/client/gfx/input/` (trunk 90876505) | 24 spec files and 106 tests on the first game's frames |
| R76 | Delve's scaffold pack | `yard/games/delve/content/index.ts` (trunk 90876505) | The stand-in pack: five plain cards, a junk card, one enemy |
| R77 | The search probe | `docs/yard/delve/research/engine/probe-search.ts`, `probe-search.json`, `probe-search.test.ts` | Finding 10's measures and their population |
| R78 | T0's result | `yard/runs/delve/results/T0/r1/p0.json` (trunk 90876505) | The pack compiles, plays in the text game and passes `pnpm game --game delve` |

Counted claims, with methods: vocabulary members (finding 3; the `Count`
union at both commits, header); event kinds (finding 3); `NOIR` lines and
first-game imports (finding 5); client files naming first-game words (§2);
the fold's cases (finding 2); the search probe (finding 10 and §3: its
counts are read from each search's own plans and checked against its cap
flag, R77); the client's input tests (§6); the scaffold pack's size (§5).

## Belongs to one game

Terms from the first game were read in R9, R13 to R16 and R36. The others are
judged from general knowledge; no source was read for them in this file.

| Term | Whose | Use instead |
|---|---|---|
| The title "Minecraft" | Minecraft | delve's own title |
| Creeper (the green walker that explodes) | Minecraft | a creature of our own that bursts |
| Enderman, Ender Pearl, Ender Dragon, the End | Minecraft | our own tall thief, our own thrown token, our own final boss |
| Steve, Alex, Herobrine | Minecraft | our own hero and cast |
| The Nether, the Overworld | Minecraft | "the surface", "the deep", our own names for layers |
| Redstone | Minecraft | a signal wire, a trigger stone |
| Netherite, Elytra, Totem of Undying, Ghast, Blaze, Piglin, Warden, Sculk, Wither | Minecraft | our own metals, items and creatures |
| The wood, stone, iron, gold, diamond tool ladder in that order | Minecraft's signature | our own tiers and materials |
| The square 16-pixel block texture look, the nine-slot hotbar and the three-by-three crafting grid as an interface | Minecraft's look | our own style (T6) and our own interface |
| Its music and sounds | Minecraft | CC0 beds and synthesized effects [read R3 §7.6] |
| Eye of Cthulhu, Wall of Flesh, Moon Lord, the Guide | Terraria | our own bosses and cast |
| The Underdark | Dungeons & Dragons | "the deep" |
| Ironclad, Silent, Defect, Watcher, Neow, Demon Form, Ascension, the Spire, the Heart | Slay the Spire | our own heroes, cards and difficulty names |
| Vulnerable, Weak, Frail as a set of status names | Slay the Spire's signature | delve's own status words (X3) |
| Symbols boot, lens, lips, key, book; cases, steps, beats, held symbols, Hunch, the Floor, the spend | Four Dollars | nothing: the case track is not delve's |
| Drunk, drink, a miss, dead symbols, Paired, Both, Pocket | Four Dollars | nothing; delve's risk resource is its own |
| Grit, Exposed, Shaken, Bleeding | Four Dollars' names | the same behaviours under delve's words: strength, takes more, deals less, damage over time |
| Habit, Junk, Bruise, Hangover, Chalked Palm | Four Dollars | "power", "curse" in the wiki's glossary; delve's own names on cards |
| Leads, walking the beat, off duty, the Fence, the office | Four Dollars | delve's own places and verbs |
| Augie, Dot, the Ragman, Harrow, the rival meter | Four Dollars | delve's own cast and world |
