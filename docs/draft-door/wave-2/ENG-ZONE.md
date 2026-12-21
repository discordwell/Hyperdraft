# ENG-ZONE: Cards act from where they are, and printed keywords count

Wave 2. Depends on no wave-2 unit. Runs beside MTG-16 (deathtouch, lifelink and combat damage in `combat.py` and the pipeline's `handlers/{damage,zone}.py`), MTG-8 (mana in `priority.py`, `mana.py`, `turn.py`), HS-3 (Hearthstone's engine and cards), FIN-2 and FIN-3 (Finance's cards and engine), with no file in common. Later units that build on it: HS-4 (one `effective_cost`), MTG-5 (the human's attacks and blocks), MTG-6 (the served decks' broken cards), MTG-9 (the MTG port's redeal test), FIN-4 and every Finance unit after it. Plan: `docs/draft-door/PLAN.md` §2.3 row "Zone gating", §4.6 row ENG-ZONE, §5 row "Whether zone gating...", §7 "Zone gating is engine-wide". Brief written 2026-12-13. Line numbers are at `2ecfae5aa` (hd-bots with wave 1 merged).

## Goal

The owner asked for the breaks a player meets to be fixed, and for "normal mechanics": a card costs what it says and does what it prints (PLAN §3.6). Two engine-wide faults break that in three games.

**A card works from a hidden zone.** `create_object` registers every card's interceptors in every zone (`src/engine/game.py:326-333`). That is by design: the pipeline then keeps a `while_on_battlefield` interceptor idle until its card is on the battlefield (`src/engine/pipeline/core.py:149-172`). But two reads skip that gate. The query functions apply every query interceptor wherever its card is (`src/engine/queries.py:28-33` and six more). Cost queries do the same (`src/engine/cost_query.py:141-148`, `:250-257`). And Hearthstone's cost auras add their modifier during setup, so in the library too (`src/cards/interceptor_helpers.py:3807-3819`). What a player meets:

- **Finance.** Cards in your deck change your Traders' numbers, and the change is real damage (`finance.play.md` break 2). A Retail Flow Chaser printed 1/2 showed 3/2 on turn 1, and attacked for 2 more than the rules give. The bot's Risk Manager, printed 1/4, showed 1/9.
- **Hearthstone.** A human Mage pays 2 more for every card, because the two Sorcerer's Apprentices in the library are live from turn 1 (`hearthstone.md §6` item 2). Mana Wyrm cannot be played with 1 mana. The bot's path instead gets a 2-mana discount on every spell all game.

**A keyword printed only in rules text does nothing.** Real-set cards carry their keywords only in `text` ("Flying\nWhen Aang enters, ..."), and `has_ability` reads only keyword dicts and grants (`queries.py:192-247`). So in MTG a ground Hired Claw can block a flying Aang, the Last Airbender (MTG-3), and printed trample, menace, haste, vigilance and the rest do nothing.

When this unit is done, a player sees this:

- In Finance a card in the deck or hand changes no number on the board.
- In Hearthstone a human Mage casts Mana Wyrm with 1 mana while the Apprentices are in the library. An Apprentice on the battlefield still makes spells cost 1 less, and stops when it leaves.
- In MTG a flyer can be blocked only by a flyer or a reach creature, and every keyword the engine applies works when it is printed in the card's text.

A caller sees one rule for whether an interceptor is live, used by the pipeline, the queries and the cost queries alike.

## Read first

- PLAN §2.3 (the zone-gating row), §3.1 (the Finance, Hearthstone and MTG rows), §3.6, §4.2, §4.3 (the rows for `game.py`, `queries.py`, `interceptor_helpers.py`, `pipeline/**`, `combat.py`), §4.6 row ENG-ZONE, §4.8 (the rows for the suspend cards and `has_ability`), §5 and §7 (zone gating is engine-wide).
- `docs/draft-door/games/finance.play.md` break 2 (lines 62-76: what a player saw, and the probes); `hearthstone.md` §6 item 2 (cost auras) and item 9; `mtg.md` §7 unit 5 and the `mtg.play.md` break this names.
- Wave-1 reports:
  - `MTG-3.md`, "Breaks for others": Hired Claw and Aang.
  - `CORE-1.md`, "Breaks met that belong to another unit": the 10 Temporal Horizons cards that register interceptors from the library.
  - `MTG-2.md`: trample and menace, and the test helpers in `tests/test_mtg_combat_rules.py:11-49`.
  - `HS-2.md`: token keywords.
  - `INTEGRATION.md`.
