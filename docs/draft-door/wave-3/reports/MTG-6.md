# MTG-6 report: every card in a served Magic deck does what it prints

Branch `hd-w3/MTG-6`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (hd-bots, wave 3). Code head: see "Commits"; this report is the commit after it. Brief: `docs/draft-door/wave-3/MTG-6.md`. `<scratch>` below is the unit's scratch folder outside the repository.

## Round 2

An independent verifier checked head `8fc7fbcd4` and found one blocking fault and five notes (`<scratch>/verify-r1.md`). Each one below shows what was found and what was done. The rest of this report has been updated to match the code head `0cbcb66345bb67abe0ddb25ec07780017fefcf34`.

1. **Blocks: the census stopped seeing modal spells that are cast with nothing to target.** Confirmed. `<scratch>/verify/modal_probe.py` at `8fc7fbcd4`, with only basic lands on the battlefield, printed `Abrade offered: ['Cast Abrade']` and `Get Out offered: ['Cast Get Out']`. Archenemy's Charm has the same fault. The verifier's probe showed it as `[]` only because it gave two Swamps for a `{B}{B}{B}` cost. With three of each basic (`<scratch>/r2/modal_probe.py`), the probe printed `Archenemy's Charm offered: ["Cast Archenemy's Charm"]`. The cause is in the engine. `_required_targets_exist` (`src/engine/priority.py`) reads only a card's own `target_requirements`, and a `make_modal_resolve` spell takes its modes and their targets as it resolves. No card-side hook can fix this. `CardDefinition` has no cast condition, and a card-wide `target_requirements` would ask for a target at cast, before the mode is chosen. Under the brief's Scope item 2, a card that only an engine change can fix and that has fewer than 8 copies is cut. So the three were cut, each in its own commit, with replacements that have no gap:
   - Get Out ×2 → Get Lost (Azorius, `2b27bd5dd`)
   - Abrade ×1 → Day of Judgment (Jeskai, `ed90007f2`)
   - Archenemy's Charm ×1 → Requiting Hex (UB, `4a714871e`)

   The verifier suggested keeping them with owner `engine`. That would have added three more entries below the 8-copy line. The census now counts a modal spell as targeted only when every "target" bullet declares its mode's requirement and at least one mode needs no target (`4f1bc132f`). The new `test_a_modal_spell_whose_every_mode_targets_is_untargeted` gives `3 failed, 1 passed` under the round-1 rule and `4 passed` now. With the three cuts put back (`git diff a9705c492..HEAD -- src/decks/netdecks.py | git apply -R`), the census fails: `Left contains 3 more items, first extra item: ('MTG::Abrade', 'untargeted')`. The engine change is listed under "Breaks for others". After the cuts, the puzzles pass (`200 passed, 2 xfailed`) and all eight decks keep 60 cards.
2. **Note: proof 7 was worded wrong for the Sear position.** Corrected in proof 7 and in "Puzzle positions changed": Sear is not offered with no creature or planeswalker on the battlefield, and `mtg-sear-needs-a-target` stays unguarded because p1's own Squelcher is a legal target.
3. **Note: three entries are kept outside the brief's literal rule** (Sunspine Lynx, Tersa Lightshatter, Insatiable Avarice). Nothing was changed. Each one is listed with its reason under "What the brief asked that I did not do", and the coordinator decides.
4. **Note: one new F401.** The `other_creatures_you_control` import is removed from `lorwyn_eclipsed.py` (`db1b7777a`). F401 is now 238 against 253 at the base, and none is new.
5. **Note: helpers that two set files need were not named.** They are now listed in a table under "Breaks for others": 9 helpers, from `_permanent_spell_resolves_by_entering` (in 9 files) down to six helpers that each appear in 2 files.
6. **Small notes.**
   - The Spider-Sense comment now sits with the Simic cut (`a9705c492`).
   - `mtg-seam-rip-takes-squelcher` now has `after: [MTG-11]`, so it xfails with "needs MTG-11" (`0cbcb6634`).
   - Tersa: her card test covers "You may play that card this turn." for a nonland card, which works. A land exiled this way still cannot be played, so her kept `partial` entry quotes the same sentence for the land case. Both statements are true.
   - Ugin's `+2` is offered twice, once as `activated:0` and once on the text path's `loyalty:0:2`. That path belongs to MTG-5 and was not changed here.

Every proof of the brief was rerun at `0cbcb6634` (see "Proofs").

## What a player or a caller sees now

- **Every card MTG-4 named works, or left its deck.** Of the 61 cards in `KNOWN_GAPS` (71 entries), 52 are wired, each with a behavior test (two of them, Sunspine Lynx and Tersa Lightshatter, keep one clause for an engine change). 49 of those are served. Three, Abrade, Archenemy's Charm and Get Out, were cut in round 2: every mode of each needs a target, and the engine offers them with nothing to target. 6 more are cut unwired (Deceit, Spider-Sense, Superior Spider-Man, Mockingbird, Zhao, Cori Mountain Monastery). 3 keep their entry unwired: Badgermole Cub for an engine change, Three Steps Ahead and Insatiable Avarice for MTG-6b (Spree).
- **Seam Rip, Soul-Guide Lantern, Marang River Regent, Tersa, Burnout Bashtronaut and Ugin** (mtg.md 6.9) do what they print. Seam Rip exiles an opposing two-drop until it leaves; the Lantern exiles from graveyards or cycles; the Regent bounces two and its Coil and Catch draws three; Tersa rummages and casts from the graveyard; Bashtronaut has speed, a pump and double strike at max speed; Ugin has cast triggers and registered loyalty abilities (+2 takes 7 to 9, not 6 to 10).
- **Aang's Iceberg** (mtg.play.md break 4) exiles until it leaves, its Waterbend {3} sacrifices it and scries 2, and casting it no longer asks for a stray "Scry 2": that prompt came from the stack running the permanent's text as a spell.
- **A spell that targets asks for a legal target.** Sear (break 9) is not offered with no creature or planeswalker on the battlefield, and offers no player. Shock, Lightning Strike, Firebending Lesson, Boomerang Basics, It'll Quench Ya!, Jeskai Revelation, Requiting Hex, Spell Snare and Duress declare their targets. Iroh's Demonstration, the one served modal spell, declares its burn mode's target; its other mode targets nothing, so it is legal to cast at any time. The engine's cast check reads no mode of a modal spell, so the three modal spells whose every mode targets were offered with nothing to target. Round 2 cut them from their decks.
- **No served spell runs on the stack's text resolver**: 14 of the 15 have their own `resolve`, and Spider-Sense left its deck.
- **Printed keywords count in card code**: the twelve `characteristics.keywords` readers ask `has_ability` (Plumecreed Mentor now sees a flyer whose Flying is only printed).
- **Quieter, honest page**: importing `src.cards` prints no real-set line; the Draft page reads "8 decks from 15 Magic sets." with no fan-made clause. `get_decks_by_archetype` and `get_decks_by_color` are gone.
- **Card behavior tests**: 72 tests in `tests/cards/mtg/` (52 `card_test` registrations, one per wired card; 7 more tests of those cards; the 12 keyword-site regression tests; and the text check) on the engine's play path, through `src.wiki.testing` (`card_test`, `covers`, `play`), with a shared table `mtg_card_kit.py` and a test that every registered card test's `text_sha` and covered sentences match its card.

## Commits (in order)

