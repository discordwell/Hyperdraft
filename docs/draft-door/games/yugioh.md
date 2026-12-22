# Yu-Gi-Oh! (`yugioh`) — reader's note

Read 2026-12-12 on branch `hd-bots`. Every line reference is to this tree.
Probes (scripts in the reader's scratch folder, `hd/yugioh/`): two
instrumented hard-vs-hard games, 40 hard-vs-hard playouts on the four
"Optimized" decks, a deep-copy test, and a static census of the eight decks
the Draft door offers. No test suite or tournament was run.

## 1. The game in ten lines

1. A turn is Draw (the first player skips it on turn 1), Standby, Main 1,
   Battle (skipped on the game's first turn), Main 2, End (discard down to 6).
   See `src/engine/yugioh_turn.py:143-244`.
2. A player gets one Normal Summon or Set per turn. Level 5-6 needs 1
   tribute and Level 7+ needs 2 (`yugioh_turn.py:460-475`). Each monster
   attacks once, and the attacker picks the target. In ATK vs ATK the lower
   monster dies and its owner takes the difference. In ATK vs DEF the
   defender dies with no damage, or the attacker takes `DEF - ATK`. With no
   monsters in the way, a monster attacks directly
   (`src/engine/yugioh_combat.py:91-235`).
3. A player wins by taking the opponent from 8000 LP to 0, or when the
   opponent must draw from an empty deck (`yugioh_turn.py:130-136`).
4. The game's own mechanic is the hidden board: monsters are set face-down
   and spells/traps are set, and a set trap waits one turn. **In this engine
   nothing can be activated on the opponent's turn.** Only the active player
   is ever asked for an action (`yugioh_turn.py:246-343`;
   `src/server/modes/ygo.py:157-158`). The chain module has no production
   caller (§5). Traps are therefore your own removal, usable one turn after
   you set them.
5. Cards: `ygo_starter.py` (35 definitions), `ygo_classic.py` (37) and
   `ygo_optimized.py` (51). The eight decks at the Draft door use about 112
   distinct names. Four decks are "Optimized" (Goat Control, Monarch Control,
   Chain Burn, Dragon Beatdown) and four are "Starter" (Yugi, Kaiba, Warrior,
   Spellcaster) (`src/server/routes/match.py:122-145, 439-457`). Beyond
   Kamigawa (246 cards, 5 decks, 10,713 lines in
   `src/cards/yugioh/beyond/kamigawa/`) has no path from the server or the
   client: `kamigawa` does not appear in `src/server` or `frontend/src`.
6. Bot vs bot, games run to an end. In 40 seeded hard-vs-hard playouts on
   the Optimized decks, all 40 ended at LP 0, after 10.2 turns on average
   (min 5, max 22). A whole game took 2.75 ms (probe).
7. For a human the game is broken in five places, all in §6: a human cannot
   Tribute Summon, cannot activate a set trap, sends targeted spells with no
   target, has no control for monster effects, and has no Extra Deck summon.
8. In each Optimized deck, 12-17 of the 40 cards do nothing or do something
   other than their text (census, §5 and §6).
9. The rules sheet and the Draft-door blurb promise a chain system that does
   not exist (`frontend/src/data/rulesSheets/yugioh.md:13-15`;
   `frontend/src/components/lab/engineMeta.ts:71-83`).
10. Verdict: playable as bot-vs-bot, unfinished as a rules engine, broken for
    a human.

## 2. How it is played well

The strategy doc `docs/strategy/yugioh.md` is an empty template. Its
"principles" and "playbook" sections say "(Empty.)". The only playing advice
in the repo is in `prompts/ultra_ai/yugioh.md:94-106`, which says "Set
spells/traps that disrupt next turn (Mirror Force, Solemn Judgment)". That
advice assumes a response window this engine does not have. Below are the
rules as the code runs them today, followed by what changes once responses
exist (unit U8).

**What the code makes true, and why it decides play:**

- **Attacking is free.** The defender cannot respond, so Mirror Force,
  Sakuretsu Armor, Dimensional Prison, Magic Cylinder and Negate Attack never
  stop an attack. Effects keyed on battle never fire: battle destruction and
  battle damage are applied without events (`yugioh_combat.py:237-260`;
  `yugioh_turn.py:309-315` only appends them to a list). So Spirit Reaper and
  Marshmallon die in battle, Mystic Tomato and Masked Dragon recruit nothing,
  and Airknight Parshath draws nothing. The only risk in an attack is the
  hidden DEF of a face-down monster (Giant Soldier of Stone 2000, Gravekeeper's
  Spy 2000, Des Koala 1800, Stealth Bird 1700) and its FLIP effect. Man-Eater
  Bug destroys the first opposing monster in the zone list, which can be the
  attacker (`ygo_starter.py:119-141`).
- **Every trap is a slow sorcery.** A trap set on turn N is played in your own
  Main Phase on turn N+1 or later (`yugioh_turn.py:711-755`). Mirror Force
  becomes "destroy every face-up ATK monster the opponent has", a one-sided
  Raigeki that misses set monsters. Torrential Tribute becomes Dark Hole.
  Sakuretsu, Dimensional Prison and Bottomless Trap Hole each remove one
  monster you choose, and Bottomless does not check for 1500 ATK
  (`ygo_optimized.py:390-416`). Magic Cylinder deals the printed ATK of a
  monster you target to the opponent (`ygo_classic.py:298-316`). Ring of
  Destruction destroys one monster and deals its ATK to both players.
- **A set card is a liability until it fires.** Heavy Storm hits both sides
  (`ygo_optimized.py:223-234`). Mobius destroys up to 2 S/T, and when the
  opponent has none it destroys yours (`ygo_optimized.py:971-974`). MST and
  Stamping Destruction pick off one set card each. Stamping Destruction
  deals 500 even without a Dragon (`ygo_optimized.py:1896-1914`).
- **Position is defence against sweepers, not against battle.** Mirror Force
  hits only ATK position, and nothing limits position changes on the turn a
  monster is summoned (`yugioh_turn.py:616-649` tracks only once per turn). So
  a monster can attack and then switch to DEF in Main 2.
- **Games are short.** At 10 turns on average, tempo decides most games.
  Card advantage pays only when it arrives by turn 4-6.

**Strongest lines, by deck (Optimized decks, rules as they are):**

- *Dragon Beatdown* is the tempo deck. Open with a 1900-2000 beater: Luster
  Dragon, Cave Dragon or Spear Dragon. Cave Dragon has no attack restriction
  in code and Spear Dragon has no piercing, so both are plain beaters.
  Attack every turn. Use Raigeki or Dark Hole before attacking, not after, so
  the attackers go direct. Tribute Armed Dragon LV5 (2400) off Masked Dragon.
  Use its effect only when the first monster in your hand is a cheap one: the
  code discards the first monster in hand, not your choice
  (`ygo_optimized.py:1745-1786`), so it can discard Blue-Eyes. In the two
  instrumented games, Dragon Beatdown beat Goat 8000-0.
- *Monarch Control* is a 2-for-1 engine. Turn 1, set fodder (Gravekeeper's
  Spy, Sangan, Mystic Tomato, Treeborn Frog). Turn 2, tribute Zaborg
  (destroys their best monster) or Caius (banishes their best face-up
  monster, and deals 1000 if it was DARK). Tribute Mobius only when the
  opponent has set cards. Thestalos discards the last card in their hand,
  which is the one they drew most recently (`ygo_optimized.py:1015-1045`).
  Cyber Dragon is Level 5 with no special summon in code, so it needs a
  tribute itself. Soul Exchange and Enemy Controller do nothing.
- *Goat Control* has the deepest removal: Raigeki, Dark Hole, Mirror Force,
  Torrential, Ring, 2 Sakuretsu, 2 Dimensional Prison, Bottomless and
  Nobleman. Its beaters are thin: Airknight 1900 (Level 5), Tribe-Infecting
  Virus 1600, Breaker 1600 (the +300 is never read: `ygo_starter.py:189` vs
  `yugioh_helpers.py:47-48`), and D.D. Warrior Lady 1500 (vanilla). Hold the
  sweepers until the opponent has two monsters or one you cannot beat. Use
  Nobleman on face-down monsters. Black Luster Soldier is a vanilla 3000 that
  needs two tributes. Book of Moon, Swords of Revealing Light, Call of the
  Haunted and Sinister Serpent are blanks.
- *Chain Burn* has no stall in code: Gravity Bind, Messenger of Peace, Level
  Limit and Swords do nothing, so it must race. Cast Ookazi (800) whenever.
  Play Just Desserts (500 per opposing monster) at 3+ monsters, and Secret
  Barrel (200 per card on their field and in hand) when they hold 7+. Flip
  Des Koala (400 per card in hand) when their hand is 4+. Stealth Bird flips
  once for 1000, since nothing turns it face-down again. Target Magic
  Cylinder at their highest printed ATK. Hold Ring of Destruction as the
  finisher for when their LP is at or below the target's ATK and yours is
  above it. Lava Golem is a 3000 vanilla that needs two tributes.

**Common mistakes (made by the bot today and likely by a new player):**
summoning a 1400-1600 monster face-up into a bigger one; using Torrential
or Dark Hole while your own board is bigger; using Mirror Force or
Sakuretsu when every opposing monster is face-down (they hit nothing); using
burn traps at their smallest value; using Magic Cylinder with no target;
tributing Mobius into an empty enemy backrow; attacking a face-down
2000-DEF wall with a 1900 and taking 100; and keeping more than 6 cards in
hand, since End Phase discards the last cards with no choice
(`yugioh_turn.py:350-364`).

**After responses land (U8):** set traps become the defender's tools.
Attacking into two or more set cards then costs something: lead with your
weakest attacker to draw out Mirror Force, and keep a monster in DEF. Use
Heavy Storm and MST in your Main 1 before you attack. Solemn Judgment and
Bottomless Trap Hole punish a single big Tribute Summon, so bait with a
smaller monster first. The bot in §4 is planned to be built after U8, so
that it learns this game rather than the one played today.

## 3. The bot today

**How it picks an action.** `src/ai/yugioh_adapter.py` holds a rule list.
The turn manager calls `get_main_phase_action` repeatedly
(`yugioh_turn.py:255-257`), and the adapter returns the first rule that
fires (`yugioh_adapter.py:42-109`):

0. lethal burn spell (hard/ultra only: Ookazi at 800 or less, Lightning
   Bolt);
1. `_pick_normal_summon` — highest ATK (hard), a strategy `summon_priority`
   order, or a random monster (medium, `random.shuffle` at line 155);
2. `_pick_set_monster` — runs only if no summon was found;
3. `_pick_flip_summon`;
4. `_pick_monster_ignition` — scores card text by keywords
   (`yugioh_adapter.py:584-626`);
5. `_pick_spell_activation` — a table of named cards, then a text-keyword
   fallback (`yugioh_adapter.py:277-451, 933-987`);
6. `_pick_trap_activation` — the first set trap whose text contains
   "destroy/banish/return" (when the opponent has any monster) or
   "draw/damage/inflict";
7. `_pick_set_trap` — sets the first trap in hand;
8. `_pick_position_change`.

In battle, `should_enter_battle` → `get_battle_action`. On hard,
`_pick_best_battle_attack` scores each (attacker, target) as damage plus the
printed value of the target plus the best follow-up by one other attacker
(`yugioh_adapter.py:740-808`). That follow-up is all the lookahead it has.
There is no evaluation of a whole position and no model of the opponent's
next turn. Hidden cards are not peeked at: face-down monsters are attacked
only at 1500+ ATK on hard. "ultra" runs the same code as "hard" (every
branch tests `in ("hard", "ultra")`).

**Decisions it gets wrong, with the code that causes them:**

1. **Fires Torrential Tribute into its own board.** The trap rule fires any
   "destroy" trap whenever the opponent has at least one monster, and never
   looks at its own board (`yugioh_adapter.py:509-515`).
2. **Wastes Mirror Force and Sakuretsu on face-down boards.** The target is
   the best *visible* monster. With none visible the trap still fires, with
   no target, and hits nothing (`yugioh_adapter.py:508-515`).
3. **Fires Magic Cylinder with no target.** It takes the "damage" branch,
   which sends no target (`yugioh_adapter.py:517-518`), and the resolve
   returns nothing without one (`ygo_classic.py:301-316`).
4. **Fires burn traps at minimum value.** Just Desserts goes off at one
   opposing monster (500), and Secret Barrel goes off as soon as it can. No
   rule sets a threshold (same lines).
5. **Equips Snatch Steal to its own monster.** No named branch exists, so
   the generic Equip rule targets its own best monster
   (`yugioh_adapter.py:437-441`).
6. **Plays blanks as if they worked.** Book of Moon is aimed at the biggest
   attacker (`369-375`), and Swords, Messenger and Level Limit are
   activated (`405-429`). None has an effect in code.
7. **Summons before it thinks.** Rule 1 always summons face-up if any monster
   qualifies. Medium picks one at random. Setting is considered only when
   nothing can be summoned (`yugioh_adapter.py:61-71, 141-155`).
8. **Reads printed stats only.** Every ATK/DEF read is `card_def.atk` /
   `card_def.def_val` (lines 124-125, 255, 542-543, 684, 713, 791-795), never
   `get_ygo_atk`. Equips and lords are invisible to it.
9. **Discards the cards it just drew.** On Graceful Charity it throws away the
   two new cards whatever they are (`ygo_optimized.py:170-172`, used as
   `heuristic_pick`).
10. **Never uses the Extra Deck or a special summon.** No rule exists for
    either.

**How strong it is.** The only win-rate record is
`docs/sets/ygo_spice_loop_20260510.md`: 1,950 self-play games across
"variants". "easy" (labelled `random`) won 39.2% and the best hard variant
won 57.1%. The variants differ only by an archetype string
(`scripts/play/variant_tournament.py:619-666`). Run-to-run variance in these
tournaments is 15-18 points (owner memory), so the gap from easy to hard
barely clears the noise. The deck-tuned `deck_strategy` variant (55.1%) did
no better than generic hard. No game against a strong player is on record.
The Codex referee harness logged "0 live / 10 fallback"
(`docs/sets/ygo_codex_mirror_round2_20260510.md:21`).

**How it is measured.** `tests/test_yugioh_ai.py` and
`tests/test_yugioh_strategy_iteration.py` assert single decisions, plus "5 of
10 games finish" (`test_yugioh_ai.py:204-235`). The variant tournament and
the wet tests run self-play. `src/cards/yugioh/deck_quality.py` scores decks
by keywords in card text, so it counts Book of Moon as removal.

**Speed.** Measured over 143 decisions in two games: mean 5-13 µs per
decision, max 0.48 ms.

**Measurement break.** In bot-vs-bot and Watch-bot games, one adapter
serves both seats with bot 1's deck strategy, so bot 2 plays its deck with
the other deck's priorities (`match.py:485-495`; `bot_game.py:340-343`).

**LLM-driven parts today.** The heuristic adapter calls no model. A seat
set to difficulty "ultra" is detached from the adapter and driven by an
external `claude`/`codex` CLI agent spawned once per AI turn
(`src/server/session.py:286-308`, `modes/ygo.py:44-52`, prompt
`prompts/ultra_ai/yugioh.md`). It acts through the same API as a human, so
it shares the human's limits in §6. `scripts/play/yugioh_codex_match.py`
is a model-free referee for LLM mirror matches. It has never been run live.

## 4. A bot for this game

**Known and hidden.** Known: everything face-up, both graveyards and
banished piles, LP, hand and deck counts, and the opponent's decklist (the
Draft-door decks are fixed public lists). Hidden: the opponent's hand, the
identities of set cards and face-down monsters, and both deck orders.

**Width and depth.** A main phase offers about 5-30 legal actions: up to 7
hand cards × {summon, set, activate, set S/T} plus targets, field position
changes and effects. A turn is a chain of about 3-8 actions. Battle is at
most 5 attackers × 6 targets per declaration. Games last about 10 turns
(probe). Today the turn is a single-agent planning problem, because the
opponent cannot act during it. Chance enters only through draws and searches
(Pot of Greed, Graceful Charity, Dekoichi, Sangan) and through hidden
face-down DEF and FLIP effects. After U8 the opponent makes decisions inside
your turn: trap responses at attack and summon.

**Design that fits.** Use a per-turn planner over the engine's own legal
actions and apply. Beam-search sequences of own-turn actions to the end of
the turn, on cloned states. Score each end-of-turn state with an evaluation:

- LP difference, steep near 0;
- effective ATK on board vs the opponent's;
- cards on field plus cards in hand;
- live set removal;
- our lethal next turn, and their lethal against us;
- deck-out risk.

Fit the weights by self-play hill-climb against the previous version.
Handle hidden information by determinization: sample the opponent's hand,
set cards and face-down monsters from what remains of their public
decklist, and take the plan with the best mean score over K samples.
Perfect-information Monte Carlo is adequate while responses are only
"respond or pass". Move to information-set MCTS only if the beam bot
loses to an LLM pilot on bluff-type spots (attacking into set cards).
Scripted priorities are needed only for card-specific choices the search
cannot see cheaply: Tribe-Infecting Virus's declared type, Armed Dragon's
discard and Graceful Charity's discard. Each can also be a small search
of its own.

**What the engine gives a bot today:**

- *Copy.* `copy.deepcopy(game)` takes 4.9 ms, which is too slow for a
  beam. It is also unsound: in the probe, all 40 interceptor closures in the
  copy still pointed at the **original** GameObjects, so an effect that
  writes `obj.state` writes into the real game.
- *Rollout.* Building a fresh game takes 4.3 ms. A full hard-vs-hard playout
  takes 2.75 ms. So a whole game costs less than one deep copy.
- *Step.* One AI turn on the copy took 0.1-0.2 ms.
- *Legal actions.* There is one function, `legal_yugioh_actions`
  (`src/engine/yugioh_legal_actions.py:385-506`), and it is neither complete
  nor authoritative:
  - it offers only the top 3 targets by printed ATK;
  - it offers no activation of set spells;
  - it fixes the tributes to the two weakest monsters;
  - it detects ignition effects by card text;
  - it emits an `enter_battle` action that the turn manager does not handle
    (`yugioh_turn.py:376-393`).

  The server validates with its own partial checks (`modes/ygo.py:291-364`),
  and the turn manager silently drops actions it cannot do.
- *Apply.* There is no pure apply. Main actions go through
  `_execute_action` (`yugioh_turn.py:371-405`) and attacks through
  `combat_manager.resolve_attack`. Phase changes happen only inside the async
  `run_turn` loop, which pulls actions from callbacks.

**What it lacks, in build order:**

1. One `legal_actions(game, pid)` that the server validates against and the
   client highlights from.
2. A synchronous `apply(game, action)` that includes phase moves.
3. A clone that rebuilds interceptors against the copied objects. The
   target is ≤1 ms.

With those, a beam of width 20 and depth 6 costs about 120 clones, about
0.1-0.2 s per turn. That fits a 200 ms per-decision budget at p95.

**Where a cheap language model might beat search:**

- *Reading a card nobody scripted* (a profile of role, target rule and
  timing). The card pool is fixed (about 112 names; 246 more if Beyond
  Kamigawa is ever wired), so do this once, offline, cache it as checked-in
  JSON, and test it. It is not needed at all for the 112 hand-coded cards.
- *Mulligan.* Yu-Gi-Oh! has none.
- *Deck choice for the bot.* Settle it offline from a self-play matchup
  matrix. No LLM is needed.
- *Explaining the opponent's turn to the player.* This is not a decision.
  Templates from the event log suffice.

So no live Haiku call is needed. Use Haiku at most once, offline, when new
cards arrive.

## 5. Code to tear out

"No caller" means a grep of `src tests scripts frontend/src` for the name
outside its own file.

| Path | Why | What proves it safe |
|---|---|---|
| `src/engine/yugioh_chain.py` (215 lines) + `tests/test_yugioh_chain.py` | Chain/LIFO manager is never called in play; `resolve_chain` swallows every error (`:160-165`). U8 builds the response window fresh. | Only callers: its own test, `tests/test_beyond_kamigawa.py:871,887,1332`, and a TYPE_CHECKING import in `yugioh_spells.py:25`. |
| `src/engine/yugioh_spells.py` (284 lines) | `YugiohSpellTrapManager` is a second spell/trap path that play never uses. The turn manager has its own `_do_activate_spell/_trap` (`yugioh_turn.py:653-755`). Tests built on it check a path players never reach. | Callers are tests only: `test_yugioh_cards.py`, `test_yugioh_interceptors.py`, `test_yugioh_chain.py`, `test_beyond_kamigawa_depth.py`. Port those tests to `_execute_action` first. |
| `YugiohTurnManager._inline_resolve_attack` (`yugioh_turn.py:895-1014`) | Fallback for a missing combat manager, which `game.py:103,133` always wires. It duplicates `yugioh_combat.py`. | Only callers: `tests/test_yugioh.py` (9 calls). Point them at `combat_manager.resolve_attack`. |
| `get_monsters_on_field`, `get_spell_traps_on_field` (`yugioh_turn.py:1177-1205`); `_cleanup_end_of_turn` (`:1142-1144`, body `pass`) | No caller, or a stub. | grep: zero callers. |
| `YugiohCombatManager.get_attack_targets` (`yugioh_combat.py:64-89`) | Unused in play. | Only `tests/test_yugioh.py:566`. |
| `search_deck`, `search_deck_by_subtype`, `search_deck_by_name`, `add_from_gy_to_hand`, `make_ygo_send_to_gy_trigger` (`yugioh_helpers.py:160-181, 596-735`) | No production caller, while cards hand-roll their own searches (`ygo_optimized.py:545-564`, `ygo_starter.py:247-265`). | grep: 0 calls in `src` (`add_from_gy_to_hand`: 1 test). Either delete them, or delete the hand-rolled copies and use these. |
| Giant Germ second body (`ygo_optimized.py:1442-1511`) | Code after a `return`. | Unreachable by construction. |
| `_kuriboh_resolve` (`ygo_classic.py:38-42`) | Defined, never passed to `KURIBOH`. | `KURIBOH` (`:44-50`) has no `resolve=`. |
| Duplicate imports (`ygo_optimized.py:18-22`) | `make_ygo_summon_trigger` and `make_ygo_destroy_trigger` imported twice. | Lint. |
| Duplicate card definitions | Marshmallon (`ygo_classic.py:97` and `ygo_optimized.py:1422`, different rules); Luster Dragon, Spear Dragon, Mountain (starter vs optimized); Enemy Controller (classic vs optimized); Swords of Revealing Light (starter has no resolve, classic has one, and the Optimized decks use the starter copy); Summoned Skull and Giant Soldier (starter vs classic); Dark Hole, MST, Monster Reborn, Mirror Force (identical bodies in starter and classic). | One module, one definition per name. Test: every name in every offered deck maps to one definition. |
| `strategy['priorities']` prose in the four strategy dicts (`ygo_optimized.py:946-954` etc.) | Read by nothing. | grep `priorities`: only copied by `variant_tournament.py:551`. |
| `src/cards/yugioh/deck_quality.py`, `deck_builder.py`, `scripts/play/yugioh_deck_quality_report.py`, `tests/test_yugioh_deck_quality.py` | Keyword-in-text proxy scores (`deck_quality.py:49-56`); it counts blanks as removal. | Callers: `src/cards/yugioh/__init__.py:17-24` re-export, the report script, the codex and variant scripts. Replace with the self-play fire census. |
| `YGO_CHAIN_RESPONSE`, `YGO_CHAIN_PASS` (`src/server/session.py:66-67`) and `chain_links` (`:701`) | Accepted action types that map to nothing (`modes/ygo.py:170-203`); `chain_links` is always `[]`. | No code fills or reads them. The client lists them only as types (`frontend/src/types/game.ts:39-40`). |
| `_yugioh_extras` (`src/server/services/game_registry.py:190-198`) | Reads `ygo_attribute`, `ygo_level`, `ygo_atk` and others, attributes `CardDefinition` does not have, so every value is `None`. | Fix to `attribute/level/atk/def_val`, or delete. |
| Deck tables copied in `match.py:439-457`, `bot_game.py:292-305`, and the hard-coded legacy list at `match.py:136-144` | Three copies of one registry. | Read from one `YGO_DECKS` dict. |
| `scripts/play/yugioh_codex_match.py`, `prompts/ultra_ai/yugioh_codex_player.md`, `tests/test_yugioh_codex_playtest.py` | One-off LLM-mirror referee; 0 live runs. | Only its own test imports it. Fold into the U7 legal-actions API or delete. |
| `scripts/wet/wet_test_ygo_hard.py`, `scripts/wet/wet_test_ygo_bvb.py` | Need a live server on 8030; one-off. | Not in `scripts/ci_quick.sh`. Move the ten "try to break it" cases (`wet_test_ygo_hard.py:3-14`) into server-mode unit tests, then delete. |
| `frontend/src/data/ygoCardArt.ts` + `scripts/fetch_ygo_art.py` | A second copy of `image_url`, which card defs already carry; both hotlink `images.ygoprodeck.com`. | Every offered card has `image_url` except a few starter tokens. Check before deleting. |
| `docs/sets/ygo_spice_loop_20260510.md`, `docs/sets/ygo_codex_mirror_round2_20260510.md` | Process logs whose claims predate this read. | Docs only. |
| `docs/strategy/yugioh.md` | Empty template. | Replace with §2 when the wiki lands. |
| `tests/test_beyond_kamigawa_full.py` | Module-level `pytest.skip`; 0 asserts under pytest. | Prints PASS/FAIL only. |
| `tests/test_yugioh_ai.py::test_ai_difficulty_levels` (`:161-166`) | Asserts that the constructor stored a string. | It asserts nothing about play. |
| **Decision, not certain:** Beyond Kamigawa (`src/cards/yugioh/beyond/` 10,713 lines; tests 2,391 lines; `scripts/play/beyond_kamigawa_wet_test.py`, `bk_event_trace.py`, `kamigawa_balance_report.py`, `scripts/beyond_kamigawa/fetch_ygo_refs.py`) | Unreachable from the Draft door. It relies on mechanisms that do not run: Ninjutsu from hand cannot activate (`yugioh_turn.py:847` requires the monster zone); 35 `YGO_CHAIN_LINK` markers have no handler; 6 `PHASE_CHANGE` filters never fire; Extra Decks of Synchro, Xyz, Link and Pendulum have no summon path. The owner asked for this set (memory, 2026-05). | Default: no work this program. Wire it after U8 and U9, or delete it; either way is undoable from git. |
| **Decision:** `src/engine/yugioh_summon.py` (562 lines) | Fusion, Synchro, Xyz, Pendulum, Link and Ritual procedures with no production caller. None of the Optimized decks has an Extra Deck. | Callers: `tests/test_yugioh_summons.py`, `test_yugioh_cards.py:400`. Delete together with the legacy Extra Decks (U5), or wire it if Beyond Kamigawa is kept. |

## 6. What a player meets

**Text at rest.** Card faces are nearly wordless. Field and hand cards
render at `sm` (64×88 px). A card with art shows only ATK/DEF at 6 px. A
card without art shows its name at 6 px. Rules text appears only on `lg`
cards without art (`frontend/src/components/game/YGOCard.tsx:186-237`). The
board carries about 79 words and numbers at rest:

| Area | Words and numbers |
|---|---|
| Header (`GameViewLayout.tsx:80-140`) | 15 |
| Opponent bar | 9 |
| Phase pills | 8 |
| My bar | 9 |
| Action bar | 4 |
| Sidebar Info tab (`YGOGameView.tsx:258-325`) | 34 |

Much of it is repeated: LP twice, the phase three times (header, pills,
sidebar), whose turn three times, and deck and GY counts twice. For Yu-Gi-Oh!
the "too much text" complaint is less about card faces than about this
duplication. The other problem runs the opposite way: a spell or trap in
hand shows only art, so the player must hover to learn what it is.

**Flavor text.** A Normal monster's `text` *is* its flavor: 27 such cards in
the offered decks, 5.7 words on average. There is no separate flavor
field. All text shows in the hover panel (`YGOCardDetailPanel.tsx:180-184`)
and in the click inspector (`YGOGameBoard.tsx:953-963`). Right-click pins
the same panel (`hooks/useCardPreview.ts:139`). The owner's rule (flavor
only on right-click) needs a `flavor` field split from rules text: hover
shows stats and rules, right-click adds flavor.