- Probes from the play notes, in the run's scratch root (read them; do not import them): `hd/finance-play/probe_tough.py` and `probe_power.py`, `hd/hearthstone/probe_mage_human.py`.
- Code at `2ecfae5aa`:
  - `src/engine/game.py:290-341`: `create_object` and the reason it registers in every zone (`:326-329`).
  - `src/engine/pipeline/core.py:86-147` (`_cleanup_departed_interceptors`) and `:149-172` (`_get_interceptors` with its `is_active` at `:160-165`: a `while_on_battlefield` interceptor, or one with no duration, is live only while its card is on the battlefield; any other duration always is).
  - `src/engine/queries.py` whole (354 lines): the seven walks at `:28-33`, `:65-70`, `:96-101`, `:125-130`, `:152-157`, `:174-179` and `:225-229`, and `has_ability` at `:192-247`.
  - `src/engine/cost_query.py:108-166` (`get_effective_mana_cost`) and `:226-262` (`get_effective_activation_cost`). Its docstring (`:30-32`, `:102-106`) says the pipeline's gate covers cost queries; it does not.
  - `src/engine/types.py:772-800`: `Interceptor` (`duration` defaults to `None`).
  - `src/cards/interceptor_helpers.py:588-640` (`make_static_pt_boost`, which already checks its card is on the battlefield, `:613-616`), `:810-890` (`make_cost_reduction`, which does too), `:3788-3858` (`make_cost_reduction_aura`, which adds the modifier at setup and says "setup_interceptors is only called when the object is on the battlefield"; that is false).
  - `src/engine/pipeline/handlers/zone.py:485-496`: entering the battlefield re-runs setup only when the card holds no interceptor. MTG-16 owns this file this wave.
  - `src/engine/hearthstone_turn.py:330-372` (`_execute_human_card_play`: it adds every modifier's amount, sign and card type ignored, `:357-360`; HS-4 fixes that) and `src/engine/hearthstone_legal_actions.py:446-468` (`_mana_cost`, the bot path's cost).
  - `src/engine/combat.py:574-602` (`check_blocks`, menace) and `:603-640` (`_block_refusal`, flying and reach at `:629-632`).
  - `src/engine/priority.py:2262-2274`: `_has_flash` already reads "Flash" from rules text. Its parse is the model for this unit's.
  - `src/engine/face_down.py:1-70`: a face-down card has no abilities.
  - The cards: HFT Feed Colocation (`src/cards/finance/fina/high_frequency.py:2012-2050`), Retail Flow Chaser (`:419-427`, printed 1/2, "Alpha Strike."), Risk Manager (`src/cards/finance/fina/quant.py:534`); Sorcerer's Apprentice (`src/cards/hearthstone/mage.py:128-130`) and Mana Wyrm (`:119-126`); Hired Claw (`src/cards/bloomburrow.py:7372`) and Aang, the Last Airbender (`src/cards/avatar_tla.py:5298`); the Temporal Horizons cards in `src/cards/custom/temporal_horizons.py` (Chrono-Berserker's setup is at `:1813-1822`).

## Files you own

- `src/engine/queries.py`, `src/engine/cost_query.py`, `src/engine/pipeline/core.py` (`_get_interceptors` only), `src/cards/interceptor_helpers.py` (`make_cost_reduction_aura` only).
- `src/engine/game.py`, if a change there turns out to be needed. This brief's design needs none.
- New: `tests/test_zone_gating.py`, `tests/test_keywords_from_text.py`.
No other existing test file. An existing test whose outcome your change flips, because it encoded a leaked query or an ignored printed keyword, is not edited here: PLAN §4.2 "Tests a deliberate change flips" (decided by the brief checker, 2026-12-13). Name each in your report with its commit, its cause and the expectation it should now hold (or the strict xfail it should get, naming the card and the unit that fixes it: MTG-6 for a served MTG card). The wave's integration applies them on the merged head, where MTG-16's deathtouch and lifelink also act on keywords your commit B makes visible, so some tests flip only there. This covers a strict xfail in `tests/test_otj_interceptors.py` or `tests/test_mha_interceptors.py` that starts passing.

The plan's row first differed from this brief in three ways. The brief checker accepted all three (2026-12-13), and PLAN §4.6 now says what this brief says:

- `cost_query.py` and `pipeline/core.py` are added. The cost walk has the same fault as the queries, and one rule in three places should be one function. No other wave-2 unit owns either file (PLAN §4.3: MTG-16 owns only `handlers/damage.py` and `handlers/zone.py`).
- The row puts the fix in `create_object` and `make_creature`. This brief keeps registration as it is and adds the missing gate, for the reasons under Change step 3.
- The keyword parse goes in `has_ability`, not `make_creature`. Explained under Change step 8.

