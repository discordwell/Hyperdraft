# MTG-4: A short Magic deck list that works, and the census that keeps it honest

Wave 2, in the same wave as MTG-8 and MTG-16 (disjoint files). Depends on nothing in wave 2; builds on DC-2a, MTG-1, MTG-3, T1b and FE-0 (merged in wave 1). Later units that need it: MTG-6 (wave 3) wires the served cards this unit's census lists, one per commit, and removes each from the list as it does; MTG-9 (wave 5) registers the served decks with the ladder; MTG-15 (wave 9) builds the wiki from the served decks' cards. Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-4. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked that every deck be a pinnacle of its archetype, that the breaks a player meets be fixed, and that bad and dead code be torn out. The Magic Draft list today is 46 decks, many with the same label, several holding cards that do nothing while looking wired. This unit cuts the list to a short set of decks whose cards work or are named for repair, adds the census test that fails when a served card breaks or a gap goes unnamed, fixes the four real-set cards that crash when created, and deletes the dead setups ruff can see.

What a player or a caller sees when it is done:

- **The deck picker is short and every label is distinct.** Today `/api/match/decks` lists `ALL_DECKS`, 46 decks (`src/decks/__init__.py:12`), with seven labels shown more than once: "Mono-Red Aggro · Aggro" five times, "UB · Midrange" four times, "Izzet Lessons · Midrange" and "Mono-Green Landfall · Aggro" three times each, three more twice (`mtg.md` §6 item 10; probe below). After: about eight decks, at most twelve, one per archetype and colour pair, each label once. The Draft page's counts ("N decks from M Magic sets and K fan-made ones", `frontend/src/draft/mtg.ts:8-10`) match the list, and a test keeps them matched.
- **No card crashes when it is created.** Today four real-set cards raise as soon as an engine creates them: Wax-Wane Witness and Moonstone Harbinger (`NameError: make_life_loss_trigger`, `bloomburrow.py:2184`, `:2834`, in every zone, so at deck load), Patched Plaything (`AttributeError: InterceptorPriority.RESOLVE` in the hand, `duskmourn.py:1925`) and Sokka, Lateral Strategist (`TypeError` from every event once it is on the battlefield: its setup passes itself as the attack filter, `avatar_tla.py:1112`). None is in a served deck today; the random-deck stress scripts meet the first two (MTG-1). After: every one of the 4,010 real-set definitions is created in each zone and moved hand to battlefield to graveyard without an error, and a test keeps it so.
- **A card that looks wired works, or is named.** Today 30 served cards (by name and set) register setups whose every effect returns `[]`, and 4 more do so in part (`mtg.md` §5's `probe_inner_stubs.py`, rerun at `2ecfae5aa`): Seam Rip, Soul-Guide Lantern, Cavern of Souls, Multiversal Passage, Wan Shi Tong and others. After: those registrations are deleted from the served real-set cards, and every served card whose text the engine does not carry out is in one committed table, with its gap and the unit that fixes it (MTG-6 for the real sets; the owner's ask 4 for the custom sets).
- **Less dead code.** Today ruff F811 finds 37 setups that a second `def` of the same name replaces before anything uses them (`final_fantasy` 25, `murders_karlov_manor` 10, `duskmourn` 1, `outlaws_thunder_junction` 1), and 10 more shadowed names in the real-set files. After: none in the real-set files. `engine_gaps.md:167-209` names nine Final Fantasy setups DC-2a deleted; after, it says only what is still true.

