# T4 r1 p0, unit `fall-hunt`: the hunt

Paths written: `yard/games/pelagic/mechanics/fall/foes.ts`, `yard/games/pelagic/test/helpers/foes.ts`,
`yard/games/pelagic/test/foes.test.ts`. Notes: `run/notes/T4-r1p0-unit-4-fall-hunt.md`.

## What the hunt does now

`mechanics/fall/foes.ts` builds each `FoeEv` and `HitFlag` as `mechanics/types.ts` words them.

- **Eat** (`fallEnemyOp`) takes up to n from the fall in the hunt's turn (`takeOut`). Each bite makes a kin +1/+1. Its
  Grown rises, which adds to its power and strikes. Its health and most health each rise by 1, because a kin's
  toughness is its health on the chassis. Its wounds stay as they were, and nothing reads as a heal. Each bite gives
  the hunter 1 Grown (the `hitBonus` status and `s.grown`), so the strike its intent shows is the strike that lands.
  Under F4's other arm (`hunterFeed.form` "heals") the hunter mends instead, through `healEnemy`.
- **Grow** adds n to the hunter's Grown. **Guard** does nothing in the hunt's turn. In her turn, the block rule reads it
  from the shown intent (round.ts `showsGuard`).
- **Blot**: on an inked turn the hunt does not eat. **Hollow Stone**: the hunt's Eats take `huntTimes` times as much under
  F14's built arm (`keepsPlace` "cost"). Under "free" they take as written. Both read `fallKeepsakes` when each Eat
  lands.
- **Hit words** (`fallHitWords`) use the terms' names: Through, Beckon, Gape, At glow. On a fight's intent, an At glow
  strike on an unlit floor reads "At glow: misses unless the floor glows". What each word does is block.ts's
  (`fallBeforeBlock`, fall-round).
- **`fallIntentHidden`** hides a dark foe's strike until the floor glows (promise 24). Glowing is read when the intent is
  shown, so a source laid this round shows the number at once. Nothing else is hidden.
- **`fallComing`** counts the kin that the Calls now shown will bring, with each Call's `upTo` counted against the kin
  already standing. **`fallFellToWin`** names the hunter.
- **`drawHunt(es, s)`** is a new export. `fallTurnStart` calls it last (fall-round wired it in turn.ts). When the fall is
  empty, a foe that shows an Eat shows its next act instead. It skips at most as many times as its pattern has acts.
  Under F1's `rival` arm it calls `rivalIntents` and shows the hunter's pattern action whose effect is that play.
- **`foesCheck`** (in `fall.check`) refuses each of these:
  - a foe with no `mech.fall`, or one that does not parse (`fall.foe`);
  - a kin whose strike is not its power (`fall.kin-strike`);
  - an unknown hit word (`fall.hit-word`);
  - an Eat or Grow that is not a whole number from 1, a Grow on a kin, or a Guard on a hunter (`fall.foe-op`);
  - a Call of a foe that is not a kin, or a Call with no limit of the floor (`fall.call`);
  - any `mend` (`fall.heal`): this is promise 8's scan of the pack for a heal inside a fight;
  - a fight whose foes do not hold exactly one hunter (`fall.hunter`).

`test/helpers/foes.ts` gives one test foe for each event and each hit word. It also gives a dark hunter and a wall of
six Guard kin, each in a fight of its own, joined to the fixture by `withTestFoes`. fall-round's block, round, turn and
payload tests use these foes too.

## Promises and breaks

- **Promise 8**: example `huntEatsAfterYou(game)`. The eater's fight opens on 6 in the fall, with the hunter already
  wounded by 8. After her empty turn the fall is 1. The hunter is Grown 3 and shows its Strike 2 as 5. The kin is
  Grown 2 and 3/4. The hunter's health has not moved, and no foe's health event rises. A Grow 2 makes the grower show
  4. Beside it are three more tests: the Grown strike lands as shown (8 taken on turn 2); a kin's size counts each bite
  once (3/4 is 7); and `foesCheck` refuses a foe that mends.
- **Break (8)**: a hunter that heals. The F4 arm `hunterFeed: heals` runs the same example and fails one of its checks.
  This is caught by promise 8's example.
