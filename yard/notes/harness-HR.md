# HR: a game not won by killing, a map's counts, a scene and a fan on screen, a job you hear end (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." What a new game now gets:

- **Fights won without a kill.** Foes can stay put when their health runs out, still showing their next move,
  until the game's own rule takes them. A press can cage several at once, and the last cage wins the fight. The log,
  the text game and the screen all say "is caged" in the game's own words, and a save keeps the cages.
- **Cards that speak to the game's own rule.** A card can carry a number that grows with something the game counts,
  and it can name the foe it was aimed at. Where every card is free, a game can keep a played card out of a
  reshuffle, so no card is played twice in one turn.
- **A floor holds the rooms you ask for.** For example, "three hard rooms a floor, each reachable more than one way"
  holds on every map. Rules no map can meet fail before anyone plays. The strong player's route planner now counts
  a hard room walked past that comes back at the boss.
- **On screen**: a row's scene plays as the run reaches it. The map marks a hard room walked past, the bar counts
  them, and the boss shows how many more wait there. A relic is offered as a picture with its name, with LEAVE beside
  it. A hand of fifteen fans and fits a small screen. Figures too small to read fail a check.
- **Your play read back in nine lines**, not 552 words. The three lines I checked by hand against your five runs are
  true.
- **The session hears when a long job ends**, with the job's last lines and what to run next.
- **The second game's words**: "its fight is already won", and "Blow does nothing now: you have the shield that takes
  the King's first blow".

Not yet for you: a Rest room that offers a rest or a study, one or the other. And the growth measure can misread a
game like the Beast's unless the game's rule values a cage above the full room that walks in after it. That is
written down for the Beast's next stage, but no check holds it yet.

Branch `yard-hr-a`, with `yard-hr-b`, `yard-hr-c` and the trunk merged. The builders' reports are `harness-HR-a.md`,
`harness-HR-b.md` and `harness-HR-c.md`; the check's is `harness-HR-check.md`.

## The asks to the harness

Answered, each in the words its answer carries (the commands below write them):

- **beast T3-caged** (f78c0eca1): a module removes foes as caged, alone or as one batch before one settle; the batch's
  wave comes in after it, the last cage wins at every tier, a defeat trigger fires once for each, and the log, the
  text game and the view say the game's word for it.
- **beast T3-zero-say** (f78c0eca1): `Mechanic.atZero: "stays"` keeps a foe at 0 on the board, showing its intent and
  aimed at by nothing, until its module removes it.
- **beast T3-card-mech** (f78c0eca1, 775e43dec): `{ op: "mech", id, ev, n, target? }` is allowed on a card, done by its
  module's `cardOp`, worded from its data, and read by the scaling measure and both scaling gates by either module's
  statement.
- **beast T3-card-aim** (f78c0eca1): the module hears the foe a card was aimed at, and null for a card aimed at no one.
- **beast T3-plan-about** (f78c0eca1): `endTurnPlan`'s module events keep `about`.
- **beast T3-played-out** (f78c0eca1): `Tuning.playedStaysOut` keeps a card played this turn out of a mid-turn
  shuffle.
- **beast T3-routes-shape** (d6967fb5f, 2c4f955b4): under stress a game whose foes stay at 0 keeps each foe's health
  and refills its rooms as they clear. The module states `atZero`, lowers health through damage, states `scales`, and
  prices a removal above the room it brings in, and its own kept state, in `value`.
- **beast T3-routes-size** (d6967fb5f): where the hand grows with the deck, each deck is read against a base of its
  own size.
- **beast T3-hand-fan** (3aa89cf92, 4da2bc91b, f8bf62cc6): past what fits side by side the hand fans by its cards'
  spines, the whole card shows when pointed at, focused or touched, and the text game lists every card of such a hand.
- **delve T5-chassis-words-r6** (7c8d0c516): a lead gone for a fight won says "its fight is already won", and a move a
  held piece stops is named with what stops it.
