# ENG-ZONE report

Unit ENG-ZONE, wave 2. Branch `hd-w2/ENG-ZONE`, from the wave base `8ced7db79`. Report written 2026-12-13.

## What a player and a caller see now

- **Finance.** A card in the deck or hand changes no number on the board. Retail Flow Chaser on the battlefield reads its printed 1/2 with two HFT Feed Colocations in the library (it read 3/2). Risk Manager reads 1/4 (it read 1/8 to 1/9).
- **Hearthstone.** A human Mage casts Mana Wyrm with 1 mana while the Sorcerer's Apprentices are in the library. On the bot's path Fireball costs 4 with the Apprentices in the library (it cost 2), 3 with one Apprentice on the battlefield, 4 after it dies, 4 after it is bounced and 3 after it is replayed.
- **MTG.** A flyer can be blocked only by a flyer or a reach creature. Each keyword in the table below works when it is printed only in the card's text. Hired Claw can no longer block Aang, the Last Airbender.
- **A caller.** `queries.interceptor_is_live(interceptor, state, subject_id=None)` is the one rule for whether an interceptor applies. The seven query walks, both cost-query walks and the pipeline's `_get_interceptors` use it. `queries.printed_keywords(text)` gives the table's keywords that a card's rules text prints.

## Commits

| Commit | Part | What |
|---|---|---|
| `fb59bd99f` | A | Gate the query and cost interceptors by where their card is (`interceptor_is_live`). Hearthstone cost auras apply on the battlefield only. Tests: `tests/test_zone_gating.py`. |
| `545d6cc02` | A | Test only: `interceptor_is_live` is imported inside the one test that uses it, so a base run shows each test's own failure. |
| `023378b5d` | B | `has_ability` counts keywords printed in rules text (`printed_keywords`). Tests: `tests/test_keywords_from_text.py`. |
| `3384d2b4b` | A (fix) | Each cost aura of a card gets its own modifier id. The full suite at `023378b5d` found this: Yuki Tsukumo and Binding Vow, two auras on one card, kept only the first modifier. |
| `0783f77b5` | B (fix) | Printed keywords come only from the run of keyword parts at the start of a line, and an abilities query that replaces the granted list takes them away. The full suite at `023378b5d` found both faults (Sephiroth; the type-overwrite auras). |
| (this report) | — | `docs/draft-door/wave-2/reports/ENG-ZONE.md` |

## Files changed (base `8ced7db79` to `0783f77b5`)

| File | Added | Removed |
|---|---|---|
| `src/engine/queries.py` | 136 | 182 |
| `src/engine/cost_query.py` | 12 | 23 |
| `src/engine/pipeline/core.py` (`_get_interceptors` and its import) | 6 | 16 |
| `src/cards/interceptor_helpers.py` (`make_cost_reduction_aura` only) | 44 | 18 |
| `tests/test_zone_gating.py` (new) | 353 | 0 |
| `tests/test_keywords_from_text.py` (new) | 230 | 0 |

Deleted as dead code: `cost_query.source_on_battlefield`. A search finds no caller: `grep -rn "source_on_battlefield" src tests scripts` lists only its definition (the other hits are the string `'while_source_on_battlefield'` in three card payloads). Also deleted: the five `_is_<kind>_query` probes in `queries.py`, folded into one walk. `_is_abilities_query` and `_make_query_event` stay, because `interceptor_helpers.py:9839` imports them.

## The design as built

- `interceptor_is_live`: a duration other than `while_on_battlefield` (`forever`, `end_of_turn`, `until_leaves`, `permanent` and the rest) is live in any zone. No duration (or an empty one), or `while_on_battlefield`, is live while the card is on `ZoneType.BATTLEFIELD`, or when `subject_id` is the card's own id. With no subject it returns exactly what the pipeline's old `is_active` returned. `test_with_no_subject_the_rule_is_the_pipelines_old_gate` checks this for 7 durations × 3 places (on the battlefield, in the library, object gone).
- Subjects: a query's subject is the queried object. `get_effective_mana_cost`'s subject is the card being cast. `get_effective_activation_cost`'s subject is the ability's source.
- `make_cost_reduction_aura` adds its modifier at setup only when the card is on the battlefield. A third `REACT` interceptor (duration `permanent`) adds the modifier on a `ZONE_CHANGE` to the battlefield. The modifier id is `aura_<card id>_<card type>`, so the modifier is never added twice and a card with two auras keeps both.
- Registration is unchanged (`create_object`, `zone.py`).
- `printed_keywords(text)` is cached by text. First, reminder text in parentheses is removed and each line is split on `,`, `;` and `.`. The keywords are the parts at the start of the line that are table keywords. Parts that are keywords outside the table (`ward …`, `prowess`, `changeling`, `firebending N`, `protection from …`) may sit among them. The first other part ends the line. `has_ability` uses it unless the object is face down. The printed keywords are the starting `granted` list of the object's live abilities queries:
  - a query that replaces the list ("loses all abilities", `make_type_overwrite_aura`) takes them away;
  - one that adds to it (`make_keyword_grant`) keeps them.

