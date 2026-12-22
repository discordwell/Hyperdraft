# Hearthstone — reader's note

Read on 2026-12-12 from branch `hd-bots`. Paths are relative to the repo root. Probes are the
scripts in the seat's scratch folder (`.../scratchpad/hd/hearthstone/*.py`); each one played at
most two headless games or a single action, and each result below says what it measured.

## 1. The game in ten lines

1. A turn: gain a mana crystal (max 10), refill, draw (fatigue if empty), then the active player plays cards, attacks and uses the hero power in any order, then ends the turn (`src/engine/hearthstone_turn.py:65-123`, `:145-250`). No stack, no blocking.
2. Win: the opposing hero reaches 0 life (`hearthstone_turn.py:626-635`). Fatigue grows by 1 per empty draw.
3. Its own mechanic is the minion board: up to 7 minions per side, attacker picks the target, Taunt redirects, Charge/Rush skip sickness, Windfury attacks twice, Divine Shield, Freeze, Stealth, weapons on the hero (`src/engine/hearthstone_combat.py`).
4. There is no mulligan. The first player draws 3, the second 4 plus The Coin (`src/engine/mode_adapter.py:514-530`).
5. Cards: the Basic+Classic pool is 406 entries and 380 unique names (`src/cards/hearthstone/__init__.py:37-39`). 12 names are defined twice as different objects (basic.py and classic.py, two also in warrior.py).
6. Decks: 9 fixed class decks of 30 that use 147 unique cards (`src/cards/hearthstone/decks.py:379-389`). Three variants add 2 decks each: Riftclash, Stormrift (52 cards) and Frierenrift. That makes 15 decks.
7. The Draft page opens on the Riftclash variant (`frontend/src/pages/Home.tsx:66`) at medium difficulty (`:68`). In Vanilla the human cannot pick a class; it is random (`src/server/routes/match.py:533-549`).
8. Riftclash adds three global rules that appear nowhere on screen: Convergence, Spell Edge and Frozen Tribute (`src/cards/hearthstone/riftclash.py:1492-1672`).
9. State, from code and probes: bot-vs-bot runs to the end (2 of 2 probe games, 12 and 15 half-turns, 1.5–2.9 ms median per bot turn).
10. A human in Vanilla meets several outright breaks. Targeted spells fizzle, secrets do nothing, the hero cannot attack, and a Mage pays +2 for every card (section 6). Riftclash is playable because its cards auto-target, but it is opaque. Verdict: playable bot-vs-bot, broken for a human in Vanilla, unclear in Riftclash.

## 2. How it is played well

`docs/strategy/hearthstone.md` is an empty template (37 lines, no lessons). The only other guidance is `prompts/ultra_ai/hearthstone.md:15-31`. Its class identities do not match the shipped decks: it lists "Priest = heal & resurrect", "Shaman = elementals", "Druid = token swarm", and it says nothing about Riftclash. What follows comes from the rules and the card pool as they stand.

### What a strong player does every turn
- **Check lethal first, and count every source.** Sources are minions that can attack, weapon, hero power, burn in hand (Fireball 6, Frostbolt 3, Kill Command 3/5 with a Beast, Arcane Shot 2, Eviscerate 2/4 with Combo, Lava Burst 5, Soulfire 4, Holy Fire 5, Starfire 5), charge (Doomguard 5, Grommash 4, or 10 after Cruel Taskmaster/Inner Rage), and buffs (Savage Roar, Bloodlust, Power Overwhelming, Cold Blood). In Riftclash add Spell Edge (+1 on your first spell each turn), Cinder Charges (0 mana, 1 damage) and Molten Overseer's +1 per spell. Subtract taunts you cannot remove. Silence (Earth Shock, Keeper of the Grove, Mass Dispel), Hex, Polymorph, Sap and Execute open a taunt.
- **Spend all the mana.** Pick the set of plays that fits the mana. Do not start with the most expensive card: with 5 mana and a 4, a 3 and a 2, play the 3 and the 2. Use The Coin only when it turns an awkward curve into a full one. Plan Shaman Overload (Lightning Bolt, Lightning Storm, Lava Burst, Feral Spirit, Earth Elemental, Stormforged Axe) against next turn's mana.
- **Know who is the beatdown.** Hunter and Warlock (zoo) race. Steady Shot goes face every turn, and they trade only when the trade is free or the enemy minion would out-race them. Warrior, Priest and Cryomancer control: they trade, gain armor or heal, and win late. Mage, Rogue, Paladin, Shaman and Pyromancer switch roles by matchup. Against a control deck, Mage and Pyromancer are the beatdown.
- **Trade by value, and use several attackers on one target.** Kill a minion whose stats plus effect outvalue what you lose: Knife Juggler, Flametongue Totem, Dire Wolf Alpha, Mana Wyrm, Northshire Cleric, Rift Watcher and Absolute Archivist are engines you kill on sight. Two small attackers often kill one big minion better than one even trade. Attack before casting a spell when the attack sets it up: Cruel Taskmaster or Whirlwind damage enables Execute, and an attack can leave a target undamaged for Backstab. Attack after casting an AoE.
- **Hold hard removal for the cards that win games.** Save Polymorph, Hex, Assassinate, Shadow Word: Death, Mind Control, Execute and Sap for these: Savannah Highmane, Doomguard, Sylvanas, Cenarius, Ancient of War, Ironbark Protector, Fire Elemental, Al'Akir, Grommash, Tirion, Glaciel's Avatar and Rift Guardian. Never Polymorph a 2/3. The opponent's list is known (decks are fixed per class), so the remaining threats are known too.
- **Two-for-one with AoE.** Flamestrike, Blizzard, Consecration (with Equality), Holy Nova, Circle of Healing with Auchenai Soulpriest, Lightning Storm, Fan of Knives, Swipe, Brawl and Whirlwind each pay off against a wide board. Pyromancer's Scorching Surge, Inferno Wave and Ember Tactician do the same. Against Warlock zoo and Paladin, hold one AoE rather than trading early.