- **delve T5-moves-first-turn** (7c8d0c516): `Content.firstMoveShown` marks a repeating foe's first move before it
  moves; the lane sets it with its own test.
- **delve T3-lock-sandbox** (fd72a3717): the lock writes the fast cores it reads into its folder, and a sandbox reads
  them or refuses, naming YARD_LOCK_SLOTS.
- **delve T3-filler-partners** (d6967fb5f): filler stays the pool's own cards on purpose, and the verdict no longer
  turns on one draw, because each hand is read on fights of its own.

Not answered, left open:

- **beast T3-map-rules**: its parts (1), (3) and (4) are built, but (2), a stop that offers rest or study, one or the
  other, is not. It needs a stop that waits on the player's choice, its two actions, the planner's score for it and
  its screen.
- **delve LN70-holder**: harness unit HQ's, not on the trunk yet.
- **delve T3-greedy-turn**, **T3-rides-by-damage**, **T3-routes-tier**: not built in this unit.

## Built with no ask

- **A kind's count on a floor** (`MapRules.counts`, 97f4159dd), and **the planner counting what a route walks past**
  (462c293f6). These were HP's "Not built".
- **The routes measure**: each filler hand is read on fights of its own, and a partner is taken only on a gain that
  holds (d6967fb5f). These were HP's "Still not held".
- **On screen** (60f8ea213, 3aa89cf92, 4da2bc91b, 41268009b, 17f4a823c):
  - a row's scene, with the check `screen.scene-shown`;
  - what a route left behind, with a new plant for `screen.map-shows-ahead`;
  - a relic offered;
  - figures too small, with the check `screen.figure-size`;
  - eight template problems a new game's slice ran into.
- **The runner** (420826e1a, f1b90c132, 010da3c18, 9e4ee3bbd):
  - `pnpm yard wait`;
  - the gate `mechanic.scales-said`, which reads each scaling card's statement against its own words;
  - the balance read's first screen of at most twelve lines;
  - a note that must say whose it is.
- **At the check** (`harness-HR-check.md`, defects 1 to 7):
  - the scaling gates read the third game's kind of card;
  - the map key keeps Unknown's own glyph;
  - a fight with no step no longer crashes when soured;
  - the trace gate runs on any game;
  - a caging game's room line says its own verb (`Words.beat`);
  - `yard wait` tells the session to advance before waiting again;
  - the intake suite's two tests that failed at the trunk once the ledger held a real LN90 pass again (the trunk's
    own fix kept at the merge).

## Not built

- A Rest room of rest or study, one or the other (above).
- A stress refill that brings one in for each thing taken, so that a module priced at a foe's health does not stall
  the growth measure. The requirement is written in `docs/yard/harness/X4-contract.md`, but no check reads it.
- A check that a growing card's words say it grows. `mechanic.scales-said` reads only what the words do say.
- `stack.second-use`, the band L26 waits on.
- A way to mark a late note already written as the owner's as the maintainer's. The Beast's late notes still hold
  HP's two steps as the owner's.

## What each live game's lanes or client must change

Briefs are made at each launch, so a stage launched after the merge is told all of this. The second game's T3 round 6
keeps the brief it started with.

- **The Beast** (T3 done, T4 ready; then T5, T7, A1):
  - **T4** writes its modules on the new members. The worked example is `yard/packages/sim/test/contract/herd.ts`,
    and `docs/yard/harness/X4-contract.md` "What HR-A added" lists them all:
    - `atZero: "stays"` on the pen;
    - one `defeatEnemies(es, cell, "caged")` for each press;
    - `about: { foe }` on its events;
    - cards with `mech` operations and `target: { sel: "chosen" }`;
    - `cardOp`, `scales` and `value` on both modules;
    - `Words.caged` and `Words.beat`;
    - `playedStaysOut: true`;
    - the plan's `scalesSaid`, which T4's new gate `mechanic.scales-said` reads.
  - **A1** writes `counts: { hard: { least: 3, most: 3, ways: 2 } }` beside the hard rooms' `passed` flags. The worked
    example is `yard/games/stub-map/content/plan.ts`.
  - **T7** copies the template, which now draws the row's scenes, the marks, the relic offer and the fan. It gives
    its own glyphs for the marks (`MARKS` in `grid.tsx`), its relic and scene pictures, and draws the caged from
    `observation.screen.caged` so a save shows the cages. It meets `screen.scene-shown` and `screen.figure-size`.