### Deviation from the brief's parse rule

The brief's rule is `_has_flash`'s rule: any part of a line that equals a keyword counts. The full suite showed that this rule is wrong for keywords listed inside a sentence:

- Sephiroth, Avatar of the Calamity ("Flying. Limit Break 10 — Sephiroth has haste, double strike, and indestructible as long as …") had double strike and indestructible at 20 life. That fails `tests/test_finc_spice.py::test_sephiroth_avatar_flying_always`.
- "Demons you control have menace, lifelink, and haste." gave Ardyn, the Usurper lifelink.

Over `ALL_CARDS`, 29 lines read differently between the two rules. 24 of them were false keywords under the brief's rule (Sword of Vengeance, Overprotect, Vivien Reid's emblem, Syr Ginger and others). 3 were true keywords that a strict leading run would miss ("Prowess, haste", "Menace, ward {2}, haste", "Trample, firebending 4, haste"). The non-table exception covers those 3. The last 2 are station lines, below. Every example in the brief still holds.

## The keyword table

`PRINTED_KEYWORDS` holds flying, reach, trample, menace, deathtouch, lifelink, vigilance, haste, defender, first_strike, double_strike, hexproof, shroud, indestructible and flash.

At the base, `grep -rn "has_ability(" src/engine`, parsed by keyword name, gives these call sites:

| Keyword | Sites | Where |
|---|---|---|
| flying | 3 | `combat.py:629`, `:630`, `mtg_legal_actions.py:144` |
| reach | 2 | `combat.py:631`, `depths_combat.py:264` |
| trample | 2 | `combat.py:373`, `finance_combat.py:71` |
| menace | 1 | `combat.py:595` |
| deathtouch | 1 | `combat.py:763` |
| vigilance | 1 | `combat.py:197` |
| haste | 5 | `combat.py:527`, `mode_adapter.py:336`, `minecraft.py:943`, `mana.py:676`, `mtg_legal_actions.py:143` |
| defender | 2 | `combat.py:534`, `depths_combat.py:537` |
| first_strike | 4 | `combat.py` |
| double_strike | 5 | `combat.py` |
| hexproof | 2 | `targeting.py:458`, `emblem.py:195` |
| shroud | 2 | `targeting.py:454`, `emblem.py:192` |
| flash | 1 | `priority.py:2274` |
| lifelink | 0 | none at the base; MTG-16 adds a reader this wave |
| indestructible | 0 | no engine path applies indestructible at all |

Lifelink and indestructible are in the table as the brief lists them, so they are answered once a reader comes.

The engine also asks for shadow (`combat.py`). It is left out: it is not in the brief's list, and no card in `ALL_CARDS` prints a shadow keyword line. Also left out: keywords with a parameter (ward, protection, landwalk) and triggered keywords (prowess).

### Readers of `characteristics.keywords` (they do not see printed keywords; for MTG-6 and MTG-14)

