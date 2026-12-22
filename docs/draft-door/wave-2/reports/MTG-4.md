# MTG-4 report: a short Magic deck list that works, and the census that keeps it honest

Branch `hd-w2/MTG-4`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head `0d4f8c37f48bc0c907447e566feec5d8f38d038a`; this report is the one commit after it. Brief: `docs/draft-door/wave-2/MTG-4.md`. `<scratch>` below is the unit's scratch folder outside the repository.

## What a player or a caller sees now

- **The deck picker lists 8 decks, each label once.** `/api/match/decks` serves `ALL_DECKS`, now defined in `src/decks/served.py`. At the base it served 46 decks, with "Mono-Red Aggro · Aggro" five times.

  | deck id | label |
  |---|---|
  | `azorius_simulacrum_netdeck` | Azorius Control · Control |
  | `mono_red_netdeck` | Mono-Red Aggro · Aggro |
  | `sc32_2026_02_03_1st_mono_green_landfall_netdeck` | Mono-Green Landfall · Aggro |
  | `golgari_midrange_netdeck` | Golgari Midrange · Midrange |
  | `sc64_2026_02_02_7th_ub_netdeck` | UB · Midrange |
  | `sc32_2026_02_03_4th_izzet_lessons_netdeck` | Izzet Lessons · Midrange |
  | `jeskai_control_netdeck` | Jeskai Control · Control |
  | `simic_ouroboroid_netdeck` | Simic Ouroboroid · Combo |

- **A match or bot game with a missing or unknown deck id gets one of these eight** (`get_random_deck`, now in `served.py`). At the base it got a random `STANDARD_DECKS` deck, and six of those fourteen are Fae but Mid custom decks.
- **The Draft page's counts match the list:** 8 decks, 15 Magic sets, 0 fan-made sets (`frontend/src/draft/mtg.ts`). The census fails when they drift.
- **No card raises when it is created.** At the base, Wax-Wane Witness and Moonstone Harbinger raised `NameError` in every zone, Patched Plaything raised `AttributeError` in the hand, and Sokka, Lateral Strategist raised `TypeError` on every event once on the battlefield. Each now does what it prints, and each has a behaviour test through the engine's own path.
- **Every card that looks wired works or is named.** Nine served real-set cards had setups that did nothing: Seam Rip, Soul-Guide Lantern, Deceit, Demon Wall, Formidable Speaker, Mockingbird, Multiversal Passage, Superior Spider-Man and Promising Vein. Their inert setups are gone, and each is now in `KNOWN_GAPS` as `unwired` for MTG-6. The table holds every gap of a served card, 71 entries.
- **Less dead code.** ruff F811 finds nothing in the 15 real-set files. At the base it found 47 there: 37 shadowed setups and 10 shadowed names. `engine_gaps.md`'s blocked-cards section now says only what is still true.
- How the bots play does not change.

## Commits (in order, with the step each is)

| commit | step |
|---|---|
| `4eea64303f233dbaa08a703e7d0421b00f4b2c84` test(mtg): census of the served Magic decks, first run against today's 46 | 1 |
| `c9df2c6ebe82f61a1b3978e1f67832e69bfdb61d` fix(cards): four real-set cards that raised when created | 2 |
| `645e167838b83ca56a97e87536379385ae5f3819` feat(decks): serve eight Magic decks, one per archetype and colour pair | 3 (and 6.2, the Draft page counts) |
| `7a87f4952d0ed61305fd92017aca22f8b16ab7a0` refactor(cards): delete Duskmourn's shadowed first possessed_goat_setup | 4.1 |
| `fba669974013413b6eebedf766da4d34f62150bf` refactor(cards): delete Final Fantasy's 25 shadowed first setups | 4.1 |
| `b1b4f276338c5bf30c02a0d7957f7a7153097441` refactor(cards): delete Murders at Karlov Manor's 10 shadowed first setups | 4.1 |
| `1688c31224c05d63b8f86a2c87eb9eb665c7a6a1` refactor(cards): delete Outlaws' shadowed first blood_hustler_setup | 4.1 |
| `103b2609e7909ed1c9efe15752b60b21b6d16382` refactor(cards): drop Aetherdrift's unused target_player import | 4.2 |
| `b39d80f07966e890bbf530e2b6cc361190b6188a` refactor(cards): drop two repeated grant_death_trigger imports in Foundations | 4.2 |
| `5d56dd7827e13c869d25fdadf4d156c83fc27d72` refactor(cards): drop Lorwyn Eclipsed's unused spell_filter import | 4.2 |
| `6bafeda49119a328fc2fdecf078fce8d442212a7` refactor(cards): drop Lost Caverns' repeated and unused imports | 4.2 |
| `f1ca7cb4da4ceb6d9e4957611bcdab13becdf6b2` refactor(cards): delete Deceit's and Formidable Speaker's inert setups (Lorwyn Eclipsed) | 5 |
| `1af9d3432750b872a4ce61d5b936927e43ddcca8` refactor(cards): delete Demon Wall's inert setup (Final Fantasy) | 5 |
| `1d154a9ad30e15e0472203533c27967cad6a4518` refactor(cards): delete Mockingbird's inert setup (Bloomburrow) | 5 |
| `adb5deae88b49ae7ed057fc227fc038320401974` refactor(cards): delete Multiversal Passage's and Superior Spider-Man's inert setups | 5 |
| `b1de4107b4108f971be5283e3bbb39d3e689a209` refactor(cards): delete Seam Rip's inert setup (Edge of Eternities) | 5 |
| `c4c88c6bbd9185a9c6be4de974ff544ac7512ede` refactor(cards): delete Soul-Guide Lantern's inert setup (Foundations) | 5 |
| `e9a4e8d5e72ecef9b34ce4f7173f5b1dfb7fcaa2` refactor(cards): delete Earthbender Ascension's inert ETB registration (Avatar) | 5 |
| `16ad71122afc5a88a88934b49dd84aff3ec1beb3` refactor(cards): drop Unholy Annex's empty door-one unlock effect (Duskmourn) | 5 |
| `c4c6cf8a94b6a5d07a30a95591336409366c3e0d` docs(engine-gaps): cut the blocked-cards section to what is still true | 6.1 |
| `6a4dd3571ba1dbe3ecc91035c5cf70797c042f43` refactor(cards): delete Promising Vein's inert setup (Lost Caverns) | 5, for the corrected list |
| `87cab418219ebc74d8e6de3c402294d9c2c7d187` fix(decks): serve the Mono-Green Landfall list whose cards all have faces | 3, corrected |
| `0d4f8c37f48bc0c907447e566feec5d8f38d038a` test(mtg): name the served cards whose own code admits a missing clause | 1/5, partial gaps listed by hand |
| (this report) docs(draft-door): MTG-4 report | — |