**What tells a player what happened.** These exist:

- an LP delta floater (`YGOGameBoard.tsx:687-710`);
- a turn banner;
- death floaters;
- a log on a sidebar tab that is not the default (`YGOGameView.tsx:42`
  opens on 'info').

The AI's whole turn runs inside one `run_turn` call before the next
broadcast (`modes/ygo.py:67-101`), so the board jumps from your end of turn
to your next Main 1. The turn number moves by 2, so the banner always reads
"It's Your Move!". The log records summons, activations and attacks, but
not what an effect did: which monsters were destroyed, or how much LP a
burn took (`yugioh_turn.py:407-440`). No card highlights as playable, and
nothing says why a card cannot be played until after the click.

**Breaks shown from the code:**

1. **No Tribute Summon for a human.** The server refuses any Level 5+
   summon or set with "Tribute Summon not yet supported in UI."
   (`modes/ygo.py:314-324`). In the offered decks that strands Black Luster
   Soldier and Airknight (Goat); 8 Monarchs and 2 Cyber Dragons (Monarch);
   2 Lava Golems (Burn); Blue-Eyes, Red-Eyes and the Armed Dragons (7 copies,
   Dragon); and Dark Magician, Dark Magician Girl, Summoned Skull, Blue-Eyes
   and Judge Man in the Starter decks. LLM "ultra" seats hit the same wall.