## Do not touch

- Every card file. A card that must declare its zone, or that writes a cost modifier from the library, is listed in your report for its game's next unit.
- `src/engine/pipeline/handlers/**` (MTG-16, ENG-RNG), `combat.py` and `activated.py` (MTG-16), `priority.py`, `mana.py` and `turn.py` (MTG-8), `hearthstone_*.py` (HS-3), `finance_*.py` (FIN-3), `types.py` (no unit edits it), `mode_adapter.py`, `src/server/**`.
- `tests/fixtures/**`. Never re-record a fixture.

## Change

Two commits of behavior, in this order, each with its own suite_diff (PLAN §4.6 row: "suite_diff names every intended change, per commit"). Commit tests with the change they prove.

**Commit A: zone gating.**

1. **Reproduce first**, in a scratch script, and keep the output for your report:
   - The Finance numbers. Build the probe's game (`probe_tough.py`: Finance mode, the `FINA_high_frequency` and `FINA_quant` decks in the libraries, nothing on the battlefield). Print each Trader whose computed power or toughness differs from its printed one. Expect every HF Trader at +2/+0, and Risk Manager at 1/9.
   - The Hearthstone cost. Follow `probe_mage_human.py`: Mana Wyrm cannot be played with 1 mana, and `player.cost_modifiers` holds the library Apprentices' modifiers. Also record the bot path's cost for Fireball (`hearthstone_legal_actions.py`) with the Apprentices in the library.
   - The Temporal Horizons cards. With CORE-1's MTG fixture decks loaded and nothing played (`tests/ai/core/conftest.py:77-90`), list the interceptors whose card is in a library. Probed while writing this brief: 10 card names register 34 interceptors at deck load, all `REACT`: Accelerated Dragon, Accelerated Scout, Chrono-Berserker, Chrono-Reaper, Entropy Wraith, Rift Elemental, Suspended Island, Temporal Vampire and Time Rager with `while_on_battlefield`, and Temporal Phoenix with `until_leaves`. Then fire, with all of them still in the library, each event their interceptors listen for (a spell cast from exile, a time counter removed, a creature entering, a creature dying), and record whether any handler runs. The pipeline already idles the `while_on_battlefield` ones, so expect none to act. If none does, the item is a guard, not a bug: say so. If one does, it is a regression test.
2. **One rule for "live".** In `queries.py`, add `interceptor_is_live(interceptor, state, subject_id=None) -> bool`:
   - an interceptor whose duration is neither `None` nor `"while_on_battlefield"` is live (as the pipeline already treats it, `core.py:160-163`);
   - otherwise it is live when its card is on the battlefield, or when `subject_id` is its own card. That covers a card's rule about itself, such as "this costs 1 less" or a power that counts something, wherever the card is.

   This is the plan's "applies only to that source, unless the card declares the zone". The declaration already exists: a card that must act from another zone registers with another duration (emblems use `"forever"`, `emblem.py:139`; self-only cost reductions too, `interceptor_helpers.py:832-843`).
3. **Use it everywhere interceptors are read**:
   - the seven walks in `queries.py`, with the queried object as the subject;
   - both walks in `cost_query.py`, with the card being cast, or the ability's source, as the subject;
   - `_get_interceptors` in `pipeline/core.py`, with no subject. It must behave exactly as it does now.

   Only `ZoneType.BATTLEFIELD` counts as the battlefield, as in the pipeline today. Checked by the brief checker at `2ecfae5aa`: the games whose cards sit in play outside it register no query interceptor through these walks (Pokémon, Cats, Clankers, SCP and Minecraft cards hold none; Yu-Gi-Oh! reads its own queries through `yugioh_helpers.py:80-82`, with `until_leaves`; the one Depths query checks its own zone). If suite_diff shows a game losing a query from an in-play zone that is not `BATTLEFIELD`, stop that part and report it; do not widen the rule.

   Do not change when interceptors are registered. The plan's row first asked for the suspend cards to register on entering the battlefield. That would need `create_object` to hold back some of a card's interceptors. But `zone.py:490` re-runs setup on entry only when the card holds none, so a card that also registers a hand, library or graveyard effect would lose its battlefield abilities. That file is MTG-16's this wave. `game.py:326-329` states the engine's design: register at creation, gate at read. The fault was the two reads that skipped the gate. The redeal question CORE-1 raised stays with MTG-9.