How the bots play is not this unit's work. Whether each kept deck is a pinnacle of its archetype against a strong pilot is measured after the new Hard bot exists (PLAN §1.10, "Balance comes after"; MTG-12); this unit picks by what works.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §4.7 row MTG-4 (and rows MTG-6, MTG-9, MTG-15, which consume this unit's list); §1.10 "Balance comes after"; §3.1, the MTG row (the three crashers); §3.5 point 1 (served cards are keyed by definition, not name: 43 names repeat across the real sets); §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3 (this unit owns `engine_gaps.md` in wave 2); §4.8, the rows that name MTG-4; §6 ask 4 (custom fan sets: kept, untouched beyond DC-2b, off the Draft list where their cards do not work).
- `docs/draft-door/games/mtg.md`: §1 items 4-6 and 10, §5 rows "engine_gaps.md" and "The 30 Draft-deck card setups whose every registered effect is `return []`", §6 item 10, §7 units 14 and 15, "Doubts" (the census counted by first-seen definition). `docs/draft-door/games/mtg.play.md` "The first minute" item 1 (lines 32-36, the two pickers of 46 decks) and "What is not clear", "Decks" (lines 199-200).
- Wave-1 reports: `wave-1/reports/DC-2a.md` (method, "Breaks for others": Vampire Neonate, F811, `engine_gaps.md`), `MTG-1.md` ("Breaks for others": `bloomburrow.py`), `MTG-3.md` ("Breaks for others": Patched Plaything; "Not done": spells with no `target_requirements`; round 2 finding 3 and round 3: unread clauses, Cryptex and Thornvault Forager), `T1b.md` (the OTJ strict xfails and their reasons), `FE-0.md` (the counted literals in `draft/mtg.ts`), `INTEGRATION.md` (the MTG section of "Breaks for others").
- The code:
  - `src/decks/__init__.py` (whole), `src/decks/deck.py:11-20` (`DeckEntry.domain`) and `:115-166` (`load_deck`, which prints "Missing cards" and skips them), `src/decks/standard_decks.py:660-698` (`STANDARD_DECKS`, `get_deck`, `get_random_deck`), `src/decks/netdecks.py:454` (`NETDECKS`).
  - The two server readers of `ALL_DECKS`, read only: `src/server/routes/match.py:50-85` (`/decks`, `get_deck_cards`: an unknown id falls back to `get_random_deck()`) and `src/server/routes/bot_game.py:100-160`.
  - `frontend/src/draft/mtg.ts` (whole; the literals at `:4-10`, the labels at `:32`, the initial pick at `:37`).
  - `src/cards/bloomburrow.py:27-62` (the `interceptor_helpers` import) and `:2178-2185`, `:2828-2835`; `src/cards/duskmourn.py:1898-1929` and `:6026-6035` (Patched Plaything); `src/cards/avatar_tla.py:1095-1112` and `:8050` (Sokka); `src/engine/combat.py:221-230` (`COMBAT_DECLARED` lists every attacker), read only.
  - `src/engine/priority.py:4648-4660` (the engine reads "enters tapped" from land text), `src/engine/stack.py:776-780` (a spell with no `resolve` falls back to a text resolver), read only: the census needs to know which sentences the engine reads without a setup.
  - `tests/test_otj_interceptors.py:436` (`KNOWN_FAILURES`), read only.
  - `engine_gaps.md:1-12` (its header), `:148-232` (the Phase 3 sections).

## Files you own

- `src/decks/*.py` (a new module there is allowed)
- `frontend/src/draft/mtg.ts`: the three counted literals and their comment
- New: `tests/test_mtg_deck_census.py`
- Real-set card files (`src/cards/<set>.py`), for the changes this brief names and nothing else:
  - `src/cards/bloomburrow.py`, `src/cards/duskmourn.py`, `src/cards/avatar_tla.py` (the four crashers, step 2);
  - `src/cards/final_fantasy.py`, `src/cards/murders_karlov_manor.py`, `src/cards/duskmourn.py`, `src/cards/outlaws_thunder_junction.py` (the 37 shadowed setups, step 4), and `src/cards/aetherdrift.py`, `src/cards/foundations.py`, `src/cards/lorwyn_eclipsed.py`, `src/cards/lost_caverns_ixalan.py` (the 10 other F811 findings in real-set files, step 4);
  - the real-set file of each served card whose inert registration goes (step 5). The real-set files are these 15 modules: `src/cards/{aetherdrift,avatar_tla,bloomburrow,duskmourn,edge_of_eternities,final_fantasy,foundations,lorwyn_eclipsed,lost_caverns_ixalan,murders_karlov_manor,outlaws_thunder_junction,spider_man,tarkir_dragonstorm,the_big_score,wilds_of_eldraine}.py`. The other top-level modules of that folder (`__init__`, `ability_bundles`, `card_factories`, `interceptor_helpers`, `set_registry`, `test_cards`, `text_render`) are not card sets, and you edit none of them.
- `engine_gaps.md`