The last three commits came after a check at what was then the head. The first served Mono-Green Landfall list (`rcsq_2026_02_01_…`) holds four Esper Origins. Esper Origins is a Final Fantasy double-faced card that was imported with no text, no mana cost and 0/0. The census's face-less check looked only for a `//` subtype, so it missed the card. The check now flags any nonland card with no rules text whose cost is missing or names two faces. The served list now takes the other whole landfall list, which holds Promising Vein; its inert setup went the same way as the others.

## Files changed (base to code head)

| file | + | − |
|---|---:|---:|
| `engine_gaps.md` | 11 | 34 |
| `frontend/src/draft/mtg.ts` | 4 | 6 |
| `src/cards/aetherdrift.py` | 1 | 1 |
| `src/cards/avatar_tla.py` | 8 | 16 |
| `src/cards/bloomburrow.py` | 5 | 9 |
| `src/cards/duskmourn.py` | 3 | 27 |
| `src/cards/edge_of_eternities.py` | 0 | 9 |
| `src/cards/final_fantasy.py` | 0 | 423 |
| `src/cards/foundations.py` | 0 | 12 |
| `src/cards/lorwyn_eclipsed.py` | 1 | 17 |
| `src/cards/lost_caverns_ixalan.py` | 2 | 11 |
| `src/cards/murders_karlov_manor.py` | 0 | 367 |
| `src/cards/outlaws_thunder_junction.py` | 0 | 12 |
| `src/cards/spider_man.py` | 0 | 13 |
| `src/decks/__init__.py` | 2 | 4 |
| `src/decks/served.py` (new) | 34 | 0 |
| `src/decks/standard_decks.py` | 0 | 6 |
| `tests/test_mtg_deck_census.py` (new) | 644 | 0 |
| **total, 18 files** | **715** | **967** |

Plus this report.

## Step 0: the base, reproduced

Every probe of the brief, rerun at the base in this worktree before any edit, printed what the brief says. `deck_census.py` gave 46 decks, the same duplicate labels and no card that raises. `all_cards_create.py` gave `4 of 4010 ALL_CARDS definitions raise somewhere`. `probe_inner_stubs.py` gave 209 with a setup, 30 all-inert and 4 in part. `served_targets.py` gave 90 spells, 13 with requirements and 54 without. `served_otj.py` gave 14 cards, with Bristly Bill and Doc Aurlock among the xfails. `served_text_grep.py "Collect evidence|Forage"` gave Analyze the Pollen and Deadly Cover-Up. ruff F811 gave 48 findings. The brief's test set gave `446 passed, 74 skipped, 102 xfailed`. The Magic client state was recorded to `<scratch>/mtg.base.json`.

## The census (`tests/test_mtg_deck_census.py`)

It keys every served card by `f"{entry.domain or 'MTG'}::{entry.card_name}"`, as `DeckEntry` resolves it. Its tests:

1. `test_the_served_list_is_short_whole_and_distinct`: 6 to 12 decks; Azorius and Mono-Red present; labels distinct; each deck 60 resolved cards; no face-less card.
2. `test_the_draft_page_counts_match_the_served_list`: reads the three `const`s in `draft/mtg.ts`.
3. `test_every_card_is_created_in_every_zone`: covers all 4,010 `ALL_CARDS` definitions and the served custom ones (4,175 at the first run). Each is created in the hand, library, battlefield and graveyard, then moved by `ZONE_CHANGE` from library to hand to battlefield to graveyard, with `get_legal_actions` read in the hand and on the battlefield. Four behaviour tests (step 2) sit beside it.
4. `test_no_served_real_card_registers_an_inert_setup`.
5. `test_known_gaps_is_well_formed`, `test_every_gap_of_a_served_card_is_named`, `test_every_named_gap_is_still_there`. Each computed gap must be in the table, and each entry's gap must still be computed. A hand-listed `partial` entry is checked differently: its card must be served and have live code, and every sentence it quotes must still be in the card's text.

The docstring defines each gap and names each text reader that `unwired` does not count, with its file and line. One fact needs stating: at this base nothing reads a printed keyword. `has_ability` reads only keyword dicts and grants. ENG-ZONE makes printed keywords count in this wave, and the census follows the brief in not counting them.

### Counts on the Draft page and how test 2 computes them

