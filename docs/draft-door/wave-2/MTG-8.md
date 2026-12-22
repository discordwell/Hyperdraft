# MTG-8: Mana is right

Wave 2, in the same wave as MTG-4 and MTG-16 (disjoint files). Depends on MTG-1 and MTG-3 (merged in wave 1). Later units that need it: MTG-5 (wave 3, owns `priority.py` next), MTG-6 (wave 3, wires the served cards MTG-4 lists), MTG-7 (wave 4, takes mana abilities out of the client's action list and leaves auto-pay as the only way most players make mana), MTG-9 (wave 5, the port). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-8. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for normal mechanics to work as printed. Magic's mana does not today. This unit makes mana behave as the rules say, for a person who taps a land by hand and for the auto-pay that pays a spell's cost.

What a player or a caller sees when it is done:

- **Mana does not carry over.** Today no code ever empties a mana pool: `Game.empty_mana_pools` (`src/engine/game.py:1367`) has no caller. Mana tapped in one step is still there in the next step and the next turn, so a player can tap every land every turn and cast a seven-drop off two lands (`mtg.play.md` break 2; `mtg.md` §1 item 8). After: every player's pool empties when a step or phase ends (CR 500.4).
- **A land that taps for one of two colours adds one.** Today a `{T}: Add {U} or {B}.` land tapped by hand adds both colours: one Restless Reef tap put `U` and `B` in the pool (probe below). After: the legal-action list offers one action per colour ("Activate Restless Reef: {T}: Add {U}." and "…{B}."), and each adds the one colour it names.
- **A creature that entered this turn does not tap for mana.** Today a Llanowar Elves that entered after the turn began is offered `mana:0` (probe below), because the offer asks `entered_zone_at == state.timestamp`, a test that turns false after the next event. After: the offer applies the rule auto-pay already applies (entered at or after the turn began, without haste: sick).
- **A creature's registered `{T}` ability works from its controller's next turn.** Today the Magic turn manager never clears `obj.state.summoning_sickness`, which the battlefield entry sets (`pipeline/handlers/zone.py:456`), and `activated.can_pay_activation` (`src/engine/activated.py:434-441`) refuses every `{T}` ability of a creature whose flag is set. So a creature that came into play through the stack never offers its registered `{T}` ability again: Bloom Tender (Fae but Mid), Heritage Druid, Rhys the Redeemed and Sting-Slinger in today's served decks (probe below). After: the flag is cleared at the start of its controller's turn, as the other engines' turn managers already do for theirs.
- **Auto-pay reads Verge conditions.** Today auto-pay counts Floodfarm Verge as making `{W}` and `{U}` with no condition, so a Verge and a Mountain pay `{U}` (probe below). After: auto-pay taps a source only for a mana ability whose "Activate only if" clause holds now, read by the same reader the legal-action list uses.
- **Auto-pay counts every mana a source makes.** Today a source counts as one unit of mana. Bloom Tender ("For each color among permanents you control, add one mana of that color.") counts for nothing, and Suspended Island ("As long as it has a time counter, it has '{T}: Add {U}{U}.'") counts as one `{U}` whether or not it has the counter. After: Bloom Tender pays one mana of each colour among its controller's permanents, Suspended Island pays `{U}{U}` while it has a time counter and nothing without one, and Lys Alana Dignitary pays `{G}{G}` while its condition holds.

Nothing else about how Magic plays changes in this unit: what spells and non-mana abilities are offered, combat, and the bots' logic stay as they are.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §4.7 row MTG-8; §3.1, the MTG row; §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3 (this unit owns `turn.py`, `priority.py` and `mana.py` in wave 2); §4.8, the three rows that name MTG-8.
- `docs/draft-door/games/mtg.md`: §1 items 8 and 9, §3 "Where it is wrong or blind" items 2 and 6, §6 "Breaks shown from the code" item 3, §7 units 2, 3 and 13. `docs/draft-door/games/mtg.play.md` breaks 2 and 13.
- Wave-1 reports: `wave-1/reports/MTG-1.md` (how auto-pay plans a payment now: `_plan_payment`, `get_untapped_mana_sources`, `taps_when_paying`, the bot's filter; "Not done"; "Breaks for others"), `MTG-3.md` (the text-ability reader and the "Activate only if" reader in `priority.py`, rounds 2 and 3), `INTEGRATION.md` (the closing section "For the intake: MTG-1's and MTG-3's breaks", and the `[mtg]` recording re-recorded at `d5079f241`).
- The code:
  - `src/engine/turn.py:140-220` (`run_turn`, the turn-start stamp at `:166`, `_reset_turn_state`) and `:685-697` (`_set_phase`, `_set_step`).
  - `src/engine/combat.py:138-149`, `:246-248`, `:309-324` (the combat manager sets the combat steps through `turn_manager._set_step`) and `:513-528` (the turn-start rule for attackers). Read only: MTG-16 owns `combat.py`.
  - `src/engine/mana.py:517-535` (`LandManaSource`, `_TAP_FOR_ONE_MANA`), `:572-760` (`get_untapped_lands`, `get_untapped_mana_sources`, `taps_when_paying`, `_tap_for_one_mana`, `_summoning_sick`, `_get_land_mana_production`, `_parse_mana_abilities_from_text`, `get_available_mana`), `:762-880` (`can_cast`, `_plan_payment`, `_fill_slots`), `:881-1070` (the lands-only solver: `_can_pay_with_lands`, `find_auto_tap_solution`, `execute_tap_solution`, `_execute_tap_solution`, `TapSolution` at `:538`), `:1071-1113` (`pay_cost`), `:1159-1162` (`empty_pools`).
  - `src/engine/priority.py:108-205` (the text-ability and clause regexes, `_TextManaCost`, `_read_text_mana_cost`), `:207-252` (`_parse_text_abilities`), `:2310-2376` (`_max_affordable_x`, which reads `get_available_mana`), `:2532-2577` (the text-ability loop of `_get_activatable_abilities`), `:2581-2697` (`_payable_text_mana_cost`, `_text_mana_cost_context`, `_pay_text_mana_cost`), `:2699-2809` (`_get_text_abilities`, `_activation_condition_holds`, `_matches`), `:2811-2816` (`_parse_mana_symbols`), `:4464-4566` (the `mana:` execution path).
  - `src/engine/mode_adapter.py:323-338` (`GameModeAdapter.tap_ability_blocked_by_summoning_sickness`, the stale test) and `:505-506` (Hearthstone's override). Read only: SRV-2 owns `mode_adapter.py`.
  - `src/ai/engine.py:1195-1220` (the bot drops a `mana:` action when `ManaSystem(state).taps_when_paying(source)` is true). Read only.
  - The cards: Restless Reef (`src/cards/lost_caverns_ixalan.py:7924`), Floodfarm Verge (`src/cards/duskmourn.py:9964`), Bloom Tender (`src/cards/lorwyn_eclipsed.py:5390`, whose setup at `:2407` returns `[]`; and `src/cards/custom/fae_but_mid.py:5251`, whose setup `_bloom_tender_setup` at `:12718` registers a `{T}` ability), Lys Alana Dignitary (`lorwyn_eclipsed.py:5523`), Suspended Island (`src/cards/custom/temporal_horizons.py:2952`, served from the `TMH` domain). Read only.

## Files you own

- `src/engine/turn.py`
- `src/engine/priority.py`: the mana-ability offer and execution only (the text mana lines of `_get_activatable_abilities`, `_payable_text_mana_cost`, `_pay_text_mana_cost`, the `mana:` branch of the execution path, `_parse_mana_symbols`, and the reader helpers they use). Moving a helper out of `priority.py` into `mana.py` unchanged is allowed; changing what a non-mana text ability, a loyalty ability or a spell does is not.
- `src/engine/mana.py`
- New: `tests/test_mtg_mana_pool.py`, `tests/test_mtg_mana_rules.py`

## Do not touch

- `src/engine/mode_adapter.py`, `src/server/**`: SRV-2 owns them in wave 2. This unit stops calling `tap_ability_blocked_by_summoning_sickness`; it does not delete it (see "Breaks to report").
- `src/engine/combat.py`, `src/engine/activated.py`, `src/engine/pipeline/**`: MTG-16 owns them in wave 2. `can_pay_activation` keeps reading `obj.state.summoning_sickness`; step 3 makes that flag true to its meaning.
- `src/engine/game.py` (ENG-ZONE in wave 2): `Game.empty_mana_pools` stays, uncalled; report it.
- `src/engine/queries.py`: ENG-ZONE makes `has_ability` read keywords printed in rules text in this wave. Your haste checks call `has_ability` and need no change for it.
- Every card file and every deck file (MTG-4 in wave 2, MTG-6 in wave 3). A card that cannot be read without a card-file change is listed, not edited.
- `src/ai/**`: the bot's filter reads `taps_when_paying`; keep that method's name and signature (`taps_when_paying(obj) -> bool`, called on a fresh `ManaSystem(state)` with no pools).
- The text loyalty path (`priority.py:4411-4461`) and the spell paths of `priority.py`, even where you find them wrong (see "Breaks to report").
- `tests/test_any_color_mana.py`: "Add one mana of any color" tapped by hand still adds `{C}`; this unit keeps that.

## What is true at the base (reproduce first)

`<scratch>` is your scratch folder; `<run-scratch>` is the run's, whose path the coordinator gives. The probe used for this brief is `<run-scratch>/hd/w2/_plan/mtg8_probe.py`. Run from your worktree root with `PYTHONPATH=.`. At `2ecfae5aa` it printed:

```
1 reef offers [('mana:0', 'Activate Restless Reef: {T}: Add {U} or {B}.')]
1 reef produces ['U', 'B']
2 fresh elf offers [('mana:0', 'Activate Llanowar Elves: {T}: Add {G}.')] entered 30 ts 32 turn_start 29
3 verge+mountain can_cast {U}: True offers ['Activate Floodfarm Verge: {T}: Add {W}.']
4 Bloom Tender None offers [] can_cast {G}{G}: False
4 Bloom Tender FBM offers [] can_cast {G}{G}: False
5 suspended island offers [] can_cast {U}{U}: False
6 produced ['R']
6 pool after step change: ManaPool({'R': 1})
```

Line 4 filters `mana:` actions only: the Fae but Mid Bloom Tender offers an `activated:0` action instead (its registered ability), and with a Llanowar Elves beside it auto-pay still cannot pay `{G}{G}`, so Bloom Tender adds nothing to auto-pay. The second probe, `<run-scratch>/hd/w2/_plan/tap_ability_sick.py`, moves a creature with a registered `{T}: Draw a card.` from hand to battlefield by `ZONE_CHANGE`, then stamps a later turn start, and printed `summoning_sickness flag True ... offered: []`. Reproduce each of these at your base before you change anything, and keep the outputs for the report.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base

At your base, before any edit: run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_priority_rules.py tests/test_ai_regressions_w1.py tests/test_any_color_mana.py tests/test_restricted_mana.py tests/test_land_patterns.py tests/test_phase5b_shockland.py tests/test_phase5b_activated_land_sweep.py tests/server/test_client_state_snapshots.py` and keep the output. Record the Magic client state with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`. Run both probes above.

### Step 1. Pools empty at the end of each step and phase

In `TurnManager._set_phase` and `_set_step` (`turn.py:685-697`), empty every player's pool through `self.mana_system.empty_pools()` before the new phase or step begins. The combat steps are set by `CombatManager` through `turn_manager._set_step` (`combat.py:148`, `:248`, `:311`, `:324`), so they are covered.

- `turn_manager.mana_system` is set by `Game` (`game.py:135`) and is not defined in `TurnManager.__init__`; read it with `getattr`.
- Empty only a Magic `ManaSystem` (`isinstance(self.mana_system, ManaSystem)`). Depths' `DepthsChargeSystem` reaches this `_set_step` through Magic's `CombatManager` until DEP-4 (wave 3) gives Depths its own combat manager; its pools must not change. No other engine's turn manager calls `_set_step` or `_set_phase` (`grep -n "_set_step\|_set_phase" src/engine/*_turn.py` prints nothing at `2ecfae5aa`).
- No served card keeps unspent mana between steps (a census of served card text for "don't lose" and "lose unspent" found none: `<run-scratch>/hd/w2/_plan/served_text_grep.py "don't lose|lose unspent"`). Electro, Fire Lord Ozai and a Bloomburrow attacker print it; none is served. Name them in the report for MTG-6; do not build that rule.

### Step 2. A choice of colour is a choice

1. Read a text mana ability's output as a list of options, each the mana one activation adds: `{T}: Add {U} or {B}.` is two options of one unit, `{T}: Add {U}, {B}, or {R}.` three, `{T}: Add {C}{C}.` one option of two units. Read up to the first period of the effect, so a trailing "Spend this mana only …" or "Activate only if …" sentence is not read as mana.
2. In the text-ability loop (`priority.py:2571-2577`), a line with one option keeps its action as today (`ability_id` `mana:<idx>`, the same description). A line with several options gives one action per option: `ability_id` `mana:<idx>:<option letters>` (for example `mana:0:U`), description `Activate <name>: {T}: Add {U}.`, the line with the chosen option in place of the choice.
3. In the execution path (`:4464-4566`), produce exactly the option the action names. A `mana:<idx>` action on a line that has a choice adds nothing and returns `[]` (a crafted request; refusals get a reason in MTG-5).
4. "Add one mana of any color" and "Add two mana in any combination of colors" keep today's colourless fallback (`:4533-4566`); `tests/test_any_color_mana.py` pins it, and MTG-7 takes mana actions off the client's list in wave 4.

### Step 3. Summoning sickness, one rule per path

1. In `TurnManager.run_turn`, right after the turn-start stamp (`turn.py:166`), set `summoning_sickness = False` on every permanent the active player controls (CR 302.6: under its controller's control continuously since their most recent turn began). Magic is the only game that plays through this `run_turn`: the other engines' turn managers override it (`grep -n "def run_turn" src/engine/*_turn.py` at `2ecfae5aa`: Clankers, Depths, Finance, Hearthstone, Minecraft, Pokémon, SCP, Yu-Gi-Oh, and Cats' unplayed copy). The one exception at the base is Cats' Watch-bot, which loops the Magic `TurnManager` by mistake until CATS-3 stops it in this wave; no Cats file reads the flag (`grep -n summoning_sickness src/engine/cats.py src/server/modes/cats.py` prints nothing). This makes `can_pay_activation`'s flag check (`activated.py:434-441`) correct for Magic without editing `activated.py`.
2. In `_payable_text_mana_cost` (`priority.py:2597-2602`), stop calling the mode adapter's `tap_ability_blocked_by_summoning_sickness`, whose Magic body is the stale `entered_zone_at == state.timestamp` test (`mode_adapter.py:334`). Ask the rule auto-pay uses, `ManaSystem._summoning_sick` (`mana.py:666-676`): sick when it entered at or after the turn began and has no haste. Make it public (`summoning_sick`) and keep one copy. Only Magic cards print `{T}: Add` (`grep -rl "{T}: Add" src/cards | grep -v "^src/cards/custom/\|^src/cards/[a-z_]*\.py$"` prints nothing at `2ecfae5aa`), so no other mode's mana system reaches this call. The legal-action list then offers a creature's text mana ability exactly when auto-pay may tap it, which is MTG-1's rule.

### Step 4. One reader of a permanent's mana abilities

Today three readers disagree: `priority.py` reads abilities, conditions and costs for the offer (MTG-3); `mana.py` reads lands by subtype and a text regex (`_get_land_mana_production`, `_parse_mana_abilities_from_text`) and creatures by a stricter regex (`_tap_for_one_mana`) for auto-pay. That disagreement is the cause of the Verge and multi-mana faults. Make one reader in `mana.py`, used by the offer, the execution and auto-pay. A shape that fits (yours to change, say what you chose):

```python
@dataclass(frozen=True)
class ManaAbility:
    index: int                                   # position in the card's text abilities: the N of "mana:N"
    text: str                                    # the ability as written
    options: tuple[tuple[ManaType, ...], ...]    # what one activation adds, one entry per choice
    tap_only: bool                               # its whole cost is {T}
    restricted: bool                             # carries "Spend this mana only ..."
```

1. The reader takes the permanent, its controller and the state, and returns the abilities whose "Activate only if" clause holds now (MTG-3's three clause forms; an unreadable clause does not hold, as today). It reads basic land types as today (`mana.py:681-691`, CR 305.6).
2. Two text forms it does not read today, needed by served cards:
   - Bloom Tender's "For each color among permanents you control, add one mana of that color.": one option, one unit of each colour among the controller's permanents (none when they have no coloured permanent).
   - Suspended Island's "As long as it has a <kind> counter on it, it has '<ability>'": the quoted ability, only while the permanent has that counter.

   Both are read from rules text, so they hold for every printing that carries the text (the Lorwyn Eclipsed and Fae but Mid Bloom Tenders alike). Offer them on the legal-action list like any text mana ability. The Fae but Mid Bloom Tender also registers an `activated:` ability (`fae_but_mid.py:12748`); leave it, and report the duplicate offer for MTG-6.
3. Moving MTG-3's pure helpers (`_parse_text_abilities`, the clause regexes, `_activation_condition_holds` and `_matches` as functions of the state) from `priority.py` into `mana.py` is allowed. `priority.py` imports them from there, and the non-mana text abilities and loyalty abilities read exactly what they read today: `tests/test_mtg_priority_rules.py` passes unchanged. `activated.py` imports `mana.py` at module level, so `mana.py` imports `activated` inside a function if it needs `parse_activation_cost`.
4. Keep treating any cost step outside the kinds the mana path pays (`priority.py:155`, `_TEXT_MANA_STEPS`) as unpayable. MTG-16 changes `activated.parse_activation_cost` in this wave so that a cost part it cannot read becomes a step of its own kind instead of being dropped; your reader must refuse such an ability, as `_read_text_mana_cost` does today.

### Step 5. Auto-pay reads the reader

1. `get_untapped_mana_sources` (`mana.py:607-632`) and `get_untapped_lands` (`:572-605`) build their sources from the reader: for each untapped permanent the player controls (a creature not `summoning_sick`), the abilities that are `tap_only` and not `restricted`.
2. A source whose option makes several units (Bloom Tender, Suspended Island, Lys Alana Dignitary, `{C}{C}` lands) gives the planner every unit, and tapping it makes all of them. Units the cost does not need go to the pool, where step 1 empties them at the end of the step. A source with several tap-only abilities is tapped for at most one of them; choose how, and say how in the report.
3. One planner pays. `pay_cost` (`:1071-1113`) first tries the lands-only solver (`find_auto_tap_solution`) when nothing floats; that solver reads lands without conditions, so it would still pay `{U}` from a Verge and a Mountain. Delete the lands-only path and its helpers (`_can_pay_with_lands`, `find_auto_tap_solution`, `execute_tap_solution`, `_execute_tap_solution`, `TapSolution`), so `can_cast` and `pay_cost` both use `_plan_payment`. At `2ecfae5aa` nothing outside `mana.py` names them (`git grep -n "find_auto_tap_solution\|execute_tap_solution\|_can_pay_with_lands\|TapSolution" HEAD -- src tests scripts .claude .codex frontend/src`); grep again before you delete.
4. `taps_when_paying(obj)` answers from the reader: true when auto-pay may tap `obj` now. `get_available_mana` (`:749-760`) counts every unit a source makes; it is the upper bound `_max_affordable_x` (`priority.py:2343-2352`) starts from.
5. `_get_land_mana_production` and `_parse_mana_abilities_from_text` are read by tests (`tests/test_land_patterns.py:76-92`, `:335`; `tests/test_phase5b_activated_land_sweep.py:171`, `:328`; `tests/test_phase5b_shockland.py:298-310`) as "the colours this land can make". Keep both (the tests that call them are not your files), built on the reader, returning the same colours for those inputs; `{G}{G}` still reads as `[GREEN]` there (a colour list, not a count).

## Open items the planner gave this unit

Each was found in wave 1. Reproduce it first (the probes above), then fix it.

- A `{T}: Add {U} or {B}.` land tapped by hand adds both colours (MTG-1; `priority.py:4498-4531` at `2ecfae5aa`): step 2.
- A mana creature's ability is offered the turn it enters (MTG-1; the call at `priority.py:2597-2602`, the stale test at `mode_adapter.py:334`): step 3.
- Auto-pay ignores Verge conditions and counts one mana for a source that makes more (MTG-3, MTG-1; `mana.py:678-747`, `:642-664`): steps 4 and 5.
- Pools never empty (MTG-1 "Breaks for others"; `mtg.md` §7 unit 3): step 1.

Added by this brief, from the probe `tap_ability_sick.py`: the Magic turn manager never clears the summoning-sickness flag, so a creature's registered `{T}` ability is never offered after it enters through the stack (step 3).

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Put them in `tests/test_mtg_mana_pool.py` (step 1) and `tests/test_mtg_mana_rules.py` (steps 2-5). Build boards with real card definitions from `ALL_CARDS` and the set registry (`src.cards.set_registry.get_cards_in_set("FBM")`, `"TMH"`), as `tests/test_mtg_priority_rules.py` does. Each test must fail at the base:
   - Mana tapped in a main phase is gone when combat begins; mana tapped on one turn is gone on the next: a player who tapped five lands on their turn cannot cast a `{7}` spell on their next turn with two untapped lands. Show one of these through `run_turn` (the turn manager's own flow, with an action handler that taps every land in the first main phase and passes otherwise), not only through direct `_set_step` calls.
   - Restless Reef offers two actions; activating the `{U}` one leaves exactly one `{U}` in the pool and no `{B}`; the `{B}` one the reverse.
   - A Llanowar Elves that entered by `ZONE_CHANGE` after the turn began offers no mana action; on its controller's next turn it does.
   - A creature with a registered `{T}` ability (a test card like the probe's, and the served Fae but Mid Rhys the Redeemed, `{2}{G/W}, {T}`) that entered by `ZONE_CHANGE` offers that ability on its controller's next turn, and not on the turn it entered. Do not use Sting-Slinger: its cost holds "Blight 1", which MTG-16 makes unpayable in this wave.
   - Auto-pay cannot pay `{U}` from Floodfarm Verge and a Mountain; it pays `{W}{U}` from Floodfarm Verge and a Plains.
   - Bloom Tender (both printings) beside a green and a blue permanent pays `{G}{U}` alone, and both units come from one tap.
   - Suspended Island with a time counter pays `{U}{U}` alone; with none it pays nothing and offers nothing.
   - Lys Alana Dignitary pays `{G}{G}` with an Elf card in its controller's graveyard and nothing without.

   Use PLAN §4.2's form for the base run: `git diff <base>..HEAD -- src/engine/turn.py src/engine/priority.py src/engine/mana.py | git apply -R`, run the two new files, then `git checkout -- src/engine/turn.py src/engine/priority.py src/engine/mana.py`. A plain `PYTHONPATH=<hd-bots>` run from your worktree is not a base run.
2. **Both probes at your head** print the fixed behaviour: one colour per Reef action, no mana action for the fresh Elf, `can_cast {U}: False` for the Verge and the Mountain, `True` for Bloom Tender's two colours and Suspended Island's `{U}{U}`, an empty pool after the step change, and the registered `{T}` ability offered.
3. **The tests that read the mana system** pass, each changed id named with its cause: the step 0 command at your head. Also the 57 files MTG-1 named that touch the mana system or legality: `git grep -l "mana_system\|pay_cost\|can_cast\|get_legal_actions\|ManaCost" -- 'tests/*.py'`, Hearthstone files aside.
4. **No caller is left for what you deleted** (step 5.3): the grep at your head prints only your own test lines, if any.
5. **A seeded bot game still ends.** Rerun MTG-1's slow-game probe, or an equivalent: two `AIEngine('medium')` seats through `game.set_ai_action_handler`, `golgari_midrange_netdeck` against `sc64_2026_02_02_3rd_mono_red_aggro_netdeck` and `azorius_simulacrum_netdeck` against `mono_red_netdeck`, seeds 1-3, 30-turn cap. Every game ends by a win or the cap, no `get_action` raises, and no game takes more than three times its base time.
6. **`python3 -c "import src.server.main"`** exits 0.
7. **The recording**, as under "Recordings" below.
8. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you `base.xml` and `base_direct.txt`, made at the wave-2 base; the run's prompt names their paths. Each difference is one of: your new ids, all passed; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]`, changed on purpose; any other id whose outcome changed, named with its cause. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every spell and non-mana ability the legal-action list offers today, and what each does. Loyalty abilities, flash, targets, hand and graveyard abilities stay as MTG-3 left them: `tests/test_mtg_priority_rules.py` passes unchanged.
- "Spend this mana only …" mana is never auto-paid (`tests/test_restricted_mana.py`).
- A mana ability with a cost beyond `{T}` (Gene Pollinator, Tatooine's `{1}, {T}`) is still offered by hand and never auto-paid.
- Hearthstone, Pokémon, Depths and every other engine: their pools, turn managers and recordings.
- `taps_when_paying(obj) -> bool` keeps its name and signature.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Magic client state at every decision point of one seeded human-against-bot game with `tests/fixtures/client_state/mtg.json.gz`. This unit changes how Magic plays (pools empty, sources tap differently, registered `{T}` abilities come back) and what the server sends (the labels of choice lands). So:

1. Record at your head with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json` and compare it with step 0's base recording, every snapshot and every path.
2. Name each difference and its cause. Check the causes by putting back one step's change at a time and recording again: the differences that step caused disappear, and no others.
3. Run the other nine recordings at your head (`pytest tests/server/test_client_state_snapshots.py`): they pass unchanged.
4. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose. The wave's integration re-records Magic once on the merged head (PLAN §4.2); MTG-4 and MTG-16 change the same recording in this wave.

## Breaks to report, not fix

- `GameModeAdapter.tap_ability_blocked_by_summoning_sickness` (`mode_adapter.py:323-338`) and Hearthstone's override (`:505-506`) have no caller after step 3. MC-3 owns `mode_adapter.py` in wave 3.
- `Game.empty_mana_pools` (`game.py:1367-1369`) still has no caller. ENG-RNG owns `game.py` in wave 3.
- Two copies of the turn-start rule remain: `ManaSystem.summoning_sick` and `CombatManager._can_attack` (`combat.py:517-528`), beside the flag step 3 keeps true. Name them for a later unit that owns both files.
- The text loyalty path (`priority.py:4411-4461`) writes the loyalty count and also emits `COUNTER_ADDED` or `COUNTER_REMOVED`, whose handler applies it again: at `2ecfae5aa` Ugin, Eye of the Storms' `+2` takes loyalty from 6 to 10, and Ral, Crackling Wit is offered its text loyalty abilities beside its registered ones (probe `<run-scratch>/hd/w2/_plan/pw_double.py`). MTG-6 (Ugin) and MTG-5 (`priority.py` in wave 3).
- Any served card your reader cannot read, with its text.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **A test that fails at the base** (PLAN §4.2). `PYTHONPATH=<hd-bots>` does not run the base: pytest imports your worktree's `src`. Reverse only your source change in your worktree (`git diff <base>..HEAD -- <source files> | git apply -R`), run the test, then `git checkout -- <those files>`.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Both probes' output at the base and at your head.
- The reader as built: its data shape, where it lives, which helpers moved out of `priority.py`, and how a source with several tap-only abilities is tapped.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Each difference in the Magic recording, with its cause and the check that proved it.
- Proof 5's games: result, turns and time per game, base and head.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, including the ones listed under "Breaks to report".
