# MC-5: Minecraft: a card that names a target takes one its text allows, picked on the board before it is paid for

Wave 5. Needs MC-4 (merged in wave 4). It is the only Minecraft unit of wave 5, and no other wave-5 unit edits a file it owns (checked: the planner's `hd/w5/_plan/files.py` with this brief's list put in MC-5's place prints `20 units, 156 paths`, `disjoint`; the copy is `hd/w5/_plan/mc5/files_mc5.py` in the run's scratch folder). Later units that build on it: MC-6 (wave 6, token and gear keywords; the next owner of `src/engine/minecraft.py` and the card files), MC-9 (wave 6, `minecraft_legal_actions.py`, which lists a play with each target from this unit's `target_choices` and replaces `mode_state.targets` with the legal-action list), MC-7 (wave 7, the Phyrexia pass: Yawgmoth's Will replays a card with its target, Hex Parasite deals 2 as printed), MC-8 (wave 8, rules text rendered from the effects, this unit's target rules among them), MC-11 (wave 8, the new bot's targets), MC-12 (wave 9, deletes the legacy bot). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-5 (`PLAN.md:742`); §4.9 items 115, 116 and 118 (`PLAN.md:955-958`); §3.1, the Minecraft row (`PLAN.md:321`). Brief written 2026-12-14. Every line number below was read at `hd-bots` `ce560a848` (wave 4 merged with its closing).

## Goal

The owner asked for the breaks a player meets to be fixed, for "normal mechanics" (PLAN §3.6: "A targeted card asks for a target"), and for what happens in a game to be made clear. In Minecraft today a card that names a target does nothing for a person: Play sends no target, the cost is spent and the card goes to the graveyard. The play note met it with Putrefy, two enemy Workers on the board, both still standing after (`minecraft.play.md` break 3). The reader's note counts 15 such cards (`minecraft.md` §6 break 1). Disfigure says "a target mob" but can hit only a grid card or the avatar, through a dialog that labels every grid card "Mob". The legacy bot names one target for every card it plays, the opponent's Bed or front card or avatar, so its Fog Roll gives an enemy Wall Climb and its Putrefy at a Bed does nothing. Scout New Biome writes its explore event twice.

What a player or a caller sees when it is done:

| | At the base | After MC-5 |
|---|---|---|
| A person plays Putrefy (or any card that names a target) | Play sends no target; the cost is spent; nothing happens (probe line 2) | Play lights what the card may hit, on the board; a click on one plays the card there. Escape, a second click on the card, or End Turn backs out with nothing spent |
| A card whose target cannot exist now (Putrefy with no mob in play) | Played; the cost is spent; nothing happens (probe line 3) | Its Play is greyed with "No legal target"; the engine refuses it with that reason |
| Disfigure ("Deal 3 damage to a target mob.") | After paying, a dialog lists each column's front card and the avatar, every grid card labelled "Mob"; no mob is offered (probe line 7) | Lights every mob in play. A grid card or an avatar is not its target |
| TNT Blast and the other "deal N to a target" cards | After paying, the same dialog: the front card of each enemy column and the enemy avatar | Picked before paying, among the enemy's mobs, the front card of each enemy column and the enemy avatar |
| Fog Roll ("Grant a target one of your mobs Climb") at an enemy mob or a Wall | Accepted: the enemy mob or the Wall gets Climb (probe lines 4 and 5) | Refused with its reason; only your own mobs are lit |
| A mob or action dropped on one of your columns | Played with that column, which aims its effect at the opponent's front card in the same column (probe line 8) | A card that takes a target opens the target pick; any other card is played with no target |
| The legacy bot's Fog Roll, Putrefy, Disfigure, Drag to the Dark, Wardens Warning | Aimed at the opponent's Bed, front card or avatar. In the 24 digest games, 8 of the bots' 36 targeted plays aimed a mob-only card at something that is not a mob: 7 did nothing, and one Disfigure dealt its 3 to a Structure (`probe_bot_targets.base.txt`) | Aimed at a target its card allows: removal at the opponent's strongest mob it may hit, a grant at its own strongest mob. A card with no such target is not played |
| A caller that names a target for a card that takes none, or none for a card that needs one (an Ultra seat, a script) | Accepted; the target is ignored, or the effect does nothing | Refused with the reason |
| Scout New Biome | `MC_EXPLORE_BIOME` twice in the event log (probe line 10) | Once |

