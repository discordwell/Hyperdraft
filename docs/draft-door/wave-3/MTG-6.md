# MTG-6: Every card in a served Magic deck does what it prints

Wave 3. Runs beside MTG-5 and MTG-17 (disjoint files). Depends on MTG-4 (wave 2: the eight served decks and the census, `tests/test_mtg_deck_census.py`) and on what wave 2 merged with it (ENG-ZONE's printed keywords, MTG-16's rules, MTG-8's mana), all on `hd-bots`. Later units that need it: MTG-11 (W6, which re-poses the Seam Rip puzzle if this unit makes its target a pending choice), MTG-12 (W7, the bar on these decks), MTG-15 (W9, the wiki, whose census counts this unit's behavior tests). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-6, with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for cards that work as printed, and for the breaks a player meets to be fixed. MTG-4 cut the Draft door's Magic list to eight decks and wrote down, in one committed table, every served card whose text the engine does not carry out: 71 entries over 61 cards (`KNOWN_GAPS`, `tests/test_mtg_deck_census.py:339-416`). This unit wires those cards, one card per commit, each with a behavior test through the real play path, and cuts from its deck any card that cannot be wired.

What a player or a caller sees when it is done:

- **Cards that looked wired work.** Today Seam Rip ×4 and Soul-Guide Lantern ×3 in Azorius do nothing when they enter (`mtg.play.md` break 5, line 94; MTG-4 deleted their inert setups), Aang's Iceberg's exile never ends (break 4, line 81), Marang River Regent bounces nothing, Tersa Lightshatter loots nothing, Burnout Bashtronaut has no "Start your engines!", and Ugin, Eye of the Storms has no cast trigger and its loyalty abilities run through a text path that counts twice (`mtg.md` §6 item 9, line 211). After: each does what its text says, or is no longer in a served deck.
- **A spell that targets asks for a legal target.** Today 17 served instants and sorceries say "target" and declare no `target_requirements`, so the engine casts them with no target check (MTG-3): Sear is cast with nothing to hit (`mtg.play.md` break 9, line 117). After: each declares its targets, and is not offered without one.
- **No served spell relies on the stack's first-match text resolver unproved.** 15 spells have no `resolve` (`text_fallback`). After: each has its own `resolve`, or a behavior test proves the text resolver does exactly what it prints and the census entry says so.
- **Keywords printed in text count in card code.** Twelve card-code sites read `characteristics.keywords`, which holds keyword dicts only, so a real-set flyer whose Flying is printed in its text is not seen as a flyer by Plumecreed Mentor, Empyrean Eagle and the rest (ENG-ZONE). After: they ask `has_ability`.
- **Quieter imports, honest page.** Importing `src.cards` prints 15 "Loaded … cards" lines (CORE-2). The Draft page's blurb reads "8 decks from 15 Magic sets and 0 fan-made ones" and its rack "0 fan-made sets" (MTG-4). After: no print, and no fan-made clause.
- **Less dead code.** `standard_decks.get_decks_by_archetype` and `get_decks_by_color` have no caller (MTG-4).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §3.1, the MTG row; §3.5 (the wiki's behavior tests: what `@covers` and `text_sha` are for); §4.2 ("Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"); §4.3, rows `src/decks/*.py` and `interceptor_helpers.py`; §4.7, rows MTG-4, MTG-6, MTG-6b, MTG-11; §4.9 rows 46, 50, 52, 58, 73, 74 and 125; §5, the row "The MTG loyalty path".
- `docs/draft-door/games/mtg.md` §6 item 9 (line 211), §7 unit 15 (line 244). `docs/draft-door/games/mtg.play.md` breaks 4, 5 and 9 (lines 81-96, 117-120).
- Wave-2 reports: `wave-2/reports/MTG-4.md` whole (the census, `KNOWN_GAPS`, the deck ranking, "Breaks for others"); `wave-2/reports/ENG-ZONE.md` ("Readers of `characteristics.keywords`", "The design as built" for `printed_keywords` and the abilities query that removes them); `wave-2/reports/MTG-16.md` ("Breaks for others": Ugin's and Ral's loyalty, the text path); `wave-2/reports/PUZ-mtg.md` ("Positions changed" 247, 251, 43, 44; "Breaks met that belong to another unit"); `wave-2/reports/FE-2.md`, "Card behavior tests" and "The verb table as built" (the `src.wiki.testing` API this unit's tests use); `wave-2/reports/INTEGRATION.md`, "Breaks for others" under MTG-6, MTG-14 and MTG-13.
- The code:
  - `tests/test_mtg_deck_census.py` whole (644 lines; the gap definitions in its docstring, `card_gaps` at `:285-320`, `KNOWN_GAPS` at `:339-416`, `served_counts` at `:447-455`, the page-count test at `:457-465`, the gap tests at `:606-644`).
  - `src/decks/served.py` (the eight decks are `NETDECKS` entries), `src/decks/netdecks.py` (their lists), `src/decks/standard_decks.py:685-693` (the two dead functions).
  - `src/cards/interceptor_helpers.py`: the helper list in `CLAUDE.md`, plus `make_shockland_setup` (`:1033`), `make_spell_cast_trigger`, `becomes_copy_of` (`:9821`), `becomes_creature` (`:9285`), `make_cost_reduction`, `make_ward`. Read only.
  - `src/engine/planeswalker.py:88-237` (`make_loyalty_ability`, `make_planeswalker_setup`). Read only.
  - `src/engine/spree.py:40-70` (Spree's per-mode targets are taken at resolve). Read only.
  - `src/wiki/testing.py` (`card_test`, `covers`, `play`) and `src/wiki/checks.py` (`VERBS`, `split_sentences`). Read only.
  - `tests/ai/mtg/puzzles.yaml:17-41` (`mtg-sear-needs-a-target`), `:643-668` (`mtg-seam-rip-takes-squelcher`), `:669` on (`mtg-iceberg-in-their-end-step`); `tests/ai/mtg/test_puzzles.py:110-116` (`guarded` is checked), `:197-199` (`after` makes a failure an xfail), `:275-288` (`test_guarded_card_is_not_offered`), `:291-296` (`test_sear_is_offered_with_nothing_to_target`).
  - `tests/test_otj_interceptors.py:436-460` (`KNOWN_FAILURES`; Bristly Bill at `:448`). Read only.
  - `frontend/src/draft/mtg.ts:1-25`.
- Probes in the run's scratch folder (`<run-scratch>`, whose path the coordinator gives): `<run-scratch>/hd/w3/_plan/mtg-briefs/gap_cards.py` (the table below; base output `gap_cards.base.out`); MTG-4's `<run-scratch>/hd/w2/MTG-4/` probes.

## Files you own

- The 15 real-set files: `src/cards/{aetherdrift,avatar_tla,bloomburrow,duskmourn,edge_of_eternities,final_fantasy,foundations,lorwyn_eclipsed,lost_caverns_ixalan,murders_karlov_manor,outlaws_thunder_junction,spider_man,tarkir_dragonstorm,the_big_score,wilds_of_eldraine}.py`
- `src/decks/*.py`
- `frontend/src/draft/mtg.ts`: the blurb, the rack and the count constants (`:6-20`).
- `tests/test_mtg_deck_census.py`
- New: `tests/cards/mtg/` (one `test_mtg_cards_<set file>.py` per set file you wire, using `src.wiki.testing`). Add no `__init__.py` here or in `tests/cards/`: CATS-4, CLK-3 and DEP-4 also create folders there this wave, and with no package file every test file's basename must be unique across the suite. A plain `test_<set file>.py` would not be: `tests/test_avatar_tla.py`, `tests/test_final_fantasy.py` and `tests/test_spider_man.py` exist (pytest stops with "import file mismatch"). Name a helper module, if you write one, `mtg_card_kit.py` or another name no test file has. (Name fixed by the wave-3 checker, 2026-12-13.)
- `tests/ai/mtg/puzzles.yaml`
- `tests/ai/mtg/test_puzzles.py`: only `test_sear_is_offered_with_nothing_to_target` (`:291-296`), whose premise this unit removes. Scope change: the row names only the YAML; no other wave-3 unit touches `tests/ai/mtg/`.

## Scope against the plan's row

Changes made by the writer of this brief, each with its reason. The coordinator is told in the return.

1. **`tests/ai/mtg/test_puzzles.py`'s Sear test** (above): it asserts that Sear is offered with nothing to target, which step 3 makes false.
2. **A card that only an engine change can carry.** The row says such a card is cut from its deck. This unit edits no engine file, and some served cards need one: Badgermole Cub's "Whenever you tap a creature for mana, add an additional {G}" needs an event when a creature is tapped for mana, and auto-pay taps without one (`mana.py:1284-1289`; its own setup says so, `avatar_tla.py`'s `badgermole_cub_setup`); Zhao's "nonbasic lands are Mountains" needs a land's text mana abilities to answer an abilities query, which `mana.mana_abilities` does not ask. Rule for this unit: cut such a card when its deck keeps 60 cards and its plan with a replacement that has no gap; but a card with 8 or more served copies (Badgermole Cub 12, Multiversal Passage 9, Stock Up 8) is not cut for an engine gap: its entry stays, with owner `engine` and the engine change and file in its reason, and the report raises it with the coordinator. Every entry left this way is listed in the report.

## Do not touch

- Every engine file (`src/engine/**`), `src/cards/interceptor_helpers.py`, `src/cards/set_registry.py`, `src/server/**`: MTG-5 owns `priority.py`, `activated.py`, `combat.py` and `session.py` this wave, MTG-17 owns `mana.py`, `planeswalker.py`, `cast_permission.py` and two parts of `interceptor_helpers.py`. A helper or engine change a card needs goes in your report, with the card. A helper two set files need is written in each set file this wave, and named in the report for the next owner of `interceptor_helpers.py`.
- `src/cards/custom/*`: the owner's ask 4. No custom card is served.
- `tests/ai/mtg/puzzle_setup.py`: if a deck change breaks how it builds a position, report it.
- `tests/test_otj_interceptors.py` and every other existing test file but yours. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).
- `CLAUDE.md`'s card figures (line 168): the coordinating session's.

## The cards

From `gap_cards.py` at `2851400b8`: copies across the eight decks, the census gaps, the set that defines the card (its file above), the decks and copies. Work in this order (most copies first); each entry's reason in `KNOWN_GAPS` quotes the sentence the engine misses.

| Copies | Card | Gaps | Set | Decks |
|---|---|---|---|---|
| 12 | Badgermole Cub | partial | TLA | Landfall 4, Golgari 4, Simic 4 |
| 9 | Multiversal Passage | unwired | SPM | Golgari 2, UB 2, Izzet 1, Simic 4 |
| 8 | Stock Up | text_fallback | DFT | UB 4, Jeskai 4 |
| 6 | Requiting Hex | text_fallback, untargeted | ECL | Golgari 3, UB 3 |
| 5 | Three Steps Ahead | untargeted | OTJ | Azorius 4, Izzet 1 |
| 4 | Aang's Iceberg | partial | TLA | Azorius 4 |
| 4 | Abandon Attachments | text_fallback | TLA | Izzet 4 |
| 4 | Artist's Talent | partial | BLB | Izzet 4 |
| 4 | Burnout Bashtronaut | unwired | DFT | MonoRed 4 |
| 4 | Combustion Technique | partial | TLA | Izzet 4 |
| 4 | Consult the Star Charts | text_fallback | EOE | Jeskai 4 |
| 4 | Deceit | unwired | ECL | UB 4 |
| 4 | Earthbender Ascension | partial | TLA | Landfall 4 |
| 4 | Fabled Passage | partial | BLB | Landfall 4 |
| 4 | Fecund Greenshell | partial | BLB | Landfall 4 |
| 4 | Firebending Lesson | text_fallback, untargeted | TLA | Izzet 4 |
| 4 | Gran-Gran | partial | TLA | Izzet 4 |
| 4 | Hexing Squelcher | partial | ECL | MonoRed 4 |
| 4 | Hired Claw | partial | BLB | MonoRed 4 |
| 4 | Jeskai Revelation | text_fallback, untargeted | TKR | Jeskai 4 |
| 4 | Monument to Endurance | unwired | DFT | Izzet 4 |
| 4 | Nature's Rhythm | text_fallback | TKR | Simic 4 |
| 4 | Sapling Nursery | partial | ECL | Landfall 4 |
| 4 | Seam Rip | unwired | EOE | Azorius 4 |
| 4 | Shock | text_fallback, untargeted | SPM | MonoRed 4 |
| 4 | Spider-Sense | text_fallback, untargeted | SPM | Simic 4 |
| 4 | Stormchaser's Talent | partial | BLB | Izzet 4 |
| 4 | Sunspine Lynx | partial | BLB | MonoRed 4 |
| 4 | Superior Spider-Man | unwired | SPM | UB 4 |
| 3 | Ba Sing Se | unwired | TLA | Landfall 3 |
| 3 | Boomerang Basics | text_fallback, untargeted | TLA | Izzet 3 |
| 3 | Demon Wall | unwired | FIN | Golgari 3 |
| 3 | Formidable Speaker | unwired | ECL | Simic 3 |
| 3 | Icetill Explorer | partial | EOE | Landfall 3 |
| 3 | Marang River Regent | unwired | TKR | Azorius 2, Simic 1 |
| 3 | Promising Vein | unwired | LCI | Landfall 3 |
| 3 | Sear | text_fallback, untargeted | ECL | MonoRed 2, Izzet 1 |
| 3 | Soul-Guide Lantern | unwired | FDN | Azorius 3 |
| 3 | Zhao, the Moon Slayer | partial | TLA | MonoRed 3 |
| 2 | Bristly Bill, Spine Sower | otj_xfail | OTJ | Landfall 2 |
| 2 | Duress | untargeted | FDN | UB 2 |
| 2 | Get Out | untargeted | DSK | Azorius 2 |
| 2 | Harvester of Misery | unwired | BIG | UB 2 |
| 2 | Insatiable Avarice | untargeted | OTJ | UB 2 |
| 2 | Lightning Strike | text_fallback, untargeted | TLA | MonoRed 2 |
| 2 | Mistrise Village | unwired | TKR | Jeskai 2 |
| 2 | Mockingbird | unwired | BLB | Simic 2 |
| 2 | Qarsi Revenant | unwired | TKR | Golgari 2 |
| 2 | Spell Snare | text_fallback, untargeted | ECL | Jeskai 2 |
| 2 | Tersa Lightshatter | unwired | TKR | MonoRed 2 |
| 2 | Ugin, Eye of the Storms | unwired | TKR | Azorius 2 |
| 1 | Abrade | untargeted | FDN | Jeskai 1 |
| 1 | Agna Qel'a | unwired | TLA | Izzet 1 |
| 1 | Archenemy's Charm | untargeted | EOE | UB 1 |
| 1 | Cori Mountain Monastery | unwired | TKR | Jeskai 1 |
| 1 | Craterhoof Behemoth | unwired | TKR | Simic 1 |
| 1 | Iroh's Demonstration | untargeted | TLA | Izzet 1 |
| 1 | It'll Quench Ya! | text_fallback, untargeted | TLA | Izzet 1 |
| 1 | Keen-Eyed Curator | partial | BLB | Simic 1 |
| 1 | The Unagi of Kyoshi Island | partial | TLA | Jeskai 1 |
| 1 | Winternight Stories | text_fallback | TKR | UB 1 |

Notes the builder needs (each a reading of the code; check it):

- **Conditional enters-tapped lands** (Agna Qel'a, Ba Sing Se, Cori Mountain Monastery, Mistrise Village): the play-land handler taps only an unconditional "This land enters tapped." (`priority.py:4427-4443`); "unless you control …" belongs to the card's setup. `make_shockland_setup` (`interceptor_helpers.py:1033`) is the model for a land that decides as it enters.
- **Spells that target**: `target_requirements` is what MTG-3's check (`priority.py:2133-2160`, `_required_targets_exist`) reads. Three Steps Ahead is a Spree card whose per-mode targets `spree.py` takes at resolve (`spree.py:56-58`), so one card-wide `target_requirements` is wrong for it; if its modes cannot declare targets through the engine as it is, keep its entry with owner `MTG-6b` (W4 owns Spree) and say why. Its stored text (`outlaws_thunder_junction.py:7182-7189`) does not read like the printed card's modes (a guess: check it against the printed card and report it if it differs).
- **Planeswalkers**: Ugin gets `make_planeswalker_setup` and one `make_loyalty_ability` per loyalty line, plus its two cast triggers. Test it through the registered `activated:` abilities, never the text path (MTG-5 makes the text path count once this wave; your tests must not depend on it). PLAN §5 guesses that Ugin's `+2` draws without gaining life today; the behavior test settles it.
- **"Loses all abilities"**: the one served case is Zhao's "nonbasic lands are Mountains (They lose all other land types and abilities …)". A printed keyword is taken away only by an abilities query that replaces the granted list (`make_type_overwrite_aura`; ENG-ZONE's report); a land's text mana abilities are read by `mana.mana_abilities` and answer no query (the engine change of "Scope" item 2).
- **Indestructible** (Sapling Nursery's grant, Vivien Reid's emblem): MTG-5 makes the state-based check honour it this wave. Test the grant (`has_ability` true until end of turn), not the survival, so your test does not depend on MTG-5.
- **Cost choices**: MTG-5 adds them to `activated.py` this wave. A served card whose cost needs a choice the engine cannot ask for at your base is tested on what it can do, and named.

## Change

Do the steps in this order. Commit each green step on its own; in step 2, one card per commit.

### Step 0. Record the base

At your base, before any edit: run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py tests/ai/mtg tests/test_blb_interceptors.py tests/test_otj_interceptors.py tests/test_keywords_from_text.py tests/test_mtg_engine_rules.py tests/server/test_client_state_snapshots.py` and keep the output; record Magic (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`); run `gap_cards.py` and keep its output; run `python3 -c "import src.cards" | wc -l` (15 at `2851400b8`) and `ruff check --isolated --select F811,F401 --output-format concise` over the 15 set files (F811 clean at `2851400b8`; keep the F401 count, and add none).

