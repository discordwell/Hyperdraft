# Minecraft TCG — reader's note (2026-12-12)

Read: `src/engine/minecraft.py`, `minecraft_turn.py`, `minecraft_combat.py`, the Minecraft parts of `mode_adapter.py`, `game.py`, `types.py` and the pipeline handlers it leans on (`handlers/zone.py` token creation, `handlers/draw.py`, `handlers/pt.py`); `src/cards/minecraft/{__init__,alpha,phyrexia,horror,tricky_trials,synergies}.py`; `src/ai/minecraft_adapter.py`; `src/server/modes/mc.py` and the Minecraft parts of `session.py`, `models.py`, `routes/match.py`, `routes/bot_game.py`, `services/game_registry.py`, `spectator.py`; `frontend/src/pages/MCGameView.tsx`, `components/game/MCGameBoard.tsx` (+ test), `hooks/useMinecraftGame.ts`, `games/minecraft.tsx`, `pages/Home.tsx` (Minecraft parts), `components/lab/{RulesSheet,engineMeta}.ts(x)`, `data/rulesSheets/minecraft.md`; `tests/test_minecraft_{tcg,interceptors,tricky_trials,play_scripts}.py`; `scripts/play/{mc_wet_test,minecraft_capability_test,mc_deck_tournament,variant_tournament}.py`; `docs/games/minecraft*.md`, `docs/strategy/minecraft.md`, `docs/decks/{builder,miner,night_rush,box_of_horrors}_plan.md`, `docs/rulebooks/minecraft_rulebook.html`, `prompts/ultra_ai/minecraft.md`.