The plan's row names `bloomburrow`, `duskmourn`, `final_fantasy`, `murders_karlov_manor`, `outlaws_thunder_junction` and the files of served cards whose stubs go. This brief adds `avatar_tla.py` (Sokka, found by the census at `2ecfae5aa`) and the four files of the non-setup F811 findings, so that "ruff F811 finds nothing in the real-set files" holds. No other wave-2 unit edits a card file.

## Do not touch

- `src/server/**`: `match.py` is SRV-2's and `bot_game.py` CATS-3's in this wave. Both read `ALL_DECKS`, so this unit changes what `ALL_DECKS` holds, not its name (see step 3).
- `src/cards/custom/**`: the owner's ask 4. A served custom card with a gap is listed in the table with the owner "ask 4", or its deck leaves the list. `src/cards/interceptor_helpers.py` (ENG-ZONE's in this wave): its F811 at `:6072` (`get_station_charge` defined twice) is reported, not fixed.
- `src/engine/**`: MTG-8 and MTG-16 change mana, combat, costs, damage and tokens in this wave; ENG-ZONE changes zone gating and keywords read from rules text. The census reads the engine only through public paths (`Game`, `create_object`, `emit`, `PrioritySystem.get_legal_actions`, card definitions), never through a private helper of `priority.py` or `mana.py`, which MTG-8 reshapes.
- Wiring any card that is not one of the four crashers (MTG-6). Deck contents: keep each kept deck's 60 cards as they are (no tuning; see "Goal").
- `CLAUDE.md`, whose card figures and pointer to `engine_gaps.md` (line 168) are the coordinating session's.

## What is true at the base (reproduce first)

The probes used for this brief are in the run's scratch folder, `<run-scratch>`, whose path the coordinator gives (`<run-scratch>/hd/w2/_plan/`); `<scratch>` is your own. Run each from your worktree root with `PYTHONPATH=.`.

