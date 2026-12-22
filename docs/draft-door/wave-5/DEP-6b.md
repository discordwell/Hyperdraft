# DEP-6b: The six dead Depths cards outside the served decks do what they print, ABYS text is rendered from its data, and a census of every card whose text the code does not do

Wave 5. Needs DEP-6 (wave 4, merged on `hd-bots` at `ce560a848` with wave 4's closing). Runs beside DEP-8 (∥, the forward model, `depths_turn.py` and `depths_combat.py`) and DEP-9 (∥, the board and `depths_mode.py`); none of the three touches another's files, and none needs another. Later units that build on it: DEP-11 (wave 7: pinnacle decks, which may offer ABYS decks and read this unit's census), DEP-12 (wave 8: the wiki, whose card pages print the text this unit renders and whose glossary starts from `src/cards/depths/keywords.py`). Plan: `docs/draft-door/PLAN.md` §4.7 row DEP-6b; §3.2 rule 4 (design notes deleted, not moved); §3.5 items 1, 4 and 5 (what the wiki checks against card text); §4.11 (the checker moved this unit out of DEP-6); §4.12 item 69. Brief written 2026-12-14. Every line number below was read at `ce560a848`; if one has moved at your base, find the code by name.

## Goal

The owner asked for normal mechanics that work as printed, and for a wiki whose every card does what its page says (PLAN §3.5). DEP-6 made every card in the four served decks do what it prints and gave SUBS one keyword vocabulary. Outside the served decks, Depths still prints what its code does not do:

- **Six named cards do nothing they print.** Echo Repeater and Loaded Tubes grant Homing by writing `_temp_keywords_eot`, which nothing reads (`src/cards/depths/submarine_fleet/wolfpack.py:335-336`, `:803-804`). Magma Intake's granted ability uses the key `effect`, which the attach path does not read, so it grants nothing (`abyssal_expanse/thermals.py:54-62`; `src/engine/attach.py:428-439` reads `effect_fn`). Glass-Sphere Observer's ability gains 1 TC and draws nothing, though its description says "Draw and gain TC." (`research.py:45`). Leviathan Wake, a Doctrine, pumps itself (`leviathans.py:30`). Apex Sounding, a Doctrine, carries an attack trigger, and a Doctrine never attacks (`leviathans.py:62`).
- **85 of the 180 ABYS cards print a placeholder**, one of six sentences that say nothing a card does ("Large pressure threat.", `leviathans.py:55`; "Formation and escort support.", `convoy.py:53`; "Scan/minefield support Vessel.", `minefield.py:50`; "Research scan/draw support.", `research.py:58`; "Salvage attrition Vessel.", `salvage.py:54`; "Vent/pressure support for the Thermals archetype.", `thermals.py:111`). Magma Intake prints a design note ("ABYS approximates the printed charge valve…", `thermals.py:61`).
- **77 ABYS cards do not name a keyword they have**, or name it as code ("silent_running", "reach").
- **No list says which cards still do other than they print**, so a deck can serve one, and DEP-11 cannot tell which ABYS decks it may offer.

**What a player sees when it is done** (in the deckbuilder and the Watch view today, and in DEP-11's decks and DEP-12's wiki later): every ABYS card's text is rendered from the data the engine runs, names each keyword it has by its display name, and states each effect with the numbers the code uses; the six named cards do what their text says.

**What a caller sees:** each ABYS builder in `src/cards/depths/abyssal_expanse/_mechanics.py` carries the sentence its arguments make, and a card's text is the join of its keywords and its builders' sentences, so the text and the effect cannot drift apart (PLAN §3.5 item 4). A census, committed as a table in a test, names every Depths card whose printed text the code does not do, with why, and fails if a served deck holds one.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` ("everything is an event").
- PLAN §3.2 rules 1, 2 and 4; §3.5 items 1 to 5; §4.2 ("Recordings", "A test that fails at the base", "Tests a deliberate change flips", "New test files"); §4.7 rows DEP-6, DEP-6b, DEP-11, DEP-12; §4.11 (the DEP-6 rows); §4.12 items 68 to 70.
- `docs/draft-door/wave-4/DEP-6.md`, "Moved to DEP-6b (wave 5): not this unit's" (the last section): the first draft's step 5 (the six cards) and step 6 (the rendering and the census), written for you. This brief wins where they differ.
- `docs/draft-door/wave-4/reports/DEP-6.md`: "As built" (`make_crush_dive_trigger`, `fires_once_this_turn`, `card_targets`, `scan_event`, `depths_target`), "`keywords.py` and the step-6 texts", "Breaks for other units" (the DEP-6b line and the census list).
- `docs/draft-door/games/depths.md` §5 "Card code that does nothing" (lines 129-140) and §7 units 6 and 8. `docs/sets/ABYS.md` (the set's design: what each mechanic means). `docs/games/depths.md:145` (the keywords).
- The code at `ce560a848`:
  - `src/cards/depths/keywords.py` (31 lines, DEP-6's): `KEYWORDS`, `CRUSH_DIVE`, `MECHANICS`.
  - `src/cards/depths/abyssal_expanse/_mechanics.py` (545 lines), whole: `compose_setups` (`:57-68`); `abys_vessel` … `abys_doctrine` (`:76-97`); `make_salvage_setup` (`:196-216`); `make_vent_setup` (`:219-246`, a dive to DEEP or CRUSH); `make_formation_attack_setup` (`:277-311`, `same_depth_only`); `make_scan_etb_setup` (`:314-335`); `make_pressure_setup` (`:338-358`, while at DEEP or CRUSH); `make_same_depth_lord_setup` (`:361-386`); `make_depth_end_charge_setup` (`:389-401`, at the Surface phase's end); `make_dive_phase_scan_setup` (`:404-415`); `make_damage_flagship_draw_setup` (`:418-428`); `make_simple_activated_setup` (`:431-464`: its effect takes a sent target, else the opposing Vessel with the least hull; `depths_grants_activated_ability` `:463`); `action_damage`, `action_scan_damage`, `action_draw_charge`, `action_create_drones` (`:467-501`); `pressure_count` and `make_pressure_count_setup` (`:504-517`). The module docstring (`:1-15`) says targets are chosen deterministically because no target prompt exists; DEP-6 added one for SUBS.
  - Every ABYS card file: `convoy.py`, `leviathans.py`, `minefield.py`, `research.py`, `salvage.py`, `thermals.py` (each a dict of hand-written cards, a `_SPECS`/`_VESSELS`/`_EXTRA_SPECS` list of tuples, and the loop that builds them with a placeholder text), `abyssal_expanse/__init__.py`.
  - `src/cards/depths/submarine_fleet/_factories.py` (525 lines): `_attach` (`:40`), `make_vessel` (`:59`), `make_crew` (`:116`), `make_weapon` (`:164`, `granted_activated_abilities`), `make_mine` (`:242-277`), `make_action` (`:281`), `card_targets` (`:319`), `make_doctrine` (`:338`), `fires_once_this_turn` (`:442`), `make_crush_dive_trigger` (`:459`).
  - `src/cards/depths/submarine_fleet/wolfpack.py`: Echo Repeater (`:314-349`), `_attacking_allied_submarines`, Loaded Tubes (`:798-816`).
  - Read only: `src/engine/attach.py:391-460` (the keys a granted ability takes: `cost`, `effect_fn(host, state, targets)`, `description`, `once_per_turn`, `once_per_game`, `targets_required`, `target_kind`); `src/engine/pipeline/handlers/pt.py:69-110` (`GRANT_KEYWORD` with `duration` `end_of_turn` adds a temporary keyword, which `depths_turn._sweep_eot_modifiers` removes); `src/engine/depths_combat.py:294-322` (the depth modifier skips a Homing source); `src/cards/interceptor_helpers.py` `make_activated_ability` (`:7120-7134`: `once_per_turn`), `make_dynamic_pt_boost`, `make_attack_trigger`; `src/engine/depths.py` `charge_event`, `activate_ability` (`:1058-1124`).
  - Tests: `tests/cards/depths/` (whole: `depths_card_rig.py`, the census of DEP-4 `test_depths_card_census.py`, DEP-6's `test_depths_card_text.py` for SUBS, `test_depths_card_targets.py`); `tests/test_depths_abyssal_expanse.py` and `tests/test_depths_optimized_decks.py` (they build the ABYS decks; they must keep passing).

## Files you own

- `src/cards/depths/**`, but not `src/cards/depths/decks.py`, `submarine_fleet/decks.py` or `abyssal_expanse/decks.py` (the deck lists are DEP-11's).
- `tests/cards/depths/`. Name every new file `tests/cards/depths/test_depths_card_*.py`; add no `__init__.py`; give any helper a basename no other test file has. You may edit DEP-4's and DEP-6's files there.
- Your report: `docs/draft-door/wave-5/reports/DEP-6b.md`.

## Scope against the plan's row

- **The census is a committed table, not only a report.** The row asks for the census "in the report, for DEP-11". A table in the report goes stale the day a card is fixed; a table in `tests/cards/depths/test_depths_card_census.py`, with a test that no served deck holds a listed card and that each listed card exists, keeps DEP-11 from serving one and tells it what to fix first. The report carries the same table.
- **The census's cards are listed, not fixed.** The row names the cards DEP-6 met (Strike Group Bonsai, Periscope Sweep's and Reload at Dock's direct writes, the seven stubs) "for the census". This unit fixes the six named cards and renders ABYS text; every other card the code does not do goes in the census with its reason. None is in a served deck (checked by the brief writer: none of the sixteen names is in `SUBS_wolfpack`, `SUBS_silent_hunter`, `SUBS_carrier` or `SUBS_deep_strike`).
- **A sentence names its mechanic only where the mechanic is what the code does.** `make_formation_attack_setup(same_depth_only=False)` counts attacking allies at any band, which is not Formation as the set defines it (allies at its band). Render what it does ("When this attacks with another Vessel, …"), not "Formation 1". Name every such case in your report.

## Do not touch

- The deck lists (`src/cards/depths/decks.py`, `submarine_fleet/decks.py`, `abyssal_expanse/decks.py`): DEP-11's. A card a deck holds keeps its name and cost.
- `src/engine/**` (DEP-8, SRV-3), `src/cards/interceptor_helpers.py` (MTG-20), `src/ai/**`, `src/server/**`, every frontend file, `frontend/src/data/rulesSheets/depths.md` (DEP-12).
- `tests/ai/depths/*` (DEP-8 this wave, DEP-10 next), `tests/test_depths_*.py`: they must pass; a flip goes in your report (PLAN §4.2).
- `tests/server/snapshot_recorder.py`, `tests/test_depths_event_log_unchanged.py` and every fixture: never commit a recording.

## What is true now

Counted or probed at `ce560a848` by the brief writer; reproduce each in step 0.

| Item | At the base |
|---|---|
| ABYS cards; SUBS cards (`DEPTHS_CARDS`, by `domain`) | 180; 150 |
| ABYS cards whose text is one of the six placeholders | 85 |
| ABYS cards whose text lacks the display name of a keyword they have (`depths_keywords` and `characteristics.abilities`, against `KEYWORDS`) | 77 |
| ABYS cards' types | 119 Vessels, 28 Actions (`INSTANT`), 14 Crew, 12 Doctrines (`ENCHANTMENT`), 5 Mines, 2 Weapons |
| A Vessel given Homing by `GRANT_KEYWORD` (`duration` `end_of_turn`), firing from SURFACE at DEEP (Coastal Raider, power 3) | deals 3 (without the grant: 1): a granted Homing skips the depth modifier, so `GRANT_KEYWORD` is the way to grant it (probe `hd/w5/_plan/dep/probe_granted_homing.py` in the run's scratch folder) |
| Echo Repeater attacks with another Submarine | the ally gains no Homing (`_temp_keywords_eot` is read by nothing) |
| Loaded Tubes cast on a Submarine | +3/+0, no Homing |
| Magma Intake attached | the host gains no ability (`effect`, not `effect_fn`) |
| Glass-Sphere Observer's `{1S}` | +1 TC, no draw; usable again the same turn |
| Leviathan Wake with two of your Vessels at DEEP and a Leviathan in play | the Leviathan gets +0/+0 (the Doctrine pumps itself) |
| Apex Sounding, a Leviathan attacking with another Vessel at its band | +0/+0 (the trigger is on the Doctrine) |
| The served decks hold any of the six, or any of DEP-6's census names | none |

## Open items the planner gave this unit

Reproduce each first and keep the output.

| # | Item | Found by | Step |
|---|---|---|---|
| §4.10 item 77 (moved here by the checker) | Glass-Sphere Observer does not draw | DEP-4 | 1 |
| §4.10 item 78 (moved here) | ABYS tuple text must follow `make_vent_setup`'s arguments | DEP-4 | 2 |
| §4.10 item 79, its Magma Intake part (moved here) | Magma Intake grants nothing | DEP-4 | 1 |
| row | Echo Repeater, Loaded Tubes, Leviathan Wake, Apex Sounding do other than they print | DEP-4, DEP-6 | 1 |
| §4.12 item 69 | Strike Group Bonsai taps both its Drones, so neither attacks; Periscope Sweep and Reload at Dock write `tapped` and `damage` directly; Deep Vector Doctrine, Bathyscaphe Pilot, Dive Master, Thermocline Cloak, Cold-Water Engineer, Hydrophone Operator and Scuba Saboteur are stubs | DEP-6 | 3 (the census) |

## Change

Commit each step on its own, in this order: step 1 changes what six cards do, step 2 only their text and the other ABYS texts, step 3 adds the census. Write each step's regression tests first and show them failing at the base.

### Step 0. Record the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/test_subs.py tests/ai/depths tests/cards/depths`; keep the output.
2. Record both Depths recordings to scratch: `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.base.json` and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.base.json.gz`. Each must equal its committed fixture.
3. Dump every card of `DEPTHS_CARDS` to scratch JSON (name, domain, types, subtypes, cost, power, toughness, `depths_keywords`, `depths_default_depth`, the `depths_*` attributes, text): `cards.base.json`. Step 2 changes only `text` in it.
4. `ruff check --select F --output-format concise` on each file you will edit; keep the counts.
5. Reproduce "What is true now" and the open items with your own probes (the rig: `tests/cards/depths/depths_card_rig.py`).

### Step 1. The six named cards do what they print

Each card's effect follows its text, or its text follows a better effect, as below; step 2 renders the ABYS ones' text.

1. **Echo Repeater** (`wolfpack.py:316-338`): when it attacks with another attacking Submarine of yours, that Submarine gains Homing until end of turn through a `GRANT_KEYWORD` event (`keyword` `homing`, `duration` `end_of_turn`), not `_temp_keywords_eot`. Which ally: the first in declaration order, as today; its text keeps "that other Submarine".
2. **Loaded Tubes** (`:800-816`): its target (`card_targets`, DEP-6's) gets +3/+0 and Homing until end of turn, the Homing through `GRANT_KEYWORD`.
3. **Magma Intake** (`thermals.py:54-62`): its granted ability uses `effect_fn(host, state, targets)` returning `charge_event(host.controller, host.id, tc=1)`, once each turn (`once_per_turn: True`). Its text drops the design note.
4. **Glass-Sphere Observer** (`research.py:45`): its `{1S}` ability draws 1 and gains 1 TC, once each turn. Give `make_simple_activated_setup` `draw` and `once_per_turn` arguments (`make_activated_ability` takes `once_per_turn`); a repeatable "1S: a card and 1 TC" would draw the deck.
5. **Leviathan Wake** (`leviathans.py:30`): "Your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +3." A dynamic boost over your Leviathans on the battlefield (`make_dynamic_pt_boost` with `pressure_count`), not over the Doctrine.
6. **Apex Sounding** (`leviathans.py:62`): "Whenever a Leviathan you control attacks with another of your Vessels at its band, it gets +1/+0 until end of turn." A trigger on your Leviathans' attacks (one REACT interceptor on `ATTACK_DECLARED` registered by the Doctrine), not on the Doctrine's own; since DEP-2 every attacker is marked attacking before any attack trigger fires.
7. Delete `_temp_keywords_eot` everywhere it is written; grep shows no reader.

Regression tests (`tests/cards/depths/test_depths_card_fixes.py`), one or more per card, each through the real path (combat through `DepthsCombatManager`, an ability through `depths.activate_ability`, a cast through `depths.cast_spell`):
- Echo Repeater attacking with another Submarine at SURFACE on a target at DEEP: that Submarine deals its full power (Homing skips the depth modifier), and next turn it has no Homing (base: reduced damage);
- Loaded Tubes on your Submarine: +3/+0 and Homing this turn, neither the next;
- Magma Intake attached: the host has an ability that turns 1 SC into 1 TC, and a second use that turn is refused (base: no ability);
- Glass-Sphere Observer's ability: hand +1, TC +1, SC −1, and a second use that turn is refused "Already used this turn" (base: no draw, second use accepted);
- Leviathan Wake with two of your Vessels at DEEP: your Leviathan +2/+0, a non-Leviathan +0, the cap at +3 with four (base: +0);
- Apex Sounding: an attacking Leviathan with another attacking Vessel of yours at its band gets +1/+0; alone, +0 (base: +0 both).

### Step 2. ABYS text rendered from its data

1. **The vocabulary.** Every keyword name and mechanic name a sentence uses comes from `src/cards/depths/keywords.py` (`KEYWORDS`, `MECHANICS`). Add a mechanic name there only if a builder needs one it lacks, and say which.
2. **Each builder carries its sentence.** Every `make_*_setup` and `action_*` in `_mechanics.py`, and `make_pressure_count_setup`, returns its callable with the sentence its arguments make, as an attribute (for example `setup.depths_text`). The rules: each number in the sentence is the argument the code runs with; each sentence names its mechanic by its vocabulary name when, and only when, the code is that mechanic (see "Scope against the plan's row"); a target the code chooses is said as the code chooses it ("the opposing Vessel with the least hull", unless a target is sent); bands by the names the board shows. Your words. Examples from DEP-6's first draft: `make_vent_setup(tc=1)` "Vent: gain 1 TC."; `make_pressure_setup(power=1)` "Pressure: +1/+0."; `action_damage(3)` "Deal 3 to the opposing Vessel with the least hull." `compose_setups` joins its parts' sentences in order.
3. **The makers render the text.** `abys_vessel`, `abys_crew`, `abys_weapon`, `abys_mine`, `abys_action` and `abys_doctrine` take no `text`. They render it from their arguments: a Vessel's keyword display names (in `KEYWORDS`' order), then its setup's sentence; a Crew's or Weapon's "Equipped Vessel gets +P/+H and <keywords>." and its granted abilities' "{cost}: …" sentences; a Mine's damage, band and whether it detects (`depths_mine_detects`); an Action's effect's sentence; a Doctrine's setup's. Keep one function, for example `render_text(card) -> str`, that the makers call and the test calls on each card's stored data.
4. **Delete every hand-written ABYS text**: the six placeholders, the design note, and the hand-written texts of the dicts (they become renderings). Delete the stale lines of `_mechanics.py`'s docstring (`:12-14`).
5. **What must not change in this step**: every field of step 0's card dump but `text` (compare the dumps; `cmp` of the files with `text` removed prints nothing).

Regression tests (`tests/cards/depths/test_depths_card_abys_text.py`), all computed from the ABYS cards of `DEPTHS_CARDS`:
- every ABYS card's text equals `render_text` of its data;
- every ABYS card's text names, by its display name, each keyword it has (base: 77 fail);
- no ABYS card's text holds a placeholder sentence, "Vanilla", "ABYS approximates" or a code name such as `silent_running` (base: 85 placeholders);
- each keyword and mechanic name an ABYS card prints is in `keywords.py`;
- for a sample builder of each kind, a number in its sentence follows its argument (`make_vent_setup(tc=2)` says 2, `action_damage(5)` says 5): the sentence comes from the arguments, not a copy.

Extend DEP-6's `test_depths_card_text.py` checks to every card of `DEPTHS_CARDS`, SUBS and ABYS, where they still hold for both.

### Step 3. The census

1. Walk every card of `DEPTHS_CARDS` (SUBS and ABYS) and list each whose printed text the code does not do after this unit, with why. Find them by these checks, each run in the rig, and say in your report which check found each card:
   - rules text with no setup, no cast effect, no granted ability and no attribute the engine reads (`depths_mine_damage`, `depths_intercept_once`, keywords);
   - a setup that registers nothing on the battlefield (no interceptor, no activated ability, no static);
   - a trigger whose effect returns `[]` when its own canonical event fires it (the `/test-interceptors` method: a dive for Vent and Crush-Dive, a death for Salvage, an attack for Formation and Wolfpack, entering for an enters trigger, the phase's start or end for a Dive or Surface trigger);
   - a text that names a choice no Depths path asks (a "choose", a "may", a target with no `depths_target`);
   - DEP-6's names (§4.12 item 69): Strike Group Bonsai (taps both its Drones, so neither attacks), Periscope Sweep and Reload at Dock (they write `tapped` and `damage` directly: it works, with no event, no log line and no trigger), Deep Vector Doctrine, Bathyscaphe Pilot, Dive Master, Thermocline Cloak, Cold-Water Engineer, Hydrophone Operator, Scuba Saboteur.
2. Commit it as data in `tests/cards/depths/test_depths_card_census.py`: a dict `UNDONE = {card name: why}`, with tests that each listed name is a card, that no served deck (`SUBS_wolfpack`, `SUBS_silent_hunter`, `SUBS_carrier`, `SUBS_deep_strike`) holds one, and that none of this unit's six fixed cards is in it. List the ABYS decks (`abyssal_expanse/decks.py`, `DEPTHS_research_midrange`) that hold a listed card, for DEP-11.
3. The ABYS Vent loop (a Vent Vessel that surfaces and dives again to Vent each turn, §4.12 item 68) is not a card whose text the code fails to do; it is DEP-11's design question. Name it in the report beside the census, not in `UNDONE`.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** Steps 1 and 2. Reverse only the step's source change in your worktree (`git diff <base>..<step commit> -- <its source files> | git apply -R`, keeping any new module the test imports), run its tests, then `git checkout -- <those files>`. Paste both runs, with the counts (step 2: how many cards fail each check at the base). A run with `PYTHONPATH=<hd-bots>` is not a base run (PLAN §4.2).
2. **The card tests, twice**: `python3 -m pytest -q -p no:cacheprovider tests/cards/depths`, with the number of ids, passed and xfailed.
3. **The cards did not change but for their text and the six**: step 0's dump at your head against the base, `text` removed, equal; the six named cards' setups are the only changed effects (list them).
4. **Deletions have no caller**: `git grep -n "_temp_keywords_eot" HEAD -- src tests scripts` prints nothing; `git grep -n -E "Large pressure threat|escort support|minefield support|scan/draw support|Salvage attrition|Thermals archetype|ABYS approximates" HEAD -- src tests` prints nothing; the HEAD-tree grep of "Rules" for every other name you delete.
5. **The Depths tests**: step 0's command passes, apart from any flip you name; the 131 puzzle tests and `tests/test_depths_abyssal_expanse.py`, `tests/test_depths_optimized_decks.py` pass unchanged.
6. **Recordings unchanged**: both Depths recordings to scratch at your head equal step 0's (no served card changed). A difference is a defect to explain.
7. **The server imports**: `python3 -c "import src.server.main"` exits 0.
8. **Lint**: `ruff check --select F` on each edited file reports no more findings than at step 0.
9. **`ci_quick`**: `scripts/ci_quick.sh --base ce560a848 depths` passes; if it escalates, show the full run green by proof 10, not by its exit code (PLAN §4.2).
10. **suite_diff** (PLAN §2.1), against the wave's base files the run's prompt names (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way. Every difference is a new id of yours (passed) or a test of your own files you changed on purpose (named). Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every card's name, cost, power, hull, keywords, default band, subtypes and domain; the ten deck lists.
- Every card in the four served decks, its text included: SUBS text is DEP-6's, and this unit renders ABYS only.
- The flags `depths_grants_activated_ability` and `depths_has_activated_ability` (the tournament adapter and `tests/test_depths_optimized_decks.py` read them); `make_crush_dive_trigger`, `fires_once_this_turn`, `card_targets` and `keywords.py`'s names (DEP-6's, read by its tests and by DEP-12).
- How a game of the served decks plays: both recordings are unchanged (proof 6).

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names; its code equals `hd-bots` at `ce560a848`. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim, and keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **New test files** are named `tests/cards/depths/test_depths_card_*.py`, so `tests/conftest.py`'s rules give them to Depths (PLAN §4.2).
- **A tool names no generated path** (PLAN §4.2).
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, dumps and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each open item's reproduction at the base; each proof's command and last lines; for each regression test, its base run and its head run.
- Each of the six cards: what it does now, its old and new text, its test ids.
- The rendering as built: `render_text`, each builder's sentence with one example card, the mechanic names added to `keywords.py` (if any), each case where a builder's arguments change what its mechanic means and how its sentence says so.
- A sample of twenty ABYS cards' old and new text (one per builder kind at least), and the full list in a scratch file named in the report.
- The census: card, set, printed text, what the code does, why, which check found it, whether a served deck or an ABYS deck holds it; the Vent loop beside it, for DEP-11.
- Every test id added, deleted or whose outcome changed, with the reason; every flip in a file you do not own, with the expectation it should now hold.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
