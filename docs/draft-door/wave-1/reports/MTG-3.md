# MTG-3 report: hand-zone abilities, flash, required targets, Floodfarm Verge

Branch `hd-w1/MTG-3`, base `7fdc571e6`. Round 1's suite ran at `8a9c5ad82`.
Round 2, at the end, fixes the verifier's findings; its suite ran at
`633b9ff41`, and the commit after it adds only the round-2 section.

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

- **No More Lies is still offered on an empty stack.** (Done in round 2.)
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
  players as legal targets. See "Not done". (Fixed in round 2.)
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
  record of which abilities `setup_in_graveyard` registers. (Fixed in round 2.)
- `src/engine/priority.py` text parse (no unit named): a static ability that
  quotes a mana ability is read as the card's own mana ability. This affects
  103 registry lines, such as 'Foods you control have "{T}: Add {G}."'. On the
  battlefield, Zhao offers {R} from its conqueror line. Some of these cards
  rightly grant the ability to themselves (Enduring Vitality, Greenhouse), so
  the fix needs a design for granted abilities. (Round 2: a quoted grant is
  the card's own only when the card is in the group it names.)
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

## Round 2

The round-1 verifier found one blocking fault and three should-fix faults
(`scratchpad/hd/w1/MTG-3/verify-r1.md`). Each one reproduced at `bca5320cb`
with the verifier's own scripts in `scratchpad/hd/w1/MTG-3/verify/`. All four
are fixed. The probes and censuses for this round are in
`scratchpad/hd/w1/MTG-3/r2/`.

### Commits

- `8631054da` fix(engine): a spell or graveyard-card target filter has no player targets
- `2b8e7bdcd` fix(engine): a card off the battlefield offers only the abilities written for its zone
- `633b9ff41` fix(engine): read each text ability on its own and more Activate-only-if clauses
- (this section) docs(draft-door): MTG-3 report, round 2

### Files changed (base to head)

- `src/engine/priority.py`: +335 −50
- `src/engine/targeting.py`: +6 −4 (outside "Files you own"; see finding 1)
- `tests/test_mtg_priority_rules.py`: +320 (new)
- `docs/draft-door/wave-1/reports/MTG-3.md` (new)

### Findings and what was done

**1. Blocks: the No More Lies proof was a strict xfail.** Fixed in
`targeting.py`. `TargetingSystem._can_target_players` now returns True for a
filter with no types only when the filter has no zones (`player_filter`) or
includes the battlefield.

- Why this file, outside "Files you own": the brief asks that a spell be
  offered only when "a legal target exists", and `TargetingSystem` decides what
  is legal. A guard in `priority.py` would hide the players from the offer
  only. The cast prompt would still list both players as targets of No More
  Lies once a spell is on the stack. No wave-1 brief names `targeting.py`
  (`grep -rn targeting.py docs/draft-door/` gives nothing), so the change
  meets no other unit. To drop it, revert `8631054da`.
- What changes (`r2/census_player_filters.py`, every card's static
  `target_requirements`): filters with no types and no zones, 47 (target
  player, opponent), are unchanged. Filters on the stack, 13 (all "target
  spell"), and on the graveyard, 1 (Auroral Procession), lose the two players.
  No filter has no types and the battlefield.
- `test_counterspell_is_offered_only_with_a_spell_to_target` is now a plain
  test. It also checks that the spell on the stack is No More Lies' only legal
  target.

**2. Should-fix: two or three abilities on one text line.** The text is now
split into abilities (`_parse_text_abilities`). An ability starts at its cost
("{2}, {T}:", "Sacrifice ...:", "+1:", after an ability word or a "12+ |"
station mark) and keeps the sentences after it. An "Activate only if" clause
therefore governs only the ability it follows.

- `verify/combined_line.py` at the head (condition not met): Kyoshi Island
  offers `{T}: Add {C}.` and adds C (base: C, G and W from one tap). Oscorp
  Tech offers `{T}: Add {C}{C}.` and adds C C. Sanctum Sanctorum adds U, and
  Omashu adds C. At round 1, each offered nothing.
- The split needs to know what is not an ability. Reminder text is left out,
  except a line that opens with an ability in reminder text: a basic land
  type's "({T}: Add {G}.)" (CR 305.6). Triggered and static sentences are left
  out. A quoted ability is a grant. It is the card's own only when the card is
  in the group it names: Enduring Vitality, a creature, keeps
  "Creatures you control have '{T}: Add one mana of any color.'". Night of the
  Sweets' Revenge (Foods), Insidious Roots (creature tokens), A Realm Reborn
  ("Other permanents") and Zhao (a reminder) no longer tap for mana
  themselves. The other members of a group still get nothing; base did not
  give them anything either.
- A station ability ("20+ | {T}: Add X mana ...") is offered only with that
  many charge counters. Base offered it at any count.
- Census (`r2/census_text_mana.py`): 760 cards have a text mana ability, and
  416 of them change text. 84 gain abilities by the split, 29 lose a quoted
  grant that was never theirs, and 303 keep the same count with reminder or
  trailing sentences trimmed. No card loses one of its own mana abilities.
- The parse is cached by text. `get_legal_actions` took 0.79–0.80 ms per call
  at the head and 0.31–0.36 ms at the base in this session (`bench_legal.py`,
  three runs each). Round 1 measured 0.96–1.05 ms. The added time is still
  mostly the target check.

**3. Should-fix: 11 clauses could not be read.** The clause reader now takes
a noun phrase (`_matches`). The words before "with" are types, subtypes and
supertypes ("legendary creature", "artifact creature", "Z-Fighter",
"SOLDIER or Knight"). After "with" comes a keyword, "power N or greater" or
"a(n) <kind> counter [on it]". The same phrases work in "you control N or more
[untapped] Xs" and "there is a(n) X card in your graveyard".

- `verify/unread_clause.py` at the head: Omashu with Lord Skitter offers
  `{T}: Add {C}.` and the legendary-creature {G}. Ancient Core with Living
  Lectern offers its {C}{C}. Kame House with Goku offers {C} and the
  Z-Fighter {W}/{U}.
- Still not read, and so not offered: "a source you controlled dealt damage
  to an opponent this turn" (Fire Nation Capital) needs turn history.
  "Creatures of three or more different colors" (Republic City) and "there are
  five colors among permanents you control" need colour counting. See "Not
  done (round 2)".

**4. Should-fix: a dead card's battlefield abilities were offered from the
graveyard.** Off the battlefield, a card now offers only the abilities its
zone's setup registers: `setup_in_hand` or `setup_in_graveyard`
(`_abilities_written_for_zone`). An ability is matched by the identity that
`register_activated_ability` dedupes on: cost text and effect code. The setup
runs once per card on a scratch copy.

- A cost rule could not do this. The 16 abilities that `setup_in_graveyard`
  registers carry no cost flag (`r2/census_gy_setup.py`). The hand rule now
  uses the same identity match in place of round 1's cost flags.
- `verify/gy_real.py` at the head: Zhao and Demolition Field in the graveyard
  offer nothing, so there is nothing to execute.
- Census (`r2/census_zone_rule.py`, every card): in hand, the identity rule
  keeps exactly what round 1's flag rule kept, on all 594 cards with hand
  abilities. In the graveyard (after a ZONE_CHANGE from the battlefield), each
  of the 21 cards with `setup_in_graveyard` keeps exactly the abilities that
  setup registers. Afterburner Expert's battlefield Exhaust ability is no
  longer offered from the graveyard. Darth Vader's graveyard Reassemble is
  still offered. The scratch setup raised on no card.

**5. Note: five abilities that make no mana are no longer offered.** No
change, as the verifier said.

### Proofs, rerun at `633b9ff41`

**1. The unit's tests pass at the head.**

```
$ cd hd-w1/MTG-3 && PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_priority_rules.py
......................
22 passed
```

**2. Every one of them fails at the base** (base ini and rootdir pinned, as in
round 1):

```
$ cd hd-bots && PYTHONPATH=hd-bots python3 -m pytest -q -p no:cacheprovider -c hd-bots/pytest.ini --rootdir=hd-bots hd-w1/MTG-3/tests/test_mtg_priority_rules.py
FAILED ::test_card_in_hand_offers_only_its_hand_abilities
FAILED ::test_land_in_graveyard_does_not_tap_for_mana
FAILED ::test_dead_permanents_offer_only_their_graveyard_abilities
FAILED ::test_flash_card_is_cast_in_the_opponents_end_step
FAILED ::test_removal_is_offered_only_with_something_to_target
FAILED ::test_counterspell_is_offered_only_with_a_spell_to_target
FAILED ::test_floodfarm_verge_offers_blue_only_with_a_plains_or_an_island[Plains]
FAILED ::test_floodfarm_verge_offers_blue_only_with_a_plains_or_an_island[Island]
FAILED ::test_mana_needing_a_card_in_the_graveyard
FAILED ::test_mana_needing_a_count_of_untapped_creatures
FAILED ::test_mana_condition_the_engine_cannot_read_is_not_offered
FAILED ::test_tap_ability_that_adds_no_mana_is_not_a_mana_ability
FAILED ::test_mana_condition_reads_the_noun_phrase[legendary]
FAILED ::test_mana_condition_reads_the_noun_phrase[artifact-creature]
FAILED ::test_mana_condition_reads_the_noun_phrase[hyphenated-subtype]
FAILED ::test_mana_condition_reads_the_noun_phrase[power]
FAILED ::test_mana_condition_reads_the_noun_phrase[keyword]
FAILED ::test_mana_condition_reads_the_noun_phrase[counter]
FAILED ::test_each_ability_on_a_shared_line_is_offered_on_its_own
FAILED ::test_a_clause_on_a_later_ability_leaves_the_mana_alone
FAILED ::test_a_quoted_ability_is_the_cards_own_only_when_it_is_a_grantee
FAILED ::test_a_station_ability_needs_its_charge_counters
22 failed
```

**3. Server path** (`proof_client_state.py`, a real `GameSession`):
position 4 (empty board, Get Lost and No More Lies in hand) now offers neither
cast. Positions 1–3 are as in round 1. Basic lands read
`Activate Mountain: {T}: Add {R}.` in place of `({T}: Add {R}.)`.
`verify/server_drive.py` (a human-vs-bot match through `handle_action`):
`Iceberg offered outside own main phase at 6 decisions; cast_done: True`.

**4. Related tests.** These are the 40 files that call `get_legal_actions` or
`_get_activatable_abilities`, or whose names cover cycling, Adventure, Plot,
flash, targets, priority, mana, graveyard, loyalty, station or exhaust
(`r2/related_tests.txt`):

```
FAILED tests/test_fae_but_mid_interceptors.py::test_card_lys_alana_dignitary
1 failed, 796 passed
```

**5. suite_diff** at `633b9ff41`:

```
$ python3 run_suite.py hd-w1/MTG-3 .../w1/MTG-3 after   (after.head = 633b9ff41)
254 failed, 12162 passed, 24 skipped   (base: 253 failed, 12141 passed, 24 skipped)
$ python3 suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
CHANGED  tests.test_fae_but_mid_interceptors::test_card_lys_alana_dignitary: passed -> failure
NEW      tests.test_mtg_priority_rules::* (22 ids, all passed)
12418 base ids, 12440 after, 23 differences
```

- The direct-run files match the base (`diff base_direct.txt after_direct.txt`:
  no output).
- `test_card_lys_alana_dignitary` is the test that relied on the old offer
  (see "Outcomes changed"). Reruns: two at the base passed, two at the head
  failed, so it is not flaky.
- The round-1 xfail is now a plain pass, so no id is skipped any more.

### Not done (round 2)

- The text mana executor pays only {T}. "{1}, {T}: Add {R}{R}" (Tatooine)
  adds R R without paying {1}, and "Pay 1 life" is not paid. Base has the same
  gap; on a shared line, base also added the other abilities' symbols. Water
  Pouch and Time Capsule (custom) are newly offered: their
  "{T}, Remove a ... counter: Add ..." ability follows a static sentence that
  the old reader skipped. They inherit the gap, so the counter is not removed.
- Clauses that need turn history or colour counting are still not read (see
  finding 3). They are not offered, as at round 1.

### Breaks for others (round 2)

- `src/engine/pipeline/handlers/zone.py` (no unit named): OBJECT_DESTROYED
  moves a card to the graveyard without running `setup_in_graveyard`. A
  Reassembling Skeleton destroyed this way has no graveyard ability, at the
  base and at the head. A ZONE_CHANGE to the graveyard registers it
  (`r2/skeleton_gy.py`).
- Owner of `tests/test_fae_but_mid_interceptors.py`: unchanged from round 1
  (`test_card_lys_alana_dignitary` needs an Elf card in the graveyard).

## Round 3

The round-2 verifier found one blocking fault, one should-fix fault and two
notes (`scratchpad/hd/w1/MTG-3/verify-r2.md`). Both faults reproduced at
`d8b602186`. The blocking change stays, for the reason below. The should-fix
fault is fixed at its cause, and the fix also covers the first note. The
probes and censuses for this round are in `scratchpad/hd/w1/MTG-3/r3/`.

### Commits

- `820ae1725` fix(engine): a text mana ability is offered only when its whole cost can be paid, and pays it
- (this section) docs(draft-door): MTG-3 report, round 3

### Files changed (base to head)

- `src/engine/priority.py`: +479 −67
- `src/engine/targeting.py`: +6 −4 (outside "Files you own"; see finding 1)
- `tests/test_mtg_priority_rules.py`: +402 (new)
- `docs/draft-door/wave-1/reports/MTG-3.md` (new)

### Findings and what was done

**1. Blocks: `src/engine/targeting.py` is outside "Files you own".** Left in
place. The coordinator's round-3 rule keeps such a change when the brief
cannot be met without it.

- It reproduces. With the base `targeting.py` restored
  (`git checkout 7fdc571e6 -- src/engine/targeting.py`) and the head
  `priority.py`, `test_counterspell_is_offered_only_with_a_spell_to_target`
  fails (`1 failed, 21 passed`). The file was then restored to the head.
- The brief names this proof: "No More Lies is not offered on an empty
  stack". `_required_targets_exist` asks `TargetingSystem.get_legal_targets`,
  the call the cast prompt makes. At the base, that call returns both players
  for "target spell". The cause is `_can_target_players`, and the fix there is
  the 6-line change.
- The only way to meet the proof inside `priority.py` is a second rule there
  for which filters reach players. The offer and the cast prompt would then
  disagree: at the base, the prompt lists
  `['Hired Claw (spell)', 'player A', 'player B']` as No More Lies' targets
  (`v2/nml_prompt.py`). That fixes the symptom, which the round-3 rules forbid.
- No other `hd-w1/*` branch touches the file (verifier's loop). The
  verifier's census found that only "target spell" and "card in a graveyard"
  filters change. If the coordinator still wants it out, reverting `8631054da`
  and turning the No More Lies test back into a strict xfail is the whole
  change.

**2. Should-fix: Water Pouch and Time Capsule tap for mana without removing
a counter.** Fixed at its cause. The text mana path checked and paid only {T}.
`activated.parse_activation_cost` silently drops a cost part it cannot read.
It cannot read "Remove a water counter", which names no object.

- The cost of a text mana ability is now read part by part
  (`_read_text_mana_cost`). The path pays these parts: mana, a counter on the
  source ("Remove a water counter" and "... from this"), sacrificing or
  exiling the source, paying life, tapping another untapped creature or
  permanent, and exiling a graveyard card. Any other part keeps the ability
  off the list, as an unread "Activate only if" clause already does.
- One check serves the offer and the executor (`_payable_text_mana_cost`). The
  {T} is paid first, so the source pays none of the rest. It adds no mana
  toward its own {1}, and it is not the creature that "Tap an untapped
  creature you control" taps. A creature with summoning sickness can still
  be tapped for that part (CR 302.6 restricts only the creature's own {T}
  abilities).
- The executor pays every part (`_pay_text_mana_cost`). Mana comes from the
  pool and other untapped lands. The other parts are events: TAP,
  COUNTER_REMOVED, SACRIFICE, EXILE and LIFE_CHANGE. A `mana:` action that
  cannot be paid now does nothing, so a tapped land no longer adds mana again.
- `v2/pouch.py` at the head: Water Pouch and Time Capsule with no counters
  offer nothing. With a counter, the new test shows that activation adds the
  mana and leaves 0 counters.
- Census (`r3/census_unpayable.py`, all 879 text mana abilities in
  `ALL_CARDS` and `CUSTOM_CARDS`): 824 cost only {T}. Of the rest, 25 add
  mana, 16 add life, 5 tap another creature or permanent, 3 sacrifice the
  source, 2 remove a counter, 1 exiles a graveyard card and 1 exiles the
  source (Ether, which now goes to exile). Two are no longer offered: Cryptex
  ("Collect evidence 3") and Thornvault Forager ("Forage"). Both are choice
  costs that this path does not pay. Neither card is in a deck
  (`grep` finds them only in their set files). Both were offered for free at
  the base.

**3. Note: "{1}, {T}: Add {R}{R}" adds R R without paying {1}.** Fixed by
finding 2. `v2/paid.py` at the head: Tatooine alone offers only
`{T}: Add {C}.`. With a Mountain, it also offers the {1} ability. Activating
that ability taps the Mountain for the {1}
(`test_a_mana_cost_is_paid_by_another_source`).

**4. Note: the kickoff's base-run command imports the head.** Nothing to
change in the unit. Every base run in this report pins
`-c hd-bots/pytest.ini --rootdir=hd-bots`.

**Round 2's station test changed.** `test_a_station_ability_needs_its_charge_counters`
offered "12+ | {G}, {T}: Add {G} ..." with no other land in play, so the
ability's {G} went unpaid. The test now adds a Forest before it expects that
ability.

### Proofs, rerun at `820ae1725`

**1. The unit's tests pass at the head.**

```
$ cd hd-w1/MTG-3 && PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_priority_rules.py
30 passed
```

**2. Every one of them fails at the base** (base ini and rootdir pinned):

```
$ cd hd-bots && PYTHONPATH=hd-bots python3 -m pytest -q -p no:cacheprovider -c hd-bots/pytest.ini --rootdir=hd-bots hd-w1/MTG-3/tests/test_mtg_priority_rules.py
(the 22 round-2 ids, as listed above, plus:)
FAILED ::test_a_counter_cost_needs_the_counter_and_removes_it[TLAC::Water Pouch-...]
FAILED ::test_a_counter_cost_needs_the_counter_and_removes_it[TMH::Time Capsule-...]
FAILED ::test_a_mana_cost_is_paid_by_another_source
FAILED ::test_tapping_another_creature_is_part_of_the_cost
FAILED ::test_paying_life_is_part_of_the_cost
FAILED ::test_the_source_leaving_is_part_of_the_cost[Buried Treasure-...]
FAILED ::test_the_source_leaving_is_part_of_the_cost[Ether-...]
FAILED ::test_a_cost_the_mana_path_cannot_pay_is_not_offered
30 failed
```

The round-2 head (`d8b602186`, from `git archive`, ini and rootdir pinned)
fails the 8 new tests and the changed station test. It passes the other 21
(`9 failed, 21 passed`).

**3. Server path, rerun.** `proof_client_state.py`: position 4 still offers
only the lands, and position 2 offers `Cast Aang's Iceberg`.
`verify/server_drive.py`:
`Iceberg offered outside own main phase at 13 decisions; cast_done: True`.
The decision count varies between matches. `v2/nml_prompt.py`:
`offered on empty stack: False`, and the prompt lists
`target ['Hired Claw (spell)']`. `verify/combined_line.py`,
`verify/unread_clause.py` and `verify/gy_real.py` print what they printed in
round 2.

**4. Related tests.** These are round 2's 40 files plus the 16 that read
`mana:` actions or MANA_PRODUCED (49 files in all, `r3/related_tests.txt`):

```
37 failed, 1203 passed
```

36 of the failures are `tests/test_blb_interceptors.py`. They are the same 36
ids that fail in the base suite (`base.xml`). The 37th is
`test_card_lys_alana_dignitary`, as in round 1. `test_card_springleaf_drum`
passes: it puts a creature in play for the Drum to tap.

**5. suite_diff** at `820ae1725`:

```
$ python3 run_suite.py hd-w1/MTG-3 .../w1/MTG-3 after   (after.head = 820ae1725)
254 failed, 12170 passed, 24 skipped   (base: 253 failed, 12141 passed, 24 skipped)
$ python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
CHANGED  tests.test_fae_but_mid_interceptors::test_card_lys_alana_dignitary: passed -> failure
NEW      tests.test_mtg_priority_rules::* (30 ids, all passed)
12418 base ids, 12448 after, 31 differences
```

- The direct-run files match the base (`diff base_direct.txt after_direct.txt`:
  no output).
- `test_card_lys_alana_dignitary` reruns: two passes at the base and two
  failures at the head, so it is not flaky. It is the test that relied on the
  old offer (see "Outcomes changed").
- The full output is in `scratchpad/hd/w1/MTG-3/r3/suite_diff.out`.

**6. Speed.** `get_legal_actions` takes 0.79 ms per call (`bench_legal.py`).
Round 2 measured 0.80 ms.

### Not done (round 3)

- Cryptex ("Collect evidence 3") and Thornvault Forager ("Forage") are not
  offered. Paying them needs the player to choose cards, which the mana path
  does not do. Neither card is in a deck.
- "Tap an untapped creature you control" taps the first eligible creature,
  and "Exile a card from your graveyard" exiles the first card. A human gets
  no choice. This follows what `activated.pay_activation_cost` does for
  graveyard exile.
- `activated.parse_activation_cost` (not this unit's file) still drops a cost
  part it cannot read: `parse_activation_cost('{T}, Remove a water counter')`
  returns a cost of {T} alone. A registered ability whose cost has such a part
  pays nothing for that part.

### Breaks for others (round 3)

- `src/engine/activated.py` (no unit named): `pay_activation_cost` both
  lowers `obj.state.counters` and emits COUNTER_REMOVED. The COUNTER_REMOVED
  handler (`pipeline/handlers/counters.py`) lowers the count again, so a
  registered "Remove a charge counter from this" cost removes two counters.
  `r3/registered_counter.py` gives `charge counters before 3, after 1` at the
  base and at the head. The text mana path emits only the event.
- Round 2's two breaks stand (`zone.py` OBJECT_DESTROYED without
  `setup_in_graveyard`; `test_card_lys_alana_dignitary`).