- `deck_census.py`: per deck, its label, size, cards that raise when created, and copies of cards with an all-inert setup. At `2ecfae5aa`: 46 decks, all 60 cards except `sc64_2026_02_02_3rd_mono_red_aggro_netdeck` (61); no served card raises; inert copies per deck from 0 (`fbm_faerie_tempo`, `fbm_merfolk_tempo`, `fbm_goblin_aggro`, `mono_red_aggro`, `mono_green_ramp`, `dimir_control`, `boros_aggro`, `simic_tempo`, `mono_red_netdeck`, `jeskai_control_netdeck` and two more) up to 17 (`ptle_2026_five_color_rhythm_netdeck`, `sc64_2026_02_02_6th_four_color_elementals_netdeck`); `azorius_simulacrum_netdeck` 7 (Seam Rip, Soul-Guide Lantern). Output kept at `<run-scratch>/hd/w2/_plan/deck_census_base.out`.
- `all_cards_create.py`: every `ALL_CARDS` definition created in each zone and moved library to hand to battlefield to graveyard. At `2ecfae5aa`: `4 of 4010 ALL_CARDS definitions raise somewhere` (the four above), in about 4 seconds.
- `mtg.md`'s `probe_inner_stubs.py` (in the reader's scratch folder, `<run-scratch>/hd/mtg/`), rerun at `2ecfae5aa`: 209 served (name, set) pairs with a setup; all-inert 30 (`Aang, Swift Savior`, `Appa, Steadfast Guardian`, `Azula, Cunning Usurper` [custom Avatar]; `Goldmeadow Nomad`, `Great Forest Druid`, `Lys Alana Dignitary` [Fae but Mid]; Bloodthorn Flail, Cavern of Souls, Champion of the Weird, Deceit, Demon Wall, Explosive Prodigy, Formidable Speaker, Glamer Gifter, Glamermite, Gravelgill Scoundrel, Iron-Shield Elf, Mockingbird, Multiversal Passage, Pit of Offerings, Promising Vein, Rockface Village, Seam Rip, Shimmerwilds Growth, Soul-Guide Lantern, Superior Spider-Man, Tishana's Tidebinder, Vibrance, Wan Shi Tong, Librarian, Wistfulness [real sets]); in part 4 (Airbender Ascension, Earthbender Ascension, Inti, Seneschal of the Sun, Unholy Annex).
- `served_targets.py`: 90 served instants and sorceries; 67 say "target"; 13 declare `target_requirements`, 54 do not, so they are cast with no target check (MTG-3).
- `served_otj.py`: 14 served cards share a name with an Outlaws of Thunder Junction card (basic lands and duals among them); two are strict xfails of `tests/test_otj_interceptors.py`, both for the check's blind spots, not for a missing effect: Bristly Bill, Spine Sower ("its trigger waits for another permanent entering, which this check does not stage") and Doc Aurlock, Grizzled Genius ("static ability only").
- `served_text_grep.py "Collect evidence|Forage"`: no served card has a mana ability with such a cost. Two served spells print collect evidence as an optional spell cost (Analyze the Pollen, Deadly Cover-Up); that is the cast path's, not the mana path's, and test 5's `unwired` and `text_fallback` rules cover them. Cryptex and Thornvault Forager are in no deck (MTG-3). Vampire Neonate, whose ability DC-2a found unwired, is in no deck either (`grep -rn "Vampire Neonate" src/decks` prints nothing): the census lists it only if a kept deck holds it.
- `ruff check --isolated --select F811 --output-format concise src/cards/*.py`: 48 findings; 37 shadowed setups in the four files above, `interceptor_helpers.py:6072`, and 10 shadowed names: `aetherdrift.py:2722` (`target_player`), `foundations.py:3731`, `:3772` (`grant_death_trigger` imported again inside a function), `lorwyn_eclipsed.py:592`, `:793`, `:1497` (`spell_filter`), `lost_caverns_ixalan.py:34` (`make_activated_ability` and `becomes_creature` imported twice), `:2051`, `:3681` (`target_player`).

Reproduce each at your base and keep the outputs.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base

At your base, before any edit: run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_bot_game_list.py tests/test_otj_interceptors.py tests/test_fae_but_mid_interceptors.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py` and keep the output. Record the Magic client state with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`. Run the probes above.

### Step 1. The census test, first against today's list

Write `tests/test_mtg_deck_census.py` and run it against today's 46 decks before you cut anything, so its first run shows what it finds. Key every card by definition, as `DeckEntry` resolves it: `f"{domain or 'MTG'}::{name}"`. Its tests:

1. **The served list.** `ALL_DECKS` holds between 6 and 12 decks; each has 60 mainboard cards and `load_deck` resolves all of them (no "Missing cards"); the labels `f"{deck.name} · {deck.archetype}"` (the Draft page's, `draft/mtg.ts:32`) are distinct; `azorius_simulacrum_netdeck` and `mono_red_netdeck` are on it.
2. **The Draft page's counts.** Read `frontend/src/draft/mtg.ts` and check `DECKS`, `MAGIC_SETS` and `FAN_SETS` against counts computed from `ALL_DECKS` (as `tests/test_minecraft_tcg.py` reads `draft/minecraft.ts`). Define a served card's set as the set its definition comes from: the deck entry's domain for a custom card, else the real set that defines it, basic lands left out. Write the definition in the test.
3. **Every card is created.** Every `ALL_CARDS` definition and every served custom definition is created in the hand, library, battlefield and graveyard, and moved library to hand to battlefield to graveyard by `ZONE_CHANGE`, with `get_legal_actions` read once in hand and once on the battlefield, and nothing raises. This is the regression test for step 2's class.
4. **No served card hides a gap.** No served real-set card registers a setup whose every effect body is `return []` (the AST rule of `probe_inner_stubs.py`).
5. **Every gap is named.** For each served card, compute its gaps; the set of `(card key, gap)` pairs equals the committed table `KNOWN_GAPS`, which maps each to its owner (`"MTG-6"` for a real-set card, `"ask 4"` for a custom one) and one line of reason. The test fails on a gap not in the table and on an entry whose gap is gone, so MTG-6 deletes an entry in the commit that wires the card. The gaps:
   - `unwired`: a sentence of the card's rules text (reminder text stripped) that only code can carry out (a triggered ability, a static ability other than a keyword line, an activated ability that is not a text mana ability) on a card with no live `setup_interceptors`, `resolve`, `setup_in_hand` or `setup_in_graveyard`. Sentences the engine reads from text without a setup do not count; name each such reader with its file and line in the test's docstring: keyword lines, a land's "enters tapped" (`priority.py:4648-4660`), text mana abilities (`priority.py`'s `_get_activatable_abilities`), basic land types.
   - `partial`: a card whose setup step 5 trimmed (one of the four "in part" cards) or that you found carries out only part of its text. Listed by hand, with the missing sentence.
   - `text_fallback`: an instant or sorcery with no `resolve`, resolved by the stack's text resolver (`stack.py:776-780`), which nothing has proved. 38 served spells at `2ecfae5aa` (`mtg.md` §1 item 6).
   - `untargeted`: an instant or sorcery whose text says "target" and that declares no `target_requirements` (MTG-3: it is cast with no target check).
   - `mana_condition`, `unpayable_cost`: a text mana ability whose "Activate only if" clause is not one of the three forms MTG-3's reader takes ("you control a(n) X [or a(n) Y]", "you control N or more [untapped] Xs", "there is a(n) X card in your graveyard"), or whose cost holds a part the mana path cannot pay ("Collect evidence", "Forage" and other choices). Read these from the text; none is served today (MTG-3).
   - `otj_xfail`: a served Outlaws of Thunder Junction card in `KNOWN_FAILURES` (`tests/test_otj_interceptors.py:436`). Check each by hand (Bristly Bill's trigger with a permanent entering; Doc Aurlock's static) and keep it only if it does not work, with what fails.
   - `custom_inert`: a served custom card whose setup is all-inert (owner: ask 4).

A setup counts as live when it is not all-inert, so an inert card is `unwired` from the first run. The test reads nothing private in `src/engine` (see "Do not touch").

Commit it green on today's 46 decks. `KNOWN_GAPS` holds every served card's gaps. Test 2 reproduces FE-0's counts (46, 15, 3), which checks your counting rule. Each check a later step fixes is `xfail(strict=True)` with the step named, and that step removes the mark: test 1's size and labels (step 3), test 3's four crashers (step 2), test 4's inert served cards (step 5). Step 3 shrinks the table with the list.

### Step 2. The four crashers

Each gets a regression test that fails at the base (test 3 above covers all four; add one behaviour test each):

1. `bloomburrow.py`: import `make_life_loss_trigger` with the other `interceptor_helpers` names (`:27-62`). Wax-Wane Witness (`:2184`) and Moonstone Harbinger (`:2834`) then register their life-loss triggers; a test shows one firing when an opponent loses life, with the signature the helper takes (`interceptor_helpers.py:1832-1836`, `opponent_only`).
2. `duskmourn.py:1925`: `InterceptorPriority` has no `RESOLVE` (`src/engine/types.py:744-748`). The hand marker only records that the card was cast from the hand and returns `PASS`; give it `REACT`. Test: Patched Plaything created in the hand raises nothing; cast from the hand, it enters with two −1/−1 counters, and put onto the battlefield another way, with none ("This creature enters with two -1/-1 counters on it if you cast it from your hand", `:6032`). If the second half fails for another reason, list it under `partial` for MTG-6 and keep the first half.
3. `avatar_tla.py:1112`: pass the setup's own `attack_with_others_filter`, not the setup, and make it true to the card ("Whenever Sokka and at least one other creature attack, draw a card", `:8050`): trigger on `COMBAT_DECLARED`, whose payload lists every attacker (`combat.py:221-230`), when Sokka and one other creature are among them. Test: with Sokka on the battlefield, events no longer raise; Sokka attacking alone draws nothing; Sokka and one more attacker draw one card.

### Step 3. Cut the served list

1. Rank the 46 decks with step 1's table: for each, its copies of cards in each gap, and whether every card resolves. Choose about eight decks, at most twelve:
   - `azorius_simulacrum_netdeck` and `mono_red_netdeck` stay: the Draft page opens on them (`draft/mtg.ts:37`) and MTG-6 wires their broken cards (Seam Rip, Soul-Guide Lantern, Marang River Regent, Tersa Lightshatter, Burnout Bashtronaut, Ugin, Aang's Iceberg) in wave 3.
   - One deck per archetype and colour pair. Among decks that share one, keep the one with the fewest gap copies.
   - Prefer real tournament lists (the netdecks) to decks of custom cards; a custom-set deck (Fae but Mid, Temporal Horizons, the custom Avatar set) stays only if every card in it works (ask 4's default).
   - No two kept decks share a label. Do not rename a deck to make labels distinct; choose different decks.
   - Write the ranking and the reason for each kept and each cut deck in the report.
2. Make `ALL_DECKS` (`src/decks/__init__.py:12`) the served list, defined once in `src/decks/`. Keep `STANDARD_DECKS` and `NETDECKS` whole: tests, the CORE fixtures (`tests/ai/core/conftest.py:78-86`, which load `standard_decks.MONO_RED_AGGRO` and `DIMIR_CONTROL`) and the tournament scripts read them by name. `ALL_DECKS` keeps its name because its two readers are other units' files this wave; name the rename for MTG-13 in the report.
3. `get_random_deck()` (`standard_decks.py:686-688`), the server's fallback for a missing or unknown deck id, draws from the served list.
4. Shrink `KNOWN_GAPS` to the served cards. Commit.

### Step 4. Shadowed definitions (ruff F811)

1. Delete the first definition of each of the 37 shadowed setups. The card uses the second, which the module binds last; F811 says the first was never used before it. Use DC-2a's proof: the file's top-level statements are the base's with those whole `def`s removed (DC-2a's `<run-scratch>/hd/w1/DC-2a/verify_ast.py`, or your own). One commit per file. Read each pair first: where the deleted first definition did more than the live second (the live one a stub), list the card with the deleted code's place at the base (`<base>:<file>:<line>`) as a `partial` or `unwired` gap for MTG-6, as DC-2a did for Vampire Neonate; which one the card should run is MTG-6's call.
2. Fix the 10 shadowed names: rename a nested function that shadows an imported helper (`target_player`, `spell_filter`), drop an import repeated inside a function or on the next line (`grant_death_trigger`, `make_activated_ability`, `becomes_creature`). No behaviour changes.
3. Before any delete, grep the name in the HEAD tree (rule below). A name used anywhere else stays and is reported.

### Step 5. Inert registrations of served cards

For each served real-set card that step 1's test 4 flags, delete the registration that does nothing: the setup function and the card's `setup_interceptors=` when the whole setup is inert, or the one registration call when only part is (the four "in part" cards). First read each setup: delete only code that emits no event and changes no state. A setup that also grants a keyword, registers a QUERY or an activated ability, or reads a choice is not inert; leave it and list it. The card then shows in the table as `unwired` or `partial` with owner MTG-6, which is the point: an inert trigger looked wired and hid the gap (`mtg.md` §5). Custom-set cards are not edited (ask 4); they are `custom_inert` entries. One commit per set file.

### Step 6. `engine_gaps.md` and the Draft page

1. `engine_gaps.md:167-209` ("Engine gaps blocking these cards"): the nine Final Fantasy entries (`:171-205`) name setups DC-2a deleted; each card now uses its `*_ff_setup`. Read each live setup: an entry whose gap the live setup still has stays, renamed to the live function; an entry whose card now works goes. Read the Blood Hustler entry (`:207-209`) the same way after step 4 deletes the shadowed `blood_hustler_setup`. Add one line under the header (`:1-6`) saying that `tests/test_mtg_deck_census.py` lists the served cards' gaps. The rest of the file is not this unit's.
2. `frontend/src/draft/mtg.ts:4-10`: set the three literals to the counts test 2 computes, and replace the dated comment with one that names the test.

## Open items the planner gave this unit

Each was found in wave 1. Reproduce it first.

- Wax-Wane Witness and Moonstone Harbinger raise `NameError` at creation (MTG-1, MTG-3): step 2.
- Patched Plaything raises `AttributeError` in the hand (MTG-3): step 2.
- Vampire Neonate has no ability wired (DC-2a): listed only if a kept deck holds it; MTG-6 wires it.
- Spells with no `target_requirements` get no target check (MTG-3): the `untargeted` gap.
- Mana conditions that need turn history or colour counting are not read; Cryptex and Thornvault Forager are not offered (MTG-3): the `mana_condition` and `unpayable_cost` gaps (none served today).
- OTJ cards not implemented or silent (T1b): the `otj_xfail` gap.
- Ruff F811: 37 setups shadowed before use (DC-2a): step 4. `wookiee_warrior_setup` in `star_wars.py` and the custom sets' unused imports are ask 4's.
- `engine_gaps.md:173-205` names deleted Final Fantasy setups (DC-2a): step 6.
- The counted literals in `draft/mtg.ts` (FE-0): step 6.

Added by this brief: Sokka, Lateral Strategist (found by test 3's sweep at `2ecfae5aa`), and the 10 non-setup F811 findings in real-set files.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **The census passes on the new list**: `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py`. Paste `KNOWN_GAPS`' size per gap and per owner, and the list of kept decks with their labels.
2. **Regression tests fail at the base and pass at your head**: step 2's behaviour tests and test 3. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/cards/bloomburrow.py src/cards/duskmourn.py src/cards/avatar_tla.py | git apply -R`, run them, then `git checkout -- src/cards/bloomburrow.py src/cards/duskmourn.py src/cards/avatar_tla.py`. A plain `PYTHONPATH=<hd-bots>` run from your worktree is not a base run.
3. **The census fails when it should**, each shown once and then undone: a served card's setup replaced by `return []` fails test 4 or 5; a `KNOWN_GAPS` entry deleted fails test 5; a deck added with a duplicate label fails test 1; `DECKS` in `mtg.ts` changed by one fails test 2.
4. **Ruff**: `ruff check --isolated --select F811 --output-format concise` over every `src/cards/<real set>.py` prints nothing (`interceptor_helpers.py` is not one). `ruff check --isolated --select F401,F821,F841` reports nothing new in any file you edited.
5. **No caller is left for anything deleted**: for each deleted name, the grep under "Rules" at your head; paste the output.
6. **The server and the client**: `python3 -c "import src.server.main"` exits 0. From `frontend/`, with your own Vite `cacheDir` (PLAN §4.2, "Machine"): `npx tsc --noEmit` exits 0, `npx vitest run src/draft` passes, `npm run build` exits 0.
7. **The served list through the server**: `list_decks()` (`match.py:50`) returns the kept decks and nothing else; `get_deck_cards("<a cut deck id>")` returns a served deck.
8. **The recording**, as under "Recordings" below.
9. **`tests/test_tool_paths.py`** passes.
10. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you `base.xml` and `base_direct.txt`, made at the wave-2 base; the run's prompt names their paths. Each difference is one of: your new ids, all passed; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]`, changed on purpose; an id that served a cut deck by id, or that pinned a crash or an inert stub, named with its cause. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- The cards in each kept deck.
- `STANDARD_DECKS`, `NETDECKS`, `get_deck`, `get_netdeck` and every deck definition: only `ALL_DECKS` and `get_random_deck` change.
- What every card that keeps its setup does. Step 4 and the inert deletions change no event: test ids that cover those cards keep their outcomes.
- Every custom-set file, every engine file, every server file.

## Recordings

`tests/server/test_client_state_snapshots.py` compares the Magic client state at every decision point of one seeded human-against-bot game with `tests/fixtures/client_state/mtg.json.gz`. The recorder creates the match with no deck id, so the server deals `get_random_deck()` to both seats (`match.py:766-779`), and today that is a random `STANDARD_DECKS` deck. Step 3 makes it a random served deck, so the recorded game changes from its first snapshot.

1. Record at your head with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json`. Check that the difference starts with the decks dealt: put back only `get_random_deck`'s change and record again; the recording then equals step 0's, or every remaining difference is named with its cause (a deleted inert registration in a card the game drew, which emits nothing, should cause none).
2. Run the other nine recordings at your head: they pass unchanged.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose. The wave's integration re-records Magic once on the merged head (PLAN §4.2); MTG-8 and MTG-16 change the same recording in this wave.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`; this unit also needs `frontend/src` and the root file `engine_gaps.md`, which that list keeps.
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
- The deck ranking: every one of the 46 decks with its gap copies per gap, kept or cut, and why; the kept list with labels.
- `KNOWN_GAPS` as committed, grouped by gap, with counts; every `otj_xfail` card checked by hand and what you found.
- Every definition deleted (setup functions, registrations, imports), per file, with the proof that it changed no event.
- The three counts on the Draft page and how test 2 computes them.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Each difference in the Magic recording, with its cause and the check that proved it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include `interceptor_helpers.py:6072` (F811, ENG-ZONE's file), the name `ALL_DECKS` for a list that is no longer all decks (MTG-13), and any served card your census could not classify.