- **Promise 24**: example `darkShowsAtGlow(game)`. The dark hunter's Strike 3 is hidden. A Glow source is laid, and the
  strike shows 3. The dark hunter's Eat is not hidden, and neither is a strike of a hunter that is not dark.
- **Break (24)**: a hidden number on a lit floor. A planted `intentHidden` that ignores Glowing runs the same example and
  fails. This is caught by promise 24's example.
- **Promise 25**: four planted states, each played out by the searching player (`makeBot(game, { bot: "t2" })`) to the
  fight's end within the test's own bound of 30 turns:
  - a wall of six Guard kin before a hunter at 3 (the Bite);
  - a fall of 10 under an Eat 4, with two fry (her side eats first);
  - a Strike 6 hunter alone on an empty floor (ink);
  - a hunter Bold three times (a strike or the Bite).

  Each one expects a win.

Each break first runs the example on the clean game. It then calls the fixture's `failsItsCheck`, which passes only
when an `expect` fails, so a throw from a stub cannot pass a break.

## Checks run

- `npx tsc -p games/pelagic --noEmit`: clean.
- `npx vitest run games/pelagic/test/foes.test.ts` in the lane: 5 pass (the `foesCheck` tests and the intent words). The
  other 19 throw on `fallRunInit`, fall-run's stub, which every fight's `initialRun` calls.
- Run in scratch on a copy of the fixture with stand-ins for fall-run, fall-value's observe and value, fall-words, the
  counts, and no ink: 19 of 24 pass, including promises 8 and 24 and both breaks. Promise 25's four fail there only
  because the searching player has no value (fall-value) and there is no ink. Blot fails because there is no ink.
- A scratch probe by hand of promise 25's states: three Bites fell the walled hunter (her health 60, 56, 51). In the
  full fall, two fry eat 2 each before the hunt eats 4 (10, 6, 2). So the states have the answers the promise names.
- `pnpm yard check --stage T4 --game pelagic`: promises 8, 24 and 25 have examples. The check still fails on two gates
  that belong to other units: `engine.promise-examples` (18 other promises with no example yet) and `mechanic.contract`
  (the pack is still the scaffold's, with `case` and `drink`).

## Found between units

- **A kin's size counted its bites twice.** floor.ts `kinSizeOf` added Grown to toughness on top of health that already
  held the bites, so a 1/2 kin that ate 2 read 9, not 7. This put the block rule's biggest-first order wrong. My test
  "a kin's bites count once in its size" caught it. fall-play changed `kinSizeOf` to power plus health and added its
  own regression test in `test/floor.test.ts`. The seam is closed.
- **Hyphenated ids.** Core's ids take no hyphen. My test foes' and moves' ids are now underscored, and the tests read
  move ids from the builders (`eat(2).id`). Decks and keepsakes go through the fixture's `ids` and data.ts `idOf`.

## For the integrator

- **The rival arm's contract (rival unit, hunts unit).** `drawHunt` shows the hunter's pattern action whose `effect` is
  JSON-equal to `rivalIntents`' ops. It throws when there is none. Under F1's `rival` arm, each case's hunter pattern
  must hold one action for each play its hand can make. Under the rival arm, an Eat shown over an empty fall steps on
  the pattern, not the hand. The rival unit may want `rivalIntents` called again there.
- **A kin's growth writes the chassis directly.** Core has no verb that raises a foe's most health (`EnemyState.maxHp`
  is readonly in core's type). foes.ts sets `maxHp` and `hp` through a cast, with no hp event. The fall declares
  `enemies` in `writes`. A core verb such as `growEnemy(es, uid, n)` (most health and health together, with its own
  event) would remove the cast. It is not needed for the slice.

## Done and open

Done: the hunt's module members, `drawHunt`, `foesCheck`, the test foes, and the examples and breaks for promises 8
and 24. Promise 25's four planted states are written and the code paths they take are checked by hand.

Open: 19 of my 24 tests wait on fall-run's `fallRunInit`. After that, promise 25's four wait on fall-value's `value`
for the searching player, and on the ink. Blot waits on the ink. Run them when those units land. They stay in the file
as written.