- Server: `src/server/session.py:2105` and `:2164` (the client's `keywords` field), and `src/engine/mtg_legal_actions.py:68` (`"abilities"` in the legal-action packet).
- AI: `src/ai/engine.py:545` and `:1018` (AIEngine's threat scoring).
- Cards:
  - `src/cards/bloomburrow.py:433`, `:978`, `:986`, `:1622`, `:1680`, `:1771`
  - `src/cards/avatar_tla.py:689`, `:2129`
  - `src/cards/spider_man.py:425`, `:4901`
  - `src/cards/lorwyn_eclipsed.py:5710`
  - `src/cards/foundations.py:1769`
- Other games read their own keywords there and are unaffected: `hearthstone_legal_actions.py:623`, `minecraft.py:621`, `depths_combat.py:328`, `src/ai/hearthstone_adapter.py`, `src/ai/depths_adapter.py`.

## Step 1: reproductions (at the base)

Scratch script `repro_a.py`, run in the worktree with the source change reversed. The same script at the head is shown after each arrow.

- **Finance**, with `FINA_high_frequency` and `FINA_quant` in the libraries and 0 objects on the battlefield:
  - every HF Trader read +2/+0: Flash Crash Bot 2/1→4/1, Retail Flow Chaser 1/2→3/2, Spoofing Algo, Front-Running Algo, Latency Arbitrageur 3/2→5/2, Fill-or-Kill Executor, Bandwidth Predator 2/3→4/3;
  - every Quant Trader read +0/+2 to +0/+5: Statistical Arb Clerk 1/2→1/4, Risk Manager 1/4→1/9, Pairs Trader 2/3→2/7, Correlation Trader 2/4→2/8, Mean Reversion Bot 1/4→1/9, Drawdown Controller 2/5→2/10, Monopoly Position 3/5→3/10 and others.
  - At the head no Trader differs from its printed numbers.
- **Hearthstone**, with the Mage deck in the library:
  - `cost_modifiers` held 2 `aura_…` SPELL modifiers → `[]` at the head;
  - the bot path's Fireball cost 2 → 4;
  - the human Mage with 1 mana and Mana Wyrm: "played = False zone HAND" → "played = True zone BATTLEFIELD".
- **Temporal Horizons.** This is a guard, not a bug.
  - With CORE-1's MTG fixture decks loaded, 10 card names register 34 REACT interceptors from the library: Accelerated Dragon, Accelerated Scout, Chrono-Berserker, Chrono-Reaper, Entropy Wraith, Rift Elemental, Suspended Island, Temporal Vampire and Time Rager with `while_on_battlefield`, and Temporal Phoenix with `until_leaves`.
  - I fired 28 events: another creature entering and dying, a time counter removed, a spell cast from exile (`SPELL_CAST` and `CAST`), an attack, combat damage, each player's upkeep and end step, and each library card milled to the graveyard.
  - The filters of 5 of these cards accept a fired event: Chrono-Berserker (SPELL_CAST), Entropy Wraith (end step), Rift Elemental (COUNTER_REMOVED), Suspended Island and Time Rager (upkeep).
  - The pipeline already idled them at the base: "library handlers that ran: none". Temporal Phoenix's `until_leaves` death trigger is live from the library, but it needs its own death from the battlefield. A mill (`from_zone_type` LIBRARY) does not match it.
  - `test_temporal_horizons_cards_in_a_library_run_no_handler` is labelled a guard.
- **MTG** (scratch `repro_b.py`): Aang's keyword dicts are `[]` and its text begins "Flying".
  - Base: `has_ability(Aang, flying)` False; `check_blocks accepted: [('Hired Claw', 'Aang, the Last Airbender')]`.
  - Head: True; refused with "Aang, the Last Airbender has flying: only a creature with flying or reach can block it".

## Proofs

1. **The regression tests fail at the base.** Command: `git diff 8ced7db79..HEAD -- src/engine/queries.py src/engine/cost_query.py src/engine/pipeline/core.py src/cards/interceptor_helpers.py | git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -rA tests/test_zone_gating.py tests/test_keywords_from_text.py`, then `git checkout -- <those files>` (git status clean). Result: `50 failed, 8 passed in 0.95s`.
   - Regression tests that failed:
     - Colocation in the library: `assert (3, 2) == (1, 2)`
     - Colocation on the battlefield with a second in the library: `(3, 2) == (2, 2)`
     - Risk Manager: `(1, 8) == (1, 4)`
     - Mana Wyrm: `cost_modifiers` held 2 modifiers
     - Fireball: `assert 2 == 4`
     - two cost auras
     - a power query from the hand: `6 == 2`
     - a cost reduction from the library: `1 == 3`
     - Hired Claw and Aang: the block was accepted
     - the trampler: the chump took 4, `4 == 1`
     - the menace creature: the lone block was accepted
     - Aang and Temporal Champion
     - "Menace, ward {2}, haste"
     - a granted keyword keeps the printed one
     - each of the 15 table keywords from text
   - The 21 rule-equivalence cases fail at the base only because `interceptor_is_live` does not exist there.
   - The 8 that pass at the base are guards: the cost aura applied once on a summon, the `end_of_turn` pump from the graveyard, the Temporal Horizons guard, face down, the two "mentions flying" lines, the sentence case and loses-all-abilities. The last two guard this unit's own parse.
2. **At the head.** `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_zone_gating.py tests/test_keywords_from_text.py tests/test_mtg_combat_rules.py tests/ai/core tests/test_hs_token_keywords.py` gives `95 passed in 18.63s`.
3. **The server imports.** `python3 -c "import src.server.main"` exits 0.
4. **suite_diff at `0783f77b5`.** I ran the coordinator's `run_suite.py` into `after`, then `suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
   - `13314 base ids, 13372 after, 60 differences`: 2 CHANGED (below) and 58 NEW, all passed (32 in `test_zone_gating`, 26 in `test_keywords_from_text`). No direct-run file changed its exit code.
   - Pytest: base `253 failed, 12707 passed`; after `255 failed, 12763 passed, 205 skipped, 149 xfailed`.
   - The suite ran twice, not once. The first run, at `023378b5d`, found the three faults fixed in `3384d2b4b` and `0783f77b5`. All 10 ids it changed are accounted for below. The second run is the one reported.
   - The two changed ids were each rerun twice at the base checkout (passed both times) and twice at the head (failed both times), so neither is flaky. Each was attributed to its commit by rerunning at the A state (B's `queries.py` change reversed).
5. **Recordings.**
   - After A, the recording test fails only for `finance`. `hearthstone` does not change: its seeded game holds no cost aura. The `finance` recording at the A state is byte-identical to the one at `023378b5d` and at `0783f77b5`.
   - After B, no other mode changes. The `mtg` recording still matches: the server's `keywords` field reads `characteristics.keywords`, and the seeded MTG game turns on no keyword read only from text.
   - Depths: `tests/test_depths_event_log_unchanged.py` passes; no change.

## Test ids whose outcome changed

| Id | Commit | Cause | Expectation for the integration |
|---|---|---|---|
| `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]` | A (`fb59bd99f`) | Library statics no longer pump Traders (below). | Re-record `finance` on the merged head; every difference is listed under "Recording differences". |
| `tests/test_jjk_spice.py::test_cursed_object_collection_menace_on_attach` | B (`023378b5d`) | Jujutsu Trainee prints "Menace. When Jujutsu Trainee enters, …". The test's precondition `assert not has_ability(trainee, 'menace')` encoded the ignored printed keyword. | Keep the claim that the equipped creature has menace, but test it on a creature that prints no menace, or drop the precondition line. |

The first suite run (`023378b5d`) also changed these 8 ids. Each passes again at `0783f77b5`; they are not changes:

- `tests/test_type_overwrite_auras.py`: `test_aura_attach_overrides_pt_and_subtypes`, `test_types_and_colors_overwritten`, `test_card_noggle_the_mind`, `test_synthetic_lignify`, `test_synthetic_song_of_the_dryads`
- `tests/test_finc_spice.py::test_sephiroth_avatar_flying_always`
- `tests/test_jujutsu_kaisen.py`: `test_yuki_tsukumo_v2_cost_reduction_registered`, `test_binding_vow_limitless_exchange_prevents_creature_casts`

On the merged head, MTG-16's deathtouch and lifelink also read keywords that commit B makes visible, so more MTG tests may flip there only.

## Recording differences

**`finance`** (fixture against the recording at `0783f77b5`): 150 snapshots on both sides, and 1,304 differing leaves.

Every difference is a Trader's `power` or `toughness` on `state.battlefield`, and each one is the drop the library statics used to add:

| Change | Leaves | Traders |
|---|---|---|
| power −2 | 888 | Front-Running Algo, Retail Flow Chaser, Flash Crash Bot, Latency Arbitrageur, Bandwidth Predator, Spoofing Algo, Fill-or-Kill Executor |
| toughness −2 | 162 | Statistical Arb Clerk |
| toughness −3 | 62 | Pairs Trader |
| toughness −4 | 192 | Correlation Trader, Risk Manager, Drawdown Controller |

No other field differs in any snapshot: no life total, log line, action list or snapshot count. The first difference is at snapshot 3, `.state.battlefield[0].power`: 4 → 2.

No other mode's recording changes. No fixture was written: the brief forbids it, and the wave's integration re-records.

## Step 5: census (list only, not fixed)

I loaded each served deck into both players' libraries, with nothing on the battlefield. The served decks: 46 MTG (`ALL_DECKS`); 15 Hearthstone (classic, riftclash, stormrift, frierenrift); 2 Pokémon; 4 Yu-Gi-Oh!; 11 Finance; 12 Minecraft; 10 SCP; 4 Clankers; 6 Cats; 12 Depths. No card raised during setup.

**Interceptors off the battlefield that answered a query before and do not now.** All are in Finance; no other game has any:

- `QUERY_POWER`: All-In Control Bloc, All-In Proxy Advisor, All-In War Room, Coupon Treasury Futures Pit, HFT Feed Colocation, Restructure Auction Block, Restructure Bankruptcy Courtroom.
- `QUERY_TOUGHNESS`: Buyback Integration Office, Buyback Roll-Up Platform, Correlation Trader, Covenant Seniority Ladder, Hedge Risk Dashboard, Portfolio Construction Desk, Risk Attribution Model.
- `QUERY_COST`: Structured Product Builder.

All are `while_on_battlefield` statics from the LIBRARY, each in one deck. The engine now gates them, so no card file needs a change for the zone. MTG has none, because its statics use `make_static_pt_boost` and `make_cost_reduction`, which already check their card's zone.

A static count shows what could change in play. Pokémon, Yu-Gi-Oh!, Cats, Clankers, SCP and Minecraft cards register no QUERY interceptor at deck load. Depths (142), Finance (286) and Hearthstone (28) register only `while_on_battlefield` ones, and their cards play on `BATTLEFIELD`. The Depths log is unchanged.

**Hearthstone cost modifiers on the players at deck load:**

- base: Sorcerer's Apprentice (classic Mage) and Void Anchor (stormrift Cryomancer);
- head: Void Anchor only.

**The cards named by the brief**, each created in a library and in a hand at the head:

| Card | From the library or hand |
|---|---|
| Mana Wraith | Leaks: writes 2 MINION modifiers of −1. |
| Pint-Sized Summoner | Leaks: writes 1 MINION modifier of +1, `uses_remaining` 1. |
| Void Anchor | Leaks: writes 1 MINION modifier of −1. |
| Void Matrix | Writes nothing at setup. Its writers are `until_leaves` and `while_on_battlefield` REACT interceptors, and a `TURN_START` and a `SPELL_CAST` fired with it in the library wrote nothing. |
| The Riftclash Throne | Writes nothing, under the same check. |

HS-4 owns the three leaking cards next and can move them onto `make_cost_reduction_aura`.

**Cards whose `has_ability` answer can now come from their text** (served decks; keywords printed but absent from the card's keyword dicts):

- MTG: 88 cards (flying 40, flash 19, haste 15, vigilance 11, trample 8, menace 7, lifelink 5, first strike 3, reach 3, deathtouch 2, defender 1).
- Minecraft: 1 card. Vorinclex, Voice of Hunger prints "Reach." and its `mc_keywords` already hold reach; Minecraft never asks `has_ability` for reach.
- No Hearthstone, Finance, Depths, Pokémon, Yu-Gi-Oh!, Cats, Clankers or SCP card prints a table keyword, so the parse is not limited by game mode.

## Not done

- No fixture was re-recorded. The run's prompt says `--write`, but the brief forbids it and fixtures are not this unit's files. The `finance` recording test fails on purpose until the integration re-records.
- The suite ran twice, not once per commit. Each changed id was attributed to its commit by a targeted rerun at the A state, not by a separate whole-suite run at A.
- The parse rule differs from the brief's, as explained above.

## Breaks for others

- **HS-4.** Mana Wraith (`classic.py:3401`), Pint-Sized Summoner (`:3446`) and Void Anchor (`stormrift.py:1650`) write `player.cost_modifiers` in setup, so they leak from the library and hand. Void Anchor does so in the served stormrift Cryomancer deck.
- **FIN-2 (Finance cards).** HFT Feed Colocation's filter ignores "with Alpha Strike" and boosts every friendly Trader on the battlefield.
- **MTG-5.** `priority._has_flash` keeps its own all-parts parse and should call `queries.printed_keywords`.
- **MTG-6 and MTG-14.** The readers of `characteristics.keywords` listed above do not see printed keywords. Among them are the client's `keywords` field and the MTG legal-action `abilities` field.
- **MTG-6.** Station spacecraft lines ("8+ | Flying, deathtouch") give no keyword at any charge count. They need station-threshold support. No served deck holds one.
- **MTG-6.** Any new "loses all abilities" or "becomes a … with no abilities" effect must take printed keywords away through an abilities query that replaces `granted` (as `make_type_overwrite_aura` does). Clearing `characteristics.abilities` alone leaves the printed keywords.
- **No unit named.** No engine path applies indestructible; printed or granted indestructible does nothing.
- **No unit named.** Two interceptor walks outside this unit's files still skip `interceptor_is_live`:
  - `src/engine/cast_permission.py:277`: a cast-permission interceptor applies from any zone;
  - `src/cards/interceptor_helpers.py:10072`: becomes_copy_of's abilities chain.
- **ENG-RNG** (owns `game.py` next). The comment at `game.py:326-329` says the gating allows "query effects that apply in hidden zones". A `while_on_battlefield` query now applies in a hidden zone only to its own card.
- **Integration.** On the merged head, MTG-16's deathtouch and lifelink read keywords that commit B makes visible. Expect MTG test flips that only the merge shows.