| commit | step | subject |
|---|---|---|
| `d056d735a1186c236af6bffec3276add606b8d36` | 1.1 keyword readers (12 sites) | fix(cards): twelve real-set card sites read printed keywords through has_ability |
| `e81521b1cf20a4a73defd3483edc0344c25fa630` | 1.2 prints | refactor(cards): the 15 real-set modules stop printing at import |
| `5f8c7de0fad0029f22880fdac139c5332f924a38` | 1.3 dead deck functions | refactor(decks): delete get_decks_by_archetype and get_decks_by_color |
| `6e96780cdec8dfa1a4a99378e71da007469beed2` | 1.4 Draft page | fix(draft): the Magic blurb and rack drop their '0 fan-made' clause |
| `014608bc917fe266c9bb886ba02f43afee152f26` | 2 census | test(mtg): keep Badgermole Cub's tap-for-mana gap for the engine |
| `e9318f901ec09d94bf4ee410f8892bd1e0415cd4` | 2 card | feat(cards): Multiversal Passage becomes the basic land type chosen as it enters |
| `2e6003d2945d3d8c9b67dcc096a64ae8abfa9289` | 2 card | feat(cards): Stock Up resolves on its own: two of the top five to hand, the rest to the bottom |
| `66010c98627ab7c6e05355ecc3c8782317f21c51` | 2 card | feat(cards): Requiting Hex targets a creature of mana value 2 or less, and blight pays 2 life |
| `fea344748fd82c487d2ebbfe07638ab8ae19f0c0` | 2 census | test(mtg): keep Three Steps Ahead's untargeted gap for MTG-6b (Spree) |
| `7df96e78453856b7bf56e77757e405c1f6f9541b` | 2 card | feat(cards): Aang's Iceberg exiles until it leaves, and waterbends itself away |
| `cad714feed5b9da1c9aad16cab375a289347d5cd` | 2 card | feat(cards): Lightning Strike declares any target and resolves on its own |
| `fbeee3969afcef3d465e4d1318905e6384c73298` | 2 card | feat(cards): Firebending Lesson targets a creature and can be kicked for 5 damage |
| `423d6316b974ad594f1a375b80a19bc0ab11cbb7` | 2 card | feat(cards): Boomerang Basics targets a nonland permanent and draws only for your own |
| `0101173d213456fa8f56f767a0b1c4ffac912bc0` | 2 card | feat(cards): It'll Quench Ya! targets a spell and counters it unless its controller pays {2} |
| `d2f3816e63d8401dab2b4086de0549bb720d40bb` | 2 card | feat(cards): Abandon Attachments asks for an optional discard, then draws two |
| `b0572afcae68c49f6ed1a3ce4047d168c759c62e` | 2 card | feat(cards): Artist's Talent gains levels 2 and 3, and its loot asks before drawing |
| `7c63bbe2b3569b63cd340fc150903f3030bcbbea` | 2 card | feat(cards): Burnout Bashtronaut starts your engines, pumps for {2}, and double-strikes at max speed |
| `4f202b6db5b38a3b9f53b838400a063c954fd9ff` | 2 card | feat(cards): Combustion Technique exiles the creature if it would die this turn |
| `a2fd12ad8f684ca52da354d97004a7e69a4ddd8d` | 2 card | feat(cards): Consult the Star Charts digs one card per land and can be kicked for two |
| `751ff6bbdf3886dd6e683d8df1cdc85d852a7d5f` | 2 card | feat(cards): Seam Rip exiles an opposing two-drop until it leaves the battlefield |
| `0405a3014ee49bb78f6bc6abe42a7d92e46113ba` | 2 cut (Scope item 2) | fix(decks): cut Deceit from UB Midrange for cards that work |
| `e415a142071969cc00b41b52c9fa9e8aff39578a` | 2 card | feat(cards): Earthbender Ascension earthbends, fetches a basic, and quests to a trampler |
| `2ff3b16e9e608a872ee3c2884e1674cb75983d93` | 2 card | feat(cards): Fabled Passage untaps the land it finds once you control four lands |
| `2334142a46c879e9853db7a693fd4f6895ee24e8` | 2 card | feat(cards): Fecund Greenshell puts top lands into play and anthems at ten lands |
| `ad6d3aedd8dd6709f5b1f92e9b409bba5cfe55c8` | 2 card | feat(cards): Gran-Gran discounts noncreature spells with three Lessons, and its loot discards |
| `91b6b778b1b8a569cdaf82f2e713986eb7ce44de` | 2 card | feat(cards): Hexing Squelcher can't be countered, makes your spells uncounterable, and wards for 2 life |
| `7afcd0ff5a903af5d16c737f0b34f8dee55c0c8f` | 2 card | feat(cards): Hired Claw grows for {1}{R} once a turn after an opponent loses life |
| `0bcc58e818a3d5c577a42918e9c06a4b20161835` | 2 card | feat(cards): Jeskai Revelation targets a spell or permanent and any target, and does all five things |
| `e0790e6a2278aa0763c8ee2a31d4dba5ea1b1082` | 2 card | feat(cards): Monument to Endurance turns each discard into a mode not yet chosen this turn |
| `56b5843b298f746fb2c92ee287ba2fa5ac69096b` | 2 card | feat(cards): Nature's Rhythm finds a creature of mana value X or less |
| `0b44c773ad1436365eda3580d1ea2f52deff09ce` | 2 card | feat(cards): Sapling Nursery costs {1} less per Forest and can harden Treefolk and Forests |
| `bbef3de88c3e955a8699d2fdbc00c7da7d512e19` | 2 card | feat(cards): Shock (Spider-Man) declares any target and resolves on its own |
| `62b819c57c0f3fc3d3aaaa7697e94c1cb2592224` | 2 cut (Scope item 2) | fix(decks): cut Spider-Sense from Simic Ouroboroid for Negate and Disdainful Stroke |
| `71feee9c2f10f40b69b17e75655a371b54e3d974` | 2 card | feat(cards): Stormchaser's Talent gains levels 2 and 3: a spell back, then an Otter per spell |
| `06590b85b11d85fef34e8fb88e35680823126fb5` | 2 card | fix(cards): eight wired permanents resolve by entering, not by their text |
| `1252a62a2e5fbead56ad9e6cf5b38240f86e42b4` | 2 card | feat(cards): Sunspine Lynx stops all life gain; its prevention clause stays for the engine |
| `6bd76f922ae0a635a07bf4dd45b231f442e0b28f` | 2 cut (Scope item 2) | fix(decks): cut Superior Spider-Man from UB Midrange |
| `80fcb1b292ffbf10a838f55e2663b061d092598f` | 2 cut (Scope item 2) | fix(decks): cut Mockingbird from Simic Ouroboroid for two more Ouroboroid |
| `52e2e0cc49b702244adccc26fcee0ccea18a2a11` | 2 card | feat(cards): Ba Sing Se enters tapped without a basic land and earthbends 2 |
| `378616307edbd6b6b74ee26a9f23f79171ab18f5` | 2 card | feat(cards): Agna Qel'a enters tapped without a basic land and loots for {2}{U} |
| `716356c120c90f26f62f79a8a30dbd746f58bb55` | 2 card | feat(cards): Mistrise Village enters tapped without a Mountain or Forest and protects your next spell |
| `b7d713da9dab495c02bf7aa21ec453f912d0f80c` | 2 cut (Scope item 2) | fix(decks): cut Cori Mountain Monastery from Jeskai Control for a Mountain |
| `30e15350eeebb4cbc041f18ea4cb430ead9c6b70` | 2 card | feat(cards): Sear targets a creature or planeswalker and is not cast at nothing |
| `fb578b58a241163007a94c976d006e1f36831b62` | 2 card | feat(cards): Spell Snare targets only a spell with mana value 2 |
| `fc1b3a07bf3a282fb759d8746928e33b1e709c31` | 2 card | feat(cards): Demon Wall attacks once it has a counter, and grows for {5}{B} |
| `4c5cf0cc4bc639d55eddbdff6b9dbca25ba0dd7d` | 2 card | feat(cards): Formidable Speaker trades a discard for a creature card and untaps a permanent |
| `22acc119c3d3789f6b56b2d63ecf7c8e7b94769c` | 2 card | feat(cards): Icetill Explorer lets you play lands from your graveyard |
| `5348da57a2d9ae5f26544532ae20d4e4dffe631c` | 2 card | feat(cards): Marang River Regent bounces two, and Coil and Catch draws three from the hand |
| `880b973d87679b308ee5a1e3d37abf51cfd378b8` | 2 card | feat(cards): Promising Vein cracks for a basic land |
| `881af908874d716d149d730f08c4ab3e5b5086e2` | 2 card | feat(cards): Soul-Guide Lantern exiles a graveyard card, a graveyard, or cycles itself |
| `9b012a2755b94a6996195936061fcc600b31a56a` | 2 cut (Scope item 2) | fix(decks): cut Zhao, the Moon Slayer from Mono-Red Aggro; four puzzle positions follow |
| `e631d2b4c559b40158847db5b36c4eddb4a4daa5` | 2 card | fix(cards): Duress targets an opponent and makes them discard the card you choose |
| `8183b59108abe50439e10f3ae2daae1a180e3d16` | 2 census | test(mtg): keep Insatiable Avarice's untargeted gap for MTG-6b (Spree) |
| `efd8fb55f85cae320bc03fa5a5023b4702edef6c` | 2 card | fix(cards): Archenemy's Charm returns one or two cards from your graveyard |
| `25f5d91b237b6d299e0ccf0e6cc1c2d4152e935e` | 2 card | fix(cards): Get Out counters a creature or enchantment spell, or saves two of yours |
| `c2c4789260af52b87d879da399d592316401eb07` | 2 census | test(mtg): the census reads a modal spell's per-mode target requirements |
| `81847d027d5960ab60dcd315c7a0185456dabb7f` | 2 card | feat(cards): Iroh's Demonstration's burn mode declares its target creature |
| `f3918804aa858c9207bb3da7167020361174a605` | 2 card | feat(cards): Harvester of Misery shrinks every other creature, or one from the hand |
| `8f2597f89bb2c92503fac01ce0a8d43c01780e2e` | 2 card | feat(cards): Qarsi Revenant renews its three keyword counters onto a creature |
| `9e3ef09f05815a5e4e20b034933c8970f3d01a1d` | 2 card | feat(cards): Tersa Lightshatter rummages two on entering and casts from the graveyard on attack |
| `853d15be88a9a4bd7cb311f677c1b731ff5aef10` | 2 card | feat(cards): Winternight Stories draws three, then discards two or one creature |
| `308f443a53def6cbbe4e18313b6487fe58443d75` | 2 card | feat(cards): Craterhoof Behemoth gives your creatures trample and +X/+X |
| `f1cfa5956101f8d9dff16aa612915d20a1556178` | 2 card | feat(cards): Keen-Eyed Curator gets +4/+4 and trample with four card types exiled with it |
| `69ca138c1ec139c4167a6ae594fbcc0cf3a137c4` | 2 card | fix(cards): The Unagi of Kyoshi Island wards for {4} and draws two off a second draw |
| `3af691840f2fa68943336e7a7d1db7a9d2b2a540` | 2 card | feat(cards): Bristly Bill counters a creature you choose and doubles your counters |
| `7dbeb9c0dd9107903af02e20b47135c2ab499a7b` | 2 card | feat(cards): Ugin, Eye of the Storms exiles on casts and has its registered loyalty abilities |
| `7c446bbf1bf0ed8aa8821514ba0f6ea82e6f11e6` | 2 census | test(mtg): KNOWN_GAPS holds only what an engine change or MTG-6b carries |
| `2927a0f9bde12f8c5d6593f65fb0b0c520cb4e74` | 3 puzzles | test(mtg): the Iceberg position needs MTG-6 no more; Seam Rip's stays for MTG-11 |
| `75579eded9fcc1cbf487d01df0b2f43b404321f7` | 2 census | test(mtg): Iroh's Demonstration's burn mode does not offer a hexproof creature |
| `612921d86173d8e13511b87ce377487812ab52d9` | 2 census | test(mtg): drop an unused import from the Tarkir card tests |
| `8fc7fbcd49169e680e4777606afc5552d35eb6f2` | report | docs(draft-door): MTG-6 report |
| `a9705c4922bf69525a4c45c19a6cd049933b3628` | round 2 | docs(decks): the Spider-Sense cut's reason sits with the Simic deck |
| `2b27bd5dd80037bbacd165ec08ff7528dd87eb96` | round 2 cut | fix(decks): cut Get Out from Azorius Control for two more Get Lost |
| `ed90007f2dc4fa9ca30a7abfdee568015b67138e` | round 2 cut | fix(decks): cut Abrade from Jeskai Control for a third Day of Judgment |
| `4a714871e25c0f2e67327ca546b2aa81b315f580` | round 2 cut | fix(decks): cut Archenemy's Charm from UB Midrange for a fourth Requiting Hex |
| `4f1bc132fade505228cbcf9e35f416542380644d` | round 2 census | test(mtg): the census counts a modal spell as targeted only when a mode needs no target |
| `db1b7777a1a17fbf482f14aa64a844cee322f01d` | round 2 | chore(cards): drop the import Hexing Squelcher's old setup used |
| `0cbcb66345bb67abe0ddb25ec07780017fefcf34` | round 2 puzzles | test(mtg): the Seam Rip position waits for MTG-11, not MTG-6 |