- **The second game** (T3 round 6 running; T4 next):
  - **T4** meets `mechanic.scales-said`, which fails `scales-unsaid` until its plan gives `scalesSaid`. Today's cards
    pass with the words in `harness-HR-c.md` section 2, but its T3 round 6 may change them.
  - **T4** also sets `firstMoveShown: true` in `games/delve/content/index.ts`, with `games/delve/test/course.test.ts`'s
    unlit case changed to the first move marked on the opening turn.
  - **T7** meets the two new screen gates.
- **Her Mark**: nothing. Its trace, text, wiki and play are the same.

## The commands, on the trunk after the merge

From the trunk checkout's `yard/` folder, in this order, one command a line. Each is safe to run twice: the second
run changes nothing (the merge says "Already up to date", an answered ask stays answered as written, and a late note
written again to the same stage in the same words is the one already there). The answers and notes were run twice
on a copy of the trunk's runs (`harness-HR-check.md`).

The merge, then its two checks (typecheck is clean but `games/delve/client` and its test, as at the trunk; the ledger
prints `ok`):

- `git fetch origin`
- `git merge --no-ff origin/yard-hr-a`
- `pnpm typecheck`
- `pnpm yard ledger check`

The answers:

- `pnpm yard ask --game beast --answer T3-caged --by harness --how "a module removes foes as caged, alone or as one batch before one settle (defeatEnemy, defeatEnemies(es, uids, 'caged')): the batch's wave comes in after it, the last cage wins at every tier, a defeat trigger fires once for each, and the log, the text game and the view say the game's word (Words.caged; the defeated event's caged, defeatHow, EncounterView.caged, View.encounter.caged; docs/yard/harness/X4-contract.md; worked example packages/sim/test/contract/herd.ts; HR-A f78c0eca1)"`
- `pnpm yard ask --game beast --answer T3-zero-say --by harness --how "Mechanic.atZero: 'stays' on the defining module keeps a foe at 0 on the board, showing its intent and aimed at by nothing, until its module removes it; settle, the legal targets, cannotPlay, the if-cleared probe, the simple bot, the turn search and the fight log read it (docs/yard/harness/X4-contract.md; HR-A f78c0eca1)"`
- `pnpm yard ask --game beast --answer T3-card-mech --by harness --how "{ op: 'mech', id, ev, n: Amount, target? } is allowed on a card, done by its module's cardOp.apply and worded by cardOp.text from its data, a risk module's under L62; the scaling measure, mechanic.scales and mechanic.scales-said read such a card by either module's statement (docs/yard/harness/X4-contract.md; HR-A f78c0eca1, HR check 775e43dec)"`
- `pnpm yard ask --game beast --answer T3-card-aim --by harness --how "cardOp.apply hears the foe a card was aimed at while it stands, and null for a card aimed at no one; target: { sel: 'chosen' } on the operation makes a card aimed (HR-A f78c0eca1)"`
- `pnpm yard ask --game beast --answer T3-plan-about --by harness --how "endTurnPlan's module events keep about, as the log's do (core plan.ts; HR-A f78c0eca1)"`
- `pnpm yard ask --game beast --answer T3-played-out --by harness --how "Tuning.playedStaysOut: true keeps a card played this turn out of a mid-turn shuffle until the turn ends (core engine/zones.ts; HR-A f78c0eca1)"`
- `pnpm yard ask --game beast --answer T3-routes-shape --by harness --how "under stress a game whose foes stay at 0 keeps each foe's health and refills its rooms as they clear, 30 times (discover shape.ts); the module states atZero, lowers health through damage or loseHp, states scales, and in value prices a removal above the room it brings in and its own kept state, or the lab's player stalls the room (docs/yard/harness/X4-contract.md, What the routes measure needs; HR-A d6967fb5f, HR check 2c4f955b4)"`
- `pnpm yard ask --game beast --answer T3-routes-size --by harness --how "where a fight's first hand grows with the deck, each deck is read against a base of its own size (drawGrowsWithDeck, discover routes.ts; HR-A d6967fb5f)"`
- `pnpm yard ask --game beast --answer T3-hand-fan --by harness --how "past what fits side by side the hand fans by its cards' spines (cost and glyph, no word, at least 32 px), the whole card shows over the row when pointed at, focused or touched, a second touch plays it, and the text game lists every card of such a hand with its words (packages/shell/src/ui/hand.ts handRow, ui/card/Card.tsx; harness/scaffold/client/fight.tsx; gfx/input/hand.spec.ts at 1024 by 768 and 1440 by 900; HR-B 3aa89cf92 4da2bc91b f8bf62cc6)"`
- `pnpm yard ask --game delve --answer T5-chassis-words-r6 --by harness --how "a lead gone for a fight won says its fight is already won in the game's words, and a move a held piece stops is named with what stops it, never quoted whole: Blow does nothing now: you have the shield that takes the King's first blow (protocol narrate.ts, text.ts; core plan.ts IntentView.heldBy; HR-A 7c8d0c516)"`
- `pnpm yard ask --game delve --answer T5-moves-first-turn --by harness --how "Content.firstMoveShown: true marks a repeating foe's first move before it moves, read or not; the lane sets it with course.test.ts's unlit case (core observe.ts; HR-A 7c8d0c516)"`
- `pnpm yard ask --game delve --answer T3-lock-sandbox --by harness --how "the lock writes the fast cores it reads into its folder (fast-cores), and a sandbox that cannot run sysctl reads them or refuses, naming YARD_LOCK_SLOTS, never every core (packages/lock/src/index.ts countFastCores; HR-A fd72a3717)"`
- `pnpm yard ask --game delve --answer T3-filler-partners --by harness --how "filler stays the pool's own cards on purpose, as a scaler they start is pool-fed; the verdict no longer turns on one draw: hands pooled, and each hand read on fights of its own (discover routes.ts; HR-A d6967fb5f)"`

