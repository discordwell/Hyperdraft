# MTG-3 report: hand-zone abilities, flash, required targets, Floodfarm Verge

Branch `hd-w1/MTG-3`, base `7fdc571e6`. The suite ran at `8a9c5ad82`. The
commit after it adds only this report.

## What a player sees now

This is the legal-action list that `GameSession.get_client_state` sends the
client, and the list the AI picks from.

- A card in hand offers only the abilities that work from the hand: cycling,
  Adventure and Plot. Zhao, Demolition Field and Evolving Wilds in hand offer
  nothing.
- Text mana abilities, loyalty abilities and mirrored abilities are read only
  on the battlefield. A land in the graveyard no longer taps for mana.
- A spell with flash can be cast whenever its caster has priority. Flash comes
  from the printed keyword line, from a keyword ability or from a granted
  keyword. Aang's Iceberg can be cast in the opponent's end step. Unearth,
  embalm and eternalize stay at sorcery speed.
- A spell is offered only when each entry in its `target_requirements` has
  enough legal targets. Get Lost is not offered on an empty board.
- A text line counts as a mana ability only when its effect starts with "Add".
  Before this, 26 real-set lines were offered as abilities that tapped for
  nothing. One is Country Roads' "Create a Pilot ... saddles", which matched
  only because "saddles" contains "add".
- An "Activate only if ..." clause on a mana ability is now checked. Three forms
  are read:
  - "you control a(n) X [or a(n) Y]"
  - "you control N or more [untapped] Xs"
  - "there is a(n) X card in your graveyard"

  These forms cover every conditional mana line in the Draft decks: ten Verges,
  Lys Alana Dignitary and Heritage Druid. A clause in any other form is not
  offered. Floodfarm Verge offers {U} only with a Plains or an Island.

The hand rule is read from the ability's cost (CR 113.6). An ability qualifies
when paying its cost takes the card out of the hand: `discard_self`,
`is_adventure` or `is_plot`. The rule does not re-run `setup_in_hand`. The census
below shows that it keeps exactly the abilities `setup_in_hand` registers, on
every card in `ALL_CARDS` and `CUSTOM_CARDS`.

## Commits

- `c9dc3a80c` fix(engine): legal actions follow the MTG rules for hand abilities, flash, targets and conditional mana
- `8a9c5ad82` perf(engine): check flash only outside sorcery timing
- (this report) docs(draft-door): MTG-3 report

## Files changed

- `src/engine/priority.py`: +167 −24
- `tests/test_mtg_priority_rules.py`: +184 (new)
- `docs/draft-door/wave-1/reports/MTG-3.md` (new)

## Proofs

**1. The new tests pass at the head.**

```
$ cd hd-w1/MTG-3 && PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_priority_rules.py
....x......
10 passed, 1 xfailed
```

**2. The same tests fail at the base.**

The run command given in the brief imports the head, not the base. Its output
said `rootdir: hd-w1/MTG-3` and `10 passed`. The cause: `pytest.ini`'s
`pythonpath = .` resolves against the test file's rootdir. Pinning the base's
ini and rootdir fixes this:

```
$ cd hd-bots && PYTHONPATH=hd-bots python3 -m pytest -q -p no:cacheprovider -c hd-bots/pytest.ini --rootdir=hd-bots hd-w1/MTG-3/tests/test_mtg_priority_rules.py
FAILED ::test_card_in_hand_offers_only_its_hand_abilities
FAILED ::test_land_in_graveyard_does_not_tap_for_mana
FAILED ::test_flash_card_is_cast_in_the_opponents_end_step - assert False
FAILED ::test_removal_is_offered_only_with_something_to_target
FAILED ::test_floodfarm_verge_offers_blue_only_with_a_plains_or_an_island[Plains]
FAILED ::test_floodfarm_verge_offers_blue_only_with_a_plains_or_an_island[Island]
FAILED ::test_mana_needing_a_card_in_the_graveyard
FAILED ::test_mana_needing_a_count_of_untapped_creatures
FAILED ::test_mana_condition_the_engine_cannot_read_is_not_offered
FAILED ::test_tap_ability_that_adds_no_mana_is_not_a_mana_ability
10 failed, 1 xfailed
```

**3. The server's client state changes as described.**

The script is `scratchpad/hd/w1/MTG-3/proof_client_state.py`. It builds a real
`GameSession` and prints `get_client_state(you).legal_actions`.

| Position | Base | Head |
|---|---|---|
| 1. Zhao, Demolition Field and Marauding Mako in hand, 7 Mountains | Offers "Activate Zhao: Put a conqueror counter", a second Zhao line, "Activate Demolition Field: Destroy target nonbasic land", "Activate Demolition Field: {T}: Add {C}." and "Cycle Marauding Mako for {2}" | Offers only "Cycle Marauding Mako for {2}" from the hand. The casts and the land play are unchanged. |
| 2. Bot's end step, 4 Plains, Aang's Iceberg and Day of Judgment in hand | Offers only mana | Adds "CAST_SPELL \| Cast Aang's Iceberg". Day of Judgment is still not offered. |
| 3. Floodfarm Verge and a Mountain | Offers both Verge lines | Offers only "{T}: Add {W}." |
| 4. Empty board, Get Lost and No More Lies in hand | Offers both casts | Offers only "Cast No More Lies". See "Not done". |

The flash test also runs the real cast handler (`_execute_action`), and Aang's
Iceberg goes onto the stack.

**4. The existing priority tests still pass.**

These are the 34 files that call `get_legal_actions`, or that cover cycling,
Adventure, Plot, flash, targeting or the server priority window:

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_adventure_recursion.py ... tests/test_pending_choice_target_metadata.py
FAILED tests/test_fae_but_mid_interceptors.py::test_card_lys_alana_dignitary
1 failed, 742 passed
```

The one failure is explained in the next section.

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_regressions_engine_flow.py
9 passed
```