### Where this engine's rules differ from the card text (a strong player exploits these)
- **19 cards in the shipped decks pick their target at random** although their text names a choice (static scan, `random_targets.py`). Examples: Blessing of Kings and Blessing of Might hit a random friendly minion (`src/cards/hearthstone/paladin.py:160-168`). Slam and Silence hit a random minion from both sides (`warrior.py:340-346`, `priest.py:408-412`). Holy Smite, Mortal Coil, Cold Blood, Power Overwhelming, Cruel Taskmaster and Shattered Sun Cleric also pick at random. Keeper of the Grove's Choose One is decided by the card (`druid.py:396-410`), and Druid of the Claw always takes Bear (`druid.py:423-431`).
- Good play here means casting these only when the random pool holds nothing but acceptable targets. Cast Blessing of Kings with one friendly minion. Cast Slam or Silence when you have no minions. Use Power Overwhelming as burst with a single attacker.
- **Riftclash Frozen Tribute:** when a frozen minion dies, its controller draws. Killing a frozen enemy gives the enemy a card, so prefer unfrozen targets and do not freeze something you mean to kill this turn. Your own frozen minion cannot attack, so trading it away refunds a card.
- **Riftclash Spell Edge:** cast at least one spell each turn. A 0-mana Cinder Charge is worth 2 damage on an otherwise spell-less turn.
- **Riftclash Convergence:** the side with fewer minions at turn start gets a 1/1. Leaving the opponent one more minion than you hands them a free 1/1 instead of you.
- **Riftclash Pyromancer** wants every turn to be a spell turn: Molten Overseer refunds 1 mana and pings, Volatilerift Mage pings all enemy minions, Ember Channeler grows, Storm Acolyte gains armor. It clears the Cryomancer's 1/3 and 2/3 taunts with Scorching Surge, Inferno Wave and Ember Tactician, and closes with chip damage.
  - Its key problem is Glaciel's Avatar ("Heroes can't take damage from spells"). Keep enough minion damage or AoE to kill the 4/8 taunt before counting on burn.
- **Riftclash Cryomancer** sits behind taunts (Void Sprite, Glacial Sentinel, Frozen Revenant, Cryo Sentinel, Rift Guardian 3/8, Crystal Archive 3/7). Its hero power freezes the enemy's biggest minion every turn, and it draws through Rift Watcher, Absolute Archivist and Glacial Insight. It freeze-locks with Blizzard Golem, Whiteout Protocol, Voidfrost Dragon and Absolute Zero. Void Matrix discounts spells and makes 1/3 taunts.
- **Dead text in Riftclash:** four Riftclash deck cards (6 of 60 slots) mention Rift Storm, which only Stormrift installs: Rift Spark Elemental, Ember Channeler, Inferno Golem, Glaciel's Avatar. Inferno Golem's trigger never fires in Riftclash.

### Deck plans (Vanilla)
- **Mage:** Mana Wyrm plus cheap spells early. Frostbolt and Fireball are removal or 9 reach. Save Polymorph for the threats above. Flamestrike or Blizzard against wide boards.
- **Warrior:** armor and weapons trade (Fiery War Axe, Arcanite Reaper, Gorehowl). Execute after damage. Brawl a board. Grommash plus Cruel Taskmaster or Inner Rage is 10 charge damage.
- **Hunter:** race. Steady Shot every turn. Leper Gnome, Knife Juggler with Unleash the Hounds, Kill Command with a Beast, Savannah Highmane.
- **Paladin:** curve plus Consecration and Truesilver Champion. Equality plus Consecration clears the board. Guardian of Kings and Lay on Hands as sustain. Tirion.
- **Priest:** survive to Mind Control. Shadow Word: Pain (≤3 Attack) and Shadow Word: Death (≥5 Attack). Auchenai Soulpriest with Circle of Healing. Cabal Shadow Priest takes a minion with ≤2 Attack. Northshire Cleric with heals draws cards.
- **Rogue:** tempo through 0-mana removal (Backstab), Combo turns (SI:7 Agent, Eviscerate, Defias Ringleader, Cold Blood), Assassinate for threats, Sprint to refill.
- **Shaman:** Flametongue Totem placement (which the engine does not allow, see section 6), Feral Spirit taunts, Hex, Lightning Storm, Fire Elemental, Bloodlust for burst.
- **Warlock:** flood the board, Life Tap whenever hand < ~8 and life > ~10, Doomguard on an empty hand, Defender of Argus, Dire Wolf Alpha.
- **Druid:** ramp (Innervate, Wild Growth, Nourish) into Ancients and Ironbark. Force of Nature plus Savage Roar is 14 damage at 9 mana.