The notes, each to the stage that does it:

- `pnpm yard note --game beast --by maintainer --placed T4 "The core now holds what T3 asked of it (docs/yard/harness/X4-contract.md, What HR-A added; worked example yard/packages/sim/test/contract/herd.ts): write the pen with atZero stays and one defeatEnemies(es, cell, 'caged') a press, cards with mech operations and their targets, cardOp, scales and value on both modules, the words caged and beat, playedStaysOut, and the plan's scalesSaid; price a cage in value above the full room that walks in after it, or the growth measure's player never shuts the last door."`
- `pnpm yard note --game beast --by maintainer --placed A1 "Write the map's hard rooms as a count, counts: { hard: { least: 3, most: 3, ways: 2 } } beside each hard case's passed flag (worked example yard/games/stub-map/content/plan.ts); content.map-made fails a count no map can meet."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The client template now draws a row's scene, the marks of a room walked past, a relic offered and a fanned hand (yard/notes/harness-X5.md step 6): keep each when you replace its part, give the marks your own glyphs (MARKS in grid.tsx), and draw the caged from observation.screen.caged so a save shows the cages."`
- `pnpm yard note --game delve --by maintainer --placed T4 "Set firstMoveShown: true in games/delve/content/index.ts with games/delve/test/course.test.ts's unlit case changed to the first move marked on the opening turn (ask T5-moves-first-turn), and give the plan's scalesSaid for mechanic.scales-said, read off the cards as they stand after T3 round 6."`

Then the first game's loop, and the two live games on as usual (the next launches carry the new lines):

- `pnpm game --workers 2`
- `pnpm yard advance --game beast`
- `pnpm yard advance --game delve`
