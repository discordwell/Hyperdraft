# T7 r1 p0, unit-6-frames: the frames unit

The unit "frames" of the architect's plan (`run/results/T7/r1/p0/architect.md`). Paths, all under
`yard/games/pelagic/client/`: `facts.tsx`, `beats.tsx`, and the tests `test/facts.test.tsx`, `test/beats.test.tsx`,
`test/frames.test.tsx`, `test/frame-claims.test.tsx`, `test/sweep-sample.test.tsx`, `test/unclaimed.test.tsx` and
`test/tips.test.tsx`. Notes: `run/notes/T7-r1p0-unit-6-frames.md`.

## Done

### `facts.tsx`: `facts`

- `truth` gives every number a page marks. It covers:
  - the plates' `hero.hp`, `.maxHp` and `.block`, and each foe's `e<uid>.hp`, `.maxHp` and `.block`;
  - `hp`, `gold`, `deck`, `left-behind` and `rest-heal`;
  - the piles (`draw`, `discard`) and `choice-left`;
  - every fight number the page draws, read from the fall's own view (`mech.fall`, `mech.ink`): `fall`, `putDown`,
    `bold`, `manaNow`, `mana:<c>`, `sources:<c>`, `handLimit`, `bitePrice`, `inks`, `f<id>:power`, `f<id>:toughness`,
    `e<uid>:hp` and `grown`.
- The outcome strip's two numbers are not in `truth` (`FORECAST`; see Decisions).
- `where` places each card of a fight once: the hand, the spent pile, and a card out of the fight. A card out of the
  fight goes to the floor (a follower's card), to the sources (a laid source), or to `exhausted`.
- `figures` gives:
  - Maren's statuses;
  - each follower's New and Rested;
  - each foe's statuses and intent, as the chips the fight draws (`heldChips`): a strike's number and times, Twice, the
    marks, Eat and Grow with their numbers, guard, and Call with how many come. A dark hunter's intent is unread.
- Also: `pending`, `scenes`, `staging` (Maren on the foes standing), `clockWords: []` and `reach: ["hand"]`.

### `facts.tsx`: `frames`

`frames.scripted()` gives 84 frames in 3.5 to 4.5 s. They are made once for each variant and cached. Every save is a
`PgState` made through the client's engine (`engine.pack.enter`, `engine.step`).

- **Title pages.** `title` (`compose:home`), `title-settings`, `new-run`, and `title-credits` when there are credits.
- **The introduction.** `intro`, `intro-2` and `intro-3`, each tagged `intro` and `intro-screen:<n>`.
- **A seeded run.** A fixed policy walks it with Maren made tough. Each frame draws her at her own health. The walk
  gives the first page of each kind it meets:
  - the board: `run-1` (`compose:run`), `run-2`, `run-3`, `run-gang` (`compose:gang`), `run-walked` and
    `run-keepsakes`;
  - the stops: `rest`, `unknown`, `study`, `shop`, `shop-removal` (`removal:open`), `reward`, `treasure`,
    `reward-relic`, `relic-taken` and `boss-relic`;
  - the fight:
    - `fight`, and `fight-map` and `fight-gang` (a drawer open over it);
    - `fight-played`, `fight-followers`, `fight-ring`, `fight-ink`, `fight-bite`, `fight-aim` (`aim:<uid>`) and
      `fight-scry`;
    - `fight-strike-light`, `-off` and `-lively`: END TURN with followers set to strike, held at its moment.
- **Endings.** `ending-won` and `ending-lost`.
- **Fights changed to show what the pack seldom deals.** `fight-hand-15`, `fight-statuses` and `fight-spend`.
- **Every case.** `encounter-<case>` for all 20 cases. A blow is staged at each motion level
  (`encounter-<case>-blow-<level>`, tagged `staging` and `moment:<key>`) on the first case of each act and on each boss.
  Carmine's opening hand holds no card aimed at a foe, so his blow is staged on the first turn that holds one.
- **Composed screens.** `compose-<name>` for `fight-blue`, `fight-sparks`, `fight-bottom`, `boss-broadbill`,
  `boss-glim` and `boss-carmine`. Each is played on until two followers stand.
- `frames.place` sends the page's own messages: `aim:<uid>`, `scene:<n>` and `removal:open`.

### `beats.tsx`: `cues`

- **Attacks wind up before their hit.** Every attack is set on the cue before the first hit it is owed, so the replay
  holds that cue while the figure winds up.
  - Maren's play is her pose (the card's art slug), then a blow at the foes the play strikes. Nip's hit is not an
    attack in core, and it counts.
  - A foe's act moves the light to it, then gives a bite at Maren and at each follower that guards her.
  - Each follower that strikes at the turn's end winds up on its own cue, one after another, and bites the hunter or the
    kin that blocks it. The fall tells a strike after its hit and a kin's block before it, and the wind-up is placed by
    each.