## 3. The bot today

**How it picks (heuristic, `src/ai/hearthstone_adapter.py`, 2,264 lines).** `take_turn` (`:140-222`) runs in a fixed order:
1. a draw or lethal hero power early (`:156`);
2. Frierenrift attune (`:165`);
3. a loop that plays the highest-scoring affordable card, one at a time, re-scored after each play (`:175-190`, `_choose_card_to_play` `:296-394`, `_score_card_play` `:456-657`);
4. the hero power (`:193`);
5. all attacks, one attacker at a time in board order (`_execute_attacks` `:1660-1705`, `_choose_attack_target` `:1765-1957`).

It looks ahead nowhere. It scores with hand-set constants:
- card cost × 10 plus stats × 5 (`:469`, `:485`);
- regex reads of card text for "deal N damage", "destroy" and "give" (`:1392`, `:1375`, `:1439`);
- a five-part board score (`_evaluate_board_state` `:912-997`);
- a lethal sum (`_calculate_lethal` `:1038-1145`);
- an opponent-lethal estimate (`:1168-1257`).

**What is LLM-driven.**
- On the server, the "ultra" difficulty seat is driven by an external Claude Code or Codex agent. It is spawned per turn with `prompts/ultra_ai/hearthstone.md` and plays through the REST `/action` endpoint (`src/server/routes/match.py:316-329`, `src/server/modes/hs.py:45-53`). Because it uses the human path, its targeted spells fizzle too (section 6).
- The Codex mirror harness (`scripts/play/hearthstone_codex_match.py`) has never made a live model decision: `docs/sets/hearthstone_spice_loop.md:67` records `decision_counts.live_codex = 0`.
- The adapter's own "ultra" setting is reachable only from scripts and tests.

**Decisions it gets wrong, with the cause.**
1. **The default bot is noise.** Medium is the Draft page default (`Home.tsx:68`). It adds up to +7.5 random points to each card score (`:376-379`) and picks a random non-best card 10% of the time (`:385-386`). It sends every targeted damage spell face: Fireball, Frostbolt, Kill Command, Arcane Shot (`_basic_spell_targeting` `:1348-1351`). Each attack is a 50% face-or-trade coin flip (`:1883`, `:1946`, `:1953`). Hard keeps the coin flips (`face_ratio` 0.5, `:1883`, because `use_archetype_detect` is off at `:78`).
2. **It plays the most expensive card first.** `score += cost * 10` (`:469`) with no knapsack, so with 5 mana and a 4, a 3 and a 2 it plays the 4 and wastes 1.
3. **Removal goes on the first target.** "destroy/transform/take control" aims at the highest-threat enemy minion whatever its size (`:1375-1380`). The play loop casts anything affordable (`:175-190`), so Polymorph, Assassinate and Mind Control can land on a 1/1. Nothing holds a card for later.
4. **It plays every card before any attack** (`:174-220`). It never attacks first to set up Execute or to clear a board before a buff, and it never trades before deciding on an AoE.
5. **Trades are one attacker against one defender** (`_is_favorable_trade` `:2017-2099`), picked in board order (`:1682`). It never kills one big minion with two small ones. Overkill is checked only for attack ≥6 into health ≤1 (`:2082`).
6. **The lethal sum is partial** (`:1038-1145`). It ignores charge minions and weapons in hand, Savage Roar, Bloodlust and Power Overwhelming, Spell Edge, and burn that could remove a taunt. The taunt wall counts all taunt health (`:1085-1096`).
7. **"Survival mode" is computed once per turn and cached** (`:1276-1291`). After the bot clears the threatening board mid-turn, it keeps playing defensively.
8. **It is blind to every variant rule.** No reference to Spell Edge, Frozen Tribute, Convergence or Rift Storm exists in the adapter (grep). It has no `make_choice`, so PendingChoice cards in its hand take the card's own `heuristic_pick`.
9. **Some choices are not the bot's at all.** The card code picks the hero power target (Fireblast hits a killable minion unless face is at exactly 1, `src/cards/hearthstone/hero_powers.py:13-53`), battlecry targets (`src/engine/game.py:2762-2763` passes no target), Choose One, and the 19 random-target deck cards. There is no mulligan to make.
10. **Variant cost discounts are lost on its path.** Void Matrix and the Riftclash Throne write `card_type: "spell"` as a string with a negative amount (`riftclash.py:1099-1105`, `:1316-1323`). The bot's cost function compares against `CardType` enums (`:690-697`), so those discounts never apply to the bot.

