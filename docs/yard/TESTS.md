# Tests: when one is worth writing, and how a suite is cleaned

25 December 2026. The roguelikes had about 31,000 tests in 520,000 lines. Most of them said what the
code beside them says, and a change of one number turned a dozen red.

## When a test is worth writing

Write one only for
- **a real bug**: a person reported it, or it was a significant one. One test for its class, not one
  for each card, foe or page it could have hit.
- **a ruling of the owner**, with its number in BRIEF.md.
- **a promise of the game**: what the page foretells is what happens; the same seed gives the same
  run; a step never changes its input; a saved run opens; no run stands still; a click never spends;
  nothing is unreachable by hand, finger or key.

Name that, with its date, above the test. Look first whether another test, `yard playable`, or a class
test already shows it.

- **Go in where a player does** (a card played, a press, a run) and check what comes out there. Never
  which helper ran, how often, or what a private field holds.
- **No figure of a thing we tune** (damage, health, prices, odds, milliseconds, pixels): ask for more,
  fewer or the same, or read the game's own number.
- **Do not repeat the game's words, lists or tables.** A sentence is right when somebody has read it.
- **How a thing looks** is seen in a picture or a film, not measured in a test. Text over text, or a
  thing outside the page, is one check over every page, in `playable`.
- **Plant the fault and see the test go red** before you commit it, with the game doing the work and
  not the test's stand-in; in as few cases as show it; without waiting in real time.

## How a suite is cleaned

One pass for each game, in this order, each its own commit:
1. Write down what has to be kept: every real bug with a test, every ruling, every promise (a list
   with the test that shows it).
2. Out go tests that cannot fail, or test their own stand-in.
3. Out go tests that repeat words, tables and figures of the game.
4. Out go tests that look inside.
5. Out go tests of what another test, a class test or `playable` shows. One test that goes through all
   cards or foes takes the place of one for each.
6. What stays gets shorter: set-up written once, few cases, no figure of a thing we tune.
7. Helpers, fixtures and exports that only tests used go too.
8. Proof: plant twenty faults out of the list of step 1, the oldest bugs first, and see each go red.
   Somebody who did not do the cleaning reads the deleted tests against the list and says what was
   lost; that comes back into the test beside it.

Say at the end: files, tests, lines and minutes, before and after. A suite that takes more than two
minutes is not done.