2. **No activation of set cards.** `YGO_ACTIVATE` requires the card to be in
   hand (`modes/ygo.py:304-306`), and the action bar has no button for a
   selected set card (`YGOActionBar.tsx:116-140`). A human's traps are dead
   cards.
3. **No response on the opponent's turn**, for anyone (§1 line 4). The `?`
   sheet says the opposite.
4. **Targeted spells are sent with no target.** The board calls
   `onActivateCard(card.id)` without a target (`YGOGameBoard.tsx:930, 1035,
   1344`). Monster Reborn, Premature Burial, MST, Nobleman of Crossout and
   Stamping Destruction's S/T half then do nothing, and the card still goes
   to the GY (`ygo_starter.py:330-334, 361-366`). The server accepts the
   activation ("Action accepted").
5. **No control for monster effects.** No client control and no server
   mapping to `activate_monster_effect` (`modes/ygo.py:170-203`):
   Tribe-Infecting Virus, Breaker and Armed Dragon LV5/LV7 are vanilla for a
   human.
6. **Attack button outside the Battle Phase.** Shown for any face-up ATK
   monster (`YGOActionBar.tsx:117-124`). The server accepts it
   (`modes/ygo.py:349-362`), and Main Phase ignores it
   (`yugioh_turn.py:376-393`). Silent no-op.
