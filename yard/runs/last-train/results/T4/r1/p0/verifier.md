# T4 r1 p0 verifier: the train and the ash in text, checked

The lane is `yard-trunk-lanes/last-train/gameplay` at `08f31748a` (branch `yard/last-train/T4`, tree clean). Every path
below is from that lane's root unless it names `run/`. I changed nothing in the lane. Every break was made in a copy
of the lane's `yard/` folder in this seat's scratch folder (`pnpm yard stage scratch T4 --game last-train --round r1
--part p0 --seat verifier`), each restored before the next.

## Result

- `pnpm yard check --stage T4 --game last-train` at `08f31748a`: all ten pass, as the integrator says.
  `content.map-made` passes on nothing ("the run has no map"). The chart is A1's (the architect's decision).
- The game's fast tests: 23 files, 365 tests pass. `test/game.soak.test.ts`: 11 pass in 178 s at a load of 42.
- **99 deliberate breaks of the real code** (not the planted copies the "break:" tests use). Each ran against the game's
  fast tests and the gate. 92 were caught. 2 are equivalent to the code: M21 (a knocked-loose card sent to the hook
  is dropped into the discard pile by `settleFoes` in any fight with no hook car) and M100 (no card both makes Heat and
  hears it). **5 passed every test and the gate** (Found 2 to 5 and 8).
- The gate itself caught 5 breaks: a Cinder that stays past the fight and a `grow` in one order (`mechanic.contract`),
  `scalesSaid` missing "double your Heat" (`mechanic.scales-said`), `oneWay` dropped (`content.board-ways`), and the
  ash taking Heat (the engine's L62 comparison, which threw inside `content.board-ways`).
- Every promise but 15 and 24 has a break of the real code that its named example catches. I made no real-code break
  for promise 15. Its scan's planted break is in `test/game.test.ts`. Breaks caught, by promise: 1 (M10, M11, M52, M61), 2
  (M82, M84), 3 (M08, M09), 4 (M81, M85), 5 (M03, M54), 6 (M01, M02), 7 (M06, M07), 8 (M13, M14, M83), 9 (M04, M05,
  M12), 10 (M15, M16, M17, M18, M80, M109), 11 (M68), 12 (M19, M20, M73, M96), 13 (M22, M86), 14 (M30, M31, M33 to
  M36, M90 to M93), 16 (M49), 17 (M71), 18 (M38, M57, M79, M110), 19 (M24, M74, M87), 20 (M25), 21 (M26, M88), 22
  (M27), 23 (M28, M89), 24 (M29, the price only).
- Through the engine: felling the Company Town with two models standing ends the fight (the reward screen follows).
  Section 9 replays card for card. The Drovers' intent is hidden until hit and shows after a played Headbutt.

## Found

1. **The text game never offers a lay** (worst 3, LN214). The fight's action list, on the screen and in `--json`,
   holds the plays, "End turn" and, once a car stands, "End turn and highball". `payload.ts` `whistleMenu` (line 171)
   lists only those. A lay works only when typed as "End turn: lay Headbutt #5 on flatcar 1", and no line of any
   screen says so. Seed 3, turn 1: actions 1 to 6 are five plays and "End turn". The JSON agent sees the same six
   keys. A person or an agent playing the text game never finds the defining mechanic. No fight is stuck: playing
   and ending the turn still go on.
2. **Dining Car's energy from the opening draw is untested** (worst 2, LN217, promise 14). Deleting the hearing in
   `mechanics/train/index.ts` line 149 (`if (s.turn.drawn >= 3) hear(ctx, "thirdDraw", null)`) passes all 365 tests
   and the gate (M32). Promise 14's Dining Car example (`test/acts.test.ts` line 97) plants `turn.drawn = 2` and draws
   through a Mail Car. A hand of three or more never leaves that state, so the example covers a path the game reaches
   only on a thin deck. It misses the path the game takes every turn.
3. **Bellows' "the car ahead" is untested** (worst 2, its words, `mechanic.scales-said`'s count). Reading the car
   behind (`acts.ts` line 350) passes every test (M98). The one Bellows example (`test/acts.test.ts` line 291) puts a
   Coal Shovel ahead and a Stoker's Pride behind. Stoker's Pride hears the Shovel and makes Heat before Bellows fires,
   so both readings give the same 4 Heat.
4. **Flywheel's coupled "this run" is untested** (worst 2, its words). Reading this turn's repeat fires (`acts.ts`
   line 235) passes every test (M77). The two counts differ in a highball and in a coupling's first fire. No example
   puts a Flywheel in either.
5. **Promise 24 is half built and half shown** (worst 2, L52-examples, LN286). The promise says "and the card is gone
   for the run". No code takes the card: `runstate.ts` `offerPrice` (line 105) returns a price. The example's title
   rewrites the promise as "by its rarity" (`test/runstate.test.ts` line 88) and checks the price only.
   `engine.promise-examples` passes on the name. The rules text the player reads ("train.offer") says the card is
   gone.