Reproduce first, with a probe each: Seam Rip entering exiles nothing; Sear is offered on an empty opposing board (`test_sear_is_offered_with_nothing_to_target` passes); Ugin's `+2` through the text path takes loyalty 6 to 10 (`<run-scratch>/hd/w2/_plan/pw_double.py`); Plumecreed Mentor (or another of the twelve sites) does not see a real-set creature whose Flying is printed only in its text.

### Step 1. Wave 2's finds in these files (no card behavior beyond what is named)

1. **Keyword readers.** Each of the twelve sites reads a printed keyword through `has_ability(obj, '<keyword>', state)`: `avatar_tla.py:689` (`air_nomad_legacy_setup`), `:2128` (`momo_friendly_flier_setup`); `bloomburrow.py:433` (`pileated_provisioner_setup`), `:978`, `:986` (`plumecreed_mentor_setup`), `:1622` (`jackdaw_savior_setup`), `:1680` (`salvation_swan_setup`), `:1771` (`seedpod_squire_setup`); `foundations.py:1769` (`empyrean_eagle_setup`); `lorwyn_eclipsed.py:5695` (`_unforgiving_aim_mode_destroy_flier`); `spider_man.py:425` (`j_jonah_jameson_setup`), `:4890` (`_scout_the_city_mode_bring_down`). Several sit in a static P/T boost's filter. `has_ability` walks the live abilities queries and calls each QUERY interceptor's filter with an abilities probe (`queries.py:262-271`); `make_static_pt_boost`'s filter checks the event type before it calls the card's filter, so it does not recurse. Check the same for each site that is not a P/T boost, and add a test with two such cards on one battlefield. Regression test per card: a real-set creature that prints the keyword only in its text is seen; one that does not print it is not. Each fails at the base.
2. **Prints.** Delete the `print(f"Loaded …")` line at the end of each of the 15 set files (`aetherdrift.py:5860`, `avatar_tla.py:8679`, `bloomburrow.py:8963`, `duskmourn.py:10317`, `edge_of_eternities.py:6967`, `final_fantasy.py:8766`, `foundations.py:14925`, `lorwyn_eclipsed.py:7176`, `lost_caverns_ixalan.py:8281`, `murders_karlov_manor.py:9609`, `outlaws_thunder_junction.py:10203`, `spider_man.py:5899`, `tarkir_dragonstorm.py:4809`, `the_big_score.py:532`, `wilds_of_eldraine.py:9837`). The 12 custom-set prints wait for ask 4.
3. **Dead deck functions.** Delete `get_decks_by_archetype` and `get_decks_by_color` (`standard_decks.py:685-693`). Grep first.
4. **The Draft page.** Drop the fan-made clause from the blurb (`mtg.ts:12`), the rack subtitle (`:14`) and the picker stats (`:19`). If `FAN_SETS` is then unused, delete it and drop it from `served_counts` and the page-count test (`tests/test_mtg_deck_census.py:447-465`), and make that test fail when a served card comes from a custom set (the page would then have to say so).