4. **Hearthstone cost auras on the battlefield only** (`make_cost_reduction_aura`, `interceptor_helpers.py:3788-3858`):
   - Add the modifier during setup only when the card is on the battlefield. A minion summoned straight onto the battlefield is set up there.
   - Add a third `REACT` interceptor, with duration `"permanent"` like the other two, that adds the modifier when the card enters the battlefield (a `ZONE_CHANGE` to the battlefield). Never add it twice: the modifier's id is fixed.
   - Correct the docstring.
   - The Hearthstone play paths enter the battlefield through `ZONE_CHANGE` (`hearthstone_turn.py:382`, `hearthstone_legal_actions.py:376`, `hearthstone_adapter.py:740`). Prove a bounce and a replay too.
5. **List, do not fix** (scratch scripts, results in your report):
   - For every served deck of every game: the interceptors whose card is off the battlefield at deck load and that answered a query before this commit and do not after. Expect the Finance statics `finance.play.md` names (HFT Feed Colocation, Portfolio Construction Desk, Correlation Trader, Risk Attribution Model) and the Hearthstone auras. Anything else is reported for its game's next unit.
   - The Hearthstone cards that write `player.cost_modifiers` in their own setup and so still leak from the library: Mana Wraith (`classic.py:3401`), Pint-Sized Summoner (`:3446`), Void Matrix (`riftclash.py:1074`), Riftclash Throne (`:1256`) and Void Anchor (`stormrift.py:1650`). Reproduce which do. HS-4 owns them next, and can move them onto `make_cost_reduction_aura`.

**Commit B: keywords printed in rules text.**

6. **Reproduce first:** a game with Aang attacking and Hired Claw blocking. `combat_manager.check_blocks` accepts the block.
7. **The parse**, in `queries.py`:
   - `printed_keywords(text) -> frozenset[str]`, cached by text. A keyword counts when, after removing reminder text in parentheses and splitting a line on `,`, `;` and `.`, one part equals it, ignoring case. This is `_has_flash`'s rule (`priority.py:2268-2271`). "Flying", "Vigilance, flying. Whenever ..." and "Haste. Temporal — ..." give their keywords. "Equipped creature has flying." and "Create a 1/1 Bird with flying." give none.
   - The table: the static keywords the engine applies by asking `has_ability`. Confirm each by `grep -rn "has_ability(" src/engine` and list them in your report. Expect flying, reach, trample, menace, deathtouch, lifelink, vigilance, haste, defender, first strike, double strike, hexproof, shroud, indestructible and flash. Leave out keywords with a parameter (ward N, protection from X, landwalk) and triggered keywords (prowess): their effects need their own code.
   - Store and compare names in the engine's spelling (`first_strike`, `double_strike`), as `has_ability`'s callers ask for them.
8. **Use it in `has_ability`**: when the asked name is in `printed_keywords(obj.card_def.text)` and the object is not face down (`face_down.is_face_down`), answer True.
   - The parse goes in `has_ability`, not in `make_creature`. Every factory makes cards, `make_artifact_creature` and the custom sets' factories among them. Several paths reset an object's characteristics from its definition: turning face up (`face_down.py`), Hearthstone's return to hand, and copies. A read at query time survives all of them.
   - The cost: readers of `characteristics.keywords` itself do not see printed keywords. These are the server's `keywords` field (`session.py:2105`, `:2164`) and a few cards (`bloomburrow.py:433, 978, 986, 1622`). List every such reader for MTG-6 and MTG-14.
   - Do not limit the parse by game mode unless suite_diff shows a non-MTG game changed wrongly. If one did, limit it to `state.game_mode == "mtg"` and say why.
9. `priority._has_flash` keeps its own copy of the parse: `priority.py` is MTG-8's this wave. Report it for MTG-5 (wave 3), which owns `priority.py` next, to call `printed_keywords`.

## Proofs

Each regression test fails at the base and passes at your head. Show both runs (see the rules below). Build cards from their real definitions by name: FIN-2 restructures the FINA card modules this wave, so look cards up through the deck builders or the card registry, not by importing a module constant. Use the helpers in `tests/test_mtg_combat_rules.py:11-49` as the model for MTG fights through `combat_manager.run_combat`.