6. **The Company Town's screen states the wrong win** (worst 2, promise 20, 10.2). With two models standing the
   screen says "Beat the 3 standing to win the fight." Felling the Town alone ends it. That choice is the fight's
   whole question ("scrap this model ... or go for the Town"). The goal line is core's count of the foes standing.
7. **Two hits on "your rear car" in one enemy turn take two cars, and one is shown** (worst 2, 3.7). Two Heelers' Nip
   the Heels (9 each, "on your rear car") against Armour Plate on flatcar 1 and Brace on flatcar 2 at Block 5:
   `turn.named` is `["2"]` and Armour Plate counts one car. Both cars are knocked loose: the second hit lands on the new
   rear car (`foes.ts` `flatcarNamed`, line 235, read at the hit). Daisy keeps 70. What the intent names is not what
   happens. The integrator fixed the same kind of fault for a boarder.
8. **Two fittings' numbers are untested** (worst 1). Pressure Gauge paying at two paints (`run.ts` line 106, M102)
   and Asbestos Gloves burning for 2 (`ash/tuning.ts` line 11, M103) pass every test. The Gauge's example uses three
   paints only. `ash.check` refuses Gloves above the burn but not equal to it.
9. **The hook and the Devil's Reach name a car that is not counted** (worst 1, Armour Plate's words, 3.7). The hook
   car's "hooks your rear car" and the Devil's "pulls off your car that hit hardest last run" add nothing to
   `turn.named`: `port.ts` `namesOf` reads only car flags and boardings (line 99). Armour Plate's words say "each car a
   foe's intent names". With no car hit last run, Reach takes the front car, and no words say so.
10. **Coupling Rod gives one extra fire, not two** (worst 1, a reading of LN217's words). A Rod between two cars swaps
    them and fires both. The car moved forward has then lost its own turn, so it fires once in the run. The test means
    this (`test/acts.test.ts`, "the shovel fired from the rod and had no turn of its own after"). 3.3 holds: each car
    fires once. Whether "Activate both" means two extra fires is the owner's reading.
11. **Few cow puns in the probe's names** (worst 1, LN211). The 30 cards and 15 fittings hold two puns (Headbutt,
    Cowcatcher). The foes and moves add Point of Udder, Bull Rush, The Steerworks and Over the Moon. A3's pool carries
    the rest.
12. **Cut Loose is free energy on an empty train** (worst 1, tuning). Cost 0: "Uncouple your rearmost car to your hand
    and gain 1 energy" (2 at tier 1). The energy comes with no car to uncouple. This is a draft number for T5.
13. **The coupling's line names no card** (worst 1). The text game says "A card couples on flatcar 1."

For the harness, one line: the ash taking 1 Heat only while Heat is above 0 passed `mechanic.contract`'s own L62
probe. The probe plays decks that make no Heat. The engine's comparison caught it in `content.board-ways`.

Known and left as the integrator reported, not repeated as findings: the harness's drafter takes no train card
(`policy.ts` `firedByModule`); `content.counts-explained` fails five counts (ask `T4-counts-reading`); the Company
Town at 120 health; the searching player and the hook; the foes' tell lines never emitted; `afterDraw` unknown to the
harness's contract page (ask `T4-after-draw`).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| M21 and M100 are equivalent breaks, not findings | Report them | M21: `settleFoes` drops `s.hook` whenever no hook car stands, so the "hook" is the discard pile outside the Hangman's fight. M100: no card both makes Heat and hears `carHeat` | Re-run them with a Hangman fight or a card that does both |
| Found 1 is worst 3, not 4 | 4, as a control with no way on | A typed lay works and every fight can still be played and ended | Raise it in the result |
| Found 10 is a reading for the owner, not a defect | A defect against "Activate both" | 3.3's "each car fires once" holds, and the unit's test states the behaviour | The owner's word on LN217 |
| Breaks were made in a scratch copy of the lane's `yard/` folder | In the lane's tree | The brief: a verifier changes no code, and the lane's tree is the stage's work | none needed |

## Late notes

As `run/late-notes.md` stood at my last read: 39 rows, LN209 to LN225, LN275 to LN280, LN284 to LN290, LN304, LN305 and
LN307 to LN313. Each row's handling is in the result's `late_notes`.

## Done

- Read the brief, `worker.md`, the late notes, the mechanic synthesis whole, `yard/notes/harness-X4.md`, the architect's
  and integrator's reports, and the code of both modules, the payload, the foes and the probe pack.
- Ran the gate, the fast tests and the soak file at the head.
- Ran 99 breaks of the real code against the tests and the gate.
- Played the text game and probed the engine on the Town, the Drovers, the Hangman, the Devil and the Heelers.

## Open, worst first

Every finding above is open. I fix nothing. Found 1 is the worst. Then Found 2 to 7, then 8 to 13.

## Not done

- No confirm seeds. Dev seeds only.
- No break run through the soak file. Promise 18's planted states and the turn cap were read only at the head.
- The forks' arms were read in `bible/forks.json`, not played.