7. **"End Phase" logs "ended their turn"** (`modes/ygo.py:253-254`) while it
   only advances one phase.
8. **The Extra Deck modal is always empty** (`cards={[]}`,
   `YGOGameBoard.tsx:1470`), and there is no Fusion, Synchro or Xyz summon
   path. The legacy decks carry 1-3 Extra Deck cards nobody can summon.
9. **Shown ATK/DEF is printed, not effective** (`modes/ygo.py:413-414`).
   It is mostly equal in the offered decks today, and wrong once boosts work.
10. **End Phase discards the last cards in hand**, with no choice for human
    or AI (`yugioh_turn.py:350-364`).
11. **The Yugi and Kaiba decks break the 3-copy rule:** 5 Celtic Guardian, 4
    Feral Imp, 4 La Jinn, 4 Blade Knight (`ygo_classic.py:571-598`) against
    `DeckRules(max_copies=3)` (`game_registry.py:130`).
12. **Blank cards (census).** Cards with no code or no working mechanism:

    | Deck | Blank cards |
    |---|---|
    | Goat | 15/40 |
    | Monarch | 17/40 |
    | Burn | 15/40 |
    | Dragon | 12/40 |
    | Yugi | 10/40 |
    | Kaiba | 15/40 |
    | Warrior | 9/40 |
    | Spellcaster | 9/40 |

    The "when attacked / when summoned" traps are not counted, though they
    all fire at the wrong time.