- **A guarded strike lands on the follower.** The hit goes on the follower with what it took (`mech fall guard`), and on
  Maren only what got past it.
- **Nothing pops in or out.**
  - A follower joins from Maren's side (`mech fall join`), and a kin arrives from the foes' side (`arrived`).
  - A follower whose death sinks goes under (`mech fall sink`). A foe falls or flees.
- **Cards fly once.** A played card flies from the hand to where it settles: the floor, the sources or the spent pile.
  A follower waiting on its join's look (Whisk) flies to the floor at once.
- **Other beats.** Statuses, heals, Block, the turn and the cuts are the template's.

### Tests

| file | tests | result |
|---|---|---|
| `test/frames.test.tsx` | 10 | pass |
| `test/beats.test.tsx` | 6 | pass |
| `test/facts.test.tsx` | 9 | 8 pass. One fails on `fight.tsx` (Open 1). |
| `test/unclaimed.test.tsx` | 2 | pass |
| `test/frame-claims.test.tsx` | 2 | pass |
| `test/sweep-sample.test.tsx` | 1 | pass |
| `test/tips.test.tsx` | 3 | 2 pass. One fails on `fight.tsx` (Open 2). |

- **`frames.test.tsx`.** It holds:
  - each id once;
  - each screen of the introduction in order;
  - every `COMPOSED` name once, each fight at its depth and each boss's fight with that boss;
  - every case;
  - `fight` and `fight-hand-15`, and the spend step open on `fight-spend`;
  - every moment's key legal on its save, with a hit landing when it is pressed;
  - a staged blow at every depth and on every boss;
  - both endings;
  - `place`.
- **`beats.test.tsx`.** It lays real steps out on the shell's own timeline (`layoutReplay`) over every case's fight,
  played on, and holds that:
  - every attack is on a cue before its first hit, and every hit it is owed lands;
  - the blow's cue lasts until the hit lands;
  - the strikers wind up one by one and bite;
  - a guarded strike lands on the follower and not on Maren;
  - every figure that comes in arrives from its side, and every one that goes is defeated;
  - a played card flies once from the hand to the floor or the sources.
- **`facts.test.tsx`.** It draws every scripted frame (`renderFrame`) and holds that:
  - every marked number is in `truth` and equal to it;
  - the outcome strip's numbers are the engine's forecast, under END TURN's claim where the page makes one;
  - every figure's statuses and intent chips are drawn as held, on every fight;
  - `where` places each card once, standing cards on the floor and the sources;
  - every card placed off the piles is drawn in its zone. This is `screen.installed-card-seen` at unit level.
- **The template's four tests**, made Pelagic's:
  - `frame-claims` plants a wrong claim of gold.
  - `unclaimed` reads the fight's hand plays, since Pelagic deals no choice from the hand.
  - `tips` and `sweep-sample` read Pelagic's frames as they are.