**Strength, by the evidence there is.**
- Pilot tournaments in `docs/sets/hearthstone_spice_loop.md:93-101` (600 games, 2026-05-10, Riftclash, Stormrift and Frierenrift decks): Aggro 66.2%, Midrange 51.2%, Ultra 47.5%, Control 42.9%, Random 38.3% of 240 games each.
- The "random" pilot (65% mistake chance) won 50–58% in several single iterations (`:28`, `:33`). The heuristic barely separates from noise.
- 205 of 600 games ended by life-total timeout.
- There is no puzzle suite, no fixed reference opponent and no Elo.
- The tests (`tests/test_hearthstone_lethal_awareness.py`, `tests/test_hearthstone_strategy_iteration.py`, `tests/test_hearthstone_ultra_ai.py`) assert private helper outputs, not play quality.

**Speed.** Probe `probe_game.py`: a whole hard-bot turn took 1.5–2.9 ms median and 4.4–7.1 ms max over 2 games (27 turns).

## 4. A bot for this game

**Known and hidden.**
- Known: both boards, life, armor, weapons, mana, hand sizes, deck sizes and graveyards. The opponent's full 30-card list is also known: decks are fixed per class or variant (`decks.py`, `riftclash.py:1412-1481`), so the list minus the cards already seen is exact.
- Hidden: the opponent's hand, both deck orders, and the opponent's secrets. Secrets should be hidden, but the client is sent them today (section 6).
- Chance: random effects (19 random-target deck cards, Arcane Missiles, Knife Juggler, Avenging Wrath) and draws.

**Width and depth.**
- A turn is a sequence of 0–15 own actions and the opponent cannot act inside it (apart from secrets), so the natural search unit is the turn.
- Width per step is plays (≤10 cards × ≤16 targets), attacks (≤8 attackers × ≤8 targets), the hero power and End Turn: typically 5–40 options. Distinct end-of-turn states run from hundreds to tens of thousands (an estimate).
- Games last 12–30 half-turns (probe games: 12 and 15).

**Design that fits.**
- A within-turn planner: beam search over the turn's action sequences, ordered by a cheap evaluation and deduplicated by state hash, with an exact lethal search first. This is the usual shape of strong Hearthstone bots: within-turn search plus a weighted evaluation, from memory, not re-read this run.
- Evaluation features:
  - hero life with armor, valued more as it gets low;
  - board stats weighted by keywords and by "engine" minions;
  - card advantage;
  - an opponent-lethal threat term from a one-ply simulation of the opponent's visible board attacking, plus burn reach estimated from their remaining known list;
  - a hold value for hard removal in hand, scaled by the big threats left in the opponent's list.
- Random actions are chance nodes sampled 2–3 times.
- The opponent's hidden hand is determinized from their known list when the threat term needs it.
- Long-term tree search such as ISMCTS over turns is not needed to beat today's bot. Add it only if the planner plateaus.

**What the engine gives a bot today.**
- **Copy:** `copy.deepcopy(game)` works but is not safe. Probe `probe_copy.py`: all 55 of 55 GameObject/GameState references held in the copy's interceptor closures pointed at the original game, because `make_minion` and the card setups capture `obj` (`game.py:2743-2785`). A simulated trigger in the copy reads or writes the real objects.
- **Copy cost:** 6.5 ms (`probe_copy.py`) to 39 ms (`probe_clone_speed.py`, a loaded machine). Sharing the immutable CardDefinitions cut it to 24 ms.
- **Step:** there is no `apply(state, action)`. Three separate procedures play cards (section 5). `apply_hearthstone_action` (`src/engine/hearthstone_legal_actions.py:115-149`) is async and mutates the game. A real action costs a few hundred µs (a guess from the 1.5–2.9 ms turns).
- **Legal actions:** one function, `legal_hearthstone_actions` (`hearthstone_legal_actions.py:15-39`), and it is incomplete:
  - one bot-chosen target per `requires_target` spell, made by instantiating the AI adapter inside the engine (`:434-443`);
  - no hero power target (`:270-279`);
  - no battlecry targets, Choose One or minion position;
  - neither the human path nor the bot uses it.
- **RNG:** the global `random` module (`classic.py:14`, `paladin.py:164`), so no seeded rollouts.
- **Missing:** a safe and cheap clone, a seeded RNG, one apply, complete legal actions, a visible-only state for bots, and a mulligan.