13. **A double KO shows "DEFEAT" to both players.** Ring of Destruction can
    zero both players; `get_winner` is then `None`, and the overlay shows
    "DEFEAT" (`YGOGameBoard.tsx:1371-1381`).
14. **The game-over screen's "Return to Menu"** uses `window.location.href`,
    a full reload. This is minor.

**Rules page, wiki, introduction.**

- *Rules page:* the `?` slide-over sheet, 181 words, with false claims
  about chains, Extra Deck summons and alternate wins
  (`frontend/src/data/rulesSheets/yugioh.md`;
  `components/lab/RulesSheet.tsx`). Nothing on the board says `?` exists.
- *Wiki:* none. The only wikis in the client are for roguelike games
  (`frontend/src/roguelike/games.ts`, `pages/Shelf.tsx`).
- *Introduction:* none.

## 7. Units of work

Smallest and most independent first. Each one ends in a state a test
proves. "Fire census" means the CLAUDE.md fire gate: in N seeded bot games,
each named card's effect fires at least once.

| # | Unit | Changes / deletes | Proved by | Depends on |
|---|---|---|---|---|
| U1 | Per-seat bot adapters | `match.py:485-495`, `bot_game.py:340-343`: each seat gets its own adapter and its own deck's strategy | Unit test: two seats, two strategies | — |
| U2 | Delete dead engine paths | Delete `yugioh_chain.py`, `yugioh_spells.py`, `_inline_resolve_attack`, the zero-caller helpers, Giant Germ's dead body, `_kuriboh_resolve`, the duplicate imports, `YGO_CHAIN_*` and `chain_links`. Port the spell/trap/attack tests to `_execute_action` and `combat_manager.resolve_attack`. | `scripts/ci_quick.sh yugioh` green; grep shows no references | — |
| U3 | One card per name; one deck registry | Merge the duplicate definitions into one module. `ALL_YGO_CARDS` covers every offered card (`src/cards/yugioh/__init__.py:26`). Fix `_yugioh_extras`. One `YGO_DECKS` read by `match.py`, `bot_game.py` and `/ygo-decks`. | Test: every deck name resolves to one definition; registry extras are non-None for monsters; the served deck ids equal the resolvable ids | U2 |
| U4 | Battle, phases and tributes through the pipeline | Combat emits `YGO_DESTROY(reason='battle')` and `YGO_BATTLE_DAMAGE` through the pipeline. The turn emits `PHASE_CHANGE` standby, `TURN_END` and `YGO_BATTLE_DECLARE`. Tributes and the End Phase discard go through `YGO_SEND_TO_GY`. Fix `_battle_destroyed_filter`, which treats a missing reason as battle (`ygo_optimized.py:718-731`). | One test per mechanism (battle recruiter, battle-damage draw, standby burn, battle-indestructible), plus a fire census for Airknight, Spirit Reaper, Marshmallon, Mystic Tomato, Masked Dragon, Giant Germ, Sangan, Lava Golem, Wave-Motion Cannon and Messenger of Peace | U2 |
| U5 | Deck legality and the offered list | Fix or drop Yugi and Kaiba (over 3 copies). Remove unsummonable Extra Deck cards, or delete `yugioh_summon.py` with them (decision in §5). | Test: every offered deck passes `DeckRules` | U3 |
| U6a | Human Tribute Summon | The client picks tributes. The server accepts `tribute_ids` and checks they are the player's monsters on field. Delete the refusal at `modes/ygo.py:320-324`. Tributes go to the owner's GY. | Server-mode tests: legal, wrong-owner and too-few tributes; vitest for the picker | U4 |
| U6b | Targets and set-card activation | Target picker for cards that need a target. The server refuses a targeted card sent without a target, with a reason, instead of wasting it. Set traps and set Quick-Plays activate from the field. | Server-mode tests per card (Monster Reborn, MST, Nobleman, Sakuretsu); vitest | U3 |
| U6c | Monster effects, phase gates, discard choice | Map `activate_monster_effect`. Hide and refuse attacks outside Battle. "End Phase" logs "moved to …". End Phase discard becomes a choice. | Server-mode tests; vitest that the Attack button is hidden in Main 1 | U6b |
| U7 | One legal-actions function, `apply`, clone | `legal_actions(game, pid)` is authoritative: the server validates against it and the client state carries it, for highlights and refusal reasons. `apply(game, action)` is synchronous and includes phase moves. A clone rebuilds interceptors on the copied objects. Replaces `yugioh_legal_actions.py`'s text heuristics. | Property test: from 200 seeded positions, every legal action applies without error and changes state; no closure in a clone points at the original; clone ≤1 ms (measured) | U4, U6a-c |
| U8 | Response window (attack and summon) | The non-active player may answer an attack declaration or a summon with a matching set trap: Mirror Force, Sakuretsu, Dimensional Prison, Magic Cylinder, Negate Attack, Bottomless, Torrential, Solemn. This is one response link resolved before the triggering action, not a full chain. Human: a PendingChoice "respond / pass". Bot: a simple rule until U10. | Tests: Mirror Force destroys attackers before damage; Magic Cylinder negates and burns for the attacker's ATK; Bottomless on summon; the human choice arrives through the API; fire census of these traps on the opponent's turn | U7 |
| U9a-d | Every offered card does its text (one unit per Optimized deck) | Implement or cut: Book of Moon, Swords, Call of the Haunted, Sinister Serpent, Treeborn Frog, D.D. Warrior Lady, BLS summon condition, Cyber Dragon, Soul Exchange, Enemy Controller, Gravity Bind, Level Limit, Messenger's attack lock, Mountain, Spear Dragon piercing, Cave Dragon restriction, Gravekeeper's Spy, Snatch Steal control, Mobius not hitting its own controller's cards, Armed Dragon's discard choice, Stamping's Dragon check, Bottomless's 1500 check, Breaker's +300. Each deck stays a pinnacle of its archetype. | `/test-interceptors` effect test plus fire census, per deck: 0 blank cards | U4, U8 |
| U10a | Bot: evaluation and own-turn beam planner | New adapter on U7. Turn-plan beam with the evaluation of §4. Delete `yugioh_adapter.py`'s rule list. | ≥ +15 pts vs the current hard bot over ≥200 paired games per pairing, both seats; 10-position puzzle suite (Torrential with own bigger board, Magic Cylinder target, lethal-through-Raigeki, Mobius into empty backrow, and more); p95 decision ≤200 ms | U7, U9 |
| U10b | Bot: determinized opponent and response policy | Sample hidden cards from the public decklist. Choose responses in the U8 window by search. Difficulty comes from beam width. | ≥ +15 pts vs U10a; a 5-game check against an Opus pilot with the blind spots written up | U10a |
| U11a | Flavor on right-click; clearer faces | Split `flavor` from rules `text` (Normal monsters' text becomes flavor). Hover shows stats and rules; right-click adds flavor. A spell/trap face shows a type icon. Remove duplicated LP/phase/turn text. | vitest: hover on a Normal monster shows no flavor and right-click shows it; a word count of the board at rest drops (target ≤40) | U3 |
| U11b | What just happened | The log is visible by default and records effect results (destroyed X, LP −N from Y). The server records per-action frames for the AI turn, and the client replays them with a short pace. Show effective ATK/DEF. | Server test: a burn and a Dark Hole produce result entries; vitest for the paced replay | U4, U7 |
| U12 | Wiki (read-only) and a true rules sheet | Generated from the card registry and engine constants: every card with its exact text; mechanics (summon, tribute, set, flip, battle math, phases, response window, hand limit, win conditions); linked keywords with tooltips. Fix the `?` sheet, `engineMeta.ts` and the `modes.ts` blurb. | Each mechanic line names the test that proves it (the wiki doubles as an end-to-end test) | U8, U9 |
| U13 | Two-screen introduction | Screen 1: the goal (8000 → 0) and a turn (one summon, set, attack). Screen 2: battle math and "set traps answer on their turn". Uses real cards, shown on first entry, skippable. | vitest; one browser pass at the very end | U12 |
| U14 | Stale scripts and docs | Delete the deck-quality proxy, the codex referee harness, the two wet scripts (after moving their cases to tests), the `ygoCardArt.ts` duplicate, `docs/sets/ygo_*`, and the empty strategy doc (replaced by the wiki). | grep shows no references; ci_quick green | U7, U12 |
| U15 | Beyond Kamigawa: wire or delete | Decision. Wiring needs Extra Deck summons and Ninjutsu from hand. Deleting removes 10,713 + 2,391 lines and four scripts. | Either way, the fire census or a grep | U8, U10 |

## Doubts (not settled by reading)

- Whether a human's Graceful Charity discard (a PendingChoice made inside a
  YGO action) reaches the client before the human can play the drawn
  cards. The YGO action loop never checks `state.pending_choice`
  (`modes/ygo.py:103-148`). Not probed.
- Whether the YGO board overflows the viewport: `h-screen` inside a layout
  that also draws a 3.5 rem header (`YGOGameBoard.tsx:1085`;
  `GameViewLayout`) could push the action bar below the fold. This is a
  guess; it needs a browser.
- Which Optimized deck is strongest today. The probes were 2 instrumented
  games and 40 playouts with mixed pairings, which is not a matchup table.
- Whether the owner wants Beyond Kamigawa kept. He asked for it in 2026-05,
  and it is unreachable now.
- Whether "normal mechanics" for this game should include the full chain
  (Spell Speed 2/3, multiple links) or one response link is enough. U8
  plans one link.