`served_counts()` gives `{"DECKS": 8, "MAGIC_SETS": 15, "FAN_SETS": 0}`. A served card's set is the deck entry's domain for a custom card. For a real-set card it is the real set whose registry holds that very definition, matched by identity: the one `ALL_CARDS` keeps. Real sets are the registries whose `SETS[code].set_type` is "standard" or "universes_beyond". Basic lands are left out, and so is a card from neither kind of set (the test set's Lightning Bolt was served in the old list, and is not now). On the 46 decks it gave FE-0's 46, 15 and 3. The 8 decks span all 15 real sets: BIG 2 cards, BLB 7, DFT 8, DSK 5, ECL 10, EOE 11, FDN 9, FIN 4, LCI 6, MKM 10, OTJ 7, SPM 5, TKR 10, TLA 16, WOE 2.

The page now says "8 decks from 15 Magic sets and 0 fan-made ones". See "Breaks for others" for the "0 fan-made" wording.

### `KNOWN_GAPS` as committed: 71 entries, all owned by MTG-6 (no custom card is served)

| gap | count |
|---|---:|
| unwired | 21 |
| partial | 17 |
| text_fallback | 15 |
| untargeted | 17 |
| otj_xfail | 1 |
| mana_condition, unpayable_cost, custom_inert | 0 |

- **unwired (21)**: Agna Qel'a, Ba Sing Se, Burnout Bashtronaut, Cori Mountain Monastery, Craterhoof Behemoth, Deceit, Demon Wall, Formidable Speaker, Harvester of Misery, Marang River Regent, Mistrise Village, Mockingbird, Monument to Endurance, Multiversal Passage, Promising Vein, Qarsi Revenant, Seam Rip, Soul-Guide Lantern, Superior Spider-Man, Tersa Lightshatter, Ugin, Eye of the Storms. Each reason quotes the first sentence no code reads.
- **partial (17, listed by hand, read from each card's code, not run)**: Earthbender Ascension, whose inert ETB registration step 5 deleted. Then sixteen served cards whose own comments or docstrings name a missing clause: Aang's Iceberg (the exile never ends, and there is no waterbend sacrifice), Artist's Talent and Stormchaser's Talent (levels 2 and 3), Badgermole Cub, Combustion Technique, Fabled Passage, Fecund Greenshell, Gran-Gran, Hexing Squelcher, Hired Claw, Icetill Explorer, Keen-Eyed Curator, Sapling Nursery, Sunspine Lynx, The Unagi of Kyoshi Island, and Zhao, the Moon Slayer. Each reason quotes the missing sentences.
- **text_fallback (15)**: Abandon Attachments, Boomerang Basics, Consult the Star Charts, Firebending Lesson, It'll Quench Ya!, Jeskai Revelation, Lightning Strike, Nature's Rhythm, Requiting Hex, Sear, Shock, Spell Snare, Spider-Sense, Stock Up, Winternight Stories.
- **untargeted (17)**: Abrade, Archenemy's Charm, Boomerang Basics, Duress, Firebending Lesson, Get Out, Insatiable Avarice, Iroh's Demonstration, It'll Quench Ya!, Jeskai Revelation, Lightning Strike, Requiting Hex, Sear, Shock, Spell Snare, Spider-Sense, Three Steps Ahead.
- **otj_xfail (1)**: Bristly Bill, Spine Sower. Doc Aurlock was the other served xfail on the 46-deck list; it is not in a kept deck. Each was checked by hand with a probe on a bare `Game`:
  - Bristly Bill: when a Forest enters under its controller, the +1/+1 counter goes on Bristly Bill (`{'+1/+1': 1}`), not on a target creature. A Llanowar Elves beside it got none. No `{3}{G}{G}` ability is registered or offered. **Does not work as printed; kept.**
  - Doc Aurlock: Lightning Strike costs `{1}{R}` from the hand and `{R}` from the graveyard or exile, so that half works. "Plotting cards from your hand costs {2} less" has no reader in the engine (`grep -rn -i "aurlock\|plotting cards" src/engine` finds nothing). **Works in part.** It was on the 46-deck table as `otj_xfail` with that reason.

On the 46 decks at step 1 the table held 174 entries: unwired 65, partial 4, text_fallback 41, untargeted 56, otj_xfail 2, custom_inert 6.

## The deck ranking

The ranking was computed with the census as committed, rerun over all 46 decks with the cards as they stood when the list was chosen (`c9df2c6eb`), using the corrected face-less rule. The 17 `partial` entries listed by hand later are not in it. A count is the number of copies of cards with that gap; a card with two gaps counts twice. A deck is a candidate only if it holds 60 resolved cards, no face-less card and no custom card with a gap (ask 4's default). Within a shared archetype and colour pair, the candidate with the fewest gap copies is kept. Across pairs, the aim was about eight decks covering all five colours and the four archetypes.

| deck id | label | colours | cards | unwired | partial | text_fallback | untargeted | mana_condition | unpayable_cost | otj_xfail | custom_inert | total | face-less cards | custom sets | kept or cut |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `sc64_2026_02_02_6th_four_color_elementals_netdeck` | 4c Elementals · Midrange | UBRG | 60 | 24 |  | 1 | 4 |  |  |  |  | 29 | Ashling, Rekindled |  | cut: Ashling, Rekindled has no faces |
| `avatar_airbender` | Avatar Airbender · Midrange | WUG | 60 | 8 |  | 8 | 8 |  |  |  | 8 | 32 |  | TLAC, TMH | cut: custom cards (TLAC, TMH) with gaps |
| `azorius_simulacrum_netdeck` | Azorius Control · Control | WU | 60 | 11 |  |  | 6 |  |  |  |  | 17 |  |  | **kept**: the Draft page opens on it; the only WU Control list |
| `ptle_2026_bant_airbending_netdeck` | Bant Airbending · Midrange | WUG | 60 | 6 | 3 |  |  |  |  | 4 |  | 13 | Aang, Swift Savior, Aang, at the Crossroads, Bramble Familiar |  | cut: three face-less cards |
| `boros_aggro` | Boros Aggro · Aggro | RW | 60 | 4 |  | 8 | 6 |  |  |  |  | 18 |  | TMH | cut: TMH custom cards with gaps |
| `rcsq_2026_02_01_boros_dragons_netdeck` | Boros Dragons · Midrange | WR | 60 | 22 |  | 1 | 1 |  |  |  |  | 24 | The Legend of Roku |  | cut: The Legend of Roku has no faces |
| `sc32_2026_02_03_3rd_dimir_control_netdeck` | Dimir Control · Control (×2) | UB | 60 | 13 |  | 12 | 10 |  |  |  |  | 35 |  |  | cut: 35 copies; UB is served by UB Midrange (28) and control by Azorius (17) and Jeskai (24) |
| `dimir_control` | Dimir Control · Control (×2) | UB | 60 | 2 |  | 28 | 24 |  |  |  |  | 54 |  | TMH | cut: TMH custom cards; 54 copies |
| `ptle_2026_dimir_excruciator_netdeck` | Dimir Excruciator · Combo | UB | 60 | 13 |  | 11 | 10 |  |  |  |  | 34 |  |  | cut: 34 copies; the combo slot goes to Simic Ouroboroid (23) and UB to UB Midrange |
| `dimir_midrange_netdeck` | Dimir Midrange · Midrange (×2) | UB | 60 | 10 |  | 4 | 4 |  |  |  |  | 18 | Cecil, Dark Knight |  | cut: Cecil, Dark Knight has no faces |
| `sc64_2026_02_02_5th_dimir_midrange_netdeck` | Dimir Midrange · Midrange (×2) | UB | 60 | 10 |  | 4 | 4 |  |  |  |  | 18 | Cecil, Dark Knight |  | cut: Cecil, Dark Knight has no faces |
| `fbm_elf_ramp` | FBM Elf Ramp · Midrange | GW | 60 | 5 |  | 1 | 3 |  |  |  | 2 | 11 |  | FBM | cut: Fae but Mid custom set, not every card works (ask 4) |
| `fbm_faerie_tempo` | FBM Faerie Tempo · Tempo | UB | 60 |  |  |  | 11 |  |  |  |  | 11 |  | FBM | cut: Fae but Mid custom set, 11 untargeted spell copies (ask 4) |
| `fbm_changeling_5c` | FBM Five-Tribe Changeling · Midrange | WUBRG | 60 | 9 |  |  | 6 |  |  |  | 4 | 19 |  | FBM | cut: Fae but Mid custom set (ask 4) |
| `fbm_goblin_aggro` | FBM Goblin Aggro · Aggro | BR | 60 | 5 |  |  | 9 |  |  |  |  | 14 |  | FBM | cut: Fae but Mid custom set (ask 4) |
| `fbm_kithkin_wide` | FBM Kithkin Go-Wide · Aggro | GW | 60 | 6 |  |  | 2 |  |  |  | 1 | 9 |  | FBM | cut: Fae but Mid custom set (ask 4) |
| `fbm_merfolk_tempo` | FBM Merfolk Tempo · Tempo | WU | 60 | 4 |  |  | 9 |  |  |  |  | 13 |  | FBM | cut: Fae but Mid custom set (ask 4) |
| `fire_nation_aggro` | Fire Nation Aggro · Aggro | RB | 60 | 6 |  | 12 | 12 |  |  |  | 4 | 34 |  | TLAC, TMH | cut: custom cards (TLAC, TMH) with gaps |
| `ptle_2026_five_color_rhythm_netdeck` | Five-Color Rhythm · Midrange | WUBRG | 60 | 23 |  | 4 |  |  |  |  |  | 27 |  |  | cut: 23 unwired copies; ~8 decks wanted |
| `golgari_midrange_netdeck` | Golgari Midrange · Midrange | BG | 60 | 7 | 4 | 3 | 3 |  |  |  |  | 17 |  |  | **kept**: the only BG list; 17 copies |
| `izzet_aggro_netdeck` | Izzet Elementals · Midrange | UR | 60 | 26 |  | 3 | 2 |  |  |  |  | 31 | Ashling, Rekindled |  | cut: Ashling, Rekindled has no faces |
| `sc32_2026_02_03_4th_izzet_lessons_netdeck` | Izzet Lessons · Midrange (×3) | UR | 60 | 6 |  | 13 | 11 |  |  |  |  | 30 |  |  | **kept**: fewest copies (30) of the three Izzet Lessons lists |
| `ptle_2026_izzet_lessons_netdeck` | Izzet Lessons · Midrange (×3) | UR | 60 | 7 |  | 12 | 13 |  |  |  |  | 32 |  |  | cut: same label, 32 copies |
| `sc32_2026_02_03_6th_izzet_lessons_netdeck` | Izzet Lessons · Midrange (×3) | UR | 60 | 5 |  | 16 | 12 |  |  |  |  | 33 |  |  | cut: same label, 33 copies |
| `sc64_2026_02_02_2nd_izzet_spellementals_netdeck` | Izzet Spellementals · Midrange (×2) | UR | 60 | 2 |  | 18 | 8 |  |  |  |  | 28 | Hearth Elemental |  | cut: Hearth Elemental has no faces |
| `sc32_2026_02_03_5th_izzet_spellementals_netdeck` | Izzet Spellementals · Midrange (×2) | UR | 60 | 2 |  | 19 | 9 |  |  |  |  | 30 | Hearth Elemental |  | cut: Hearth Elemental has no faces |
| `jeskai_control_netdeck` | Jeskai Control · Control | WUR | 60 | 3 |  | 14 | 7 |  |  |  |  | 24 |  |  | **kept**: the only WUR list; 24 copies |
| `lorwyn_faeries` | Lorwyn Faeries · Tempo | UB | 60 | 8 |  | 12 | 8 |  |  |  |  | 28 |  | TMH | cut: TMH custom cards with gaps |
| `sc_2026_02_05_mono_green_landfall_netdeck` | Mono-Green Landfall · Aggro (×3) | G | 60 | 7 | 4 |  |  |  |  | 1 |  | 12 |  |  | cut: same label, 7 unwired copies against 6 |
| `rcsq_2026_02_01_mono_green_landfall_netdeck` | Mono-Green Landfall · Aggro (×3) | G | 60 | 4 | 4 |  | 3 |  |  | 1 |  | 12 | Esper Origins |  | cut: four face-less Esper Origins |
| `sc32_2026_02_03_1st_mono_green_landfall_netdeck` | Mono-Green Landfall · Aggro (×3) | G | 60 | 6 | 4 |  |  |  |  | 2 |  | 12 |  |  | **kept**: 12 copies, whole, fewest unwired of its label |
| `mono_green_ramp` | Mono-Green Ramp · Midrange | G | 60 |  |  | 10 | 6 |  |  |  |  | 16 |  | TMH | cut: TMH custom cards with gaps |
| `mono_red_aggro` | Mono-Red Aggro · Aggro (×5) | R | 60 | 4 |  | 8 | 6 |  |  |  |  | 18 |  | TMH | cut: TMH custom cards; repeated label |
| `sc32_2026_02_03_8th_mono_red_aggro_netdeck` | Mono-Red Aggro · Aggro (×5) | R | 60 | 10 |  | 4 | 4 |  |  |  |  | 18 |  |  | cut: same label as mono_red_netdeck, which the brief keeps (18 copies against 22) |
| `mono_red_netdeck` | Mono-Red Aggro · Aggro (×5) | R | 60 | 6 |  | 8 | 8 |  |  |  |  | 22 |  |  | **kept**: the Draft page opens on it (the brief keeps it) |
| `sc64_2026_02_02_3rd_mono_red_aggro_netdeck` | Mono-Red Aggro · Aggro (×5) | R | 61 | 9 |  | 7 | 7 |  |  |  |  | 23 | Ojer Axonil, Deepest Might |  | cut: Ojer Axonil has no faces; 61 cards |
| `sc32_2026_02_03_2nd_mono_red_aggro_netdeck` | Mono-Red Aggro · Aggro (×5) | R | 60 | 9 |  | 7 | 7 |  |  |  |  | 23 | Ojer Axonil, Deepest Might |  | cut: Ojer Axonil has no faces |
| `sc64_2026_02_02_4th_rakdos_monument_netdeck` | Rakdos Monument · Midrange | BR | 60 | 25 | 3 | 3 | 3 |  |  |  |  | 34 |  |  | cut: 25 unwired copies, the most of any whole real list |
| `rcsq_2026_02_01_selesnya_landfall_netdeck` | Selesnya Landfall · Aggro | WG | 60 | 6 | 4 |  | 1 |  |  | 1 |  | 12 | Esper Origins |  | cut: four face-less Esper Origins |
| `simic_ouroboroid_netdeck` | Simic Ouroboroid · Combo | UG | 60 | 11 |  | 8 | 4 |  |  |  |  | 23 |  |  | **kept**: the only UG Combo real list; 23 copies |
| `simic_tempo` | Simic Tempo · Tempo | UG | 60 |  |  | 14 | 14 |  |  |  |  | 28 |  | TMH | cut: TMH custom cards with gaps |
| `ptle_2026_temur_harmonizer_netdeck` | Temur Harmonizer · Combo | URG | 60 | 6 | 2 | 20 | 13 |  |  |  |  | 41 |  |  | cut: 41 copies, the most of any whole real list |
| `sc64_2026_02_02_7th_ub_netdeck` | UB · Midrange (×4) | UB | 60 | 12 |  | 8 | 8 |  |  |  |  | 28 |  |  | **kept**: fewest copies (28) of the four UB · Midrange lists |
| `sc64_2026_02_02_1st_ub_netdeck` | UB · Midrange (×4) | UB | 60 | 13 |  | 11 | 10 |  |  |  |  | 34 |  |  | cut: same label, 34 copies |
| `sc64_2026_02_02_8th_ub_netdeck` | UB · Midrange (×4) | UB | 60 | 13 |  | 11 | 10 |  |  |  |  | 34 |  |  | cut: same label, 34 copies |
| `sc32_2026_02_03_7th_ub_netdeck` | UB · Midrange (×4) | UB | 60 | 13 |  | 11 | 10 |  |  |  |  | 34 |  |  | cut: same label, 34 copies |

The eight kept decks cover all five colours: two aggro, two control, three midrange and one combo.

## Definitions deleted, per file, and the proof that no event changed

**Step 4.1, the first of each pair of same-named setups (ruff F811).**

- `duskmourn.py`: `possessed_goat_setup` (base line 1933).
- `final_fantasy.py`: 25 setups at base lines 823 to 1944: `ashe_princess_of_dalmasca`, `dwarven_castle_guard`, `weapons_vendor`, `zack_fair`, `dragoons_wyvern`, `edgar_king_of_figaro`, `ice_flan`, `rook_turret`, `valkyrie_aerial_unit`, `al_bhed_salvagers`, `dark_confidant`, `hecteyes`, `malboro`, `namazu_trader`, `shinra_reinforcements`, `undercity_dire_rat`, `zodiark_umbral_god`, `barret_wallace`, `mysidian_elder`, `queen_brahne`, `sabotender`, `balamb_trexaur`, `bartz_and_boko`, `coliseum_behemoth` and `loporrit_scout` (each `_setup`). The `# --- BLUE CARDS ---` header they left empty went with them.
- `murders_karlov_manor.py`: 10 setups at base lines 120 to 1028: `griffnaut_tracker`, `forensic_gadgeteer`, `barbed_servitor`, `homicide_investigator`, `unscrupulous_agent`, `crime_novelist`, `vengeful_tracker`, `gleaming_geardrake`, `meddling_youths` and `magnetic_snuffler` (each `_setup`). The empty `# --- ARTIFACT CREATURES ---` header went with them.
- `outlaws_thunder_junction.py`: `blood_hustler_setup` (base line 1889).

Each pair was read side by side (`<scratch>/probes/f811_diff.py`). No deleted first definition does more than the live second; most are the same code reformatted, so no `partial` or `unwired` entry came from step 4. None of these 37 cards is served. Two differences may matter to MTG-6 if their decks come back:

- Meddling Youths' deleted first definition read `COMBAT_DECLARED` for "three or more attackers". The live one counts per-attacker events. It was at `8ced7db79:src/cards/murders_karlov_manor.py:778`.
- Crime Novelist's two definitions emit `MANA_ADDED` with different payloads (`{'color','amount'}` against `{'mana'}`). The deleted one was at `8ced7db79:src/cards/murders_karlov_manor.py:480`.

Proof that no statement besides these definitions changed: `<scratch>/probes/verify_ast.py <file at the commit before> <file after>` printed `OK: N top-level defs removed, every other statement identical` for each file (1, 25, 10 and 1).

**Step 4.2, the shadowed names.**

- `aetherdrift.py` and `lost_caverns_ixalan.py`: the `target_player` import is dropped. Local variables rebind the name, and nothing calls the helper.
- `lost_caverns_ixalan.py`: the repeated `make_activated_ability, becomes_creature` import line is dropped.
- `lorwyn_eclipsed.py`: the `spell_filter` import is dropped. Three setups define their own local `spell_filter`, and nothing uses the imported one.
- `foundations.py`: two `from src.cards.interceptor_helpers import grant_death_trigger` lines inside functions are dropped. The module imports the same name.

The brief said to rename the nested functions. Renaming them would leave each import unused (a new F401), so dropping the unused import is the smaller change, and no behaviour changes.

**Step 5, inert registrations of served cards.** The deleted setups and registrations:

- `deceit_setup` and `formidable_speaker_setup` (`lorwyn_eclipsed`)
- `demon_wall_ff_setup` (`final_fantasy`)
- `mockingbird_setup` (`bloomburrow`)
- `multiversal_passage_setup` and `superior_spiderman_setup` (`spider_man`)
- `seam_rip_setup` (`edge_of_eternities`)
- `soulguide_lantern_setup` (`foundations`)
- `promising_vein_setup` (`lost_caverns_ixalan`)
- Earthbender Ascension's ETB `make_etb_trigger(obj, etb_effect)` and its `etb_effect` (`avatar_tla`; the landfall trigger stays)
- Unholy Annex's `door1_unlock_effect=door1_effect` and its function (`duskmourn`)

Unholy Annex's door-one effect was a correct no-op: that door has no unlock effect, and `make_room_setup` skips a `None` effect (`interceptor_helpers.py`, the `door1_unlock_effect is not None` checks). The card carries out its whole text, so it has no gap. Every deleted body emitted no event and changed no state, and none granted a keyword, registered a query or ability, or read a choice. Same-named functions in other modules (`fae_but_mid.deceit_setup`, `wilds_of_eldraine.soulguide_lantern_setup`, `penultimate_avatar.earthbender_ascension_setup`) are separate and untouched.

Proofs that no event changed:

- The tests of the card sets touched (22 files after step 4.1, 8 after step 4.2, 51 after step 5) were run and compared with `base.xml` id by id. Step 4.1: `811 ids at head; 0 differ from base`. Step 4.2: `406 ids at head; 0 differ from base`. Step 5: 3 differ, the three ids explained under "Test ids". The full suite at the head (proof 10) covers the later Promising Vein deletion too.
- Recording with every step-5 deletion put back gives the head recording byte for byte, and that game draws Deceit, Multiversal Passage and Superior Spider-Man. See "The Magic recording".

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

1. **The census passes on the new list.** `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py` → `12 passed in 5.44s`. Its first run on the 46 decks (`4eea64303`) gave `4 passed, 3 xfailed`; `--runxfail` showed the three strict xfails failing on 46 decks, the four crashers and 24 inert real cards. `KNOWN_GAPS`' size and the kept list are given above. **Passed.**
2. **Regression tests fail at the base and pass at the head.** The source change was reversed in the worktree with `git diff 8ced7db79..HEAD -- src/cards/bloomburrow.py src/cards/duskmourn.py src/cards/avatar_tla.py | git apply -R`, the tests were run with `-k "created_in_every_zone or wax_wane or moonstone or patched_plaything or sokka"`, and the files were restored with `git checkout -- <those files>` (`git status` clean). **Passed.**
   ```
   base: 6 failed, 6 deselected
     test_every_card_is_created_in_every_zone          assert {'MTG::Moonst...not defined']} == {}
     test_wax_wane_witness_grows_…                     bloomburrow.py:2184: NameError: name 'make_life_loss_trigger' is not defined
     test_moonstone_harbinger_pumps_bats_…             bloomburrow.py:2834: NameError
     test_patched_plaything_enters_with_counters_…     duskmourn.py:1925: AttributeError: type object 'InterceptorPriority' has no attribute 'RESOLVE'
     test_sokka_draws_…[0-0], [1-1]                    interceptor_helpers.py:430: TypeError: sokka_lateral_strategist_setup() takes 2 positional arguments but 3 were given
   head: 6 passed, 6 deselected
   ```
   The paths each behaviour test uses:
   - Patched Plaything is cast from the hand through `PrioritySystem.run_priority_loop` with a `get_human_action` that casts it, and enters with `{'-1/-1': 2}`. Moved library to battlefield by `ZONE_CHANGE`, it has none.
   - Sokka attacks through `combat_manager.run_combat()` with `set_attack_handler`. Alone he draws 0; with an Elf beside him he draws 1.
   - Wax-Wane Witness gets +1/+0 when its controller loses life on their turn. It gets nothing when the opponent loses life, or when its controller loses life on the opponent's turn.
3. **The census fails when it should.** Each case was shown once and undone (`git status` clean after each). **Passed.**
   - Deep-Cavern Bat's setup body replaced by `return []`: `FAILED test_no_served_real_card_registers_an_inert_setup` (`['MTG::Deep-Cavern Bat']`) and `FAILED test_every_gap_of_a_served_card_is_named` (`('MTG::Deep-Cavern Bat', 'unwired')`). `2 failed, 10 passed`.
   - The `('MTG::Seam Rip', 'unwired')` entry deleted from `KNOWN_GAPS`: `FAILED test_every_gap_of_a_served_card_is_named`. `1 failed, 11 passed`.
   - `sc32_2026_02_03_8th_mono_red_aggro_netdeck` added to the served list: `FAILED test_the_served_list_is_short_whole_and_distinct` (`['Mono-Red Aggro · Aggro']`), plus the counts, inert and gap tests. `4 failed, 8 passed`.
   - `const DECKS = 9;` in `mtg.ts`: `FAILED test_the_draft_page_counts_match_the_served_list` (`{'DECKS': 9} != {'DECKS': 8}`). `1 failed, 11 passed`.
4. **Ruff.** **Passed.**
   - `ruff check --isolated --select F811 --output-format concise` over the 15 real-set files prints `All checks passed!` (exit 0). `interceptor_helpers.py:6072` is not one of them.
   - `ruff check --isolated --select F401,F821,F841` over the 16 edited Python files, base copies against head, with line numbers dropped: 233 findings at the base and 227 at the head, `NEW at head:` empty. The six gone are the two `make_life_loss_trigger` F821s and the four unused imports of step 4.2.
5. **No caller is left for anything deleted** (`git grep -n -w <name> HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`). **Passed.**
   - `demon_wall_ff_setup`, `mockingbird_setup`, `multiversal_passage_setup`, `superior_spiderman_setup`, `seam_rip_setup`, `promising_vein_setup`: no hit.
   - `deceit_setup`, `formidable_speaker_setup`: only `src/cards/custom/fae_but_mid.py`'s own definitions and cards.
   - `soulguide_lantern_setup`: only `wilds_of_eldraine.py`'s own.
   - The 37 shadowed names: exactly one `def` each (`37 defs=1`), still named by their cards. `blood_hustler_setup` is also imported by `tests/test_otj_crime.py` and `tests/test_crime_tracking.py`, which get the remaining definition.
   - `target_player(` in `aetherdrift.py` and `lost_caverns_ixalan.py`, and `spell_filter()` in `lorwyn_eclipsed.py`: no hit.
   - `get_random_deck`: `src/decks/__init__.py` and `served.py`, plus its two server readers.
   - `random.` in `standard_decks.py`: no hit.
6. **The server and the client.** **Passed.**
   - `python3 -c "import src.server.main"` → `import src.server.main: OK`.
   - From `frontend/`, with `node_modules` linked to the base's, `npx tsc --noEmit` → exit 0.
   - `npx vitest run src/draft --config <scratch>/vite/vitest.config.mts` → `Test Files 2 passed (2), Tests 45 passed (45)`. That config imports `vitest.config.ts` and adds a scratch `cacheDir`.
   - `npx tsc && npx vite build --config <scratch>/vite/vite.config.mts --outDir <scratch>/vite/dist` → `✓ built in 1.60s`, exit 0. This is `npm run build` with a scratch `cacheDir` and output folder, and `hd-bots/frontend/node_modules/.vite` kept its dates. These ran at `c4c6cf8a9`; nothing under `frontend/` has changed since `645e16783`.
7. **The served list through the server.** `list_decks()` (`match.py`) returns `total: 8`, the eight decks above, each with `mainboard_count` 60. `get_deck_cards()` was called with the cut ids `mono_red_aggro`, `dimir_control`, `fbm_faerie_tempo` and `izzet_aggro_netdeck` and with the unknown id `no_such_deck`; each returned 60 cards equal to a served deck, through both `match.get_deck_cards` and `bot_game.get_deck_cards`. `STANDARD_DECKS` (14) and `NETDECKS` (32) are unchanged. **Passed.**
8. **The recording**: see the next section. **Passed** (changed on purpose; not committed).
9. **`tests/test_tool_paths.py`** → `3 passed` (and unchanged in the full suite at the head). **Passed.**
10. **suite_diff.** Run with `run_suite.py <worktree> <scratch> after` at `0d4f8c37f48bc0c907447e566feec5d8f38d038a` (`after.head`): `251 failed, 12720 passed, 205 skipped, 149 xfailed`, `direct files 17`. `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` gave `13314 base ids, 13325 after, 16 differences`. The direct-run files are identical. Each difference is explained under "Test ids". **Passed.**

## Test ids deleted, and test ids whose outcome changed

No test file was deleted or edited, except the new census file.

- `tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]`: passed → failed. **Changed on purpose.** The recorder's no-deck match is now dealt a served deck.
- `tests.test_blb_interceptors::test_mockingbird`: failed → not collected. That file builds one test per Bloomburrow card with `setup_interceptors`. Mockingbird's inert setup was the thing it pinned, failing, and it went in step 5 (`1d154a9ad`).
- `tests.test_blb_interceptors::test_moonstone_harbinger` and `::test_wax_wane_witness`: failed (`NameError`) → passed, from step 2's import fix (`c9df2c6eb`).
- 12 new ids in `tests.test_mtg_deck_census`, all passed.

Each differing id was rerun twice at the base checkout (`hd-bots`, at `8ced7db79`) and twice at the head. The base runs gave mtg passed and mockingbird, moonstone and wax_wane failed, both times. The head runs gave mtg failed and moonstone and wax_wane passed, both times; mockingbird is not collected at the head. The census file passed twice (`12 passed`). Nothing is flaky.

## The Magic recording

`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json` at the head: 160 snapshots, like the base's. The first difference is snapshot 0, `.state.hand[0].domain`, `FBM` against `MTG`. At the base both seats were dealt Fae but Mid Goblin Aggro (Boggart Cursecrafter, Lash Out, …); at the head both are dealt `sc64_2026_02_02_7th_ub_netdeck` (Deadly Cover-Up, Duress, Deceit, Multiversal Passage, Superior Spider-Man, …). A second head recording is byte-identical.

- **Only `get_random_deck` put back** (drawing from `STANDARD_DECKS` again), everything else at the head: the recording is **byte-identical to the base's**. So the whole difference comes from the decks dealt, and the card fixes, deletions and census change nothing in that game.
- **Every inert deletion of step 5 put back** (and Promising Vein's), at the head: the recording is **byte-identical to the head's**, though that game draws Deceit, Multiversal Passage and Superior Spider-Man.
- The other nine recordings pass unchanged: `PASSED` for hearthstone, pokemon, yugioh, minecraft, finance, depths, cats, clankers and scp, and `test_renumber_follows_the_id_rule` (run at `c4c6cf8a9`; the full suite at the head shows only `[mtg]` changed).

No recording is committed. The wave's integration re-records Magic once on the merged head.

## What the brief asked that I did differently or did not do

- **Wax-Wane Witness and Moonstone Harbinger.** The brief asked for a test of one firing "when an opponent loses life". Both cards say "whenever *you* gain or lose life during your turn". Their life-loss trigger is `make_life_loss_trigger(..., opponent_only=False)`, which hears every player, so after the import fix alone both would pump whenever the opponent lost life on your turn. The two effects now also check that the player who lost life is the card's controller (one line each in `bloomburrow.py`). The tests show the card firing on its controller's loss and not on an opponent's.
- **Step 6.2, the Draft page's counts, went into step 3's commit**, so that test 2 passed at every commit.
- **`partial`.** Two of the four "in part" cards are not served after the cut (Airbender Ascension, Inti). Unholy Annex's empty part was a correct no-op, so it has no gap. Earthbender Ascension and 16 cards whose code admits a missing clause are listed by hand. That list was read from the code and not run.
- **`npm run build`** ran as `tsc && vite build` with a scratch `cacheDir` and `outDir` (proof 6), so the coordinator's Vite cache was not touched.
- **`engine_gaps.md`**: only the header line and the blocked-cards section changed, as the brief says. The "Per-set Phase 3 dispositions" table above it still counts nine flagged Final Fantasy setups. It is a dated record, and the brief leaves the rest of the file alone.
- **Deck tuning and pinnacle strength**: not done, as the brief says (MTG-12 measures with the new Hard bot).

## Breaks for others

- ENG-ZONE (`src/cards/interceptor_helpers.py:6072`): ruff F811, `get_station_charge` is defined twice (also at `:5930`).
- MTG-13: `ALL_DECKS` now holds only the eight served decks; rename it (readers `src/server/routes/match.py`, `src/server/routes/bot_game.py`). `standard_decks.get_decks_by_archetype` and `get_decks_by_color` have no caller anywhere (`git grep` finds only their definitions).
- MTG-6, or whoever owns the real-set imports (no unit named): 151 `ALL_CARDS` definitions other than basic lands have no rules text. Among them are double-faced, split and adventure cards imported without their faces (no mana cost, or `//` in cost or subtype): Esper Origins, Aang, Swift Savior, Ashling, Rekindled, Cecil, Dark Knight, Hearth Elemental, Ojer Axonil, The Legend of Roku, Bramble Familiar and more. None is served now, and the census refuses a served one. A deck that comes back with one needs the card re-imported.
- The census could not classify these served cards: none. Every served card either computes its gaps or has an empty gap set. One limit is stated in the census docstring: a printed keyword counts as carried out, and at this base nothing reads printed keywords (ENG-ZONE).
- MTG-14, or whoever next owns `frontend/src/draft/mtg.ts`'s text: the blurb now reads "8 decks from 15 Magic sets and 0 fan-made ones", and the rack shows "0 fan-made sets". This unit owns only the three literals.
- MTG-6: cards that are not served still have inert or part-inert setups. Examples: Airbender Ascension, Inti, Wilds of Eldraine's Soul-Guide Lantern, and several Duskmourn rooms whose door-one effect returns `[]`; those may be correct no-ops like Unholy Annex's. They matter if their decks come back.
- MTG-6: Bloomburrow's `make_life_loss_trigger` has no "you only" option, so a "whenever you lose life" card must check the player in its effect, as the two fixed cards now do.