1. `tests/test_zone_gating.py` (commit A):
   - a Retail Flow Chaser on the battlefield reads its printed 1/2 with two HFT Feed Colocations in the library (base: 3/2). The same Trader reads 2/2 with one Colocation on the battlefield (a guard: the static still works where it should);
   - Risk Manager on the battlefield reads its printed 1/4 with the rest of the Quant deck in library and hand (base: 1/9);
   - a human Mage casts Mana Wyrm with 1 mana through `_execute_human_card_play`, with Sorcerer's Apprentices in the library and no other card that writes a cost modifier (base: refused);
   - on the bot's cost path, Fireball costs 4 with the Apprentices in the library (base: 2), 3 with one Apprentice on the battlefield, and 4 again after it dies. After a bounce and a replay it costs 3;
   - a query interceptor with duration `end_of_turn` whose card is in the graveyard, like a resolved instant's pump, still applies (a guard);
   - a `while_on_battlefield` power query whose card is in the hand applies to that card and to no other;
   - a `while_on_battlefield` cost reduction from a card in the library lowers no other card's cost. One whose card is the card being cast does lower it;
   - the 10 Temporal Horizons cards in a library: no handler of theirs runs on the events of step 1. Label it in the test as a guard, or as a regression test if step 1 found a case.
2. `tests/test_keywords_from_text.py` (commit B):
   - Hired Claw cannot block Aang, the Last Airbender: `check_blocks` refuses with the flying reason (base: accepted);
   - a real-set trampler, its keyword only in its text, blocked by a 1/1, deals its power minus 1 to the player (MTG-2's case);
   - a lone blocker of a real-set menace creature, its keyword only in its text, is refused (MTG-2's case);
   - the parse: Aang has flying; Temporal Champion ("Vigilance, flying. Whenever ...") has both; a face-down object of a flying card has no flying; "Equipped creature has flying." and a token-making line give none;
   - each table keyword is answered from text.
3. suite_diff after commit A and again after commit B. Every id whose outcome changed is named, with its cause and its commit. Expect Finance and Hearthstone ids in A and MTG ids in B.
4. Recordings, after each commit (PLAN §4.2): record every mode whose recording test now fails to your scratch folder. Expect `finance` and `hearthstone` after A, `mtg` after B. Also do the Depths log if it changes. Compare each with its fixture and name every difference and its cause. Probed while writing: the one Depths query interceptor already checks its card is on the battlefield (`deep_strike.py:991`), so expect no Depths change.
5. `python3 -c "import src.server.main"` exits 0.
6. `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_zone_gating.py tests/test_keywords_from_text.py tests/test_mtg_combat_rules.py tests/ai/core tests/test_hs_token_keywords.py` passes.

## What must not change

- When interceptors are registered (`create_object`, `zone.py`).
- How the pipeline picks interceptors for `TRANSFORM`, `PREVENT` and `REACT`: `interceptor_is_live` with no subject returns what `is_active` returned.
- Every query and cost interceptor whose card is on the battlefield, or whose duration is not `while_on_battlefield` or `None`.
- Every card file.
- Hearthstone's human-path sign bug (`hearthstone_turn.py:357-360`) stays for HS-4. Your Mana Wyrm test passes because no modifier is live, not because the sign is fixed.
- A deliberate change to how a game plays changes its recording: record to scratch, name each difference, list the recording test id as changed on purpose, and never commit a fixture (PLAN §4.2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. This unit needs `src`, `tests` and `scripts`, all in that list.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run (PLAN §4.2). Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once after each commit, for its suite_diff.
  - No tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs with PLAN §4.2's form:
  1. Reverse only your source change: `git diff <base>..HEAD -- <source files> | git apply -R`.
  2. Run the test.
  3. Restore with `git checkout -- <those files>`.

  `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff** (PLAN §2.1). The run's prompt gives you the wave base's `base.xml` and `base_direct.txt`.
  1. At each commit's head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, outside the repository.
  2. Run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`. For commit B, also diff against commit A's run, so each change is named once with the commit that caused it.
  3. Rerun each differing test id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **Recordings** (PLAN §4.2). Record with `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <file>`, and the Depths log with `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <file>`, into your scratch folder. Never run `--write`, and never commit a fixture: the wave's integration re-records once, on the merged head.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, each marked A or B.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output.
- The base failure of each regression test: the command and its failing lines.
- Step 1's reproductions, and whether the Temporal Horizons item was a bug or a guard.
- The keyword table as built, and every reader of `characteristics.keywords` you found.
- The census of step 5: per game, each card whose query or cost no longer applies from a hidden zone; the Hearthstone cards that still write cost modifiers from the library.
- Every test id whose outcome changed, with its commit, its cause and the expectation the integration should give it (PLAN §4.2).
- Each recording difference, by mode, with its cause.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