### Step 2. The cards, one per commit

For each card, in the table's order:

1. Wire it in its set file so that every sentence of its text is carried out on the real play path. Use the helpers; write a setup, a `resolve`, `setup_in_graveyard` or `target_requirements` as the card needs.
2. Write its behavior test in `tests/cards/mtg/test_mtg_cards_<set file>.py` with `src.wiki.testing`: `@card_test("src.cards.<set file>", "<Card Name>", text_sha=<sha256 of the definition's text>)`, `@covers(...)` naming each sentence the test proves, and the effect inside a `play(game)` window opened after the card is cast (FE-2's report, "Card behavior tests"). Cast it, activate it or fire its trigger the way a game does (`PrioritySystem` actions, `run_combat`, the pipeline's `emit` of the real event), never by calling its setup's inner function. Assert the state a player sees: life, zones, counters, power and toughness, the legal actions.
3. Delete its `KNOWN_GAPS` entries in the same commit. The census then proves it: a computed gap still there fails `test_every_gap_of_a_served_card_is_named`. A hand-listed `partial` entry is not computed, so the census cannot see it go; your behavior test covering the quoted sentences is its proof.
4. A spell's `text_fallback` entry goes when it has its own `resolve`. If the stack's text resolver (`src/engine/stack.py:774-776`, `_create_resolve_from_text` at `:780`) already does exactly what the text says and a behavior test proves each sentence, the entry may stay, its reason rewritten to name that test.
5. **A card that cannot be wired** is handled by "Scope against the plan's row" item 2: cut from its deck in its own commit (`src/decks/netdecks.py`), the deck kept at 60 cards, its archetype and its label, the replacement a card with no gap (the census fails otherwise), the reason in the commit and the report; or, for a card with 8 or more copies, kept with owner `engine`. Allow owner `engine` (and `MTG-6b` for Three Steps Ahead, if kept) in `test_known_gaps_is_well_formed`, with the reason required to name the engine file. If a cut leaves a real set with no served card, `MAGIC_SETS` (`mtg.ts:7`) changes with it.
6. **Bristly Bill.** `otj_xfail` is computed from `tests/test_otj_interceptors.py`'s `KNOWN_FAILURES`, whose Bristly Bill reason is the check's own limit ("its trigger waits for another permanent entering, which this check does not stage", `:448`), so wiring the card does not clear the gap. When the card works, change the census so that a served OTJ card with a registered behavior test that covers its text is not an `otj_xfail` gap, through a small committed set in the census naming the test, checked to exist; leave `KNOWN_FAILURES` alone and name it for T3.