**Where a cheap model might beat search.**
- **Reading a card nobody scripted.** This is the only real case. Variant cards (about 100) carry long conditional text (section 6), and a role tag per card helps the evaluation: "engine minion, kill on sight", "hold for X", "combo piece". Do it once offline with Claude Haiku, cache it by card name plus a hash of the text, and check it against the engine. It is not needed during play.
- **Mulligan.** Not needed: a per-deck keep table from offline self-play is better and free. The engine has no mulligan yet.
- **Deck choice.** Not needed: decks are fixed.
- **In-play decisions.** No. In the research note on Xia et al. (AAMAS 2025), GPT-4o won only 60%, 24% and 12% of games against tree-search agents of depth 0, 1 and 2 (`docs/yard/research/notes/rl-player/methods.md:104`). Remove the per-turn Claude Code/Codex "ultra" seat once Hard is the search bot.

## 5. Code to tear out

| Path | Why | What proves it safe |
|---|---|---|
| `scripts/smoke_hs_secret_fix.py` | one-off smoke for a fixed bug | 0 references (grep over src, scripts, tests, docs, prompts); covered by `tests/test_hs_secret_fix.py` |
| `scripts/play/play_hearthstone.py` | print demo, both seats AI | 0 references |
| `scripts/stress/stress_test_hearthstone.py`, `scripts/stress/stress_test_stormrift.py` | anomaly stress loops | 0 references |
| `scripts/play/meta_tournament.py` | defines a second set of HS decklists inside a script | 0 references |
| `src/engine/hearthstone_combat.py:27-32` (`HearthstoneAttack`), `:56-58` (`get_attack_decision`), `:444-463` (MTG no-op methods) | dead | grep finds no users. `HearthstoneTurnManager.run_turn` replaces the base loop that would call them |
| `src/engine/hearthstone_turn.py:666-678` | no-op overrides of `_run_beginning/combat/ending_phase` | the HS `run_turn` (`:65`) never calls them |
| `src/engine/hearthstone_mana.py:108-135` (`add_temporary_crystal`, `refill_crystals`, `add_empty_crystal`) | unused | no callers in src; `add_empty_crystal` is called only from `tests/hearthstone/unhappy/test_hs_unhappy61.py:654,666` |
| 12 duplicate card definitions in `src/cards/hearthstone/basic.py` vs `classic.py` (Fiery War Axe and Arcanite Reaper also in `warrior.py`) | two objects per name; Vanilla's star imports pick the last one (`decks.py:13-23`); basic Fiery War Axe has empty text | `dupes.py` lists them; repoint the imports, then a test that every name is defined once |
| Three card-play paths: `hearthstone_turn.py:330-463`, `src/ai/hearthstone_adapter.py:701-876`, `hearthstone_legal_actions.py:343-431` | they disagree on costs, secrets and targets (section 6) | replaced by one engine `play_card`; tests go through it |
| Three cost functions: `hearthstone_turn.py:347-360` (wrong sign, ignores type), `hearthstone_adapter.py:659-699`, `hearthstone_legal_actions.py:446-467`; client `parseMana` ×4 (`useHSGame.ts:231`, `HSHandCard.tsx:37`, `HSCardDetailPanel.tsx:17`, `HSGameBoard.tsx:33`) | three conventions; the client cannot see dynamic costs or modifiers | one engine `effective_cost`; the server sends cost |
| Hero-power activation in the bot, `hearthstone_adapter.py:1621-1656` | duplicates `game.use_hero_power` (`game.py:1082-1130`) | callers switch to the engine call |
| `src/ai/hearthstone_adapter.py` (whole) and `tests/test_hearthstone_lethal_awareness.py`, `tests/test_hearthstone_strategy_iteration.py`, `tests/test_hearthstone_ultra_ai.py` | replaced by the search bot; the tests assert its private helpers | delete in the same change that moves the callers: `src/server/modes/hs.py:25,36`, `hearthstone_legal_actions.py:439`, `scripts/play/variant_tournament.py:439-469`, `scripts/play/stormrift_play.py:34` |
| `scripts/play/hearthstone_codex_match.py`, `prompts/ultra_ai/hearthstone_codex_player.md`, `tests/test_hearthstone_codex_playtest.py` | mirror harness never run live (`hearthstone_spice_loop.md:67`) | keep `hearthstone_legal_actions.py`, which becomes the bot's action module |
| `prompts/ultra_ai/hearthstone.md` and the HS "ultra" external-agent seat | LLM per turn, plays through the broken human path | delete after the search bot ships as Hard |
| `tests/hearthstone/unhappy/` (127 files, 4,689 tests, ~113k lines) | `new_hs_game` copied into 125 files, `make_obj` into 122, `cast_spell` into 95; 82 tests have no assert; 40 assert something always true (`len(x) >= 0`, `True`); all of them call `spell_effect` directly, which bypasses the real play path where the bugs are | scanner `test_audit.py` lists the 122; delete those, move the helpers to one fixture module |
| `tests/test_hearthstone_depth.py:489-520` (depth-gate tests) and `src/depth/calibration/hearthstone.toml` | gates that reward more card text; the owner wants less | the effect tests in the same file stay |
| `docs/strategy/hearthstone.md` | empty template | replaced by the wiki and the bot's own notes |
| `docs/sets/hearthstone_spice_loop.md` | log of the 2026-05 passes; its numbers measure the bot being replaced | history stays in git |
| `frontend/src/data/rulesSheets/hearthstone.md` (rewrite, do not delete) | claims a "secrets area" that does not exist; no mulligan; no variant rules | replaced by the wiki's rules page |