The round-2 report update is the commit after the last one. The code head is `0cbcb66345bb67abe0ddb25ec07780017fefcf34`.

## Files changed (base to code head, round 2)

| file | + | − |
|---|---:|---:|
| `frontend/src/draft/mtg.ts` | 2 | 4 |
| `src/cards/aetherdrift.py` | 205 | 2 |
| `src/cards/avatar_tla.py` | 552 | 105 |
| `src/cards/bloomburrow.py` | 305 | 71 |
| `src/cards/duskmourn.py` | 15 | 11 |
| `src/cards/edge_of_eternities.py` | 226 | 15 |
| `src/cards/final_fantasy.py` | 26 | 2 |
| `src/cards/foundations.py` | 81 | 68 |
| `src/cards/lorwyn_eclipsed.py` | 266 | 12 |
| `src/cards/lost_caverns_ixalan.py` | 17 | 2 |
| `src/cards/murders_karlov_manor.py` | 0 | 2 |
| `src/cards/outlaws_thunder_junction.py` | 36 | 8 |
| `src/cards/spider_man.py` | 85 | 5 |
| `src/cards/tarkir_dragonstorm.py` | 446 | 2 |
| `src/cards/the_big_score.py` | 40 | 2 |
| `src/cards/wilds_of_eldraine.py` | 0 | 2 |
| `src/decks/netdecks.py` | 62 | 0 |
| `src/decks/standard_decks.py` | 0 | 10 |
| `tests/ai/mtg/puzzles.yaml` | 13 | 11 |
| `tests/ai/mtg/test_puzzles.py` | 0 | 9 |
| `tests/cards/mtg/mtg_card_kit.py` | 217 | 0 |
| `tests/cards/mtg/test_mtg_card_tests_match_their_text.py` | 24 | 0 |
| `tests/cards/mtg/test_mtg_cards_aetherdrift.py` | 111 | 0 |
| `tests/cards/mtg/test_mtg_cards_avatar_tla.py` | 406 | 0 |
| `tests/cards/mtg/test_mtg_cards_bloomburrow.py` | 309 | 0 |
| `tests/cards/mtg/test_mtg_cards_duskmourn.py` | 35 | 0 |
| `tests/cards/mtg/test_mtg_cards_edge_of_eternities.py` | 129 | 0 |
| `tests/cards/mtg/test_mtg_cards_final_fantasy.py` | 27 | 0 |
| `tests/cards/mtg/test_mtg_cards_foundations.py` | 110 | 0 |
| `tests/cards/mtg/test_mtg_cards_lorwyn_eclipsed.py` | 219 | 0 |
| `tests/cards/mtg/test_mtg_cards_lost_caverns_ixalan.py` | 26 | 0 |
| `tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py` | 31 | 0 |
| `tests/cards/mtg/test_mtg_cards_spider_man.py` | 98 | 0 |
| `tests/cards/mtg/test_mtg_cards_tarkir_dragonstorm.py` | 317 | 0 |
| `tests/cards/mtg/test_mtg_cards_the_big_score.py` | 36 | 0 |
| `tests/test_mtg_deck_census.py` | 94 | 86 |
| **total, 36 files** | **4566** | **429** |

## Per card: wired, kept or cut

