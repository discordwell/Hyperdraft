# MC-6: Minecraft: tokens and gear do what they print, Hex Parasite deals 2, and every "deal N" card names its target

Wave 6, an early unit: cut from `hd-bots` at `910384974`, the wave's base. Needs MC-5 (wave 5, merged there). MC-9 (∥) is a late unit: it is cut from the wave's branch after every early unit, this one included, has merged there (the checker, 2026-12-15), so it builds on your head; the two file lists are disjoint, and you need nothing of MC-9's. Later units that build on it: MC-7 (wave 7, the Phyrexia honesty pass), MC-8 (wave 8, rules text rendered from the effects), MC-10 (wave 7, the combat model, which must model siege as this unit leaves it), MC-15 (wave 11, the retune). Plan: `docs/draft-door/PLAN.md` §4.7, Minecraft table, row MC-6; §4.14 items 12 and 45; §3.1, the Minecraft row; §3.6. Brief written 2026-12-15. Every line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed and for "normal mechanics": a card does what it prints (PLAN §3.6). In Minecraft today several printed words do nothing, and a few cards do more than they print:

- A token's printed keywords and deathrattle are lost. Creeper Ambush (Raider, a served deck) prints "Summon a 4/1 Creeper token (deathrattle: deal 3 to its column)"; the token dies and deals nothing. Evoker's Vex and Phantom Flock's Phantoms print Aerial and have none; The Cave Calls' Cave Crawler prints Climb and has none.
- A weapon's Siege and Infect do nothing when the avatar attacks with it: Netherite Axe (Bastion Raid, served) and Piston Hammer never destroy a Block; Phyrexian Sword puts no oil counter on the avatar it hits.
- Armor that prints Aerial or Climb (Elytra, Glistening Cloak, Wraith Cloak, Skin of the Mimicer, Elytra Wings) does nothing with it.
- Alex's Scout (Builder, Miner, Raider, served) prints "Worker. Haste — can act the turn she's played." and cannot mine the turn she is played.
- Hex Parasite prints "deal 2 damage to any 1 mob" and destroys the mob.
- Wardens Warning (Deep Dark Echo, served) prints "Destroy wounded mob with 3 or less remaining HP." and destroys a mob that was never hit.
- Thirteen cards that MC-5 aimed at "a target" print "Deal 2." or a placeholder ("Trial payoff.", "Echo payoff.", "Raid pressure."), so a person cannot tell that they may hit a mob, a front card or the avatar.
- Found by the brief writer: a Ravager's Siege (Raider, served) destroys two Blocks in one swing when its damage kills the first: the Block behind it is destroyed too.

What a player sees when it is done:

| | At the base (probe, step 0) | After MC-6 |
|---|---|---|
| Creeper Ambush's token dies after attacking a column | nothing | 3 damage to the front of the column it attacked, as the Creeper card does |
| Evoker, Phantom Flock, The Cave Calls | tokens with no keyword | Vex and Phantoms Aerial, Cave Crawler Climb |
| The avatar hits a Block with Netherite Axe or Piston Hammer | damage only (a Cobblestone Wall survives Piston Hammer's 5) | the Block it hit is destroyed; the card says Siege |
| The avatar hits the opponent with Phyrexian Sword | 5 damage, 0 oil | 5 damage and 5 oil counters (see design call 4) |
| Armor printing Aerial or Climb | nothing | the avatar's attack has that keyword; the card says so |
| Alex's Scout, played, then sent to mine | "Worker is not ready" | mines |
| Hex Parasite at a 3-toughness mob | the mob is destroyed | the mob takes 2 and lives |
| Wardens Warning | lists any mob with 3 HP left or less | lists only a wounded one (damage marked) with 3 HP left or less |
| Sonic Boom and the twelve others | "Deal 5." or a placeholder | "Deal 5 to a target." (a mob's text says when it deals it) |
| A Ravager kills the front Block of a column | the Block behind it is destroyed too | only the Block it hit; the one behind stands |

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.3 (an action's target is a field of the action); §2.1 (the proof rule); §3.1, the Minecraft row; §3.2 rules 1 to 4 (text); §3.6 (normal mechanics; design calls are the builder's, on evidence, reported); §4.2 ("Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof greps"); §4.3, the rows for `src/engine/pipeline/**` (this unit holds `handlers/zone.py`; HS-7b holds `handlers/misc.py`), `tests/server/snapshot_recorder.py`, the fixtures; §4.7 rows MC-5 to MC-15; §4.14 items 12 and 45.
- `docs/draft-door/games/minecraft.md`: §2 (the Bed, digging a column, Infect, lines 24-41), §5 item 9 (lines 128-134: "Keywords nothing reads"), §7 unit 9 (line 189: this unit's seed). Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/minecraft.play.md`: break 8 (card text, lines 62-67).
- Reports: `wave-5/reports/MC-5.md` whole (the target rules as built, its design calls, "Breaks for other units"); `wave-5/reports/INTEGRATION.md`, the Minecraft intake (lines 243-250). `wave-4/reports/MC-4.md` for how a Minecraft refusal reads.
- The code at `910384974`:
  - `src/engine/minecraft.py`: `mine_biome` (`:381-438`, the sick check `:409-410`), `avatar_hit` and `avatar_armor` (`:466-484`), `avatar_attack` (`:487-518`), `_apply_infect` (`:524-542`), `mc_keywords_of` (`:626-635`), `column_target` (`:638-670`), `TargetRule` and the rule constants (`:705-732`), `target_choices` (`:749-772`), `_reached` (`:791-806`), `attacker_refusal` (`:894-909`), `resolve_combat` (`:1237-1354`, its Siege branch `:1325-1336`), the deathrattle in `register_minecraft_system_interceptors` (`:1392-1410`), `make_minecraft_token` (`:1448-1461`).
  - `src/engine/pipeline/handlers/zone.py`: `_keyword_abilities`, `_created_abilities` and `_token_spec` (`:19-55`), `_handle_create_token` (`:680-806`; the token object `:771-782`).
  - `src/cards/minecraft/effects.py` whole (158 lines): `damage_target` (`:61-81`), `summon_token` (`:102-111`).
  - `src/cards/minecraft/alpha.py`: the hook list (`:9-28`), `_attach` (`:63-70`), `make_mob` and `make_tool` (`:73-185`), `_on_death_column_blast` (`:428-441`), Alex's Scout (`:480-482`), Creeper (`:517-519`), Ravager (`:540-544`), Elytra (`:660-662`), Creeper Ambush (`:676-678`).
  - `src/cards/minecraft/horror.py`: Evoker (`:327-331`), Wraith Cloak (`:428-430`), Skin of the Mimicer (`:434-436`), Skinwalker Trick (`:471-476`), Phantom Flock (`:480-487`), The Cave Calls (`:488-493`).
  - `src/cards/minecraft/phyrexia.py`: `_destroy_mob` (`:151-158`), Hex Parasite (`:358-360`), Phyrexian Sword (`:501-503`), Glistening Cloak (`:507-509`), Disfigure (`:547`, the model: `damage_target(3, rule=mc.ANY_MOB)`).
  - `src/cards/minecraft/tricky_trials.py`: `_trial_reward` (`:113-124`), `_echo_gain` (`:151-168`), `_wounded_destroy` (`:215-224`), the Trial mob table (`:336-348`, its text `:348`), Redstone Spark, Copper Oxidation, Chain Reaction (`:476-480`), the Pulse gear table (`:486-492`, Piston Hammer `:489`), the Echo mob table (`:511-520`, its text `:520`), Sonic Boom (`:523`), Wardens Warning (`:528`), the Raid mob table (`:545-565`, Wither Raider `:551`, its text `:562`), Lava Bucket (`:593`), the Raid gear table (`:601-606`, Netherite Axe `:604`), Ender Pearl Toss (`:650`), Dragon Breath (`:653`), the Voyage gear table (`:658-666`, Elytra Wings `:661`).
  - `prompts/ultra_ai/minecraft.md`: "Pending choice flow" (`:69-76`), the turn loop's step 2 (`:82`).
  - Tests: `tests/test_minecraft_targets.py` (the rule census `:58-80`, `test_what_each_rule_lists_and_in_what_order` `:120`); `tests/test_minecraft_tcg.py::test_minecraft_siege_destroys_block_after_damage` (`:568-596`); `tests/test_minecraft_interceptors.py:88-104`; `tests/test_minecraft_tricky_trials.py:152-155`; `tests/test_minecraft_regressions.py:19-44` and `tests/test_minecraft_fair_blocking.py:31-62` (how positions are built).

## Files you own

From the plan's row:

- `src/engine/minecraft.py`.
- `src/engine/pipeline/handlers/zone.py`: `_handle_create_token` only (a token spec's optional `card_def`, step 5). Nothing else in it.
- `src/cards/minecraft/*.py`: `alpha.py`, `effects.py`, `horror.py`, `phyrexia.py`, `tricky_trials.py`.
- `prompts/ultra_ai/minecraft.md`: the "Pending choice flow" section and the turn loop's step 2 only. Its `mode_state` lines (`:44-47`) and `MC_PLAY_CARD` row (`:61`) stay as they are: MC-9, cut after you merge, changes `mode_state` and rewrites them.
- `tests/test_minecraft_interceptors.py` (the comments at `:95-102`) and `tests/test_minecraft_tricky_trials.py` (the docstring at `:153-155`).
- New: `tests/test_minecraft_tokens_and_gear.py`.

Added by this brief (see "Scope against the plan's row"): `tests/test_minecraft_targets.py` (the Wardens Warning lines of the census and of the rule-list test), `tests/test_minecraft_tcg.py` (only a test this unit's change flips; none is expected, see step 4).

Your report: `docs/draft-door/wave-6/reports/MC-6.md`.

## Scope against the plan's row

- **`tests/test_minecraft_targets.py`.** Wardens Warning's rule follows its text (the row), and MC-5's census pins its rule as `TargetRule(("mob",), side="either", max_hp=3)` (`:64`, `:75`), so the census must change with it. No other wave-6 unit lists the file. MC-9, cut after you merge, deletes `mode_state.targets` and with it that file's `test_the_client_is_told_each_hand_cards_targets` (`:440-460`), which it replaces. Do not touch that test.
- **A Ravager's Siege.** Not in the row; found by the brief writer while reading the Siege branch this unit must give the avatar (`probe_siege.py`, step 0). A player meets it: the Raider bot's Ravager digs two layers of a Bed's column a swing. The fix is one rule for Siege, in `resolve_combat` and in `avatar_attack`, in a file this unit owns (step 4). If you judge it is not a fault, say why in the report and leave both mob paths as they are.
- **Gear texts.** §7.9 reads "Armor keywords either do something stated or are removed", and three gear cards print only a placeholder ("Copper/Redstone gear.", "Raid gear.", "Voyage gear."). Each card whose keyword this unit makes work states it, in the form the set already uses ("Avatar attack deals 5. Infect."). The placeholder of every other gear card stays MC-8's.
- **The thirteen texts and the six mobs.** A mob's placeholder stood for its whole play hook, so its new text names everything the hook does (Breeze's Redstone, the draws), not only the damage. Every other placeholder text in the set stays MC-8's.
- **Not yours:** Ominous Bottle's target with its trial off and its text (MC-8, §4.13); Yawgmoth's Will's replay and the rest of the Phyrexia pass (MC-7); the board (MC-9 this wave, then MC-13); `src/ai/minecraft_adapter.py` (MC-9 holds its one tie line this wave; MC-12 deletes it); `tests/ai/minecraft/*` (MC-9's this wave).

## Do not touch

- `src/engine/minecraft_turn.py`, `src/server/modes/mc.py`, every Minecraft frontend file, `src/engine/minecraft_legal_actions.py`, `src/ai/minecraft/*`, `tests/ai/minecraft/*`, `tests/test_minecraft_legal*.py` (MC-9's).
- `src/engine/pipeline/handlers/misc.py` (HS-7b's), the rest of `handlers/zone.py`, `src/engine/types.py` (no unit edits it), `src/engine/mode_adapter.py` (PKM-7's), `src/engine/game.py`.
- `tests/server/**` and `tests/fixtures/**`: never commit a recording.
- `docs/**` other than your report; `CLAUDE.md`.

## Change

Do the steps in this order and commit each green step on its own. Each step names what it changes in bot-against-bot play; proof 3's digest checks it.

### Step 0. Reproduce at the base (no commit)

Keep each output in your scratch folder (`hd/w6/MC-6/`).

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/test_tool_paths.py`. Keep the count.
2. The probe. Copy `hd/w6/_plan/mc/probe_mc6.py` from the run's scratch folder and run it from your worktree root (`PYTHONHASHSEED=0 PYTHONPATH=. python3 <copy>`). The brief writer's run at `910384974` (`probe_mc6.base.txt`):
   ```
   1. Hex Parasite at Villager Mason (toughness 3 ): (True, 'Card played') | mason: GRAVEYARD damage 0
   2. Phantom Flock -> Phantom ×2, keywords [] | The Cave Calls -> Cave Crawler, keywords []
   2. Skinwalker Trick -> Skinwalker Husk, keywords [], subtypes Horror, Hostile, Mob, Stalker
   2. Creeper Ambush -> Creeper, keywords [], no card_def | Evoker -> Vex, keywords []
   3. Creeper token killed in combat: non-combat damage from it: 0 | wall damage 0
   3b. Creeper card killed in combat: wall damage 3 (its printed deathrattle, for comparison)
   4. Elytra, Glistening Cloak, Wraith Cloak, Skin of the Mimicer, Elytra Wings: the avatar's hit lands on the Cobblestone Wall in front of a Crafting Table
   5. Piston Hammer ['siege'] | Wall after the hit: BATTLEFIELD damage 5 toughness 6
   5. Netherite Axe ['siege'] | Wall after the hit: GRAVEYARD damage 6 toughness 6   (killed by damage, not by Siege)
   5. Phyrexian Sword into an empty column: life 15 oil 0
   6. Alex's Scout played, then mines: (False, 'Worker is not ready')
   7. Wardens Warning's list with an unwounded 1/2 enemy: ["Steve's Helper"] damage 0
   8. the texts of the thirteen, Ominous Bottle and Raid the Bed, each with its rule
   ```
   Skinwalker Trick prints "(Stalker)", which is a subtype its token has: expect no change for it, and say so in the report after you check its text.
3. `probe_siege.py` (same folder; it imports `probe_mc6.py` from beside it): a Ravager (4 ATK) at a column with Oak Planks (3) in front of a Cobblestone Wall (6), unblocked. At `910384974`: `after: front GRAVEYARD back GRAVEYARD back damage 0`.
4. The bot digest, twice, into `digest.base.jsonl`. MC-5's script was lost with the old scratch folder, so write it (keep it in scratch; it is not committed): 24 games, seeds 1000 to 1023, game `k` plays starter deck `k // 2` (in `MINECRAFT_STARTER_DECKS` order) against deck `k // 2 + 1` (mod 12), in the seat order `k % 2` gives; both seats the legacy bot (`MinecraftAIAdapter()`, one per seat behind a dispatcher with `take_turn` and `choose_blockers`, as `scripts/play/minecraft_capability_test.py:268-284` builds it); `state.rng_seed = seed`, the global `random` seeded 1, `uuid4` replaced by a seeded stream before anything imports `src` (so run it as a script); `start_game`, then `run_turn` to the end or turn 60; one JSON line per game with every event (type, the source's name, the payload) and ids renumbered by `src.ai.core.fork.renumber`. Two runs must be `cmp`-identical. Write a `first_diff.py` that prints, per game, the first differing event of two digests and the count of identical games.
5. Record Minecraft to scratch: `python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.base.json`.
6. `ruff check --select F --output-format concise src/engine/minecraft.py src/engine/pipeline/handlers/zone.py src/cards/minecraft/ tests/test_minecraft_targets.py tests/test_minecraft_interceptors.py tests/test_minecraft_tricky_trials.py`. Keep the findings.
7. Starter decks that hold this unit's cards (read at `910384974`): Creeper Ambush (raider), Ravager (raider), Netherite Axe (bastion_raid), Alex's Scout (builder, miner, raider), Wardens Warning (deep_dark_echo), Redstone Spark (copper_pulse), Sonic Boom, Echo Warden (deep_dark_echo), Lava Bucket, Wither Raider (bastion_raid), Dragon Breath (end_voyage), Breeze, Ominous Captain, Chamber Champion (trial_chambers). None holds Hex Parasite, Evoker, Phantom Flock, The Cave Calls, Skinwalker Trick, Piston Hammer, Phyrexian Sword or any armor named here. Check it again with a script and keep the output.

### Step 1. Hex Parasite deals 2 (`phyrexia.py`)

Hex Parasite's play hook becomes `damage_target(2, rule=mc.ANY_MOB)`, as Disfigure's is (`:547`). Its rule stays `ANY_MOB` (MC-5's census). `_destroy_mob` keeps its other callers (Putrefy, Herobrine). Text unchanged: it already says "deal 2 damage to any 1 mob".

Regression test (`tests/test_minecraft_tokens_and_gear.py`): **Hex Parasite deals 2 to a 3-toughness mob, which lives** (the plan's test): Villager Mason (1/3) named as the target; after the play it is on the battlefield with 2 damage. At the base it is in the graveyard.

Digest: unchanged (no starter deck holds Hex Parasite).

### Step 2. The thirteen texts name their target (`tricky_trials.py`)

1. The seven actions: Redstone Spark, Copper Oxidation, Chain Reaction, Sonic Boom, Lava Bucket, Ender Pearl Toss, Dragon Breath print "Deal N to a target." with their own N (2, 3, 5, 5, 4, 3, 6).
2. The six mobs whose placeholder stood for a play that deals damage to a target. Each gets its own text, in place of the shared placeholder of its table, saying everything its hooks do, with "deal N to a target" in it. Read each hook before you write it. What the brief writer read:
   - Breeze ("Trial payoff.", `_trial_reward({"redstone": 1}, damage=2)`, Ranged): gain 1 Redstone; with a Trial, deal 2. A Trial mob is a Trial permanent once in play (`_has_trial`, MC-5), so the condition always holds: "When played, gain 1 Redstone and deal 2 to a target."
   - Ominous Captain (`draw=1, damage=2`) and Chamber Champion (`draw=1, damage=3`): "When played, draw a card and deal N to a target."
   - Echo Warden and Ancient City Warden ("Echo payoff.", `damage_target(5)` and `_echo_gain(draw=1)`, which draws when any mob dies): "When played, deal 5 to a target. Whenever a mob dies, draw a card."
   - Wither Raider ("Raid pressure.", `damage_target(2)`): "When played, deal 2 to a target."
   The other mobs of those three tables keep their placeholder (MC-8). Printed keywords (Breeze's Ranged) are not added to the text here: how a face shows keywords is MC-8's and MC-13's.
3. Leave Ominous Bottle ("Gain Redstone. Trial: deal 2.", MC-8) and Raid the Bed ("Deal 5 to target.", which already names its target) as they are.

Test (`tests/test_minecraft_tokens_and_gear.py`): **each enemy-target card names its target**: for each of the thirteen, the text holds "deal N to a target" (any case) with the N its hook deals (a fixed table in the test: name to N). And a census: every card in `MINECRAFT_CARDS` whose `mc_target` is `mc.ENEMY_TARGET` prints "to a target" or "to target", except Ominous Bottle, named in the test as MC-8's. At the base the thirteen fail.

Digest: unchanged (text only).

### Step 3. Wardens Warning's rule follows its text (`minecraft.py`, `tricky_trials.py`, `tests/test_minecraft_targets.py`)

1. `TargetRule` (`:705-726`) gains `wounded: bool = False`: with it, a mob is listed only when it has damage marked (`obj.state.damage > 0`). Read it from the object's state, never through a query (MC-5's note: every query draws an id). Document it in the class docstring beside `max_hp`.
2. `_wounded_destroy(threshold)` (`tricky_trials.py:215-224`) carries `TargetRule(("mob",), side="either", max_hp=threshold, wounded=True)` and its effect checks the same (a hook called with an unwounded mob does nothing).
3. Wardens Warning's text may stay as it is ("Destroy wounded mob with 3 or less remaining HP." is now true). Drag to the Dark keeps its rule (it says "a target mob with 3 or fewer remaining HP", no wound).
4. `tests/test_minecraft_targets.py`: the census gives Wardens Warning the new rule (its own entry, not `MOB_HP3`'s), and `test_what_each_rule_lists_and_in_what_order`'s Wardens Warning case lists only a damaged mob. Name both in the report as changed on purpose.

Regression test: **Wardens Warning lists only a wounded mob**: an unwounded 1/2 Steve's Helper and a Zombie with 1 damage on the opponent's side; its list is the Zombie alone, and a play at the Helper is refused with `Wardens Warning cannot target Steve's Helper` (MC-5's wording) and spends nothing. At the base the Helper is listed and the play destroys it.

Digest: changes only in the deep_dark_echo games where the legacy bot played Wardens Warning at an unwounded mob (MC-5's digest had four such plays, in games 1007, 1008 and 1020). Show `first_diff.py`'s output and explain each first difference before you go on.

### Step 4. Siege, Infect and armor keywords: one rule for a mob and for the avatar (`minecraft.py`, the gear cards)

1. **Siege destroys the Block the attack hit.** In `resolve_combat`'s unblocked branch (`:1315-1336`) the attack's target is resolved before the damage (`target_id`); after the damage, if that object is a Block and still on the battlefield, it is destroyed. A Block the damage already killed is not followed by a second destroy of the card behind it (`probe_siege.py`). Write the rule in the docstring (`:1260`, "Siege then destroys a Block at the front of that column") as it now reads. Ravager's "Whenever a Block is destroyed" counter (`_ravager_on_event`) then counts one Block per swing, not two; say so in the report.
2. **The avatar's attack** (`avatar_attack`, `:487-518`) uses the keywords of the weapon and of the armor (`mc_keywords_of` of each, joined): Aerial skips Blocks and Climb skips Walls when the column is resolved (`column_target`, as now with the weapon's); after the damage, Siege destroys the Block it hit by the same rule as step 4.1 (one helper both paths call); Infect puts oil counters on the defender's avatar when the hit lands on it, through `_apply_infect` with the weapon as the source, counted before armor, as a mob's is (`minecraft.md` §2, line 31). The docstring says which keywords the avatar's attack reads. Ranged on a weapon stays as it is (an avatar's hit takes no damage back).
3. **The gear texts**, each in the set's form: Piston Hammer "Avatar attack deals 5. Siege."; Netherite Axe "Avatar attack deals 6. Siege."; Elytra "Avatar takes 1 less damage. Avatar attack has Aerial."; Glistening Cloak "Avatar takes 2 less damage. Avatar attack has Aerial."; Wraith Cloak "Avatar takes 1 less damage. Avatar attack has Aerial."; Skin of the Mimicer "Avatar takes 2 less damage. Avatar attack has Climb."; Elytra Wings "Avatar takes 2 less damage. Avatar attack has Aerial." Phyrexian Sword keeps "Avatar attack deals 5. Infect." Read each card's numbers from its definition (`mc_attack`, `mc_armor`) before you write them. The Pulse and Raid tables give one text to every row; give these rows their own (a text column, or a text built from the row's numbers and keywords; your choice).

Regression tests (`tests/test_minecraft_tokens_and_gear.py`):

- **A Ravager's Siege destroys only the Block it hit**: `probe_siege.py`'s position; Oak Planks in the graveyard, the Cobblestone Wall on the battlefield with no damage. At the base the Wall is destroyed. `tests/test_minecraft_tcg.py::test_minecraft_siege_destroys_block_after_damage` (one Wall that survives the hit) must pass unchanged.
- **The avatar's Siege**: with Piston Hammer equipped, an avatar attack at a column whose front is a Cobblestone Wall (6) destroys the Wall; with Netherite Axe at a Block that survives 6, the same. At the base the Wall survives the Hammer's 5.
- **The avatar's Infect**: with Phyrexian Sword, an avatar attack into an empty column puts 5 oil counters on the defender; with Diamond Armor on the defender as well, still 5. At the base 0.
- **Armor's Aerial and Climb**: with Iron Sword and Elytra, the avatar's hit at a column with a Cobblestone Wall in front of a Crafting Table lands on the Crafting Table; with Skin of the Mimicer, the same for the Wall (a Wall is skipped by Climb); with Iron Sword alone it lands on the Wall. At the base all land on the Wall.
- **Each gear card states its keyword**: the seven texts above hold their keyword.

Digest: changes in the raider games where a Ravager's damage killed a front Block with another Block behind it, and in the bastion_raid games where the bot's avatar hit a Block with Netherite Axe and it survived the damage. Show and explain each first difference.

### Step 5. Tokens carry their keywords and their deathrattle (`minecraft.py`, `zone.py`, the card files)

1. `make_minecraft_token` (`:1448-1461`) takes optional `keywords` (Minecraft keywords: aerial, climb, siege, ranged, reach, infect, haste) and `card_def`. Keywords go in the token spec's `keywords`, which `_handle_create_token` already turns into the token's abilities (`_created_abilities`, `zone.py:26-38`), and `mc_keywords_of` already reads `characteristics.keywords` (`minecraft.py:635`). Check both with a test before you rely on them.
2. `_handle_create_token` (`zone.py:680-806`): a token spec may carry `card_def`, which the token object gets (`:771-782`). Nothing else in the handler changes; every other caller passes none, and the token is built as today. This is the deathrattle's way in: `register_minecraft_system_interceptors` fires `obj.card_def.mc_on_death` (`minecraft.py:1407`).
3. `effects.summon_token` takes `keywords` and `card_def` and passes them on.
4. The cards:
   - Creeper Ambush's token is the Creeper card's own definition (`card_def=` the Creeper of `alpha.py:517-519`: a 4/1 Hostile with "Deathrattle: deal 3 to the frontmost in the column it attacked"), so the token dies as the card does. Its text may then say "Summon a Creeper token." or keep its words, which are true; your choice.
   - Evoker's Vex: aerial. Phantom Flock's Phantoms: aerial. The Cave Calls' Cave Crawler: climb. Read each card's text for anything else it prints about its token.
   - Skinwalker Trick: no change if step 0.2 confirms its token has what it prints.
   - Search the card files for every other token whose card prints a keyword in its parentheses or text, and give it the keyword; list each in the report.
5. A token's `card_def` is a definition built once at import, never one built per token and never a copy changed after: forks share card definitions (CORE-4), and MC-1 removed effects that wrote to shared definitions.

Regression tests (`tests/test_minecraft_tokens_and_gear.py`), each through `mc.play_card`:

- **Creeper Ambush's token deals 3 to its column when it dies**: the token attacks column 0 (a Cobblestone Wall at its front) and is blocked and killed by an Iron Golem: the Wall takes 3. At the base 0 (probe line 3).
- **Evoker's Vex and Phantom Flock's Phantoms are Aerial; The Cave Calls' Cave Crawler has Climb**: `mc_keywords_of` of each token. At the base none.
- **An Aerial token is blocked only by Aerial or Reach**: a Phantom attacking is refused a ground blocker with `Only Aerial or Reach can block Phantom` (`declare_blockers`' reason). At the base the block is taken.

Digest: changes in the raider games where a Creeper Ambush token died after attacking. Show and explain each first difference.

### Step 6. Alex's Scout mines the turn she is played (`minecraft.py`)

`mine_biome`'s sick check (`:409-410`) lets a Worker with Haste mine, as `attacker_refusal` lets one attack (`:907`). The reason for a sick Worker without Haste stays "Worker is not ready" (MC-3's test, `tests/test_minecraft_server_answers.py::test_a_summoning_sick_worker_is_refused_with_the_engines_reason`, must pass unchanged).

Regression test: **Alex's Scout, played this turn, mines**: `(True, 'Mined biome')` and the Scout is tapped. At the base `(False, 'Worker is not ready')` (probe line 6).

Digest: expected unchanged: the legacy bot sends only Workers that are not summoning sick (`_ready_mobs`). If it changes, explain it.

A person reaches this through the board once MC-9's Worker offers, read from the engine's own check, are in place: MC-9 is cut after you merge and builds them on your rule. Until then the board's own `canUseMob` keeps a sick Scout's Worker button grey. Name it in the report for MC-9.

### Step 7. The stale words (no behaviour)

1. `prompts/ultra_ai/minecraft.md`: delete "Pending choice flow" (`:69-76`): no Minecraft card opens a choice (`git grep -n "create_choice_and_resolve\|pending_choice" HEAD -- src/cards/minecraft src/engine/minecraft.py src/engine/minecraft_turn.py` prints nothing; run it). The turn loop's step 2 (`:82`) loses "and no pending choice for you". `tests/test_tool_paths.py` stays green.
2. `tests/test_minecraft_interceptors.py:95-102`: Disfigure, Voltage Surge, Wither Skull and TNT Blast deal their damage to the target the play names and return `[]` with none (MC-5); say that.
3. `tests/test_minecraft_tricky_trials.py:153-155`: the docstring says `play_card` resolves a target from `target_column`, a parameter MC-5 deleted; say that the play names its target and the hook hits it with no prompt.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # | Item | Found by | Step |
|---|---|---|---|
| §3.1, the row | Token and gear keywords (`minecraft.md` §5 item 9, §7 unit 9): token keywords and deathrattles, armor keywords, weapon Siege and Infect, Alex's Scout | reader's note | 4, 5, 6 |
| §4.14 item 12 | Hex Parasite destroys where its text says "deal 2" | MC-5 | 1 |
| §4.14 item 45 | Wardens Warning's "wounded" is in its text and not its rule; thirteen "enemy target" cards print "Deal N." or a placeholder; the Ultra prompt's "Pending choice flow" and two test texts are stale. Ominous Bottle stays MC-8's, the cheap burn MC-15's | MC-5 | 2, 3, 7 |
| found by the brief writer | A Ravager's Siege destroys the Block behind the one its damage killed | `probe_siege.py` | 4 |

## Design calls this brief makes

Each is reversible; the report names any you changed, and why (PLAN §3.6).

1. **Siege destroys the Block the attack hit**, never a second card. The text reads "destroys frontmost Block in attacked column", and the reader's note treats Siege as removing one layer (`minecraft.md` §2, line 29: "Digging a column is about width").
2. **Armor's Aerial and Climb belong to the avatar's attack.** The avatar is never attacked or blocked as a mob, so its attack is the only place the word can act, and the set's texts already say "Avatar attack deals N." for weapons.
3. **A wound is damage marked.** Damage never heals in Minecraft (`minecraft.md` §1 line 13), so a mob hit once stays wounded.
4. **Phyrexian Sword's Infect works.** The row allows either; working is the printed card. It is in no starter deck, and its 5 damage is 5 oil counters, a loss in one hit into an open column: name it in the report for MC-7 and MC-15, which may reprice it.
5. **A token that is a printed card's copy uses that card's definition** (Creeper Ambush), so the two cannot drift.

## Proofs

Run each from your worktree root with `PYTHONPATH=.`. Each is a command and what its output must show.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2). `git diff 910384974..HEAD -- src/engine/minecraft.py src/engine/pipeline/handlers/zone.py src/cards/minecraft | git apply -R`, run `tests/test_minecraft_tokens_and_gear.py` and the Wardens Warning test, then `git checkout --` those paths and confirm `git status --short` prints nothing. Paste both runs: every new test fails at the base for its own reason (the text tests on the text, the rest on the behaviour), and passes at the head.
2. **Tests.** Step 0.1's command at your head: every base id passes, but the ids this unit changes on purpose (named), the recording test (see "Recordings"), plus your new ids, all passed.
3. **Bot play.** The digest after each step, `cmp` against the step before: identical after steps 1, 2, 6 and 7; after steps 3, 4 and 5, `first_diff.py` prints only games whose decks hold the step's cards (deep_dark_echo; raider and bastion_raid; raider), each first difference explained. Paste the totals per step.
4. **The probe** at your head: line 1 the Villager Mason on the battlefield with 2 damage; lines 2 the tokens' keywords; line 3 the token's deathrattle (the Wall takes 3); lines 4 the avatar's hit on the Crafting Table for each Aerial armor and on the Crafting Table for Climb past the Wall; line 5 the Hammer's Wall destroyed and 5 oil from the Sword; line 6 mined; line 7 an empty list (no wounded mob). `probe_siege.py`: the Wall stands. Paste both beside the base's.
5. **Searches**, each over the paths named, at your head:
   - `git grep -n '"Deal [0-9]\."' HEAD -- src/cards/minecraft/tricky_trials.py`: no output. At the base it prints the seven actions' lines, 476, 478, 480, 523, 593, 650 and 653. The six mobs are checked by step 2's test, not by a grep (their tables keep the placeholder for the other mobs).
   - `git grep -n "Pending choice" HEAD -- prompts/ultra_ai/minecraft.md`: no output. At the base it prints line 69.
   - `git grep -n "frontmost or avatar\|frontmost or target" HEAD -- tests/test_minecraft_interceptors.py`: no output. At the base it prints lines 96, 98, 100 and 102.
   - `git grep -n "resolved ..target_id.. from" HEAD -- tests/test_minecraft_tricky_trials.py`: no output. At the base it prints line 153.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.
6. **Lint.** Step 0.6's command plus the new test file: no finding the base did not have.
7. **Imports.** `python3 -c "import src.server.main"` exits 0. `tests/ai/minecraft` passes whole (MC-9's file; you only run it): if a position's answer moves, name it in the report for MC-9 and the wave's integration (PLAN §4.2, "Puzzle files move with the change").
8. **suite_diff** (PLAN §2.1) against the wave's base files, which the run's prompt names (at the time of writing `hd/base6/base.xml` and `hd/base6/base_direct.txt` in the run's scratch folder, made at `910384974` on the Linux suite box; pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's files the same way after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py <base.xml> after.xml --direct <base_direct.txt> after_direct.txt`. The differences are your new ids, all passed; the ids changed on purpose, named; the recording test, passed → failure. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every card and rule not named here: costs, the target rules but Wardens Warning's, combat but Siege, the Bed, mining but a Haste Worker's, the day and night bonuses.
- A token made by any other card, in any game: `_handle_create_token` builds the same token when the spec carries no `card_def` (MTG and Hearthstone tokens included; suite_diff shows it).
- The legacy bot's code (not yours) and its choices, but where this unit's rules change what its moves do (proof 3).
- What the server sends, but the texts and what play changes.

## Recordings

`tests/fixtures/client_state/minecraft.json.gz` records a scripted human (the builder deck) against the bot (the raider deck). The raider deck holds Creeper Ambush, Ravager and Alex's Scout, and every card's text is in the client state, so expect differences: the text of any changed card that appears, and the game itself from the first Creeper token death or Ravager swing over two Blocks, if the recorded game has one. Record at your head to scratch (`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/minecraft.head.json`), diff it path by path with step 0.5's file, name each difference with its cause and step, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]` as changed on purpose. Do not commit a recording: the wave's integration re-records on the merged head (PLAN §4.2). No Minecraft corpus exists yet (MC-13).

## Rules every wave-6 unit follows

- **Base.** `910384974` on `hd-bots`. Work in your own git worktree; in a sparse checkout include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Leave no re-export or alias of a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. The 24-game digest and the probes take a few CPU-seconds each and are allowed. Start no tournament, ladder, server or long-lived process. Never stop a process by pattern. `scripts/ci_quick.sh` is not a proof (PLAN §4.2); suite_diff is.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`), shown with proof 1's method. `PYTHONPATH=<another checkout>` does not run the base: `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, outputs, XML and recordings in your scratch folder (`hd/w6/MC-6/`; the run's prompt gives its full path), and name them relative to the run's scratch folder. Write no host name into the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's outputs: the test count, the probe and the siege probe, the decks that hold each card, the digest totals, the ruff lines.
- As built: Siege's one helper and where both paths call it; the keywords the avatar's attack reads; `TargetRule.wounded`; `make_minecraft_token`'s and `summon_token`'s signatures; the token spec's `card_def`; every token given a keyword or a definition, with its card.
- Every text changed, old and new, in a table.
- The design calls as built, and any you changed, with the evidence.
- The digest after each step (`cmp`), and `first_diff.py`'s output for steps 3, 4 and 5, with each first difference explained.
- Every test id added, changed on purpose or deleted, with the reason; every test id whose outcome changed, with the reason. Every recording difference, with its cause and step.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these if they still hold:
  - (MC-9, cut after you merge) A Haste Worker may mine the turn it is played; the board offers it once MC-9's Worker offers come from the engine's check.
  - (MC-9, cut after you merge) Any puzzle position whose legal list or answer this unit moved.
  - (MC-7, MC-15) Phyrexian Sword's Infect is 5 oil counters from one avatar hit (a loss); unserved.
  - (MC-10) Siege destroys only the Block the attack hit; the combat model follows it.
  - (MC-8) The gear texts this unit wrote are the form MC-8 renders; every other placeholder is MC-8's.