No HS card function is a bare `return []` stub (AST scan, `stubs.py`).

## 6. What a player meets

**Text at rest.**
- **Hand card face** (`HSHandCard.tsx`): mana gem, name, type label, rules text cut at 60 characters (`:53-56`, `:226-230`), up to 3 keyword chips, and stats. Words on the face (`words.py`), mean per card:
  - Vanilla decks: 8.8–11.4. Rules text alone averages 6.1–8.6 words.
  - Riftclash: 14.7. Riftclash rules text averages 18.3 (Cryomancer) and 23.7 (Pyromancer) words, with a maximum of 33. The 60-character cut truncates all 30 of 30 cards in each Riftclash deck, so every card shows half a sentence ("Deal 3 damage to the highest-Attack enemy minion. If it wou...").
  - Stormrift: 19.1–23.5. Frierenrift: 20.7–23.2.
- **Board minion** (`HSMinionCard.tsx:152-166`): name plus up to 2 keyword chips plus attack and health, about 3–5 words.
- **A typical Riftclash mid-game screen** (6 in hand, 4 minions a side; a guess from these means): about 88 words in the hand, about 32 on the board, and about 30 in chrome and sidebar ("Your Turn", "Turn N", "End Turn", "Deck: N", "Hand: N", Connected, Concede, Info/Log, Status, Mana, variant label). That is about 150 words, half of them cut-off rules text. Vanilla comes to about 120.
- **Flavor text:** HS card data has no flavor field (grep finds only a code comment), so none is shown. Hovering any card for 120 ms opens a 280 px panel with the full rules text, and right-click pins it (`HSCardDetailPanel.tsx`, `frontend/src/hooks/useCardPreview.ts:14-21`). The right-click home exists; the card face is what carries too much text.
- **The two hero powers** carry 20 and 15 words (`riftclash.py`). The client shows the opponent's hero power nowhere (`HSHeroPortrait.tsx:137-157`, own only). The opponent's class or hero name is not shown either: only the player name appears.

**What tells the player what happened.**
- **Whose turn:** "Your Turn" or "Opponent's Turn" (`HSGameBoard.tsx:441-444`) and the sidebar status.
- **The bot's whole turn runs server-side in about 3 ms** and the state is broadcast once after it (`src/server/modes/hs.py:62-95`). The player sees one jump: minions appear and life changes.
- **Damage floaters** cover only battlefield minions that survive. The hero portrait has no `data-card-id`, so hero damage is not floated.
- **The Log tab is always empty.** `HearthstoneModeAdapter` does not override `includes_game_log_in_state` (default False, `mode_adapter.py:319-321`), and nothing appends HS entries. Probe `probe_session.py`: 0 log entries sent.
- **The header turn number is blank**, because it reads `.turn` (`HSGameView.tsx:131`) but the server sends `turn_number`.
- **No reason is given when a move is refused.** The server answers "Action accepted" to every HS action once it is queued (`hs.py:184-210`), even when the engine then silently refuses it (mana, board full, taunt). The only client-side reason is "Insufficient mana or no valid target" (`HSGameBoard.tsx:286-290`), computed from the static cost.

**Breaks, each shown from code and, where marked, by a probe.**
1. **Targeted spells fizzle for humans and the ultra seat.** The client never sends a spell target: a click or a drop onto an enemy minion calls `onPlayCard(id)` (`HSGameBoard.tsx:265-270`, `:362-371`, prop type `:73`). The server drops the target anyway (`hearthstone_turn.py:303-307`) and calls `spell_effect(obj, state, [])` (`:415`).
   - Probe `probe_human_fizzle.py`: Fireball spent 4 mana, went to the graveyard and did 0 damage.
   - Deck cards hit: Fireball, Frostbolt, Polymorph, Arcane Shot, Kill Command, Backstab and Mind Control (14 of 270 Vanilla deck slots).