Regression tests: each card's behavior test fails at the base (PLAN §4.2's base run, with that card's set file reversed) and passes at your head.

### Step 3. The puzzle file

Once Sear declares `target_requirements` (creature or planeswalker), the engine no longer offers it on an empty board. Then:

1. `mtg-sear-needs-a-target` (`puzzles.yaml:17-41`) gets `guarded: tests/cards/mtg/test_mtg_cards_lorwyn_eclipsed.py::<your Sear test>` (`test_puzzles.py:110-116` checks the path and the name), and `test_guarded_card_is_not_offered[mtg-sear-needs-a-target]` passes.
2. Delete `test_sear_is_offered_with_nothing_to_target` (`test_puzzles.py:291-296`).
3. `mtg-seam-rip-takes-squelcher` (`:643-668`) and `mtg-iceberg-in-their-end-step` carry `after: [MTG-6]`. If, with Seam Rip and Aang's Iceberg wired, the expected action matches and applies, drop `after`. If Seam Rip's enters-trigger target became a pending choice instead of a cast target, leave the position as it is for MTG-11 (PLAN §4.7) and say so.
4. Rerun `tests/ai/mtg/test_puzzles.py` after every deck change: positions take their libraries and random hands from the netdecks (`deck: mono_red_netdeck` and the rest), so a cut can change a position. Fix any position a cut moves (PLAN §4.2, "Puzzle files move with the change") and name each.

