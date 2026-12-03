# wiki-3 notes

Goal: the noir wiki says exactly what the game does on four counts from
review-4a: R33 (on-fill effects on case pages), R35 (swap sentences checked),
R37 (first-pick odds), and rule 155's wording.

Paths: packages/wiki, rule 155's line in docs/yard/noir/bible/01-mechanics.md,
packages/wiki/data/rules.json.

## Checklist

- [x] R33: case pages print the screen's on-fill sentence (observe's StepView.onFill); new check fails a case with an on-fill effect and no sentence
- [x] R35: swap claims, checked against simulated sightings; test with a wrong sentence fails
- [x] R37: first-pick odds stated and checked separately where they differ
- [x] Rule 155 rewritten to match the screen; rules.json regenerated
- [x] pnpm typecheck, pnpm wiki:build, pnpm wiki:check pass; pnpm test: 2552 of 2555, the 3 failures outside my paths (below)
- [x] commit only my paths: rule 155 in b661c431, the wiki fixes in the next commit

## Findings

### R33 (reproduced 2026-12-03)

Screen (observe.ts encounterView, `onFill`) vs wiki (cases.ts caseFacts):

- Read the debts: screen "When it fills, every Debtor flees and the Ragman's Call in a Debt becomes Count It Twice."; wiki "Every Debtor flees" (no swap).
- Not a bull: screen "When it fills, every Jungle Buzzard flees and the Scene does nothing instead of “1 Jungle Buzzard arrives”."; wiki "Every Jungle Buzzard flees".
- Watch his hands: same effect, different words ("When it fills, every Pickpocket flees." vs "Every Pickpocket flees").

The wiki builds its own sentence with `clauses(you, onFill, {orders})`, which
leaves out rule 139's step swaps. The screen's text needs an EncSim (a Scene
swap is worded only in combat, swapAction.ts patternFor), so the wiki reads
the sentence from `observe` on the case's opening state: the same function,
no core change.

### Rule 155 (what the screen shows since 4e6af76c)

- protocol/src/text.ts intent(): `no intent: “<action as printed>” does nothing now (rule 155)`, e.g. Big Sal's
  `no intent: “Call the Boys: 1 Goon arrives, up to 2 Goons” does nothing now (rule 155)` (tier2-pilot-1.test.ts:24).
- client IntentLane/ScenePlaque: the same `idle` text in a dashed bubble / small line.
- core observe.ts idleAction: null (so plain "does nothing") when the action has no effect at all (a Scene's Quiet), when it came from a random pick (rule 48), or the enemy's intents are hidden (V34f).

### R35 (reproduced with review-4a/check-34's mutants, then fixed)

- New claim `swap` per pattern swap. The simulator now keeps every look at a
  position (`Track.shown`: action, the pattern's own action there before any
  swap, steps filled then) and the fight's starting flags. The claim: where the
  pattern gives `from`, the look shows `to` exactly while the swap holds, and
  it must be seen both holding and not.
- First try (looks after each `step` only) failed the Jungle's true opener swap
  (second_buzzard -> quiet on "Not a bull"): the step can fill only as turn 1
  ends, and the Scene acts inside the same `step`, so no look saw it holding.
  Fix: before an endTurn, the simulator ends the turn on a copy with
  `endTurnThroughEnemyTurn`'s watch hook and looks at each intent as it runs.
  Measured at 400 seeds: Jungle opener swap 0 of 442 wrong, held in 3 (thin
  but real); Ragman Count It Twice 0 of 5520, held in 1641; cufflink 0 of
  1214, held in 606. Wiki check time ~16 s, about as before.
- Mutants through the wiki's own claimResults (scratch swaps.ts, 400 seeds):
  early 2807 of 5523 wrong, never 1641 of 5520 wrong, noCuff 606 of 1214 wrong.
  All three FAIL now; before this change all passed.

### R37

- `pickOdds`: first-pick chances (no last pick) vs long-run shares; the first
  pick gets its own sentence and claims (`odds` from k through k) when any
  option's "about N%" differs. Goon at 400 seeds: first pick Punch 49.1% over
  2848 (stated 50), later Punch 67.6% over 20499 (stated 65).
- Only the Goon has such a pick today; the Wine Cellar's Scene picks without
  "never twice", so its odds are the same on every turn and keep one sentence.
- Noticed, not fixed (outside the four): a pattern whose opener ends with an
  action that is also a "never twice" pick option could repeat it at the seam,
  since the engine's lastPick starts null; the "never twice" sentence would be
  wrong there. No content has that shape.

### Rule 155

- New text says the screen names the action and that it does nothing now, or
  only "does nothing" for an action with no effect (a Scene's Quiet) or a
  random pick. Test in wiki/test/rules.test.ts plays Big Sal's Back Office to
  turn 2 and holds the rule's quoted words to the text screen.

## Gates (2026-12-03)

- pnpm typecheck: exit 0 (one earlier run hit a transient duplicate export in packages/sim/src/index.ts from another run's edit).
- pnpm wiki:build and pnpm wiki:check: every check ok, 59 of 59 behaviour statements, 5 on-fill steps.
- pnpm test: 2552 of 2555. Outside my paths: mechanics/test/drink.test.ts "Iron Liver" x2 fail against another
  run's uncommitted mechanics/src/drink/drunk.ts (the drinking rework), and still fail on rerun;
  content-noir/test/act1-leads.test.ts lint 8 timed out at 5 s under load and passes on rerun.