Nothing else about how Minecraft plays changes. Bot-against-bot games change only where the legacy bot used to aim a mob-only card at something that is not a mob (proof 3: 6 of the 24 games).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.3 (`PLAN.md:91-115`: an `Action`'s targets are fields of the action, never a later prompt; `legal` gives disabled actions their reason). §3.1, the Minecraft row (`:321`). §3.2 rules 5 and 6 (words at rest; every number and icon has a tooltip). §3.3 item 3 (why a move is refused). §3.6 (normal mechanics; design calls are the builder's, made on evidence and reported). §4.2 ("Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"). §4.3, the rows for `src/server/session.py` (MTG-9's), `src/server/models.py` and `frontend/src/types/game.ts` (SRV-3's), `tests/test_minecraft_client_state.py` (SRV-3's this wave, `:488`), `src/engine/types.py` (no unit edits it). §4.7 rows MC-5 to MC-12 (`:742-749`). §4.9 items 115, 116, 118. §5, the row on id values (`:1298`: every query builds an `Event` that draws an id).
- `docs/draft-door/games/minecraft.md`: §3 "What it gets wrong" item 1 (line 70), §4 lines 104-105 (no way to target a mob; `explore_biome` emits twice), §6 break 1 (line 165), §7 unit 8 (line 188, this unit's seed: "Each card declares a `target_kind` ... The engine checks it; play mode lights legal targets").
- `docs/draft-door/games/minecraft.play.md`: break 3 (lines 43-46).
- Reports: `wave-2/reports/MC-2.md` lines 265-272 (the three items this unit takes, and Yawgmoth's Will, which is MC-7's); `wave-4/reports/MC-4.md` whole (its refusal table, lines 135-151, is the form this unit's reasons follow; its digest method, lines 216-259); `wave-4/reports/INTEGRATION.md` lines 251-255 (the Minecraft intake: nothing for MC-5) and "Still open for wave 5". `wave-4/reports/T4.md` lines 80 and 204: T4's Linux cause was the recorder's id stream, not a Minecraft file, so §4.11's "a Linux or flake cause left to MC-5" brings nothing here; the Minecraft line that orders by id is MC-9's replay test (§4.12 item 2).
- The code:
  - `src/engine/minecraft.py`: `play_card` (`:283-368`; the column-to-target lines `:300-304`; the action hook `:325-334`; the permanent hook `:361-366`), `glistening_oil_convert` (`:543-559`), `column_target` (`:637-669`), `exposed_grid_targets` (`:672-680`, read by the legacy bot only), `_mob_attack_power` (`:683-711`).
  - `src/cards/minecraft/effects.py` whole (218 lines): the hook contract (`:1-9`), `damage_target` and its prompt (`:65-130`), `grant_keyword` (`:174-185`), `explore_with_avatar_action` (`:204-218`).
  - `src/cards/minecraft/alpha.py`: the hook list (`:9-25`), `_attach`, `make_mob`, `make_structure`, `make_tool`, `make_action` (`:60-191`), TNT Blast (`:669-671`).
  - `src/cards/minecraft/phyrexia.py:114-230` (the targeted hooks) and the card lines named in the table below.
  - `src/cards/minecraft/horror.py:117-193` (the targeted hooks) and the card lines named below.
  - `src/cards/minecraft/tricky_trials.py`: the module docstring (`:25-29`), `_destroy_block`, `_trial_reward`, `_wounded_destroy`, `_two_effects` (`:104-235`), and the card tables named below.
  - `src/ai/minecraft_adapter.py:267-389` (the legacy turn, `_play_affordable_cards`, `_preferred_target`) and `:641-662` (`_choose_card_to_play`'s affordable pool).
  - `src/server/modes/mc.py` whole (186 lines): the play request (`:70-82`), `client_fields` (`:141-186`).
  - `src/engine/minecraft_turn.py:196-209` (`execute_action`'s play branch).
  - `frontend/src/hooks/useMinecraftGame.ts` whole; `frontend/src/components/game/MCGameBoard.tsx` `:34-57` (props), `:255-385` (grids and zones), `:486-690` (state, `zonesFor`, `resolveHandPlay`, `handleHandClick`), `:694-984` (the layout); `frontend/src/pages/MCGameView.tsx:150-176`, `:270-335`.
  - Tests: `tests/test_minecraft_effects.py` whole; `tests/test_minecraft_server_answers.py:1-80` (how a person's move is driven through the session); `tests/test_minecraft_tcg.py:1195-1265`, `:1659-1745`; `tests/test_minecraft_tricky_trials.py:138-215`; `tests/ai/minecraft/puzzle_setup.py:400-600`.

## Files you own

From the plan's row:

- `src/engine/minecraft.py`.
- `src/cards/minecraft/*.py`: `alpha.py`, `effects.py`, `horror.py`, `phyrexia.py`, `tricky_trials.py` (`__init__.py` and `synergies.py` need nothing).
- The MC frontend files, for the target flow: `frontend/src/hooks/useMinecraftGame.ts` and `useMinecraftGame.test.ts`; `frontend/src/components/game/MCGameBoard.tsx` and `MCGameBoard.test.tsx`; `frontend/src/pages/MCGameView.tsx` and `MCGameView.test.tsx` only if a type change needs a line.
- `src/ai/minecraft_adapter.py`, target choice only: `_play_affordable_cards`, one new `_choose_target`, the affordable pool of `_choose_card_to_play` (`:652-662`), and the undefined `GameObject` in that pool's annotation (`:653`, ruff F821 at the base). Nothing else in the file: MC-12 deletes it.
- New: `tests/test_minecraft_targets.py`.

Added by this brief (see the next section): `src/server/modes/mc.py`, `src/engine/minecraft_turn.py` (the play branch of `execute_action` only), `prompts/ultra_ai/minecraft.md` (the `MC_PLAY_CARD` row, `:61`), `frontend/src/data/rulesSheets/minecraft.md`, `tests/test_minecraft_effects.py`, `tests/test_minecraft_tricky_trials.py` (one test), `tests/test_minecraft_tcg.py` (two tests), `tests/ai/minecraft/puzzle_setup.py` (`_candidates`).

Your report: `docs/draft-door/wave-5/reports/MC-5.md`.

## Scope against the plan's row

The row names the engine, the card files, the client's target flow and the legacy bot's target choice. This brief adds, each a Minecraft-track file that no other wave-5 unit lists:

- `src/server/modes/mc.py`. The client cannot light the legal targets without being told them: a card's target rule is not in the serialized card, `session.py` is MTG-9's this wave and `models.py` and `game.ts` are SRV-3's, and PLAN §4.3 puts every new per-game field in `mode_state`. So `client_fields` sends `mode_state.targets`. The play request's dictionary also stops passing `target_column` (`:81`), which this unit deletes from `play_card`.
- `src/engine/minecraft_turn.py`, the one line of `execute_action` that passes `target_column` to `play_card` (`:208`).
- `prompts/ultra_ai/minecraft.md:61`. The row tells an Ultra seat to send an "optional `target_id`", a field `PlayerActionRequest` does not have (`src/server/models.py:170-185`; the server reads `targets[0][0]`, `modes/mc.py:70`), so its target is dropped today. Ask 2 keeps the prompt, so it must say what is true.
- `frontend/src/data/rulesSheets/minecraft.md`: "deal N to a target" now reaches mobs, and a card may be refused for want of a target. PLAN §3.5's last bullet keeps the sheet true until the wiki ships (MC-14).
- The Minecraft-track tests that pin the prompt this unit deletes, or a wasted play it now refuses (listed under "Tests this unit changes"), and the puzzle loader's candidates, which must offer a play with each of its targets (PLAN §4.2, "Puzzle files move with the change").
- The row's "its prompt labels what it lists" is met by deleting the prompt, not by relabelling it. The target is picked on the board before the card is paid for (PLAN §1.3: targets are fields of the action, never a later prompt). The dialog that read "Mob" for every grid card goes with its code (`effects.py:65-77`, `:105-129`). Each lit target is the card or avatar itself, titled with its name.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **"A target" reaches battle-row mobs** as written: accepted as the design call, reported for MC-15.
- **Ominous Bottle asks a target with its trial off** until MC-8: accepted.

## Do not touch

- `src/engine/types.py` (no unit edits it): a card's rule is one more `mc_*` attribute on its definition, set through `_attach` like the others (`alpha.py:9-25`).
- `src/server/session.py` (MTG-9's), `src/server/models.py` and `frontend/src/types/game.ts` (SRV-3's), `src/server/modes/base.py` (SRV-3's). The request's `targets` field already exists (`models.py:175`).
- `tests/test_minecraft_client_state.py` (SRV-3's this wave, the `:131` assertion; the whole file counts) and every file under `tests/server/**` and `tests/fixtures/**`: put this unit's server tests in `tests/test_minecraft_targets.py`, and never commit a recording.
- `frontend/src/components/draft/*` (the kit), `frontend/src/components/actions/ChoiceModal.tsx`, `frontend/src/draft/minecraft.ts`. `MCGameView.tsx`'s `ChoiceModal` mount stays: after this unit no Minecraft card opens a choice (`git grep create_choice_and_resolve -- src/cards/minecraft src/engine/minecraft*.py` finds none), but MC-7's Praetor's Grasp search may need one (a guess).
- `frontend/src/components/spectator/SpectatorGameBody.tsx` and `frontend/src/pages/ReplayView.tsx`: both mount `MCGameBoard` with `onPlayCard={noop}` (`SpectatorGameBody.tsx:245`, `ReplayView.tsx:209`). Keep the prop's name; a noop still fits its new type.
- `scripts/play/mc_wet_test.py` (MC-12 deletes it). Its play passes the pilot's target as given (`:376`); a refused play now prints the engine's reason.
- What other units fix in these files: Hex Parasite's effect, Glissa, Urabrask and Yawgmoth's Will's replay with a target (MC-7); token and gear keywords (MC-6); every card's text, Herobrine's quote and Wardens Warning's "wounded" among them (MC-8); the legacy bot's other choices (MC-12); `exposed_grid_targets` (MC-12).
- `tests/ai/minecraft/puzzles.yaml` and `test_puzzles.py`, unless a position's answer moves (expected: none; see step 3).
- `docs/**` other than your report; `CLAUDE.md`.

## The target rules

A card that reads its target when played declares a rule; every other card declares none. Thirty-nine cards read one (`hd/w5/_plan/mc5/target_census.base.txt` lists every card whose text says "target" or whose play hook reads `target_id`: 65 rows, of which 26 only pass the argument on and take no target). Twenty of the 39 are in a starter deck: their names are in bold, with the decks that hold them.

| Rule | What `target_choices` lists, in this order | Cards (file:line) |
|---|---|---|
| An enemy target ("a target", "Deal N") | the opponent's mobs in the battle row, in battlefield order; then the front card of each of the opponent's columns, columns 1 to 3, as `column_target(state, opponent, c)` finds it with no keywords; then the opponent's avatar (the player id) | Actions: **TNT Blast** (raider, `alpha.py:669`), Voltage Surge (`phyrexia.py:588`), **Wither Skull** (box_of_horrors, `horror.py:460`), **Breeze Charge** (trial_chambers, `tricky_trials.py:296`), Wind Burst (`:297`), **Ominous Bottle** (trial_chambers, `:371`), **Trial Cleave** (trial_chambers, `:372`), Breeze Knockback (`:374`), **Redstone Spark** (copper_pulse, `:478`), Copper Oxidation (`:480`), Chain Reaction (`:482`), **Sonic Boom** (deep_dark_echo, `:525`), **Lava Bucket** (bastion_raid, `:595`), **Raid the Bed** (bastion_raid, `:596`), Ender Pearl Toss (`:652`), **Dragon Breath** (end_voyage, `:655`). Mobs whose play deals the damage: **Breeze**, **Ominous Captain**, **Chamber Champion** (trial_chambers, `:339`, `:346`, `:348`), **Echo Warden** (deep_dark_echo, `:518`), Ancient City Warden (`:519`), **Wither Raider** (bastion_raid, `:553`) |
| A mob ("a target mob", "any 1 mob") | every mob in the battle row, the opponent's first, then yours, each in battlefield order | **Disfigure** (compleated_dominion, ender_warboss_midrange, `phyrexia.py:540`), **Putrefy** (the same two, `:579`), **Herobrine, World's Eye** (compleated_dominion, `:312`), Hex Parasite (a mob, `:351`) |
| A mob with 3 HP left or less | as "a mob", only those with HP left ≤ 3 | **Drag to the Dark** (box_of_horrors, `horror.py:448`), **Wardens Warning** (deep_dark_echo, `tricky_trials.py:530`) |
| An enemy mob | the opponent's mobs in the battle row | Skinwalker, Wearer of Faces (a mob, `horror.py:275`), The Mimicer (a mob, `:279`) |
| An enemy mob with 2 HP left or less | as "an enemy mob", only those with HP left ≤ 2 | Glistening Oil (`phyrexia.py:525`), Possession (`horror.py:463`) |
| One of your mobs | your mobs in the battle row | Fog Roll (`horror.py:469`), Bloodmoon Ritual (`:498`), Compleat (`phyrexia.py:561`), Inkmoth Surge (`:576`) |
| A Compleated mob in your graveyard | the mob cards with the Compleated subtype in your graveyard, in its order | Reanimate (`phyrexia.py:555`) |
| An action in your graveyard that takes no target | the action cards in your graveyard whose own rule is none, in its order | Yawgmoth's Will (`phyrexia.py:552`) |
| A Block at the front of an enemy column | the front card of each of the opponent's columns that is an `MC_BLOCK` | Piston Push (`tricky_trials.py:481`) |

Words used above, each defined once in `minecraft.py`, which the card files call:

- **The opponent**: the first player other than the card's controller who has not lost (`effects.opponent`, `effects.py:18-20`; the engine reads it the same way in `avatar_attack`, `minecraft.py:502`).
- **A mob in the battle row**: an `MC_MOB` on the battlefield with no grid cell (`obj.state.mc_grid_x is None`), as `effects.aoe_enemy_mobs` reads it (`effects.py:155`).
- **HP left**: toughness now (`get_toughness`) less damage marked, as `_destroy_low_hp_mob` (`horror.py:125`), `_possess_low_hp_mob` and `_wounded_destroy` (`tricky_trials.py:222`) read it. `glistening_oil_convert` reads printed toughness instead (`minecraft.py:551`); make it read the one helper, so the engine's list and the hook never disagree on a pumped mob.
- Never order a list by id value (PLAN §5's id row; MC-9's replay test checks Minecraft for that).

How a play takes its target (`target_choices(state, player_id, card) -> list[str] | None` answers it in one place):

1. A card with no rule takes none: `None`.
2. An action with a rule needs one of its listed targets. An empty list means it cannot be played now.
3. A mob with a rule needs one when its list is not empty, and is played with none when its list is empty (Skinwalker with no enemy mob, Hex Parasite with no mob in play): `None` then. Its "when played" effect does nothing. A mob that must harm one of your own mobs because no other is listed (Hex Parasite) must still name one, as a printed "target" requires.

`play_card` checks, in this order, after "Card is not in hand" and "You do not control that card" (`:295-298`) and before the cell and the cost (`:306-317`), so a refused play changes nothing and spends nothing:

| Case | Answer |
|---|---|
| A target named for a card whose play takes none | `(False, "<card> takes no target", [])` |
| An action whose list is empty | `(False, "No legal target for <card>", [])` |
| A rule that needs a target, none named | `(False, "Pick a target for <card>", [])` |
| A named target not in the list | `(False, "<card> cannot target <target's name>", [])` (a player id names the avatar: "<card> cannot target <player name>") |

You may word a reason differently if the report lists every one, each under 8 words besides the names, with no engine word.

Design calls this brief makes, each reversible; say in the report where you changed one, and why (PLAN §3.6):

1. **"A target" reaches the opponent's mobs.** Today a "deal N" card hits only a column's front card or the avatar (`effects.py:80-90`). The set's own text uses "a target mob" for mob-only cards (Disfigure, Putrefy) and "target enemy mob" for enemy-only ones (Glistening Oil, Possession), so the bare "a target" is the wider word; Magic's and Hearthstone's burn reaches creatures and minions the same way; and `minecraft.md` §7.8 asks for battle-row mobs in that list. It stays the opponent's side, as today: your own side is never lit for a burn card. This makes the cheap burn removal too (Sonic Boom deals 5 for one redstone); MC-15 balances the decks against the new bot. The legacy bot keeps its old target for these cards (step 2), so bot play does not move with this call.
2. **"A target mob" and "any 1 mob" are either side's.** The text names no side where the set names one elsewhere. Wardens Warning on your own wounded mob feeds an Echo deck.
3. **An HP cap limits the target, as "target creature with toughness 2 or less" does**: a mob with more HP left is not listed, so the card is never spent on a mob it cannot affect (probe line 9).
4. **A mob card is never stranded for want of a target** (rule 3). An action is (rule 2).
5. **Piston Push** ("Destroy a Block.") takes a Block at the front of an enemy column: spells reach a grid only at a column's front, as every "deal N" card does (`minecraft.md` §2, line 27).
6. **Yawgmoth's Will** lists only actions that take no target, until MC-7 lets the replay carry one: its replay calls the card's hook with none (`phyrexia.py:195`), so a replayed TNT Blast would now do nothing.
7. **Ominous Bottle** ("Gain Redstone. Trial: deal 2.") asks for its target even when its trial is off, and then hits nothing: one rule for every card that deals damage to a target. The three Trial mobs always meet their trial, because each is itself a Trial permanent once in play (`tricky_trials.py:338-349`, `_has_trial` `:95-100`). Name it in the report for MC-8 (rendered text) and MC-9 (whose legal actions may list Ominous Bottle without a target when the trial is off).
8. **Wardens Warning's "wounded"** is not part of its rule: the code destroys any mob with 3 HP left or less (`tricky_trials.py:217-226`). Its text is MC-8's.

## Change

Do the steps in this order and commit each green step on its own. Steps 1, 3 and 4 leave bot-against-bot play byte-identical to the step before; step 2 is the one deliberate change to bot play, and the prototype below predicts it exactly.

Two notes on proof 3's digest. First, copy `hd/w5/_plan/mc5/bot_digest.py` and `first_diff.py` from the run's scratch folder (MC-2's script, as MC-3 and MC-4 ran it: 24 seeded games, each starter deck against the next in both seat orders, every event with ids renumbered). It must patch `uuid.uuid4` before anything imports `src`, so run it as a script, never after importing `src`. Second, PLAN §5 warns that every query builds an `Event` that draws an id. The digest renumbers ids, and MC-4 measured extra `get_power` calls changing none of these games, but Minecraft has a line that orders by raw id (T4's line 80; MC-9 traces it). So keep the bot path's queries as few as the prototype's: compute `target_choices` for a card only when it has a rule, and query toughness only for a rule with an HP cap.

### Step 0. Reproduce and record at the base (no commit)

Keep each output in your scratch folder.

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_mode_loop.py tests/server/test_action_result.py tests/server/test_client_state_snapshots.py tests/server/test_client_state_fixes.py tests/test_tool_paths.py`. Measured by the brief writer at `ce560a848`: `430 passed in 57.62s` (`hd/w5/_plan/mc5/step0_tests.base.txt`).
2. The probe `hd/w5/_plan/mc5/probe_targets.py` (copy it; it only reads; it runs at both ends). At `ce560a848` it printed (`probe_targets.base.txt`):
   ```
   1. Putrefy at the Bed: (True, 'Action resolved') | bed zone: BATTLEFIELD | Putrefy: GRAVEYARD | zombie: BATTLEFIELD
   2. Putrefy with no target: (True, 'Action resolved') | Putrefy: GRAVEYARD | zombie: BATTLEFIELD
   3. Putrefy with no mob in play: (True, 'Action resolved') | materials spent: {'wood': 8, 'iron': 8}
   3b. Putrefy at the enemy Zombie: (True, 'Action resolved') | zombie: GRAVEYARD
   4. Fog Roll at the enemy Zombie: (True, 'Action resolved') | enemy zombie keywords: ['climb']
   5. Fog Roll at the enemy Wall: (True, 'Action resolved') | wall keywords: ['climb']
   6. Disfigure at the enemy Zombie (named): (True, 'Action resolved') | zombie zone: GRAVEYARD damage: 3
   7. Disfigure, no target, a person's seat: (True, 'Action resolved') | prompt: Deal 3 damage to which target? | options: [('Cobblestone Wall', 'Mob'), ('D (Avatar)', 'Avatar · 20 life')]
   7b. TNT Blast, no target, a person's seat: options: [('Cobblestone Wall', 'Mob'), ('D (Avatar)', 'Avatar · 20 life')]
   8. Disfigure dropped on column 2: (True, 'Action resolved') | wall damage: 3 | zombie damage: 0
   9. Drag to the Dark at Iron Golem (4 HP left): (True, 'Action resolved') | golem: BATTLEFIELD | card: GRAVEYARD
   10. Scout New Biome: (True, 'Action resolved') | MC_EXPLORE_BIOME in the event log: 2 | biomes: ['Old Growth Forest', 'Hills', 'Cave']
   11. legacy bot plays (card, target, target is its own): [('Fog Roll', 'Cobblestone Wall', False)] | own zombie keywords: [] | wall keywords: ['climb']
   ```
   Lines 1-3 and 9 are the plan's break (a card spent for nothing), line 4 and 5 a grant on the wrong side, line 7 item 116 (no mob offered, every grid card "Mob"), line 8 the column a drop sends, line 10 item 118, line 11 item 115.
3. `PYTHONHASHSEED=0 PYTHONPATH=. python3 hd/w5/_plan/mc5/probe_bot_targets.py`: what the legacy bot aims at in the 24 digest games. At `ce560a848` (`probe_bot_targets.base.txt`): 36 targeted plays; the 28 by "enemy target" cards all hit a Bed, a front card or the avatar; the 8 by mob-only cards (Putrefy 2, Disfigure 1, Drag to the Dark 1, Wardens Warning 4) hit no mob, in the games of seeds 1003, 1007, 1008, 1011, 1015 and 1020. Three of the Wardens Warning plays named a card that was no longer a column's front: the bot computes its one target before its play loop (`minecraft_adapter.py:340`).
4. The digest, twice: `PYTHONHASHSEED=0 PYTHONPATH=. python3 <scratch>/bot_digest.py <scratch>/digest.base.jsonl`. The brief writer's two runs at `ce560a848`: `24 games, 538 turns, 9280 events`, `cmp` identical.
5. The Minecraft recording: `python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.base.json`.
6. `ruff check --select F --output-format concise src/engine/minecraft.py src/engine/minecraft_turn.py src/cards/minecraft/ src/ai/minecraft_adapter.py src/server/modes/mc.py tests/test_minecraft_effects.py tests/test_minecraft_tricky_trials.py tests/test_minecraft_tcg.py tests/ai/minecraft/puzzle_setup.py`. At `ce560a848`: `src/ai/minecraft_adapter.py:653:37: F821 Undefined name GameObject` and `tests/test_minecraft_tcg.py:1574:5: F841` (`ruff.base.txt`).
7. `git grep -n "target_column" HEAD -- src tests scripts frontend/src prompts .claude` and `git grep -n "mc\.play_card(" HEAD -- src scripts tests .claude prompts`: the callers steps 3 and 6 must keep working.

### Step 1. The target rules and `target_choices` (`minecraft.py`, the card files)

1. In `src/engine/minecraft.py`, near `column_target` (`:637`): the rule as data, the shared rules, the HP-left helper, and `target_choices(state, player_id, card) -> list[str] | None` (rules 1 to 3 above). Name the data shape first. A suggestion, to change if a better one appears: a frozen dataclass `TargetRule` with what it reaches (mobs, a column's front card, the avatar, a graveyard card), whose side (enemy, own, either), an HP cap, a required subtype or card type, and a short noun for the board's title. It must stay data that MC-8 can render as text and the wiki can print, so no free-form callable.
2. Every card in the table declares its rule as `card_def.mc_target`; no other card declares one. How it gets there is yours. One way that cannot miss a table-built card: the effect factories that read their target carry their rule (`damage_target`, `grant_keyword`, `_destroy_low_hp_mob`, `_possess_low_hp_mob`, `_wounded_destroy`, `_trial_reward` when it deals damage), and `make_mob` and `make_action` copy it onto the card; Disfigure passes its own rule to `damage_target`. Add the hook to the list in `alpha.py:9-25`.
3. `glistening_oil_convert` (`minecraft.py:551`) reads HP left through the helper.
4. `play_card` does not use any of it yet.

Tests (`tests/test_minecraft_targets.py`):

- **The census**: for each of the 39 names, `MINECRAFT_CARDS[name].mc_target` is the table's rule; every other card in `MINECRAFT_CARDS` has none. At the base it fails on the missing attribute.
- **What each rule lists**, one position per row of the table, built as `tests/test_minecraft_regressions.py:19-44` builds objects: the ids and their order. Include an enemy Zombie, your Zombie, an enemy Wall in front of an enemy Bed in one column, an empty enemy column, a damaged mob, a mob with a pump (`PT_MODIFICATION`), a Compleated mob and an action in your graveyard. For "an enemy target", the Wall is listed and the Bed behind it is not; the empty column adds nothing; the avatar is last. For Skinwalker with no enemy mob, `target_choices` is `None`; for Putrefy with no mob in play, `[]`.

Proof 3's digest after this step: byte-identical to the base.

### Step 2. The legacy bot names only a target its card allows (`minecraft_adapter.py`)

1. `_play_affordable_cards` (`:338-354`): delete the one target computed before the loop (`:340`). Before each play, `target = self._choose_target(state, player_id, card)`, passed as `target_id` (`:346`).
2. `_choose_target(state, player_id, card) -> str | None`:
   - `target_choices` is `None`: `None`.
   - The card's rule is "an enemy target": `self._preferred_target(state, opponent)` (`:384-389`), unchanged, computed now rather than once a loop. It is always in the list (a Bed or front card is a column's front; else the avatar).
   - Any other rule: keep the listed targets on the opponent's side, or on the bot's own side for "one of your mobs" (the bot never aims removal, damage or a steal at its own mob). Among mobs, the highest `mc._mob_attack_power`, the first in list order on a tie. Among graveyard cards, the highest printed power, the first on a tie. Among Blocks, the first. None kept: `None`.
3. `_choose_card_to_play`'s affordable pool (`:652-662`): leave out a card whose `target_choices` is a list and whose `_choose_target` is `None` (an action with nothing the bot would aim at, or a mob whose only targets are the bot's own). With no such card in hand the method is unchanged.
4. `:653`: the annotation names `GameObject`, which the module does not import (ruff F821). Import it with the module's other `src.engine.types` names, or drop the annotation.

The prototype: `hd/w5/_plan/mc5/digest_proto.py` makes exactly these changes in memory for the 24 games' cards (and has `play_card` refuse a mob-only card aimed at anything but such a mob, so a wrong pick would show). Its digest, twice (`digest.proto.run1.jsonl`, `cmp` identical with run 2): `24 games, 536 turns, 9082 events`, 18 of 24 games identical to the base. `first_diff.proto.txt`:

```
game 1003: first difference at event 87
   base: ["ZONE_CHANGE", "Putrefy", {"object_id": "#17", "from_zone_type": "HAND", "to_zone_type": "GRAVEYARD", ...}]
   head: ["OBJECT_DESTROYED", "Putrefy", {"object_id": "#13", "reason": "removal"}]
game 1007: first difference at event 252
   base: ["ZONE_CHANGE", "Wardens Warning", {...}]
   head: ["OBJECT_DESTROYED", "Wardens Warning", {"object_id": "#33", "reason": "mct_wounded"}]
game 1008: first difference at event 257   (Wardens Warning destroys #43)
game 1011: first difference at event 47
   base: ["MC_MATERIAL_SPEND", "Putrefy", {"player": "#1", "materials": {"wood": 1, "iron": 1}}]
   head: ["PHASE_END", null, {"phase": "minecraft_main", "player": "#1"}]
game 1015: first difference at event 197
   base: ["DAMAGE", "Disfigure", {"target": "#24", "amount": 3, "source": "#35", "is_combat": false}]
   head: ["DAMAGE", "Disfigure", {"target": "#34", "amount": 3, "source": "#35", "is_combat": false}]
game 1020: first difference at event 566   (Wardens Warning destroys #71)
18 of 24 games identical
```

Each first difference is where the base played a mob-only card at something that is not a mob: at the head it destroys or damages an enemy mob (five games), or, with no enemy mob in play, the bot does not play it (game 1011). Your head's digest after this step should be byte-identical to `digest.proto.run1.jsonl`. One known gap: the prototype read the HP left of the opponent's mobs only, while `target_choices` for Drag to the Dark and Wardens Warning also reads the bot's own, which draws more ids. MC-4 measured such extra draws changing none of these games, so a difference there is a finding: show its first event and explain it before you go on, as for any other difference.

Regression tests (`tests/test_minecraft_targets.py`), each calling `MinecraftAIAdapter()._play_affordable_cards` on a built position, as probe line 11 does:

- **The bot's Fog Roll goes on its own mob** (probe line 11's position: its Zombie, an enemy Wall, wood and stone for Fog Roll alone): its Zombie gets Climb and the Wall does not. At the base the Wall gets Climb.
- **The bot's Putrefy destroys the opponent's strongest mob**: two enemy mobs of different ATK and an enemy Bed; the stronger mob is destroyed. At the base the Bed is named and nothing is destroyed.
- **The bot keeps Putrefy when no enemy mob is in play**: only its own Zombie and an enemy Bed; Putrefy stays in hand and the bot's other affordable card is played. At the base Putrefy is spent on the Bed.

### Step 3. A play takes its target with it, and a wrong one is refused (`play_card`, `effects.py`, the two callers' column)

1. `play_card` (`:283-368`): the four checks of "The target rules", in that order, before the cell and the cost. Then the hooks run with the checked target, as today (`:329`, `:364`).
2. Delete `play_card`'s `target_column` parameter and `:300-304`, which turned a column into the opponent's front card in that column. Its two passers stop passing it: `minecraft_turn.py:208` and `modes/mc.py:81`. The client stops sending it with a play in step 6, and no other caller passes it (step 0.7's grep). `target_column` stays everywhere an attack or the avatar uses it.
3. `effects.damage_target` (`:80-130`): it hits the target the play named. With none (only Yawgmoth's Will's replay calls a hook without one, and its rule now lists no targeted action) it returns `[]`. Delete the prompt and what only it used: the `create_choice_and_resolve` import (`:14`), `_grid_option` (`:65-72`), `_avatar_option` (`:75-77`), the prompt branch (`:105-129`), and the docstring's sentences about it. Say in the docstring that the engine checks the target against the card's rule before the card is paid for. `tricky_trials.py`'s module docstring (`:25-29`) says the same in place of the prompt.
4. `_yawgmoths_will` (`phyrexia.py:182-196`): a comment that it replays a card without a target, so its rule lists only actions that take none, until MC-7.
5. The hooks keep their `None` guards (the replay path). Leave their other checks: the engine's list now makes them unreachable through a play, and MC-8 rewrites the effects as data.
6. `tests/ai/minecraft/puzzle_setup.py`, `_candidates` (`:508-536`): for each hand card that is not a grid card, one play with no target when `mc.target_choices` is `None`, else one play per listed target (a player id written as its seat ref, `_seat_ref`, `:408`), in place of today's every-permanent-and-avatar guess for actions and no-target-only for mobs (`:521-525`). Then `tests/ai/minecraft` must pass whole. If a position's `expect` or `avoid` stops being legal, follow PLAN §4.2 ("Puzzle files move with the change") and name it; the brief writer found none whose answer moves (no `expect` or `avoid` plays a card from the table, `puzzles.yaml:62-743`).
7. The tests this step moves are rewritten or deleted in the same commit ("Tests this unit changes").

Grep before deleting, as the rules below say: `git grep -n "_grid_option\|_avatar_option\|create_choice_and_resolve" HEAD -- src tests scripts .claude` and step 0.7's `target_column` grep.

Regression tests (`tests/test_minecraft_targets.py`), at the engine, through `mc.play_card` unless named:

- **Putrefy destroys a chosen mob** (the plan's test): an enemy Zombie named; it is in the graveyard. A guard: it passes at both ends (probe line 3b).
- **Putrefy aimed at a Bed is refused and spends nothing**: `(False, "Putrefy cannot target Bed", [])`, the Bed stands, Putrefy is in hand, the materials are as before. At the base: `(True, 'Action resolved')` and Putrefy is spent.
- **A play with no legal target is refused with a reason** (the plan's test): Putrefy with no mob in play answers `(False, "No legal target for Putrefy", [])` and spends nothing. At the base it is accepted and spends wood and iron.
- **Fog Roll grants only to your own mob** (the plan's test): at an enemy Zombie, refused, and the Zombie has no Climb; at your Zombie, accepted, and it has Climb. At the base the enemy Zombie gets Climb.
- **Disfigure targets a mob as printed**: at an enemy Wall, refused; at an enemy Zombie, 3 damage. At the base the Wall takes 3.
- **A "deal N" card may hit an enemy mob, and nothing on its own side**: TNT Blast's list in step 1's position, then TNT Blast at the enemy Zombie kills it, and at your own Zombie is refused. At the base your own Zombie takes 4.
- **A play that needs a target and names none is refused, and no prompt opens**: TNT Blast through `game.turn_manager.execute_action` for a person's seat, as `tests/test_minecraft_effects.py:54-59` plays it: `(False, "Pick a target for TNT Blast")` and `game.state.pending_choice is None`. At the base it answers `(True, 'Action resolved')` and opens the prompt.
- **A target named for a card that takes none is refused**: a Zombie played with a target. At the base it is accepted.
- **A mob with no legal target is played without one**: Skinwalker with no enemy mob in play, no target named: accepted, and nothing is copied. A guard: it passes at both ends.
- **Drag to the Dark cannot target a mob with more than 3 HP left**: an Iron Golem; refused, and the card is in hand. At the base it is spent (probe line 9).
- **A play carries no column**: through `execute_action`, a person's Disfigure sent with a `target_column` and no target answers "Pick a target for Disfigure", and the Wall in that column is untouched. At the base the action is accepted and the Wall takes 3 (probe line 8).

Proof 3's digest after this step: byte-identical to step 2's. The bot now names a listed target or none.

### Step 4. Scout New Biome writes its explore once (`effects.py`)

`explore_with_avatar_action` (`:204-218`) returns `[]` after a successful `mc.explore_biome`, which has emitted `MC_EXPLORE_BIOME` itself (`minecraft.py:456-460`); `play_card` re-emits whatever a hook returns (`:329-331`). Rewrite its docstring to say so. `play_card`'s returned events then hold no explore event; the event log holds one.

Regression test: **Scout New Biome emits one event** (the plan's test): after the play, `MC_EXPLORE_BIOME` appears once in `game.state.event_log` and the first biome is upgraded. At the base: twice (probe line 10).

Proof 3's digest: byte-identical to step 3's (Scout New Biome is in no starter deck).

### Step 5. The server tells the client each hand card's targets (`modes/mc.py`)

1. `client_fields` (`:141-186`): `mode_state["targets"]`, a map from each card in the viewer's hand whose `target_choices` is not `None` to that list. A card absent takes no target; an empty list means it cannot be played now. `{}` with no viewer. Read the viewer's hand from `game_state.zones.get(f"hand_{viewer_id}")`. Say it in the docstring, and that MC-9 replaces it with the legal-action list.
2. Nothing else in the file changes but step 3's `:81`.

Regression tests (`tests/test_minecraft_targets.py`). Drive a person's move as `tests/test_minecraft_server_answers.py:33-55` does (`new_match("minecraft")`, `wait_for_human_turn`, `session.handle_action(PlayerActionRequest(...))`; copy its small helper rather than import a test module's private name):

- **The client is told each hand card's targets**: with Putrefy, TNT Blast and a Zombie in the person's hand, an enemy Zombie and an enemy Wall, `session.get_client_state(person).mode_state["targets"]` maps Putrefy to the enemy Zombie (and the person's mobs, if any), TNT Blast to the enemy Zombie, the Wall and the bot's id, and leaves the Zombie card out. The bot's view holds none of the person's cards. At the base the key is missing.
- **A person's Putrefy with a named target destroys it** (`targets=[[zombie]]`): answer `(True, "Action resolved")`, the Zombie in the graveyard. A guard: it passes at both ends (`modes/mc.py:70` already reads `targets`).
- **A person's Putrefy at the Bed is refused with its reason, and no log line is written**: `(False, "Putrefy cannot target Bed")`, materials unchanged, `session._game_log` unchanged. At the base it answers success and Putrefy is spent.

### Step 6. The client picks the target on the board (MC frontend files)

1. `useMinecraftGame.ts`:
   - `MinecraftModeState` (`:14-19`) gains `targets: Record<string, string[]>`, with its meaning in the comment (absent: no target; empty: cannot be played now). `readMinecraftModeState` (`:22-30`) defaults it to `{}`.
   - `playCard` (`:165-171`) takes `(cardId, cell?, targetId?)` and sends `targets: [[targetId]]` when one is given, and no `targetColumn`. `sendMCAction` keeps `targetColumn` for the avatar attack.
2. `MCGameBoard.tsx`:
   - `onPlayCard`'s type (`:48`, and `PlayCard`, `:272`) takes `targetId?: string` in place of `targetColumn`.
   - One function starts every play: a grid card arms for a cell, as `resolveHandPlay` does now (`:615-622`); a card in `modeState.targets` with a non-empty list enters target mode (state: the card being played); any other card is played at once with no target. The inspector's Play (`resolveHandPlay`) and a drop on a column (`MCColumnZone`'s `onPlay`, `:315`, which sends the column today) both call it.
   - A card whose list is empty has no zone (`zonesFor`, `:526-529`), and its Play is disabled with the reason "No legal target" (`handleHandClick`'s `blockedReason`, `:634`).
   - In target mode, every listed id that the board draws is lit and clickable, titled "Target <name>": the opponent's mob tiles (`:744`), your mob tiles (`:901`), the opponent's grid cells (`OpponentGrid`, `:260-270`), and the opponent's name and HP in the header (`:699-701`) for the avatar. A click plays the card with that target and leaves target mode. Nothing else on the board plays it. The "Pick a column" line (`:719`) reads "Pick a target" while in target mode.
   - Escape, a second click on the card, End Turn (`:686-690`) and the turn passing (`:584-589`) leave target mode with nothing sent. Entering target mode clears a mob's or the avatar's column pick, and starting a column pick leaves target mode.
   - A listed id the board does not draw (a graveyard card) is not offered. No person can hold Reanimate or Yawgmoth's Will: a match deals starter decks only (`src/server/routes/match.py:406`). Name it in the report for MC-7.
   - Add no word at rest (PLAN §3.2 rules 5 and 6). "Pick a target" and the titles show only while picking. The board is over its word budget today, and MC-13 brings it down with the kit.
   - Mount no new kit part: a refused play shows its reason through the kit's `RefusalNote`, already mounted by End Turn (`:855`), and a disabled Play shows its reason in the inspector as today.
3. `MCGameView.tsx`: nothing, unless a type needs a line (`onPlayCard={playCard}`, `:278`).

Vitest regression tests:

- `MCGameBoard.test.tsx` (the board fixture `baseState`, `:57-82`, and `renderBoard`, `:210`; give the state's `mode_state` a `targets` map):
  - **Putrefy's Play lights its targets and sends the one clicked**: Putrefy in hand with `targets: { 'c-putrefy': ['z-enemy', 'z-mine'] }`. Click the card, then Play: `onPlayCard` is not called, and both Zombie tiles carry the title "Target Zombie"; the opponent's header does not. Click the enemy Zombie: `onPlayCard` is called once, with `('c-putrefy', undefined, 'z-enemy')`. At the base Play calls `onPlayCard('c-putrefy')` at once.
  - **A "deal N" card lights the front card and the avatar**: TNT Blast with `['c-wall', 'bob']`, the Wall in bob's front row: its cell and bob's name are lit; a click on bob's name sends `('c-tnt', undefined, 'bob')`.
  - **A card with no legal target cannot be played**: Putrefy with `[]`: its Play is disabled with the reason "No legal target", and it has no drop zone.
  - **Escape backs out**: in target mode, Escape leaves it, nothing is sent, and no tile is lit.
  - **A drop on a column**: Putrefy dropped on column 2 enters target mode and sends nothing; a Zombie dropped there is played as `('c-zombie')` with no column. At the base both send the column.
  - The existing "leaves no zone lit after a mob is played from the card dialog" (`:289-298`) keeps passing as it is.
- `useMinecraftGame.test.ts`:
  - **A play sends its target**: `playCard('c', undefined, 't')` makes one `submitAction` whose body has `targets: [['t']]` and no `target_column`.
  - `reads mode_state, with empty maps for the keys a state lacks` (`:101-107`) now expects `targets: {}` beside `avatar: {}`.

### Step 7. The rules sheet and the Ultra prompt

1. `frontend/src/data/rulesSheets/minecraft.md`: a short "Targets" section in the sheet's plain style: a card that names a target asks for it before it is played, and the board lights what it may pick; "a target" means an enemy mob, the front card of an enemy column, or the enemy avatar; a card with no legal target cannot be played (a mob is played without one). At most 60 words.
2. `prompts/ultra_ai/minecraft.md:61`: `MC_PLAY_CARD` takes `targets:[["<id>"]]` for a card that takes a target; `mode_state.targets[card_id]` lists the ids it may target now, an empty list means it cannot be played, and a card absent from the map takes none. A wrong or missing target refuses the play with its reason.
3. `tests/test_tool_paths.py` must stay green: name no new path.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # | Item | Found by | Step |
|---|---|---|---|
| §3.1 (the plan's row) | Putrefy and 14 other targeted cards spend their cost and do nothing (`minecraft.md` §6 break 1; `minecraft.play.md` break 3) | reader's note, play note | 1, 3, 5, 6 |
| §4.9 115 | The Minecraft bot names a target for every card (`minecraft_adapter.py:338-389`): its Fog Roll or Bloodmoon Ritual targets an enemy card or the opponent | MC-2 | 2 (the legacy bot; MC-11 for the new bot) |
| §4.9 116 | Disfigure hits only a frontmost card; every grid card reads "Mob" | MC-2 | 1, 3 (the prompt is deleted; see "Scope") |
| §4.9 118 | `MC_EXPLORE_BIOME` is emitted twice (`effects.py:204`) | MC-2 | 4 |
| §4.11 (T4's row) | A Linux or flake cause left in a Minecraft file | T4 | none: T4 found none (its report, lines 80 and 204) |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. Each is a command and what its output must show.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2, "A test that fails at the base"). Python: `git diff <base>..HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py src/cards/minecraft src/ai/minecraft_adapter.py src/server/modes/mc.py | git apply -R`, run `tests/test_minecraft_targets.py`, then `git checkout --` those paths, and confirm `git status --short` prints nothing. Every new test fails for its own reason, except the three guards named above (Putrefy at a chosen mob, a person's Putrefy with a named target, Skinwalker with no target), which pass at both ends; tests that call `target_choices` fail at the base on the missing name, which is expected; say so. Client: the same with `frontend/src/hooks/useMinecraftGame.ts frontend/src/components/game/MCGameBoard.tsx`, running the two test files. Paste both runs.
2. **Tests.** Step 0.1's command at your head: every base id passes, but the ids this brief deletes and the recording test (see "Recordings"), plus your new ids.
3. **Bot play.** After step 1: the digest `cmp`-identical to the base. After step 2: `cmp`-identical to `hd/w5/_plan/mc5/digest.proto.run1.jsonl` (or every difference from it shown and explained, as step 2 says), and `python3 <scratch>/first_diff.py <scratch>/digest.base.jsonl <scratch>/digest.head.jsonl` prints the six games of step 2 and `18 of 24 games identical`. After steps 3 and 4: identical to step 2's. Paste the totals and the `first_diff` output.
4. **The probe** at your head (`probe_targets.py`): line 1 `(False, 'Putrefy cannot target Bed')` with Putrefy in hand; line 2 `(False, 'Pick a target for Putrefy')`; line 3 `(False, 'No legal target for Putrefy')` with no material spent; line 3b unchanged; lines 4 and 5 refused, with no keyword granted; line 6 unchanged; lines 7 and 7b refused with "Pick a target for …" and no prompt (`prompt: None`); line 8 the `TypeError` of the deleted parameter; line 9 refused with the card in hand; line 10 one event; line 11 `[('Fog Roll', 'Zombie', True)]`, its own Zombie with Climb and the Wall with none. Paste it beside the base's. Your reasons' wording may differ if the report lists them.
5. **Searches**, each with the output named:
   - `git grep -n "_grid_option\|_avatar_option\|create_choice_and_resolve" HEAD -- src/cards/minecraft src/engine/minecraft.py tests/test_minecraft_*.py`: no output.
   - `git grep -n "target_column" HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py src/server/modes/mc.py`: only the attack and avatar lines (`avatar_attack`, `_resolve_attack_target`, `auto_blockers`, `_column_from_raw`, `declare_attackers`, `resolve_combat`, the avatar and attack branches of `execute_action` and of `handle_action`).
   - `git grep -n "onPlayCard(cardId, undefined, col)\|targetColumn })" HEAD -- frontend/src`: no output.
   - `git grep -n "optional .target_id." HEAD -- prompts/ultra_ai/minecraft.md`: no output.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
6. **Lint.** Step 0.6's command plus `tests/test_minecraft_targets.py`: no finding the base did not have, and the F821 at `minecraft_adapter.py:653` is gone.
7. **Imports and the client.** `python3 -c "import src.server.main"` exits 0. From `frontend/`: `npx tsc --noEmit` exits 0, which also checks `SpectatorGameBody.tsx` and `ReplayView.tsx` against the board's props; the MC vitest files pass; the build (`tsc && vite build` with the scratch config below) exits 0.
8. **suite_diff** (PLAN §2.1) against the wave's base files. The differences are: your new ids, all passed; the ids "Tests this unit changes" deletes, as MISSING; the recording test, passed → failure, changed on purpose. The rewritten tests keep their ids and pass at both ends. Any other changed id is a defect, or flaky by the rerun rule.

## Tests this unit changes

Each in a Minecraft-track file this brief gives you; name every one in the report with its reason.

- `tests/test_minecraft_effects.py` (MC-2's tests of the prompt this unit deletes). Deleted, 12 ids: `test_human_is_asked_and_the_wall_waits_for_the_answer[TNT Blast-4]`, `[Disfigure-3]`, `[Voltage Surge-2]`, `[Wither Skull-3]`; `test_human_hits_the_avatar_at_once_when_the_grid_is_empty[Disfigure-3]`, `[Breeze Charge-2]`; `test_bot_seat_hits_the_first_frontmost_card[TNT Blast-4]`, `[Disfigure-3]`, `[Voltage Surge-2]`, `[Wither Skull-3]`, `[Breeze Charge-2]`; `test_the_prompt_reaches_only_the_human_client`. Name the new test that covers each (a play with no target is refused and opens no prompt; a "deal N" card hits the named target; the bot names its target). Rewritten under its id: `test_tnt_blast_on_the_chosen_wall_destroys_it`, which names the Wall with the play. Rewrite the module docstring (`:1-11`) to what is true.
- `tests/test_minecraft_tricky_trials.py::test_mct_damage_target_emits_pending_choice_when_target_id_omitted` (`:141-188`, with its section comment at `:138`): deleted, the prompt is gone; covered by the refusal test. `::test_mct_damage_target_short_circuits_when_no_opponent` and `::test_mct_damage_target_uses_preresolved_target_id_without_choice` should pass unchanged (a hook with no target returns `[]`); if either fails, say why.
- `tests/test_minecraft_tcg.py::test_phyrexian_glistening_oil_rejects_high_hp_mob` (`:1220-1241`) asserts the wasted play is accepted (`assert ok`, `:1239`); rewritten under its id: refused with its reason, the Iron Golem still the owner's, Glistening Oil still in hand. `::test_horror_drag_to_the_dark_only_kills_low_hp` (`:1659-1693`): its second half (Drag at an Iron Golem, `assert ok` at `:1692`) rewritten the same way.
- `frontend/src/hooks/useMinecraftGame.test.ts`, `reads mode_state, with empty maps for the keys a state lacks`: expects `targets: {}` too.

Any other test whose outcome changes at your head: find the cause, and name it in the report.

## What must not change

- Every rule but targeting: what each effect does to a legal target (Putrefy destroys, Fog Roll grants, a "deal N" card deals N, TNT Blast destroys a Block it hits), costs, the day discount, columns and the front card, combat, mining, the Bed, oil.
- The legacy bot's choices, but the target it names and the mob-only cards it now keeps when it has nothing to aim them at (proof 3).
- What the server sends, but `mode_state.targets`.
- What the client sends, but `targets` with a targeted play and no `target_column` with any play.
- Every other mode, and every file under "Do not touch".
- Words on screen at rest: none added.

## Recordings

`tests/fixtures/client_state/minecraft.json.gz` records one seeded game: a scripted human (the builder deck) against the bot (the raider deck), both viewers at every decision point (`tests/server/snapshot_recorder.py:391-411`; the decks are the match route's defaults, `routes/match.py:406-407`). The human plays each hand card with no target; the builder deck holds no card from the table, so none is refused. The bot's one card from the table, TNT Blast, keeps its target (step 2). So the guess is: the game is the same, and every snapshot gains `mode_state.targets`, `{}` for the human and TNT Blast's list in the bot's view while it holds one. Record at your head to scratch (`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.head.json`) and diff it with step 0.5's file, every path. Name each difference with its cause, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` as changed on purpose. If the game itself differs, explain it before you go on (PLAN §5's id row is the first suspect). Do not commit a recording: the wave's integration re-records on the merged head (PLAN §4.2). No Minecraft corpus exists yet (MC-13 adds its walk), so there is nothing to re-walk.

## Rules every wave-5 unit follows

- **Base.** `ce560a848` (wave 4 merged with its closing, on `hd-bots`). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Leave no re-export or alias of a deleted name or parameter.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, ladder, server or long-lived process. The 24-game digest and the probes take about a second each and are allowed. Never stop a process by pattern. `scripts/ci_quick.sh` is not a proof (PLAN §4.2, "Proof words"); suite_diff is.
- **The client.** Link `frontend/node_modules` to hd-bots' packages, and never commit the link. Run vitest from `frontend/` with a config in your scratch folder: a `.mts` file that spreads `frontend/vitest.config.ts` and sets `root` to your worktree's `frontend/` and `cacheDir` to your scratch folder (MC-4's are `hd/w4/MC-4/vitest.mc4.config.mts` and `vite.mc4.config.mts` in the run's scratch folder; change their paths). Run it as `NODE_PATH=$PWD/node_modules npx vitest run --config <scratch>/vitest.mc5.config.mts <files>`. Build the same way with `vite.config.ts` and `--outDir` in your scratch folder. If you cap workers, pass `--minWorkers` with `--maxWorkers`. Check that `hd-bots/frontend/node_modules/.vite` keeps its times.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`), shown with proof 1's method. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name or a parameter.** First grep for it in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py <base.xml> after.xml --direct <base_direct.txt> after_direct.txt`. Rerun each differing id twice at the base and twice at your head; an id that changes between runs of one commit is flaky, is listed, and does not count. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. `tests/ai/core/test_bench.py::test_the_same_run_twice_gives_the_same_json_but_for_timing` has flaked under load before (T3 holds it). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, outputs, XML and recordings in your scratch folder (`hd/w5/MC-5/`; the run's prompt gives its full path), and name them relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output. Put the base run beside the head run for every regression test.
- Step 0's outputs: the test count, the probe, the bot-target probe's totals, the digest totals, the ruff lines, the greps.
- The rules as built: the rule's data shape, `target_choices`' signature and docstring quoted, each of the table's rules as declared, and how each card gets its rule.
- Every refusal reason this unit adds, in a table with the case that gives it.
- The design calls above as built, and any you changed, with the evidence.
- The digest after each step (`cmp`), and `first_diff.py`'s output after step 2, with totals.
- Every test id added, rewritten or deleted, with the reason and the test that covers a deleted one; every test id whose outcome changed, with the reason. Every recording difference, with its cause and step.
- Any puzzle position whose legal list or answer moved, and what you changed in `puzzle_setup.py` or `puzzles.yaml`.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these if they still hold:
  - (MC-7) Yawgmoth's Will replays a card without its target, so it lists only actions that take none; the board does not draw a graveyard target (no person can hold Reanimate or Yawgmoth's Will in a match).
  - (MC-7) Hex Parasite destroys where its text says "deal 2" (`phyrexia.py:351-353`, `_destroy_mob`).
  - (MC-8) Ominous Bottle asks for its target even when its trial is off; Wardens Warning's "wounded" is in its text and not in its rule; thirteen cards of the "enemy target" rule print "Deal N." (seven) or a placeholder ("Echo payoff.", "Raid pressure.", "Trial payoff.", six), and Ominous Bottle "Trial: deal 2.", where MC-8 renders "Deal N to a target."
  - (MC-9) `mode_state.targets` is the precursor of the legal-action list; a play's legal targets are `target_choices`.
  - (MC-15) A "deal N to a target" card now reaches the opponent's mobs, which makes the cheap burn removal too (Sonic Boom, Raid the Bed, Lava Bucket, Dragon Breath); retune against the new bot.