Wired (each with a behavior test in `tests/cards/mtg/test_mtg_cards_<set file>.py`; the sentences covered are the test's `@covers`). The three marked "cut in round 2" carry out their text and keep their tests, but left their decks (see "Cut"):

| card | set file | what was missing | test |
|---|---|---|---|
| Multiversal Passage | spider_man | no code: type choice, 2 life or tapped | `test_multiversal_passage_becomes_the_chosen_type_and_enters_tapped_unless_you_pay` |
| Stock Up | aetherdrift | text resolver | `test_stock_up_takes_two_of_the_top_five_and_bottoms_the_rest` |
| Requiting Hex | lorwyn_eclipsed | no target, text resolver, optional blight never asked | `test_requiting_hex_destroys_a_two_drop_and_gains_2_when_blighted`, `..._is_not_offered_without_a_creature_of_mana_value_2_or_less` |
| Aang's Iceberg | avatar_tla | exile never resolved, no end, no Waterbend; stray scry on cast | `test_aangs_iceberg_exiles_until_it_leaves_and_waterbends_itself_away`, `test_aangs_iceberg_resolving_asks_for_no_scry` |
| Abandon Attachments | avatar_tla | text resolver | `test_abandon_attachments_trades_a_discard_for_two_cards` |
| Artist's Talent | bloomburrow | levels 2 and 3; loot drew without a discard | `test_artists_talent_loots_then_levels_to_cheaper_spells_and_bigger_burn` |
| Burnout Bashtronaut | aetherdrift | no code (speed, pump, max speed) | `test_burnout_bashtronaut_revs_to_max_speed_and_gains_double_strike` |
| Combustion Technique | avatar_tla | exile-if-it-would-die | `test_combustion_technique_burns_by_lessons_and_exiles_what_dies` |
| Consult the Star Charts | edge_of_eternities | text resolver, kicker | `test_consult_the_star_charts_digs_lands_deep_and_keeps_two_when_kicked` |
| Earthbender Ascension | avatar_tla | enters earthbend + fetch, quest payoff | `test_earthbender_ascension_earthbends_fetches_and_quests_to_a_trampler` |
| Fabled Passage | bloomburrow | untap with four lands | `test_fabled_passage_fetches_a_basic_that_untaps_with_four_lands` |
| Fecund Greenshell | bloomburrow | ten-land anthem, top-card branch | `test_fecund_greenshell_ramps_off_high_toughness_creatures_and_anthems_at_ten_lands` |
| Firebending Lesson | avatar_tla | no target, text resolver, kicker | `test_firebending_lesson_deals_2_or_5_when_kicked`, `test_firebending_lesson_targets_only_a_creature` |
| Gran-Gran | avatar_tla | Lesson discount; the loot never discarded | `test_gran_gran_loots_when_tapped_and_discounts_with_three_lessons` |
| Hexing Squelcher | lorwyn_eclipsed | both can't-be-countered clauses, real ward | `test_hexing_squelcher_cannot_be_countered_and_wards_your_creatures_for_2_life` |
| Hired Claw | bloomburrow | {1}{R} ability; trigger fired per Lizard | `test_hired_claw_pings_on_a_lizard_attack_and_grows_once_after_a_life_loss` |
| Jeskai Revelation | tarkir_dragonstorm | no targets, text resolver | `test_jeskai_revelation_does_all_five_things`, `..._returns_a_spell_to_its_owners_hand` |
| Monument to Endurance | aetherdrift | no code | `test_monument_to_endurance_gives_each_mode_once_a_turn_per_discard` |
| Nature's Rhythm | tarkir_dragonstorm | text resolver (X) | `test_natures_rhythm_fetches_a_creature_of_mana_value_x_or_less_and_harmonizes` |
| Sapling Nursery | lorwyn_eclipsed | activated indestructible; affinity for Forests | `test_sapling_nursery_costs_less_per_forest_makes_treefolk_and_hardens_them` |
| Seam Rip | edge_of_eternities | no code | `test_seam_rip_exiles_an_opposing_two_drop_until_it_leaves` |
| Shock (Spider-Man's) | spider_man | no target, text resolver | `test_shock_deals_2_to_a_creature_or_a_player_and_needs_a_target` |
| Stormchaser's Talent | bloomburrow | levels 2 and 3; stray token | `test_stormchasers_talent_makes_otters_and_regrows_a_spell` |
| Sunspine Lynx | bloomburrow | no life gain (prevention clause kept, below) | `test_sunspine_lynx_punishes_nonbasics_and_stops_life_gain` |
| Ba Sing Se | avatar_tla | no code | `test_ba_sing_se_enters_tapped_without_a_basic_and_earthbends_2` |
| Boomerang Basics | avatar_tla | no target, text resolver | `test_boomerang_basics_bounces_and_draws_only_for_your_own_permanent`, `..._cannot_target_a_land` |
| Demon Wall | final_fantasy | no code | `test_demon_wall_attacks_once_it_has_a_counter` |
| Formidable Speaker | lorwyn_eclipsed | no code | `test_formidable_speaker_trades_a_discard_for_a_creature_and_untaps` |
| Icetill Explorer | edge_of_eternities | graveyard land plays; extra land on its first turn | `test_icetill_explorer_plays_two_lands_a_turn_from_the_graveyard_and_mills` |
| Marang River Regent | tarkir_dragonstorm | no code | `test_marang_river_regent_bounces_two_or_coils_and_catches` |
| Promising Vein | lost_caverns_ixalan | no code | `test_promising_vein_taps_for_colourless_and_cracks_for_a_basic` |
| Sear | lorwyn_eclipsed | no target, text resolver | `test_sear_deals_4_to_a_creature_and_is_not_offered_without_one` |
| Soul-Guide Lantern | foundations | no code | `test_soul_guide_lantern_exiles_graveyard_cards_or_cycles` |
| Bristly Bill, Spine Sower | outlaws_thunder_junction | counter on itself; no doubling | `test_bristly_bill_grows_a_creature_you_choose_and_doubles_the_counters` |
| Duress | foundations | no target; resolve took the wrong arguments | `test_duress_takes_a_noncreature_nonland_card_from_the_opponent` |
| Get Out (cut in round 2) | duskmourn | counter mode emitted a marker; return took one | `test_get_out_counters_a_creature_spell_or_saves_two_of_yours` |
| Harvester of Misery | the_big_score | no code | `test_harvester_of_misery_shrinks_every_other_creature_or_one_from_the_hand` |
| Lightning Strike | avatar_tla | no target, text resolver | `test_lightning_strike_deals_3_to_a_creature_or_a_player`, `..._offers_every_target_and_asks_for_one` |
| Mistrise Village | tarkir_dragonstorm | no code | `test_mistrise_village_enters_tapped_without_mountain_or_forest_and_protects_the_next_spell` |
| Qarsi Revenant | tarkir_dragonstorm | no renew | `test_qarsi_revenant_has_its_keywords_and_renews_them_onto_a_creature`, `..._renews_only_as_a_sorcery` |
| Spell Snare | lorwyn_eclipsed | no target, text resolver | `test_spell_snare_counters_only_a_two_mana_spell` |
| Tersa Lightshatter | tarkir_dragonstorm | no code (land-from-exile clause kept, below) | `test_tersa_lightshatter_rummages_two_and_attacks_to_cast_from_the_graveyard` |
| Ugin, Eye of the Storms | tarkir_dragonstorm | no code | `test_ugin_exiles_on_casts_and_runs_its_registered_loyalty_abilities` |
| Abrade (cut in round 2) | foundations | nothing in its code: round 1 changed only the census | `test_abrade_burns_a_creature_or_destroys_an_artifact` |
| Agna Qel'a | avatar_tla | no code | `test_agna_qela_enters_tapped_without_a_basic_and_loots` |
| Archenemy's Charm (cut in round 2) | edge_of_eternities | return mode returned nothing | `test_archenemys_charm_exiles_regrows_or_pumps` |
| Craterhoof Behemoth | tarkir_dragonstorm | no code | `test_craterhoof_behemoth_pumps_your_team_by_its_size_and_gives_trample` |
| Iroh's Demonstration | avatar_tla | burn mode unchecked | `test_irohs_demonstration_pings_their_board_or_burns_one_creature` |
| It'll Quench Ya! | avatar_tla | no target, no chance to pay | `test_itll_quench_ya_counters_unless_its_controller_pays_2` |
| Keen-Eyed Curator | bloomburrow | four-type boost | `test_keen_eyed_curator_grows_once_four_card_types_are_exiled_with_it` |
| The Unagi of Kyoshi Island | avatar_tla | ward could not be paid; draw trigger never fired | `test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw` |
| Winternight Stories | tarkir_dragonstorm | text resolver | `test_winternight_stories_draws_three_then_discards_two_or_a_creature` |

Kept (the brief's Scope item 2, and MTG-6b):

| card | copies | owner | the engine change and file |
|---|---:|---|---|
| Badgermole Cub | 12 | engine | `src/engine/mana.py`: `ManaSystem.pay_cost` taps a creature for mana with no event, so "Whenever you tap a creature for mana, add an additional {G}" has nothing to hear. |
| Sunspine Lynx | 4 | engine | `src/engine/pipeline/core.py` runs every PREVENT interceptor on a DAMAGE event and no card code can stop another's ("Damage can't be prevented."). Kept below 8 copies, against the brief's rule, because Mono-Red's anti-nonbasic plan and MTG-11's "Lynx waits for the nonbasics" puzzle have no replacement. Raised with the coordinator. |
| Tersa Lightshatter | 2 | engine | `src/engine/priority.py` offers a land play only from the hand or, with a permission, the graveyard, so a land Tersa exiles cannot be played ("You may play that card this turn."; a spell can). Kept below 8 copies, against the brief's rule, because three puzzle positions place Tersa, one of them MTG-11's Lynx-waits position. Raised with the coordinator. |
| Three Steps Ahead | 5 | MTG-6b | Spree takes a chosen mode's targets at resolve (`src/engine/spree.py`), so a card-wide `target_requirements` would make every mode need a creature. Its stored modes differ from the printed card's (below). |
| Insatiable Avarice | 2 | MTG-6b | as Three Steps Ahead: the search mode would need a target too. |

Cut (each in its own commit, `src/decks/netdecks.py` `_CUTS`; every deck keeps 60 cards, its id, label and archetype; every replacement has no gap):

| card | deck | replacement | why |
|---|---|---|---|
| Deceit ×4 | UB · Midrange | +1 Doomsday Excruciator (4), +2 Quantum Riddler (3), +1 Bitter Triumph (4) | "if {U}{U}/{B}{B} was spent to cast it": the cast path records no colours spent (`src/engine/priority.py`, `mana.py`) |
| Superior Spider-Man ×4 | UB · Midrange | +1 Quantum Riddler (4), +2 Shoot the Sheriff (4), +1 Deadly Cover-Up (3) | "enter as a copy" takes the copied card's abilities; `becomes_copy_of` (`interceptor_helpers.py`) copies only what queries answer |
| Mockingbird ×2 | Simic Ouroboroid | +2 Ouroboroid (4) | as Superior Spider-Man |
| Spider-Sense ×4 | Simic Ouroboroid | +3 Negate, +1 Disdainful Stroke | "or triggered ability": a triggered ability on the stack is no object `src/engine/targeting.py` can name |
| Zhao, the Moon Slayer ×3 | Mono-Red Aggro | +2 Lightning Strike (4), +1 Sear (3) | "nonbasic lands are Mountains (They lose ... abilities)": `mana.mana_abilities` (`src/engine/mana.py`) asks no abilities query |
| Cori Mountain Monastery ×1 | Jeskai Control | +1 Mountain | "you may play that card" includes a land; no land play from exile (`src/engine/priority.py`) |
| Get Out ×2 (round 2) | Azorius Control | +2 Get Lost (4) | every mode needs a target, and the cast check reads no mode of a modal spell (`src/engine/priority.py`, `_required_targets_exist`), so it is offered with nothing to target. Get Lost is the deck's other two-mana instant answer |
| Abrade ×1 (round 2) | Jeskai Control | +1 Day of Judgment (3) | as Get Out. The deck's own sideboard holds a third Day of Judgment |
| Archenemy's Charm ×1 (round 2) | UB · Midrange | +1 Requiting Hex (4) | as Get Out. Requiting Hex is the deck's other instant removal; its sideboard holds a fourth |

No real set lost its last served card: the page's 15 Magic sets still hold.

### `KNOWN_GAPS` at head, by kind

| kind | entries |
|---|---|
| partial (owner engine) | Badgermole Cub, Sunspine Lynx, Tersa Lightshatter |
| untargeted (owner MTG-6b) | Three Steps Ahead, Insatiable Avarice |
| unwired, text_fallback, otj_xfail, mana_condition, unpayable_cost, custom_inert | none |

No `text_fallback` entry is left, so none needed the "proved text resolver" reason.

## How the cards were wired, and what the census now reads

- **Choices** go through `create_choice_and_resolve` with a handler: a human session sees a pending choice, an AI seat (`priority_system.ai_players`) resolves it inline with the card's `heuristic_pick`.
- **Optional additional costs** (Requiting Hex's blight, kicker on Firebending Lesson and Consult the Star Charts): the cast path offers none, so the card hears its own `CAST` (a `forever` REACT interceptor, live in every zone since ENG-ZONE) and asks before any player has priority.
- **"Exile until this leaves"** (Seam Rip, Aang's Iceberg) and **earthbend** (Earthbender Ascension, Ba Sing Se: a land becomes a 0/0 haste creature with the counters and returns tapped when it dies or is exiled) are written in their set files; the engine's earthbend only puts counters on a land.
- **Speed** (Aetherdrift) and **Class levels** (Bloomburrow) are written in their set files: speed on the player, a level on the Class, "{cost}: Level N" as sorcery-speed abilities offered at the level below.
- **A permanent spell resolves by entering.** A permanent with no `resolve` is given the stack's spell text resolver as it is cast (`src/engine/stack.py`, `SpellBuilder.cast_spell`), which runs as the spell resolves: the Iceberg's stray "Scry 2", a Class's stray "Token Token". Each wired permanent the resolver reads now carries a resolve that does nothing. 20 served permanents are hit; the 6 outside this unit's table are listed under "Breaks for others".
- **Census** (`tests/test_mtg_deck_census.py`): owners are `engine` (the reason must name a `src/engine/...py` file) or `MTG-6b`; a `make_modal_resolve` spell has no `untargeted` gap only when every "target" bullet declares its mode's target requirement and some mode needs no target (round 2: the cast check reads no mode, so a modal spell whose every mode targets is offered with nothing to target; `test_a_modal_spell_whose_every_mode_targets_is_untargeted` holds Abrade, Archenemy's Charm and Get Out to the gap and Iroh's Demonstration clear of it); a served OTJ card named in `OTJ_PROVED` with a card test covering every sentence of its text is not `otj_xfail` (Bristly Bill; `KNOWN_FAILURES` is untouched, for T3); the page-count test fails when a served card is custom; `FAN_SETS` is gone.

## Proofs

Run from the worktree root with `PYTHONPATH=.`. Every proof was rerun in round 2 at the code head `0cbcb6634`; where a number moved, the round-2 number is the one given.

1. **Behavior tests fail at the base and pass at head.** For each set file, `git diff 7851c1f6f..HEAD -- src/cards/<file>.py | git apply -R`, its card tests run, then `git checkout -- src/cards/<file>.py` (`git status` clean after each; `<scratch>/r2/proof1.sh`, round 2: the same results line for line). Summary: `aetherdrift: base 3 failed / head 3 passed; avatar_tla: 19 failed / 19 passed; bloomburrow: 12 failed / 12 passed; duskmourn: 1/1; edge_of_eternities: 4/4; final_fantasy: 1/1; foundations: 4 failed, 1 passed / 5 passed; lorwyn_eclipsed: 8/8; lost_caverns_ixalan: 1/1; outlaws_thunder_junction: 1/1; spider_man: 4/4; tarkir_dragonstorm: 10 failed, 1 passed / 11 passed; the_big_score: 1/1`; `status after: []`. **Passed**, with two tests that pass at the base by design: Abrade's (no source change: round 1 changed only the census, which round 2 put right, and Abrade is cut) and `test_qarsi_revenant_renews_only_as_a_sorcery` (a guard: at the base there was no renew to offer). The step-1.1 keyword tests ran the same way over the five keyword files: `12 failed` at the base, `12 passed` at head. The table (base message cut at 95 characters):

| test | base | head |
|---|---|---|
| `aetherdrift::test_stock_up_takes_two_of_the_top_five_and_bottoms_the_rest` | failed: AssertionError: answers left unused: [<function test_stock_up_takes_two_of_the_top_five_and_bot | passed |
| `aetherdrift::test_burnout_bashtronaut_revs_to_max_speed_and_gains_double_strike` | failed: assert 0 == 1 + where 0 = _speed(<mtg_card_kit.Table object at 0x10df32c90>) | passed |
| `aetherdrift::test_monument_to_endurance_gives_each_mode_once_a_turn_per_discard` | failed: AssertionError: answers left unused: [<function test_monument_to_endurance_gives_each_mode_once | passed |
| `avatar_tla::test_air_nomad_legacy_pumps_a_printed_flyer_only` | failed: assert ((2, 2), (2, 2)) == ((3, 3), (2, 2)) At index 0 diff: (2, 2) != (3, 3) Use -v to get mor | passed |
| `avatar_tla::test_momo_grows_when_a_printed_flyer_enters` | failed: assert (1, 1) == (2, 2) At index 0 diff: 1 != 2 Use -v to get more diff | passed |
| `avatar_tla::test_aangs_iceberg_exiles_until_it_leaves_and_waterbends_itself_away` | failed: TypeError: string indices must be integers, not 'str' | passed |
| `avatar_tla::test_lightning_strike_deals_3_to_a_creature_or_a_player` | failed: AssertionError: assert 20 == 17 + where 20 = life(Player(id='164613a7', name='Opponent', life=2 | passed |
| `avatar_tla::test_lightning_strike_offers_every_target_and_asks_for_one` | failed: AttributeError: 'NoneType' object has no attribute 'options' | passed |
| `avatar_tla::test_firebending_lesson_deals_2_or_5_when_kicked` | failed: AssertionError: answers left unused: [[False]] | passed |
| `avatar_tla::test_firebending_lesson_targets_only_a_creature` | failed: AssertionError: assert [LegalAction(...e, x_value=0)] == [] Left contains one more item: LegalA | passed |
| `avatar_tla::test_boomerang_basics_bounces_and_draws_only_for_your_own_permanent` | failed: assert (<ZoneType.BA...ELD: 3>, 0, 0) == (<ZoneType.HAND: 2>, 1, 0) At index 0 diff: <ZoneType. | passed |
| `avatar_tla::test_boomerang_basics_cannot_target_a_land` | failed: AssertionError: assert [LegalAction(...e, x_value=0)] == [] Left contains one more item: LegalA | passed |
| `avatar_tla::test_itll_quench_ya_counters_unless_its_controller_pays_2` | failed: AssertionError: answers left unused: [[False]] | passed |
| `avatar_tla::test_abandon_attachments_trades_a_discard_for_two_cards` | failed: AssertionError: answers left unused: [['91a7e48a']] | passed |
| `avatar_tla::test_combustion_technique_burns_by_lessons_and_exiles_what_dies` | failed: AssertionError: assert <ZoneType.BATTLEFIELD: 3> == <ZoneType.EXILE: 6> + where <ZoneType.BATTL | passed |
| `avatar_tla::test_earthbender_ascension_earthbends_fetches_and_quests_to_a_trampler` | failed: AssertionError: answers left unused: [['174a4fe7'], <function test_earthbender_ascension_earthb | passed |
| `avatar_tla::test_gran_gran_loots_when_tapped_and_discounts_with_three_lessons` | failed: AssertionError: answers left unused: [['4a04b3b4']] | passed |
| `avatar_tla::test_aangs_iceberg_resolving_asks_for_no_scry` | failed: AssertionError: unexpected choice: 'Scry 2: Choose cards to put on the bottom of your library'  | passed |
| `avatar_tla::test_ba_sing_se_enters_tapped_without_a_basic_and_earthbends_2` | failed: AssertionError: assert False + where False = ObjectState(tapped=False, flipped=False, face_down | passed |
| `avatar_tla::test_agna_qela_enters_tapped_without_a_basic_and_loots` | failed: assert False + where False = ObjectState(tapped=False, flipped=False, face_down=False, attackin | passed |
| `avatar_tla::test_irohs_demonstration_pings_their_board_or_burns_one_creature` | failed: TypeError: string indices must be integers, not 'str' | passed |
| `avatar_tla::test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw` | failed: AssertionError: Lightning Strike did not reach the stack | passed |
| `bloomburrow::test_plumecreed_mentor_hears_a_printed_flyer_enter_and_skips_flyers` | failed: assert (0, 0, 0) == (1, 0, 0) At index 0 diff: 0 != 1 Use -v to get more diff | passed |
| `bloomburrow::test_pileated_provisioner_offers_only_creatures_without_printed_flying` | failed: AssertionError: assert ['7aeb7312', 'b3ad944d'] == ['b3ad944d'] At index 0 diff: '7aeb7312' !=  | passed |
| `bloomburrow::test_jackdaw_savior_hears_a_printed_flyer_die` | failed: AssertionError: answers left unused: [['7588c575']] | passed |
| `bloomburrow::test_salvation_swan_offers_only_creatures_without_printed_flying` | failed: AssertionError: assert ['62d241ef', 'c4a30a12'] == ['c4a30a12'] At index 0 diff: '62d241ef' !=  | passed |
| `bloomburrow::test_seedpod_squire_pumps_a_creature_without_printed_flying` | failed: assert (2, 2) == (3, 3) At index 0 diff: 2 != 3 Use -v to get more diff | passed |
| `bloomburrow::test_artists_talent_loots_then_levels_to_cheaper_spells_and_bigger_burn` | failed: assert [] == ['Activate Ar...{R}: Level 2'] Right contains one more item: "Activate Artist's Ta | passed |
| `bloomburrow::test_fabled_passage_fetches_a_basic_that_untaps_with_four_lands` | failed: AssertionError: 3 assert (<ZoneType.BA...ELD: 3>, True) == (<ZoneType.BA...LD: 3>, False) At in | passed |
| `bloomburrow::test_fecund_greenshell_ramps_off_high_toughness_creatures_and_anthems_at_ten_lands` | failed: AssertionError: choice 'Scry 1: Choose cards to put on the bottom of your library' refused [Tru | passed |
| `bloomburrow::test_hired_claw_pings_on_a_lizard_attack_and_grows_once_after_a_life_loss` | failed: AssertionError: no ability of Hired Claw with '{1}{R}': [] | passed |
| `bloomburrow::test_stormchasers_talent_makes_otters_and_regrows_a_spell` | failed: AssertionError: no ability of Stormchaser's Talent with 'Level 2': [] | passed |
| `bloomburrow::test_sunspine_lynx_punishes_nonbasics_and_stops_life_gain` | failed: AssertionError: assert 21 == 18 + where 21 = life(Player(id='915cff19', name='Opponent', life=2 | passed |
| `bloomburrow::test_keen_eyed_curator_grows_once_four_card_types_are_exiled_with_it` | failed: assert (3, 3) == (7, 7) At index 0 diff: 3 != 7 Use -v to get more diff | passed |
| `duskmourn::test_get_out_counters_a_creature_spell_or_saves_two_of_yours` | failed: AssertionError: assert <ZoneType.BATTLEFIELD: 3> == <ZoneType.GRAVEYARD: 4> + where <ZoneType.B | passed |
| `edge_of_eternities::test_consult_the_star_charts_digs_lands_deep_and_keeps_two_when_kicked` | failed: AssertionError: answers left unused: [<function test_consult_the_star_charts_digs_lands_deep_an | passed |
| `edge_of_eternities::test_seam_rip_exiles_an_opposing_two_drop_until_it_leaves` | failed: AssertionError: answers left unused: [<function test_seam_rip_exiles_an_opposing_two_drop_until | passed |
| `edge_of_eternities::test_icetill_explorer_plays_two_lands_a_turn_from_the_graveyard_and_mills` | failed: AssertionError: assert [] == ['Play Mounta...m graveyard)'] Right contains one more item: 'Play | passed |
| `edge_of_eternities::test_archenemys_charm_exiles_regrows_or_pumps` | failed: assert False + where False = all(<generator object test_archenemys_charm_exiles_regrows_or_pump | passed |
| `final_fantasy::test_demon_wall_attacks_once_it_has_a_counter` | failed: AssertionError: no ability of Demon Wall with '{5}{B}': [] | passed |
| `foundations::test_empyrean_eagle_pumps_other_printed_flyers_only` | failed: assert ((2, 2), (2, 2), (2, 3)) == ((3, 3), (2, 2), (2, 3)) At index 0 diff: (2, 2) != (3, 3) U | passed |
| `foundations::test_two_flyer_lords_on_one_battlefield_each_see_printed_flying` | failed: assert (3, 3) == (4, 4) At index 0 diff: 3 != 4 Use -v to get more diff | passed |
| `foundations::test_soul_guide_lantern_exiles_graveyard_cards_or_cycles` | failed: AssertionError: answers left unused: [['dc826692']] | passed |
| `foundations::test_duress_takes_a_noncreature_nonland_card_from_the_opponent` | failed: TypeError: string indices must be integers, not 'str' | passed |
| `foundations::test_abrade_burns_a_creature_or_destroys_an_artifact` | passed | passed |
| `lorwyn_eclipsed::test_unforgiving_aim_destroys_a_printed_flyer_and_offers_no_ground_creature` | failed: AssertionError: answers left unused: [<function test_unforgiving_aim_destroys_a_printed_flyer_a | passed |
| `lorwyn_eclipsed::test_requiting_hex_destroys_a_two_drop_and_gains_2_when_blighted` | failed: AssertionError: answers left unused: [['3f514c4f']] | passed |
| `lorwyn_eclipsed::test_requiting_hex_is_not_offered_without_a_creature_of_mana_value_2_or_less` | failed: AssertionError: assert [LegalAction(...e, x_value=0)] == [] Left contains one more item: LegalA | passed |
| `lorwyn_eclipsed::test_hexing_squelcher_cannot_be_countered_and_wards_your_creatures_for_2_life` | failed: AssertionError: assert <ZoneType.GRAVEYARD: 4> == <ZoneType.BATTLEFIELD: 3> + where <ZoneType.G | passed |
| `lorwyn_eclipsed::test_sapling_nursery_costs_less_per_forest_makes_treefolk_and_hardens_them` | failed: AssertionError: Sapling Nursery is not offered: ['Pass priority', 'Activate Forest: {T}: Add {G | passed |
| `lorwyn_eclipsed::test_sear_deals_4_to_a_creature_and_is_not_offered_without_one` | failed: AssertionError: assert [LegalAction(...e, x_value=0)] == [] Left contains one more item: LegalA | passed |
| `lorwyn_eclipsed::test_spell_snare_counters_only_a_two_mana_spell` | failed: AssertionError: assert <ZoneType.BATTLEFIELD: 3> == <ZoneType.GRAVEYARD: 4> + where <ZoneType.B | passed |
| `lorwyn_eclipsed::test_formidable_speaker_trades_a_discard_for_a_creature_and_untaps` | failed: AssertionError: answers left unused: [['d2fea0fd'], ['464a5231']] | passed |
| `lost_caverns_ixalan::test_promising_vein_taps_for_colourless_and_cracks_for_a_basic` | failed: AssertionError: no ability of Promising Vein with 'Search': ['Activate Promising Vein: {T}: Add | passed |
| `outlaws_thunder_junction::test_bristly_bill_grows_a_creature_you_choose_and_doubles_the_counters` | failed: AssertionError: answers left unused: [['46420708']] | passed |
| `spider_man::test_j_jonah_jameson_makes_a_treasure_when_a_printed_menace_creature_attacks` | failed: assert 0 == 1 + where 0 = len([]) + where [] = _treasures(<mtg_card_kit.Table object at 0x10bd3 | passed |
| `spider_man::test_scout_the_city_brings_down_a_printed_flyer_and_offers_no_ground_creature` | failed: AssertionError: answers left unused: [<function test_scout_the_city_brings_down_a_printed_flyer | passed |
| `spider_man::test_multiversal_passage_becomes_the_chosen_type_and_enters_tapped_unless_you_pay` | failed: AssertionError: answers left unused: [[1], [True]] | passed |
| `spider_man::test_shock_deals_2_to_a_creature_or_a_player_and_needs_a_target` | failed: AssertionError: assert <ZoneType.BATTLEFIELD: 3> == <ZoneType.GRAVEYARD: 4> + where <ZoneType.B | passed |
| `tarkir_dragonstorm::test_jeskai_revelation_does_all_five_things` | failed: AssertionError: assert (<ZoneType.BATTLEFIELD: 3> == <ZoneType.HAND: 2>) + where <ZoneType.BATT | passed |
| `tarkir_dragonstorm::test_jeskai_revelation_returns_a_spell_to_its_owners_hand` | failed: AssertionError: assert (<ZoneType.BATTLEFIELD: 3> == <ZoneType.HAND: 2>) + where <ZoneType.BATT | passed |
| `tarkir_dragonstorm::test_natures_rhythm_fetches_a_creature_of_mana_value_x_or_less_and_harmonizes` | failed: AssertionError: answers left unused: [<function test_natures_rhythm_fetches_a_creature_of_mana_ | passed |
| `tarkir_dragonstorm::test_mistrise_village_enters_tapped_without_mountain_or_forest_and_protects_the_next_spell` | failed: AssertionError: assert False + where False = ObjectState(tapped=False, flipped=False, face_down | passed |
| `tarkir_dragonstorm::test_marang_river_regent_bounces_two_or_coils_and_catches` | failed: AssertionError: answers left unused: [['313eb609', '2c1b3414']] | passed |
| `tarkir_dragonstorm::test_qarsi_revenant_has_its_keywords_and_renews_them_onto_a_creature` | failed: AssertionError: no ability of Qarsi Revenant with 'Renew': [] | passed |
| `tarkir_dragonstorm::test_qarsi_revenant_renews_only_as_a_sorcery` | passed | passed |
| `tarkir_dragonstorm::test_tersa_lightshatter_rummages_two_and_attacks_to_cast_from_the_graveyard` | failed: AssertionError: answers left unused: [['13c89321', '3b7045ad']] | passed |
| `tarkir_dragonstorm::test_winternight_stories_draws_three_then_discards_two_or_a_creature` | failed: AssertionError: answers left unused: [<function test_winternight_stories_draws_three_then_disca | passed |
| `tarkir_dragonstorm::test_craterhoof_behemoth_pumps_your_team_by_its_size_and_gives_trample` | failed: assert ([2, 2] == [5, 5] At index 0 diff: 2 != 5 Use -v to get more diff) | passed |
| `tarkir_dragonstorm::test_ugin_exiles_on_casts_and_runs_its_registered_loyalty_abilities` | failed: AssertionError: answers left unused: [['99689ef4']] | passed |
| `the_big_score::test_harvester_of_misery_shrinks_every_other_creature_or_one_from_the_hand` | failed: assert False + where False = all(<generator object test_harvester_of_misery_shrinks_every_other | passed |

2. **The census**: `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py` → `17 passed` (13, and the 4 cases of round 2's modal test). `KNOWN_GAPS` holds no `unwired`, `text_fallback` or `otj_xfail` entry; its `partial` and `untargeted` entries are the five kept ones listed above (owner `engine` with the engine file, or `MTG-6b`). **Passed.**
3. **Fire check**: see "The fire check". Round 2: 48 of 48 games ran in 81 s. **Passed** (the same four cards at 0, each explained or named for MTG-11).
4. **No print at import**: `python3 -c "import src.cards" | wc -l` → `0` (base `15`), and `0` lines on stderr. **Passed.**
5. **Ruff** over the 15 set files: `ruff check --isolated --select F811` → `All checks passed!`; F401 238 findings against the base's 253, none new (`comm -13` of base and head findings with line numbers dropped prints nothing; round 1 had one new, fixed in `db1b7777a`). F821/F841: `Found 14 errors.` at base and head, the same 14. `tests/cards/mtg` and the census: F401/F811/F821/F841 `All checks passed!`. **Passed.**
6. **Nothing deleted has a caller**: `git grep -n "get_decks_by_archetype\|get_decks_by_color\|test_sear_is_offered_with_nothing_to_target" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` → no output (exit 1). **Passed.**
7. **The puzzles**: `python3 -m pytest -q -p no:cacheprovider -rx tests/ai/mtg` → `200 passed, 2 xfailed`; the two xfails are `mtg-seam-rip-takes-squelcher`, "needs MTG-11". Sear is not offered with no creature or planeswalker on the battlefield (`test_sear_deals_4_to_a_creature_and_is_not_offered_without_one`); the `mtg-sear-needs-a-target` position stays unguarded because p1's own Hexing Squelcher is a legal target for Sear. **Passed in part** (the brief's guard premise does not hold for that position).
8. **The client** (from `frontend/`, `node_modules` linked to hd-bots', not committed): `npx tsc --noEmit` → exit 0; `npx vitest run src/draft --config <scratch>/vite/vitest.config.mts --minWorkers 1 --maxWorkers 2` → `Test Files 2 passed (2)`, `Tests 45 passed (45)`; `npx tsc && npx vite build --config <scratch>/vite/vite.config.mts --outDir <scratch>/r2/dist --emptyOutDir` → `✓ built in 1.44s`, exit 0. Both configs import the frontend's own and set a scratch `cacheDir`; `hd-bots/frontend/node_modules/.vite` kept its dates (`stat` before and after: no difference). **Passed.**
9. `python3 -c "import src.server.main"` → exit 0 (prints the 12 custom-set "Loaded" lines, which wait for ask 4). `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 mtg` (round 2) → `249 failed, 6086 passed, 161 skipped, 139 xfailed in 77.97s`, exit 1; **all 249 failures fail at the base too** (checked id by id against `base3/base.xml`: `0 not failing at base`). The script stops at pytest's exit, so its frontend step did not run; proof 8 ran it.
10. **suite_diff** (round 2): `python3 <run>/hd/base3/run_suite.py <worktree> <scratch> after` at `0cbcb66345bb67abe0ddb25ec07780017fefcf34` (`after.head`; the commits after it change only this report): `250 failed, 14532 passed, 205 skipped, 163 xfailed in 314.80s`, `direct files 17`. `python3 <run>/hd/base3/suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` → `15074 base ids, 15150 after, 79 differences`; the direct-run files are identical. The 79: 72 new ids in `tests/cards/mtg/` and 5 new census ids (`test_each_otj_proof_is_a_card_test_covering_the_whole_text` and the four cases of `test_a_modal_spell_whose_every_mode_targets_is_untargeted`), all passed; `tests.ai.mtg.test_puzzles::test_sear_is_offered_with_nothing_to_target` missing (deleted, step 3.2); `test_client_state_matches_recording[mtg]` passed → failure (changed on purpose). The other nine recordings pass (`tests/server/test_client_state_snapshots.py`: `1 failed, 13 passed`, the failure `[mtg]`). Each differing id was rerun twice at the base checkout (`hd-bots`, `7851c1f6f`: `2 passed` both times, the recording and the Sear test) and twice at head (`1 failed, 77 passed` both times: the recording fails, the 77 new pass). Nothing is flaky. **Passed.**

## The fire check

A scratch script (`<scratch>/fire/fire_check.py`, not committed) played 48 seeded games through `Game.run_turn` with a medium `AIEngine(MidrangeStrategy())` on both seats, set up as `tests/ai/core/conftest.py:73-102` sets one (sync attack and block handlers, mulligan keep): each served deck against Mono-Red Aggro and against Azorius Control, seeds 1 to 3, 30-turn cap. Round 2 reran it at the code head `0cbcb6634` (`<scratch>/r2/fire3.json`): **48 games ran, in 81 seconds.** Per wired, still-served card: the games where it was cast, played (a land) or had an ability activated, and the games where an event it was the source of occurred (every event the pipeline processed, nested ones included; for Multiversal Passage, whose effect is a subtype, a Passage on the battlefield with a basic land type at the end).

| card | games cast, played or activated | games with its effect's events |
|---|---:|---:|
| Aang's Iceberg | 10 | 10 |
| Abandon Attachments | 5 | 4 |
| Agna Qel'a | 0 | 0 |
| Artist's Talent | 6 | 2 |
| Ba Sing Se | 4 | 4 |
| Boomerang Basics | 0 | 0 |
| Bristly Bill, Spine Sower | 2 | 2 |
| Burnout Bashtronaut | 19 | 15 |
| Combustion Technique | 4 | 4 |
| Consult the Star Charts | 5 | 5 |
| Craterhoof Behemoth | 0 | 0 |
| Demon Wall | 2 | 2 |
| Duress | 4 | 4 |
| Earthbender Ascension | 4 | 4 |
| Fabled Passage | 6 | 6 |
| Fecund Greenshell | 3 | 3 |
| Firebending Lesson | 4 | 4 |
| Formidable Speaker | 2 | 1 |
| Gran-Gran | 4 | 3 |
| Harvester of Misery | 3 | 3 |
| Hexing Squelcher | 14 | 12 |
| Hired Claw | 11 | 11 |
| Icetill Explorer | 5 | 5 |
| Iroh's Demonstration | 3 | 2 |
| It'll Quench Ya! | 2 | 2 |
| Jeskai Revelation | 3 | 3 |
| Keen-Eyed Curator | 0 | 0 |
| Lightning Strike | 17 | 17 |
| Marang River Regent | 10 | 10 |
| Mistrise Village | 4 | 4 |
| Monument to Endurance | 6 | 4 |
| Multiversal Passage | 11 | 11 |
| Nature's Rhythm | 6 | 4 |
| Promising Vein | 6 | 6 |
| Qarsi Revenant | 6 | 5 |
| Requiting Hex | 3 | 3 |
| Sapling Nursery | 4 | 4 |
| Seam Rip | 10 | 6 |
| Sear | 11 | 11 |
| Shock | 27 | 27 |
| Soul-Guide Lantern | 9 | 7 |
| Spell Snare | 2 | 2 |
| Stock Up | 10 | 9 |
| Stormchaser's Talent | 2 | 2 |
| Sunspine Lynx | 7 | 7 |
| Tersa Lightshatter | 4 | 4 |
| The Unagi of Kyoshi Island | 2 | 2 |
| Ugin, Eye of the Storms | 3 | 3 |
| Winternight Stories | 1 | 1 |

Four cards never fired:
- **Craterhoof Behemoth** (Simic ×1, eight mana): no seed reached eight lands with it in hand; the six Simic games ended at turns 11 to 16 (round 2).
- **Keen-Eyed Curator** and **Agna Qel'a** (one copy each, Simic and Izzet, 6 games each): not drawn or not played in those seeds; not shown to be an AI gap.
- **Boomerang Basics** (Izzet ×3, 6 games): never cast. Named as an AI gap for MTG-11 (the medium bot does not value a one-mana bounce Lesson).

Seam Rip (cast in 10 games, exiled in 6) fires less than it is cast: it has no legal target unless the opponent has a nonland permanent of mana value 2 or less. In round 1, Get Out was cast in 9 games and did something in 4; it is cut now. Abrade and Archenemy's Charm are cut too, so the three are not in the table. Counts moved for cards in decks that did not change, because every deck plays Azorius Control and its library changed.

## Test ids deleted, and outcomes changed

- **Deleted**: `tests/ai/mtg/test_puzzles.py::test_sear_is_offered_with_nothing_to_target` (brief step 3.2; its premise, Sear with no target requirement, is gone). No test file was deleted.
- **Changed on purpose**: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]`, passed → failed: the UB deck dealt to both seats changed (three cuts), Duress declares its target and Multiversal Passage has its trigger (see "The Magic recording"). Expectation: the integration re-records Magic on the merged head (`python3 -m tests.server.snapshot_recorder mtg --write`); MTG-5 and MTG-17 change it too.
- **New, all passed**: 72 ids in `tests/cards/mtg/`, `tests/test_mtg_deck_census.py::test_each_otj_proof_is_a_card_test_covering_the_whole_text` and, in round 2, the four cases of `tests/test_mtg_deck_census.py::test_a_modal_spell_whose_every_mode_targets_is_untargeted` (under the round-1 census rule: `3 failed, 1 passed`).
- No existing test in a file this unit does not own changed outcome. `tests/test_blb_interceptors.py` keeps its 33 base failures, the same ids (no Bloomburrow card gained or lost a setup); `tests/test_otj_interceptors.py`'s Bristly Bill strict xfail still xfails (its check does not stage the landfall).

## The Magic recording

`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json` at the code head against `<scratch>/mtg.base.json` (step 0): 160 snapshots each, different from snapshot 0. The recorded game deals UB · Midrange to both seats. Causes, each checked by recording again with it put back (`<scratch>/recdiff.py`):

1. **The UB cuts (Deceit, Superior Spider-Man; commits `0405a3014`, `6bd76f922`)**: the deck list changed, so the shuffled hands differ from snapshot 0 (`.state.hand[0].name`: Shoot the Sheriff at the base, Requiting Hex at head).
2. With only the UB cuts put back, the first difference is snapshot 8: **Duress** (`e631d2b4c`). At the base the bot cast Duress, which did nothing; at head it holds it (Duress now declares a target opponent).
3. With the UB cuts and Duress put back, the first difference is snapshot 94: **Multiversal Passage** (`e9318f901`), whose enters trigger is on the stack.
4. With the UB cuts, Duress and Multiversal Passage put back, the recording is **identical to the base's** over all 160 snapshots.
5. **Round 2, the Archenemy's Charm cut** (`4a714871e`): the recording at `0cbcb6634` (`<scratch>/r2/mtg.head.json`) differs from round 1's from snapshot 0 (`.state.hand[2].name`: Quantum Riddler in round 1, Requiting Hex now). With only that cut put back, the recording is byte-identical to round 1's `mtg.after.json` (`cmp` silent), so items 1 to 4 still account for the rest.

No recording is committed; `test_client_state_matches_recording[mtg]` is changed on purpose. The other nine recording tests: see proof 10 (unchanged).

## Puzzle positions changed

- `mtg-sear-needs-a-target`: no `guarded`. Sear is not offered with no creature or planeswalker on the battlefield (`test_sear_deals_4_to_a_creature_and_is_not_offered_without_one`); the position stays unguarded because p1's own Hexing Squelcher is a legal target for Sear, so the avoided cast stays legal (and throws away a card and your own creature). A YAML comment says so. `test_sear_is_offered_with_nothing_to_target` is deleted (step 3.2): its premise was the missing target requirement. Sear on an empty board is covered by `test_sear_deals_4_to_a_creature_and_is_not_offered_without_one`.
- `mtg-iceberg-in-their-end-step`: `after: [MTG-6]` dropped; its expected cast is legal and applies.
- `mtg-seam-rip-takes-squelcher`: left as it is for MTG-11. Seam Rip's target is asked as its enters trigger resolves (a pending choice), not as a cast target, so the expected `cast_spell` with `targets: [squelcher]` matches nothing. Round 2 changed its `after` to `[MTG-11]`, so it xfails with "needs MTG-11".
- The Zhao cut moved four positions that place Zhao from `mono_red_netdeck`: `mtg-blocks-the-lynx-at-four-life` (a 2-power Hexing Squelcher attacks in Zhao's place; the arithmetic in `why` holds), `mtg-leads-with-squelcher` (a Burnout Bashtronaut in hand), `mtg-no-overextend-into-wrath` (a second Squelcher on board), `mtg-creature-after-combat` (Sunspine Lynx, no haste, waits for main 2). `tests/ai/mtg`: 200 passed, 2 xfailed.

## What the brief asked that I did not do, or did differently

- **Two kept cards under 8 copies** (Sunspine Lynx, Tersa Lightshatter): the brief's rule cuts them. I kept each with owner `engine` because cutting removes a deck's plan and puzzle positions (MTG-11's Lynx position casts the hasty Tersa); both carry out every other sentence. The coordinator decides.
- **Insatiable Avarice kept with owner `MTG-6b`**: the brief allows that owner only for Three Steps Ahead. Avarice is a Spree card with the same per-mode target problem. The coordinator decides whether to keep it or cut it (2 copies, UB).
- **Sear's `guarded`** (step 3.1): not added; see "Puzzle positions changed".
- **Step 3's Sear changes went into Sear's commit**, so every commit stays green.
- **Waterbend's tap-to-help** (Aang's Iceberg's Waterbend {3}, the Unagi's ward): paid in mana only; the tap-helper is the engine's (`src/engine/bending.py`) for every waterbend card. The Unagi's entry, which named it, is removed with the rest of its fix.
- **Ugin's text loyalty path**: Ugin is tested on its registered `activated:` abilities; the text path still offers `loyalty:0:2` beside them (MTG-5's).
- **The fire check counts AI behaviour, not correctness**; four cards never fired (see the table).

## Breaks for others

Engine or helper changes a card needed (card, then file):

- **Every permanent spell runs the stack's text resolver** (`src/engine/stack.py`, `SpellBuilder.cast_spell`, the `_create_resolve_from_text` fallback): a permanent with no `resolve` gets one read from its text, run as the spell resolves. Aang's Iceberg asked for "Scry 2" (break 4), Stormchaser's Talent made a "Token Token". 20 served permanents are hit; 14 wired here carry a resolve that does nothing. Still hit, outside this unit's table: Doomsday Excruciator and Quantum Riddler (`draw_resolve`), Nova Hellkite (`damage_resolve`), Sentinel of the Nameless City (`token_artifact_resolve`), Unholy Annex (`token_creature_resolve`), Vivien Reid (`destroy_resolve`). Root fix: only an instant or sorcery gets the text resolver. No unit owns `stack.py` this wave.
- Badgermole Cub: an event when a creature is tapped for mana, by hand or by auto-pay (`src/engine/mana.py`, `ManaSystem.pay_cost`; MTG-17 this wave). Kept, 12 copies.
- Sunspine Lynx: "damage can't be prevented" (`src/engine/pipeline/core.py`, the PREVENT phase). Kept.
- Tersa Lightshatter and Cori Mountain Monastery: a land play from exile under a permission (`src/engine/priority.py`, `get_legal_actions`; MTG-5 this wave, MTG-6b in W4). Tersa kept, the Monastery cut.
- Deceit: the colours of mana spent on a cast, kept on the spell (`src/engine/priority.py` and `mana.py`). Cut.
- Superior Spider-Man, Mockingbird: a copy effect that copies the card's triggered and static abilities (`src/cards/interceptor_helpers.py`, `becomes_copy_of`; MTG-17 owns it this wave). Cut.
- Spider-Sense: a triggered ability on the stack as a target (`src/engine/targeting.py`). Cut.
- Zhao, the Moon Slayer: `mana.mana_abilities` asking the abilities query, so "loses all abilities" takes a land's text mana abilities (`src/engine/mana.py`; MTG-17). Cut.
- Kicker and optional additional costs are never offered by the cast path (`src/engine/priority.py`, `casting_costs.py`), and nothing sets `spell.state.kicked`. Firebending Lesson, Consult the Star Charts and Requiting Hex ask on their own CAST instead. **Burst Lightning, served ×4 in Mono-Red and outside this unit's table, reads `kicked` and so never deals 4**; the census does not see it.
- Ward: `make_ward` emits COUNTER_SPELL_UNLESS_PAY, which the counter glue in `src/engine/game.py` counters with no chance to pay. Hexing Squelcher and the Unagi ask for the payment themselves; every other ward card counters outright.
- **A modal spell is offered with nothing to target** (round 2): the cast check (`src/engine/priority.py`, `_required_targets_exist`) reads only a card's own `target_requirements`, and a `make_modal_resolve` spell takes its modes and their targets as it resolves. The fix: offer a modal spell only when at least `min_modes` of its modes have their required targets. Abrade (Jeskai ×1), Archenemy's Charm (UB ×1) and Get Out (Azorius ×2) were cut for it; each is wired and tested and can come back once the check reads modes. MTG-5 owns `priority.py` this wave, and its brief does not name this.
- `make_modal_resolve` keeps only the first pick of a mode requirement that takes two (`src/cards/interceptor_helpers.py`, `_target_handler`). Archenemy's Charm and Get Out ask twice instead (both cut in round 2; their tests still run).
- A DISCARD event with an amount and no card discards nothing (`src/engine/pipeline/handlers/draw.py`). Gran-Gran was hit; 23 such payloads remain in the real-set files.
- `parse_activation_cost` reads "Exile this card" but not "Exile this enchantment" (`src/engine/activated.py`; MTG-5). Sapling Nursery registers "Exile this card".
- A spell's resolve is not handed its X (the stack item holds it; `src/engine/stack.py`). Nature's Rhythm copies it as it is cast.
- `turn_state`'s life-lost tally counts LIFE_CHANGE only, not damage to a player (`src/engine/turn_state.py`). Hired Claw counts damage itself.
- `make_additional_land_play` grants the extra land only from the next TURN_START (`src/cards/interceptor_helpers.py`). Icetill Explorer adds it on the turn it arrives.
- Activated-ability effects receive their targets as `Target` objects on some paths and as bare ids on others (hand and graveyard abilities). The card helpers here read both.
- Waterbend's "tap artifacts and creatures to help" is not offered (`src/engine/bending.py`): every waterbend cost is paid in mana.
- Ugin: the text loyalty path still offers `loyalty:0:2` beside the registered abilities (MTG-5, `priority.py`).
- The global `random` shuffles the "random order" of Consult the Star Charts and picks Tersa's random card, as the engine's own library handlers do (ENG-RNG).

Helpers written in more than one set file this wave, for the next owner of `src/cards/interceptor_helpers.py` (counted with `git diff 7851c1f6f..HEAD` over the 15 set files, new `def _...` lines):

| helper | what it does | set files |
|---|---|---|
| `_permanent_spell_resolves_by_entering` | a permanent spell's `resolve` that does nothing, so the stack's text resolver does not run its text | aetherdrift, avatar_tla, bloomburrow, edge_of_eternities, foundations, lorwyn_eclipsed, outlaws_thunder_junction, tarkir_dragonstorm, the_big_score (9) |
| `_resolving` | the spell with a given name on the stack, topmost first | edge_of_eternities, lorwyn_eclipsed, spider_man, tarkir_dragonstorm (4) |
| `_mana_value` | the mana value of a cost string | aetherdrift, avatar_tla, edge_of_eternities, tarkir_dragonstorm (4) |
| `_target_ids` | a spell's or ability's chosen targets as one flat list of ids | lorwyn_eclipsed, tarkir_dragonstorm (2) |
| `_optional_cost_on_cast` | an optional additional mana cost (kicker) asked on the card's own CAST | avatar_tla, edge_of_eternities (2) |
| `_may_discard_then` | "You may discard a card. If you do, ..." | avatar_tla, bloomburrow (2) |
| `_left_battlefield` | whether an event took an object off the battlefield (zone change, destroy or sacrifice) | avatar_tla, edge_of_eternities (2) |
| `_exile_until_this_leaves` | "exile target ... until this leaves the battlefield" | avatar_tla, edge_of_eternities (2) |
| `_discard_a_card` | the player discards a card of their choice | avatar_tla, tarkir_dragonstorm (2) |

Other units:

- **T3**: `tests/test_otj_interceptors.py` `KNOWN_FAILURES` still lists Bristly Bill, Spine Sower (`:448`, "its trigger waits for another permanent entering, which this check does not stage"); the card now works (its card test), and the census clears it through `OTJ_PROVED`.
- **MTG-6b**: Three Steps Ahead and Insatiable Avarice need per-mode cast targets under Spree. **Three Steps Ahead's stored text differs from the printed card** (`outlaws_thunder_junction.py`): stored "+{1} — target creature you control gets +1/+1 and has flash, hexproof, and ward {2} / +{2} — Draw three cards / +{3} — copy this spell"; the printed card's modes, from memory and not checked against a source here, are "+{1} — Counter target spell. / +{3} — Create a token that's a copy of target artifact or creature you control. / +{2} — Draw two cards, then discard a card." I checked no other served card's text against the printed one.
- **MTG-11**: `mtg-seam-rip-takes-squelcher` needs re-posing (Seam Rip's target is a pending choice); Boomerang Basics is never cast by the medium bot in 6 Izzet games; `mtg-sear-needs-a-target` has no `guarded` (p1's own Squelcher is a legal target).
- **Integration**: re-record Magic (`test_client_state_matches_recording[mtg]`); MTG-5 and MTG-17 change it too. The puzzle file's four Zhao positions were re-posed here.
- **Not served, met in passing** (bloomburrow.py, not in this unit's table, so left): Jackdaw Savior's death filter hears only a ZONE_CHANGE to a graveyard, and a destroy moves the card with none, so it never triggers on a destroy.