Four probes ran (scripts in the seat's scratch folder `hd/minecraft/`), about 15 s of CPU in total: `probe_rules.py` (bot removal, end-of-turn expiry, repeat blocking, card-pool mutation, copy cost), `probe_game.py` (two timed AI-vs-AI games), `probe_copy.py` (mid-game copy cost), `probe_step.py` (single-step cost), and `census.py` (card pool counts).

## 1. The game in ten lines

1. Two avatars at 20 life, 50-card decks (25 cards × 2), 6-card hand, first mulligan free and each later one bottoms one card (`mode_adapter.py:739-776`). Drawing from an empty library loses (`mode_adapter.py:163`).
2. A turn (`minecraft_turn.py:33-97`): untap your mobs and biomes (`minecraft.py:92-114`), start-of-turn structure income and draws, 1 damage to you per Compleated mob you control (`minecraft.py:117-157`), day/night flip, draw 1, then any order of: one **avatar action** (mine a biome, upgrade a biome, or hit a column for the weapon's damage, 1 unarmed), play cards by paying **materials** (wood/stone/iron/redstone/diamond), tap **Worker** mobs to mine, declare attackers, end.
3. Each player has 3 **biomes**; each can be mined once per turn (`minecraft.py:388`), so 3 mines per turn is the cap. Day gives +1 on your first mine and −1 wood/stone on your first structure (`minecraft.py:201-216`, `421-426`); night gives Hostile mobs +1 attack (`minecraft.py:680`). Turns 1-2 are day, 3-4 night, and so on, so each player alternates.
4. Structures and Blocks sit on your 3×3 **grid**; mobs sit in a row off the grid. An attack names a column and hits the frontmost grid card there, or the avatar if the column is empty (`minecraft.py:617-649`). Aerial skips Blocks, Climb skips Walls, Siege destroys the Block it hits, Ranged takes no return damage. Any untapped mob may block any attacker; aerial attackers need an aerial or reach blocker (`minecraft.py:754-762`).
5. Damage never heals on mobs or structures: the Minecraft turn never runs the cleanup step (`minecraft_turn.py:33-97`).
6. Win: the opponent's avatar reaches 0 **with no Bed on their grid**. With a Bed, the avatar respawns at 20 and loses its gear, and the Bed stays (`minecraft.py:571-597`). Also: 5 oil counters from Infect damage to the avatar (`minecraft.py:504`, `578`), or the opponent decks out.
7. Own mechanics: material economy with a mining cap, the Bed, column targeting on a grid, day/night, Infect/oil.
8. Cards: 414 (alpha 68, Phyrexia 84, Box of Horrors 62, Tricky Trials 200). 12 starter decks (`cards/minecraft/__init__.py:203-216`) use 230 distinct cards. Matches accept only starter decks (`routes/match.py:409-410`), so the other 184 cards (44%) can't be played at all.
9. 165 test functions across 4 files. 85 of them call card hooks directly and never go through `play_card` (`test_minecraft_interceptors.py`).
10. State: **playable, broken in parts.** AI-vs-AI games run to the end (probe: 43 and 34 turns, no errors). Broken: about 15 targeted cards do nothing for either seat (§3, §6). "Until end of turn" pumps never expire (probe C). Five cards rewrite the shared card pool, so the change leaks into every later game on the server (probe F). Engine refusals reach the client as success (§6). Two of the three loss conditions can't be seen (oil counters, library size). 109 of 414 cards (26%) carry placeholder text such as "Trial payoff.".

## 2. How it is played well

These lines follow from the rules as the code runs them. The strategy doc (`docs/strategy/minecraft.md`) was written by LLM pilots in May 2026 and covers only alpha decks and Box of Horrors. Where it disagrees with the code, the code wins: "Water Bucket Moat blocks mob attacks only" (its v8 entry) is false, because Moat is a plain Block (`alpha.py:743-745`).

**The Bed is the life total.** While any Bed stands, avatar damage short of lethal is wasted: respawn sets life back to 20 (`minecraft.py:588`). It also makes your own life payments free: Compleated upkeep, Toxic Deluge's "pay 3", taking hits. So:
- Attacker: kill every Bed first. Then deal the full life total in the same resolution. `handle_avatar_deaths` runs once at the end of each declaration (`minecraft.py:1102`), so put the Bed-killers and the face hits in **one** declaration. If the face damage lands in an earlier declaration or an earlier avatar attack, the opponent respawns.
- Hold avatar-burn ETBs until the Bed is down or they are lethal: Iron Golem (2 × Workers), Wither (2 × Hostiles), Ender Dragon, Sheoldred's drain 5, Chorus Dragon 3, Ender Sovereign 3, Redstone Titan 3, Darkness Falls 3, Exploding Bed Trick 4. Before that, the one use is to push a lethal hit that strips their gear (Diamond Armor and a sword cost 6-8 materials to replace).
- Defender: put the Bed on the back row behind a **Structure**, which aerial does not skip, or behind a non-Wall Block, which Climb does not skip. Keep a second Bed in another column (Cursed Bed costs 1 wood). Keep a Bed out of the front slot of its column, because "deal N to a target" spells can hit only frontmost cards: Sonic Boom 5 for one redstone, Raid the Bed 5, Lava Bucket 4, TNT Blast 4.

**Digging a column is about width, not size.** An unblocked hit lands on one target, and the excess is lost (`minecraft.py:1075-1084`). The avatar attack hits one target with no overflow either (`minecraft.py:489-497`). Only a *blocked* attacker's excess carries on to the column target (`minecraft.py:1055-1070`). So a Bed behind two cards needs three attackers that each kill one layer, ordered front to back. Assign attackers to layers by HP: a 4-power hit on a 3-HP Oak Planks wastes 1. Aerial (Ghast, Ender Dragon, Ender Sovereign, Chorus Dragon, Phyrexian Crusader) skips Blocks. Spider and the other climbers skip Walls. Ravager and Netherite Juggernaut siege. TNT Blast and Piston Push delete a Block. The column preview on the board ignores these keywords (§6).

**Infect goes around the Bed.** Five oil counters lose, Bed or not (`minecraft.py:578-583`). Counters come only from combat damage that reaches the avatar (`minecraft.py:520`), counted before armor. Skithiryx (5/5 aerial infect haste) into an empty or Blocks-only column wins in one swing. Compleated Ender Dragon (10/10 aerial infect) too. Phyrexian Sword's "Infect" does nothing, because `avatar_attack` never calls `_apply_infect`. No starter deck is built around infect: Compleated Dominion runs only 2 Phyrexian Crusader.

**Every attack and every mine is also a defensive decision.** Attackers and mining Workers stay tapped through the opponent's turn and can't block (`minecraft.py:739-751`, `405-410`). Summoning-sick mobs *can* block. Race only when your clock on their Beds is faster than theirs on yours. Otherwise keep enough untapped toughness back to stop their best Bed dig.

**A block saves only part of the damage.** Damage to a blocker is capped at its remaining HP, and the rest still reaches the column target. A chump block on a 7-power attacker with a 1/2 saves 2. Block to kill the attacker (permanent damage makes trades final), to protect a Bed layer, or to stop lethal with no Bed. Don't chump face damage while a Bed stands.

**Economy.** At most 3 mines per turn. So a third Worker is worth something only when the avatar attacks or explores, and a fourth only with Bone Meal or Redstone Contraption, which untap Workers *and* reset biomes (`alpha.py:252-277`). Lasting growth past the cap comes from income structures (Crafting Table, Furnace, Redstone Engine, Realmbreaker Spire +1 of everything, Chorus Grove +1 diamond) and from upgrading biomes. Cave → Deep Cave gives redstone, which most mid-cost cards need. Hills → Stony Peaks → Ancient Mountain gives diamond. Build structures on your day turns (discount), mine first on day (bonus), and swing Hostiles on night turns (+1).

**The clock.** Games run 30-45 turns (probe: 43 and 34). Game 1 ended in a deck-out at 14 life each. In a stalled board the deck that draws more decks out first, so stop using Chest, Map Room or Compulsive Research when the board is locked. Mill (Backrooms Trip) can win long games, though today it mills from the bottom (§3).

**Cards that are far above the curve and decide games:** Ender Sovereign (7/7 aerial for 1 diamond, plus 3 damage and a draw), Chamber Champion (5/5 for 1 stone), Chorus Dragon (7/7 aerial for 2), Redstone Titan and Echo Warden (6/7 for 2, plus 3 or 5 damage), Phyrexian Negator (5/5 for 2 wood), Annihilator Symbol (5 redstone for 1 stone), Sonic Boom (5 damage for 1). For comparison, Warden is a 7/8 for 7 materials. A deck that can reach diamonds and redstone early plays these on turns 3-5.

**What each deck is trying to do** (from the lists in `alpha.py:829-851` and `__init__.py:63-200`):
- *Raider*: cheap Hostiles, night swings, Pillager Patrol lord, Spider over Walls, Ravager siege, TNT Blast on the Bed's Block, Iron/Diamond Sword. Wither stays in hand until the Bed is gone.
- *Builder*: income structures and five Blocks, five Workers, then Wolf Pack (+1 per other Worker) as the digger. Iron Golem's 2×Workers burn is a finisher only after the Bed falls.
- *Miner*: explore to diamond biomes and diamond structures. Warden's ETB (4 to every enemy mob) is the sweeper. Ender Dragon flies over Blocks to the Bed.
- *Compleated Dominion*: Compleated threats whose upkeep (1 each per turn) a Bed makes nearly free. Sickening Dreams hits both sides, so cast it only when it kills more of theirs. Its removal (Disfigure, Putrefy, Herobrine) is dead today.
- *Box of Horrors*: discard the newest card in hand, Stalker lord (Stalker's Den), climbers.
- *Trial Chambers*: two or more grid cards, or a Trial structure, turn on rewards. Chamber Champion is a 5/5 for 1 stone.
- *Tamed Trails*: go wide with Animals and Friends. Pack Leader and Best Friends get +1 per other Friend, and Stable Master is the lord.
- *Copper Pulse*: every redstone spend triggers Pulse cards. Redstone Titan is the finisher.
- *Deep Dark Echo*: mob deaths feed Echo cards. Echo Warden plus Sonic Boom.
- *Bastion Raid*: Raider lords (Raid Banner, Bastion Captain), Piglin Warboss 5/5 plus a 2/2, Raid the Bed 5 to a frontmost card.
- *End Voyage*: ramp into diamonds (Chorus Grove, Dragon Perch, Locate Stronghold, biome level 3), then Ender Sovereign and Chorus Dragon. Ender Bow lets the avatar hit over Blocks.
- *Ender Warboss Midrange*: the best cards from several sets: Warboss, Sovereign, Chorus Dragon, Dragon Herald, Ender Bow.

**Common mistakes** (the current bot makes all of them, §3): chipping face while a Bed stands; sending every mob in and leaving no blockers; chump-blocking with Workers; firing symmetric sweepers into your own bigger board; replacing a better weapon or armor with a worse one; never attacking with Workers even for lethal.

## 3. The bot today

**Order of play** (`minecraft_adapter.py:267-336`), with no lookahead at any step:
1. Avatar action. If a weapon is equipped, it **always** attacks the column chosen by `_best_attack_column` (`:573-610`, a fixed score table: Bed 100 > empty column 8 > Structure 6 > other 4 > Block 2). Otherwise it explores if `_best_biome_to_explore` scores ≥ 40 (`:472-539`), else it mines by a fixed material order (`:391-470`).
2. `_play_affordable_cards` (`:338-354`): up to 12 times, play the top card from `_choose_card_to_play` (`:641-838`), a hand-tuned score per card type plus name lists. Every card gets the same target, `_preferred_target` (`:384-389`): an exposed Bed, else the first frontmost grid card, else the avatar.
3. Attack with **every** ready non-Worker mob, each into `_best_attack_column` (`:303-324`).
4. Each ready Worker mines (`:328-332`).
5. Play affordable cards again.
6. Defense: `choose_blockers` → `mc.auto_blockers` (`minecraft.py:771-888`), a greedy per-attacker score.

**What it gets wrong, with the cause:**
1. **All targeted removal and steal is wasted.** Mobs are never on the grid, so `_preferred_target` never names a mob. Probe B: the bot paid for and played Putrefy, Glistening Oil, Herobrine and Drag to the Dark, and the enemy Zombie was untouched. Disfigure hit the Bed instead. The same goes for Possession, Wardens Warning, Hex Parasite, The Mimicer and Skinwalker. Own-mob cards (Fog Roll, Bloodmoon Ritual, Compleat, Inkmoth Surge) get the *opponent's* grid card as their target. Reanimate and Yawgmoth's Will need a graveyard target that is never passed.
2. **It never holds a card.** The loop plays everything affordable in score order (`:341-353`), and every action scores a flat 8 (`:793`). So Sickening Dreams, Black Sun's Zenith, Toxic Deluge and Phyrexian Rebirth go off whatever the boards look like, and burn ETBs hit the face while a Bed stands.
3. **It chips face while a Bed stands.** A Bed behind any card scores as "structure" (6), lower than an empty column (8), so the bot hits the avatar for damage that a respawn erases.
4. **It attacks with everything, every turn** (`:306-310`). It never counts blockers or trades, never keeps a defender back, and never looks for lethal or a Bed kill. Workers never attack (`:375-376`).
5. **It chump-blocks face damage with Workers even when it has a Bed.** `auto_blockers` adds +200 for "hits avatar" and +20 for a chump on avatar or Bed (`minecraft.py:860`, `868-871`), whatever the Bed and life. A 1/2 Worker at 20 life with a Bed still scores about +219 and blocks. Overflow, which still reaches the column target, is not counted.
6. **It downgrades its gear.** A tool scores 15 + attack (`:781-790`) with no check of the equipped slot. Since every affordable card gets played, a Bow will replace an equipped Diamond Sword.
7. **An armed avatar never mines or explores again** (`:278-286`), even in ramp decks or with no Workers out.
8. **One failed play ends the phase.** `if not ok: break` (`:347-348`). For example, a structure with a full grid stops every later play that phase.
9. **Against a human it behaves differently than in every test.** It declares attacks with `auto_block=False`, keeps mining and playing, and the human blocks only after `take_turn` returns (`:312-318`, `minecraft_turn.py:78-81`). So its post-combat plays see the pre-combat board.
10. **Difficulty does nothing.** `self.difficulty` is stored (`:254`) and never read. The server always builds the `balanced` preset (`modes/mc.py:25`), not `passive_econ`, the preset the polish run measured as strongest.

**Strength, by the only evidence there is.** Self-play between bias presets: `passive_econ` won 43.2% vs the field, "+11.4pp over random" (`docs/games/minecraft.md`, P1.5). Deck matrices with the same bot in both seats (`docs/games/minecraft_mct_expansion.md`). The logs those docs cite are not in the repo. LLM pilots vs `passive_econ` (strategy doc changelog v1-v11): the pilot won 4 of 5 raider mirrors in 8-12 turns, drew 3 and lost 2 builder mirrors, and lost 1 Box of Horrors game. Scenario tests: 5 bot tests (`test_minecraft_tcg.py:349`, `408`, `1052`, `1090`, `1785`). It has never been measured against a strong player.

**How it is measured:** `scripts/play/mc_deck_tournament.py` and `variant_tournament.py`, both through `play_one_minecraft_game` in `minecraft_capability_test.py:234`, with default caps of 25-30 turns, 3 s per turn and 30 s wall. Probe games ran 34 and 43 turns, so those defaults cut many games off as no-result. Also `mc_wet_test.py` for LLM pilots.

**Decision time:** median 0.5-0.7 ms per whole bot turn, max 4.4 ms (probe, 77 turns over 2 games).

**LLM parts today:** none in the bot. "Ultra" difficulty hands the seat to an external Claude/Codex CLI pilot per turn (`prompts/ultra_ai/minecraft.md`, `routes/match.py:318-328`). That pilot is told to read the stale strategy doc, and `spectator.py:36-37` lists Minecraft as having no ultra brief.

## 4. A bot for this game

**Known and hidden.** Everything on the board is public: grids, mobs, biomes, materials, gear, day phase. Hidden: the opponent's hand (its size is known to the server but not sent to the client) and both libraries' order. The opponent's list is one of 12 fixed starters, so it can be inferred from the first cards seen. Nobody acts on the other player's turn except to choose blocks. So **your own turn is a deterministic planning problem**, apart from your own mid-turn draws and the MCT damage-choice prompt. Hidden information matters only for guessing the opponent's next turn: burn and sweepers in their hand.

**Width and depth.** One turn is about 5-15 atomic actions. Each step has about 10-40 choices: up to 9 avatar actions (3 biomes × mine/explore, 3 columns × attack), roughly 6 cards × up to 9 cells × up to 4 targets, Workers × biomes, and the attack declaration (3^k column choices for k attackers, plus which mobs attack). Blocks are an assignment of at most a handful of blockers. Games are 30-45 turns.

**Design that fits:**
- A **turn planner**: beam search over atomic legal actions within your own turn, applied with the engine's own functions on copies. Score the end-of-turn position with a static evaluation, minus the opponent's best attack against what you left untapped (their board is known), minus an expected-burn term drawn from their remaining decklist (a few determinized hand samples).
- An **exact combat solver** for attack and block, enumerating column assignments and block pairings on copies. Overflow, ranged, siege, aerial, climb, night and lords make hand-written scoring brittle, and k ≤ 6 attackers × 3 columns is at most 729 cases.
- **Evaluation terms:** Beds alive, with each Bed's HP and how many layers are in front of it; avatar life (weighted near zero while a Bed stands); oil counters (5 loses); library size against the deck-out clock; material income per turn (biome yields × min(3, miners) + structures) and stock; board attack power for next turn (night bonus, lords, pack bonuses); untapped blocker toughness; hand size; gear value.
- **Scripted rules** only where search adds little: the mulligan, and Bed and Block cell choice (or a small search over cells).

**What the engine gives a bot today.**
- A whole `Game` deep-copies correctly: the copy is isolated and `state._game` points at the copy (probe). But it costs 13.4 ms mid-game (100 objects, 31 interceptors). Steps are cheap: avatar mine 45 µs, play a mob 78 µs, a 2-attacker combat with auto-block 231 µs (probe). Copying is the cost. A beam of about 50 copies per turn is about 0.7 s, which is fine for a turn-level bot and hopeless for MCTS rollouts. A snapshot/restore of the Minecraft-specific state would cut it, and must be checked against deepcopy.
- **There is no legal-actions function.** Hearthstone, MTG, Pokémon and Yu-Gi-Oh each have one (`src/engine/*_legal_actions.py`). Here legality lives inside each `mc.*` action (it returns `(ok, msg)`), is copied in the client (`useMinecraftGame.ts:82-124`, which misses the once-per-day discount flag), and copied again in the bot (`_ready_mobs`).
- **There is no way to target a mob** in any path: the engine accepts `target_id` but neither the UI nor the bot can produce one (§6).
- `apply` is not pure. Actions emit through the pipeline and REACT hooks, and `explore_biome` emits its event twice when called from MCT's Scout New Biome (`tricky_trials.py:367-375`). Shuffles use the global RNG.
- Rules bugs a search would learn as if they were real must be fixed first: permanent "until end of turn" pumps (probe C: 3 modifiers still on the Worker after 2 full turns), and card-pool mutation (probe F: Iron Sword's attack went 4 → 5 in the shared pool after one Enchanting Table in another game).

**Where a cheap model might beat search, and whether to cache:**
- *Reading an unscripted card:* every card here is code, so its value can be simulated. Use none in play. Once the card text is generated from structured effects (unit 11), an offline Haiku pass could at most draft wiki wording for review.
- *Mulligan:* offline simulation per starter deck (keep or mulligan by features: Bed, Worker, 2-cost-or-cheaper play, a redstone source) gives a cached table. No model needed.
- *Deck choice for the bot:* a cached offline matrix.
- *Narrating the bot's turn for the log:* templates from events are enough.

Recommendation: **no language-model calls during play.**

## 5. Code to tear out

Most certain first. The search used for "no caller" is `grep -rn <name> src scripts tests frontend/src`.

1. `src/engine/minecraft.py:663-665 column_for_object`: 0 callers.
2. `src/engine/minecraft.py:668-674 is_exposed_grid_object` ("Backward-compat shim"): the only callers are `test_minecraft_tcg.py:126,133`. Switch that test to `column_target` and delete.
3. `minecraft_exposed_targets`: built in `session.py:704,805,917`, declared in `models.py:557` and `types/game.ts:441`. The board never reads it: the opponent grid gets `exposed={[]}` (`MCGameBoard.tsx:605`), and the only other use is a test fixture (`MCGameBoard.test.tsx:78`).
4. `src/engine/minecraft_combat.py` (whole file): `reset_combat` and `declare_attackers` have no callers. The class is only built in `mode_adapter.py:732-733`. `MinecraftTurnManager.run_turn` never calls the combat manager, and `game.py:138` and `turn.py:286` both handle `None`. Make `create_combat_manager` return `None`.
5. `src/cards/minecraft/alpha.py:870-874 MINECRAFT_STARTER_DECKS`: shadowed by the package dict (`__init__.py:203`). No importer.
6. `tricky_trials.py:238-244 _on_death_summon` (0 uses), and the `kind == "mob"` branch of `_destroy_target` (only `"block"` is used, `:631`).
7. `tricky_trials.py:834-849`: ten cards are built and then filtered out (`_LIMITED_RELEASE_OMITS`). Delete their definitions from the loops; tokens reuse names only as strings. Move the import-time size check (`:853-854`) into the test.
8. Duplicated helpers across the four card files: `_opponent` ×4, `_draw` ×4, `_heal`/`_heal_avatar` ×4, `_damage_target` ×4 with **three different behaviors** (alpha/horror fall back to the first frontmost card; phyrexia is the same but non-combat; MCT opens a PendingChoice), `_aoe_enemy_grid` and `_aoe_enemy_mobs` ×2, `_on_attack_burn` ×2, `_on_death_summon` ×3, `_explore_any` ×2 with different behavior (alpha's is free; MCT's spends the avatar action and double-emits). Keep one effects module.
9. Cards that do nothing or do other than they say. Implement them or delete them, and delete the tests that pin the wrong behavior:
   - *No effect:* Cranial Plating Workshop (`phyrexia.py:526-528`), Throne of Geth (`:538-540`).
   - *"Simplified" to a draw:* Surgical Extraction, Cremate, Despise, Praetor's Grasp (`:616-618`, `646-648`, `666-668`, `675-677`).
   - *Broken economy:* Annihilator Symbol, 5 redstone for 1 stone (`:678-680`).
   - *Text lies:* Hex Parasite destroys where the text says "deal 2" (`:430-432`). Glissa draws on any attack at a grid card, where the text says "when this kills" (`:421-424`). Urabrask grants +1 attack, not Haste (`:370-375`).
   - *Keywords nothing reads:* token keywords (Evoker's Vex, Phantom Flock, The Cave Calls, Skinwalker Trick, Creeper Ambush's deathrattle; tokens get no `card_def`, `handlers/zone.py:716-728`, and `_summon_token`'s `on_death` is ignored, `alpha.py:236-242`). Armor keywords (Elytra, Glistening Cloak, Wraith Cloak, Skin of the Mimicer, Elytra Wings). Weapon siege and infect (Piston Hammer, Netherite Axe, Phyrexian Sword).
   - All are fixed or cut in units 8-11.
10. Effects that write to the shared `CardDefinition`: `alpha.py:366` (Enchanting Table), `phyrexia.py:684-691` (Inkmoth Surge), `horror.py:248-257` (Fog Roll, Bloodmoon Ritual), `horror.py:280-282` (Skinwalker). Probe F proves the leak. Move these to per-object state.
11. `src/ai/minecraft_adapter.py` (908 lines), including 12 bias presets with about 60 lines of changelog comments inside `passive_econ` (`:161-236`) and the unused `difficulty`. Delete once the new bot replaces it, together with its preset test `test_passive_econ_worker_bonus_cap_pivots_off_workers`.
12. Scripts that go with the old bot: `scripts/play/mc_wet_test.py` (LLM pilot harness with pickle state in /tmp; its two-pilot mode is recorded as stalling, `docs/games/minecraft.md`) and `tests/test_minecraft_play_scripts.py`; `scripts/play/minecraft_capability_test.py` (keep only a small `play_one_minecraft_game` runner, which `mc_deck_tournament.py` and `variant_tournament.py` import); `src/cards/minecraft/synergies.py` (only used by the capability harness, `minecraft_capability_test.py:44`); the Minecraft path in `variant_tournament.py:85-112`. **Do not delete** `scripts/phyrexian_overworld/`: `scripts/new_set/art_chatgpt_runner.py:129` imports it.
13. Tests that call hooks instead of playing cards: `tests/test_minecraft_interceptors.py`, 85 tests plus a 49-card skip list. They pin the simplified effects (Surgical Extraction, Cremate, Despise and Praetor's Grasp "expect DRAW"), Glissa-draws-on-attack (`:1177-1186`) and Annihilator Symbol. `test_card_explore_map_*` returns early without asserting (`:721-723`). Replace them with behavior tests through `play_card`.
14. Stale documents:
    - `docs/strategy/minecraft.md` (1,182 lines of pilot logs with false claims, e.g. the Moat rule).
    - `docs/games/minecraft_polish_punchlist.md` and `minecraft_plan_drift.md` (May 2026 telemetry from logs not in the repo).
    - `docs/decks/{builder,miner,night_rush,box_of_horrors}_plan.md` (night_rush is no registered deck).
    - `frontend/src/data/rulesSheets/minecraft.md`: wrong on most points (§6).
    - `prompts/ultra_ai/minecraft.md` points pilots at the stale docs.
    - The docstring at `minecraft.py:5` says "4x4 build grids", but `GRID_SIZE = 3`. The docstring at `alpha.py:22` says armor is "description-only", but armor works (`mode_adapter.py:808-816`).

## 6. What a player meets

**Text at rest** (counted from the JSX):
- *Hand card face* (`MCGameBoard.tsx:128-164`, `354`): name (2-3 words), P/T, rules text clipped to two 10px lines, cost chips ("W1 S1"). Card texts run median 5, mean 5.5, max 23 words (census), so a hand card shows about 8-10 words. Grid cards show only name and P/T.
- *Board:* with 6 cards in hand and 2 mobs and 3 grid cards a side, the board shows about 230 words (estimate). Header about 10. Opponent column buttons ("Col 1 / Avatar") about 9. Opponent mobs about 18. "Hidden. Click Reveal to see exploration progress." 10. Materials and End Turn about 13. Three biome boxes with yields as words ("stone 1 / iron 1") and three buttons each, plus "Select worker", about 30. Your mobs with Attack buttons about 18. Hand about 60. Gear about 11. Footer 8. Sidebar Bed rule about 25.
- *Flavor:* never shown as flavor. The inspector supports a `flavor` field (`CardInspector.tsx:257-268`), but Minecraft never passes one (`MCGameBoard.tsx:524-534`), and the server model has no flavor field. Instead flavor is mixed into rules text: `"This is _my_ world."` (Herobrine), `"JOHNNY."` (Vindicator), the Lost Soul quote, and about 20 clauses such as "Cheap chump that dies for the cause.", "Late-game grinder.", "Hard to remove." (which does nothing), "(a hacker erasing builds)".
- *Placeholder and garbled text:* 109 cards (26%) carry placeholder text, and 63 of those have an effect the text never mentions. Six Workers print a Python dict: "Worker. Mines with bonus {'stone': 1}." (`tricky_trials.py:460`).
- A left click on a hand card opens the inspector modal *and* readies the card (`:349-352`). Nothing uses right-click.

**What tells the player what happened:**
- Nothing for the bot's turn. The server logs only the human's own actions, in vague words ("You acted.", "used an avatar action.", `modes/mc.py:206-226`). The bot's whole turn arrives as one state push, so the board jumps.
- No combat readout or animation. Damage shows only as "Damage N" on tiles.
- Whose turn: the footer line "Your turn: craft, mine, attack, then end turn." or "Waiting for opponent." (`:829-832`), and End Turn is greyed out.
- On screens narrower than `lg`, the sidebar with the log and the error box is hidden (`MCGameView.tsx:141`).

**Missing:** a turn log of both seats; a highlight of what changed; the reason a move was refused; oil counters; opponent hand size, both library sizes, opponent gear; live power (shown P/T is `get_power`, `session.py:2344`, without night, lord or pack bonuses, so Wolf Pack shows 3 while it hits for 3 + Workers).

**Breaks shown from the code:**
1. **Mob-target cards can't target.** "Play" sends no target (`MCGameBoard.tsx:499-505`). Dropping on your own column sends a column, which resolves to the *opponent's* frontmost grid card (`minecraft.py:301-304`). MCT's target prompt lists only grid cards and the avatar (`tricky_trials.py:158-192`). About 15 cards are dead for humans: Putrefy, Herobrine, Glistening Oil, Possession, Drag to the Dark, Wardens Warning, Hex Parasite, The Mimicer, Skinwalker, Compleat, Inkmoth Surge, Fog Roll, Bloodmoon Ritual, Reanimate, Yawgmoth's Will. Disfigure and the "deal N to a target" spells can never hit a mob.
2. **Refused moves report success.** `_run_human_turn` drops the engine's message (`minecraft_turn.py:117`), and `handle_action` answers "Action accepted" regardless (`modes/mc.py:185-202`). "Worker is not ready", "Grid cell is occupied" and "Biome cannot be upgraded further" just do nothing. The client offers some of these moves itself: Explore stays lit on level-3 biomes (`MCGameBoard.tsx:388`), and the day discount is shown as available after it was used (`useMinecraftGame.ts:87-106`).
3. **One AI blocker blocks every human attack.** The UI declares one attacker per request (`useMinecraftGame.ts:150-154`), and blocking never taps, so the same blocker blocks again. Probe E: one Snow Golem blocked two attacks in the same turn. The bot's own attacks go in one declaration, so each human blocker blocks once.
4. **Two loss conditions are invisible.** Oil counters (5 loses) are not in the client state at all. Library size is serialized (`session.py:487`) but not drawn, and decking out ended probe game 1.
5. **Opponent gear is invisible.** Only your own gear is listed (`MCGameBoard.tsx:449-453`, `805-825`). Tools aren't mobs, so the opponent's Diamond Armor (−4 to your hits) and weapon never appear.
6. **The column preview lies for keyworded attackers.** `columnFrontmost` ignores aerial and climb (`:436-447`), so an aerial attacker's target label names a Block it will skip.
7. **Custom decks can't be played.** Any deck id that isn't a starter silently becomes "builder" (`routes/match.py:409`).
8. **The rules sheet (`?`) describes another game:** an "End raid track", a win by "Raid the End and defeat the Ender Dragon", "no graveyard ... reshuffle when the deck empties", "creatures attack the column directly across" (`data/rulesSheets/minecraft.md`). It says nothing of the Bed rule, oil counters or mining limits.
9. **Server-wide card mutation** (probe F) and **permanent end-of-turn pumps** (probe C) change games the player never touched.

**Rules page, wiki, introduction.** There is a wrong 177-word rules sheet behind `?`. There is a long rulebook at `docs/rulebooks/minecraft_rulebook.{html,pdf}` that is closer to the code (it has the Bed and oil rules) but is linked from nowhere in the client. No wiki and no introduction.

## 7. Units of work, smallest first

Each unit names what it changes and deletes, how it is proved, and what it needs first.

1. **Delete dead engine and server code.** Delete `column_for_object`, `is_exposed_grid_object`, `minecraft_exposed_targets` (server and client), `minecraft_combat.py` (`create_combat_manager` returns `None`), `alpha.MINECRAFT_STARTER_DECKS`, MCT's `_on_death_summon`, the ten omitted MCT definitions, and the stale docstrings. *Proof:* grep shows no references; existing tests pass. *Needs:* none.
2. **Stop shared-card mutation.** Enchanting Table's +1, the keyword grants from Fog Roll, Bloodmoon Ritual, Inkmoth Surge and Skinwalker, and the Mimicer go on `obj.state`; `mc_keywords_of` and the weapon attack read card ∪ object. *Proof:* a test plays Enchanting Table in game A, then game B's Iron Sword deals 4 and `MINECRAFT_CARDS["Iron Sword"].mc_attack == 4`. *Needs:* none.
3. **Expire end-of-turn effects.** The Minecraft turn end clears `end_of_turn` PT modifiers, temporary abilities and interceptors (reuse the base cleanup minus damage clearing). *Proof:* Elder Guardian's and Blaze's pumps are gone on the next turn. *Needs:* none.
4. **Return refusal reasons.** The engine result reaches `handle_action`'s response, and the client shows it as a toast by the board, not only in the sidebar. *Proof:* a server test sends `MC_ASSIGN_WORKER` with a sick Worker and gets `success=false, "Worker is not ready"`; a vitest checks the toast. *Needs:* none.
5. **Show the hidden-but-public state.** Serialize oil counters. Show both libraries, the opponent's hand size, opponent gear (weapon attack, armor value) and live power (night, lord and pack bonuses). *Proof:* a session test for the fields; a vitest renders "Oil 3/5" and opponent armor. *Needs:* none.
6. **Fair blocking.** The client declares several attackers in one request (pick attackers, a column each, then Attack), and a mob that blocked can't block again that turn. *Proof:* an engine test where one Snow Golem can't block two declarations in one turn; a vitest for multi-select. *Needs:* none.
7. **Custom decks in matches.** `match.py` accepts saved deckbuilder decks for Minecraft under `DeckRules` (50 cards, 2 copies). *Proof:* a route test plays a saved deck. *Needs:* none.
8. **Card-target model.** Each card declares a `target_kind` (enemy mob, own mob, frontmost grid or avatar, graveyard mob, graveyard action, none). The engine checks it; play mode lights legal targets; the MCT prompt includes battle-row mobs where the text says "target". *Proof:* `play_card` tests where Putrefy destroys a chosen enemy mob, Fog Roll grants only to your own mob, and a play with no legal target is refused with a reason; a vitest for the flow. *Needs:* 4.
9. **Token and gear keywords.** Tokens carry keywords and deathrattles through the token payload into object state. Armor keywords either do something stated or are removed. Weapon siege and infect work in `avatar_attack` or come off the cards. Alex's Scout can mine the turn it is played. *Proof:* a behavior test per card named in §5.9. *Needs:* 2.
10. **Phyrexia honesty pass.** Implement or delete Surgical Extraction, Cremate, Despise, Praetor's Grasp, Cranial Plating Workshop and Throne of Geth. Fix Hex Parasite, Glissa and Urabrask to match their text, reprice Annihilator Symbol, make Toxic Deluge's cost real, make Backrooms Trip mill from the top. Delete the interceptor tests that pinned the old behavior. *Proof:* play-through tests per card. *Needs:* 8.
11. **Structured effects and generated text.** The card factories take effect data, and the rules text is rendered from it. The 109 placeholder texts and 6 dict texts disappear, and flavor clauses move to a `flavor` field. Merge the duplicated helpers into one effects module (§5.8). *Proof:* a test that every card's text is the rendered text of its effects, with no placeholder strings, braces or quotes. *Needs:* 9, 10.
12. **`minecraft_legal_actions.py`.** One enumerator of every legal atomic action: avatar mine, explore and attack; card plays with cells and targets; Worker mines; attack declarations; blocks; end. The server serializes it as `legal_actions`, and the client and bot use it. *Proof:* a property test where every listed action succeeds on a copy, plus a random fuzz of 20 games in which no raw action the engine accepts is missing from the list. *Needs:* 8.
13. **Combat solver.** Exhaustive attack-column and block assignment, scored on copies with the engine's `resolve_combat`. *Proof:* hand-built positions: Bed kill and lethal in one declaration; no chump block when overflow kills anyway; keeps blockers home when the opponent threatens the Bed; digs a 3-deep column with three attackers in front-to-back order. *Needs:* 12, 3.
14. **Fast snapshot/restore for search.** Copy only the Minecraft-relevant state. *Proof:* equal to deepcopy over 500 random positions; at least 10× faster than 13.4 ms. *Needs:* 12.
15. **New bot: turn planner and evaluation** (§4). Beam over legal actions. Opponent-attack and burn terms. Mob targeting, sweeper symmetry, gear-slot check, the mining cap, explore vs mine vs attack, day/night timing, the deck-out clock. *Proof:* beats the current `balanced` adapter in at least 70% of 240 games (12 decks × 2 seats × 10), with caps raised to 60 turns; scenario tests for each blind spot in §3. *Needs:* 13, 14, 2, 3.
16. **Bot vs human combat order.** The bot's turn is split around the block prompt, so its post-combat plays see the resolved board. *Proof:* a test with a human-seat stub. *Needs:* 15.
17. **Mulligan and difficulty.** A keep table per starter deck from offline simulation (checked in). easy/medium/hard from beam width and noise. *Proof:* simulated keep-rate vs win-rate table; ladder win rates rise with difficulty. *Needs:* 15.
18. **Delete the old bot and its harnesses.** Delete `minecraft_adapter.py`, the presets, `synergies.py`, `mc_wet_test.py` and its test, the capability harness (keep the small runner), and the Minecraft path in `variant_tournament.py`. Point `mc_deck_tournament.py` at the new bot. *Proof:* grep; tests pass. *Needs:* 15.
19. **Turn log and highlights.** One log entry per engine action for both seats, from events: "Zombie → Bed −3", "Bed destroyed", "respawned (gear lost)", "oil +2", "mined Cave +1 stone +1 iron". A last-turn strip with icons, changed cards flash, and the bot's turn plays out step by step. *Proof:* a session test where a bot turn yields one entry per action; a vitest. *Needs:* 4.
20. **Quiet card faces.** Name, cost icons, live P/T and keyword icons on the face. Rules text in the left-click inspector or a hover tooltip; flavor only on right-click. Biome yields as icons. Opponent biomes shown, not hidden behind Reveal. Column preview honors the attacker's keywords. *Proof:* a vitest counts words on a fixture board (target at most about 90, down from about 230); screenshots. *Needs:* 11, 5.
21. **Wiki.** Read-only pages generated from the structured card data. Mechanics pages: Bed and respawn, columns and layers, aerial/climb/siege/ranged/reach/infect, day/night, the mining cap, oil, deck-out. Every keyword linked with a tooltip. Replaces `rulesSheets/minecraft.md` and the ultra brief's doc pointers. *Proof:* a test that every keyword on any card has a glossary page, and that each mechanics page links the engine test proving it. *Needs:* 11.
22. **Two-screen introduction.** Shown at the first Minecraft match. Screen 1: break every Bed, then the avatar (or 5 oil), shown on the board map. Screen 2: your turn is one avatar action, mine with Workers, craft, attack a column, end. *Proof:* a vitest shows it once and remembers the dismissal. *Needs:* 20, 21.
23. **Balance against the new bot.** Retune Ender Sovereign, Chamber Champion, Chorus Dragon, Redstone Titan, Echo Warden, Phyrexian Negator and Sonic Boom; make every starter a pinnacle of its archetype. *Proof:* a deck matrix with the new bot in both seats, with every deck inside the agreed spread. *Needs:* 15, 10.
24. **Documents.** Delete the stale strategy doc, the deck plans and the polish reports (§5.14). Write a short strategy page from the bot's evaluation terms. *Needs:* 15, 21.