`tsc` is clean on `client/tsconfig.json` and on `client/test/tsconfig.json`.

## Decisions

1. **`where` places standing cards honestly.** A follower's card is placed on `floor` and a laid source's card on
   `sources`, as the plan says. Placing them at `exhausted` would pass `screen.installed-card-seen` without testing it.
   The page must draw them (Open 1).
2. **The outcome strip's numbers are left out of `truth`** (`FORECAST`).
   - With them in, every change of the draft changed a number that no claim on its control named: the Bite, the ink and
     each order. The sweep found 45 such controls on 33 frames, each a `page.says-unclaimed` fault.
   - The numbers are a forecast of END TURN, not the state. Where the forecast is sure, the strip draws them under END
     TURN's own claims, and the sweep holds those claims to the step.
   - The unit test still holds each number equal to the engine's forecast.
   - To overrule: put them back in `truth` and have `fight.tsx` draw a claim, from the engine, on each toggle and order.
3. **`ending-won` is built.**
   - The policy is no player. Even at 999 health it falls in act 3 (seed 1, `a3_first_frozen`, turn 40) to packs that
     eat and grow.
   - `ending-won` is the walk's last state before the end, with the run won (core `over`). Without it the won ending
     was never drawn. `frames.test.tsx` "draws both endings" holds this.
   - To overrule: let the walk play on a stronger policy or a seed it wins.
4. **Blows are staged on the first case of each act and on each boss** (18 frames), not on all 20 cases (60 frames).
   This keeps the loop's frame count down on a slow machine (LN2090). Every case still has its fight frame.
5. **Swings.** The fish on both sides bite (`bite`: a hop in and a snap), and Maren strikes a `blow`. A follower weighs
   `small`, as `sceneOf` stands it.
6. **Where the compose tags go.** `compose:home` is on the title, `compose:run` on act 1's board, and `compose:gang` on
   the board with the Gang drawer open. The fights and the bosses have frames of their own.

## For the integrator and the fight unit

Open items 1 to 3 are each a change to `client/fight.tsx`, a path of the fight unit. Item 4 is a change to
`client/vitest.config.ts`.

## Open

1. **`screen.installed-card-seen` (gate) fails on every fight where a follower or a source stands**: 61 cards on 13
   frames.
   - `fight.tsx` draws the followers (`FollowerAnchor`) and the sources (`SourceToken`) with no `data-card-uid` and no
     `data-card-zone`.
   - The fix: give each follower's anchor `data-card-uid={f.card}` and `data-card-zone={ZONE.floor}`, and each source
     token `data-card-uid={s.card}` and `data-card-zone={ZONE.sources}`.
   - `facts.test.tsx` "is drawn: every card placed off the hand and the piles is drawn in its zone" fails until then.
2. **`screen.tip-every-control` (gate): END TURN has no tooltip while a scry is open** (`fight-scry`, every size).
   - With no END TURN legal, the `ActionButton` has no key and no reason.
   - `tips.test.tsx` fails on it.
3. **`page.says-true` (gate): one press of the scry has no claim.** On `fight-scry`, "Scry: keep nothing; discard Nip"
   changes `draw` from 1 to 0, and its press names no claim (`page.says-unclaimed`).
   - A `costs` claim of `draw` 1 on that press would hold.

4. **The client's `vitest.config.ts` does not resolve `three`.**
   - `table.tsx` now imports the look's skin, and the skin imports `three` (`games/pelagic/skin/places.ts`). Only the
     shell installs `three`.
   - So, with the client's own config, every client test that imports `table.tsx` fails to load. That includes this
     unit's `frames`, `beats` and `facts` tests.
   - The fix: alias `three` to the shell's copy, as `games/pelagic/art/vitest.config.ts` does. The config is not this
     unit's path.
   - The results above were run with that alias, from a config in the seat's scratch folder.

## Left

- Nothing of the unit's list is left unbuilt.