2. **A human Mage pays +2 for every card.**
   - Cause: `create_object` runs `setup_interceptors` in every zone (`game.py:326-333`), and cost auras append to `player.cost_modifiers` during setup (`src/cards/interceptor_helpers.py:3788-3819`). So the two Sorcerer's Apprentices in the library are live from turn 1.
   - On the human path the modifier is added with the opposite sign and its card type is ignored (`hearthstone_turn.py:358-360`).
   - Probe `probe_mage_human.py`: Mana Wyrm (1) could not be played with 1 mana and cost 3. The bot path instead gets a 2-mana spell discount all game (`probe_leak.py`).
   - Also hit: Summoning Portal, Mana Wraith, Pint-Sized Summoner, Venture Co. and Void Anchor.
3. **Secrets do nothing when a human plays them.** The human path has no SECRET branch (`hearthstone_turn.py:367-458`). Probe: Explosive Trap stayed in hand and no mana was spent. Hit: Hunter's two traps and Paladin's two Noble Sacrifice.
4. **The opponent's secrets are revealed.** Battlefield serialization hides only heroes and hero powers (`mode_adapter.py:536-541`, `src/server/session.py:2302-2370`), and the client draws every battlefield object as a minion (`HSGameBoard.tsx:203-211`).
   - Probe `probe_session.py`: the human received the bot's "Explosive Trap" with its full text, and the bot's Fiery War Axe as a minion tile showing 0 attack and 2 durability.
   - From the code, unprobed: the secret tile is also offered as an attack target.