**5. suite_diff.**

The suite ran with `run_suite.py` at `8a9c5ad82`:

```
pytest: 254 failed, 12150 passed, 24 skipped, 1 xfailed (base: 253 failed, 12141 passed, 24 skipped)
CHANGED  tests.test_fae_but_mid_interceptors::test_card_lys_alana_dignitary: passed -> failure
NEW      tests.test_mtg_priority_rules::* (10 passed, 1 xfail shown as skipped)
12418 base ids, 12429 after, 12 differences
direct-run files: identical to base_direct.txt (26 files)
```

**6. Census: the cost rule equals `setup_in_hand`.**

The script is `scratchpad/hd/w1/MTG-3/census_hand.py`:

```
[ALL_CARDS] setup_in_hand abilities: 62 discard_self, 5 adventure, 30 plot
[ALL_CARDS] setup_interceptors abilities with a discard-self / adventure / plot cost: 0
[CUSTOM] setup_in_hand abilities: 0; setup_interceptors abilities with those costs: 0
```

**7. The target check never raises, and flash is read correctly.**

The script is `scratchpad/hd/w1/MTG-3/census_targets_flash.py`.

- The target check ran on all 302 cards that have `target_requirements`: 280
  had targets, 22 did not, and none raised an error.
- `_has_flash` finds 206 cards with flash in their text. It misses no line that
  starts with "Flash". Its only matches on other lines are two FBM changelings
  that really have flash ("Changeling. Flash. ...").

**8. Cost.** `get_legal_actions` was timed in a mid-game position on the
opponent's turn. It took 0.27–0.43 ms per call at the base and 0.96–1.05 ms at
the head (three runs each, `bench_legal.py`). Most of the added time is
`TargetingSystem.get_legal_targets`. At about 265 decisions a game, that adds
about 0.2 s per game.

## Tests deleted

None.

## Outcomes changed

`tests/test_fae_but_mid_interceptors.py::test_card_lys_alana_dignitary` went
from passed to failed.

- **Cause:** the test expects Lys Alana Dignitary to offer {G}{G} with no Elf
  card in the graveyard. Its text says "Activate only if there is an Elf card
  in your graveyard", so the old offer broke the rules.
- **Fix:** put an Elf card into the graveyard before reading the actions. The
  file is not this unit's.
- **Reruns:** two at the base passed; two at the head failed. The change is
  not flaky.

## Not done

- **No More Lies is still offered on an empty stack.**
  - The offer check itself works. The fault is in `src/engine/targeting.py`,
    which no unit owns: `TargetingSystem._can_target_players` admits both
    players for any filter with `types=None`. That makes "target spell"
    (`zones=[STACK]`) always have two legal targets. The same happens to Spell
    Pierce. The cast-time prompt also offers players as targets of a
    counterspell.
  - `test_counterspell_is_offered_only_with_a_spell_to_target` is a strict
    xfail that names this.
  - A one-line fix would return False when the battlefield is not in
    `filter.zones` and `includes_players` is unset. With that fix
    monkeypatched in, the test passes at this head
    (`targeting_fix_probe.py`: `1 passed`).
- Spells whose cards declare no `target_requirements` are not checked, because
  nothing structured says they target. Their targets live only in rules text.
  Declaring them is card-file work (MTG-6). Of the Draft-deck cards that do
  declare requirements, 13 of 15 are checked correctly. The other two are No
  More Lies and Spell Pierce, which the targeting fault above breaks.

## Breaks for others

- `src/engine/targeting.py` (no unit named): "target spell" counts both
  players as legal targets. See "Not done".
- `src/engine/mana.py` (no unit named): autopay's
  `_get_land_mana_production` counts every Verge as making both colours, with
  no condition. A cast can still pay {U} from Floodfarm Verge without a
  Plains or an Island.
- `src/engine/queries.py` (ENG-ZONE; it matters to MTG-2): real-set cards
  carry keywords only in rules text, and `has_ability` reads only keyword
  dicts and grants.
  - Because of this, a ground Hired Claw may block a flying Aang, the Last
    Airbender: `combat_manager._can_block` returns True.
  - Trample and menace on real cards will fail the same way.
- `src/engine/priority.py` graveyard loop (MTG-5 also owns this file): a card
  in the graveyard still offers battlefield abilities that its setup
  registered. Zhao in the graveyard with 7 Mountains offers "Put a conqueror
  counter on Zhao". A cost rule cannot separate these abilities, because
  "Return this card from your graveyard" has no self-cost. A fix needs a
  record of which abilities `setup_in_graveyard` registers.
- `src/engine/priority.py` text parse (no unit named): a static ability that
  quotes a mana ability is read as the card's own mana ability. This affects
  103 registry lines, such as 'Foods you control have "{T}: Add {G}."'. On the
  battlefield, Zhao offers {R} from its conqueror line. Some of these cards
  rightly grant the ability to themselves (Enduring Vitality, Greenhouse), so
  the fix needs a design for granted abilities.
- MTG-5: the execution handlers do not check what the legal-action list
  checks. A crafted `activated:N` action still activates a hand card's
  battlefield ability.
- DC-2a / MTG-6 (card files): Wax-Wane Witness and Moonstone Harbinger
  (`bloomburrow.py`) raise `NameError: make_life_loss_trigger` in
  `create_object`, which means on deck load. Patched Plaything
  (`duskmourn.py`) raises `AttributeError: InterceptorPriority.RESOLVE` when it
  is created in or drawn to the hand.
- Owner of `tests/test_fae_but_mid_interceptors.py`:
  `test_card_lys_alana_dignitary` needs an Elf card in the graveyard. See
  "Outcomes changed".