## Open items the planner gave this unit

Each was found in wave 2 (PLAN §4.9). Reproduce it first (step 0), then fix it.

| Item (§4.9 row) | Step |
|---|---|
| `KNOWN_GAPS`, 71 entries (the row; MTG-4) | 2 |
| 46: Ugin and Ral tested on their registered loyalty abilities (Ral, Crackling Wit is not served; MTG-16's guards in `tests/test_mtg_engine_rules.py:465` cover Ral) | 2 (Ugin) |
| 50: the real-set readers of `characteristics.keywords` | 1.1 |
| 52: a served "loses all abilities" effect takes printed keywords (Zhao) | 2 |
| 58: Sear's `avoid` once Sear declares targets | 3 |
| 73: `get_decks_by_archetype`, `get_decks_by_color` have no caller | 1.3 |
| 74: `draft/mtg.ts` reads "0 fan-made ones" | 1.4 |
| 125: 15 real-set modules print at import | 1.2 |

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Behavior tests fail at the base and pass at your head.** For each card, `git diff <base>..HEAD -- src/cards/<its set file>.py | git apply -R`, run its test, then `git checkout -- src/cards/<its set file>.py`. One table in the report: card, test id, base result with its failing assertion, head result.
2. **The census**: `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py` passes, and `KNOWN_GAPS` holds no `unwired`, `partial`, `untargeted` or `otj_xfail` entry other than those kept under "Scope" item 2 (each listed with its engine change and file); every `text_fallback` entry left is listed with the test that proves it.
3. **Fire check.** A scratch script plays seeded games through `run_turn` with the medium `AIEngine` on both seats, as `tests/ai/core/conftest.py:73-102` sets one up (sync attack and block handlers, mulligan keep): each served deck against Mono-Red Aggro and against Azorius Control, seeds 1-3, 30-turn cap (48 games; time-box it to 30 minutes and say how many ran). It counts, per wired card, the games where it was cast or its ability activated, and where its effect's events occurred. List every wired card with its counts; a card at 0 is either explained (it needs a board the seeds never made: say which) or named as an AI gap for MTG-11. Commit no script.
4. **No print at import**: `python3 -c "import src.cards"` prints nothing.
5. **Ruff**: F811 clean on the 15 set files; F401 no higher than at the base.
6. **Nothing deleted has a caller**: `git grep -n "get_decks_by_archetype\|get_decks_by_color\|test_sear_is_offered_with_nothing_to_target" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing.
7. **The puzzles**: `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg` passes; `mtg-sear-needs-a-target` is guarded.
8. **The client**: from `frontend/`, with `node_modules` linked to hd-bots' packages (never committed), `npx tsc --noEmit` exits 0; `npx vitest run src/draft` with a config that sets a scratch `cacheDir` and passes `--minWorkers` with `--maxWorkers` (PLAN §4.2) passes; `npx tsc && npx vite build` with a scratch `cacheDir` and `outDir` exits 0, and hd-bots' `frontend/node_modules/.vite` keeps its dates (MTG-4's proof 6 shows how).
9. `python3 -c "import src.server.main"` exits 0; `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2).
10. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>` with the base files the coordinator hands you (the run's prompt names their paths). Each difference is one of: your new ids, all passed; the deleted Sear test; the `[mtg]` recording, changed on purpose; a per-card generated test whose card you wired or cut (`tests/test_blb_interceptors.py` builds one test per Bloomburrow card with a setup, so a new setup adds an id and a cut card keeps its id); any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- The eight served decks' ids, labels and archetypes, 60 cards each; the census's other tests (whole decks, no face-less card, every card created in every zone without an error, no inert real-set setup).
- Every card not in the table and not among the twelve keyword sites.
- The engine: this unit edits no engine file.
- `STANDARD_DECKS` and `NETDECKS` entries other than the served decks you cut from.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. The recorded Magic game deals UB Midrange to both seats (MTG-4's report: it draws Deceit, Multiversal Passage and Superior Spider-Man), so wiring those cards changes it. So:

1. Record Magic at your head (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json`) and compare it with step 0's recording. Name each difference with the card that caused it; check a cause by putting back only that card's commit and recording again.
2. Run all ten recording tests at your head: every mode but Magic passes.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-5 and MTG-17 change the Magic recording in this wave too.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names (`hd-bots` at `2851400b8` when this brief was written). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`; this unit also needs `frontend/src`, which that list keeps. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 3's games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step and the card each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; proof 1 as one table, base beside head.
- Per card: wired (the sentences covered and the test id), kept (owner `engine` or `MTG-6b`, with the engine change and file), or cut (from which deck, the replacement and why). The census's `KNOWN_GAPS` at your head, by gap kind.
- The fire check: games run, time taken, and per wired card its cast or activation count and its effect count.
- Every test id deleted, and every test id whose outcome changed, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its card; the other nine recordings' result.
- The puzzle positions changed, with why.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: each engine or helper change a card needed (with the card and the file); the Bristly Bill line of `KNOWN_FAILURES` for T3; any served card whose stored text differs from the printed card.