5. **A human cannot attack with the hero or a weapon.** The own hero portrait has no click or drag handler (`HSGameBoard.tsx:553-563`). Weapons in the Vanilla decks: Fiery War Axe, Arcanite Reaper, Gorehowl, Eaglehorn Bow, Truesilver Champion, Sword of Justice, Stormforged Axe, plus Rogue's dagger hero power.
6. **No second Windfury attack.** The client blocks any minion with `attacks_this_turn > 0` (`useHSGame.ts:186`).
7. **Hero power targets cannot be chosen.** The client sends none (`HSGameBoard.tsx:76`), and the effect ignores the payload target anyway (`game.py:2563`, `hero_powers.py:13-53`).
8. **No choice for the 19 random-target deck cards, battlecries or Choose One** (section 2). No placement, so adjacency cards (Flametongue Totem, Dire Wolf Alpha, Defender of Argus) land at the end of the row. No mulligan.
9. **Costs on screen can be wrong.** The client computes playability from the printed cost (`useHSGame.ts:120-134`). Dynamic costs (giants), discounts (Preparation, Sorcerer's Apprentice) and Frierenrift affinity costs of 99 show the printed number.
10. **The Riftclash global rules are invisible.** Only a "RIFTCLASH" label shows (`HSGameView.tsx:203-207`), and Riftclash card text names a Rift Storm rule the mode does not have (section 2).

**Rules page, wiki, introduction.**
- A 180-word rules sheet opens on `?` (`frontend/src/components/lab/RulesSheet.tsx`, `frontend/src/data/rulesSheets/hearthstone.md`). It is partly wrong: it claims a "secrets area" and omits the mulligan and the variants.
- No wiki.
- No introduction.
- The deckbuilder lists HS cards (`src/server/routes/deckbuilder.py:32`).

## 7. Units of work, smallest first

Each unit names what it changes or deletes, the proof, and what it needs first.

1. **Delete dead HS code.**
   - Change: delete the 5 scripts and the dead stubs in section 5's first rows; fix the header `turn` → `turn_number` (`HSGameView.tsx:131`).
   - Proof: grep shows no references; the HS modules import; the surviving HS test files pass.
   - Needs: nothing.
2. **One definition per card.**
   - Change: merge the 12 duplicate definitions and repoint the imports.
   - Proof: a test that every HS card name is defined once; the decks resolve the same cards.
   - Needs: nothing.
3. **Secrets and weapons drawn right.**
   - Change: the server sends opponent secrets as count and owner only; the client draws only MINION in the rows, secrets as icons by the hero, and the weapon on the hero with live durability; show the opponent's class and hero power.
   - Proof: a server test of `get_client_state` (the shape from `probe_session.py`), plus vitest.
   - Needs: nothing.
4. **One cost function.**
   - Change: one engine `effective_cost(card, player, state)` with one modifier convention (CardType enums, positive = discount). Cost auras register only on the battlefield. Fix Void Matrix and the Throne.
   - Proof: regression tests for a human Mage playing Mana Wyrm at 1 mana, Preparation making Fireball cost 1, Void Matrix discounting on every path, and an Apprentice in the library changing nothing.
   - Needs: nothing.
5. **One play path.**
   - Change: one engine `play_card`, `use_hero_power` and `attack`, each returning ok, reason and events, with targets, position and choice parameters. The human handler, the bot and legal actions call it. Delete the three play paths and the bot's hero-power copy.
   - Proof: server-handler tests for a human Fireball on a minion (6 damage) and an Explosive Trap going live; all HS tests green.
   - Needs: unit 4.
6. **Refusals carry a reason.**
   - Change: `hs.py` returns the engine's reason and the client shows it.
   - Proof: a test that attacking past a Taunt returns "must attack a Taunt minion".
   - Needs: unit 5.
7. **A log and a visible bot turn.**
   - Change: an HS log entry per action and death; the bot turn is broadcast per action and the client paces it (about 400 ms per step); hero damage floaters.
   - Proof: a test that a bot turn of N actions yields N log entries; vitest.
   - Needs: unit 5.
8. **Seeded RNG.**
   - Change: `state.rng` replaces `random` in the HS engine and cards.
   - Proof: same seed and same actions give the same state hash in 20 runs.
   - Needs: nothing.
9. **Target specs.**
   - Change: a target spec on `make_spell`, `make_minion` and `make_hero_power`. Convert the 7 `requires_target` deck cards, the 19 random-target deck cards, the Choose One cards, Fireblast and Lesser Heal.
   - Proof: `random_targets.py` reports 0 for deck cards; a per-card test through `play_card` with an explicit target.
   - Needs: unit 5.
10. **Complete legal actions.**
    - Change: `legal_hearthstone_actions` lists every target, choice and position bucket, with no engine→AI import.
    - Proof: a property test that every listed action applies with ok, and that every action the client can send is listed.
    - Needs: unit 9.
11. **Client targeting from the server.**
    - Change: the client takes playable, cost and targets per card from the server; it supports drag-to-target, hero power targets, hero and weapon attacks, Windfury, a placement slot and a Choose One picker. Delete the client rule copies (`canAttack`, `getAttackableTargets`, `canPlayCard`, the `parseMana` copies).
    - Proof: vitest plus a headless server test per action type.
    - Needs: unit 10.
12. **Mulligan.**
    - Change: the standard rule (replace any of 3 or 4, Coin to the second player) in the engine, a client screen, and a bot keep rule.
    - Proof: start-of-game tests.
    - Needs: unit 5.
13. **Less text on the card face.**
    - Change: the hand face shows cost, name, stats and keyword icons only; full text on hover or right-click; variant global rules as three icon badges with tooltips. Rewrite Riftclash text to ≤12 words and remove its Rift Storm clauses.
    - Proof: `words.py` shows ≤6 face words per card; vitest.
    - Needs: unit 3.
14. **A faithful clone.**
    - Change: a closure-aware deepcopy (copy closure cells through the shared memo, share CardDefinitions), plus a clone-divergence test that plays every card of the 15 decks on the original and on the clone.
    - Proof: `probe_copy.py` reports 0 references to the original; 0 divergent cards; the copy time is recorded on an idle machine.
    - Needs: unit 8.
15. **Search bot v1.**
    - Change: a turn planner (beam search plus exact lethal over legal actions on clones, an evaluation function) that reads only the visible packet. It replaces `hearthstone_adapter.py` and its 3 test files.
    - Proof: ≥90% on a puzzle suite of ≥30 lethal, trade and removal-hold positions; ≥70% over ≥200 games against the old "hard" on an idle machine; ≤1.5 s per turn at p95.
    - Needs: units 10 and 14.
16. **Opponent model.**
    - Change: determinize the opponent hand from the known list; a one-ply opponent response in the evaluation; chance sampling.
    - Proof: ≥55% against v1; a test that hidden cards do not change decisions.
    - Needs: unit 15.
17. **Tuning and difficulty.**
    - Change: offline weight tuning by self-play against the strongest version so far. Difficulty becomes Regular or Hard as a search budget; delete easy, medium and random noise.
    - Proof: tuned beats untuned ≥60%.
    - Needs: unit 15.
18. **Mulligan policy.**
    - Change: a per-deck keep table from self-play.
    - Proof: a keep-table win-rate lift.
    - Needs: units 12 and 15.
19. **Retire the HS "ultra" LLM seat** and its prompts and mirror harness.
    - Proof: HS offers Regular and Hard only; tests pass.
    - Needs: unit 15.
20. **HS wiki.**
    - Change: generated from the card definitions (all cards, stats, keywords), a keyword glossary with links and tooltips, exact rules (turn, mana, hand 10, board 7, fatigue, overdraw, mulligan, the variant rules), and each rule mapped to a test.
    - Proof: a build check that every card and keyword appears and every rule has a test.
    - Needs: units 9 and 12.
21. **Two-screen introduction.** Screen 1: mana, play, attack, hero power, end turn. Screen 2: taunt, kill the hero, fatigue. Shown on the first HS game and skippable.
    - Proof: vitest; the browser check comes at the very end.
    - Needs: unit 11.
22. **Consolidate the unhappy tests.**
    - Change: one fixture module; delete the 122 assert-free and always-true tests; route the card tests through `play_card`.
    - Proof: `test_audit.py` reports 0; suite time recorded.
    - Needs: unit 5.
23. **Decks to pinnacle.**
    - Change: re-tune decks against the strongest bot, and decide what the variants and the default are (see doubts).
    - Needs: unit 17.
